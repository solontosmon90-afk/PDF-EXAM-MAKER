/* ==========================================================================
   Work area: inline scratchpad + page-first full-screen paper

   Loaded BEFORE app.js (it only needs app globals at call time):
     me, $, toast, ask, render, giveFile, nbPut, nbAll, esc, go …

   Sections
     1. State & preferences
     2. Per-question persistence (localStorage) and undo / redo
     3. Ink engine: smooth strokes, shapes, hold-to-snap recognition
     4. Drawing surface (pointer input, lasso, pan / zoom)
     5. Toolbars (inline bar, floating pill, popovers, colour wheel)
     6. Full-screen layout
     7. Hotkeys
     8. Inline work area (HTML, resize grip, notebook save)
   ========================================================================== */

/* ---------- 1. State & preferences ------------------------------------- */

const PADW = 900, PADH = 560;                 // paper size in "world" units
const WB_COLORS = ['#111111', '#1d4ed8', '#dc2626', '#16a34a'];   // keys 1–4

let padSt = {},          // strokes by question key
    padU = {}, padR = {}, // undo / redo stacks by question key
    padM = null,         // question the work area is currently showing
    padQ = {},           // "open / closed" choice per question
    padDown = null,      // pointer currently drawing (render() waits for it)
    padLater = false;

const WB_W = { pen: 3.5, ball: 2.6, pencil: 3, dash: 3, hl: 22, er: 28, shape: 3.5, text: 5 };
const WB = Object.assign({
  tool: 'pen', penT: 'pen', erMode: 'er', col: '#111111', mark: '#facc15',
  w: WB_W, smooth: .5, paper: 'grid', pencil: null, recent: [], dashShapes: false, tbMin: false
}, (() => { try { return JSON.parse(localStorage.getItem('rq_pad') || '{}') } catch (e) { return {} } })());
WB.w = Object.assign({}, WB_W, WB.w);

/* pen types: fountain ('pen', tapered), ballpoint (uniform), pencil (graphite grain), dashed */
const WB_PENS = [['pen', '🖋', 'Fountain pen (tapers with speed / pressure)'], ['ball', '🖊', 'Ballpoint (uniform line for equations)'], ['pencil', '✏️', 'Pencil (graphite sketch)'], ['dash', '┅', 'Dashed pen']];
const wbIsInk = t => t === 'pen' || t === 'ball' || t === 'pencil' || t === 'dash';

let wbFull = null,        // { o: overlay element, surf: surface }
    wbInline = null,      // inline surface
    wbViews = {},         // zoom / pan per question
    wbHts = {},           // inline height per question (user-resized)
    wbQShow = true,       // question card visible in full screen
    wbPoN = '',           // open popover: '' | shapes | brush | more
    wbPop = '',           // colour wheel open
    wbTmp = null,         // temporary tool while E is held
    wbSpace = false,      // Space held (pan)
    wbHover = false,      // pointer is over the inline canvas
    wbClrAt = 0,          // "Clear" armed (needs a second tap)
    wbClrT = 0,
    wbClock = 0,
    wbHsv = [0, 0, 0];

const wbT = () => wbTmp || WB.tool;                       // tool in effect right now
const wbCol = () => wbT() === 'hl' ? WB.mark : WB.col;
const wbPref = () => { try { localStorage.setItem('rq_pad', JSON.stringify(WB)) } catch (e) { } };
const wbIsEraser = t => t === 'er' || t === 'obj';
const wbIsShape = t => t === 'line' || t === 'arrow' || t === 'rect' || t === 'ell' || t === 'poly';
const wbKind = t => wbIsInk(t) ? t : t === 'hl' ? 'hl' : wbIsEraser(t) ? 'er' : t === 'text' ? 'text' : 'shape';
const wbSizeKind = () => wbKind(WB.tool === 'lasso' || WB.tool === 'hand' ? (WB.penT || 'pen') : WB.tool);
const wbFont = s => 12 + s.w * 3;

function wbSetCol(c) {
  if (WB.tool === 'lasso') {
    const s = wbActive();
    if (s && s.recolor(c)) return;                    // recolour the selection
  }
  if (['er', 'obj', 'hand', 'lasso'].includes(WB.tool)) WB.tool = WB.penT || 'pen';
  WB[WB.tool === 'hl' ? 'mark' : 'col'] = c;
}

/* ---------- 2. Persistence & history ----------------------------------- */
/* One localStorage entry per question:  rq_ink2:<user>:<question key>
   = { v:2, s:[strokes], h:<inline height> }                              */

const WB_INK = 'rq_ink2:', WB_LEGACY = 'rq_ink_';
const WB_MAXH = 3200, WB_PIXELS = 6e6;                 // inline pad: tallest window (world units) and max backing pixels per layer
let wbUser = null, wbTimer = 0, wbWarned = false;
const wbDirty = new Set();

function wbLoad() {
  if (wbUser === me) return;
  wbFlush();
  wbUser = me; padSt = {}; padU = {}; padR = {}; wbHts = {}; wbViews = {}; wbRecent.length = 0;
  try {                                            // one-off: split the old single blob
    const old = localStorage.getItem(WB_LEGACY + me);
    if (old) {
      const o = JSON.parse(old);
      Object.keys(o).forEach(k => { if (o[k] && o[k].length) localStorage.setItem(WB_INK + me + ':' + k, JSON.stringify({ v: 2, s: o[k] })) });
      localStorage.removeItem(WB_LEGACY + me);
    }
  } catch (e) { }
}
const wbRecent = [];
function wbTouch(k) {
  const i = wbRecent.indexOf(k); if (i >= 0) wbRecent.splice(i, 1); wbRecent.push(k);
  for (let n = 0; wbRecent.length > 12 && n < wbRecent.length; n++) {
    const o = wbRecent[n];
    if (o === k || wbDirty.has(o) || wbShared(o) || (padM && padM.k === o)) continue;
    wbRecent.splice(n, 1); n--; delete padSt[o]; delete padU[o]; delete padR[o]; delete wbViews[o]; delete wbHts[o];
  }
}
function wbEnsure(k) {
  if (padSt[k]) { wbTouch(k); return padSt[k] }
  let r = null;
  try { r = JSON.parse(localStorage.getItem(WB_INK + wbUser + ':' + k) || 'null') } catch (e) { }
  padSt[k] = r && Array.isArray(r.s) ? r.s : [];
  if (r && r.h) wbHts[k] = r.h;
  wbTouch(k);
  return padSt[k];
}
/* Shared solve: app.js installs wbHook = { change(k), live(k, stroke|null) } and feeds partner ink in
   through wbRemoteInk / wbRemoteLive. Keys of a shared paper start with "co|". */
let wbHook = null;
const wbShared = k => k.startsWith('co|');
const wbRem = {}, wbRemV = {};                                   // k -> { uid: { s:[strokes], live:stroke } }
const wbRemVer = k => wbRemV[k] || 0;
const wbRemStrokes = k => Object.values(wbRem[k] || {}).flatMap(d => d.s || []);
const wbRemLive = k => Object.values(wbRem[k] || {}).map(d => d.live).filter(Boolean);
const wbSurfs = () => [wbInline && wbInline.c.isConnected ? wbInline : null, wbFull && wbFull.surf].filter(Boolean);
function wbRemoteInk(k, uid, strokes) { ((wbRem[k] = wbRem[k] || {})[uid] = wbRem[k][uid] || {}).s = strokes; wbRemV[k] = wbRemVer(k) + 1; wbSurfs().forEach(s => { if (s.k === k) s.remote() }) }
function wbRemoteLive(k, uid, stroke) { ((wbRem[k] = wbRem[k] || {})[uid] = wbRem[k][uid] || {}).live = stroke; wbSurfs().forEach(s => { if (s.k === k) s.redraw() }) }
function wbRemoteDrop(prefix) { Object.keys(wbRem).forEach(k => { if (k.startsWith(prefix)) { delete wbRem[k]; delete wbRemV[k] } }) }
function wbAdopt(k, strokes) { if (!(wbEnsure(k).length) && strokes.length) { padSt[k] = strokes; wbMark(k, true); wbRefresh() } }   // restore own ink from the cloud

function wbMark(k, quiet) {
  wbDirty.add(k); clearTimeout(wbTimer); wbTimer = setTimeout(wbFlush, 900);
  if (!quiet && wbHook && wbHook.change && wbShared(k)) wbHook.change(k);
}
/* Saved / shared ink is thinned first: points closer than 0.7 units to the previous kept one are dropped (invisible at pen size),
   which cuts what lands in localStorage and what is sent to the server. The strokes on screen are left untouched. */
function wbThin(list, eps = .7) {
  return list.map(s => {
    if (!s || !Array.isArray(s.p) || s.p.length < 12 || !(wbIsInk(s.t) || s.t === 'hl')) return s;
    const o = [s.p[0]]; let l = s.p[0];
    for (let i = 1; i < s.p.length - 1; i++) { const q = s.p[i]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) >= eps) { o.push(q); l = q } }
    o.push(s.p[s.p.length - 1]);
    return o.length < s.p.length ? { ...s, p: o } : s;
  });
}
function wbFlush() {
  clearTimeout(wbTimer); wbTimer = 0;
  if (wbUser === null) return;
  let failed = false;
  [...wbDirty].forEach(k => {
    const s = padSt[k] || [], key = WB_INK + wbUser + ':' + k;
    try {
      if (!s.length && !wbHts[k]) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify({ v: 2, s: wbThin(s), h: wbHts[k] || undefined }));
      wbDirty.delete(k);
    } catch (e) {
      try { localStorage.setItem(key, JSON.stringify({ v: 2, s: wbThin(s, 2), h: wbHts[k] || undefined })); wbDirty.delete(k) }   // second try: coarser thinning (still looks the same at pen size)
      catch (e2) { failed = true; if (!wbWarned) { wbWarned = true; toast('Storage is nearly full: open Settings › Storage to free space. Your latest ink is kept and will be saved once there is room.') } }
    }
  });
  if (failed) { clearTimeout(wbTimer); wbTimer = setTimeout(wbFlush, 20000) }   // keep trying: nothing is dropped silently
}
addEventListener('pagehide', wbFlush);
document.addEventListener('visibilitychange', () => { if (document.hidden) wbFlush() });

function wbLogout() {                           // called on sign-out: flush, then forget the previous account's ink, undo stacks and partner ink
  try { wbFlush() } catch (e) { }
  try { if (wbFull) wbClose() } catch (e) { }
  wbUser = null; padSt = {}; padU = {}; padR = {}; wbHts = {}; wbViews = {}; wbRecent.length = 0; wbDirty.clear();
  Object.keys(wbRem).forEach(k => { delete wbRem[k]; delete wbRemV[k] });
}
function wbForget(prefix) {                        // a quiz / exam was reset or deleted
  wbLoad();
  for (const k of Object.keys(padSt)) if (k.startsWith(prefix)) { delete padSt[k]; delete padU[k]; delete padR[k]; delete wbViews[k]; delete wbHts[k]; wbDirty.delete(k) }
  const pre = WB_INK + me + ':' + prefix;
  for (let i = localStorage.length - 1; i >= 0; i--) { const key = localStorage.key(i); if (key && key.startsWith(pre)) localStorage.removeItem(key) }
}

function wbCommit(k, next, before) {
  const a = before || padSt[k] || [];
  (padU[k] = padU[k] || []).push(a);
  if (padU[k].length > 150) padU[k].shift();
  padR[k] = []; padSt[k] = next; wbMark(k);
}
function wbStep(from, to) {
  const k = padM && padM.k; if (!k || padDown) return;
  const a = from[k] && from[k].pop();
  if (!a) {                                        // reloaded page: no stack yet, drop the last stroke
    if (from === padU && padSt[k] && padSt[k].length && !(padR[k] && padR[k].length)) {
      (padR[k] = padR[k] || []).push(padSt[k]); padSt[k] = padSt[k].slice(0, -1); wbMark(k); wbRefresh();
    }
    return;
  }
  (to[k] = to[k] || []).push(padSt[k] || []); padSt[k] = a; wbMark(k); wbRefresh();
}
const padUndo = () => wbStep(padU, padR), padRedo = () => wbStep(padR, padU);

/* Clear needs two taps: the first arms it for 3 s, the second wipes (Undo still brings it back) */
function padClr() {
  const k = padM && padM.k;
  if (!k || !(padSt[k] && padSt[k].length)) return;
  if (!wbClrAt) { wbClrAt = 1; wbBar(); clearTimeout(wbClrT); wbClrT = setTimeout(() => { wbClrAt = 0; wbBar() }, 3000); return }
  wbClrAt = 0; clearTimeout(wbClrT);
  wbCommit(k, []); wbRefresh(); wbBar(); toast('Cleared. Undo brings it back');
}

