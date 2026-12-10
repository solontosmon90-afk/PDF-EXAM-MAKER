/* ===== v47: Store 2.0 + floating books =====
   Loaded BEFORE app.js. Nothing here touches app.js globals while the file loads, only when a function is called,
   so the load order is safe. app.js calls: shopView() (the Store screen), shopFx(ok) (answer effects),
   shopBsApply() (button-style classes), shopBsRow() (Settings), bookHtml() (library folders). */

/* ---- button styles: [key, name, blurb, price]. price 0 = free ---- */
window.SHOP_BS = [
  ['classic', 'Classic', 'Soft rounded buttons', 0], ['flat', 'Flat', 'Square and simple', 0],
  ['glass', 'Glass', 'Frosted, see-through', 0], ['outline', 'Outline', 'Just a clean border', 0],
  ['pill', 'Pill', 'Fully rounded ends', 100], ['sketch', 'Sketch', 'Hand-drawn dashed look', 120],
  ['brutal', 'Brutal', 'Thick borders, hard shadows', 140], ['3d', '3D keys', 'Chunky keys that press down', 150],
  ['soft', 'Soft clay', 'Pressed-in, neumorphic', 150], ['candy', 'Candy', 'Moving stripes', 160],
  ['jelly', 'Jelly', 'Glossy and squishy', 180], ['neon', 'Neon', 'Glowing tube lights', 200],
  ['holo', 'Holo', 'Colour-shifting border', 220], ['gold', 'Gold', 'Shiny with a light sweep', 250],
  ['mermaid', 'Mermaid 🐚', 'Pearl and sea-glass shimmer', 300], ['thunder', 'Thunder ⚡', 'Storm purple, lightning edge', 320],
  ['unicorn', 'Unicorn 🦄', 'Pastel rainbow sparkle', 360], ['dragon', 'Dragon 🐉', 'Scaled, glowing with fire', 400],
  ['phoenix', 'Phoenix 🔥', 'Living flames that rise', 450],
  /* v48: buttons with their own shapes, so they are not all rounded rectangles */
  ['hex', 'Hexagon ⬡', 'Pointed left and right', 200], ['ticket', 'Ticket 🎫', 'Notches like a cinema ticket', 180],
  ['arrow', 'Arrow ➤', 'Points to the next thing', 170], ['slant', 'Slant', 'Leaning parallelogram', 150],
  ['cut', 'Sci-fi', 'Cut corners, flat panel', 190], ['octagon', 'Octagon', 'Stop-sign corners', 180],
  ['ribbon', 'Ribbon 🎀', 'Swallow-tail ends', 200], ['blob', 'Blob', 'Wobbly organic shapes', 160],
  ['leaf', 'Leaf 🍃', 'Two sharp corners, two round', 170], ['retro', 'Retro pixel', 'Stepped 8-bit corners', 170],
  /* v49: more effect buttons */
  ['lava', 'Lava 🌋', 'Cracked rock, flowing magma', 260], ['frost', 'Frost ❄️', 'Icy panel with icicle edge', 240],
  ['galaxy', 'Galaxy 🌌', 'Twinkling starfield', 300], ['glitch', 'Glitch', 'RGB-split, cut corner', 280],
  ['sakura', 'Sakura 🌸', 'Soft petal shapes', 220], ['circuit', 'Circuit', 'Green circuit board, scan line', 260],
  ['rainbow', 'Rainbow 🌈', 'Flowing rainbow arch', 280], ['wood', 'Wood', 'Carved wooden planks', 200],
  ['comic', 'Comic pop', 'Halftone dots, bold outline', 240], ['aqua', 'Aqua 💧', 'Water drop with moving waves', 260]
];
/* ---- new effects (they join the old ones in STORE, Settings → Effects picks them up automatically) ---- */
window.SHOP_EXTRA = [
  ['e:hearts', 'Effect: heart burst on correct answers', 160],
  ['e:zap', 'Effect: lightning flash on wrong answers', 150],
  ['e:bounce', 'Effect: right answer bounces', 120],
  ['e:trail', 'Effect: sparkle trail that follows your finger', 200],
  ['e:fireflies', 'Background: glowing fireflies', 180],
  ['e:leaves', 'Background: drifting leaves', 150],
  ['e:dragon', 'Effect: a dragon slithers across the screen breathing fire on correct answers', 300],
  ['e:rocket', 'Effect: rocket blasts off on correct answers', 220],
  ['e:comet', 'Effect: shooting comets on correct answers', 200],
  ['e:balloons', 'Effect: balloons float up on correct answers', 160],
  ['e:ghost', 'Effect: friendly ghost drifts by on wrong answers', 140],
  ['e:lanterns', 'Background: floating lanterns', 170],
  /* v49: answer effects (right) */
  ['e:portal', 'Effect: a magic portal opens where you tap a right answer', 220], ['e:shockwave', 'Effect: shockwave rings on correct answers', 180],
  ['e:gust', 'Effect: a gust of petals sweeps across on correct answers', 200], ['e:aquarium', 'Effect: a school of fish swims across on correct answers', 240],
  ['e:butterflies', 'Effect: butterflies flutter out of right answers', 260], ['e:ufo', 'Effect: a UFO beams across the screen on correct answers', 280],
  ['e:paint', 'Effect: colourful paint splashes on correct answers', 180], ['e:cannons', 'Effect: party cannons fire on correct answers', 220],
  /* v49: answer effects (wrong) */
  ['e:raincloud', 'Effect: a little rain cloud follows wrong answers', 140], ['e:glitch', 'Effect: the screen glitches on wrong answers', 160],
  ['e:bonk', 'Effect: a hammer bonks wrong answers', 140], ['e:tumbleweed', 'Effect: a tumbleweed rolls by on wrong answers', 130],
  /* v49: pointer trails */
  ['e:trailfire', 'Effect: fire trail that follows your finger', 220], ['e:trailbubbles', 'Effect: bubble trail that follows your finger', 200],
  ['e:trailhearts', 'Effect: heart trail that follows your finger', 220], ['e:trailpaws', 'Effect: paw prints that follow your finger', 200],
  /* v49: backgrounds */
  ['e:rain', 'Background: gentle rain', 150], ['e:autumn', 'Background: swaying autumn leaves', 160], ['e:deepsea', 'Background: drifting deep-sea octopuses', 200],
  ['e:planets', 'Background: planets drifting past', 220], ['e:clouds', 'Background: slow clouds', 150], ['e:notes', 'Background: rising music notes', 160],
  ['e:matrix', 'Background: digital rain', 220], ['e:floathearts', 'Background: floating hearts', 160], ['e:fishtank', 'Background: swimming fish', 200]
].concat(SHOP_BS.filter(b => b[3]).map(b => ['b:' + b[0], 'Button style: ' + b[1], b[3]]));
window.SHOP_AMB = { fireflies: ['●', 16, 'twinkle ease-in-out', '#d9f99d', 6, 11], leaves: ['🍃', 12, 'ambfall linear', '', 14, 22], lanterns: ['🏮', 10, 'ambrise linear', '', 18, 28],
  /* v49: [char, count, animation, colour, min px, max px, speed multiplier] */
  rain: ['💧', 40, 'ambfall linear', '', 9, 15, .12], autumn: ['🍁', 14, 'ambsway linear', '', 14, 24], deepsea: ['🐙', 7, 'ambrise ease-in-out', '', 24, 44, 1.5],
  planets: ['🪐', 4, 'ambdrift linear', '', 30, 56], clouds: ['☁️', 6, 'ambdrift linear', '', 50, 90, .8], notes: ['🎵', 16, 'ambrise linear', '', 16, 28, .9],
  matrix: ['ｱ', 36, 'ambfall linear', '#22c55e', 12, 18, .3], floathearts: ['💗', 14, 'ambrise linear', '', 14, 26], fishtank: ['🐟', 8, 'ambdrift linear', '', 22, 34, .6] };

