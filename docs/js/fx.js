/* =====================================================================================================
   v50: more creative effects (Store -> Effects)

   Loaded AFTER shop.js and BEFORE app.js. It only adds to what shop.js already exposes (SHOP_EXTRA, SHFX, SH_ANS,
   SHOP_AMB), so removing it is: delete this file + css/fx.css + their <script>/<link>/SHELL lines.

   100% client side. Nothing here touches the network, Firebase, localStorage or the saved progress: every effect is
   a short-lived animation on the player's own device that removes itself. To keep it light:
     - transform / opacity only (Web Animations API, runs on the compositor), canvas only for the two big flyers;
     - one "button takeover" effect and one canvas effect at a time (a second one is simply skipped);
     - nothing plays while the tab is hidden, and "reduce motion" gets a tiny emoji burst instead;
     - weak phones (<= 4 cores / <= 2 GB / data saver) automatically get about half the particles;
     - tapping anywhere ends a button takeover at once, so it never gets in the way of the quiz.
   ===================================================================================================== */

/* ---- store entries ---- */
SHOP_EXTRA.push(
  ['e:abduct', 'Effect: a UFO sucks up every button, explodes, and they all fly back', 360],
  ['e:phoenixfly', 'Effect: a blazing phoenix flaps across the screen and bursts into flames', 320],
  ['e:dragonroar', 'Effect: a giant dragon rises, glares, roars fire and shakes the screen', 300],
  ['e:snap', 'Effect: every button turns to dust, then pulls itself back together', 280],
  ['e:zerog', 'Effect: gravity switches off, buttons float away, then crash back down', 260],
  ['e:disco', 'Effect: a disco ball drops, lights sweep and all the buttons dance', 240],
  ['e:quake', 'Effect: the screen cracks and the cracks fill with glowing gold', 240],
  ['e:santa', 'Effect: Santa zooms past dropping presents', 200],
  ['e:blackhole', 'Effect: a black hole swallows the wrong button and spits it back out', 220],
  ['e:meteor', 'Effect: a meteor crashes into the wrong button', 180],
  ['e:bats', 'Background: bats flutter across', 160],
  ['e:ufos', 'Background: little UFOs cruise by', 180]
);
Object.assign(SHFX, {
  abduct: ['UFO abduction', '🛸'], phoenixfly: ['Phoenix flight', '🦅'], dragonroar: ['Dragon roar', '🐲'], snap: ['Dust snap', '💨'],
  zerog: ['Zero gravity', '🛰️'], disco: ['Disco party', '🕺'], quake: ['Golden cracks', '🏺'], santa: ['Santa drop', '🎅'],
  blackhole: ['Black hole', '🕳️'], meteor: ['Meteor crash', '☄️'], bats: ['Bats', '🦇'], ufos: ['UFOs', '🛸']
});
Object.assign(SHOP_AMB, { bats: ['🦇', 8, 'ambdrift linear', '', 18, 30, .55], ufos: ['🛸', 5, 'ambdrift linear', '', 22, 38, .75] });

/* ---- shared state and helpers ---- */
const FXS = { take: false, anims: [], nodes: [], timers: [], cv: 0 };
const fxLite = (() => { try { return !!((navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.connection && navigator.connection.saveData)) } catch (e) { return false } })();
const fxN = n => fxLite ? Math.max(2, Math.ceil(n * .55)) : n;               // particle counts shrink on weak devices
const fxMk = (cls, css, html, parent) => { const e = document.createElement('i'); e.className = cls; if (css) e.style.cssText = css; if (html) e.innerHTML = html; if (parent) parent.appendChild(e); return e };
const fxEase = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
const fxSafe = f => (x, y) => { try { f(x, y) } catch (e) { fxEnd() } };
const fxAnim = (el, frames, opt) => { const a = el.animate(frames, Object.assign({ fill: 'both' }, opt)); FXS.anims.push(a); return a };   // 'both': pieces stay hidden/finished instead of snapping back to their base style
const fxShake = () => { try { $.classList.remove('shk', 'vin'); void $.offsetWidth; $.classList.add('shk') } catch (e) { } };
const fxTimer = (fn, ms) => { const t = setTimeout(fn, ms); FXS.timers.push(t); return t };
const fxBox = () => { const b = document.createElement('div'); b.className = 'fxk'; document.body.appendChild(b); FXS.nodes.push(b); return b };

/* every visible button on screen, nearest the middle first (clipped containers are the only thing that can hide a flight) */
function fxBtns(max) {
  const vw = innerWidth, vh = innerHeight, out = [];
  document.querySelectorAll('button, .b, [role="button"]').forEach(el => {
    if (el.closest('.fxk,.hxa')) return;
    const r = el.getBoundingClientRect();
    if (r.width < 16 || r.height < 12 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return;
    if (r.width > vw * .97 && r.height > vh * .5) return;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity < .15) return;
    out.push({ el, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height });
  });
  const list = out.filter(a => !out.some(b => b !== a && b.el.contains(a.el)));
  list.sort((a, b) => Math.hypot(a.x - vw / 2, a.y - vh / 2) - Math.hypot(b.x - vw / 2, b.y - vh / 2));
  return list.slice(0, max || 36);
}
/* The app re-renders right after an answer, so wait a moment and animate the NEW buttons. One takeover at a time. */
function fxTake(total, setup) {
  if (document.hidden || FXS.take) return;
  FXS.take = true;
  fxTimer(() => {
    const list = fxBtns(fxLite ? 24 : 36);
    if (!list.length) { fxEnd(); return }
    try { setup(list, fxBox()) } catch (e) { fxEnd(); return }
    fxTimer(fxEnd, total);
  }, 70);
}
function fxEnd() {
  FXS.timers.forEach(clearTimeout); FXS.timers = [];
  FXS.anims.forEach(a => { try { a.cancel() } catch (e) { } }); FXS.anims = [];
  FXS.nodes.forEach(n => n.remove()); FXS.nodes = [];
  FXS.take = false;
}
addEventListener('click', () => { if (FXS.take) fxEnd() }, true);                 // a tap anywhere finishes a takeover instantly

