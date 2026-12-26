// Two real-time games for two: Dinner Rush (a shared kitchen) and All the Way Up
// (a climb to the wedding). Each player moves their own character. In the
// kitchen one screen keeps the pots, orders and score for both.
window.Play = X => {
const { S, get, put, esc, people, hearts, $ } = X, me = () => X.me(), you = () => X.you();
const G = {}, A = {}, keys = {}, KEY = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', a: 'l', d: 'r', w: 'u', s: 'd', q: 'l', z: 'u', ' ': 'a', e: 'a', Enter: 'a' };
const together = g => X.partnerIn(g);
const send = (t, d) => S.live(t, { who: me(), ...d }, true);
const playing = () => X.room() === 'arcade' && (X.local.game === 'kitchen' || X.local.game === 'climb') && $('#cv');
addEventListener('keydown', e => { const k = KEY[e.key]; if (!k || !playing() || e.metaKey || e.ctrlKey || /INPUT|TEXTAREA|SELECT|BUTTON|A|SUMMARY/.test(document.activeElement?.tagName) && e.key === 'Enter' || /INPUT|TEXTAREA/.test(document.activeElement?.tagName) || $('#dlg').open) return; e.preventDefault(); if (!e.repeat) press(k); });
addEventListener('keyup', e => { const k = KEY[e.key]; if (k) keys[k] = 0; });
addEventListener('blur', () => Object.keys(keys).forEach(k => keys[k] = 0));
const press = k => { keys[k] = 1; if (X.local.game === 'kitchen' && k === 'a') use(); if (X.local.game === 'climb' && (k === 'a' || k === 'u')) c.want = performance.now(); };
const pad = (up, act) => `<div class="gpad" data-keep="gpad${act}"><div>${[['l', '◀', 'Left'], ...(up ? [['u', '▲', 'Up'], ['d', '▼', 'Down']] : []), ['r', '▶', 'Right']].map(([k, s, n]) => `<button data-k="${k}" aria-label="${n}">${s}</button>`).join('')}</div><button class="big" data-k="a">${act}</button></div>`;
document.addEventListener('pointerdown', e => { const b = e.target.closest?.('[data-k]'); if (!b) return; e.preventDefault(); const k = b.dataset.k; press(k); const off = () => { keys[k] = 0; removeEventListener('pointerup', off); removeEventListener('pointercancel', off); }; addEventListener('pointerup', off); addEventListener('pointercancel', off); });

/* the two of you, drawn on canvas; feet at x,y */
function person(x, cx, cy, i, dir, step, k = 1, hat) {
  x.save(); x.translate(cx, cy); x.scale(k * (dir < 0 ? -1 : 1), k); const sw = Math.sin(step) * 7;
  x.fillStyle = '#2a021055'; x.beginPath(); x.ellipse(0, 1, 16, 4, 0, 0, 7); x.fill();
  x.strokeStyle = '#3d0413'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(-5, -20); x.lineTo(-5 - sw, -2); x.moveTo(5, -20); x.lineTo(5 + sw, -2); x.stroke();
  x.fillStyle = i ? '#2a0210' : '#fff'; x.beginPath(); x.moveTo(-9, -60); x.quadraticCurveTo(0, -66, 9, -60); x.lineTo(16, -14); x.lineTo(-16, -14); x.fill();
  x.strokeStyle = i ? '#ff8a98' : '#e4576c'; x.lineWidth = 2; x.beginPath(); x.moveTo(2, -60); x.lineTo(3, -15); x.stroke();
  x.fillStyle = '#d99a80'; x.beginPath(); x.arc(0, -72, 10.5, 0, 7); x.fill(); x.fillStyle = '#3d0413'; x.beginPath(); x.arc(-1, -74, 11, Math.PI, 0.1); x.quadraticCurveTo(0, -80, -12, -71); x.fill();
  x.fillStyle = '#ff3b57'; x.beginPath(); x.roundRect(-10, -62, 20, 6, 3); x.fill();
  if (hat === 'chef') { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-9, -90, 18, 10, 2); x.arc(-7, -92, 7, 0, 7); x.arc(7, -92, 7, 0, 7); x.arc(0, -96, 8, 0, 7); x.fill(); }
  if (hat === 'crown') for (let a = 0; a < 5; a++) { x.fillStyle = a % 2 ? '#fff' : '#ff6b7d'; x.beginPath(); x.arc(-9 + a * 4.5, -82 - Math.sin(a / 4 * Math.PI) * 3, 3.4, 0, 7); x.fill(); }
  x.restore();
}
const tag = (x, t, cx, cy) => { x.font = '650 15px Figtree, sans-serif'; x.textAlign = 'center'; const w = x.measureText(t).width + 14; x.fillStyle = '#3d0413cc'; x.beginPath(); x.roundRect(cx - w / 2, cy - 11, w, 21, 10); x.fill(); x.fillStyle = '#fff'; x.fillText(t, cx, cy + 5); };
const em = (x, t, cx, cy, s = 34) => { x.font = `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(t, cx, cy); x.textBaseline = 'alphabetic'; };

/* ---------- Dinner Rush ---------- */
const MAP = ['#TMBB#CPH#SS#', 'L.....C.....#', '#.....C.....V', '#.....C.....V', '#.....C.....#', 'X.....C.....X', '##DD##C######'];
const CR = { T: 'tomato', M: 'mushroom', L: 'lettuce', P: 'pasta', H: 'cheese' }, EM = { tomato: '🍅', mushroom: '🍄', lettuce: '🥬', pasta: '🍝', cheese: '🧀' }, CHOP = ['tomato', 'mushroom', 'lettuce'];
const REC = [['Tomato pasta', ['pasta', 'tomato'], 1, 30], ['Mushroom pasta', ['mushroom', 'pasta'], 1, 30], ['Cheesy pasta', ['cheese', 'pasta'], 1, 28], ['Garden salad', ['lettuce', 'tomato'], 0, 24], ['Tomato soup', ['tomato', 'tomato'], 1, 32], ['The works', ['cheese', 'mushroom', 'pasta'], 1, 42], ['Big salad', ['cheese', 'lettuce', 'tomato'], 0, 34]];
const T = 72, ROUND = 150000, COOK = 6500, BURN = 14000;
const k = { st: null, pos: {}, sent: 0, n: 0 };
const solo = () => !together('kitchen'), hostName = () => solo() ? me() : people[0], host = () => hostName() === me();
const at = i => { const r = Math.floor(i / 13), c0 = i % 13; return k.st?.solo && c0 === 6 && r === 3 ? '.' : MAP[r]?.[c0]; };
const home = side => ({ x: side ? 9.5 : 3.5, y: 3.5, dx: 0, dy: -1, step: 0 });
G.kitchen = () => { const b = get('kb'); return `<div class="card stack"><div class="stage" data-keep="kitchen"><canvas id="cv" data-g="kitchen" width="936" height="560" role="img" aria-label="The kitchen"></canvas><div class="over" id="ko"></div></div>${pad(true, 'Use')}<p>${solo() ? `${esc(you())} is not in the kitchen yet. You can cook alone, with a gap in the counter to walk through.` : 'You each have half the kitchen. Pass things over the counter in the middle.'}${b ? ` Best evening so far: ${+b.s} coins.` : ''}</p><details id="kd"><summary>How it works</summary><div class="stack" style="margin-top:12px"><p>Move with the arrow keys and press space to pick up, put down, chop, cook and serve. On a phone, use the buttons.</p><p>Chop tomatoes, mushrooms and lettuce on a board (press four times). Pasta and cheese need no chopping. Hot dishes: put the ingredients in a pot, wait for it to steam, then collect it with a clean plate. Salads: put chopped things straight on a plate. Serve at the red window on the right.</p><p>A pot left too long burns. Empty it with bare hands. You swap sides each round.</p></div></details></div>`; };
A.kstart = () => { if (host()) kstart(); else S.live('kstart', { who: me() }); };
function kstart() { k.n = (get('kn', 0) + 1) % 2; put('kn', k.n); const s = solo(); k.st = { run: 1, solo: s, id: Date.now(), left: ROUND, tiles: {}, held: {}, orders: [], score: 0, served: 0, next: 0, side: { [people[0]]: k.n, [people[1]]: 1 - k.n } }; if (s) k.st.side[me()] = 0; k.oid = 0; order(); order(); place(); push(); }
function place() { k.pos[me()] = home(k.st.side[me()]); k.pos[you()] = home(k.st.side[you()]); k.got = k.st.id; }
const push = () => { k.sent = performance.now(); if (!k.st.solo) send('kst', { st: k.st }); };
function order() { if (k.st.orders.length < 4) k.st.orders.push({ id: ++k.oid, r: X.rnd(REC.length), left: 62000, max: 62000 }); k.st.next = 15000; }
const key2 = a => [...a].sort().join();
function tick(ms) {
  const s = k.st; if (!s?.run) return; s.left -= ms; s.next -= ms; let ch = false; if (s.next <= 0) { order(); ch = true; }
  s.orders = s.orders.filter(o => (o.left -= ms) > 0 || (s.score = Math.max(0, s.score - 5), ch = true, false));
  for (const i in s.tiles) { const t = s.tiles[i]; if (t.k === 'pot' && t.c.length) { const b = t.t; t.t += ms; if ((b < COOK && t.t >= COOK) || (b < BURN + COOK && t.t >= BURN + COOK)) ch = true; } }
  if (s.left <= 0) { s.run = 0; s.left = 0; ch = true; if (s.score > (get('kb')?.s || 0)) put('kb', { s: s.score, at: Date.now() }); }
  if (ch || performance.now() - k.sent > 250) push();
}
// Everything a hand can do with the tile in front of it. Only the host runs this.
function act(who, i) {
  const s = k.st; if (!s?.run) return; const t = at(i), h = s.held[who], it = s.tiles[i], P = p => { s.held[who] = p; }, chopped = x => x.k === 'ing' && (!CHOP.includes(x.n) || x.p >= 1);
  if (!t || t === '.') return;
  if (!h) {
    if (CR[t]) P({ k: 'ing', n: CR[t], p: 0 }); else if (t === 'D') P({ k: 'plate', c: [], hot: 0 });
    else if (t === 'S') { if (it && it.t >= COOK + BURN) delete s.tiles[i]; }
    else if (it) { if (t === 'B' && it.k === 'ing' && !chopped(it)) it.p = Math.min(1, it.p + .25); else { P(it); delete s.tiles[i]; } }
  } else if (t === 'X') { if (h.k === 'plate' && h.c.length) { h.c = []; h.hot = 0; } else P(null); }
  else if (t === 'V') { if (h.k !== 'plate' || !h.c.length) return; const o = s.orders.filter(o => key2(REC[o.r][1]) === key2(h.c) && !!REC[o.r][2] === !!h.hot).sort((a, b) => a.left - b.left)[0]; if (o) { s.score += REC[o.r][3] + Math.round(o.left / o.max * 10); s.served++; s.orders = s.orders.filter(x => x !== o); s.pop = Date.now(); if (s.orders.length < 2) order(); } else s.score = Math.max(0, s.score - 3); P(null); }
  else if (t === 'S') {
    const pot = it || { k: 'pot', c: [], t: 0 }; if (h.k === 'ing' && chopped(h) && h.n !== 'lettuce' && pot.c.length < 3 && pot.t < COOK) { pot.c.push(h.n); pot.t = 0; s.tiles[i] = pot; P(null); }
    else if (h.k === 'plate' && !h.c.length && it && it.t >= COOK && it.t < COOK + BURN) { h.c = it.c; h.hot = 1; delete s.tiles[i]; }
  } else if ('#CB'.includes(t)) {
    if (!it) { s.tiles[i] = h; P(null); } else if (it.k === 'plate' && h.k === 'ing' && chopped(h) && !it.hot && it.c.length < 3) { it.c.push(h.n); P(null); } else if (h.k === 'plate' && it.k === 'ing' && chopped(it) && !h.hot && h.c.length < 3) { h.c.push(it.n); delete s.tiles[i]; }
  }
  push();
}
const front = p => { const c0 = Math.floor(p.x + p.dx * .8), r = Math.floor(p.y + p.dy * .8); return r * 13 + c0; };
function use() { const p = k.pos[me()]; if (!p || !k.st?.run) return; const i = front(p); p.hit = performance.now(); if (host()) act(me(), i); else send('ka', { i }); }
const free = (x, y) => [[-.3, -.25], [.3, -.25], [-.3, .3], [.3, .3]].every(([a, b]) => at(Math.floor(y + b) * 13 + Math.floor(x + a)) === '.');
function drawItem(x, it, cx, cy, z = 1) {
  if (it.k === 'ing') { em(x, EM[it.n], cx, cy, 34 * z); if (it.p >= 1) { x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); for (const d of [-8, 0, 8]) { x.moveTo(cx + d * z - 3, cy - 13 * z); x.lineTo(cx + d * z + 3, cy + 13 * z); } x.stroke(); } else if (it.p > 0) { x.fillStyle = '#3d0413'; x.fillRect(cx - 22, cy + 20, 44, 7); x.fillStyle = '#ffd84d'; x.fillRect(cx - 21, cy + 21, 42 * it.p, 5); } }
  if (it.k === 'plate') { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx, cy + 4, 27 * z, 20 * z, 0, 0, 7); x.fill(); x.strokeStyle = '#e4a9ae'; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, cy + 4, 18 * z, 13 * z, 0, 0, 7); x.stroke(); it.c.forEach((n, j) => em(x, EM[n], cx + (j - (it.c.length - 1) / 2) * 17 * z, cy, 23 * z)); if (it.hot) steam(x, cx, cy - 18 * z); }
}
const steam = (x, cx, cy) => { x.strokeStyle = '#ffffffcc'; x.lineWidth = 3; const o = Math.sin(performance.now() / 250) * 3; x.beginPath(); for (const d of [-8, 4]) { x.moveTo(cx + d, cy); x.quadraticCurveTo(cx + d + 6 + o, cy - 8, cx + d, cy - 16); } x.stroke(); };
function kdraw(x, dt) {
  const s = k.st, cv = x.canvas, slim = cv.clientWidth < 560, top = slim ? 176 : 56; if (cv.height !== 504 + top) cv.height = 504 + top; x.clearRect(0, 0, 936, 504 + top); x.save(); x.translate(0, top);
  for (let r = 0; r < 7; r++) for (let c0 = 0; c0 < 13; c0++) {
    const t = at(r * 13 + c0) || MAP[r][c0], X0 = c0 * T, Y0 = r * T; x.fillStyle = (r + c0) % 2 ? '#ffe3e0' : '#ffd3d0'; x.fillRect(X0, Y0, T, T); if (t === '.') continue;
    x.fillStyle = t === 'V' ? '#d3132f' : t === 'C' ? '#c96a42' : '#7d0d28'; x.fillRect(X0, Y0, T, T); x.fillStyle = t === 'V' ? '#ff4d64' : t === 'C' ? '#e79a6c' : '#a01835'; x.fillRect(X0, Y0, T, T - 12);
    if (CR[t]) { x.fillStyle = '#e0b07a'; x.beginPath(); x.roundRect(X0 + 8, Y0 + 7, 56, 48, 5); x.fill(); x.fillStyle = '#b98450'; x.fillRect(X0 + 8, Y0 + 40, 56, 5); em(x, EM[CR[t]], X0 + 36, Y0 + 29, 32); }
    if (t === 'B') { x.fillStyle = '#f0d2a4'; x.beginPath(); x.roundRect(X0 + 8, Y0 + 10, 56, 42, 6); x.fill(); x.strokeStyle = '#c9a06a'; x.lineWidth = 2; x.stroke(); x.fillStyle = '#ddd'; x.fillRect(X0 + 52, Y0 + 14, 6, 22); x.fillStyle = '#3d0413'; x.fillRect(X0 + 52, Y0 + 36, 6, 12); }
    if (t === 'D') for (let j = 0; j < 3; j++) { x.fillStyle = j % 2 ? '#f6dcdc' : '#fff'; x.beginPath(); x.ellipse(X0 + 36, Y0 + 36 - j * 7, 26, 14, 0, 0, 7); x.fill(); }
    if (t === 'X') { x.fillStyle = '#3d0413'; x.beginPath(); x.roundRect(X0 + 16, Y0 + 8, 40, 46, 8); x.fill(); x.fillStyle = '#ff8a98'; x.fillRect(X0 + 12, Y0 + 10, 48, 7); }
    if (t === 'V' && r === 2) { x.fillStyle = '#fff'; x.font = '650 15px Figtree, sans-serif'; x.textAlign = 'center'; x.fillText('Serve', X0 + 36, Y0 + 66); }
    if (t === 'S') { x.fillStyle = '#2a0210'; x.beginPath(); x.roundRect(X0 + 6, Y0 + 5, 60, 52, 8); x.fill(); const p = s?.tiles[r * 13 + c0]; if (p?.c.length) { x.fillStyle = '#ff6a3d'; x.beginPath(); x.arc(X0 + 36, Y0 + 31, 27, 0, 7); x.fill(); } x.fillStyle = '#b9b2b5'; x.beginPath(); x.arc(X0 + 36, Y0 + 31, 23, 0, 7); x.fill(); x.fillStyle = p?.t >= COOK + BURN ? '#22161a' : p ? '#e8505f' : '#6f676b'; x.beginPath(); x.arc(X0 + 36, Y0 + 31, 18, 0, 7); x.fill();
      if (p) { if (p.t < COOK + BURN) p.c.forEach((n, j) => em(x, EM[n], X0 + 36 + (j - (p.c.length - 1) / 2) * 15, Y0 + 31, 18)); if (p.t < COOK) { x.fillStyle = '#3d0413'; x.fillRect(X0 + 10, Y0 + 58, 52, 8); x.fillStyle = '#8be08b'; x.fillRect(X0 + 11, Y0 + 59, 50 * p.t / COOK, 6); } else if (p.t < COOK + BURN) { steam(x, X0 + 36, Y0 + 10); if (p.t > COOK + BURN * .6 && Math.floor(performance.now() / 250) % 2) em(x, '⚠️', X0 + 56, Y0 + 14, 22); } else em(x, '💨', X0 + 36, Y0 + 28, 30); } }
  }
  if (s) {
    for (const i in s.tiles) { const it = s.tiles[i]; if (it.k !== 'pot') drawItem(x, it, (i % 13) * T + 36, Math.floor(i / 13) * T + 30); }
    const mp = k.pos[me()]; if (mp && s.run) { const i = front(mp), c0 = i % 13, r = Math.floor(i / 13); if (at(i) && at(i) !== '.') { x.strokeStyle = '#ffd84d'; x.lineWidth = 4; x.strokeRect(c0 * T + 3, r * T + 3, T - 6, T - 6); } }
    const who = people.filter(p => k.pos[p] && (p === me() || !s.solo)).sort((a, b) => k.pos[a].y - k.pos[b].y);
    for (const p of who) { const q = k.pos[p]; person(x, q.x * T, q.y * T + 20, people.indexOf(p), q.dx, q.moving ? q.step : 0, .92, 'chef'); const h = s.held[p]; if (h) drawItem(x, h, q.x * T + (q.dx || 0) * 24, q.y * T - 18, .85); tag(x, p, q.x * T, q.y * T + 38); }
  }
  x.restore(); x.fillStyle = '#3d0413'; x.fillRect(0, 0, 936, top);
  if (s && slim) {
    (s.orders || []).forEach((o, i) => { const r = REC[o.r], X0 = 8 + i * 232; x.fillStyle = o.left < 15000 ? '#ffc9c4' : '#fff'; x.beginPath(); x.roundRect(X0, 8, 224, 96, 14); x.fill(); const all = r[2] ? [...r[1].map(n => EM[n]), '🔥'] : r[1].map(n => EM[n]); all.forEach((e, j) => em(x, e, X0 + 112 + (j - (all.length - 1) / 2) * 52, 50, 44)); x.fillStyle = '#d3132f'; x.fillRect(X0 + 12, 88, 200 * Math.max(0, o.left) / o.max, 8); });
    const l = Math.max(0, Math.ceil(s.left / 1000)); x.fillStyle = '#fff'; x.font = '650 46px Figtree, sans-serif'; x.textAlign = 'left'; x.fillText(`${s.score} coins`, 16, 156); x.textAlign = 'right'; x.fillText(`${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')}`, 920, 156);
  } else if (s) { (s.orders || []).forEach((o, i) => { const r = REC[o.r], X0 = 8 + i * 172; x.fillStyle = o.left < 15000 ? '#ffc9c4' : '#fff'; x.beginPath(); x.roundRect(X0, 5, 164, 46, 8); x.fill(); x.fillStyle = '#3d0413'; x.font = '650 14px Figtree, sans-serif'; x.textAlign = 'left'; x.fillText(r[0], X0 + 9, 21); r[1].forEach((n, j) => em(x, EM[n], X0 + 19 + j * 24, 35, 18)); if (r[2]) em(x, '🔥', X0 + 148, 34, 16); x.fillStyle = '#d3132f'; x.fillRect(X0 + 6, 46, 152 * Math.max(0, o.left) / o.max, 3); }); x.fillStyle = '#fff'; x.font = '650 24px Figtree, sans-serif'; x.textAlign = 'right'; const l = Math.max(0, Math.ceil(s.left / 1000)); x.fillText(`${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')}`, 926, 25); x.font = '650 17px Figtree, sans-serif'; x.fillText(`${s.score} coins`, 926, 47); }
}
function kloop(x, dt) {
  const s = k.st; if (s && s.solo !== solo()) { if (s.run && s.solo) k.st = null; else if (s.run && performance.now() - (k.heard || 0) > 6000) k.st = null; }
  if (k.st?.run && !k.st.solo && !host() && performance.now() - k.heard > 8000) k.st = null;
  if (k.st && host()) tick(dt * 1000);
  const p = k.pos[me()]; if (k.st?.run && p) {
    let vx = (keys.r || 0) - (keys.l || 0), vy = (keys.d || 0) - (keys.u || 0); p.moving = vx || vy;
    if (p.moving) { p.dx = vx && !vy ? vx : vy ? 0 : p.dx; p.dy = vy ? vy : 0; const n = Math.hypot(vx, vy), v = 4.7 * dt / n; if (free(p.x + vx * v, p.y)) p.x += vx * v; if (free(p.x, p.y + vy * v)) p.y += vy * v; p.step += dt * 14; }
    if (!k.st.solo && ((p.moving && performance.now() - (k.ps || 0) > 85) || p.was !== !!p.moving || performance.now() - (k.ps || 0) > 1500)) { k.ps = performance.now(); p.was = !!p.moving; send('kp', { x: +p.x.toFixed(2), y: +p.y.toFixed(2), dx: p.dx, dy: p.dy, m: p.moving ? 1 : 0 }); }
  }
  const q = k.pos[you()]; if (q?.tx != null) { q.x += (q.tx - q.x) * Math.min(1, dt * 14); q.y += (q.ty - q.y) * Math.min(1, dt * 14); q.step += dt * 14; }
  kdraw(x, dt);
  const o = $('#ko'), h = !k.st ? `<h2>Dinner Rush</h2><p>Two and a half minutes, hungry guests, one kitchen.</p><button class="btn" data-act="kstart">Open the kitchen</button>` : k.st.run ? '' : `<h2>${k.st.score} coins</h2><p>${k.st.served} ${k.st.served === 1 ? 'dish' : 'dishes'} served${k.st.score >= (get('kb')?.s || 0) && k.st.score ? '. Your best evening yet' : ''}.</p><button class="btn" data-act="kstart">Another round</button>`;
  if (o && o.dataset.h !== h) { o.dataset.h = h; o.innerHTML = h; o.hidden = !h; }
}

