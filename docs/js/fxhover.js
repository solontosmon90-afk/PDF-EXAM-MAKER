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
  const CRESTS = ['crestdragon', 'crestlion', 'crestwolf', 'crestfox', 'crestcat', 'crestbunny', 'crestbutterfly', 'crestunicorn'];
  const STY = ['dragon', 'phoenix', 'unicorn', 'mermaid', 'thunder', 'lava', 'frost', 'galaxy', 'glitch', 'comic'].concat(CRESTS);
  const GATE = 240;                                                                   // reactions are a premium perk: only buttons that cost at least this much react
  const can = k => { try { return shPrice('b:' + k) >= GATE } catch (e) { return true } };
  const SEL = STY.map(s => '.bs-' + s).join(',');
  const rnd = (a, b) => a + Math.random() * (b - a);
  const mk = (cls, css, html, p) => { const e = document.createElement('i'); e.className = cls; if (css) e.style.cssText = css; if (html) e.innerHTML = html; if (p) p.appendChild(e); return e };
  const calm = () => { try { return shCalm() } catch (e) { return false } };
  const pseudoOk = (() => { let ok = false; try { document.body.animate([], { get pseudoElement() { ok = true; return null } }).cancel() } catch (e) { } return ok })();   // older iOS ignores pseudoElement and would animate the whole button instead
  const off = () => { try { return ui.fxAll === false } catch (e) { return false } };
  const lite = (() => { try { return !!((navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)) } catch (e) { return false } })();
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

  /* comic pop: an impact frame (colours flip), speed lines and a POW! starburst, over and over */
  B.comic = function (c) {
    const w = c.w, h = c.h, cx = w / 2 + 40, cy = h / 2 + 40;
    mk('hxht', '', '', c.root);
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'hxsvg hxlines'); svg.setAttribute('width', w + 80); svg.setAttribute('height', h + 80); c.root.appendChild(svg);
    const inv = mk('hxinv', '', '', c.root); let word = null;
    const lines = () => {
      let d = ''; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + rnd(-.05, .05), ca = Math.cos(a), sa = Math.sin(a), t = Math.min(Math.abs(ca) > 1e-3 ? (w / 2) / Math.abs(ca) : 1e9, Math.abs(sa) > 1e-3 ? (h / 2) / Math.abs(sa) : 1e9) + 5, L = rnd(12, 26), hw = rnd(1.2, 2.6);
        const bx = cx + ca * t, by = cy + sa * t; d += '<polygon points="' + (bx - sa * hw).toFixed(1) + ',' + (by + ca * hw).toFixed(1) + ' ' + (bx + sa * hw).toFixed(1) + ',' + (by - ca * hw).toFixed(1) + ' ' + (cx + ca * (t + L)).toFixed(1) + ',' + (cy + sa * (t + L)).toFixed(1) + '"/>' } svg.innerHTML = d };
    const flash = () => { if (cur !== c) return; c.anims.push(inv.animate([{ opacity: 0 }, { opacity: .95, offset: .12, easing: 'steps(1)' }, { opacity: 0, offset: .4, easing: 'steps(1)' }, { opacity: .8, offset: .55, easing: 'steps(1)' }, { opacity: 0 }], { duration: 260 })) };
    const pop = () => {
      if (cur !== c) return; if (word) word.remove(); lines(); flash();
      const wd = fxcPick(FXC_OK), bw = Math.min(104, Math.max(78, w * .24)), bh = bw * .75;
      word = mk('hxcb', 'left:' + (w - bw * .62) + 'px;top:' + (-bh * .78) + 'px;width:' + bw + 'px;height:' + bh + 'px', fxcBurst(wd), c.root);
      word.animate([{ transform: 'scale(.1) rotate(-25deg)', opacity: 0 }, { transform: 'scale(1.3) rotate(' + rnd(-8, 8) + 'deg)', opacity: 1, offset: .35 }, { transform: 'scale(1) rotate(' + rnd(-8, 8) + 'deg)', opacity: 1 }], { duration: 300, fill: 'forwards' });
    };
    pop();
    const f = (t, o) => Object.assign({ transform: t, easing: 'steps(1)' }, o);
    return {
      btn: { frames: [f('rotate(-.6deg) scale(1.02)'), f('translate(2px,-2px) rotate(1deg) scale(1.06)', { offset: .25 }), f('translate(-2px,1px) rotate(-1.4deg) scale(1.04)', { offset: .5 }), f('translate(1px,2px) rotate(.8deg) scale(1.07)', { offset: .75 })], opt: { duration: 440, iterations: Infinity } },
      ms: 900, tick() { pop() }
    };
  };
  /* crest buttons: the head on the left wakes up, gold glints sweep over the frame, and themed bits rise from the emblem */
  const CR = {
    crestdragon: { g: '251,191,36', p: 'em', col: '#fb923c' }, crestlion: { g: '251,191,36', p: 'sp', col: '#fbbf24' }, crestwolf: { g: '125,211,252', p: 'ice' },
    crestfox: { g: '251,146,60', p: 'em', col: '#fb923c' }, crestcat: { g: '249,168,212', p: 'ht', col: '#f472b6' }, crestbunny: { g: '216,180,254', p: 'ht', col: '#c084fc' },
    crestbutterfly: { g: '240,171,252', p: 'bf' }, crestunicorn: { g: '153,246,228', p: 'rb' }
  };
  CRESTS.forEach(k => {
    B[k] = function (c) {
      const t = CR[k], h = c.h, rb = ['#f9a8d4', '#fde68a', '#86efac', '#93c5fd', '#c4b5fd'];
      mk('hxg', 'box-shadow:0 0 18px 4px rgba(' + t.g + ',.65),0 0 34px 8px rgba(' + t.g + ',.3);animation:hxthrob 1.3s ease-in-out infinite', '', c.root);
      mk('hxsw gl', '', '<u></u>', c.root);
      return {
        btn: { frames: [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-1.5px) scale(1.012)' }, { transform: 'translateY(0) scale(1)' }], opt: { duration: 1100, iterations: Infinity, easing: 'ease-in-out' } },
        ms: 170, tick(c) {
          const x = 42 + rnd(-18, 18), y = h / 2 + rnd(-14, 6);
          if (t.p === 'em') piece(c, 'hxem', 'left:' + x + 'px;top:' + y + 'px;background:' + t.col, '', [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + rnd(-14, 14) + 'px,' + (-rnd(30, 70)) + 'px) scale(.2)', opacity: 0 }], rnd(700, 1100));
          else if (t.p === 'sp' || t.p === 'rb') piece(c, 'hxsr', 'left:' + x + 'px;top:' + y + 'px;--c:' + (t.p === 'rb' ? rb[Math.random() * 5 | 0] : t.col), '', [{ transform: 'scale(0) rotate(0deg)', opacity: 1 }, { transform: 'translateY(-14px) scale(1.2) rotate(80deg)', opacity: 1, offset: .5 }, { transform: 'translateY(-30px) scale(0) rotate(160deg)', opacity: 0 }], rnd(600, 950));
          else if (t.p === 'ice') piece(c, 'hxsn', 'left:' + x + 'px;top:' + (y - 6) + 'px', '❄', [{ transform: 'translate(0,0) rotate(0deg)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'translate(' + rnd(-18, 18) + 'px,' + (-rnd(20, 50)) + 'px) rotate(160deg)', opacity: 0 }], rnd(900, 1400));
          else if (t.p === 'ht') piece(c, 'hxsr ht', 'left:' + x + 'px;top:' + y + 'px;--c:' + t.col, '♥', [{ transform: 'translateY(0) scale(.2)', opacity: 0 }, { transform: 'translateY(-14px) scale(1.15)', opacity: 1, offset: .3 }, { transform: 'translate(' + rnd(-10, 10) + 'px,-44px) scale(.7)', opacity: 0 }], rnd(900, 1400));
          else piece(c, 'hxsn bf', 'left:' + x + 'px;top:' + y + 'px', '🦋', [{ transform: 'translate(0,0) scale(.4) rotate(-20deg)', opacity: 0 }, { transform: 'translate(' + rnd(-10, 10) + 'px,-18px) scale(1) rotate(10deg)', opacity: 1, offset: .35 }, { transform: 'translate(' + rnd(-24, 24) + 'px,-48px) scale(.6) rotate(-14deg)', opacity: 0 }], rnd(1000, 1500));
        }
      };
    };
  });

  /* ---- start / stop ---- */
  function stop(now) {
    const c = cur; if (!c) return; cur = null;
    c.iv.forEach(clearInterval); c.tm.forEach(clearTimeout); c.anims.forEach(a => { try { a.cancel() } catch (e) { } });
    if (now) c.root.remove(); else { c.root.classList.add('out'); setTimeout(() => c.root.remove(), 220) }
  }
  function start(btn, sty, front) {
    stop(true);
    if (!B[sty] || !can(sty) || calm() || off() || document.hidden) return;
    const r = btn.getBoundingClientRect();
    if (r.width < 30 || r.height < 18 || r.height > 220 || r.bottom < 0 || r.top > innerHeight) return;
    const root = mk('hxa hx-' + sty, 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px');
    if (front) root.style.zIndex = 9;
    document.body.appendChild(root);
    const c = { btn, root, sty, w: r.width, h: r.height, anims: [], iv: [], tm: [], alive: 0, n: 0 };
    cur = c;
    let spec; try { spec = B[sty](c) } catch (e) { stop(true); return }
    try { c.anims.push(btn.animate(spec.btn.frames, spec.btn.opt)) } catch (e) { }
    if (spec.badge && pseudoOk) { try { c.anims.push(btn.animate(spec.badge.frames, Object.assign({ pseudoElement: '::after' }, spec.badge.opt))) } catch (e) { } }
    if (spec.tick) { spec.tick(c); c.iv.push(setInterval(() => { if (cur !== c || !btn.isConnected) { stop(true); return } spec.tick(c) }, spec.ms)) }
    c.iv.push(setInterval(() => { if (cur === c && !btn.isConnected) stop(true) }, 300));     // the page re-rendered under us
  }
  const styleOf = b => { const h = b.closest(SEL); return h ? STY.find(s => h.classList.contains('bs-' + s)) : null };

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

  /* Store preview: the preview buttons ignore the mouse, so a Play button starts the reaction on the selected one */
  window.fxhCan = k => !!B[k] && can(k);
  window.fxhPreview = k => {
    const b = document.querySelector('.pvfl .b.sel') || document.querySelector('.pvfl .b'); if (!b || !B[k]) return;
    start(b, k, true); const c = cur; if (c) setTimeout(() => { if (cur === c) stop() }, 3600);
  };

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
