// The puzzle itself: one moon disc of three slow rings. Each ring carries a star gate
// (a gap in the ring) and a small constellation of dots. Turn a ring until its gate
// rests at the top, under the night star; when a gate settles, the ring locks with a
// soft chime, the scene dims one step and the music quiets one step. When all three
// gates line up, a single moonbeam passes through them and the piece settles: the
// session is done, and the breathing cue begins. No score, no timer, no fail state.

import { ALIGN_TOLERANCE, DIM_LEVELS, DIM_RATE, QUIET_RATE, RINGS, TURN } from './config.js';

function angleDistance(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function createPuzzle() {
  const rings = RINGS.map((ring) => ({
    ...ring,
    angle: ring.startAngle,
    locked: false,
    /** 0..1 glow that fades in after the ring locks. */
    glow: 0,
  }));
  let selected = 0;
  /** 0..1 how dim the scene is; eases toward the target, never jumps. */
  let dim = 0;
  let dimTarget = DIM_LEVELS[0];
  let settledCount = 0;
  let settled = false;
  /** Seconds since the last ring settled; the beam needs a breath before it shows. */
  let settlePause = 0;

  function checkAlignment(index) {
    const ring = rings[index];
    if (ring.locked) return false;
    if (Math.abs(angleDistance(ring.angle, 0)) <= ALIGN_TOLERANCE) {
      ring.locked = true;
      ring.angle = 0;
      ring.glow = 0.001;
      settledCount += 1;
      dimTarget = DIM_LEVELS[Math.min(settledCount, DIM_LEVELS.length - 1)];
      if (settledCount >= rings.length) {
        settled = true;
        settlePause = 1.2;
      }
      return true;
    }
    return false;
  }

  return {
    rings,
    get selected() {
      return selected;
    },
    get dim() {
      return dim;
    },
    get settledCount() {
      return settledCount;
    },
    get settled() {
      return settled;
    },
    get settlePause() {
      return settlePause;
    },
    selectNext() {
      selected = (selected + 1) % rings.length;
    },
    /** Lock a ring at the top as if the player had just settled it (used by staged shots). */
    settleRing(index) {
      const ring = rings[index];
      if (ring.locked) return;
      ring.angle = 0;
      ring.locked = true;
      ring.glow = 1;
      settledCount += 1;
      dimTarget = DIM_LEVELS[Math.min(settledCount, DIM_LEVELS.length - 1)];
      if (settledCount >= rings.length) {
        settled = true;
        settlePause = 0;
      }
    },
    selectPrev() {
      selected = (selected - 1 + rings.length) % rings.length;
    },
    /** Turn the selected ring by a signed amount (radians), at the gentle cap. */
    turnSelected(delta) {
      const ring = rings[selected];
      if (ring.locked) return false;
      const capped = Math.max(-TURN.drag, Math.min(TURN.drag, delta));
      ring.angle += capped;
      return checkAlignment(selected);
    },
    /** Turn the selected ring with the keyboard for one fixed step. */
    turnKeyboard(direction, dt) {
      const ring = rings[selected];
      if (ring.locked || direction === 0) return false;
      ring.angle += direction * TURN.keyboard * dt;
      return checkAlignment(selected);
    },
    /** Turn whichever ring the pointer is dragging, by the pointer's angle change. */
    turnRingAt(radius, delta) {
      let best = -1;
      let bestGap = Infinity;
      rings.forEach((ring, i) => {
        const gap = Math.abs(radius - ring.radius);
        if (gap < bestGap) {
          bestGap = gap;
          best = i;
        }
      });
      if (best < 0 || bestGap > 40) return false;
      selected = best;
      const ring = rings[best];
      if (ring.locked) return false;
      ring.angle += Math.max(-TURN.drag, Math.min(TURN.drag, delta));
      return checkAlignment(best);
    },
    step(dt) {
      const diff = dimTarget - dim;
      dim += diff * Math.min(1, DIM_RATE * dt);
      rings.forEach((ring) => {
        if (ring.locked && ring.glow < 1) ring.glow = Math.min(1, ring.glow + dt * 0.5);
      });
      if (settlePause > 0) settlePause = Math.max(0, settlePause - dt);
    },
    /** The music's quiet level follows the dim: 0 at dusk, 1 at goodnight. */
    quietLevel() {
      return Math.min(1, dim / (DIM_LEVELS[DIM_LEVELS.length - 1] || 1));
    },
    quietRate() {
      return QUIET_RATE;
    },
    reset() {
      rings.forEach((ring, i) => {
        ring.angle = RINGS[i].startAngle;
        ring.locked = false;
        ring.glow = 0;
      });
      selected = 0;
      dim = 0;
      dimTarget = DIM_LEVELS[0];
      settledCount = 0;
      settled = false;
      settlePause = 0;
    },
  };
}
