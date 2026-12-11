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
  const STY = ['dragon', 'phoenix', 'unicorn', 'mermaid', 'thunder', 'lava', 'frost', 'galaxy', 'glitch', 'comic', 'sakura', 'rainbow', 'aqua', 'circuit'].concat(CRESTS);
  const GATE = 350;                                                                   // reactions are a premium perk: only the coloured premium buttons (350+ coins) react; basic and cheap styles stay calm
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

  /* comic pop: two stickmen float above the button and fight. Every hit gets a small impact frame, every 4th hit is a
     big explosion with a BOOM! starburst. Limited-animation style: poses are swapped in steps like comic frames. */
  const POSE = {
    idle:  { h: [20, 9], n: [20, 15], hp: [20, 32], al: [[24, 23], [29, 20]], ar: [[27, 22], [32, 18]], ll: [[15, 41], [12, 51]], lr: [[25, 41], [29, 51]] },
    dash:  { h: [25, 10], n: [22, 16], hp: [17, 32], al: [[14, 22], [8, 24]], ar: [[18, 23], [12, 28]], ll: [[13, 40], [7, 47]], lr: [[22, 40], [29, 50]] },
    punch: { h: [24, 9], n: [22, 15], hp: [18, 32], al: [[14, 22], [10, 27]], ar: [[29, 20], [42, 18]], ll: [[13, 41], [9, 51]], lr: [[24, 41], [29, 51]] },
    kick:  { h: [17, 9], n: [19, 15], hp: [19, 32], al: [[13, 20], [8, 15]], ar: [[26, 21], [31, 16]], ll: [[18, 42], [17, 52]], lr: [[29, 37], [42, 33]] },
    hit:   { h: [13, 10], n: [18, 16], hp: [22, 32], al: [[11, 18], [5, 12]], ar: [[24, 18], [30, 10]], ll: [[18, 42], [10, 50]], lr: [[25, 42], [31, 48]] },
    jump:  { h: [20, 9], n: [20, 15], hp: [20, 31], al: [[13, 19], [10, 12]], ar: [[27, 19], [30, 12]], ll: [[14, 37], [17, 44]], lr: [[26, 37], [23, 44]] }
  };
  const stickSvg = col => '<svg viewBox="0 0 44 54" width="44" height="54" style="overflow:visible;filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff)"><g fill="none" stroke="#111" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path class="b"/><path class="a"/><path class="l"/></g><circle class="h" r="6.4" fill="#fff" stroke="#111" stroke-width="3"/><path class="s" fill="none" stroke="' + col + '" stroke-width="3.2" stroke-linecap="round"/></svg>';
  function setPose(f, name) {
    const P = POSE[name], q = f.svg.querySelector.bind(f.svg), a = P.n[1] + 2;
    q('.b').setAttribute('d', 'M' + P.n + ' L' + P.hp);
    q('.a').setAttribute('d', 'M' + P.n[0] + ' ' + a + ' L' + P.al[0] + ' L' + P.al[1] + ' M' + P.n[0] + ' ' + a + ' L' + P.ar[0] + ' L' + P.ar[1]);
    q('.l').setAttribute('d', 'M' + P.hp + ' L' + P.ll[0] + ' L' + P.ll[1] + ' M' + P.hp + ' L' + P.lr[0] + ' L' + P.lr[1]);
    q('.h').setAttribute('cx', P.h[0]); q('.h').setAttribute('cy', P.h[1]);
    q('.s').setAttribute('d', 'M' + (P.h[0] - 6) + ' ' + (P.h[1] - 1.5) + ' L' + (P.h[0] + 6) + ' ' + (P.h[1] - 1.5) + ' M' + (P.h[0] - 6) + ' ' + (P.h[1] - 1.5) + ' L' + (P.h[0] - 13) + ' ' + (P.h[1] - 4) + ' M' + (P.h[0] - 6) + ' ' + (P.h[1] - 1.5) + ' L' + (P.h[0] - 12) + ' ' + (P.h[1] + 1));
    f.pose = name;
  }
  B.comic = function (c) {
    const w = c.w, h = c.h; let round = 0, hits = 0;
    mk('hxht', '', '', c.root);
    const inv = mk('hxinv', '', '', c.root);
    const later = (fn, ms) => { const id = setTimeout(() => { c.tm = c.tm.filter(i => i !== id); if (cur === c) fn() }, ms); c.tm.push(id) };
    const mkF = (col, x, face) => {
      const el = mk('hxfg', 'transform:translate(' + (x - 22) + 'px,' + (-34 - 27) + 'px)', '<i class="fl">' + stickSvg(col) + '</i>', c.root), fl = el.firstChild, svg = fl.firstChild;
      const f = { el, fl, svg, x, y: -34, face, pose: 'idle' }; svg.style.transform = 'scaleX(' + face + ')'; setPose(f, 'idle');
      c.anims.push(fl.animate([{ transform: 'translateY(0) rotate(-3deg)' }, { transform: 'translateY(-4px) rotate(3deg)' }, { transform: 'translateY(0) rotate(-3deg)' }], { duration: 800 + Math.random() * 300, iterations: Infinity, easing: 'ease-in-out' }));
      return f;
    };
    const F1 = mkF('#ef4444', Math.max(16, w / 2 - 44), 1), F2 = mkF('#1e90ff', Math.min(w - 16, w / 2 + 44), -1);
    const face = (f, d) => { f.face = d; f.svg.style.transform = 'scaleX(' + d + ')' };
    const clampX = x => Math.max(12, Math.min(w - 12, x));
    const move = (f, x, y, ms, ease) => {
      const to = 'translate(' + (x - 22) + 'px,' + (y - 27) + 'px)', a = f.el.animate([{ transform: 'translate(' + (f.x - 22) + 'px,' + (f.y - 27) + 'px)' }, { transform: to }], { duration: ms, easing: ease || 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
      a.onfinish = () => { f.el.style.transform = to; a.cancel() }; f.x = x; f.y = y;
    };
    const spin = (f, deg, ms) => f.fl.animate([{ rotate: '0deg' }, { rotate: deg + 'deg' }, { rotate: '0deg' }], { duration: ms, easing: 'ease-out' });
    const flash = o => inv.animate([{ opacity: 0 }, { opacity: o, offset: .15, easing: 'steps(1)' }, { opacity: 0, offset: .5, easing: 'steps(1)' }, { opacity: o * .7, offset: .65, easing: 'steps(1)' }, { opacity: 0 }], { duration: 240 });
    const jolt = k => { c.btn.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + 2 * k + 'px,' + (-k) + 'px) rotate(.7deg)' }, { transform: 'translate(' + (-2 * k) + 'px,' + k + 'px) rotate(-.7deg)' }, { transform: 'translate(0,0)' }], { duration: 170, easing: 'steps(2)' }) };
    const impact = (x, y) => {                                                       // small impact frame
      flash(.55); jolt(1);
      const s = rnd(34, 46); piece(c, 'hxcb', 'left:' + (x - s / 2) + 'px;top:' + (y - s * .38) + 'px;width:' + s + 'px;height:' + s * .75 + 'px', fxcBurst('', FXC.yel, Math.random() < .5 ? FXC.red : '#fff'), [{ transform: 'scale(.1) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1.3) rotate(' + rnd(-12, 12) + 'deg)', opacity: 1, offset: .25 }, { transform: 'scale(1) rotate(' + rnd(-12, 12) + 'deg)', opacity: 1, offset: .6 }, { transform: 'scale(.6)', opacity: 0 }], 380);
      for (let i = 0; i < 4; i++) { const a = rnd(0, 6.283); piece(c, 'hxsp2', 'left:' + x + 'px;top:' + y + 'px', '', [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * rnd(14, 30) + 'px,' + Math.sin(a) * rnd(14, 30) + 'px) scale(.2)', opacity: 0 }], 300) }
    };
    const explode = (x, y) => {                                                      // big hit: fireball + BOOM!
      flash(.95); jolt(2.5);
      const bw = Math.min(120, Math.max(90, w * .3)); piece(c, 'hxcb', 'left:' + (x - bw / 2) + 'px;top:' + (y - bw * .42) + 'px;width:' + bw + 'px;height:' + bw * .75 + 'px', fxcBurst(fxcPick(['BOOM!', 'BAM!', 'KAPOW!']), FXC.yel, FXC.red), [{ transform: 'scale(.1) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1.4) rotate(6deg)', opacity: 1, offset: .22 }, { transform: 'scale(1.05) rotate(-4deg)', opacity: 1, offset: .7 }, { transform: 'scale(1.3)', opacity: 0 }], 760);
      piece(c, 'hxfb', 'left:' + (x - 36) + 'px;top:' + (y - 36) + 'px', '', [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.5)', opacity: .9, offset: .4 }, { transform: 'scale(2)', opacity: 0 }], 520);
      piece(c, 'hxrp big', 'left:' + (x - 30) + 'px;top:' + (y - 30) + 'px;width:60px;height:60px', '', [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(2.6)', opacity: 0 }], 560);
      for (let i = 0; i < 3; i++) piece(c, 'hxsm', 'left:' + (x - 8 + rnd(-14, 14)) + 'px;top:' + (y + rnd(-8, 8)) + 'px;width:22px;height:22px', '', [{ transform: 'translate(0,0) scale(.4)', opacity: .8 }, { transform: 'translate(' + rnd(-16, 16) + 'px,' + (-rnd(26, 50)) + 'px) scale(2)', opacity: 0 }], rnd(800, 1100));
      try { fxcStars(c.x0 + x, c.y0 + y, 10) } catch (e) { }
    };
    const floatTo = f => { setPose(f, 'jump'); move(f, clampX(rnd(14, w - 14)), rnd(-52, -22), 650, 'ease-in-out'); later(() => setPose(f, 'idle'), 650) };
    const cycle = () => {
      if (Math.random() < .35) { floatTo(F1); floatTo(F2); later(cycle, 760); return }
      const [A, Bf] = round++ % 2 ? [F2, F1] : [F1, F2], dir = Bf.x >= A.x ? 1 : -1;
      face(A, dir); face(Bf, -dir); setPose(A, 'dash'); move(A, clampX(Bf.x - dir * 26), Bf.y + rnd(-4, 4), 150, 'ease-out');
      later(() => {
        setPose(A, Math.random() < .4 ? 'kick' : 'punch'); setPose(Bf, 'hit'); hits++;
        const big = hits % 4 === 0, ix = (A.x + Bf.x) / 2 + dir * 12, iy = (A.y + Bf.y) / 2 - 4;
        big ? explode(ix, iy) : impact(ix, iy);
        move(Bf, clampX(Bf.x + dir * (big ? 46 : 16)), Bf.y - (big ? 14 : 0), big ? 340 : 180); spin(Bf, -dir * (big ? 90 : 24), big ? 520 : 300);
        if (big) { move(A, clampX(A.x - dir * 30), A.y - 8, 380); spin(A, dir * 40, 420) }
        later(() => setPose(A, 'idle'), 250); later(() => setPose(Bf, 'idle'), big ? 540 : 380); later(cycle, big ? 950 : 640);
      }, 170);
    };
    later(cycle, 350);
    return { btn: { frames: [{ transform: 'translate(0,0)' }, { transform: 'translate(0,0)' }], opt: { duration: 1000, iterations: Infinity } }, ms: 0 };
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

  /* the newer coloured premium styles: sakura petals, rainbow arc, aqua ripples, circuit pulses */
  B.sakura = function (c) {
    mk('hxg', 'box-shadow:0 0 18px 4px rgba(244,114,182,.5),0 0 34px 8px rgba(251,207,232,.4);animation:hxthrob 1.8s ease-in-out infinite', '', c.root);
    const fl = mk('hxfw', 'left:' + (c.w - 30) + 'px;top:-16px', '<u></u><u></u><u></u><u></u><u></u><b></b>', c.root);
    return {
      btn: { frames: [{ transform: 'rotate(0deg) translateY(0)' }, { transform: 'rotate(-.8deg) translateY(-1.5px)' }, { transform: 'rotate(.8deg) translateY(0)' }, { transform: 'rotate(0deg) translateY(0)' }], opt: { duration: 1800, iterations: Infinity, easing: 'ease-in-out' } },
      ms: 150, tick(c) { const x = rnd(0, c.w), s = rnd(8, 14); piece(c, 'hxpt', 'left:' + x + 'px;top:-8px;width:' + s + 'px;height:' + s * .8 + 'px', '', [{ transform: 'translate(0,0) rotate(0deg)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'translate(' + rnd(-40, 40) + 'px,' + (c.h + rnd(20, 44)) + 'px) rotate(' + rnd(-300, 300) + 'deg)', opacity: 0 }], rnd(1300, 2000)) }
    };
  };
  B.rainbow = function (c) {
    mk('hxg', 'box-shadow:0 0 18px 4px rgba(244,114,182,.5),0 0 30px 8px rgba(56,189,248,.35);animation:hxthrob 1.2s ease-in-out infinite,hxhue 2.4s linear infinite', '', c.root);
    mk('hxrb', '--rw:' + Math.min(150, Math.max(80, c.w * .45)) + 'px', '', c.root); mk('hxsw', '', '<u></u>', c.root);
    const rb = ['#ef4444', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#a78bfa'];
    return {
      btn: { frames: [{ transform: 'scale(1)', filter: 'saturate(1.1)' }, { transform: 'scale(1.025)', filter: 'saturate(1.5) brightness(1.08)' }, { transform: 'scale(1)', filter: 'saturate(1.1)' }], opt: { duration: 900, iterations: Infinity, easing: 'ease-in-out' } },
      ms: 130, tick(c) { const p = perim(c); piece(c, 'hxsr', 'left:' + (p[0] - 6) + 'px;top:' + (p[1] - 6) + 'px;--c:' + rb[Math.random() * 6 | 0], '', [{ transform: 'scale(0) rotate(0deg)', opacity: 1 }, { transform: 'scale(1.3) rotate(90deg)', opacity: 1, offset: .5 }, { transform: 'translateY(-8px) scale(0) rotate(180deg)', opacity: 0 }], rnd(500, 850)) }
    };
  };
  B.aqua = function (c) {
    mk('hxg', 'box-shadow:0 0 18px 4px rgba(56,189,248,.65),0 0 34px 8px rgba(125,211,252,.35);animation:hxthrob 1.5s ease-in-out infinite', '', c.root);
    return {
      btn: { frames: [{ transform: 'scale(1,1)' }, { transform: 'scale(1.025,.965) translateY(1px)' }, { transform: 'scale(.99,1.03) translateY(-1px)' }, { transform: 'scale(1,1)' }], opt: { duration: 1300, iterations: Infinity, easing: 'ease-in-out' } },
      ms: 190, tick(c) {
        c.n++; if (c.n % 2) { const x = rnd(8, c.w - 8), y = rnd(4, c.h - 4); piece(c, 'hxrp', 'left:' + (x - 5) + 'px;top:' + (y - 5) + 'px;width:10px;height:10px', '', [{ transform: 'scale(.2)', opacity: .9 }, { transform: 'scale(3.4)', opacity: 0 }], 900) }
        else { const x = rnd(4, c.w - 4); piece(c, 'hxdr', 'left:' + x + 'px;top:' + (c.h - 6) + 'px', '', [{ transform: 'translate(0,0) scale(.6)', opacity: 0 }, { transform: 'translate(' + rnd(-8, 8) + 'px,-14px) scale(1)', opacity: 1, offset: .35 }, { transform: 'translate(' + rnd(-14, 14) + 'px,' + (c.h + 22) + 'px) scale(.8)', opacity: 0 }], rnd(900, 1300)) }
      }
    };
  };
  B.circuit = function (c) {
    mk('hxg', 'box-shadow:0 0 14px 3px rgba(34,197,94,.7),0 0 28px 6px rgba(74,222,128,.3);animation:hxflick .5s steps(2) infinite', '', c.root);
    mk('hxsc', '--hh:' + c.h + 'px', '', c.root);
    const w = c.w, h = c.h, P = 2 * (w + h), pts = [[0, 0], [w, 0], [w, h], [0, h], [0, 0]], offs = [0, w / P, (w + h) / P, (2 * w + h) / P, 1];
    for (let k = 0; k < 3; k++) { const o = mk('hxpl', '', '', c.root); c.anims.push(o.animate(pts.map((p, i) => ({ transform: 'translate(' + p[0] + 'px,' + p[1] + 'px)', offset: offs[i] })), { duration: 1500, iterations: Infinity, delay: -k * 500, easing: 'linear' })) }
    const f = (t, o) => Object.assign({ transform: t, easing: 'steps(1)' }, o);
    return {
      btn: { frames: [f('translate(0,0)', { filter: 'brightness(1.1)' }), f('translate(.8px,0)', { filter: 'brightness(1.35)', offset: .3 }), f('translate(-.8px,0)', { filter: 'brightness(1.15)', offset: .55 }), f('translate(0,0)', { filter: 'brightness(1.4)', offset: .8 })], opt: { duration: 360, iterations: Infinity } },
      ms: 220, tick(c) { const x = rnd(0, c.w); piece(c, 'hxbit', 'left:' + x + 'px;top:' + (Math.random() < .5 ? -5 : c.h) + 'px', '', [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(' + (Math.random() < .5 ? -14 : 14) + 'px)', opacity: 0 }], 500) }
    };
  };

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
    const c = { btn, root, sty, x0: r.left, y0: r.top, w: r.width, h: r.height, anims: [], iv: [], tm: [], alive: 0, n: 0 };
    cur = c;
    let spec; try { spec = B[sty](c) } catch (e) { stop(true); return }
    try { c.anims.push(btn.animate(spec.btn.frames, spec.btn.opt)) } catch (e) { }
    if (spec.badge && pseudoOk) { try { c.anims.push(btn.animate(spec.badge.frames, Object.assign({ pseudoElement: '::after' }, spec.badge.opt))) } catch (e) { } }
    if (spec.tick && spec.ms) { spec.tick(c); c.iv.push(setInterval(() => { if (cur !== c || !btn.isConnected) { stop(true); return } spec.tick(c) }, spec.ms)) }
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
