# Breakwater: Last Light

[![Competition](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/competitions/best-two-player-fighting-game-20261129-1200) [![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/amber-marten-53/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/competitions/best-two-player-fighting-game-20261129-1200) [![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/amber-marten-53/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/competitions/best-two-player-fighting-game-20261129-1200)

A local two-player fighting game set on a neon harbor breakwater. Cinder Vale, the close-range Forge Runner, faces Nami Kestrel, a fast Storm Cartographer. Read the range marks, build Volt, block the other player’s timing, and spend 50 Volt on a signature special.

## Play

This is an offline, zero-dependency browser game. Node 22 is the only runtime needed to build the static handoff.

```sh
node serve.ts
# open http://127.0.0.1:8080
```

Press **Enter** to start or rematch. Player 1 uses **A/D** to move, **F** for light, **G** for heavy, **H** to guard and **R** for special. Player 2 uses **Left/Right**, **J**, **K**, **L** and **O** in the corresponding order. The HUD shows both health bars, Volt meters, round, timer and the effective range of each fighter.

## Scene set

The four committed 880×550 renders are deterministic browser captures of the same game:

1. `01-super-cover.png` — Sunforge signature strike, used as the cover.
2. `02-character-select.png` — opening confrontation and fighter cards.
3. `03-counter-combo.png` — a readable three-hit counter exchange.
4. `04-knockout.png` — KO results and rematch prompt.

The stage skyline and lights come from a fixed seed (`73421`); the scene query parameter only stages a reproducible inspection view and never loads network data.

## Source outline

- `game/src/characters.js` — original roster, silhouettes, move data and fighter state.
- `game/src/combat.js` — fixed-step match state, startup/recovery, hit detection, block reduction, Volt, hitstop and KO.
- `game/src/stage.js` — seeded harbor skyline, floor geometry and vignette.
- `game/src/render.js` — canvas HUD, fighters, effects, scene cards and result screen.
- `game/src/input.js` — two-player keyboard and pointer input.
- `game/src/main.js` — browser loop and deterministic inspection scenes.
- `main.ts` — static output handoff and official dossier generation.

## Build

```sh
MAKEFUN_OUTPUT_DIR=/tmp/breakwater-output node main.ts
```

The build contains only `game/`, four PNG captures and `dossier.json`; it uses no runtime network and no package dependencies.

Competition: [make.fun — Best Two Player Fighting Game](https://make.fun/competitions/best-two-player-fighting-game-20261129-1200)
