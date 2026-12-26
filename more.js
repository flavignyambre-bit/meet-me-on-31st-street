// Date sets, the mailbox, potted plants, Maison 31, Pairs and La Marmotte.
// app.js calls this once and mixes the result into its own rooms and actions.
window.More = X => {
const { S, get, put, list, esc, pick, rnd, uid, paint, toast, dialog, hearts, head, duo, qText, go, when, local, people } = X;
const C = CONTENT, shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const me = () => X.me(), you = () => X.you();
const R = {}, G = {}, A = {}, F = {}, NEWS = [];

/* ---------- How Well Do You Know Me: numbering that survives a growing list ---------- */
// The first 24 prompts were numbered in an interleaved order. Keep it for them.
const know = n => { const subj = n % 2, k = n < 48 ? (Math.floor(n / 2) + subj * 12) % 24 : 24 + Math.floor((n - 48) / 2); return { n, subj, k: k % C.know.length, x: people[subj], text: C.know[k % C.know.length].replaceAll('{x}', people[subj]) }; };
const KN = C.know.length * 2;
const both = id => get(`a:${id}:${me()}`) != null && get(`a:${id}:${you()}`) != null;
const any = id => get(`a:${id}:${me()}`) != null || get(`a:${id}:${you()}`) != null;
const nextFresh = (from, len, id) => { for (let i = 1; i <= len; i++) { const n = (from + i) % len; if (!both(id(n))) return n; } return (from + 1) % len; };

const knowCard = n => {
  const { x, text } = know(n), about = x === me(), id = 'know:' + n, v = get('kv:' + n);
  return `<p class="q">${esc(text)}</p>${duo(id, about ? 'The truth, from you' : `Your guess about ${esc(x)}`)}${both(id) ? (v ? `<p class="q" style="font-size:26px">${v === 'yes' ? 'That counts' : 'Not quite'}</p>` : about ? `<div class="row"><span>Did ${esc(you())} get it?</span><button class="btn s" data-act="judge" data-arg="${n}:yes">Yes</button><button class="btn s o" data-act="judge" data-arg="${n}:no">Not quite</button></div>` : `<p>${esc(x)} decides if that counts.</p>`) : ''}`;
};
const ttCard = n => {
  const m = get(`a:tt:${n}:${me()}`), t = get(`a:tt:${n}:${you()}`);
  return `<div class="two">${C.thisthat[n].map((o, i) => `<button class="pick ${m === i ? 'sel' : ''}" aria-pressed="${m === i}" data-act="tt" data-arg="${n}:${i}">${esc(o)}</button>`).join('')}</div><p class="q" style="font-size:26px">${m == null ? (t != null ? `${esc(you())} has chosen. You?` : 'Quick, no thinking') : t == null ? `Waiting for ${esc(you())}` : m === t ? 'Same answer' : `${esc(you())} said ${esc(C.thisthat[n][t])}`}</p>`;
};

/* ---------- a set for each date ---------- */
const sets = () => list('set:').sort((a, b) => b.v.at - a.v.at);
function deal(id, title, long) {
  const used = new Set(sets().flatMap(s => s.v.items.map(i => i.join(':'))));
  const fresh = (cands, type, key, n) => { const free = cands.filter(c => !used.has(type + ':' + c) && !any(key(c))), left = cands.filter(c => !used.has(type + ':' + c)); return shuffle(free.length >= n ? free : left.length >= n ? left : cands).slice(0, n).map(c => (used.add(type + ':' + c), [type, c])); };
  const Q = (decks, n) => fresh(decks.flatMap(d => C.decks[d].items.map((_, i) => d + ':' + i)), 'q', c => c, n);
  const T = n => fresh(C.thisthat.map((_, i) => i), 'tt', c => 'tt:' + c, n), K = s => fresh(Array.from({ length: KN }, (_, i) => i).filter(i => i % 2 === s), 'k', c => 'know:' + c, 1);
  const plain = (a, t) => fresh(a.map((_, i) => i), t, () => '', 1), w = rnd(2);
  const D = (i) => { const kind = rnd(2) ? 'truth' : 'dare', c = C[kind].map((_, k) => k).filter(k => !used.has(`x:${kind}:${k}:${i}`)); return [['x', kind, pick(c.length ? c : [0]), i]]; };
  const items = long ? [...plain(C.starters, 's'), ...Q(['light', 'silly'], 1), ...T(3), ...Q(['wyr'], 1), ...K(w), ...D(w), ...Q(['mem'], 1), ...T(3), ...Q(['us'], 1), ...K(1 - w), ...D(1 - w), ...Q(['future'], 1), ...Q(['deep'], 1), ...Q(['dark'], 1), ...plain(C.desserts, 'd')]
    : [...plain(C.starters, 's'), ...Q(['light', 'silly', 'wyr'], 1), ...T(3), ...K(w), ...D(1 - w), ...Q(['us', 'deep', 'mem', 'future'], 1), ...plain(C.desserts, 'd')];
  put('set:' + id, { title, items, at: Date.now() }); put('sp:' + id, 0); put('curset', id);
}
const itemDone = i => i[0] === 'q' ? both(i[1]) : i[0] === 'tt' ? both('tt:' + i[1]) : i[0] === 'k' ? both('know:' + i[1]) : true;
const bankLeft = () => { const used = new Set(sets().flatMap(s => s.v.items.filter(i => i[0] === 'q').map(i => i[1]))); return Object.entries(C.decks).flatMap(([d, v]) => v.items.map((_, i) => d + ':' + i)).filter(q => !used.has(q) && !any(q)).length; };
R.tonight = () => {
  const id = get('curset'), s = id && get('set:' + id), all = sets(), up = list('d:').filter(d => d.v.at > Date.now() - 3 * 36e5).sort((a, b) => a.v.at - b.v.at);
  let card = '';
  if (s) {
    const p = Math.max(0, Math.min(get('sp:' + id, 0), s.items.length)), it = s.items[p];
    const body = !it ? `<p class="q">That was “${esc(s.title)}”.</p><p>${s.items.filter(i => i[0] === 'tt' && get(`a:tt:${i[1]}:${me()}`) != null && get(`a:tt:${i[1]}:${me()}`) === get(`a:tt:${i[1]}:${you()}`)).length} matching picks out of ${s.items.filter(i => i[0] === 'tt').length}. It stays in your list below if you want to read it again.</p>`
      : it[0] === 's' ? `<p class="muted">To start</p><p class="q">${esc(C.starters[it[1]])}</p>` : it[0] === 'd' ? `<p class="muted">Before you say goodnight</p><p class="q">${esc(C.desserts[it[1]])}</p>`
      : it[0] === 'x' ? `<p class="muted">${it[1] === 'truth' ? 'Truth' : 'Dare'} for ${esc(people[it[3]])}</p><p class="q">${esc(C[it[1]][it[2]])}</p>` : it[0] === 'q' ? `<p class="muted">${esc(C.decks[it[1].split(':')[0]].name)}</p><p class="q">${esc(qText(it[1]))}</p>${duo(it[1])}` : it[0] === 'tt' ? ttCard(it[1]) : knowCard(it[1]);
    card = `<div class="card stack" style="gap:24px"><div class="row sp"><h2>${esc(s.title)}</h2><span class="muted">${Math.min(p + 1, s.items.length)} of ${s.items.length}</span></div><div class="bar"><i style="width:${p / s.items.length * 100}%"></i></div>${body}<div class="row sp"><button class="btn s o" ${p ? '' : 'disabled'} data-act="setgo" data-arg="${p - 1}">Back</button>${it ? `<button class="btn" data-act="setgo" data-arg="${p + 1}">${itemDone(it) ? 'Next' : 'Skip'}</button>` : `<button class="btn" data-act="setclose">Close this set</button>`}</div></div>`;
  }
  return `<div class="wrap">${head('Tonight’s set', `Each date gets its own mix of questions, quick picks and dares, dealt from the bank. Nothing comes back until you have seen it all.`)}
${card}<div class="g2" style="margin-top:20px"><div class="card d stack"><h2>${s ? 'Deal another' : 'Deal a set'}</h2><p>${bankLeft()} questions still untouched in the bank.</p><div class="row"><button class="btn w" data-act="deal" data-arg="1">A full evening</button><button class="btn o" data-act="deal" data-arg="">Half an hour</button></div>${up.length ? `<h3>For a planned date</h3><ul class="stack">${up.slice(0, 5).map(d => `<li class="row sp" style="flex-wrap:nowrap"><span>${esc(d.v.what)}<br><span class="muted">${esc(when(d.v.at))}</span></span><button class="btn w s" data-act="dateset" data-arg="${esc(d.id)}">${get('set:' + d.id) ? 'Open' : 'Deal'}</button></li>`).join('')}</ul>` : ''}</div>
<div class="card b stack"><h2>Sets you have had</h2>${all.length ? `<ul class="list">${all.slice(0, 15).map(e => `<li><span>${esc(e.v.title)}<br><span class="muted">${e.v.items.filter(i => 'q tt k'.split(' ').includes(i[0]) && itemDone(i)).length} answered together</span></span><button class="btn s o" data-act="setopen" data-arg="${esc(e.id)}">Open</button></li>`).join('')}</ul>` : '<p>Your first one will be kept here.</p>'}</div></div></div>`;
};
Object.assign(A, {
  deal: l => { const d = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }); deal(uid(), d, !!l); scrollTo(0, 0); },
  dateset(id) { if (get('set:' + id)) put('curset', id); else deal(id, get('d:' + id).what, true); if (X.room() === 'tonight') scrollTo(0, 0); else go('tonight'); },
  setgo: p => { put('sp:' + get('curset'), Math.max(0, +p)); scrollTo(0, 0); }, setopen: id => { put('curset', id); scrollTo(0, 0); }, setclose: () => put('curset', null)
});
NEWS.push([/^set:/, e => e.v && [`${you()} dealt a set: ${e.v.title}.`, 'tonight']]);

