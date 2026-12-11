/* =====================================================================================================
   v51: comic-themed effects. Impact frames (a hard black/white flash with speed lines), starbursts with POW! / BAM!
   lettering, comic panels slamming in, speech bubbles. The same pieces power the Comic pop button's hover reaction
   (js/fxhover.js). Pure client side: a few short-lived DOM pieces with Web Animations, removed when done.
   ===================================================================================================== */
SHOP_EXTRA.push(
  ['e:comicpow', 'Effect: a comic impact frame - flash, speed lines and a POW! starburst where you tap', 260],
  ['e:comicpanels', 'Effect: comic panels slam across the screen with lettering', 280],
  ['e:comicbubble', 'Effect: a comic speech bubble cheers you on', 200],
  ['e:comicwhomp', 'Effect: wrong answers get an inverted impact frame and a WHOMP!', 180]
);
Object.assign(SHFX, { comicpow: ['Comic POW!', '💥'], comicpanels: ['Comic panels', '🖼️'], comicbubble: ['Speech bubble', '💬'], comicwhomp: ['Comic WHOMP', '💢'] });

const FXC = { ink: '#111', yel: '#ffe14d', red: '#ff3b30', blu: '#1e90ff', pnk: '#ff5fa2', grn: '#2ecc71' };
const FXC_FONT = "Impact,'Arial Black','Helvetica Neue',Arial,sans-serif";
const FXC_OK = ['POW!', 'BAM!', 'ZAP!', 'WHAM!', 'KAPOW!', 'BOOM!', 'YES!', 'ZING!'], FXC_BAD = ['OOF!', 'WHOMP!', 'OOPS!', 'NOPE!', 'THUD!', 'BONK!'];
const FXC_PRAISE = ['Nailed it!', 'Correct!', 'Big brain!', 'Genius!', 'Got it!', 'Yes!!', 'Boom, right!', 'Easy!'];
const fxcPick = a => a[Math.random() * a.length | 0];

/* jagged starburst with lettering, returned as an <svg> string (viewBox 200 x 150) */
function fxcBurst(word, fill, inner, ink) {
  const pts = (R, r, n) => { let s = ''; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2 + (Math.random() - .5) * .05, k = i % 2 ? r * (.88 + Math.random() * .22) : R * (.9 + Math.random() * .17); s += (100 + Math.cos(a) * k * 1.0).toFixed(1) + ',' + (75 + Math.sin(a) * k * .78).toFixed(1) + ' ' } return s };
  const fs = word.length > 5 ? 34 : word.length > 3 ? 42 : 50;
  return '<svg viewBox="0 0 200 150" width="100%" height="100%" style="overflow:visible"><polygon points="' + pts(98, 62, 13) + '" fill="' + (fill || FXC.yel) + '" stroke="' + (ink || FXC.ink) + '" stroke-width="6" stroke-linejoin="round"/>' +
    '<polygon points="' + pts(80, 50, 13) + '" fill="' + (inner || FXC.red) + '" stroke="' + (ink || FXC.ink) + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<text x="100" y="' + (75 + fs * .34) + '" text-anchor="middle" font-family="' + FXC_FONT + '" font-weight="900" font-style="italic" font-size="' + fs + '" fill="#fff" stroke="' + (ink || FXC.ink) + '" stroke-width="7" paint-order="stroke" stroke-linejoin="round" transform="rotate(-6 100 75)">' + word + '</text></svg>';
}
/* manga speed lines: thin black wedges around a point. dir 'out' (tapering outwards) or 'in' (pointing at the centre) */
function fxcLines(cx, cy, W, H, n, r0, dir) {
  const R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.1; let s = '';
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + Math.random() * .08, w = (Math.random() * .035 + .012), r1 = r0 * (.9 + Math.random() * .4);
    const p = (r, d) => (cx + Math.cos(a + d) * r).toFixed(1) + ',' + (cy + Math.sin(a + d) * r).toFixed(1);
    s += dir === 'in' ? '<polygon points="' + p(R, -w) + ' ' + p(R, w) + ' ' + p(r1, 0) + '"/>' : '<polygon points="' + p(r1, -w) + ' ' + p(r1, w) + ' ' + p(R, 0) + '"/>';
  }
  return '<svg width="' + W + '" height="' + H + '" style="position:absolute;left:0;top:0;overflow:hidden" fill="#000">' + s + '</svg>';
}
const fxcBox = () => { const b = document.createElement('div'); b.className = 'fxk'; document.body.appendChild(b); return b };
const fxcDone = (box, ms) => setTimeout(() => box.remove(), ms);
const fxcClamp = (x, y, w, h) => [Math.max(w / 2 + 6, Math.min(innerWidth - w / 2 - 6, x)), Math.max(h / 2 + 6, Math.min(innerHeight - h / 2 - 6, y))];
function fxcStars(x, y, n) {                                                       // comic-coloured stars on the shared canvas
  const c = ['255,225,77', '255,59,48', '30,144,255', '255,95,162']; fxpTheme();
  for (let i = 0; i < fxN(n); i++) { const a = Math.random() * 6.283, v = shRnd(120, 330); fxpAdd({ k: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 160, dr: 2, sz: shRnd(6, 12), rot: Math.random() * 3, vr: shRnd(-5, 5), rgb: c[i % 4], ttl: shRnd(.6, 1), ph: i, t: 0 }) }
}
/* the impact frame itself: white page + black lines, then inverted, then normal, then fade */
function fxcImpact(box, x, y, dir, tint) {
  const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:' + (tint || '#fff'); f.innerHTML = fxcLines(x, y, innerWidth, innerHeight, fxLite ? 30 : 48, 54, dir || 'out'); box.appendChild(f);
  f.animate([{ opacity: 0, filter: 'invert(0)' }, { opacity: .96, filter: 'invert(0)', offset: .08, easing: 'steps(1)' }, { opacity: .96, filter: 'invert(1)', offset: .3, easing: 'steps(1)' }, { opacity: .96, filter: 'invert(0)', offset: .52, easing: 'ease-out' }, { opacity: 0, filter: 'invert(0)' }], { duration: 440, fill: 'forwards' });
  return f;
}

