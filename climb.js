// All the Way Up: a climb for two through eleven chapters. The chapters have no
// titles on screen, on purpose. To change the story, edit STAGES and the scene with the
// same number in SCENES. play.js passes in the controls and shared drawing tools.
window.Climb = ({ X, keys, pad, person, em, send }) => {
const { get, put, esc, people, hearts, $ } = X, me = () => X.me(), you = () => X.you(), idx = n => people.indexOf(n);
const W = 720, H = 640, SH = 1240, SERIF = 'Bodoni, Georgia, serif', SANS = 'Figtree, sans-serif';

/* ---------- the story ----------
   A platform is P(x, height, width, look, options). Options:
   m: slides that far each way, c: crumbles, b: blinks (0 or 1 sets the beat), s: springs,
   p: heart pad, g: only there while the other stands on a pad, o: only for person 0 or 1, t: text */
const P = (x, h, w, look, o = {}) => ({ x, h, w, look, ...o });
const mirror = (list, look) => list.flatMap(t => [{ ...t, o: 0 }, { ...t, o: 1, x: W - t.x - t.w, look }]);
const STAGES = [
  // 1. the birthday party
  { sky: ['#6a0a22', '#a01835'], at: [P(80, 105, 180, 'cake'), P(330, 205, 160, 'gift'), P(530, 305, 150, 'cake'), P(280, 405, 170, 'gift'), P(60, 510, 180, 'cake'), P(320, 615, 150, 'gift'), P(520, 720, 150, 'cake', { m: 30 }), P(330, 825, 110, 'balloon', { s: 1 }), P(550, 930, 140, 'gift'), P(300, 1030, 170, 'cake'), P(80, 1135, 170, 'gift')] },
  // 2. messages
  { sky: ['#5b0a20', '#8e0f2b'], at: [P(60, 105, 280, 'text', { t: 'it was nice to meet you' }), P(430, 205, 200, 'text', { t: 'you too!!', r: 1 }), P(90, 310, 250, 'text', { t: 'what are you up to?' }), P(420, 410, 220, 'text', { t: 'talking to you', r: 1 }), P(230, 515, 130, 'text', { t: '• • •', b: 0 }), P(420, 620, 230, 'text', { t: 'still awake?', r: 1 }), P(130, 720, 200, 'text', { t: 'of course' }), P(400, 825, 250, 'text', { t: 'one more question', r: 1 }), P(250, 925, 130, 'text', { t: '• • •', b: 1 }), P(60, 1030, 260, 'text', { t: 'see you tomorrow?' }), P(400, 1135, 180, 'text', { t: 'yes :)', r: 1 })] },
  // 3. library and study dates
  { books: 1, sky: ['#3f0a1c', '#5b1224'], at: [P(60, 105, 190, 'book'), P(320, 200, 170, 'book'), P(540, 300, 140, 'book'), P(290, 400, 170, 'book', { m: 90 }), P(80, 510, 200, 'book'), P(330, 615, 150, 'book'), P(540, 715, 140, 'book', { c: 1 }), P(330, 815, 150, 'book'), P(90, 920, 180, 'book'), P(330, 1025, 170, 'book', { m: 90 }), P(500, 1135, 170, 'book')] },
  // 4. the island on the Seine, with the note at the top
  { sky: ['#f08f98', '#ffd9cc'], at: [P(90, 105, 190, 'wood'), P(360, 205, 160, 'branch'), P(560, 305, 130, 'branch'), P(330, 405, 160, 'branch', { c: 1 }), P(90, 510, 180, 'wood'), P(340, 615, 150, 'branch'), P(530, 715, 140, 'branch', { m: 30 }), P(310, 820, 150, 'branch', { c: 1 }), P(80, 920, 160, 'branch'), P(330, 1025, 150, 'wood'), P(60, 1135, 240, 'note', { t: 'I like you too' })] },
  // 5. the first kiss, same place
  { kiss: 1, tip: 'One holds a heart, the other climbs', sky: ['#38102f', '#c4405c'], at: [P(40, 105, 170, 'heart', { p: 1 }), P(510, 105, 170, 'heart', { p: 1 }), P(270, 210, 180, 'heart', { g: 1 }), P(70, 315, 150, 'petal', { m: 45 }), P(500, 320, 150, 'petal'), P(280, 420, 160, 'petal'), P(40, 525, 170, 'heart', { p: 1 }), P(510, 525, 170, 'heart', { p: 1 }), P(270, 630, 180, 'heart', { g: 1 }), P(80, 735, 150, 'petal'), P(500, 735, 150, 'petal'), P(290, 840, 150, 'petal', { c: 1 }), P(520, 940, 140, 'petal'), P(60, 940, 140, 'petal'), P(290, 1040, 150, 'petal', { m: 60 }), P(100, 1138, 180, 'petal')] },
  // 6. tacos in Paris
  { sky: ['#4a0b1c', '#7d1a2c'], at: [P(70, 105, 170, 'steamer'), P(300, 205, 150, 'taco', { m: 100 }), P(540, 305, 140, 'taco'), P(310, 405, 160, 'steamer', { c: 1 }), P(80, 510, 190, 'taco'), P(340, 615, 150, 'steamer'), P(540, 715, 135, 'taco'), P(300, 820, 150, 'taco', { m: 90 }), P(60, 920, 160, 'steamer'), P(290, 1025, 150, 'steamer', { c: 1 }), P(480, 1135, 180, 'taco')] },
  // 7. the distance: Paris on the left, Lausanne on the right, one side each
  { split: 1, tip: 'One side each', sky: ['#41204a', '#e08a94'], at: mirror([P(40, 105, 150, 'baguette'), P(195, 205, 130, 'baguette'), P(40, 305, 130, 'baguette'), P(185, 405, 140, 'baguette', { c: 1 }), P(50, 510, 150, 'baguette'), P(200, 615, 125, 'baguette'), P(50, 720, 130, 'baguette', { m: 28 }), P(190, 820, 130, 'baguette', { c: 1 }), P(45, 925, 140, 'baguette'), P(195, 1030, 130, 'baguette'), P(60, 1135, 170, 'baguette')], 'chocolate') },
  // 8. calls and texts
  { tip: 'One holds the line, the other climbs', sky: ['#160a22', '#54204a'], at: [P(260, 100, 200, 'text', { t: 'good morning' }), P(40, 205, 200, 'call', { t: 'Calling', p: 1 }), P(480, 205, 200, 'call', { t: 'Calling', p: 1 }), P(260, 310, 200, 'call', { t: 'Connected', g: 1 }), P(50, 415, 190, 'call', { t: 'Reconnecting', b: 0 }), P(480, 415, 190, 'call', { t: 'Reconnecting', b: 1 }), P(235, 515, 250, 'text', { t: 'how was your day?', r: 1 }), P(40, 620, 200, 'call', { t: 'Calling', p: 1 }), P(480, 620, 200, 'call', { t: 'Calling', p: 1 }), P(260, 725, 200, 'call', { t: 'Connected', g: 1 }), P(50, 830, 190, 'call', { t: 'Reconnecting', b: 1 }), P(480, 830, 190, 'call', { t: 'Reconnecting', b: 0 }), P(245, 930, 230, 'text', { t: 'one more minute' }), P(480, 1035, 190, 'call', { t: 'Reconnecting', b: 1 }), P(190, 1138, 250, 'text', { t: 'good night, miss you', r: 1 })] },
  // 9. Hong Kong, the flight, hot pot, bubble tea, then the Great Wall
  { sky: ['#f0a080', '#4a1650'], at: [P(260, 105, 200, 'plane', { m: 130 }), P(70, 205, 160, 'hotpot'), P(320, 300, 100, 'boba', { s: 1 }), P(530, 400, 150, 'steamer'), P(230, 505, 200, 'plane', { m: 110 }), P(520, 610, 150, 'hotpot'), P(330, 710, 100, 'boba', { s: 1 }), P(90, 815, 170, 'brick'), P(330, 915, 160, 'brick', { c: 1 }), P(540, 1020, 150, 'brick'), P(250, 1135, 230, 'brick')] },
  // 10. France on the left, Barcelona on the right
  { split: 1, tip: 'Take turns, one step each', sky: ['#a83a5c', '#ffc7a8'], at: mirror([P(50, 105, 140, 'macaron', { p: 1 }), P(185, 210, 130, 'macaron', { g: 1 }), P(40, 315, 130, 'macaron', { g: 1 }), P(185, 420, 130, 'macaron', { g: 1 }), P(50, 525, 150, 'macaron', { p: 1 }), P(190, 630, 125, 'macaron', { g: 1 }), P(40, 735, 130, 'macaron', { g: 1 }), P(185, 840, 130, 'macaron', { p: 1 }), P(45, 945, 140, 'macaron', { g: 1 }), P(190, 1045, 130, 'macaron', { g: 1 }), P(60, 1140, 160, 'macaron', { p: 1 })], 'mosaic') },
  // 11. two trains to the chalet
  { kiss: 1, sky: ['#f59a83', '#ffd3a6'], at: [P(230, 110, 260, 'train', { m: 170 }), P(230, 225, 260, 'train', { m: -170 }), P(80, 328, 150, 'wood'), P(330, 425, 150, 'wood', { c: 1 }), P(520, 520, 160, 'meadow'), P(320, 625, 150, 'wood'), P(90, 725, 160, 'meadow'), P(220, 835, 250, 'train', { m: 150 }), P(240, 945, 250, 'train', { m: -150 }), P(60, 1045, 160, 'meadow'), P(320, 1140, 180, 'meadow')] },
];
const N = STAGES.length;

/* ---------- drawing tools ---------- */
const fill = (x, col, f) => { x.fillStyle = col; x.beginPath(); f(x); x.fill(); };
const box = (x, col, a, b, w, h, r = 0) => fill(x, col, () => x.roundRect(a, b, w, h, r));
const dot = (x, col, a, b, r) => fill(x, col, () => x.arc(a, b, r, 0, 7));
const poly = (x, col, ...p) => fill(x, col, () => p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)));
const line = (x, col, w, ...p) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); };
const words = (x, t, a, b, col, font, align = 'center') => { x.font = font; x.fillStyle = col; x.textAlign = align; x.fillText(t, a, b); };
const rand = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const heart = (x, col, a, b, s) => fill(x, col, () => { x.moveTo(a, b + s * .9); x.bezierCurveTo(a - s * 1.5, b - s * .1, a - s * .8, b - s, a, b - s * .3); x.bezierCurveTo(a + s * .8, b - s, a + s * 1.5, b - s * .1, a, b + s * .9); });
const hills = (x, col, base, amp, len, ph) => fill(x, col, () => { x.moveTo(0, 0); for (let a = 0; a <= W; a += 12) x.lineTo(a, base - Math.sin(a / len + ph) * amp); x.lineTo(W, 0); });
const tree = (x, a, s, col) => { box(x, '#5b2430', a - 5 * s, -70 * s, 10 * s, 70 * s); dot(x, col, a, -110 * s, 46 * s); dot(x, col, a - 32 * s, -84 * s, 32 * s); dot(x, col, a + 32 * s, -86 * s, 34 * s); };
const pine = (x, a, b, s, col) => { for (let i = 0; i < 3; i++) poly(x, col, [a - (30 - i * 7) * s, b - i * 24 * s], [a + (30 - i * 7) * s, b - i * 24 * s], [a, b - (46 + i * 24) * s]); };
const lights = (x, y, drop = 40) => { x.strokeStyle = '#ffffff55'; x.lineWidth = 2; for (let a = 0; a < W; a += 240) { x.beginPath(); x.moveTo(a, y); x.quadraticCurveTo(a + 120, y + drop * 2, a + 240, y); x.stroke(); for (let i = 1; i < 6; i++) { const t = i / 6; dot(x, i % 2 ? '#ffe3a8' : '#ffb3a8', a + 240 * t, y + 4 * drop * t * (1 - t), 5); } } };
const eiffel = (x, a, s, col) => { poly(x, col, [a - 60 * s, 0], [a - 34 * s, 0], [a - 14 * s, -88 * s], [a + 14 * s, -88 * s], [a + 34 * s, 0], [a + 60 * s, 0], [a + 20 * s, -110 * s], [a + 5 * s, -262 * s], [a - 5 * s, -262 * s], [a - 20 * s, -110 * s]); box(x, col, a - 38 * s, -64 * s, 76 * s, 9 * s); box(x, col, a - 24 * s, -118 * s, 48 * s, 8 * s); box(x, col, a - 2 * s, -286 * s, 4 * s, 30 * s); };
const roofs = (x, from, to, h, wall, roof, seed) => { for (let a = from, i = 0; a < to; i++) { const w = Math.min(to - a, 54 + rand(seed + i) * 40), t = h * (.75 + rand(seed + i + 50) * .4); box(x, wall, a, -t, w, t); poly(x, roof, [a, -t], [a + 9, -t - 24], [a + w - 9, -t - 24], [a + w, -t]); for (let b = a + 10; b < a + w - 12; b += 20) for (let y = -t + 14; y < -16; y += 30) box(x, '#ffffff2b', b, y, 9, 15); a += w; } };
const island = (x, night) => {
  if (night) { dot(x, '#ffe9dc', 540, -1010, 56); dot(x, '#ffffff14', 540, -1010, 96); stars(x, 260, 1220, 120, 1); lights(x, -690, 34); lights(x, -930, 30); } else { dot(x, '#fff3e4', 560, -870, 58); for (const [a, b, k] of [[120, -520, 1], [430, -440, .8], [580, -640, 1.1], [160, -760, 1.2], [420, -980, 1], [140, -1090, .9], [620, -1130, 1.1]]) cloud(x, a, b, k, '#ffffff99'); birds(x, 300, -560, '#a8505e'); birds(x, 470, -1080, '#a8505e'); }
  x.save(); x.translate(0, -140); roofs(x, 0, W, 90, night ? '#4b1238' : '#f0a09c', night ? '#350b2a' : '#d9787c', 4); x.restore();
  box(x, night ? '#7a2450' : '#e88b90', 0, -140, W, 90); // the Seine
  x.fillStyle = night ? '#4b1238' : '#d9787c'; x.beginPath(); x.rect(0, -178, W, 24); for (let a = 0; a < W; a += 180) { x.rect(a, -160, 26, 76); } x.fill();
  for (let i = 0; i < 26; i++) box(x, '#ffffff44', rand(i + 7) * W, -132 + rand(i + 31) * 74, 24 + rand(i) * 30, 3, 2);
  fill(x, night ? '#2f1a2c' : '#8fa37a', () => { x.moveTo(0, 0); x.lineTo(0, -40); x.quadraticCurveTo(W / 2, -78, W, -40); x.lineTo(W, 0); });
  tree(x, 70, 1.25, night ? '#48304a' : '#7d9569'); tree(x, 640, 1.45, night ? '#3e2842' : '#6f895e');
  box(x, '#7a3a34', 470, -52, 90, 8, 3); box(x, '#7a3a34', 470, -74, 90, 8, 3); box(x, '#5b2430', 478, -76, 5, 44); box(x, '#5b2430', 547, -76, 5, 44); if (night) lights(x, -420, 30);
};
const divide = x => { x.setLineDash([4, 16]); line(x, '#ffffffaa', 4, [W / 2, -70], [W / 2, 40 - SH]); x.setLineDash([]); };
const cloud = (x, a, b, k = 1, col = '#ffffff66') => { x.save(); x.beginPath(); x.rect(a - 90 * k, b - 60 * k, 220 * k, 72 * k); x.clip(); fill(x, col, () => { for (const [u, v, r] of [[-40, 4, 26], [0, -8, 36], [44, 0, 30], [80, 8, 20]]) { x.moveTo(a + u * k + r * k, b + v * k); x.arc(a + u * k, b + v * k, r * k, 0, 7); } }); x.restore(); };
const birds = (x, a, b, col) => { for (const [u, v] of [[0, 0], [38, -18], [70, 6]]) { x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); x.moveTo(a + u - 12, b + v - 6); x.quadraticCurveTo(a + u - 5, b + v - 10, a + u, b + v); x.quadraticCurveTo(a + u + 5, b + v - 10, a + u + 12, b + v - 6); x.stroke(); } };
const stars = (x, from, to, n, seed) => { for (let i = 0; i < n; i++) dot(x, '#ffffffb8', rand(i + seed) * W, -from - rand(i + seed + 400) * (to - from), .8 + rand(i + seed + 90) * 1.6); };
const balloon = (x, a, b, col) => { line(x, '#ffffff55', 2, [a, b + 34], [a + 8, b + 110]); fill(x, col + 'cc', () => x.ellipse(a, b, 26, 33, 0, 0, 7)); };
const flags = (x, y, off) => { x.strokeStyle = '#ffffff66'; x.lineWidth = 2; const f = a => y + 34 * Math.sin((a + off) / W * Math.PI * 2) ; x.beginPath(); for (let a = 0; a <= W; a += 10) x.lineTo(a, f(a)); x.stroke(); for (let a = 12, i = 0; a < W; a += 44, i++) poly(x, ['#ff5a72', '#ffd0c8', '#f2b84b', '#fff'][i % 4], [a, f(a)], [a + 28, f(a + 28)], [a + 14, f(a + 14) + 32]); };