/* ---------- mailbox ---------- */
const ready = l => l.kind !== 'date' || l.at <= Date.now();
const gift = v => v.pot ? Garden.potted(v.pot.p, v.pot.c) : X.bouquet(v.stems || []);
function inbox() {
  const Y = you(), M = me(), o = [];
  list('l:').filter(e => e.v.to === M).forEach(e => o.push({ id: 'l:' + e.id, kind: 'letter', t: ready(e.v) && e.v.kind === 'date' ? Math.max(e.t, e.v.at) : e.t, read: !!get('lo:' + e.id), locked: !ready(e.v), title: e.v.kind === 'when' ? `Open when ${e.v.when}` : e.v.kind === 'date' && !ready(e.v) ? `Not before ${when(e.v.at)}` : 'A letter' }));
  list('bq:').filter(e => e.v.to === M).forEach(e => o.push({ id: 'bq:' + e.id, kind: e.v.pot ? 'plant' : 'flowers', t: e.t, read: !!get('bo:' + e.id), title: e.v.pot ? `${Garden.plants[e.v.pot.p]?.[0] || 'A plant'} in a pot` : 'A bouquet' }));
  for (let i = 0; i < 31; i++) { const e = S.entry(`w:${Y}:${i}`); if (e?.v) o.push({ id: 'w:' + i, kind: 'window', t: e.t, read: !!get(`wo:${Y}:${i}`), title: `Window ${i + 1} at Number 31` }); }
  list('d:').filter(d => d.v.at > Date.now() - 108e5 && !d.v.ok?.[M]).forEach(d => o.push({ id: 'd:' + d.id, kind: 'invitation', t: d.t, read: false, title: d.v.what }));
  list('hp:').filter(e => e.v.by === Y && !e.v.no).forEach(e => { const [r, s] = e.id.split(':'); if (Decor.ROOMS[r]?.[1][s]) o.push({ id: 'hp:' + e.id, kind: 'swatch', t: e.t, read: false, title: `${Decor.ROOMS[r][1][s][1]} for the ${Decor.ROOMS[r][0].toLowerCase()}` }); });
  const wq = X.waitingQ(); if (wq.length) o.push({ id: 'q', kind: 'sealed', t: Math.max(...wq.map(q => S.entry(`a:${q}:${Y}`)?.t || 0)), read: false, title: wq.length === 1 ? 'A sealed answer' : `${wq.length} sealed answers` });
  return o.sort((a, b) => b.t - a.t);
}
const unread = () => inbox().filter(i => !i.read && !i.locked).length;
const ICON = {
  letter: '<path d="M4 14h56v38H4z" fill="#fff"/><path d="M4 14l28 22 28-22" fill="none" stroke="#ff8a98" stroke-width="3"/><circle cx="32" cy="36" r="7" fill="#d3132f"/>', flowers: '<path d="M32 60L16 26h32z" fill="#ffb3bd"/><circle cx="21" cy="21" r="10" fill="#d3132f"/><circle cx="43" cy="21" r="10" fill="#ff6b7d"/><circle cx="32" cy="13" r="10" fill="#fff"/><circle cx="32" cy="13" r="4" fill="#f5b83d"/>',
  plant: '<path d="M18 38h28l-4 22H22z" fill="#c96a42"/><path d="M26 38V16a6 6 0 0 1 12 0v22z" fill="#3f8a5a"/><path d="M26 30h-8v-9M38 27h8v-9" stroke="#3f8a5a" stroke-width="5" fill="none" stroke-linecap="round"/>', window: '<path d="M10 60V28a22 22 0 0 1 44 0v32z" fill="#5e0a20"/><path d="M16 60V28a16 16 0 0 1 32 0v32z" fill="#ffd0b8"/><path d="M32 12v48M16 38h32" stroke="#5e0a20" stroke-width="3"/>',
  invitation: '<path d="M6 12h52v40H6z" fill="#fff"/><path d="M6 12h52v12H6z" fill="#d3132f"/><path d="M32 47c-13-9-7-18 0-11 7-7 13 2 0 11z" fill="#d3132f"/>', swatch: '<path d="M8 30q0-14 14-14h20q14 0 14 14v18H8z" fill="#c4203a"/><path d="M4 34h12v18H4zM48 34h12v18H48z" fill="#8e0f22"/><path d="M12 52v6M52 52v6" stroke="#5e0a20" stroke-width="4"/>', sealed: '<path d="M12 6h40v52H12z" fill="#fff"/><path d="M20 18h24M20 26h24" stroke="#ffb3bd" stroke-width="3"/><circle cx="32" cy="42" r="9" fill="#d3132f"/>' };
