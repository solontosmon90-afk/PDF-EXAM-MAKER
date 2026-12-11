/* =====================================================================================================
   v51: one shared particle engine + the classic effects rebuilt on it (confetti, fireworks, coins, sparkles, hearts,
   emoji bursts / rain, flash, finger trail).

   Why: the old versions made one DOM element per piece with CSS transitions. That looked flat and cost more the more
   pieces you had. Now every piece is drawn on ONE transparent canvas by ONE requestAnimationFrame loop that removes
   itself when nothing is left, so it stays smooth even on weak phones:
     - pieces have real physics (gravity, air drag, flutter, bounce) and are drawn with glow / 3D flip / trails;
     - emoji are drawn from a small cache of pre-rendered sprites (no per-frame text layout);
     - a hard cap on live pieces (about half of that on weak phones) and nothing runs while the tab is hidden.
   100% client side: no network, no saved data. Loaded after fx.js and before app.js; app.js's confetti(), burst(),
   rain(), fireworks() and flash() are now thin wrappers around these functions.
   ===================================================================================================== */
const FXP = { dk: false, cv: null, g: null, ps: [], on: false, last: 0, W: 0, H: 0, d: 1 };
const FXP_MAX = fxLite ? 230 : 520;
const FXSPR = {}, FXGL = {};
const fxCols = [['#ef4444', '#b91c1c'], ['#f97316', '#c2410c'], ['#facc15', '#ca8a04'], ['#22c55e', '#15803d'], ['#06b6d4', '#0e7490'], ['#3b82f6', '#1d4ed8'], ['#a855f7', '#7e22ce'], ['#ec4899', '#be185d']];

