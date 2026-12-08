---
status: accepted
---

# 0005: Progressive Mission/Arsenal Unlocks Derived from `completedMissions` & Vanity Purity

> **Update:** the arsenal later grew to 13 weapons and 9 passives, and the `M1`–`M6` unlock range below now extends across all of `M1`–`M10`. Each mission grants items on first clear (`M1`–`M6` two each, `M7`–`M10` one each). The authoritative mapping is `MISSION_ARSENAL_UNLOCKS` in `src/game/unlocks.ts`.

## Context

We wanted post-mission progression to feel genuinely rewarding—progressively unlocking campaign missions (`M1` → `M10`), Arsenal weapons and passives, and Endless Patrol enemy archetypes—while preserving the game's core parody joke: **Vanity Level** and **Fake Stats** (including **Czech Republic Popularity**, permanently stuck between `48%` and `52%`) exert **0% effect** on combat math.

Two tensions existed:

1. Tying real Arsenal unlocks to `Vanity Level` would violate the `0% COMBAT EFFECT` parody promise and could allow grinding dog tags on failed `M1` runs to unlock late-game gear early.
2. Storing separate persisted flags for `unlockedMissions`, `unlockedWeapons`, `unlockedPassives`, and `unlockedHostiles` in `localStorage` would risk save-schema drift across migrations and URL-override test sessions (`?mission=N`).

## Decision

1. **Derive All Real Unlocks Purely from `completedMissions`**:
   - Sequential mission availability (`unlockedMission`), Arsenal weapon/passive eligibility (`computeUnlockedUpgrades`), and Endless Patrol regular hostile pools (`computeUnlockedRegularHostiles`) are pure functions of `completedMissions` (`src/game/unlocks.ts`, `src/game/missions.ts`).
   - `M1` starts with a balanced 3-weapon / 3-passive starter kit (`CZ BREN 2`, `800,000 Shells`, `Throwing Rambo Knife`, `Lumberjack Physique`, `Pilsner Hydration`, `NAFO Fella`), with remaining gear unlocking on first-time `M1`–`M6` clears.
   - Explicit URL overrides (`?mission=N`) synthesize an in-memory `effectiveCompletedMissions` for that session (`1..(N-1)`), keeping headless Playwright and DevLab workflows seamless without mutating saved progress.
   - If `GameScene` is launched without `completedMissions` in its deploy payload (e.g., direct test harness boot), it defaults to all upgrades/hostiles unlocked.
2. **Keep `Vanity Level` & `Fake Stats` 100% Cosmetic**:
   - `Vanity Level`, the 6 `Fake Stats`, and the **Czech Republic Popularity (`48%–52%`)** live poll meter remain strictly cosmetic.
   - Both systems are celebrated together inside the 3-beat **Dog Tag Audit** (`PostMissionLevelUp.tsx`): Beat 1 cascades `Vanity Level`, Beat 2 fills `Fake Stats` + `Czech Republic Popularity`, and Beat 3 (on first-time victories only) slams in the newly unlocked **Arsenal** and **Hostile Intel** cards.
3. **M4 Plot-Twist Spoiler Guard**:
   - Clearing `M4` unlocks `RM-70 Vampire` (`mlrs`), but deliberately withholds `M5` Hostile Intel in Beat 3 so the Fake Final-Victory → Act II Plot Twist lands unspoiled.

## Consequences

- Existing saves remain 100% compatible without save version bumps; any already-cleared mission automatically grants its corresponding Arsenal and Hostile Intel unlocks.
- The parody integrity of `Vanity Level` (`0% COMBAT EFFECT`) is preserved while giving players tangible, earned progression after every mission clear.
