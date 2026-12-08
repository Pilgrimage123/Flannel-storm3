# Arsenal Expansion Retrospective (8 New Weapons & Passives)

Commit `1ea02a8` on `main` added 5 weapons and 3 passives to General Pavel's arsenal (`WeaponId` 8 → 13, `PassiveId` 6 → 9). This document records what shipped, what was verified, what was **not** verified, and what to do next. Balance rules come from `docs/adr/0010-in-arena-upgrade-balance-model.md`, covert rules from `docs/adr/0001-covert-weapons-in-flannel-stealth.md`, and boss pacing from `docs/adr/0007-boss-survivability-and-visibility-gates.md`.

## 1. What Shipped

| ID          | Name                   | Type    | Mode       | Unlock | Niche                                                     |
| ----------- | ---------------------- | ------- | ---------- | ------ | --------------------------------------------------------- |
| `kegs`      | Chained Pilsner Kegs   | Weapon  | Loud       | M2     | Persistent orbiting melee/bodyguard                       |
| `sandals`   | Socks in Sandals       | Passive | n/a        | M4     | Movement-charged chain lightning, speed, wind-pull resist |
| `vortex`    | Spin-Cycle Singularity | Weapon  | Loud       | M5     | Gravity pull / crowd grouping                             |
| `lasereyes` | Laser-Eyed Pavel       | Weapon  | Loud       | M6     | Continuous sweeping beam                                  |
| `cz75`      | CZ 75 "Shadow"         | Weapon  | **Covert** | M7     | Ricochet chain                                            |
| `viktor`    | MR-2 Viktor            | Weapon  | Loud       | M8     | Flak AoE + hostile-bullet deletion                        |
| `vera`      | VERA-NG Passive Radar  | Passive | n/a        | M9     | Decoy radius, hunter/stagger damage, stagger extension    |
| `sunflower` | Sunflower Diplomacy    | Passive | n/a        | M10    | Rally Flag / sunflower tempo, Pocket Seeds                |

Before this work, M7–M10 granted nothing. They now each grant one item. Total unlockable upgrades after M10: 22.

Every item has an Article 5 Ambush behavior (weapons) and `en`/`cs`/`uk` copy. Pure helpers live in `src/game/rules.ts` and `src/game/upgradeBalance.ts`. Weapon runtime state lives in `WeaponSystem.ts`.

## 2. Verification Status

**Verified (automated):** `npm test` (221 tests), `npm run typecheck`, `npm run lint`, `npm run build`, Prettier on touched files.

**Not verified:**

- **Nothing was played in a browser.** No Playwright or manual run exercised any of the 8 items. All gameplay behavior (beams, vortices, kegs, ricochets, lightning, flak) is untested at runtime.
- No `window.__flannel` probes were added for the new items, so they cannot be driven deterministically.
- The ADR-0010 envelope test (`<= 3.2×` spread at R1/R3/R5, `<= 1.85×` per-rank step, `>= 3.5×` R1→R5) passes, but it measures **modeled** DPS formulas in `evaluateWeaponRankMetrics`, not in-game output. The models for `lasereyes`, `vortex`, and `kegs` are rough heuristics.
- Test counts did not grow (221 before and after) because new assertions were added inside existing `it` blocks.

## 3. Known Gaps and Deviations

These are discrepancies between the brainstormed design and what was implemented. Treat them as the first things to fix.

1. **`sandals` hazard resistance only affects M10 Open Window pull.** The pitch also promised immunity to Rasputitsa mud bogs and curbs. Only `getVladimirPlayerPull` is scaled. Mud/curb slowdowns are untouched, so the "all-terrain" fantasy is partly unimplemented, and the passive's text overstates it for M1–M9.
2. **Keg hit cooldown keyed on a guessed field.** `tickKegs` and `triggerStaticShock` read `s.getData("ed")?.id` and fall back to the loop index. If `"ed"` is not the real data key, the fallback is unstable (indices shift as enemies die), causing keg multi-hits or missed cooldowns and incorrect lightning de-duplication. Verify against `EnemySystem.ed()`.
3. **Zero-allocation rule (AGENTS.md §4) is violated** in new code:
   - `triggerStaticShock` allocates a `Set` and a `points` array per shock.
   - `findHostileBulletCluster` is O(n²) over hostile bullets per call.
   - `tickKegs` iterates `Map` entries each frame and uses `delete`/`set` while iterating.
   - `ambushViktor`/`fireViktorFlak` create closures per burst.
