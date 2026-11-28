// Everything the player sees, painted on one canvas: a dusk sky that deepens into night
// as the rings settle, a field of twinkling stars, the moon disc with its three slow
// rings, the moonbeam that passes through the aligned gates, and the breathing cue
// that closes the session. Nothing flashes or jumps: every change eases with the dim.

import { BREATH, FIELD, FONT, PALETTE, UI_FONT } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHE = 'breathe';
export const SCREEN_GOODNIGHT = 'goodnight';

const CENTRE = { x: FIELD.width / 2, y: FIELD.height / 2 + 10 };

function hexToRgb(hex) {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `rgb(${ca.map((v, i) => Math.round(v + (cb[i] - v) * t)).join(',')})`;
}

export function createRenderer(canvas, stars) {
  const ctx = canvas.getContext('2d');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;

  function drawSky(dim, time) {
    const top = mix(PALETTE.skyTop, PALETTE.nightTop, dim);
    const bottom = mix(PALETTE.skyBottom, PALETTE.nightBottom, dim);
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Stars fade in as the sky darkens.
    stars.forEach((star) => {
      const twinkle = 0.55 + 0.45 * Math.sin(time * 0.7 + star.phase);
      ctx.globalAlpha = (0.15 + 0.85 * dim) * twinkle;
      ctx.fillStyle = PALETTE.star;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function drawMoon(dim) {
    // The moon's glow softens as the night deepens; the disc itself stays readable.
    const glow = ctx.createRadialGradient(CENTRE.x, CENTRE.y, 60, CENTRE.x, CENTRE.y, 330);
    glow.addColorStop(0, 'rgba(255,233,176,0.30)');
    glow.addColorStop(1, 'rgba(255,233,176,0)');
    ctx.globalAlpha = 1 - dim * 0.55;
    ctx.fillStyle = glow;
    ctx.fillRect(CENTRE.x - 340, CENTRE.y - 340, 680, 680);
    ctx.globalAlpha = 1;
    ctx.fillStyle = mix(PALETTE.moon, '#d9cba6', dim * 0.4);
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y, 252, 0, Math.PI * 2);
    ctx.fill();
    // Quiet craters, drawn once in code, never borrowed.
    ctx.fillStyle = 'rgba(160,140,100,0.25)';
    [[-90, -60, 26], [70, -110, 18], [110, 60, 30], [-40, 110, 20], [10, -30, 12]].forEach(([dx, dy, r]) => {
      ctx.beginPath();
      ctx.arc(CENTRE.x + dx, CENTRE.y + dy, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawRing(ring, dim, selected, time) {
    const colour = ring.locked ? PALETTE.beam : [PALETTE.ringOuter, PALETTE.ringMiddle, PALETTE.ringInner][
      [218, 158, 100].indexOf(ring.radius)
    ] || PALETTE.ringOuter;
    ctx.save();
    ctx.translate(CENTRE.x, CENTRE.y);
    ctx.rotate(ring.angle);
    // The ring band, with its gate: a 34-degree gap at the top when the angle is 0.
    ctx.strokeStyle = colour;
    ctx.globalAlpha = (ring.locked ? 0.95 : 0.75) * (1 - dim * 0.25) + ring.glow * 0.2;
    ctx.lineWidth = ring.band * 0.55;
    ctx.beginPath();
    ctx.arc(0, 0, ring.radius, 0.32, Math.PI * 2 - 0.32);
    ctx.stroke();
    // Gate posts: two small stars marking the gap's edges.
    ctx.fillStyle = PALETTE.star;
    [0.32, -0.32].forEach((a) => {
      ctx.beginPath();
      ctx.arc(Math.sin(a) * ring.radius, -Math.cos(a) * ring.radius, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    // A tiny constellation on the band, so each ring reads as its own piece.
    ctx.fillStyle = 'rgba(255,246,216,0.9)';
    for (let i = 0; i < 5; i += 1) {
      const a = 1.1 + i * 0.9;
      ctx.beginPath();
      ctx.arc(Math.sin(a) * ring.radius, -Math.cos(a) * ring.radius, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // The selected ring gets a soft halo, so the player always knows which ring turns.
    if (selected) {
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.15 * Math.sin(time * 1.4);
      ctx.strokeStyle = PALETTE.star;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(CENTRE.x, CENTRE.y, ring.radius + ring.band * 0.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawBeam(dim) {
    // The moonbeam: one soft column of light through the three aligned gates.
    const gradient = ctx.createLinearGradient(0, 40, 0, CENTRE.y - 240);
    gradient.addColorStop(0, 'rgba(255,233,176,0.85)');
    gradient.addColorStop(1, 'rgba(255,233,176,0.05)');
    ctx.fillStyle = gradient;
    ctx.globalAlpha = 0.55 + 0.45 * (1 - dim);
    ctx.beginPath();
    ctx.moveTo(CENTRE.x - 14, 40);
    ctx.lineTo(CENTRE.x + 14, 40);
    ctx.lineTo(CENTRE.x + 26, CENTRE.y - 235);
    ctx.lineTo(CENTRE.x - 26, CENTRE.y - 235);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    // The night star the gates line up under.
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(CENTRE.x, 34, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  function text(str, x, y, font, colour, align = 'center') {
    ctx.font = font;
    ctx.fillStyle = colour;
    ctx.textAlign = align;
    ctx.fillText(str, x, y);
  }

  function drawHud(puzzle, screen, muted) {
    // The title belongs to the play screen only: the breathing and goodnight screens
    // carry their own headings, and two titles in one frame collide.
    if (screen === SCREEN_PLAY) {
      text('Lullock', 640, 66, `46px ${FONT}`, PALETTE.text);
      text('the bedtime puzzle that dims you to sleep', 640, 96, `17px ${UI_FONT}`, PALETTE.muted);
    }
    if (screen === SCREEN_PLAY) {
      const settled = puzzle.settledCount;
      text(
        settled === 0
          ? 'Turn each ring slowly until its star gate rests under the night star'
          : settled < 3
            ? `${settled} of 3 rings settled — the night grows darker, the music quieter`
            : 'All three gates are open — the moonbeam is coming through',
        640, 668,
        `18px ${UI_FONT}`,
        PALETTE.text,
      );
      text('← → or drag to turn · Tab to choose a ring · M to mute', 640, 694, `14px ${UI_FONT}`, PALETTE.muted);
    }
    if (muted) text('muted — press M for sound', 1210, 30, `14px ${UI_FONT}`, PALETTE.muted, 'right');
  }

  function drawTitle() {
    text('Lullock', 640, 300, `64px ${FONT}`, PALETTE.text);
    text('One slow puzzle. One quiet night.', 640, 342, `20px ${UI_FONT}`, PALETTE.muted);
    text('Turn the three rings until their star gates line up under the night star.', 640, 382, `18px ${UI_FONT}`, PALETTE.text);
    text('As each ring settles, the sky dims and the music quiets.', 640, 410, `18px ${UI_FONT}`, PALETTE.text);
    text('Press Space or click to begin — no score, no timer, nothing to lose.', 640, 452, `18px ${UI_FONT}`, PALETTE.text);
  }

  function drawBreathe(elapsed) {
    const cycle = BREATH.in + BREATH.out;
    const breathIndex = Math.floor(elapsed / cycle);
    const inCycle = elapsed % cycle;
    const breathingIn = inCycle < BREATH.in;
    const phase = breathingIn ? inCycle / BREATH.in : 1 - (inCycle - BREATH.in) / BREATH.out;
    const radius = 46 + phase * 74;
    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.strokeStyle = PALETTE.beam;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.25 + phase * 0.35;
    ctx.fillStyle = PALETTE.beam;
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y, radius - 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    text('Breathe with the moon', 640, 120, `34px ${FONT}`, PALETTE.text);
    text(breathingIn ? 'Breathe in…' : 'Breathe out…', 640, CENTRE.y + 8, `26px ${FONT}`, PALETTE.text);
    text(`slow breath ${Math.min(breathIndex + 1, BREATH.count)} of ${BREATH.count}`, 640, 640, `17px ${UI_FONT}`, PALETTE.muted);
  }

  function drawGoodnight() {
    text('Goodnight', 640, 300, `64px ${FONT}`, PALETTE.text);
    text('The puzzle is settled. The night is dark and quiet.', 640, 352, `20px ${UI_FONT}`, PALETTE.muted);
    text('Put the phone down. Sleep well.', 640, 388, `20px ${UI_FONT}`, PALETTE.text);
    text('Press Space to play again.', 640, 452, `16px ${UI_FONT}`, PALETTE.muted);
  }

  return {
    centre: CENTRE,
    draw(state) {
      const { puzzle, screen, time, breatheElapsed, muted } = state;
      const dim = puzzle.dim;
      ctx.clearRect(0, 0, FIELD.width, FIELD.height);
      drawSky(dim, time);
      if (screen === SCREEN_TITLE) {
        drawMoon(0);
        drawTitle();
        return;
      }
      drawMoon(dim);
      if (screen === SCREEN_BREATHE || screen === SCREEN_GOODNIGHT) {
        // The settled puzzle rests behind the breathing cue, dim and quiet.
        puzzle.rings.forEach((ring) => drawRing(ring, dim, false, time));
        drawBeam(dim);
        if (screen === SCREEN_BREATHE) drawBreathe(breatheElapsed);
        else drawGoodnight();
        drawHud(puzzle, screen, muted);
        return;
      }
      puzzle.rings.forEach((ring, i) => drawRing(ring, dim, i === puzzle.selected, time));
      if (puzzle.settled && puzzle.settlePause <= 0) drawBeam(dim);
      drawHud(puzzle, screen, muted);
    },
  };
}
