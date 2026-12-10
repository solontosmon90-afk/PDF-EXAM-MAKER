BACKGROUND MUSIC
================
1. Put your audio files in this folder (docs/music/). .mp3, .m4a, .ogg and .wav all work.
   Tip: keep them small (64-96 kbps mp3, 2-4 MB) - they are part of the app and cost data when played.
2. List them in playlist.json, one line each:

   [
     { "title": "Rainy lofi",  "src": "music/rainy-lofi.mp3" },
     { "title": "Soft piano",  "src": "music/soft-piano.mp3" },
     { "title": "Some stream", "src": "https://example.com/direct-link.mp3" }
   ]

   "src" can be a file in this folder or a full direct link to an audio file.
3. Open the app: Settings > Background music (or tap the music button on the home header).

YouTube / Spotify / SoundCloud page links can NOT be played this way (they are web pages, not audio files).
You can also paste a direct audio link in Settings > Background music > Add a link, no file editing needed.