/* one backdrop per chapter; 0 is its floor, up is negative */
const SCENES = [
  x => { flags(x, -570, 0); flags(x, -300, 300); flags(x, -840, 150); flags(x, -1110, 420); for (const [a, b, c0] of [[50, -760, '#ff8a98'], [650, -800, '#ffd0c8'], [590, -1040, '#f2b84b'], [640, -1090, '#ff5a72'], [110, -1000, '#ffd0c8'], [420, -930, '#f2b84b']]) balloon(x, a, b, c0); for (let i = 0; i < 70; i++) box(x, ['#ff8a98aa', '#ffd98aaa', '#ffffff88'][i % 3], rand(i + 12) * W, -620 - rand(i + 88) * 600, 8, 4, 1); for (const [a, b, c0] of [[60, -400, '#ff5a72'], [110, -450, '#ffd0c8'], [640, -440, '#f2b84b'], [595, -390, '#ff8a98'], [660, -160, '#ffd0c8'], [40, -170, '#f2b84b']]) balloon(x, a, b, c0); box(x, '#5b0a20', 455, -58, 210, 58, 6); box(x, '#ffe3df', 445, -66, 230, 16, 6); em(x, '🎂', 560, -98, 64); em(x, '🎁', 480, -84, 36); em(x, '🥂', 640, -84, 36); },
  x => { box(x, '#ffffff12', 26, 14 - SH, W - 52, SH - 20, 54); box(x, '#00000026', 40, 28 - SH, W - 80, SH - 48, 42); box(x, '#ffffff33', 300, 38 - SH, 120, 12, 6); for (let i = 0; i < 16; i++) heart(x, '#ffffff10', 80 + rand(i) * 560, -140 - i * 66, 18 + rand(i + 5) * 26); em(x, '💬', 610, -60, 54); box(x, '#ffffff1f', 70, -66, 440, 44, 22); },
  x => { for (let r = 0; r < 10; r++) { const y = -r * 124; box(x, '#2a0612', 0, y - 14, W, 14); for (let a = 8, i = 0; a < W - 14; i++) { const w = 13 + rand(r * 60 + i) * 17, h = 66 + rand(r * 60 + i + 9) * 34; if (rand(r * 60 + i + 3) > .12) { box(x, ['#7d1a30', '#94434a', '#6a2a3c', '#a8605a', '#54203a'][Math.floor(rand(r * 60 + i + 5) * 5)], a, y - 14 - h, w - 2, h, 2); box(x, '#ffffff22', a, y - 28 - h * .6, w - 2, 4); } a += w; } } box(x, '#7a3a2c', 430, -62, 250, 12, 3); box(x, '#5b2420', 448, -50, 12, 50); box(x, '#5b2420', 650, -50, 12, 50); em(x, '📖', 540, -82, 42); em(x, '☕', 610, -80, 30); poly(x, '#f2b84b', [636, -128], [676, -128], [688, -98], [624, -98]); box(x, '#f2b84b', 653, -98, 5, 36); },
  x => island(x, 0),
  x => island(x, 1),
  x => { for (let y = 0; y < 38; y++) for (let a = 0; a < 13; a++) box(x, '#ffffff09', a * 58 - (y % 2) * 29, -SH + y * 30, 54, 26, 3); for (const [y, set] of [[-640, '🥢 🍜 🥟 🍜 🥢'], [-900, '🍶 🌮 🥡 🌮 🍶']]) { box(x, '#a8604a', 130, y, 460, 12, 3); box(x, '#5b2420', 170, y + 12, 10, 22); box(x, '#5b2420', 540, y + 12, 10, 22); set.split(' ').forEach((e, i) => em(x, e, 180 + i * 90, y - 22, 40)); } for (const [a, y] of [[80, -720], [640, -760], [360, -1010], [120, -1060], [600, -1080]]) { line(x, '#00000055', 3, [a, -SH], [a, y - 32]); fill(x, '#ff5a4a', () => x.ellipse(a, y, 32, 27, 0, 0, 7)); box(x, '#f2b84b', a - 13, y - 32, 26, 7, 2); box(x, '#f2b84b', a - 13, y + 25, 26, 7, 2); } box(x, '#2a0612', 200, -480, 320, 330, 160); x.save(); x.beginPath(); x.roundRect(212, -468, 296, 306, 148); x.clip(); box(x, '#c4506a', 212, -468, 296, 306); dot(x, '#ffe3c8', 440, -400, 26); x.translate(350, -162); eiffel(x, 0, .95, '#6a1234'); x.translate(-350, 0); roofs(x, 212, 508, 46, '#7d1a3c', '#5b0f2c', 20); x.restore(); for (const a of [70, 150, 575, 655]) { const y = a % 4 ? -500 : -455; line(x, '#00000055', 3, [a, y > -480 ? -560 : -600], [a, y - 32]); fill(x, '#ff5a4a', () => x.ellipse(a, y, 32, 27, 0, 0, 7)); box(x, '#f2b84b', a - 13, y - 32, 26, 7, 2); box(x, '#f2b84b', a - 13, y + 25, 26, 7, 2); } box(x, '#2a0612', 0, -62, W, 62); box(x, '#a8604a', 0, -72, W, 13); em(x, '🌮', 90, -92, 44); em(x, '🥢', 160, -92, 40); em(x, '🥟', 560, -90, 40); em(x, '🌮', 630, -92, 44); },
  x => { stars(x, 760, 1220, 60, 30); for (const [a, b, k] of [[120, -560, 1], [600, -620, 1.1], [240, -760, .8], [470, -850, .9], [110, -940, 1.1], [610, -1040, 1]]) cloud(x, a, b, k, '#ffffff3a'); x.setLineDash([3, 14]); x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(150, -640); x.quadraticCurveTo(360, -900, 570, -720); x.stroke(); x.setLineDash([]); em(x, '💌', 360, -808, 44); eiffel(x, 180, 1.45, '#7d2a48'); roofs(x, 0, W / 2, 76, '#54163a', '#3f0f2c', 30); poly(x, '#a85a78', [360, -130], [440, -330], [500, -230], [590, -400], [680, -260], [720, -320], [720, -90], [360, -90]); poly(x, '#ffe9e4', [440, -330], [418, -276], [444, -290], [466, -286]); poly(x, '#ffe9e4', [590, -400], [560, -340], [592, -356], [626, -338]); box(x, '#7d4a70', W / 2, -96, W / 2, 96); for (let i = 0; i < 14; i++) box(x, '#ffffff44', 370 + rand(i) * 320, -86 + rand(i + 40) * 70, 30, 3, 2); x.save(); x.translate(0, -88); box(x, '#54163a', 470, -70, 30, 70); poly(x, '#3f0f2c', [466, -70], [485, -116], [504, -70]); roofs(x, 500, 640, 40, '#54163a', '#3f0f2c', 33); x.restore(); divide(x); },
  x => { stars(x, 0, SH - 10, 170, 0); for (const pts of [[[150, -700], [220, -760], [300, -720], [350, -790], [440, -770]], [[420, -980], [500, -1050], [590, -1010], [560, -930], [480, -910], [420, -980]]]) { line(x, '#ffffff55', 2, ...pts); pts.forEach(([a, b]) => dot(x, '#ffe3c0', a, b, 5)); } em(x, '🛰️', 130, -1010, 46); x.setLineDash([3, 14]); x.strokeStyle = '#ff8a98'; x.lineWidth = 4; for (const h of [330, 560]) { x.beginPath(); x.moveTo(95, -150); x.quadraticCurveTo(360, -h * 1.6, 625, -150); x.stroke(); } x.setLineDash([]); for (const [a, e] of [[95, '🌙'], [625, '☀️']]) { box(x, '#f8c4bf', a - 40, -146, 80, 142, 14); box(x, '#3d0f34', a - 33, -134, 66, 114, 6); em(x, e, a, -90, 34); box(x, '#d3132f', a - 16, -48, 32, 14, 7); } },
  x => { dot(x, '#fff0cf', 150, -1140, 48); cloud(x, 560, -1140, 1, '#ffffff55'); x.save(); x.translate(0, -560); for (const [c0, b, k] of [['#c4687a', -380, 60], ['#a8506a', -330, 52], ['#7d3458', -260, 44]]) fill(x, c0, () => { x.moveTo(0, 0); for (let a = 0; a <= W; a += 40) x.lineTo(a, b - Math.abs(Math.sin(a / 130 + k)) * k * 2); x.lineTo(W, 0); }); const w = a => -372 - Math.sin(a / 95) * 42 - a * .09; x.strokeStyle = '#e8b890'; x.lineWidth = 22; x.beginPath(); for (let a = 0; a <= W; a += 8) x.lineTo(a, w(a)); x.stroke(); for (let a = 0; a < W; a += 20) box(x, '#e8b890', a, w(a) - 20, 11, 12); for (const a of [130, 400, 640]) { box(x, '#cf9670', a - 24, w(a) - 56, 48, 72); for (let i = 0; i < 3; i++) box(x, '#cf9670', a - 26 + i * 19, w(a) - 68, 13, 14); box(x, '#7d3458', a - 7, w(a) - 40, 14, 20, 7); } for (let i = 0; i < 14; i++) pine(x, 20 + i * 52, -170 - rand(i) * 60, .9 + rand(i + 4) * .5, '#5b2a50'); x.restore(); const mist = x.createLinearGradient(0, -760, 0, -330); mist.addColorStop(0, '#7d345800'); mist.addColorStop(.35, '#4a1650'); mist.addColorStop(1, '#4a1650'); x.fillStyle = mist; x.fillRect(0, -760, W, 760); stars(x, 280, 620, 40, 60); for (let a = 0, i = 0; a < W; i++) { const bw = 38 + rand(i + 300) * 34, h = 110 + rand(i + 340) * 170; box(x, i % 2 ? '#2f0c3a' : '#451448', a, -h, bw, h); for (let y = -h + 12; y < -34; y += 17) for (let b = a + 7; b < a + bw - 9; b += 13) if (rand(b + y) > .45) box(x, rand(b * y) > .7 ? '#ff8a98' : '#ffd98acc', b, y, 6, 8); a += bw; } box(x, '#5b1a52', 0, -26, W, 26); for (let i = 0; i < 18; i++) box(x, ['#ff8a98aa', '#ffd98aaa'][i % 2], rand(i + 77) * W, -22 + rand(i) * 18, 30, 2); },
  x => { dot(x, '#fff0d8', 360, -470, 46); for (const [a, b, k] of [[140, -560, 1], [600, -520, .9], [420, -700, 1.1], [130, -860, 1.1], [610, -900, 1], [330, -1090, 1.2]]) cloud(x, a, b, k, '#ffffff55'); birds(x, 540, -760, '#7d2a48'); fill(x, '#d3132f', () => x.ellipse(150, -720, 46, 54, 0, 0, 7)); fill(x, '#ffd0c8', () => x.ellipse(150, -720, 18, 54, 0, 0, 7)); line(x, '#7d2a48', 2, [120, -680], [138, -640]); line(x, '#7d2a48', 2, [180, -680], [162, -640]); box(x, '#7a3a2c', 134, -642, 32, 22, 4); hills(x, '#b86a78', -150, 26, 90, 1); for (let r = 0; r < 5; r++) for (let a = 8; a < 350; a += 22) dot(x, r % 2 ? '#a878b8' : '#c494cc', a + r * 5, -16 - r * 19, 9); box(x, '#ffe0cc', 220, -176, 74, 76); poly(x, '#a8404a', [210, -176], [257, -216], [304, -176]); box(x, '#7d2a3c', 248, -134, 20, 34); box(x, '#c4506a', W / 2, -230, W / 2, 230); box(x, '#e8909a', W / 2, -92, W / 2, 92); for (let i = 0; i < 12; i++) box(x, '#ffffff55', 370 + rand(i + 5) * 320, -84 + rand(i + 60) * 60, 28, 3, 2); for (const [a, h] of [[470, 270], [505, 330], [540, 330], [575, 270]]) { fill(x, '#7d2a48', () => { x.moveTo(a - 15, -90); x.quadraticCurveTo(a - 14, -h * .75, a, -h); x.quadraticCurveTo(a + 14, -h * .75, a + 15, -90); }); dot(x, '#f2b84b', a, -h, 6); for (let y = 130; y < h - 60; y += 22) box(x, '#ffffff33', a - 3, -y, 6, 11, 3); } box(x, '#7d2a48', 452, -150, 142, 62); roofs(x, 600, W, 0, '#7d2a48', '#7d2a48', 1); fill(x, '#f0c89a', () => { x.moveTo(360, 0); x.lineTo(360, -14); x.quadraticCurveTo(540, -48, 720, -22); x.lineTo(720, 0); }); line(x, '#7a3a2c', 9, [660, -20], [672, -90], [668, -150]); for (const d of [-2.7, -2, -1.2, -.5, .1]) line(x, '#5f7a52', 9, [668, -150], [668 + Math.cos(d) * 30, -156 + Math.sin(d) * 26], [668 + Math.cos(d) * 54, -136 + Math.sin(d) * 20]); divide(x); },
  x => { dot(x, '#fff0cf', 540, -760, 58); for (const [a, b, k] of [[130, -540, 1], [450, -600, .9], [200, -760, 1.1], [600, -900, 1.1], [330, -980, .9], [130, -1080, 1.2]]) cloud(x, a, b, k, '#ffffff88'); birds(x, 360, -700, '#a8505e'); birds(x, 180, -910, '#a8505e'); poly(x, '#d98a90', [0, -200], [110, -390], [220, -250], [330, -430], [470, -240], [600, -360], [720, -210], [720, 0], [0, 0]); poly(x, '#fff3ea', [110, -390], [82, -342], [112, -354], [142, -348]); poly(x, '#fff3ea', [330, -430], [298, -376], [332, -390], [370, -374]); hills(x, '#a8b083', -190, 24, 110, 0); hills(x, '#8a9c6c', -120, 20, 80, 2); for (const [a, s] of [[40, 1], [90, .8], [640, 1.1], [690, .9]]) pine(x, a, -120, s, '#5f7a52'); box(x, '#8a4a3c', 0, -46, W, 10); for (let a = 10; a < W; a += 34) box(x, '#6a3430', a, -40, 12, 14); hills(x, '#768a5a', -20, 6, 60, 0); },
  x => { // the chalet, at sunset
    dot(x, '#fff3cf88', 470, -230, 96); dot(x, '#fff3cf', 470, -230, 62); poly(x, '#d97a80', [0, -190], [90, -330], [200, -210], [320, -350], [430, -200], [560, -300], [720, -190], [720, 0], [0, 0]); poly(x, '#fff0e4', [90, -330], [64, -290], [92, -300], [120, -292]); poly(x, '#fff0e4', [320, -350], [290, -306], [322, -318], [352, -308]);
    hills(x, '#b0a878', -150, 18, 120, 1); hills(x, '#94a06a', -104, 14, 90, 3); fill(x, '#ffc0a8', () => { x.moveTo(452, -128); x.bezierCurveTo(500, -100, 380, -84, 440, -60); x.bezierCurveTo(500, -40, 400, -20, 380, 0); x.lineTo(560, 0); x.bezierCurveTo(560, -30, 580, -44, 510, -66); x.bezierCurveTo(440, -86, 560, -100, 474, -128); }); for (const [a, b] of [[470, -76], [480, -40], [450, -18], [510, -24]]) box(x, '#ffffffaa', a, b, 28, 3, 2);
    for (const [a, s] of [[22, 1.5], [70, 1.1], [330, 1], [690, 1.6]]) pine(x, a, -60, s, '#5f7a52');
    box(x, '#8a4a34', 110, -150, 180, 150); for (let y = -138; y < 0; y += 18) box(x, '#00000018', 110, y, 180, 3); poly(x, '#5b2420', [84, -142], [200, -232], [316, -142], [300, -132], [200, -208], [100, -132]); poly(x, '#a05a3e', [122, -148], [200, -208], [278, -148]); box(x, '#5b2420', 246, -232, 20, 52); for (const a of [128, 226]) { box(x, '#ffe3a0', a, -118, 44, 36, 3); box(x, '#5b2420', a + 20, -118, 4, 36); box(x, '#d3132f', a - 4, -82, 52, 8, 2); } box(x, '#ffe3a0', 182, -188, 36, 26, 13); box(x, '#4a1a1c', 180, -76, 40, 76, 4); heart(x, '#ff8a98', 200, -48, 8);
    for (let i = 0; i < 34; i++) { const a = rand(i + 11) * W; if (a < 100 || a > 300 && a < 390 || a > 570) { box(x, '#5f7a52', a, -13 - rand(i) * 22, 2, 12); dot(x, ['#fff', '#ff8a98', '#ffd98a'][i % 3], a + 1, -15 - rand(i) * 22, 4); } } em(x, '🦌', 600, -58, 56); em(x, '🦌', 662, -40, 40); },
];
const cache = new Map();
function backdrop(n) {
  if (cache.has(n)) return cache.get(n);
  const cv = document.createElement('canvas'), s = STAGES[n], sky = s?.sky || ['#ffd3a6', '#f59a83']; cv.width = W * 2; cv.height = (SH + 20) * 2; const x = cv.getContext('2d'); x.scale(2, 2);
  const g = x.createLinearGradient(0, SH, 0, 0); g.addColorStop(0, sky[1]); g.addColorStop(1, sky[0]); x.fillStyle = g; x.fillRect(0, 0, W, SH + 20); x.translate(0, SH); SCENES[n](x, s);
  if (cache.size > 2) cache.delete(cache.keys().next().value); cache.set(n, cv); return cv;
}

