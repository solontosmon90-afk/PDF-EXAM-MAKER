/* Background music.
   Tracks come from  music/playlist.json  (files you put in docs/music/ or direct audio links) plus links you paste in
   Settings. Nothing is downloaded until you press play, and only the playing track is streamed. */
const MUS = { a: null, files: [], filesLoaded: false, custom: [], i: 0, vol: .25, on: false, shuffle: false, fails: 0, armed: false };
(function () { try { const s = JSON.parse(localStorage.getItem('rq_music') || '{}'); ['custom', 'i', 'vol', 'on', 'shuffle'].forEach(k => { if (s[k] !== undefined) MUS[k] = s[k] }) } catch (e) { } })();
const musSave = () => { try { localStorage.setItem('rq_music', JSON.stringify({ custom: MUS.custom, i: MUS.i, vol: MUS.vol, on: MUS.on, shuffle: MUS.shuffle })) } catch (e) { } };
const musTracks = () => MUS.files.concat(MUS.custom);
const musPlaying = () => !!(MUS.a && !MUS.a.paused && !MUS.a.ended && !MUS.a.error);   // a failed load leaves .paused false, so check .error too
const musName = t => (t && (t.title || t.t)) || 'Track';
const musUrl = t => t && (t.src || t.u);

async function musLoadFiles() {
  if (MUS.filesLoaded) return;
  MUS.filesLoaded = true;
  try {
    const r = await fetch('music/playlist.json', { cache: 'no-cache' }); if (!r.ok) return;
    const j = await r.json();
    MUS.files = (Array.isArray(j) ? j : []).map(x => typeof x === 'string' ? { title: x.split('/').pop().replace(/\.[a-z0-9]+$/i, ''), src: x } : { title: x.title || x.name || String(x.src || x.url || '').split('/').pop(), src: x.src || x.url })
      .filter(x => x.src).map(x => ({ title: x.title, src: x.src }));
  } catch (e) { }
}
function musAudio() {
  if (MUS.a) return MUS.a;
  const a = MUS.a = new Audio(); a.preload = 'none'; a.volume = MUS.vol;
  a.addEventListener('play', musSync); a.addEventListener('pause', musSync);
  a.addEventListener('playing', () => { MUS.fails = 0; musSync() });
  a.addEventListener('ended', () => musNext(1));
  a.addEventListener('error', () => {
    const t = musTracks()[MUS.i]; MUS.fails++;
    if (typeof toast === 'function') toast('Couldn’t play “' + musName(t) + '”' + (MUS.fails < musTracks().length ? ', skipping' : ''));
    if (MUS.fails < musTracks().length) musNext(1); else { MUS.fails = 0; a.pause(); musSync() }     // every track failed: stop instead of looping forever
  });
  try {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.setActionHandler('play', () => musToggle()); navigator.mediaSession.setActionHandler('pause', () => musToggle());
      navigator.mediaSession.setActionHandler('nexttrack', () => musNext(1)); navigator.mediaSession.setActionHandler('previoustrack', () => musNext(-1));
    }
  } catch (e) { }
  return a;
}
async function musPlay(i) {
  await musLoadFiles(); const L = musTracks(); if (!L.length) { if (typeof toast === 'function') toast('No music yet: add a link in Settings or a file in docs/music'); musSync(); return }
  MUS.i = ((i % L.length) + L.length) % L.length; musSave();
  const a = musAudio(), t = L[MUS.i], u = musUrl(t);
  if (a.getAttribute('data-u') !== u) { a.src = u; a.setAttribute('data-u', u) }
  a.volume = MUS.vol;
  try { if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: musName(t), artist: 'Reviewer Quiz' }) } catch (e) { }
  try { await a.play() } catch (e) { if (e && e.name === 'NotAllowedError' && typeof toast === 'function') toast('Tap the music button to start') }
  musSync();
}
async function musToggle() {
  const a = musAudio();
  if (musPlaying()) { a.pause(); return }
  if (a.getAttribute('data-u') && !a.ended) { try { await a.play() } catch (e) { } musSync(); return }
  await musPlay(MUS.i);
}
async function musNext(d) {
  await musLoadFiles(); const n = musTracks().length; if (!n) return;
  musPlay(MUS.shuffle && n > 1 ? (MUS.i + 1 + Math.floor(Math.random() * (n - 1))) : MUS.i + (d || 1));
}
function musVol(v) { MUS.vol = Math.max(0, Math.min(1, v / 100)); if (MUS.a) MUS.a.volume = MUS.vol; musSave(); const e = document.getElementById('musvv'); if (e) e.textContent = Math.round(MUS.vol * 100) + '%' }
const musOpt = (k, v) => { MUS[k] = v; musSave(); musFill(); if (k === 'on' && v && !musPlaying()) musPlay(MUS.i) };
function musAdd() {
  const u = (document.getElementById('musu') || {}).value, t = (document.getElementById('must') || {}).value;
  let url; try { url = new URL((u || '').trim()) } catch (e) { toast('Paste a full link starting with https://'); return }
  if (!/^https?:$/.test(url.protocol)) { toast('Only http(s) links work'); return }
  if (/(^|\.)(youtube\.com|youtu\.be|spotify\.com|soundcloud\.com|music\.apple\.com|deezer\.com)$/.test(url.hostname)) { toast('That is a web page, not an audio file. Use a direct .mp3 / .ogg / .m4a link.'); return }
  if (location.protocol === 'https:' && url.protocol === 'http:') { toast('This app is on https, so the link must be https too'); return }
  MUS.custom.push({ t: (t || '').trim().slice(0, 60) || decodeURIComponent(url.pathname.split('/').pop() || url.hostname).replace(/\.[a-z0-9]+$/i, ''), u: url.href });
  musSave(); toast('Link added'); musFill(); const f = document.getElementById('musu'); if (f) f.value = '';
}
function musDel(k) { const L = musTracks(), cur = L[MUS.i]; MUS.custom.splice(k - MUS.files.length, 1); const nl = musTracks(); const j = nl.indexOf(cur); if (j >= 0) MUS.i = j; else { MUS.i = 0; if (MUS.a) { MUS.a.pause(); MUS.a.removeAttribute('src'); MUS.a.removeAttribute('data-u') } } musSave(); musFill(); musSync() }