const SH = { tab: 't', f: 'all', sel: null, an: true };
const SHT = [['t', '🎨', 'Themes'], ['f', '🔤', 'Fonts'], ['e', '✨', 'Effects'], ['b', '🔘', 'Buttons'], ['u', '⚡', 'Boost'], ['g', '🏅', 'Badges']];
const SHFX = { confetti: ['Confetti', '🎉'], shake: ['Screen shake', '📳'], glow: ['Glow', '💡'], fire: ['Streak fire', '🔥'], sparkle: ['Sparkles', '✨'], coins: ['Coin shower', '🪙'], flash: ['Flash', '🚨'], ripple: ['Ripples', '💧'], rainbow: ['Rainbow bars', '🌈'], fireworks: ['Fireworks', '🎆'], snow: ['Snow', '❄️'], stars: ['Stars', '⭐'], bubbles: ['Bubbles', '🫧'], petals: ['Petals', '🌸'], embers: ['Embers', '🔥'], hearts: ['Hearts', '💖'], zap: ['Lightning', '🌩️'], bounce: ['Bounce', '🏀'], trail: ['Sparkle trail', '🌟'], fireflies: ['Fireflies', '✨'], leaves: ['Leaves', '🍃'], dragon: ['Dragon', '🐉'], rocket: ['Rocket', '🚀'], comet: ['Comets', '☄️'], balloons: ['Balloons', '🎈'], ghost: ['Ghost', '👻'], lanterns: ['Lanterns', '🏮'] };
Object.assign(SHFX, { portal: ['Magic portal', '🌀'], shockwave: ['Shockwave', '💥'], gust: ['Petal gust', '🌺'], aquarium: ['Aquarium', '🐠'], butterflies: ['Butterflies', '🦋'], ufo: ['UFO', '🛸'], paint: ['Paint splash', '🎨'], cannons: ['Party cannons', '🎊'],
  raincloud: ['Rain cloud', '🌧️'], glitch: ['Glitch', '📺'], bonk: ['Bonk', '🔨'], tumbleweed: ['Tumbleweed', '🌾'],
  trailfire: ['Fire trail', '🔥'], trailbubbles: ['Bubble trail', '🫧'], trailhearts: ['Heart trail', '💞'], trailpaws: ['Paw prints', '🐾'],
  rain: ['Rain', '🌧'], autumn: ['Autumn leaves', '🍁'], deepsea: ['Deep sea', '🐙'], planets: ['Planets', '🪐'], clouds: ['Clouds', '☁️'], notes: ['Music notes', '🎵'], matrix: ['Digital rain', '🟩'], floathearts: ['Floating hearts', '💗'], fishtank: ['Fish tank', '🐟'] });
const shCap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const shPrice = id => { const s = STORE.find(x => x[0] === id); return s ? s[2] : 0 };
const shTxt = id => { const s = STORE.find(x => x[0] === id); return s ? s[1].replace(/^(Effect|Background|Button style): /, '') : '' };

/* ===== item list for a tab ===== */
function shopItems(tab) {
  let a = [];
  if (tab === 't') a = [{ k: 'auto', n: 'Auto' }].concat(Object.keys(TH).map(k => ({ k, n: shCap(k) }))).map(x => Object.assign(x, { id: 't:' + x.k }));
  else if (tab === 'f') a = [{ k: '', n: 'System default' }].concat(Object.keys(FF).map(k => ({ k, n: FN[k] }))).map(x => Object.assign(x, { id: 'f:' + x.k }));
  else if (tab === 'e') a = STORE.filter(x => x[0][0] === 'e').map(x => { const k = x[0].slice(2); return { id: x[0], k, n: (SHFX[k] || [shCap(k)])[0], amb: !!AMB[k], d: shTxt(x[0]) } });
  else if (tab === 'b') a = SHOP_BS.map(([k, n, d]) => ({ id: 'b:' + k, k, n, d }));
  else if (tab === 'u') a = [{ id: 'u:boost', k: 'boost', n: '2× XP boost', d: 'Double XP and coins for your next 50 answers' }];
  return a.map(x => {
    x.c = shPrice(x.id); x.free = !x.c; x.own = x.free || prof.ow.includes(x.id);
    const t = x.id[0], k = x.k;
    x.eq = t === 't' ? ui.th === k : t === 'f' ? (ui.font || '') === k : t === 'b' ? (ui.bs || 'classic') === k : t === 'e' ? on(k) : false;
    return x;
  });
}
const shopFind = id => shopItems(id[0]).find(x => x.id === id);

