{
const S = Sync, C = CONTENT, { people } = STREET;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const safeUrl = u => /^(https?|facetime):/i.test(u || '') ? u : '';
let me = S.store.get('me'), code = S.store.get('code'), you = people.find(p => p !== me);
const get = S.get, put = (k, v) => S.set(k, v, me), list = S.list;
const byNew = (a, b) => b.t - a.t;
let room = 'home', partner = { seen: 0, room: null }, local = {};
const here = () => Date.now() - partner.seen < 45000;
const tzOf = w => get('p:' + w)?.tz;
const when = (t, tz) => { try { return new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: tz || undefined }).format(t); } catch { return new Date(t).toLocaleString(); } };
const clock = tz => { try { return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', timeZone: tz || undefined }).format(Date.now()); } catch { return ''; } };
const HEART = c => `<svg viewBox="0 0 40 36" aria-hidden="true"><path class="${c || ''}" ${c ? '' : 'fill="currentColor"'} d="M20 35C-9 16 4-7 20 8 36-7 49 16 20 35z"/></svg>`;

/* ---------- little pieces ---------- */
function toast(msg, act) {
  const d = document.createElement('div'); d.className = 'toast';
  const s = document.createElement('span'); s.textContent = msg; d.append(s);
  if (act) { const b = document.createElement('button'); b.className = 'btn s'; b.textContent = act[0]; b.onclick = () => { d.remove(); act[1](); }; d.append(b); }
  $('#toasts').append(d); d.addEventListener('click', () => d.remove());
  while ($('#toasts').children.length > (innerWidth < 600 ? 1 : 3)) $('#toasts').firstChild.remove();
  setTimeout(() => d.remove(), act ? 9000 : 4500);
}
function floatUp(html, n = 1) {
  for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.innerHTML = html; e.style.cssText = `left:${8 + rnd(82)}%;color:${pick(['#fff', '#ffb3bd', '#ff4d64'])};--dx:${rnd(160) - 80}px;--r:${rnd(70) - 35}deg;animation-delay:${i * 90}ms`; $('#float').append(e); setTimeout(() => e.remove(), 4200 + i * 90); }
}
const hearts = (n = 14) => floatUp(HEART(), n);
function dialog(html) { const d = $('#dlg'); d.innerHTML = html + `<p style="margin-top:14px"><button class="link" data-act="close">Close</button></p>`; if (!d.open) d.showModal(); d.scrollTop = 0; }
const head = (title, text) => `<header class="rhead"><a class="back" href="#/home">Back to the street</a><div class="row sp"><h1>${title}</h1>${room !== 'home' ? `<button class="btn w s" data-act="ask">Ask ${esc(you)} to join me here</button>` : ''}</div><p>${text}</p></header>`;
const go = r => { location.hash = '#/' + r; };

/* ---------- sealed answers: you see theirs once you have given yours ---------- */
function duo(id, hint = 'Write your answer') {
  const m = get(`a:${id}:${me}`), t = get(`a:${id}:${you}`), Y = esc(you);
  if (m == null) return `<form class="stack" data-form="answer" data-arg="${esc(id)}"><label for="t-${esc(id)}">${hint}</label><textarea id="t-${esc(id)}" name="x" required maxlength="2000"></textarea><div class="row sp"><span class="muted">${t != null ? `${Y} has answered. Send yours to unseal it.` : `${Y} sees it once they answer too.`}</span><button class="btn">Seal my answer</button></div></form>`;
  return `<div class="g2" style="gap:12px"><div class="ans"><b>You</b>${esc(m)}</div>${t != null ? `<div class="ans"><b>${Y}</b>${esc(t)}</div>` : `<div class="ans sealed"><b>${Y}</b>Sealed until they answer</div>`}</div><button class="link" data-act="unanswer" data-arg="${esc(id)}">Change my answer</button>`;
}
const FLAT = Object.entries(C.decks).filter(([k]) => k !== 'dark').flatMap(([k, d]) => d.items.map((q, i) => [k + ':' + i, q]));
const today = () => FLAT[(Math.floor(Date.now() / 864e5) * (FLAT.length % 7 ? 7 : 11)) % FLAT.length];
const qText = id => { const [d, i] = id.split(':'); return d === 'c' ? get('cq:' + i)?.q : C.decks[d]?.items[i]; };
const waitingQ = () => list('a:').filter(e => e.id.endsWith(':' + you)).map(e => e.id.slice(0, -you.length - 1)).filter(id => qText(id) && get(`a:${id}:${me}`) == null);

/* ---------- flowers ---------- */
function bloom(k, x, y, s = 1) {
  const c = C.flowers[k].c, P = (n, rx, ry, d, col, o = 0) => Array.from({ length: n }, (_, i) => `<ellipse cx="0" cy="${-d}" rx="${rx}" ry="${ry}" fill="${col}" transform="rotate(${i * 360 / n + o})"/>`).join('');
  const G = {
    rose: `<circle r="19" fill="${c}"/>${P(5, 11, 9, 11, '#e4304a')}<circle r="10" fill="#a80d25"/><path d="M-6 0a6 6 0 1 1 6 6 4 4 0 1 1 3-7" fill="none" stroke="#ff8a98" stroke-width="2"/>`,
    tulip: `<path d="M-15-12q2 12 0 14 0 18 15 18t15-18q-2-2 0-14l-9 8-6-13-6 13z" fill="${c}"/><path d="M0-17l-6 13q0 18 6 24 6-6 6-24z" fill="#ff9aa6"/>`,
    peony: `${P(9, 9, 11, 13, c)}${P(7, 7, 9, 7, '#ff8a98', 20)}<circle r="6" fill="#d3425a"/>`,
    daisy: `${P(12, 4.2, 10, 12, c)}<circle r="6.5" fill="#f5b83d"/>`,
    poppy: `${P(4, 14, 13, 9, c)}<circle r="6" fill="#3d0413"/><circle r="2.4" fill="#ffb3bd"/>`,
    lavender: Array.from({ length: 6 }, (_, i) => `<ellipse cx="${i % 2 ? 5 : -5}" cy="${14 - i * 8}" rx="6" ry="6" fill="${i % 2 ? c : '#9a6bb3'}"/>`).join('') + `<ellipse cy="-34" rx="4.5" ry="6" fill="${c}"/>`
  };
  return `<g transform="translate(${x} ${y}) scale(${s})">${G[k] || Garden.blooms[k]?.(c) || ''}</g>`;
}
function bouquet(stems) {
  const pos = [[165, 82], [112, 100], [218, 100], [138, 146], [192, 146], [72, 144], [258, 144], [165, 182], [165, 34]];
  const f = stems.filter(k => C.flowers[k]).slice(0, 9);
  return `<svg class="bq" viewBox="0 0 330 380" role="img" aria-label="Bouquet of ${esc(f.map(k => C.flowers[k].n).join(', ')) || 'nothing yet'}">${f.map((_, i) => `<path d="M${pos[i][0]} ${pos[i][1]}Q${(pos[i][0] + 165) / 2} 200 165 300" stroke="#2f6b45" stroke-width="4" fill="none"/>`).join('')}<path d="M72 190q93 60 186 0l-68 118q-25 14-50 0z" fill="#ffd0d0"/><path d="M72 190q93 60 118 118-25 14-50 0z" fill="#ffb3bd"/>${f.map((k, i) => bloom(k, ...pos[i], 1.35)).reverse().join('')}<path d="M138 296h54v14h-54z" fill="#d3132f"/><path d="M160 306l-24 58 12-3 5 11 14-62zM170 306l24 58-12-3-5 11-14-62z" fill="#d3132f"/></svg>`;
}

/* ---------- rooms ---------- */
const lit = () => Array.from({ length: 31 }, (_, i) => get(`w:${you}:${i}`) || get(`w:${me}:${i}`) ? 1 : 0);
const dates = () => list('d:').sort((a, b) => a.v.at - b.v.at);
const upcoming = () => dates().filter(d => d.v.at > Date.now() - 3 * 36e5);
function until(t) { let s = Math.max(0, Math.floor((t - Date.now()) / 1000)); const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return [[d, 'days'], [h, 'hours'], [m, 'min'], [s % 60, 'sec']]; }
const count = t => `<div class="count" data-until="${+t}">${until(t).map(([n, l]) => `<div><b>${n}</b>${l}</div>`).join('')}</div>`;
function together() {
  const s = get('start'); if (!s) return null;
  const [y, m, d] = s.split('-').map(Number), n = new Date(); let mo = (n.getFullYear() - y) * 12 + n.getMonth() + 1 - m; if (n.getDate() < d) mo--;
  return { mo, days: Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(y, m - 1, d)) / 864e5) };
}
const DIR = [['tonight', 'Tonight’s set', 'A fresh mix of questions, picks and dares for each date.'], ['mailbox', 'Your mailbox', 'Where everything you send each other arrives.'], ['home31', 'Number 31', '31 windows, 31 little notes. Fill yours, open theirs.'], ['cafe', 'Café Trente et Un', 'Questions with sealed answers, from easy to after dark.'], ['arcade', 'The Arcade', 'Eleven games for two, from cards to a shared kitchen.'], ['bureau', 'Bureau of Good Ideas', 'Say yes or no to date ideas. Matches light up.'], ['station', 'The Station', 'Plan dates in both your time zones and count down.'], ['maison', 'Maison 31', 'Furnish your future home. You both have to approve.'], ['cinema', 'The Cinema', 'Press play at the same second and react together.'], ['booth', 'The Photo Booth', 'Two cameras, one strip.'], ['florist', 'The Florist', 'Bouquets, cactus and potted plants.'], ['post', 'The Post Office', 'Letters for now, for later, or for when they need it.']];

