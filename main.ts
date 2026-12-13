/**
 * Emberfall — Ashes of the Hollow King
 * Hand-in builder for the make.fun roguelike deckbuilder bounty.
 *
 * Copies the playable game, its screenshots and the dossier into
 * MAKEFUN_OUTPUT_DIR (fallback: out/ next to this file) and writes
 * dossier.json + manifest.json there. Deterministic: the same repo
 * always produces byte-identical output. Never writes into the repo
 * (the grader mounts it read-only).
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT: string = dirname(fileURLToPath(import.meta.url));
const OUT: string = resolve(process.env.MAKEFUN_OUTPUT_DIR || join(ROOT, 'out'));

interface ManifestEntry { path: string; bytes: number }
const manifest: ManifestEntry[] = [];

function copyOne(src: string, dst: string, rel: string): void {
  if (!existsSync(src)) throw new Error(`missing required file: ${rel}`);
  mkdirSync(dirname(dst), { recursive: true });
  copyFileSync(src, dst);
  manifest.push({ path: rel, bytes: statSync(dst).size });
}
function copyTree(srcDir: string, dstDir: string, relBase: string): void {
  if (!existsSync(srcDir)) throw new Error(`missing required directory: ${relBase}`);
  for (const name of readdirSync(srcDir).sort()) {
    const src = join(srcDir, name);
    if (statSync(src).isDirectory()) copyTree(src, join(dstDir, name), `${relBase}/${name}`);
    else copyOne(src, join(dstDir, name), `${relBase}/${name}`);
  }
}

mkdirSync(OUT, { recursive: true });

// The playable game (open game/index.html in any browser).
copyTree(join(ROOT, 'game'), join(OUT, 'game'), 'game');
// Real captures of the game running.
copyTree(join(ROOT, 'screenshots'), join(OUT, 'screenshots'), 'screenshots');
// Human-readable dossier.
copyOne(join(ROOT, 'dossier.md'), join(OUT, 'dossier.md'), 'dossier.md');

const screenshots: string[] = readdirSync(join(ROOT, 'screenshots'))
  .filter((f: string) => /\.(png|jpe?g)$/i.test(f))
  .sort();

const dossier = {
  title: 'Emberfall — Ashes of the Hollow King',
  genre: 'roguelike deckbuilder',
  bounty: 'best-roguelike-deckbuilder-game-20261212-1600',
  how_to_play:
    'Open game/index.html in a browser. Click Begin the Climb, choose a glowing node on the map, ' +
    'and fight turn-based card battles: you have 3 Energy and draw 5 cards each turn. ' +
    'Click a card to play it (attacks then ask for a target), watch enemy intents, and End Turn when spent. ' +
    'After victories, draft 1 of 3 cards. Rest, shop, bargain and gamble your way up 15 floors ' +
    'and defeat The Hollow King. Death ends the run; every run is seeded and different.',
  controls: {
    mouse: 'Click nodes, cards, enemies, and choices.',
    keyboard: '1-9 play/select a card, Enter ends the turn, D views the deck, H opens help, Esc cancels/closes.',
  },
  features: [
    'Branching 15-floor map: battles, elites, rest sites, shops, events, treasure, boss',
    '40+ cards across common/uncommon/rare with upgrades, exhaust, powers and curses',
    'Turn-based combat with energy, draw/discard piles, Block, enemy intents',
    'Statuses: Strength, Dexterity, Vulnerable, Weak, Poison, Ritual, Thorns and more',
    '16 relics with run-defining passive effects',
    '6 narrative events with real trade-offs',
    'Seeded procedural runs, persistent HP/deck, win and lose screens with run stats',
    'Hand-drawn inline SVG art, animations, floating combat text, no external assets',
  ],
  screenshots,
  entrypoint: 'game/index.html',
};
writeFileSync(join(OUT, 'dossier.json'), JSON.stringify(dossier, null, 2) + '\n', 'utf8');
manifest.push({ path: 'dossier.json', bytes: statSync(join(OUT, 'dossier.json')).size });

manifest.sort((a, b) => a.path.localeCompare(b.path));
writeFileSync(join(OUT, 'manifest.json'), JSON.stringify({ files: manifest }, null, 2) + '\n', 'utf8');

console.log(`emberfall: hand-in written to ${OUT} (${manifest.length + 1} files, ${screenshots.length} screenshots)`);