/* what each platform looks like; a, y is its top left corner */
const BOOKS = ['#d3132f', '#f2b84b', '#ff8a98', '#fff0e4', '#8fa37a'];
const LOOKS = {
  cake(x, a, y, w) { box(x, '#fff3ea', a, y + 3, w, 32, 7); box(x, '#e4576c', a, y + 19, w, 5); box(x, '#ff9aa8', a, y, w, 11, 6); for (let i = 0; i < w / 22 - 1; i++) box(x, '#ff9aa8', a + 6 + i * 22, y + 4, 13, 10 + (i % 3) * 4, 6); },
  gift(x, a, y, w) { box(x, '#ffd0c8', a, y + 6, w, 30, 4); box(x, '#fff', a - 4, y, w + 8, 12, 4); for (const k of [.25, .75]) box(x, '#d3132f', a + w * k - 6, y, 12, 36); },
  balloon(x, a, y, w) { line(x, '#ffffff88', 2, [a + w / 2, y + 74], [a + w / 2 + 6, y + 120]); fill(x, '#ff5a72', () => x.ellipse(a + w / 2, y + 36, w / 2, 37, 0, 0, 7)); fill(x, '#ffffff55', () => x.ellipse(a + w * .32, y + 24, 9, 14, .5, 0, 7)); poly(x, '#ff5a72', [a + w / 2 - 8, y + 80], [a + w / 2 + 8, y + 80], [a + w / 2, y + 68]); },
  text(x, a, y, w, t) { box(x, t.r ? '#ff3b57' : '#fff', a, y, w, 40, 19); poly(x, t.r ? '#ff3b57' : '#fff', t.r ? [a + w - 24, y + 34] : [a + 24, y + 34], t.r ? [a + w - 2, y + 50] : [a + 2, y + 50], t.r ? [a + w - 6, y + 24] : [a + 6, y + 24]); words(x, t.t, a + w / 2, y + 28, t.r ? '#fff' : '#3d0413', `600 22px ${SANS}`); },
  book(x, a, y, w, t, i) { const c0 = BOOKS[i % 5]; box(x, c0, a, y, w, 26, 4); box(x, '#fff8ee', a + 10, y + 5, w - 10, 16); for (const k of [9, 13, 17]) box(x, '#d8c8b8', a + 12, y + k, w - 14, 1); box(x, c0, a, y, 26, 26, 4); box(x, '#ffffff77', a + 7, y, 4, 26); },
  wood(x, a, y, w) { box(x, '#a8604a', a, y, w, 12, 4); box(x, '#7a3a34', a, y + 14, w, 8, 4); box(x, '#5b2430', a + 14, y + 8, 7, 26, 2); box(x, '#5b2430', a + w - 21, y + 8, 7, 26, 2); },
  branch(x, a, y, w) { box(x, '#7a4a3c', a, y, w, 13, 6); for (let k = 8; k < w - 6; k += 17) fill(x, k % 2 ? '#6f895e' : '#8fa37a', () => x.ellipse(a + k, y + 15, 12, 7, k, 0, 7)); },
  note(x, a, y, w, t) { x.save(); x.shadowColor = '#3d041366'; x.shadowBlur = 14; box(x, '#fffaf2', a, y, w, 62, 4); x.restore(); poly(x, '#f3dccf', [a + w - 20, y + 62], [a + w, y + 42], [a + w - 20, y + 42]); words(x, t.t, a + w / 2 - 6, y + 41, '#b8122c', `italic 500 34px ${SERIF}`); heart(x, '#d3132f', a + w - 20, y + 20, 8); },
  heart(x, a, y, w, t) { box(x, t.g ? '#ffd98a' : '#ff3b57', a, y, w, 20, 10); heart(x, '#fff', a + w / 2, y + 9, 8); },
  petal(x, a, y, w) { box(x, '#ffd0d0', a, y, w, 16, 8); for (let k = 12; k < w - 6; k += 24) heart(x, '#ff6b7d', a + k, y + 16, 7); },
  steamer(x, a, y, w) { box(x, '#e8b878', a, y, w, 34, 6); box(x, '#c48a50', a, y + 13, w, 4); box(x, '#c48a50', a, y + 28, w, 6, 3); for (let k = 16; k < w; k += 22) box(x, '#c48a5066', a + k, y, 2, 34); },
  taco(x, a, y, w) { fill(x, '#f2b84b', () => { x.moveTo(a, y + 8); x.bezierCurveTo(a + w * .1, y + 60, a + w * .9, y + 60, a + w, y + 8); }); for (let k = 8, i = 0; k < w - 4; k += 15, i++) dot(x, ['#8fb06a', '#d3132f', '#fff0e4', '#8fb06a'][i % 4], a + k, y + 9, 9); for (const k of [.3, .5, .7]) dot(x, '#d99a30', a + w * k, y + 30, 3); },
  baguette(x, a, y, w) { box(x, '#d9944a', a, y, w, 24, 12); for (let k = 20; k < w - 16; k += 25) line(x, '#ffe0a8', 4, [a + k, y + 16], [a + k + 10, y + 6]); },
  chocolate(x, a, y, w) { box(x, '#5a2a20', a, y, w, 28, 4); for (let k = 5; k < w - 14; k += 24) box(x, '#7a4030', a + k, y + 5, 19, 18, 3); box(x, '#d3132f', a + w - 40, y - 1, 40, 30, 3); box(x, '#fff', a + w - 28, y + 11, 16, 5); box(x, '#fff', a + w - 22.5, y + 5.5, 5, 16); },
  call(x, a, y, w, t) { const c0 = t.g ? '#ffd98a' : t.b != null ? '#b890c8' : '#ff3b57'; box(x, c0, a, y, w, 40, 20); dot(x, '#ffffff', a + 22, y + 20, 13); em(x, t.p ? '❤️' : '📞', a + 22, y + 21, 15); words(x, t.t, a + w / 2 + 14, y + 27, t.p ? '#fff' : '#3d0413', `600 20px ${SANS}`); },
  plane(x, a, y, w) { fill(x, '#fff', () => { x.moveTo(a, y); x.lineTo(a + w - 30, y); x.quadraticCurveTo(a + w + 14, y + 14, a + w - 22, y + 32); x.lineTo(a + 24, y + 32); x.quadraticCurveTo(a, y + 24, a, y); }); poly(x, '#d3132f', [a, y + 2], [a - 20, y - 30], [a + 8, y - 30], [a + 34, y + 2]); poly(x, '#f0b0b0', [a + w * .4, y + 22], [a + w * .58, y + 22], [a + w * .4, y + 52], [a + w * .3, y + 52]); for (let k = 44; k < w - 36; k += 18) dot(x, '#7d3458', a + k, y + 13, 4); },
  hotpot(x, a, y, w) { fill(x, '#3d1420', () => { x.moveTo(a, y + 4); x.lineTo(a + w, y + 4); x.quadraticCurveTo(a + w - 12, y + 44, a + w / 2, y + 44); x.quadraticCurveTo(a + 12, y + 44, a, y + 4); }); box(x, '#e8a040', a - 6, y, w + 12, 9, 4); fill(x, '#d3132f', () => x.ellipse(a + w * .3, y + 5, w * .22, 4, 0, 0, 7)); fill(x, '#fff0d8', () => x.ellipse(a + w * .72, y + 5, w * .2, 4, 0, 0, 7)); },
  boba(x, a, y, w) { box(x, '#fff', a, y, w, 10, 5); poly(x, '#e0a880', [a + 10, y + 10], [a + w - 10, y + 10], [a + w - 20, y + 72], [a + 20, y + 72]); for (let i = 0; i < 9; i++) dot(x, '#3d0f1c', a + 30 + (i % 5) * 10, y + 65 - Math.floor(i / 5) * 10, 5); line(x, '#ff3b57', 7, [a + w * .66, y + 12], [a + w * .56, y + 50]); },
  brick(x, a, y, w) { box(x, '#e8b890', a, y, w, 34, 2); for (let r = 0; r < 3; r++) for (let k = r % 2 ? 16 : 0; k < w; k += 32) { box(x, '#b87a58', a + k, y + r * 12, 2, 11); } for (const r of [11, 23]) box(x, '#b87a58', a, y + r, w, 2); },
  macaron(x, a, y, w, t) { box(x, '#ff9aa8', a, y, w, 14, 9); box(x, '#fff3ea', a + 5, y + 12, w - 10, 7); box(x, '#ff9aa8', a, y + 17, w, 14, 9); if (t.p) heart(x, '#d3132f', a + w / 2, y + 14, 9); },
  mosaic(x, a, y, w, t) { x.save(); x.beginPath(); x.roundRect(a, y, w, 30, 12); x.clip(); box(x, '#fff3ea', a, y, w, 30); for (let k = 0, i = 0; k < w; k += 15) for (let r = 0; r < 2; r++, i++) poly(x, ['#d3132f', '#f2b84b', '#4a78a8', '#7fae9a', '#ff8a98'][(i * 3 + r) % 5], [a + k + 1, y + 1 + r * 15], [a + k + 12 + r * 2, y + 2 + r * 14], [a + k + 14, y + 13 + r * 15], [a + k + 2 + r, y + 14 + r * 15]); x.restore(); if (t.p) { dot(x, '#fff', a + w / 2, y + 15, 14); heart(x, '#d3132f', a + w / 2, y + 14, 8); } },
  train(x, a, y, w, t) { const f = t.m > 0; box(x, '#fff', a, y, w, 46, 12); box(x, f ? '#d3132f' : '#f2b84b', a, y + 32, w, 14, 6); for (let k = 18; k < w - 34; k += 40) box(x, '#7d3458', a + k, y + 10, 28, 16, 5); for (let k = 26; k < w - 10; k += 52) dot(x, '#3d1420', a + k, y + 48, 7); },
  meadow(x, a, y, w) { box(x, '#8aa86a', a, y, w, 14, 7); box(x, '#8a5a40', a + 6, y + 12, w - 12, 18, 8); for (let k = 10; k < w - 6; k += 20) dot(x, ['#fff', '#ff8a98', '#ffd98a'][k % 3], a + k, y + 4, 4); },
};

