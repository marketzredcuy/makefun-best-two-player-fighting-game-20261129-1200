# makefun-best-two-player-fighting-game-20261129-1200

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/marketzredcuy/makefun-best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/marketzredcuy/makefun-best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**ASHFALL DUEL** — a complete two-player fighting game on one keyboard, set on the rim of a volcano. Six original fighters, three arenas, best of three rounds with a 99-second timer. Every fighter has a distinct silhouette and move set: a fast jab, a long heavy with real recovery, a projectile on cooldown, a block that eats chip damage, a double-tap dash, and a super that only fires on a full meter. Hits stop the action for a frame, sparks fly, the screen shakes, and a round ends with a K.O. banner and a winner's pose.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## How to play

- **P1:** A/D move, W jump, S block, F jab, G heavy, H fireball, J super (meter full)
- **P2:** ←/→ move, ↑ jump, ↓ block, NUM 1 jab, NUM 2 heavy, NUM 3 fireball, NUM 0 super
- Double-tap a direction to dash. M mutes sound. Enter starts, Esc goes back.
- Pick a fighter each on the select screen (or click a card), pick an arena, then fight: first to two rounds takes the match. Blocking holds the line but still takes chip damage; jumping over a fireball beats blocking it; a full meter turns one opening into a super.

## The fighters

- **KALA, Ember Brawler** — balanced fists, the all-rounder.
- **SENJA, Dusk Blade** — longest reach, a katana that punishes whiffs.
- **BARA, Magma Brute** — slow, 110 HP, the hardest single hits.
- **TIRTA, Tide Monk** — the fastest fireball, a whip with deceptive range.
- **ANGIN, Storm Dancer** — fastest feet and the only double jump.
- **BATU, Stone Guardian** — 115 HP, a wall that hits back.

## Layout

- `game/index.html` — page and canvas
- `game/src/config.js` — constants, timing, controls
- `game/src/random.js` — seeded random numbers
- `game/src/fighters.js` — the six fighters and three arenas (data)
- `game/src/combat.js` — fighters, projectiles, particles, the match state machine
- `game/src/ai.js` — the autopilot that stages screenshot scenes
- `game/src/render.js` — all canvas drawing: stages, fighters, HUD, menus
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesized sound effects (WebAudio, no files)
- `game/src/shots.js` — staged screenshot scenes (real rules, fixed seeds)
- `game/src/main.js` — boot and the screen state machine
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)
- `screenshots/` — 4 real renders of the game's own code: cover (mid-fight fireball), select (six-fighter roster), clash (projectiles meeting, low health), K.O. (deciding blow)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
