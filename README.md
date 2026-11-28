# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Vallneedmoney/lullock-entry/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Vallneedmoney/lullock-entry/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A bedtime puzzle built for the [make.fun](https://make.fun) bounty
**Lullock: the bedtime puzzle that dims you to sleep** (`u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95`).

One slow puzzle, one quiet night. Turn the three rings of the moon until their
star gates line up under the night star. Each ring that settles dims the sky a
little more and quiets the music a little more. When all three gates are open,
a moonbeam passes through and the session closes on a short breathing cue —
three slow breaths, in and out — then goodnight. No score, no timer, no fail
state, nothing to lose.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server — no build step, no network at runtime).

- **← / → or A / D** — turn the selected ring, slowly
- **Drag a ring** — turn it directly
- **Tab / ↑ / ↓** — choose which ring turns
- **Space / click** — start, play again
- **M** — sound on/off

## How it is built

- No library, no vendored code: plain ES modules and one canvas, everything
  original — art drawn in code, sound synthesized with WebAudio.
- Everything else is original code in `game/src/`, one file per job:
  `main.js` (boot and loop), `puzzle.js` (rings, alignment, dimming),
  `render.js` (sky, moon, rings, beam, breathing cue), `audio.js` (soft pad
  and settle chimes, gain follows the dim), `input.js` (keyboard and drag),
  `random.js` (seeded stars), `config.js` (tuning and palette),
  `shots.js` (staged screenshots).
- `main.ts` (Node 22, standard library only) hands the game in: it copies
  `game/` and `screenshots/` to `/output` and writes `dossier.json`.

Screenshots are real renders of the game's own code, staged with
`?shot=start|play|dim|breathe&seed=1` (see `shots.json`).
