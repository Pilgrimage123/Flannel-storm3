# Backlog: Open Defects & Unbuilt Ideas

Consolidated from the former `arsenal-expansion-retrospective.md`, `mission-7-ivan-dragonovitch.md`, and ADR `0002`. Delete items as they ship; record lasting decisions in `docs/adr/`.

---

## Part 1 — Arsenal Expansion (8 new weapons/passives): open defects & follow-ups

The expansion added `kegs`, `sandals`, `vortex`, `lasereyes`, `cz75`, `viktor`, `vera`, `sunflower` (roster: 13 weapons, 9 passives; unlocks in `MISSION_ARSENAL_UNLOCKS`, `src/game/unlocks.ts`). Balance rules: ADR-0010; covert rules: ADR-0011; boss pacing: ADR-0007.

### Not verified

- **Nothing was played in a browser.** No Playwright or manual run exercised the 8 items (beams, vortices, kegs, ricochets, lightning, flak).
- **No `window.__flannel` probes** exist for them (still true: no `grantWeapon` / `grantPassive` / state getters).
- The ADR-0010 envelope test (`<= 3.2×` spread at R1/R3/R5, `<= 1.85×` per-rank step, `>= 3.5×` R1→R5) checks **modeled** DPS in `evaluateWeaponRankMetrics`, not in-game output. Models for `lasereyes`, `vortex`, `kegs` are rough heuristics.

### Known gaps and deviations

1. **`sandals` hazard resistance only affects the M10 Open Window pull** (`getVladimirPlayerPull`). Mud bogs and curbs are untouched, so the "all-terrain" text overstates it.
2. **Keg hit cooldown keyed on `s.getData("ed")?.id`** with a loop-index fallback (`tickKegs`, `triggerStaticShock`, `WeaponSystem.ts` ~1291/1329). Still open; verify against `EnemySystem.ed()` — an unstable fallback causes keg multi-hits and lightning de-dup errors.
3. **Zero-allocation rule violated** in new code: `triggerStaticShock` allocates a `Set` and `points` array per shock; `findHostileBulletCluster` is O(n²); `tickKegs` iterates a `Map` while deleting/setting; `ambushViktor` / `fireViktorFlak` create closures per burst.
4. **`pullNonBossToward` writes `x`/`y` directly**, bypassing arcade physics, solid blocks, river and Maze Tree collisions (enemies can be dragged through walls).
5. **`lasereyes` and `vortex` ignore the off-screen sightline gate** (ADR-0007). Beam checks range only; vortex `aoe` is radius-based; sandal lightning uses a loose `520px` check, not `isEnemyVisibleOnScreen`.
6. **Laser-Eyes sweeps are cancelled the frame stealth starts**, cutting a sweep short with no feedback (the lighthouse Ambush bypasses stealth gating by design).
7. **`triggerFearAt` reuses `triggerFearWave` with a fixed `0.25` loot-drop chance**, untuned; may inflate dog-tag income at MK.V.
8. **Unlock redistribution changed early progression**: `kegs` (M2) and `sandals` (M4) shift power earlier than the "Act II reward" framing; M4's unlock card shows two items.
9. **Audio naming inconsistency**: Pavel's beam uses `pavelEyeLaser()` because `laserSweep()` belongs to Catherine's laser; naming differs from `cz75Shot` / `viktorFlak`.

### Recommendations (in order)

**P1 — Prove it works.**

- Add `window.__flannel` probes: `grantWeapon(id, rank)`, `grantPassive(id, rank)`, `getWeaponOverlayState()`, `getVortexState`, `getKegState`, `getLaserState`.
- Playwright smoke spec per item: grant at R1 and R5, spawn a regular cluster, assert damage, no console errors, and `weaponOverlayGfx` cleared on pause and scene restart.
- Run each item against a multi-phase boss (M7, M10) to confirm Phase Gates and the soft-cap hold under continuous-tick damage.

**P2 — Fix correctness gaps.** Items 1, 2, 4, 5 above. Replace the keg `Map` with a per-enemy `Float32Array` cooldown indexed by `EData.id`, the lightning `Set` with a pre-allocated `Int32Array`, and use `SpatialGrid` for `findHostileBulletCluster`.

**P3 — Balance with real data.**

- Headless benchmark harness: run each weapon against the three ADR-0010 benchmarks (Early Skirmish, Mid-Mission Swarm, Late Mission Target); compare measured DPS to `evaluateWeaponRankMetrics`.
- Check first: `kegs` R5 (5 kegs × `0.45s` vs the `min(2.6, hitsPerSec)` model cap), `vortex` R5 `count: 2` stacking, `lasereyes` Ambush (`2.0s`, `1.2×` tick, 360°) vs swarms.
- Revisit `vera` (+30% R5 vs hunters/staggered bosses) against ADR-0007's `2×` counterplay DPS ceiling; consider capping combined `sunflower` + Rally Stand + Ghost Morale.

**P4 — Documentation.** Consider an ADR for the 13-weapon/9-passive roster and the M2–M10 unlock redistribution.

