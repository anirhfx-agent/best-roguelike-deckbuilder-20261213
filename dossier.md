# Emberfall — Ashes of the Hollow King · dossier

## What it is
A complete single-player roguelike deckbuilder in the browser, in the lineage of
Slay the Spire: a seeded, branching 15-floor climb through a burned spire, ending
in a boss fight against The Hollow King. One run takes roughly 15–30 minutes;
death ends the run and a fresh seed deals a fresh climb.

## How it plays
- **Map:** each floor offers 2–4 nodes connected by visible paths. Node types:
  battle, elite (harder, drops a relic), rest site (heal 30% or upgrade a card),
  shop (cards, a relic, card removal), unknown event, treasure cache, and the
  boss on floor 15. The floor before the boss is always a rest site.
- **Combat:** turn-based. 3 Energy, draw 5, discard the rest. Draw/discard piles
  reshuffle; hand cap 10. Enemies telegraph intents (attack damage incl.
  modifiers, block, buff, debuff) so every turn is a planning puzzle.
- **Cards:** 40+ draftable cards across common/uncommon/rare — attacks (single,
  multi-hit, AoE), skills, powers (Metallicize, Noxious Fumes, Demon Form,
  Barricade, Pyre Song…), exhaust synergies, X-style scaling via Strength/Poison
  doubling (Catalyst, Limit Break), and curses (Burn, Wound) that enemies and
  events stuff into your deck. Every card has an upgraded form.
- **Statuses:** Strength, Dexterity, Vulnerable (+50% taken), Weak (−25% dealt),
  Poison (ticks and decays), Ritual, Thorns, Regen, and more, all with hover
  explanations and chips on both sides.
- **Relics:** 16 passives (Burning Blood, Anchor, Lantern, Gremlin Horn, Pen Nib,
  Toxic Egg, Mercury Hourglass…) from elites, treasure, events and shops.
- **Events:** 6 narrative encounters (shrine, teeth-merchant, weeping fountain,
  dice-playing skeletons, the forge below, whispers in the wall) with real
  trade-offs: HP for relics, gold for curses, upgrades for blood.
- **Enemies:** 9 types plus the boss — ritual cultists, poison spiders, burn-
  stuffing imps, shield knights, multi-hit wraiths, and a Hollow King who
  enrages below half HP. Encounter tables scale with floor.
- **Presentation:** hand-drawn inline SVG sprites and card art, dark ember
  palette, floating combat numbers, lunge/shake/dying animations, combat log,
  fanned hand with hover lift, keyboard play (1–9, Enter, D, H, Esc), help and
  deck overlays, win/lose screens with run statistics. Zero external assets.

## Controls
Mouse: click nodes, cards, targets and choices. Keyboard: 1–9 play/select a
card, Enter ends the turn, D views the deck, H opens help, Esc cancels/closes.

## How it was tested
- Headless Chromium (CDP) drove the real game: title → map → combat, playing
  cards through the same handlers a mouse uses, ending turns, and checking for
  console errors (none).
- A scripted bot played full runs through the public game API
  (`window.__EMBER`) to verify combat resolution, rewards, map traversal,
  rest/shop/event flow, and that runs terminate in victory or defeat.
- Grader simulation: `node main.ts` with `MAKEFUN_OUTPUT_DIR` set to a fresh
  empty directory from a different working directory; output verified to contain
  `game/{index.html,style.css,game.js}`, `screenshots/` (4 captures),
  `dossier.md`, `dossier.json`, `manifest.json`. Two runs byte-identical.
- Screenshots are real captures of the running game at 1440×900, each under
  512 KiB, taken from built-in demo states (`#shot=title|map|combat|reward`).
