/* Live infinite whiteboard. Loaded after app.js; reuses its DB/fs/me/LDB and workarea.js ink (wbDraw, wbPaper, wbThin). */
(() => {
const SEND = 200, BEAT = 8000, STALE = 20000, TOOLS = [['hand','Pan'],['pen','Fountain'],['ball','Ballpoint'],['pencil','Pencil'],['dash','Dashed'],['hl','Highlight'],['er','Erase'],['line','Line'],['arrow','Arrow'],['rect','Box'],['ell','Circle'],['text','Text']];
const css = document.createElement('style');
css.textContent = `#lbOpen{position:fixed;left:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:50}
#lb{position:fixed;inset:0;z-index:9000;background:#fff}#lb canvas{position:absolute;inset:0;width:100%;height:100%}#lbTop{touch-action:none}
.lbBar{position:absolute;display:flex;gap:4px;padding:6px;background:var(--card);color:var(--fg);border-radius:12px;max-width:calc(100% - 16px);overflow-x:auto;white-space:nowrap;align-items:center}
.lbBar button,#lbOpen{border:0;border-radius:8px;padding:8px 10px;background:var(--bg);color:var(--fg);cursor:pointer}.lbBar button.on{background:var(--ac);color:var(--bg)}
#lbTools{left:8px;bottom:calc(8px + env(safe-area-inset-bottom))}#lbHead{left:8px;top:calc(8px + env(safe-area-inset-top))}#lbWho{right:8px;top:calc(64px + env(safe-area-inset-top))}#lbFollow{left:8px;top:calc(120px + env(safe-area-inset-top))}`;
document.head.appendChild(css);
const el = (tag, id, parent, text) => { const e = document.createElement(tag); if (id) e.id = id; if (text) e.textContent = text; parent.appendChild(e); return e };
const btn = (parent, text, fn) => { const b = el('button', '', parent, text); b.onclick = fn; return b };
el('button', 'lbOpen', document.body, '♾ Board').onclick = () => open();

let B = null;                                   // everything about the open board; dropped on close
const hue = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
const rid = () => Math.random().toString(36).slice(2, 8);

async function open() {
  if (B) return;
  if (!me) return toast('Sign in first');
  const code = (prompt('Room code', new URLSearchParams(location.hash.slice(1)).get('board') || 'main') || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);
  if (!code) return;
  if (!LDB.h) await LDB.open();
  const root = el('div', 'lb', document.body), base = el('canvas', '', root), top = el('canvas', 'lbTop', root);
  const head = el('div', 'lbHead', root); head.className = 'lbBar';
  const who = el('div', 'lbWho', root); who.className = 'lbBar';
  const tools = el('div', 'lbTools', root); tools.className = 'lbBar';
  const pill = el('div', 'lbFollow', root); pill.className = 'lbBar'; pill.hidden = true;
  const b = B = { code, sid: me + '_' + rid(), root, base, top, who, pill, obj: new Map(), peers: new Map(), undo: [], redo: [], un: [], timers: [], pts: new Map(),
    cam: { x: 0, y: 0, z: 1 }, tool: 'pen', col: '#111111', w: 3, cur: null, draw: null, penSeen: false, space: false, follow: null, dirty: true, err: false, pend: new Set() };
  btn(head, '✕', close);
  btn(head, 'Copy link', () => navigator.clipboard.writeText(location.href.split('#')[0] + '#board=' + code).then(() => toast('Link copied. Room: ' + code)));
  btn(head, 'Fit', fit);
  b.status = el('span', '', head);
  TOOLS.forEach(([t, n]) => { const x = btn(tools, n, () => { b.tool = t; [...tools.children].forEach(c => c.classList.toggle('on', c === x)) }); if (t === 'pen') x.className = 'on' });
  const color = el('input', '', tools); color.type = 'color'; color.value = b.col; color.oninput = () => b.col = color.value;
  const size = el('input', '', tools); size.type = 'range'; size.min = 1; size.max = 24; size.value = b.w; size.oninput = () => b.w = +size.value;
  btn(tools, 'Undo', () => step(b.undo, b.redo)); btn(tools, 'Redo', () => step(b.redo, b.undo));

  // local copy first, then anything still waiting to upload
  (LDB.d.get('wbc|' + code) || []).forEach(merge);
  for (const [k, v] of LDB.d) if (k.startsWith('wbq|' + code + '|')) { merge(v); b.pend.add(v.id) }
  const fail = () => { b.err = true; status() };
  b.un.push(fs.onSnapshot(fs.collection(DB, 'wb', code, 'obj'), s => { if (B !== b) return; b.err = false; s.docs.forEach(d => merge(d.data())); cache(); status() }, fail));
  if (USE_FB) b.un.push(fs.onSnapshot(fs.collection(DB, 'wb', code, 'live'), onLive, fail));

  const on = (t, n, f, o) => { t.addEventListener(n, f, o); b.un.push(() => t.removeEventListener(n, f, o)) };
  on(top, 'pointerdown', down); on(top, 'pointermove', move); on(top, 'pointerup', up); on(top, 'pointercancel', up);
  on(top, 'wheel', e => { e.preventDefault(); unfollow(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * .0015)) }, { passive: false });
  on(window, 'keydown', key, true); on(window, 'keyup', e => { if (e.code === 'Space') b.space = false }, true);
  on(window, 'resize', size_); on(window, 'online', flush); on(window, 'offline', status); on(window, 'pagehide', bye);
  size_(); flush(); send(true);
  b.timers.push(setInterval(() => send(false), SEND), setInterval(() => { send(true); prune(); flush() }, BEAT));
  const loop = () => { if (B !== b) return; frame(); b.raf = requestAnimationFrame(loop) }; loop();
}
function close() {
  const b = B; if (!b) return;
  bye(); cache(true); b.un.forEach(f => f()); b.timers.forEach(clearInterval); cancelAnimationFrame(b.raf); b.root.remove(); B = null;
}
const bye = () => { if (B && USE_FB) fs.deleteDoc(fs.doc(DB, 'wb', B.code, 'live', B.sid)).catch(() => {}) };

/* ---------- durable objects ---------- */
function bbox(o) {
  const xs = o.p.map(q => q[0]), ys = o.p.map(q => q[1]), m = o.w * 2 + 8;
  const x1 = Math.max(...xs), y1 = Math.max(...ys), t = o.t === 'text', lines = t ? String(o.s).split('\n') : [];
  return [Math.min(...xs) - m, Math.min(...ys) - m, x1 + m + (t ? Math.max(...lines.map(l => l.length)) * wbFont(o) : 0), y1 + m + (t ? lines.length * wbFont(o) * 1.3 : 0)];
}
function merge(d) {
  const old = B.obj.get(d.id); if (old && old.ts >= d.ts) return;
  const o = { ...d, p: JSON.parse(d.pj) }; o.bb = bbox(o); B.obj.set(o.id, o); B.dirty = true;
}
const plain = ({ p, bb, ...o }) => ({ ...o, pj: JSON.stringify(p) });    // Firestore rejects nested arrays
function save(o) {
  o.ts = Math.max(Date.now(), (o.ts || 0) + 1); B.dirty = true; B.pend.add(o.id);
  const d = plain(o); LDB.d.set('wbq|' + B.code + '|' + o.id, d); LDB.put('wbq|' + B.code + '|' + o.id, d);
  push(B, d); cache(); status();
}
function push(b, d) {
  const k = 'wbq|' + b.code + '|' + d.id;
  if (USE_FB && !navigator.onLine) return;
  fs.setDoc(fs.doc(DB, 'wb', b.code, 'obj', d.id), d).then(() => {
    if ((LDB.d.get(k) || {}).ts === d.ts) { LDB.d.delete(k); LDB.del(k); b.pend.delete(d.id); if (B === b) status() }
  }).catch(() => { b.err = true; if (B === b) status() });
}
function flush() { if (!B) return; for (const id of B.pend) { const d = LDB.d.get('wbq|' + B.code + '|' + id); if (d) push(B, d) } status() }
function cache(now) {
  const b = B, write = () => { const v = [...b.obj.values()].map(plain); LDB.d.set('wbc|' + b.code, v); LDB.put('wbc|' + b.code, v) };
  clearTimeout(b.ct); if (now) write(); else b.ct = setTimeout(write, 1500);
}
function status() {
  if (!B) return;
  B.status.textContent = !USE_FB ? 'Offline — saved locally' : !navigator.onLine ? 'Offline — saved locally' : B.err ? 'Sync blocked, check rules' : B.pend.size > 3 ? 'Reconnecting…' : 'Live';
}
function step(from, to) {
  const act = from.pop(); if (!act) return;
  to.push(act.map(([id, del]) => { const o = B.obj.get(id), was = !!o.deleted; o.deleted = del; save(o); return [id, was] }));
}
const did = act => { B.undo.push(act); if (B.undo.length > 200) B.undo.shift(); B.redo = [] };
function add(s) {
  const o = { ...wbThin([s])[0], id: me + '_' + Date.now() + '_' + rid(), uid: me, deleted: false };
  o.p = o.p.map(q => q.map(n => Math.round(n * 100) / 100)); o.bb = bbox(o); B.obj.set(o.id, o); save(o); did([[o.id, true]]);
}
function erase(pt) {
  const r = 10 / B.cam.z;
  for (const o of B.obj.values()) {
    const [x0, y0, x1, y1] = o.bb;
    if (o.deleted || pt[0] < x0 || pt[0] > x1 || pt[1] < y0 || pt[1] > y1) continue;
    const lines = wbIsShape(o.t) ? wbShape(o) : [o.p];
    if (o.t === 'text' || lines.some(l => l.some((q, i) => wbSegDist(pt, q, l[i + 1] || q) < r + o.w / 2))) { o.deleted = true; save(o); B.draw.erased.push([o.id, false]) }
  }
}

/* ---------- camera and input ---------- */
const world = (x, y) => [(x - B.cam.x) / B.cam.z, (y - B.cam.y) / B.cam.z];
function zoomAt(x, y, f) { const c = B.cam, z = Math.max(.05, Math.min(8, c.z * f)), k = z / c.z; c.x = x - (x - c.x) * k; c.y = y - (y - c.y) * k; c.z = z; B.dirty = B.moved = true }
function size_() { const r = devicePixelRatio || 1; for (const c of [B.base, B.top]) { c.width = innerWidth * r; c.height = innerHeight * r } B.dirty = true }
function lookAt(x, y, z, ms = 400) { B.anim = { from: { ...B.cam }, to: { x: innerWidth / 2 - x * z, y: innerHeight / 2 - y * z, z }, t: performance.now(), ms } }
function fit() {
  unfollow(); const l = [...B.obj.values()].filter(o => !o.deleted); if (!l.length) return;
  const x0 = Math.min(...l.map(o => o.bb[0])), y0 = Math.min(...l.map(o => o.bb[1])), x1 = Math.max(...l.map(o => o.bb[2])), y1 = Math.max(...l.map(o => o.bb[3]));
  lookAt((x0 + x1) / 2, (y0 + y1) / 2, Math.max(.05, Math.min(2, innerWidth / (x1 - x0), innerHeight / (y1 - y0))));
}
function unfollow() { B.anim = null; B.follow = null; B.pill.hidden = true }
function down(e) {
  const b = B; e.preventDefault(); b.top.setPointerCapture(e.pointerId);
  b.pts.set(e.pointerId, [e.clientX, e.clientY]); unfollow();
  if (e.pointerType === 'pen') b.penSeen = true;
  if (b.pts.size > 1 && e.pointerType === 'touch') { if (b.draw && b.draw.touch) b.draw = null; return }
  if (b.draw) return;
  if (b.tool === 'hand' || b.space || e.button === 1 || (e.pointerType === 'touch' && b.penSeen)) return;
  if (e.button > 0) return;
  const p = world(e.clientX, e.clientY);
  if (b.tool === 'text') { b.pts.delete(e.pointerId); const s = prompt('Text'); if (s) add({ t: 'text', s: s.slice(0, 500), c: b.col, w: b.w, p: [p] }); return }
  b.draw = { id: e.pointerId, touch: e.pointerType === 'touch', erased: [] };
  if (b.tool === 'er') erase(p);
  else b.draw.s = { t: b.tool, c: b.col, w: b.tool === 'hl' ? b.w * 5 : b.w, p: [[...p, e.pointerType === 'pen' ? e.pressure : .5]] };
}
function move(e) {
  const b = B, prev = b.pts.get(e.pointerId), d = b.draw;
  b.cur = world(e.clientX, e.clientY); b.moved = true;
  if (!prev) return;
  if (d && d.id === e.pointerId) {
    for (const c of (e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e])) {
      const p = world(c.clientX, c.clientY);
      if (!d.s) erase(p);
      else if (wbIsShape(d.s.t)) {
        const a = d.s.p[0]; let dx = p[0] - a[0], dy = p[1] - a[1];
        if (e.shiftKey) { if (d.s.t === 'rect' || d.s.t === 'ell') { const m = Math.max(Math.abs(dx), Math.abs(dy)); dx = Math.sign(dx) * m; dy = Math.sign(dy) * m } else { const g = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, n = Math.hypot(dx, dy); dx = n * Math.cos(g); dy = n * Math.sin(g) } }
        d.s.p[1] = [a[0] + dx, a[1] + dy];
      } else d.s.p.push([...p, c.pointerType === 'pen' ? c.pressure : .5]);
    }
  } else if (!d) {                                     // pan, or pinch with two fingers
    const other = [...b.pts].find(([id]) => id !== e.pointerId);
    if (other) {
      const [ox, oy] = other[1];
      b.cam.x += (e.clientX - prev[0]) / 2; b.cam.y += (e.clientY - prev[1]) / 2;
      zoomAt((e.clientX + ox) / 2, (e.clientY + oy) / 2, Math.hypot(e.clientX - ox, e.clientY - oy) / (Math.hypot(prev[0] - ox, prev[1] - oy) || 1));
    } else { b.cam.x += e.clientX - prev[0]; b.cam.y += e.clientY - prev[1]; b.dirty = true }
  }
  b.pts.set(e.pointerId, [e.clientX, e.clientY]);
}
function up(e) {
  const b = B, d = b.draw; b.pts.delete(e.pointerId); if (!d || d.id !== e.pointerId) return;
  b.draw = null; b.moved = true;
  if (d.erased.length) did(d.erased);
  if (d.s && (!wbIsShape(d.s.t) || d.s.p[1])) add(d.s);
}
function key(e) {
  const b = B; if (e.target.tagName === 'INPUT' && e.target.type === 'text') return;
  e.stopImmediatePropagation();                        // keep the paper/quiz shortcuts underneath quiet
  const k = e.key.toLowerCase();
  if (e.code === 'Space') { e.preventDefault(); b.space = true }
  else if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); e.shiftKey ? step(b.redo, b.undo) : step(b.undo, b.redo) }
  else if (e.shiftKey && e.code === 'Digit1') fit();
  else if (e.shiftKey && e.code === 'Digit2') { const o = [...b.obj.values()].sort((a, c) => c.ts - a.ts)[0]; if (o) { unfollow(); lookAt((o.bb[0] + o.bb[2]) / 2, (o.bb[1] + o.bb[3]) / 2, b.cam.z) } }
  else if (k >= '1' && k <= '9') jump([...b.peers.keys()][k - 1]);
  else if (k === 'escape') close();
}