/* ---------- All the Way Up ---------- */
const VW = 720, VH = 640, SH = 620;
// x, height, width, kind: m moves, s springs, c crumbles, b blinks, p heart pad, g held up by a pad
const ST = [
  ['The first message', '💬', '#8e0f2b', [[80, 105, 180], [330, 205, 170], [530, 305, 150], [280, 405, 170], [60, 510, 180]]],
  ['The first date', '🥂', '#a01835', [[260, 105, 200], [520, 205, 150], [240, 310, 140, 'm', 110], [60, 415, 150], [330, 515, 180]]],
  ['The first kiss', '💋', '#c4203a', [[60, 100, 170], [290, 190, 110, 's'], [500, 300, 150], [240, 415, 180], [470, 515, 170]]],
  ['Meeting the friends', '🎉', '#d8455c', [[300, 105, 150, 'c'], [110, 205, 140, 'c'], [340, 305, 140, 'c'], [550, 405, 140, 'c'], [300, 510, 180]]],
  ['The distance', '✈️', '#4a2a55', [[40, 105, 170, 'p'], [510, 105, 170, 'p'], [270, 215, 180, 'g'], [60, 320, 140, 'm', 50], [520, 325, 140], [290, 425, 150], [80, 520, 180]]],
  ['The reunion', '🧳', '#e4576c', [[300, 100, 120, 's'], [70, 320, 170], [480, 320, 170], [300, 420, 130, 'm', 130], [110, 520, 180]]],
  ['Moving in', '🏠', '#ee7a80', [[80, 105, 160], [300, 205, 140, 'b', 0], [520, 305, 140, 'b', 1], [300, 405, 140, 'b', 0], [80, 510, 180]]],
  ['The proposal', '💍', '#f4989a', [[280, 100, 160, 'p'], [60, 205, 160, 'g'], [500, 205, 160, 'g'], [290, 310, 150, 'c'], [90, 415, 140, 'm', 60], [380, 510, 190]]],
  ['The last steps', '💐', '#f8b4b0', [[60, 100, 170], [290, 200, 150, 'm', 100], [540, 305, 140, 'c'], [300, 405, 140, 'b', 0], [80, 510, 180]]]];