/* ===== card visuals ===== */
function shopThemeCols(k) {
  if (k === 'auto') return TH[window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'];
  return TH[k] || TH.dark;
}
function shopVis(it) {
  const t = it.id[0];
  if (t === 't') { const c = shopThemeCols(it.k); return `<div class="shsw"><div class="swt" style="background:${c[3] || c[0]};color:${c[1]}"><i></i><i style="background:${c[2]}"></i><i style="background:var(--ac)"></i></div></div>` }
  if (t === 'f') return `<div class="shsw"><div class="swf" style="${it.k ? 'font-family:' + FF[it.k] : ''}">Aa<small>123</small></div></div>`;
  if (t === 'e') return `<div class="shsw ${it.amb ? 'dk' : ''}"><div class="swe">${(SHFX[it.k] || [0, '✨'])[1]}</div></div>`;
  if (t === 'b') return `<div class="shsw"><div class="swb bs-${it.k}"><span class="b">Button</span></div></div>`;
  return `<div class="shsw"><div class="swe">⚡</div></div>`;
}
function shopTag(it) {
  if (it.id[0] === 'u') return `<span class="shtag pr">🪙 ${it.c}</span>`;
  if (!it.own) return `<span class="shtag pr ${prof.cn < it.c ? 'no' : ''}">🪙 ${it.c}</span>`;
  if (it.id[0] === 'e') return `<span class="shtag ${it.eq ? 'eq' : ''}">${it.eq ? '✔ On' : 'Off'}</span>`;
  return `<span class="shtag ${it.eq ? 'eq' : ''}">${it.eq ? '✔ Equipped' : it.free ? 'Free' : 'Owned'}</span>`;
}
function shopCard(it, i) {
  return `<button class="shc ${SH.sel === it.id ? 'sel' : ''} ${it.own ? '' : 'lk'}" style="--i:${Math.min(i, 14)}" data-id="${esc(it.id)}" onclick="shopSel(this.dataset.id)">${shopVis(it)}<b class="shn">${esc(it.n)}</b>${shopTag(it)}${it.own ? '' : '<span class="shlk">🔒</span>'}</button>`;
}

/* ===== screen pieces ===== */
function shopWallet() {
  const L = lvl(prof.xp), a = 50 * (L - 1) * (L - 1), b = 50 * L * L, pc = Math.max(0, Math.min(100, Math.round(100 * (prof.xp - a) / (b - a))));
  return `<div class="shcn"><span>🪙</span></div><div class="shwi"><b>${prof.cn} coins</b><small>Level ${L} · ${prof.xp} XP${prof.bo ? ' · ⚡ ' + prof.bo + ' boosted' : ''}</small><div class="shxp"><i style="width:${pc}%"></i></div></div>`;
}
function shopBody() {
  const tabs = SHT.map(([k, ic, nm]) => {
    let c = '';
    if (k === 'g') c = prof.bd.length + '/' + Object.keys(BD).length;
    else if (k !== 'u') { const l = shopItems(k); c = l.filter(x => x.own).length + '/' + l.length }
    return `<button class="shtab ${SH.tab === k ? 'on' : ''}" data-t="${k}" onclick="shopTab(this.dataset.t)"><span>${ic}</span>${nm}<small>${c}</small></button>`
  }).join('');
  let main = '';
  if (SH.tab === 'g') {
    main = `<div class="shbd">` + Object.keys(BD).map(k => { const o = prof.bd.includes(k); return `<div class="shb ${o ? 'on' : ''}"><span>${o ? '🏅' : '🔒'}</span><div><b>${esc(BD[k][0])}</b><small>${esc(BD[k][1])}</small></div></div>` }).join('') + `</div>`;
  } else {
    const all = shopItems(SH.tab), list = all.filter(x => SH.f === 'all' || (SH.f === 'own' ? x.own : !x.own));
    const grid = (l, off) => `<div class="shgrid ${SH.an ? 'an' : ''}">${l.map((x, i) => shopCard(x, i + off)).join('')}</div>`;
    if (!list.length) main = `<div class="empty"><div>${SH.f === 'own' ? '🛍️' : '🎉'}</div><b>${SH.f === 'own' ? 'Nothing owned here yet' : 'You own everything here'}</b><small>${SH.f === 'own' ? 'Tap an item to preview it, then buy it.' : 'Nice collection!'}</small></div>`;
    else if (SH.tab === 'e') {
      const a = list.filter(x => !x.amb), b = list.filter(x => x.amb);
      main = (a.length ? `<div class="shh">On every answer</div>` + grid(a, 0) : '') + (b.length ? `<div class="shh">Backgrounds</div>` + grid(b, a.length) : '');
    } else if (SH.tab === 'b') {
      const a = list.filter(x => x.free), b = list.filter(x => !x.free);
      main = (a.length ? `<div class="shh">Free styles</div>` + grid(a, 0) : '') + (b.length ? `<div class="shh">Premium styles</div>` + grid(b, a.length) : '');
    } else if (SH.tab === 't') {
      const a = list.filter(x => !x.c), b = list.filter(x => x.c);
      main = (a.length ? `<div class="shh">Free</div>` + grid(a, 0) : '') + (b.length ? `<div class="shh">Premium</div>` + grid(b, a.length) : '');
    } else main = grid(list, 0);
  }
  SH.an = false;
  const seg = SH.tab === 'g' ? '' : `<div class="seg shseg" role="group">${[['all', 'All'], ['own', 'Owned'], ['lock', 'Locked']].map(([v, t]) => `<button class="${SH.f === v ? 'on' : ''}" onclick="shopFilt('${v}')">${t}</button>`).join('')}</div>`;
  return `<div class="shtabs">${tabs}</div>${seg}${SH.tab === 'g' || SH.sel ? '' : '<p class="shhint">👆 Tap anything to preview it live before you buy.</p>'}${main}`;
}
function shopView() {
  return `<div id="shop" class="shop${SH.sel ? ' pv' : ''}"><h2>Store</h2><div id="shwal" class="shwal">${shopWallet()}</div><div id="shbody">${shopBody()}</div><div id="shpv" class="shpv" ${SH.sel ? '' : 'hidden'}>${SH.sel ? shopPrevInner() : ''}</div></div>`;
}
function shopRefresh() {
  const r = document.getElementById('shop'); if (!r) return;
  r.classList.toggle('pv', !!SH.sel);
  document.getElementById('shwal').innerHTML = shopWallet();
  document.getElementById('shbody').innerHTML = shopBody();
  const p = document.getElementById('shpv'); p.hidden = !SH.sel; p.innerHTML = SH.sel ? shopPrevInner() : '';
}
function shopTab(t) { SH.tab = t; SH.f = 'all'; SH.sel = null; SH.an = true; shopRefresh(); window.scrollTo({ top: 0 }) }
function shopFilt(f) { SH.f = f; SH.an = true; shopRefresh() }
function shopClose() { SH.sel = null; shopRefresh() }
function shopSel(id) {
  const r = document.getElementById('shop'); if (!r) return;
  const first = !SH.sel; SH.sel = id; r.classList.add('pv');
  r.querySelectorAll('.shc').forEach(c => c.classList.toggle('sel', c.dataset.id === id));
  const p = document.getElementById('shpv'); p.hidden = false; p.innerHTML = shopPrevInner();
  if (first) { p.classList.remove('up'); void p.offsetWidth; p.classList.add('up'); const h = document.querySelector('.shhint'); if (h) h.remove() }
  const c = r.querySelector('.shc.sel');   // keep the tapped card visible above the floating panel
  if (c) { const b = c.getBoundingClientRect(), lim = innerHeight - p.offsetHeight - 84; if (b.bottom > lim) window.scrollBy({ top: b.bottom - lim + 10, behavior: 'smooth' }) }
}

/* ===== floating live preview ===== */
function shopPrevBody(it) {
  const t = it.id[0], k = it.k;
  if (t === 't') {
    const c = shopThemeCols(k);
    return `<div class="pvmock" style="--bg:${c[0]};--fg:${c[1]};--card:${c[2]};background:${c[3] || c[0]};color:${c[1]}"><div class="pvbar"><b>📚 Reviewer Quiz</b><span>🪙 ${prof.cn}</span></div><div class="pvq">Q3. What is 12 × 8?</div><button class="b">A &nbsp;86</button><button class="b ok">B &nbsp;96 ✔</button><button class="b p">Next →</button></div>`;
  }
  if (t === 'f') {
    const f = k ? 'font-family:' + FF[k] : '';
    return `<div class="pvfont" style="${f}"><div class="pvf1">Reviewer Quiz</div><div class="pvf2">The quick brown fox jumps over the lazy dog</div><div class="pvf3">0123456789 · x² + y² = z² · ∑ √π</div></div>`;
  }
  if (t === 'b') {
    return `<div class="pvmock plain bs-${k}"><div class="pvbk">${bookHtml('📁', 150, 1, 'Book')}<small>Your folder books follow this style too</small></div><button class="b">A &nbsp;Choice one</button><button class="b sel">B &nbsp;Selected</button><button class="b ok">C &nbsp;✔ Correct</button><button class="b bad">D &nbsp;✖ Wrong</button><button class="b p">Next →</button></div>`;
  }
  if (t === 'e') {
    const tr = k === 'trail' || !!SH_TRAILS[k];
    return `<div class="pvmock plain pvplay" ${tr ? `style="touch-action:none" onpointermove="${k === 'trail' ? 'shopTrail(event)' : `shopTrail2(event,'${k}')`}"` : ''}><div class="pvfire hd-ok">🔥 5 in a row!</div><div class="pbar"><i style="width:68%"></i></div><button class="b ok">B &nbsp;96 ✔</button>${tr ? '<small class="pvhint">Drag your finger or mouse across this box ✨</small>' : ''}</div>`;
  }
  return `<div class="pvmock plain"><div class="pvq">⚡ 2× XP boost</div><small>Every answer for the next 50 gives double XP and coins${prof.bo ? '. You already have ' + prof.bo + ' left; buying adds 50 more.' : '.'}</small></div>`;
}
function shopPrevInner() {
  const it = shopFind(SH.sel); if (!it) return '';
  const t = it.id[0], afford = prof.cn >= it.c;
  let main;
  if (t === 'u') main = `<button class="b p" ${afford ? '' : 'disabled'} onclick="shopAct('${it.id}')">${afford ? 'Buy · 🪙 ' + it.c : 'Need 🪙 ' + (it.c - prof.cn) + ' more'}</button>`;
  else if (!it.own) main = `<button class="b p" ${afford ? '' : 'disabled'} onclick="shopAct('${it.id}')">${afford ? 'Buy · 🪙 ' + it.c : 'Need 🪙 ' + (it.c - prof.cn) + ' more'}</button>`;
  else if (t === 'e') main = `<button class="b ${it.eq ? '' : 'p'}" onclick="shopAct('${it.id}')">${it.eq ? '✔ On · tap to turn off' : 'Turn on'}</button>`;
  else main = it.eq ? `<button class="b" disabled>✔ Equipped</button>` : `<button class="b p" onclick="shopAct('${it.id}')">Equip</button>`;
  const tryB = t === 'e' && it.k !== 'trail' && !SH_TRAILS[it.k] ? `<button class="b" onclick="shopTry('${it.k}')">▶ Try it</button>` : '';
  const warn = t === 'e' && ui.fxAll === false && it.own ? `<small class="pvwarn">All effects are switched off in Settings.</small>` : '';
  return `<div class="pvh"><div><b>${esc(it.n)}</b><small>${esc(shCap(it.d || '') || (t === 't' ? (it.c ? 'Premium theme' : 'Free theme') : t === 'f' ? (it.c ? 'Premium font' : 'Free font') : ''))}</small></div><button class="pvx" aria-label="Close preview" onclick="shopClose()">✕</button></div><div class="pvbody"><div class="pvfl">${shopPrevBody(it)}</div></div>${warn}<div class="pvact">${tryB}${main}</div>`;
}

/* ===== buy / equip ===== */
function shopSet(k, v) { ui[k] = v; try { localStorage.setItem('rq_ui', JSON.stringify(ui)) } catch (e) { } applyUI(); shopRefresh() }
function shopAct(id) {
  const it = shopFind(id); if (!it) return;
  const t = id[0], k = it.k, boost = t === 'u';
  let bought = false;
  if (boost || !it.own) {
    if (prof.cn < it.c) { toast('Not enough coins yet.'); return }
    prof.cn -= it.c; if (boost) prof.bo += 50; else prof.ow.push(id);
    saveP(1); bought = true;
  }
  if (t === 't') shopSet('th', k); else if (t === 'f') shopSet('font', k); else if (t === 'b') shopSet('bs', k);
  else if (t === 'e') { const o = (ui.off || []).filter(x => x !== k); shopSet('off', bought || !it.eq ? o : o.concat(k)) }
  else shopRefresh();
  if (bought) {
    const p = document.getElementById('shpv'), r = p ? p.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
    burst(r.left + r.width / 2, r.top, ['🪙', '✨', '🎉'], 14, 100); toast(boost ? '⚡ Boost added!' : '🛍️ Bought ' + it.n + '!');
  }
}

/* ===== effect demos and the new effects ===== */
const shTmp = (c, ms) => { const b = document.body; if (b.classList.contains(c)) return; b.classList.add(c); setTimeout(() => b.classList.remove(c), ms) };
function shRipple(x, y) { const r = document.createElement('span'); r.className = 'rp'; r.style.left = x + 'px'; r.style.top = y + 'px'; document.body.appendChild(r); void r.offsetWidth; requestAnimationFrame(() => { r.style.transform = 'translate(-50%,-50%) scale(6)'; r.style.opacity = '0' }); setTimeout(() => r.remove(), 650) }
function zap() {
  const e = document.createElement('div');
  e.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:8;background:radial-gradient(circle at 50% 30%,rgba(255,250,170,.85),rgba(250,204,21,.25) 60%,transparent);transition:opacity .45s;opacity:1;display:grid;place-items:center;font-size:96px';
  e.textContent = '⚡'; document.body.appendChild(e); void e.offsetWidth; requestAnimationFrame(() => { e.style.opacity = '0' }); setTimeout(() => e.remove(), 520);
  $.classList.remove('shk', 'vin'); void $.offsetWidth; $.classList.add('shk');
}
function ambDemo(k) {
  const o = document.getElementById('ambd'); if (o) o.remove();
  if (shCalm()) { toast('Animations are reduced on this device.'); return }
  const a = document.createElement('div'); a.id = 'ambd'; a.className = 'amb'; a.style.zIndex = '4'; a.innerHTML = ambHTML([k]); document.body.appendChild(a); setTimeout(() => a.remove(), 6000);
}
function shopTry(k) {
  const m = document.querySelector('.pvfl'), r = (m || document.body).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const mock = document.querySelector('.pvmock'), okb = document.querySelector('.pvmock .b.ok'), fire = document.querySelector('.pvfire');
  const f = {
    confetti: () => confetti(), fireworks: () => fireworks(), coins: () => rain('🪙', 18), zap: () => zap(),
    shake: () => { if (mock) { mock.classList.remove('shk'); void mock.offsetWidth; mock.classList.add('shk') } },
    glow: () => shTmp('glow', 3200), rainbow: () => shTmp('rb', 3200),
    fire: () => { if (fire) { fire.classList.add('on'); setTimeout(() => fire.classList.remove('on'), 2200) } },
    sparkle: () => burst(x, y, ['✨', '⭐', '💫'], 10, 70), hearts: () => burst(x, y, ['💖', '💗', '💕', '💝'], 12, 80),
    flash: () => { flash(true); setTimeout(() => flash(false), 700) }, ripple: () => shRipple(x, y),
    bounce: () => { if (okb) { okb.classList.remove('bnc'); void okb.offsetWidth; okb.classList.add('bnc') } },
    dragon: () => dragonFly(), rocket: () => rocketFly(), comet: () => cometShower(), balloons: () => balloonsUp(), ghost: () => ghostFloat()
  };
  if (f[k]) f[k](); else if (SH_ANS[k]) (SH_ANS[k].ok || SH_ANS[k].bad)(x, y); else if (AMB[k]) ambDemo(k);
}
let shTrT = 0;
function shopTrail(ev) {
  const n = Date.now(); if (n - shTrT < 45) return; shTrT = n;
  const e = document.createElement('span'); e.textContent = ['✦', '✧', '⋆', '✨'][Math.random() * 4 | 0];
  e.style.cssText = 'position:fixed;left:' + ev.clientX + 'px;top:' + ev.clientY + 'px;font-size:' + (10 + Math.random() * 10) + 'px;color:hsl(' + (Math.random() * 360 | 0) + ' 90% 65%);z-index:9;pointer-events:none;transform:translate(-50%,-50%);transition:transform .7s ease-out,opacity .7s;text-shadow:0 0 6px currentColor';
  document.body.appendChild(e); void e.offsetWidth;
  requestAnimationFrame(() => { e.style.transform = 'translate(calc(-50% + ' + (Math.random() * 30 - 15) + 'px),calc(-50% + ' + (12 + Math.random() * 24) + 'px)) scale(.3) rotate(' + (Math.random() * 180 | 0) + 'deg)'; e.style.opacity = '0' });
  setTimeout(() => e.remove(), 750);
}
addEventListener('pointermove', e => { try { if (!on('trail') || e.target.id === 'pc' || e.target.id === 'wbc' || document.body.classList.contains('wbfs') || (typeof padDown !== 'undefined' && padDown)) return; shopTrail(e) } catch (x) { } }, { passive: true });
/* called from fx(ok) in app.js on every answer */
function shopFx(ok) {
  if (ok && on('hearts')) burst(lastTap.x, lastTap.y, ['💖', '💗', '💕', '💝'], 12, 80);
  if (!ok && on('zap')) zap();
  if (ok && on('dragon')) dragonFly();
  if (ok && on('rocket')) rocketFly();
  if (ok && on('comet')) cometShower();
  if (ok && on('balloons')) balloonsUp();
  if (!ok && on('ghost')) ghostFloat();
  for (const k in SH_ANS) { const fn = SH_ANS[k][ok ? 'ok' : 'bad']; if (fn && on(k)) { const p = shXY(); fn(p.x, p.y) } }
  if (ok && on('bounce') && window.lastTapEl && lastTapEl.closest) { const b = lastTapEl.closest('.b'); if (b) { b.classList.remove('bnc'); void b.offsetWidth; b.classList.add('bnc') } }
}

/* ===== serpent dragon: slithers across the screen and breathes fire (one canvas, drawn each frame) ===== */
function dragonFly() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight / 3, ['🐉', '🔥', '✨'], 9, 90); return }
  const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  const cv = document.createElement('canvas'); cv.width = W * dpr; cv.height = H * dpr;
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9';
  document.body.appendChild(cv);
  const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const S = Math.max(.7, Math.min(1.25, W / 520)), DUR = 3000, N = 46, GAP = 26, LEN = N * 11 * S;
  const baseY = H * (.22 + Math.random() * .16), amp = 46 * S + Math.random() * 20, fq = 2.4 + Math.random() * .6, dirR = Math.random() < .85;
  const x0 = -LEN * .3 - 120, x1 = W + 160;
  const P = t => { const u = Math.max(0, Math.min(1, t / DUR)), e = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), mix = .55 * u + .45 * e;
    const x = x0 + (x1 - x0) * mix; return [dirR ? x : W - x, baseY + Math.sin(mix * fq * Math.PI * 2) * amp + Math.sin(mix * 9) * 6 * S] };
  const fire = []; let t0 = 0, last = 0;
  function body(t) {                                   // head first, then every segment a little further back along the same path
    const pts = []; for (let i = 0; i <= N; i++) { const p = P(t - i * GAP); pts.push(p) } return pts;
  }
  function frame(now) {
    if (!t0) { t0 = now; last = now }
    const t = now - t0, dt = Math.min(50, now - last) / 1000; last = now;
    g.clearRect(0, 0, W, H);
    const pts = body(t), hd = pts[0], nk = pts[3], ang = Math.atan2(hd[1] - nk[1], hd[0] - nk[0]), dx = Math.cos(ang), dy = Math.sin(ang);
    const mouth = [hd[0] + dx * 30 * S, hd[1] + dy * 30 * S];
    if (t > 120 && t < DUR + 200 && pts[0][0] > -60 && pts[0][0] < W + 60) for (let k = 0; k < 5; k++) {
      const a = ang + (Math.random() - .5) * .38, v = (380 + Math.random() * 260) * S;
      fire.push({ x: mouth[0], y: mouth[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 26, r: (7 + Math.random() * 7) * S, life: 0, ttl: .5 + Math.random() * .4 });
    }
    /* fire */
    g.globalCompositeOperation = 'lighter';
    for (let i = fire.length - 1; i >= 0; i--) {
      const f = fire[i]; f.life += dt; if (f.life > f.ttl) { fire.splice(i, 1); continue }
      f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .97; f.vy -= 40 * dt;
      const u = f.life / f.ttl, r = f.r * (1 + u * 3.2), c = u < .25 ? '255,245,160' : u < .55 ? '255,170,40' : '230,70,20';
      const gr = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, r); gr.addColorStop(0, 'rgba(' + c + ',' + (.85 * (1 - u)) + ')'); gr.addColorStop(1, 'rgba(' + c + ',0)');
      g.fillStyle = gr; g.beginPath(); g.arc(f.x, f.y, r, 0, 7); g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    /* body, tail first so the head ends up on top */
    for (let i = N; i >= 1; i--) {
      const p = pts[i], q = pts[i - 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]), u = i / N;
      const w = (20 * (1 - u * .84) + 3) * S, nx = -Math.sin(a), ny = Math.cos(a);
      /* back spines */
      if (i % 2 === 0 && i > 2) { g.fillStyle = u > .6 ? '#7f1d1d' : '#fbbf24'; g.beginPath(); g.moveTo(p[0] + nx * w * .5 - Math.cos(a) * 4 * S, p[1] + ny * w * .5 - Math.sin(a) * 4 * S); g.lineTo(p[0] - nx * (w + 8 * S * (1 - u * .6)) , p[1] - ny * (w + 8 * S * (1 - u * .6))); g.lineTo(p[0] + nx * w * .5 + Math.cos(a) * 4 * S, p[1] + ny * w * .5 + Math.sin(a) * 4 * S); g.fill() }
      /* little legs on two segments */
      if (i === 10 || i === 24) { g.strokeStyle = '#991b1b'; g.lineWidth = 4 * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0] + nx * w * .6, p[1] + ny * w * .6); g.lineTo(p[0] + nx * (w + 11 * S) - Math.cos(a) * 6 * S, p[1] + ny * (w + 11 * S) - Math.sin(a) * 6 * S); g.stroke(); g.strokeStyle = '#fde68a'; g.lineWidth = 2 * S; g.beginPath(); g.moveTo(p[0] + nx * (w + 11 * S) - Math.cos(a) * 6 * S, p[1] + ny * (w + 11 * S) - Math.sin(a) * 6 * S); g.lineTo(p[0] + nx * (w + 15 * S) - Math.cos(a) * 11 * S, p[1] + ny * (w + 15 * S) - Math.sin(a) * 11 * S); g.stroke() }
      const gr = g.createLinearGradient(p[0] - nx * w, p[1] - ny * w, p[0] + nx * w, p[1] + ny * w);
      gr.addColorStop(0, '#7f1d1d'); gr.addColorStop(.45, i % 2 ? '#dc2626' : '#ef4444'); gr.addColorStop(1, '#fcd34d');
      g.fillStyle = gr; g.beginPath(); g.arc(p[0], p[1], w, 0, 7); g.fill();
    }
    /* tail tuft */
    const tp = pts[N], tq = pts[N - 3], ta = Math.atan2(tp[1] - tq[1], tp[0] - tq[0]);
    g.fillStyle = '#f97316'; g.beginPath(); g.moveTo(tp[0], tp[1]); g.lineTo(tp[0] + Math.cos(ta + .5) * 26 * S, tp[1] + Math.sin(ta + .5) * 26 * S); g.lineTo(tp[0] + Math.cos(ta) * 14 * S, tp[1] + Math.sin(ta) * 14 * S); g.lineTo(tp[0] + Math.cos(ta - .5) * 26 * S, tp[1] + Math.sin(ta - .5) * 26 * S); g.fill();
    /* head */
    g.save(); g.translate(hd[0], hd[1]); g.rotate(ang); g.scale(S, S);
    const flip = Math.abs(ang) > Math.PI / 2; if (flip) g.scale(1, -1);          // keep the head right-side up when it flies leftwards
    g.strokeStyle = '#fbbf24'; g.lineWidth = 2.2; g.lineCap = 'round';         // whiskers
    const wv = Math.sin(t / 120) * 5;
    [[-1, 1], [1, 1]].forEach(([s]) => { g.beginPath(); g.moveTo(22, s * 8); g.bezierCurveTo(10, s * (24 + wv), -14, s * (22 - wv), -34, s * (34 + wv)); g.stroke() });
    g.fillStyle = '#f97316'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-6 - k * 9, -15 + k * 1.5); g.quadraticCurveTo(-18 - k * 9, -34 - wv - k * 2, -34 - k * 9, -22 - wv); g.quadraticCurveTo(-20 - k * 9, -22, -6 - k * 9 - 6, -12); g.fill() }   // flame mane
    g.fillStyle = '#b91c1c'; g.beginPath(); g.moveTo(-14, -15); g.bezierCurveTo(0, -22, 18, -20, 34, -12); g.lineTo(46, -8); g.lineTo(44, 3); g.lineTo(34, 5); g.bezierCurveTo(20, 16, -2, 18, -14, 15); g.closePath(); g.fill();   // skull + snout
    g.fillStyle = '#7f1d1d'; g.beginPath(); g.moveTo(30, 4); g.lineTo(44, 4); g.lineTo(40, 12); g.lineTo(26, 14); g.closePath(); g.fill();   // jaw
    g.fillStyle = '#fef3c7'; [[36, 4], [41, 4]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 2, y); g.lineTo(x + 2, y); g.lineTo(x, y + 5); g.fill() });   // fangs
    g.fillStyle = '#fde68a'; g.beginPath(); g.moveTo(-2, -17); g.quadraticCurveTo(10, -38, 28, -32); g.quadraticCurveTo(14, -26, 6, -15); g.fill();   // horn
    g.beginPath(); g.moveTo(-8, -15); g.quadraticCurveTo(0, -30, 10, -34); g.quadraticCurveTo(2, -24, 0, -15); g.fill();
    g.fillStyle = '#fef08a'; g.beginPath(); g.arc(22, -6, 5.5, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.ellipse(23, -6, 1.8, 4.2, 0, 0, 7); g.fill();   // eye
    g.fillStyle = '#450a0a'; g.beginPath(); g.arc(42, -3, 1.6, 0, 7); g.fill();   // nostril
    g.restore();
    if (t < DUR + 1500 && (fire.length || t < DUR + 300)) requestAnimationFrame(frame); else cv.remove();
  }
  requestAnimationFrame(frame);
}