/* ---------- 3. Ink engine ---------------------------------------------- */

const wbBottom = k => (padSt[k] || []).concat(wbRemStrokes(k)).reduce((m, s) => s.t === 'er' ? m : s.p.reduce((n, p) => Math.max(n, p[1] + (s.t === 'text' ? s.w * 8 : s.w)), m), 0);
const wbHeight = (k, min, extra) => Math.max(min, Math.ceil((wbBottom(k) + extra) / PADH) * PADH);
const wbRound = v => Math.round(v * 10) / 10;

/* Polylines of a shape stroke (rect / ellipse are stored as two corner points) */
function wbShape(s) {
  const p = s.p, a = p[0], b = p[p.length - 1];
  if (s.t === 'line') return [[a, b]];
  if (s.t === 'poly') return [p.concat([p[0]])];
  if (s.t === 'arrow') {
    const t = Math.atan2(b[1] - a[1], b[0] - a[0]), n = 10 + s.w * 3, h = d => [b[0] - n * Math.cos(t + d), b[1] - n * Math.sin(t + d)];
    return [[a, b], [h(.45), b, h(-.45)]];
  }
  if (s.t === 'rect') return [[a, [b[0], a[1]], b, [a[0], b[1]], a]];
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, rx = Math.abs(b[0] - a[0]) / 2, ry = Math.abs(b[1] - a[1]) / 2;
  return [Array.from({ length: 49 }, (_, i) => [cx + rx * Math.cos(i / 48 * Math.PI * 2), cy + ry * Math.sin(i / 48 * Math.PI * 2)])];
}

/* --- smooth pen: low-pass "streamline", speed/pressure width, tapered ends, quadratic spline --- */
const wbCache = new WeakMap();

function wbCenter(p, sm, w, live) {
  const n = p.length, base = .8 * sm, hasPr = p[0][2] !== undefined, q = [];
  let prev = [p[0][0], p[0][1]], pr = .65;
  for (let i = 0; i < n; i++) {
    const a = p[i], d = i ? Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) : 0, t = 1 - base * Math.exp(-d / 9);
    const cur = i ? [prev[0] + (a[0] - prev[0]) * t, prev[1] + (a[1] - prev[1]) * t] : [a[0], a[1]];
    let f;
    if (hasPr && a[2] !== undefined) f = .45 + 1.1 * a[2];                       // real pressure (Pencil)
    else {                                                                       // simulated: fast = thinner
      const sp = Math.min(1, d / (w * 2.2 + 6));
      pr += ((1 - sp) - pr) * .22; f = .55 + .6 * pr;
    }
    q.push([cur[0], cur[1], f]); prev = cur;
  }
  if (n > 1) { const a = p[n - 1], l = q[n - 1]; if (Math.hypot(a[0] - l[0], a[1] - l[1]) > .05) q.push([a[0], a[1], l[2]]) }
  const m = q.length, len = [0];
  for (let i = 1; i < m; i++) len.push(len[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const L = len[m - 1];
  if (L > w * 6) for (let i = 0; i < m; i++) {                                   // tapered start / end
    q[i][2] *= .4 + .6 * Math.min(1, len[i] / (w * 3));
    if (!live) q[i][2] *= .3 + .7 * Math.min(1, (L - len[i]) / (w * 5));
  }
  if (m < 3) return q;
  const out = [q[0]]; let a = q[0];
  for (let i = 1; i < m - 1; i++) {
    const b = q[i], c = [(b[0] + q[i + 1][0]) / 2, (b[1] + q[i + 1][1]) / 2, (b[2] + q[i + 1][2]) / 2];
    for (let k = 1; k <= 4; k++) {
      const u = k / 4, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1], v * v * a[2] + 2 * v * u * b[2] + u * u * c[2]]);
    }
    a = c;
  }
  out.push(q[m - 1]);
  return out;
}
function wbOutline(c, w) {
  const n = c.length, Lf = [], Rt = [];
  for (let i = 0; i < n; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const nx = -dy / d, ny = dx / d, r = Math.max(.35, w * c[i][2] / 2);
    Lf.push([c[i][0] + nx * r, c[i][1] + ny * r]); Rt.push([c[i][0] - nx * r, c[i][1] - ny * r]);
  }
  const cap = (i, from) => {                                                     // round cap
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], th = Math.atan2(b[1] - a[1], b[0] - a[0]), r = Math.max(.35, w * c[i][2] / 2), o = [];
    for (let k = 1; k < 6; k++) { const g = from(th) - Math.PI * k / 6; o.push([c[i][0] + r * Math.cos(g), c[i][1] + r * Math.sin(g)]) }
    return o;
  };
  return Lf.concat(cap(n - 1, th => th + Math.PI / 2), Rt.reverse(), cap(0, th => th - Math.PI / 2));
}
/* Fountain ink as round dabs joined by quads, all wound the same way: overlaps can never cancel into holes on tight turns. */
function wbPenFill(x, s, live) {
  const c = wbCenter(s.p, s.sm === undefined ? .35 : s.sm, s.w, live), rad = q => Math.max(.35, s.w * q[2] / 2);
  x.beginPath();
  c.forEach((b, i) => {
    const r = rad(b); x.moveTo(b[0] + r, b[1]); x.arc(b[0], b[1], r, 0, 6.2832);
    if (!i) return;
    const a = c[i - 1], ra = rad(a), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); if (!d) return;
    const nx = -dy / d, ny = dx / d;
    x.moveTo(a[0] - nx * ra, a[1] - ny * ra); x.lineTo(b[0] - nx * r, b[1] - ny * r); x.lineTo(b[0] + nx * r, b[1] + ny * r); x.lineTo(a[0] + nx * ra, a[1] + ny * ra); x.closePath();
  });
  x.fill();
}
function wbPenPoly(s, live) {
  const key = (s.sm === undefined ? .35 : s.sm) + '|' + s.p.length;
  if (!live) { const c = wbCache.get(s); if (c && c.key === key) return c.poly }
  const poly = wbOutline(wbCenter(s.p, s.sm === undefined ? .35 : s.sm, s.w, live), s.w);
  if (!live) wbCache.set(s, { key, poly });
  return poly;
}
function wbQuadPath(x, q) {                                                      // smooth open path (highlighter)
  x.beginPath(); x.moveTo(q[0][0], q[0][1]);
  if (q.length === 2) x.lineTo(q[1][0], q[1][1]);
  else { for (let i = 1; i < q.length - 1; i++) x.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); x.lineTo(q[q.length - 1][0], q[q.length - 1][1]) }
  x.stroke();
}
function wbStream(p, sm) {
  const base = .8 * sm, q = [[p[0][0], p[0][1]]];
  for (let i = 1; i < p.length; i++) { const a = q[i - 1], t = 1 - base * Math.exp(-Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / 9); q.push([a[0] + (p[i][0] - a[0]) * t, a[1] + (p[i][1] - a[1]) * t]) }
  q[q.length - 1] = [p[p.length - 1][0], p[p.length - 1][1]];
  return q;
}

/* graphite grain for the pencil: deterministic (seeded by the stroke start) so redraws and exports match */
const wbGrainCache = new WeakMap();
function wbGrain(s, q, live) {
  const key = s.p.length + '|' + s.sm;
  if (!live) { const c = wbGrainCache.get(s); if (c && c.key === key) return c.d }
  let seed = ((s.p[0][0] * 131 + s.p[0][1] * 977) | 0) >>> 0 || 1;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }, out = [], step = Math.max(.9, s.w * .45);
  let acc = 0;
  for (let i = 1; i < q.length; i++) {
    const dx = q[i][0] - q[i - 1][0], dy = q[i][1] - q[i - 1][1], d = Math.hypot(dx, dy); acc += d;
    while (acc >= step) {
      acc -= step; const t = d ? Math.max(0, 1 - acc / d) : 0, cx = q[i - 1][0] + dx * t, cy = q[i - 1][1] + dy * t;
      for (let n = 0; n < 2; n++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * s.w * .6, z = .5 + rnd() * .8; out.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z) }
    }
  }
  if (!live) wbGrainCache.set(s, { key, d: out });
  return out;
}
let wbBg = [], wbPenAt = 0;   // standalone board's pictures (drawn on the paper, under the ink); last Pencil contact
const wbSm = s => s.sm === undefined ? .35 : s.sm;
const wbPrAvg = p => { let n = 0, t = 0; for (const q of p) if (q[2] !== undefined) { t += q[2]; n++ } return n ? t / n : .6 };

function wbDraw(x, s, from, live) {
  x.save(); x.strokeStyle = x.fillStyle = s.c; x.lineWidth = s.w; x.lineCap = x.lineJoin = 'round';
  if (s.t === 'er') x.globalCompositeOperation = 'destination-out';
  if (s.t === 'hl') x.globalAlpha = .35;
  const p = s.p, line = q => { x.beginPath(); x.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) x.lineTo(q[i][0], q[i][1]); x.stroke() };
  if (s.t === 'text') {
    x.font = wbFont(s) + 'px system-ui,sans-serif'; x.textBaseline = 'top';
    String(s.s).split('\n').forEach((l, i) => x.fillText(l, p[0][0], p[0][1] + i * wbFont(s) * 1.25));
  } else if (wbIsShape(s.t)) { wbShape(s).forEach((q, i) => { if (s.d && !(s.t === 'arrow' && i === 1)) { x.setLineDash([s.w * 3, s.w * 2.4]); x.lineCap = 'butt' } else { x.setLineDash([]); x.lineCap = 'round' } line(q) }) }   // dashed shaft, solid arrow head
  else if (p.length === 1 || (p.length === 2 && p[0][0] === p[1][0] && p[0][1] === p[1][1])) {
    x.beginPath(); x.arc(p[0][0], p[0][1], s.w / 2 * (s.t === 'pen' && p[0][2] !== undefined ? .5 + p[0][2] : 1), 0, 7); x.fill();
  } else if (s.t === 'pen') {
    if (p.length === 2) line(p);                                                 // straight (Shift-locked) line
    else wbPenFill(x, s, live);
  } else if (s.t === 'ball') wbQuadPath(x, wbStream(p, wbSm(s)));
  else if (s.t === 'dash') { x.lineCap = 'butt'; x.setLineDash([s.w * 3, s.w * 2.4]); wbQuadPath(x, wbStream(p, wbSm(s))) }
  else if (s.t === 'pencil') {
    const q = wbStream(p, wbSm(s)), a = .3 + .5 * Math.min(1, wbPrAvg(p));
    x.globalAlpha = a * .6; x.lineWidth = s.w * .9; wbQuadPath(x, q);           // soft body
    x.globalAlpha = Math.min(1, a + .25); const g = wbGrain(s, q, live);          // grain
    x.beginPath(); for (let i = 0; i < g.length; i += 3) x.rect(g[i], g[i + 1], g[i + 2], g[i + 2]); x.fill();
  } else if (s.t === 'hl') wbQuadPath(x, wbStream(p, wbSm(s)));
  else line(from ? p.slice(from - 1) : p);                                       // eraser
  x.restore();
}

/* Paper for any world rectangle. `sc` = screen px per world unit: the grid thins out when zoomed far away so it never turns to mush. */
function wbPaper(x, x0, y0, x1, y1, sc = 1) {
  x.fillStyle = '#fff'; x.fillRect(x0, y0, x1 - x0, y1 - y0); x.strokeStyle = x.fillStyle = '#d5dbe6'; x.lineWidth = Math.max(1, .8 / sc); const P = WB.paper;
  if (P === 'plain') return;
  let st = P === 'lines' ? 36 : 30; while (st * sc < 9) st *= 5;
  const gx = Math.ceil(x0 / st) * st, gy = Math.ceil(y0 / st) * st;
  if (P === 'grid') { x.beginPath(); for (let a = gx; a < x1; a += st) { x.moveTo(a, y0); x.lineTo(a, y1) } for (let b = gy; b < y1; b += st) { x.moveTo(x0, b); x.lineTo(x1, b) } x.stroke() }
  else if (P === 'lines') { x.beginPath(); for (let b = gy; b < y1; b += st) { x.moveTo(x0, b); x.lineTo(x1, b) } x.stroke() }
  else if (P === 'dots') { x.fillStyle = '#a9b2c3'; const d = Math.max(2.4, 1.6 / sc); for (let b = gy; b < y1; b += st) for (let a = gx; a < x1; a += st) x.fillRect(a - d / 2, b - d / 2, d, d) }
  for (const m of wbBg) if (m.el && m.el.complete && !m.deleted) x.drawImage(m.el, m.x, m.y, m.w, m.h);
}

