# PDF Exam Maker (Reviewer Quiz)

Turn PDFs / JSON of exam questions into practice quizzes, mock exams, flashcards, a solutions notebook, and
real-time multiplayer. Runs as a website (GitHub Pages), an installable PWA, and an offline Android app (Capacitor).

## Folder layout

```
docs/                    ← the whole app (GitHub Pages root AND Capacitor webDir)
├─ index.html            page shell only
├─ manifest.json         PWA manifest
├─ sw.js                 service worker (bump CACHE whenever files change)
├─ css/   app.css · workarea.css
├─ js/    config.js → workarea.js → app.js      (load order matters)
├─ data/                 starter question sets
├─ icons/                app icons
└─ game_questions_x7k2.json   (kept where it was, in case you link to it directly)
.github/workflows/build-apk.yml   offline APK build (Actions → Run workflow, or push a v* tag)
```

```
npm run serve     # http://localhost:8080
npm run check     # syntax-check every script (also runs in the APK workflow)
```

## To-Do and study scheduler

Open it from the **✅ To-Do** tab (or the card on Home). Tasks live in `localStorage` (`rq_todo2:<user>`), work fully offline, and are
included in Settings → Backup.

**Smart quick-add**: type one line, watch the chips build as you type:

| You type | Becomes |
| --- | --- |
| `tomorrow` · `friday` · `next mon` · `mar 3` · `2/14` · `2026-03-15` · `on the 15th` · `in 3 days` | the date |
| `at 2pm` · `14:30` · `noon` · `tonight` · `6-7pm` (sets duration too) · `in 2 hours` | the start time (time-blocking) |
| `for 90m` · `for 1h30m` · `45 min` | the duration (default 30 / 60 min, set in the ⚙ panel) |
| `#MELE` | a tag |
| `!urgent` `!high` `!medium` `!low` (or `!1`–`!4`, 1 = urgent) | priority |
| `every monday` · `daily` · `every 2 weeks` · `every weekday` · `every mon, wed` | recurrence |
| `remind 30m` · `@10m` | alert before the start |

Views: **Today** (overdue + today, with a progress ring and the time you have blocked), **Upcoming**, **Matrix** (Eisenhower 2×2: urgent =
Urgent priority or due within a day; important = High / Urgent; override with ⋯), **Backlog** (undated), **Done**. Tap ▾ on a task for subtasks
(a progress bar fills automatically) and actions. Completing a recurring task rolls it to its next date.

### Calendar tab

The **Calendar** tab (To-Do → Calendar) is a month grid built from your tasks. Anything with a date shows up on it automatically, whether you add
it from quick-add, the ＋ editor, or the "Add to the calendar" box under the grid (date · optional time · reason). Tap a day to see its tasks;
recurring tasks appear on every repeat date. Priority sets the colour. Nothing is written to the phone's own calendar any more (the old
auto-sync / .ics buttons were removed; `calendarSync.js` is still used for date and repeat maths).

## Library folders

Quizzes group into folder cards (colour badge, quiz / question counts, overall progress) that collapse with an animation and remember
their state. Group by folder, subject or nothing with the segmented control; filter by status; *Select & organise* moves several
quizzes to a folder (the picker shows how many quizzes each folder holds).

## Modes

| Mode | Needs Firebase? | What it does |
| --- | --- | --- |
| Quiz / exam / flashcards / notebook | no | Works fully offline (`LDB` fallback, IndexedDB notebook) |
| ⚔ Battle | yes | 1v1 score race |
| 👹 Boss fight | yes | Co-op, partners split the questions |
| 🤝 Solve together | yes | Both on the **same** question, see each other's picks and presence, draw on one shared paper |
| 🔗 Shared notebook | yes | Publish notebook entries, view the group's, save a copy, export to PDF |

Multiplayer is hidden (and guarded) when `USE_FB` is false: offline mode and the Android app.

## Firestore rules you must add

Solve together and the shared notebook use two paths your existing rules may not cover. Merge these into your
rules, using the same "allowed user" test you already use for `battles` and `sets`:

```
match /battles/{id}/ink/{doc} {
  allow read, write: if request.auth != null;          // ← swap in your allowed-list check
}
match /shared_notebook/{doc} {
  allow read:   if request.auth != null;
  allow create, update: if request.auth != null && request.resource.data.uid == request.auth.uid;
  allow delete: if request.auth != null && resource.data.uid == request.auth.uid;
}
```

