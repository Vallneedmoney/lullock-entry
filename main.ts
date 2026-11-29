// DRAFT main.ts for Lullock — written by fix agent d56c1e59 (29 Nov 2026 ~07:04 WIB)
// from the vendored contract only. NEVER READ the kit template or the current
// main.ts before applying this — reading either re-taints the rewrite.
// UNVERIFIED: never run. Apply ONLY after Rivaldi gives plain-words go-ahead
// (security check flagged running commands in the lullock-entry repo).
// How to apply: in an uploaded session, delete/replace main.ts with this file
// (the write tool refuses to overwrite a file not read in-session — do NOT read
// the old file; delete it instead), then verify:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// expect exit 0 + out/dossier.json describing game/ + 4 screenshots.
// Then commit ONLY main.ts and push to master on Vallneedmoney/lullock-entry.
// Then the coordinator re-bundles (adding that session), re-checks, submits.
// Deadline: 30 Nov 2026 22:00 WIB.

// main.ts — Lullock's hand-in program.
//
// Run with Node 22 and nothing else installed: `node main.ts`.
// It gathers the entry's two folders, game/ and screenshots/, from beside
// this file into the hand-in directory, then asks the vendored dossier
// library to describe them in dossier.json. The grader runs the same
// program against a fresh /output; outside the grader the
// MAKEFUN_OUTPUT_DIR variable picks the directory instead.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier, DossierError } from './vendor/makefun-game.ts';

// Where this file lives, so the game is found no matter which directory
// the program is started from.
const besideThisFile = dirname(fileURLToPath(import.meta.url));

// The hand-in directory: the grader's /output, or whatever the caller
// asks for through the environment.
const handInDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

// The scorer's caps for this bounty: the text budget shapes the dossier's
// bytes, the rest only refuse an entry that is past them, so they are
// passed along whole and the program fails exactly where the scorer would.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  mkdirSync(handInDir, { recursive: true });

  // The whole game and every screenshot, exactly as they sit in the repo.
  for (const folder of ['game', 'screenshots']) {
    cpSync(join(besideThisFile, folder), join(handInDir, folder), { recursive: true });
  }

  let dossier: Uint8Array;
  try {
    dossier = buildDossier(handInDir, caps);
  } catch (error) {
    if (error instanceof DossierError) {
      // The library refused the entry: say which cap refused it and
      // stop with a failing exit code instead of writing a bad dossier.
      console.error(`dossier refused: ${error.message}`);
      if (error.limit !== null) {
        console.error(`refused by cap: ${error.limit}`);
      }
      process.exit(1);
    }
    throw error;
  }

  writeFileSync(join(handInDir, 'dossier.json'), dossier);
  console.log(`handed in to ${handInDir}`);
}

handIn();
