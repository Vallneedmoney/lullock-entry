// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
// Lullock's whole arc is calm: rotation is capped slow, dimming and quieting move only
// toward their target a little per second, never in a jump.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The three rings, outer to inner: radius, starting gate angle (radians, 0 = top), hue. */
export const RINGS = [
  { radius: 218, startAngle: 2.10, band: 34, label: 'outer ring' },
  { radius: 158, startAngle: -1.35, band: 30, label: 'middle ring' },
  { radius: 100, startAngle: 0.95, band: 26, label: 'inner ring' },
];

/** How far a gate may sit from the top and still count as aligned (radians). */
export const ALIGN_TOLERANCE = 0.09;

/** The slowest and fastest a ring turns, radians per second — always gentle. */
export const TURN = { keyboard: 0.55, drag: 1.0, settle: 0.35 };

/** Dim targets per settled ring: 0 = dusk opening, 3 = nearly dark before sleep. */
export const DIM_LEVELS = [0.0, 0.28, 0.55, 0.78];

/** How fast the scene dims toward its target (per second): slow, never a jump. */
export const DIM_RATE = 0.25;

/** How fast the music's volume follows the dim (per second). */
export const QUIET_RATE = 0.22;

/** Breathing cue: one slow breath, seconds in and seconds out. */
export const BREATH = { in: 4, out: 6, count: 3 };

export const PALETTE = {
  skyTop: '#2c3a63',
  skyBottom: '#7d8fb5',
  nightTop: '#0b1026',
  nightBottom: '#232c4d',
  moon: '#f6ead0',
  moonGlow: '#ffe9b0',
  ringOuter: '#c9b8e8',
  ringMiddle: '#a8c8e8',
  ringInner: '#e8c8a8',
  star: '#fff6d8',
  text: '#f4efe4',
  muted: '#c9c2b2',
  beam: '#ffe9b0',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
