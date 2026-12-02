// MORPH — One Letter at a Time: entry program (Node 22+, standard library only).
//
// The playable game is the static site under game/ beside this file: index.html
// plus plain ES modules, fully offline in a desktop browser. This program is
// the hand-in: it copies game/ and screenshots/ into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR for local runs) and writes
// dossier.json there using the vendored make.fun library, so the judge's
// summary always describes the files actually submitted. It reads nothing
// outside the repo, and its output is a pure function of the repo contents:
// run it twice, get byte-identical output.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts  →  http://localhost:8080

import { closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Scorer caps for this bounty: at most 4 screenshots of 256 KiB each, at most
// 993 entries and 48 MiB under game/, paths up to 1000 bytes. text_max_bytes
// is the only cap that shapes the dossier text itself.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shotsDir = join(repoRoot, 'screenshots');
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, CAPS));
}

try {
  handIn();
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; expand it into every refusal so a
  // local run shows all fixes at once instead of one per run.
  console.error(`main.ts: dossier refused: ${err.message}`);
  for (const line of listRefusals(outputDir)) console.error(`  ${line}`);
  process.exitCode = 1;
}

// ---- refusal expansion: every cap or rule the output breaks, one line each ----

/** Walk game/ once, collecting entry count, byte total and per-file sizes. */
function walkGame(dir: string): { entries: number; bytes: number; files: Map<string, number> } {
  const files = new Map<string, number>();
  let entries = 0;
  let bytes = 0;
  const stack = [''];
  while (stack.length > 0) {
    const rel = stack.pop() as string;
    let listing;
    try {
      listing = readdirSync(rel === '' ? dir : join(dir, rel), { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of listing) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      entries += 1;
      const st = lstatSync(join(dir, path));
      if (st.isDirectory()) stack.push(path);
      else if (st.isFile()) {
        files.set(path, st.size);
        bytes += st.size;
      }
    }
  }
  return { entries, bytes, files };
}

/** True when the file at `path` starts with PNG or JPEG magic bytes. */
function looksLikeImage(path: string): boolean {
  const head = Buffer.alloc(8);
  const fd = openSync(path, 'r');
  try {
    readSync(fd, head, 0, 8, 0);
  } finally {
    closeSync(fd);
  }
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return head.equals(png) || (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff);
}

/** Every refusal buildDossier would raise for this output, in plain lines. */
function listRefusals(dir: string): string[] {
  const found: string[] = [];
  const num = (v: number): string => v.toLocaleString('en-US');
  const gameDir = join(dir, 'game');
  if (!existsSync(gameDir)) {
    found.push('game/ is missing');
  } else {
    const { entries, bytes, files } = walkGame(gameDir);
    if (entries > 993) found.push(`game/ has ${num(entries)} entries (max 993)`);
    if (bytes > 50331648) found.push(`game/ files total ${num(bytes)} bytes (max 50,331,648)`);
    for (const path of files.keys()) {
      if (Buffer.byteLength(path) > 1000) found.push(`game/${path}: path over 1000 bytes`);
    }
    if (!files.has('index.html')) found.push('game/index.html is missing');
  }
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    found.push('screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push('screenshots/ holds no image');
    if (shots.length > 4) found.push(`screenshots/ has ${shots.length} files (max 4): ${shots.join(', ')}`);
    for (const name of shots) {
      const path = join(shotsDir, name);
      const size = lstatSync(path).size;
      if (size > 262144) found.push(`screenshots/${name} is ${num(size)} bytes (max 262,144)`);
      if (!looksLikeImage(path)) found.push(`screenshots/${name} is neither PNG nor JPEG`);
    }
  }
  return found;
}