**P5 — Design follow-ups.** Arsenal/Codex art for the 8 items; Endless Patrol synergy callouts (vortex + `800,000 Shells`, `CZ 75` ricochet); pairing mechanics (`kegs` + Pilsner Hydration); draft pool weighting or "banish" if 13 weapons dilute level-up drafts; keep one-reward-per-mission cadence for future items.

### Next-session checklist

1. Probes + Playwright smoke test. 2. Fix entity-id key and physics-safe pull. 3. Benchmark and retune `kegs`, `vortex`, `lasereyes`. 4. Write the roster ADR. 5. Re-run `npm test`, `npm run typecheck`, `npm run lint`, `npx prettier --check .`, `npm run build`.

---

## Part 2 — Unbuilt mission idea: Ivan Dragonovitch (`SIBERIAN EXPRESS`)

Originally drafted for M7, deferred when M7 shipped as Imperial Petrograd. M10 is now the true finale, so this is a candidate for **post-M10 content** (bonus bout or Endless boss). Nothing is implemented.

**Hook.** A _Rocky IV_ parody: **Ivan Dragonovitch**, a flat-top blond, steroid-wired Soviet super-boxer built in a Siberian lab, tethered to neon-green IV tubes, EKG cables and a floating "2,150 PSI" Punch-O-Meter while handlers Prof. Koloff & Brigadier Ludmilla bark lab readouts. Pavel counters with training-montage grit, Washing Machine Decoys and Pilsner Rage.

**Sector: Krasnoyarsk Ice Palace.** Floodlit ice-blue tint, boxing-ring chalk floor decal with a faded red star, low-traction **ice slicks** (extra slide, looser turning), extra pilsner/washer caches, frost-dusted Living Sunflowers.

**Vanguard Squads.** `OLYMPIC SPARRING GUARD` (referee-trainer General, riot shields, bear cavalry) and `STATE DOPING CONVOY` (tanks, UAZ steroid-crate vans, ninjas).

**Boss: 2 stages, 3 phases** (normal → overdrive → critical), pure module `dragoBoss.ts` in the style of the other boss modules.

- **Stage 1 "Lab Machine"**: `haymaker_lunge` (telegraphed straight-line dash + shockwave cone), `ring_ropes` (4 destructible turnbuckles form an electrified boxing ring around Pavel; escape by breaking a turnbuckle or an Article 5 `ROPE BREACH!`), `steroid_barrage` (vial crates leaving toxic puddles that speed up hostiles and slow Pavel), `punch_shockwave` (two expanding rings plus radial bursts).
- **Stage 2 "NO PAIN!"** (~45% HP): rips off the telemetry cart; faster, rage aura. `apollo_breaker` (chained dashes), `steel_uppercut` (spiral of bouncing boxing gloves), `sparring_rush` (cornermen swarm).
- **Signature counterplay — `WHIRLPOOL GLOVE JAM!`**: bait a dash through a Washing Machine Decoy and his glove wedges into the drum → long stagger, bonus weak-point damage, stealth battery refund, "HE'S CUT! HE'S HUMAN!" banner. Fits the grammar of Decoy Drift Crash (M4) and Mortar Spin-Out (M7).

**Best barks.** "I MUST BREAK YOUR FLANNEL." · "WAIT… IS THAT CZECH LAGER?! ILLEGAL ENHANCEMENT!" · "STUPID CZECH APPLIANCE! LET GO OF MY FIST!" · "IF HE BLYATS… HE BLYATS."

**Options considered.**

- Reusing Baba Yaga's `LivingTreeMaze` for the ring would be cheap but breaks the sports-lab fantasy; a dedicated pure module (as with `mechBoss.ts`) keeps ring geometry and stagger rules unit-testable.
- Optional extras: a new regular hostile (`sparring`, "Vatnik Boxer") and a 30-second "Round Timer Bell" surge modifier.
- Placement: new post-campaign finale/bonus bout vs. Endless Patrol boss only.

---

## Part 3 — Unbuilt Elite Enemy Archetypes (`Elitní nepřátelé` Expansion)

Source brief: `public/assets/aistudio/Elitn__nep__tel__fb891f5b.md` · Full architecture & file-by-file blueprint: [elite-enemies-plan.md](./elite-enemies-plan.md). Nothing is implemented yet.

**Goal.** Introduce 4 distinctive Act II / Vanguard / Elite Mode mini-boss archetypes (preserving the 12-mission campaign structure and `M4` Act II spoiler guard) backed by a pure module `src/game/eliteEnemies.ts`, `CrowdAttackTokenPool` gating, zero-allocation hazard pools, and mandatory Flannel Stealth / Article 5 Ambush counterplay:

