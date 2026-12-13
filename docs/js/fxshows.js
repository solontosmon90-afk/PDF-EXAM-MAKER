/* =====================================================================================================
   v54: mini shows for the anime-trope buttons. Like the Comic pop brawl, hovering (or pressing) a button runs a little
   scene with tiny characters above it: streaks, impact frames, explosions, attack names, and a winner that varies.
     Shinobi scroll  smoke bombs, shadow clones, chakra-orb clash, substitution trick
     Golden warrior  power-up with rocks + lightning, supersonic blitz, beam struggle, cracked ground
     Pirate bounty   rubber-punch barrage, cannonball bounce-back, hat goes flying
     Moon magic      a monster appears, transformation ribbons, sparkle beam, hearts
     Mecha alert     warning lights, missile volley, rocket punch, laser vs kaiju
     Soul slash      samurai stand-off, blink-and-you-miss-it cut, frozen impact frame, the cut line
     Breathing blade water form + flame form swirls slash a shadow demon, final form
     RPG window      a truck isekai gag, reincarnation circle, slime battle with damage numbers, level up
   Everything is tiny DOM/SVG pieces on Web Animations, capped in number, removed when the pointer leaves. Client only.
   ===================================================================================================== */
window.FXACTS = window.FXACTS || {};
(function () {
  const { B, mk, rnd, lite, POSE, stickSvg, setPose } = FXH;
  const pick = a => a[Math.random() * a.length | 0], coin = p => Math.random() < (p == null ? .5 : p);
  const figStatic = (col, pose, acc, face, wp) => { const t = document.createElement('div'); t.innerHTML = stickSvg(col, 26, 32, acc); const f = { svg: t.firstChild, wp }; setPose(f, pose); f.svg.style.transform = 'scaleX(' + (face || 1) + ')'; return t.innerHTML };

  /* ---------------- the shared stage ---------------- */
  function stage(c) {
    const w = c.w, h = c.h, S = { c, w, h }, alive = () => FXH.cur === c, SP = .75;                  // SP: everything runs a bit faster, fast-paced
    const inv = mk('hxinv', '', '', c.root);
    S.later0 = (fn, ms) => { const id = setTimeout(() => { c.tm = c.tm.filter(i => i !== id); if (alive()) fn() }, ms); c.tm.push(id) };
    S.later = (fn, ms) => S.later0(fn, ms * SP);
    S.run = steps => steps.forEach(st => S.later(st[1], st[0]));
    S.spawn = (cls, css, html, frames, ms, delay) => {
      if (!alive() || c.alive > (lite ? 18 : 34)) return null;
      const e = mk(cls, css, html, c.root); c.alive++;
      const a = e.animate(frames, { duration: ms * SP, delay: (delay || 0) * SP, easing: 'ease-out', fill: 'both' }); a.onfinish = () => { c.alive--; e.remove() }; return e;
    };
    S.mk = (html, x, y, hw, hh, cls, op) => { const el = mk('hxfg ' + (cls || ''), 'width:' + hw * 2 + 'px;height:' + hh * 2 + 'px;transform:translate(' + (x - hw) + 'px,' + (y - hh) + 'px);opacity:' + (op == null ? 1 : op), '<i class="fl" style="width:' + hw * 2 + 'px;height:' + hh * 2 + 'px">' + html + '</i>', c.root); return { el, fl: el.firstChild, svg: el.querySelector('svg'), hw, hh, x, y, face: 1 } };
    S.fig = (col, x, face, acc, wp, pose) => { const a = S.mk(stickSvg(col, 26, 32, acc), x, -30, 13, 16); a.col = col; a.face = face; if (wp) a.wp = wp; a.svg.style.transform = 'scaleX(' + face + ')'; setPose(a, pose || 'idle'); return a };
    S.pose = (f, n) => setPose(f, n);
    S.face = (f, d) => { f.face = d; f.svg.style.transform = 'scaleX(' + d + ')' };
    S.vis = (f, o, ms) => { f.el.style.transition = ms ? 'opacity ' + ms + 'ms' : 'none'; f.el.style.opacity = o };
    S.put = (f, x, y) => { f.tk = (f.tk || 0) + 1; f.el.getAnimations().forEach(a => a.cancel()); f.x = x; f.y = y; f.el.style.transform = 'translate(' + (x - f.hw) + 'px,' + (y - f.hh) + 'px)' };
    S.move = (f, x, y, ms, ease) => { const tk = f.tk = (f.tk || 0) + 1, to = 'translate(' + (x - f.hw) + 'px,' + (y - f.hh) + 'px)', a = f.el.animate([{ transform: 'translate(' + (f.x - f.hw) + 'px,' + (f.y - f.hh) + 'px)' }, { transform: to }], { duration: ms * SP, easing: ease || 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }); a.onfinish = () => { if (f.tk === tk) f.el.style.transform = to; a.cancel() }; f.x = x; f.y = y };
    S.spin = (f, deg, ms) => f.fl.animate([{ rotate: '0deg' }, { rotate: deg + 'deg' }], { duration: ms, easing: 'ease-out' });
    S.scaleX = (f, k, ms) => f.fl.animate([{ scale: '1 1' }, { scale: k + ' 1', offset: .4 }, { scale: '1 1' }], { duration: ms, easing: 'ease-out' });
    S.flash = o => { try { inv.animate([{ opacity: 0 }, { opacity: o, offset: .15, easing: 'steps(1)' }, { opacity: 0, offset: .5, easing: 'steps(1)' }, { opacity: o * .7, offset: .65, easing: 'steps(1)' }, { opacity: 0 }], { duration: 230 }) } catch (e) { } };
    S.freeze = (ms, o) => { try { inv.animate([{ opacity: o || .9 }, { opacity: o || .9 }], { duration: ms }) } catch (e) { } };
    S.jolt = k => { try { c.btn.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + 2 * k + 'px,' + (-k) + 'px) rotate(.7deg)' }, { transform: 'translate(' + (-2 * k) + 'px,' + k + 'px) rotate(-.7deg)' }, { transform: 'translate(0,0)' }], { duration: 170, easing: 'steps(2)' }) } catch (e) { } };
    S.squash = () => { try { c.btn.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.04,.84) translateY(3px)', offset: .25 }, { transform: 'scale(.99,1.05)', offset: .6 }, { transform: 'scale(1,1)' }], { duration: 420, easing: 'ease-out' }) } catch (e) { } };
    S.streak = (x0, y0, x1, y1, col, ms, th) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 5) return; const an = Math.atan2(dy, dx); S.spawn('hxst', 'left:' + ((x0 + x1) / 2 - L / 2) + 'px;top:' + ((y0 + y1) / 2 - (th || 2) / 2) + 'px;width:' + L + 'px;height:' + (th || 2) + 'px;--sc:' + col, '', [{ opacity: .95, transform: 'rotate(' + an + 'rad) scaleY(1)' }, { opacity: 0, transform: 'rotate(' + an + 'rad) scaleY(.15)' }], ms || 170) };
    S.mini = (x, y, sz) => { const s = sz || rnd(16, 26); S.spawn('hxcb', 'left:' + (x - s / 2) + 'px;top:' + (y - s * .38) + 'px;width:' + s + 'px;height:' + s * .75 + 'px', fxcBurst('', FXC.yel, coin() ? FXC.red : '#fff'), [{ transform: 'scale(.2) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1.3) rotate(' + rnd(-15, 15) + 'deg)', opacity: 1, offset: .3 }, { transform: 'scale(.5)', opacity: 0 }], 230) };
    S.bang = (x, y, word, size, fill, inner) => S.spawn('hxcb', 'left:' + (x - size / 2) + 'px;top:' + (y - size * .42) + 'px;width:' + size + 'px;height:' + size * .75 + 'px', fxcBurst(word, fill || FXC.yel, inner || FXC.red), [{ transform: 'scale(.1) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1.4) rotate(6deg)', opacity: 1, offset: .22 }, { transform: 'scale(1.05) rotate(-4deg)', opacity: 1, offset: .7 }, { transform: 'scale(1.3)', opacity: 0 }], 800);
    S.ring = (x, y, col, sz, ms) => S.spawn('hxrp', 'left:' + (x - sz / 2) + 'px;top:' + (y - sz / 2) + 'px;width:' + sz + 'px;height:' + sz + 'px;border-color:' + col, '', [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(3.4)', opacity: 0 }], ms || 600);
    S.poof = (x, y, n) => { for (let i = 0; i < (lite ? Math.ceil(n / 2) : n); i++) S.spawn('hxsm gray', 'left:' + (x - 14 + rnd(-16, 16)) + 'px;top:' + (y - 14 + rnd(-10, 10)) + 'px;width:28px;height:28px', '', [{ transform: 'scale(.3)', opacity: .95 }, { transform: 'translate(' + rnd(-16, 16) + 'px,' + (-rnd(6, 26)) + 'px) scale(2.3)', opacity: 0 }], rnd(500, 850)) };
    S.boom = (x, y, big) => {
      S.flash(.95); S.jolt(2.5);
      S.spawn('hxfb', 'left:' + (x - 36) + 'px;top:' + (y - 36) + 'px', '', [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(' + (big ? 1.8 : 1.3) + ')', opacity: .9, offset: .4 }, { transform: 'scale(' + (big ? 2.4 : 1.7) + ')', opacity: 0 }], 520);
      S.ring(x, y, '#f97316', 60, 560); S.poof(x, y, 3);
      for (let i = 0; i < 5; i++) { const a = rnd(0, 6.283); S.spawn('hxsp2', 'left:' + x + 'px;top:' + y + 'px', '', [{ transform: 'translate(0,0) rotate(45deg)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * rnd(24, 60) + 'px,' + Math.sin(a) * rnd(24, 60) + 'px) rotate(300deg)', opacity: 0 }], 460) }
      try { fxcStars(c.x0 + x, c.y0 + y, 8) } catch (e) { }
    };
    S.say = (t, x, y, col, sz) => S.spawn('hxcall', 'left:' + x + 'px;top:' + y + 'px;color:' + (col || '#fff') + ';font-size:' + (sz || 15) + 'px', t, [{ transform: 'translate(-50%,0) scale(.3) rotate(-8deg)', opacity: 0 }, { transform: 'translate(-50%,-4px) scale(1.25) rotate(3deg)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-8px) scale(1) rotate(-2deg)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,-20px) scale(.9)', opacity: 0 }], 1150);
    S.orb = (x, y, col, ms, to) => S.spawn('hxorb', 'left:' + (x - 14) + 'px;top:' + (y - 14) + 'px;--sc:' + col, '', [{ transform: 'scale(.1)', opacity: .4 }, { transform: 'scale(1.5)', opacity: 1, offset: .8 }, { transform: 'scale(' + (to || 1.8) + ')', opacity: 0 }], ms || 500);
    S.beam = (x0, x1, y, col, ms) => { const L = Math.abs(x1 - x0), r = x1 >= x0; return S.spawn('hxbm', 'left:' + Math.min(x0, x1) + 'px;top:' + (y - 6) + 'px;width:' + L + 'px;transform-origin:' + (r ? '0 50%' : '100% 50%') + ';--sc:' + col, '', [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1) scaleY(1)', offset: .18 }, { transform: 'scaleX(1) scaleY(1.6)', offset: .4 }, { transform: 'scaleX(1) scaleY(.8)', offset: .7 }, { transform: 'scaleX(1) scaleY(1.4)', opacity: 1, offset: .9 }, { transform: 'scaleX(1) scaleY(.2)', opacity: 0 }], ms || 560) };
    S.banner = (word, x, win, fill) => S.bang(Math.max(44, Math.min(w - 44, x)), -46, word, 92, fill || FXC.yel, win || FXC.red);
    S.dizzy = f => { for (let i = 0; i < 3; i++) { const fr = []; for (let k = 0; k <= 8; k++) { const a = i * 2.09 + k * .8; fr.push({ transform: 'translate(' + (f.x + Math.cos(a) * 14 - 6) + 'px,' + (f.y - 20 + Math.sin(a) * 4) + 'px)', opacity: k === 8 ? 0 : 1 }) } S.spawn('hxcall', 'left:0;top:0;font-size:11px', '💫', fr, 900) } };
    S.crack = (x, y) => { const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'hxsvg'); svg.setAttribute('width', w + 80); svg.setAttribute('height', h + 80); let d = ''; for (let i = 0; i < 6; i++) { let a = i / 6 * 6.283 + rnd(-.3, .3), px = x + 40, py = y + 40, p = 'M' + px + ' ' + py; for (let k = 0; k < 4; k++) { a += rnd(-.6, .6); px += Math.cos(a) * rnd(8, 16); py += Math.sin(a) * rnd(8, 16); p += 'L' + px.toFixed(1) + ' ' + py.toFixed(1) } d += '<path d="' + p + '" fill="none" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>' } svg.innerHTML = d; c.root.appendChild(svg); svg.style.filter = 'drop-shadow(0 0 4px #f59e0b)'; svg.animate([{ opacity: 1 }, { opacity: 1, offset: .6 }, { opacity: 0 }], { duration: 900 }).onfinish = () => svg.remove() };
    const vl = (() => { let d = ''; for (let i = 0; i < 26; i++) { const x = rnd(0, w + 20), y = rnd(0, 40), L = rnd(18, 52); d += '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + L) + '" stroke-width="' + rnd(.7, 2).toFixed(1) + '"/>' } return mk('hxvl', 'left:-10px;width:' + (w + 20) + 'px;top:-120px;height:130px', '<svg width="' + (w + 20) + '" height="130" style="overflow:visible"><g stroke="#111" stroke-linecap="round">' + d + '</g></svg>', c.root) })(); vl.style.opacity = 0;
    S.vlines = ms => { try { vl.animate([{ opacity: 0 }, { opacity: .85, offset: .15 }, { opacity: .85, offset: .75 }, { opacity: 0 }], { duration: ms }); vl.firstChild.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(40px)' }], { duration: 90, iterations: Math.ceil(ms / 90), easing: 'linear' }) } catch (e) { } };
    S.pt = () => { const s = Math.random() * 4 | 0; return s === 0 ? [rnd(-14, w + 14), rnd(-34, -8)] : s === 1 ? [rnd(-26, -6), rnd(-14, h + 8)] : s === 2 ? [w + rnd(6, 26), rnd(-14, h + 8)] : [rnd(-14, w + 14), h + rnd(8, 30)] };
    S.blitz = (fs, n, then) => {                                                    // supersonic zipping, streaks and clashes
      let i = 0; fs.forEach(f => { S.vis(f, .28, 60); S.pose(f, 'dash') });
      const hop = () => {
        if (i++ >= n) return then();
        const P = S.pt(), Q = coin(.6) ? [P[0] + rnd(-16, 16), P[1] + rnd(-12, 12)] : S.pt();
        fs.forEach((f, k) => { const p = k % 2 ? Q : P; S.streak(f.x, f.y, p[0], p[1], f.col, 160); S.face(f, p[0] >= f.x ? 1 : -1); S.move(f, p[0], p[1], 70, 'linear') });
        if (Math.hypot(P[0] - Q[0], P[1] - Q[1]) < 30) { S.mini((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2); if (i % 2 === 0) S.flash(.3); if (i % 3 === 0) S.jolt(1) }
        S.later(hop, 82);
      }; hop();
    };
    S.crash = (f, then) => {                                                        // fall from the sky onto the button
      const x = rnd(w * .15, w * .85); S.vis(f, 1, 0); S.pose(f, 'jump'); S.put(f, x, -150); S.vlines(560); S.face(f, 1);
      S.streak(x, -150, x, -6, f.col || '#111', 260, 5); S.streak(x - 4, -140, x - 4, -8, '#111', 230, 2); S.streak(x + 4, -140, x + 4, -8, '#111', 230, 2);
      S.move(f, x, -6, 220, 'cubic-bezier(.6,0,1,.8)'); S.spin(f, 540, 220);
      S.later(() => { S.pose(f, 'hit'); S.squash(); S.flash(.9); S.jolt(2); S.bang(x, -18, pick(['SMASH!', 'CRASH!', 'BAM!']), Math.min(96, Math.max(70, w * .26))); S.ring(x, -2, '#111', 50, 480); S.later(() => { S.pose(f, 'idle'); S.later(then, 160) }, 220) }, 225);
    };
    S.reset = (fs, xs) => { fs.forEach((f, i) => { S.vis(f, .28, 200); S.put(f, xs ? xs[i] : w * (i ? .7 : .3), -30); S.pose(f, 'dash') }) };
    S.again = (show, ms) => S.later(show, ms || 140);
    /* ---- v54b toolkit: light-orb fights, the giant eye, cutting / shattering the button itself, multi-act loop ---- */
    S.orbit = (cA, cB, laps, then) => {                                              // two orbs of light circle the button at insane speed and clash head-on
      const m = 16, x0 = -m, y0 = -m - 14, x1 = w + m, y1 = h + m, W2 = x1 - x0, H2 = y1 - y0, P = 2 * (W2 + H2), L = 380 * SP;
      const cw = [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], offA = [0, W2 / P, (W2 + H2) / P, (2 * W2 + H2) / P, 1];
      const ccw = [[x0, y0], [x0, y1], [x1, y1], [x1, y0], [x0, y0]], offB = [0, H2 / P, (H2 + W2) / P, (2 * H2 + W2) / P, 1];
      const fr = (pts, o) => pts.map((p, i) => ({ transform: 'translate(' + p[0] + 'px,' + p[1] + 'px)', offset: o[i] })), els = [], nT = lite ? 3 : 5;
      const mkOrb = (col, pts, o, ph) => { for (let k = 0; k < nT; k++) { const sz = 15 - k * 2.4, e = mk('hxlo', 'left:0;top:0;--sc:' + col + ';width:' + sz + 'px;height:' + sz + 'px;margin:' + (-sz / 2) + 'px 0 0 ' + (-sz / 2) + 'px;opacity:' + (1 - k * .18), '', c.root); els.push(e); e.animate(fr(pts, o), { duration: L, iterations: laps, delay: -(ph * L) + k * 16 * SP, easing: 'linear', fill: 'both' }) } };
      mkOrb(cA, cw, offA, 0); mkOrb(cB, ccw, offB, .5);
      const posCW = u => { u %= 1; for (let i = 0; i < 4; i++) if (u <= offA[i + 1]) { const t = (u - offA[i]) / (offA[i + 1] - offA[i]); return [cw[i][0] + (cw[i + 1][0] - cw[i][0]) * t, cw[i][1] + (cw[i + 1][1] - cw[i][1]) * t] } return cw[0] };
      const n = Math.floor(laps * 2 - .01);
      for (let k = 0; k < n; k++) { const u = .25 + .5 * k, p = posCW(u); S.later0(() => { S.mini(p[0], p[1], rnd(22, 34)); if (k % 2 === 0) S.flash(.3); S.jolt(1); S.ring(p[0], p[1], k % 2 ? cA : cB, 30, 300) }, L * u) }
      S.later0(() => { els.forEach(e => e.remove()); then() }, L * laps + 30);
    };
    S.eye = (x, y, sz) => { const a = S.mk('<svg viewBox="0 0 80 40" width="' + sz + '" height="' + sz / 2 + '" style="overflow:visible;filter:drop-shadow(0 0 7px #ef4444)"><path d="M2 20 Q40 -10 78 20 Q40 50 2 20Z" fill="#fff" stroke="#111" stroke-width="3.2" stroke-linejoin="round"/><g class="ir"><circle cx="40" cy="20" r="11.5" fill="#ef4444" stroke="#111" stroke-width="2.4"/><circle cx="40" cy="20" r="6" fill="#7f1d1d"/><ellipse cx="40" cy="20" rx="2.6" ry="9.5" fill="#111"/><circle cx="35.5" cy="15" r="2.8" fill="#fff"/></g><path d="M7 20 L16 21 M11 13 L19 17 M11 27 L19 23 M73 20 L64 21 M69 13 L61 17 M69 27 L61 23" stroke="#dc2626" stroke-width="1.4" stroke-linecap="round"/></svg>', x, y, sz / 2, sz / 4, '', 0); a.iris = a.el.querySelector('.ir'); return a };
    const cloneIn = poly => { const wr = mk('hxhalf', 'left:0;top:0;width:' + w + 'px;height:' + h + 'px;clip-path:' + poly + ';-webkit-clip-path:' + poly, '', c.root), cl = c.btn.cloneNode(true); cl.removeAttribute('id'); cl.removeAttribute('onclick'); cl.style.cssText = 'position:absolute;left:0;top:0;width:' + w + 'px;height:' + h + 'px;margin:0;animation:none;transition:none;transform:none;filter:none;opacity:1;pointer-events:none'; wr.appendChild(cl); return wr };
    const hideBtn = ms => { try { const a = c.btn.animate([{ opacity: 0 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }); a.onfinish = () => a.cancel(); c.anims.push(a) } catch (e) { } };
    const PX = (x, y) => x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
    S.split = (ang, gap, ms, then) => {                                              // the button is cut in two and the halves slide apart, then rejoin
      const cx = w / 2, cy = h / 2, R = (w + h) * 2, dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, p1 = [cx + dx * R, cy + dy * R], p2 = [cx - dx * R, cy - dy * R], T = ms * SP;
      const poly = sg => 'polygon(' + [PX(p1[0], p1[1]), PX(p2[0], p2[1]), PX(p2[0] + sg * nx * R, p2[1] + sg * ny * R), PX(p1[0] + sg * nx * R, p1[1] + sg * ny * R)].join(',') + ')';
      hideBtn(T); const hA = cloneIn(poly(1)), hB = cloneIn(poly(-1));
      const mv = (el, sg) => { const t = 'translate(' + sg * nx * gap + 'px,' + sg * ny * gap + 'px) rotate(' + sg * 2.2 + 'deg)'; el.animate([{ transform: 'translate(0,0) rotate(0deg)' }, { transform: t, offset: .2, easing: 'cubic-bezier(.2,.9,.3,1)' }, { transform: t, offset: .68 }, { transform: 'translate(0,0) rotate(0deg)' }], { duration: T, fill: 'both' }) };
      mv(hA, 1); mv(hB, -1);
      const gl = mk('hxcutg', 'left:' + (cx - R) + 'px;top:' + (cy - 1.5) + 'px;width:' + R * 2 + 'px;transform:rotate(' + ang + 'rad)', '', c.root); gl.animate([{ opacity: 0, height: '1px' }, { opacity: 1, height: (gap * 1.6) + 'px', offset: .2 }, { opacity: 1, height: (gap * 1.6) + 'px', offset: .68 }, { opacity: 0, height: '1px' }], { duration: T, fill: 'both' });
      S.later0(() => { hA.remove(); hB.remove(); gl.remove(); S.ring(cx, cy, '#fff', 40, 400); if (then) then() }, T);
    };
    S.shatter = (n, gap, ms, then) => {                                              // the button breaks into shards that fly out and reassemble
      const cx = w / 2, cy = h / 2, R = (w + h) * 2, T = ms * SP, o0 = rnd(0, 6.283), ps = []; hideBtn(T);
      for (let i = 0; i < (lite ? Math.max(4, n - 2) : n); i++) { const a0 = o0 + i / n * 6.283, a1 = o0 + (i + 1) / n * 6.283, am = (a0 + a1) / 2, poly = 'polygon(' + [PX(cx, cy), PX(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R), PX(cx + Math.cos(am) * R, cy + Math.sin(am) * R), PX(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R)].join(',') + ')', el = cloneIn(poly), t = 'translate(' + Math.cos(am) * gap + 'px,' + Math.sin(am) * gap + 'px) rotate(' + rnd(-18, 18) + 'deg)'; ps.push(el);
        el.animate([{ transform: 'translate(0,0) rotate(0deg)' }, { transform: t, offset: .28, easing: 'cubic-bezier(.1,.9,.3,1)' }, { transform: t, offset: .66 }, { transform: 'translate(0,0) rotate(0deg)' }], { duration: T, fill: 'both' }) }
      S.later0(() => { ps.forEach(e => e.remove()); S.ring(cx, cy, '#fff', 40, 400); if (then) then() }, T);
    };
    S.loop = acts => { let last = -1; const next = () => { let i; do { i = Math.random() * acts.length | 0 } while (i === last && acts.length > 1); if (window.FXDBG && FXDBG.act != null) i = FXDBG.act % acts.length; last = i; try { acts[i](() => S.later0(next, 100)) } catch (e) { try { console.error('hover act failed: ' + (e && e.stack || e)) } catch (x) { } S.later0(next, 600) } }; next() };
    S.begin = (key, main, ctx) => { const acts = [main].concat(((window.FXACTS || {})[key] || []).map(f => f(ctx))); S.loop(acts); return idle() };
    return S;
  }
  const glow = (c, rgb, an) => mk('hxg', 'box-shadow:0 0 18px 4px rgba(' + rgb + ',.6),0 0 36px 8px rgba(' + rgb + ',.3);animation:' + (an || 'hxthrob 1.4s ease-in-out infinite'), '', c.root);
  const idle = () => ({ btn: { frames: [{ transform: 'translate(0,0)' }, { transform: 'translate(0,0)' }], opt: { duration: 1000, iterations: Infinity } }, ms: 0 });
  const SVG = (vb, body, W, H) => '<svg viewBox="' + vb + '" width="' + W + '" height="' + H + '" style="overflow:visible;filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff)">' + body + '</svg>';

  /* ================= SHINOBI SCROLL ================= */
  B.ninja = function (c) {
    const S = stage(c), w = S.w, h = S.h, ORG = '#f97316', PUR = '#8b5cf6', mask = '<rect x="-4.5" y="-3.4" width="9" height="3.6" rx=".8" fill="#cbd5e1" stroke="#111" stroke-width=".9"/>', wp = { len: 8, col: '#cbd5e1' };
    glow(c, '249,115,22'); const A = S.fig(ORG, w * .3, 1, mask, wp), Bn = S.fig(PUR, w * .7, -1, mask, wp);
    const orbSpin = (x, y, col) => S.orb(x, y, col, 520, 2);
    const log = (x, y) => S.spawn('hxlog', 'left:' + (x - 16) + 'px;top:' + (y - 7) + 'px', '', [{ transform: 'scale(.3) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1) rotate(8deg)', opacity: 1, offset: .25 }, { transform: 'scale(1) rotate(8deg)', opacity: 1, offset: .75 }, { transform: 'scale(.2)', opacity: 0 }], 800);
    const end = (win, lose, word) => { S.banner(word, win.x, win.col); S.pose(win, 'win'); S.vis(lose, 0, 300); S.later(() => { S.reset([A, Bn]); fin() }, 1000) };
    let fin = () => {}; const actMain = done => { fin = done; S.reset([A, Bn]); S.vis(A, 1, 0); S.vis(Bn, 1, 0); S.blitz([A, Bn], 12, () => {
      S.say('SMOKE BOMB!', w / 2, -62, '#e5e7eb'); S.poof(w / 2, -28, 8); S.vis(A, 0, 0); S.vis(Bn, 0, 0);
      for (let k = 0; k < 6; k++) S.later(() => { S.mini(w / 2 + rnd(-46, 46), -30 + rnd(-14, 14)); S.flash(.3); S.streak(w / 2 + rnd(-50, 50), -40, w / 2 + rnd(-50, 50), -20, '#e5e7eb', 100) }, 80 + k * 85);
      S.later(() => {                                                              // shadow clones rush in
        S.vis(A, 1, 0); S.vis(Bn, 1, 0); S.put(A, w * .1, -30); S.put(Bn, w * .9, -30); S.face(A, 1); S.face(Bn, -1); S.pose(A, 'charge'); S.pose(Bn, 'charge'); S.say('SHADOW CLONES!', w * .3, -62, ORG);
        for (const [f, dir] of [[A, 1], [Bn, -1]]) for (let k = 0; k < 4; k++) { const sy = -30 + (k - 1.5) * 10, ex = w / 2 - dir * 8 + rnd(-10, 10);
          S.spawn('hxfg', 'left:' + (f.x - 13) + 'px;top:' + (sy - 16) + 'px', '<i class="fl" style="width:26px;height:32px">' + figStatic(f.col, 'dash', mask, dir, wp) + '</i>', [{ transform: 'translate(0,0)', opacity: .85 }, { transform: 'translate(' + (ex - f.x) + 'px,0)', opacity: .85, offset: .55 }, { transform: 'translate(' + (ex - f.x) + 'px,0)', opacity: 0 }], 560, 250 + k * 55);
          S.later(() => { S.streak(f.x, sy, ex, sy, f.col, 140); S.mini(ex, sy, rnd(18, 28)); S.flash(.35) }, 280 + k * 55) }
        S.later(() => S.poof(w / 2, -30, 6), 700);
        S.later(() => {                                                            // finale
          const win = coin() ? A : Bn, lose = win === A ? Bn : A, kind = pick(['orb', 'fire', 'swap']); S.vis(A, 1, 0); S.vis(Bn, 1, 0);
          if (kind === 'orb') { S.say('CHAKRA ORB!', w / 2, -62, '#38bdf8'); S.put(A, w * .14, -30); S.put(Bn, w * .86, -30); orbSpin(A.x + 10, -30, ORG); orbSpin(Bn.x - 10, -30, PUR);
            S.later(() => { S.streak(A.x, -30, w / 2, -30, ORG, 150, 6); S.streak(Bn.x, -30, w / 2, -30, PUR, 150, 6); S.move(A, w / 2 - 8, -30, 80, 'ease-in'); S.move(Bn, w / 2 + 8, -30, 80, 'ease-in'); S.later(() => { S.boom(w / 2, -30, true); S.move(lose, lose.x + (lose === A ? -80 : 80), -52, 340); S.spin(lose, 720, 400); S.pose(lose, 'hit'); S.later(() => end(win, lose, 'K.O.!'), 420) }, 85) }, 520) }
          else if (kind === 'fire') { S.say('FIRE BALL!', w / 2, -62, '#fb923c'); const d = win.x < lose.x ? 1 : -1; S.face(win, d); S.pose(win, 'punch');
            S.later(() => { S.spawn('hxfb', 'left:' + (win.x - 36) + 'px;top:-66px', '', [{ transform: 'translate(0,0) scale(.4)', opacity: 1 }, { transform: 'translate(' + (lose.x - win.x) + 'px,0) scale(1.1)', opacity: 1, offset: .8 }, { transform: 'translate(' + (lose.x - win.x) + 'px,0) scale(2)', opacity: 0 }], 360); S.streak(win.x, -30, lose.x, -30, '#fb923c', 200, 8); S.later(() => { S.boom(lose.x, -30, true); S.pose(lose, 'hit'); S.move(lose, lose.x + d * 60, -50, 300); S.spin(lose, d * 540, 360); S.later(() => end(win, lose, 'BURN!'), 420) }, 340) }, 380) }
          else { S.say('SUBSTITUTION!', w / 2, -62, '#a3e635'); const d = win.x < lose.x ? 1 : -1;                    // the 'victim' was a log: he wins
            S.pose(lose, 'dash'); S.streak(lose.x, -30, lose.x - d * 8, -30, '#fff', 100); S.move(lose, win.x + (win.x < lose.x ? 1 : -1) * 6, -30, 90); S.later(() => {});
            S.move(win, lose.x, -30, 100, 'ease-out'); S.later(() => { S.pose(win, 'punch'); S.mini(win.x, -30, 30); S.flash(.6); log(win.x, -28); S.poof(win.x, -30, 5); S.move(win, win.x - d * 30, -30, 100); S.pose(lose, 'punch'); S.face(lose, -d);
              S.later(() => { S.mini(win.x, -30, 34); S.pose(win, 'hit'); S.boom(win.x, -30, false); S.move(win, win.x - d * 60, -48, 300); S.spin(win, -d * 540, 340); S.later(() => end(lose, win, 'GOTCHA!'), 420) }, 160) }, 120) }
        }, 1050);
      }, 600);
    }); };
    const ctx = { S, w, h, A, B: Bn, ORG, PUR, mask, wp, hide: () => [A, Bn].forEach(f => S.vis(f, 0, 0)), restore: () => { S.reset([A, Bn]); S.vis(A, 1, 0); S.vis(Bn, 1, 0) } };
    return S.begin('ninja', actMain, ctx);
  };

  /* ================= GOLDEN WARRIOR ================= */
  B.warrior = function (c) {
    const S = stage(c), w = S.w, h = S.h, RED = '#ef4444', BLU = '#38bdf8', hair = '<path d="M-6.5 -2 L-9 -12 L-3.5 -7.5 L-1 -16 L2 -8 L6.5 -13 L6.5 -2Z" fill="#fde047" stroke="#111" stroke-width="1.3" stroke-linejoin="round"/>';
    glow(c, '250,204,21', 'hxthrob .5s ease-in-out infinite'); const A = S.fig(RED, w * .25, 1, hair), Bn = S.fig(BLU, w * .75, -1, hair);
    const hairOn = on => [A, Bn].forEach(f => { const g = f.svg.querySelector('.acc'); g.style.opacity = on ? 1 : 0; f.el.classList.toggle('aura', !!on) });
    const bolt = (x, y) => { const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'hxsvg hxzap'); svg.setAttribute('width', 90); svg.setAttribute('height', 90); svg.style.cssText = 'left:' + (x - 45) + 'px;top:' + (y - 45) + 'px'; let px = 45, py = 5, d = 'M45 5'; for (let k = 0; k < 6; k++) { px += rnd(-14, 14); py += rnd(8, 14); d += 'L' + px.toFixed(1) + ' ' + py.toFixed(1) } svg.innerHTML = '<path d="' + d + '"/>'; if (c.alive < 30) { c.root.appendChild(svg); c.alive++; svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).onfinish = () => { c.alive--; svg.remove() } } };
    const finish = (win, lose, word) => { S.banner(word, win.x, '#f59e0b', '#fde047'); S.pose(win, 'win'); S.dizzy(lose); S.later(() => { hairOn(false); S.reset([A, Bn]); fin() }, 1100) };
    let fin = () => {}; const actMain = done => {
      fin = done; S.vis(A, 1, 100); S.vis(Bn, 1, 100); S.put(A, w * .25, -30); S.put(Bn, w * .75, -30); S.face(A, 1); S.face(Bn, -1); S.pose(A, 'charge'); S.pose(Bn, 'charge'); hairOn(false);
      S.say('POWER UP!', w / 2, -62, '#fde047', 17);                              // 1. power up
      for (let k = 0; k < 8; k++) S.later(() => { bolt(rnd(A.x - 14, A.x + 14), -30); bolt(rnd(Bn.x - 14, Bn.x + 14), -30); for (const f of [A, Bn]) S.spawn('hxrk', 'left:' + (f.x + rnd(-16, 16)) + 'px;top:' + (h + 4) + 'px', '', [{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + rnd(-8, 8) + 'px,' + (-rnd(36, 70)) + 'px) rotate(200deg)', opacity: 0 }], rnd(600, 900)) }, k * 90);
      S.later(() => { S.flash(1); hairOn(true); S.ring(A.x, -30, '#fde047', 50, 600); S.ring(Bn.x, -30, '#fde047', 50, 600); S.ring(w / 2, -30, '#fff', 60, 700); S.jolt(2) }, 780);
      S.later(() => S.blitz([A, Bn], 15, () => {                                   // 2. supersonic blitz, then 3. beam struggle
        const win = coin() ? A : Bn, lose = win === A ? Bn : A; S.vis(A, 1, 0); S.vis(Bn, 1, 0); S.put(A, w * .08, -30); S.put(Bn, w * .92, -30); S.face(A, 1); S.face(Bn, -1); S.pose(A, 'charge'); S.pose(Bn, 'charge');
        S.say('ENERGY BLAST!', w / 2, -62, '#38bdf8', 16); S.orb(A.x + 10, -30, RED, 500); S.orb(Bn.x - 10, -30, BLU, 500);
        S.later(() => {
          const bl = S.spawn('hxbm', 'left:' + (A.x + 6) + 'px;top:-36px;width:' + (w - 24) + 'px;transform-origin:0 50%;--sc:' + RED, '', [{ transform: 'scaleX(.5)' }, { transform: 'scaleX(.5)' }], 1700), br = S.spawn('hxbm', 'left:' + (A.x + 6) + 'px;top:-36px;width:' + (w - 24) + 'px;transform-origin:100% 50%;--sc:' + BLU, '', [{ transform: 'scaleX(.5)' }, { transform: 'scaleX(.5)' }], 1700);
          if (!bl || !br) return finish(win, lose, 'K.O.!'); bl.getAnimations()[0].cancel(); br.getAnimations()[0].cancel(); bl.style.transform = 'scaleX(.5)'; br.style.transform = 'scaleX(.5)'; bl.style.transition = br.style.transition = 'transform .14s linear';
          const orb = S.mk('<i class="hxfb" style="display:block;transform:scale(.55)"></i>', w / 2, -30, 36, 36, '', 1); let p = .5, n = 0;
          const iv = setInterval(() => { if (FXH.cur !== c) return clearInterval(iv); n++; p += rnd(-.12, .12) + (n > 6 ? (win === A ? .12 : -.12) : 0); p = Math.max(.12, Math.min(.88, p)); bl.style.transform = 'scaleX(' + p + ')'; br.style.transform = 'scaleX(' + (1 - p) + ')'; S.put(orb, A.x + 6 + (w - 24) * p, -30); S.jolt(1); if (n % 2 === 0) bolt(orb.x, -30);
            if (n >= 12) { clearInterval(iv); bl.remove(); br.remove(); c.alive -= 2; orb.el.remove(); S.boom(lose.x, -30, true); S.crack(lose.x, 8); S.pose(lose, 'hit'); S.move(lose, lose.x + (lose === A ? -50 : 50), -58, 360); S.spin(lose, 720, 420); S.later(() => finish(win, lose, 'MAX BLAST!'), 450) } }, 140); c.tm.push(iv);
        }, 520);
      }), 1250);
    };
    const ctx = { S, w, h, A, B: Bn, RED, BLU, hairOn, hide: () => { [A, Bn].forEach(f => S.vis(f, 0, 0)); hairOn(false) }, restore: () => { S.reset([A, Bn]); S.vis(A, 1, 0); S.vis(Bn, 1, 0); hairOn(false) } };
    return S.begin('warrior', actMain, ctx);
  };

  /* ================= PIRATE BOUNTY ================= */
  B.bounty = function (c) {
    const S = stage(c), w = S.w, h = S.h, hatSvg = '<ellipse cx="0" cy="-5.5" rx="11" ry="3" fill="#f5d77a" stroke="#111" stroke-width="1.2"/><path d="M-6 -5.5 Q0 -15 6 -5.5Z" fill="#f5d77a" stroke="#111" stroke-width="1.2"/><rect x="-6" y="-7.6" width="12" height="2.2" fill="#dc2626"/>', band = '<path d="M-6.5 -3 L6.5 -3 L6.5 -6 L-6.5 -6Z" fill="#1e90ff" stroke="#111" stroke-width="1"/>';
    glow(c, '180,120,40'); const P = S.fig('#dc2626', w * .28, 1, hatSvg), R = S.fig('#1e90ff', w * .72, -1, band);
    const arm = (f, tx, ty, ms) => { const d = Math.hypot(tx - f.x, ty - f.y), an = Math.atan2(ty - f.y, tx - f.x); S.spawn('hxarm2', 'left:' + f.x + 'px;top:' + (f.y - 3) + 'px;width:' + d + 'px;transform-origin:0 50%', '', [{ transform: 'rotate(' + an + 'rad) scaleX(.05)' }, { transform: 'rotate(' + an + 'rad) scaleX(1)', offset: .35 }, { transform: 'rotate(' + an + 'rad) scaleX(1)', offset: .6 }, { transform: 'rotate(' + an + 'rad) scaleX(.05)' }], ms || 260); S.spawn('hxfist', 'left:' + (f.x - 11) + 'px;top:' + (f.y - 11) + 'px', '', [{ transform: 'translate(0,0) scale(.6)' }, { transform: 'translate(' + (tx - f.x) + 'px,' + (ty - f.y) + 'px) scale(1.2)', offset: .35 }, { transform: 'translate(' + (tx - f.x) + 'px,' + (ty - f.y) + 'px) scale(1.2)', offset: .6 }, { transform: 'translate(0,0) scale(.6)' }], ms || 260) };
    const end = (win, lose, word) => { S.banner(word, win.x, '#ef4444', '#fde047'); S.pose(win, 'win'); for (let i = 0; i < 8; i++) S.spawn('hxcoin', 'left:' + win.x + 'px;top:-40px', '', [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + rnd(-40, 40) + 'px,' + (-rnd(14, 40)) + 'px) scale(.9)', opacity: 1, offset: .5 }, { transform: 'translate(' + rnd(-60, 60) + 'px,' + rnd(20, 50) + 'px) scale(.7)', opacity: 0 }], 900); S.vis(lose, 0, 300); S.later(() => { S.reset([P, R]); S.vis(P, 1, 150); S.vis(R, 1, 150); fin() }, 1100) };
    let fin = () => {}; const actMain = done => {
      fin = done; S.vis(P, 1, 100); S.vis(R, 1, 100); S.put(P, w * .28, -30); S.put(R, w * .72, -30); S.face(P, 1); S.face(R, -1); S.pose(P, 'idle'); S.pose(R, 'idle');
      const wins = coin(.7) ? P : R, loses = wins === P ? R : P;
      S.say(wins === P ? 'RAPID PUNCH!' : 'CANNON FIRE!', w / 2, -62, '#fde047', 16);
      if (wins === P) {                                                            // rubber-punch barrage
        S.later(() => { S.pose(P, 'punch'); for (let k = 0; k < 7; k++) S.later(() => { const ty = -30 + rnd(-14, 14), tx = R.x + rnd(-6, 6); arm(P, tx, ty, 220); S.later(() => { S.mini(tx, ty, rnd(20, 32)); S.flash(.4); S.pose(R, 'hit'); S.move(R, R.x + 5, -30 + rnd(-4, 4), 60); S.jolt(1) }, 80) }, k * 95);
          S.later(() => { S.boom(R.x, -30, true); S.move(R, R.x + 70, -60, 340); S.spin(R, 720, 380); S.later(() => end(P, R, 'BOUNTY +100M!'), 420) }, 800) }, 380);
      } else {                                                                      // cannonball: the pirate tries to bounce it back, and fails
        S.later(() => { S.pose(R, 'punch'); S.spawn('hxball', 'left:' + (R.x - 9) + 'px;top:-39px', '', [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + (P.x - R.x) + 'px,0)', opacity: 1 }], 260); S.streak(R.x, -30, P.x, -30, '#111', 200, 6);
          S.later(() => { S.scaleX(P, 2, 300); S.mini(P.x + 8, -30, 34); S.later(() => { S.boom(P.x, -30, true); S.pose(P, 'hit'); S.spawn('hxcall', 'left:' + P.x + 'px;top:-60px;font-size:18px', '👒', [{ transform: 'translate(-50%,0) rotate(0deg)', opacity: 1 }, { transform: 'translate(-50%,-60px) rotate(720deg)', opacity: 1, offset: .6 }, { transform: 'translate(-50%,10px) rotate(900deg)', opacity: 0 }], 900); S.move(P, P.x - 60, -52, 340); S.spin(P, -720, 380); S.later(() => end(R, P, 'WANTED!'), 420) }, 140) }, 250) }, 350);
      }
    };
    const ctx = { S, w, h, A: P, B: R, P, R, arm, hide: () => [P, R].forEach(f => S.vis(f, 0, 0)), restore: () => { S.reset([P, R]); S.vis(P, 1, 0); S.vis(R, 1, 0) } };
    return S.begin('bounty', actMain, ctx);
  };

  /* ================= MOON MAGIC ================= */
  B.magical = function (c) {
    const S = stage(c), w = S.w, h = S.h, tails = '<path d="M-6 0 Q-15 5 -12 14 M6 0 Q15 5 12 14" stroke="#f472b6" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M-5 -6 L-12 -10 L-11 -2Z M5 -6 L12 -10 L11 -2Z" fill="#ef4444" stroke="#111" stroke-width=".9"/>';
    glow(c, '244,114,182'); const H = S.fig('#f472b6', w * .3, 1, tails, { len: 8, col: '#fde047' });
    const Mo = S.mk(SVG('0 0 40 36', '<path d="M6 10 L10 0 L16 8M34 10 L30 0 L24 8" fill="#6d28d9" stroke="#111" stroke-width="2"/><ellipse cx="20" cy="22" rx="17" ry="13" fill="#a78bfa" stroke="#111" stroke-width="2.4"/><circle cx="14" cy="19" r="3.4" fill="#fff" stroke="#111" stroke-width="1.4"/><circle cx="26" cy="19" r="3.4" fill="#fff" stroke="#111" stroke-width="1.4"/><circle cx="14.6" cy="19.4" r="1.4" fill="#ef4444"/><circle cx="26.6" cy="19.4" r="1.4" fill="#ef4444"/><path d="M11 27 L15 31 L19 27 L23 31 L27 27 L30 29" fill="none" stroke="#111" stroke-width="2" stroke-linejoin="round"/>', 36, 32), w * .72, -28, 18, 16, '', 0);
    const hearts = (x, y, n) => { for (let i = 0; i < n; i++) S.spawn('hxsr ht', 'left:' + (x - 6) + 'px;top:' + (y - 6) + 'px;--c:#f472b6;font-size:' + rnd(12, 18) + 'px', '♥', [{ transform: 'translate(0,0) scale(.2)', opacity: 0 }, { transform: 'translate(' + rnd(-26, 26) + 'px,' + (-rnd(10, 30)) + 'px) scale(1.2)', opacity: 1, offset: .35 }, { transform: 'translate(' + rnd(-40, 40) + 'px,' + (-rnd(36, 70)) + 'px) scale(.6)', opacity: 0 }], rnd(800, 1200)) };
    let fin = () => {}; const actMain = done => {
      fin = done; S.vis(H, 1, 100); S.put(H, w * .3, -30); S.pose(H, 'idle'); S.face(H, 1); S.vis(Mo, 0, 0); S.put(Mo, w * .72, -28); const win = coin(.78) ? H : Mo;
      S.say('GRRR!', w * .72, -60, '#c4b5fd', 16); S.later(() => { S.vis(Mo, 1, 0); S.poof(Mo.x, -28, 6); S.flash(.4); S.bang(Mo.x, -50, 'ROAR!', 70, '#a78bfa', '#4c1d95'); Mo.fl.animate([{ scale: '1 1' }, { scale: '1.3 1.3', offset: .3 }, { scale: '1 1' }], { duration: 500 }) }, 200);
      S.later(() => { S.pose(H, 'dash'); S.streak(Mo.x, -28, H.x, -30, '#7c3aed', 120, 5); S.move(Mo, H.x + 28, -28, 120, 'ease-in'); S.later(() => { S.mini(H.x + 14, -30, 30); S.pose(H, 'hit'); S.flash(.6); S.move(H, H.x - 30, -30, 160); S.spin(H, -40, 260); S.move(Mo, w * .66, -28, 260) }, 130) }, 900);
      S.later(() => {                                                              // transformation!
        S.say('MOON POWER!', w * .45, -64, '#f9a8d4', 17); S.move(H, w * .34, -50, 300, 'ease-out'); S.pose(H, 'jump'); S.freeze(260, .9); S.flash(1);
        for (let k = 0; k < 4; k++) { const cols = ['#f472b6', '#fde047', '#93c5fd', '#c084fc']; S.spawn('hxrib', 'left:' + (H.x - 20) + 'px;top:' + (-50 - 4) + 'px;width:40px;--sc:' + cols[k], '', [{ transform: 'rotate(' + (k * 45) + 'deg) scaleX(.2)', opacity: 1 }, { transform: 'rotate(' + (k * 45 + 540) + 'deg) scaleX(1.5)', opacity: 1, offset: .6 }, { transform: 'rotate(' + (k * 45 + 720) + 'deg) scaleX(2.2)', opacity: 0 }], 800, k * 40) }
        S.ring(H.x, -50, '#f9a8d4', 50, 700); try { fxcStars(c.x0 + H.x, c.y0 - 50, 12) } catch (e) { } hearts(H.x, -50, 5);
      }, 1500);
      S.later(() => {
        S.pose(H, 'charge'); S.say('SPARKLE BEAM!', w * .5, -64, '#fde047', 16); S.orb(H.x + 10, -50, '#f472b6', 450, 2);
        if (win === H) S.later(() => { S.beam(H.x + 8, Mo.x, -50, '#f472b6', 520); S.later(() => { S.boom(Mo.x, -28, false); hearts(Mo.x, -28, 8); S.vis(Mo, 0, 250); S.pose(H, 'win'); S.banner('SPARKLE!', H.x, '#f472b6', '#fde047') }, 150) }, 480);
        else S.later(() => { S.streak(Mo.x, -28, H.x, -50, '#7c3aed', 150, 6); S.spawn('hxcall', 'left:' + Mo.x + 'px;top:-40px;font-size:16px', '🪄', [{ transform: 'translate(-50%,0)', opacity: 1 }, { transform: 'translate(-50%,-30px) rotate(360deg)', opacity: 0 }], 600); S.mini(H.x, -50, 34); S.boom(H.x, -50, false); S.pose(H, 'hit'); S.move(H, H.x - 50, -20, 300); S.spin(H, -540, 340); Mo.fl.animate([{ scale: '1 1' }, { scale: '1.5 1.5' }], { duration: 400, fill: 'forwards' }); S.later(() => S.banner('OH NO!', Mo.x, '#7c3aed', '#fde047'), 300) }, 480);
      }, 2400);
      S.later(() => fin(), 3900);
    };
    const ctx = { S, w, h, A: H, B: Mo, H, Mo, hearts, hide: () => { S.vis(H, 0, 0); S.vis(Mo, 0, 0) }, restore: () => { S.vis(H, 1, 0); S.put(H, w * .3, -30); S.pose(H, 'idle'); S.vis(Mo, 0, 0) } };
    return S.begin('magical', actMain, ctx);
  };

  /* ================= MECHA ALERT ================= */
  B.mecha = function (c) {
    const S = stage(c), w = S.w, h = S.h;
    mk('hxwarn', '', '', c.root); mk('hxhaz', '', '', c.root);
    const Ro = S.mk(SVG('0 0 34 40', '<rect x="9" y="2" width="16" height="12" rx="2" fill="#e5e7eb" stroke="#111" stroke-width="2.4"/><rect x="12" y="6" width="10" height="3.4" fill="#22d3ee" stroke="#111" stroke-width="1"/><rect x="4" y="15" width="26" height="14" rx="2" fill="#3b82f6" stroke="#111" stroke-width="2.4"/><circle cx="17" cy="22" r="3" fill="#fde047" stroke="#111" stroke-width="1.2"/><rect x="5" y="30" width="8" height="9" fill="#e5e7eb" stroke="#111" stroke-width="2.2"/><rect x="21" y="30" width="8" height="9" fill="#e5e7eb" stroke="#111" stroke-width="2.2"/><rect x="0" y="16" width="5" height="11" fill="#ef4444" stroke="#111" stroke-width="2"/><rect x="29" y="16" width="5" height="11" fill="#ef4444" stroke="#111" stroke-width="2"/>', 30, 36), w * .2, -30, 15, 18, '', 1);
    const Ka = S.mk(SVG('0 0 44 40', '<path d="M2 34 L8 20 L14 24 L18 8 L24 20 L30 6 L34 22 L42 30 L40 38 L6 38Z" fill="#7c3aed" stroke="#111" stroke-width="2.4" stroke-linejoin="round"/><circle cx="25" cy="24" r="3" fill="#fde047" stroke="#111" stroke-width="1.2"/><path d="M18 32 L22 29 L26 32 L30 29 L34 32" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>', 36, 34), w * .8, -30, 18, 17, '', 0);
    const msl = (k, tx, ty) => { const sx = Ro.x + 12, sy = -34 + k * 3, mid = rnd(-26, -8); S.spawn('hxmsl', 'left:' + (sx - 5) + 'px;top:' + (sy - 2) + 'px', '', [{ transform: 'translate(0,0)' }, { transform: 'translate(' + (tx - sx) * .5 + 'px,' + (mid - sy) + 'px)', offset: .5 }, { transform: 'translate(' + (tx - sx) + 'px,' + (ty - sy) + 'px)' }], 360, k * 70); S.later(() => S.streak(sx, sy, tx, ty, '#e5e7eb', 200), k * 70 + 40); S.later(() => { S.boom(tx, ty, false) }, k * 70 + 340) };
    let fin = () => {}; const actMain = done => {
      fin = done; S.vis(Ro, 0, 0); S.vis(Ka, 0, 0); S.put(Ro, w * .2, -30); S.put(Ka, w * .8, -30); Ka.fl.style.scale = '1 1'; const win = coin(.7) ? Ro : Ka;
      S.say('ALERT!', w / 2, -62, '#fca5a5', 17); S.later(() => { S.vis(Ka, 1, 0); S.flash(.5); S.jolt(2); S.poof(Ka.x, -12, 5); S.bang(Ka.x, -52, 'GRAAH!', 72, '#c4b5fd', '#6d28d9') }, 300);
      S.later(() => { S.vis(Ro, 1, 0); S.streak(-30, -60, Ro.x, -30, '#22d3ee', 200, 4); S.say('MECHA LAUNCH!', w * .25, -62, '#67e8f9', 14); S.flash(.4) }, 800);
      S.later(() => { S.say('MISSILES AWAY!', w * .5, -64, '#fde047', 15); for (let k = 0; k < 6; k++) msl(k, Ka.x + rnd(-10, 10), -30 + rnd(-12, 12)); S.later(() => Ka.fl.animate([{ rotate: '0deg' }, { rotate: '-10deg', offset: .3 }, { rotate: '0deg' }], { duration: 400 }), 500) }, 1400);
      S.later(() => {                                                              // rocket punch (or kaiju tail whip)
        if (win === Ro) { S.say('ROCKET PUNCH!', w * .4, -64, '#fb923c', 15); S.spawn('hxfist', 'left:' + (Ro.x + 10) + 'px;top:-41px;width:26px;height:26px;background:radial-gradient(circle at 35% 30%,#fff,#9ca3af 55%,#374151)', '', [{ transform: 'translate(0,0)' }, { transform: 'translate(' + (Ka.x - Ro.x - 20) + 'px,0)', offset: .35 }, { transform: 'translate(' + (Ka.x - Ro.x - 20) + 'px,0)', offset: .55 }, { transform: 'translate(0,0)' }], 600); S.streak(Ro.x + 10, -30, Ka.x - 10, -30, '#9ca3af', 220, 4); S.later(() => { S.mini(Ka.x - 12, -30, 40); S.flash(.9); S.jolt(2); Ka.fl.animate([{ rotate: '0deg' }, { rotate: '14deg', offset: .3 }, { rotate: '0deg' }], { duration: 300 }) }, 220) }
        else { S.say('TAIL WHIP!', w * .6, -64, '#c4b5fd', 15); S.streak(Ka.x, -22, Ro.x + 8, -30, '#a78bfa', 200, 6); S.later(() => { S.mini(Ro.x + 14, -30, 40); S.flash(.9); S.jolt(2); S.move(Ro, Ro.x - 20, -30, 160); Ro.fl.animate([{ rotate: '0deg' }, { rotate: '-20deg', offset: .3 }, { rotate: '0deg' }], { duration: 300 }) }, 180) }
      }, 2300);
      S.later(() => {                                                              // finisher
        const [a, b, col] = win === Ro ? [Ro, Ka, '#22d3ee'] : [Ka, Ro, '#a78bfa']; S.say(win === Ro ? 'LASER!!' : 'DEATH BREATH!', w / 2, -64, col, 17); S.orb(a.x + (win === Ro ? 12 : -12), -30, col, 450, 2);
        S.later(() => { S.beam(a.x + (win === Ro ? 12 : -12), b.x, -30, col, 560); S.later(() => { S.boom(b.x, -30, true); S.crack(b.x, 6); S.vis(b, 0, 300); S.banner(win === Ro ? 'VICTORY!' : 'DEFEAT...', a.x, win === Ro ? '#3b82f6' : '#7c3aed', '#fde047') }, 160) }, 470);
      }, 3000);
      S.later(() => fin(), 4700);
    };
    const ctx = { S, w, h, A: Ro, B: Ka, Ro, Ka, hide: () => { S.vis(Ro, 0, 0); S.vis(Ka, 0, 0) }, restore: () => { S.put(Ro, w * .2, -30); S.put(Ka, w * .8, -30); S.vis(Ro, 1, 0); S.vis(Ka, 0, 0) } };
    return S.begin('mecha', actMain, ctx);
  };

  /* ================= SOUL SLASH ================= */
  B.slash = function (c) {
    const S = stage(c), w = S.w, h = S.h, wp = { len: 15, col: '#f3f4f6' };
    const A = S.fig('#fff', w * .14, 1, '', wp), Bn = S.fig('#dc2626', w * .86, -1, '', wp);
    const petals = n => { for (let i = 0; i < n; i++) S.spawn('hxpetal', 'left:-6px;top:' + rnd(-60, h + 6) + 'px', '', [{ transform: 'translate(0,0) rotate(0deg)', opacity: 0 }, { opacity: 1, offset: .1 }, { transform: 'translate(' + (w + 20) + 'px,' + rnd(-14, 24) + 'px) rotate(' + rnd(300, 900) + 'deg)', opacity: 0 }], rnd(900, 1500), rnd(0, 500)) };
    const cutline = () => { const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'hxsvg'); svg.setAttribute('width', w + 80); svg.setAttribute('height', h + 80); svg.innerHTML = '<line x1="' + (40 + w * .25) + '" y1="34" x2="' + (40 + w * .75) + '" y2="' + (46 + h) + '" stroke="#111" stroke-width="5" stroke-linecap="round"/><line x1="' + (40 + w * .25) + '" y1="34" x2="' + (40 + w * .75) + '" y2="' + (46 + h) + '" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'; c.root.appendChild(svg); svg.animate([{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .6 }, { opacity: 0 }], { duration: 800 }).onfinish = () => svg.remove(); try { c.btn.animate([{ transform: 'translate(0,0) skewX(0)' }, { transform: 'translate(4px,1px) skewX(-8deg)', offset: .2 }, { transform: 'translate(-2px,0) skewX(3deg)', offset: .5 }, { transform: 'translate(0,0) skewX(0)' }], { duration: 500, easing: 'ease-out' }) } catch (e) { } };
    let fin = () => {}; const actMain = done => {
      fin = done; S.vis(A, 1, 100); S.vis(Bn, 1, 100); S.put(A, w * .14, -30); S.put(Bn, w * .86, -30); S.face(A, 1); S.face(Bn, -1); S.pose(A, 'idle'); S.pose(Bn, 'idle'); const win = coin() ? A : Bn, lose = win === A ? Bn : A, both = coin(.2);
      S.say('…', w / 2, -52, '#e5e7eb', 22); petals(5);                            // stand-off
      S.later(() => { S.say('…!', w / 2, -52, '#fca5a5', 24); petals(4); S.pose(A, 'charge'); S.pose(Bn, 'charge') }, 700);
      S.later(() => {                                                              // the blink
        S.flash(1); S.freeze(380, .94); S.vlines(300);
        for (const f of [A, Bn]) { const to = f === A ? w * .86 : w * .14; S.streak(f.x, -30, to, -30, f.col === '#fff' ? '#111' : f.col, 220, 6); S.move(f, to, -30, 60, 'linear'); S.face(f, f === A ? 1 : -1); S.pose(f, 'punch') }
        S.spawn('hxst', 'left:0;top:-34px;width:' + w + 'px;height:7px;--sc:#fff', '', [{ opacity: 1, transform: 'scaleX(0)' }, { opacity: 1, transform: 'scaleX(1)', offset: .15 }, { opacity: 1, offset: .6 }, { opacity: 0 }], 520);
      }, 1500);
      S.later(() => {                                                              // after the cut
        S.say('ZAN!', w / 2, -60, '#fff', 20); cutline(); S.jolt(3); petals(6);
        for (let i = 0; i < 9; i++) { const a = rnd(0, 6.283); S.spawn('hxpetal', 'left:' + lose.x + 'px;top:-30px', '', [{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * rnd(20, 70) + 'px,' + Math.sin(a) * rnd(14, 40) + 'px) rotate(' + rnd(-400, 400) + 'deg)', opacity: 0 }], rnd(600, 1000)) }
        if (both) { S.pose(A, 'hit'); S.pose(Bn, 'hit'); S.boom(w / 2, -30, false); S.banner('DRAW!', w / 2, '#6b7280', '#e5e7eb') }
        else { S.pose(lose, 'hit'); S.spin(lose, lose === A ? -540 : 540, 500); S.move(lose, lose.x + (lose === A ? -26 : 26), -6, 420, 'cubic-bezier(.5,0,1,.6)'); S.pose(win, 'idle'); S.later(() => { S.squash(); S.dizzy(lose); S.banner('ONE CUT!', win.x, '#111', '#fff') }, 440) }
      }, 2000);
      S.later(() => fin(), 3500);
    };
    const ctx = { S, w, h, A, B: Bn, wp, petals, cutline, hide: () => [A, Bn].forEach(f => S.vis(f, 0, 0)), restore: () => { S.reset([A, Bn], [w * .14, w * .86]); S.vis(A, 1, 0); S.vis(Bn, 1, 0); S.pose(A, 'idle'); S.pose(Bn, 'idle'); S.face(A, 1); S.face(Bn, -1) } };
    return S.begin('slash', actMain, ctx);
  };

  /* ================= BREATHING BLADE ================= */
  B.checker = function (c) {
    const S = stage(c), w = S.w, h = S.h, scarf = '<path d="M-6.5 3 L6.5 3 L6.5 7.4 L-6.5 7.4Z" fill="#14803c" stroke="#111" stroke-width="1"/><path d="M-6.5 3 L0 3 L0 5.2 L-6.5 5.2Z M0 5.2 L6.5 5.2 L6.5 7.4 L0 7.4Z" fill="#111"/>', wp = { len: 13, col: '#38bdf8' };
    glow(c, '52,211,153'); const Hr = S.fig('#14803c', w * .22, 1, scarf, wp);
    const De = S.mk(SVG('0 0 40 44', '<path d="M4 10 L9 0 L15 9M36 10 L31 0 L25 9" fill="#1f2937" stroke="#111" stroke-width="2"/><path d="M6 14 Q20 2 34 14 L38 40 L2 40Z" fill="#111827" stroke="#7f1d1d" stroke-width="2.4"/><path d="M11 19 L18 22 M29 19 L22 22" stroke="#ef4444" stroke-width="3.4" stroke-linecap="round"/><path d="M12 30 L16 34 L20 30 L24 34 L28 30" fill="none" stroke="#ef4444" stroke-width="1.8" stroke-linejoin="round"/>', 34, 38), w * .74, -30, 17, 19, '', 0);
    const swirl = (x, y, col, glowc) => { const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'hxsvg'); svg.setAttribute('width', 120); svg.setAttribute('height', 120); svg.style.cssText = 'left:' + (x - 60) + 'px;top:' + (y - 60) + 'px;overflow:visible;filter:drop-shadow(0 0 5px ' + glowc + ')'; let d = ''; for (let k = 0; k < 3; k++) d += '<ellipse cx="60" cy="60" rx="' + (24 + k * 12) + '" ry="' + (11 + k * 5) + '" fill="none" stroke="' + col + '" stroke-width="' + (4.5 - k) + '" stroke-linecap="round" pathLength="1" stroke-dasharray=".3 .7" transform="rotate(' + (k * 60) + ' 60 60)"><animate attributeName="stroke-dashoffset" from="0" to="-1" dur="' + (.34 + k * .08) + 's" repeatCount="3"/></ellipse>'; svg.innerHTML = d; if (c.alive < 30) { c.root.appendChild(svg); c.alive++; svg.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: .2 }, { opacity: 1, offset: .7 }, { opacity: 0, transform: 'scale(1.3)' }], { duration: 1000 }).onfinish = () => { c.alive--; svg.remove() } } };
    const slashes = (col, n) => { for (let k = 0; k < n; k++) S.later(() => { const a = rnd(-.9, .9), x0 = De.x - 24, x1 = De.x + 24, y0 = -30 - Math.sin(a) * 20, y1 = -30 + Math.sin(a) * 20; S.streak(x0, y0, x1, y1, col, 160, 4); S.mini(De.x + rnd(-10, 10), -30 + rnd(-10, 10), rnd(18, 30)); S.flash(.4); De.fl.animate([{ rotate: '0deg' }, { rotate: rnd(-12, 12) + 'deg', offset: .3 }, { rotate: '0deg' }], { duration: 180 }) }, k * 110) };
    let fin = () => {}; const actMain = done => {
      fin = done; S.vis(Hr, 1, 100); S.vis(De, 0, 0); S.put(Hr, w * .22, -30); S.put(De, w * .74, -30); S.pose(Hr, 'idle'); S.face(Hr, 1); Hr.wp.col = '#38bdf8'; De.fl.style.scale = '1 1'; const heroWins = coin(.78);
      S.say('...', w * .5, -52, '#e5e7eb', 20); S.later(() => { S.vis(De, 1, 0); S.poof(De.x, -26, 7); S.flash(.5); S.bang(De.x, -56, 'GRRR!', 70, '#fca5a5', '#7f1d1d'); S.jolt(2) }, 300);
      S.later(() => { S.pose(Hr, 'dash'); S.say('WATER FORM!', w * .4, -64, '#38bdf8', 16); S.streak(Hr.x, -30, De.x - 10, -30, '#38bdf8', 200, 5); S.move(Hr, De.x - 26, -30, 100, 'ease-out'); S.later(() => { S.pose(Hr, 'punch'); swirl(De.x, -30, '#38bdf8', '#0ea5e9'); slashes('#38bdf8', 4); for (let i = 0; i < 6; i++) S.spawn('hxdr', 'left:' + (De.x + rnd(-24, 24)) + 'px;top:-30px', '', [{ transform: 'translate(0,0) scale(.6)', opacity: 1 }, { transform: 'translate(' + rnd(-30, 30) + 'px,' + (-rnd(10, 40)) + 'px) scale(1)', opacity: 1, offset: .4 }, { transform: 'translate(' + rnd(-40, 40) + 'px,' + rnd(10, 30) + 'px)', opacity: 0 }], 800) }, 110) }, 700);
      S.later(() => { Hr.wp.col = '#fb923c'; S.pose(Hr, 'dash'); S.say('FLAME FORM!', w * .4, -64, '#fb923c', 16); S.move(Hr, De.x - 28, -34, 90, 'ease-out'); S.later(() => { S.pose(Hr, 'kick'); swirl(De.x, -30, '#fb923c', '#f97316'); for (let k = 0; k < 3; k++) S.streak(De.x - 26, -44 + k * 10, De.x + 26, -26 + k * 10, '#fb923c', 200, 4); slashes('#fde047', 3); S.boom(De.x, -30, false); De.fl.animate([{ translate: '0 0' }, { translate: '10px -6px', offset: .3 }, { translate: '0 0' }], { duration: 400 }) }, 100) }, 1700);
      S.later(() => {                                                              // final form (or the demon hits back first)
        if (!heroWins) { S.say('NO...', Hr.x, -64, '#fca5a5', 16); S.streak(De.x, -30, Hr.x, -30, '#7f1d1d', 180, 8); S.later(() => { S.mini(Hr.x + 10, -30, 40); S.flash(.9); S.pose(Hr, 'hit'); S.move(Hr, Hr.x - 40, -30, 200); S.jolt(2); S.spin(Hr, -360, 300) }, 160) }
        S.later(() => { S.say('FINAL FORM!', w / 2, -66, '#fff', 18); S.pose(Hr, 'punch'); S.move(Hr, De.x - 30, -30, 80, 'ease-out'); S.freeze(300, .92); S.flash(1); S.later(() => { const a = rnd(-.6, .6); S.streak(De.x - 40, -30 - Math.sin(a) * 30, De.x + 40, -30 + Math.sin(a) * 30, '#fff', 260, 9); S.boom(De.x, -30, true); for (let i = 0; i < 12; i++) S.spawn('hxrk', 'left:' + (De.x + rnd(-14, 14)) + 'px;top:' + (-30 + rnd(-10, 10)) + 'px;background:#4b5563', '', [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + rnd(-26, 26) + 'px,' + (-rnd(20, 60)) + 'px)', opacity: 0 }], rnd(700, 1100)); S.vis(De, 0, 250); S.pose(Hr, 'win'); S.banner('SLAYED!', Hr.x, '#14803c', '#fde047') }, 120) }, heroWins ? 0 : 520);
      }, 2700);
      S.later(() => fin(), 4500);
    };
    const ctx = { S, w, h, A: Hr, B: De, Hr, De, swirl, slashes, hide: () => { S.vis(Hr, 0, 0); S.vis(De, 0, 0) }, restore: () => { S.put(Hr, w * .22, -30); S.pose(Hr, 'idle'); S.face(Hr, 1); S.vis(Hr, 1, 0); S.put(De, w * .74, -30); S.vis(De, 0, 0) } };
    return S.begin('checker', actMain, ctx);
  };

  /* ================= RPG WINDOW (isekai) ================= */
  B.isekai = function (c) {
    const S = stage(c), w = S.w, h = S.h, hair = '<path d="M-6.5 -2 L-8 -9 L-3 -6 L0 -11 L3 -6 L8 -9 L6.5 -2Z" fill="#60a5fa" stroke="#111" stroke-width="1.2" stroke-linejoin="round"/><path d="M-4 5 L-9 15 L9 15 L4 5Z" fill="#ef4444" stroke="#111" stroke-width="1" opacity=".9"/>', wp = { len: 12, col: '#e2e8f0' };
    glow(c, '96,165,250'); const Hr = S.fig('#60a5fa', w * .5, 1, hair, wp);
    const Tr = S.mk(SVG('0 0 60 34', '<rect x="2" y="6" width="38" height="20" rx="2" fill="#f59e0b" stroke="#111" stroke-width="2.4"/><path d="M40 12 L54 12 L58 20 L58 26 L40 26Z" fill="#fbbf24" stroke="#111" stroke-width="2.4" stroke-linejoin="round"/><path d="M44 14 L52 14 L55 20 L44 20Z" fill="#7dd3fc" stroke="#111" stroke-width="1.6"/><circle cx="14" cy="28" r="5" fill="#374151" stroke="#111" stroke-width="2.2"/><circle cx="46" cy="28" r="5" fill="#374151" stroke="#111" stroke-width="2.2"/><circle cx="57" cy="22" r="2" fill="#fde047"/>', 52, 30), -40, -22, 26, 15, '', 0);
    const sl = (x, k) => S.mk(SVG('0 0 32 26', '<path d="M3 24 Q1 8 16 6 Q31 8 29 24Z" fill="#4ade80" stroke="#111" stroke-width="2.2"/><circle cx="11" cy="16" r="2.6" fill="#fff" stroke="#111" stroke-width="1.2"/><circle cx="21" cy="16" r="2.6" fill="#fff" stroke="#111" stroke-width="1.2"/><circle cx="11.5" cy="16.4" r="1.1" fill="#111"/><circle cx="21.5" cy="16.4" r="1.1" fill="#111"/><path d="M11 21 Q16 24 21 21" fill="none" stroke="#111" stroke-width="1.6"/>', 26 * k, 21 * k), x, -22, 13 * k, 10.5 * k, '', 0);
    const Sm = sl(w * .72, 1), HP = S.mk('<i class="hxbar"><u></u></i>', w * .72, -48, 16, 3, '', 0), hpf = HP.el.querySelector('u');
    const dmg = (x, y, t, k) => S.spawn('hxdmg ' + (k || 'w'), 'left:' + x + 'px;top:' + y + 'px', t, [{ transform: 'translate(-50%,8px) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,-4px) scale(1.3)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-26px) scale(1)', opacity: 0 }], 900);
    let fin = () => {}; const actMain = done => {
      fin = done; S.vis(Hr, 1, 100); S.vis(Tr, 0, 0); S.vis(Sm, 0, 0); S.vis(HP, 0, 0); S.put(Hr, w * .5, -30); S.pose(Hr, 'idle'); S.face(Hr, 1); S.put(Tr, -40, -22); S.put(Sm, w * .78, -22); S.put(HP, w * .78, -48); hpf.style.transform = 'scaleX(1)'; const heroWins = coin(.8);
      S.later(() => { S.say('BEEEEP!', w * .2, -56, '#fde047', 17); S.vis(Tr, 1, 0); S.streak(-60, -22, w * .5, -22, '#f59e0b', 220, 7); S.vlines(0); S.move(Tr, w * .5 - 4, -22, 260, 'cubic-bezier(.5,0,1,.7)') }, 300);
      S.later(() => { S.flash(1); S.freeze(260, .9); S.mini(Hr.x, -30, 46); S.boom(Hr.x, -30, true); S.pose(Hr, 'hit'); S.move(Hr, Hr.x + 50, -150, 380, 'cubic-bezier(.2,.8,.4,1)'); S.spin(Hr, 1080, 450); S.move(Tr, w + 70, -22, 300, 'ease-in'); S.streak(Tr.x, -22, w + 70, -22, '#f59e0b', 200, 7); S.vlines(400); S.later(() => S.vis(Tr, 0, 0), 320) }, 560);
      S.later(() => { S.say('REINCARNATING...', w * .5, -66, '#a5f3fc', 14); S.ring(w * .5, -26, '#67e8f9', 70, 900); S.ring(w * .5, -26, '#fff', 50, 700); S.spawn('hxpil', 'left:' + (w * .5 - 12) + 'px;top:-110px;height:100px', '', [{ transform: 'scaleY(0)', opacity: 1 }, { transform: 'scaleY(1)', opacity: .95, offset: .3 }, { transform: 'scaleY(1)', opacity: 0 }], 800); S.put(Hr, w * .5, -150) }, 1300);
      S.later(() => { S.pose(Hr, 'jump'); S.move(Hr, w * .5, -26, 250, 'cubic-bezier(.6,0,1,.8)'); S.spin(Hr, 360, 250) }, 1650);
      S.later(() => { S.pose(Hr, 'win'); S.squash(); S.flash(.8); S.bang(w * .5, -54, 'LV.99!', 80, '#60a5fa', '#1e3a8a'); try { fxcStars(c.x0 + Hr.x, c.y0 - 26, 10) } catch (e) { } S.later(() => S.pose(Hr, 'idle'), 500) }, 1920);
      S.later(() => { S.vis(Sm, 1, 0); S.vis(HP, 1, 0); S.poof(Sm.x, -22, 5); S.say('SLIME APPEARED!', w * .72, -66, '#86efac', 13); S.face(Hr, 1) }, 2600);
      S.later(() => { S.pose(Hr, 'dash'); S.streak(Hr.x, -30, Sm.x - 14, -30, '#e2e8f0', 140, 4); S.move(Hr, Sm.x - 30, -30, 90, 'ease-out'); S.later(() => { S.pose(Hr, 'punch'); S.mini(Sm.x - 8, -30, 32); S.flash(.5); dmg(Sm.x, -38, '999', 'w'); hpf.style.transform = 'scaleX(.6)'; Sm.fl.animate([{ scale: '1 1' }, { scale: '1.3 .7', offset: .3 }, { scale: '1 1' }], { duration: 250 }) }, 100) }, 3100);
      S.later(() => { S.say('CRIT!', Sm.x, -64, '#fde047', 18); S.pose(Hr, 'kick'); S.mini(Sm.x - 8, -30, 40); S.flash(.8); S.jolt(1.5); dmg(Sm.x, -40, 'CRIT! 9999', 'y'); hpf.style.transform = 'scaleX(.2)'; Sm.fl.animate([{ scale: '1 1' }, { scale: '1.4 .6', offset: .3 }, { scale: '1 1' }], { duration: 250 }) }, 3550);
      S.later(() => {
        if (heroWins) { S.say('MEGA SLASH!', w / 2, -66, '#fff', 18); S.freeze(260, .92); S.flash(1); S.streak(Sm.x - 40, -48, Sm.x + 40, -14, '#fff', 240, 9); S.boom(Sm.x, -26, true); S.vis(Sm, 0, 200); S.vis(HP, 0, 200); S.pose(Hr, 'win'); for (let i = 0; i < 8; i++) S.spawn('hxcoin', 'left:' + Sm.x + 'px;top:-30px', '', [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + rnd(-40, 40) + 'px,' + (-rnd(16, 44)) + 'px)', opacity: 1, offset: .5 }, { transform: 'translate(' + rnd(-60, 60) + 'px,' + rnd(10, 40) + 'px)', opacity: 0 }], 900); S.later(() => { S.bang(w / 2, -52, 'LEVEL UP!', 100, '#fde047', '#3b82f6'); for (const x of [w * .25, w * .75]) S.spawn('hxpil', 'left:' + (x - 12) + 'px;top:-80px;height:' + (h + 90) + 'px', '', [{ transform: 'scaleY(0)', opacity: 1 }, { transform: 'scaleY(1)', opacity: .9, offset: .3 }, { transform: 'scaleY(1)', opacity: 0 }], 800) }, 380) }
        else { S.say('MISS...', Hr.x, -64, '#cbd5e1', 15); S.streak(Sm.x, -22, Hr.x, -28, '#4ade80', 160, 7); S.later(() => { S.mini(Hr.x + 8, -30, 40); S.boom(Hr.x, -30, false); S.pose(Hr, 'hit'); dmg(Hr.x, -40, '-9999', 'm'); S.move(Hr, Hr.x - 40, -10, 280); S.spin(Hr, -540, 320); S.later(() => { S.bang(w / 2, -52, 'GAME OVER', 100, '#9ca3af', '#111827'); S.say('CONTINUE? 3..2..1', w / 2, -70, '#fde047', 12) }, 300) }, 150) }
      }, 4100);
      S.later(() => fin(), 5700);
    };
    const ctx = { S, w, h, A: Hr, B: Sm, Hr, Tr, Sm, HP, dmg, hide: () => { [Hr, Tr, Sm, HP].forEach(f => S.vis(f, 0, 0)) }, restore: () => { S.put(Hr, w * .5, -30); S.pose(Hr, 'idle'); S.face(Hr, 1); S.vis(Hr, 1, 0); S.vis(Tr, 0, 0); S.vis(Sm, 0, 0); S.vis(HP, 0, 0) } };
    return S.begin('isekai', actMain, ctx);
  };
  window.FXSH = { stage, pick, coin, SVG, figStatic, glow, idle };
})();