function fxSpr(ch) {                                                                 // emoji pre-rendered once
  let c = FXSPR[ch]; if (c) return c;
  const s = fxLite ? 40 : 56; c = document.createElement('canvas'); c.width = c.height = s;
  const x = c.getContext('2d'); x.font = Math.round(s * .72) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, s / 2, s / 2 + s * .04);
  return FXSPR[ch] = c;
}
function fxGl(rgb) {                                                                 // soft round glow, cached per colour
  let c = FXGL[rgb]; if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(' + rgb + ',1)'); gr.addColorStop(.35, 'rgba(' + rgb + ',.5)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  return FXGL[rgb] = c;
}
function fxpSize() {
  const cv = FXP.cv; if (!cv) return;
  const W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, fxLite ? 1 : 1.5);
  FXP.W = W; FXP.H = H; FXP.d = d; cv.width = Math.round(W * d); cv.height = Math.round(H * d); FXP.g.setTransform(d, 0, 0, d, 0, 0);
}
function fxpTheme() {                                                                // dark page -> glowing additive light; light page -> solid saturated colour (additive white is invisible on white)
  try { const m = (getComputedStyle(document.body).backgroundColor || '').match(/[\d.]+/g); if (m && m.length >= 3 && !(m.length > 3 && +m[3] === 0)) FXP.dk = (.299 * m[0] + .587 * m[1] + .114 * m[2]) < 120; else { const v = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(), h = /^#([0-9a-f]{6})$/i.exec(v); FXP.dk = h ? (.299 * parseInt(h[1].slice(0, 2), 16) + .587 * parseInt(h[1].slice(2, 4), 16) + .114 * parseInt(h[1].slice(4), 16)) < 120 : false } } catch (e) { FXP.dk = false }
  return FXP.dk;
}
function fxpInit() {
  if (FXP.cv) return;
  const cv = document.createElement('canvas'); cv.className = 'fxp'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9';
  document.body.appendChild(cv); FXP.cv = cv; FXP.g = cv.getContext('2d'); fxpSize();
}
addEventListener('resize', fxpSize);
function fxpAdd(p) {
  if (document.hidden) return;
  p.t = p.t || 0; if (FXP.ps.length >= FXP_MAX) FXP.ps.splice(0, 8);               // never more than the cap: drop the oldest
  FXP.ps.push(p); fxpInit();
  if (!FXP.on) { FXP.on = true; FXP.last = 0; requestAnimationFrame(fxpLoop) }
}
function fxpStop() { if (FXP.cv) FXP.cv.remove(); FXP.cv = null; FXP.on = false; FXP.ps.length = 0 }

function fxpLoop(now) {
  if (!FXP.on) return;
  if (document.hidden) { fxpStop(); return }
  const g = FXP.g, W = FXP.W, H = FXP.H, dt = Math.min(.05, FXP.last ? (now - FXP.last) / 1000 : .016), ps = FXP.ps; FXP.last = now;
  g.clearRect(0, 0, W, H);
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i]; p.t += dt; if (p.t < 0) continue;
    const u = p.t / p.ttl; let a = 1;
    if (u >= 1) { if (p.k === 'rocket') fxpShell(p.x, p.y, p.hue, p.pat); ps.splice(i, 1); continue }
    switch (p.k) {
      case 'conf': {
        p.vy += p.g * dt; p.vx *= 1 - p.dr * dt; p.vy *= 1 - p.dr * .55 * dt; if (p.vy > p.tv) p.vy += (p.tv - p.vy) * Math.min(1, 6 * dt);
        p.x += (p.vx + Math.sin(p.t * p.sw + p.ph) * p.amp) * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.fl += p.vf * dt;
        if (p.y > H + 24) { ps.splice(i, 1); continue }
        a = u > .8 ? 1 - (u - .8) / .2 : 1; const cf = Math.cos(p.fl);
        g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(1, cf); g.globalAlpha = a; g.fillStyle = cf > 0 ? p.c1 : p.c2; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
        break;
      }
      case 'spark': {                                                               // firework spark: glowing streak
        p.vy += p.g * dt; p.vx *= 1 - p.dr * dt; p.vy *= 1 - p.dr * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        a = (1 - u) * (p.tw ? .55 + .45 * Math.sin(p.t * 38 + p.ph) : 1);
        g.globalCompositeOperation = FXP.dk ? 'lighter' : 'source-over'; g.globalAlpha = Math.max(0, a); g.strokeStyle = p.col; g.lineWidth = p.sz * (FXP.dk ? 1 : 1.55) * (1 - u * .5); g.lineCap = 'round';
        g.beginPath(); g.moveTo(p.x - p.vx * .04, p.y - p.vy * .04); g.lineTo(p.x, p.y); g.stroke(); g.globalCompositeOperation = 'source-over';
        break;
      }
      case 'rocket': {                                                              // climbs, leaves a trail, then explodes
        const e = Math.min(1, p.t / p.ttl), k = 1 - (1 - e) * (1 - e); p.x = p.sx + (p.tx - p.sx) * k; p.y = p.sy + (p.ty - p.sy) * k;
        if (Math.random() < .8) ps.push({ k: 'spark', x: p.x, y: p.y, vx: shRnd(-18, 18), vy: shRnd(10, 50), g: 60, dr: 1.6, col: FXP.dk ? '#ffd9a0' : '#f97316', sz: 2, ttl: .45, t: 0, ph: 0 });
        g.globalCompositeOperation = FXP.dk ? 'lighter' : 'source-over'; g.drawImage(fxGl('255,230,170'), p.x - 9, p.y - 9, 18, 18); g.globalCompositeOperation = 'source-over';
        continue;
      }
      case 'glow': {                                                                // soft flash
        const r = p.r0 + (p.r1 - p.r0) * u; g.globalCompositeOperation = FXP.dk ? 'lighter' : 'source-over'; g.globalAlpha = (1 - u) * (p.al || 1); g.drawImage(fxGl(p.rgb), p.x - r, p.y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over';
        break;
      }
      case 'star': {                                                                // four-point twinkling star
        p.vx *= 1 - p.dr * dt; p.vy = p.vy * (1 - p.dr * dt) + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        const tw = .75 + .25 * Math.sin(p.t * 20 + p.ph), s = p.sz * (u < .2 ? u / .2 : 1 - (u - .2) * .6) * tw; a = u > .7 ? 1 - (u - .7) / .3 : 1;
        g.globalCompositeOperation = FXP.dk ? 'lighter' : 'source-over'; g.globalAlpha = a * .8; g.drawImage(fxGl(p.rgb), p.x - s * 1.6, p.y - s * 1.6, s * 3.2, s * 3.2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a;
        g.fillStyle = FXP.dk ? '#fff' : 'rgb(' + p.rgb + ')'; g.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? s * .26 : s, an = j * .7854 + p.rot; g.lineTo(p.x + Math.cos(an) * r, p.y + Math.sin(an) * r) } g.closePath(); g.fill();
        break;
      }
      case 'coin': {
        p.vy += p.g * dt; p.vx *= 1 - .4 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.fl += p.vf * dt;
        if (p.y > H - p.sz && p.vy > 0) { if (p.bn < 1) { p.bn++; p.vy *= -.42; p.vx *= .6; p.y = H - p.sz; for (let j = 0; j < 3; j++) ps.push({ k: 'star', x: p.x, y: p.y, vx: shRnd(-90, 90), vy: shRnd(-140, -40), g: 300, dr: 1, sz: shRnd(3, 6), rot: 0, vr: 4, rgb: '255,220,90', ttl: .5, t: 0, ph: j }) } else { p.vy = 0; p.g = 0 } }
        a = u > .8 ? 1 - (u - .8) / .2 : 1; const w = Math.max(.14, Math.abs(Math.cos(p.fl))) * p.sz;
        g.globalAlpha = a; g.fillStyle = '#b45309'; g.beginPath(); g.ellipse(p.x, p.y, w, p.sz, 0, 0, 7); g.fill();
        g.fillStyle = '#fbbf24'; g.beginPath(); g.ellipse(p.x, p.y, w * .82, p.sz * .82, 0, 0, 7); g.fill();
        g.fillStyle = '#fde68a'; g.beginPath(); g.ellipse(p.x - w * .12, p.y - p.sz * .1, w * .45, p.sz * .5, 0, 0, 7); g.fill();
        if (Math.cos(p.fl) > .85) { g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(p.x - w * .6, p.y - p.sz * .65, w * .3, p.sz * 1.1) }
        break;
      }
      case 'heart': {
        p.vy += p.g * dt; p.x += (p.vx + Math.sin(p.t * p.sw + p.ph) * p.amp) * dt; p.y += p.vy * dt; p.vx *= 1 - .8 * dt;
        const s = p.sz * (u < .15 ? u / .15 * 1.15 : 1.15 - Math.min(.25, (u - .15) * .3)); a = u > .65 ? 1 - (u - .65) / .35 : 1;
        g.globalAlpha = a * .55; g.drawImage(fxGl(p.rgb), p.x - s * 1.7, p.y - s * 1.7, s * 3.4, s * 3.4); g.globalAlpha = a;
        g.save(); g.translate(p.x, p.y); g.rotate(Math.sin(p.t * 3 + p.ph) * .25); g.fillStyle = p.col; g.beginPath(); g.moveTo(0, s * .42); g.bezierCurveTo(-s * 1.05, -s * .1, -s * .55, -s * .95, 0, -s * .38); g.bezierCurveTo(s * .55, -s * .95, s * 1.05, -s * .1, 0, s * .42); g.fill();
        g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-s * .38, -s * .28, s * .17, s * .1, -.6, 0, 7); g.fill(); g.restore();
        break;
      }
      case 'emoji': {
        p.vy += p.g * dt; p.vx *= 1 - p.dr * dt; p.vy *= 1 - p.dr * dt; p.x += (p.vx + (p.amp ? Math.sin(p.t * p.sw + p.ph) * p.amp : 0)) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        const s = p.sz * (u < .12 ? .4 + u / .12 * .75 : 1.15 - (u - .12) * .5); a = u > .6 ? 1 - (u - .6) / .4 : 1;
        if (p.y > H + 30) { ps.splice(i, 1); continue }
        g.globalAlpha = a; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.drawImage(p.spr, -s / 2, -s / 2, s, s); g.restore();
        break;
      }
      case 'ring': {
        const r = p.r0 + (p.r1 - p.r0) * (1 - (1 - u) * (1 - u)); g.globalAlpha = (1 - u) * .9; g.strokeStyle = p.col; g.lineWidth = Math.max(.8, p.lw * (1 - u)); g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.stroke();
        break;
      }
    }
  }
  g.globalAlpha = 1;
  if (ps.length) requestAnimationFrame(fxpLoop); else fxpStop();
}