const R = {};
R.home = () => {
  const L = lit(), tg = together(), nx = upcoming()[0], [qid, q] = today(), mail = M.inbox().filter(i => !i.read && !i.locked);
  return `<section class="hero"><div class="ttl"><div class="wrap"><h1>Meet me on 31st Street</h1></div></div><div class="scene" data-keep="scene${L.join('')}">${Street.svg(people.map(esc), L)}</div>${walkbar()}</section>
<section class="tonight"><div class="wrap g2">
<div class="stack"><div class="card d stack"><h2>${nx ? esc(nx.v.what) : 'No date on the board yet'}</h2>${nx ? count(nx.v.at) + `<p class="muted">${esc(when(nx.v.at))} for you${tzOf(you) ? `, ${esc(when(nx.v.at, tzOf(you)))} for ${esc(you)}` : ''}</p>` : `<p>Pick an idea at the Bureau, or put an evening on the departures board.</p>`}<div class="row"><a class="btn w" href="#/station">${nx ? 'See the plan' : 'Plan a date'}</a>${safeUrl(get('call')) ? `<a class="btn o" target="_blank" rel="noopener noreferrer" href="${esc(safeUrl(get('call')))}">Open our call</a>` : ''}</div></div>
<div class="card b stack"><h2>Your mailbox</h2>${mail.length ? `<ul class="mails">${mail.slice(0, 4).map(M.mailRow).join('')}</ul><div><a class="btn s" href="#/mailbox">Open the mailbox${mail.length > 4 ? ` (${mail.length} new)` : ''}</a></div>` : `<p>All quiet. Send ${esc(you)} something: <a href="#/florist">flowers</a>, <a href="#/post">a letter</a> or <a href="#/home31">a lit window</a>.</p>`}</div></div>
<div class="stack"><div class="card stack"><p class="muted">Question of the day</p><p class="q">${esc(q)}</p>${duo(qid)}</div><div class="card d stack"><h2>Tonight’s set</h2><p>A fresh mix of questions, quick picks and dares, so no two dates are the same.</p><div><a class="btn w" href="#/tonight">${get('curset') && get('set:' + get('curset')) ? 'Carry on with your set' : 'Deal one'}</a></div></div></div></div>
<div class="wrap" style="padding-top:clamp(36px,5vw,64px)"><div class="g2" style="align-items:center"><div class="hands" data-keep="hold"><button class="hold" id="hold" aria-label="Press and hold to hold hands">${HEART()}</button><p id="holdt" aria-live="polite">Press and hold</p></div><div class="stack"><h2>Hold my hand for a second</h2><p>Press and hold the heart. When you are both holding it at the same moment, you will know.${get('hh') ? ` You have held hands ${get('hh')} ${get('hh') === 1 ? 'time' : 'times'} here.` : ''}</p>${tg ? `<div class="count"><div><b>${tg.mo}</b>months together</div><div><b>${tg.days}</b>days in all</div></div>` : `<p><button class="btn w s" data-act="settings">Add the day you got together</button></p>`}</div></div></div></section>
<section class="dir"><div class="wrap"><h2 style="margin-bottom:20px">Every door on the street</h2><ul class="g3" style="column-gap:32px;row-gap:0">${DIR.map(([k, t, d]) => `<li><a href="#/${k}"><h3>${t}</h3><p>${d}</p></a></li>`).join('')}</ul></div></section>`;
};

R.home31 = () => {
  const mine = local.wmine, from = mine ? me : you, n = Array.from({ length: 31 }, (_, i) => get(`w:${from}:${i}`)).filter(Boolean).length;
  return `<div class="wrap">${head('Number 31', 'One window for every month so far. Put a note behind each one, and it lights up for the other to open.')}
<div class="row sp" style="margin-bottom:22px"><div class="chips"><button class="chip" aria-pressed="${!mine}" data-act="wtab" data-arg="">For you, from ${esc(you)}</button><button class="chip" aria-pressed="${!!mine}" data-act="wtab" data-arg="1">For ${esc(you)}, from you</button></div><p>${n} of 31 ${mine ? 'written' : 'lit'}</p></div>
${!n && !mine ? `<p style="margin-bottom:22px">No lights yet. They come on as ${esc(you)} writes. Meanwhile, you could start on theirs.</p>` : ''}
<div class="wins">${C.windows.map((p, i) => { const v = get(`w:${from}:${i}`), o = get(`wo:${from}:${i}`); return `<button class="wn1 ${v ? (o ? 'seen' : 'lit') : ''}" ${!mine && !v ? 'disabled' : ''} data-act="${mine ? 'wwrite' : 'wopen'}" data-arg="${i}" aria-label="Window ${i + 1}${v ? (o ? ', opened' : ', lit') : ', dark'}">${i + 1}</button>`; }).join('')}</div></div>`;
};

R.cafe = () => {
  const cur = get('cafe') || { d: 'us', i: 0 }, cq = list('cq:').sort((a, b) => a.t - b.t), own = cur.d === 'c';
  const D = own ? cq.map(e => ['c:' + e.id, e.v.q]) : C.decks[cur.d].items.map((q, i) => [cur.d + ':' + i, q]);
  const i = D.length ? ((cur.i % D.length) + D.length) % D.length : 0, w = waitingQ();
  return `<div class="wrap">${head('Café Trente et Un', 'Take a table and a question. You both see the same card, and answers stay sealed until you have each written one.')}
<div class="chips" style="margin-bottom:16px">${[...Object.entries(C.decks).map(([k, d]) => [k, d.name]), ['c', 'Our own']].map(([k, n]) => `<button class="chip" aria-pressed="${cur.d === k}" data-act="deck" data-arg="${k}">${n}</button>`).join('')}</div>
<div class="card stack" style="gap:24px">${D.length ? `<p class="q">${esc(D[i][1])}</p>${duo(D[i][0])}<div class="row sp"><button class="btn s o" data-act="card" data-arg="${i - 1 + D.length}">Previous</button><span class="muted">Card ${i + 1} of ${D.length}, ${D.filter(x => M.both(x[0])).length} answered together</span><button class="btn s" data-act="card" data-arg="${M.nextFresh(i, D.length, n => D[n][0])}">Next card</button></div>` : `<p class="q">Your own deck is empty. Write the first question below.</p>`}</div>
<div class="g2" style="margin-top:20px"><form class="card b stack" data-form="ownq"><h2>Write a question</h2><label for="ownq">Something you have always wanted to ask</label><input id="ownq" name="x" required maxlength="240"><div><button class="btn">Add to our deck</button></div></form>
<div class="card d stack"><h2>Waiting for you</h2>${w.length ? `<ul class="stack">${w.slice(0, 6).map(id => `<li class="row sp" style="flex-wrap:nowrap"><span>${esc(qText(id))}</span><button class="btn w s" data-act="jump" data-arg="${esc(id)}">Answer</button></li>`).join('')}</ul>` : `<p>Nothing sealed right now. When ${esc(you)} answers a card you have not, it lands here.</p>`}</div></div></div>`;
};

/* ---------- arcade ---------- */
const GAMES = [['four', 'Four Hearts', 'Line up four before they do.'], ['sketch', 'Sketch and Guess', 'One draws, the other shouts words.'], ['meld', 'Mind Meld', 'Two words become one. How fast can you meet?'], ['word', 'Secret Word', 'Hide a word for each other. Eight tries.'], ['tt', 'This or That', 'Quick picks. How alike are you?'], ['know', 'How Well Do You Know Me', 'They answer, you guess, they judge.'], ['tod', 'Truth or Dare', 'Spin the bottle. No hiding.'], ['pairs', 'Pairs', 'A memory game made from your own answers.'], ['marmotte', 'La Marmotte', 'Four sleeping cards. Remember them, swap them, stay low.'], ['kitchen', 'Dinner Rush', 'One kitchen, two cooks, hungry guests.'], ['climb', 'All the Way Up', 'Climb from the first message to the wedding, together.']];
R.arcade = () => local.game ? `<div class="wrap">${head(GAMES.find(g => g[0] === local.game)[1], GAMES.find(g => g[0] === local.game)[2])}<div class="chips" style="margin-bottom:16px"><button class="chip" data-act="game" data-arg="">All games</button>${GAMES.filter(g => g[0] !== local.game).map(g => `<button class="chip" data-act="game" data-arg="${g[0]}">${g[1]}</button>`).join('')}</div>${G[local.game]()}</div>`
  : `<div class="wrap">${head('The Arcade', 'Every game remembers where you stopped, so you can play live or leave your move for later.')}<div class="g3">${GAMES.map(([k, t, d]) => `<button class="card tile" data-act="game" data-arg="${k}"><h2>${t}</h2><span class="muted">${d}</span></button>`).join('')}</div></div>`;