/* ---- world extent: the paper has no edges. Bounds are cached per stroke (never for one still being drawn). ---- */
const wbBC = new WeakMap(), wbLive = new Set();
const wbBoundsC = s => { if (wbLive.has(s)) return wbBounds(s); let b = wbBC.get(s); if (!b) { b = wbBounds(s); wbBC.set(s, b) } return b };
function wbExtent(k) {                                          // box around everything drawn (own + partners), or null
  let b = null;
  for (const list of [padSt[k] || [], wbRemStrokes(k)]) for (const s of list) {
    if (s.t === 'er') continue; const q = wbBoundsC(s);
    b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q.slice();
  }
  return b;
}
/* the world rectangle a fixed view (inline pad / exported picture) shows: the 900-wide page, grown to contain every stroke */
function wbWindow(k, minH, extra, userH, cap) {
  let e = wbExtent(k);
  if (e && cap) e = [Math.max(e[0], -1800), Math.max(e[1], -1800), Math.min(e[2], 2700), e[3]];        // inline pad: don't shrink to a sliver for a huge drawing
  const x0 = e ? Math.min(0, e[0] - 10) : 0, y0 = e ? Math.min(0, e[1] - 10) : 0, x1 = e ? Math.max(PADW, e[2] + 10) : PADW;
  const need = Math.ceil((e ? e[3] + extra : 0) - y0), h = userH ? Math.max(userH, need) : Math.max(minH, Math.ceil(need / PADH) * PADH);
  return [x0, y0, x1 - x0, h];
}
function padImg(k) {
  const [ox, oy, ow, h] = wbWindow(k, PADH, 20), sc = Math.min(1, 2400 / Math.max(ow, h)), mk = () => { const c = document.createElement('canvas'); c.width = Math.round(ow * sc); c.height = Math.round(h * sc); return c };
  const ink = mk(), rk = mk(), c = mk(), xf = g => g.setTransform(sc, 0, 0, sc, -ox * sc, -oy * sc);
  const i = ink.getContext('2d'); xf(i); (padSt[k] || []).forEach(s => wbDraw(i, s));
  const r = rk.getContext('2d'); xf(r); wbRemStrokes(k).forEach(s => wbDraw(r, s));       // partners' ink sits under yours, like on screen
  const x = c.getContext('2d'); xf(x); wbPaper(x, ox, oy, ox + ow, oy + h, sc); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(rk, 0, 0); x.drawImage(ink, 0, 0);
  return c.toDataURL('image/jpeg', .85);
}

/* --- geometry helpers --- */
function wbSegDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
function wbHit(s, pt, r) {
  if (s.t === 'er') return false;
  if (s.t === 'text') { const f = wbFont(s), l = String(s.s).split('\n'), w = Math.max(...l.map(a => a.length)) * f * .6; return pt[0] >= s.p[0][0] - r && pt[0] <= s.p[0][0] + w + r && pt[1] >= s.p[0][1] - r && pt[1] <= s.p[0][1] + l.length * f * 1.25 + r }
  const near = (a, b) => wbSegDist(pt, a, b) <= r + s.w / 2;
  return (wbIsShape(s.t) ? wbShape(s) : [s.p]).some(q => q.length === 1 ? near(q[0], q[0]) : q.some((a, i) => i && near(q[i - 1], a)));
}
function wbBounds(s) {
  if (s.t === 'text') { const f = wbFont(s), l = String(s.s).split('\n'); return [s.p[0][0], s.p[0][1], s.p[0][0] + Math.max(...l.map(a => a.length)) * f * .6, s.p[0][1] + l.length * f * 1.25] }
  const pts = wbIsShape(s.t) ? wbShape(s).flat() : s.p, h = s.w / 2;
  return pts.reduce((b, q) => [Math.min(b[0], q[0] - h), Math.min(b[1], q[1] - h), Math.max(b[2], q[0] + h), Math.max(b[3], q[1] + h)], [1e9, 1e9, -1e9, -1e9]);
}
function wbInPoly(p, poly) {
  let in_ = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) in_ = !in_;
  }
  return in_;
}
const wbXf = (s, fn, k) => {                                      // transformed COPY (history keeps the original)
  const o = { ...s, p: s.p.map(q => { const [a, b] = fn(q[0], q[1]); return q.length > 2 ? [wbRound(a), wbRound(b), q[2]] : [wbRound(a), wbRound(b)] }) };
  if (s.t === 'text' && k && k !== 1) o.w = Math.max(1, ((12 + s.w * 3) * k - 12) / 3);
  return o;
};

/* --- hold-to-snap shape recognition (circle / ellipse, line, arrow, triangle, rectangle) --- */
function wbRdp(P, eps) {
  const keep = new Uint8Array(P.length); keep[0] = keep[P.length - 1] = 1;
  const st = [[0, P.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let m = 0, mi = -1;
    for (let i = a + 1; i < b; i++) { const d = wbSegDist(P[i], P[a], P[b]); if (d > m) { m = d; mi = i } }
    if (m > eps && mi > 0) { keep[mi] = 1; st.push([a, mi], [mi, b]) }
  }
  return P.filter((_, i) => keep[i]).map(q => [q[0], q[1]]);
}
const wbDst = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const wbAng = (o, a, b) => {
  const ax = a[0] - o[0], ay = a[1] - o[1], bx = b[0] - o[0], by = b[1] - o[1];
  return Math.acos(Math.max(-1, Math.min(1, (ax * bx + ay * by) / ((Math.hypot(ax, ay) * Math.hypot(bx, by)) || 1)))) * 180 / Math.PI;
};
function wbLockAxis(a, b) {                                      // nudge to horizontal / vertical when almost there
  const dx = b[0] - a[0], dy = b[1] - a[1];
  if (Math.abs(dy) < Math.abs(dx) * .07) return [b[0], a[1]];
  if (Math.abs(dx) < Math.abs(dy) * .07) return [a[0], b[1]];
  return b;
}
function wbLockAngle(a, b) {                                     // Shift+drag: lock to 15° steps when within 4°
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); if (!d) return b;
  const ang = Math.atan2(dy, dx), step = Math.PI / 12, near = Math.round(ang / step) * step;
  if (Math.abs(ang - near) > .07) return b;
  return [wbRound(a[0] + d * Math.cos(near)), wbRound(a[1] + d * Math.sin(near))];
}
function wbRecognize(P) {
  const n = P.length; if (n < 6) return null;
  let L = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < n; i++) { x0 = Math.min(x0, P[i][0]); y0 = Math.min(y0, P[i][1]); x1 = Math.max(x1, P[i][0]); y1 = Math.max(y1, P[i][1]); if (i) L += wbDst(P[i], P[i - 1]) }
  const bw = x1 - x0, bh = y1 - y0, D = Math.hypot(bw, bh);
  if (L < 40 || D < 30) return null;
  const A = P[0], B = P[n - 1], gap = wbDst(A, B), pt = q => [wbRound(q[0]), wbRound(q[1])];

  if (gap > .28 * D) {                                           // ---- open stroke: line or arrow
    let dev = 0; for (let i = 0; i < n; i++) dev = Math.max(dev, wbSegDist(P[i], A, B));
    if (dev <= Math.max(5, .06 * gap)) return { t: 'line', p: [pt(A), pt(wbLockAxis(A, B))] };
    const V = wbRdp(P, Math.max(4, .07 * D));
    if (V.length === 3) {
      const [a, b, c] = V, sh = wbDst(a, b), hd = wbDst(b, c), g = wbAng(b, a, c);
      if (sh > 2.2 * hd && hd > .1 * sh && g > 10 && g < 65) return { t: 'arrow', p: [pt(a), pt(b)] };
    }
    if (V.length === 5) {
      const [a, b, c, b2, e] = V, sh = wbDst(a, b);
      if (wbDst(b, b2) < .25 * sh && sh > 2 * Math.max(wbDst(b, c), wbDst(b2, e))) return { t: 'arrow', p: [pt(a), pt([(b[0] + b2[0]) / 2, (b[1] + b2[1]) / 2])] };
    }
    return null;
  }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = bw / 2, ry = bh / 2;   // ---- closed stroke
  if (rx > 8 && ry > 8) {
    let s = 0, s2 = 0;
    for (let i = 0; i < n; i++) { const r = Math.hypot((P[i][0] - cx) / rx, (P[i][1] - cy) / ry); s += r; s2 += r * r }
    const m = s / n, sd = Math.sqrt(Math.max(0, s2 / n - m * m));
    if (m > .82 && m < 1.12 && sd / m < .1) {
      const ratio = bw / bh;
      if (ratio > .82 && ratio < 1.22) { const r = (bw + bh) / 4; return { t: 'ell', p: [pt([cx - r, cy - r]), pt([cx + r, cy + r])] } }
      return { t: 'ell', p: [pt([x0, y0]), pt([x1, y1])] };
    }
  }
  let V = wbRdp(P, .06 * D); V.pop();                                       // closing duplicate
  for (let guard = 0; guard < 12 && V.length > 3; guard++) {                // drop near-collinear / duplicate corners
    const m = V.length, i = V.findIndex((v, j) => { const pv = V[(j + m - 1) % m], nx = V[(j + 1) % m]; return 180 - wbAng(v, pv, nx) < 25 || wbDst(v, nx) < .1 * D });
    if (i < 0) break; V.splice(i, 1);
  }
  if (V.length === 3) { const area = Math.abs((V[1][0] - V[0][0]) * (V[2][1] - V[0][1]) - (V[2][0] - V[0][0]) * (V[1][1] - V[0][1])) / 2; if (area > .04 * D * D) return { t: 'poly', p: V.map(pt) } }
  if (V.length === 4 && V.every((v, j) => { const g = wbAng(v, V[(j + 3) % 4], V[(j + 1) % 4]); return g > 68 && g < 112 })) {
    const flat = V.every((v, j) => { const o = V[(j + 1) % 4], a = Math.abs(Math.atan2(o[1] - v[1], o[0] - v[0]) * 180 / Math.PI) % 90; return a < 12 || a > 78 });
    if (flat) return { t: 'rect', p: [pt([x0, y0]), pt([x1, y1])] };
    return { t: 'poly', p: V.map(pt) };
  }
  return null;
}

/* ---------- 4. Drawing surface ----------------------------------------- */
/* One surface = one canvas. zoom=true is the full-screen paper (pan / zoom). */

