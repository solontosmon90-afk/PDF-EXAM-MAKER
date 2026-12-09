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
  ['phoenix', 'Phoenix 🔥', 'Living flames that rise', 450]
];
/* ---- new effects (they join the old ones in STORE, Settings → Effects picks them up automatically) ---- */
window.SHOP_EXTRA = [
  ['e:hearts', 'Effect: heart burst on correct answers', 160],
  ['e:zap', 'Effect: lightning flash on wrong answers', 150],
  ['e:bounce', 'Effect: right answer bounces', 120],
  ['e:trail', 'Effect: sparkle trail that follows your finger', 200],
  ['e:fireflies', 'Background: glowing fireflies', 180],
  ['e:leaves', 'Background: drifting leaves', 150]
].concat(SHOP_BS.filter(b => b[3]).map(b => ['b:' + b[0], 'Button style: ' + b[1], b[3]]));
window.SHOP_AMB = { fireflies: ['●', 16, 'twinkle ease-in-out', '#d9f99d', 6, 11], leaves: ['🍃', 12, 'ambfall linear', '', 14, 22] };

const SH = { tab: 't', f: 'all', sel: null, an: true };
const SHT = [['t', '🎨', 'Themes'], ['f', '🔤', 'Fonts'], ['e', '✨', 'Effects'], ['b', '🔘', 'Buttons'], ['u', '⚡', 'Boost'], ['g', '🏅', 'Badges']];
const SHFX = { confetti: ['Confetti', '🎉'], shake: ['Screen shake', '📳'], glow: ['Glow', '💡'], fire: ['Streak fire', '🔥'], sparkle: ['Sparkles', '✨'], coins: ['Coin shower', '🪙'], flash: ['Flash', '🚨'], ripple: ['Ripples', '💧'], rainbow: ['Rainbow bars', '🌈'], fireworks: ['Fireworks', '🎆'], snow: ['Snow', '❄️'], stars: ['Stars', '⭐'], bubbles: ['Bubbles', '🫧'], petals: ['Petals', '🌸'], embers: ['Embers', '🔥'], hearts: ['Hearts', '💖'], zap: ['Lightning', '🌩️'], bounce: ['Bounce', '🏀'], trail: ['Sparkle trail', '🌟'], fireflies: ['Fireflies', '✨'], leaves: ['Leaves', '🍃'] };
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
    return `<div class="pvmock plain pvplay" ${k === 'trail' ? 'style="touch-action:none" onpointermove="shopTrail(event)"' : ''}><div class="pvfire hd-ok">🔥 5 in a row!</div><div class="pbar"><i style="width:68%"></i></div><button class="b ok">B &nbsp;96 ✔</button>${k === 'trail' ? '<small class="pvhint">Drag your finger or mouse across this box ✨</small>' : ''}</div>`;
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
  const tryB = t === 'e' && it.k !== 'trail' ? `<button class="b" onclick="shopTry('${it.k}')">▶ Try it</button>` : '';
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
  if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) { toast('Animations are reduced on this device.'); return }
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
    bounce: () => { if (okb) { okb.classList.remove('bnc'); void okb.offsetWidth; okb.classList.add('bnc') } }
  };
  if (f[k]) f[k](); else if (AMB[k]) ambDemo(k);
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
addEventListener('pointermove', e => { try { if (!on('trail') || e.target.id === 'pc' || e.target.id === 'wbc') return; shopTrail(e) } catch (x) { } }, { passive: true });
/* called from fx(ok) in app.js on every answer */
function shopFx(ok) {
  if (ok && on('hearts')) burst(lastTap.x, lastTap.y, ['💖', '💗', '💕', '💝'], 12, 80);
  if (!ok && on('zap')) zap();
  if (ok && on('bounce') && window.lastTapEl && lastTapEl.closest) { const b = lastTapEl.closest('.b'); if (b) { b.classList.remove('bnc'); void b.offsetWidth; b.classList.add('bnc') } }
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
