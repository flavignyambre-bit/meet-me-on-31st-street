// Permanent storage in Supabase, shaped like an MQTT client so that sync.js can
// treat it as one more relay. It only ever sees encrypted text.
window.Cloud = {
  connect(cfg, room) {
    const h = {}, emit = (e, ...a) => (h[e] || []).forEach(f => f(...a));
    const url = cfg.url.replace(/\/+$/, ''), q = new Map();
    const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
    const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    const headers = { apikey: cfg.key, 'content-type': 'application/json', ...(cfg.key.startsWith('eyJ') ? { authorization: 'Bearer ' + cfg.key } : {}) };
    const rpc = async (fn, body) => {
      const s = JSON.stringify(body), r = await fetch(`${url}/rest/v1/rpc/${fn}`, { method: 'POST', headers, body: s, keepalive: s.length < 60000 });
      if (!r.ok) throw Object.assign(new Error('Supabase ' + r.status), { status: r.status });
      return r.status === 204 ? null : r.json().catch(() => null);
    };
    let since = null, wait = 2000, timer, putT, busy = false, pulling = false, again = false, ch;
    const c = {
      connected: false, joined: false,
      on(e, f) { (h[e] ||= []).push(f); return c; },
      subscribe(_, __, cb) { cb(null); },
      pending: () => q.size,
      publish(topic, body, o = {}) {
        const b = b64(body);
        if (o.retain) { q.set(topic.split('/').pop(), { t: o.t, b }); clearTimeout(putT); putT = setTimeout(flush, 120); }
        ch?.send({ type: 'broadcast', event: 'm', payload: { p: topic, b } });
      }
    };
    const down = () => { if (c.connected) { c.connected = false; emit('close'); } clearTimeout(timer); timer = setTimeout(pull, wait); wait = Math.min(wait * 2, 60000); };
    async function flush() {
      if (busy || !q.size) return; busy = true;
      const batch = []; let size = 0;
      for (const [k, v] of q) { if (batch.length && (batch.length >= 100 || size + v.b.length > 50000)) break; batch.push([k, v]); size += v.b.length; }
      try {
        await rpc('street_put', { p_room: room, p_items: batch.map(([k, v]) => ({ k, ...v })) });
        batch.forEach(([k, v]) => q.get(k) === v && q.delete(k)); busy = false; emit('saved'); if (q.size) flush();
      } catch { busy = false; down(); }
    }
    // Fetches what changed since last time. Runs on load, on return and as a slow heartbeat.
    async function pull() {
      if (pulling) { again = true; return; } pulling = true; clearTimeout(timer);
      try {
        const r = await rpc('street_get', { p_room: room, p_since: since }), first = !c.connected;
        since = new Date(new Date(r.now) - 15000).toISOString();
        c.connected = true; wait = 2000; if (first) emit('connect');
        r.items.forEach(i => emit('message', `m31/${room}/s/${i.k}`, raw(i.b)));
        flush(); timer = setTimeout(pull, document.hidden ? 300000 : 45000);
      } catch { down(); }
      pulling = false; if (again) { again = false; pull(); }
    }
    setTimeout(pull);
    addEventListener('pagehide', flush); addEventListener('online', pull);
    document.addEventListener('visibilitychange', () => document.hidden ? flush() : pull());
    try {
      ch = supabase.createClient(url, cfg.key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }).channel('street-' + room, { config: { broadcast: { self: false } } });
      let joined = false;
      const chan = ch; ch = null;
      chan.on('broadcast', { event: 'm' }, ({ payload: m }) => { if (typeof m?.p === 'string' && typeof m.b === 'string') try { emit('message', m.p, raw(m.b)); } catch {} })
        .subscribe(s => { joined = s === 'SUBSCRIBED'; ch = joined ? chan : null; c.joined = joined; if (joined) { emit('live'); pull(); } });
    } catch {}
    return c;
  }
};
