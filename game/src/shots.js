// Staged scenes for the screenshots (?shot=start|play|dim|breathe&seed=N): each one
// paints a real frame of the app's own code, twice, then sets window.__shotReady.
// The cover is the play frame: the puzzle mid-session, bright enough to read at a
// glance, with a ring already settled. The other frames show the arc the judge is
// asked to see: the opening, the dimmed late session, and the breathing cue.

import { SCREEN_BREATHE, SCREEN_PLAY } from './render.js';

export function stageShot(name, puzzle) {
  const state = {
    puzzle,
    screen: SCREEN_PLAY,
    time: 6,
    breatheElapsed: 2.5,
    muted: false,
  };
  if (name === 'start') {
    puzzle.reset();
    state.time = 1;
  } else if (name === 'play') {
    puzzle.reset();
    // One ring already settled: the outer gate sits at the top, the sky has begun to dim.
    puzzle.settleRing(0);
    puzzle.rings[1].angle = -0.6;
    puzzle.rings[2].angle = 0.7;
    // Drive the dim to its one-ring target without waiting for real time.
    for (let i = 0; i < 600; i += 1) puzzle.step(1 / 60);
    state.time = 24;
  } else if (name === 'dim') {
    puzzle.reset();
    puzzle.settleRing(0);
    puzzle.settleRing(1);
    puzzle.rings[2].angle = 0.45;
    for (let i = 0; i < 900; i += 1) puzzle.step(1 / 60);
    state.time = 48;
  } else if (name === 'breathe') {
    puzzle.reset();
    puzzle.settleRing(0);
    puzzle.settleRing(1);
    puzzle.settleRing(2);
    for (let i = 0; i < 1200; i += 1) puzzle.step(1 / 60);
    state.screen = SCREEN_BREATHE;
    state.time = 70;
    state.breatheElapsed = 2.5;
  } else {
    puzzle.reset();
  }
  return state;
}

export { SCREEN_BREATHE, SCREEN_PLAY };
