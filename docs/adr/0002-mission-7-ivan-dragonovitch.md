---
status: superseded
---

# 0002: Mission 7 Architecture & Integration Plan (Superseded by Imperial Petrograd / Kateřina II. Veliká; Deferred to `M8`)

> **Implementation Note:** The pure decoupled boss module architecture proposed below was adopted for **Mission 7 (`M7 — Imperial Petrograd`)**, which shipped with **Kateřina II. Veliká (CARS-BOT 3000)** (`src/game/catherineBoss.ts`, `sectorId: "imperial_city"`, `180s` spawn). The **Ivan Dragonovitch** (`dragoBoss.ts`, `krasnoyarsk_arena`) concept below is retained as a deferred **Mission 8 (`M8`)** expansion candidate.

We originally proposed extending the data-driven campaign (`src/game/missions.ts`) from 6 missions (`M1`–`M6`) to 7 missions by adding **`SIBERIAN EXPRESS`**, featuring **Ivan Dragonovitch** (`drago`, inspired by _Ivan Drago_ in _Rocky IV_) as a 2-stage, 3-phase Mission Target deploying at `04:00` (`240s`).

## Considered Options

- **Reuse Baba Yaga's `LivingTreeMaze` directly as birch trees**: Lowest code cost, but breaks the _Rocky IV_ Soviet sports-lab fantasy inside Krasnoyarsk Ice Palace.
- **Dedicated pure boss & arena ring module (`src/game/dragoBoss.ts`) (chosen)**: Mirrors `mechBoss.ts`, `volokovBoss.ts`, and `babaYagaBoss.ts` by keeping phase transitions, `haymaker_lunge` / `apollo_breaker` path math, `ring_ropes` square turnbuckle geometry, doping puddle placement, and **Whirlpool Glove Jam** stagger eligibility 100% pure and unit-tested in Vitest before wiring into Phaser.
- **Bonus-only side mode vs. main campaign slot**: Making `M7` a first-class `MissionId = 7` in `MISSIONS` keeps all missions immediately selectable (per `ADR-0001`) while expanding `ENDLESS_BOSS_ROTATION` to 6 major bosses.

## Proposed Architecture Touchpoints

1. **Pure Boss Logic (`src/game/dragoBoss.ts` + `src/game/dragoBoss.test.ts`)**:
   - Export pure constants and functions (`resolveDragoStage`, `resolveDragoPhase`, `selectNextDragoAttack`, `getDragoAttackTuning`, `computeRingTrapTurnbuckles`, `isPointAgainstRingRope`, `computeDopingPuddleTargets`, `canTriggerDragoStagger`, `getDragoAttackQuote`).
   - Guarantee zero per-frame allocations inside `EnemySystem.ts` by pre-allocating fixed-size pools for **4 Ring Turnbuckles / Ropes** and **8 Doping Puddles**.
2. **Campaign Data & Save Compatibility (`src/game/missions.ts`, `src/game/save.ts`, `src/game/types.ts`)**:
   - Extend `MissionId` to `1 | 2 | 3 | 4 | 5 | 6 | 7`, `MissionObjectiveKind` with `"drago"`, `SectorId` with `"krasnoyarsk_arena"`, and `EndlessBossKind` with `"drago"`.
   - Preserve existing `M1`–`M6` completion flags cleanly in `save.ts` (`getCompletedMissionCount` dynamically checks `MISSIONS.length`, requiring no destructive migration if `M7` is appended at index 6).
3. **Subsystems & Graphics (`EnemySystem.ts`, `TerrainSystem.ts`, `EnemySpriteBuilder.ts`, `parodyPalettes.ts`, `audio.ts`)**:
   - `EnemySpriteBuilder.ts`: Bake `drago` 2-frame directional sprites (`_r_0/1`, `_l_0/1`) plus `<50% HP` / Stage 2 shirtless rage frames (`_dmg_*`) with upright `СССР` / `Z` lettering.
   - `TerrainSystem.ts`: Add `krasnoyarsk_arena` ice-spotlight preset and optional `ice_slick` ground patches (using the same deterministic placement guardrails around `spawnX, spawnY`).
   - `GameScene.ts`: Add deterministic verification probes on `window.__flannel` (`spawnDrago`, `triggerDragoAttack`, `triggerDragoStagger`, `getDragoState`, `spawnRingTrapAt`) matching `M4`–`M6` Playwright workflows.

## Consequences

- **Consistent Boss Counterplay Grammar**: Baiting a boss dash into the **Washing Machine Decoy** (`Decoy Drift Crash` in `M4`, `Mortar Spin-Out` in `M6`, **Whirlpool Glove Jam** in `M7`) forms a cohesive, readable tactical identity across the entire late-game campaign.
- **Deterministic Testability**: Separating `dragoBoss.ts` and `RingTrap` collision math from Phaser guarantees fast Vitest coverage of soft-lock prevention, rope bounce normals, and stagger cooldowns prior to browser verification.