/* the little button in the home header: shows moving bars while music plays */
const musBtn = () => `<button id="musb" class="ic mus ${musPlaying() ? 'on' : ''}" onclick="musToggle()" aria-label="${musPlaying() ? 'Pause music' : 'Play music'}">${musPlaying() ? '<i></i><i></i><i></i>' : '🎵'}</button>`;
function musSync() {
  const b = document.getElementById('musb'); if (b) b.outerHTML = musBtn();
  if (document.getElementById('mus')) musFill();
}
async function musFill() {
  const el = document.getElementById('mus'); if (!el) return;
  await musLoadFiles(); if (!document.getElementById('mus')) return;
  const L = musTracks(), cur = L[MUS.i], pl = musPlaying(), esc2 = typeof esc === 'function' ? esc : s => String(s);
  const rows = L.map((t, k) => `<div class="row mrow ${k === MUS.i ? 'cur' : ''}"><button class="b" onclick="musPlay(${k})" aria-label="Play">${k === MUS.i && pl ? '⏸' : '▶'}</button><div><b>${esc2(musName(t))}</b><small>${k < MUS.files.length ? 'in the app' : 'your link'}</small></div>${k >= MUS.files.length ? `<button class="b" onclick="musDel(${k})" aria-label="Remove">✕</button>` : ''}</div>`).join('');
  el.innerHTML = `<b>🎵 Background music</b>
<small>${L.length ? (pl ? 'Playing: ' : 'Ready: ') + esc2(musName(cur)) : 'No tracks yet. Add a link below, or put files in docs/music and list them in playlist.json.'}</small>
<div class="row"><button class="b" onclick="musNext(-1)" aria-label="Previous">⏮</button><button class="b p" onclick="musToggle()">${pl ? '⏸ Pause' : '▶ Play'}</button><button class="b" onclick="musNext(1)" aria-label="Next">⏭</button></div>
<label class="mvol"><span>🔈</span><input type="range" min="0" max="100" value="${Math.round(MUS.vol * 100)}" oninput="musVol(this.value)" aria-label="Volume"><span id="musvv">${Math.round(MUS.vol * 100)}%</span></label>
<button class="b ${MUS.on ? 'sel' : ''}" onclick="musOpt('on',${!MUS.on})">${MUS.on ? '☑' : '☐'} Start music by itself when I open the app</button>
<button class="b ${MUS.shuffle ? 'sel' : ''}" onclick="musOpt('shuffle',${!MUS.shuffle})">${MUS.shuffle ? '☑' : '☐'} Shuffle</button>
${rows ? `<div class="mlist">${rows}</div>` : ''}
<b>Add a link</b><input id="musu" placeholder="https://…/song.mp3 (direct link to an audio file)" inputmode="url" autocomplete="off"><input id="must" placeholder="Name (optional)" maxlength="60" autocomplete="off"><button class="b" onclick="musAdd()">＋ Add link</button>
<small>YouTube / Spotify links are web pages, not audio files, so they can’t be played here. Direct .mp3 / .ogg / .m4a links and files in docs/music work. Music only downloads when it plays.</small>`;
}

/* browsers only allow sound after a tap: if “start by itself” is on, begin on the first tap of the session */
(function () {
  if (!MUS.on) return;
  const go = () => { ['click', 'touchend', 'keydown'].forEach(e => removeEventListener(e, go, true)); if (!musPlaying()) musPlay(MUS.i) };
  ['click', 'touchend', 'keydown'].forEach(e => addEventListener(e, go, true));
})();