function wbSurface(c, k, zoom) {
  const mk = () => document.createElement('canvas');
  /* layers: ink (own strokes, transparent) · rink (partners' strokes) · base (paper + rink + ink, cached) → c */
  const x = c.getContext('2d', { alpha: false }), ink = mk(), ix = ink.getContext('2d'), base = mk(), bx = base.getContext('2d', { alpha: false }), touches = new Map();
  let rink = null, rx = null, remKey = '';
  let V = null, H = PADH, live = null, tip = [], pan = null, pinch = null, before = null, textAt = null, raf = 0;
  let rect = null, allDirty = true, dirty = null, lastLB = null, liveSent = 0, lbW = null, liveT0 = 0, liveDid = false;     // cached layout rect · dirty-rect painting
  let sel = [], lasso = null, drag = null, selUI = null, rest = null, ring = null, gest = null, gestT = 0;
  let gestCv = null, gestX = null, OX = 0, OY = 0, OW = PADW, curKey = '', tw = 0, fl = 0, wheelS = null, wheelT = 0, pv = [], snapFx = null;
  const hold = { t: 0, x: 0, y: 0 };
  let act = 0;                                                         // last time the active pointer did anything (stuck-pointer recovery)

  const R = () => rect || (rect = c.getBoundingClientRect());                      // one layout read per stroke, not per event
  const dpr = () => zoom ? Math.min(2, window.devicePixelRatio || 1) : 1;
  const tool = () => { const t = wbT(); return !zoom && t === 'hand' ? (WB.penT || 'pen') : t };
  const wpp = () => zoom ? 1 / V.s : OW / R().width;                               // world units per CSS pixel
  /* Full screen = infinite paper (H stays 0). Inline = a window onto the world that grows to hold every stroke. */
  const calcH = () => { if (zoom) return 0; const w = wbWindow(k, PADH, 10, wbHts[k], true); OX = w[0]; OY = w[1]; OW = w[2]; return Math.min(w[3], WB_MAXH) };
  const winKey = () => { if (zoom) return 'z'; const h = calcH(); return OX + '|' + OY + '|' + OW + '|' + h };   // compare the NEW height (it used to compare the stale H, so the pad never grew)

  function size() {
    H = calcH(); rect = null; curKey = winKey();
    if (zoom) {
      const r = R(), w = Math.max(1, Math.round(r.width * dpr())), h = Math.max(1, Math.round(r.height * dpr()));
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
      V = V || wbViews[k] || { s: Math.min(r.width / PADW, 2), x: Math.max(0, (r.width - PADW * Math.min(r.width / PADW, 2)) / 2), y: 0 };
      wbViews[k] = V;
    } else {
      const W = Math.max(600, Math.min(PADW * 2, Math.floor(Math.sqrt(WB_PIXELS * OW / H)))), S = W / OW, hh = Math.round(H * S);   // stays under the pixel budget however tall the pad grows
      if (c.width !== W || c.height !== hh) { c.width = W; c.height = hh }
      c.style.aspectRatio = OW + '/' + H; V = { s: S, x: -OX * S, y: -OY * S };
    }
    ink.width = base.width = c.width; ink.height = base.height = c.height;
    if (rink) { rink.width = c.width; rink.height = c.height }
    remKey = '';
  }
  const world = (g = ix) => g.setTransform(V.s * dpr(), 0, 0, V.s * dpr(), V.x * dpr(), V.y * dpr());
  const toCss = (wx, wy) => { const r = R(); return zoom ? [wx * V.s + V.x, wy * V.s + V.y] : [(wx - OX) * r.width / OW, (wy - OY) * r.height / H] };

  /* world box → device-pixel box, clamped to the canvas */
  const toDev = (b, pad) => {
    const d = dpr(), s = V.s * d;
    return [Math.max(0, Math.floor(b[0] * s + V.x * d - pad)), Math.max(0, Math.floor(b[1] * s + V.y * d - pad)), Math.min(c.width, Math.ceil(b[2] * s + V.x * d + pad)), Math.min(c.height, Math.ceil(b[3] * s + V.y * d + pad))];
  };
  const unite = (a, b) => a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : b;
  const later = () => { allDirty = true; if (!raf) raf = requestAnimationFrame(paint) };
  const laterBox = db => { if (!allDirty) dirty = unite(dirty, db); if (!raf) raf = requestAnimationFrame(paint) };

  /* selection box (raw union and padded for display) */
  const selRaw = () => sel.map(wbBounds).reduce((b, q) => [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])], [1e9, 1e9, -1e9, -1e9]);
  const selBox = () => { const b = selRaw(), p = 6 * wpp(); return [b[0] - p, b[1] - p, b[2] + p, b[3] + p] };
  const corners = b => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
  const showSel = () => sel.length > 0 && tool() === 'lasso' && !lasso;

  const viewRect = () => { const d = dpr(); return [-V.x / V.s, -V.y / V.s, (c.width / d - V.x) / V.s, (c.height / d - V.y) / V.s] };   // visible world rectangle
  const inView = (s, vw, m) => { const b = wbBoundsC(s); return b[2] >= vw[0] - m && b[0] <= vw[2] + m && b[3] >= vw[1] - m && b[1] <= vw[3] + m };
  /* paper + partners + own ink → base. Only re-run when ink changes (or for a clipped region). */
  function compose(box) {
    bx.save();
    if (box) { bx.beginPath(); bx.rect(box[0], box[1], box[2] - box[0], box[3] - box[1]); bx.clip() }
    bx.setTransform(1, 0, 0, 1, 0, 0); bx.fillStyle = '#fff'; bx.fillRect(0, 0, base.width, base.height);
    const vw = viewRect(); world(bx); wbPaper(bx, vw[0], vw[1], vw[2], vw[3], zoom ? V.s : R().width / OW); bx.setTransform(1, 0, 0, 1, 0, 0);
    if (rink) bx.drawImage(rink, 0, 0);
    bx.drawImage(ink, 0, 0);
    bx.restore();
  }

  /* Pan / pinch / wheel: re-project the cached page instead of re-rendering every stroke each frame.
     The sharp redraw happens once, 160 ms after the gesture stops. */
  function gestMove(sync) {
    if (!gest) {
      if (!gestCv) { gestCv = mk(); gestX = gestCv.getContext('2d') }
      if (gestCv.width !== base.width || gestCv.height !== base.height) { gestCv.width = base.width; gestCv.height = base.height } else gestX.clearRect(0, 0, gestCv.width, gestCv.height);
      gestX.drawImage(base, 0, 0); gest = { img: gestCv, V0: { ...V } };
    }
    clearTimeout(gestT); gestT = setTimeout(gestEnd, 160);
    if (sync) { if (raf) { cancelAnimationFrame(raf); raf = 0 } paint() } else if (!raf) raf = requestAnimationFrame(paint);
  }
  /* ---- eased view changes: zoom buttons, wheel, Fit and pan momentum glide instead of jumping ---- */
  const clampS = v => Math.min(8, Math.max(.05, v));
  function stopAnim() { cancelAnimationFrame(tw); cancelAnimationFrame(fl); tw = fl = 0 }
  function tween(ms, apply) {
    stopAnim(); const t0 = performance.now();
    const step = now => { const u = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - u, 3); apply(e); clamp(); gestMove(true); tw = u < 1 ? requestAnimationFrame(step) : 0 };
    tw = requestAnimationFrame(step);
  }
  function zoomTo(st, cx, cy, ms = 200) {                          // exponential in scale, focal point stays under the cursor
    st = clampS(st); const V0 = { ...V };
    tween(ms, e => { const s = V0.s * Math.pow(st / V0.s, e), g = s / V0.s; V.x = cx - (cx - V0.x) * g; V.y = cy - (cy - V0.y) * g; V.s = s });
  }
  function viewTo(T, ms = 300) { const V0 = { ...V }; tween(ms, e => { V.s = V0.s * Math.pow(T.s / V0.s, e); V.x = V0.x + (T.x - V0.x) * e; V.y = V0.y + (T.y - V0.y) * e }) }
  function fling(vx, vy) {                                         // pan momentum: speed decays with a ~0.3 s time constant
    stopAnim(); let last = performance.now();
    const step = now => { const dt = Math.min(32, now - last) / 1000; last = now; const k = Math.exp(-dt / .3); V.x += vx * dt; V.y += vy * dt; vx *= k; vy *= k; clamp(); gestMove(true); fl = Math.hypot(vx, vy) > 14 ? requestAnimationFrame(step) : 0 };
    fl = requestAnimationFrame(step);
  }
  function panVelocity() {
    const n = pv.length; if (n < 2) return null; const a = pv[Math.max(0, n - 4)], b = pv[n - 1], dt = (b.t - a.t) / 1000;
    if (dt <= 0 || performance.now() - b.t > 80) return null; const vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt;
    return Math.hypot(vx, vy) > 250 ? [Math.max(-4000, Math.min(4000, vx)), Math.max(-4000, Math.min(4000, vy))] : null;
  }
  function gestEnd() { clearTimeout(gestT); if (!gest) return; gest = null; full() }
  function paintGest() {
    const d = dpr(), f = V.s / gest.V0.s;
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.setTransform(f, 0, 0, f, (V.x - gest.V0.x * f) * d, (V.y - gest.V0.y * f) * d); x.drawImage(gest.img, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0);
    if (selUI) selUI.hidden = true;
    const z = document.getElementById('wbz'); if (z) z.textContent = Math.round(V.s * 100) + '%';
  }

  function paint() {
    raf = 0;
    if (gest) { paintGest(); return }
    const box = allDirty || !dirty ? null : dirty; allDirty = false; dirty = null;
    x.save();
    if (box) { x.beginPath(); x.rect(box[0], box[1], box[2] - box[0], box[3] - box[1]); x.clip() }
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(base, 0, 0);
    world(x);
    wbRemLive(k).forEach(s => {                                                            // partners' in-progress strokes + name tag
      wbDraw(x, s, 0, true);
      if (s.by && s.p && s.p.length) { const q = s.p[s.p.length - 1], u = wpp(); x.save(); x.font = '600 ' + 11 * u + 'px system-ui,sans-serif'; x.fillStyle = '#2563eb'; x.fillText(s.by, q[0] + 8 * u, q[1] - 8 * u); x.restore() }
    });
    if (live && live.t !== 'er') {
      let u = 1;
      if (snapFx) { u = (performance.now() - snapFx.t0) / 220; if (u >= 1) { snapFx = null; u = 1 } }
      if (snapFx) {                                                // the freehand stroke fades out while the clean shape fades in
        const e = u * u * (3 - 2 * u); x.save(); x.globalAlpha = 1 - e; wbDraw(x, snapFx.raw, 0, true); x.restore();
        x.save(); x.globalAlpha = e; wbDraw(x, live, 0, true); x.restore(); later();
      } else wbDraw(x, tip.length ? { ...live, p: live.p.concat(tip) } : live, 0, true);
    }
    const u = wpp();
    if (showSel()) {                                                // selection frame + corner handles
      const b = selBox(); x.save(); x.lineWidth = 1.5 * u; x.strokeStyle = '#2563eb'; x.setLineDash([6 * u, 4 * u]); x.strokeRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); x.setLineDash([]); x.fillStyle = '#fff';
      corners(b).forEach(q => { x.fillRect(q[0] - 5 * u, q[1] - 5 * u, 10 * u, 10 * u); x.strokeRect(q[0] - 5 * u, q[1] - 5 * u, 10 * u, 10 * u) }); x.restore();
    }
    if (lasso && lasso.pts.length > 1) {
      x.save(); x.lineWidth = 1.5 * u; x.strokeStyle = '#2563eb'; x.setLineDash([5 * u, 4 * u]); x.fillStyle = 'rgba(37,99,235,.08)';
      x.beginPath(); lasso.pts.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.fill(); x.stroke(); x.restore();
    }
    x.restore();
    const z = document.getElementById('wbz'); if (zoom && z) z.textContent = Math.round(V.s * 100) + '%';
    placeSelUI();
  }

  /* partners' ink is cached in device pixels, so it must be re-rendered when THEIR ink changes
     and also whenever OUR view (zoom / pan / size) changes, or it stays stuck to the screen */
  const rKey = () => wbRemVer(k) + '|' + V.s + '|' + V.x + '|' + V.y + '|' + c.width + '|' + c.height;
  function remote() {                                              // partner ink or our view changed
    const list = wbRemStrokes(k);
    if (!list.length && !rink) { remKey = rKey(); return }
    if (!rink) { rink = mk(); rink.width = c.width; rink.height = c.height; rx = rink.getContext('2d') }
    rx.setTransform(1, 0, 0, 1, 0, 0); rx.clearRect(0, 0, rink.width, rink.height); world(rx);
    const vw = viewRect(); list.forEach(s => { if (inView(s, vw, 30)) wbDraw(rx, s) }); remKey = rKey();
    const h = calcH(); if (h !== H) { refresh(); return }
    compose(); later();
  }
  function full() {
    gest = null; clearTimeout(gestT);
    if (remKey !== rKey()) remote();
    if (sel.length) { const set = new Set(padSt[k]); sel = sel.filter(s => set.has(s)) }
    ix.setTransform(1, 0, 0, 1, 0, 0); ix.clearRect(0, 0, ink.width, ink.height); world();
    const vw = viewRect(); (padSt[k] || []).forEach(s => { if (s !== live && inView(s, vw, 30)) wbDraw(ix, s) });
    if (live && live.t === 'er') wbDraw(ix, live);
    compose(); later();
  }
  function refresh() { size(); full() }
  /* the paper is endless: you can pan 4000 units past anything you've drawn (or the starting page) before it stops you */
  function clamp() {
    const r = R(), m = 80, M = 4000, e = wbExtent(k), b = e ? [Math.min(0, e[0]), Math.min(0, e[1]), Math.max(PADW, e[2]), Math.max(PADH, e[3])] : [0, 0, PADW, PADH];
    V.x = Math.min(r.width - m - (b[0] - M) * V.s, Math.max(m - (b[2] + M) * V.s, V.x)); V.y = Math.min(r.height - m - (b[1] - M) * V.s, Math.max(m - (b[3] + M) * V.s, V.y));
  }
  function zoomAt(f, cx, cy) { const s = Math.min(8, Math.max(.05, V.s * f)), g = s / V.s; V.x = cx - (cx - V.x) * g; V.y = cy - (cy - V.y) * g; V.s = s; clamp(); gestMove() }
  const at = e => { const r = R(); return [e.clientX - r.left, e.clientY - r.top, r] };
  const pt = e => { const [a, b, r] = at(e), p = zoom ? [(a - V.x) / V.s, (b - V.y) / V.s] : [OX + a * OW / r.width, OY + b * H / r.height]; return p.map(wbRound) };

  /* ink for one stroke / region changed: patch ink → base for that box only, repaint that box */
  function inkChanged(b, pad) { const db = toDev(b, pad); compose(db); laterBox(db) }
  const strokePad = s => (s.t === 'er' ? s.w : s.w * 1.4 + (s.t === 'arrow' ? 10 + s.w * 3 : 0)) * V.s * dpr() + 4;
  function liveBounds() {                                         // world box of the live stroke (+ predicted tip)
    const s = live, grow = (b, q) => { if (q[0] < b[0]) b[0] = q[0]; if (q[1] < b[1]) b[1] = q[1]; if (q[0] > b[2]) b[2] = q[0]; if (q[1] > b[3]) b[3] = q[1] };
    if (wbIsShape(s.t)) { const b = [1e9, 1e9, -1e9, -1e9]; wbShape(s).flat().forEach(q => grow(b, q)); return b }
    if (!lbW) { lbW = [1e9, 1e9, -1e9, -1e9]; s.p.forEach(q => grow(lbW, q)) }      // rebuilt only after a Shift-line reset
    const b = lbW.slice(); tip.forEach(q => grow(b, q)); return b;
  }
  function markLive() {
    if (!live) return;
    const b = liveBounds(), db = toDev(b, strokePad(live)), box = unite(lastLB, db); lastLB = db; laterBox(box);
  }

  /* --- selection mini-bar (Duplicate / Delete): the touch-friendly twin of Alt+drag and Delete --- */
  function makeRing() { ring = document.createElement('div'); ring.className = 'wbring'; ring.hidden = true; c.parentNode.appendChild(ring) }
  function moveRing(e) {                                                  // shows the eraser's real size under the cursor / hovering Pencil
    if (!ring) return;
    const t = tool();
    if (!wbIsEraser(t) || e.pointerType === 'touch') { ring.hidden = true; return }
    const r = R(), d = WB.w.er * (zoom ? V.s : r.width / OW);
    ring.hidden = false; ring.style.width = ring.style.height = Math.max(6, d) + 'px';
    ring.style.left = c.offsetLeft + (e.clientX - r.left) + 'px'; ring.style.top = c.offsetTop + (e.clientY - r.top) + 'px';
  }
  function makeSelUI() {
    selUI = document.createElement('div'); selUI.className = 'wbselbar'; selUI.hidden = true;
    selUI.innerHTML = '<button type="button" data-a="dup" title="Duplicate">⧉ Duplicate</button><button type="button" data-a="del" title="Delete (Del)">🗑 Delete</button>';
    selUI.onpointerdown = e => e.stopPropagation();
    selUI.onclick = e => { const a = e.target.closest('button'); if (a) a.dataset.a === 'dup' ? duplicate() : delSel() };
    c.parentNode.appendChild(selUI);
  }
  function placeSelUI() {
    if (!selUI) return;
    if (!showSel() || drag) { selUI.hidden = true; return }
    selUI.hidden = false;
    const b = selBox(), r = R(), top = toCss(0, b[1])[1], bot = toCss(0, b[3])[1], mid = toCss((b[0] + b[2]) / 2, 0)[0];
    const y = top - 44 > 4 ? top - 44 : Math.min(r.height - 40, bot + 10);
    selUI.style.left = c.offsetLeft + Math.max(70, Math.min(r.width - 70, mid)) + 'px'; selUI.style.top = c.offsetTop + y + 'px';
  }
  function commitSel(next, newSel) { const b = padSt[k] || []; wbCommit(k, next, b); sel = newSel || []; if (winKey() !== curKey) refresh(); else full() }
  function duplicate() {
    if (!sel.length) return;
    const cp = sel.map(s => wbXf(s, (a, b) => [a + 24, b + 24]));
    commitSel((padSt[k] || []).concat(cp), cp);
  }
  function delSel() {
    if (!sel.length) return false;
    const set = new Set(sel); commitSel((padSt[k] || []).filter(s => !set.has(s)), []); return true;
  }
  function recolor(col) {
    if (!sel.length) return false;
    const m = new Map(sel.map(s => [s, { ...s, c: col }]));
    commitSel((padSt[k] || []).map(s => m.get(s) || s), [...m.values()]); return true;
  }

  /* --- lasso --- */
  function selHit(p) {
    const b = selBox(), r = 16 * wpp(), cs = corners(b);
    for (let i = 0; i < 4; i++) if (wbDst(p, cs[i]) <= r) return { corner: i };
    const m = 8 * wpp(); return p[0] >= b[0] - m && p[0] <= b[2] + m && p[1] >= b[1] - m && p[1] <= b[3] + m ? 'move' : null;
  }
  function lassoBegin(e, p) {
    const hit = sel.length ? selHit(p) : null;
    if (hit) {
      before = (padSt[k] || []).slice();
      drag = { mode: hit === 'move' ? 'move' : 'size', corner: hit.corner, start: p, orig: sel.slice(), raw: selRaw(), dup: hit === 'move' && e.altKey, moved: false };
      return true;
    }
    sel = []; lasso = { pts: [p], x: e.clientX, y: e.clientY, far: false }; later(); return true;
  }
  /* while dragging, everything NOT selected is pre-rendered once, so each frame only redraws the selection */
  function dragFrame(mapped) {
    if (!rest) {
      rest = mk(); rest.width = ink.width; rest.height = ink.height; const g = rest.getContext('2d'), pick = new Set(drag.dup ? [] : drag.orig);
      const vw = viewRect(); world(g); before.forEach(s => { if (!pick.has(s) && inView(s, vw, 30)) wbDraw(g, s) });
    }
    ix.setTransform(1, 0, 0, 1, 0, 0); ix.clearRect(0, 0, ink.width, ink.height); ix.drawImage(rest, 0, 0); world();
    mapped.forEach(s => wbDraw(ix, s)); compose(); later();
  }
  function dragTo(p, shift) {
    const d = drag, dx = p[0] - d.start[0], dy = p[1] - d.start[1]; let fn, sc = 1;
    if (d.mode === 'move') fn = (a, b) => [a + dx, b + dy];
    else {
      const cs = corners(d.raw), c0 = cs[d.corner], an = cs[(d.corner + 2) % 4], vx = c0[0] - an[0], vy = c0[1] - an[1], L2 = vx * vx + vy * vy || 1;
      let sx, sy;
      if (shift) { sx = Math.abs(vx) > 2 ? 1 + dx * Math.sign(vx) / Math.abs(vx) : 1; sy = Math.abs(vy) > 2 ? 1 + dy * Math.sign(vy) / Math.abs(vy) : 1 }
      else sx = sy = 1 + (dx * vx + dy * vy) / L2;
      sx = Math.max(.1, sx); sy = Math.max(.1, sy); sc = (sx + sy) / 2;
      fn = (a, b) => [an[0] + (a - an[0]) * sx, an[1] + (b - an[1]) * sy];
    }
    if (!d.moved && Math.abs(dx) + Math.abs(dy) < 2 * wpp()) return;
    d.moved = true;
    const mapped = d.orig.map(s => wbXf(s, fn, sc));
    if (d.dup) padSt[k] = before.concat(mapped);
    else { const m = new Map(d.orig.map((s, i) => [s, mapped[i]])); padSt[k] = before.map(s => m.get(s) || s) }
    sel = mapped; dragFrame(mapped);
  }
  function lassoEnd() {
    const pts = lasso.pts, list = padSt[k] || [];
    if (!lasso.far) {                                          // a tap selects the stroke under the finger
      for (let i = list.length - 1; i >= 0; i--) if (wbHit(list[i], pts[0], 8 * wpp())) { sel = [list[i]]; return }
      sel = []; return;
    }
    sel = list.filter(s => {
      if (s.t === 'er') return false;
      const q = s.t === 'text' ? [s.p[0]] : wbIsShape(s.t) ? wbShape(s).flat() : s.p;
      return q.filter(a => wbInPoly(a, pts)).length / q.length >= .5;
    });
  }

  /* --- drawing --- */
  function erase(p) { const a = padSt[k] || [], n = a.filter(s => !wbHit(s, p, WB.w.er / 2)); if (n.length !== a.length) { padSt[k] = n; full() } }
  function clearHold() { clearTimeout(hold.t); hold.t = 0 }
  function snapNow() {
    hold.t = 0;
    if (!live || live.snap || !wbIsInk(live.t) || pinch || pan) return;
    const r = wbRecognize(live.p); if (!r) return;
    const dashed = live.t === 'dash';
    if (live.t !== 'pencil') snapFx = { raw: { t: live.t, c: live.c, w: live.w, p: live.p.slice(), sm: live.sm }, t0: performance.now() };
    live.t = r.t; live.p = r.p; live.snap = true; delete live.sm; tip = []; if (dashed) live.d = 1;
    if (navigator.vibrate) { try { navigator.vibrate(10) } catch (e) { } }
    markLive(); later();
  }
  function holdCheck(e) {
    if (!live || !wbIsInk(live.t) || live.snap) return;
    if (Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 3) { hold.x = e.clientX; hold.y = e.clientY; clearTimeout(hold.t); hold.t = setTimeout(snapNow, 400) }
  }
  function begin(e) {
    const t = tool(), p = pt(e);
    if (t === 'text') { textAt = p; return true }
    if (t === 'lasso') return lassoBegin(e, p);
    before = (padSt[k] || []).slice();
    if (t === 'obj') { erase(p); return true }
    const kind = wbKind(t), s = { t, c: t === 'er' ? '#000000' : wbCol(), w: WB.w[kind], p: [p] };
    if (wbIsInk(t) || t === 'hl') s.sm = Math.round(WB.smooth * 100) / 100;
    if (wbIsShape(t) && WB.dashShapes) s.d = 1;
    if ((t === 'pen' || t === 'pencil') && e.pointerType === 'pen' && e.pressure > 0) p.push(Math.round(e.pressure * 100) / 100);
    live = s; wbLive.add(s); tip = []; lastLB = null; lbW = null; liveT0 = performance.now(); liveDid = false; (padSt[k] = padSt[k] || []).push(s);
    if (t === 'er') { world(); wbDraw(ix, s); inkChanged([p[0], p[1], p[0], p[1]], s.w * V.s * dpr()) }
    if (wbIsInk(t)) { hold.x = e.clientX; hold.y = e.clientY; clearHold(); hold.t = setTimeout(snapNow, 400) }
    markLive(); return true;
  }
  function shareLive(force) {
    if (!wbHook || !wbHook.live || !wbShared(k) || !live) return;
    const n = performance.now();
    if (n - liveT0 < 500) return;                                    // short strokes (handwriting) are never sent live: the finished stroke covers them
    if (force || n - liveSent > 600) { liveSent = n; liveDid = true; wbHook.live(k, live) }
  }
  function extend(e, shift) {
    const t = tool();
    if (t === 'obj' && before) { erase(pt(e)); return }
    if (t === 'lasso') {
      const p = pt(e);
      if (drag) { dragTo(p, shift); return }
      if (lasso) { if (!lasso.far && Math.hypot(e.clientX - lasso.x, e.clientY - lasso.y) > 5) lasso.far = true; lasso.pts.push(p); later() }
      return;
    }
    if (!live) return;
    const p = pt(e);
    if (live.snap) {                                                  // snapped line / arrow can still be re-aimed
      if (live.t === 'line' || live.t === 'arrow') { live.p = [live.p[0], wbLockAxis(live.p[0], p)]; markLive() }
      return;
    }
    if (wbIsShape(live.t)) {
      const a = live.p[0];
      if (shift && (live.t === 'rect' || live.t === 'ell')) { const d = Math.max(Math.abs(p[0] - a[0]), Math.abs(p[1] - a[1])); p[0] = a[0] + d * Math.sign(p[0] - a[0]); p[1] = a[1] + d * Math.sign(p[1] - a[1]) }
      else if (live.t === 'line' || live.t === 'arrow') { const q = wbLockAxis(a, p); p[0] = q[0]; p[1] = q[1] }
      live.p = [a, p]; markLive(); return;
    }
    if (shift && (wbIsInk(live.t) || live.t === 'hl')) { live.p = [live.p[0].slice(0, 2), wbLockAngle(live.p[0], p)]; tip = []; lbW = null; clearHold(); markLive(); return }   // Shift+drag straight line
    if (live.p[0][2] !== undefined) p.push(Math.round((e.pressure || .5) * 100) / 100);
    live.p.push(p); if (lbW) { if (p[0] < lbW[0]) lbW[0] = p[0]; if (p[1] < lbW[1]) lbW[1] = p[1]; if (p[0] > lbW[2]) lbW[2] = p[0]; if (p[1] > lbW[3]) lbW[3] = p[1] }
    if (live.t === 'er') { world(); wbDraw(ix, live, live.p.length - 1); const a = live.p[live.p.length - 2] || p; inkChanged([Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[0], p[0]), Math.max(a[1], p[1])], strokePad(live)) }
    holdCheck(e); shareLive(); markLive();
  }
  function cancel() {
    clearHold(); textAt = null; if (before) padSt[k] = before;
    if (liveDid && wbHook && wbHook.live && wbShared(k)) wbHook.live(k, null);        // a cancelled stroke never commits
    if (live) { wbLive.delete(live); wbBC.delete(live) } liveDid = false; snapFx = null; live = null; tip = []; before = null; pan = null; lasso = null; drag = null; rest = null; full();
  }
  function finish() {
    clearHold();
    if (textAt) {
      const p = textAt, key = k, col = WB.col, w = WB.w.text; textAt = null;
      ask('Text to place on the paper:', '').then(v => { if (v && v.trim()) { wbCommit(key, (padSt[key] || []).concat({ t: 'text', c: col, w, p: [p], s: v.slice(0, 200) })); wbRefresh() } });
      return;
    }
    if (lasso) { lassoEnd(); lasso = null; before = null; full(); return }
    if (drag) {
      if (drag.moved) { const now = padSt[k].slice(); wbCommit(k, now, before) } else padSt[k] = before;
      drag = null; before = null; rest = null; if (winKey() !== curKey) refresh(); else full(); return;
    }
    if (pan && pan.scroll) { pan = null; return }
    if (pan) { const v = panVelocity(); pan = null; pv = []; if (v) fling(v[0], v[1]); return }
    let appended = null;
    if (before) {
      const now = padSt[k] || [];
      if (live) delete live.snap;
      if (live || now.length !== before.length) { if (live && live.t !== 'er' && now.length === before.length + 1) appended = live; wbCommit(k, now.slice(), before) } else padSt[k] = before;
    }
    const was = live; if (was) { wbLive.delete(was); wbBC.delete(was) } live = null; tip = []; before = null; pan = null; lastLB = null; snapFx = null;
    liveDid = false;                                                   // the committed ink replaces the partner's live copy, so no clearing write
    if (winKey() !== curKey) refresh();
    else if (appended) {                                              // draw just the finished stroke: no full redraw on pen-up
      world(); wbDraw(ix, appended); inkChanged(wbBounds(appended), strokePad(appended));
    } else if (was && was.t === 'er') { later() } else full();
  }

  /* --- pointer plumbing --- */
  const two = () => { const [a, b] = [...touches.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 } };
  const done = () => { if (padLater) { padLater = false; setTimeout(draw, 0) } };
  const released = () => { if (zoom && !padDown && !touches.size) wbFade(false) };
  /* If a pointer-up is ever lost (mouse released outside the window, iOS system gesture, tab switch, an alert) the pad used to stay
     "busy" for good: every later touch was ignored, or a stale finger turned the next stroke into a pinch. This puts it back. */
  function stuckReset() {
    clearHold(); textAt = null;
    try { finish() } catch (_) { try { cancel() } catch (__) { } }
    padDown = null; pinch = null; pan = null; touches.clear(); done(); released();
  }
  const lostFocus = () => { if (padDown && padDown.id !== 'grip') stuckReset(); else { pinch = null; touches.clear() } };
  const onVis = () => { if (document.hidden) lostFocus() };
  addEventListener('blur', lostFocus); document.addEventListener('visibilitychange', onVis);
  c.oncontextmenu = e => e.preventDefault();
  /* iPad / iPhone: blocks long-press selection, Scribble and double-tap zoom on the canvas */
  ['touchstart', 'touchmove', 'touchend', 'dblclick'].forEach(t => c.addEventListener(t, e => e.preventDefault(), { passive: false }));
  c.addEventListener('pointerleave', () => { if (ring) ring.hidden = true });
  if (!zoom) { c.addEventListener('pointerenter', () => wbHover = true); c.addEventListener('pointerleave', () => wbHover = false) }
  const invalidate = () => { rect = null };
  addEventListener('scroll', invalidate, { passive: true, capture: true }); addEventListener('resize', invalidate);

  c.onpointerdown = e => {
    e.preventDefault(); if (e.button > 1) return;
    rect = null;                                                       // fresh layout once per touch-down
    { const now = performance.now();
      if (padDown && padDown.id !== 'grip' && (padDown.id === e.pointerId || (now - act > 1500 && !(padDown.type === 'pen' && e.pointerType === 'touch')))) stuckReset();
      if (!padDown && !pinch) touches.clear();                         // no finger can still be down if nothing is in progress
      act = now }
    stopAnim(); wheelS = null;                                         // a touch stops any glide / zoom in progress
    if (gest) gestEnd();                                               // settle a pending pan / zoom before drawing
    try { c.setPointerCapture(e.pointerId) } catch (_) { }
    const touch = e.pointerType === 'touch', q = at(e);
    if (e.pointerType === 'pen') {
      wbPenAt = Date.now();
      if (WB.pencil === null) { WB.pencil = true; wbPref(); wbBar(); if (zoom) toast('Pencil detected: fingers now move the paper') }
      if (padDown && padDown.type === 'touch') { cancel(); padDown = null } touches.clear(); pinch = null;
    }
    if (touch) {
      if (padDown && padDown.type === 'pen') return;
      if (WB.pencil && (Date.now() - wbPenAt < 500 || e.width > 50 || e.height > 50)) return;   // resting palm
      touches.set(e.pointerId, q);
      if (zoom && touches.size >= 2) {
        if (!pinch) { if (padDown) cancel(); padDown = { id: 'pinch', type: 'touch' }; pinch = { ...two(), t: Date.now(), moved: 0, n: 2 }; wbFade(true) }
        pinch.n = Math.max(pinch.n, touches.size); return;
      }
    }
    if (padDown) return;
    padDown = { id: e.pointerId, type: e.pointerType };
    if (zoom) { wbFade(true); if (wbPoN) { wbPoN = ''; wbBar() } }
    if (zoom && (tool() === 'hand' || e.button === 1 || wbSpace || (touch && WB.pencil))) { pan = { x: q[0], y: q[1] }; pv = [{ t: performance.now(), x: V.x, y: V.y }]; return }
    if (!zoom && touch && WB.pencil) { pan = { scroll: true, y: e.clientY }; return }              // inline, Pencil-only: a finger scrolls the page
    if (tool() === 'hand' || !begin(e)) { padDown = null; released() }
  };
  c.onpointermove = e => {
    moveRing(e);
    if (padDown && e.pointerId === padDown.id) {
      act = performance.now();
      if (e.pointerType === 'mouse' && e.buttons === 0 && padDown.id !== 'grip') { stuckReset(); return }   // the button was released where we could not see it
    }
    if (e.pointerType === 'touch' && touches.has(e.pointerId)) touches.set(e.pointerId, at(e));
    if (pinch) {
      if (touches.size < 2) return;
      const n = two(), dx = n.x - pinch.x, dy = n.y - pinch.y, f = n.d / pinch.d;
      pinch.moved += Math.abs(dx) + Math.abs(dy) + Math.abs(n.d - pinch.d); V.x += dx; V.y += dy; Object.assign(pinch, n); zoomAt(f, n.x, n.y); return;
    }
    if (!padDown || e.pointerId !== padDown.id) return; e.preventDefault();
    if (pan && pan.scroll) { window.scrollBy(0, pan.y - e.clientY); pan.y = e.clientY; return }
    if (pan) { const q = at(e); V.x += q[0] - pan.x; V.y += q[1] - pan.y; pan = { x: q[0], y: q[1] }; clamp(); pv.push({ t: performance.now(), x: V.x, y: V.y }); if (pv.length > 8) pv.shift(); gestMove(); return }
    const all = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    (all.length ? all : [e]).forEach(ev => extend(ev, e.shiftKey));
    /* predicted points: only drawn as a short tail so the nib feels attached to the Pencil; never stored */
    if (live && wbIsInk(live.t) && !live.snap && e.getPredictedEvents && (e.pointerType === 'pen' || e.pointerType === 'touch')) {
      const hp = live.p[0][2] !== undefined, last = live.p[live.p.length - 1];
      tip = e.getPredictedEvents().slice(0, 3).map(ev => { const q = pt(ev); if (hp) q.push(last[2] === undefined ? .5 : last[2]); return q }); markLive();
    }
  };
  c.onpointerup = c.onpointercancel = c.onlostpointercapture = e => {
    if (e.pointerType === 'pen') wbPenAt = Date.now();
    const was = touches.delete(e.pointerId);
    if (pinch) { if (was && !touches.size) { const g = pinch; pinch = null; padDown = null; if (Date.now() - g.t < 300 && g.moved < 24) (g.n > 2 ? padRedo : padUndo)(); done(); released() } return }
    if (!padDown || e.pointerId !== padDown.id) return;
    finish(); padDown = null; done(); released();
  };
  if (zoom) c.onwheel = e => {
    e.preventDefault(); const q = at(e), u = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1, dx = e.deltaX * u, dy = e.deltaY * u;      // Firefox reports lines, not pixels
    if (e.ctrlKey || e.metaKey) { wheelS = clampS((wheelS === null ? V.s : wheelS) * Math.exp(-dy / 220)); zoomTo(wheelS, q[0], q[1], 140); clearTimeout(wheelT); wheelT = setTimeout(() => { wheelS = null }, 320) }
    else { stopAnim(); V.x -= dx; V.y -= dy; clamp(); gestMove() }
  };

  makeSelUI(); makeRing();
  refresh();
  return {
    c, k, refresh, recolor, delSel, duplicate, remote,
    hasSel: () => sel.length > 0,
    clearSel: () => { if (sel.length) { sel = []; later() } },
    redraw: later,
    destroy: () => { removeEventListener('blur', lostFocus); document.removeEventListener('visibilitychange', onVis); clearHold(); clearTimeout(gestT); stopAnim(); removeEventListener('scroll', invalidate, true); removeEventListener('resize', invalidate); if (selUI) selUI.remove(); if (ring) ring.remove(); if (raf) cancelAnimationFrame(raf) },
    zoomBy: f => { const r = R(); zoomTo(V.s * f, r.width / 2, r.height / 2, 220) },
    /* Fit: the whole drawing (or the starting page when empty), centred */
    fit: () => {
      const r = R(), e = wbExtent(k), b = e ? [Math.min(0, e[0]), Math.min(0, e[1]), Math.max(PADW, e[2]), Math.max(e[3], PADH * .6)] : [0, 0, PADW, PADH], bw = b[2] - b[0] + 40, bh = b[3] - b[1] + 40;
      const s = clampS(Math.min(r.width / bw, r.height / bh, 2)); viewTo({ s, x: (r.width - (b[2] - b[0]) * s) / 2 - b[0] * s, y: (r.height - (b[3] - b[1]) * s) / 2 - b[1] * s }, 320);
    },
    state: () => ({ ...V, H, OX, OY, OW })
  };
}
const wbActive = () => (wbFull && wbFull.surf) || (wbInline && wbInline.c.isConnected ? wbInline : null);
function wbRefresh() { if (wbInline && wbInline.c.isConnected) wbInline.refresh(); if (wbFull && wbFull.surf) wbFull.surf.refresh() }
function wbRedraw() { if (wbInline && wbInline.c.isConnected) wbInline.redraw(); if (wbFull && wbFull.surf) wbFull.surf.redraw() }
const wbFade = on => { };                                          // the toolbar / question no longer fade out while you draw: it was distracting