const c = { p: null, q: null, cam: 0, want: -1e9, falls: {}, fly: [] };
const lvl = () => Math.min(9, get('climb')?.s || 0), pairUp = () => together('climb');
const px = (t, now) => t[3] === 'm' ? t[0] + Math.sin(now / 1100) * t[4] : t[0];
const onPad = (q, s, now) => q && ST[s] && ST[s][3].some(t => (t[3] === 'p' || t[3] === 'g') && q.ground && Math.abs(q.y - (s * SH + t[1])) < 6 && q.x > px(t, now) - 14 && q.x < t[0] + t[2] + 14);
const solid = (s, i, now) => { const t = ST[s][3][i]; if (s > lvl()) return false; if (t[3] === 'c') { const f = c.falls[s + ':' + i]; return !f || now - f < 600 || now - f > 2800; } if (t[3] === 'b') return (now / 1000 + t[4] * 1.7) % 3.4 < 2.3; if (t[3] === 'g') return !pairUp() || onPad(c.p, s, now) || onPad(c.q, s, now); return true; };
G.climb = () => { const w = get('cw', 0); return `<div class="card stack"><div class="stage tall" data-keep="climb"><canvas id="cv" data-g="climb" width="720" height="640" role="img" aria-label="The climb"></canvas><div class="over" id="ko" hidden></div></div>${pad(false, 'Jump')}<p>Arrow keys to run, up or space to jump. At every landing you wait for each other, and your place is saved. ${pairUp() ? `${esc(you())} is climbing with you.` : `${esc(you())} is not here yet. You can climb ahead, but nobody gets married alone.`}${w ? ` Weddings so far: ${+w}.` : ''}</p><div><button class="link" data-act="climb0">Start again from the first message</button></div></div>`; };
A.climb0 = () => { put('climb', { s: 0, id: Date.now() }); c.p = null; };
function cloop(x, dt) {
  const now = Date.now(), L = lvl(); dt = Math.min(dt, .034); const id = get('climb')?.id || 0; if (!c.p || c.id !== id) { c.id = id; c.p = { x: people.indexOf(me()) ? 420 : 300, y: L * SH, vx: 0, vy: 0, ground: 1, dir: 1, step: 0 }; c.cam = L * SH - 90; }
  const p = c.p, v = (keys.r || 0) - (keys.l || 0); if (v) p.dir = v; p.vx += (v * 300 - p.vx) * Math.min(1, dt * (p.ground ? 16 : 9)); p.x = Math.max(16, Math.min(VW - 16, p.x + p.vx * dt)); p.step += Math.abs(p.vx) * dt * .05;
  if (p.ground) p.last = now; if (performance.now() - c.want < 130 && now - (p.last || 0) < 110) { p.vy = 830; p.ground = 0; p.last = 0; c.want = -1e9; }
  if (p.vy > 300 && !p.spr && !keys.u && !keys.a) p.vy -= 2600 * dt; // short tap, short hop
  p.vy -= 2100 * dt; const y0 = p.y; p.y += p.vy * dt; p.ground = 0; if (p.vy <= 0) {
    p.spr = 0; const s0 = Math.max(0, Math.floor((p.y - 2) / SH));
    for (const s of [s0, s0 + 1]) { const f = s * SH; if (y0 >= f - 1 && p.y <= f) { p.y = f; p.vy = 0; p.ground = 1; } if (s < 9) ST[s][3].forEach((t, i) => { const h = f + t[1], a = px(t, now); if (y0 >= h - 1 && p.y <= h && p.x > a - 12 && p.x < a + t[2] + 12 && solid(s, i, now)) { p.y = h; p.vy = 0; p.ground = 1; if (t[3] === 's') { p.vy = 1130; p.ground = 0; p.spr = 1; } if (t[3] === 'm') p.x += Math.cos(now / 1100) * t[4] * dt * 1000 / 1100; if (t[3] === 'c' && !(now - c.falls[s + ':' + i] < 2800)) { c.falls[s + ':' + i] = now; if (pairUp()) send('cf', { i: s + ':' + i }); } } }); }
  }
  const q = c.q, qin = q && pairUp(); if (qin) { q.x += (q.tx - q.x) * Math.min(1, dt * 14); q.y += (q.ty - q.y) * Math.min(1, dt * 14); q.step += q.m ? dt * 14 : 0; }
  // A landing opens the next stage once you are both on it.
  const up = z => z && z.ground && z.y >= (L + 1) * SH - 4; if (L < 9 && up(p) && (qin ? up({ ...q, y: q.ty }) : L < 8) && (!qin || me() === people[0]) && c.opened !== id + ':' + L) { c.opened = id + ':' + L; put('climb', { s: L + 1, id }); if (L === 8) put('cw', get('cw', 0) + 1); }
  if (c.lv !== L) { if (c.lv != null && L > c.lv) { hearts(L === 9 ? 40 : 8); } c.lv = L; }
  if (pairUp() && (performance.now() - (c.ps || 0) > (Math.abs(p.vx) > 8 || !p.ground ? 85 : 700) || c.gr !== p.ground)) { c.ps = performance.now(); c.gr = p.ground; send('cp', { x: Math.round(p.x), y: Math.round(p.y), d: p.dir, g: p.ground, m: Math.abs(p.vx) > 20 ? 1 : 0 }); }
  c.cam += (p.y - 210 - c.cam) * Math.min(1, dt * 5); c.cam = Math.max(-90, c.cam); const Y = y => VH - (y - c.cam);
  const s = Math.max(0, Math.min(8, Math.floor((c.cam + 260) / SH))), g = x.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, ST[Math.min(8, s + 1)][2]); g.addColorStop(1, ST[s][2]); x.fillStyle = g; x.fillRect(0, 0, VW, VH);
  for (let i = 0; i < 22; i++) { const yy = ((i * 137 - c.cam * .35) % 700 + 700) % 700; x.fillStyle = s === 4 ? '#ffffffaa' : '#ffffff2e'; x.beginPath(); x.arc((i * 191) % VW, VH - yy + 30, s === 4 ? 2 : 5 + i % 4 * 3, 0, 7); x.fill(); }
  for (let n = 0; n <= 9; n++) {
    const y = Y(n * SH); if (y < -80 || y > VH + 700) continue; x.fillStyle = '#3d0413'; x.fillRect(0, y, VW, 26); x.fillStyle = '#ffd0d0'; x.fillRect(0, y, VW, 7);
    if (n < 9) { x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = 'italic 500 34px Bodoni, Georgia, serif'; x.fillText(ST[n][0], VW / 2, y - 152); em(x, ST[n][1], VW / 2, y - 34, 50); }
    else { x.strokeStyle = '#fff'; x.lineWidth = 12; x.beginPath(); x.moveTo(250, y); x.lineTo(250, y - 120); x.arc(360, y - 120, 110, Math.PI, 0); x.lineTo(470, y); x.stroke(); for (let a = 0; a < 15; a++) { const t = Math.PI + a / 14 * Math.PI; x.fillStyle = ['#d3132f', '#ff8a98', '#fff'][a % 3]; x.beginPath(); x.arc(360 + Math.cos(t) * 110, y - 120 + Math.sin(t) * 110, 13, 0, 7); x.fill(); } em(x, '💒', 120, y - 40, 74); em(x, '🎂', 590, y - 34, 62); }
  }
  for (let n = Math.max(0, s - 1); n <= Math.min(8, s + 1); n++) ST[n][3].forEach((t, i) => {
    const y = Y(n * SH + t[1]), a = px(t, now), on = solid(n, i, now); if (y < -30 || y > VH + 30) return; x.globalAlpha = on ? 1 : n > L ? .16 : .25; const f = c.falls[n + ':' + i], shake = t[3] === 'c' && f && now - f < 600 ? Math.sin(now / 20) * 3 : 0;
    x.fillStyle = { c: '#e0b07a', b: '#cfa8e0', p: '#ff3b57', g: '#ffd84d', s: '#ff8a98' }[t[3]] || '#fff'; x.beginPath(); x.roundRect(a + shake, y, t[2], 17, 8); x.fill(); x.fillStyle = '#3d041322'; x.beginPath(); x.roundRect(a + shake, y + 10, t[2], 7, 4); x.fill();
    if (t[3] === 'p') em(x, '❤️', a + t[2] / 2, y + 8, 22); if (t[3] === 's') { x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); for (let j = 0; j < 7; j++) x.lineTo(a + 24 + j * (t[2] - 48) / 6, y - (j % 2 ? 9 : 0)); x.stroke(); } x.globalAlpha = 1;
  });
  const end = L === 9; if (qin) { person(x, q.x, Y(q.y), people.indexOf(you()), q.d, q.m ? q.step : 0, .95, end && 'crown'); tag(x, you(), q.x, Y(q.y) - 104); } person(x, p.x, Y(p.y), people.indexOf(me()), p.dir, Math.abs(p.vx) > 20 && p.ground ? p.step * 3 : 0, .95, end && 'crown'); tag(x, me(), p.x, Y(p.y) - 104);
  x.fillStyle = '#ffffff33'; x.fillRect(VW - 18, 20, 6, VH - 40); for (const [z, i] of [[qin && q, people.indexOf(you())], [p, people.indexOf(me())]]) if (z) { x.fillStyle = i ? '#2a0210' : '#fff'; x.beginPath(); x.arc(VW - 15, VH - 20 - (VH - 40) * z.y / (9 * SH), 8, 0, 7); x.fill(); x.strokeStyle = '#ff3b57'; x.lineWidth = 3; x.stroke(); }
  if (!end && up(p)) { x.textAlign = 'center'; tag(x, L === 8 && !qin ? `The wedding waits for ${you()}` : `Waiting for ${you()} to catch up`, VW / 2, 34); }
  if (end) { for (let i = 0; i < 40; i++) { x.fillStyle = ['#fff', '#ff6b7d', '#ffd84d', '#d3132f'][i % 4]; x.save(); x.translate((i * 97 + Math.sin(now / 700 + i) * 20) % VW, (now / 9 + i * 71) % VH); x.rotate(now / 400 + i); x.fillRect(-5, -3, 10, 6); x.restore(); } x.fillStyle = '#8e0f22'; x.textAlign = 'center'; x.font = 'italic 500 46px Bodoni, Georgia, serif'; x.fillText('Just married', VW / 2, 74); x.font = '500 20px Figtree, sans-serif'; x.fillText('on 31st Street', VW / 2, 104); }
}