If they are missing the app keeps working: you get a toast ("Shared drawing is blocked…") or a message on the
Shared tab instead of a broken screen. Ink is stored as a JSON string per user per question
(`battles/{id}/ink/{K}~{uid}`, plus a small `…~live` doc for the stroke being drawn); writes are debounced
(350 ms) and live updates throttled (~4/s) to stay inside the free quota.

## Firebase usage budget

Measured with a read/write-counting mock (40 stale battles, 30 shared notes, 20 formulas, 3 other users on the server):

| Scenario | Before (v35) | Now (v36) |
| --- | --- | --- |
| App launch, reads | 68 | ~8 |
| 20 quiz answers, writes (and reads by *each other* user) | 21 (+21) | ≤ 1 per 30 s, flushed when you leave |
| Solve together, 33 pen strokes, writes (and partner reads) | 72 (+72) | ~15 (+15) |
| Solve together heartbeat, per user-hour | 240 writes | ≤ 90, none from a hidden or idle tab |

What changed:

* **Results doc** (your whole progress + history, re-read by every signed-in user on each change): writes are coalesced to one
  per 30 s, skipped if nothing changed, and flushed immediately on important actions, when the tab is hidden, or on close.
  Unsaved local progress is never overwritten by an incoming snapshot.
* **Battles**: only the last 24 h are queried (`where ts >`), falling back to the full collection if the query is refused.
* **Formulas** load only when the formula sheet is opened. **Shared notebook** loads only while its tab is open, newest 20 first
  ("Load older entries"), images are capped at ~250 KB, and "Shared" badges come from local storage instead of a listener.
* **Solve together**: no live strokes unless a partner is online and the stroke lasts > 0.5 s; live updates every 0.6 s;
  finished ink is batched (1.5 s with a partner, 10 s alone) and identical payloads are skipped; nothing is written from a
  hidden tab or after 10 minutes without interaction. Stale rooms are never read, and a closed tab's leftover live stroke is ignored.
* Queries are single-field (`ts`), so **no composite index** is needed. Old battle / ink docs are never read but still occupy
  storage; delete them from the console now and then if you want.

## Export for the Roblox game

Settings → **Roblox game** → *Copy JSON* / *Download file* writes `game_questions_x7k2.json`:
`{ "title": "Game questions", "questions": [ { "q", "c":[4 choices], "a":"A–D", "e", "s" } ] }`.
It collects every question with an answer key and four choices from all your sets, skipping incomplete questions and
duplicates, and tells you how many were skipped. The file re-imports through *Upload JSON*.

## Work area: infinite paper and motion

* **Full screen is an endless canvas.** The grid extends in every direction and you can draw anywhere, including left of and
  above the starting page. Zooming out (down to 5 %) reveals more room, not just a smaller page. `0` (or *Fit*) frames everything you have drawn.
* **The inline pad and the exported picture grow to hold every stroke** (the inline pad is capped to a sensible width; full screen always shows all of it).
* **Off-screen strokes are skipped** when redrawing, so a huge sprawling drawing stays fast.
* **Everything eases instead of snapping:** zoom buttons / `+` `−` / mouse-wheel zoom, *Fit*, a pan-release glide, a freehand stroke
  morphing into the clean shape when you hold to snap, and fade-in / fade-out of full screen, popovers and the toolbar.
  `prefers-reduced-motion` turns the animations off.

## Work area cheat-sheet

| Action | How |
| --- | --- |
| Pens | 🖋 fountain · 🖊 ballpoint · ✏️ pencil · ┅ dashed (`P` cycles). Dashed pen snaps to dashed shapes |
| Undo / Redo | `Ctrl+Z` / `Ctrl+Y` or `Ctrl+Shift+Z` |
| Temporary eraser · colours · size · full screen | hold `E` · `1`–`4` · `[` `]` · `F` |
| Zoom in / out · fit all | `+` / `−` · `0` |
| Pan | `Space` + drag (full screen) |
| Previous / next question | `Alt+←` / `Alt+→` |
| Straight line | `Shift` + drag |
| Snap to shape | draw a circle, line, arrow, triangle or box and hold still 0.4 s |
| Lasso | ✂, drag to move · corner to resize (`Shift` = free) · `Alt`+drag copy · `Del` delete |

Ink is saved per question in `localStorage` (`rq_ink2:<user>:<question key>`).

