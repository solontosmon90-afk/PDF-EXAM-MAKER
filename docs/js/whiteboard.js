/* Standalone shared whiteboard: the quiz's full-screen paper (workarea.js), synced per user through Firestore.
   wb/{room}/obj/{uid} holds one person's strokes, wb/{room}/live/{uid} the stroke being drawn. */
(() => {
const css = document.createElement('style');
css.textContent = '#lbOpen{position:fixed;left:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:50;border:0;border-radius:99px;padding:10px 14px;background:var(--card);color:var(--fg);cursor:pointer;box-shadow:0 2px 8px #0004}body.wbfs #lbOpen{display:none}#wbfull{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#lbx{position:absolute;left:50%;transform:translateX(-50%);top:calc(56px + env(safe-area-inset-top));display:flex;gap:6px;max-width:96%;overflow-x:auto;white-space:nowrap;z-index:5}#lbx button{flex:none}';
document.head.appendChild(css);
const b = document.createElement('button'); b.id = 'lbOpen'; b.textContent = '♾ Board'; b.onclick = open; document.body.appendChild(b);

function open() {
  if (!me) return toast('Sign in first');
  if (wbFull || wbHook) return toast('Close the other shared paper first');
  const code = (prompt('Room code', localStorage.getItem('lb_room') || 'main') || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);
  if (!code) return;
  localStorage.setItem('lb_room', code);
  const uid = me, k = 'co|board|' + code, mark = 'lbts|' + code + '|' + uid, dirty = 'lbd|' + code + '|' + uid;
  const ref = (col) => fs.doc(DB, 'wb', code, col, uid), un = [];
  let inkT = 0, liveT = 0, last = null, closed = false;
  const label = t => { const e = document.getElementById('wbroom'); if (e && !closed) e.textContent = code + ' · ' + t };
  const fail = () => label('Sync blocked, check rules');

  const push = () => {
    clearTimeout(inkT); inkT = 0;
    if (!USE_FB || !navigator.onLine) return label('Offline — saved locally');
    const ts = Date.now();
    fs.setDoc(ref('obj'), { uid, ts, s: JSON.stringify(wbThin(padSt[k] || [])) })
      .then(() => { localStorage.setItem(mark, ts); if (!inkT) localStorage.removeItem(dirty); label('Live') }).catch(fail);
  };
  const sendLive = () => {
    liveT = 0; if (!USE_FB || !navigator.onLine || closed) return;
    fs.setDoc(ref('live'), { uid, n: myName || 'Someone', ts: Date.now(), d: last ? JSON.stringify(last) : '' }).catch(() => {});
  };

  const ok = wbOpenBoard({ k, id: 'board_' + code, t: 'Whiteboard', n: code, q: 'Whiteboard ' + code, ch: [], ca: '', a: '' }, () => {
    if (inkT) push();
    closed = true; wbHook = null; wbBg = []; clearTimeout(liveT); un.forEach(f => f()); wbRemoteDrop(k);
    if (USE_FB) fs.deleteDoc(ref('live')).catch(() => {});
  });
  if (!ok) return;
  extras(code, uid, un);
  label(USE_FB ? 'Connecting…' : 'Offline — saved locally');
  if (!USE_FB) return;
  wbHook = {
    change: () => { localStorage.setItem(dirty, '1'); clearTimeout(inkT); inkT = setTimeout(push, 500) },
    live: (key, stroke) => { if (key !== k) return; last = stroke; if (!liveT) liveT = setTimeout(sendLive, 250) }
  };
  const on = (n, f) => { addEventListener(n, f); un.push(() => removeEventListener(n, f)) };
  on('online', push); on('offline', () => label('Offline — saved locally'));

  let first = true;
  un.push(fs.onSnapshot(fs.collection(DB, 'wb', code, 'obj'), snap => {
    let mine = null;
    snap.docs.forEach(doc => {
      const x = doc.data(); if (x.img) return addImg(code, x, false);
      if (!x.s) return;
      if (x.uid === uid) { mine = x; return }
      wbRemoteInk(k, x.uid, JSON.parse(x.s)); wbRemoteLive(k, x.uid, null);
    });
    // my own ink: take the server copy if another device saved a newer one and nothing here is waiting
    if (mine && !localStorage.getItem(dirty) && mine.ts > +(localStorage.getItem(mark) || 0)) {
      padSt[k] = JSON.parse(mine.s); localStorage.setItem(mark, mine.ts); wbMark(k, true); wbRefresh();
    }
    if (first) { first = false; if (localStorage.getItem(dirty)) push() }
    label('Live');
  }, fail));
  un.push(fs.onSnapshot(fs.collection(DB, 'wb', code, 'live'), snap => snap.docs.forEach(doc => {
    const x = doc.data(); if (x.uid === uid) return;
    const v = x.d && Date.now() - x.ts < 30000 ? JSON.parse(x.d) : null;
    if (v) v.by = x.n;
    wbRemoteLive(k, x.uid, v);
  }), fail));
}
/* ---------- pictures, slides, paste, PDF ---------- */
let room = '';
const HELP = 'B pen   P next pen type   H highlighter\nE (hold) eraser   X stroke eraser   V lasso\nL line   A arrow   R box   O circle   T text\nM move board   Space (hold) pan\n[ ] size   + - zoom   0 fit writing\nCtrl/⌘ Z undo   Shift+Ctrl/⌘ Z redo\nCtrl/⌘ V paste picture   Ctrl/⌘ S save PDF\nI insert PDF or image   Delete remove selection\nEsc or F close';
const redraw = () => wbFull && wbFull.board && wbFull.surf.refresh();
function keep() { const v = wbBg.map(({ el, ...m }) => m); LDB.d.set('lbimg|' + room, v); LDB.put('lbimg|' + room, v) }
function send(m) {
  if (!USE_FB) return;
  const { el, sent, ...d } = m;
  fs.setDoc(fs.doc(DB, 'wb', room, 'obj', m.id), d).then(() => { m.sent = true; keep() }).catch(() => toast('Picture not synced yet'));
}
function addImg(code, d, mine) {
  if (code !== room) return;
  let m = wbBg.find(q => q.id === d.id);
  if (m && m.ts >= d.ts) return m;
  if (!m) wbBg.push(m = {});
  Object.assign(m, d); m.el = new Image(); m.el.onload = redraw; m.el.src = m.img;
  if (mine) send(m);
  keep(); redraw(); return m;
}
async function extras(code, uid, un) {
  room = code; wbBg = [];
  const bar = document.createElement('div'); bar.id = 'lbx'; wbFull.o.appendChild(bar);
  const file = document.createElement('input'); file.type = 'file'; file.accept = 'application/pdf,image/*'; file.hidden = true; bar.appendChild(file);
  file.onchange = () => { const f = file.files[0]; file.value = ''; if (f) take(f) };
  for (const [t, f] of [['⌫ Stroke eraser', () => { WB.erMode = 'obj'; wbTool('obj') }], ['📋 Paste', clip], ['📄 Insert PDF / image', () => file.click()], ['💾 Save PDF', save], ['🗑 Last picture', drop], ['⌨ Keys', () => alert(HELP)]]) {
    const b = document.createElement('button'); b.className = 'wbchip'; b.textContent = t; b.onclick = f; bar.appendChild(b);
  }
  const paste = e => { const f = [...e.clipboardData.files].find(f => f.type.startsWith('image/') || f.type === 'application/pdf'); if (f) { e.preventDefault(); e.stopImmediatePropagation(); take(f) } };
  window.addEventListener('paste', paste, true); un.push(() => window.removeEventListener('paste', paste, true));
  const keys = e => {
    if (wbTyping(e) || e.altKey) return;
    const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey, tools = { h: 'hl', v: 'lasso', m: 'hand', l: 'line', a: 'arrow', r: 'rect', o: 'ell', t: 'text' };
    let f;
    if (mod) f = k === 's' && save;
    else if (k === 'b') f = () => wbTool(WB.penT || 'pen');
    else if (k === 'x') f = () => { WB.erMode = 'obj'; wbTool('obj') };
    else if (k === 'i') f = () => file.click();
    else if (k === '?') f = () => alert(HELP);
    else if (tools[k]) f = () => wbTool(tools[k]);
    if (f) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) f() }
  };
  window.addEventListener('keydown', keys, true); un.push(() => window.removeEventListener('keydown', keys, true));
  if (!LDB.h) await LDB.open();
  if (room === code) (LDB.d.get('lbimg|' + code) || []).forEach(d => { const m = addImg(code, d, false); if (m && !m.sent) send(m) });
}
async function clip() {
  try {
    for (const it of await navigator.clipboard.read()) { const t = it.types.find(t => t.startsWith('image/')); if (t) return take(await it.getType(t)) }
    toast('No picture on the clipboard');
  } catch (e) { toast('Allow clipboard access, or press Ctrl/⌘+V') }
}
/* JPEG small enough for one Firestore document */
function pack(src, w, h) {
  const c = document.createElement('canvas'), k = Math.min(1, 1400 / Math.max(w, h));
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0, c.width, c.height);
  let q = .85, url = c.toDataURL('image/jpeg', q);
  while (url.length > 700000 && q > .3) url = c.toDataURL('image/jpeg', q -= .15);
  return url;
}
const place = (img, x, y, w, h) => { const id = me + '_img_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7); addImg(room, { id, uid: me, img, x, y, w, h, ts: Date.now(), deleted: false }, true) };
const view = () => { const v = wbFull.surf.state(); return [(innerWidth / 2 - v.x) / v.s, (innerHeight / 2 - v.y) / v.s, innerWidth / v.s] };
async function take(f) {
  const code = room;
  try {
    if (f.type !== 'application/pdf') {
      const bm = await createImageBitmap(f), [cx, cy, vw] = view(), w = Math.min(bm.width, vw * .7), h = w * bm.height / bm.width;
      return place(pack(bm, bm.width, bm.height), cx - w / 2, cy - h / 2, w, h);
    }
    if (!window.pdfjsLib) {
      const u = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
      await new Promise((ok, no) => { const s = document.createElement('script'); s.src = u + 'pdf.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s) });
      pdfjsLib.GlobalWorkerOptions.workerSrc = u + 'pdf.worker.min.js';
    }
    const pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer(), isEvalSupported: false }).promise, n = Math.min(pdf.numPages, 80);
    let y = wbBg.filter(m => !m.deleted).reduce((a, m) => Math.max(a, m.y + m.h), 0);
    y = Math.max(y, ...(padSt['co|board|' + code] || []).concat(wbRemStrokes('co|board|' + code)).flatMap(s => s.p.map(p => p[1]))) + 20;
    for (let i = 1; i <= n && room === code && wbFull; i++) {
      toast(`Adding page ${i} of ${n}`);
      const pg = await pdf.getPage(i), v0 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: 1400 / Math.max(v0.width, v0.height) }), c = document.createElement('canvas');
      c.width = vp.width; c.height = vp.height; await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      const h = 800 * vp.height / vp.width; place(pack(c, c.width, c.height), 0, y, 800, h); y += h + 24;
    }
    if (pdf.numPages > n) toast('Only the first 80 pages were added');
  } catch (e) { console.error(e); toast('Couldn’t add that file') }
}
function drop() {
  const m = wbBg.filter(m => !m.deleted).sort((a, b) => b.ts - a.ts)[0]; if (!m || !confirm('Remove the most recently added picture?')) return;
  m.deleted = true; m.ts = Date.now(); send(m); keep(); redraw();
}
/* one PDF page per picture or slide (with the ink on top), plus one for any writing outside them */
async function save() {
  const k = 'co|board|' + room, ink = (padSt[k] || []).concat(wbRemStrokes(k)), imgs = wbBg.filter(m => !m.deleted).sort((a, b) => a.y - b.y || a.x - b.x);
  const rects = imgs.map(m => [m.x, m.y, m.w, m.h]);
  const loose = ink.filter(s => !wbIsEraser(s.t) && !s.p.some(p => rects.some(([x, y, w, h]) => p[0] >= x && p[0] <= x + w && p[1] >= y && p[1] <= y + h)));
  if (loose.length) { const xs = loose.flatMap(s => s.p.map(p => p[0])), ys = loose.flatMap(s => s.p.map(p => p[1])), x = Math.min(...xs) - 30, y = Math.min(...ys) - 30; rects.push([x, y, Math.max(...xs) - x + 30, Math.max(...ys) - y + 30]) }
  if (!rects.length) return toast('Nothing to save yet');
  const pages = [];
  for (const [rx, ry, rw, rh] of rects) {
    const c = document.createElement('canvas'), layer = document.createElement('canvas'); c.width = layer.width = 1240; c.height = layer.height = 1754;
    const z = Math.min(1240 / rw, 1754 / rh), set = cv => { const x = cv.getContext('2d'); x.setTransform(z, 0, 0, z, (1240 - rw * z) / 2 - rx * z, -ry * z); return x };
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1240, 1754); set(c);
    for (const m of imgs) x.drawImage(m.el, m.x, m.y, m.w, m.h);
    const l = set(layer); ink.forEach(s => wbDraw(l, s));
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(layer, 0, 0);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85));
    pages.push({ w: 1240, h: 1754, jpg: new Uint8Array(await blob.arrayBuffer()) });
  }
  await giveFile(mkPdf(pages), 'whiteboard-' + room + '.pdf', 'application/pdf', 'Whiteboard');
}
})();
