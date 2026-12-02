// Settings for Mansha's portrait. All positions are fractions of the photo:
// x: 0 = left edge, 1 = right edge   y: 0 = top, 1 = bottom.
// Tuned for the cut-out portrait embedded in my-portrait.js.

window.PORTRAIT_SETTINGS = {
  // Eye centres and sizes, used for blinking and eyes that follow the cursor.
  eyes: [
    { x: 0.456, y: 0.512, w: 0.05, h: 0.013 },
    { x: 0.574, y: 0.512, w: 0.05, h: 0.013 }
  ],
  // Rough face oval (centre and half-size). Dark areas outside it are treated as hair.
  face: { x: 0.515, y: 0.545, w: 0.135, h: 0.09 },
  // The hijab moves gently; no loose hair to blow around.
  wind: { x: 1, y: -0.2 },
  body: [],
  hand: [],
  fingers: []
};

window.PORTRAIT_SRC = "";   // filled in by my-portrait.js
