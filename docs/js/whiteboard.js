/* Standalone shared whiteboard: the quiz's full-screen paper (workarea.js), synced per user through Firestore.
   wb/{room}/obj/{uid} holds one person's strokes, wb/{room}/live/{uid} the stroke being drawn. */
(() => {
const css = document.createElement('style');
css.textContent = '#lbOpen{position:fixed;left:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:50;border:0;border-radius:99px;padding:10px 14px;background:var(--card);color:var(--fg);cursor:pointer;box-shadow:0 2px 8px #0004}body.wbfs #lbOpen{display:none}';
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
    closed = true; wbHook = null; clearTimeout(liveT); un.forEach(f => f()); wbRemoteDrop(k);
    if (USE_FB) fs.deleteDoc(ref('live')).catch(() => {});
  });
  if (!ok) return;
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
      const x = doc.data(); if (!x.s) return;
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
})();