/* ===== small fly-by effects (Web Animations; they remove themselves) ===== */
/* reduce motion: effects play by default; they only go quiet if the player turns on Settings -> "Follow my phone's Reduce Motion" (iPhones often have it on without the owner knowing) */
const shCalm = () => { try { return ui.fxCalm === true && !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) } catch (e) { return false } };
function shFly(ch, size, frames, ms, delay, css) {
  const e = document.createElement('span'); e.textContent = ch;
  e.style.cssText = 'position:fixed;left:0;top:0;font-size:' + size + 'px;z-index:9;pointer-events:none;will-change:transform,opacity;' + (css || '');
  document.body.appendChild(e);
  const a = e.animate(frames, { duration: ms, delay: delay || 0, easing: 'ease-in', fill: 'both' });
  a.onfinish = () => e.remove(); return e;
}
function rocketFly() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .6, ['🚀', '✨'], 6, 70); return }
  const W = innerWidth, H = innerHeight, x = W * (.15 + Math.random() * .6), r = shFly('🚀', 56, [{ transform: 'translate(' + x + 'px,' + (H + 40) + 'px)' }, { transform: 'translate(' + (x + W * .22) + 'px,' + (-H * .15) + 'px)' }], 1400, 0);
  const iv = setInterval(() => {
    if (!r.isConnected) { clearInterval(iv); return }
    const b = r.getBoundingClientRect(), f = document.createElement('span'); f.textContent = Math.random() < .5 ? '🔥' : '💨';
    f.style.cssText = 'position:fixed;left:' + (b.left + 6) + 'px;top:' + (b.bottom - 14) + 'px;font-size:' + (16 + Math.random() * 12) + 'px;z-index:8;pointer-events:none';
    document.body.appendChild(f); f.animate([{ transform: 'scale(1)', opacity: .9 }, { transform: 'translate(-12px,26px) scale(.2)', opacity: 0 }], { duration: 520 }).onfinish = () => f.remove();
  }, 50);
  setTimeout(() => clearInterval(iv), 1500);
}
function cometShower() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .3, ['☄️', '✨'], 6, 70); return }
  for (let i = 0; i < 5; i++) {
    const e = document.createElement('i'), y = Math.random() * innerHeight * .5, x = innerWidth * (.3 + Math.random() * .7);
    e.style.cssText = 'position:fixed;left:0;top:0;width:150px;height:3px;border-radius:3px;z-index:9;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(255,255,255,.95));box-shadow:0 0 10px 2px rgba(186,230,253,.8);transform-origin:100% 50%';
    document.body.appendChild(e);
    e.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) rotate(28deg)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'translate(' + (x - innerWidth * .8) + 'px,' + (y + innerWidth * .8 * .53) + 'px) rotate(28deg)', opacity: 0 }], { duration: 900 + Math.random() * 400, delay: i * 140, easing: 'ease-out', fill: 'both' }).onfinish = () => e.remove();
  }
}
function balloonsUp() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .6, ['🎈', '🎉'], 6, 70); return }
  for (let i = 0; i < 9; i++) {
    const x = Math.random() * (innerWidth - 40), sw = (Math.random() * 60 - 30) | 0;
    shFly('🎈', 34 + Math.random() * 20, [{ transform: 'translate(' + x + 'px,' + (innerHeight + 30) + 'px)' }, { transform: 'translate(' + (x + sw) + 'px,' + (innerHeight * .5) + 'px) rotate(8deg)', offset: .5 }, { transform: 'translate(' + (x - sw / 2) + 'px,-80px) rotate(-6deg)' }], 2200 + Math.random() * 900, i * 110, 'filter:hue-rotate(' + ((Math.random() * 360) | 0) + 'deg)');
  }
}
function ghostFloat() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .4, ['👻'], 3, 60); return }
  const y = innerHeight * (.25 + Math.random() * .4), W = innerWidth, f = [];
  for (let k = 0; k <= 10; k++) f.push({ transform: 'translate(' + (-80 + (W + 160) * k / 10) + 'px,' + (y + Math.sin(k * 1.3) * 34) + 'px) rotate(' + Math.sin(k * 1.3) * 10 + 'deg)', opacity: k === 0 || k === 10 ? 0 : .8 });
  shFly('👻', 54, f, 2200, 0);
}