/* ---------- 5. Toolbars ------------------------------------------------- */

const WB_REST = [['hl', '🖍', 'Highlighter'], ['er', '🧽', 'Eraser (hold E)'], ['lasso', '✂️', 'Lasso: drag to move, corner to resize, Alt+drag to copy']];
const WBS = [['line', '╱', 'Line'], ['arrow', '➜', 'Arrow'], ['rect', '▭', 'Rectangle'], ['ell', '◯', 'Circle / ellipse'], ['text', '🔤', 'Text'], ['hand', '✋', 'Move paper (or hold Space)']];
const wbB = (on, label, title, fn, extra = '') => {                 // `extra` may carry class="…" / style="…" / data-…
  let cls = on ? 'on' : '';
  extra = extra.replace(/class="([^"]*)"/, (_, c) => { cls = (cls + ' ' + c).trim(); return '' });
  return `<button class="${cls}" title="${title}" aria-label="${title}" onclick="${fn}" ${extra}>${label}</button>`;
};
const wbToolOn = id => id === 'er' ? wbIsEraser(wbT()) : id === 'pens' ? wbIsInk(wbT()) : wbT() === id;
const wbPenIcon = () => (WB_PENS.find(q => q[0] === (WB.penT || 'pen')) || WB_PENS[0])[1];
const wbDots = () => WB_COLORS.map((c, i) => wbB(wbCol() === c, '', `Color ${i + 1} (key ${i + 1})`, `wbColor('${c}')`, `style="background:${c}" data-dot="1"`)).join('') +
  wbB(wbPop === 'col', `<i style="background:${wbCol()}"></i> 🎨`, 'Color wheel', "wbPopup('col')");
