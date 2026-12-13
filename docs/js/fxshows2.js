/* =====================================================================================================
   v55: more acts for the anime-button shows. Each button now loops through several DIFFERENT scenes (never the same one
   twice in a row), all fast-paced:
     every show   LIGHT ORBS: the fighters turn into orbs of light that circle the button at insane speed and clash head-on
     Shinobi      shuriken storm, seal jutsu           Warrior   ki barrage + the button shatters, super dive crash
     Pirate       giant fist smash, slingshot          Magic     heart shower, moon tiara boomerang
     Mecha        drone swarm, transformation          Slash     EYE -> FLASH -> CUT -> shaking slice -> the button slides in two,
                                                                 rain of cuts that shatters the button
     Blade        thunder form, moon form              RPG       meteor spell, mimic chest
   Client only: tiny capped DOM pieces on Web Animations; the button halves/shards are short-lived clones.
   ===================================================================================================== */
(function () {
  const { mk, rnd, lite } = FXH, { pick, coin, SVG } = FXSH, TAU = Math.PI * 2;

  /* shared: light-orb fight scene */
  const orbitAct = cfg => X => done => {
    const S = X.S, w = X.w; X.hide(); S.say(cfg.say, w / 2, -66, cfg.cols[0], 15);
    S.orbit(cfg.cols[0], cfg.cols[1], 6, () => { const win = coin(); S.freeze(160, .9); S.flash(1); S.boom(w / 2, -34, true); S.banner(win ? cfg.words[0] : cfg.words[1], w / 2, win ? cfg.cols[0] : cfg.cols[1]); X.restore(); S.later(done, 700) });
  };
  const coins = (S, x, y, n) => { for (let i = 0; i < n; i++) S.spawn('hxcoin', 'left:' + x + 'px;top:' + y + 'px', '', [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + rnd(-40, 40) + 'px,' + (-rnd(14, 44)) + 'px)', opacity: 1, offset: .5 }, { transform: 'translate(' + rnd(-60, 60) + 'px,' + rnd(14, 44) + 'px)', opacity: 0 }], 900) };
  const fin = (X, done, ms) => X.S.later(() => { X.restore(); done() }, ms || 700);

  /* ---------- SHINOBI ---------- */
  const sk = (S, x0, y0, x1, y1, ms, d) => S.spawn('hxsk', 'left:' + x0 + 'px;top:' + y0 + 'px', '', [{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + (x1 - x0) + 'px,' + (y1 - y0) + 'px) rotate(1080deg)', opacity: 1 }], ms, d);
  const ninjaStorm = X => done => {
    const { S, w, A, B } = X; X.restore(); S.pose(A, 'punch'); S.pose(B, 'punch'); S.say('SHURIKEN STORM!', w / 2, -64, '#e5e7eb', 15);
    for (let k = 0; k < 10; k++) { const y = -30 + rnd(-18, 18), d = k * 70; sk(S, A.x + 8, y, B.x - 8, y + rnd(-8, 8), 240, d); sk(S, B.x - 8, y + rnd(-10, 10), A.x + 8, y, 240, d + 30); S.later(() => { const mx = w / 2 + rnd(-40, 40); S.mini(mx, y, rnd(16, 24)); S.streak(mx - 10, y - 6, mx + 10, y + 6, '#fff', 90, 3) }, d + 135) }
    S.later(() => { const win = coin() ? A : B, lose = win === A ? B : A; S.pose(lose, 'hit'); S.boom(lose.x, -30, false); S.move(lose, lose.x + (lose === A ? -50 : 50), -50, 260); S.spin(lose, 540, 300); S.banner('HIT!', win.x, win.col); fin(X, done, 700) }, 900);
  };
  const ninjaSeal = X => done => {
    const { S, w, h, A, B } = X; X.restore(); S.pose(A, 'charge'); S.pose(B, 'charge'); S.say('SEAL JUTSU!', w / 2, -64, '#f97316', 16);
    for (let k = 0; k < 8; k++) { const fr = []; for (let i = 0; i <= 10; i++) { const a = k / 8 * TAU + i / 10 * TAU * 1.2, r = (w * .42 + 24) * (1 - i / 10) + 4; fr.push({ transform: 'translate(' + (w / 2 + Math.cos(a) * r) + 'px,' + (h / 2 + Math.sin(a) * r * .5) + 'px) rotate(' + (i * 90) + 'deg)', opacity: i === 10 ? 0 : 1, offset: i / 10 }) }
      S.spawn('hxsp2', 'left:0;top:0;width:8px;height:8px;background:#111;border-color:#f97316', '', fr, 800, k * 20) }
    S.ring(w / 2, h / 2, '#111', 90, 800); S.ring(w / 2, h / 2, '#f97316', 60, 700);
    S.later(() => { S.flash(.9); S.boom(w / 2, h / 2, false); try { X.S.c.btn.animate([{ filter: 'grayscale(0)' }, { filter: 'grayscale(1) contrast(1.4)', offset: .25 }, { filter: 'grayscale(1) contrast(1.4)', offset: .7 }, { filter: 'grayscale(0)' }], { duration: 700 }) } catch (e) { } S.banner('SEALED!', w / 2, '#111', '#f97316') }, 650);
    fin(X, done, 1500);
  };

  /* ---------- GOLDEN WARRIOR ---------- */
  const warriorBarrage = X => done => {
    const { S, w, h, A, B } = X; X.restore(); X.hairOn(true); S.pose(A, 'charge'); S.pose(B, 'charge'); S.say('KI BARRAGE!', w / 2, -64, '#fde047', 16);
    for (let k = 0; k < 14; k++) { const f = k % 2 ? A : B, t = f === A ? B : A, y0 = -30 + rnd(-14, 14), y1 = -30 + rnd(-14, 14), d = k * 60;
      S.spawn('hxorb', 'left:' + (f.x - 14) + 'px;top:' + (y0 - 14) + 'px;--sc:' + f.col, '', [{ transform: 'translate(0,0) scale(.5)', opacity: 1 }, { transform: 'translate(' + (t.x - f.x) + 'px,' + (y1 - y0) + 'px) scale(.7)', opacity: 1 }], 300, d);
      S.later(() => { S.mini(w / 2 + rnd(-34, 34), -30 + rnd(-14, 14), 24); if (k % 3 === 0) S.flash(.3); S.jolt(1) }, d + 150) }
    S.later(() => { S.freeze(240, .9); S.flash(1); S.say('MAX BLAST!', w / 2, -64, '#38bdf8', 18); S.boom(w / 2, -30, true); S.crack(w / 2, h / 2); S.shatter(7, 38, 900, () => { S.banner('SHATTERED!', w / 2, '#f59e0b', '#fde047'); X.hairOn(false); fin(X, done, 500) }) }, 980);
  };
  const warriorDive = X => done => {
    const { S, w, A, B } = X; X.restore(); X.hairOn(true); S.say('SUPER DIVE!', w / 2, -64, '#fde047', 16);
    S.blitz([A, B], 9, () => { const f = coin() ? A : B; S.crash(f, () => { S.crack(f.x, 6); S.ring(f.x, -2, '#fde047', 70, 600); S.ring(f.x, -2, '#fff', 50, 500); S.boom(f.x, -10, true); S.banner('GROUND POUND!', f.x, '#f59e0b', '#fde047'); S.later(() => { X.hairOn(false); X.restore(); done() }, 700) }) });
  };

  /* ---------- PIRATE BOUNTY ---------- */
  const bountyFist = X => done => {
    const { S, w, P, R } = X; X.restore(); S.pose(P, 'punch'); S.say('GIANT PUNCH!', w / 2, -66, '#fde047', 16); const x = R.x;
    S.later(() => { S.vlines(500); S.streak(x, -170, x, -18, '#d99a5b', 240, 12); S.spawn('hxgfist', 'left:' + (x - 26) + 'px;top:-190px', '', [{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(0,172px) scale(1.1)', offset: .55, easing: 'cubic-bezier(.6,0,1,.8)' }, { transform: 'translate(0,172px) scale(1.2)', offset: .75 }, { transform: 'translate(0,-20px) scale(1)', opacity: 0 }], 700);
      S.later(() => { S.squash(); S.flash(1); S.boom(x, -12, true); R.fl.animate([{ scale: '1 1' }, { scale: '1.7 .2', offset: .15 }, { scale: '1.7 .2', offset: .6 }, { scale: '1 1' }], { duration: 600 }); coins(S, x, -20, 10); S.banner('SMASH!', x, '#ef4444', '#fde047') }, 300) }, 250);
    fin(X, done, 1500);
  };
  const bountySling = X => done => {
    const { S, w, P, R, arm } = X; X.restore(); S.say('SLINGSHOT!', w / 2, -66, '#fde047', 16); arm(P, w + 10, -30, 420);
    S.later(() => { S.scaleX(P, 2.2, 300); S.move(P, P.x - 40, -30, 200, 'ease-out'); S.pose(P, 'dash') }, 200);
    S.later(() => { S.streak(P.x, -30, R.x, -30, '#dc2626', 160, 8); S.move(P, R.x - 14, -30, 90, 'ease-in'); S.later(() => { S.pose(P, 'kick'); S.mini(R.x - 6, -30, 40); S.boom(R.x, -30, true); S.pose(R, 'hit'); S.move(R, R.x + 60, -50, 280); S.spin(R, 720, 320); coins(S, R.x, -30, 6); S.banner('BOUNTY!', P.x, '#ef4444', '#fde047') }, 100) }, 520);
    fin(X, done, 1500);
  };

  /* ---------- MOON MAGIC ---------- */
  const magicHearts = X => done => {
    const { S, w, H, Mo, hearts } = X; X.restore(); S.vis(Mo, 1, 0); S.put(Mo, w * .72, -28); S.pose(H, 'charge'); S.say('HEART SHOWER!', w / 2, -66, '#f9a8d4', 16);
    for (let k = 0; k < 14; k++) { const d = k * 55; S.spawn('hxsr ht', 'left:' + H.x + 'px;top:-40px;--c:#f472b6;font-size:' + rnd(14, 20) + 'px', '♥', [{ transform: 'translate(0,0) scale(.4)', opacity: 1 }, { transform: 'translate(' + (Mo.x - H.x) * .5 + 'px,' + (-rnd(20, 50)) + 'px) scale(1)', opacity: 1, offset: .5 }, { transform: 'translate(' + (Mo.x - H.x) + 'px,' + rnd(-10, 10) + 'px) scale(.8)', opacity: 1 }], 360, d);
      S.later(() => { S.mini(Mo.x + rnd(-8, 8), -28 + rnd(-8, 8), 22); Mo.fl.animate([{ scale: '1 1' }, { scale: '1.2 .8', offset: .3 }, { scale: '1 1' }], { duration: 160 }) }, d + 320) }
    S.later(() => { hearts(Mo.x, -28, 10); S.boom(Mo.x, -28, false); S.vis(Mo, 0, 250); S.pose(H, 'win'); S.banner('LOVE!', H.x, '#f472b6', '#fde047') }, 1100);
    fin(X, done, 1900);
  };
  const magicTiara = X => done => {
    const { S, w, H, Mo, hearts } = X; X.restore(); S.vis(Mo, 1, 0); S.put(Mo, w * .72, -28); S.pose(H, 'punch'); S.say('MOON TIARA!', w / 2, -66, '#fde047', 16);
    const dx = Mo.x - H.x, dy = -28 + 30;
    S.later(() => { S.spawn('hxtiara', 'left:' + (H.x + 10) + 'px;top:-40px', '', [{ transform: 'translate(0,0) rotate(0deg)' }, { transform: 'translate(' + (dx - 10) + 'px,' + (dy - 30) + 'px) rotate(720deg)', offset: .4 }, { transform: 'translate(' + (dx * .6) + 'px,-26px) rotate(1080deg)', offset: .7 }, { transform: 'translate(0,0) rotate(1440deg)' }], 900);
      S.streak(H.x, -40, Mo.x, -28, '#fde047', 200, 5);
      S.later(() => { S.mini(Mo.x - 6, -28, 36); S.flash(.6); S.jolt(1.5); Mo.fl.animate([{ scale: '1 1' }, { scale: '1.3 .7', offset: .3 }, { scale: '1 1' }], { duration: 200 }) }, 330);
      S.later(() => { S.mini(Mo.x - 10, -34, 34); S.flash(.6); hearts(Mo.x, -28, 4) }, 620);
      S.later(() => { S.boom(Mo.x, -28, false); hearts(Mo.x, -28, 8); S.vis(Mo, 0, 250); S.pose(H, 'win'); S.banner('PURIFIED!', H.x, '#fde047', '#f472b6') }, 820) }, 250);
    fin(X, done, 1700);
  };

  /* ---------- MECHA ---------- */
  const mechaDrones = X => done => {
    const { S, w, Ro, Ka } = X; X.restore(); S.vis(Ka, 1, 0); S.put(Ka, w * .78, -30); S.say('DRONE SWARM!', w / 2, -66, '#67e8f9', 16); const els = [];
    for (let k = 0; k < 6; k++) { const fr = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU; fr.push({ transform: 'translate(' + (Ka.x + Math.cos(a) * 36) + 'px,' + (-30 + Math.sin(a) * 18) + 'px)', offset: i / 8 }) }
      const e = mk('hxdrone', 'left:0;top:0', '', S.c.root); els.push(e); e.animate(fr, { duration: 480 * .75, iterations: 3, delay: -(k / 6) * 480 * .75, easing: 'linear', fill: 'both' }) }
    for (let k = 0; k < 6; k++) S.later(() => { const e = els[k]; if (e) e.remove(); S.streak(Ka.x + rnd(-36, 36), -30 + rnd(-18, 18), Ka.x, -30, '#67e8f9', 120, 3); S.boom(Ka.x + rnd(-10, 10), -30 + rnd(-8, 8), k === 5) }, 1150 + k * 90);
    S.later(() => { els.forEach(e => e.remove()); S.vis(Ka, 0, 200); S.banner('SWARM!', Ka.x, '#3b82f6', '#fde047') }, 1750);
    fin(X, done, 2400);
  };
  const mechaForm = X => done => {
    const { S, w, h, Ro } = X; X.hide(); S.put(Ro, w * .2, -30); S.say('TRANSFORM!', w / 2, -66, '#67e8f9', 17);
    for (let k = 0; k < 8; k++) { const sx = rnd(-30, w + 30), sy = rnd(-130, -80), cols = ['#3b82f6', '#e5e7eb', '#ef4444', '#fde047']; S.spawn('hxbolt', 'left:' + sx + 'px;top:' + sy + 'px;background:' + cols[k % 4], '', [{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + (Ro.x - sx) + 'px,' + (-30 - sy) + 'px) rotate(' + rnd(-360, 360) + 'deg)', opacity: 1 }], 380, k * 40) }
    S.later(() => { S.flash(1); S.vis(Ro, 1, 0); Ro.fl.animate([{ scale: '.3 .3' }, { scale: '1.4 1.4', offset: .5 }, { scale: '1 1' }], { duration: 300 }); S.ring(Ro.x, -30, '#67e8f9', 60, 500); S.say('MECHA READY!', w * .4, -62, '#fde047', 15) }, 520);
    S.later(() => { S.say('BOOST!', w / 2, -64, '#fb923c', 17); S.streak(Ro.x, -30, w + 20, -30, '#fb923c', 240, 10); S.move(Ro, w * .9, -30, 120, 'ease-in'); S.later(() => { S.boom(w * .95, -30, true); S.vlines(300); S.banner('BOOM!', w * .8, '#3b82f6', '#fde047') }, 130) }, 1000);
    fin(X, done, 1900);
  };

  /* ---------- SOUL SLASH ---------- */
  const slashEye = X => done => {                                                   // eye peers -> flashes -> cut -> shaking slice -> the button slides into two
    const { S, w, h } = X; X.hide(); const ang = (coin() ? 1 : -1) * rnd(.35, .8), sz = Math.min(120, Math.max(86, w * .3)), eye = S.eye(w / 2, -56, sz), cx = w / 2, cy = h / 2, L = w * .9;
    eye.fl.animate([{ scale: '1 .05' }, { scale: '1 1' }], { duration: 160, easing: 'ease-out', fill: 'forwards' }); eye.el.style.opacity = 1; eye.fl.style.opacity = 1;
    const look = (dx, t) => S.later(() => { try { eye.iris.animate([{ transform: 'translateX(' + dx + 'px)' }], { duration: 90, fill: 'forwards' }) } catch (e) { } }, t); look(-11, 150); look(11, 300); look(0, 430);
    S.later(() => { S.flash(.5); S.vlines(300) }, 430);
    S.later(() => { S.freeze(170, .95); S.flash(1); try { eye.el.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(5)' }, { filter: 'brightness(1)' }], { duration: 200 }) } catch (e) { } }, 560);   // the flash
    S.later(() => { S.streak(cx - Math.cos(ang) * L, cy - Math.sin(ang) * L, cx + Math.cos(ang) * L, cy + Math.sin(ang) * L, '#fff', 300, 10); S.streak(cx - Math.cos(ang) * L, cy - Math.sin(ang) * L, cx + Math.cos(ang) * L, cy + Math.sin(ang) * L, '#111', 260, 4); S.streak(cx - 60, -76, cx + 60, -36, '#fff', 220, 7); S.say('ZAN!', w / 2, -86, '#fff', 20);
      for (let k = 0; k < 7; k++) S.later(() => S.jolt(2.5 + (k % 2)), k * 45); }, 720);                                 // the shaking slice
    S.later(() => { eye.fl.animate([{ scale: '1 1' }, { scale: '1 .05' }], { duration: 200, fill: 'forwards' }); for (let i = 0; i < 9; i++) { const a2 = rnd(0, TAU); S.spawn('hxpetal', 'left:' + cx + 'px;top:' + cy + 'px', '', [{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + Math.cos(a2) * rnd(30, 90) + 'px,' + Math.sin(a2) * rnd(20, 50) + 'px) rotate(' + rnd(-400, 400) + 'deg)', opacity: 0 }], rnd(500, 900)) }
      S.split(ang, Math.max(14, h * .45), 1000, () => { eye.el.remove(); S.banner('CUT IN TWO!', w / 2, '#111', '#fff'); fin(X, done, 700) }) }, 1100);
  };
  const slashRain = X => done => {
    const { S, w, h } = X; X.hide(); S.say('RAIN OF CUTS!', w / 2, -66, '#fff', 16);
    for (let k = 0; k < 8; k++) S.later(() => { const a = rnd(-1.2, 1.2) + (k % 2 ? 0 : Math.PI), cx = w / 2 + rnd(-w * .3, w * .3), cy = h / 2 + rnd(-6, 6), L = w * .6, x0 = cx - Math.cos(a) * L / 2, y0 = cy - Math.sin(a) * L / 2, x1 = cx + Math.cos(a) * L / 2, y1 = cy + Math.sin(a) * L / 2; S.streak(x0, y0, x1, y1, '#fff', 200, 7); S.streak(x0, y0, x1, y1, '#111', 170, 3); S.flash(.9); S.jolt(2) }, k * 85);
    S.later(() => { S.freeze(200, .95); S.say('ZAN ZAN ZAN!', w / 2, -66, '#fff', 20); S.shatter(7, 34, 900, () => { S.banner('SHREDDED!', w / 2, '#111', '#fff'); fin(X, done, 500) }) }, 780);
  };

  /* ---------- BREATHING BLADE ---------- */
  const checkerThunder = X => done => {
    const { S, w, Hr, De } = X; X.restore(); S.vis(De, 1, 0); S.put(De, w * .74, -30); S.poof(De.x, -26, 5); Hr.wp.col = '#fde047'; S.say('THUNDER FORM!', w / 2, -66, '#fde047', 16);
    for (let k = 0; k < 6; k++) S.later(() => { const nx = De.x + (k % 2 ? 1 : -1) * rnd(30, 50), ny = -30 + rnd(-16, 16); S.pose(Hr, 'dash'); S.streak(Hr.x, Hr.y, nx, ny, '#fde047', 130, 6); S.streak(Hr.x, Hr.y, nx, ny, '#fff', 100, 2); S.move(Hr, nx, ny, 50, 'linear'); S.mini(De.x + rnd(-8, 8), -30 + rnd(-8, 8), 24); S.flash(.5) }, 350 + k * 110);
    S.later(() => { S.pose(Hr, 'punch'); S.freeze(160, .9); S.streak(De.x - 44, -30, De.x + 44, -30, '#fde047', 200, 9); S.boom(De.x, -30, true); S.vis(De, 0, 250); S.banner('FLASH!', Hr.x, '#14803c', '#fde047') }, 1100);
    fin(X, done, 1800);
  };
  const checkerMoon = X => done => {
    const { S, w, Hr, De } = X; X.restore(); S.vis(De, 1, 0); S.put(De, w * .74, -30); S.poof(De.x, -26, 5); Hr.wp.col = '#e0f2fe'; S.say('MOON FORM!', w / 2, -66, '#e0f2fe', 16); S.pose(Hr, 'punch');
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; S.spawn('hxcres', 'left:' + (De.x - 10) + 'px;top:-40px', '', [{ transform: 'rotate(' + a + 'rad) translateX(8px) scale(.3)', opacity: 0 }, { transform: 'rotate(' + (a + 1.4) + 'rad) translateX(32px) scale(1)', opacity: 1, offset: .4 }, { transform: 'rotate(' + (a + 3) + 'rad) translateX(54px) scale(1.2)', opacity: 0 }], 700, 250 + k * 30); S.later(() => { S.mini(De.x + rnd(-14, 14), -30 + rnd(-12, 12), 22); S.flash(.35) }, 420 + k * 55) }
    S.later(() => { S.freeze(150, .9); S.boom(De.x, -30, true); S.vis(De, 0, 250); S.pose(Hr, 'win'); S.banner('MOON SLAYED!', Hr.x, '#0ea5e9', '#e0f2fe') }, 1000);
    fin(X, done, 1800);
  };

  /* ---------- RPG WINDOW ---------- */
  const isekaiMeteor = X => done => {
    const { S, w, h, Hr } = X; X.restore(); S.vis(X.Sm, 0, 0); S.pose(Hr, 'charge'); S.say('EXPLOSION MAGIC!', w / 2, -66, '#c084fc', 16); S.ring(Hr.x, -50, '#c084fc', 44, 800); S.ring(Hr.x, -50, '#fff', 30, 600);
    for (let k = 0; k < 6; k++) { const x1 = rnd(w * .1, w * .9), y1 = rnd(-6, h * .6), x0 = x1 + 70; S.spawn('hxcall', 'left:0;top:0;font-size:22px', '☄️', [{ transform: 'translate(' + x0 + 'px,-150px)', opacity: 1 }, { transform: 'translate(' + (x1 - 11) + 'px,' + (y1 - 11) + 'px)', opacity: 1, offset: .88 }, { transform: 'translate(' + (x1 - 11) + 'px,' + (y1 - 11) + 'px)', opacity: 0 }], 340, 250 + k * 110);
      S.later(() => { S.streak(x0, -150, x1, y1, '#fb923c', 160, 5); S.boom(x1, y1, k === 5) }, 250 + k * 110 + 300) }
    S.later(() => { S.freeze(200, .9); S.shatter(6, 30, 900, () => { S.pose(Hr, 'hit'); S.dizzy(Hr); S.banner('MANA 0...', w / 2, '#7c3aed', '#fde047'); fin(X, done, 700) }) }, 1250);
  };
  const isekaiMimic = X => done => {
    const { S, w, Hr } = X; X.restore(); S.vis(X.Sm, 0, 0);
    const chest = S.mk(SVG('0 0 36 30', '<rect x="3" y="12" width="30" height="16" rx="2" fill="#a16207" stroke="#111" stroke-width="2.4"/><path d="M3 14 Q18 -2 33 14Z" fill="#ca8a04" stroke="#111" stroke-width="2.4" stroke-linejoin="round"/><rect x="15" y="14" width="6" height="8" fill="#fde047" stroke="#111" stroke-width="1.6"/>', 36, 30), w * .72, -20, 18, 15, '', 0);
    const mimic = S.mk(SVG('0 0 36 34', '<path d="M3 16 Q18 -4 33 16 L33 20 L3 20Z" fill="#ca8a04" stroke="#111" stroke-width="2.4" stroke-linejoin="round"/><path d="M3 20 L33 20 L33 31 Q18 36 3 31Z" fill="#7f1d1d" stroke="#111" stroke-width="2.4" stroke-linejoin="round"/><path d="M5 20 L9 27 L13 20 L17 27 L21 20 L25 27 L29 20 L31 24" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="11" r="2.6" fill="#fde047" stroke="#111" stroke-width="1.2"/><circle cx="24" cy="11" r="2.6" fill="#fde047" stroke="#111" stroke-width="1.2"/><path d="M14 31 Q18 36 22 31" fill="#f472b6" stroke="#111" stroke-width="1.4"/>', 36, 34), w * .72, -20, 18, 17, '', 0);
    S.put(chest, w * .72, -20); S.put(mimic, w * .72, -20); S.vis(chest, 1, 0); S.say('TREASURE CHEST!', w / 2, -62, '#fde047', 15); S.pose(Hr, 'dash'); S.streak(Hr.x, Hr.y, chest.x - 22, -28, '#e2e8f0', 130, 4); S.move(Hr, chest.x - 28, -28, 120, 'ease-out');
    S.later(() => { S.flash(.5); S.spawn('hxpil', 'left:' + (chest.x - 12) + 'px;top:-70px;height:60px', '', [{ transform: 'scaleY(0)', opacity: 1 }, { transform: 'scaleY(1)', opacity: .9, offset: .3 }, { transform: 'scaleY(1)', opacity: 0 }], 500); coins(S, chest.x, -26, 6) }, 330);
    S.later(() => { S.vis(chest, 0, 0); S.vis(mimic, 1, 0); mimic.fl.animate([{ scale: '1 1' }, { scale: '1.5 1.5', offset: .25 }, { scale: '1.2 1.2' }], { duration: 300, fill: 'forwards' }); S.say('MIMIC!!', chest.x, -60, '#ef4444', 18); S.flash(.9); S.jolt(2); S.pose(Hr, 'hit'); S.move(Hr, Hr.x - 40, -30, 200); S.spin(Hr, -360, 260) }, 800);
    S.later(() => { S.pose(Hr, 'dash'); S.streak(Hr.x, -30, mimic.x - 20, -26, '#fff', 120, 5); S.move(Hr, mimic.x - 30, -28, 90, 'ease-out'); S.later(() => { S.say('FIRE SLASH!', w / 2, -66, '#fb923c', 17); S.freeze(160, .9); S.streak(mimic.x - 36, -46, mimic.x + 36, -10, '#fb923c', 220, 9); S.boom(mimic.x, -22, true); S.vis(mimic, 0, 200); coins(S, mimic.x, -22, 10); S.pose(Hr, 'win'); S.banner('LOOT!', Hr.x, '#fde047', '#3b82f6') }, 100) }, 1350);
    S.later(() => { chest.el.remove(); mimic.el.remove() }, 2300); fin(X, done, 2200);
  };

  /* ---------- registry ---------- */
  const A = window.FXACTS;
  A.ninja = [orbitAct({ say: 'CHAKRA FLOW!', cols: ['#f97316', '#8b5cf6'], words: ['ORANGE WINS!', 'PURPLE WINS!'] }), ninjaStorm, ninjaSeal];
  A.warrior = [orbitAct({ say: 'SUPERSONIC!', cols: ['#ef4444', '#38bdf8'], words: ['RED WINS!', 'BLUE WINS!'] }), warriorBarrage, warriorDive];
  A.bounty = [orbitAct({ say: 'HIGH SEAS!', cols: ['#ef4444', '#1e90ff'], words: ['PIRATE WINS!', 'RIVAL WINS!'] }), bountyFist, bountySling];
  A.magical = [orbitAct({ say: 'STAR LIGHT!', cols: ['#f472b6', '#a78bfa'], words: ['SPARKLE!', 'SHADOW!'] }), magicHearts, magicTiara];
  A.mecha = [orbitAct({ say: 'DOGFIGHT!', cols: ['#22d3ee', '#a78bfa'], words: ['ROBOT WINS!', 'KAIJU WINS!'] }), mechaDrones, mechaForm];
  A.slash = [slashEye, orbitAct({ say: 'BLADES OF LIGHT!', cols: ['#ffffff', '#ef4444'], words: ['WHITE BLADE!', 'RED BLADE!'] }), slashRain];
  A.checker = [orbitAct({ say: 'BREATHING!', cols: ['#34d399', '#ef4444'], words: ['SLAYER WINS!', 'DEMON WINS!'] }), checkerThunder, checkerMoon];
  A.isekai = [orbitAct({ say: 'MANA CLASH!', cols: ['#60a5fa', '#4ade80'], words: ['HERO WINS!', 'SLIME WINS!'] }), isekaiMeteor, isekaiMimic];
})();
