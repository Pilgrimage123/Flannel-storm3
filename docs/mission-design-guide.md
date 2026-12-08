# Mission Design Guide & Playbook

> Distilled lessons from building `M6` (Iron Kremlin: Mecha-Vlad MK-Z, Putin Body Double #4), `M7` (Baba Yaga's Labyrinth), `M8` (Imperial Petrograd: Kateřina II. Veliká, CARS-BOT 3000) and `M10` (Vladimír, Pán Dlouhého Stolu), written as rules for any new mission or boss. `src/game/missions.ts` is the single source of truth for mission IDs, timers and rosters. Unbuilt ideas live in [backlog.md](./backlog.md); decisions live in [adr/](./adr/).

---

## 1. The 5-Pillar Mission Checklist

Define all five in one short spec before writing code:

1. **Signature Sector Biome**: unique ground tiles, landmarks and perimeter framing, so the mission is recognizable from one screenshot (`TerrainSystem.ts`).
2. **Bespoke Minion Loop**: 1–2 new or remixed wave hostiles that preview the boss's theme and teach positioning before the boss arrives (e.g. splitting Matryoshkas, Walking Birch Saplings).
3. **3-Beat Boss Escalation & Parody Reveal**:
   - **Joke at three zoom levels**: briefing/radar cue → sprite props and `<50% HP` damage reveal → combat barks and defeat callouts (e.g. the Body Double #4 gag: radar says `PUTIN MECH`, the cracked dome shows the slipped wig, the defeat callout unmasks him).
   - **Guaranteed signature opener**: `attackIndex === 0` fires the headline attack, so spectacle never waits on RNG.
   - **Telegraphed attacks**: `0.7–1.2s` windup with directional cues; stagger multi-zone blasts `0.14–0.18s`; clamp predictive aim lead to `<= 70px`.
   - **Clean phase transitions**: bullet wipe + brief shake + escalating title/audio + a couple of bonus pickups.
4. **Mandatory Flannel Stealth / Article 5 Ambush counterplay**: every boss interacts with Pavel's one button.
   - _Bait_: luring a rush into the Washing Machine Decoy triggers a named stagger with a damage window, battery refund and boss quote (`Decoy Drift Crash` M4, `Mortar Spin-Out` M7, `Pračka v ozubení!` M8, `BUNKER WI-FI EMP JAM!` / `20M TABLE TRIP!` M6).
   - _Ambush synergy_: Article 5 Ambush clears or flips a hazard (smoke, maze trees, tread fires, barricades, relay pylons).
   - _Arena economy or ally_: one proactive objective during the fight (Sunflower Seeds → Resistance Shield, destructible cover with drops, Cyber-Tractor cameo).
5. **Spoiler-free briefing copy** (ADR-0004): no exact timestamps, counts, durations or measurements in `description`, `shortObjective`, `tacticalTwist`, `deployBanner`, `newlyDeployedUnits` or `.mission-boss-spotlight`. `missions.test.ts` enforces this; exact numbers belong in data fields and live HUD telemetry.

---

## 2. File-by-File Build Order

1. **Pure boss logic + tests** (`src/game/<boss>Boss.ts`, `.test.ts`): constants, phases, attack selector (deterministic opener, no back-to-back repeats), speed/damage formulas, counterplay predicates, boss-bar titles `<= 38` chars, quotes (module-scoped). Test every phase transition, stagger condition, hazard clearance and edge case.
2. **Registration & types** (`types.ts`, `missions.ts`, `missions.test.ts`, `rules.test.ts`, `save.ts`): hostile `Kind`, mission ID, spawn time, `canSpawn<Boss>()` exclusivity guard, Unit Roster, `sectorId`, HUD cue. Update shared count assertions (`ENEMY_VISUAL_SPECS`, mission lists, campaign completion in `save.ts`) and `MISSION_ARSENAL_UNLOCKS` in `unlocks.ts`.
3. **Sector terrain** (`TerrainSystem.ts`): arena preset; keep destructibles and pickups off impassable boundaries.
4. **Procedural pixel art** (`parodyPalettes.ts`, `EnemySpriteBuilder.ts`, `enemySprites.test.ts`): read the test invariants first; register palette metadata, codex text and thumbnails; directional `_r_0/_r_1/_l_0/_l_1` frames plus `<50% HP` damaged state; export display-height and VFX anchor constants.
5. **Boss AI, counterplay, scene wiring** (`EnemySystem.ts`, `GameScene.ts`, `audio.ts`): telegraphs, patterns, `onArticle5Ambush` hooks, phase bullet wipes, procedural SFX, `window.__flannel` probes.
6. **HUD & Field Manual** (`GameApp.tsx`, `styles.css`): boss bar theming, `.boss-bar-avatar` (`buildEnemyPreviewDataUrl`), `.mission-tabs` column count, `white-space: nowrap` on numeric readouts, **Field Manual Step 6** updated in the same change.
7. **Docs sync** (`README.md`, `GLOSSARY.md`, `AGENTS.md`, `CHANGELOG.md`, `docs/adr/*`): mission counts, hostile totals, glossary terms. Audit against `missions.ts` in one pass; earlier drift came from updating files piecemeal.

---

## 3. Boss Feel & Fun Rules

- **Dodge → Punish cadence**: after every high-intensity attack open a `2.5–3.5s` weak-spot or cooldown window; never demand 30s of pure kiting.
- **Unmistakable telegraphs**: scrolling chevrons for charges, contracting rings for bombs, tightening beams for lasers; pair each windup with a distinct synth cue.
- **Fair hazard math**: place flanking zones out far enough to preserve sprint/stealth corridors (the mini-nuke pattern uses `175–225px` and a `0.16s` stagger, turning five nukes into a weavable cascade).
- **Reward destruction**: destructible props always drop something (health, seeds, dog tags, stealth battery).
- **Arena traps** (e.g. Living Tree Maze): `>= 100px` clear radius around the player, a hard pre-allocated pool cap, and 2–3 distinct escape verbs (gunfire, Ambush breach, dash/ram).
- **Atomic stage transitions**: when a boss transforms (Flying Mortar → Izbushka MK-Z), swap texture prefix, display scale, hitbox and VFX anchors in one helper.
- **Zero-allocation hot paths** and **simulation-time timers**: no per-frame objects, closures or Graphics; drive windups, stuns and hazards from `dt`, never `Date.now()` / `performance.now()`, so pause freezes the fight.
- **Named option objects in pure helpers**, and ternaries for `-1 | 1` toggles:
  ```ts
  getBossMoveSpeed({ phase, tractorSlowed, stunned }); // not (phase, false, tractorSlowed)
  const nextDir: -1 | 1 = currentDir === -1 ? 1 : -1; // not currentDir * -1
  ```
- **Final-boss payoff**: M10 pairs rigorous phases (table + washers → resetting `ZBÝVÁ` clock, tractor, bear dashes → bunker doubles + Open Windows, with a behavioral tell that only the real Vladimír panics up close) with a comic capstone (rocket exit, Golden Chest "red button, no batteries") that never undercuts the victory. Give a finale an observable tell and a punchline, not just more bullets.
- **Keep stable identifiers** (`objectiveKind`, `objectiveLabel`, countdown labels) when refactoring lore, to avoid brittle test churn.

---

## 4. 16-Bit Pixel Art & Font Standards

- **Canvas budget**: regular hostiles `56–64px` logical width (an `enemySprites.test.ts` invariant); bosses `110–240px` logical at 2× physical, with 4-step tonal ramps, full ink outlines (`pen.addOutline(ENEMY_INK)`) and Bayer-2×2 dithering on large surfaces.
- **Two-pass elevation**: ship a readable silhouette first, then a detail pass (biome props, boss micro-storytelling, diegetic telegraph icons).
- **Damage storytelling**: every boss gets a distinct `<50% HP` state or Stage 2 transformation. Size upright stencils (`"sm"` vs `"md"`) to each form's forehead/window pixel budget and confirm every glyph exists in `BITMAP_GLYPHS`.
- **`Press Start 2P` glyph policy**: allowed are ASCII, Czech diacritics (`Á Č Ď É Ě Í Ň Ó Ř Š Ť Ú Ů Ý Ž`), `*`, `★`, `[!]`, `·`. Forbidden are emojis and rare symbols (`🌻`, `🔥`, `✦`, `⚡`); render icon pips with CSS/pixel elements.

---

## 5. Deterministic Testing & Visual Verification

1. **Run `npm test` together with `npm run typecheck`**: Vitest strips types and misses export drift and union widening. Cover mission exclusivity, phase thresholds, trap clearance, damage multipliers, stagger rules and sprite dimensions.
2. **`window.__flannel` probes for every boss**: `spawn<Boss>()`, `trigger<Boss>Attack(kind)`, `trigger<Boss>Stagger(fromDecoy?)`, `get<Boss>State()` (with `hp`, `maxHp`, `stage`/`phase`, `state`) and ideally `set<Boss>HpRatio(ratio)`. `step(frames)` advances AI and animation; `advanceTime(sec)` only shifts the mission clock.
3. **Playwright pass at `1440×900`**: wait for `[data-start="true"]:not([disabled])` before deploying (`ARMING...` swallows early clicks); capture a signature-telegraph shot and a counterplay/Stage 2 shot into `.playwright-cli/` (delete afterwards); require `0` console errors.
4. **Final gate**: `npm test`, `npm run typecheck`, `npm run lint`, `npx prettier --check .`, `npm run build`, all green.

---

## 6. Pitfall Catalog (symptom → cause → rule)

| Symptom                                                         | Cause                                                                                 | Rule                                                                                       |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| HP counter wraps to two lines in the boss bar                   | Long Overdrive/Critical title                                                         | Titles `<= 38` chars; `white-space: nowrap; flex-shrink: 0` on numeric counters.           |
| Docs, ADRs and Field Manual show stale mission slots/timers     | Files updated piecemeal after reorderings                                             | Audit `missions.ts` first, then sync every `.md` file and Field Manual Step 6 in one pass. |
| Stencil text silently missing from a sprite                     | Character not in `BITMAP_GLYPHS`                                                      | Check or add glyph rows before stamping.                                                   |
| Boss has no avatar; deploy click ignored in headless run        | Avatar not wired; click landed during `ARMING...`                                     | Wire `.boss-bar-avatar` from day one; gate on `[data-start="true"]:not([disabled])`.       |
| Boss lacks Decoy/Ambush stagger                                 | Counterplay added late (M6 mech)                                                      | Treat counterplay as a non-negotiable pillar, even for artillery bosses.                   |
| `enemySprites.test.ts` fails on new sprite                      | Sapling canvas `52px` (< `56px`)                                                      | Read dimension/colour invariants before sketching.                                         |
| Stencil tests fail; tattoo covers eyes                          | `UprightStencil.kind` is lowercase `"z"`; one stencil size for both stages            | Match stencil size per stage and lock it in tests.                                         |
| Mission test uses non-existent field (`primarySector`)          | Guessed field name                                                                    | Use `sectorId`; lean on `tsc`.                                                             |
| Count assertions and `.mission-tabs` grid break on a new entry  | Hardcoded roster counts; `repeat(5, ...)` columns                                     | Shared-file checklist: `rules.test.ts`, `missions.test.ts`, `save.ts`, `styles.css`.       |
| 32 type errors; `-1 \| 1` widened to `number`                   | Missing Stage-2 exports; `dir * -1`                                                   | Always typecheck; use ternaries for direction toggles.                                     |
| `advanceTime` doesn't move the boss; Stage 2 threshold is flaky | `advanceTime` only shifts the clock; `damageBoss(n)` is distorted by pressure scaling | Use `step(frames)`; return `hp`/`maxHp`; add an HP-ratio probe.                            |
| Boss freezes at `0` speed when hooked by the tractor            | `getCatherineMoveSpeed(phase, false, tractorSlowed)` swapped two booleans             | Never pass 2+ positional booleans; use an options object.                                  |
| Tread fires and minion hatches off the sprite after rescale     | Hardcoded pixel offsets                                                               | Derive anchors from named ratios of display height (`CATHERINE_DISPLAY_HEIGHT * 0.39`).    |
| Emojis render as tofu boxes                                     | `Press Start 2P` lacks them                                                           | Glyph allowlist; CSS pips; test every badge in a real browser.                             |
| Old bullets overlap new phase telegraphs                        | Phase crossed mid-pattern                                                             | Bullet wipe (`clearHostileBulletsInRadius`) + shake + title on every phase change.         |
| World-space barks clip behind the top HUD                       | Tall boss near the upper camera edge                                                  | Clamp priority callouts to banner channels under the boss bar.                             |
| `tsc` breaks after extending `onArticle5Ambush`                 | Inline return type                                                                    | Keep shared hook result types in `types.ts`.                                               |
| Vanguard/boss dies off-screen before being seen                 | Unbounded homing weapons and zero arrival grace                                       | Follow the visibility gates and survivability rules in ADR-0007.                           |
