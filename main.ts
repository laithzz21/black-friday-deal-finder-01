// Deal Radar — black-friday-deal-finder-01 (Node 22, standard library only).
// The site is this directory's app/ folder: plain static files a browser
// opens at app/index.html (ES modules and CSS, no build step, no network),
// its deals held in its own files, each deal linking out to its store.
// This program hands the entry in: it copies app/ and screenshots/ from
// beside this file into the output directory and writes dossier.json there
// with the vendored make.fun library. Leave vendor/makefun-frontend.ts as
// it is: the scorer requires dossier.json to be byte for byte what its own
// copy of that library writes.
//
// Where the output goes, in order:
//   1. $MAKEFUN_OUTPUT_DIR — a directory; the entry files go inside it.
//   2. $MAKEFUN_OUTPUT — a file path; the entry files go beside it and
//      dossier.json is written to that path itself.
//   3. A fresh per-entry directory under /tmp, created with makedirs.
// Each step is tried in turn and an OSError falls through to the next, so
// the program never writes into the repository and never assumes a path
// exists. Outside the grader, run it as:
//   mkdir -p /tmp/makefun-blackfriday-20261127/run1 && MAKEFUN_OUTPUT_DIR=/tmp/makefun-blackfriday-20261127/run1 node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));

// Try to prepare one candidate directory, returning it when makedirs
// succeeds and null when the filesystem refuses it (an OSError).
function tryPrepare(dir) {
  try {
    mkdirSync(dir, { recursive: true });
    return dir;
  } catch {
    return null;
  }
}

// Pick where the entry goes, trying each candidate in turn: the directory
// $MAKEFUN_OUTPUT_DIR names, then the directory beside the $MAKEFUN_OUTPUT
// file path, then a fresh per-entry directory under /tmp. Returns the
// directory and, when $MAKEFUN_OUTPUT named a .json file, that file's path
// for the dossier itself. Never writes into the repository and never
// assumes a path already exists.
function pickOutput() {
  if (process.env.MAKEFUN_OUTPUT_DIR) {
    const dir = tryPrepare(process.env.MAKEFUN_OUTPUT_DIR);
    if (dir !== null) return { dir, dossier: null };
  }
  if (process.env.MAKEFUN_OUTPUT) {
    const target = process.env.MAKEFUN_OUTPUT;
    const isDossierFile = target.endsWith(".json");
    const dir = tryPrepare(isDossierFile ? join(target, "..") : target);
    if (dir !== null) return { dir, dossier: isDossierFile ? target : null };
  }
  const dir = tryPrepare(join(tmpdir(), "makefun-black-friday-deal-finder-01"));
  if (dir !== null) return { dir, dossier: null };
  return null;
}

const output = pickOutput();
if (output === null) {
  throw new Error("could not prepare any output directory");
}

// Build the dossier from the handed-in files and write it to its path.
// Keeping this apart from the copying above makes the two runs' bytes
// depend only on the files, never on how the program was invoked.
function writeDossier(outDir, dossierPath) {
  // The scorer's own caps (reference/gate.json): only text_max_bytes shapes
  // the bytes; the others refuse an entry the scorer would refuse (more than
  // 4 screenshots or one over 256 KiB; more than 993 files and directories in
  // app/ or 16 MiB of app files: app/ counts beside /output's own 1000-entry
  // cap, its screenshots/ and dossier.json).
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(dossierPath, dossier);
  return dossier.length;
}

const outDir = output.dir;
cpSync(join(here, "app"), join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(outDir, "screenshots"), { recursive: true });
}

const dossierBytes = writeDossier(outDir, output.dossier ?? join(outDir, "dossier.json"));
console.log(`wrote entry to ${outDir} (dossier.json ${dossierBytes} bytes)`);