const wbSliders = () => `<label class="wbsz">Size<input type="range" min="1" max="60" step="0.5" value="${WB.w[wbSizeKind()]}" oninput="wbSize(this.value)" onchange="this.blur()"></label>` +
  `<label class="wbsz" title="How much new strokes are smoothed. Existing ink is not changed">Smoothing<input type="range" min="0" max="100" value="${Math.round(WB.smooth * 100)}" oninput="wbSmooth(this.value)" onchange="this.blur()"></label>`;
const wbClrBtn = () => `<button class="${wbClrAt ? 'warn' : ''}" title="Clear all (asks twice)" aria-label="Clear all" onclick="padClr()">${wbClrAt ? 'Tap again to clear' : '🗑 Clear'}</button>`;
const wbErMode = () => wbB(false, '⌫ Erase: ' + (WB.erMode === 'obj' ? 'whole stroke' : 'pixels'), 'Switch between erasing pixels and whole strokes', 'wbErToggle()');

/* inline bar: one wrapping row under the small paper */
function wbInlineBar() {
  return WB_PENS.concat(WB_REST).map(([id, ic, n]) => wbB(wbToolOn(id), ic, n, `wbTool('${id}')`)).join('') + wbDots() +
    (['hand', 'lasso'].includes(wbT()) ? '' : wbSliders()) +
    (wbIsEraser(wbT()) ? wbErMode() : '') +
    wbB(false, '↶', 'Undo (Ctrl+Z)', 'padUndo()') + wbB(false, '↷', 'Redo (Ctrl+Y)', 'padRedo()') + wbClrBtn() +
    wbB(false, '⛶ Full screen', 'Open full-screen paper', 'wbOpen()', 'class="sv"') + wbB(false, '📓 Save to notebook', 'Save to notebook', 'padSave()');
}