/* ---------- presence ---------- */
function send(beat) {
  const b = B; if (!b || !USE_FB || !navigator.onLine || (!beat && !b.moved)) return;
  b.moved = false;
  const s = b.draw && b.draw.s, c = b.cam, mid = world(innerWidth / 2, innerHeight / 2);
  const live = s ? wbThin([s], 1.5)[0] : null;
  fs.setDoc(fs.doc(DB, 'wb', b.code, 'live', b.sid), { uid: me, n: myName || 'Someone', ts: Date.now(), cur: b.cur || mid, mid, z: c.z, tool: b.tool, st: live ? JSON.stringify(live) : '' }).catch(() => {});
}
function onLive(s) {
  const b = B; if (!b) return; const seen = new Set();
  s.docs.forEach(doc => {
    if (doc.id === b.sid) return;
    const d = doc.data(), old = b.peers.get(doc.id);
    if (!old && Date.now() - d.ts > 60000) return;
    seen.add(doc.id);
    b.peers.set(doc.id, { ...d, at: old && old.ts === d.ts ? old.at : Date.now(), pos: old ? old.pos : d.cur, live: d.st ? JSON.parse(d.st) : null });
  });
  for (const id of b.peers.keys()) if (!seen.has(id)) b.peers.delete(id);
  if (b.follow) { const p = b.peers.get(b.follow); if (p) lookAt(...p.mid, p.z, 250); else unfollow() }
  people();
}
function prune() { for (const [id, p] of B.peers) if (Date.now() - p.at > STALE) B.peers.delete(id); if (B.follow && !B.peers.has(B.follow)) unfollow(); people() }
function jump(id) { const p = B.peers.get(id); if (!p) return; unfollow(); lookAt(...p.cur, p.z) }
function people() {
  const b = B; b.who.textContent = (b.peers.size + 1) + ' online';
  [...b.peers].forEach(([id, p], i) => {
    const x = btn(b.who, `${i + 1} ${p.n.slice(0, 2).toUpperCase()}${p.live ? ' ✎' : ''}`, () => jump(id));
    x.title = p.n + (p.live ? ' is writing' : ''); x.style.border = `2px solid hsl(${hue(p.uid)} 70% 45%)`;
    btn(b.who, 'Follow', () => { jump(id); b.follow = id; b.pill.hidden = false; b.pill.textContent = 'Following ' + p.n; btn(b.pill, 'Stop', unfollow) });
  });
}