/* debris / sparks flying out of a point with gravity (one element each, WAAPI) */
function fxDebris(x, y, n, o) {
  o = o || {};
  for (let i = 0; i < fxN(n); i++) {
    const a = Math.random() * 6.283, v = shRnd(o.v0 || 120, o.v1 || 340), sz = shRnd(o.s0 || 5, o.s1 || 11), T = shRnd(.7, 1.3), fr = [];
    const col = (o.cols || ['#fde047', '#fb923c', '#e5e7eb', '#9ca3af'])[i % (o.cols || [1, 2, 3, 4]).length];
    for (let k = 0; k <= 6; k++) { const t = T * k / 6; fr.push({ transform: 'translate(' + (Math.cos(a) * v * t) + 'px,' + (Math.sin(a) * v * t + 700 * t * t) + 'px) rotate(' + (t * 720) + 'deg)', opacity: k > 4 ? 1 - (k - 4) / 2 : 1 }) }
    shDot('left:' + x + 'px;top:' + y + 'px;width:' + sz + 'px;height:' + (sz * shRnd(.6, 1.4)) + 'px;background:' + col + ';border-radius:' + (o.round ? '50%' : '2px'), T * 1000, fr, { easing: 'linear' });
  }
}
function fxRing(x, y, col, size, ms, delay) {
  shDot('left:' + x + 'px;top:' + y + 'px;width:' + size + 'px;height:' + size + 'px;margin:' + (-size / 2) + 'px 0 0 ' + (-size / 2) + 'px;border-radius:50%;border:4px solid ' + col + ';box-shadow:0 0 18px ' + col, ms,
    [{ transform: 'scale(.1)', opacity: .95 }, { transform: 'scale(1)', opacity: 0 }], { delay: delay || 0, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'backwards' });
}
function fxFlash(x, y, col, ms) {
  shDot('inset:0;background:radial-gradient(circle at ' + x + 'px ' + y + 'px,' + (col || 'rgba(255,255,255,.95)') + ',rgba(255,255,255,0) 60%)', ms || 520, [{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 0 }]);
}

/* ===== 1. UFO abduction: the UFO hovers, sucks every button up the beam, overloads, explodes, and they all fly back ===== */
let fxUid = 0;
function fxUfoSvg() {
  const id = ++fxUid;
  return '<svg viewBox="0 0 120 64" width="120" height="64"><defs><radialGradient id="fd' + id + '" cx="40%" cy="30%"><stop offset="0" stop-color="#ecfeff"/><stop offset=".55" stop-color="#7dd3fc" stop-opacity=".92"/><stop offset="1" stop-color="#0369a1" stop-opacity=".92"/></radialGradient>' +
    '<linearGradient id="fb' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f4f6"/><stop offset=".5" stop-color="#9ca3af"/><stop offset="1" stop-color="#4b5563"/></linearGradient></defs>' +
    '<ellipse cx="60" cy="25" rx="23" ry="21" fill="url(#fd' + id + ')"/><circle cx="60" cy="24" r="8" fill="#86efac"/><circle cx="56.4" cy="23" r="2" fill="#111"/><circle cx="63.6" cy="23" r="2" fill="#111"/>' +
    '<ellipse cx="60" cy="41" rx="58" ry="17" fill="url(#fb' + id + ')"/><ellipse cx="60" cy="36" rx="46" ry="6" fill="#fff" opacity=".35"/>' +
    [14, 32, 50, 70, 88, 106].map((x, i) => '<circle class="fxl" style="animation-delay:' + (i * .12) + 's" cx="' + x + '" cy="' + (44 + (i % 2 ? 1 : 0) - Math.abs(x - 60) / 22) + '" r="3.4" fill="#fde047"/>').join('') + '</svg>';
}
function fxAbduct() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .2, ['🛸', '✨'], 5, 60); return }
  fxTake(3800, (list, box) => {
    const W = innerWidth, H = innerHeight, cx = W * shRnd(.38, .62), cy = Math.max(70, H * .15), dir = Math.random() < .5 ? 1 : -1;
    const ufo = fxMk('fxu', 'left:' + (cx - 60) + 'px;top:' + (cy - 36) + 'px', '<div class="fxub">' + fxUfoSvg() + '</div>', box), ub = ufo.firstChild;
    fxAnim(ufo, [{ transform: 'translate(' + (dir * (W * .6 + 140)) + 'px,-70px) rotate(' + (dir * 14) + 'deg)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'translate(' + (-dir * 14) + 'px,6px) rotate(' + (-dir * 5) + 'deg)', offset: .8 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'ease-out', fill: 'both' });
    fxAnim(ub, [{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }], { duration: 900, iterations: 2, delay: 650 });
    /* beam + rings rising up it */
    const bh = Math.round(H - cy - 20), beam = fxMk('fxbeam', 'left:' + (cx - 130) + 'px;top:' + (cy + 8) + 'px;width:260px;height:' + bh + 'px', '', box);
    fxAnim(beam, [{ opacity: 0, transform: 'scaleY(.05)' }, { opacity: 1, transform: 'scaleY(1)' }], { duration: 380, delay: 520, fill: 'both', easing: 'ease-out' });
    fxAnim(beam, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 2250, fill: 'forwards' });
    for (let i = 0; i < 4; i++) {
      const rg = fxMk('fxring', 'left:' + (cx - 80) + 'px;top:' + (cy + 20) + 'px', '', box);
      fxAnim(rg, [{ transform: 'translateY(' + (bh * .95) + 'px) scaleX(1.5)', opacity: 0 }, { opacity: .85, offset: .2 }, { transform: 'translateY(0) scaleX(.3)', opacity: 0 }], { duration: 760, delay: 800 + i * 280, easing: 'ease-in', fill: 'both' });
    }
    /* the pull: each button swirls up into the saucer, nearest first */
    const bs = list.map(b => Object.assign(b, { d: Math.hypot(b.x - cx, b.y - cy) })).sort((a, b) => a.d - b.d), BOOM = 2300;
    const gap = Math.min(40, 780 / bs.length), gap2 = Math.min(26, 460 / bs.length);
    bs.forEach((b, i) => {
      const dx = cx - b.x, dy = cy + 6 - b.y, nl = Math.hypot(dx, dy) || 1, sw = shRnd(40, 100) * (Math.random() < .5 ? -1 : 1), spin = shRnd(420, 900) * (Math.random() < .5 ? -1 : 1);
      const mx = dx * .5 - dy / nl * sw, my = dy * .5 + dx / nl * sw;
      fxAnim(b.el, [{ transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + mx + 'px,' + my + 'px) scale(.72) rotate(' + (spin * .5) + 'deg)', opacity: 1, offset: .55 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.04) rotate(' + spin + 'deg)', opacity: 0 }],
        { duration: 760, delay: 800 + i * gap, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' });
      fxAnim(b.el, [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.04) rotate(' + (-spin) + 'deg)', opacity: 0 }, { opacity: 1, offset: .12 }, { transform: 'translate(0,0) scale(1.14) rotate(7deg)', opacity: 1, offset: .74 }, { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 }],
        { duration: 850, delay: BOOM + 80 + i * gap2, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'forwards' });
    });
    /* the saucer fills up, overloads... */
    fxAnim(ub, [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }], { duration: 1500, delay: 900, easing: 'ease-in', fill: 'forwards' });
    fxAnim(ub, [{ transform: 'translate(0,0) scale(1.18)', filter: 'none' }, { transform: 'translate(-4px,2px) scale(1.2)', filter: 'brightness(1.5) sepia(1) saturate(6) hue-rotate(-25deg)' }, { transform: 'translate(4px,-2px) scale(1.22)', filter: 'brightness(1.1)' }, { transform: 'translate(-3px,-3px) scale(1.25)', filter: 'brightness(1.7) sepia(1) saturate(7) hue-rotate(-30deg)' }, { transform: 'translate(3px,3px) scale(1.3)', filter: 'brightness(2)' }],
      { duration: 460, delay: BOOM - 460, iterations: 1, easing: 'steps(1)', fill: 'forwards' });
    /* ...and goes BOOM */
    fxTimer(() => {
      ufo.style.visibility = 'hidden';
      fxFlash(cx, cy, 'rgba(255,255,255,.98)', 620);
      fxRing(cx, cy, '#fde047', 90, 900); fxRing(cx, cy, '#fb923c', 90, 1100, 90); fxRing(cx, cy, '#ffffff', 90, 800, 40);
      fxDebris(cx, cy, 18, { v0: 160, v1: 420, cols: ['#fde047', '#fb923c', '#e5e7eb', '#7dd3fc', '#86efac'] });
      burst(cx, cy, ['💥', '✨', '⭐'], 10, 140); fxShake();
    }, BOOM);
  });
}

/* ===== 2. zero gravity: buttons float off and drift, then drop back with a bounce ===== */
function fxZeroG() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .4, ['🛰️', '✨'], 5, 60); return }
  fxTake(3600, (list, box) => {
    const W = innerWidth, H = innerHeight;
    const dim = fxMk('', 'position:fixed;inset:0;background:radial-gradient(circle at 50% 40%,rgba(30,27,75,0) 20%,rgba(15,10,50,.42));pointer-events:none;z-index:8', '', box);
    fxAnim(dim, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .62 }, { opacity: 0 }], { duration: 3000 });
    for (let i = 0; i < fxN(14); i++) {
      const s = fxMk('fxst', 'left:' + shRnd(0, W) + 'px;top:' + shRnd(0, H) + 'px;font-size:' + shRnd(8, 18) + 'px', '✦', box);
      fxAnim(s, [{ opacity: 0, transform: 'translateY(0)' }, { opacity: .9, offset: .3 }, { opacity: 0, transform: 'translateY(-60px)' }], { duration: shRnd(1500, 2600), delay: shRnd(0, 900) });
    }
    const sat = fxMk('fxst', 'left:0;top:0;font-size:34px', '🛰️', box), sy = H * shRnd(.15, .4);
    fxAnim(sat, [{ transform: 'translate(-60px,' + sy + 'px) rotate(-20deg)' }, { transform: 'translate(' + (W + 60) + 'px,' + (sy + 70) + 'px) rotate(30deg)' }], { duration: 3000, easing: 'linear' });
    list.forEach((b, i) => {
      const up = shRnd(60, 170), dx = shRnd(-46, 46), rot = shRnd(-40, 40), j = (Math.random() < .5 ? -1 : 1) * shRnd(8, 20);
      fxAnim(b.el, [
        { transform: 'translate(0,0) rotate(0deg) scale(1)' },
        { transform: 'translate(' + dx + 'px,' + (-up) + 'px) rotate(' + rot + 'deg) scale(1.05)', offset: .2, easing: 'ease-out' },
        { transform: 'translate(' + (dx + j) + 'px,' + (-up - 14) + 'px) rotate(' + (rot * 1.3) + 'deg) scale(1.05)', offset: .4, easing: 'ease-in-out' },
        { transform: 'translate(' + (dx - j) + 'px,' + (-up + 8) + 'px) rotate(' + (rot * .8) + 'deg) scale(1.05)', offset: .6, easing: 'cubic-bezier(.55,0,1,.55)' },
        { transform: 'translate(0,0) rotate(0deg) scale(1.04,.96)', offset: .78 },
        { transform: 'translate(0,0) rotate(0deg) scale(1.1,.86)', offset: .81 },
        { transform: 'translate(0,-16px) rotate(0deg) scale(.97,1.04)', offset: .88, easing: 'ease-in' },
        { transform: 'translate(0,0) scale(1.04,.96)', offset: .94 },
        { transform: 'translate(0,0) scale(1)' }
      ], { duration: 2800, delay: i * 22, easing: 'ease-in-out', fill: 'none' });
    });
  });
}

