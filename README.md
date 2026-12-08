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

### Phone calendar

| Where it runs | What happens |
| --- | --- |
| **Android / iOS app** | With *Auto-sync* on, time-blocked tasks are created, updated and deleted as real events on the device's default calendar via `@ebarooni/capacitor-calendar`. The event ids are stored on the task (`task.cal.ids`) so edits update in place and never duplicate. A recurring task becomes the next ≤ 10 events and is rolled forward on every sync. Completing or deleting a task removes its events. |
| **Browser / installed PWA** | A browser cannot write to the calendar silently. Per task: **Add via .ics** (RFC-5545 with `DTSTART/DTEND/SUMMARY/DESCRIPTION` incl. subtasks, `RRULE`, `VALARM`) or **Open in Google Calendar**. With *Auto-sync* on you get a one-tap "Add to calendar" after each scheduled task. *Export all* writes one `.ics`. |

Only tasks with a date **and** a time go on the calendar; turn on *also sync date-only tasks* for all-day events. Alerts: the calendar's own
alert is set from the task's reminder; while the app is open you also get an in-app (and, if allowed, system) notification.

### Build steps for the calendar plugin

```
npm install                       # pulls @ebarooni/capacitor-calendar (^6, matching Capacitor 6)
npx cap add android               # first time only (CI does it for you)
npx cap sync android              # registers the plugin natively
node scripts/patch-native.mjs     # adds READ/WRITE_CALENDAR (and iOS usage strings if ios/ exists)
```
`.github/workflows/build-apk.yml` runs exactly this, then fails the build if the plugin was not linked. Manual snippets are in
`native/android/AndroidManifest.snippet.xml` and `native/ios/Info.plist.snippet.xml`. iOS needs a Mac / `npx cap add ios` (the workflow
builds Android only).

> **Verify after the first `npm install`:** the calendar adapter in `docs/js/calendarSync.js` (`ensurePermission`, `createOne`, `deleteIds`,
> `upsert`) calls `requestFullCalendarAccess`, `createEvent`, `modifyEvent`, `deleteEventsById` / `deleteEvent` and `getDefaultCalendar`. It
> tolerates the common variants, but plugin versions differ; check them against the plugin's README (`node_modules/@ebarooni/capacitor-calendar`)
> and adjust those four small functions if a name or the `alerts` unit differs.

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