const G = {};
function four(m, first) {
  const g = Array.from({ length: 42 }, () => -1); let last = -1;
  m.forEach((c, i) => { for (let r = 5; r >= 0; r--) if (g[r * 7 + c] < 0) { g[last = r * 7 + c] = (first + i) % 2; break; } });
  let win = null;
  for (let r = 0; r < 6 && !win; r++) for (let c = 0; c < 7 && !win; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const L = [0, 1, 2, 3].map(k => [r + dr * k, c + dc * k]); if (L.some(([a, b]) => a > 5 || b < 0 || b > 6)) continue;
    const ix = L.map(([a, b]) => a * 7 + b); if (g[ix[0]] >= 0 && ix.every(x => g[x] === g[ix[0]])) { win = ix; break; }
  }
  return { g, last, win };
}
G.four = () => {
  const s = get('four') || { m: [], first: 0 }, { g, last, win } = four(s.m, s.first), t = (s.first + s.m.length) % 2, mi = people.indexOf(me), over = win || s.m.length === 42;
  const fresh = local.fourN !== s.m.length; local.fourN = s.m.length;
  return `<div class="card stack"><h2 style="text-align:center">${win ? (g[win[0]] === mi ? 'You win this one' : `${esc(you)} wins this one`) : over ? 'A perfect draw' : t === mi ? 'Your move' : `${esc(you)} to move`}</h2><div class="board">${g.map((v, i) => `<button class="cell ${win?.includes(i) ? 'win' : ''} ${i === last && fresh ? 'new' : ''}" data-act="drop" data-arg="${i % 7}" aria-label="Column ${i % 7 + 1}, row ${Math.floor(i / 7) + 1}: ${v < 0 ? 'empty' : esc(people[v])}">${v < 0 ? '' : HEART('h' + v)}</button>`).join('')}</div><div class="row sp"><span class="muted">${esc(people[0])} is red, ${esc(people[1])} is white. Wins: ${get('fs:' + people[0], 0)} to ${get('fs:' + people[1], 0)}</span><button class="btn s ${over ? '' : 'o'}" data-act="four0">${over ? 'Play again' : 'Start over'}</button></div></div>`;
};
G.sketch = () => {
  const s = get('sk') || { n: 0 }, mine = s.drawer === me;
  if (!s.drawer || s.solved) return `<div class="card stack">${s.solved ? `<p class="q">${s.solved === 'skip' ? `It was “${esc(s.word)}”` : `Yes, “${esc(s.word)}”!`}</p>` : '<p class="q">Who holds the pencil?</p>'}<div class="row"><button class="btn" data-act="sknew">I will draw</button></div><p class="muted">You and ${esc(you)} draw from separate word lists, so nobody has seen the other’s words. Best played while you are both here. ${here() ? `${esc(you)} is on the street now.` : `${esc(you)} is away at the moment.`}</p>${s.solved && ink.length ? `<canvas id="pad" data-keep="pad" width="960" height="720"></canvas>` : ''}</div>`;
  if (!s.word) return `<div class="card stack">${mine ? `<p class="q">Choose something to draw</p><div class="row">${s.opts.map(w => `<button class="btn" data-act="skword" data-arg="${esc(w)}">${esc(w)}</button>`).join('')}</div>` : `<p class="q">${esc(you)} is choosing a word</p>`}</div>`;
  return `<div class="g2 wide" id="skg"><div class="card stack"><div class="row sp"><h2>${mine ? `Draw “${esc(s.word)}”` : esc(s.word.replace(/[^ ]/g, '_ '))}</h2>${mine ? `<button class="btn s o" data-act="inkclear">Clear</button>` : `<span class="muted">${s.word.replace(/ /g, '').length} letters</span>`}</div><canvas id="pad" class="${mine ? 'can' : ''}" data-keep="pad" width="960" height="720" aria-label="Drawing"></canvas>${mine ? `<div class="row">${['#3d0413', '#d3132f', '#ff8a98', '#f5b83d', '#2f6b45', '#2f62b5'].map((c, i) => `<button class="swatch" style="background:${c}" aria-label="${['Wine', 'Red', 'Pink', 'Yellow', 'Green', 'Blue'][i]}" aria-pressed="${pen === c}" data-act="pen" data-arg="${c}"></button>`).join('')}<button class="chip" aria-pressed="${pen === '#ffffff'}" data-act="pen" data-arg="#ffffff">Eraser</button></div>` : ''}</div>
<div class="card b stack"><h2>${mine ? 'Their guesses' : 'Your guesses'}</h2><ul class="list">${guesses.slice(-8).map(g => `<li><span>${esc(g)}</span></li>`).join('') || '<li><span>None yet</span></li>'}</ul>${mine ? '' : `<form class="stack" data-form="guess"><label for="gs">What is it?</label><input id="gs" class="bigin" name="x" autocomplete="off" required maxlength="60"><button class="btn">Guess</button></form>`}<button class="link" data-act="skskip">Give up and show the word</button></div></div>`;
};
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
G.meld = () => {
  const s = get('meld') || { g: 0, r: 0 }, K = r => `a:meld:${s.g}:${r}:`, m = get(K(s.r) + me), t = get(K(s.r) + you), both = m != null && t != null, hit = both && norm(m) === norm(t);
  const prev = Array.from({ length: s.r }, (_, r) => [get(K(r) + people[0]), get(K(r) + people[1])]);
  return `<div class="g2"><div class="card stack">${hit ? `<p class="q">“${esc(m)}”. You met in ${s.r + 1} ${s.r ? 'rounds' : 'round'}.</p><div><button class="btn" data-act="meld0">Play again</button></div>` : both ? `<p class="q">“${esc(m)}” and “${esc(t)}”</p><p>Now both think of the one word that sits between them.</p><div><button class="btn" data-act="meldnext" data-arg="${s.r + 1}">Next round</button></div>` : m != null ? `<p class="q">You said “${esc(m)}”</p><p>Waiting for ${esc(you)}’s word.</p>` : `<p class="q">${s.r ? `What sits between “${esc(prev[s.r - 1][0])}” and “${esc(prev[s.r - 1][1])}”?` : 'Say any word at all'}</p><form class="stack" data-form="meld" data-arg="meld:${s.g}:${s.r}"><label for="mw${s.g}${s.r}">Your word</label><input id="mw${s.g}${s.r}" name="x" autocomplete="off" required maxlength="40"><button class="btn">Lock it in</button></form>${t != null ? `<p class="muted">${esc(you)} has locked in a word.</p>` : ''}`}</div>
<div class="card d stack"><h2>The path so far</h2>${prev.length ? `<ul class="stack">${prev.map(p => `<li>${esc(p[0])} and ${esc(p[1])}</li>`).join('')}</ul>` : '<p>Each round, aim for the word in the middle of the last two. You win when you both say the same one.</p>'}</div></div>`;
};
function score(g, w) { const r = [...g].map((c, i) => c === w[i] ? 'g' : 'n'), rest = [...w].filter((c, i) => r[i] !== 'g'); [...g].forEach((c, i) => { if (r[i] === 'n') { const k = rest.indexOf(c); if (k >= 0) { r[i] = 'y'; rest.splice(k, 1); } } }); return r; }
const wgrid = (w, gs, show, n) => `<div class="letters">${Array.from({ length: n }, (_, r) => `<div>${[...w].map((_, i) => { const g = gs[r]; return `<span class="lt ${g ? score(g, w)[i] : ''}">${g && show ? esc(g[i]) : ''}</span>`; }).join('')}</div>`).join('')}</div>`;
G.word = () => {
  const side = (who) => { const s = get('word:' + who); if (!s) return null; const g = get('wg:' + who); return { ...s, gs: g?.n === s.n ? g.g : [] }; };
  const A = side(me), B = side(you), max = s => s.tries || 6, fin = s => s && (s.gs.includes(s.w) || s.gs.length >= max(s));
  return `<div class="g2"><div class="card stack"><h2>${A ? `${esc(you)} hid this for you` : `${esc(you)} has not hidden a word yet`}</h2>${A ? wgrid(A.w, A.gs, 1, max(A)) + (fin(A) ? `<p>${A.gs.includes(A.w) ? `Found in ${A.gs.length}.` : `So close. It was “${esc(A.w)}”.`} Now wait for a new one.</p>` : `<form class="stack" data-form="wguess"><label for="wgi">${A.w.length} letters, ${max(A) - A.gs.length} ${max(A) - A.gs.length === 1 ? 'try' : 'tries'} left<input id="wgi" class="bigin" name="x" required autocomplete="off" autocapitalize="characters" maxlength="20"></label><button class="btn">Try this word</button></form><p class="muted">Red is right, pink is in the wrong place.</p>`) : '<p>Hide one for them in the meantime.</p>'}</div>
<div class="card b stack"><h2>${B && !fin(B) ? `${esc(you)} is working on yours` : `Hide a word for ${esc(you)}`}</h2>${B ? wgrid(B.w, B.gs, 1, max(B)) + `<p>Your word: “${esc(B.w)}”. ${fin(B) ? (B.gs.includes(B.w) ? 'They found it.' : 'It beat them.') : ''}</p>` : ''}${!B || fin(B) ? `<form class="stack" data-form="whide"><label for="whi">3 to 8 letters, any language you share</label><input id="whi" name="x" required autocomplete="off" maxlength="20"><button class="btn">Hide it</button></form>` : ''}</div></div>`;
};
G.tt = () => {
  const n = get('tt', 0) % C.thisthat.length, m = get(`a:tt:${n}:${me}`), t = get(`a:tt:${n}:${you}`); let both = 0, same = 0;
  C.thisthat.forEach((_, i) => { const a = get(`a:tt:${i}:${me}`), b = get(`a:tt:${i}:${you}`); if (a != null && b != null) { both++; if (a === b) same++; } });
  return `<div class="card stack" style="gap:22px">${M.ttCard(n)}<div class="row sp"><button class="btn s o" data-act="ttgo" data-arg="${n + C.thisthat.length - 1}">Previous</button><span class="muted">${n + 1} of ${C.thisthat.length}${both ? `. You agree on ${same} of ${both}` : ''}</span><button class="btn s" data-act="ttgo" data-arg="${M.nextFresh(n, C.thisthat.length, i => 'tt:' + i)}">Next pair</button></div></div>`;
};
G.know = () => {
  const n = get('know', 0) % M.KN;
  const pts = w => list('kv:').filter(e => e.v === 'yes' && people[(e.id % 2) ^ 1] === w).length;
  return `<div class="card stack" style="gap:22px">${M.knowCard(n)}<div class="row sp"><button class="btn s o" ${n ? '' : 'disabled'} data-act="knowgo" data-arg="${n - 1}">Previous</button><span class="muted">${esc(people[0])} ${pts(people[0])}, ${esc(people[1])} ${pts(people[1])}</span><button class="btn s" data-act="knowgo" data-arg="${M.nextFresh(n, M.KN, i => 'know:' + i)}">Next question</button></div></div>`;
};
const spun = {};
G.tod = () => {
  const s = get('tod') || { n: 0, ang: 0 }, wait = 2700 - (Date.now() - (spun[s.n] || 0)), busy = wait > 0; if (busy) setTimeout(paint, wait + 20);
  setTimeout(() => { const b = $('#btl'); if (b) b.style.transform = `rotate(${s.ang}deg)`; }, 30);
  return `<div class="card stack"><div class="bottle" data-keep="bottle"><span>${esc(people[0])}</span><span>${esc(people[1])}</span><svg id="btl" viewBox="0 0 60 210" style="transform:rotate(${s.ang}deg)" aria-hidden="true"><path d="M22 4h16v52q18 16 18 40v98q0 12-12 12H16q-12 0-12-12V96q0-24 18-40z" fill="#8e0f22"/><path d="M12 100q0-20 14-34v128H20q-8 0-8-8z" fill="#fff" opacity=".25"/><path d="M4 118h52v48H4z" fill="#ffe3e0"/><path d="M30 156c-18-11-9-23 0-14 9-9 18 3 0 14z" fill="#d3132f"/><path d="M20 2h20v12H20z" fill="#3d0413"/></svg></div>
<div style="text-align:center;justify-items:center" class="stack">${busy ? '<p class="q">Round it goes</p>' : s.text ? `<p class="muted">${s.kind === 'truth' ? 'Truth' : 'Dare'} for ${esc(s.who)}</p><p class="q">${esc(s.text)}</p>` : s.who ? `<p class="q">${s.who === me ? 'It is you. Truth or dare?' : `It landed on ${esc(s.who)}`}</p>${s.who === me ? `<div class="row" style="justify-content:center"><button class="btn" data-act="todpick" data-arg="truth">Truth</button><button class="btn" data-act="todpick" data-arg="dare">Dare</button></div>` : '<p>Truth or dare? They are choosing.</p>'}` : '<p class="q">Give it a spin</p>'}${busy || (s.who && !s.text) ? '' : `<div><button class="btn" data-act="spin">Spin the bottle</button></div>`}</div></div>`;
};