4. **`pullNonBossToward` moves sprites by writing `x`/`y` directly**, bypassing arcade physics, solid blocks, river, and Maze Tree collisions. Enemies can be dragged through walls.
5. **`lasereyes` and `vortex` ignore the off-screen sightline gate (ADR-0007)** for beam/AoE damage. The beam checks range only; vortex `aoe` is radius-based. Only the sandal lightning has a (loose, 520px) boss distance check, and it does not use `isEnemyVisibleOnScreen`.
6. **Laser-Eyes lighthouse Ambush bypasses stealth gating** by design, but plain sweeps are cancelled the frame stealth starts, which can cut a sweep short with no feedback.
7. **`triggerFearAt` reuses `triggerFearWave` with a fixed `0.25` loot-drop chance.** This was not tuned and may inflate dog-tag income at MK.V.
8. **ADR/doc drift:** ADR-0005 still says the starter kit expands "across M1–M6", ADR-0010 still says "all 8 weapons", and `AGENTS.md` still lists the old arsenal. Only `GLOSSARY.md` was updated.
9. **Unlock redistribution changed early progression.** `kegs` (M2) and `sandals` (M4) shift power earlier than the "Act II reward" framing used for the first four items. M4's Beat 3 unlock card now shows two items.
10. **Audio rename:** an existing `laserSweep()` (Catherine's laser) collided with the planned name, so Pavel's beam uses `pavelEyeLaser()`. Nothing is wrong, but the naming is inconsistent with `cz75Shot`/`viktorFlak`.

## 4. Recommendations

### Priority 1: Prove it works (do first)

- Add `window.__flannel` probes: `grantWeapon(id, rank)`, `grantPassive(id, rank)`, `getWeaponOverlayState()`, and per-item state getters (`getVortexState`, `getKegState`, `getLaserState`).
- Write a Playwright smoke spec per item: grant at R1 and R5, spawn a cluster of regulars, assert damage dealt, assert no console errors, and assert `weaponOverlayGfx` is cleared on pause and on scene restart.
- Run each item against at least one multi-phase boss (M6, M10) to confirm Phase Gates and the soft-cap still hold with continuous-tick damage.

### Priority 2: Fix correctness gaps

- Resolve §3 items 1, 2, 4, and 5 (mud/curb resist, entity id key, physics-safe pull, sightline gate).
- Replace the keg `Map` with a per-enemy `Float32Array` cooldown indexed by `EData.id` (bounded pool), and the lightning `Set` with a small pre-allocated `Int32Array` scratch.
- Use `SpatialGrid` for `findHostileBulletCluster` instead of a nested loop.

### Priority 3: Balance with real data

- Add a headless benchmark harness that runs each weapon for N seconds against the three ADR-0010 benchmarks (Early Skirmish, Mid-Mission Swarm, Late Mission Target) and reports measured DPS next to `evaluateWeaponRankMetrics`. Update the formulas or constants to match.
- Likely hotspots to check first: `kegs` at R5 (5 kegs × `0.45s` cooldown can far exceed the `min(2.6, hitsPerSec)` cap in the model), `vortex` R5 `count: 2` stacking `aoe` ticks, and `lasereyes` Ambush (`2.0s`, `1.2×` tick, 360°) against swarms.
- Revisit `vera` (+30% at R5 vs hunters/staggered bosses) against ADR-0007's `2×` counterplay DPS ceiling: the two compound.
- Consider capping combined `sunflower` + Rally Stand + Ghost Morale damage and speed.

### Priority 4: Documentation

- Write **ADR 0011** covering: 13-weapon/9-passive roster, new archetypes (channeled beam, gravity pull, orbitals), the M2–M10 unlock redistribution, and why unlock slots were moved.
- Update ADR-0005 and ADR-0010 wording, `AGENTS.md` (arsenal, unlock list, `window.__flannel` list), and `docs/mission-design-guide.md` with notes on which new items interact with which bosses.

### Priority 5: Design follow-ups

- Add Arsenal/Codex art for the 8 items (the loadout dock currently shows text labels only).
- Add Endless Patrol–specific synergy hooks (e.g., Spin-Cycle vortex + `800,000 Shells` / `CZ 75` ricochet combo callouts).
- Consider evolution/pairing mechanics (e.g., `kegs` + Pilsner Hydration) so the roster rewards combinations, not just stacking.
- If the 13-weapon pool dilutes level-up drafts, add pool weighting or a "banish" action, since draft variance now matters more.
- Keep the M7–M10 "one reward per mission" cadence for future items so late-game clears stay rewarding.

## 5. Suggested Next Session Checklist

1. Add the probes and a Playwright smoke test (P1).
2. Fix the entity-id key and physics-safe pull (P2).
3. Run the benchmark harness and retune `kegs`, `vortex`, `lasereyes` (P3).
4. Write ADR 0011 and sync `AGENTS.md` and `GLOSSARY.md` (P4).
5. Re-run `npm test`, `npm run typecheck`, `npm run lint`, `npx prettier --check .`, `npm run build`.