/* ---------- playing ---------- */
const c = { p: null, q: null, cam: 0, want: -1e9, falls: {} };
const lvl = () => Math.min(N, get('trip')?.s || 0), pairUp = () => X.partnerIn('climb');
const px = (t, now) => t.x + (t.m ? Math.sin(now / 1100) * t.m : 0);
// Standing on a pad (or already past this chapter) keeps the other's ground there.
const holds = (q, s, now) => q && (q.y >= (s + 1) * SH - 4 || q.ground && STAGES[s].at.some(t => (t.p || t.g) && Math.abs(q.y - (s * SH + t.h)) < 6 && q.x > px(t, now) - 14 && q.x < px(t, now) + t.w + 14));
function there(s, i, now) {
  const t = STAGES[s].at[i], k = s + ':' + i; if (s > lvl()) return false;
  if (t.c) { const f = c.falls[k]; return !f || now - f < 600 || now - f > 2800; }
  if (t.b != null) return (now / 1000 + t.b * 1.7) % 3.4 < 2.3;
  if (t.g) return !pairUp() || c.on === k || (t.o == null ? holds(c.p, s, now) || holds(c.q, s, now) : holds(t.o === idx(me()) ? c.q : c.p, s, now));
  return true;
}
// Falling books come from the clock, so you both dodge the same ones.
const FALL = 6800, books = (s, now) => Array.from({ length: 8 }, (_, j) => { const t = now + j * FALL / 8, n = Math.floor(t / FALL) % 9973, k = t % FALL / FALL; return { x: 60 + rand(n * 5 + j) * 600, y: s * SH + SH * (1 - k), a: k * 7 + j, i: n + j }; });
const near = (p, q) => p.ground && q.ground && Math.abs(p.y - q.y) < 5 && Math.abs(p.x - q.x) < 62;