/* ---------- ideas ---------- */
const ideas = () => [...C.ideas.map((v, i) => ({ id: 'i' + i, ...v })), ...list('ci:').sort((a, b) => a.t - b.t).map(e => ({ id: 'c' + e.id, ...e.v }))];
const VIBES = ['all', 'cosy', 'romantic', 'playful', 'curious', 'creative', 'dressy', 'outdoors'];
R.bureau = () => {
  const vb = local.vibe || 'all', all = ideas(), left = all.filter(x => (vb === 'all' || x.v === vb) && get(`like:${me}:${x.id}`) == null), x = left[0];
  const match = all.filter(x => get(`like:${me}:${x.id}`) === 1 && get(`like:${you}:${x.id}`) === 1), wait = all.filter(x => get(`like:${me}:${x.id}`) === 1 && get(`like:${you}:${x.id}`) == null).length, e = get('eve');
  return `<div class="wrap">${head('Bureau of Good Ideas', `Say yes or no in secret. When you both say yes, it becomes a match.`)}
<div class="chips" style="margin-bottom:16px">${VIBES.map(v => `<button class="chip" aria-pressed="${vb === v}" data-act="vibe" data-arg="${v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}</div>
<div class="g2"><div class="stack"><div class="card stack swipe" id="swipe" style="gap:20px">${x ? `<div class="row"><span class="tag">${esc(x.v)}</span><span class="muted">${+x.m ? `About ${+x.m} minutes` : ''}</span></div><p class="q">${esc(x.t)}</p><p>${esc(x.d)}</p>${x.n ? `<p class="muted">You need: ${esc(x.n)}</p>` : ''}<div class="two"><button class="btn o" data-act="like" data-arg="${x.id}:0">Not for me</button><button class="btn" data-act="like" data-arg="${x.id}:1">Yes to this</button></div><p class="muted">${left.length} left in this pile</p>` : `<p class="q">You have seen this whole pile.</p><p>Try another mood, write your own, or go through your no pile again.</p><div><button class="btn s o" data-act="renope">Bring back my no pile</button></div>`}</div>
<form class="card b stack" data-form="idea"><h2>Add your own idea</h2><label for="idt">What is it called?<input id="idt" name="t" required maxlength="80"></label><label for="idd">How does it work?<textarea id="idd" name="d" maxlength="500"></textarea></label><label for="idv">Mood<select id="idv" name="v">${VIBES.slice(1).map(v => `<option>${v}</option>`).join('')}</select></label><div><button class="btn">Drop it in the pile</button></div></form></div>
<div class="stack"><div class="card d stack"><h2>${match.length ? `${match.length} ${match.length === 1 ? 'match' : 'matches'}` : 'Your matches'}</h2>${match.length ? `<ul class="stack">${match.map(x => `<li class="row sp" style="flex-wrap:nowrap"><span><b>${esc(x.t)}</b></span><button class="btn w s" data-act="plan" data-arg="${x.id}">Plan it</button></li>`).join('')}</ul>` : `<p>Nothing yet. They appear when you both say yes.</p>`}${wait ? `<p class="muted">${wait} of your yeses ${wait === 1 ? 'is' : 'are'} waiting for ${esc(you)}.</p>` : ''}</div>
<div class="card stack"><h2>Compose an evening</h2><p>Three courses, chosen for you both.</p>${e ? `<div class="ans"><b>To start</b>${esc(e.s)}</div><div class="ans"><b>The main event</b>${esc(e.m)}</div><div class="ans"><b>Dessert</b>${esc(e.d)}</div>` : ''}<div class="row"><button class="btn ${e ? 'o' : ''}" data-act="eve">${e ? 'Compose another' : 'Compose'}</button>${e ? `<button class="btn" data-act="planeve">Plan this one</button>` : ''}</div></div></div></div></div>`;
};

/* ---------- station ---------- */
const lv = t => { const d = new Date(t); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
R.station = () => {
  const up = upcoming(), past = dates().filter(d => !up.some(u => u.id === d.id)).reverse(), dr = local.draft || {}, visit = get('visit'), bl = list('bl:').sort((a, b) => a.t - b.t), tz = tzOf(you);
  return `<div class="wrap">${head('The Station', 'Put a date on the board. It shows in both your time zones, and it is only official once you are both in.')}
<div class="g2 wide" id="stg"><div class="stack"><div class="dep"><h2>Departures</h2><ul style="margin-top:16px">${up.length ? up.map(d => { const v = d.v, mine = v.ok?.[me], th = v.ok?.[you]; return `<li class="stack" style="gap:12px"><div class="row sp"><h2>${esc(v.what)}</h2><span class="tag">${mine && th ? 'You are both in' : mine ? `Waiting for ${esc(you)}` : 'Waiting for you'}</span></div>${count(v.at)}<p>${esc(when(v.at))} for you${tz ? `<br>${esc(when(v.at, tz))} for ${esc(you)}` : ''}</p>${v.more ? `<p class="muted" style="white-space:pre-wrap">${esc(v.more)}</p>` : ''}
<ul>${list(`dt:${d.id}:`).sort((a, b) => a.v.at - b.v.at).map(e => `<li class="row" style="border:0;padding:4px 0;flex-wrap:nowrap"><input type="checkbox" id="c${esc(e.id)}" data-chk="${esc(e.k)}" ${e.v.done ? 'checked' : ''}><label for="c${esc(e.id)}" style="flex:1;font-weight:400" class="${e.v.done ? 'done' : ''}">${esc(e.v.x)}</label></li>`).join('')}</ul>
<form class="row" data-form="todo" data-arg="${esc(d.id)}" style="flex-wrap:nowrap"><input id="td${esc(d.id)}" name="x" aria-label="Add something to prepare" placeholder="Something to prepare" required maxlength="120"><button class="btn o s">Add</button></form>
<div class="row"><button class="btn w" data-act="dateset" data-arg="${esc(d.id)}">${get('set:' + d.id) ? 'Open this date’s set' : 'Deal a set for this date'}</button>${mine ? '' : `<button class="btn" data-act="in" data-arg="${esc(d.id)}">I am in</button>`}<button class="btn o s" data-act="editd" data-arg="${esc(d.id)}">Change it</button><button class="btn o s" data-act="ics" data-arg="${esc(d.id)}">Add to calendar</button><button class="link" data-act="deld" data-arg="${esc(d.id)}">Cancel date</button></div></li>`; }).join('') : `<li>The board is empty. Where to?</li>`}</ul></div>
${past.length ? `<div class="card b stack"><h2>Where we have been</h2><ul class="stack">${past.slice(0, 12).map(d => `<li class="stack" style="gap:8px"><h3>${esc(d.v.what)}</h3><p class="muted">${esc(when(d.v.at))}</p>${people.map(w => get(`mem:${d.id}:${w}`) ? `<div class="ans" style="background:#fff"><b>${esc(w)} remembers</b>${esc(get(`mem:${d.id}:${w}`))}</div>` : '').join('')}${get(`mem:${d.id}:${me}`) ? '' : `<form class="row" data-form="mem" data-arg="${esc(d.id)}" style="flex-wrap:nowrap"><input id="mm${esc(d.id)}" name="x" aria-label="One thing to remember" placeholder="One thing to remember" required maxlength="300"><button class="btn s">Keep</button></form>`}</li>`).join('')}</ul></div>` : ''}</div>
<div class="stack"><form class="card stack" data-form="date" data-arg="${esc(dr.id || '')}"><h2>${dr.id ? 'Change this date' : 'Plan a date'}</h2><label for="dw${dr.key || ''}">What are we doing?<input id="dw${dr.key || ''}" name="what" required maxlength="100" value="${esc(dr.what)}"></label><label for="da${dr.key || ''}">When, in your time<input id="da${dr.key || ''}" name="at" type="datetime-local" required value="${dr.at ? lv(dr.at) : ''}"></label><p class="muted" id="tzp" hidden></p><label for="dm${dr.key || ''}">Dress code, menu, who brings what<textarea id="dm${dr.key || ''}" name="more" maxlength="800">${esc(dr.more)}</textarea></label><div class="row"><button class="btn">${dr.id ? 'Save the change' : `Invite ${esc(you)}`}</button>${dr.key ? '<button type="button" class="link" data-act="nodraft">Clear</button>' : ''}</div></form>
<div class="card d stack"><h2>Until we are on the same street</h2>${visit && visit > Date.now() ? count(visit) + `<p class="muted">${esc(when(visit))} for you</p>` : `<p>${visit ? 'That day has come. Set the next one when you know it.' : 'Add the next time you will see each other in person.'}</p>`}<form class="row" data-form="visit" style="flex-wrap:nowrap"><input id="vis" name="x" type="datetime-local" aria-label="Date of your next visit" required value="${visit ? lv(visit) : ''}"><button class="btn w s">Set</button></form></div>
<div class="card stack"><h2>When we are together</h2><p class="muted">Everything the distance is making you wait for.</p><ul class="list">${bl.map(e => `<li><input type="checkbox" id="b${esc(e.id)}" data-chk="${esc(e.k)}" ${e.v.done ? 'checked' : ''} aria-label="Done: ${esc(e.v.x)}"><span class="${e.v.done ? 'done' : ''}">${esc(e.v.x)}</span><button class="x" data-act="rm" data-arg="${esc(e.k)}">Remove</button></li>`).join('')}</ul><form class="row" data-form="bucket" style="flex-wrap:nowrap"><input id="bk" name="x" aria-label="Add to the list" placeholder="Get lost in a new city" required maxlength="140"><button class="btn s">Add</button></form></div></div></div></div>`;
};

/* ---------- cinema ---------- */
const says = [];
const elapsed = f => f.run ? f.base + (Date.now() - f.at) / 1000 : f.base;
const hms = s => { s = Math.floor(s); return `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
R.cinema = () => {
  const f = get('film'), wl = list('wl:').sort((a, b) => a.t - b.t);
  return `<div class="wrap">${head('The Cinema', 'Open the same film on your own screens. The countdown lands on the same second for both of you, and the clock keeps you together.')}
<div class="stack"><div class="screen">${f ? `<h2>${esc(f.title)}</h2><div class="clock" id="clock" role="timer"></div><p id="clockt"></p><div class="row" style="justify-content:center">${f.run ? `<button class="btn w" data-act="pause">Pause us both</button>` : `<button class="btn" data-act="play">${f.base ? 'Resume in 5' : 'Start in 5'}</button>`}${safeUrl(f.link) ? `<a class="btn o" target="_blank" rel="noopener noreferrer" href="${esc(safeUrl(f.link))}">Open the film</a>` : ''}<button class="link" data-act="endfilm">Finish</button></div>` : `<h2>The screen is yours</h2><p>Choose tonight’s film below.</p>`}</div>
<div class="row" style="justify-content:center">${['❤️', '😂', '😱', '😭', '🍿', '😴', '👏'].map(e => `<button class="react" data-act="react" data-arg="${e}" aria-label="React ${e}">${e}</button>`).join('')}</div>
<div class="g2"><div class="card stack"><h2>Whisper row</h2><ul class="list">${says.slice(-6).map(x => `<li><span><b>${esc(x.who)}</b> ${esc(x.x)}</span></li>`).join('') || '<li><span class="muted">Whispers show here while you are both on the street. They are not kept.</span></li>'}</ul><form class="row" data-form="say" style="flex-wrap:nowrap"><input id="say" name="x" aria-label="Whisper something" placeholder="Did you see that?" autocomplete="off" required maxlength="300"><button class="btn s">Whisper</button></form></div>
<div class="card b stack"><h2>To watch</h2><ul class="list">${wl.map(e => `<li><span>${esc(e.v.title)}</span><button class="btn s" data-act="screen" data-arg="${esc(e.id)}">Tonight</button><button class="x" data-act="rm" data-arg="${esc(e.k)}">Remove</button></li>`).join('') || '<li><span class="muted">Add the first film or series.</span></li>'}</ul><form class="stack" data-form="film"><label for="fmt">Title<input id="fmt" name="title" required maxlength="100"></label><label for="fml">Link, if you have one<input id="fml" name="link" type="url" placeholder="https://" maxlength="500"></label><div><button class="btn">Add to the list</button></div></form></div></div></div></div>`;
};

/* ---------- photo booth ---------- */
const booth = { stream: null, mine: [], theirs: [], run: 0, msg: '' };
R.booth = () => `<div class="wrap">${head('The Photo Booth', 'Both step in, one presses the button. Three flashes, one strip with the two of you on it.')}
<div class="g2"><div class="card stack">${booth.stream ? `<video class="cam" id="cam" data-keep="cam" autoplay playsinline muted></video><p class="q" id="bmsg" aria-live="assertive" style="text-align:center;min-height:1.2em">${esc(booth.msg)}</p><button class="btn" data-act="snap">Take the strip</button><p class="muted">${here() && partner.room === 'booth' ? `${esc(you)} is in the booth too.` : `${esc(you)} is not in the booth yet. You can still take a solo strip.`}</p>` : `<p class="q">Behind the curtain</p><p>Your camera stays off until you step in. Photos go encrypted to ${esc(you)} only and are not stored anywhere, so save the strip if you love it.</p><div><button class="btn" data-act="camera">Step in</button></div>`}</div>
<div class="card b stack">${booth.mine.length ? `<canvas class="strip" id="strip" data-keep="strip" width="840" height="1080" role="img" aria-label="Your photo strip"></canvas><button class="btn" data-act="savestrip">Save the strip</button>` : `<h2>Your strip prints here</h2><p>Three poses. A good first set: surprised, serious, kiss the camera.</p>`}</div></div></div>`;
function strip() {
  const c = $('#strip'); if (!c) return; const x = c.getContext('2d'), duoS = booth.theirs.some(Boolean), run = booth.run;
  x.fillStyle = '#b3152f'; x.fillRect(0, 0, 840, 1080);
  const sides = duoS ? (me === people[0] ? [booth.mine, booth.theirs] : [booth.theirs, booth.mine]) : [booth.mine];
  sides.forEach((a, s) => { for (let i = 0; i < 3; i++) { const X = duoS ? 30 + s * 395 : 222, Y = 30 + i * 312; x.fillStyle = '#7d0d28'; x.fillRect(X, Y, 385, 296); if (!a[i]) continue; const im = new Image(); im.onload = () => booth.run === run && x.drawImage(im, X, Y, 385, 296); im.src = a[i]; } });
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'italic 500 44px Bodoni, Georgia, serif'; x.fillText(`${people[0]} & ${people[1]}`, 420, 1010);
  x.font = '500 22px Figtree, sans-serif'; x.fillText(`31st Street, ${new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}`, 420, 1048);
}
function shoot(at, run) {
  if (!booth.stream) { toast(`${you} is taking a photo strip. Step in to join the next one.`, ['Go', () => go('booth')]); return; }
  clearInterval(booth.tm); Object.assign(booth, { mine: [], theirs: [], run }); let i = 0;
  booth.tm = setInterval(() => {
    const left = at + i * 3000 - Date.now(), el = $('#bmsg'); booth.msg = left > 0 ? String(Math.ceil(left / 1000)) : 'Smile'; if (el) el.textContent = booth.msg;
    if (left > 0) return;
    const v = $('#cam'); if (v && v.videoWidth) {
      const c = document.createElement('canvas'); c.width = 400; c.height = 308; const x = c.getContext('2d'), k = Math.max(400 / v.videoWidth, 308 / v.videoHeight);
      x.translate(400, 0); x.scale(-1, 1); x.drawImage(v, (400 - v.videoWidth * k) / 2, (308 - v.videoHeight * k) / 2, v.videoWidth * k, v.videoHeight * k);
      booth.mine[i] = c.toDataURL('image/jpeg', .78); S.live('shot', { who: me, run, i, img: booth.mine[i] });
    }
    if (++i === 3) { clearInterval(booth.tm); booth.msg = 'Lovely'; }
    paint();
  }, 100);
}
const curtain = () => { booth.stream?.getTracks().forEach(t => t.stop()); booth.stream = null; clearInterval(booth.tm); };

/* ---------- florist and post ---------- */
const ready = l => l.kind !== 'date' || l.at <= Date.now();
R.post = () => {
  const L = list('l:').sort(byNew), inb = L.filter(e => e.v.to === me), out = L.filter(e => e.v.to !== me), k = local.lk || 'now';
  const lab = v => v.kind === 'when' ? `Open when ${esc(v.when)}` : v.kind === 'date' ? `Opens ${esc(when(v.at))}` : 'Open now';
  return `<div class="wrap">${head('The Post Office', 'Some letters are for tonight. Some should wait for a birthday, a bad day, or the plane.')}
<div class="g2"><form class="card stack" data-form="letter"><h2>Write to ${esc(you)}</h2><div class="chips">${[['now', 'Open now'], ['when', 'Open when'], ['date', 'Not before']].map(([a, n]) => `<button type="button" class="chip" aria-pressed="${k === a}" data-act="lk" data-arg="${a}">${n}</button>`).join('')}</div>
${k === 'when' ? `<label for="lw">Open when…<input id="lw" name="when" list="ow" required maxlength="80" placeholder="you miss me"></label><datalist id="ow">${C.openwhen.map(o => `<option value="${esc(o)}">`).join('')}</datalist>` : k === 'date' ? `<label for="ld">Not before<input id="ld" name="at" type="datetime-local" required></label>` : ''}
<label for="lb">Your letter<textarea id="lb" name="body" required maxlength="8000" style="min-height:240px"></textarea></label><div><button class="btn">Seal and send</button></div></form>
<div class="stack"><div class="card d stack"><h2>For you</h2>${inb.length ? `<div class="g3" style="grid-template-columns:repeat(auto-fill,minmax(170px,1fr))">${inb.map(e => `<button class="env ${get('lo:' + e.id) ? 'opened' : ''}" ${ready(e.v) ? '' : 'disabled'} data-act="read" data-arg="${esc(e.id)}"><b>${lab(e.v)}</b><br><span class="sig" style="font-size:30px">${esc(e.by)}</span></button>`).join('')}</div>` : `<p>No post yet. The best way to get a letter is to send one.</p>`}</div>
<div class="card b stack"><h2>Sent by you</h2>${out.length ? `<ul class="list">${out.map(e => `<li><span>${lab(e.v)}<br><span class="muted">${get('lo:' + e.id) ? 'Opened' : 'Still sealed'}</span></span><button class="btn s o" data-act="read" data-arg="${esc(e.id)}">Reread</button></li>`).join('')}</ul>` : '<p>Nothing in the bag yet.</p>'}</div></div></div></div>`;
};

/* ---------- drawing ---------- */
let ink = [], inkN = 0, pen = '#3d0413', guesses = [], stroke = null, sentAt = 0;
function seg(s) { const c = $('#pad'); if (!c) return; const x = c.getContext('2d'); x.strokeStyle = s.c; x.lineWidth = s.c === '#ffffff' ? 44 : 9; x.lineCap = x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i < s.p.length; i += 2) x[i ? 'lineTo' : 'moveTo'](s.p[i], s.p[i + 1]); if (s.p.length === 2) x.lineTo(s.p[0] + .1, s.p[1]); x.stroke(); }
function redraw() { const c = $('#pad'); if (!c) return; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 960, 720); ink.forEach(seg); }
function flush() { if (!stroke || stroke.p.length < 2) return; S.live('ink', { n: get('sk')?.n, s: { c: stroke.c, p: stroke.p } }); ink.push(stroke); stroke = { c: stroke.c, p: stroke.p.slice(-2) }; sentAt = Date.now(); }
function bindPad() {
  const c = $('#pad'); if (!c || c._b) return; c._b = 1; redraw(); S.live('inkreq', { n: get('sk')?.n });
  const at = e => { const r = c.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 960), Math.round((e.clientY - r.top) / r.height * 720)]; };
  c.onpointerdown = e => { const s = get('sk'); if (s?.drawer !== me || s.solved) return; c.setPointerCapture(e.pointerId); stroke = { c: pen, p: at(e) }; seg(stroke); };
  c.onpointermove = e => { if (!stroke) return; const p = at(e); seg({ c: stroke.c, p: [...stroke.p.slice(-2), ...p] }); stroke.p.push(...p); if (Date.now() - sentAt > 70) flush(); };
  c.onpointerup = c.onpointercancel = () => { flush(); stroke = null; };
}

