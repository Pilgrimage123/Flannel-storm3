---
status: accepted
---

# 0014: Elite Mode Replay Difficulty & Dual-Track Progressive Pickup Unlocks

## Context

Under [0005-progressive-unlocks-and-vanity-purity.md](0005-progressive-unlocks-and-vanity-purity.md), `M1`–`M6` granted two Arsenal items per Normal clear while `M7`–`M10` granted one, and cleared missions had no higher-difficulty replay incentive beyond Endless Patrol. With 6 new battle arena pickups (3 **Tactical Pickups** and 3 ultra-rare **Jackpot Pickups**), we needed a progression model that:

1. Gives players a meaningful reason to replay cleared missions at higher stakes (**Elite Mode**).
2. Unlocks both Arsenal items and Arena/Jackpot Pickups gradually without breaking existing `v3` saves or the `M4` Act II spoiler guard.
3. Keeps Jackpot Pickups genuinely rare on a separate drop channel from Tactical Pickups.

## Decision

1. **Additive `eliteCompletedMissions` on `SaveData` (`v3`)**:
   - Store `eliteCompletedMissions?: number[]` alongside `completedMissions` with defensive sanitization in `src/game/save.ts`. Existing saves remain 100% compatible with `eliteCompletedMissions` defaulting to `[]`.
2. **Dual-Track Normal vs. Elite Unlocks (`src/game/unlocks.ts`)**:
   - **Normal first clears** unlock 1 primary Arsenal item per mission (`M1`–`M10`) plus the 3 **Tactical Pickups** (`M1` Freshly Pressed Flannel, `M3` Kyiv Grandma's Pickle Jar, `M5` Allied Tractor Keys).
   - **Elite first clears** unlock the 6 bonus Arsenal passives/weapons (`M1` Czech Optics, `M2` Chained Pilsner Kegs, `M5` Spin-Cycle Singularity, `M7` Socks in Sandals, `M8` Field Logistics, `M9` Laser-Eyed Pavel) plus the 3 **Jackpot Pickups** (`M3` NAFO Bonk-Squad, `M6` Golden Crowdfund Piggy Bank, `M10` Presidential `"KLID A ŘÁD!"` Megaphone).
   - `M4` Elite remains a playable comedy encore (`ELITE INFLATABLE`) with `balloon_tank` kept at `200 HP` and no gated combat unlock.
3. **Elite Mode Combat Envelope (`src/game/arenaPickups.ts`)**:
   - `ELITE_MODE_MODIFIERS` scales hostile HP (`1.35×`), speed (`1.15×`), damage (`1.25×`), wave density (`1.2×`), and non-prank boss HP (`1.25×`) while preserving Entrance Grace, Phase Gates, and Decoy/Ambush counterplay windows ([0007-boss-survivability-and-visibility-gates.md](0007-boss-survivability-and-visibility-gates.md)).
4. **Separate Tactical vs. Jackpot Drop Channels**:
   - Tactical Pickups use a `20 s` cooldown / max `2` active cap; Jackpot Pickups use a `48 s` cooldown / max `1` active cap, rolling only from unlocked pickups in `GameScene.ts` (defaulting to all unlocked in isolated test/DevLab boots).

## Consequences

- Every campaign mission (`M1`–`M10`) has a clear Normal reward and an earned Elite replay chase (except `M4`, which preserves its 40-second prank identity).
- Post-mission Beat 3 ceremonies (`PostMissionLevelUp.tsx`) celebrate both Arsenal and Arena/Jackpot Pickup unlocks for Normal and Elite clears.
