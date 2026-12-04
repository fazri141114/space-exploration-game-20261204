[![Make the best space exploration game](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/fazri141114/space-exploration-game-20261204/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/fazri141114/space-exploration-game-20261204/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

# Nusantara Drift — Survey of the Pelangi System

A complete, original space exploration game for make.fun's
[Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
bounty. Pilot the survey ship **KRI Bintang Kejora** across the Pelangi system:
chart eight worlds, gather data, minerals and credits, mind your fuel, and
bring the discovery log home to Merdeka Station.

## How to play

- **W A S D / arrow keys** — thrust and steer (the ship drifts; braking matters)
- **S / down arrow** — brake
- **SPACE** — scan pulse, pings the system around you
- **E** — survey a world when you are close and slow
- **Click** — set a navigation marker
- **Mouse wheel** — zoom the star map
- **R** — restart

Survey all eight worlds before your fuel runs out. Dock at Merdeka Station to
refuel and repair. Asteroids in the Karang Belt will cost you hull.

## The worlds

| World | What it holds |
| --- | --- |
| Pelangi | Helium-3 from a banded gas giant |
| Samudra | An ocean with something singing under the ice |
| Api | Rare metals in volcanic flows |
| Rimba | Bio samples with unknown DNA |
| Es | Ice cores, a million-year climate record |
| Pasir | A desert ruin and the first relic |
| Karang Belt | A drifting ore-hauler, cargo intact |
| Bulan Kecil | The survey beacon that completes the map |

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network request: `game/` is plain static files, and every
sound is synthesised in the browser with WebAudio.

## Screenshots

`?shot=start` title screen · `?shot=play` mid-survey flight ·
`?shot=survey` surveying the ruins of Pasir · `?shot=end` mission complete.

## Entry

Built for the make.fun bounty **best-space-exploration-game-20261204-1200**
($175, 50 places, deadline 7 December 2026). `main.ts` hands the game in
with the vendored `vendor/makefun-game.ts` dossier library.