## iPad / WebKit performance notes

Things that made Safari drop frames, and what replaced them:

* **Backdrop blur over the live canvas** (`backdrop-filter` on the pill, question card, Prev/Next, bottom nav) is
  re-rendered by Safari every frame: removed in the work area; a near-opaque tint looks the same.
* **Ambient animation layer** (`.amb`) keeps compositing behind the page: hidden while the work area is open.
* **Canvas loop**: paper + all finished ink are cached in one layer; each frame only repaints the dirty rectangle
  around the stroke being drawn. Pen-up draws just the new stroke instead of redrawing the whole page, layout
  rects are cached per touch, and Pencil prediction (`getPredictedEvents`) shortens perceived lag.
* **Pan / zoom**: the cached page is re-projected while you move (no per-frame stroke redraw), then re-rendered sharp once you stop.
* **Fonts**: the Google Font stylesheets no longer block first paint.
* **Big imports**: previews render 40 questions at a time ("Show more"); quiz shuffles are memoised.

## Android (offline APK)

Run **Actions → Build Offline Android APK** (or push a `v*` tag), then download `reviewer-quiz-offline-apk`.
The workflow installs deps, syntax-checks, bundles KaTeX locally, syncs Capacitor and runs `assembleDebug`.
Locally: `npm install && npx cap add android && npm run sync`.


## Storage & data use (v43)

- **Settings → Storage** shows how much the app keeps on the device (handwriting, notebook, offline copy), lists handwriting per set with a Clear button, and has a "Protect my data" button that asks the browser not to auto-clean it.
- Handwriting is thinned before it is saved or shared (nearly-duplicate points are dropped), and writes to storage are batched.
- The service worker keeps the Firebase SDK, fonts, KaTeX and pdf.js in a separate cache (`rq-ext-v1`) and serves them from it, so they are downloaded once instead of on every launch.
- The Firestore offline cache is capped at 20 MB. Your own progress saving no longer redraws the screen.

## Look & feel (v44)

A design layer at the end of `docs/css/app.css` gives the app a softer, glassy look: floating pill navigation, layered shadows, springy button presses, staggered screen entrance, a sparkly home card and a cute loader. It is built from the theme variables, so every theme, custom colour and dark mode keeps working. Delete the block under "v44 design layer" to go back to the old look.

## Header & Gradients option (v45)

The home header now has an avatar, a time-of-day greeting, a level ring with XP-to-next, and four stat tiles. **Settings → ✨ Gradients** switches every gradient (header, buttons, progress bars, nav highlight, background glow) to flat accent colours; theme backgrounds are not affected.

## Background music (v46)

Tap 🎵 in the home header, or open **Settings → Background music**. Add tracks in two ways:

- **Files:** drop audio files into `docs/music/` and list them in `docs/music/playlist.json` (see `docs/music/README.txt`). The included `soft-pad-sample.mp3` is a placeholder: delete it and its playlist line.
- **Links:** paste a direct link to an .mp3 / .ogg / .m4a in Settings. YouTube / Spotify page links cannot be played (they are not audio files).

Music is streamed only while it plays and is never copied into the offline cache, so it costs no extra storage. Volume, shuffle and "start by itself" are remembered.


## Store 2.0 and floating books (v47)

- **Store** (`js/shop.js`, `css/shop.css`): wallet header with level bar, tabs (Themes · Fonts · Effects · Buttons · Boost · Badges), All / Owned / Locked filter, and cards grouped into Free / Premium (Effects split into *On every answer* and *Backgrounds*). Tap any card and a **floating live preview** rises above the nav: a mini quiz in that theme, a font sample, the button style on every state, or a **Try it** button that plays the effect. Buy / Equip / Turn on lives in the panel.
- **Button styles**: 4 free (Classic, Flat, Glass, Outline) and 10 premium (Pill, Sketch, Brutal, 3D keys, Soft clay, Candy, Jelly, Neon, Holo, Gold). Inside the Store the page uses the base look so every preview is shown un-mixed.
- **New effects**: Hearts, Lightning (wrong answers), Bounce, Sparkle trail, Fireflies and Leaves backgrounds. They appear in Settings → Effects automatically.
- **Folders are now floating 3D books** that bob and rotate (pure CSS, transform-only). The cover shows the folder's first letter, colour comes from the folder name, an open folder gets a soft glow. `prefers-reduced-motion` freezes them.
- Remove v47: delete `shop.js` / `shop.css` and their `<link>` / `<script>` / `SHELL` lines, and restore the old `store()` and folder badge markup.