/* full-screen floating pill: tools, shapes ▾, colours, brush ▾, undo / redo, more ⋯ */
function wbToolsMin(on) { WB.tbMin = !!on; wbPoN = ''; wbPref(); wbBar() }
function wbPill() {
  const sh = WBS.find(s => s[0] === WB.tool), po = wbPoN;
  if (WB.tbMin) {                                                   // collapsed: a single ball showing the current tool + colour
    const cur = wbIsInk(WB.tool) ? wbPenIcon() : ((WB_REST.concat(WBS).find(x => x[0] === (wbIsEraser(WB.tool) ? 'er' : WB.tool)) || [])[1] || wbPenIcon());
    return `<button class="wbball" title="Open tools" aria-label="Open tools" onclick="wbToolsMin(false)">${cur}<i style="background:${wbCol()}"></i></button>`;
  }
  const row = wbB(false, '●', 'Collapse tools into a ball', 'wbToolsMin(true)', 'class="wbcol"') + '<span class="wbsep"></span>' +
    wbB(wbToolOn('pens') || po === 'pens', wbPenIcon() + '<small>▾</small>', 'Pens: tap again to change type', 'wbPenClick()') +
    WB_REST.map(([id, ic, n]) => wbB(wbToolOn(id), ic, n, `wbTool('${id}')`)).join('') +
    wbB(!!sh || po === 'shapes', (sh ? sh[1] : '╱') + '<small>▾</small>', 'Shapes, text and move-paper', "wbPo('shapes')") + '<span class="wbsep"></span>' +
    wbDots() + '<span class="wbsep"></span>' +
    wbB(po === 'brush', '◉<small>▾</small>', 'Size and smoothing', "wbPo('brush')") +
    wbB(false, '↶', 'Undo (Ctrl+Z)', 'padUndo()') + wbB(false, '↷', 'Redo (Ctrl+Y)', 'padRedo()') +
    (wbFull && wbFull.board ? wbB(po === 'board', '＋<small>▾</small>', 'Insert, paste and save', "wbPo('board')") : '') +
    wbB(po === 'more', '⋯', 'More', "wbPo('more')");
  let pop = '';
  if (po === 'pens') pop = WB_PENS.map(([id, ic, n]) => wbB(WB.penT === id && wbIsInk(WB.tool), `${ic} ${n.replace(/ \(.*/, '')}`, n, `wbTool('${id}')`)).join('');
  if (po === 'shapes') pop = WBS.map(([id, ic, n]) => wbB(WB.tool === id, `${ic} ${n.replace(/ \(.*/, '')}`, n, `wbTool('${id}')`)).join('') + wbB(!!WB.dashShapes, '┅ Dashed shapes', 'Draw new lines, arrows and shapes dashed', 'wbDashToggle()');
  if (po === 'brush') pop = wbSliders() + (wbIsEraser(wbT()) ? wbErMode() : '');
  if (po === 'board' && wbFull && wbFull.board) pop = (wbFull.board.items || []).map(([label], i) => wbB(false, label, label, `wbBoardDo(${i})`)).join('');
  if (po === 'more') pop =
    wbB(false, '📄 ' + ({ plain: 'Plain', grid: 'Grid', lines: 'Lined', dots: 'Dots' })[WB.paper], 'Paper style', 'wbPaperNext()') +
    wbB(!!WB.pencil, '✍️ Pencil only', 'When on, fingers move the paper and only the Pencil draws', 'wbPencil()') + wbErMode() +
    `<div class="wbzoom">${wbB(false, '➖', 'Zoom out', 'wbFull.surf.zoomBy(.8)')}<button id="wbz" title="Fit to width" onclick="wbFull.surf.fit()">100%</button>${wbB(false, '➕', 'Zoom in', 'wbFull.surf.zoomBy(1.25)')}</div>` +
    wbClrBtn() + wbB(false, '🖼 Image', 'Save the paper as a picture', 'wbExport()') + wbB(false, '📓 Notebook', 'Save to notebook', 'padSave()') +
    '<p class="wbkeys">E eraser · P next pen · [ ] size · + − 0 zoom / fit · F full screen · 1–4 colours · Space+drag pan · Shift+drag straight line · hold still to snap shapes · Alt+←/→ question</p>';
  return `<div class="wbrow">${row}</div>${pop ? `<div class="wbpo">${pop}</div>` : ''}`;
}

function wbBar() {
  const a = document.getElementById('wbin'); if (a) a.innerHTML = wbInlineBar();
  const f = document.getElementById('wbbar');
  if (f) { const r = f.querySelector('.wbrow'), l = r ? r.scrollLeft : 0; f.innerHTML = wbPill(); const n = f.querySelector('.wbrow'); if (n) n.scrollLeft = l }
  if (wbFull && wbFull.surf) wbFull.surf.redraw();                // selection frame depends on the tool
  wbCursor();
}
function wbCursor() {
  const c = wbFull && wbFull.surf && wbFull.surf.c; if (!c) return;
  c.style.cursor = wbSpace || wbT() === 'hand' ? 'grab' : wbT() === 'lasso' ? 'cell' : 'var(--wbdot)';
}
function wbTool(t) {
  if (t === 'er') t = WB.erMode === 'obj' ? 'obj' : 'er';
  if (wbIsInk(t)) WB.penT = t;
  WB.tool = t; wbPoN = ''; wbPref(); wbBar();
}
function wbPenClick() { if (wbIsInk(WB.tool)) wbPo('pens'); else wbTool(WB.penT || 'pen') }
function wbDashToggle() { WB.dashShapes = !WB.dashShapes; wbPref(); wbBar() }
function wbBoardDo(i) { const f = wbFull.board.items[i][1]; wbPoN = ''; wbBar(); f() }
function wbErToggle() { WB.erMode = WB.erMode === 'obj' ? 'er' : 'obj'; if (wbIsEraser(WB.tool)) WB.tool = WB.erMode; wbPref(); wbBar() }
function wbColor(c) { wbSetCol(c); wbPref(); wbBar() }
function wbSize(v) { WB.w[wbSizeKind()] = +v; wbPref() }
function wbSmooth(v) { WB.smooth = +v / 100; wbPref() }
function wbPo(n) { wbPoN = wbPoN === n ? '' : n; wbBar() }
function wbPaperNext() { const a = ['grid', 'lines', 'dots', 'plain']; WB.paper = a[(a.indexOf(WB.paper) + 1) % a.length]; wbPref(); wbBar(); wbRefresh() }
function wbPencil() { WB.pencil = !WB.pencil; wbPref(); wbBar(); toast(WB.pencil ? 'Fingers now move the paper' : 'Fingers can draw. Use two fingers to zoom') }
async function wbExport() { const k = padM && padM.k; if (!k) return; const b = await (await fetch(padImg(k))).blob(); await giveFile(b, 'solution.jpg', 'image/jpeg', 'My solution') }