/* ===== button styles ===== */
function shopBsApply() {
  const c = document.body.classList, st = view === 'store';   // inside the Store the page uses the base look, so each preview shows its own style un-mixed
  SHOP_BS.forEach(([k, , , p]) => c.toggle('bs-' + k, !st && (ui.bs || 'classic') === k && (!p || prof.ow.includes('b:' + k))));
}
/* Settings → Button style row: free styles apply, premium ones send you to the Store tab with a preview */
function shopBsRow() {
  return SHOP_BS.map(([k, n, , p]) => {
    const lk = p && !prof.ow.includes('b:' + k);
    return `<button class="b half ${(ui.bs || 'classic') === k ? 'sel' : ''}" onclick="${lk ? `SH.tab='b';SH.sel='b:${k}';SH.an=true;view='store';render()` : `setUI('bs','${k}')`}">${lk ? '🔒 ' : ''}${n}</button>`;
  }).join('');
}

/* ===== floating, rotating 3D book (replaces the flat folder badge) ===== */
function bookHtml(icon, hue, small, label) {
  const L = icon === '📁' && label && /^[^&<\s]/.test(label) ? label[0].toUpperCase() : icon;
  return `<span class="bkw${small ? ' sm' : ''}" style="--h:${hue}"><span class="bkfl"><span class="bk"><span class="bkf"><em>${L}</em><u></u></span><span class="bkb"></span><span class="bks"></span><span class="bkp"></span><span class="bkt"></span><span class="bkm"></span></span></span><span class="bksh"></span></span>`;
}


