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
  const STY = ['dragon', 'phoenix', 'unicorn', 'mermaid', 'thunder', 'lava', 'frost', 'galaxy', 'glitch', 'comic', 'sakura', 'rainbow', 'aqua', 'circuit', 'ninja', 'warrior', 'bounty', 'magical', 'mecha', 'slash', 'checker', 'isekai'].concat(CRESTS);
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

  /* comic pop: a tiny stickman brawl around the button. Mostly it is an unreadable blur of streaks and clashes at
     insane speed (manga speed lines), then now and then the fighters become visible and crash down onto the button,
     trade blows and finish with an ULTIMATE move (beam, dragon rise, meteor kick, final clash). Winner varies. */
  const POSE = {
    idle:  { h: [20, 9], n: [20, 15], hp: [20, 32], al: [[24, 23], [29, 20]], ar: [[27, 22], [32, 18]], ll: [[15, 41], [12, 51]], lr: [[25, 41], [29, 51]] },
    dash:  { h: [25, 10], n: [22, 16], hp: [17, 32], al: [[14, 22], [8, 24]], ar: [[18, 23], [12, 28]], ll: [[13, 40], [7, 47]], lr: [[22, 40], [29, 50]] },
    punch: { h: [24, 9], n: [22, 15], hp: [18, 32], al: [[14, 22], [10, 27]], ar: [[29, 20], [42, 18]], ll: [[13, 41], [9, 51]], lr: [[24, 41], [29, 51]] },
    kick:  { h: [17, 9], n: [19, 15], hp: [19, 32], al: [[13, 20], [8, 15]], ar: [[26, 21], [31, 16]], ll: [[18, 42], [17, 52]], lr: [[29, 37], [42, 33]] },
    hit:   { h: [13, 10], n: [18, 16], hp: [22, 32], al: [[11, 18], [5, 12]], ar: [[24, 18], [30, 10]], ll: [[18, 42], [10, 50]], lr: [[25, 42], [31, 48]] },
    jump:  { h: [20, 9], n: [20, 15], hp: [20, 31], al: [[13, 19], [10, 12]], ar: [[27, 19], [30, 12]], ll: [[14, 37], [17, 44]], lr: [[26, 37], [23, 44]] },
    win:   { h: [20, 9], n: [20, 15], hp: [20, 32], al: [[12, 17], [8, 8]], ar: [[28, 17], [32, 8]], ll: [[16, 42], [14, 52]], lr: [[24, 42], [26, 52]] },
    charge:{ h: [19, 10], n: [20, 16], hp: [18, 32], al: [[25, 23], [32, 22]], ar: [[27, 22], [33, 21]], ll: [[12, 41], [6, 50]], lr: [[24, 41], [30, 51]] }
  };
  const stickSvg = (col, W, H, acc) => '<svg viewBox="0 0 44 54" width="' + W + '" height="' + H + '" style="overflow:visible;filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff)"><g fill="none" stroke="#111" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path class="b"/><path class="a"/><path class="l"/></g><path class="wk" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/><path class="wl" fill="none" stroke="#e5e7eb" stroke-width="2.2" stroke-linecap="round"/><circle class="h" r="6.6" fill="#fff" stroke="#111" stroke-width="3.4"/><path class="s" fill="none" stroke="' + col + '" stroke-width="3.8" stroke-linecap="round"/><g class="acc">' + (acc || '') + '</g></svg>';
  function setPose(f, name) {
    const P = POSE[name], q = f.svg.querySelector.bind(f.svg), a = P.n[1] + 2;
    q('.b').setAttribute('d', 'M' + P.n + ' L' + P.hp);
    q('.a').setAttribute('d', 'M' + P.n[0] + ' ' + a + ' L' + P.al[0] + ' L' + P.al[1] + ' M' + P.n[0] + ' ' + a + ' L' + P.ar[0] + ' L' + P.ar[1]);
    q('.l').setAttribute('d', 'M' + P.hp + ' L' + P.ll[0] + ' L' + P.ll[1] + ' M' + P.hp + ' L' + P.lr[0] + ' L' + P.lr[1]);
    q('.h').setAttribute('cx', P.h[0]); q('.h').setAttribute('cy', P.h[1]);
    q('.s').setAttribute('d', 'M' + (P.h[0] - 6) + ' ' + (P.h[1] - 1.5) + ' L' + (P.h[0] + 6) + ' ' + (P.h[1] - 1.5) + ' M' + (P.h[0] - 6) + ' ' + (P.h[1] - 1.5) + ' L' + (P.h[0] - 14) + ' ' + (P.h[1] - 5) + ' M' + (P.h[0] - 6) + ' ' + (P.h[1] - 1.5) + ' L' + (P.h[0] - 13) + ' ' + (P.h[1] + 1.5));
    const ag = f.svg.querySelector('.acc'); if (ag) ag.setAttribute('transform', 'translate(' + P.h[0] + ' ' + P.h[1] + ')');
    if (f.wp) { const hd = P.ar[1], e = P.ar[0], dx = hd[0] - e[0], dy = hd[1] - e[1], L = Math.hypot(dx, dy) || 1, d = 'M' + hd + ' L' + (hd[0] + dx / L * f.wp.len).toFixed(1) + ' ' + (hd[1] + dy / L * f.wp.len).toFixed(1); q('.wk').setAttribute('d', d); q('.wl').setAttribute('d', d); q('.wl').setAttribute('stroke', f.wp.col || '#e5e7eb') }
    f.pose = name;
  }
  B.comic = function (c) {
    const w = c.w, h = c.h, FW = 26, FH = 32, HW = FW / 2, HH = FH / 2, RED = '#ef4444', BLU = '#1e90ff';
    mk('hxht', '', '', c.root);
    const inv = mk('hxinv', '', '', c.root);
    const later = (fn, ms) => { const id = setTimeout(() => { c.tm = c.tm.filter(i => i !== id); if (cur === c) fn() }, ms); c.tm.push(id) };
    const spawn = (cls, css, html, frames, ms, delay) => {                          // own cap: the blitz makes lots of short pieces
      if (cur !== c || c.alive > (lite ? 16 : 30)) return null;
      const e = mk(cls, css, html, c.root); c.alive++;
      const a = e.animate(frames, { duration: ms, delay: delay || 0, easing: 'ease-out', fill: 'both' }); a.onfinish = () => { c.alive--; e.remove() }; return e;
    };
    const mkF = (col, x, face) => {
      const el = mk('hxfg', 'transform:translate(' + (x - HW) + 'px,' + (-30 - HH) + 'px);opacity:.3', '<i class="fl">' + stickSvg(col, FW, FH) + '</i>', c.root), fl = el.firstChild, svg = fl.firstChild;
      const f = { el, fl, svg, x, y: -30, face, col, pose: 'idle' }; svg.style.transform = 'scaleX(' + face + ')'; setPose(f, 'dash'); return f;
    };
    const F1 = mkF(RED, w * .3, 1), F2 = mkF(BLU, w * .7, -1);
    const face = (f, d) => { f.face = d; f.svg.style.transform = 'scaleX(' + d + ')' };
    const vis = (f, o, ms) => { f.el.style.transition = ms ? 'opacity ' + ms + 'ms' : 'none'; f.el.style.opacity = o };
    const put = (f, x, y) => { f.tk = (f.tk || 0) + 1; f.el.getAnimations().forEach(a => a.cancel()); f.x = x; f.y = y; f.el.style.transform = 'translate(' + (x - HW) + 'px,' + (y - HH) + 'px)' };
    const move = (f, x, y, ms, ease) => {
      const tk = f.tk = (f.tk || 0) + 1, to = 'translate(' + (x - HW) + 'px,' + (y - HH) + 'px)', a = f.el.animate([{ transform: 'translate(' + (f.x - HW) + 'px,' + (f.y - HH) + 'px)' }, { transform: to }], { duration: ms, easing: ease || 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
      a.onfinish = () => { if (f.tk === tk) f.el.style.transform = to; a.cancel() }; f.x = x; f.y = y;
    };
    const spin = (f, deg, ms) => f.fl.animate([{ rotate: '0deg' }, { rotate: deg + 'deg' }], { duration: ms, easing: 'ease-out', fill: 'none' });
    const flash = o => { try { inv.animate([{ opacity: 0 }, { opacity: o, offset: .15, easing: 'steps(1)' }, { opacity: 0, offset: .5, easing: 'steps(1)' }, { opacity: o * .7, offset: .65, easing: 'steps(1)' }, { opacity: 0 }], { duration: 220 }) } catch (e) { } };
    const jolt = k => { try { c.btn.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + 2 * k + 'px,' + (-k) + 'px) rotate(.7deg)' }, { transform: 'translate(' + (-2 * k) + 'px,' + k + 'px) rotate(-.7deg)' }, { transform: 'translate(0,0)' }], { duration: 160, easing: 'steps(2)' }) } catch (e) { } };
    const squash = () => { try { c.btn.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.04,.84) translateY(3px)', offset: .25 }, { transform: 'scale(.99,1.05)', offset: .6 }, { transform: 'scale(1,1)' }], { duration: 420, easing: 'ease-out' }) } catch (e) { } };
    /* an unreadable streak of speed from A to B (thin black wedge with a coloured tail) */
    const streak = (x0, y0, x1, y1, col, ms, th) => {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 5) return; const ang = Math.atan2(dy, dx);
      spawn('hxst', 'left:' + ((x0 + x1) / 2 - L / 2) + 'px;top:' + ((y0 + y1) / 2 - (th || 2) / 2) + 'px;width:' + L + 'px;height:' + (th || 2) + 'px;--sc:' + col, '', [{ opacity: .95, transform: 'rotate(' + ang + 'rad) scaleY(1)' }, { opacity: 0, transform: 'rotate(' + ang + 'rad) scaleY(.15)' }], ms || 170);
    };
    const mini = (x, y, sz) => {                                                      // tiny impact frame
      const s = sz || rnd(16, 26); spawn('hxcb', 'left:' + (x - s / 2) + 'px;top:' + (y - s * .38) + 'px;width:' + s + 'px;height:' + s * .75 + 'px', fxcBurst('', FXC.yel, Math.random() < .5 ? FXC.red : '#fff'), [{ transform: 'scale(.2) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1.3) rotate(' + rnd(-15, 15) + 'deg)', opacity: 1, offset: .3 }, { transform: 'scale(.5)', opacity: 0 }], 230);
    };
    const bang = (x, y, word, size, fill, inner) => spawn('hxcb', 'left:' + (x - size / 2) + 'px;top:' + (y - size * .42) + 'px;width:' + size + 'px;height:' + size * .75 + 'px', fxcBurst(word, fill || FXC.yel, inner || FXC.red), [{ transform: 'scale(.1) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1.4) rotate(6deg)', opacity: 1, offset: .22 }, { transform: 'scale(1.05) rotate(-4deg)', opacity: 1, offset: .7 }, { transform: 'scale(1.3)', opacity: 0 }], 780);
    const boom = (x, y, big) => {
      flash(.95); jolt(2.5);
      spawn('hxfb', 'left:' + (x - 36) + 'px;top:' + (y - 36) + 'px', '', [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(' + (big ? 1.8 : 1.3) + ')', opacity: .9, offset: .4 }, { transform: 'scale(' + (big ? 2.4 : 1.7) + ')', opacity: 0 }], 520);
      spawn('hxrp big', 'left:' + (x - 30) + 'px;top:' + (y - 30) + 'px;width:60px;height:60px', '', [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(' + (big ? 3.4 : 2.4) + ')', opacity: 0 }], 560);
      for (let i = 0; i < 3; i++) spawn('hxsm', 'left:' + (x - 11 + rnd(-14, 14)) + 'px;top:' + (y + rnd(-8, 8)) + 'px;width:22px;height:22px', '', [{ transform: 'translate(0,0) scale(.4)', opacity: .8 }, { transform: 'translate(' + rnd(-16, 16) + 'px,' + (-rnd(26, 50)) + 'px) scale(2)', opacity: 0 }], rnd(800, 1100));
      for (let i = 0; i < 5; i++) { const a = rnd(0, 6.283); spawn('hxsp2', 'left:' + x + 'px;top:' + y + 'px', '', [{ transform: 'translate(0,0) rotate(45deg)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * rnd(24, 60) + 'px,' + Math.sin(a) * rnd(24, 60) + 'px) rotate(300deg)', opacity: 0 }], 460) }
      try { fxcStars(c.x0 + x, c.y0 + y, 8) } catch (e) { }
    };
    /* manga speed lines (falling), faded in for dives and crashes like the reference */
    const vl = (() => { let d = ''; for (let i = 0; i < 26; i++) { const x = rnd(0, w + 20), y = rnd(0, 40), L = rnd(18, 52); d += '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + L) + '" stroke-width="' + rnd(.7, 2).toFixed(1) + '"/>' } return mk('hxvl', 'left:-10px;width:' + (w + 20) + 'px;top:-120px;height:130px', '<svg width="' + (w + 20) + '" height="130" style="overflow:visible"><g stroke="#111" stroke-linecap="round">' + d + '</g></svg>', c.root) })();
    vl.style.opacity = 0;
    const vlines = ms => { try { vl.animate([{ opacity: 0 }, { opacity: .85, offset: .15 }, { opacity: .85, offset: .75 }, { opacity: 0 }], { duration: ms }); vl.firstChild.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(40px)' }], { duration: 90, iterations: Math.ceil(ms / 90), easing: 'linear' }) } catch (e) { } };
    const pt = () => { const s = Math.random() * 4 | 0; return s === 0 ? [rnd(-14, w + 14), rnd(-34, -8)] : s === 1 ? [rnd(-26, -6), rnd(-14, h + 8)] : s === 2 ? [w + rnd(6, 26), rnd(-14, h + 8)] : [rnd(-14, w + 14), h + rnd(8, 30)] };
    const bx = () => rnd(w * .12, w * .88);

    /* 1. BLITZ: both fighters zip around the button so fast you only see streaks, with clashes at the meeting points */
    const blitz = (n, then) => {
      let i = 0; vis(F1, .28, 60); vis(F2, .28, 60); setPose(F1, 'dash'); setPose(F2, 'dash');
      const hop = () => {
        if (i++ >= n) return then();
        const P = pt(), Q = Math.random() < .6 ? [P[0] + rnd(-16, 16), P[1] + rnd(-12, 12)] : pt();
        for (const [f, p] of [[F1, P], [F2, Q]]) { streak(f.x, f.y, p[0], p[1], f.col, 160); face(f, p[0] >= f.x ? 1 : -1); move(f, p[0], p[1], 70, 'linear') }
        if (Math.hypot(P[0] - Q[0], P[1] - Q[1]) < 30) { mini((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2); if (i % 2 === 0) flash(.3); if (i % 3 === 0) jolt(1) }
        later(hop, 82);
      };
      hop();
    };
    /* 2. CRASH: one fighter becomes visible high above and smashes down onto the button */
    const crash = (f, then) => {
      const x = bx(); vis(f, 1, 0); setPose(f, 'jump'); put(f, x, -150); vlines(560); face(f, 1);
      streak(x, -150, x, -6, f.col, 260, 5); streak(x - 4, -140, x - 4, -8, '#111', 230, 2); streak(x + 4, -140, x + 4, -8, '#111', 230, 2);
      move(f, x, -6, 220, 'cubic-bezier(.6,0,1,.8)'); spin(f, 540, 220);
      later(() => { setPose(f, 'hit'); squash(); flash(.9); jolt(2); bang(x, -18, fxcPick(['SMASH!', 'CRASH!', 'BAM!']), Math.min(96, Math.max(70, w * .26)));
        spawn('hxrp flat', 'left:' + (x - 40) + 'px;top:' + (-6) + 'px;width:80px;height:18px', '', [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(2.2)', opacity: 0 }], 480);
        for (let i = 0; i < 6; i++) spawn('hxsp2', 'left:' + x + 'px;top:-4px', '', [{ transform: 'translate(0,0) rotate(45deg)', opacity: 1 }, { transform: 'translate(' + rnd(-44, 44) + 'px,' + (-rnd(14, 40)) + 'px) rotate(300deg)', opacity: 0 }], 420);
        try { fxcStars(c.x0 + x, c.y0 - 6, 6) } catch (e) { }
        later(() => { setPose(f, 'idle'); later(then, 160) }, 220) }, 225);
    };
    /* 3. BRAWL: both visible for a few quick exchanges, smaller than before */
    const brawl = (k, then) => {
      vis(F1, 1, 120); vis(F2, 1, 120); let r = 0;
      const ex = () => {
        if (r++ >= k) return then();
        const [A, Bf] = r % 2 ? [F1, F2] : [F2, F1], dir = Bf.x >= A.x ? 1 : -1; face(A, dir); face(Bf, -dir); setPose(A, 'dash');
        streak(A.x, A.y, Bf.x - dir * 14, Bf.y, A.col, 120); move(A, Bf.x - dir * 14, Bf.y, 80, 'ease-out');
        later(() => { setPose(A, Math.random() < .4 ? 'kick' : 'punch'); setPose(Bf, 'hit'); mini((A.x + Bf.x) / 2 + dir * 6, A.y - 4, rnd(24, 34)); flash(.5); jolt(1); move(Bf, Bf.x + dir * 12, Bf.y, 120); spin(Bf, -dir * 30, 200); later(() => { setPose(A, 'idle'); setPose(Bf, 'idle') }, 130); later(ex, 230) }, 90);
      };
      ex();
    };
    /* 4. ULTIMATE: beam / dragon rise / meteor kick / final clash. The winner is random (and sometimes it is a draw). */
    const ultimate = then => {
      const kind = fxcPick(['beam', 'rise', 'meteor', 'clash']), draw = kind === 'clash' && Math.random() < .15, win = Math.random() < .5 ? F1 : F2, lose = win === F1 ? F2 : F1;
      const result = () => {                                                         // banner, winner pose, loser fades, then everyone respawns
        const mid = (win.x + lose.x) / 2;
        if (draw) { bang(w / 2, -34, 'DRAW!', 86, '#e5e7eb', '#6b7280'); setPose(F1, 'hit'); setPose(F2, 'hit') }
        else { bang(Math.max(40, Math.min(w - 40, win.x)), -44, 'K.O.!', 90, FXC.yel, win.col); setPose(win, 'win'); win.fl.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-8px)' }, { transform: 'translateY(0)' }], { duration: 300, iterations: 3 }); vis(lose, 0, 350) }
        later(() => { vis(F1, .28, 200); vis(F2, .28, 200); put(F1, w * .3, -30); put(F2, w * .7, -30); setPose(F1, 'dash'); setPose(F2, 'dash'); later(then, 220) }, 1000);
      };
      vis(F1, 1, 80); vis(F2, 1, 80);
      if (kind === 'beam') {
        const dir = win.x <= lose.x ? 1 : -1, y = -30; face(win, dir); face(lose, -dir); put(win, dir > 0 ? w * .12 : w * .88, y); put(lose, dir > 0 ? w * .88 : w * .12, y); setPose(win, 'charge'); setPose(lose, 'idle');
        spawn('hxorb', 'left:' + (win.x + dir * 9 - 14) + 'px;top:' + (y - 14) + 'px;--sc:' + win.col, '', [{ transform: 'scale(.1)', opacity: .4 }, { transform: 'scale(1.5)', opacity: 1, offset: .8 }, { transform: 'scale(1.8)', opacity: 0 }], 520); flash(.4);
        later(() => {
          const L = Math.abs(lose.x - win.x);
          spawn('hxbm', 'left:' + (dir > 0 ? win.x + 6 : lose.x) + 'px;top:' + (y - 6) + 'px;width:' + L + 'px;transform-origin:' + (dir > 0 ? '0 50%' : '100% 50%') + ';--sc:' + win.col, '', [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1) scaleY(1)', offset: .18 }, { transform: 'scaleX(1) scaleY(1.6)', offset: .4 }, { transform: 'scaleX(1) scaleY(.8)', offset: .7 }, { transform: 'scaleX(1) scaleY(1.4)', opacity: 1, offset: .9 }, { transform: 'scaleX(1) scaleY(.2)', opacity: 0 }], 560); vlines(300);
          later(() => { setPose(lose, 'hit'); boom(lose.x, y, true); move(lose, lose.x + dir * 70, y - 24, 300); spin(lose, dir * 720, 380); later(result, 380) }, 130);
        }, 540);
      } else if (kind === 'rise') {
        const dir = win.x <= lose.x ? 1 : -1; face(win, dir); face(lose, -dir); setPose(win, 'dash'); streak(win.x, win.y, lose.x - dir * 12, lose.y, win.col, 110); move(win, lose.x - dir * 12, lose.y, 80, 'ease-out');
        later(() => {
          setPose(win, 'punch'); setPose(lose, 'hit'); mini(lose.x, lose.y - 6, 30); flash(.8); const x = lose.x; streak(x, lose.y, x, -125, lose.col, 200, 5); move(lose, x, -125, 170, 'cubic-bezier(.2,.8,.5,1)'); spin(lose, 540, 170); vlines(520);
          later(() => { setPose(win, 'jump'); streak(win.x, win.y, x - dir * 10, -118, win.col, 200, 4); move(win, x - dir * 10, -118, 150, 'ease-out');
            later(() => { for (let k = 0; k < 4; k++) later(() => { mini(x + rnd(-14, 14), -120 + rnd(-12, 12), rnd(20, 30)); flash(.5) }, k * 85);
              later(() => { win.fl.animate([{ rotate: '0deg' }, { rotate: dir * 360 + 'deg' }], { duration: 160 }); setPose(win, 'kick'); mini(x, -120, 40); setPose(lose, 'hit'); streak(x, -125, x, -6, lose.col, 220, 5); move(lose, x, -6, 210, 'cubic-bezier(.6,0,1,.8)'); move(win, x + dir * 22, -34, 380, 'ease-in');
                later(() => { squash(); boom(x, -14, true); bang(x, -26, 'WHAM!', 84); later(result, 300) }, 215) }, 380) }, 160) }, 190)
        }, 90);
      } else if (kind === 'meteor') {
        const dir = Math.random() < .5 ? 1 : -1, tx = lose.x, ty = lose.y, sx = tx - dir * 120, sy = ty - 150; put(win, sx, sy); setPose(win, 'kick'); face(win, dir); vis(win, 1, 0); vlines(450);
        streak(sx, sy, tx, ty, '#f97316', 260, 7); streak(sx - 3, sy, tx - 3, ty, '#fde047', 240, 3); move(win, tx - dir * 8, ty, 230, 'cubic-bezier(.6,0,1,.8)');
        later(() => { setPose(lose, 'hit'); boom(tx, ty, true); bang(tx, ty - 14, fxcPick(['KAPOW!', 'METEOR!']), 90); move(lose, tx + dir * 60, ty - 20, 320); spin(lose, dir * 540, 380); later(result, 400) }, 235);
      } else {
        const y = -30; put(F1, -14, y); put(F2, w + 14, y); face(F1, 1); face(F2, -1); setPose(F1, 'charge'); setPose(F2, 'charge');
        spawn('hxorb', 'left:' + (-14 - 14) + 'px;top:' + (y - 14) + 'px;--sc:' + RED, '', [{ transform: 'scale(.1)', opacity: .4 }, { transform: 'scale(1.4)', opacity: 1, offset: .8 }, { transform: 'scale(1.6)', opacity: 0 }], 480);
        spawn('hxorb', 'left:' + (w + 14 - 14) + 'px;top:' + (y - 14) + 'px;--sc:' + BLU, '', [{ transform: 'scale(.1)', opacity: .4 }, { transform: 'scale(1.4)', opacity: 1, offset: .8 }, { transform: 'scale(1.6)', opacity: 0 }], 480);
        later(() => {
          const cx = w / 2; streak(F1.x, y, cx, y, RED, 150, 6); streak(F2.x, y, cx, y, BLU, 150, 6); move(F1, cx - 8, y, 70, 'ease-in'); move(F2, cx + 8, y, 70, 'ease-in'); vlines(300);
          later(() => { flash(1); boom(cx, y, true); fxRingSafe(c, cx, y); jolt(3);
            if (!draw) { setPose(lose, 'hit'); move(lose, lose.x + (lose === F1 ? -1 : 1) * 80, y - 28, 340); spin(lose, (lose === F1 ? -1 : 1) * 720, 400); setPose(win, 'win'); move(win, win.x + (win === F1 ? 1 : -1) * 16, y, 200) }
            else { setPose(F1, 'hit'); setPose(F2, 'hit'); move(F1, -10, y - 20, 300); move(F2, w + 10, y - 20, 300); spin(F1, -540, 360); spin(F2, 540, 360) }
            later(result, 420) }, 80);
        }, 500);
      }
    };
    const fxRingSafe = (c, x, y) => spawn('hxrp big', 'left:' + (x - 40) + 'px;top:' + (y - 40) + 'px;width:80px;height:80px;border-color:#fff', '', [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(3.2)', opacity: 0 }], 600);
    /* the show: blitz -> crash -> brawl -> ultimate -> repeat (with some variation) */
    const show = () => blitz(Math.random() < .5 ? 15 : 20, () => crash(Math.random() < .5 ? F1 : F2, () => (Math.random() < .75 ? brawl : (k, t) => t())(3, () => ultimate(() => later(show, 120)))));
    show();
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
    const root = mk('hxa hx-' + sty + ' bs-' + sty, 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px');
    if (front) root.style.zIndex = 9;
    document.body.appendChild(root);
    const c = { btn, root, sty, x0: r.left, y0: r.top, w: r.width, h: r.height, anims: [], iv: [], tm: [], alive: 0, n: 0 };
    cur = c;
    let spec; try { spec = B[sty](c) } catch (e) { try { console.error('hover reaction failed: ' + (e && e.stack || e)) } catch (x) { } stop(true); return }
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

  window.FXH = { B, mk, piece, rnd, lite, perim, POSE, stickSvg, setPose, get cur() { return cur } };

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