/* ---------- actions ---------- */
const A = {
  close: () => $('#dlg').close(),
  ask() { if (!here()) return toast(`${you} is not on the street right now. Leave flowers or a letter instead.`); S.live('come', { who: me, room, game: local.game }); toast(`${you} just heard your knock.`); },
  unanswer: id => put(`a:${id}:${me}`, null),
  wtab: v => { local.wmine = v; paint(); },
  wwrite: i => dialog(`<form class="stack" data-form="wsave" data-arg="${i}"><h2>Window ${+i + 1}</h2><label for="wt">${esc(C.windows[i])}<textarea id="wt" name="x" maxlength="2000" style="min-height:170px">${esc(get(`w:${me}:${i}`))}</textarea></label><p class="muted">The line above is only a nudge. Write whatever you like.</p><div><button class="btn">Light this window</button></div></form>`),
  wopen(i) { const v = get(`w:${you}:${i}`); if (!v) return; dialog(`<div class="stack"><h2>${esc(C.windows[i])}</h2><p class="paper">${esc(v)}</p><p class="sig">${esc(you)}</p></div>`); if (!get(`wo:${you}:${i}`)) { put(`wo:${you}:${i}`, 1); hearts(9); } },
  deck: d => put('cafe', { d, i: 0 }), card: i => put('cafe', { d: get('cafe')?.d || 'us', i: +i }),
  jump(id) { const [d, i] = id.split(':'); put('cafe', { d, i: d === 'c' ? list('cq:').sort((a, b) => a.t - b.t).findIndex(e => e.id === i) : +i }); scrollTo(0, 0); },
  game: g => { local.game = g || null; scrollTo(0, 0); paint(); beat(); },
  drop(c) { const s = get('four') || { m: [], first: 0 }, st = four(s.m, s.first), mi = people.indexOf(me); c = +c; if (st.win || st.g[c] >= 0) return; if ((s.first + s.m.length) % 2 !== mi) return toast(`It is ${you}’s move.`); const m = [...s.m, c]; put('four', { ...s, m }); if (four(m, s.first).win) { put('fs:' + me, get('fs:' + me, 0) + 1); hearts(); } },
  four0: () => put('four', { m: [], first: 1 - (get('four')?.first || 0) }),
  sknew() { const o = M.words(); put('sk', { n: Date.now(), drawer: me, opts: o }); },
  skword: w => put('sk', { ...get('sk'), word: w }), skskip: () => put('sk', { ...get('sk'), solved: 'skip' }),
  pen: c => { pen = c; paint(); }, inkclear: () => { ink = []; redraw(); S.live('inkall', { n: get('sk')?.n, ink }); },
  meldnext(r) { const s = get('meld') || { g: 0, r: 0 }; if (s.r < +r) put('meld', { ...s, r: +r }); }, meld0: () => put('meld', { g: Date.now(), r: 0 }),
  tt(a) { const [n, i] = a.split(':').map(Number); put(`a:tt:${n}:${me}`, i); if (get(`a:tt:${n}:${you}`) === i) hearts(6); }, ttgo: n => put('tt', +n % C.thisthat.length),
  knowgo: n => put('know', Math.max(0, +n)), judge: a => { const [n, v] = a.split(':'); put('kv:' + n, v); },
  spin() { const s = get('tod') || { ang: 0 }, i = rnd(2), n = Date.now(); spun[n] = n; put('tod', { n, who: people[i], ang: Math.ceil((s.ang + 90) / 360) * 360 + 1440 + (i ? 90 : -90) }); },
  todpick: k => put('tod', { ...get('tod'), kind: k, text: pick(C[k]) }),
  vibe: v => { local.vibe = v; paint(); },
  like(a) { const [id, v] = a.split(':'), el = $('#swipe'); if (el.dataset.busy) return; el.dataset.busy = 1; el.classList.add(+v ? 'r' : 'l'); setTimeout(() => { put(`like:${me}:${id}`, +v); if (+v && get(`like:${you}:${id}`) === 1) { hearts(); toast('It is a match.'); } }, 240); },
  renope: () => ideas().forEach(x => get(`like:${me}:${x.id}`) === 0 && put(`like:${me}:${x.id}`, null)),
  plan(id) { const x = ideas().find(x => x.id === id); draft({ what: x.t, more: x.d + (x.n ? `\nWe need: ${x.n}` : '') }); },
  eve: () => put('eve', { s: pick(C.starters), m: pick(ideas()).t, d: pick(C.desserts) }),
  planeve() { const e = get('eve'); draft({ what: e.m, more: `To start: ${e.s}\nDessert: ${e.d}` }); },
  in(id) { const v = get('d:' + id); put('d:' + id, { ...v, ok: { ...v.ok, [me]: 1 } }); hearts(); },
  editd(id) { draft({ id, ...get('d:' + id) }); }, nodraft: () => { local.draft = null; paint(); },
  deld(id) { dialog(`<div class="stack"><h2>Cancel “${esc(get('d:' + id)?.what)}”?</h2><p>It leaves the board for both of you.</p><div><button class="btn" data-act="deld2" data-arg="${esc(id)}">Cancel this date</button></div></div>`); }, deld2(id) { put('d:' + id, null); A.close(); },
  ics(id) { const v = get('d:' + id), z = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, ''), e = s => String(s || '').replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n'); save(`date-${id}.ics`, 'data:text/calendar;charset=utf-8,' + encodeURIComponent(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//31st Street//EN', 'BEGIN:VEVENT', `UID:${id}@31st-street`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(v.at)}`, `DTEND:${z(v.at + 72e5)}`, `SUMMARY:${e(v.what)}`, `DESCRIPTION:${e(v.more)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Soon', 'TRIGGER:-PT30M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'))); },
  rm: k => put(k, null),
  screen(id) { const v = get('wl:' + id); put('film', { title: v.title, link: v.link, base: 0, run: false }); scrollTo({ top: 0, behavior: 'smooth' }); },
  play() { const f = get('film'); put('film', { ...f, run: true, at: Date.now() + 5000 }); }, pause() { const f = get('film'); put('film', { ...f, base: Math.max(0, elapsed(f)), run: false }); }, endfilm: () => put('film', null),
  react(e) { floatUp(esc(e), 3); S.live('react', { e }); },
  async camera() { try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 800, height: 600 } }); if (room !== 'booth') return s.getTracks().forEach(t => t.stop()); booth.stream = s; paint(); } catch { toast('The camera did not open. Allow it for this site in your browser settings, then step in again.'); } },
  snap() { const at = Date.now() + 4000, run = at; S.live('booth', { at, run }); shoot(at, run); }, savestrip: () => save('31st-street.jpg', $('#strip').toDataURL('image/jpeg', .92)),
  stem(k) { if (local.stems.length > 8) return toast('Nine is a full bouquet.'); local.stems.push(k); paint(); }, unstem: () => { local.stems.pop(); paint(); },
  lk: k => { local.lk = k; paint(); },
  read(id) { const e = S.entry('l:' + id); if (!e?.v || (e.v.to === me && !ready(e.v))) return; dialog(`<div class="stack"><p class="paper">${esc(e.v.body)}</p><p class="sig">${esc(e.by)}</p><p class="muted">${esc(when(e.v.sent))}</p></div>`); if (e.v.to === me && !get('lo:' + id)) put('lo:' + id, 1); },
  settings() {
    dialog(`<div class="stack" style="gap:24px"><h2>Your street</h2><div class="stack"><h3>${esc(you)}’s way in</h3><p>Send this link privately. Whoever has it can read everything here, so treat it like a house key.</p><input id="inv" readonly value="${esc(invite())}" aria-label="Private link"><div><button class="btn" data-act="copy">Copy the private link</button></div></div>
<form class="stack" data-form="settings"><label for="s1">The day you got together<input id="s1" type="date" name="start" value="${esc(get('start'))}"></label><label for="s2">Your city, if you want it shown<input id="s2" name="city" maxlength="40" value="${esc(get('p:' + me)?.city)}"></label><label for="s3">Your video call link<input id="s3" name="call" type="url" placeholder="https://" value="${esc(get('call'))}"></label><div><button class="btn">Save</button></div></form><p><button class="link" data-act="leave">Forget this street on this device</button></p></div>`);
  },
  copy() { const i = $('#inv'); (navigator.clipboard?.writeText(i.value) || Promise.reject()).then(() => toast('Copied. Send it to ' + you + '.'), () => { i.select(); toast('Press and hold the link to copy it.'); }); },
  leave: () => dialog(`<div class="stack"><h2>Forget this street here?</h2><p>This device loses its key and its copy of everything. Make sure ${esc(you)} or another device still has the private link, or it cannot be opened again.</p><div><button class="btn" data-act="leave2">Forget it on this device</button></div></div>`),
  leave2() { left = true; S.store.clear(); location.hash = ''; location.reload(); },
  as: n => { local.as = n; gate(); }, haskey: () => { local.key = !local.key; gate(); }
};
let left = false;
const invite = () => location.href.split('#')[0] + '#join=' + code;
function draft(d) { local.draft = { ...d, key: uid() }; if (room === 'station') { paint(); setTimeout(() => $('[data-form=date]')?.scrollIntoView({ block: 'center' }), 60); } else go('station'); }
function save(name, href) { const a = document.createElement('a'); a.href = href; a.download = name; document.body.append(a); a.click(); a.remove(); }