/* =====================================================================================================
   v49: creative effects. Every one is a short-lived DOM / Web-Animations effect that removes itself,
   respects "reduce motion" (a small emoji burst instead) and never blocks taps (pointer-events:none).
   To add one: write fxName(x, y), list it in SH_ANS (ok = right answer, bad = wrong answer) or SH_TRAILS,
   then add it to SHOP_EXTRA / SHFX at the top of this file.
   ===================================================================================================== */
const shXY = () => ({ x: (typeof lastTap !== 'undefined' && lastTap.x) || innerWidth / 2, y: (typeof lastTap !== 'undefined' && lastTap.y) || innerHeight / 2 });
const shRnd = (a, b) => a + Math.random() * (b - a);
const shDot = (css, ms, frames, opt) => {                                    // a tiny positioned <i> that animates once and goes away
  const e = document.createElement('i'); e.style.cssText = 'position:fixed;pointer-events:none;z-index:9;' + css; document.body.appendChild(e);
  e.animate(frames, Object.assign({ duration: ms, fill: 'both' }, opt || {})).onfinish = () => e.remove(); return e;
};
const shPulse = () => { try { $.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.014)' }, { transform: 'scale(1)' }], { duration: 280 }) } catch (e) { } };

function fxPortal(x, y) {
  if (shCalm()) { burst(x, y, ['🌀', '✨'], 6, 60); return }
  const ring = 'background:conic-gradient(from 0deg,#8b5cf6,#22d3ee,#f0abfc,#8b5cf6);-webkit-mask:radial-gradient(circle,transparent 36%,#000 38%,#000 62%,transparent 64%);mask:radial-gradient(circle,transparent 36%,#000 38%,#000 62%,transparent 64%);border-radius:50%;filter:drop-shadow(0 0 10px #a78bfa)';
  shDot('left:' + x + 'px;top:' + y + 'px;width:150px;height:150px;margin:-75px 0 0 -75px;' + ring, 1600,
    [{ transform: 'scale(.1) rotate(0)', opacity: 0 }, { transform: 'scale(1) rotate(200deg)', opacity: 1, offset: .3 }, { transform: 'scale(1.1) rotate(520deg)', opacity: 1, offset: .75 }, { transform: 'scale(.05) rotate(760deg)', opacity: 0 }], { easing: 'ease-in-out' });
  shDot('left:' + x + 'px;top:' + y + 'px;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;background:radial-gradient(circle,rgba(15,10,46,.95),rgba(76,29,149,.6) 60%,transparent 72%)', 1600,
    [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .3 }, { transform: 'scale(1)', opacity: 1, offset: .75 }, { transform: 'scale(0)', opacity: 0 }]);
  setTimeout(() => burst(x, y, ['✨', '⭐', '💫'], 10, 100), 500);
}
function fxShock(x, y) {
  if (shCalm()) { burst(x, y, ['💥'], 4, 50); return }
  for (let i = 0; i < 3; i++) shDot('left:' + x + 'px;top:' + y + 'px;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:' + (5 - i) + 'px solid rgba(147,197,253,.9);box-shadow:0 0 18px rgba(96,165,250,.7)', 900 + i * 200,
    [{ transform: 'scale(.2)', opacity: .95 }, { transform: 'scale(' + (14 + i * 5) + ')', opacity: 0 }], { delay: i * 130, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'backwards' });
  shPulse();
}
function fxGust() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .4, ['🌸'], 6, 70); return }
  for (let i = 0; i < 26; i++) {
    const y = Math.random() * innerHeight * .8, fr = [];
    for (let k = 0; k <= 6; k++) fr.push({ transform: 'translate(' + (-40 + (innerWidth + 120) * k / 6) + 'px,' + (y + Math.sin(k * 1.4 + i) * 60 + k * 18) + 'px) rotate(' + (k * 120 + i * 20) + 'deg)', opacity: k === 0 || k === 6 ? 0 : .95 });
    shFly(['🌸', '🌺', '💮'][i % 3], shRnd(16, 32), fr, shRnd(1700, 2600), Math.random() * 500);
  }
}
function fxAquarium() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .5, ['🐠', '🫧'], 6, 70); return }
  const kinds = ['🐠', '🐟', '🐡', '🦈', '🐬'], W = innerWidth;
  for (let i = 0; i < 9; i++) {
    const y = innerHeight * (.1 + Math.random() * .75), dir = Math.random() < .5 ? 1 : -1, fr = [];
    for (let k = 0; k <= 8; k++) fr.push({ transform: 'translate(' + (dir > 0 ? -70 + (W + 140) * k / 8 : W + 70 - (W + 140) * k / 8) + 'px,' + (y + Math.sin(k * 1.2 + i) * 22) + 'px) scaleX(' + (dir > 0 ? -1 : 1) + ')', opacity: k === 0 || k === 8 ? 0 : 1 });
    shFly(kinds[i % kinds.length], shRnd(28, 52), fr, shRnd(2200, 3400), i * 140);
  }
  for (let i = 0; i < 10; i++) shFly('🫧', shRnd(12, 26), [{ transform: 'translate(' + shRnd(0, W) + 'px,' + (innerHeight + 20) + 'px)', opacity: .8 }, { transform: 'translate(' + shRnd(0, W) + 'px,-40px)', opacity: 0 }], shRnd(1800, 2800), i * 160);
}
function fxButterflies(x, y) {
  if (shCalm()) { burst(x, y, ['🦋'], 5, 60); return }
  for (let i = 0; i < 8; i++) {
    let cx = x, cy = y; const fr = [{ transform: 'translate(' + cx + 'px,' + cy + 'px) scale(.4)', opacity: 0 }];
    for (let k = 1; k <= 7; k++) { cx += (Math.random() - .35) * 120; cy -= 25 + Math.random() * 55; fr.push({ transform: 'translate(' + cx + 'px,' + cy + 'px) rotate(' + (Math.random() * 40 - 20) + 'deg) scale(' + shRnd(.8, 1.2) + ')', opacity: k >= 6 ? 0 : 1 }) }
    shFly('🦋', shRnd(22, 34), fr, shRnd(2400, 3200), i * 110);
  }
}
function fxUfo() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .2, ['🛸', '✨'], 5, 60); return }
  const y = innerHeight * shRnd(.1, .2), W = innerWidth, dir = Math.random() < .5 ? 1 : -1, a = dir > 0 ? -90 : W + 90, b = dir > 0 ? W + 90 : -90;
  const u = shFly('🛸', 60, [{ transform: 'translate(' + a + 'px,' + y + 'px)' }, { transform: 'translate(' + (a + (b - a) * .45) + 'px,' + y + 'px)', offset: .4 }, { transform: 'translate(' + (a + (b - a) * .55) + 'px,' + (y + 6) + 'px)', offset: .6 }, { transform: 'translate(' + b + 'px,' + y + 'px)' }], 2600, 0);
  const beam = document.createElement('i');
  beam.style.cssText = 'position:absolute;left:50%;top:80%;width:120px;height:' + Math.round(innerHeight * .55) + 'px;margin-left:-60px;pointer-events:none;background:linear-gradient(rgba(190,255,200,.8),rgba(190,255,200,0));clip-path:polygon(38% 0,62% 0,100% 100%,0 100%);opacity:0';
  u.appendChild(beam); beam.animate([{ opacity: 0 }, { opacity: 0, offset: .38 }, { opacity: .9, offset: .46 }, { opacity: .9, offset: .56 }, { opacity: 0, offset: .64 }, { opacity: 0 }], { duration: 2600, fill: 'both' });
}
function fxPaint(x, y) {
  if (shCalm()) { burst(x, y, ['🎨'], 4, 50); return }
  for (let i = 0; i < 7; i++) {
    const a = Math.random() * 6.283, d = shRnd(10, 90), sz = shRnd(26, 70), cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d, h = Math.random() * 360 | 0;
    shDot('left:' + cx + 'px;top:' + cy + 'px;width:' + sz + 'px;height:' + sz + 'px;margin:' + (-sz / 2) + 'px 0 0 ' + (-sz / 2) + 'px;border-radius:' + [50, 42, 58, 46].map(n => n + '%').join(' ') + ';background:radial-gradient(circle at 35% 30%,hsl(' + h + ' 95% 72%),hsl(' + h + ' 85% 52%));opacity:.9', 1700,
      [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.25)', opacity: .95, offset: .12 }, { transform: 'scale(1)', opacity: .9, offset: .2 }, { transform: 'scale(1)', opacity: .85, offset: .7 }, { transform: 'scale(1.05) translateY(14px)', opacity: 0 }], { delay: i * 50, easing: 'cubic-bezier(.2,1.4,.4,1)' });
  }
}
function fxCannons() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .6, ['🎊', '🎉'], 6, 70); return }
  const W = innerWidth, H = innerHeight;
  [[0, 1], [W, -1]].forEach(([x0, dir]) => {
    shFly('🎉', 40, [{ transform: 'translate(' + (x0 - (dir > 0 ? 0 : 40)) + 'px,' + (H - 44) + 'px) scaleX(' + dir + ')', opacity: 1 }, { transform: 'translate(' + (x0 - (dir > 0 ? 0 : 40)) + 'px,' + (H - 44) + 'px) scaleX(' + dir + ')', opacity: 1, offset: .8 }, { opacity: 0 }], 700, 0);
    for (let i = 0; i < 22; i++) {
      const vx = dir * shRnd(220, 560), vy = -shRnd(520, 980), g = 1500, fr = [], T = shRnd(1.5, 2.3), h = Math.random() * 360 | 0;
      for (let k = 0; k <= 8; k++) { const t = T * k / 8; fr.push({ transform: 'translate(' + (x0 + vx * t * .7) + 'px,' + (H + vy * t + g * t * t / 2) + 'px) rotate(' + (t * 540 * dir) + 'deg)', opacity: k >= 7 ? 0 : 1 }) }
      const e = document.createElement('i'); e.style.cssText = 'position:fixed;left:0;top:0;width:7px;height:12px;z-index:9;pointer-events:none;background:hsl(' + h + ' 90% 60%);border-radius:1px';
      document.body.appendChild(e); e.animate(fr, { duration: T * 1000, delay: 80 + i * 12, easing: 'linear', fill: 'both' }).onfinish = () => e.remove();
    }
  });
}
function fxRainCloud(x) {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .2, ['🌧️'], 3, 40); return }
  const cx = Math.min(Math.max(x - 40, 10), innerWidth - 90), c = shFly('🌧️', 64, [{ transform: 'translate(' + (cx - 160) + 'px,-30px)', opacity: 0 }, { transform: 'translate(' + cx + 'px,6px)', opacity: 1, offset: .2 }, { transform: 'translate(' + cx + 'px,6px)', opacity: 1, offset: .8 }, { transform: 'translate(' + (cx + 160) + 'px,-30px)', opacity: 0 }], 2600, 0);
  const iv = setInterval(() => {
    if (!c.isConnected) { clearInterval(iv); return }
    const b = c.getBoundingClientRect(), d = document.createElement('span'); d.textContent = '💧';
    d.style.cssText = 'position:fixed;left:' + (b.left + 12 + Math.random() * (b.width - 24)) + 'px;top:' + (b.bottom - 14) + 'px;font-size:' + shRnd(10, 16) + 'px;z-index:8;pointer-events:none';
    document.body.appendChild(d); d.animate([{ transform: 'translateY(0)', opacity: .9 }, { transform: 'translateY(' + shRnd(140, 320) + 'px)', opacity: 0 }], { duration: shRnd(600, 900), easing: 'ease-in' }).onfinish = () => d.remove();
  }, 60);
  setTimeout(() => clearInterval(iv), 2600);
}
function fxGlitch() { if (shCalm()) { flash(false); setTimeout(() => flash(false), 600); return } shTmp('shglitch', 650) }
function fxBonk(x, y) {
  if (shCalm()) { burst(x, y, ['💥'], 4, 50); return }
  shFly('🔨', 58, [{ transform: 'translate(' + (x - 10) + 'px,' + (y - 120) + 'px) rotate(-70deg)', opacity: 0 }, { transform: 'translate(' + (x - 10) + 'px,' + (y - 120) + 'px) rotate(-70deg)', opacity: 1, offset: .22 }, { transform: 'translate(' + (x - 10) + 'px,' + (y - 34) + 'px) rotate(24deg)', opacity: 1, offset: .46 }, { transform: 'translate(' + (x - 10) + 'px,' + (y - 34) + 'px) rotate(24deg)', opacity: 1, offset: .75 }, { opacity: 0 }], 950, 0);
  setTimeout(() => { burst(x, y, ['💥', '⭐', '💫'], 8, 70); $.classList.remove('shk', 'vin'); void $.offsetWidth; $.classList.add('shk') }, 440);
}
function fxTumble() {
  if (shCalm()) { burst(innerWidth / 2, innerHeight * .8, ['🌾'], 3, 40); return }
  const W = innerWidth, y = innerHeight * .84, fr = [];
  for (let k = 0; k <= 10; k++) fr.push({ transform: 'translate(' + (-60 + (W + 120) * k / 10) + 'px,' + (y - Math.abs(Math.sin(k * 1.6)) * 26) + 'px) rotate(' + (k * 130) + 'deg)', opacity: k === 0 || k === 10 ? 0 : 1 });
  shFly('🌾', 46, fr, 3000, 0);
}
const SH_ANS = {
  portal: { ok: fxPortal }, shockwave: { ok: fxShock }, gust: { ok: fxGust }, aquarium: { ok: fxAquarium }, butterflies: { ok: fxButterflies }, ufo: { ok: fxUfo }, paint: { ok: fxPaint }, cannons: { ok: fxCannons },
  raincloud: { bad: fxRainCloud }, glitch: { bad: fxGlitch }, bonk: { bad: fxBonk }, tumbleweed: { bad: fxTumble }
};

