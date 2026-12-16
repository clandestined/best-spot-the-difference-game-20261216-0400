# Twin Atlas — 72 Differences, 8 Twin Worlds

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/clandestined/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/clandestined/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A complete spot-the-difference game built for the [make.fun](https://make.fun) bounty
"Make the best spot the difference game". Two near-identical pictures sit side by
side; click either twin where they differ. Found differences get numbered markers
on both panels, a counter always says how many remain, and eight hand-drawn twin
worlds hide **72 differences** in total.

## The eight twin worlds

1. **Harbor Dawn** — 7 differences among gulls, sails and buoys
2. **Lantern Market** — 8 differences in dusk light and paper moons
3. **Alpine Village** — 8 differences under snow roofs and a thin moon
4. **Desert Caravan** — 9 differences across dunes, tents and footprints
5. **Coral Reef** — 9 differences in a quiet underwater garden
6. **Autumn Orchard** — 10 differences in cider light and falling leaves
7. **Observatory Night** — 10 differences among brass, glass and stars
8. **Floating Isles** — 11 differences above the clouds, the hardest hunt

Difficulty climbs by count, by smaller differences, and by subtler pairs:
colours, counts, directions, moon phase, clock hands, telescope angle.

## How it plays

- **Click either twin** where they differ. A find pops a numbered marker on both
  panels, bursts sparkles, and chimes one pentatonic note higher per streak.
- **Wrong clicks cost 5 seconds** and break the streak. Streaks raise every find.
- **Hint (H)** shrinks a ring around one hiding difference for a few seconds, costing 10 seconds.
- **Magnifier lens (L)** magnifies either twin 2× under your cursor.
- **Keyboard play**: arrow keys move the crosshair, Tab switches twin, Enter guesses.
- **Modes**: Campaign (timed per world), Rush (short clock, double score),
  Zen (no clock). Stars per world, an atlas map, and a finale grade.
- All art is procedural canvas work and all sound is synthesized WebAudio:
  the game runs offline from static files with no network request.

## Run it

```sh
node serve.ts          # serves game/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in build
```

## Layout

- `game/index.html` — the page; `game/src/` — one job per file:
  `primitives.js` (drawing shapes), `scenes.js` (the eight twin worlds),
  `diffs.js` (difference variants), `state.js` (campaign, score, clock),
  `render.js` (frame, panels, markers, lens, screens), `input.js`
  (mouse + keyboard), `particles.js`, `audio.js`, `shots.js`, `main.js`.
- `main.ts` — copies `game/` and `screenshots/` out and writes `dossier.json`.
- `screenshots/` — real renders of the game, cover first.