/* ===== 3. disco party ===== */
function fxDisco() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .3, ['🕺', '✨', '🎶'], 6, 70); return }
  fxTake(3300, (list, box) => {
    const W = innerWidth, H = innerHeight, cx = W / 2, hues = [320, 190, 55, 270, 130];
    const wash = fxMk('', 'position:fixed;inset:0;pointer-events:none;z-index:8;background:linear-gradient(120deg,#f0f,#0ff,#ff0,#f0f)', '', box);
    fxAnim(wash, [{ opacity: 0 }, { opacity: .16 }, { opacity: 0 }], { duration: 440, iterations: 6, easing: 'ease-out' });
    for (let i = 0; i < 5; i++) {
      const bm = fxMk('fxdb', 'left:' + (cx - 70) + 'px;height:' + (H * 1.15) + 'px;background:linear-gradient(hsla(' + hues[i] + ',100%,65%,.55),hsla(' + hues[i] + ',100%,65%,0) 85%)', '', box), s = (i - 2) * 26;
      fxAnim(bm, [{ transform: 'rotate(' + (s - 38) + 'deg)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'rotate(' + (s + 38) + 'deg)', opacity: 1 }], { duration: 1150 + i * 140, iterations: 3, direction: 'alternate', easing: 'ease-in-out', fill: 'both' });
      fxAnim(bm, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 2700, fill: 'forwards' });
    }
    const ball = fxMk('fxdball', 'left:' + (cx - 28) + 'px;top:0', '<u></u><b></b>', box);
    fxAnim(ball, [{ transform: 'translateY(-200px)' }, { transform: 'translateY(0)', offset: .55 }, { transform: 'translateY(-14px)', offset: .72 }, { transform: 'translateY(0)', offset: .86 }, { transform: 'translateY(0)' }], { duration: 700, easing: 'ease-in', fill: 'both' });
    fxAnim(ball, [{ transform: 'translateY(0)' }, { transform: 'translateY(-220px)' }], { duration: 480, delay: 2800, easing: 'ease-in', fill: 'forwards' });
    for (let i = 0; i < fxN(10); i++) {
      const s = fxMk('fxst', 'left:' + (cx + shRnd(-60, 60)) + 'px;top:' + shRnd(10, 90) + 'px;font-size:' + shRnd(10, 20) + 'px;color:#fff', '✦', box);
      fxAnim(s, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.2) rotate(40deg)', offset: .5 }, { opacity: 0, transform: 'scale(.2)' }], { duration: shRnd(500, 800), iterations: 4, delay: 700 + shRnd(0, 600) });
    }
    list.forEach(b => {
      const lean = (Math.random() < .5 ? -1 : 1) * shRnd(2, 5), ph = (b.x / W) * 520 + (b.y / H) * 160;
      fxAnim(b.el, [{ transform: 'translateY(0) rotate(0deg) scale(1)' }, { transform: 'translateY(-10px) rotate(' + lean + 'deg) scale(1.06)', offset: .35 }, { transform: 'translateY(0) rotate(' + (-lean) + 'deg) scale(1)', offset: .7 }, { transform: 'translateY(0) rotate(0deg) scale(1)' }],
        { duration: 440, iterations: 5, delay: 650 + ph, easing: 'ease-in-out' });
    });
  });
}

/* ===== 4. dust snap: buttons crumble to dust from left to right, then reform ===== */
function fxSnap() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .4, ['💨', '✨'], 6, 70); return }
  fxTake(3900, (list, box) => {
    const W = innerWidth, per = fxLite ? 1 : 3, fl = (o, f) => { if (!fxLite) o.filter = f; return o };
    const sx = (typeof lastTap !== 'undefined' && lastTap.x) || W / 2, sy = (typeof lastTap !== 'undefined' && lastTap.y) || innerHeight / 2;
    fxRing(sx, sy, '#ffffff', 60, 700); fxFlash(sx, sy, 'rgba(255,255,255,.7)', 420);
    let dust = 0;
    list.forEach(b => {
      const d = 250 + (b.x / W) * 900, tx = shRnd(26, 70), ty = -shRnd(14, 46), rot = shRnd(-12, 12);
      fxAnim(b.el, [fl({ transform: 'none', opacity: 1 }, 'blur(0px)'), fl({ opacity: .8, offset: .35 }, 'blur(1.5px)'), fl({ transform: 'translate(' + tx + 'px,' + ty + 'px) rotate(' + rot + 'deg) scale(.96)', opacity: 0 }, 'blur(6px)')], { duration: 750, delay: d, easing: 'ease-in', fill: 'forwards' });
      for (let k = 0; k < per && dust < (fxLite ? 40 : 110); k++, dust++) {
        const px = b.x + shRnd(-b.w / 2, b.w / 2), py = b.y + shRnd(-b.h / 2, b.h / 2), s = shRnd(3, 7);
        fxAnim(fxMk('', 'position:fixed;left:' + px + 'px;top:' + py + 'px;width:' + s + 'px;height:' + s + 'px;border-radius:50%;background:' + ['#d6d3d1', '#a8a29e', '#e7e5e4', '#fcd9a8'][k % 4] + ';pointer-events:none;z-index:9;opacity:0', '', box),
          [{ transform: 'translate(0,0) scale(1)', opacity: 0 }, { opacity: .95, offset: .15 }, { transform: 'translate(' + shRnd(40, 120) + 'px,' + (-shRnd(10, 90)) + 'px) scale(.3)', opacity: 0 }], { duration: shRnd(800, 1300), delay: d + shRnd(100, 450), easing: 'ease-out' });
      }
      const back = 2050 + (1 - b.x / W) * 600;
      fxAnim(b.el, [fl({ transform: 'translate(-30px,12px) scale(1.12)', opacity: 0 }, 'blur(8px)'), fl({ opacity: 1, offset: .5 }, 'blur(2px)'), fl({ transform: 'none', opacity: 1 }, 'blur(0px)')], { duration: 650, delay: back, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
    });
  });
}

/* ===== 5. golden cracks (kintsugi): the screen cracks from the tap, the cracks glow gold, then heal ===== */
function fxQuake(x, y) {
  if (shCalm()) { burst(x, y, ['✨', '🏺'], 6, 70); return }
  fxTake(3000, (list, box) => {
    const W = innerWidth, H = innerHeight, svgNS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'fxcr'); svg.setAttribute('width', W); svg.setAttribute('height', H); box.appendChild(svg);
    const ox = x || W / 2, oy = y || H / 2, n = fxLite ? 6 : 9, paths = [];
    for (let i = 0; i < n; i++) {
      let a = (i / n) * 6.283 + Math.random() * .5, px = ox, py = oy, d = 'M' + px + ' ' + py;
      const segs = 6 + (Math.random() * 5 | 0), len = shRnd(26, 64);
      for (let k = 0; k < segs; k++) { a += shRnd(-.6, .6); px += Math.cos(a) * len; py += Math.sin(a) * len; d += 'L' + px.toFixed(1) + ' ' + py.toFixed(1) }
      const p = document.createElementNS(svgNS, 'path'); p.setAttribute('d', d); p.setAttribute('class', 'fxcrp'); svg.appendChild(p); paths.push(p);
    }
    paths.forEach((p, i) => {
      const L = p.getTotalLength() + 2; p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
      fxAnim(p, [{ strokeDashoffset: L, stroke: '#111827', strokeWidth: 3, opacity: 1 }, { strokeDashoffset: 0, stroke: '#111827', strokeWidth: 3, opacity: 1, offset: .3 }, { stroke: '#fbbf24', strokeWidth: 4, opacity: 1, offset: .46 }, { stroke: '#fde047', strokeWidth: 5, opacity: 1, offset: .7 }, { stroke: '#fde047', strokeWidth: 1, opacity: 0 }], { duration: 2300, delay: 120 + i * 30, easing: 'ease-out', fill: 'both' });
    });
    fxAnim(svg, [{ filter: 'none' }, { filter: 'drop-shadow(0 0 6px #fbbf24) drop-shadow(0 0 14px #f59e0b)', offset: .45 }, { filter: 'none' }], { duration: 2400, delay: 120 });
    fxRing(ox, oy, '#fbbf24', 70, 800); fxFlash(ox, oy, 'rgba(255,230,150,.8)', 520); fxShake();
    for (let i = 0; i < fxN(16); i++) fxAnim(fxMk('fxst', 'left:' + (ox + shRnd(-W * .4, W * .4)) + 'px;top:' + (oy + shRnd(-H * .3, H * .3)) + 'px;font-size:' + shRnd(10, 20) + 'px;color:#fde047;text-shadow:0 0 8px #f59e0b', '✦', box), [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.1) rotate(60deg)', offset: .4 }, { opacity: 0, transform: 'scale(.2) translateY(-24px)' }], { duration: shRnd(700, 1100), delay: 700 + shRnd(0, 900) });
    list.forEach((b, i) => fxAnim(b.el, [{ transform: 'translate(0,0)' }, { transform: 'translate(3px,-2px) rotate(.8deg)' }, { transform: 'translate(-3px,2px) rotate(-.8deg)' }, { transform: 'translate(2px,3px)' }, { transform: 'translate(0,0)' }], { duration: 90, iterations: 6, delay: 40 + (i % 6) * 15 }));
  });
}

/* ===== 6. Santa drop (no emoji facing problems: Santa is face-on) ===== */
function fxSanta() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .3, ['🎅', '🎁', '❄️'], 6, 70); return }
  const W = innerWidth, H = innerHeight, dir = Math.random() < .5 ? 1 : -1, y0 = H * shRnd(.12, .22), fr = [];
  for (let k = 0; k <= 10; k++) fr.push({ transform: 'translate(' + (dir > 0 ? -80 + (W + 160) * k / 10 : W + 80 - (W + 160) * k / 10) + 'px,' + (y0 + Math.sin(k * .9) * 26) + 'px) rotate(' + (Math.sin(k * .9) * 9) + 'deg)', opacity: k === 0 || k === 10 ? 0 : 1 });
  const s = shFly('🎅', 62, fr, 2900, 0, 'filter:drop-shadow(0 4px 6px rgba(0,0,0,.35))'); s.style.zIndex = 9;
  let n = 0;
  const iv = setInterval(() => {
    if (!s.isConnected || document.hidden) { clearInterval(iv); return }
    const b = s.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    shFly(['✨', '⭐', '❄️'][n % 3], shRnd(12, 22), [{ transform: 'translate(' + cx + 'px,' + cy + 'px)', opacity: .95 }, { transform: 'translate(' + (cx - dir * shRnd(20, 60)) + 'px,' + (cy + shRnd(20, 60)) + 'px) rotate(180deg) scale(.3)', opacity: 0 }], 700, 0, '');
    if (n % 5 === 2) {                                                               // a present drops, then pops where it lands
      const land = Math.min(H - 70, cy + shRnd(160, H * .6)), sw = shRnd(-30, 30), g = shFly('🎁', shRnd(26, 36), [{ transform: 'translate(' + cx + 'px,' + cy + 'px) rotate(0deg)' }, { transform: 'translate(' + (cx + sw) + 'px,' + land + 'px) rotate(' + shRnd(-200, 200) + 'deg)' }], shRnd(800, 1100), 0, '');
      setTimeout(() => burst(cx + sw + 14, land + 14, ['🎄', '✨', '🎁', '⭐'], 7, 70), 950);
    }
    n++;
  }, 90);
  setTimeout(() => clearInterval(iv), 3000);
}