- **Mythic buttons**: Dragon 🐉, Phoenix 🔥, Unicorn 🦄, Mermaid 🐚, Thunder ⚡ (each with an animated emoji on the button). **Folder books restyle themselves to the equipped button style** (every style has a matching book cover); the Store preview shows the book too.


## Store clean-up, dragon and shaped buttons (v48)

- **One place to equip.** Settings no longer repeats themes, fonts, per-effect switches or button styles. It has an *Open Store* card, the master *All effects on/off* switch, your own custom background / accent colour, text size, button size and the layout toggles. Everything you equip is chosen in the Store.
- **New effects** (Store → Effects): 🐉 **Dragon** (a serpent dragon slithers across the screen breathing fire on every correct answer, drawn on one canvas that removes itself), 🚀 Rocket, ☄️ Comets, 🎈 Balloons, 👻 Ghost (wrong answers), 🏮 Lanterns (background). All respect *reduce motion* (a small burst instead).
- **10 new button styles with their own shapes** (Store → Buttons): Hexagon, Ticket, Arrow, Slant, Sci-fi, Octagon, Ribbon, Blob, Leaf, Retro pixel. The A/B/C/D badge takes the same shape.
- Service worker cache is now `rq-v48`.

## v49 changes

* **Writing pad:** the inline pad now grows when you write past its bottom edge (it compared a stale height). The pad also recovers if a
  pointer-up is lost (mouse released outside the window, iOS system gesture, tab switch): before, it could stay "busy" and ignore every
  later stroke, or turn the next stroke into a pinch. The sparkle trail is paused in full screen and while drawing.
* **Full screen:** no more empty pill above the question.
* **Hover:** tile emojis no longer fly away (they now pivot on themselves, only on devices that can hover).
* **Store:** compact 3-column grid, slimmer wallet/tabs, much larger live preview.
* **Mythic buttons have their own shapes:** Dragon (fanged plate), Phoenix (flame top), Unicorn (scalloped), Mermaid (fish tail), Thunder (lightning cut).
* **10 new button styles:** Lava, Frost, Galaxy, Glitch, Sakura, Circuit, Rainbow, Wood, Comic pop, Aqua (add more in `SHOP_BS` + `css/shop.css`).
* **12 new themes:** Sakura, Nord, Dracula, Solarized, Desert, Bubblegum, Cherry, Nebula, Arctic, Jungle, Royal, Deep sea (`TH` + `STORE` in `app.js`).

### v49 – performance, storage and data separation

* **Pad canvas size is capped** (3200 world units tall, 6 M pixels per layer). Since the pad now grows as you write, an unbounded canvas could exceed the iOS canvas limit and go blank.
* **Ink is never dropped silently:** a failed save (storage full) is retried with coarser point thinning, then kept in memory and retried every 20 s.
* **Memory:** only the 12 most recent questions' ink and undo history stay in RAM (it reloads from storage on demand); the question cache drops the old copy when a set is edited; the Notebook reuses one IndexedDB connection instead of opening a new one on every call.
* **Fewer renders:** snapshot listeners that fire together now cause one render (`draw()` is coalesced); off-screen library rows use `content-visibility`; decorative animations pause while you write.
* **Service worker:** the font/library cache is trimmed to 250 files.
* **Accounts on one device no longer share:** the in-progress board exam (`rq_bx:<uid>`), library layout (`rq_org:<uid>`), a paid theme/font equipped by another account, and in-memory ink / undo / partner ink (cleared on sign-out). The old shared `rq_bx` moves to the first account that signs in.
* A warning appears when the cloud progress document nears the 1 MB Firestore limit.

### v49 – 25 new effects (Store → Effects)

Right answers: Magic portal, Shockwave, Petal gust, Aquarium, Butterflies, UFO, Paint splash, Party cannons.
Wrong answers: Rain cloud, Glitch, Bonk, Tumbleweed.
Finger trails: Fire, Bubble, Heart, Paw prints.
Backgrounds: Rain, Autumn leaves, Deep sea, Planets, Clouds, Music notes, Digital rain, Floating hearts, Fish tank.


## v50 – more creative effects, button emotions, text outline, mobile fix