/* ===== right answer: impact frame + POW! ===== */
function fxComicPow(x, y) {
  if (document.hidden) return;
  if (shCalm()) { burst(x, y, ['💥', '✨'], 5, 60); return }
  const box = fxcBox(), W = innerWidth, sz = Math.min(280, W * .68), h = sz * .75, p = fxcClamp(x, y, sz, h);
  fxcImpact(box, x, y, 'out');
  const dots = document.createElement('div'); dots.style.cssText = 'position:fixed;inset:0;background:radial-gradient(circle,#1e90ff 2.2px,transparent 2.8px) 0 0/13px 13px;-webkit-mask:radial-gradient(circle at ' + x + 'px ' + y + 'px,#000,transparent 70%);mask:radial-gradient(circle at ' + x + 'px ' + y + 'px,#000,transparent 70%)'; box.appendChild(dots);
  dots.animate([{ opacity: 0 }, { opacity: .35, offset: .2 }, { opacity: 0 }], { duration: 1100, fill: 'forwards' });
  const b = document.createElement('div'); b.style.cssText = 'position:fixed;left:' + (p[0] - sz / 2) + 'px;top:' + (p[1] - h / 2) + 'px;width:' + sz + 'px;height:' + h + 'px;filter:drop-shadow(5px 6px 0 rgba(0,0,0,.35))'; b.innerHTML = fxcBurst(fxcPick(FXC_OK)); box.appendChild(b);
  const rot = shRnd(-10, 10);
  b.animate([{ transform: 'scale(.1) rotate(' + (rot - 30) + 'deg)', opacity: 0 }, { transform: 'scale(1.35) rotate(' + rot + 'deg)', opacity: 1, offset: .2, easing: 'ease-out' }, { transform: 'scale(1) rotate(' + rot + 'deg)', opacity: 1, offset: .32 }, { transform: 'scale(1.04) rotate(' + rot + 'deg)', opacity: 1, offset: .82 }, { transform: 'scale(1.3) rotate(' + rot + 'deg)', opacity: 0 }], { duration: 1400, delay: 100, fill: 'both' });
  fxShake(); fxcStars(p[0], p[1], 14); fxcDone(box, 1700);
}