/* ===== 7. black hole (wrong answers): swallows the button you tapped, then spits it back out dizzy ===== */
function fxBlackHole(x, y) {
  if (shCalm()) { burst(x, y, ['🕳️', '💫'], 5, 60); return }
  if (FXS.take) return;
  FXS.take = true;
  fxTimer(() => {
    const t = document.elementFromPoint(x, y), el = (t && t.closest && t.closest('.b,button')) || document.querySelector('.b.bad');
    const r = el ? el.getBoundingClientRect() : { left: x - 80, top: y - 24, width: 160, height: 48 }, cx = r.left + r.width / 2, cy = r.top + r.height / 2, box = fxBox(), S = Math.max(90, Math.min(150, r.height * 2.4));
    const hole = fxMk('fxbh', 'left:' + (cx - S / 2) + 'px;top:' + (cy - S / 2) + 'px;width:' + S + 'px;height:' + S + 'px', '<u></u><b></b>', box);
    fxAnim(hole, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .2 }, { transform: 'scale(1)', opacity: 1, offset: .86 }, { transform: 'scale(.05)', opacity: 0 }], { duration: 1500, easing: 'ease-in-out', fill: 'both' });
    fxAnim(hole.firstChild, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(720deg)' }], { duration: 1500, easing: 'linear' });
    for (let i = 0; i < fxN(10); i++) {                                              // sparks spiralling in
      const a = Math.random() * 6.283, R = shRnd(S * .9, S * 1.6), fr = [];
      for (let k = 0; k <= 8; k++) { const u = k / 8, aa = a + u * 5, rr = R * (1 - u); fr.push({ transform: 'translate(' + (cx + Math.cos(aa) * rr) + 'px,' + (cy + Math.sin(aa) * rr * .8) + 'px) scale(' + (1 - u * .8) + ')', opacity: u > .85 ? 0 : 1 }) }
      fxAnim(fxMk('fxst', 'left:0;top:0;font-size:' + shRnd(10, 18) + 'px;color:#c4b5fd;text-shadow:0 0 8px #7c3aed', '✦', box), fr, { duration: shRnd(700, 1000), delay: 150 + shRnd(0, 400), easing: 'ease-in' });
    }
    if (el) {
      fxAnim(el, [{ transform: 'none', opacity: 1 }, { transform: 'rotate(540deg) scale(.03)', opacity: 0 }], { duration: 800, delay: 300, easing: 'cubic-bezier(.6,0,.9,.5)', fill: 'forwards' });
      fxAnim(el, [{ transform: 'rotate(-540deg) scale(.03)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'rotate(18deg) scale(1.2)', offset: .6 }, { transform: 'rotate(-6deg) scale(.95)', offset: .8 }, { transform: 'none', opacity: 1 }], { duration: 850, delay: 1250, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' });
      fxTimer(() => { for (let i = 0; i < 3; i++) { const fr = []; for (let k = 0; k <= 8; k++) { const a = i * 2.09 + k * .8; fr.push({ transform: 'translate(' + (cx + Math.cos(a) * 46) + 'px,' + (cy - r.height / 2 - 8 + Math.sin(a) * 10) + 'px)', opacity: k === 8 ? 0 : 1 }) } fxAnim(fxMk('fxst', 'left:0;top:0;font-size:18px', '💫', box), fr, { duration: 1000, easing: 'linear' }) } }, 2000);
    }
    fxTimer(() => { burst(cx, cy, ['✨', '💫'], 6, 60); fxRing(cx, cy, '#a78bfa', 50, 600) }, 1230);
    fxTimer(fxEnd, 3000);
  }, 70);
}

