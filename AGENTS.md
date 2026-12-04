# Agent Guidelines: Operation: Flannel Storm

Welcome to **Operation: Flannel Storm**, a 16-bit retro parody bullet heaven game featuring General Pavel's one-button flannel ambush and 5-mission campaign. See `GLOSSARY.md` for canonical domain terminology.

---

## 1. Project Technology Stack

- **Framework**: React 19 (HUD, campaign menu, codex sheets, overlays, dialogs)
- **Game Engine**: Phaser 3.88+ (Canvas / WebGL rendering, arcade physics, camera tracking)
- **Bundler & Tooling**: Vite 8, TypeScript 5.7+, Tailwind CSS v4, Prettier 3.5+
- **Testing**: Vitest 3+ for unit testing (`src/game/**/*.test.ts`)
- **Audio**: Web Audio API with procedural synthesis (`src/game/audio.ts`)
- **Persistence**: Client-side `localStorage` with defensive number & campaign sanitization (`src/game/save.ts`)

---

## 2. Core Architecture & Subsystems

The codebase follows a modular, decoupled architecture:

1. **Phaser & React Decoupling (`src/game/eventBus.ts`)**:
   - Communication between the Phaser game loop (`GameScene.ts`) and React UI (`GameApp.tsx`) is strictly conducted through `bus`.
   - Phaser emits `stats-update`, `trigger-level-up`, `level-clear`, `tactical-banner`, `game-over`, and listens to `deploy`, `select-upgrade`, `reroll-upgrade`, `pause-game`, `resume-game`, `continue-endless`, `set-muted`, `set-shake`, `quit`.
   - Never directly mutate React state from Phaser scenes or vice versa.

2. **Campaign Missions (`src/game/missions.ts`, `src/game/mechBoss.ts`, `src/game/volokovBoss.ts`)**:
   - Defines all 5 campaign operations (`M1` Decapitation Strike w/ 3 Enemy Generals at 60s/120s/180s, `M2` Balloon Buster w/ 3x Inflatable S-400 Decoys at 55s/115s/175s, `M3` Zombie Warlord w/ Big Zombie Prigozhin Clone at 210s, `M4` Nu, Pogodi! Katyusha w/ General Volokov & Katyusha at 210s, `M5` Iron Kremlin w/ Mecha-Vlad MK-Z Battle Mech at 240s).
   - Pure data-driven specs & gating helpers (`canSpawnPrigozhin`, `canSpawnPutinMech`, `canSpawnVolokov`, `canRollRandomGeneral`, `rollHostileKind`, `pickMissionSquadRush`, `getDueVanguardSquad`, `getMissionHudCue`, `isCampaignComplete`) keep mission exclusivity, Unit Rosters, Deployment Sectors, and HUD countdowns deterministic and unit-tested.

3. **Game Systems (`src/game/systems/`)**:
   - `EnemySystem.ts`: Handles 16 hostile archetypes, wave progression, dynamic squad rushes, riot shield mechanics, Prigozhin Clone AI, **Mecha-Vlad MK-Z** Battle Mech AI (mini-nuke drops + fallout, 20m table stomps, shoulder rocket salvos, rotary Vulcan laser sweeps, Red-Line Nova), and **General Volokov & Katyusha** AI (Katyusha rocket barrages, blinding/damaging cigarette smoke clouds, drift charges, hurricane salvos).
   - `WeaponSystem.ts`: Manages weapon cooldowns, volleys (CZ BREN 2, 155mm artillery, FPV drones, BMW GS charges, RM-70 MLRS), and pause-safe accumulated simulation timers.
   - `LootSystem.ts`: Controls pickup spawning (dog tags, pilsner kegs, smashing caches), magnetic pull curves, XP consolidation, and the NAFO Shiba companion AI.
   - `TerrainSystem.ts`: Generates multi-biome steppe sectors, Siverskyi River + bridges, Rasputitsa mud bogs, Living Sunflower patches, smashable caches, and the 5 capturable Ukrainian Rally Flags.
   - `FxSystem.ts`: Orchestrates particle effects, procedural explosions (`src/game/fx/`), and a pre-allocated pool of floating combat damage numbers.

4. **Procedural Pixel Graphics (`src/game/graphics/`)**:
   - Canvas-based 16-bit sprite builders (`HeroSpriteBuilder.ts`, `EnemySpriteBuilder.ts`, `K9SpriteBuilder.ts`, `SpriteFactory.ts`) generate 2-frame directional sprites (`_r_0`, `_r_1`, `_l_0`, `_l_1`) and `<50% HP` battle-damaged states with upright stencils and zero runtime external sprite-sheet failures.

5. **Pure Logic & Unit Tests (`src/game/rules.ts`, `src/game/missions.ts`, `src/game/rules.test.ts`, `src/game/missions.test.ts`)**:
   - Keep game formulas (XP curves, pressure, mission schedules, damage multipliers, rank titles, Flannel Fear, sunflower camo) pure and decoupled from Phaser / DOM.
   - Every modification to game progression or mission formulas must be validated with Vitest tests.

6. **Spatial Partitioning (`src/game/spatial/SpatialGrid.ts`)**:
   - Pairwise enemy separation and proximity queries must use the 2D Spatial Hash Grid ($O(N)$) with pre-allocated `Int32Array` linked lists (zero per-frame allocations).

7. **Audio System (`src/game/audio.ts`)**:
   - Uses procedural Web Audio oscillator synthesis (no external audio assets).
   - Manages audio timeouts with explicit lifecycle tracking (`timers: number[]`) to prevent dangling audio leaks when muted or destroyed.

8. **Browser Verification Hook (`window.__flannel`)**:
   - `GameScene.ts` exposes a typed debug/test probe on `window.__flannel` (`spawnEnemy`, `spawnPrigozhin`, `spawnMech`, `triggerMechAttack`, `spawnVolokov`, `triggerVolokovAttack`, `spawnSmokeCloudAt`, `advanceTime`, `damageBoss`, etc.) for deterministic headless browser testing via Playwright.

---

## 3. Development & Verification Workflow

Always verify your changes before finishing tasks:

```bash
# Run test suite
npm test

# Verify TypeScript types
npm run typecheck

# Check ESLint & Prettier formatting
npm run lint
npx prettier --check .

# Verify production build
npm run build
```

---

## 4. Coding Standards & Best Practices

- **Zero-Allocation Gameplay Loops**: Avoid creating temporary objects, arrays, or closures inside high-frequency `update()` cycles to prevent garbage collection frame drops.
- **Simulation Time Over Wall Time**: Drive in-world visual ticks (e.g., flame animations, cooldowns) from delta time `dt` rather than `performance.now()` so pause states freeze cleanly.
- **Defensive Type Safety**: Strict TypeScript typings for all events on `bus`, texture frame sizing, and game states.
- **Pure CSS / Tailwind for UI**: Keep retro arcade aesthetic consistent with Tailwind v4 classes and `src/styles.css`.