/* ---------- shared loop ---------- */
let raf, lastT = 0;
function loop(t) { const v = $('#cv'); if (!v) { raf = null; return; } const dt = Math.min(.1, (t - lastT) / 1000 || 0); lastT = t; if (!v._x) v._x = v.getContext('2d'); (v.dataset.g === 'kitchen' ? kloop : cloop)(v._x, dt); raf = requestAnimationFrame(loop); }
const bind = () => { const cv = $('#cv'); if (cv && !cv._b) { cv._b = 1; cv.parentNode.scrollIntoView({ block: 'center' }); } if (cv && !raf) { lastT = performance.now(); raf = requestAnimationFrame(loop); } };
function live(type, d) {
  if (d.who !== you()) return;
  if (type === 'kst' && !host()) { k.heard = performance.now(); const n = !k.st || k.st.id !== d.st.id; k.st = d.st; if (n || k.got !== d.st.id) place(); }
  if (type === 'kp') { k.heard = performance.now(); const q = k.pos[d.who] ||= home(1); Object.assign(q, { tx: d.x, ty: d.y, dx: d.dx, dy: d.dy, moving: d.m }); }
  if (type === 'ka' && host()) act(d.who, d.i); if (type === 'kstart' && host()) kstart();
  if (type === 'cp') { c.q ||= { x: d.x, y: d.y, step: 0 }; if (Math.abs(c.q.y - d.y) > 500) Object.assign(c.q, { x: d.x, y: d.y }); Object.assign(c.q, { tx: d.x, ty: d.y, d: d.d, ground: d.g, m: d.m }); } if (type === 'cf') c.falls[d.i] = Date.now();
}
return { G, A, bind, live, _: { k, c, act, keys, MAP, ST } };
};