const G = () => { const r = get('trips', 0), Y = esc(you()); return `<div class="card stack"><div class="stage tall" data-keep="climb"><canvas id="cv" data-g="climb" width="${W * 2}" height="${H * 2}" role="img" aria-label="The climb"></canvas></div>${pad(false, 'Jump')}<p>Arrow keys to run, up or space to jump. At every landing you wait for each other, and your place is saved. ${pairUp() ? `${Y} is climbing with you.` : `${Y} is not here yet. You can climb ahead, but the chalet needs you both.`}${r ? ` Times you made it to the chalet: ${+r}.` : ''}</p><div><button class="link" data-act="climb0">Start again from the beginning</button></div></div>`; };
const restart = () => { put('trip', { s: 0, id: Date.now() }); c.p = null; };

function move(p, dt, now) {
  const dazed = now - (p.hit || 0) < 350, v = dazed ? 0 : (keys.r || 0) - (keys.l || 0); if (v) p.dir = v;
  p.vx += (v * 300 - p.vx) * Math.min(1, dt * (p.ground ? 16 : 9)); p.x = Math.max(16, Math.min(W - 16, p.x + p.vx * dt)); p.step += Math.abs(p.vx) * dt * .05;
  if (p.ground) p.last = now;
  if (!dazed && performance.now() - c.want < 130 && now - (p.last || 0) < 110) { p.vy = 830; p.last = 0; c.want = -1e9; }
  if (p.vy > 300 && !p.spr && !keys.u && !keys.a) p.vy -= 2600 * dt; // short tap, short hop
  p.vy -= 2100 * dt; const y0 = p.y; p.y += p.vy * dt; p.ground = 0;
  if (p.vy <= 0) {
    p.spr = 0; const s0 = Math.max(0, Math.floor((p.y - 2) / SH)); let on = null;
    for (const s of [s0, s0 + 1]) {
      const f = s * SH; if (y0 >= f - 1 && p.y <= f) { p.y = f; p.vy = 0; p.ground = 1; }
      if (s < N && now - (p.hit || 0) > 160) STAGES[s].at.forEach((t, i) => {
        const h = f + t.h, a = px(t, now), k = s + ':' + i; if (t.o != null && t.o !== idx(me())) return;
        if (!(y0 >= h - 1 && p.y <= h && p.x > a - 12 && p.x < a + t.w + 12 && there(s, i, now))) return;
        p.y = h; p.vy = 0; p.ground = 1; on = k;
        if (t.s) { p.vy = 1130; p.ground = 0; p.spr = 1; }
        if (t.m) p.x += Math.cos(now / 1100) * t.m * dt * 1000 / 1100;
        if (t.c && !(now - c.falls[k] < 2800)) { c.falls[k] = now; if (pairUp()) send('cf', { i: k }); }
      });
    }
    c.on = on;
  } else c.on = null;
  const s = Math.floor((p.y + 1) / SH); if (STAGES[s]?.books && p.y > s * SH + 2 && now - (p.hit || 0) > 1300) for (const b of books(s, now)) if (Math.abs(b.x - p.x) < 30 && b.y > p.y && b.y < p.y + 84) { p.hit = now; p.vy = -60; p.vx = p.x < b.x ? -220 : 220; break; }
}