/* ---- pointer trails (only one runs at a time; paused while you write) ---- */
const SH_TRAILS = {
  trailfire: { ch: ['🔥', '✨', '🔥'], dy: -36, size: [12, 22], glow: '#f97316' },
  trailbubbles: { ch: ['🫧', '○', '🫧'], dy: -44, size: [10, 24], glow: '#7dd3fc' },
  trailhearts: { ch: ['💖', '💕', '💗', '💞'], dy: -30, size: [12, 22], glow: '#f472b6' },
  trailpaws: { ch: ['🐾'], dy: 0, size: [16, 22], glow: '', still: true }
};
let shTr2 = 0;
function shopTrail2(ev, kind) {
  const T = SH_TRAILS[kind]; if (!T) return;
  const n = Date.now(); if (n - shTr2 < (T.still ? 110 : 50)) return; shTr2 = n;
  const e = document.createElement('span'); e.textContent = T.ch[Math.random() * T.ch.length | 0];
  const rot = T.still ? (Math.random() * 50 - 25) | 0 : 0;
  e.style.cssText = 'position:fixed;left:' + ev.clientX + 'px;top:' + ev.clientY + 'px;font-size:' + shRnd(T.size[0], T.size[1]) + 'px;z-index:9;pointer-events:none;transform:translate(-50%,-50%) rotate(' + rot + 'deg)' + (T.glow ? ';text-shadow:0 0 8px ' + T.glow : '');
  document.body.appendChild(e);
  e.animate(T.still ? [{ opacity: .9 }, { opacity: .9, offset: .5 }, { opacity: 0 }] : [{ transform: 'translate(-50%,-50%) scale(1)', opacity: .95 }, { transform: 'translate(calc(-50% + ' + (Math.random() * 30 - 15) + 'px),calc(-50% + ' + T.dy + 'px)) scale(.3)', opacity: 0 }], { duration: T.still ? 1300 : 800, easing: 'ease-out' }).onfinish = () => e.remove();
}
addEventListener('pointermove', e => {
  try {
    if (e.target.id === 'pc' || e.target.id === 'wbc' || document.body.classList.contains('wbfs') || (typeof padDown !== 'undefined' && padDown)) return;
    for (const k in SH_TRAILS) if (on(k)) { shopTrail2(e, k); break }
  } catch (x) { }
}, { passive: true });