const F = {
  answer: (d, id) => { put(`a:${id}:${me}`, d.x.trim()); }, ownq: d => { const id = uid(); put('cq:' + id, { q: d.x.trim() }); put('cafe', { d: 'c', i: list('cq:').length - 1 }); },
  wsave: (d, i) => { put(`w:${me}:${i}`, d.x.trim() || null); if (d.x.trim()) put(`wo:${me}:${i}`, null); A.close(); },
  guess(d) { const s = get('sk'), g = d.x.trim(); guesses.push(g); S.live('guess', { g }); if (norm(g) === norm(s.word)) { put('sk', { ...s, solved: me }); hearts(); } else paint(); },
  meld: (d, id) => { put(`a:${id}:${me}`, d.x.trim()); if (norm(get(`a:${id}:${you}`, '')) === norm(d.x)) hearts(); },
  whide(d) { const w = norm(d.x).toUpperCase(); if ([...w].length < 3 || [...w].length > 8 || /\d/.test(w)) { toast('Use one word of 3 to 8 letters.'); return false; } put('word:' + you, { w, n: Date.now(), tries: 8 }); },
  wguess(d) { const s = get('word:' + me), w = norm(d.x).toUpperCase(), o = get('wg:' + me), g = o?.n === s.n ? o.g : []; if (w.length !== s.w.length) { toast(`It has ${s.w.length} letters.`); return false; } if (g.length >= (s.tries || 6)) return; put('wg:' + me, { n: s.n, g: [...g, w] }); if (w === s.w) hearts(); },
  idea: d => { const id = uid(); put('ci:' + id, { t: d.t.trim(), d: d.d.trim(), v: d.v }); put(`like:${me}:c${id}`, 1); toast(`In the pile. ${you} will come across it.`); },
  date(d, id) { const at = new Date(d.at).getTime(); if (!at) return false; put('d:' + (id || uid()), { what: d.what.trim(), at, more: d.more.trim(), ok: { [me]: 1 } }); local.draft = null; toast(id ? 'Changed. They need to say yes to the new plan.' : 'On the board.'); },
  todo: (d, id) => { const n = uid(); put(`dt:${id}:${n}`, { x: d.x.trim(), at: Date.now() }); }, mem: (d, id) => put(`mem:${id}:${me}`, d.x.trim()), visit: d => { put('visit', new Date(d.x).getTime()); }, bucket: d => put('bl:' + uid(), { x: d.x.trim() }),
  film: d => put('wl:' + uid(), { title: d.title.trim(), link: safeUrl(d.link) }), say(d) { const m = { who: me, x: d.x.trim() }; says.push(m); S.live('say', m); paint(); if (!here()) toast(`${you} is away, so they will not see this one.`); },
  letter(d) { const k = local.lk || 'now'; put('l:' + uid(), { to: you, kind: k, body: d.body, when: d.when, at: d.at ? new Date(d.at).getTime() : undefined, sent: Date.now() }); local.lk = 'now'; toast('Sealed and in the post.'); },
  settings(d) { if (d.start !== (get('start') || '')) put('start', d.start || null); if (d.call !== (get('call') || '')) put('call', safeUrl(d.call) || null); put('p:' + me, { ...get('p:' + me), city: d.city.trim() }); A.close(); toast('Saved for both of you.'); },
  enter(d) { let c = code; if (local.key) { c = S.cleanCode((d.key || '').split('join=').pop()); if (!c) { toast('That key does not look complete. Paste the whole link.'); return false; } } if (!local.as) { toast('Tell us who you are first.'); return false; } me = local.as; you = people.find(p => p !== me); const fresh = !c; code = c || S.newCode(); S.store.set('me', me); S.store.set('code', code); history.replaceState(null, '', location.pathname + location.search + '#/home'); start(); if (fresh) A.settings(); }
};