/* ===== right answer: comic panels slam across the screen ===== */
function fxComicPanels() {
  if (document.hidden) return;
  if (shCalm()) { burst(innerWidth / 2, innerHeight / 3, ['💥', '✨'], 5, 60); return }
  const box = fxcBox(), W = innerWidth, H = innerHeight, words = [fxcPick(FXC_OK), fxcPick(FXC_OK), fxcPick(FXC_OK)], fills = [FXC.yel, FXC.blu, FXC.pnk], dots = ['#ff3b30', '#fff', '#ffe14d'], sl = Math.round(H * .06);
  for (let i = 0; i < 3; i++) {
    const top = i * H / 3, bot = (i + 1) * H / 3, side = i % 2 ? 1 : -1;
    const poly = (ins) => 'polygon(' + [[0, i ? sl : 0], [W, 0], [W, bot - top - (i < 2 ? sl : 0)], [0, bot - top]].map((q, k) => (k === 0 ? ins + 'px' : k === 1 ? (W - ins) + 'px' : k === 2 ? (W - ins) + 'px' : ins + 'px') + ' ' + (q[1] + (k < 2 ? ins : -ins)) + 'px').join(',') + ')';
    const pn = document.createElement('div'); pn.style.cssText = 'position:fixed;left:0;top:' + (top - sl / 2) + 'px;width:' + W + 'px;height:' + (H / 3 + sl) + 'px;background:#000;clip-path:' + poly(0);
    const inn = document.createElement('div'); inn.style.cssText = 'position:absolute;inset:0;background:radial-gradient(circle,' + dots[i] + ' 2.4px,transparent 3px) 0 0/14px 14px,' + fills[i] + ';clip-path:' + poly(7);
    const wd = document.createElement('div'); wd.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;font:900 italic ' + Math.min(86, W * .2) + 'px/1 ' + FXC_FONT + ';color:#fff;-webkit-text-stroke:7px #000;paint-order:stroke fill;text-shadow:6px 6px 0 #000;transform:rotate(-6deg)'; wd.textContent = words[i];
    pn.appendChild(inn); pn.appendChild(wd); box.appendChild(pn);
    pn.animate([{ transform: 'translateX(' + (side * 112) + '%)', opacity: 1 }, { transform: 'translateX(' + (-side * 3) + '%)', offset: .62, easing: 'ease-out' }, { transform: 'translateX(0)', offset: .75 }, { transform: 'translateX(0)', offset: .9 }, { transform: 'translateX(' + (-side * 112) + '%)', opacity: 1 }], { duration: 1500, delay: i * 130, fill: 'both', easing: 'cubic-bezier(.2,.8,.2,1)' });
    wd.animate([{ transform: 'rotate(-6deg) scale(.3)' }, { transform: 'rotate(-6deg) scale(1.25)', offset: .55 }, { transform: 'rotate(-6deg) scale(1)', offset: .7 }, { transform: 'rotate(-6deg) scale(1)' }], { duration: 1500, delay: i * 130, fill: 'both' });
  }
  fxShake(); fxcDone(box, 1900);
}