/* ---------- drawing ---------- */
function frame() {
  const b = B, r = devicePixelRatio || 1;
  if (b.anim) {
    const a = b.anim, t = Math.min(1, (performance.now() - a.t) / a.ms), k = 1 - (1 - t) ** 3;
    for (const n of ['x', 'y', 'z']) b.cam[n] = a.from[n] + (a.to[n] - a.from[n]) * k;
    b.dirty = b.moved = true; if (t === 1) b.anim = null;
  }
  const c = b.cam, ctx = cv => { const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.setTransform(r * c.z, 0, 0, r * c.z, r * c.x, r * c.y); return x };
  const [x0, y0] = world(0, 0), [x1, y1] = world(innerWidth, innerHeight);
  if (b.dirty) {
    b.dirty = false; const x = ctx(b.base); wbPaper(x, x0, y0, x1, y1, c.z);
    [...b.obj.values()].sort((p, q) => p.id.split('_').at(-2) - q.id.split('_').at(-2))
      .forEach(o => { const [a, d, e, f] = o.bb; if (!o.deleted && e >= x0 && a <= x1 && f >= y0 && d <= y1) wbDraw(x, o) });
  }
  const x = ctx(b.top);
  if (b.draw && b.draw.s && (!wbIsShape(b.draw.s.t) || b.draw.s.p[1])) wbDraw(x, b.draw.s, 0, true);
  for (const p of b.peers.values()) {
    if (p.live && (!wbIsShape(p.live.t) || p.live.p[1])) wbDraw(x, p.live, 0, true);
    p.pos = [p.pos[0] + (p.cur[0] - p.pos[0]) * .25, p.pos[1] + (p.cur[1] - p.pos[1]) * .25];
    x.fillStyle = `hsl(${hue(p.uid)} 70% 40%)`; x.beginPath(); x.arc(...p.pos, 5 / c.z, 0, 7); x.fill();
    x.font = `${13 / c.z}px system-ui`; x.fillText(`${p.n} · ${p.tool}`, p.pos[0] + 8 / c.z, p.pos[1] - 8 / c.z);
  }
}
})();
