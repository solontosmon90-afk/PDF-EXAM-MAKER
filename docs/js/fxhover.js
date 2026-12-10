/* =====================================================================================================
   v50: button "emotions". When you hover (mouse) or press (touch) a button in one of the effect styles, it reacts:

     Dragon   throbs like a heartbeat while a pair of slit-eyed eyes open over the top edge and glare at your cursor,
              smoke curls up, the 🐉 growls
     Phoenix  flame tongues and flaming wings flare up around it and go wild, sparks fly, the 🔥 blazes
     Unicorn  happy bounce, a rainbow pops up, sparkles and hearts
     Mermaid  sways like it is under water, bubbles rise, a shimmer sweeps across
     Thunder  furious: it shakes and flickers while lightning crackles around it
     Lava     rumbles, bubbles pop and embers erupt
     Frost    shivers, icicles grow underneath, snowflakes drift down
     Galaxy   stars orbit the button, twinkles
     Glitch   it glitches: RGB ghosts, slices and jitter

   Only ONE button reacts at a time. The reaction is a small overlay of CSS-animated pieces (transform / opacity only)
   placed over the button (the buttons have clip-paths, so nothing can be drawn from the button itself), plus a
   Web Animation on the button. All of it runs on the player's device and is removed when the pointer leaves, the
   page scrolls, the tab is hidden, or the button disappears. No network, no saved data, no timers left running.
   It respects "reduce motion" and the master "All effects" switch in Settings.
   ===================================================================================================== */