**New effects (Store → Effects, `js/fx.js` + `css/fx.css`)**
Right answers: 🛸 **UFO abduction** (a UFO hovers, sucks every button up its beam, overloads, explodes, and all the buttons fly back), 🦅 **Phoenix flight** (flapping flaming phoenix, ring of fire), 🐲 **Dragon roar** (giant head rises, throbs, glares, roars fire, shakes the screen), 💨 **Dust snap**, 🛰️ **Zero gravity**, 🕺 **Disco party**, 🏺 **Golden cracks**, 🎅 **Santa drop**.
Wrong answers: 🕳️ **Black hole** (swallows the tapped button and spits it back dizzy), ☄️ **Meteor crash**.
Backgrounds: 🦇 Bats, 🛸 UFOs.

**Button emotions (`js/fxhover.js`)**: hover (mouse) or press (touch) a Dragon, Phoenix, Unicorn, Mermaid, Thunder, Lava, Frost, Galaxy or Glitch button and it reacts. Dragon throbs while slit eyes glare at your cursor; Phoenix flames and wings go wild; Thunder shakes with lightning; and so on. Only one button reacts at a time.

**Client only.** Nothing touches the network, Firebase or saved progress. Animations use transform/opacity, one takeover effect and one canvas effect at a time, nothing plays while the tab is hidden, weak phones get ~half the particles, and a tap anywhere ends a button takeover instantly.

**Text outline** (Settings → Text outline, on by default): a thin dark + light halo so text never disappears into a similar colour.

**iPhone / mobile fix.** Effects were silently turning into a tiny emoji burst whenever the phone had *Reduce Motion* on (common on iPhones). Effects now play regardless; Settings → Effects has *Follow my phone's Reduce Motion setting* if you want the old behaviour. Also: the hover reaction no longer animates the whole button on old iOS that lacks `pseudoElement` support.

Remove v50: delete `js/fx.js`, `js/fxhover.js`, `css/fx.css` and their `<script>`/`<link>`/SHELL lines. Service worker cache is `rq-v50`.

## v51 – crest buttons, comic effects, rebuilt classic effects

**Crest buttons (Store → Buttons)**: ornate gold/steel/copper/rose/lavender frames with a little head that moves inside, like the reference sets. 🐉 Dragon, 🦁 Lion, 🐺 Wolf, 🦊 Fox and the girly set 🐱 Kitty, 🐰 Bunny, 🦋 Butterfly, 🦄 Unicorn. Heads bob and blink (butterfly wings flutter), wake up when hovered or pressed, and long lists stay light because only the first 10 buttons animate. Art is generated: edit `scripts/gen-crest.py`, run `python3 scripts/gen-crest.py` → `docs/css/crest.css`.

**Comic**: the Comic pop button now reacts with comic impact frames (colour-flip flash, speed lines, POW!/BAM! starbursts). New comic effects: 💥 Comic POW! (impact frame + starburst where you tap), 🖼️ Comic panels, 💬 Speech bubble, 💢 Comic WHOMP (wrong answers). `js/fxcomic.js`.

**Rebuilt classics** (`js/fxcore.js`): confetti, fireworks, coin shower, sparkles, hearts, emoji bursts/rain, flash and the finger trail now run on ONE shared canvas with real physics (cannons + paper flutter, rockets with trails and peony/ring/willow bursts, spinning bouncing coins, twinkling stars, glossy hearts). One animation loop, capped particle count (about half on weak phones), works on light and dark themes, removes itself when finished.