const icon = k => `<svg class="mi" viewBox="0 0 64 64" aria-hidden="true">${ICON[k]}</svg>`;
const mailRow = i => `<li><button class="mail ${i.read ? '' : 'new'}" ${i.locked ? 'disabled' : ''} data-act="mail" data-arg="${esc(i.id)}">${icon(i.kind)}<span><b>${esc(i.title)}</b><br><span class="muted">From ${esc(you())}, ${esc(when(i.t))}</span></span></button></li>`;
R.mailbox = () => {
  const all = inbox(), n = all.filter(i => !i.read && !i.locked), k = all.filter(i => i.read || i.locked);
  return `<div class="wrap">${head('Your mailbox', `Everything ${esc(you())} sends lands here: letters, flowers, plants, invitations, lit windows and sealed answers.`)}<div class="g2"><div class="card stack"><h2>${n.length ? `${n.length} new` : 'Nothing new'}</h2>${n.length ? `<ul class="mails">${n.map(mailRow).join('')}</ul>` : `<p>The flag goes up on the street when something arrives.</p>`}</div>
<div class="stack"><div class="card b stack"><h2>Kept</h2>${k.length ? `<ul class="mails">${k.slice(0, local.allmail ? 999 : 8).map(mailRow).join('')}</ul>${k.length > 8 && !local.allmail ? `<button class="link" data-act="allmail">Show all ${k.length}</button>` : ''}` : '<p>What you open stays here.</p>'}</div><div class="card d stack"><h2>Send something back</h2><div class="row"><a class="btn w s" href="#/post">A letter</a><a class="btn w s" href="#/florist">Flowers or a plant</a><a class="btn w s" href="#/home31">A window</a></div></div></div></div></div>`;
};
A.allmail = () => { local.allmail = 1; paint(); };
A.mail = id => {
  const [k, x] = [id.slice(0, id.indexOf(':')), id.slice(id.indexOf(':') + 1)];
  if (id === 'q') { const q = X.waitingQ()[0]; if (q) X.act('jump', q); return go('cafe'); }
  if (k === 'l') return X.act('read', x); if (k === 'w') return X.act('wopen', x);
  if (k === 'd') return go('station');
  if (k === 'hp') { local.droom = x.split(':')[0]; local.dslot = null; return go('maison'); }
  if (k === 'bq') { const e = S.entry(id); if (!e?.v) return; dialog(`<div class="stack">${gift(e.v)}${e.v.pot ? `<p class="muted" style="text-align:center;margin:auto">${esc(Garden.plants[e.v.pot.p]?.[1] || '')}</p>` : ''}${e.v.note ? `<p class="paper">${esc(e.v.note)}</p>` : ''}<p class="sig">${esc(e.by)}</p></div>`); if (!get('bo:' + x)) { put('bo:' + x, 1); hearts(8); } }
};