const ctx = { S, get, put, list, esc, pick, rnd, uid, paint: () => paint(), toast, dialog, hearts, floatUp, head, duo, qText, go, when, local, people, $, bloom, bouquet, waitingQ, me: () => me, you: () => you, room: () => room, act: (n, a) => A[n](a), partnerIn: g => here() && partner.room === 'arcade' && partner.game === g };
const M = More(ctx), P = Play(ctx);
Object.assign(R, M.R); Object.assign(G, M.G, P.G); Object.assign(A, M.A, P.A, { goin: () => { const d = nearDoor(); if (d) go(d); }, emote: e => { emote(0, e); S.live('emote', { who: me, e }); } }); Object.assign(F, M.F);
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) A[b.dataset.act](b.dataset.arg, b); });
document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); if (F[f.dataset.form](Object.fromEntries(new FormData(f)), f.dataset.arg) !== false) f.isConnected && f.reset(); });
document.addEventListener('change', e => { const k = e.target.dataset.chk; if (k) put(k, { ...get(k), done: e.target.checked }); });
document.addEventListener('input', e => { if (e.target.name === 'at' && room === 'station') { const t = new Date(e.target.value).getTime(), p = $('#tzp'), z = tzOf(you); p.hidden = !(t && z); if (t && z) p.textContent = `${when(t, z)} for ${you}`; } });
let sx = null; // swipe on idea cards
document.addEventListener('pointerdown', e => { sx = e.target.closest('#swipe') && !e.target.closest('button') ? e.clientX : null; });
document.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, b = $$('#swipe [data-act=like]'); sx = null; if (b.length && Math.abs(dx) > 80) b[dx > 0 ? 1 : 0].click(); });

/* ---------- hold hands ---------- */
let meHold = false, theyHold = 0, both = false, holdT;
function holdUI() {
  const t = Date.now() - theyHold < 2600, b = $('#hold'), now = meHold && t; if (b) { b.className = `hold ${meHold ? 'me' : ''} ${t ? 'them' : ''} ${now ? 'both' : ''}`; $('#holdt').textContent = now ? `You are holding hands` : t ? `${you} is reaching for you` : meHold ? `Waiting for ${you}` : 'Press and hold'; }
  if (now && !both) { hearts(18); navigator.vibrate?.([60, 80, 60]); if (me === people[0]) put('hh', get('hh', 0) + 1); } both = now;
}
function setHold(v) { if (meHold === v) return; meHold = v; clearInterval(holdT); S.live('hold', { on: v }); if (v) holdT = setInterval(() => S.live('hold', { on: true }), 1200); holdUI(); }
function bindHold() { const b = $('#hold'); if (!b || b._b) return; b._b = 1; b.onpointerdown = e => { b.setPointerCapture(e.pointerId); setHold(true); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = b.onblur = () => setHold(false); b.oncontextmenu = e => e.preventDefault(); b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setHold(true); } }; b.onkeyup = () => setHold(false); }

/* ---------- painting ---------- */
function bar() {
  const pp = (w, on) => `<span class="pp"><i class="dot ${on ? 'on' : ''}" title="${on ? 'On the street' : 'Away'}"></i><span><b>${esc(w)}</b><span data-tz="${esc(w)}"></span></span></span>`;
  return `<div class="top"><div class="wrap"><a class="brand" href="#/home"><i>Meet Me on </i>31st Street</a><div class="who" id="who">${pp(me, true)}${pp(you, here())}</div><button class="gear" data-act="settings" aria-label="Settings and private link"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><circle cx="8" cy="8" r="4.5"/><path d="M11.5 11.5L21 21M17 17l3-3"/></svg></button></div></div><div class="off" id="off" hidden>No connection right now. What you do is kept here and sent when it is back.</div>`;
}
function tick() {
  if (!me || !code || left) return;
  $$('[data-tz]').forEach(e => { const w = e.dataset.tz, p = get('p:' + w); e.textContent = w === me || p?.tz ? clock(w === me ? null : p.tz) + (p?.city && innerWidth > 600 ? `, ${p.city}` : '') : 'not here yet'; });
  $$('[data-until]').forEach(e => { const u = until(+e.dataset.until); $$('b', e).forEach((b, i) => b.textContent = u[i][0]); });
  const f = get('film'), c = $('#clock'); if (c && f) { const s = elapsed(f), pre = f.run && Date.now() < f.at; c.textContent = pre ? Math.ceil((f.at - Date.now()) / 1000) : hms(s); $('#clockt').textContent = pre ? 'Finger on play' : f.run ? 'Both of you should be here' : f.base ? 'Paused' : 'Get the film ready at the very start'; }
  const d = new Date(), hh = $('#hh'), mh = $('#mh'); if (hh) { hh.setAttribute('transform', `rotate(${d.getHours() * 30 + d.getMinutes() / 2} 1720 284)`); mh.setAttribute('transform', `rotate(${d.getMinutes() * 6} 1720 284)`); }
  if (here() !== local.was) { local.was = here(); $('#who') && ($$('.dot')[1].className = 'dot ' + (local.was ? 'on' : '')); place(); }
  const sv = $('#saved'); if (sv) { const m = { yes: 'Everything is saved online.', wait: 'Saved on this device, still going online.', none: 'Saved on your devices.' }[S.saved()]; if (sv.textContent !== m) sv.textContent = m; }
  holdUI();
}
// Walking. Your own spot is kept on this device; the other side follows live.
const W = { x: S.store.get('x', people.indexOf(me) ? 760 : 840), dir: 1, go: 0, to: null }; let walkT = 0, stopT, metAt = 0, wraf, wSent = 0;
function place(live) {
  const D = Street.doors;
  people.forEach((p, i) => {
    const el = $('#w' + i); if (!el) return; const mine = p === me, away = !mine && !here(), home = !away && (mine || partner.room === 'home');
    const x = mine ? W.x : home ? partner.x ?? 850 : away ? 850 : (D[partner.room] ?? 800) + 34, dir = mine ? W.dir : partner.dir || -1, moving = mine ? !!W.go : home && live === true;
    if (!el._p) { el._p = 1; el.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = ''; })); }
    el.style.transform = `translate(${x}px,672px)`; el.classList.toggle('away', away); el.classList.toggle('live', mine || home); el.classList.toggle('walking', moving); $('.flip', el).style.transform = `scaleX(${dir < 0 ? -1 : 1})`;
  });
  const n = M.unread(), mb = $('#mbx'); if (mb) { mb.classList.toggle('full', n > 0); $('text', mb).textContent = n > 9 ? '9+' : n; }
  const g = $('#goin'), d = nearDoor(); if (g) { g.disabled = !d; const t = d ? `Go in: ${TITLES[d]}` : 'Walk to a door'; if (g.textContent !== t) g.textContent = t; }
}
const nearDoor = () => { const [k, x] = Object.entries(Street.doors).sort((a, b) => Math.abs(a[1] - W.x) - Math.abs(b[1] - W.x))[0]; return Math.abs(x - W.x) < 55 ? k : null; };
const EMOTES = ['👋', '💋', '💃', '😂', '🥺', '🌹'];
const walkbar = () => `<div class="walkbar" data-keep="walkbar"><button data-w="-1" aria-label="Walk left">◀</button><button data-w="1" aria-label="Walk right">▶</button><button class="btn w s" id="goin" data-act="goin">Walk to a door</button><span class="ems">${EMOTES.map(e => `<button data-act="emote" data-arg="${e}" aria-label="Show ${e}">${e}</button>`).join('')}</span></div>`;
function follow(jump) { const sc = $('.scene'), sv = sc && $('svg', sc); if (!sv) return; const w = sv.clientWidth || sv.getBoundingClientRect().width, want = W.x / 2100 * w - sc.clientWidth / 2; sc.scrollLeft = jump ? want : sc.scrollLeft + (want - sc.scrollLeft) * .12; }
function meet() { if (room === 'home' && here() && partner.room === 'home' && partner.x != null && Math.abs(partner.x - W.x) < 64 && Date.now() - metAt > 20000) { metAt = Date.now(); hearts(7); } }
let wl = 0;
function stride(t) {
  const dt = Math.min(.05, (t - wl) / 1000); wl = t; if (room !== 'home' || !$('#w0')) { W.go = 0; W.to = null; wraf = null; return; }
  let v = W.key || 0; if (W.to != null) { v = Math.abs(W.to - W.x) < 5 ? 0 : Math.sign(W.to - W.x); if (!v) W.to = null; } const was = W.go; W.go = v;
  if (v) { W.dir = v; W.x = Math.max(40, Math.min(2060, W.x + v * 270 * dt)); follow(); meet(); }
  if ((v && t - wSent > 100) || (was && !v)) { wSent = t; S.live('walk', { who: me, x: Math.round(W.x), d: W.dir }, true); }
  place(); if (v) wraf = requestAnimationFrame(stride); else { wraf = null; S.store.set('x', Math.round(W.x)); }
}
const walk = () => { if (!wraf) { wl = performance.now(); wraf = requestAnimationFrame(stride); } };
function emote(i, e) { const el = $('#w' + people.indexOf(i ? you : me) + ' .em'); if (!el) return; $('text', el).textContent = e; el.classList.remove('on'); void el.getBoundingClientRect(); el.classList.add('on'); if (e === '💋' && partner.room === 'home' && here() && Math.abs((partner.x ?? 9999) - W.x) < 110) hearts(8); }
const typing = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || $('#dlg').open;
addEventListener('keydown', e => { if (room !== 'home' || typing() || e.metaKey || e.ctrlKey || e.altKey || !$('#w0')) return; const v = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (v) { e.preventDefault(); W.key = v; W.to = null; walk(); } else if (e.key === 'ArrowUp' && nearDoor() && scrollY < 200) { e.preventDefault(); W.key = 0; go(nearDoor()); } });
addEventListener('keyup', e => { if ((e.key === 'ArrowLeft' && W.key === -1) || (e.key === 'ArrowRight' && W.key === 1)) W.key = 0; });
addEventListener('blur', () => W.key = 0);
document.addEventListener('pointerdown', e => { const b = e.target.closest?.('[data-w]'); if (!b) return; e.preventDefault(); W.key = +b.dataset.w; W.to = null; walk(); const off = () => { W.key = 0; removeEventListener('pointerup', off); removeEventListener('pointercancel', off); }; addEventListener('pointerup', off); addEventListener('pointercancel', off); });
document.addEventListener('click', e => { const sv = e.target.closest?.('.scene svg'); if (!sv || e.target.closest('.bld')) return; const m = sv.getScreenCTM(); W.to = Math.max(40, Math.min(2060, (e.clientX - m.e) / m.a)); walk(); });
let raf;
const paint = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); };
function render() {
  if (meHold || stroke) return void setTimeout(paint, 300); // moving a held element would drop the pointer
  if (!me || !code) return;
  const el = $('#view'), vals = {}, act = document.activeElement, fid = act?.id, sel = act && 'selectionStart' in act ? (() => { try { return [act.selectionStart, act.selectionEnd]; } catch { return null; } })() : null;
  $$('input,textarea,select', el).forEach(i => { if (i.id && i.type !== 'checkbox' && (i.tagName === 'SELECT' || i.value !== i.defaultValue)) vals[i.id] = i.value; });
  const keep = {}; $$('[data-keep]', el).forEach(k => keep[k.dataset.keep] = [k, k.scrollLeft]);
  const chips = $$('.chips', el).map(c => c.scrollLeft);
  const opened = $$('details[open]', el).map(d => d.id);
  const box = document.createElement('template'); box.innerHTML = R[room](); // inert, so kept nodes replace unused copies
  $$('[data-keep]', box.content).forEach(n => { const k = keep[n.dataset.keep]; if (k) n.replaceWith(k[0]); });
  el.replaceChildren(box.content);
  Object.values(keep).forEach(([k, s]) => { if (k.isConnected && s) k.scrollLeft = s; });
  if (local.painted === room) $$('.chips', el).forEach((c, i) => { if (chips[i]) c.scrollLeft = chips[i]; });
  opened.forEach(id => { const d = document.getElementById(id); if (d) d.open = true; });
  for (const id in vals) { const i = document.getElementById(id); if (i && el.contains(i)) i.value = vals[id]; }
  if (fid && act !== document.activeElement) { const f = document.getElementById(fid); if (f && el.contains(f)) { f.focus({ preventScroll: true }); if (sel?.[0] != null) try { f.setSelectionRange(...sel); } catch {} } }
  const sc = $('.scene', el); if (sc && !sc._b) { sc._b = 1; follow(true); }
  const cam = $('#cam'); if (cam && booth.stream) { if (cam.srcObject !== booth.stream) cam.srcObject = booth.stream; cam.play?.().catch(() => {}); }
  local.painted = room;
  bindHold(); bindPad(); strip(); place(); tick(); P.bind();
}
const TITLES = Object.fromEntries(DIR.map(d => [d[0], d[1]]));
function route() {
  const h = location.hash;
  if (h.startsWith('#join=')) { const c = S.cleanCode(h.slice(6)); if (c && c !== code) { if (!me || !code) { code = null; local.inv = c; } else { const old = code; dialog(`<div class="stack"><h2>Move to another street?</h2><p>This link opens a different private street from the one on this device. Keep the old link if you want to go back.</p><input readonly value="${esc(location.href.split('#')[0] + '#join=' + old)}" aria-label="Your current private link"><div><button class="btn" id="mv">Move there</button></div></div>`); $('#mv').onclick = () => { left = true; const who = me; S.store.clear(); S.store.set('me', who); S.store.set('code', c); location.hash = '#/home'; location.reload(); }; } } if (me && code) history.replaceState(null, '', '#/home'); }
  if (!me || !code) return gate();
  let r = location.hash.replace('#/', '') || 'home';
  if (!R[r]) r = 'home';
  if (r !== room) { if (room === 'booth') curtain(); setHold(false); scrollTo(0, 0); if (r === 'arcade') local.game = local.nextGame || null; local.nextGame = null; }
  room = r; document.title = r === 'home' ? 'Meet Me on 31st Street' : `${TITLES[r]} on 31st Street`;
  $('#view').className = r === 'home' ? '' : 'room'; paint(); beat();
}
const beat = () => me && code && S.live('here', { who: me, room, game: room === 'arcade' ? local.game : null, x: Math.round(W.x) });