/* ---- confetti: two corner cannons pop, plus a paper shower from the top ---- */
function fxpConfetti() { fxpTheme();
  const W = innerWidth, H = innerHeight, n = fxN(46), shower = fxN(50);
  const piece = (x, y, vx, vy, big) => { const c = fxCols[Math.random() * fxCols.length | 0], rib = Math.random() < .18; fxpAdd({ k: 'conf', x, y, vx, vy, g: 620, dr: 1.9, tv: shRnd(120, 210), sw: shRnd(3, 7), ph: Math.random() * 6, amp: shRnd(20, 70), w: rib ? shRnd(3, 4.5) : shRnd(6, 11), h: rib ? shRnd(16, 26) : shRnd(4, 8) * (big ? 1.2 : 1), rot: Math.random() * 6, vr: shRnd(-9, 9), fl: Math.random() * 6, vf: shRnd(6, 14), c1: c[0], c2: c[1], ttl: shRnd(2.6, 3.6) }) };
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? W * .02 : W * .98, y0 = H * 1.01;
    for (let i = 0; i < n; i++) { const an = -Math.PI / 2 - side * shRnd(.15, .65), v = shRnd(520, 1050); piece(x0, y0, Math.cos(an) * v, Math.sin(an) * v, true) }
    fxpAdd({ k: 'glow', x: x0, y: y0 - 20, rgb: '255,235,170', r0: 20, r1: 110, ttl: .3, t: 0 });
  }
  for (let i = 0; i < shower; i++) { fxpAdd({ k: 'conf', x: shRnd(0, W), y: shRnd(-60, -10), vx: shRnd(-30, 30), vy: shRnd(40, 140), g: 300, dr: 1.4, tv: shRnd(110, 190), sw: shRnd(3, 7), ph: Math.random() * 6, amp: shRnd(25, 60), w: shRnd(6, 10), h: shRnd(4, 7), rot: Math.random() * 6, vr: shRnd(-8, 8), fl: Math.random() * 6, vf: shRnd(6, 13), c1: fxCols[i % 8][0], c2: fxCols[i % 8][1], ttl: shRnd(2.8, 3.8), t: -shRnd(0, .7) }) }
}