/* ---------- florist, with pots ---------- */
R.florist = () => {
  const b = local.stems ||= [], potTab = local.potTab, P = local.pot ||= { p: 'cactus', c: 'terracotta' }, all = list('bq:').sort((x, y) => y.t - x.t), Y = esc(you()), pots = all.filter(e => e.v.pot), bqs = all.filter(e => !e.v.pot);
  return `<div class="wrap">${head('The Florist', `Eighteen flowers and twelve plants, each with something to say. ${Y} finds yours in the mailbox.`)}
<div class="chips" style="margin-bottom:16px"><button class="chip" aria-pressed="${!potTab}" data-act="ptab" data-arg="">Tie a bouquet</button><button class="chip" aria-pressed="${!!potTab}" data-act="ptab" data-arg="1">Pot a plant</button></div>
<div class="g2 wide"><div class="card stack">${potTab ? `<div class="stems">${Object.entries(Garden.plants).map(([k, p]) => `<button class="stem" aria-pressed="${P.p === k}" data-act="plant" data-arg="${k}"><svg viewBox="-60 -140 120 218" aria-hidden="true">${Garden.pot(k, 'terracotta')}</svg>${p[0]}<small>${p[1]}</small></button>`).join('')}</div><h3>The pot</h3><div class="chips">${Object.entries(Garden.pots).map(([k, p]) => `<button class="chip" aria-pressed="${P.c === k}" data-act="potc" data-arg="${k}">${p[0]}</button>`).join('')}</div>` : `<div class="stems">${Object.entries(C.flowers).map(([k, f]) => `<button class="stem" data-act="stem" data-arg="${k}"><svg viewBox="-32 -42 64 74" aria-hidden="true">${X.bloom(k, 0, 0, 1.15)}</svg>${f.n}<small>${f.m}</small></button>`).join('')}</div>`}</div>
<div class="stack"><div class="card b stack">${potTab ? Garden.potted(P.p, P.c) : X.bouquet(b) + `<p style="text-align:center;margin:auto" class="muted">${b.length ? `${b.length} of 9 stems` : 'Tap a flower to begin'}</p>`}<form class="stack" data-form="bouquet"><label for="bqn">The little card<textarea id="bqn" name="x" maxlength="400" style="min-height:76px"></textarea></label><div class="row"><button class="btn" ${b.length || potTab ? '' : 'disabled'}>Send it to ${Y}</button>${b.length && !potTab ? '<button type="button" class="link" data-act="unstem">Take one out</button>' : ''}</div></form></div></div></div>
${pots.length ? `<h2 style="margin:36px 0 6px">Our windowsill</h2><p style="margin-bottom:16px">Water each plant once a day and it grows. Either of you can.</p><div class="sill">${pots.map(e => { const w = get('wt:' + e.id) || { n: 0 }, dry = Date.now() - (w.at || e.t) > 6 * 864e5, can = new Date(w.at || 0).toDateString() !== new Date().toDateString(); return `<div class="${dry ? 'dry' : ''}">${Garden.potted(e.v.pot.p, e.v.pot.c, Math.min(1.12, .62 + w.n * .04))}<p class="muted">${esc(e.by)} to ${esc(e.v.to)}${dry ? ', thirsty' : ''}</p><button class="btn s ${can ? '' : 'o'}" ${can ? '' : 'disabled'} data-act="water" data-arg="${esc(e.id)}">${can ? 'Water' : `Watered by ${esc(w.by)}`}</button></div>`; }).join('')}</div>` : ''}
${bqs.length ? `<h2 style="margin:36px 0 16px">Bouquets so far</h2><div class="g3">${bqs.slice(0, 9).map(e => `<div class="card">${X.bouquet(e.v.stems || [])}<p class="paper" style="font-size:18px">${e.v.to === me() && !get('bo:' + e.id) ? 'Open it in your mailbox to read the card.' : esc(e.v.note)}</p><p class="sig">${esc(e.by)}</p></div>`).join('')}</div>` : ''}</div>`;
};
Object.assign(A, {
  ptab: v => { local.potTab = v; paint(); }, plant: k => { local.pot.p = k; paint(); }, potc: k => { local.pot.c = k; paint(); },
  water(id) { const w = get('wt:' + id) || { n: 0 }; put('wt:' + id, { n: w.n + 1, at: Date.now(), by: me() }); X.floatUp('<svg viewBox="0 0 20 26"><path d="M10 0Q20 14 18 18a8 8 0 0 1-16 0Q0 14 10 0z" fill="#8fc4ee"/></svg>', 5); }
});
F.bouquet = d => { put('bq:' + uid(), { to: you(), note: d.x.trim(), ...(local.potTab ? { pot: { ...local.pot } } : { stems: local.stems }) }); if (!local.potTab) local.stems = []; hearts(); toast(`On its way to ${you()}’s mailbox.`); };