1. **Žoldák na falešnou smlouvu (`mercenary`)** — Chaotic pyromancer in flip-flops, oversized winter parka, and old carpet with a crumpled contract and propane-tank flamethrower. Moves in deterministic `dt`-driven shiver steps; drops destructible **Burning Barrels** that damage Pavel and speed up thawed hostiles. Breaking barrels, triggering **Article 5 Ambush**, or hitting with wet/cold kit (`vortex`, `kegs`, `pickle_jar`, river ford) triggers a `2.8 s` `REKLAMACE!` contract-waving freeze.
2. **Sovětský terminátor „Elektronika T-84“ (`elektronika`)** — Blocky ZIL-fridge & tractor-tread retro-cyborg (`bossDurability.ts` armored) with glowing shoulder vacuum tubes and a red stove-LED eye. Cast-iron frontal armor deflects weak frontal shots (bypassed by Covert Weapons/flanks) and fires spark-bolt rings; every 2nd salvo vents steam and triggers a `3.0 s` coughing-Zhiguli **reboot** (`2.0×` damage, armor down; Ambush/Decoy accelerates heat).
3. **Nemrtvá rota „Možem povtorit“ (`povtorit_grunt` ×5 + `povtorit_politruk` ×1)** — Parade-line squad rush (`parade_line` formation) with a rear Politruk blowing a whistle for synchronized `"URÁÁÁ!"` bayonet lunges. Fallen riflemen claw back up (`0` extra XP/dog-tag farming) until the Politruk is sniped (ideal for Flannel Stealth + Covert Weapons), collapsing the entire company in museum dust & mothballs.
4. **Díva z Prvního kanálu (`diva` + linked `teleprompter`)** — Viewport-clamped edge-kiting glass cannon floating on a red carpet unrolled by two panicked mini-assistants beneath a studio ring-light halo. Alternates screen-wide **Breaking News** crimson laser-ticker walls (`>= 100 px` safe gap, `Press Start 2P`-safe localized headlines) and magnetically pulling **Toxic Charm** studio kisses (mitigated by `sandals` hazard resistance). Destroying her hovering **Teleprompter** (or Ambush) drops her TV-filter shield and stuns her in stammering confusion (`1.75×` damage).

### Implementation order

1. Pure logic & tests (`src/game/eliteEnemies.ts`, `.test.ts`, `enemyTactics.ts`, `bossDurability.ts`, `rules.ts`).
2. Procedural 16-bit sprites & DevLab (`EnemySpriteBuilder.ts`, `parodyPalettes.ts`, `SpriteFactory.ts`, `devLabCatalog.ts`, `enemySprites.test.ts`).
3. Pre-allocated hazard/company pools, `WeaponSystem.ts` cold/wet hooks, Web Audio SFX, and `window.__flannel` probes (`EnemySystem.ts`, `GameScene.ts`, `audio.ts`).
4. Act II `missions.ts` rosters/vanguards, `en`/`cs`/`uk` `i18n`, Playwright smoke pass, and full gate (`npm test && npm run typecheck && npm run lint && npx prettier --check . && npm run build`).

---

## Part 4 — Unbuilt Encounter: Čeburaška in an Orange Crate (`Čeburaška v bedně`)

Source brief: `public/assets/aistudio/Encounter_-__ebura_ka_1baa8255.md` · Full architecture & file-by-file blueprint: [cheburashka-encounter-plan.md](./cheburashka-encounter-plan.md). Nothing is implemented yet.

**Goal.** A seamless 5–10 second live mini-encounter in Mission 2 (`Radar Boneyard`), Mission 5 (`Siverskyi Ford`), and Endless Patrol/Elite Mode that parodies Russian frontline propaganda co-opting Čeburaška as a combat mascot:

- **Encounter:** A wooden fruit crate stamped `"POMERANČE"` with big fuzzy ears and an oversized SSh-68 helmet poking through cracks vibrates with muffled knocks (`110 * pressure` HP). Shattering it (or triggering an Article 5 Ambush) pops the crate into wood splinters and **5 rolling Tactical Oranges**. Čeburaška leaps out, sheds his helmet, waves, delivers a grateful comic quote, and sprints/hops westward offscreen to the West. Nearby mobiks panic in disbelief (`ČEBURAŠKA ZDRHÁ NA ZÁPAD?!`, 280px Flannel Fear rout).
- **Multi-Tiered Rewards:**
  1. **Immediate In-Run Juice:** 5 rolling Tactical Oranges (`+18 HP` heal and `+1.0s` stealth battery each) grant an 8-second **"Vitaminová diplomacie" (Vitamin C Rush)** buff (`+15%` speed, `+25%` magnet radius, citrus stride dust).
  2. **Tactical Arena Drop Unlock:** Rescuing him unlocks **`bedna_pomerancu` (Oranžová bedna záchrany / Crate of Tactical Oranges)** as a rare ongoing drop in `arenaPickups.ts`.
  3. **Permanent Vanity Trophy:** Unlocks **`"Zahozená helma z bedny od pomerančů"`** (`+100 % DĚTSKÁ NOSTALGIE · +50 % VITAMÍN C · 0 % BOJOVÝ EFEKT`) exhibited in the Post-Mission Dog Tag Audit debrief.

