# Mansha Portrait

An animated ASCII portrait with a looping soundtrack and beat-synced karaoke lyrics.
Plain HTML + CSS + JavaScript on a `<canvas>` — no build step, no dependencies.

## Run locally

```bash
python3 -m http.server 3000
```

Open <http://localhost:3000>. The portrait and the song ("Barsaat" ringtone) load
automatically. Audio autoplay is attempted on load; browsers that block audible
autoplay start the track muted and unmute it on your first tap/click anywhere.

## Deploy

Static site — import this repo into Vercel (or run `vercel --prod` when signed in).
No build command, output directory is the repo root.

## What's inside

| File | Purpose |
|---|---|
| `index.html` | Page, audio element, lyrics overlay |
| `style.css` | Scene + small glowing karaoke lyrics |
| `portrait.js` | Face/eye settings for the portrait |
| `my-portrait.js` | Embedded cut-out photo + settings (generated) |
| `animated-ascii.js` | Photo → ASCII, animation, beat-reactive bloom |
| `music.js` | Audio autoplay, onset analysis data, word-by-word lyric sync |
| `barsaat.mp3` | The soundtrack |
| `portrait-cutout.png` | Source cut-out used to generate `my-portrait.js` |

Audio analysis: 28.45 s, strong onsets mapped into `BEATS`, ~136 BPM grid,
loudness envelope in `LOUDNESS` — lyric lines change on real hits and each word
fills in time with the music.

## Controls

| Key / action | Effect |
|---|---|
| Move pointer | Ripples, spotlight, eyes follow |
| Click / tap | Ripple (also enables sound if autoplay was blocked) |
| `T` | Dark / paper theme |
| `S` | Save current frame as PNG |
| `R` | Replay the reveal |
| `C` | Calibrate eyes/chin for a different photo |
| `D` | Debug overlay |

Re-embed a different photo with `node tools/embed-photo.js <image.png>`.

License: MIT (see `LICENSE`).
