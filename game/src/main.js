// Boot and the one loop: input is read every frame, the puzzle advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The session moves through four screens: title, play, breathe and goodnight.
// There is no score, no timer and no fail state anywhere in this file.
//
// ?seed=N fixes the star field. ?shot=start|play|dim|breathe (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BREATH, STEP } from './config.js';
import { createRandom, makeStars } from './random.js';
import { createPuzzle } from './puzzle.js';
import { createAudio } from './audio.js';
import {
  ACTION_CONFIRM,
  ACTION_MUTE,
  ACTION_NEXT_RING,
  ACTION_PREV_RING,
  createInput,
} from './input.js';
import {
  SCREEN_BREATHE,
  SCREEN_GOODNIGHT,
  SCREEN_PLAY,
  SCREEN_TITLE,
  createRenderer,
} from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const stars = makeStars(createRandom(seed), 140, 1280, 720);
const puzzle = createPuzzle();
const audio = createAudio();
const renderer = createRenderer(canvas, stars);

function runShot(name) {
  const state = stageShot(name, puzzle);
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let time = 0;
  let breatheElapsed = 0;
  let muted = false;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startSession() {
    puzzle.reset();
    breatheElapsed = 0;
    screen = SCREEN_PLAY;
    audio.start();
    announce('Lullock. Turn the rings until their star gates line up under the night star.');
  }

  function beginBreathing() {
    screen = SCREEN_BREATHE;
    breatheElapsed = 0;
    announce('The puzzle is settled. Breathe with the moon: in slowly, out slowly.');
  }

  function endSession() {
    screen = SCREEN_GOODNIGHT;
    audio.setQuietLevel(1);
    announce('Goodnight. The puzzle is settled; sleep well.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_GOODNIGHT)) {
      startSession();
    } else if (actions & ACTION_NEXT_RING && screen === SCREEN_PLAY) {
      puzzle.selectNext();
    } else if (actions & ACTION_PREV_RING && screen === SCREEN_PLAY) {
      puzzle.selectPrev();
    }
  }

  function step() {
    time += STEP;
    puzzle.step(STEP);
    audio.setQuietLevel(puzzle.quietLevel());
    audio.step(STEP, puzzle.quietRate());
    if (screen !== SCREEN_PLAY) return;
    const turned = puzzle.turnKeyboard(input.turnDirection(), STEP);
    if (turned) {
      audio.chime();
      const left = 3 - puzzle.settledCount;
      announce(
        left === 0
          ? 'All three rings settled. The moonbeam is coming through.'
          : `A ring settled. ${left} more to go — the night grows darker.`,
      );
    }
    if (puzzle.settled && puzzle.settlePause <= 0) beginBreathing();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    while (accumulator >= STEP) {
      if (screen === SCREEN_BREATHE) {
        breatheElapsed += STEP;
        puzzle.step(STEP);
        audio.setQuietLevel(puzzle.quietLevel());
        audio.step(STEP, puzzle.quietRate());
        if (breatheElapsed >= BREATH.count * (BREATH.in + BREATH.out)) endSession();
      } else {
        step();
      }
      accumulator -= STEP;
    }
    renderer.draw({ puzzle, screen, time, breatheElapsed, muted });
  }

  canvas.addEventListener('pointermove', (event) => {
    if (screen !== SCREEN_PLAY || !input.dragging()) return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    const dx = x - renderer.centre.x;
    const dy = y - renderer.centre.y;
    const radius = Math.hypot(dx, dy);
    const delta = input.dragDelta(event, renderer.centre);
    if (delta !== 0 && puzzle.turnRingAt(radius, delta)) {
      audio.chime();
      announce(`A ring settled. ${3 - puzzle.settledCount} more to go.`);
    }
  });

  canvas.addEventListener('pointerdown', () => {
    audio.start();
  });

  canvas.addEventListener('pointerup', (event) => {
    if (input.endDrag(event) && (screen === SCREEN_TITLE || screen === SCREEN_GOODNIGHT)) {
      startSession();
    }
  });

  // Leaving the tab pauses nothing — there is nothing to lose — but the pad keeps
  // its level; the session simply waits where the player left it.
  announce('Lullock. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