function loop(x, dt) {
  const now = Date.now(), L = lvl(), id = get('trip')?.id || 0; dt = Math.min(dt, .034);
  if (!c.p || c.id !== id) { c.id = id; c.p = { x: idx(me()) ? 420 : 300, y: L * SH, vx: 0, vy: 0, ground: 1, dir: 1, step: 0 }; c.cam = L * SH - 90; c.lv = null; }
  const p = c.p; move(p, dt, now);
  const q = c.q, qin = q && pairUp(); if (qin) { q.x += (q.tx - q.x) * Math.min(1, dt * 14); q.y += (q.ty - q.y) * Math.min(1, dt * 14); q.step += q.m ? dt * 14 : 0; }
  // A landing opens the next chapter once you are both on it, and twice only once you are close enough to kiss.
  const up = z => z.ground && z.y >= (L + 1) * SH - 4, close = qin && near(p, q), last = L === N - 1, ready = L < N && up(p) && (qin ? up({ ...q, y: q.ty }) : !last), kiss = STAGES[L]?.kiss && qin;
  if (ready && (!kiss || close) && (!qin || me() === people[0]) && c.opened !== id + ':' + L) { c.opened = id + ':' + L; put('trip', { s: L + 1, id }); if (last) put('trips', get('trips', 0) + 1); }
  if (c.lv !== L) { if (c.lv != null && L > c.lv) hearts(L === N ? 40 : STAGES[c.lv].kiss ? 24 : 8); c.lv = L; c.since = now; }
  if (pairUp() && (performance.now() - (c.ps || 0) > (Math.abs(p.vx) > 8 || !p.ground ? 85 : 700) || c.gr !== p.ground)) { c.ps = performance.now(); c.gr = p.ground; send('cp', { x: Math.round(p.x), y: Math.round(p.y), d: p.dir, g: p.ground, m: Math.abs(p.vx) > 20 ? 1 : 0 }); }
  c.cam += (p.y - 210 - c.cam) * Math.min(1, dt * 5); c.cam = Math.max(-90, c.cam); const Y = y => H - (y - c.cam), slim = x.canvas.clientWidth < 480;

  x.setTransform(2, 0, 0, 2, 0, 0); x.fillStyle = '#ffd3a6'; x.fillRect(0, 0, W, H);
  const seen = []; for (let n = 0; n <= N; n++) if (Y(n * SH) > 0 && Y((n + 1) * SH) < H) seen.push(n);
  for (const n of seen) x.drawImage(backdrop(n), 0, Y((n + 1) * SH), W, SH + 20);
  for (const n of [...seen, seen.at(-1) + 1]) { const y = Y(n * SH), end = n === N; box(x, end || n === 3 || n === 4 ? '#5f7a52' : '#3d0413', 0, y, W, n ? 26 : 200); box(x, end ? '#a8c07e' : '#ffd0d0', 0, y, W, 7); }
  for (const n of seen) if (n < N) {
    STAGES[n].at.forEach((t, i) => {
      const y = Y(n * SH + t.h), f = c.falls[n + ':' + i], shake = t.c && f && now - f < 600 ? Math.sin(now / 20) * 3 : 0; if (y < -80 || y > H + 40) return;
      x.globalAlpha = there(n, i, now) ? 1 : .28; LOOKS[t.look](x, px(t, now) + shake, y, t.w, t, i);
      if (t.c) line(x, '#3d041388', 2, [px(t, now) + shake + t.w * .45, y + 1], [px(t, now) + shake + t.w * .5, y + 9], [px(t, now) + shake + t.w * .46, y + 18]); x.globalAlpha = 1;
    });
    if (STAGES[n].books && n <= L) for (const b of books(n, now)) { x.save(); x.beginPath(); x.rect(0, Y((n + 1) * SH), W, SH); x.clip(); x.translate(b.x, Y(b.y)); x.rotate(b.a); box(x, '#fff', -25, -18, 50, 36, 5); box(x, BOOKS[b.i % 3], -22, -15, 44, 30, 3); box(x, '#ffffffaa', -14, -15, 4, 30); x.restore(); }
  }

  const end = L === N, kissing = close && L >= 5 || close && kiss && ready;
  const who = (z, n, step, dir) => { x.globalAlpha = z.hit && now - z.hit < 1300 && Math.floor(now / 90) % 2 ? .4 : 1; person(x, z.x, Y(z.y), idx(n), dir, step, .95); x.globalAlpha = 1; if (!kissing) label(x, n, z.x, Y(z.y) - 104, slim ? 24 : 15); };
  if (qin) who(q, you(), q.m ? q.step : 0, kissing ? Math.sign(p.x - q.x) || 1 : q.d);
  who(p, me(), Math.abs(p.vx) > 20 && p.ground ? p.step * 3 : 0, kissing ? Math.sign(q.x - p.x) || -1 : p.dir);
  if (kissing) heart(x, '#ff3b57', (p.x + q.x) / 2, Y(p.y) - 142 - Math.sin(now / 250) * 5, 15 + Math.sin(now / 250) * 3);

  box(x, '#3d041355', W - 19, 20, 8, H - 40, 4); for (const [z, i] of [[qin && q, idx(you())], [p, idx(me())]]) if (z) { dot(x, '#ff3b57', W - 15, H - 20 - (H - 40) * Math.min(1, z.y / (N * SH)), 10); dot(x, i ? '#2a0210' : '#fff', W - 15, H - 20 - (H - 40) * Math.min(1, z.y / (N * SH)), 7); }
  if (end) { words(x, 'Together again', W / 2, 92, '#7d0d28', `italic 500 60px ${SERIF}`); words(x, 'at the chalet, just the two of you', W / 2, 126, '#7d0d28', `500 24px ${SANS}`); return; }
  const tip = qin && now - c.since < 5000 && STAGES[L].tip, says = up(p) ? !qin || !ready ? last && !qin ? `The chalet waits for ${you()}` : `Waiting for ${you()} to catch up` : kiss ? 'Come closer to each other' : '' : tip;
  if (says) label(x, says, W / 2, 34, slim ? 27 : 20);
}
const label = (x, t, a, y, s) => { x.font = `650 ${s}px ${SANS}`; const w = x.measureText(t).width + s; box(x, '#3d0413cc', a - w / 2, y - s * .75, w, s * 1.45, s * .72); words(x, t, a, y + s * .32, '#fff', x.font); };
const live = (type, d) => {
  if (type === 'cp') { c.q ||= { x: d.x, y: d.y, step: 0 }; if (Math.abs(c.q.y - d.y) > 500) Object.assign(c.q, { x: d.x, y: d.y }); Object.assign(c.q, { tx: d.x, ty: d.y, d: d.d, ground: d.g, m: d.m }); }
  if (type === 'cf') c.falls[d.i] = Date.now();
};
return { SH, G, restart, loop, live, can: (s, i) => there(s, i, Date.now()), jump: () => c.want = performance.now(), c, STAGES, books };
};
