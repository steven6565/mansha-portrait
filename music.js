/*
 * Mansha Portrait — soundtrack + beat-synced karaoke lyrics
 * ---------------------------------------------------------
 * The timing below comes from an RMS/onset analysis of barsaat.mp3:
 * strong hits at the listed BEATS, a 0.441 s grid (~136 BPM), and a loud
 * first half with a softer, intimate second half. Every lyric line starts on
 * a real onset, and each word fills in time with the music.
 *
 * window.MANSHA_BEAT is published every frame so the canvas can pulse too.
 */
(() => {
  "use strict";

  const audio = document.getElementById("song");
  if (!audio) return;

  const DURATION = 28.45;
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0.9;

  // Detected onsets in the ringtone (energy rises).
  const BEATS = [
    0.16, 0.60, 1.27, 1.70, 1.95, 2.37, 3.03, 3.46, 3.69, 4.13,
    5.22, 5.46, 5.90, 6.12, 6.56, 7.00, 7.22, 7.66, 8.10, 8.32,
    8.57, 9.21, 9.43, 10.53, 10.75, 11.19, 11.41, 11.85, 12.10,
    12.96, 13.40, 13.62, 14.05, 14.28, 14.56, 14.93, 15.38,
    17.87, 18.47, 18.92, 21.82, 22.45, 22.96, 25.15
  ];

  // Half-second loudness envelope, normalized (0..1) for the visual glow.
  const LOUDNESS = [
    .84, .92, .86, .68, .94, .85, 1.0, .84, .90, .80,
    .64, .92, .87, .94, .86, .90, .85, .65, .88, .90,
    .99, .87, .90, .78, .68, .83, .83, .86, .75, .87,
    .74, .61, .72, .77, .76, .46, .73, .63, .66, .70,
    .70, .72, .41, .63, .62, .62, .65, .76, .84, .59,
    .72, .74, .70, .73, .61, .70
  ];

  // Lyrics chosen from the supplied lyrics.txt and placed on the song's hits.
  const LINES = [
    { start: 0.16,  end: 2.37,  text: "Chod Ke Na Chaal Padi Tu" },
    { start: 2.37,  end: 4.13,  text: "Tod Ke Na Chaal Padi Tu" },
    { start: 4.13,  end: 5.90,  text: "Ban Kali Raat Chaavegi" },
    { start: 5.90,  end: 7.66,  text: "Tane Meri Yaad Aave Gi" },
    { start: 7.66,  end: 9.43,  text: "Pyar Issa Milna Nhi" },
    { start: 9.43,  end: 11.19, text: "Ya Duniya Na Raas Aave Gi" },
    { start: 11.19, end: 12.96, text: "Chod Ke Na Chaal Padi Tu" },
    { start: 12.96, end: 15.38, text: "Tane Meri Yaad Aave Gi" },
    { start: 15.38, end: 18.92, text: "Re Maati Mai Tu Rol Gyiii" },
    { start: 18.92, end: 21.82, text: "Aansu Mere Rukte Nhi" },
    { start: 21.82, end: 25.15, text: "Issa Dil Tod Ke Gyi" },
    { start: 25.15, end: 28.45, text: "Jab Barsaat Aave Gi" }
  ];

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const wrap = (t) => ((t % DURATION) + DURATION) % DURATION;

  const lyricsEl = document.getElementById("lyrics");
  const rows = {
    prev: document.getElementById("lyric-prev"),
    cur: document.getElementById("lyric-current"),
    next: document.getElementById("lyric-next")
  };
  const hint = document.getElementById("sound-hint");
  if (!lyricsEl || !rows.cur) return;

  // Build a row as two layers: a dim base and a bright word that gets clipped
  // from left to right while it is sung (karaoke wipe).
  function fillRow(el, text) {
    if (!el) return;
    el.replaceChildren();
    const words = String(text).split(" ");
    words.forEach((word, i) => {
      const w = document.createElement("span");
      w.className = "word";
      const base = document.createElement("span");
      base.className = "base";
      base.textContent = word;
      const fill = document.createElement("span");
      fill.className = "fill";
      fill.textContent = word;
      w.append(base, fill);
      el.append(w);
      if (i < words.length - 1) el.append(document.createTextNode(" "));
    });
  }

  let current = -1;
  let wallStart = performance.now();

  function lineAt(t) {
    for (let i = 0; i < LINES.length; i++) if (t < LINES[i].end) return i;
    return LINES.length - 1;
  }

  function pulseAt(t) {
    let since = 10;
    for (const b of BEATS) {
      const d = t - b;
      if (d >= 0 && d < since) since = d;
    }
    // Also honour the underlying 136 BPM grid between detected onsets.
    const grid = wrap(t - 0.16) % 0.441;
    const gridPulse = Math.exp(-Math.min(grid, 0.441 - grid) * 16);
    return clamp(Math.max(Math.exp(-since * 9), gridPulse * 0.7), 0, 1);
  }

  function loudAt(t) {
    const x = clamp(t / DURATION, 0, 1) * LOUDNESS.length;
    const i = Math.floor(x);
    const a = LOUDNESS[i], b = LOUDNESS[Math.min(i + 1, LOUDNESS.length - 1)];
    return a + (b - a) * (x - i);
  }

  function songTime() {
    if (audio.readyState >= 2 && !isNaN(audio.currentTime) && audio.currentTime > 0) {
      return wrap(audio.currentTime);
    }
    return wrap((performance.now() - wallStart) / 1000);
  }

  function drawFrame() {
    requestAnimationFrame(drawFrame);
    const t = songTime();
    const idx = lineAt(t);

    if (idx !== current) {
      current = idx;
      fillRow(rows.prev, idx > 0 ? LINES[idx - 1].text : "");
      fillRow(rows.cur, LINES[idx].text);
      fillRow(rows.next, idx < LINES.length - 1 ? LINES[idx + 1].text : "");
    }

    const line = LINES[idx];
    const progress = clamp((t - line.start) / (line.end - line.start), 0, 1);
    const words = rows.cur.querySelectorAll(".word");
    words.forEach((w, i) => {
      const a = i / words.length, b = (i + 1) / words.length;
      const f = clamp((progress - a) / (b - a), 0, 1);
      w.querySelector(".fill").style.clipPath = `inset(0 ${(100 - f * 100).toFixed(1)}% 0 0)`;
    });

    const pulse = pulseAt(t);
    const level = loudAt(t);
    lyricsEl.style.setProperty("--pulse", pulse.toFixed(3));
    lyricsEl.style.setProperty("--level", level.toFixed(3));
    window.MANSHA_BEAT = { t, pulse, level, line: idx, progress };
  }

  // Browsers block audible autoplay until a gesture. Try the real thing first,
  // then fall back to muted autoplay (which keeps the lyrics perfectly synced)
  // and unmute on the user's first touch/click anywhere on the page.
  function unlock() {
    audio.muted = false;
    audio.volume = 0.9;
    audio.play().catch(() => {});
    wallStart = performance.now() - audio.currentTime * 1000;
    if (hint) hint.hidden = true;
    ["pointerdown", "keydown", "touchstart"].forEach((ev) =>
      window.removeEventListener(ev, unlock)
    );
  }

  function onBlocked() {
    audio.muted = true;
    const p = audio.play();
    if (p && p.catch) p.catch(() => {});
    if (hint) hint.hidden = false;
    ["pointerdown", "keydown", "touchstart"].forEach((ev) =>
      window.addEventListener(ev, unlock, { passive: true })
    );
  }

  function start() {
    const p = audio.play();
    if (p && typeof p.catch === "function") p.catch(onBlocked);
    wallStart = performance.now() - Math.max(audio.currentTime, 0) * 1000;
  }

  audio.addEventListener("ended", () => { wallStart = performance.now(); });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && audio.paused) audio.play().catch(() => {});
  });

  start();
  requestAnimationFrame(drawFrame);
})();