/* ===== right answer: speech bubble ===== */
function fxComicBubble(x, y) {
  if (document.hidden) return;
  if (shCalm()) { burst(x, y, ['💬', '✨'], 4, 50); return }
  const box = fxcBox(), W = innerWidth, txt = fxcPick(FXC_PRAISE), w = Math.min(220, Math.max(130, txt.length * 17 + 40)), h = 70, p = fxcClamp(x, y - 100, w, h + 24), below = p[1] < 60;
  const bub = document.createElement('div');
  bub.style.cssText = 'position:fixed;left:' + (p[0] - w / 2) + 'px;top:' + (p[1] - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px;transform-origin:50% 100%';
  const tx = Math.max(24, Math.min(w - 24, x - (p[0] - w / 2)));
  bub.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + (h + 26) + '" width="' + w + '" height="' + (h + 26) + '" style="position:absolute;left:0;top:0;overflow:visible;filter:drop-shadow(4px 5px 0 rgba(0,0,0,.35))"><path d="M14 ' + (h / 2) + ' Q14 6 ' + (w / 2) + ' 6 Q' + (w - 14) + ' 6 ' + (w - 14) + ' ' + (h / 2) + ' Q' + (w - 14) + ' ' + (h - 6) + ' ' + (w / 2 + 14) + ' ' + (h - 6) + ' L' + tx + ' ' + (h + 22) + ' L' + (tx - 10) + ' ' + (h - 6) + ' Q14 ' + (h - 6) + ' 14 ' + (h / 2) + 'Z" fill="#fff" stroke="#111" stroke-width="4.5" stroke-linejoin="round"/></svg>' +
    '<div style="position:absolute;left:0;top:0;width:' + w + 'px;height:' + h + 'px;display:grid;place-items:center;font:900 italic 24px/1 ' + FXC_FONT + ';color:#111;text-transform:uppercase;letter-spacing:.5px">' + txt + '</div>';
  box.appendChild(bub);
  bub.animate([{ transform: 'scale(0) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1.25) rotate(4deg)', opacity: 1, offset: .22, easing: 'ease-out' }, { transform: 'scale(1) rotate(-2deg)', offset: .36 }, { transform: 'scale(1) rotate(1deg) translateY(-6px)', offset: .8 }, { transform: 'scale(.6) translateY(-30px)', opacity: 0 }], { duration: 1500, fill: 'both' });
  for (let i = 0; i < 3; i++) { const l = document.createElement('i'); l.style.cssText = 'position:fixed;left:' + (p[0] + (i - 1) * (w / 2 + 12) * (i === 1 ? 0 : 1) - 2) + 'px;top:' + (p[1] - h / 2 - (i === 1 ? 16 : 0)) + 'px;width:4px;height:14px;background:#111;border-radius:2px;transform:rotate(' + [-38, 0, 38][i] + 'deg)'; box.appendChild(l); l.animate([{ opacity: 0, transform: 'rotate(' + [-38, 0, 38][i] + 'deg) scaleY(.2)' }, { opacity: 1, offset: .3 }, { opacity: 0, transform: 'rotate(' + [-38, 0, 38][i] + 'deg) scaleY(1.2) translateY(-8px)' }], { duration: 700, delay: 150 }) }
  fxcStars(x, y, 8); fxcDone(box, 1700);
}

/* ===== wrong answer: inverted impact frame, converging lines, WHOMP! ===== */
function fxComicWhomp(x, y) {
  if (document.hidden) return;
  if (shCalm()) { burst(x, y, ['💢', '💥'], 5, 60); return }
  const box = fxcBox(), W = innerWidth, sz = Math.min(250, W * .62), h = sz * .75, p = fxcClamp(x, y, sz, h);
  fxcImpact(box, x, y, 'in', '#fff');
  const b = document.createElement('div'); b.style.cssText = 'position:fixed;left:' + (p[0] - sz / 2) + 'px;top:' + (p[1] - h / 2) + 'px;width:' + sz + 'px;height:' + h + 'px;filter:drop-shadow(5px 6px 0 rgba(0,0,0,.35))'; b.innerHTML = fxcBurst(fxcPick(FXC_BAD), '#9ad1ff', FXC.blu); box.appendChild(b);
  const rot = shRnd(-8, 8);
  b.animate([{ transform: 'scale(2.2) rotate(' + rot + 'deg)', opacity: 0 }, { transform: 'scale(.85) rotate(' + rot + 'deg)', opacity: 1, offset: .14, easing: 'ease-in' }, { transform: 'scale(1.06) rotate(' + rot + 'deg)', offset: .24 }, { transform: 'scale(1) rotate(' + rot + 'deg)', offset: .32 }, { transform: 'scale(1) rotate(' + rot + 'deg)', opacity: 1, offset: .78 }, { transform: 'scale(.7) translateY(24px) rotate(' + rot + 'deg)', opacity: 0 }], { duration: 1200, delay: 80, fill: 'both' });
  const t = document.elementFromPoint(x, y), el = t && t.closest && t.closest('.b,button');
  if (el && !FXS.take) el.animate([{ transform: 'none' }, { transform: 'scale(.9,1.12) translateY(-4px)', offset: .15 }, { transform: 'scale(1.1,.86) translateY(3px)', offset: .3 }, { transform: 'scale(.97,1.03)', offset: .5 }, { transform: 'none' }], { duration: 700, easing: 'ease-out' });
  fxShake(); fxcDone(box, 1500);
}

Object.assign(SH_ANS, { comicpow: { ok: fxSafe(fxComicPow) }, comicpanels: { ok: fxSafe(fxComicPanels) }, comicbubble: { ok: fxSafe(fxComicBubble) }, comicwhomp: { bad: fxSafe(fxComicWhomp) } });
