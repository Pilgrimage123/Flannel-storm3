# 0001: Data-Driven Campaign Missions and Gradual Roster Gating

- **Status**: accepted (partially superseded by 0005)

> **Superseded in part by [ADR-0005](./0005-progressive-unlocks-and-vanity-purity.md):** missions are no longer all unlocked from the start; they unlock sequentially from `completedMissions`, and Act II (`M5`–`M10`) stays hidden until `M4` is cleared. The data-driven `MissionDef` / Unit Roster / Vanguard Squad decision still stands.

We keep all seven campaign missions (`M1`–`M7`) unlocked from the start for immediate arcade replayability, while gating regular hostile **Unit Rosters** progressively per mission (`M1` light infantry/vehicles → `M6` full combined arms + Haunted Birchwood Hollow → `M7` Imperial Petrograd Ruins) and driving all mission schedules, **Deployment Sectors**, wave weights, and mid-mission **Vanguard Squads** purely from `src/game/missions.ts`.

## Considered Options

- **Sequential mission locking**: Locking `M2`–`M7` behind prior clears would enforce progression, but blocks quick testing and casual arcade jumping to favorite bosses. Keeping all missions unlocked while labeling Threat Tiers and `NEW:` unit tags preserves accessibility without losing the escalating learning curve.
- **Hardcoded mission branches in `EnemySystem.ts`**: Previously `EnemySystem` hardcoded mid-mission `VANGUARD S-400 BATTERY` spawns and shared one global `rollKind()` table across every mission, making missions feel identical except for the final boss. Moving rosters, terrain presets, wave weights, and Vanguard Squads into `MissionDef` eliminates per-mission `if/else` sprawl and keeps all mission rules unit-testable in `missions.test.ts`.

## Consequences

- **Endless Patrol** explicitly overrides the active mission's Unit Roster to unlock all 17 regular hostiles (`ALL_REGULAR_HOSTILES`) and rotate across all 6 major bosses (`boss`, `prigozhin`, `volokov`, `mech`, `babayaga`, `catherine`).
- Reordering early mission slots (`M2`–`M5`) required a `version: 1 → 2` save migration in `src/game/save.ts` so existing `completedMissions` badges remain accurate.