/* ---------- Maison 31 ---------- */
R.maison = () => {
  const room = local.droom ||= 'living', [name, slots] = Decor.ROOMS[room], keys = Object.keys(slots), Y = esc(you()), prop = s => { const p = get(`hp:${room}:${s}`); return p && !p.no ? p : null; };
  const slot = local.dslot && slots[local.dslot] ? local.dslot : (local.dslot = keys.find(s => prop(s)?.by === you()) || keys.find(s => !get(`hm:${room}:${s}`)) || keys[0]);
  const P = prop(slot), cur = get(`hm:${room}:${slot}`), key = room + slot; if (local.dkey !== key) { local.dkey = key; local.dr = null; }
  const d = local.dr || P || cur || { s: 0, c: 0 }, kind = slots[slot][0], no = get(`hp:${room}:${slot}`)?.no, done = keys.filter(s => get(`hm:${room}:${s}`)).length;
  const label = v => `${Decor.ST[v.s].n}, ${Decor.CO[v.c][0].toLowerCase()}`;
  return `<div class="wrap">${head('Maison 31', 'Furnish the home you will share. One of you suggests, the other approves, and only then does it stay.')}
<div class="chips" style="margin-bottom:16px">${Object.entries(Decor.ROOMS).map(([k, r]) => { const w = Object.keys(r[1]).some(s => { const p = get(`hp:${k}:${s}`); return p && !p.no && p.by === you(); }); return `<button class="chip" aria-pressed="${k === room}" data-act="droom" data-arg="${k}">${r[0]}${w ? ' (to approve)' : ''}</button>`; }).join('')}</div>
<div class="card stack" style="padding:clamp(10px,1.6vw,18px)">${Decor.scene(room, s => s === slot && (local.dr || P) ? d : get(`hm:${room}:${s}`) || prop(s), local.dr || P ? slot : '')}<div class="row sp" style="padding:0 6px"><h2>${name}</h2><span class="muted">${done === keys.length ? 'Finished, and you both said yes to all of it' : `${done} of ${keys.length} pieces agreed`}</span></div></div>
<div class="chips" style="margin:16px 0">${keys.map(s => `<button class="chip" aria-pressed="${s === slot}" data-act="dslot" data-arg="${s}">${slots[s][1]}${prop(s) ? (prop(s).by === you() ? ': your turn' : ': waiting') : get(`hm:${room}:${s}`) ? ' ✓' : ''}</button>`).join('')}</div>
<div class="g2 wide"><div class="card stack"><h2>${slots[slot][1]}</h2><div class="styles">${Decor.ST.map((s, i) => `<button class="stem" aria-pressed="${d.s === i}" data-act="dstyle" data-arg="${i}">${Decor.thumb(kind, i, d.c)}${s.n}</button>`).join('')}</div><div class="row">${Decor.CO.map((c, i) => `<button class="swatch" style="background:${c[1]}" aria-label="${c[0]}" title="${c[0]}" aria-pressed="${d.c === i}" data-act="dcolour" data-arg="${i}"></button>`).join('')}</div></div>
<div class="stack">${P && P.by === you() && !local.dr ? `<div class="card b stack"><h2>${Y} suggests this one</h2><p>${label(P)}</p><div class="two"><button class="btn o" data-act="dno">Not that one</button><button class="btn" data-act="dyes">Yes, we want it</button></div><p class="muted">Or pick another style to answer with your own idea.</p></div>` : `<div class="card b stack"><h2>${label(d)}</h2>${local.dr || !(P || cur) ? `<p>It goes in once ${Y} approves.</p><div><button class="btn" data-act="dsuggest">Suggest it to ${Y}</button></div>` : P ? `<p>Waiting for ${Y} to approve.</p>` : `<p>You both agreed on this. Pick another style or colour to suggest a change.</p>`}${no && !local.dr ? `<p class="muted">${esc(no)} said no to ${label(get(`hp:${room}:${slot}`))}. Try another.</p>` : ''}</div>`}
<div class="card d stack"><h2>Our home so far</h2><p>${list('hm:').length} pieces agreed across ${Object.keys(Decor.ROOMS).length} rooms.</p></div></div></div></div>`;
};
const hk = () => `${local.droom}:${local.dslot}`, cur = () => local.dr || get('hp:' + hk()) || get('hm:' + hk()) || { s: 0, c: 0 };
Object.assign(A, {
  droom: k => { local.droom = k; local.dslot = null; paint(); }, dslot: k => { local.dslot = k; paint(); },
  dstyle: i => { local.dr = { s: +i, c: cur().c }; paint(); }, dcolour: i => { local.dr = { s: cur().s, c: +i }; paint(); },
  dsuggest() { const d = cur(); put('hp:' + hk(), { s: d.s, c: d.c, by: me() }); local.dr = null; toast(`${you()} will find it in the mailbox.`); },
  dyes() { const k = hk(), p = get('hp:' + k); if (!p) return; put('hm:' + k, { s: p.s, c: p.c }); put('hp:' + k, null); local.dr = null; local.dslot = null; hearts(8); if (Object.keys(Decor.ROOMS[local.droom][1]).every(s => get(`hm:${local.droom}:${s}`))) { hearts(24); toast(`The ${Decor.ROOMS[local.droom][0].toLowerCase()} is finished.`); } },
  dno() { const k = hk(), p = get('hp:' + k); if (p) put('hp:' + k, { ...p, no: me() }); }
});
NEWS.push([/^hp:/, e => e.v && (e.v.no ? e.v.by === me() && [`${you()} said no to that one. Try another.`, 'maison'] : e.v.by === you() && [`${you()} has a suggestion for your home.`, 'maison'])], [/^hm:/, () => [`${you()} said yes. It is in your home now.`, 'maison']]);