/* ---- fireworks: rockets climb with a spark trail, then burst as peony / ring / willow with a flash ---- */
function fxpShell(x, y, hue, pat) {
  const n = fxLite ? 34 : 62, W = innerWidth;
  fxpAdd({ k: 'glow', x, y, rgb: '255,236,190', r0: 14, r1: 170, ttl: .4, al: .9, t: 0 });
  for (let i = 0; i < n; i++) {
    const a = pat === 'ring' ? i / n * 6.283 : Math.random() * 6.283, v = pat === 'ring' ? 230 : pat === 'willow' ? shRnd(70, 190) : shRnd(70, 270) * Math.sqrt(Math.random() * .6 + .4);
    const h = pat === 'multi' ? (hue + i * 11) % 360 : (hue + shRnd(-12, 12) + 360) % 360, l = FXP.dk ? shRnd(58, 74) : shRnd(46, 58);
    fxpAdd({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: pat === 'willow' ? 150 : 95, dr: pat === 'willow' ? 1.5 : 1.15, col: pat === 'willow' ? 'hsl(36,100%,' + (FXP.dk ? l : 46) + '%)' : 'hsl(' + h + ',100%,' + l + '%)', sz: shRnd(1.8, 3), ttl: pat === 'willow' ? shRnd(1.4, 2.2) : shRnd(.9, 1.5), tw: Math.random() < .5, ph: Math.random() * 6 });
  }
  if (pat !== 'ring') for (let i = 0; i < fxN(8); i++) fxpAdd({ k: 'spark', x, y, vx: shRnd(-60, 60), vy: shRnd(-60, 60), g: 80, dr: 1.2, col: FXP.dk ? '#fff' : '#f59e0b', sz: 2.4, ttl: shRnd(.5, .9), tw: true, ph: i, t: -shRnd(.5, 1) });   // crackle
}
function fxpFireworks() { fxpTheme();
  const W = innerWidth, H = innerHeight, pats = ['peony', 'ring', 'willow', 'multi'], n = fxLite ? 3 : 4;
  for (let k = 0; k < n; k++) {
    const x = W * shRnd(.18, .82);
    fxpAdd({ k: 'rocket', sx: x + shRnd(-30, 30), sy: H + 10, tx: x, ty: H * shRnd(.16, .42), ttl: shRnd(.55, .8), hue: Math.random() * 360 | 0, pat: pats[(Math.random() * 4 | 0)], t: -k * .26 });
  }
}

