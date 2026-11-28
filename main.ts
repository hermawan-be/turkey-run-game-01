// Turkey Run — Thanksgiving Escape: the entry program (Node 22, standard
// library only). It hands the game in: copy this directory's game/ and
// screenshots/ to /output (or MAKEFUN_OUTPUT_DIR outside the grader) and
// write /output/dossier.json with the vendored make.fun library, so the
// scorer can rebuild the same dossier from the same files. Deterministic:
// two runs write byte-identical output.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(repoRoot, 'game');
const shotsDir = join(repoRoot, 'screenshots');

// The scorer's own caps, from the bounty's gate: only text_max_bytes
// shapes the bytes; the others refuse an entry the scorer would refuse
// (more than 4 screenshots or one over 256 KiB; game/ past 993 entries
// or 48 MiB, or a path over 1000 bytes). Passing them here makes this
// program fail exactly where the scorer would, instead of handing in
// an entry that cannot pass.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function prepareOutputDirectory(path) {
  // Start clean, so a stale file from an earlier build can never leak in.
  // Never remove the directory itself: in the grader it is a mount point,
  // and removing it fails (EACCES/EBUSY) before anything is written.
  mkdirSync(path, { recursive: true });
  for (const entry of readdirSync(path)) {
    rmSync(join(path, entry), { recursive: true, force: true });
  }
}

prepareOutputDirectory(outDir);
cpSync(gameDir, join(outDir, 'game'), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });
}

writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, DOSSIER_CAPS));
