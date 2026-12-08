# Agent Guidelines: Operation: Flannel Storm

16-bit retro parody bullet-heaven game: General Pavel's one-button flannel ambush and a 12-mission liberation campaign. Domain terms: `GLOSSARY.md`. Decisions: `docs/adr/`. Building a mission or boss: `docs/mission-design-guide.md`. Open defects and unbuilt ideas: `docs/backlog.md`.

## 1. Stack

React 19 (HUD, menus, overlays) · Phaser 3.88+ (rendering, arcade physics) · Vite 8 · TypeScript 5.7+ · Tailwind CSS v4 · Prettier 3.5+ · Vitest 3+ (`src/game/**/*.test.ts`) · Web Audio procedural synthesis (`src/game/audio.ts`) · `localStorage` persistence with defensive sanitization (`src/game/save.ts`).

## 2. Architecture rules

1. **Phaser ↔ React only through `bus`** (`src/game/eventBus.ts`, strongly typed). Phaser emits `stats-update`, `trigger-level-up`, `level-clear`, `tactical-banner`, `game-over`; it listens to `deploy`, `select-upgrade`, `reroll-upgrade`, `pause-game`, `resume-game`, `continue-endless`, `set-muted`, `set-shake`, `quit`. Neither side mutates the other's state.
2. **Missions and bosses are data-driven.** `src/game/missions.ts` defines all 12 missions: Act I `M1`–`M4`, Act II `M5`–`M11` hidden until `M4` is cleared, and `M12` (`Under Siege: Bunker Finale`) hidden until `M11` is cleared. Each boss has one pure module (`campaignBosses.ts` for `M1`–`M3`, `balloonTankBoss.ts`, `volokovBoss.ts`, `mechBoss.ts`, `babaYagaBoss.ts`, `catherineBoss.ts`, `kadyrovBoss.ts`, `historianBoss.ts`, `vladimirBoss.ts`, `seagalBoss.ts`) plus shared `enemyTactics.ts` and `bossDurability.ts`. Mission exclusivity, gating, and HUD cues live in `missions.ts` helpers. Briefing copy stays qualitative: no exact timers, counts or durations (ADR-0004).
3. **Systems** (`src/game/systems/`): `EnemySystem` (hostile and boss AI, waves, token pool, squad rushes), `WeaponSystem` (cooldowns, volleys, covert targeting), `LootSystem` (pickups, magnet, Shiba companion), `TerrainSystem` (sector presets, river, caches, Rally Flags), `FxSystem` (particles, pooled damage numbers).
4. **Procedural graphics only** (`src/game/graphics/`): sprites are built on canvas by the builders, with no external sprite sheets.
5. **Pure logic stays pure.** Formulas for progression, missions, boss phases and counterplay, enemy tactics, upgrade balance, and vanity live in Phaser-free, DOM-free modules. Every change to them ships with Vitest tests.
6. **Proximity queries use `SpatialGrid`** (`src/game/spatial/SpatialGrid.ts`, pre-allocated `Int32Array` linked lists).
7. **Audio timeouts are tracked** (`timers: number[]`) and cleared on mute and destroy.
8. **`window.__flannel`** is the typed Playwright probe in `GameScene.ts`. Its `Window["__flannel"]` declaration is the authoritative method list; extend it for every new boss or system you need to drive deterministically.

## 3. Verify before finishing

```bash
npm test
npm run typecheck
npm run lint
npx prettier --check .
npm run build
```

## 4. Coding standards

- **Zero-allocation gameplay loops**: reuse objects, arrays and closures inside high-frequency `update()` cycles.
- **Simulation time**: drive in-world ticks from `dt` so pause freezes them cleanly.
- **Defensive typing**: strict TypeScript for `bus` events, texture frame sizes and game states.
- **UI**: Tailwind v4 classes and `src/styles.css` carry the retro arcade look.
