# Agent Guidelines: Operation: Flannel Storm

Welcome to **Operation: Flannel Storm**, a 16-bit retro parody bullet heaven game featuring General Pavel's one-button flannel ambush and 10-mission liberation campaign. See `GLOSSARY.md` for canonical domain terminology and `docs/mission-design-guide.md` for our Mission 5–10 retrospectives and future mission design playbook.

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

2. **Campaign Missions & Boss Logic (`src/game/missions.ts`, `src/game/campaignBosses.ts`, `src/game/balloonTankBoss.ts`, `src/game/volokovBoss.ts`, `src/game/mechBoss.ts`, `src/game/babaYagaBoss.ts`, `src/game/catherineBoss.ts`, `src/game/kadyrovBoss.ts`, `src/game/vladimirBoss.ts`)**:
   - Defines all 10 campaign operations split into Act I (`M1`–`M4`) and hidden Act II (`M5`–`M10`, hidden from the menu, Field Manual, Arsenal, and URL overrides until `M4` is cleared): `M1` Decapitation Strike w/ 3 named Oligarch Generals at `60s/120s/180s`, `M2` Balloon Buster w/ 3 escalating Inflatable S-400 Decoys at `55s/115s/175s`, `M3` Zombie Warlord w/ 2-phase Big Zombie Prigozhin Clone at `210s`, `M4` Tsar-Tank Apocalypse w/ ultra-short fake-out morale prank boss **Supreme Tsar-Tank MK-9000 [Putin Body Double #7]** at `40s` (unlocking the Fake Final-Victory → Plot-Twist Reveal), `M5` Nu, Pogodi! Katyusha w/ General Volokov & Katyusha at `210s`, `M6` Iron Kremlin w/ Mecha-Vlad MK-Z piloted by Putin Body Double #4 at `240s`, `M7` Baba Yaga's Labyrinth w/ 2-stage Baba Yaga [Flying Mortar → Izbushka MK-Z] at `240s`, `M8` Imperial Petrograd w/ 3-phase **Kateřina II. Veliká (CARS-BOT 3000)** at `180s`, `M9` TikTok Suburb w/ 3-phase **Generálplukovník Ramzan „Don“ Kadyrov, Ničitel semaforů** at `180s`, and `M10` Pán Dlouhého Stolu w/ 3-phase true campaign final boss **Vladimír, Pán Dlouhého Stolu** at `180s` (`Zlatý mramorový sál · Kreml`).
   - Pure data-driven specs & gating helpers (`canSpawnPrigozhin`, `canSpawnBalloonTank`, `canSpawnVolokov`, `canSpawnPutinMech`, `canSpawnBabaYaga`, `canSpawnCatherine`, `canSpawnKadyrov`, `canSpawnVladimir`, `canRollRandomGeneral`, `areHiddenMissionsUnlocked`, `getVisibleMissions`, `getVisibleCampaignSummary`, `clampVisibleMissionId`, `rollHostileKind`, `pickMissionSquadRush`, `getDueVanguardSquad`, `getMissionHudCue`, `isCampaignComplete`) keep mission exclusivity, Act I/II visibility, Unit Rosters, Deployment Sectors, and HUD countdowns deterministic and unit-tested. Player-facing mission briefing copy (`description`, `shortObjective`, `tacticalTwist`, `deployBanner`, `newlyDeployedUnits`) intentionally omits exact spawn timers, counts, durations, and measurements (`docs/adr/0004-no-exact-numbers-in-mission-descriptions.md`).

3. **Game Systems (`src/game/systems/`, `src/game/enemyTactics.ts`)**:
   - `EnemySystem.ts`: Handles all 26 hostile archetypes (17 regular wave/minion hostiles organized into 6 tactical roles + 9 bosses), a wave-scaled **Crowd Attack Token Pool** (`max 3–5` concurrent enemy telegraphs), **Formation-Shaped Squad Rushes**, riot shield mechanics, M1 Named Target Generals (`Maj. Gen. Blyatov`, `Lt. Gen. Kopemax`, `Col. Gen. Washingov`, `PARADE DISGRACE!`, `LAUNDRY DAY KO!`), M2 Escalating S-400 Decoys (Radar Lock Cone, Air-Compressor Blowers, Rubber Pop-Mines, `PSHHHHHT! AIR LEAK!`, `BLOWER HOSE SEVERED!`), M3 2-Phase Big Zombie Prigozhin Clone (Stolen Shell Crates, Wagner Leap Slam, Rostov Mutiny Mortar Barrage, `SHOI-GUUU! HAMMER JAMMED!`), **Mecha-Vlad MK-Z** Battle Mech AI (piloted by Putin Body Double #4 while real Putin cowers in his Russian bunker: mini-nuke drops + fallout, 20m table stomps, shoulder rocket salvos, rotary Vulcan laser sweeps, Red-Line Nova, Overdrive `<=55% HP` Bunker Signal Relay Pylons, `BUNKER WI-FI EMP JAM!`, `20M TABLE TRIP!`), **General Volokov & Katyusha** AI, **Baba Yaga** AI, **Kateřina II. Veliká (CARS-BOT 3000)** AI, **Generálplukovník Ramzan „Don“ Kadyrov** AI, **Supreme Tsar-Tank MK-9000** prank boss AI, and **Vladimír, Pán Dlouhého Stolu** 3-phase final boss AI (Phase 1 rotating `430px` white table, 3 bullet-blocking orbiting washing machines, shifting harmless `"Červená linie"` bluff, `"FAKE"` propaganda bubbles; Phase 2 perpetually resetting `ZBÝVÁ: 3 DNY` timer, diesel-smoking Mecha-Medvěd dashes, friendly `12s` Blue-Yellow Tractor crash/stun; Phase 3 5 bunker doubles with real Vladimír panicking away + perimeter Open Windows pull; `0 HP` upward rocket escape `"ÚSPĚŠNÝ PŘESUN NA VÝHODNĚJŠÍ POZICE!"` + Golden Chest trophy `"ČERVENÉ TLAČÍTKO (BEZ BATEREK)"`).
   - `WeaponSystem.ts`: Manages weapon cooldowns, volleys (CZ BREN 2, 155mm artillery, FPV drones, BMW GS charges, RM-70 MLRS), Covert Weapon targeting in stealth, and pause-safe accumulated simulation timers.
   - `LootSystem.ts`: Controls pickup spawning (dog tags, pilsner kegs, smashing caches), collected `dogTags` accounting & victory vacuum sweep, magnetic pull curves, XP consolidation, and the NAFO Shiba companion AI.
   - `TerrainSystem.ts`: Generates multi-biome steppe, birchwood, `Imperial Petrograd Ruins`, `TikTok Suburb`, `Red Square Parade Field`, and `Golden Marble Hall` (`golden_hall`: marble checkerboard, gold grout, royal crimson carpets, central dais, 12 gilded pillars, 4 arched perimeter window frames) sectors, Siverskyi River + bridges, Rasputitsa mud bogs, Living Sunflower patches & perimeter rings, smashable caches, and the 5 capturable Ukrainian Rally Flags.
   - `FxSystem.ts`: Orchestrates particle effects, procedural explosions (`src/game/fx/`), and a pre-allocated pool of floating combat damage numbers (including gold `CRIT!` weak-spot pops).

4. **Procedural Pixel Graphics (`src/game/graphics/`)**:
   - Canvas-based 16-bit sprite builders (`HeroSpriteBuilder.ts`, `EnemySpriteBuilder.ts`, `K9SpriteBuilder.ts`, `SpriteFactory.ts`) generate 2-frame directional sprites (`_r_0`, `_r_1`, `_l_0`, `_l_1`), Bayer-dithered colossal boss art (`220×236` logical / `440×472` physical for Kateřina II. Veliká, `160×156` / `176×168` / `72×76` for Vladimír's 3 phases + `fake_bubble` / `golden_chest` props, `128×136` / `148×112` for Kadyrov & Cybertruck, `168×124` / `336×248` for Supreme Tsar-Tank MK-9000 & flat white-flag surrender pancake), and `<50% HP` battle-damaged states with upright stencils and zero runtime external sprite-sheet failures.

5. **Pure Logic & Unit Tests (`src/game/rules.ts`, `src/game/missions.ts`, `src/game/campaignBosses.ts`, `src/game/enemyTactics.ts`, `src/game/mechBoss.ts`, `src/game/volokovBoss.ts`, `src/game/babaYagaBoss.ts`, `src/game/catherineBoss.ts`, `src/game/kadyrovBoss.ts`, `src/game/balloonTankBoss.ts`, `src/game/vladimirBoss.ts`, `src/game/vanityProgression.ts`)**:
   - Keep game formulas (XP curves, pressure, mission schedules, boss phase/stagger/attack/counterplay math, 6 tactical enemy roles, Crowd Attack Token Pool, squad formations, Resistance Shield economy, damage multipliers, rank titles, Flannel Fear, sunflower camo, post-mission vanity level cascades) pure and decoupled from Phaser / DOM.
   - Every modification to game progression, mission formulas, or boss mechanics must be validated with Vitest tests.

6. **Spatial Partitioning (`src/game/spatial/SpatialGrid.ts`)**:
   - Pairwise enemy separation and proximity queries must use the 2D Spatial Hash Grid ($O(N)$) with pre-allocated `Int32Array` linked lists (zero per-frame allocations).

7. **Audio System (`src/game/audio.ts`)**:
   - Uses procedural Web Audio oscillator synthesis (no external audio assets).
   - Manages audio timeouts with explicit lifecycle tracking (`timers: number[]`) to prevent dangling audio leaks when muted or destroyed.

8. **Browser Verification Hook (`window.__flannel`)**:
   - `GameScene.ts` exposes a typed debug/test probe on `window.__flannel` (`grantDogTags`, `spawnEnemy`, `spawnMissionGeneral`, `triggerGeneralAttack`, `triggerGeneralStagger`, `getGeneralState`, `spawnS400`, `triggerS400Attack`, `triggerS400Stagger`, `getS400State`, `spawnPrigozhin`, `triggerPrigozhinAttack`, `triggerPrigozhinStagger`, `getPrigozhinState`, `spawnMech`, `triggerMechAttack`, `triggerMechStagger`, `getMechState`, `getTokenPoolState`, `spawnVolokov`, `triggerVolokovAttack`, `triggerVolokovStagger`, `getVolokovState`, `spawnSmokeCloudAt`, `spawnBabaYaga`, `triggerBabaAttack`, `triggerBabaStagger`, `getBabaYagaState`, `spawnLivingMazeAt`, `spawnCatherine`, `triggerCatherineAttack`, `exposeCatherineGears`, `triggerCatherineStun`, `spawnCyberTractor`, `spawnSunflowerSeed`, `getCatherineState`, `spawnKadyrov`, `triggerKadyrovAttack`, `brickKadyrovCybertruck`, `triggerKadyrovSlip`, `triggerKadyrovRetreat`, `revealKadyrovGasStation`, `getKadyrovState`, `spawnBalloonTank`, `triggerBalloonTankAttack`, `hitBalloonTank`, `getBalloonTankState`, `spawnVladimir`, `setVladimirHpRatio`, `triggerVladimirTractor`, `triggerVladimirRedLine`, `openVladimirWindows`, `getVladimirState`, `getResistanceShield`, `advanceTime`, `damageBoss`, `getEnemiesSummary`, `step`, `dump`, etc.) for deterministic headless browser testing via Playwright.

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