/* ---------- Pairs, with pictures from your own answers ---------- */
function pictures(n) {
  // Only answers you have both given, so a sealed one never gives itself away.
  const found = new Map(), texts = list('a:').filter(e => typeof e.v === 'string' && both(e.id.slice(0, e.id.lastIndexOf(':'))));
  for (const e of shuffle(texts)) { const words = new Set(e.v.toLowerCase().split(/[^\p{L}]+/u)); for (const [pic, w] of C.pics) if (!found.has(pic) && w.some(x => words.has(x))) found.set(pic, { by: e.id.split(':').pop(), w: w.find(x => words.has(x)) }); }
  const own = shuffle([...found.keys()]).slice(0, n), rest = shuffle(C.picsBase.filter(p => !own.includes(p))).slice(0, n - own.length);
  return [...own.map(p => ({ p, ...found.get(p) })), ...rest.map(p => ({ p }))];
}
const pairsFor = (g, w) => Object.values(g.done).filter(x => x === w).length;
G.pairs = () => {
  const g = get('pairs'), M = me(), Y = esc(you());
  const start = `<div class="row"><button class="btn" data-act="pairs0" data-arg="8">Small, 16 cards</button><button class="btn o" data-act="pairs0" data-arg="12">Medium, 24</button><button class="btn o" data-act="pairs0" data-arg="15">Large, 30</button></div>`;
  if (!g) return `<div class="card stack"><p class="q">Whose memory is better?</p><p>The pictures come from things you have both written on the street. The more you answer, the more personal the cards get.</p>${start}</div>`;
  const over = Object.keys(g.done).length === g.pics.length, a = pairsFor(g, people[0]), b = pairsFor(g, people[1]), own = g.pics.filter(p => p.by), last = g.last != null ? g.pics[g.last] : null;
  return `<div class="card stack"><div class="row sp"><h2>${over ? (a === b ? 'A draw' : `${esc(a > b ? people[0] : people[1])} wins`) : g.turn === M ? 'Your turn' : `${Y}’s turn`}</h2><span class="muted">${esc(people[0])} ${a}, ${esc(people[1])} ${b}</span></div><div class="pairs n${g.cards.length}">${g.cards.map((c, i) => { const d = g.done[c], up = d || g.open.includes(i); return `<button class="pc ${up ? 'up' : ''} ${d ? 'got' : ''}" data-act="flip" data-arg="${i}" aria-label="Card ${i + 1}${up ? ', ' + g.pics[c].p : ', face down'}"><i>${up ? g.pics[c].p : ''}</i></button>`; }).join('')}</div><p class="muted" aria-live="polite">${last?.by ? `${last.p} because ${esc(last.by)} once wrote “${esc(last.w)}”.` : own.length ? `${own.length} of these ${g.pics.length} pictures come from your answers.` : 'Answer more questions together and your own words will turn into cards.'}</p>${over ? start : '<button class="link" data-act="pairsx">Leave this game</button>'}</div>`;
};
let flipT;
Object.assign(A, {
  pairs0(n) { const pics = pictures(+n), prev = get('pairs'); put('pairs', { pics, cards: shuffle(pics.flatMap((_, i) => [i, i])), open: [], done: {}, turn: prev?.first === me() ? you() : me(), first: prev?.first === me() ? you() : me() }); },
  pairsx: () => put('pairs', null),
  flip(i) {
    let g = get('pairs'); i = +i; const M = me();
    if (g.open.length === 2) { if (g.turn === M) return; g = { ...g, open: [], turn: M }; } // they left before the cards turned back
    if (g.turn !== M) return toast(`It is ${you()}’s turn.`); if (g.done[g.cards[i]] || g.open.includes(i)) return;
    const open = [...g.open, i]; if (open.length < 2) return put('pairs', { ...g, open });
    const [x, y] = open.map(k => g.cards[k]);
    if (x === y) { const done = { ...g.done, [x]: M }; put('pairs', { ...g, open: [], done, last: x }); hearts(4); if (Object.keys(done).length === g.pics.length) hearts(16); return; }
    put('pairs', { ...g, open, last: null }); clearTimeout(flipT); flipT = setTimeout(() => { const n = get('pairs'); if (n && n.open.join() === open.join()) put('pairs', { ...n, open: [], turn: you() }); }, 1700);
  }
});
NEWS.push([/^pairs$/, e => e.v && e.v.turn === me() && !e.v.open.length && [`Your turn at Pairs.`, 'arcade', 'pairs']]);

