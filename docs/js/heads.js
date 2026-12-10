/* v51: game-UI buttons. Every button style shares one bevelled frame with a metal rim and a moving creature head.
   Only the head moves (transform), so it stays cheap. */
(function () {
  [['wolf', 'Wolf 🐺', 'Steel frame, wolf head', 300], ['lion', 'Lion 🦁', 'Royal gold, lion head', 320],
   ['kitty', 'Kitty 🎀', 'Pink frame, kitten with a bow', 260], ['bunny', 'Bunny 🐰', 'Lilac frame, bunny', 260],
   ['butterfly', 'Butterfly 🦋', 'Orchid frame, fluttering wings', 300]].forEach(s => { SHOP_BS.push(s); SHOP_EXTRA.push(['b:' + s[0], 'Button style: ' + s[1], s[3]]) });

  const P = (d, f) => `<path d="${d}" fill="${f}" stroke="#2a1420" stroke-width="1" stroke-linejoin="round"/>`;
  const eyes = (y, c) => `<g fill="${c || '#2a1420'}"><ellipse cx="15" cy="${y}" rx="2" ry="2.6"/><ellipse cx="25" cy="${y}" rx="2" ry="2.6"/></g><g fill="#fff"><circle cx="15.6" cy="${y - 1}" r=".8"/><circle cx="25.6" cy="${y - 1}" r=".8"/></g>`;
  const face = f => P('M20 9C30 9 33 17 32 24C30 32 25 36 20 36S10 32 8 24C7 17 10 9 20 9Z', f);
  const nose = f => P('M18 27h4l-2 2.6Z', f) + '<path d="M16 31q2 2 4 0q2 2 4 0" fill="none" stroke="#2a1420"/>';
  const H = {
    dragon: c => P('M12 14L3 2L17 9ZM28 14L37 2L23 9ZM9 22L1 18L10 28ZM31 22L39 18L30 28Z', '#fde68a') + P('M20 7L31 14L32 23L26 30L24 37H16L14 30L8 23L9 14Z', c) + eyes(19, '#b91c1c') + '<path d="M11 15l7 3M29 15l-7 3" stroke="#2a1420" stroke-width="2"/><circle cx="18" cy="32" r="1"/><circle cx="22" cy="32" r="1"/>',
    wolf: c => P('M9 19L6 2L18 11ZM31 19L34 2L22 11Z', c) + P('M20 8L31 15L35 27L27 28L20 38L13 28L5 27L9 15Z', c) + P('M20 22L27 28L20 37L13 28Z', '#f1f5f9') + eyes(20, '#92400e') + nose('#111'),
    lion: c => P('M20 1l6 4 7 1 2 7 4 7-4 7-2 7-7 1-6 4-6-4-7-1-2-7-4-7 4-7 2-7 7-1Z', '#b45309') + face(c) + eyes(20) + nose('#7c2d12'),
    kitty: c => P('M9 20L7 4L19 11ZM31 20L33 4L21 11Z', c) + face(c) + eyes(22) + nose('#ec4899') + '<path d="M4 25l8 1M4 30l8-2M36 25l-8 1M36 30l-8-2" stroke="#2a1420" stroke-width=".7"/>' + P('M28 10l-7-4v9ZM28 10l7-4v9Z', '#f43f5e'),
    bunny: c => P('M12 17C6 6 8 0 12 1s7 8 6 14ZM28 17C34 6 32 0 28 1s-7 8-6 14Z', c) + face(c) + eyes(21) + nose('#ec4899') + '<g fill="#f9a8d4"><circle cx="12" cy="27" r="2.5"/><circle cx="28" cy="27" r="2.5"/></g>',
    unicorn: c => face('#fff') + P('M9 17L8 6L16 11ZM31 17L32 6L24 11Z', '#fff') + P('M17 11L20 0L23 11Z', '#facc15') + P('M9 24C5 12 14 8 24 10C17 12 15 17 9 24Z', c) + eyes(22, '#6d28d9') + nose('#f472b6'),
    bird: c => P('M20 12C14 8 15 3 20 0c-1 4 7 5 4 12ZM12 14L3 7l5 12ZM28 14l9-7-5 12Z', '#facc15') + face(c) + eyes(20) + P('M15 25h10l-5 10Z', '#f59e0b'),
    butterfly: c => P('M19 19C12 2 0 6 4 17q3 6 15 4C6 21 6 38 19 25ZM21 19C28 2 40 6 36 17q-3 6-15 4C34 21 34 38 21 25Z', c) + P('M18 12h4v22l-2 3-2-3Z', '#4c1d95') + '<path d="M19 12l-5-7M21 12l5-7" stroke="#4c1d95" stroke-width="1.4"/>'
  };
  /* style: [head, head colour, plate top, plate bottom, rim, text] */
  const L = '#fff', D = '#2a1420', G = '#fbbf24', S = '#cbd5e1';
  const T = {
    classic: ['wolf', '#60a5fa', '#2563eb', '#172554', S, L], flat: ['wolf', '#94a3b8', '#475569', '#1e293b', S, L],
    glass: ['butterfly', '#bae6fd', '#38bdf8', '#075985', '#e0f2fe', L], outline: ['wolf', '#e2e8f0', '#334155', '#0f172a', S, L],
    pill: ['kitty', '#fff', '#db2777', '#831843', '#fbcfe8', L], sketch: ['kitty', '#fde68a', '#fffbeb', '#fde68a', '#57534e', D],
    brutal: ['lion', '#fde047', '#ea580c', '#7c2d12', '#111', L], '3d': ['lion', G, '#d97706', '#78350f', '#fde68a', L],
    soft: ['bunny', '#fff', '#a78bfa', '#5b21b6', '#ddd6fe', L], candy: ['bunny', '#fff', '#f43f5e', '#9f1239', '#fecdd3', L],
    jelly: ['kitty', '#f9a8d4', '#c026d3', '#701a75', '#f5d0fe', L], neon: ['wolf', '#22d3ee', '#16163a', '#05050f', '#22d3ee', L],
    holo: ['butterfly', '#f0abfc', '#6366f1', '#0f766e', '#a5f3fc', L], gold: ['lion', G, '#a16207', '#422006', '#fde047', L],
    mermaid: ['butterfly', '#5eead4', '#0d9488', '#4c1d95', '#99f6e4', L], thunder: ['wolf', '#fde047', '#5b21b6', '#1e1b4b', '#facc15', L],
    unicorn: ['unicorn', '#f472b6', '#8b5cf6', '#be185d', '#fbcfe8', L], dragon: ['dragon', '#ef4444', '#b91c1c', '#450a0a', G, L],
    phoenix: ['bird', '#f97316', '#c2410c', '#7f1d1d', '#fde047', L], hex: ['dragon', '#3b82f6', '#1d4ed8', '#172554', '#93c5fd', L],
    ticket: ['bird', '#f87171', '#be123c', '#4c0519', G, L], arrow: ['wolf', '#4ade80', '#15803d', '#052e16', '#bbf7d0', L],
    slant: ['lion', '#fdba74', '#c2410c', '#431407', '#fed7aa', L], cut: ['dragon', '#22d3ee', '#0e7490', '#083344', '#67e8f9', L],
    octagon: ['lion', '#fca5a5', '#991b1b', '#450a0a', S, L], ribbon: ['kitty', '#fbcfe8', '#e11d48', '#881337', '#fde68a', L],
    blob: ['bunny', '#bbf7d0', '#059669', '#064e3b', '#a7f3d0', L], leaf: ['bunny', '#fef3c7', '#4d7c0f', '#1a2e05', '#bef264', L],
    retro: ['dragon', '#a3e635', '#6d28d9', '#2e1065', '#a3e635', L], lava: ['dragon', '#fb923c', '#9a3412', '#1c0a06', '#fb923c', L],
    frost: ['wolf', '#e0f2fe', '#0284c7', '#0c4a6e', '#e0f2fe', L], galaxy: ['unicorn', '#a78bfa', '#4c1d95', '#0f0a2e', '#c4b5fd', L],
    glitch: ['wolf', '#ff00c8', '#171726', '#050508', '#00e5ff', L], sakura: ['kitty', '#fff', '#f9a8d4', '#f472b6', '#fff', D],
    circuit: ['dragon', '#4ade80', '#14532d', '#04140a', '#4ade80', L], rainbow: ['unicorn', '#38bdf8', '#7c3aed', '#be123c', '#fde047', L],
    wood: ['lion', '#d9a066', '#8a5630', '#3a210d', '#d9a066', L], comic: ['lion', '#fde047', '#dc2626', '#7f1d1d', '#fde047', L],
    aqua: ['butterfly', '#67e8f9', '#0284c7', '#164e63', '#a5f3fc', L],
    wolf: ['wolf', '#94a3b8', '#1e40af', '#0f172a', '#93c5fd', L], lion: ['lion', G, '#b45309', '#451a03', '#fcd34d', L],
    kitty: ['kitty', '#fff', '#ec4899', '#9d174d', '#fde68a', L], bunny: ['bunny', '#fff', '#c084fc', '#6b21a8', '#f5d0fe', L],
    butterfly: ['butterfly', '#f9a8d4', '#9333ea', '#581c87', '#f0abfc', L]
  };
  const R = ':is(#_,[class*="bs-"]) .b';
  const hex = (a, b) => `polygon(0 50%,${a} 0,calc(100% - ${a}) 0,100% 50%,calc(100% - ${a}) 100%,${a} 100%,0 50%,${b})`;
  let css = `${R}{position:relative;border:0;border-radius:0;box-shadow:none;animation:none;text-shadow:none;-webkit-mask:none;mask:none;backdrop-filter:none;padding-left:22px;padding-right:50px;color:var(--tx);background:linear-gradient(rgba(255,255,255,.2),rgba(255,255,255,0) 48%,rgba(0,0,0,.14) 52%,rgba(0,0,0,0)),linear-gradient(var(--c1),var(--c2));clip-path:polygon(0 50%,14px 0,calc(100% - 14px) 0,100% 50%,calc(100% - 14px) 100%,14px 100%)}
${R}::before{content:"";position:absolute;inset:0;width:auto;height:auto;border:0;border-radius:0;pointer-events:none;background:linear-gradient(#fff8,var(--rim) 35%,#0006),var(--rim);clip-path:${hex('14px', '3px 50%,15.5px calc(100% - 3px),calc(100% - 15.5px) calc(100% - 3px),calc(100% - 3px) 50%,calc(100% - 15.5px) 3px,15.5px 3px,3px 50%')}}
${R}::after{content:"";position:absolute;left:auto;right:10px;top:50%;bottom:auto;width:34px;height:34px;margin:-17px 0 0;background:var(--hd) center/contain no-repeat;transform-origin:50% 80%;pointer-events:none;filter:none;animation:hdlook 5s ease-in-out infinite}
${R}.sel{--rim:#fff;font-weight:700}${R}.ok{--c1:#16a34a;--c2:#14532d;--tx:#fff}${R}.bad{--c1:#dc2626;--c2:#7f1d1d;--tx:#fff}
${R}:hover::after,${R}:active::after{animation:hdroar .7s ease-in-out infinite}
${R}[style*="padding"]{padding-right:22px}${R}[style*="padding"]::after{display:none}
:is(#_,.swb) .b{padding-left:14px;padding-right:34px}:is(#_,.swb) .b::after{width:24px;height:24px;margin-top:-12px;right:7px;animation:none}
@keyframes hdlook{0%,40%,100%{transform:none}48%,58%{transform:rotate(-12deg) translateX(-2px)}66%,76%{transform:rotate(11deg) translateX(1px)}84%{transform:translateY(2px) scale(1.06,.92)}}
@keyframes hdroar{50%{transform:scale(1.18) rotate(-8deg) translateY(-1px)}}
.hd-lite ${R}:not(.p):not(.sel):not(:hover):not(:active)::after,.hd-off ${R}::after{animation:none}
.hxa .hxg{border-radius:999px}
@media (prefers-reduced-motion:reduce){${R}::after{animation:none!important}}`;
  for (const k in T) {
    const [h, hc, c1, c2, rim, tx] = T[k];
    const uri = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">' + H[h](hc) + '</svg>')}")`;
    css += `:where(.bs-${k}) .b,:where(.bs-${k}) .b-hd{--hd:${uri};--c1:${c1};--c2:${c2};--rim:${rim};--tx:${tx}}`;
  }
  window.hdDragon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="80" height="80">' + H.dragon('#ef4444') + '</svg>');
  const el = document.createElement('style'); el.textContent = css; document.head.appendChild(el);
  const r = document.documentElement.classList;
  if ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2) r.add('hd-lite');
  const apply = window.shopBsApply;
  window.shopBsApply = function () { apply.apply(this, arguments); try { r.toggle('hd-off', ui.fxAll === false) } catch (e) { } };
})();

/* v52: the costly styles also get a moving scene behind the label (one layer per button, transform / opacity only). */
(function () {
  const FX = { classic: 'sweep', flat: 'sweep', glass: 'sweep', outline: 'sweep', pill: 'twinkle', sketch: 'twinkle', brutal: 'sweep', '3d': 'sweep', soft: 'twinkle', candy: 'fall', jelly: 'rise', arrow: 'sweep', slant: 'sweep', cut: 'flash', octagon: 'flash', blob: 'rise', leaf: 'fall', retro: 'rise', gold: 'sweep', holo: 'sweep', comic: 'sweep', wood: 'sweep', ribbon: 'sweep', hex: 'sweep', circuit: 'sweep', lion: 'sweep',
    dragon: 'rise', phoenix: 'rise', lava: 'rise', frost: 'fall', sakura: 'fall',
    galaxy: 'twinkle', unicorn: 'twinkle', rainbow: 'twinkle', kitty: 'twinkle', bunny: 'twinkle', butterfly: 'twinkle',
    thunder: 'flash', glitch: 'flash', neon: 'flash', wolf: 'flash', mermaid: 'wave', aqua: 'wave' };
  const R = ':is(#_,[class*="bs-"]) .b', I = R + '>.hdfx';
  const dots = (c, n) => n.map(([x, y, r]) => `radial-gradient(circle at ${x}% ${y}%,${c} ${r}px,transparent ${r + 1}px)`).join(',');
  const A = dots('var(--p)', [[12, 20, 2], [37, 70, 1.5], [61, 35, 2.5], [86, 85, 1.5]]);
  const on = (t, s) => Object.keys(FX).filter(k => FX[k] === t).map(k => `:where(.bs-${k}) .b>.hdfx${s || ''}`).join(',');
  let css = `${R}>.hdfx{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:-1;--p:var(--rim)}
${I}::before{content:"";position:absolute;left:0;right:0;top:0;bottom:0}
${on('rise', '::before')}{bottom:-100%;background:${A};background-size:90px 50%;animation:fxup 2.4s linear infinite}
${on('fall', '::before')}{top:-100%;background:${A};background-size:80px 50%;animation:fxdn 3.6s linear infinite}
${on('twinkle', '::before')}{background:${A};background-size:76px 100%;animation:fxtw 1.8s ease-in-out infinite alternate}
${on('sweep', '::before')}{right:auto;width:30%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);animation:fxsw 2.8s ease-in-out infinite}
${on('flash', '::before')}{background:linear-gradient(105deg,transparent 28%,var(--p) 30%,transparent 32% 62%,var(--p) 63%,transparent 65%);opacity:0;animation:fxfl 2.6s steps(1) infinite}
${on('wave', '::before')}{right:-48px;top:72%;background:radial-gradient(ellipse at 50% 100%,rgba(255,255,255,.28) 60%,transparent 62%) 0 0/48px 100%;animation:fxwv 2s linear infinite}
:where(.bs-dragon,.bs-lava,.bs-phoenix) .b>.hdfx{--p:#fde047}:where(.bs-sakura,.bs-frost) .b>.hdfx{--p:#fff}
@keyframes fxup{to{transform:translateY(-50%)}}@keyframes fxdn{to{transform:translateY(50%)}}
@keyframes fxtw{from{opacity:.15;transform:translateY(2px)}to{opacity:1;transform:translateY(-2px)}}
@keyframes fxsw{0%{transform:translateX(-120%) skewX(-20deg)}60%,100%{transform:translateX(450%) skewX(-20deg)}}
@keyframes fxfl{0%,8%{opacity:.9}4%,12%{opacity:0}55%{opacity:.7;transform:scaleX(-1)}60%{opacity:0}}
@keyframes fxwv{to{transform:translateX(-48px)}}
.hd-lite ${I}::before{animation:none}.hd-lite ${R}:is(.p,.sel,:hover,:active)>.hdfx::before{animation-duration:3s;animation-name:fxtw}
.hd-off ${I}{display:none}@media (prefers-reduced-motion:reduce){${I}{display:none}}`;
  const el = document.createElement('style'); el.textContent = css; document.head.appendChild(el);

  const SEL = Object.keys(FX).map(k => `.bs-${k} .b:not([style*="padding"])`).join(',');
  let wait = 0;
  const fill = () => { wait = 0; document.querySelectorAll(SEL).forEach(b => { if (!b.querySelector(':scope>.hdfx') && !b.closest('.swb')) { const i = document.createElement('i'); i.className = 'hdfx'; b.appendChild(i) } }) };
  const queue = () => { if (!wait) wait = requestAnimationFrame(fill) };
  new MutationObserver(queue).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  queue();

  /* screen effects: balloons and butterflies now fly as the same creature heads */
  const fly = window.shFly, ZOO = ['dragon', 'lion', 'kitty', 'bunny', 'unicorn', 'wolf'];
  window.shFly = function (ch, size) {
    const e = fly.apply(this, arguments), k = ch === '🎈' ? ZOO[Math.random() * ZOO.length | 0] : ch === '🦋' ? 'butterfly' : null;
    if (k) { e.textContent = ''; e.className = 'bs-' + k; const i = document.createElement('i'); i.style.cssText = 'display:block;width:' + size + 'px;height:' + size + 'px;background:var(--hd) center/contain no-repeat'; i.className = 'b-hd'; e.appendChild(i) }
    return e;
  };
})();

/* v54: the old screen effects and backgrounds use the same outlined art as the new buttons */
(function () {
  const P = (d, f) => `<path d="${d}" fill="${f}" stroke="#2a1420" stroke-width="1.5" stroke-linejoin="round"/>`;
  const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="#2a1420" stroke-width="1.5"/>`;
  const eye = C(15, 18, 1.5, '#2a1420') + C(25, 18, 1.5, '#2a1420'), leaf = f => P('M6 34C4 14 18 4 36 4C36 24 24 36 6 34Z', f) + '<path d="M6 34L28 12" stroke="#2a1420" fill="none"/>';
  const ART = {
    '👻': P('M7 37V18a13 13 0 0 1 26 0v19l-5-4-4 4-4-4-4 4-4-4Z', '#f8fafc') + eye + C(20, 25, 3, '#f472b6'),
    '🚀': P('M12 26L4 36l10-3ZM28 26l8 10-10-3Z', '#ef4444') + P('M20 2c11 9 10 22 6 31H14C10 24 9 11 20 2Z', '#e2e8f0') + C(20, 16, 5, '#38bdf8') + P('M15 33h10l-5 7Z', '#facc15'),
    '🛸': P('M10 20a10 11 0 0 1 20 0Z', '#67e8f9') + P('M2 25q18-12 36 0-18 14-36 0Z', '#a78bfa') + C(11, 25, 2, '#fde047') + C(20, 27, 2, '#fde047') + C(29, 25, 2, '#fde047'),
    '☄️': P('M2 4l22 8-6 2 16 8-14 14C8 34 12 20 2 4Z', '#f97316') + C(26, 28, 9, '#fde047'),
    '🎁': P('M6 16h28v21H6ZM4 11h32v7H4Z', '#f43f5e') + P('M17 11h6v26h-6ZM20 11L10 3v8ZM20 11l10-8v8Z', '#fde047'),
    '🍃': leaf('#4ade80'), '🍁': leaf('#f97316'), '🌸': P('M20 20C8 12 14 0 20 7c6-7 12 5 0 13c12-8 22 4 12 8c6 8-8 14-12-4c-4 18-18 12-12 4C-2 24 8 12 20 20Z', '#f9a8d4') + C(20, 20, 3, '#fde047'),
    '🏮': P('M14 3h12v6H14ZM14 31h12v6H14Z', '#fbbf24') + P('M14 9h12q14 11 0 22H14Q0 20 14 9Z', '#ef4444'),
    '💧': P('M20 3C30 18 33 23 33 27a13 12 0 0 1-26 0c0-4 3-9 13-24Z', '#38bdf8'),
    '💗': P('M20 36C-8 18 8-2 20 12C32-2 48 18 20 36Z', '#f472b6'), '❤️': P('M20 36C-8 18 8-2 20 12C32-2 48 18 20 36Z', '#ef4444'),
    '⭐': P('M20 2l5 12 13 1-10 9 3 13-11-7-11 7 3-13L2 15l13-1Z', '#fde047'), '✨': P('M20 2q3 15 16 18-13 3-16 18-3-15-16-18Q17 17 20 2Z', '#fde68a'),
    '🫧': C(20, 20, 16, '#bae6fd66') + C(14, 14, 4, '#fff'),
    '🪐': C(20, 20, 11, '#c084fc') + '<ellipse cx="20" cy="21" rx="19" ry="5" fill="none" stroke="#fde047" stroke-width="2.5" transform="rotate(-15 20 20)"/>',
    '☁️': P('M9 31a8 8 0 0 1 1-15 11 11 0 0 1 20-2 9 9 0 0 1 1 17Z', '#f1f5f9'),
    '🎵': P('M15 6l19-4v25h-4V10l-11 2v20h-4Z', '#a78bfa') + C(12, 32, 6, '#f472b6') + C(27, 28, 6, '#38bdf8'),
    '🐟': P('M28 20l11-10v20Z', '#f97316') + P('M2 20q15-18 28 0-13 18-28 0Z', '#fbbf24') + C(10, 17, 2, '#2a1420'),
    '🐙': P('M7 20a13 14 0 0 1 26 0q0 9 6 14-8 4-10-5 1 11-9 9-10 2-9-9-2 9-10 5 6-5 6-14Z', '#f472b6') + eye,
    '🪙': C(20, 20, 17, '#fbbf24') + C(20, 20, 11, '#fde047')
  };
  const uri = {}; for (const k in ART) uri[k] = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">' + ART[k] + '</svg>')}")`;
  const swap = e => { const u = !e.firstElementChild && uri[e.textContent]; if (!u || !(e.style.position === 'fixed' || e.closest('#amb,.fxk'))) return; e.textContent = ''; Object.assign(e.style, { display: 'inline-block', width: '1.2em', height: '1.2em', background: u + ' center/contain no-repeat' }) };
  new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType !== 1 || n.closest('.b,#shop')) return; swap(n); n.querySelectorAll('span,i,b').forEach(swap) }))).observe(document.documentElement, { childList: true, subtree: true });
  /* the flying dragon wears the button dragon's head */
  const img = new Image(); img.src = window.hdDragon; window.hdImg = img;
})();