/* colour wheel */
function hsv2hex(h, s, v) { const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0') }; return '#' + f(5) + f(3) + f(1) }
function hex2hsv(c) { const n = parseInt(c.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, v = Math.max(r, g, b), d = v - Math.min(r, g, b); let h = !d ? 0 : v === r ? ((g - b) / d) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, v ? d / v : 0, v] }
function wbWheel(c) {
  const x = c.getContext('2d'), N = c.width, R = N / 2, im = x.createImageData(N, N), v = wbHsv[2];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const dx = i - R, dy = j - R, d = Math.hypot(dx, dy); if (d > R) continue; const n = parseInt(hsv2hex((Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360, d / R, v).slice(1), 16), o = (j * N + i) * 4; im.data.set([n >> 16, n >> 8 & 255, n & 255, 255], o) }
  x.putImageData(im, 0, 0); const a = wbHsv[0] * Math.PI / 180, r = wbHsv[1] * (R - 3);
  x.beginPath(); x.arc(R + r * Math.cos(a), R + r * Math.sin(a), 7, 0, 7); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke(); x.lineWidth = 1; x.strokeStyle = '#000'; x.stroke();
}
function wbPopClose() { const p = document.getElementById('wbpop'); if (!p) return; p.remove(); wbPop = ''; if (!WB.recent.includes(wbCol())) WB.recent = [wbCol(), ...WB.recent].slice(0, 8); wbPref(); wbBar() }
function wbPopup() {
  if (document.getElementById('wbpop')) { wbPopClose(); return }
  wbPop = 'col'; wbPoN = ''; wbHsv = hex2hsv(wbCol()); if (wbHsv[2] < .15) wbHsv[2] = 1;
  const p = document.createElement('div'); p.id = 'wbpop';
  p.innerHTML = `<div class="wbcard"><canvas width="220" height="220"></canvas><label>Brightness<input type="range" min="0" max="100" value="${Math.round(wbHsv[2] * 100)}"></label><div class="wbsw">${[...new Set([...WB.recent, '#7c3aed', '#ea580c', '#db2777', '#0891b2', '#854d0e', '#6b7280', '#facc15', '#22d3ee'])].slice(0, 14).map(c => `<button data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div><div class="row" style="align-items:center"><span class="wbnow" style="background:${wbCol()}"></span><button class="b p">Done</button></div></div>`;
  document.body.appendChild(p);
  const c = p.querySelector('canvas'), now = p.querySelector('.wbnow'); wbWheel(c);
  const set = hex => { wbSetCol(hex); now.style.background = hex };
  const pick = e => { const r = c.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; wbHsv[0] = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360; wbHsv[1] = Math.min(1, Math.hypot(dx, dy) / (r.width / 2)); set(hsv2hex(...wbHsv)); wbWheel(c) };
  c.onpointerdown = e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId) } catch (_) { } pick(e); c.onpointermove = pick };
  c.onpointerup = c.onpointercancel = () => { c.onpointermove = null };
  p.querySelector('input').oninput = e => { wbHsv[2] = e.target.value / 100; set(hsv2hex(...wbHsv)); wbWheel(c) };
  p.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { set(b.dataset.c); wbPopClose() });
  p.querySelector('.b.p').onclick = wbPopClose; p.onpointerdown = e => { if (e.target === p) wbPopClose() }; wbBar();
}

/* ---------- 6. Full-screen layout --------------------------------------- */
/* The canvas fills the whole screen. Everything else floats on top:
     top-left ✕   top-centre question card   top-right timer + Show/Hide
     bottom-centre pill toolbar   bottom corners Prev / Next
   While a pointer is down the toolbar, corner pills and card fade out of the way. */

function wbOpen() {
  if (wbFull || !padM) return;
  document.querySelectorAll('#wbfull.wbout').forEach(e => e.remove());                       // a still-fading overlay would duplicate the element ids
  const o = document.createElement('div'); o.id = 'wbfull';
  o.innerHTML = '<div class="wbstage"><canvas id="wbc"></canvas></div>' +
    '<div class="wbhud wbtl"><button class="wbchip" onclick="wbClose()" aria-label="Close full screen">✕ Close</button></div>' +
    '<div class="wbhud wbtr"><span id="wbtime"></span><button id="wbqb" class="wbchip" onclick="wbQToggle()"></button></div>' +
    '<div id="wbdock"><div id="wbnav"></div><div id="wbch"></div><div id="wbqr"></div><div id="wbq"></div></div><div id="wbbar"></div>';
  document.body.appendChild(o); document.body.classList.add('wbfs'); document.documentElement.style.overflow = 'hidden'; wbFull = { o, surf: null }; render();
  wbClock = setInterval(() => { const t = document.getElementById('tm') || document.getElementById('bxt'), d = document.getElementById('wbtime'); if (d) d.textContent = t ? t.textContent : '' }, 500);
}
/* The full-screen paper on its own (floating tool pills and all), opened by whiteboard.js without a quiz. */
function wbOpenBoard(m, onClose) {
  if (wbFull) return false;
  wbLoad(); wbEnsure(m.k); padM = m;
  document.querySelectorAll('#wbfull.wbout').forEach(e => e.remove());
  const o = document.createElement('div'); o.id = 'wbfull';
  o.innerHTML = '<div class="wbstage"><canvas id="wbc"></canvas></div><div class="wbhud wbtl"><button class="wbchip" onclick="wbClose()">✕ Close</button></div>' +
    '<div class="wbhud wbtr"><span class="wbchip" id="wbroom"></span></div><div id="wbbar"></div>';
  document.body.appendChild(o); document.body.classList.add('wbfs'); document.documentElement.style.overflow = 'hidden';
  wbFull = { o, surf: null, board: m, onClose };
  wbFull.surf = wbSurface(document.getElementById('wbc'), m.k, true); wbBar();
  return true;
}
function wbClose() {
  if (!wbFull) return;
  if (wbFull.onClose) wbFull.onClose();
  wbPopClose(); clearInterval(wbClock); if (wbFull.surf) wbFull.surf.destroy();
  const o = wbFull.o; o.classList.add('wbout'); setTimeout(() => o.remove(), 170);          // fade out instead of vanishing
  wbFull = null; wbPoN = ''; padDown = null; document.body.classList.remove('wbfs');
  document.documentElement.style.overflow = ''; render();
}
function wbQToggle() { wbQShow = !wbQShow; wbHead() }
/* question, choices, explanation and Prev / Next are copied from the page underneath, so they behave the same */
function wbHead() {
  const dock = document.getElementById('wbdock'), q = document.getElementById('wbq'), ch = document.getElementById('wbch'), qr = document.getElementById('wbqr'), part = sel => { const e = $.querySelector(sel); return e ? e.outerHTML : '' };
  document.getElementById('wbqb').textContent = wbQShow ? '▲ Hide question' : '▼ Show question';
  const y = dock.scrollTop;
  q.innerHTML = wbQShow ? part('.ql h3') + part('.ql .hint') : '';          // the question: one pill, bottom-left
  ch.innerHTML = wbQShow ? part('.ql .cg') : '';                              // the choices: separate floating pills above it
  { const e = wbQShow ? $.querySelector('.qr') : null; qr.innerHTML = e && (e.children.length || e.textContent.trim()) ? e.outerHTML : '' }   // an empty .qr left a stray blank pill above the question
  document.getElementById('wbnav').innerHTML = part('.qnav');
  dock.scrollTop = dock.dataset.k === padM.k ? y : dock.scrollHeight; dock.dataset.k = padM.k;      // a new question opens at the bottom, where the question pill is
}
function wbSync() {
  if (!wbFull) return;
  if (wbFull.board) { padM = wbFull.board; wbBar(); wbFull.surf.refresh(); return }   // standalone whiteboard: no question underneath
  if (!document.getElementById('pc')) { wbClose(); return }
  const k = padM.k; wbHead(); wbBar();
  if (!wbFull.surf || wbFull.surf.k !== k) {
    const old = document.getElementById('wbc'), c = old.cloneNode(false);
    if (wbFull.surf) wbFull.surf.destroy();
    old.replaceWith(c); padDown = null; wbFull.surf = wbSurface(c, k, true); wbBar();
  } else wbFull.surf.refresh();
}
addEventListener('resize', () => { if (wbFull && wbFull.surf) wbFull.surf.refresh() });

/* ---------- 7. Hotkeys -------------------------------------------------- */
/*  Ctrl+Z undo · Ctrl+Y / Ctrl+Shift+Z redo · hold E eraser · 1–4 colours
    Space+drag pan · Alt+←/→ previous / next question · Del removes the lasso selection · Esc closes */

function wbQNav(next) { const b = $.querySelectorAll('.qnav button'), t = b[next ? 1 : 0]; if (t && !t.disabled) t.click() }
const wbTyping = e => { const t = e.target; return !!document.getElementById('askbox') || t.isContentEditable || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || (t.tagName === 'INPUT' && !/^(range|checkbox|radio|button|file)$/.test(t.type)) };

addEventListener('keydown', e => {
  if (wbTyping(e)) return;
  const key = e.key, z = key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
  if (e.altKey && !mod && (key === 'ArrowLeft' || key === 'ArrowRight') && document.querySelector('.qnav')) { e.preventDefault(); wbQNav(key === 'ArrowRight'); return }
  if (!document.getElementById('pc') && !(wbFull && wbFull.board)) return;
  if (mod && (z === 'z' || z === 'y')) { e.preventDefault(); (z === 'y' || e.shiftKey ? padRedo : padUndo)(); return }
  if (mod || e.altKey) return;
  if (key === 'Escape') {
    if (document.getElementById('wbpop')) wbPopClose();
    else if (wbPoN) { wbPoN = ''; wbBar() }
    else if (wbActive() && wbActive().hasSel()) { wbActive().clearSel() }
    else wbClose();
    return;
  }
  if (z === 'p' && !e.repeat) { const i = WB_PENS.findIndex(q => q[0] === (wbIsInk(WB.tool) ? WB.tool : WB.penT)); wbTool(WB_PENS[(i + 1) % WB_PENS.length][0]); return }
  if (key === '[' || key === ']') { const kk = wbSizeKind(), v = WB.w[kk]; WB.w[kk] = Math.max(1, Math.min(60, +(v * (key === ']' ? 1.2 : 1 / 1.2) + (key === ']' ? .3 : -.3)).toFixed(1))); wbPref(); wbBar(); return }
  if (wbFull && wbFull.surf && (key === '=' || key === '+' || key === '-' || key === '_' || key === '0')) { e.preventDefault(); key === '0' ? wbFull.surf.fit() : wbFull.surf.zoomBy(key === '-' || key === '_' ? .8 : 1.25); return }
  if (z === 'f' && !e.repeat) { if (wbFull) wbClose(); else wbOpen(); return }
  if (z === 'e' && !e.repeat && !wbTmp) { wbTmp = WB.erMode === 'obj' ? 'obj' : 'er'; wbBar(); return }
  if (key === ' ') { if (wbFull || wbHover) { e.preventDefault(); if (!wbSpace) { wbSpace = true; wbCursor() } } return }
  if (key.length === 1 && key >= '1' && key <= '4') { wbColor(WB_COLORS[+key - 1]); return }
  if (key === 'Delete' || key === 'Backspace') { const s = wbActive(); if (s && s.delSel()) e.preventDefault() }
});
addEventListener('keyup', e => {
  if (e.key === ' ' && (wbFull || wbHover) && !wbTyping(e)) e.preventDefault();        // a focused button would otherwise "click" on Space-up
  if (e.key.toLowerCase() === 'e' && wbTmp) { wbTmp = null; wbBar() }
  if (e.key === ' ' && wbSpace) { wbSpace = false; wbCursor() }
});
addEventListener('blur', () => { if (wbTmp || wbSpace) { wbTmp = null; wbSpace = false; wbBar() } });

/* ---------- 8. Inline work area ------------------------------------------ */

const isCalc = t => /\d/.test(t || '') && /\b(calculate|compute|determine|find|solve|evaluate|estimate|how (much|many|long|far|fast|high|large)|what is the (value|total|amount|volume|pressure|temperature|power|area|force|resistance|current|voltage|speed|length))\b/i.test(t || '');
const padIsOpen = (k, m) => padQ[k] !== undefined ? padQ[k] : !!((padSt[k] && padSt[k].length) || (ui.padAuto !== false && isCalc(m && m.q)));

function padHtml(k, m) {
  if (ui.pad === false) return '';
  wbLoad(); wbEnsure(k); m.k = k; padM = m;
  const op = !!wbFull || padIsOpen(k, m);
  return `<div class="pad"><div class="row" style="align-items:center"><b style="flex:1">✏️ Work area${!op && padSt[k] && padSt[k].length ? ' · has notes' : ''}</b><button class="b" style="flex:none;width:auto;margin:0;padding:6px 12px" onclick="padTog()">${op ? 'Hide' : 'Show'}</button></div>` +
    (op ? `<canvas id="pc" data-k="${esc(k)}"></canvas><div class="wbgrip" id="wbgrip" tabindex="0" role="separator" aria-orientation="horizontal" aria-label="Drag to resize the work area" title="Drag to resize · double-tap to reset"><i></i></div><div class="pt" id="wbin">${wbInlineBar()}</div>` : '') + `</div>`;
}
function padInit() {
  const c = document.getElementById('pc'); padDown = null; wbHover = false;
  if (wbInline) wbInline.destroy(); wbInline = null;
  document.body.classList.toggle('padon', !!c);
  if (c) {
    const s = window.getSelection && window.getSelection(); if (s) s.removeAllRanges();
    wbInline = wbSurface(c, c.dataset.k, false); wbGrip(document.getElementById('wbgrip'), wbInline, c.dataset.k);
  }
  wbSync();
}
/* bottom drag-handle: resizes the inline paper (stored per question) */
function wbGrip(g, surf, k) {
  if (!g) return;
  const c = surf.c; let st = null, raf = 0;
  const set = h => { wbHts[k] = Math.round(Math.max(220, Math.min(2400, h))); if (!raf) raf = requestAnimationFrame(() => { raf = 0; surf.refresh() }) };
  g.onpointerdown = e => { e.preventDefault(); try { g.setPointerCapture(e.pointerId) } catch (_) { } padDown = { id: 'grip', type: 'grip' }; st = { y: e.clientY, h: surf.state().H, k: surf.state().OW / c.clientWidth }; g.classList.add('on') };
  g.onpointermove = e => { if (st) set(st.h + (e.clientY - st.y) * st.k) };
  g.onpointerup = g.onpointercancel = () => { if (!st) return; st = null; padDown = null; g.classList.remove('on'); wbMark(k, true); if (padLater) { padLater = false; setTimeout(draw, 0) } };
  g.ondblclick = () => { delete wbHts[k]; wbMark(k, true); surf.refresh() };
  g.onkeydown = e => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; e.preventDefault();
    set(surf.state().H + (e.key === 'ArrowDown' ? 1 : -1) * (e.shiftKey ? 160 : 40)); wbMark(k, true);
  };
}
document.addEventListener('selectstart', e => { const t = e.target, n = t && (t.nodeType === 1 ? t : t.parentElement); if (document.body.classList.contains('padon') && !(n && n.closest('input,textarea'))) e.preventDefault() });
function padTog() { const k = padM && padM.k; if (!k) return; padQ[k] = !padIsOpen(k, padM); render() }
async function padSave() {
  const m = padM; if (!m) return;
  const st = padSt[m.k] || [];
  if (!st.length && !confirm('The work area is blank. Save just the question?')) return;
  const e = { id: m.id, ts: Date.now(), setTitle: m.t, qn: m.n, q: m.q, ch: m.ch, ca: m.ca, a: m.a, img: st.length ? padImg(m.k) : '' };
  try { await nbPut(e); nbN = (await nbAll()).length; toast('📓 Saved to notebook') } catch (err) { alert('Couldn’t save to the notebook on this device.') }
}