/* ---------- La Marmotte ---------- */
const SU = ['♥', '♦', '♠', '♣'], RK = ['', 'A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'];
const rk = c => c % 13 + 1, su = c => Math.floor(c / 13), red = c => su(c) < 2, val = c => rk(c) < 11 ? rk(c) : rk(c) < 13 ? 10 : red(c) ? 0 : 15;
const face = c => `<span class="${red(c) ? 'rd' : ''}"><b>${RK[rk(c)]}</b>${SU[su(c)]}</span>`;
const sum = h => h.reduce((a, c) => a + val(c), 0), POWER = { 7: 'peek', 8: 'peek', 9: 'spy', 10: 'spy', 11: 'swap', 12: 'swap' }, power = c => POWER[rk(c)] || (rk(c) === 13 && !red(c) ? 'king' : null);
const saw = local.mmSaw = {}; // what this screen may show for a moment
const mmPut = (g, log) => put('mm', { ...g, log: log || g.log });
const other = w => people.find(p => p !== w);
const endTurn = g => { const n = other(g.turn); const x = { ...g, turn: n, held: null, from: null, act: null }; if (x.call && n === x.call) { x.over = true; } return x; };
G.marmotte = () => {
  const g = get('mm'), M = me(), Yn = you(), Y = esc(Yn);
  const rules = `<details id="mmr"><summary>How it works</summary><div class="stack" style="margin-top:12px"><p>You each have four cards face down and look at two of them once. End with the lowest total.</p><p>Ace to 10 are worth their number, jack and queen 10, black king 15, red king 0.</p><p>On your turn, draw a card or take the top of the discard pile, then swap it with one of yours. A drawn card can be thrown away instead. If you throw a 7 or 8 you look at one of yours, a 9 or 10 one of theirs, a jack or queen swaps two cards unseen, and a black king lets you look at one of theirs and then swap it if you like.</p><p>If one of your cards has the same rank as the top of the discard pile, throw it on at any time. If you are wrong, you pick up an extra card.</p><p>Think you are lowest? Call “Marmotte” at the start of your turn. The other person gets one more turn, then you both turn everything over. If you called and are not lowest, you add 10.</p></div></details>`;
  if (!g) return `<div class="card stack"><p class="q">Let sleeping cards lie</p><p>Four cards each, face down. Remember them, swap them, and wake them up when you think you have the lowest total.</p>${rules}<div><button class="btn" data-act="mm0">Deal the cards</button></div></div>`;
  const mine = g.turn === M, peeking = (g.peek[M] || 0) < 2 && !g.over, H = g.hands, top = g.disc.at(-1), act = mine ? g.act : null, seen = k => saw[k] && saw[k] > Date.now();
  const card = (who, i) => { const k = who + i + ':' + H[who][i], up = g.over || seen(k); return `<button class="mc ${up ? 'up' : ''}" data-act="mc" data-arg="${esc(who)}:${i}" aria-label="${who === M ? 'Your' : `${Y}’s`} card ${i + 1}${up ? `, ${RK[rk(H[who][i])]} ${SU[su(H[who][i])]}` : ', face down'}">${up ? face(H[who][i]) : '<i></i>'}</button>`; };
  const tot = w => sum(H[w]) + (g.call === w && sum(H[w]) >= sum(H[other(w)]) ? 10 : 0);
  let msg = ''; if (g.over) { const a = tot(M), b = tot(Yn); msg = a === b ? 'A draw' : a < b ? 'You win this round' : `${Y} wins this round`; }
  else if (peeking) msg = `Look at ${2 - (g.peek[M] || 0)} of your cards`; else if (Math.min(g.peek[M] || 0, g.peek[Yn] || 0) < 2) msg = `${Y} is still looking`; else if (!mine) msg = `${Y}’s turn`;
  else if (act === 'peek') msg = 'Look at one of your cards'; else if (act === 'spy') msg = `Look at one of ${Y}’s cards`; else if (act === 'swap') msg = local.mmPick == null ? 'Swap: choose one of yours' : `Now one of ${Y}’s`; else if (act === 'king') msg = `Look at one of ${Y}’s cards`; else if (act === 'king2') msg = 'Swap it with one of yours, or leave it'; else if (g.held != null) msg = 'Swap it with one of yours, or throw it'; else msg = 'Your turn';
  return `<div class="card stack"><div class="row sp"><h2>${msg}</h2><span class="muted">${g.call ? `${esc(g.call)} called Marmotte. ` : ''}Rounds: ${esc(people[0])} ${get('ms:' + people[0], 0)}, ${esc(people[1])} ${get('ms:' + people[1], 0)}</span></div>
<div class="table"><p>${Y}${g.over ? `, ${tot(Yn)} points` : ''}</p><div class="hand">${H[Yn].map((_, i) => card(Yn, i)).join('')}</div>
<div class="piles"><button class="mc" data-act="mmdraw" aria-label="Draw a card"><i></i><small>Draw</small></button><button class="mc up" data-act="mmtake" aria-label="Take the discard">${top != null ? face(top) : ''}<small>Discard</small></button>${mine && g.held != null ? `<div class="mc up held" aria-label="In your hand">${face(g.held)}<small>In hand</small></div>` : ''}</div>
<div class="hand">${H[M].map((_, i) => card(M, i)).join('')}</div><p>You${g.over ? `, ${tot(M)} points` : ''}</p></div>
<div class="row">${g.over ? `<button class="btn" data-act="mm0">Next round</button>` : ''}${mine && !peeking && !g.over && g.held != null && g.from === 'draw' ? `<button class="btn" data-act="mmthrow">Throw it${power(g.held) ? ' and use its power' : ''}</button>` : ''}${act ? `<button class="btn o" data-act="mmskip">${act === 'king2' ? 'Leave it' : 'Skip the power'}</button>` : ''}${mine && !peeking && !g.over && g.held == null && !act && !g.call ? `<button class="btn o" data-act="mmcall">Call Marmotte</button>` : ''}${!g.over && !peeking && !act && H[M].length ? `<button class="btn s ${local.snap ? '' : 'o'}" aria-pressed="${!!local.snap}" data-act="mmsnap">${local.snap ? 'Now tap the matching card' : 'I have the same as the discard'}</button>` : ''}</div>${g.log ? `<p class="muted" aria-live="polite">${esc(g.log)}</p>` : ''}${rules}</div>`;
};
const show = (who, i, c, ms = 4000) => { saw[who + i + ':' + c] = Date.now() + ms; setTimeout(paint, ms + 30); };
const drawCard = g => { let { deck, disc } = g; if (!deck.length) { deck = shuffle(disc.slice(0, -1)); disc = disc.slice(-1); } return [deck.at(-1), { ...g, deck: deck.slice(0, -1), disc }]; };
const open2 = g => people.every(p => (g.peek[p] || 0) >= 2);
Object.assign(A, {
  mm0() { const d = shuffle(Array.from({ length: 52 }, (_, i) => i)), first = get('mm')?.first === people[0] ? people[1] : people[0]; local.snap = local.mmPick = null; put('mm', { hands: { [people[0]]: d.slice(0, 4), [people[1]]: d.slice(4, 8) }, disc: [d[8]], deck: d.slice(9), peek: {}, turn: first, first, held: null, act: null, call: null, log: '' }); },
  mmdraw() { const g = get('mm'); if (g.over || g.turn !== me() || g.held != null || g.act || !open2(g)) return; const [c, n] = drawCard(g); if (c == null) return; mmPut({ ...n, held: c, from: 'draw' }, `${me()} drew a card.`); },
  mmtake() { const g = get('mm'); if (g.over || g.turn !== me() || g.held != null || g.act || !open2(g) || !g.disc.length || !g.hands[me()].length) return; mmPut({ ...g, held: g.disc.at(-1), disc: g.disc.slice(0, -1), from: 'disc' }, `${me()} took the discard.`); },
  mmthrow() { const g = get('mm'); if (g.turn !== me() || g.held == null || g.from !== 'draw') return; const c = g.held, p = power(c), n = { ...g, disc: [...g.disc, c], held: null }; if (p && g.hands[p === 'peek' ? me() : you()].length) mmPut({ ...n, act: p }, `${me()} threw ${RK[rk(c)]}${SU[su(c)]}.`); else mmPut(endTurn(n), `${me()} threw ${RK[rk(c)]}${SU[su(c)]}.`); mmEnd(); },
  mmskip() { const g = get('mm'); if (g.turn !== me() || !g.act) return; local.mmPick = null; mmPut(endTurn(g)); mmEnd(); },
  mmcall() { const g = get('mm'); if (g.turn !== me() || g.held != null || g.act || g.call || !open2(g)) return; mmPut({ ...g, call: me(), turn: you() }, `${me()} called Marmotte. One last turn.`); },
  mmsnap() { local.snap = !local.snap; paint(); },
  mc(arg) {
    const g = get('mm'), at = arg.lastIndexOf(':'), who = arg.slice(0, at), i = +arg.slice(at + 1), M = me(), mineC = who === M, c = g.hands[who][i]; if (g.over || c == null) return;
    const H = (w, h) => ({ ...g.hands, [w]: h });
    if ((g.peek[M] || 0) < 2) { if (!mineC || (saw[who + i + ':' + c] || 0) > Date.now()) return; show(who, i, c, 4500); return mmPut({ ...g, peek: { ...g.peek, [M]: (g.peek[M] || 0) + 1 } }); }
    if (!open2(g)) return;
    if (local.snap && mineC) {
      local.snap = false; const top = g.disc.at(-1);
      if (top != null && rk(top) === rk(c)) { mmPut({ ...g, hands: H(M, g.hands[M].filter((_, k) => k !== i)), disc: [...g.disc, c] }, `${M} threw a matching ${RK[rk(c)]}.`); hearts(4); }
      else { const [x, n] = drawCard(g); show(M, i, c, 2500); mmPut({ ...n, hands: { ...n.hands, [M]: x == null ? n.hands[M] : [...n.hands[M], x] } }, `${M} guessed wrong and picked up a card.`); toast('Not a match. You pick up an extra card.'); }
      return;
    }
    if (g.turn !== M) return;
    if (g.act === 'peek' && mineC) { show(M, i, c); mmPut(endTurn(g), `${M} looked at a card.`); return mmEnd(); }
    if (g.act === 'spy' && !mineC) { show(who, i, c); mmPut(endTurn(g), `${M} looked at one of ${who}’s cards.`); return mmEnd(); }
    if (g.act === 'king' && !mineC) { show(who, i, c, 6000); local.mmPick = i; return mmPut({ ...g, act: 'king2' }, `${M} looked at one of ${who}’s cards.`); }
    if (g.act === 'swap' && mineC) { local.mmPick = i; return paint(); }
    if ((g.act === 'swap' && !mineC && local.mmPick != null) || (g.act === 'king2' && mineC && local.mmPick != null)) {
      const a = g.act === 'swap' ? local.mmPick : i, b = g.act === 'swap' ? i : local.mmPick, h1 = [...g.hands[M]], h2 = [...g.hands[you()]]; if (h1[a] == null || h2[b] == null) { local.mmPick = null; return paint(); } [h1[a], h2[b]] = [h2[b], h1[a]]; local.mmPick = null;
      mmPut(endTurn({ ...g, hands: { [M]: h1, [you()]: h2 } }), `${M} swapped card ${a + 1} with ${you()}’s card ${b + 1}.`); return mmEnd();
    }
    if (g.held != null && mineC) { const h = [...g.hands[M]]; h[i] = g.held; mmPut(endTurn({ ...g, hands: H(M, h), disc: [...g.disc, c] }), `${M} swapped card ${i + 1} and threw ${RK[rk(c)]}${SU[su(c)]}.`); return mmEnd(); }
    if (mineC && g.held == null && !g.act) toast('Draw a card or take the discard first.');
  }
});
// Whoever finishes the last turn writes the score once.
function mmEnd() { const g = get('mm'); if (!g.over) return; const t = w => sum(g.hands[w]) + (g.call === w && sum(g.hands[w]) >= sum(g.hands[other(w)]) ? 10 : 0), [a, b] = people.map(t); if (a !== b) { const w = a < b ? people[0] : people[1]; put('ms:' + w, get('ms:' + w, 0) + 1); if (w === me()) hearts(); } }
NEWS.push([/^mm$/, e => e.v && !e.v.over && e.v.turn === me() && e.v.held == null && !e.v.act && ['Your turn at La Marmotte.', 'arcade', 'marmotte']]);

/* ---------- two word banks for drawing ---------- */
function words() { const w = people.indexOf(me()), mine = [...C.sketch.filter((_, i) => i % 2 === w), ...C.sketchBanks[w]], used = get('su:' + me()) || [], free = mine.filter(x => !used.includes(x)), pool = free.length >= 3 ? free : mine, o = shuffle(pool).slice(0, 3); put('su:' + me(), free.length >= 3 ? [...used, ...o] : o); return o; }

return { R, G, A, F, NEWS, know, KN, knowCard, ttCard, nextFresh, both, inbox, unread, mailRow, words, dealt: () => sets().length };
};
