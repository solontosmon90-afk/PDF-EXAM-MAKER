/* v55: six more anime-flavoured answer effects (Store -> Effects). Pure client side: a few short-lived DOM pieces on Web
   Animations that remove themselves. Right answers: Katana slash, Light orbs, Mega beam, Power aura.
   Wrong answers: Cursed eye, Gloom. */
SHOP_EXTRA.push(
  ['e:slashfx', 'Effect: katana slashes cut across the screen with an impact frame and falling petals', 240],
  ['e:orbfx', 'Effect: orbs of light spiral around where you tap at insane speed, then burst', 260],
  ['e:beamfx', 'Effect: a mega beam fires across the whole screen', 300],
  ['e:aurafx', 'Effect: a golden power aura with lightning flares up around the screen', 320],
  ['e:eyefx', 'Effect: a cursed red eye opens, glares and gets cut when you are wrong', 200],
  ['e:gloomfx', 'Effect: a cloud of gloom, falling lines and a sweat drop when you are wrong', 160]
);
Object.assign(SHFX, { slashfx: ['Katana slash', '🗡️'], orbfx: ['Light orbs', '🔮'], beamfx: ['Mega beam', '🌟'], aurafx: ['Power aura', '🔥'], eyefx: ['Cursed eye', '👁️'], gloomfx: ['Gloom', '💧'] });
(function () {
  const TAU = Math.PI * 2, box = () => { const b = document.createElement('div'); b.className = 'fxk'; document.body.appendChild(b); return b }, rm = (b, ms) => setTimeout(() => b.remove(), ms);
  const px = (e, css) => { e.style.cssText += ';position:fixed;' + css; return e };
  const add = (b, cls, css, html) => { const e = document.createElement('i'); e.className = cls; e.style.cssText = 'position:fixed;' + css; if (html) e.innerHTML = html; b.appendChild(e); return e };
  const calm = () => { try { return shCalm() } catch (e) { return false } };
  const star = (x, y, n) => { try { fxcStars(x, y, n) } catch (e) { } };

  function slashFx(x, y) {
    if (document.hidden) return; if (calm()) { burst(x, y, ['🗡️', '🌸'], 5, 60); return }
    const b = box(), W = innerWidth, H = innerHeight, L = Math.hypot(W, H), NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', W); svg.setAttribute('height', H); svg.style.cssText = 'position:fixed;left:0;top:0'; b.appendChild(svg);
    const angs = [rnd0(-.9, -.3), rnd0(.3, .9), rnd0(-.15, .15)];
    angs.forEach((a, i) => { const x0 = x - Math.cos(a) * L, y0 = y - Math.sin(a) * L, x1 = x + Math.cos(a) * L, y1 = y + Math.sin(a) * L; for (const [col, wd] of [['#111', 13], ['#fff', 6]]) { const p = document.createElementNS(NS, 'line'); p.setAttribute('x1', x0); p.setAttribute('y1', y0); p.setAttribute('x2', x1); p.setAttribute('y2', y1); p.setAttribute('stroke', col); p.setAttribute('stroke-width', wd); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('pathLength', 1); p.setAttribute('stroke-dasharray', 1); svg.appendChild(p); p.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: .25 }, { strokeDashoffset: 0, opacity: 1, offset: .6 }, { strokeDashoffset: 0, opacity: 0 }], { duration: 650, delay: i * 110, fill: 'both' }) } });
    const f = add(b, '', 'inset:0;background:#fff;opacity:0'); f.animate([{ opacity: 0 }, { opacity: .9, offset: .1, easing: 'steps(1)' }, { opacity: 0, offset: .3, easing: 'steps(1)' }, { opacity: .6, offset: .4, easing: 'steps(1)' }, { opacity: 0 }], { duration: 500, delay: 90 });
    try { fxShake() } catch (e) { } try { fxpBurst(x, y, ['🌸', '🌸', '✨'], 14, 90) } catch (e) { } star(x, y, 10); rm(b, 1100);
  }
  const rnd0 = (a, c) => a + Math.random() * (c - a);

  function orbFx(x, y) {
    if (document.hidden) return; if (calm()) { burst(x, y, ['🔮', '✨'], 5, 60); return }
    const b = box(), cols = ['#fde047', '#f472b6', '#38bdf8', '#a78bfa', '#4ade80', '#fb923c'], n = lite() ? 6 : 10;
    for (let k = 0; k < n; k++) { const fr = [], ph = k / n * TAU, dir = k % 2 ? 1 : -1; for (let i = 0; i <= 16; i++) { const u = i / 16, r = 140 * (1 - u) * (1 - u) + 6, a = ph + dir * u * TAU * 2.6; fr.push({ transform: 'translate(' + (x + Math.cos(a) * r) + 'px,' + (y + Math.sin(a) * r * .8) + 'px) scale(' + (1 - u * .4) + ')', opacity: i === 16 ? 0 : 1, offset: u }) }
      const sc = cols[k % 6]; for (let t = 0; t < 3; t++) { const e = add(b, 'hxlo', 'left:0;top:0;--sc:' + sc + ';width:' + (15 - t * 4) + 'px;height:' + (15 - t * 4) + 'px;margin:' + (-(7 - t * 2)) + 'px 0 0 ' + (-(7 - t * 2)) + 'px;opacity:' + (1 - t * .3)); e.animate(fr, { duration: 900, delay: t * 22, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'both' }) } }
    setTimeout(() => { try { fxpSparkle(x, y); fxpBurst(x, y, ['✨', '💫', '⭐'], 10, 90) } catch (e) { } const f = add(b, '', 'inset:0;background:radial-gradient(circle at ' + x + 'px ' + y + 'px,rgba(255,255,255,.95),rgba(255,255,255,0) 55%);opacity:0'); f.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 0 }], { duration: 420 }); try { fxShake() } catch (e) { } }, 880); rm(b, 1500);
  }
  const lite = () => { try { return fxLite } catch (e) { return false } };

  function beamFx(x, y) {
    if (document.hidden) return; if (calm()) { burst(x, y, ['⚡', '✨'], 5, 60); return }
    const b = box(), W = innerWidth, left = Math.random() < .5, H = 46, ox = left ? 0 : W;
    const orb = add(b, 'hxlo', 'left:' + (left ? 18 : W - 18) + 'px;top:' + y + 'px;--sc:#38bdf8;width:40px;height:40px;margin:-20px 0 0 -20px;opacity:0'); orb.animate([{ transform: 'scale(.1)', opacity: .5 }, { transform: 'scale(1.4)', opacity: 1, offset: .9 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 420, fill: 'both' });
    const bm = add(b, '', 'left:0;top:' + (y - H / 2) + 'px;width:' + W + 'px;height:' + H + 'px;border:3px solid #111;border-radius:24px;background:linear-gradient(#38bdf8,#fff 36%,#fff 64%,#38bdf8);box-shadow:0 0 24px 8px rgba(56,189,248,.8),0 0 60px 16px rgba(253,224,71,.4);transform-origin:' + (left ? '0' : '100%') + ' 50%;opacity:0');
    bm.animate([{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1) scaleY(1)', opacity: 1, offset: .12 }, { transform: 'scaleX(1) scaleY(1.5)', offset: .3 }, { transform: 'scaleX(1) scaleY(.8)', offset: .55 }, { transform: 'scaleX(1) scaleY(1.3)', offset: .78 }, { transform: 'scaleX(1) scaleY(.1)', opacity: 0 }], { duration: 800, delay: 400, fill: 'both' });
    setTimeout(() => { try { fxShake(); fxpFlash(true) } catch (e) { } for (let k = 0; k < 6; k++) setTimeout(() => star(rnd0(40, W - 40), y + rnd0(-24, 24), 3), k * 90) }, 420);
    const t = add(b, 'hxcall', 'left:' + W / 2 + 'px;top:' + (y - 52) + 'px;font-size:22px;color:#fde047;opacity:0', 'MEGA BEAM!'); t.animate([{ transform: 'translate(-50%,0) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,0) scale(1.2)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-10px) scale(1)', opacity: 1, offset: .8 }, { transform: 'translate(-50%,-20px)', opacity: 0 }], { duration: 1000, delay: 420, fill: 'both' }); rm(b, 1700);
  }

  function auraFx(x, y) {
    if (document.hidden) return; if (calm()) { burst(x, y, ['🔥', '⚡'], 5, 60); return }
    const b = box(), W = innerWidth, H = innerHeight, NS = 'http://www.w3.org/2000/svg', n = lite() ? 10 : 18;
    const glow = add(b, '', 'inset:0;box-shadow:inset 0 0 90px 20px rgba(250,204,21,.7),inset 0 0 30px 4px rgba(255,255,255,.5);opacity:0'); glow.animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: .8, offset: .7 }, { opacity: 0 }], { duration: 1700 });
    for (let k = 0; k < n; k++) { const side = k % 3, s = rnd0(1.1, 1.9), fx = side === 0 ? rnd0(0, 28) : side === 1 ? W - rnd0(0, 28) : rnd0(0, W), fy = side === 2 ? H + 4 : rnd0(H * .3, H); const e = add(b, 'hxf gold', 'left:' + (fx - 10 * s) + 'px;top:' + (fy - 44 * s) + 'px;width:' + 20 * s + 'px;height:' + 44 * s + 'px;--d:' + rnd0(.22, .4).toFixed(2) + 's;--dl:-' + rnd0(0, .4).toFixed(2) + 's;--m:1.2'); e.animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .75 }, { opacity: 0 }], { duration: 1700, fill: 'both' }) }
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.style.cssText = 'position:fixed;left:0;top:0;overflow:visible'; b.appendChild(svg);
    for (let k = 0; k < 5; k++) { let px0 = rnd0(W * .1, W * .9), py0 = -10, d = 'M' + px0 + ' ' + py0; for (let i = 0; i < 9; i++) { px0 += rnd0(-26, 26); py0 += rnd0(24, 46); d += 'L' + px0.toFixed(0) + ' ' + py0.toFixed(0) } const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#e0f7ff'); p.setAttribute('stroke-width', 3); p.setAttribute('stroke-linejoin', 'round'); p.style.filter = 'drop-shadow(0 0 4px #38bdf8) drop-shadow(0 0 8px #fde047)'; svg.appendChild(p); p.animate([{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 0, offset: .25 }, { opacity: 1, offset: .4 }, { opacity: 0 }], { duration: 420, delay: 150 + k * 190, fill: 'both' }) }
    for (const [d, c] of [[0, '#fde047'], [160, '#fff'], [320, '#fb923c']]) setTimeout(() => { try { const r = add(b, '', 'left:' + (x - 40) + 'px;top:' + (y - 40) + 'px;width:80px;height:80px;border:4px solid ' + c + ';border-radius:50%;box-shadow:0 0 14px ' + c); r.animate([{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(5)', opacity: 0 }], { duration: 700 }) } catch (e) { } }, d);
    try { fxShake() } catch (e) { } star(x, y, 10); rm(b, 1900);
  }

  function eyeFx(x, y) {
    if (document.hidden) return; if (calm()) { burst(x, y, ['👁️', '💢'], 4, 50); return }
    const b = box(), W = innerWidth, H = innerHeight, sz = Math.min(200, W * .5), ey = Math.max(sz / 4 + 14, Math.min(H * .28, y - 90));
    const dark = add(b, '', 'inset:0;background:radial-gradient(circle at 50% ' + ey + 'px,rgba(127,29,29,.15),rgba(10,0,0,.6));opacity:0'); dark.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .75 }, { opacity: 0 }], { duration: 1500 });
    const eye = add(b, '', 'left:' + (W / 2 - sz / 2) + 'px;top:' + (ey - sz / 4) + 'px;width:' + sz + 'px;height:' + sz / 2 + 'px;filter:drop-shadow(0 0 12px #ef4444)', '<svg viewBox="0 0 80 40" width="' + sz + '" height="' + sz / 2 + '" style="overflow:visible"><path d="M2 20 Q40 -10 78 20 Q40 50 2 20Z" fill="#fff" stroke="#111" stroke-width="3" stroke-linejoin="round"/><g class="ir"><circle cx="40" cy="20" r="11.5" fill="#ef4444" stroke="#111" stroke-width="2.4"/><circle cx="40" cy="20" r="6" fill="#7f1d1d"/><ellipse cx="40" cy="20" rx="2.6" ry="9.5" fill="#111"/><circle cx="35.5" cy="15" r="2.8" fill="#fff"/></g><path d="M7 20 L16 21 M11 13 L19 17 M11 27 L19 23 M73 20 L64 21 M69 13 L61 17 M69 27 L61 23" stroke="#dc2626" stroke-width="1.4" stroke-linecap="round"/></svg>');
    eye.animate([{ transform: 'scaleY(.05)', opacity: 1 }, { transform: 'scaleY(1)', opacity: 1, offset: .12 }, { transform: 'scaleY(1)', opacity: 1, offset: .7 }, { transform: 'scaleY(.05)', opacity: 1, offset: .82 }, { transform: 'scaleY(.05)', opacity: 0 }], { duration: 1400, fill: 'both' });
    const ir = eye.querySelector('.ir'); try { const dx = Math.max(-14, Math.min(14, (x - W / 2) / W * 40)); ir.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + dx + 'px)', offset: .3 }, { transform: 'translateX(' + dx + 'px)' }], { duration: 900, delay: 200, fill: 'both' }) } catch (e) { }
    setTimeout(() => { try { fxpFlash(false); fxShake() } catch (e) { } const l = add(b, '', 'left:' + (W / 2 - sz * .8) + 'px;top:' + (ey - 3) + 'px;width:' + sz * 1.6 + 'px;height:6px;background:#fff;border:2px solid #111;border-radius:3px;transform-origin:0 50%;transform:rotate(-14deg)'); l.animate([{ transform: 'rotate(-14deg) scaleX(0)' }, { transform: 'rotate(-14deg) scaleX(1)', offset: .25 }, { transform: 'rotate(-14deg) scaleX(1)', opacity: 1, offset: .6 }, { transform: 'rotate(-14deg) scaleX(1)', opacity: 0 }], { duration: 500 }) }, 760); rm(b, 1600);
  }

  function gloomFx(x, y) {
    if (document.hidden) return; if (calm()) { burst(x, y, ['💧', '☁️'], 4, 50); return }
    const b = box(), W = innerWidth, H = innerHeight, g = add(b, '', 'inset:0;background:linear-gradient(rgba(15,23,42,.7),rgba(15,23,42,0) 70%);opacity:0'); g.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .75 }, { opacity: 0 }], { duration: 1500 });
    for (let k = 0; k < (lite() ? 14 : 26); k++) { const lx = rnd0(0, W), L = rnd0(40, 140), e = add(b, '', 'left:' + lx + 'px;top:-150px;width:' + rnd0(1.5, 3).toFixed(1) + 'px;height:' + L + 'px;background:#111;border-radius:2px;box-shadow:0 0 0 .5px rgba(255,255,255,.4)'); e.animate([{ transform: 'translateY(0)', opacity: 0 }, { opacity: .9, offset: .1 }, { transform: 'translateY(' + (H * .55 + 150) + 'px)', opacity: .9, offset: .8 }, { transform: 'translateY(' + (H * .55 + 150) + 'px)', opacity: 0 }], { duration: rnd0(500, 800), delay: rnd0(0, 400), fill: 'both' }) }
    const t = add(b, 'hxcall', 'left:' + Math.max(40, Math.min(W - 40, x)) + 'px;top:' + (y - 70) + 'px;font-size:30px;color:#cbd5e1;opacity:0', '...'); t.animate([{ transform: 'translate(-50%,10px) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,0) scale(1.1)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-6px) scale(1)', opacity: 1, offset: .8 }, { transform: 'translate(-50%,-14px)', opacity: 0 }], { duration: 1300, delay: 150, fill: 'both' });
    const d = add(b, '', 'left:' + (x + 16) + 'px;top:' + (y - 46) + 'px;font-size:22px;line-height:1', '💧'); d.animate([{ transform: 'translateY(0) scale(.4)', opacity: 0 }, { transform: 'translateY(8px) scale(1)', opacity: 1, offset: .25 }, { transform: 'translateY(40px) scale(1)', opacity: 1, offset: .75 }, { transform: 'translateY(60px) scale(.8)', opacity: 0 }], { duration: 1200, delay: 250, fill: 'both' }); rm(b, 1700);
  }
  const safe = f => (x, y) => { try { f(x, y) } catch (e) { } };
  Object.assign(SH_ANS, { slashfx: { ok: safe(slashFx) }, orbfx: { ok: safe(orbFx) }, beamfx: { ok: safe(beamFx) }, aurafx: { ok: safe(auraFx) }, eyefx: { bad: safe(eyeFx) }, gloomfx: { bad: safe(gloomFx) } });
})();