**Button reactions are a premium perk**: only styles costing 240+ coins react (cheap ones don't), and the colours now match each button (the Dragon button is green/gold, so its glow and eyes are too). **Preview**: in the Store, Buttons have a *▶ Play reaction* button, Effects have *▶ Try it*.

## v52 – premium-only reactions, comic stickman fight

- **Reactions only on the coloured premium buttons** (350+ coins). Basic and cheap styles (Classic, Pill, Candy, Neon, Gold, Wood, shapes...) stay calm. The coloured styles now cost what they are worth: Sakura 380, Circuit 400, Aqua 400, Rainbow 420, Frost 420, Comic 420, Lava 440, Glitch 440, Mermaid 460, Galaxy 460, Thunder 480, Unicorn 500, Dragon 540, Phoenix 600; Crest buttons 600-720. (Already-owned styles stay owned.)
- **New reactions** for Sakura (drifting petals, blossom), Rainbow (rainbow arc, colour-cycling glow), Aqua (ripples, droplets, wobble), Circuit (data pulses, scan line).
- **Comic pop**: hover and two stickmen (red and blue headbands) float over the button and fight: dash, punch, kick, small impact frames on every hit, button jolts, and every 4th hit a BOOM! explosion. Poses swap in steps like comic frames. Client only, removed when the pointer leaves.

## v53 – comic brawl rebuilt, version label

- **Comic pop hover = a tiny stickman brawl.** The fighters are small and mostly an unreadable blur: they zip around the button at insane speed leaving manga speed-line streaks, with tiny impact frames where they clash. Every few seconds they become visible and one crashes down onto the button (squash, shockwave, SMASH!/BAM!), they trade a few quick blows, then one throws an ULTIMATE: energy beam, dragon-rise uppercut + crash back down, meteor kick, or a final head-on clash. The winner is random each round (the final clash can even be a DRAW!), with a K.O.! banner, then they respawn and go again. Client only, a handful of short-lived pieces with a hard cap, removed when the pointer leaves.
- The home-screen footer now shows the real version (it was stuck on "v49"). Service worker cache `rq-v53`.

## v54 – anime-trope comic buttons with mini-show reactions

Eight new Store buttons (original art, genre tropes only): 🥷 Shinobi scroll, ⚡ Golden warrior, 🏴‍☠️ Pirate bounty, 🌙 Moon magic, 🤖 Mecha alert, 🗡️ Soul slash, 🌊 Breathing blade, 📜 RPG window (440-520 coins). Looks: `css/anime.css` (generated by `scripts/gen-anime.py`). Registered in `js/fxanime.js`.

Hovering (or pressing) one runs a little show above the button, built on a shared stage in `js/fxshows.js` (tiny stickmen with hair/hats/swords, streaks, impact frames, explosions, attack names, random winners):
- Shinobi: smoke bomb, shadow clones, chakra orb / fire ball / substitution trick
- Golden warrior: power-up with rocks and lightning, supersonic blitz, beam struggle, cracked ground
- Pirate bounty: rubber-punch barrage, cannonball bounce-back, hat flies off
- Moon magic: monster roar, transformation ribbons, sparkle beam (the monster sometimes wins)
- Mecha alert: warning lights, missile volley, rocket punch vs tail whip, laser vs death breath
- Soul slash: stand-off, blink-and-miss cut, frozen impact frame, the cut line (sometimes a draw)
- Breathing blade: water form + flame form swirls, final form, demon dissolves (sometimes it hits back first)
- RPG window: truck-isekai gag, reincarnation circle, slime battle with damage numbers and HP bar, level up (or GAME OVER)
All pieces are capped and removed when the pointer leaves; client only. Also fixed a timing race that could leave fighters in the wrong spot after the speed-blitz (also in the Comic brawl). Home footer shows v54, cache `rq-v54`.

## v55 – multi-scene shows, light-orb fights, Soul slash split, six new effects

- **No more repetition**: every anime button now loops through several different scenes (never the same one twice in a row) and everything runs about 25% faster. `js/fxshows.js` (stage + original scenes) and `js/fxshows2.js` (extra scenes).
- **Light-orb fights**: in every show the fighters can turn into orbs of light that circle the button at insane speed (with comet tails) and clash head-on, then a final burst.
- **Soul slash**: new scene - a giant eye peers, looks around, FLASHES, a slice cuts through with shaking, and the button itself slides into two halves, glows along the cut, then rejoins. Plus a rain-of-cuts scene that shatters the button into shards and reassembles it.
- **Button-breaking finales** elsewhere: Warrior (ki barrage -> button shatters), RPG (meteor spell -> button shatters).
- **New scenes**: Shinobi (shuriken storm, seal jutsu), Warrior (ki barrage, super dive crash), Pirate (giant fist smash, slingshot), Moon magic (heart shower, moon tiara boomerang), Mecha (drone swarm, transformation), Breathing blade (thunder form, moon form), RPG window (meteor spell, mimic chest).
- **Six new Store effects** (`js/fxanimefx.js`): Katana slash, Light orbs, Mega beam, Power aura (right answers); Cursed eye, Gloom (wrong answers).
- Fixed a name clash that would have hidden the new scenes; home footer v55, cache `rq-v55`.
