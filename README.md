# PDF Exam Maker (Reviewer Quiz)

Turn PDFs of exam questions into practice quizzes, mock exams, flashcards and a solutions notebook.
Runs as a website (GitHub Pages), an installable PWA, and an Android app (Capacitor).

## Folder layout

```
docs/                    ← the whole app (GitHub Pages root AND Capacitor webDir)
├─ index.html            page shell only
├─ manifest.json         PWA manifest
├─ sw.js                 service worker (bump CACHE when files change)
├─ css/
│  ├─ app.css            app-wide styles and themes
│  └─ workarea.css       scratchpad / full-screen paper styles
├─ js/
│  ├─ config.js          Firebase settings (leave the placeholder to run fully offline)
│  ├─ workarea.js        scratchpad: ink engine, tools, hotkeys, per-question storage
│  └─ app.js             quizzes, import, results, notebook, settings
├─ data/                 starter question sets
└─ icons/                app icons
```

Script order matters: `config.js` → `workarea.js` → `app.js`.

## Run locally

```
npm run serve        # http://localhost:8080
```

## Work area (scratchpad) cheat-sheet

| Action | How |
| --- | --- |
| Undo / Redo | `Ctrl+Z` / `Ctrl+Y` or `Ctrl+Shift+Z` |
| Temporary eraser | hold `E` |
| Pen colours | `1` `2` `3` `4` |
| Pan | `Space` + drag (full screen) |
| Previous / next question | `Alt+←` / `Alt+→` |
| Straight line | `Shift` + drag |
| Snap to shape | draw a circle, line, arrow or triangle and hold still for 0.4 s |
| Lasso | ✂, then drag to move · corner to resize (`Shift` = free stretch) · `Alt`+drag to copy · `Del` to delete |

Ink is saved per question in `localStorage` under `rq_ink2:<user>:<question key>`.

## Android

```
npm install
npx cap add android   # first time only
npm run sync
```