/* ===== 8. meteor crash (wrong answers) ===== */
function fxMeteor(x, y) {
  if (shCalm()) { burst(x, y, ['☄️', '💥'], 5, 60); return }
  const W = innerWidth, H = innerHeight, t = document.elementFromPoint(x, y), el = t && t.closest && t.closest('.b,button');
  const r = el ? el.getBoundingClientRect() : null, tx = r ? r.left + r.width / 2 : x, ty = r ? r.top + r.height / 2 : y, sx = tx + W * .55, sy = ty - Math.max(260, H * .55);
  const m = shFly('☄️', 54, [{ transform: 'translate(' + sx + 'px,' + sy + 'px) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + (tx - 24) + 'px,' + (ty - 26) + 'px) rotate(0deg)', opacity: 1 }], 560, 0, 'filter:drop-shadow(0 0 12px #fb923c)');
  m.style.zIndex = 9; m.getAnimations().forEach(a => { a.effect.updateTiming({ easing: 'cubic-bezier(.5,0,.9,.7)' }) });
  let n = 0; const iv = setInterval(() => {
    if (!m.isConnected || n++ > 18) { clearInterval(iv); return }
    const b = m.getBoundingClientRect();
    shDot('left:' + (b.left + b.width * .55) + 'px;top:' + (b.top + b.height * .5) + 'px;width:' + shRnd(8, 16) + 'px;height:' + shRnd(8, 16) + 'px;border-radius:50%;background:radial-gradient(circle,#fde047,#f97316 60%,transparent 72%)', 520, [{ opacity: .95, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.2) translate(14px,-14px)' }]);
  }, 30);
  setTimeout(() => {
    fxFlash(tx, ty, 'rgba(255,200,120,.9)', 500); fxRing(tx, ty, '#fb923c', 60, 800); fxRing(tx, ty, '#fde68a', 60, 600, 80);
    fxDebris(tx, ty, 16, { v0: 120, v1: 360, cols: ['#78716c', '#57534e', '#f97316', '#a8a29e'], s0: 4, s1: 10 });
    for (let i = 0; i < fxN(6); i++) shDot('left:' + (tx + shRnd(-30, 30)) + 'px;top:' + (ty + shRnd(-10, 14)) + 'px;width:40px;height:40px;margin:-20px;border-radius:50%;background:radial-gradient(circle,rgba(120,113,108,.8),rgba(120,113,108,0) 70%)', shRnd(900, 1400),
      [{ transform: 'scale(.3)', opacity: .9 }, { transform: 'translate(' + shRnd(-30, 30) + 'px,' + (-shRnd(40, 90)) + 'px) scale(2.2)', opacity: 0 }], { delay: i * 40, easing: 'ease-out' });
    fxShake();
    if (el && !FXS.take) el.animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(.86) rotate(-5deg)', filter: 'brightness(.55) sepia(.6)', offset: .15 }, { transform: 'scale(1.05) rotate(3deg)', filter: 'brightness(.65) sepia(.5)', offset: .4 }, { transform: 'none', filter: 'none' }], { duration: 1100, easing: 'ease-out' });
  }, 560);
}

/* ===== canvas flyers: phoenix and dragon roar. One canvas at a time, it removes itself when the animation is over ===== */
function fxCanvas(frameFn) {
  if (document.hidden || FXS.cv) return;
  FXS.cv = 1;
  const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, fxLite ? 1 : 1.75);
  const cv = document.createElement('canvas'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9';
  document.body.appendChild(cv);
  const g = cv.getContext('2d'); g.scale(dpr, dpr);
  let t0 = 0, last = 0;
  const loop = now => {
    if (!t0) { t0 = now; last = now }
    const t = now - t0, dt = Math.min(50, now - last) / 1000; last = now;
    let go = false; try { g.clearRect(0, 0, W, H); go = frameFn(g, t, dt, W, H) } catch (e) { go = false }
    if (go && cv.isConnected && !document.hidden) requestAnimationFrame(loop); else { cv.remove(); FXS.cv = 0 }
  };
  requestAnimationFrame(loop);
}
function fxEmbers(arr, g, dt, max) {                                                  // draws and ages a particle array (additive glow)
  g.globalCompositeOperation = 'lighter';
  for (let i = arr.length - 1; i >= 0; i--) {
    const p = arr[i]; p.life += dt; if (p.life > p.ttl) { arr.splice(i, 1); continue }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= p.drag || .985; p.vy = p.vy * (p.drag || .985) + (p.g || 0) * dt;
    const u = p.life / p.ttl, r = p.r * (p.grow ? 1 + u * p.grow : 1 - u * .6), c = p.c || (u < .3 ? '255,235,140' : u < .65 ? '255,150,40' : '220,60,20');
    g.fillStyle = 'rgba(' + c + ',' + (.9 * (1 - u)) + ')'; g.beginPath(); g.arc(p.x, p.y, Math.max(.6, r), 0, 7); g.fill();
    if (r > 3.5) { g.fillStyle = 'rgba(' + c + ',' + (.16 * (1 - u)) + ')'; g.beginPath(); g.arc(p.x, p.y, r * 2.4, 0, 7); g.fill() }
  }
  if (arr.length > max) arr.splice(0, arr.length - max);
  g.globalCompositeOperation = 'source-over';
}

/* ---- phoenix ---- */
function fxWing(g, S, side, f, alpha) {
  const sx = 2 * S, sy = -5 * S, th = (-45 - f * 70) * Math.PI / 180, lens = [58, 70, 78, 80, 74, 64, 52];
  g.globalAlpha = alpha;
  for (let j = 0; j < 7; j++) {
    const a = th + (j - 3) * .17 * side, L = lens[j] * S, ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca, tx = sx + ca * L, ty = sy + sa * L, mx = sx + ca * L * .55, my = sy + sa * L * .55, wd = 9 * S;
    const gr = g.createLinearGradient(sx, sy, tx, ty); gr.addColorStop(0, '#b91c1c'); gr.addColorStop(.45, '#f97316'); gr.addColorStop(1, '#fde047');
    g.fillStyle = gr; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx + nx * wd, my + ny * wd, tx, ty); g.quadraticCurveTo(mx - nx * wd, my - ny * wd, sx, sy); g.fill();
  }
  g.globalAlpha = 1;
}
function fxDrawPhoenix(g, S, t) {
  const f = Math.sin(t / 95);
  g.globalCompositeOperation = 'lighter';
  const gl = g.createRadialGradient(0, 0, 0, 0, 0, 84 * S); gl.addColorStop(0, 'rgba(255,170,50,.45)'); gl.addColorStop(1, 'rgba(255,100,20,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, 84 * S, 0, 7); g.fill();
  g.globalCompositeOperation = 'source-over';
  fxWing(g, S, 1, Math.sin(t / 95 + .5), .72);                                       // far wing
  for (let k = -2; k <= 2; k++) {                                                    // tail ribbons
    const fl = Math.sin(t / 130 + k * 1.1) * 9 * S, L = (92 - Math.abs(k) * 8) * S, ex = -26 * S - L, ey = k * 11 * S + fl;
    const gr = g.createLinearGradient(-24 * S, 0, ex, ey); gr.addColorStop(0, '#dc2626'); gr.addColorStop(.5, '#f97316'); gr.addColorStop(1, 'rgba(253,224,71,.2)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-22 * S, k * 2 * S); g.quadraticCurveTo(-26 * S - L * .5, k * 4 * S + fl * .4 - 4 * S, ex, ey); g.quadraticCurveTo(-26 * S - L * .5, k * 4 * S + fl * .4 + 4 * S, -22 * S, k * 2 * S + 3 * S); g.fill();
  }
  const bg = g.createLinearGradient(-28 * S, 0, 30 * S, 0); bg.addColorStop(0, '#b91c1c'); bg.addColorStop(.5, '#f97316'); bg.addColorStop(1, '#fde047');
  g.fillStyle = bg; g.beginPath(); g.ellipse(0, 0, 29 * S, 11 * S, 0, 0, 7); g.fill();
  g.fillStyle = '#fde047'; g.beginPath(); g.ellipse(6 * S, 3 * S, 17 * S, 5 * S, 0, 0, 7); g.fill();
  g.fillStyle = '#f97316'; g.beginPath(); g.arc(27 * S, -5 * S, 8.5 * S, 0, 7); g.fill();     // head
  g.fillStyle = '#fbbf24'; g.beginPath(); g.moveTo(33 * S, -8 * S); g.lineTo(48 * S, -4 * S); g.lineTo(33 * S, -.5 * S); g.fill();   // beak
  g.fillStyle = '#7f1d1d'; g.beginPath(); g.moveTo(34 * S, -4.6 * S); g.lineTo(44 * S, -4 * S); g.lineTo(34 * S, -3.4 * S); g.fill();
  g.fillStyle = '#111'; g.beginPath(); g.arc(29.5 * S, -7 * S, 1.9 * S, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(30 * S, -7.6 * S, .7 * S, 0, 7); g.fill();
  const cf = Math.sin(t / 110) * 4 * S;                                              // flame crest
  g.fillStyle = '#ef4444'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo((22 - k * 3) * S, -12 * S); g.quadraticCurveTo((12 - k * 8) * S, (-24 - k * 3) * S + cf, (6 - k * 9) * S, (-22 - k * 4) * S + cf * 1.5); g.quadraticCurveTo((14 - k * 7) * S, -15 * S, (26 - k * 3) * S, -9 * S); g.fill() }
  fxWing(g, S, -1, f, 1);                                                            // near wing
}
function fxPhoenix() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .4, ['🔥', '✨', '🪶'], 7, 80); return }
  if (document.hidden || FXS.cv) return;
  const dirR = Math.random() < .5, DUR = 3400, em = [], burstAt = .52; let did = 0, ring = 0, ringT = 0;
  const S = Math.max(.95, Math.min(1.5, innerWidth / 380));
  fxCanvas((g, t, dt, W, H) => {
    const U = u => { const e = fxEase(Math.max(0, Math.min(1, u))), x = -130 + (W + 260) * (.15 * u + .85 * e), y = H * (.66 - .4 * Math.sin(Math.max(0, Math.min(1, u)) * Math.PI)) + Math.sin(u * 9) * 9; return [dirR ? x : W - x, y] };
    const u = t / DUR, p = U(u), q = U(u - .02), ang = Math.atan2(p[1] - q[1], p[0] - q[0]);
    if (u > .01 && u < 1) for (let k = 0; k < (fxLite ? 2 : 4); k++) {                // flames shed by wings and tail
      const sp = Math.random() < .5, ox = (Math.random() * 90 - 60) * S, oy = (sp ? -Math.random() * 50 : (Math.random() - .5) * 20) * S;
      em.push({ x: p[0] + Math.cos(ang) * ox - Math.sin(ang) * oy, y: p[1] + Math.sin(ang) * ox + Math.cos(ang) * oy, vx: (Math.random() - .5) * 50, vy: -20 - Math.random() * 60, r: (3 + Math.random() * 5) * S, life: 0, ttl: .5 + Math.random() * .7, g: -30 });
    }
    if (!did && u >= burstAt) {                                                       // rebirth: a ring of fire
      did = 1; ring = 1; ringT = 0;
      for (let k = 0; k < fxN(44); k++) { const a = Math.PI * 2 * k / fxN(44), v = 160 + Math.random() * 300; em.push({ x: p[0], y: p[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (4 + Math.random() * 5) * S, life: 0, ttl: .7 + Math.random() * .6, drag: .96 }) }
      fxShake();
    }
    fxEmbers(em, g, dt, fxLite ? 140 : 260);
    if (ring) { ringT += dt; const rr = ringT * 520, a = Math.max(0, 1 - ringT / .75); g.save(); g.globalCompositeOperation = 'lighter'; g.lineWidth = 7 * S * a + 1; g.strokeStyle = 'rgba(255,170,50,' + a + ')'; g.beginPath(); g.arc(p[0] , p[1], rr, 0, 7); g.stroke(); g.restore(); if (ringT > .75) ring = 0 }
    if (u < 1.02) { g.save(); g.translate(p[0], p[1]); g.rotate(ang); if (Math.cos(ang) < 0) g.scale(1, -1); fxDrawPhoenix(g, S, t); g.restore() }
    return u < 1.02 || em.length > 0;
  });
}

/* ---- dragon roar: a giant head rises from the bottom, throbs and glares, roars fire, then sinks away ---- */
function fxDragonHead(g, s, open, glare, thr) {
  // local units: head ~ 330 long, facing +x, y down; neck goes down-left
  g.save(); g.scale(s * thr, s * thr);
  const red = g.createLinearGradient(0, -80, 0, 60); red.addColorStop(0, '#991b1b'); red.addColorStop(.55, '#dc2626'); red.addColorStop(1, '#f97316');
  const dark = '#450a0a';
  // neck
  g.fillStyle = '#7f1d1d'; g.beginPath(); g.moveTo(-95, 10); g.bezierCurveTo(-150, 80, -170, 200, -150, 420); g.lineTo(40, 420); g.bezierCurveTo(30, 260, 10, 140, 20, 40); g.closePath(); g.fill();
  g.fillStyle = '#fbbf24'; for (let i = 0; i < 6; i++) { const y = 60 + i * 55, x = -92 - i * 10; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 22, y + 22); g.lineTo(x + 6, y + 30); g.closePath(); g.fill() }   // back spikes
  // mouth glow / cavity
  const jx = 14, jy = 22, jr = open * Math.PI / 180, ca = Math.cos(jr), sa = Math.sin(jr), JR = (px, py) => [jx + px * ca - py * sa, jy + px * sa + py * ca];
  if (open > 2) {
    const tip = JR(150, 20), cg = g.createLinearGradient(20, 20, 170, 20); cg.addColorStop(0, '#fff7ae'); cg.addColorStop(.4, '#fb923c'); cg.addColorStop(1, '#7f1d1d');
    g.fillStyle = cg; g.beginPath(); g.moveTo(jx, jy); g.lineTo(168, 14); g.lineTo(tip[0], tip[1]); g.closePath(); g.fill();
  }
  // lower jaw (rotates)
  g.save(); g.translate(jx, jy); g.rotate(jr);
  const jg = g.createLinearGradient(0, -5, 0, 50); jg.addColorStop(0, '#b91c1c'); jg.addColorStop(1, '#f59e0b');
  g.fillStyle = jg; g.beginPath(); g.moveTo(0, -2); g.lineTo(-44, 22); g.bezierCurveTo(-20, 52, 50, 60, 112, 44); g.lineTo(152, 22); g.lineTo(148, 8); g.lineTo(60, 2); g.closePath(); g.fill();
  g.fillStyle = '#fef3c7'; for (let i = 0; i < 5; i++) { const x = 44 + i * 24; g.beginPath(); g.moveTo(x, 4 - i * .7); g.lineTo(x + 9, 4 - i * .7); g.lineTo(x + 4, -9 - i * .5); g.closePath(); g.fill() }
  g.restore();
  // skull + snout
  g.fillStyle = red; g.beginPath(); g.moveTo(-78, 24); g.bezierCurveTo(-110, -20, -88, -66, -30, -76); g.bezierCurveTo(30, -88, 96, -58, 142, -34); g.bezierCurveTo(166, -24, 176, -6, 170, 12); g.lineTo(150, 18); g.lineTo(26, 20); g.bezierCurveTo(-20, 34, -60, 38, -78, 24); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(120, -20, 3.4, 5, .5, 0, 7); g.fill();                  // nostril
  g.fillStyle = '#fef3c7'; for (let i = 0; i < 5; i++) { const x = 52 + i * 23; g.beginPath(); g.moveTo(x, 19 - i * .3); g.lineTo(x + 10, 19 - i * .3); g.lineTo(x + 5, 33 + (i % 2) * 4); g.closePath(); g.fill() }
  // horns
  g.fillStyle = '#fde68a'; g.beginPath(); g.moveTo(-38, -70); g.bezierCurveTo(-90, -96, -140, -90, -190, -140); g.bezierCurveTo(-130, -76, -86, -52, -52, -52); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-6, -78); g.bezierCurveTo(-40, -118, -70, -138, -96, -176); g.bezierCurveTo(-52, -126, -22, -100, 6, -74); g.closePath(); g.fill();
  // eye: glows, slit pupil narrows as it glares
  const eg = g.createRadialGradient(36, -34, 0, 36, -34, 46); eg.addColorStop(0, 'rgba(253,224,71,' + (.35 + glare * .5) + ')'); eg.addColorStop(1, 'rgba(253,224,71,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = eg; g.beginPath(); g.arc(36, -34, 46, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#fef08a'; g.beginPath(); g.moveTo(8, -30); g.quadraticCurveTo(36, -52 + glare * 8, 66, -34); g.quadraticCurveTo(38, -18 - glare * 3, 8, -30); g.fill();
  g.fillStyle = '#111'; g.beginPath(); g.ellipse(40, -34, 6 - glare * 3.4, 13 - glare * 3, 0, 0, 7); g.fill();
  g.fillStyle = dark; g.beginPath(); g.moveTo(-2, -52 + glare * 8); g.lineTo(76, -40 + glare * 14 - 16); g.lineTo(70, -52 + glare * 6); g.lineTo(2, -66); g.closePath(); g.fill();   // angry brow
  g.restore();
}
function fxDragonRoar() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .5, ['🐲', '🔥', '✨'], 7, 80); return }
  if (document.hidden || FXS.cv) return;
  const left = Math.random() < .5, DUR = 3600, fire = [], smoke = []; let shook = 0, shook2 = 0;
  fxCanvas((g, t, dt, W, H) => {
    const sc = Math.max(.7, Math.min(1.5, W / 620)) * .95, rise = Math.min(1, t / 650), sink = t > DUR - 650 ? Math.max(0, (t - (DUR - 650)) / 650) : 0;
    const lift = fxEase(rise) * (1 - fxEase(sink)), hx = (left ? W * .3 : W * .7), hy = H + 160 * sc - lift * (230 * sc + 60 + H * .04);
    const glare = Math.max(0, Math.min(1, (t - 600) / 380)) * (1 - fxEase(sink)), roarU = Math.max(0, Math.min(1, (t - 1250) / 260)) * (1 - Math.max(0, Math.min(1, (t - 2750) / 300)));
    const open = roarU * 30 + (t > 1250 && t < 2750 ? Math.sin(t / 55) * 2.2 : 0), thr = 1 + (t > 600 && t < 1300 ? Math.sin((t - 600) / 70) * .025 : 0) + roarU * .04 + (t > 1250 && t < 2750 ? Math.sin(t / 38) * .008 : 0);
    const dir = left ? 1 : -1, ox = hx, oy = hy;
    const toW = (lx, ly) => [ox + dir * lx * sc, oy + ly * sc];
    if (t > 1250 && !shook) { shook = 1; fxShake() }
    if (t > 2000 && !shook2) { shook2 = 1; fxShake() }
    if (glare > .5 && t < 1300 && Math.random() < .5) { const n = toW(120, -18); smoke.push({ x: n[0], y: n[1], vx: dir * (10 + Math.random() * 20), vy: -20 - Math.random() * 30, r: 5 * sc, life: 0, ttl: .9 + Math.random() * .5, grow: 4, c: '170,170,180', drag: .99 }) }
    if (roarU > .6 && t < 2800) { const m = toW(170, 18 + open * .6); for (let k = 0; k < (fxLite ? 4 : 8); k++) { const a = (-.1 + (Math.random() - .5) * .34) , v = 620 + Math.random() * 520; fire.push({ x: m[0], y: m[1], vx: dir * Math.cos(a) * v, vy: Math.sin(a) * v - 80, r: (8 + Math.random() * 9) * sc, life: 0, ttl: .55 + Math.random() * .5, grow: 3, drag: .975, g: -60 }) } }
    g.globalCompositeOperation = 'lighter';                                          // heat glow from the throat
    if (roarU > .02) { const m = toW(150, 20), gg = g.createRadialGradient(m[0], m[1], 0, m[0], m[1], 190 * sc); gg.addColorStop(0, 'rgba(255,170,50,' + (.5 * roarU) + ')'); gg.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gg; g.beginPath(); g.arc(m[0], m[1], 190 * sc, 0, 7); g.fill() }
    g.globalCompositeOperation = 'source-over';
    fxEmbers(smoke, g, dt, 40);
    g.save(); g.translate(ox, oy); g.scale(dir, 1); fxDragonHead(g, sc, open, glare, thr); g.restore();
    fxEmbers(fire, g, dt, fxLite ? 140 : 260);
    return t < DUR || fire.length > 0;
  });
}

/* ---- register: ok = right answer, bad = wrong answer ---- */
Object.assign(SH_ANS, {
  abduct: { ok: fxSafe(fxAbduct) }, phoenixfly: { ok: fxSafe(fxPhoenix) }, dragonroar: { ok: fxSafe(fxDragonRoar) }, snap: { ok: fxSafe(fxSnap) },
  zerog: { ok: fxSafe(fxZeroG) }, disco: { ok: fxSafe(fxDisco) }, quake: { ok: fxSafe(fxQuake) }, santa: { ok: fxSafe(fxSanta) },
  blackhole: { bad: fxSafe(fxBlackHole) }, meteor: { bad: fxSafe(fxMeteor) }
});
