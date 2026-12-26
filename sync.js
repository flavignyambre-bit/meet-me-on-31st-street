// Shared state for two people, with no server of our own.
// - Every entry is {v, t, by}. The newest t wins, on both sides.
// - Each device keeps a full copy in localStorage.
// - Entries travel as encrypted retained messages, so they arrive even if
//   the other person is offline when you write them.
window.Sync = (() => {
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('m31.' + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('m31.' + k, JSON.stringify(v)); } catch {} },
    clear() { try { Object.keys(localStorage).filter(k => k.startsWith('m31.')).forEach(k => localStorage.removeItem(k)); } catch {} }
  };
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const cid = Math.random().toString(36).slice(2, 10);
  const enc = new TextEncoder(), dec = new TextDecoder();
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const sha = s => crypto.subtle.digest('SHA-256', enc.encode(s));

  let state = store.get('state', {}), clients = [], cloud = null, filled = false, seen = new Map(), key, room, code;
  const recent = new Set();
  const on = { change() {}, live() {}, status() {} };

  const newCode = () => [...crypto.getRandomValues(new Uint8Array(20))].map(x => ALPHA[x % 32]).join('').replace(/(.{5})(?=.)/g, '$1-');
  const cleanCode = s => {
    const c = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    return c.length === 20 && [...c].every(x => ALPHA.includes(x)) ? c.replace(/(.{5})(?=.)/g, '$1-') : null;
  };

  async function seal(obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj))));
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return out;
  }
  async function open(buf) {
    const b = new Uint8Array(buf);
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12))));
  }
  const topicFor = async k => `m31/${room}/s/${hex(await sha(code + '|' + k)).slice(0, 20)}`;

  let saveT;
  const save = () => { clearTimeout(saveT); saveT = setTimeout(() => store.set('state', state), 150); };
  addEventListener('pagehide', () => store.set('state', state));

  // A device with a wrong clock must not be able to win for ever.
  const sane = t => typeof t === 'number' && t < Date.now() + 864e5;
  function merge(k, e) {
    if (typeof k !== 'string' || !e || !sane(e.t)) return false;
    const cur = state[k];
    if (cur && (cur.t > e.t || (cur.t === e.t && JSON.stringify(cur.v) >= JSON.stringify(e.v)))) return false;
    state[k] = { v: e.v, t: e.t, by: e.by }; save(); return true;
  }

  async function push(k, only) {
    if (!key) return;
    const e = state[k], [topic, body] = await Promise.all([topicFor(k), seal({ k, ...e })]);
    for (const c of only ? [only] : clients) if (c.connected) {
      c.publish(topic, body, { qos: 1, retain: true, t: e.t });
      seen.get(c)[k] = e.t;
    }
  }
  function set(k, v, by) {
    state[k] = { v, t: Math.max(Date.now(), (state[k]?.t || 0) + 1), by };
    save(); push(k); on.change(k, state[k], false);
  }
  const get = (k, d = null) => state[k]?.v ?? d;
  const list = p => Object.keys(state).filter(k => k.startsWith(p) && state[k].v != null).map(k => ({ k, id: k.slice(p.length), t: state[k].t, by: state[k].by, v: state[k].v }));

  // fast: many small messages a second (games, walking). Only our own database
  // connection carries those when it is up, to go easy on the public relays.
  async function live(type, data = {}, fast) {
    if (!key) return;
    const body = await seal({ id: cid + Math.random().toString(36).slice(2), cid, type, data });
    (fast && cloud?.joined ? [cloud] : clients).forEach(c => c.connected && c.publish(`m31/${room}/l`, body, { qos: 0 }));
  }
  const digest = () => Object.fromEntries(Object.entries(state).map(([k, e]) => [k, e.t]));

  async function connect(c, relays, db) {
    code = c;
    key = await crypto.subtle.importKey('raw', await sha('31st|key|' + c), 'AES-GCM', false, ['encrypt', 'decrypt']);
    room = hex(await sha('31st|room|' + c)).slice(0, 32);
    for (const url of [...(db?.url && db.key ? [db] : []), ...relays]) {
      let cl;
      try { cl = url === db ? cloud = Cloud.connect(db, room) : mqtt.connect(url, { clientId: 'm31' + cid + Math.random().toString(36).slice(2, 6), reconnectPeriod: 5000, connectTimeout: 9000, keepalive: 40 }); }
      catch { continue; }
      clients.push(cl); seen.set(cl, {});
      const report = () => on.status(clients.some(x => x.connected));
      cl.on('connect', () => {
        report(); seen.set(cl, {});
        cl.subscribe([`m31/${room}/s/+`, `m31/${room}/l`], { qos: 1 }, err => {
          if (err) return;
          live('hello', { have: digest() });
          // Give the relay a moment to replay, then fill in whatever it lost.
          setTimeout(() => { const s = seen.get(cl); for (const k in state) if (!(s[k] >= state[k].t)) push(k, cl); if (cl === cloud) setTimeout(() => filled = true, 500); }, 3500);
        });
      });
      cl.on('close', report); cl.on('saved', report); cl.on('live', () => live('hello', { have: digest() })); cl.on('error', () => {});
      cl.on('message', async (topic, buf) => {
        let m; try { m = await open(buf); } catch { return; }
        if (topic.endsWith('/l')) {
          if (m.cid === cid || recent.has(m.id)) return;
          recent.add(m.id); if (recent.size > 500) recent.delete(recent.values().next().value);
          if (m.type === 'hello') { const have = m.data?.have || {}; for (const k in state) if (!(have[k] >= state[k].t)) push(k); }
          return on.live(m.type, m.data || {});
        }
        seen.get(cl)[m.k] = Math.max(seen.get(cl)[m.k] || 0, m.t || 0);
        if (merge(m.k, m)) on.change(m.k, state[m.k], true);
      });
    }
  }
  return { store, on, set, get, list, live, connect, newCode, cleanCode, entry: k => state[k], saved: () => !cloud ? 'none' : cloud.connected && filled && !cloud.pending() ? 'yes' : 'wait', online: () => clients.some(c => c.connected), del: (k, by) => set(k, null, by) };
})();
