// Kantong Rumah — entrypoint penyerahan ke make.fun.
// Menyalin app/ dan screenshots/ dari repo ini ke direktori output
// lalu menulis dossier.json dengan buildDossier dari pustaka vendor.
// Hanya memakai standard library Node 22; tanpa network, tanpa instalasi.
//
// Di luar kontainer grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Akar repo: direktori tempat main.ts ini berada.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// Tujuan penulisan: /output di grader, atau MAKEFUN_OUTPUT_DIR di lokal.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyIfPresent(name) {
  const src = join(repoRoot, name);
  if (!existsSync(src)) throw new Error('missing ' + name + ' in repository');
  cpSync(src, join(outputDir, name), { recursive: true });
}

function main() {
  // Mulai dari direktori kosong agar dua kali jalan memberi byte yang sama.
  rmSync(outputDir, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });
  copyIfPresent('app');
  copyIfPresent('screenshots');

  // Dossier: ringkasan yang dibaca juri — screenshot, beban first-load,
  // dan teks sumber situs — persis seperti yang ditulis pustaka vendor.
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  if (!existsSync(join(outputDir, 'dossier.json'))) throw new Error('dossier.json was not written');
  console.log('Wrote ' + join(outputDir, 'dossier.json'));
}

main();
