-- Run once in the Supabase SQL editor. Safe to run again.
-- The site's key is public, so nobody gets direct access to the table. The two
-- functions below only answer to someone who knows the 128-bit room id, which
-- is derived from the private link. The bodies are encrypted before they arrive.
create table if not exists public.street_entries (
  room text not null,
  k text not null,
  t bigint not null,
  body text not null,
  updated_at timestamptz not null default clock_timestamp(),
  primary key (room, k)
);
alter table public.street_entries enable row level security;
revoke all on public.street_entries from public, anon, authenticated;

create or replace function public.street_get(p_room text, p_since timestamptz default null)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'now', clock_timestamp(),
    'items', coalesce(jsonb_agg(jsonb_build_object('k', k, 'b', body)), '[]'::jsonb))
  from public.street_entries
  where room = p_room and (p_since is null or updated_at > p_since);
$$;

create or replace function public.street_put(p_room text, p_items jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare n int; bytes bigint;
begin
  if p_room !~ '^[0-9a-f]{32}$' or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 200 then
    raise exception 'bad request';
  end if;
  -- Strangers can read the public key, so cap how much anyone can store.
  perform pg_advisory_xact_lock(31);
  if not exists (select 1 from public.street_entries where room = p_room)
     and (select count(distinct room) from public.street_entries) >= 3 then
    raise exception 'this street is full';
  end if;
  insert into public.street_entries as e (room, k, t, body)
    select distinct on (i->>'k') p_room, i->>'k', (i->>'t')::bigint, i->>'b'
    from jsonb_array_elements(p_items) i
    where i->>'k' ~ '^[0-9a-f]{20}$' and length(i->>'b') between 20 and 80000
      and (i->>'t')::bigint < extract(epoch from now()) * 1000 + 86400000
    order by i->>'k', (i->>'t')::bigint desc
  on conflict (room, k) do update
    set t = excluded.t, body = excluded.body, updated_at = clock_timestamp()
    where excluded.t > e.t;
  select count(*), coalesce(sum(pg_column_size(body)), 0) into n, bytes from public.street_entries where room = p_room;
  if n > 10000 or bytes > 100000000 then raise exception 'too much stored'; end if;
end $$;

revoke all on function public.street_get(text, timestamptz), public.street_put(text, jsonb) from public;
grant execute on function public.street_get(text, timestamptz), public.street_put(text, jsonb) to anon, authenticated;