function gate() {
  if (local.inv) code = local.inv;
  $('#app').innerHTML = `<main class="gate"><div class="pic">${Street.svg(people.map(esc), Array(31).fill(1))}</div><form class="in stack" data-form="enter" style="gap:22px"><h1>Meet me on 31st Street</h1><p>A private street for ${esc(people[0])} and ${esc(people[1])}. Games, questions, letters and dates, from wherever you each are tonight.</p><div class="stack"><b>${local.inv ? 'You have the key. Who is it?' : 'Who is it?'}</b><div class="two">${people.map(p => `<button type="button" class="btn ${local.as === p ? 'w' : 'o'}" aria-pressed="${local.as === p}" data-act="as" data-arg="${esc(p)}">${esc(p)}</button>`).join('')}</div></div>${local.key && !local.inv ? `<label for="gk">Paste the private link<input id="gk" name="key" required autocomplete="off"></label>` : ''}<div class="row"><button class="btn w">${local.inv || local.key ? 'Come in' : 'Open our street'}</button>${local.inv ? '' : `<button type="button" class="link" data-act="haskey">${local.key ? 'I am the first one here' : 'I was sent a private link'}</button>`}</div>${local.inv || local.key ? '' : `<p style="font-size:15px;color:#ffe3e0">Only the first of you does this. You then get a private link to send to the other.</p>`}</form></main>`;
  people.forEach((_, i) => { const el = $('#w' + i); el.style.transform = `translate(${i ? 845 : 755}px,672px)`; if (i) $('.flip', el).style.transform = 'scaleX(-1)'; });
}

/* ---------- live ---------- */
const NEWS = [[/^bq:/, e => e.v?.to === me && [e.v.pot ? `${you} sent you a plant.` : `${you} sent you flowers.`, 'mailbox']], [/^l:/, e => e.v?.to === me && [`A letter from ${you} just arrived.`, 'mailbox']], [/^d:/, e => e.v && (e.v.ok?.[me] ? e.v.ok?.[you] && [`You are both in for ${e.v.what}.`, 'station'] : [`${you} has a plan: ${e.v.what}.`, 'station'])], [/^w:/, e => e.v && [`${you} lit a window for you.`, 'mailbox']], [/^like:/, (e, k) => e.v === 1 && get(k.replace(`like:${you}`, `like:${me}`)) === 1 && ['It is a match. You both want this one.', 'bureau']], [/^four$/, e => e.v?.m?.length && [`${you} made a move in Four Hearts.`, 'arcade', 'four']], [/^word:/, () => [`${you} hid a word for you.`, 'arcade', 'word']], [/^film$/, e => e.v && [`${you} is at the cinema: ${e.v.title}.`, 'cinema']], [/^cq:/, () => [`${you} wrote a new question.`, 'cafe']]];
NEWS.push(...M.NEWS);
function onChange(k, e, remote) {
  if (k === 'sk' && e.v && e.v.n !== inkN) { inkN = e.v.n; ink = []; guesses = []; redraw(); }
  if (k === 'tod' && remote && e.v && !e.v.text && Date.now() - e.t < 8000) spun[e.v.n] ||= Date.now();
  if (remote && e.by === you && Date.now() - e.t < 90000) for (const [r, f] of NEWS) if (r.test(k)) { const n = f(e, k); if (n && (room !== n[1] || (n[2] && local.game !== n[2]))) toast(n[0], ['Go', () => { if (n[2]) { if (room === 'arcade') return A.game(n[2]); local.nextGame = n[2]; } go(n[1]); }]); }
  if (remote && k === 'four' && e.v && four(e.v.m, e.v.first).win && room === 'arcade') hearts(5);
  paint();
}
function onLive(type, d) {
  if (type === 'here' && d.who === you) { const was = here(), moved = partner.room !== d.room || partner.game !== d.game; partner = { seen: Date.now(), room: d.room, game: d.game, x: walkT && Date.now() - walkT < 2500 ? partner.x : d.x ?? partner.x }; if (!was) { toast(`${you} is on the street.`); beat(); } if (!was || moved) { place(); tick(); if (room === 'booth' || local.game === 'sketch' || local.game === 'kitchen' || local.game === 'climb') paint(); } }
  if (type === 'bye' && d.who === you) { partner.seen = 0; partner.game = null; theyHold = 0; tick(); }
  if (type === 'come' && d.who === you) toast(`${you} is asking you over to ${TITLES[d.room] || 'the street'}.`, ['Join', () => { if (d.game && G[d.game]) { if (room === 'arcade') return A.game(d.game); local.nextGame = d.game; } go(R[d.room] ? d.room : 'home'); }]);
  if (type === 'walk' && d.who === you) { partner.x = d.x; partner.dir = d.d; partner.seen = Date.now(); partner.room = 'home'; walkT = Date.now(); place(true); clearTimeout(stopT); stopT = setTimeout(place, 260); meet(); }
  if (type === 'emote' && d.who === you) emote(1, d.e);
  P.live(type, d);
  if (type === 'react') floatUp(esc(String(d.e).slice(0, 8)), 3);
  if (type === 'hold') { theyHold = d.on ? Date.now() : 0; holdUI(); }
  if (type === 'say') { says.push({ who: you, x: d.x }); room === 'cinema' ? paint() : toast(`${you}: ${d.x}`); }
  const n = get('sk')?.n;
  if (type === 'ink' && d.n === n && Array.isArray(d.s?.p)) { ink.push(d.s); seg(d.s); }
  if (type === 'inkreq' && d.n === n && get('sk')?.drawer === me) S.live('inkall', { n, ink });
  if (type === 'inkall' && d.n === n && get('sk')?.drawer === you && Array.isArray(d.ink)) { ink = d.ink; redraw(); }
  if (type === 'guess') { guesses.push(String(d.g)); paint(); }
  if (type === 'booth' && Math.abs(d.at - Date.now()) < 20000) shoot(d.at, d.run);
  if (type === 'shot' && d.run === booth.run && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d.img)) { booth.theirs[d.i] = d.img; strip(); }
}
function start() {
  $('#app').innerHTML = bar() + `<main id="view"></main><footer><div class="wrap row sp"><span>31st Street has two residents, ${esc(people[0])} and ${esc(people[1])}. <span id="saved"></span></span><button class="link" data-act="settings">Private link and settings</button></div></footer>`;
  inkN = get('sk')?.n; S.on.change = onChange; S.on.live = onLive;
  let ot; S.on.status = ok => { clearTimeout(ot); if (ok) { $('#off').hidden = true; setTimeout(beat, 400); } else ot = setTimeout(() => $('#off').hidden = false, 8000); }; S.on.status(false);
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone; if (tzOf(me) !== tz) put('p:' + me, { ...get('p:' + me), tz });
  navigator.storage?.persist?.().catch(() => {});
  S.connect(code, STREET.relays, STREET.supabase).catch(() => { $('#off').hidden = false; });
  setInterval(tick, 500); setInterval(beat, 18000);
  addEventListener('pagehide', () => S.live('bye', { who: me }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) beat(); });
  route();
}
addEventListener('hashchange', route);
if (location.hash.startsWith('#join=') || !me || !code) { if (me && code) start(); else route(); } else start();
}
