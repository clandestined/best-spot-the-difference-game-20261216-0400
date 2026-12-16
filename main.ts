// Twin Atlas hand-in: copy the static game and its screenshots to the output
// directory and write the dossier the judge reads, using the kit's library
// unchanged so the gate rebuilds byte-identical bytes.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(out, { recursive: true });
cpSync(join(import.meta.dirname, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(import.meta.dirname, 'screenshots'), join(out, 'screenshots'), { recursive: true });
writeFileSync(join(out, 'dossier.json'), buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
}));
console.log('Twin Atlas: game, screenshots and dossier written to', out);