/* ---- coin shower: spinning gold coins, one bounce off the floor, glints ---- */
function fxpCoins(n) {
  const W = innerWidth; n = fxN(n || 26);
  for (let i = 0; i < n; i++) fxpAdd({ k: 'coin', x: shRnd(10, W - 10), y: shRnd(-80, -12), vx: shRnd(-40, 40), vy: shRnd(40, 180), g: 900, sz: shRnd(9, 15), fl: Math.random() * 6, vf: shRnd(7, 13), bn: 0, ttl: shRnd(2.1, 2.9), t: -shRnd(0, .8) });
}

/* ---- sparkles: twinkling stars + a soft ring around a point ---- */
function fxpSparkle(x, y) { fxpTheme();
  const cols = FXP.dk ? ['255,240,160', '255,200,230', '170,230,255', '255,255,255'] : ['255,190,40', '255,110,180', '40,170,255', '170,100,255'];
  fxpAdd({ k: 'glow', x, y, rgb: '255,240,180', r0: 10, r1: 70, ttl: .35, t: 0 });
  fxpAdd({ k: 'ring', x, y, r0: 6, r1: 62, lw: 3, col: FXP.dk ? 'rgba(255,240,170,1)' : 'rgba(255,170,30,1)', ttl: .55, t: 0 });
  for (let i = 0; i < fxN(9); i++) { const a = i / 9 * 6.283 + Math.random() * .4, v = shRnd(80, 210); fxpAdd({ k: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 90, dr: 2.2, sz: shRnd(5, 11), rot: Math.random() * 3, vr: shRnd(-3, 3), rgb: cols[i % 4], ttl: shRnd(.7, 1.1), ph: Math.random() * 6, t: 0 }) }
  for (let i = 0; i < fxN(10); i++) { const a = Math.random() * 6.283, v = shRnd(60, 230); fxpAdd({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 120, dr: 2, col: FXP.dk ? '#fff7c2' : '#f59e0b', sz: 1.8, ttl: shRnd(.4, .8), tw: true, ph: i }) }
}

/* ---- hearts: glossy hearts float up with a sway ---- */
function fxpHearts(x, y) {
  const cols = [['#fb7185', '251,113,133'], ['#f43f5e', '244,63,94'], ['#f9a8d4', '249,168,212'], ['#e879f9', '232,121,249']];
  for (let i = 0; i < fxN(13); i++) { const c = cols[i % 4]; fxpAdd({ k: 'heart', x: x + shRnd(-24, 24), y: y + shRnd(-8, 12), vx: shRnd(-40, 40), vy: shRnd(-190, -80), g: -30, sw: shRnd(3, 6), ph: Math.random() * 6, amp: shRnd(14, 40), sz: shRnd(9, 17), col: c[0], rgb: c[1], ttl: shRnd(1.3, 2), t: -shRnd(0, .25) }) }
  fxpSparkleMini(x, y);
}
function fxpSparkleMini(x, y) { for (let i = 0; i < fxN(5); i++) fxpAdd({ k: 'star', x: x + shRnd(-30, 30), y: y + shRnd(-20, 10), vx: shRnd(-30, 30), vy: shRnd(-80, -20), g: 0, dr: 1, sz: shRnd(3, 6), rot: 0, vr: 3, rgb: FXP.dk ? '255,255,255' : '255,120,190', ttl: shRnd(.6, 1), ph: i, t: -shRnd(0, .3) }) }