(function () {
  const STY = ['dragon', 'phoenix', 'unicorn', 'mermaid', 'thunder', 'lava', 'frost', 'galaxy', 'glitch'];
  const SEL = '[class*="bs-"]';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const mk = (cls, css, html, p) => { const e = document.createElement('i'); e.className = cls; if (css) e.style.cssText = css; if (html) e.innerHTML = html; if (p) p.appendChild(e); return e };
  const calm = () => { try { return shCalm() } catch (e) { return false } };
  const pseudoOk = (() => { let ok = false; try { document.body.animate([], { get pseudoElement() { ok = true; return null } }).cancel() } catch (e) { } return ok })();   // older iOS ignores pseudoElement and would animate the whole button instead
  const off = () => { try { return ui.fxAll === false } catch (e) { return false } };
  const lite = (() => { try { return !!((navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)) } catch (e) { return false } })();
  const EM = Object.fromEntries('classic:✦ burst pulse|flat:■ rise slide|glass:◇ rise pulse|outline:○ burst pulse|pill:● burst jelly|sketch:✎✏ burst wobble|brutal:■▲ burst knock|3d:■◆ burst knock|soft:☁ rise pulse|candy:🍬🍭 fall bounce|jelly:●🫧 burst jelly|neon:✦ burst shake|holo:◆✧ rise sway|gold:🪙✨ fall bounce|wood:🍂🪵 fall knock|hex:⬢⬡ burst pulse|ticket:🎟⭐ fall slide|arrow:➤ side slide|slant:╱ side slide|cut:▰ side shake|octagon:✸ burst knock|ribbon:🎀 fall sway|blob:● rise jelly|leaf:🍃 fall sway|retro:👾▪ rise knock|sakura:🌸 fall sway|circuit:01 rise shake|rainbow:🌈✦ burst bounce|comic:💥★ burst knock|aqua:💧 rise sway|wolf:🐾 rise shake|lion:👑✨ rise pulse|kitty:🐾💗 rise wobble|bunny:🥕💗 fall bounce|butterfly:🦋 rise sway'.split('|').map(r => r.split(':')));
  let cur = null, tidy = 0;

  /* a short-lived piece that animates once and removes itself; at most ~14 alive so a long hover never piles up */
  function piece(c, cls, css, html, frames, ms, delay) {
    if (!cur || cur !== c || c.alive > (lite ? 8 : 14)) return null;
    const e = mk(cls, css, html, c.root); c.alive++;
    const a = e.animate(frames, { duration: ms, delay: delay || 0, easing: 'ease-out', fill: 'both' });
    a.onfinish = () => { c.alive--; e.remove() };
    return e;
  }
  const perim = c => { const t = Math.random() * (2 * c.w + 2 * c.h); return t < c.w ? [t, 0] : t < c.w + c.h ? [c.w, t - c.w] : t < 2 * c.w + c.h ? [c.w - (t - c.w - c.h), c.h] : [0, c.h - (t - 2 * c.w - c.h)] };

  /* ---- one builder per style: fills the overlay and returns { btn, badge, tick, ms } ---- */
  const B = {
    dragon(c) {
      mk('hxg', '', '', c.root);
      mk('hxeyes', 'left:' + (c.w / 2) + 'px', '<i class="hxe"><u></u><b></b></i><i class="hxe r"><u></u><b></b></i>', c.root);
      return {
        btn: { frames: [{ transform: 'scale(1)', filter: 'brightness(1) saturate(1)' }, { transform: 'scale(1.045)', filter: 'brightness(1.3) saturate(1.3)', offset: .14 }, { transform: 'scale(1)', filter: 'brightness(1)', offset: .28 }, { transform: 'scale(1.03)', filter: 'brightness(1.18)', offset: .42 }, { transform: 'scale(1)', filter: 'brightness(1)' }], opt: { duration: 900, iterations: Infinity } },
        badge: { frames: [{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(-14deg) scale(1.32) translateY(-2px)' }, { transform: 'rotate(11deg) scale(1.32)' }, { transform: 'rotate(0deg) scale(1)' }], opt: { duration: 420, iterations: Infinity } },
        ms: 380, tick(c) { for (const s of [-1, 1]) piece(c, 'hxsm', 'left:' + (c.w / 2 + s * 24 - 8) + 'px;top:-4px', '', [{ transform: 'translate(0,0) scale(.5)', opacity: .8 }, { transform: 'translate(' + (s * rnd(6, 22)) + 'px,' + (-rnd(30, 62)) + 'px) scale(2.1)', opacity: 0 }], rnd(1000, 1500)) }
      };
    },
    head(c) {
      /* one themed reaction per style: [pieces, how they move, how the button moves] */
      const k = ([...c.btn.closest(SEL).classList].find(x => x.startsWith('bs-')) || '').slice(3);
      const [ch, mv, bm] = (EM[k] || '✦ burst pulse').split(' '), col = getComputedStyle(c.btn).getPropertyValue('--rim') || '#fff', set = [...ch];
      mk('hxg', 'box-shadow:0 0 18px 4px ' + col, '', c.root);
      const t = (a, ms) => ({ frames: ['none', ...a, 'none'].map(x => ({ transform: x })), opt: { duration: ms, iterations: Infinity } });
      return {
        btn: { knock: t(['translateY(3px) scale(.98)', 'translateY(-2px) rotate(-1deg)', 'translateY(2px)'], 520), pulse: t(['scale(1.045)'], 800), bounce: t(['translateY(-6px) scale(.98,1.04)', 'scale(1.05,.94)'], 650), sway: t(['rotate(-2deg)', 'rotate(2deg)'], 1400), jelly: t(['scale(1.08,.88)', 'scale(.94,1.1)', 'scale(1.03,.97)'], 600), wobble: t(['rotate(-2.5deg) translateX(-2px)', 'rotate(2.5deg) translateX(2px)'], 420), slide: t(['translateX(7px) skewX(-4deg)', 'translateX(-2px)'], 600), shake: t(['translateX(-3px)', 'translateX(3px)', 'translateX(-2px)'], 260) }[bm],
        ms: 130, tick(c) {
          const x = rnd(0, c.w), y = rnd(0, c.h), a = rnd(0, 6.3), d = rnd(35, 80);
          const m = { rise: [x, c.h * .6, rnd(-20, 20), -d], fall: [x, -12, rnd(-20, 20), d + 20], side: [0, y, c.w * .7 + d, 0], burst: [c.w / 2 + Math.cos(a) * c.w * .45, c.h / 2 + Math.sin(a) * c.h * .45, Math.cos(a) * d, Math.sin(a) * d] }[mv];
          piece(c, 'hxch', 'left:' + (m[0] - 8) + 'px;top:' + (m[1] - 8) + 'px;color:' + col, set[Math.random() * set.length | 0], [{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'translate(' + m[2] + 'px,' + m[3] + 'px) scale(1.2) rotate(' + rnd(-90, 90) + 'deg)', opacity: 0 }], rnd(700, 1100));
        }
      };
    },
    phoenix(c) {
      const w = c.w, h = c.h, flame = (x, base, s) => mk('hxf', 'left:' + (x - 8 * s) + 'px;top:' + (base - 32 * s) + 'px;width:' + (16 * s) + 'px;height:' + (32 * s) + 'px;--d:' + rnd(.3, .55).toFixed(2) + 's;--dl:-' + rnd(0, .5).toFixed(2) + 's', '', c.root);
      mk('hxg ph', '', '', c.root);
      const n = Math.min(lite ? 8 : 14, Math.max(4, Math.round(w / 30)));
      for (let i = 0; i < n; i++) flame((i + .5) / n * w, 5, rnd(.85, 1.3));
      for (const x of [-2, w + 2]) for (const f of [.25, .6, .92]) flame(x, h * f + 8, rnd(.7, 1));
      const wh = Math.max(60, h * 1.9);
      mk('hxw l', '--wh:' + wh + 'px;--wt:' + (h / 2 - wh * .78) + 'px', '<u></u>', c.root); mk('hxw r', '--wh:' + wh + 'px;--wt:' + (h / 2 - wh * .78) + 'px', '<u></u>', c.root);
      c.tm.push(setTimeout(() => c.root.classList.add('rage'), 380));
      return {
        btn: { frames: [{ transform: 'translate(0,0) scale(1.015)', filter: 'brightness(1.15) saturate(1.2)' }, { transform: 'translate(-1px,-1.5px) scale(1.03)', filter: 'brightness(1.5) saturate(1.4) hue-rotate(-12deg)' }, { transform: 'translate(1px,-.5px) scale(1.02)', filter: 'brightness(1.25) saturate(1.3)' }], opt: { duration: 200, iterations: Infinity, direction: 'alternate' } },
        badge: { frames: [{ transform: 'scale(1) rotate(-6deg)' }, { transform: 'scale(1.55) rotate(8deg) translateY(-2px)' }], opt: { duration: 180, iterations: Infinity, direction: 'alternate' } },
        ms: 90, tick(c) { const p = perim(c); piece(c, 'hxsp', 'left:' + p[0] + 'px;top:' + (p[1] > c.h / 2 ? 0 : p[1]) + 'px', '', [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + rnd(-26, 26) + 'px,' + (-rnd(50, 120)) + 'px) scale(.2)', opacity: 0 }], rnd(600, 1000)) }
      };
    },
    unicorn(c) {
      mk('hxg uni', '', '', c.root);
      mk('hxrb', '--rw:' + Math.min(130, Math.max(70, c.w * .5)) + 'px', '', c.root);
      const cols = ['#f9a8d4', '#c4b5fd', '#93c5fd', '#fde68a', '#86efac'];
      return {
        btn: { frames: [{ transform: 'translateY(0) rotate(0deg) scale(1)' }, { transform: 'translateY(-4px) rotate(-1.3deg) scale(1.03,.98)', offset: .3 }, { transform: 'translateY(0) rotate(0deg) scale(1.02,.97)', offset: .5 }, { transform: 'translateY(-3px) rotate(1.3deg) scale(1.03)', offset: .75 }, { transform: 'translateY(0) rotate(0deg) scale(1)' }], opt: { duration: 640, iterations: Infinity, easing: 'ease-in-out' } },
        badge: { frames: [{ transform: 'translateY(0) rotate(0deg)' }, { transform: 'translateY(-5px) rotate(-16deg) scale(1.2)' }, { transform: 'translateY(0) rotate(8deg)' }, { transform: 'translateY(-4px) rotate(14deg) scale(1.2)' }, { transform: 'translateY(0) rotate(0deg)' }], opt: { duration: 640, iterations: Infinity } },
        ms: 150, tick(c) { const p = perim(c), heart = Math.random() < .22; piece(c, 'hxsr' + (heart ? ' ht' : ''), 'left:' + (p[0] - 6) + 'px;top:' + (p[1] - 6) + 'px;--c:' + cols[Math.random() * cols.length | 0], heart ? '♥' : '', [{ transform: 'scale(0) rotate(0deg)', opacity: 1 }, { transform: 'scale(1.3) rotate(90deg)', opacity: 1, offset: .5 }, { transform: 'translateY(' + (heart ? -22 : -6) + 'px) scale(0) rotate(180deg)', opacity: 0 }], rnd(550, 900)) }
      };
    },
    mermaid(c) {
      mk('hxg mer', '', '', c.root);
      mk('hxsw', '', '<u></u>', c.root);
      return {
        btn: { frames: [{ transform: 'translateY(0) rotate(0deg)' }, { transform: 'translateY(-2px) rotate(.9deg)' }, { transform: 'translateY(1px) rotate(-.9deg)' }, { transform: 'translateY(0) rotate(0deg)' }], opt: { duration: 2200, iterations: Infinity, easing: 'ease-in-out' } },
        badge: { frames: [{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(-12deg) scale(1.2)' }, { transform: 'rotate(12deg) scale(1.2)' }, { transform: 'rotate(0deg) scale(1)' }], opt: { duration: 1400, iterations: Infinity, easing: 'ease-in-out' } },
        ms: 170, tick(c) { const s = rnd(5, 13), x = rnd(4, c.w - 4); piece(c, 'hxbb', 'left:' + x + 'px;top:' + (c.h * .7) + 'px;width:' + s + 'px;height:' + s + 'px', '', [{ transform: 'translate(0,0) scale(.6)', opacity: .9 }, { transform: 'translate(' + rnd(-10, 10) + 'px,' + (-rnd(30, 70)) + 'px) scale(1.3)', opacity: 0 }], rnd(1000, 1600)) }
      };
    },
    thunder(c) {
      mk('hxg th', '', '', c.root);
      const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'hxsvg'); svg.setAttribute('width', c.w + 80); svg.setAttribute('height', c.h + 80); c.root.appendChild(svg);
      const ps = []; for (let i = 0; i < 3; i++) { const p = document.createElementNS(NS, 'path'); svg.appendChild(p); ps.push(p) }
      const f = (t, o) => Object.assign({ transform: t, easing: 'steps(1)' }, o);
      return {
        btn: { frames: [f('translate(0,0)', { filter: 'brightness(1)' }), f('translate(1.6px,-1px) rotate(.3deg)', { filter: 'brightness(1.6)', offset: .12 }), f('translate(-1.6px,1px)', { filter: 'brightness(1)', offset: .24 }), f('translate(1px,1.6px) rotate(-.3deg)', { filter: 'brightness(1.35)', offset: .4 }), f('translate(-1.2px,-1.2px)', { filter: 'brightness(1)', offset: .56 }), f('translate(1.6px,0)', { filter: 'brightness(1.7)', offset: .7 }), f('translate(0,0)', { filter: 'brightness(1)', offset: .84 })], opt: { duration: 420, iterations: Infinity } },
        badge: { frames: [{ transform: 'scale(1) rotate(0deg)', opacity: 1, easing: 'steps(1)' }, { transform: 'scale(1.6) rotate(-10deg)', opacity: .6, offset: .3, easing: 'steps(1)' }, { transform: 'scale(1.2) rotate(8deg)', opacity: 1, offset: .6, easing: 'steps(1)' }, { transform: 'scale(1.7) rotate(0deg)', opacity: .7, offset: .85 }], opt: { duration: 330, iterations: Infinity } },
        ms: 110, tick(c) {
          ps.forEach(p => {
            if (Math.random() < .3) { p.style.opacity = 0; return }
            const s = perim(c); let x = s[0] + 40, y = s[1] + 40, a = s[1] <= 0 ? -1.57 : s[1] >= c.h ? 1.57 : s[0] <= 0 ? 3.14 : 0, d = 'M' + x.toFixed(1) + ' ' + y.toFixed(1);
            for (let k = 0, n = 4 + (Math.random() * 4 | 0); k < n; k++) { a += rnd(-.9, .9); const L = rnd(7, 15); x += Math.cos(a) * L; y += Math.sin(a) * L; d += 'L' + x.toFixed(1) + ' ' + y.toFixed(1) }
            p.setAttribute('d', d); p.style.opacity = 1;
          });
        }
      };
    },
    lava(c) {
      mk('hxg lv', '', '', c.root);
      const f = (t, o) => Object.assign({ transform: t, easing: 'steps(1)' }, o);
      return {
        btn: { frames: [f('translate(0,0)', { filter: 'brightness(1.1) saturate(1.2)' }), f('translate(.9px,.4px)', { filter: 'brightness(1.3) saturate(1.4)', offset: .2 }), f('translate(-.9px,-.4px)', { filter: 'brightness(1.15)', offset: .4 }), f('translate(.6px,-.7px)', { filter: 'brightness(1.4) saturate(1.4)', offset: .6 }), f('translate(-.6px,.6px)', { filter: 'brightness(1.2)', offset: .8 })], opt: { duration: 260, iterations: Infinity } },
        ms: 150, tick(c) {
          c.n++; const burst = c.n % 5 === 0;
          for (let k = 0; k < (burst ? 5 : 2); k++) piece(c, 'hxem', 'left:' + rnd(4, c.w - 4) + 'px;top:2px', '', [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + rnd(-24, 24) + 'px,' + (-rnd(burst ? 50 : 24, burst ? 120 : 60)) + 'px) scale(.2)', opacity: 0 }], rnd(600, 1000));
          if (c.n % 2 === 0) { const s = rnd(7, 14); piece(c, 'hxlb', 'left:' + rnd(4, c.w - 14) + 'px;top:' + (-s / 2) + 'px;width:' + s + 'px;height:' + s + 'px', '', [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1)', opacity: 1, offset: .6 }, { transform: 'scale(1.7)', opacity: 0 }], 650) }
        }
      };
    },
    frost(c) {
      mk('hxg fr', '', '', c.root);
      const n = Math.min(14, Math.max(4, Math.round(c.w / 22)));
      for (let k = 0; k < n; k++) mk('hxic', 'left:' + ((k + .5) / n * c.w - 5) + 'px;top:' + (c.h - 2) + 'px;height:' + rnd(10, 22) + 'px;animation-delay:' + (k * 28) + 'ms', '', c.root);
      return {
        btn: { frames: [{ transform: 'translateX(0)' }, { transform: 'translateX(-1.2px)', offset: .25 }, { transform: 'translateX(1.2px)', offset: .5 }, { transform: 'translateX(-.8px)', offset: .75 }, { transform: 'translateX(0)' }], opt: { duration: 130, iterations: Infinity } },
        ms: 220, tick(c) { piece(c, 'hxsn', 'left:' + rnd(0, c.w) + 'px;top:-14px', '❄', [{ transform: 'translate(0,0) rotate(0deg)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'translate(' + rnd(-16, 16) + 'px,' + (c.h + 30) + 'px) rotate(200deg)', opacity: 0 }], rnd(1200, 1800)) }
      };
    },
    galaxy(c) {
      mk('hxg gx', '', '', c.root);
      const w = c.w, h = c.h, P = 2 * (w + h), pts = [[0, 0], [w, 0], [w, h], [0, h], [0, 0]], offs = [0, w / P, (w + h) / P, (2 * w + h) / P, 1];
      for (let k = 0; k < 2; k++) {
        const o = mk('hxor', '', '', c.root), a = o.animate(pts.map((p, i) => ({ transform: 'translate(' + p[0] + 'px,' + p[1] + 'px)', offset: offs[i] })), { duration: 1700, iterations: Infinity, delay: -k * 850, easing: 'linear' }); c.anims.push(a);
      }
      return {
        btn: { frames: [{ transform: 'translateY(0) scale(1)', filter: 'brightness(1.1) saturate(1.2)' }, { transform: 'translateY(-1.5px) scale(1.02)', filter: 'brightness(1.3) saturate(1.4) hue-rotate(14deg)' }, { transform: 'translateY(0) scale(1)', filter: 'brightness(1.1) saturate(1.2)' }], opt: { duration: 1600, iterations: Infinity, easing: 'ease-in-out' } },
        ms: 160, tick(c) { piece(c, 'hxsr', 'left:' + rnd(0, c.w) + 'px;top:' + rnd(-6, c.h) + 'px;--c:#fff', '', [{ transform: 'scale(0) rotate(0deg)', opacity: 1 }, { transform: 'scale(1.1) rotate(60deg)', opacity: 1, offset: .5 }, { transform: 'scale(0) rotate(120deg)', opacity: 0 }], rnd(500, 900)) }
      };
    },
    glitch(c) {
      const a = mk('hxgh c', '', '', c.root), b = mk('hxgh m', '', '', c.root);
      const jit = () => Array.from({ length: 7 }, (_, i) => ({ transform: 'translate(' + rnd(-4, 4).toFixed(1) + 'px,' + rnd(-2, 2).toFixed(1) + 'px)', opacity: Math.random() < .3 ? 0 : 1, easing: 'steps(1)', offset: i / 7 }));
      c.anims.push(a.animate(jit(), { duration: 480, iterations: Infinity }), b.animate(jit(), { duration: 560, iterations: Infinity }));
      const sl = [mk('hxsl', '', '', c.root), mk('hxsl m', '', '', c.root)], f = (t, o) => Object.assign({ transform: t, easing: 'steps(1)' }, o);
      return {
        btn: { frames: [f('translate(0,0) skewX(0deg)', { filter: 'none' }), f('translate(-3px,0) skewX(-7deg)', { filter: 'hue-rotate(70deg) saturate(1.7)', offset: .1 }), f('translate(2px,1px) skewX(4deg)', { filter: 'invert(.12)', offset: .22 }), f('translate(0,0) skewX(0deg)', { filter: 'none', offset: .3 }), f('translate(4px,-1px) skewX(6deg)', { filter: 'hue-rotate(-70deg)', offset: .55 }), f('translate(0,0) skewX(0deg)', { filter: 'none', offset: .64 }), f('translate(-2px,1px) skewX(-3deg)', { filter: 'hue-rotate(120deg) saturate(2)', offset: .8 }), f('translate(0,0) skewX(0deg)', { filter: 'none', offset: .9 })], opt: { duration: 700, iterations: Infinity } },
        ms: 90, tick(c) { sl.forEach(s => { s.style.top = rnd(0, c.h - 3) + 'px'; s.style.opacity = Math.random() < .55 ? 1 : 0; s.style.transform = 'translateX(' + rnd(-10, 10) + 'px)' }) }
      };
    }
  };

  /* ---- start / stop ---- */
  function stop(now) {
    const c = cur; if (!c) return; cur = null;
    c.iv.forEach(clearInterval); c.tm.forEach(clearTimeout); c.anims.forEach(a => { try { a.cancel() } catch (e) { } });
    if (now) c.root.remove(); else { c.root.classList.add('out'); setTimeout(() => c.root.remove(), 220) }
  }
  function start(btn, sty) {
    stop(true);
    if (!B[sty] || calm() || off() || document.hidden) return;
    const r = btn.getBoundingClientRect();
    if (r.width < 30 || r.height < 18 || r.height > 220 || r.bottom < 0 || r.top > innerHeight) return;
    const root = mk('hxa hx-' + sty, 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px');
    document.body.appendChild(root);
    const c = { btn, root, sty, w: r.width, h: r.height, anims: [], iv: [], tm: [], alive: 0, n: 0 };
    cur = c;
    let spec; try { spec = B[sty](c) } catch (e) { stop(true); return }
    try { c.anims.push(btn.animate(spec.btn.frames, spec.btn.opt)) } catch (e) { }
    if (spec.badge && pseudoOk) { try { c.anims.push(btn.animate(spec.badge.frames, Object.assign({ pseudoElement: '::after' }, spec.badge.opt))) } catch (e) { } }
    if (spec.tick) { spec.tick(c); c.iv.push(setInterval(() => { if (cur !== c || !btn.isConnected) { stop(true); return } spec.tick(c) }, spec.ms)) }
    c.iv.push(setInterval(() => { if (cur === c && !btn.isConnected) stop(true) }, 300));     // the page re-rendered under us
  }
  const demo = (b, ms) => { const s = b && styleOf(b); if (s) { start(b, s); clearTimeout(tidy); if (ms) tidy = setTimeout(() => stop(), ms) } };
  document.addEventListener('click', e => { const card = e.target.closest && e.target.closest('.shc'); if (card && card.dataset.id.startsWith('b:')) setTimeout(() => demo(document.querySelector('#shpv .pvmock .b.p'), 3500), 450) });
  document.addEventListener('pointerover', e => { const card = e.pointerType !== 'touch' && e.target.closest && e.target.closest('.shc'); if (card && !card.contains(e.relatedTarget)) demo(card.querySelector('.swb .b'), 2500) }, { passive: true });
  const styleOf = b => { const h = b.closest(SEL); return h ? STY.find(s => h.classList.contains('bs-' + s)) || 'head' : null };

  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    const b = e.target.closest && e.target.closest('.b'); if (!b || (cur && cur.btn === b) || b.disabled) return;
    const s = styleOf(b); if (s) start(b, s);
  }, { passive: true });
  document.addEventListener('pointerout', e => {
    if (!cur || e.pointerType === 'touch') return;
    if (!(e.relatedTarget && cur.btn.contains(e.relatedTarget))) stop();
  }, { passive: true });
  document.addEventListener('pointerdown', e => {                                        // touch has no hover: react while the finger is down
    if (e.pointerType !== 'touch') return;
    const b = e.target.closest && e.target.closest('.b'); if (!b || b.disabled) return;
    const s = styleOf(b); if (s) start(b, s);
  }, { passive: true, capture: true });
  const lift = e => { if (e.pointerType === 'touch') { clearTimeout(tidy); tidy = setTimeout(() => stop(), 420) } };
  document.addEventListener('pointerup', lift, { passive: true }); document.addEventListener('pointercancel', lift, { passive: true });
  addEventListener('scroll', () => stop(true), { passive: true, capture: true });
  addEventListener('resize', () => stop(true), { passive: true });
  addEventListener('blur', () => stop(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(true) });

  /* the dragon's pupils follow the pointer (one rAF per frame, only while a dragon button is reacting) */
  let rq = 0;
  document.addEventListener('pointermove', e => {
    if (!cur || cur.sty !== 'dragon' || rq) return;
    rq = requestAnimationFrame(() => {
      rq = 0; if (!cur) return;
      const r = cur.root.getBoundingClientRect(), dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 150)), dy = Math.max(-1, Math.min(1, (e.clientY - r.top) / 90));
      cur.root.style.setProperty('--px', dx.toFixed(2)); cur.root.style.setProperty('--py', dy.toFixed(2));
    });
  }, { passive: true });
})();