/* ---- emoji burst / rain: same call signatures the app already uses ---- */
function fxpBurst(x, y, ch, n, dist) { fxpTheme();
  n = fxN(n || 10); dist = dist || 70;
  fxpAdd({ k: 'ring', x, y, r0: 4, r1: dist * .9, lw: 3, col: FXP.dk ? 'rgba(255,255,255,.8)' : 'rgba(255,160,40,.85)', ttl: .45, t: 0 });
  for (let k = 0; k < n; k++) {
    const a = Math.PI * 2 * k / n + Math.random() * .5, v = dist * shRnd(2.2, 4.2);
    fxpAdd({ k: 'emoji', spr: fxSpr(ch[k % ch.length]), x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, g: 220, dr: 2.6, rot: Math.random() * 6, vr: shRnd(-5, 5), sz: shRnd(18, 30), ttl: shRnd(.8, 1.15), t: 0 });
  }
}
function fxpRain(ch, n) {
  const W = innerWidth; n = fxN(n || 18);
  for (let k = 0; k < n; k++) fxpAdd({ k: 'emoji', spr: fxSpr(ch), x: shRnd(10, W - 10), y: shRnd(-70, -10), vx: shRnd(-20, 20), vy: shRnd(120, 320), g: 500, dr: .4, sw: shRnd(2, 5), ph: Math.random() * 6, amp: shRnd(10, 36), rot: Math.random() * 6, vr: shRnd(-5, 5), sz: shRnd(20, 34), ttl: shRnd(1.5, 2.1), t: -shRnd(0, .6) });
}

/* ---- flash: edge glow that pulses twice, plus a ring where you tapped ---- */
function fxpFlash(ok) {
  if (document.hidden) return;
  const col = ok ? '34,197,94' : '239,68,68', e = document.createElement('div');
  e.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:8;opacity:0;box-shadow:inset 0 0 110px 14px rgba(' + col + ',.6),inset 0 0 30px 2px rgba(' + col + ',.45)';
  document.body.appendChild(e);
  const a = e.animate([{ opacity: 0 }, { opacity: 1, offset: .18 }, { opacity: .35, offset: .4 }, { opacity: .85, offset: .55 }, { opacity: 0 }], { duration: ok ? 760 : 560, easing: 'ease-out' }); a.onfinish = () => e.remove();
  try { if (typeof lastTap !== 'undefined') fxpAdd({ k: 'ring', x: lastTap.x, y: lastTap.y, r0: 8, r1: ok ? 90 : 60, lw: 4, col: 'rgba(' + col + ',1)', ttl: .5, t: 0 }) } catch (x) { }
}

/* ---- finger trail: a couple of glints per move, drawn on the shared canvas ---- */
let fxTrT = 0;
function fxpTrail(x, y) { fxpTheme();
  const n = performance.now(); if (n - fxTrT < 38) return; fxTrT = n;
  const rgb = (FXP.dk ? [[255, 240, 170], [255, 190, 230], [170, 230, 255], [200, 255, 200]] : [[255, 190, 40], [255, 110, 180], [40, 170, 255], [60, 200, 120]])[Math.random() * 4 | 0].join(',');
  fxpAdd({ k: 'star', x: x + shRnd(-4, 4), y: y + shRnd(-4, 4), vx: shRnd(-24, 24), vy: shRnd(8, 40), g: 60, dr: 1.4, sz: shRnd(4, 9), rot: Math.random() * 3, vr: shRnd(-4, 4), rgb, ttl: shRnd(.5, .85), ph: Math.random() * 6, t: 0 });
}
