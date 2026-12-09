# Implementation Plan: Elite Enemies Expansion (`Elitní nepřátelé`)

> Source brief: [`public/assets/aistudio/Elitn__nep__tel__fb891f5b.md`](../public/assets/aistudio/Elitn__nep__tel__fb891f5b.md).
> Purpose: translate the 4 Czech elite enemy concepts into a Phaser-safe, zero-allocation, unit-tested implementation blueprint aligned with existing campaign architecture (`missions.ts`, `enemyTactics.ts`, `bossDurability.ts`, `arenaPickups.ts`, `ADR-0006`, `ADR-0007`, `ADR-0011`, `ADR-0012`, `ADR-0013`).

---

## 1. Roster Placement & Core Architectural Decision

These 4 archetypes are **Elite Wave / Vanguard Mini-Bosses** — not new `MissionTarget` replacements — so the 12-mission liberation campaign (`M1`–`M12`) and Act I (`M1`–`M4`) spoiler guard remain intact.

### Recommended Classification

| Elite Concept                                                  | Proposed `Kind` ID(s)                            | Tactical Role (`enemyTactics.ts`)                          | World Height (`ADR-0006`)                     | Target Act II / Mode Placement                                              |
| -------------------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------- |
| **1. Žoldák na falešnou smlouvu** (_False-Contract Mercenary_) | `mercenary`                                      | `ranged_disruptor` (pyro area-control)                     | `90 px` (`0.94×` Pavel, oversized parka bulk) | `M5`+ (cold/river sectors, `M7`, `M9`, Endless Patrol, Elite Mode)          |
| **2. Sovětský terminátor „Elektronika T-84“**                  | `elektronika`                                    | `frontline_bruiser` (armored bullet-hell tank)             | `136 px` (`1.42×` Pavel, ZIL-tractor tier)    | `M6`+ (industrial/heavy armor waves, `M8`, `M11`, Endless, Elite Mode)      |
| **3. Nemrtvá rota „Možem povtorit“** (_Undead Company_)        | `povtorit_grunt` (×5) + `povtorit_politruk` (×1) | `swarm_skirmisher` + `ranged_disruptor` (linked formation) | `82 px` grunts / `96 px` politruk             | `M7`+ (or `M3` Elite / `M7`–`M11` Vanguard Squads, Endless)                 |
| **4. Díva z Prvního kanálu** (_Channel One Diva_)              | `diva` (+ linked `teleprompter` prop)            | `ranged_disruptor` (screen-edge caster / glass cannon)     | `108 px` (`1.13×` Pavel incl. carpet & halo)  | `M9`–`M11` (`TikTok Suburb`, `Kremlin Media Tower`, `Golden Hall`, Endless) |

### Key Roster Decision: Regular Pool vs. Scripted Elite Spawns

- **Option A (Recommended): Register `mercenary`, `elektronika`, `povtorit_politruk`, `povtorit_grunt`, `diva` in `Kind` (`types.ts`) and `ENEMY_VISUAL_SPECS` (`parodyPalettes.ts`)**, while spawning the **Nemrtvá rota** exclusively as a coordinated **Vanguard / Squad Rush** (`povtorit_company` in `SquadRushKind`) and keeping `mercenary`, `elektronika`, and `diva` in `RegularHostileKind` (`ALL_REGULAR_HOSTILES`) with capped concurrent live counts (`max 1–2` per kind on screen) and boosted weights in **Elite Mode** (`arenaPickups.ts`).
- **Why:** Reuses `unlocks.ts` (`computeUnlockedRegularHostiles`), `missions.ts` weighted wave tables, `DevLab.tsx` inspection, and `arenaPickups.ts` elite loot-drop hooks (`ARENA_PICKUP_ELITE_CHANCE` / `JACKPOT_PICKUP_ELITE_CHANCE`) without duplicating spawn pipelines.

---

## 2. Per-Unit Design & Systemic Mechanics

### 1. Žoldák na falešnou smlouvu (`mercenary`)

- **Fantasy & Look:** Shivering African mercenary in summer tee & flip-flops under a huge, three-sizes-too-large winter parka and a frayed Persian carpet; clutching a crumpled "WARM WAREHOUSE GUARD" contract in one hand and a propane-tank DIY flamethrower in the other.
- **Movement (`dt`-driven, deterministic):**
  - Moves with periodic **cold-shiver micro-jitters** (stepped lateral sine/sawtooth offset parameterized by `id` and `shiverPhase` driven by `dt`, never random per-frame jitter) so slow projectile weapons have to track or use AoE/homing, while remaining 100% deterministic under `window.__flannel.step(frames)`.
- **Active Hazard — Burning Barrels (`hořící sud`):**
  - Every `5.5–7.0 s` (gated by `CrowdAttackTokenPool` `"rangedSpecial"` and capped at `max 4` active barrels arena-wide in a pre-allocated pool), drops a destructible **Burning Barrel** (`hp ~ 65 * pressure`, `radius ~ 85 px`).
  - **Dual zone effect:** Deals periodic fire tick damage to Pavel inside the warm radius while **thawing** nearby hostiles inside `150 px` (`+25%` move speed & visual orange warm-up glow).
  - **Reward destruction:** Destroying a barrel drops small XP / `+4%` stealth battery (`mission-design-guide.md` §3).
- **Signature Counterplay — `REKLAMACE! / CONTRACT DISPUTE!`:**
  - **Triggers:**
    1. Destroying any of his active Burning Barrels within `320 px`, OR
    2. Hitting him with **wet / cold / extinguish sources** already in the game (avoids inventing a separate elemental RPG tag system): **`Spin-Cycle Singularity` (`vortex`)**, **`Chained Pilsner Kegs` (`kegs`)**, **`Kyiv Grandma's Pickle Jar` (`pickle_jar` brine splash)**, **`Article 5 Ambush`** (extinguishes nearby barrels + triggers freeze), or stepping onto **`siverskyi_ford` water/mud**.
  - **Effect:** Freezes in place for `2.8 s`, stops dropping barrels, furiously waves his crumpled contract (`[!] REKLAMACE!`), and takes `+45%` bonus damage.

---

### 2. Sovětský terminátor „Elektronika T-84“ (`elektronika`)

- **Fantasy & Look:** Blocky 1984 retro-cyborg welded from a **ZIL refrigerator** chest and tractor treads; glowing glass **vacuum tubes** (`elektronky`) on its shoulders, sputtering diesel exhaust (`exhaustPuffs: true`), and a single blinking red stove-indicator eye.
- **Armored Behavior (`bossDurability.ts`):**
  - Add `"elektronika"` to `ALWAYS_ARMORED_OR_VEHICLE_KINDS` (`isArmoredOrVehicleHostile` → `true`, so `Spy Special Move` and armor rules apply consistently).
  - Marches relentlessly straight toward Pavel (`knockback` resistance `0.75`).
  - **Cast-Iron Frontal Armor:** Frontal-cone hits (`dot(incomingDir, enemyFacing) > 0.35`, outside overheat/reboot) deal `35%` reduced damage and spark off the ZIL door; **Covert Weapons** (`CZ BREN 2` suppressed, `CZ 75 "Shadow"`), flanking shots, and explosions bypass frontal plating.
- **Attack Pattern — Spark-Bolt Rings:**
  - Acquires `"rangedSpecial"` token → `0.75 s` windup (vacuum tubes flare white-cyan) → fires an `8–10` projectile circular ring of sparking yellow-cyan bolts.
- **Signature Weakness — Overheat & Zhiguli Reboot (`REBOOTING...`):**
  - Maintains `elektronikaSalvoCount` (`0 → 1 → 2`) on `EData`.
  - After every **2nd salvo**, a procedural steam cloud erupts from its head, shoulder vacuum tubes go dark, frontal armor drops, and it enters a **`3.0 s` reboot state** accompanied by a coughing Zhiguli starter SFX (`audio.ts`).
  - During reboot: immobile, cannot deflect frontal shots, and takes **`2.0×` damage** (`CRIT!` popups). Baiting a dash into a **Washing Machine Decoy** or hitting with **Article 5 Ambush** adds `+1` heat charge (forcing an earlier reboot!).

---

### 3. Nemrtvá rota „Možem povtorit“ (`povtorit_grunt` + `povtorit_politruk`)

- **Fantasy & Look:** Tight rank-and-file parade squad of **5 decaying Red Army zombies** in pointed _budyonovka_ caps and tattered greatcoats wielding rusty Mosin rifles with bayonets, marched from behind by **1 elite Zombie Politruk** blowing a whistle and clutching a moth-eaten red banner.
- **Linked Squad Mechanics (Zero-Allocation):**
  - Spawned as a dedicated squad rush (`povtorit_company` in `enemyTactics.ts`) using a new `"parade_line"` formation shape in `computeSquadFormationOffset`: 5 riflemen abreast in rank 1 (`42 px` lateral spacing), 1 Politruk centered `76 px` behind in rank 2.
  - Pre-allocate a fixed small struct pool (`MAX_POVTORIT_COMPANIES = 2`) tracking `politrukId`, member `EData.id` slots, `phase` (`"march" | "whistle_windup" | "ura_lunge" | "recover"`), and per-slot `respawnTimer`.
  - **Synchronized `"URÁÁÁ!"` Bayonet Lunge:** Every `5.0 s`, when Politruk acquires a `"charger"` token, he blows a shrill whistle (`0.85 s` telegraph with forward crimson lane chevron), then all living riflemen rasp `"URÁÁÁ!"` and dash together across the lane (`2.7×` speed for `0.65 s`), forcing Pavel to dodge laterally or slip past in **Flannel Stealth**.
- **Signature Weakness — Snipe the Politruk (`POLITRUK DOWN!`):**
  - While the Politruk is alive, defeated riflemen collapse into a dirt mound and **re-emerge after `3.5 s`** at `70%` HP.
  - **Anti-exploit rule:** Re-risen riflemen grant **0 XP / 0 dog tags / do not increment `kills` again** on intermediate knockdowns (avoiding infinite dog-tag or Pocket Seeds farming).
  - **Covert & Stealth Counterplay:** In **Flannel Stealth**, riflemen prioritize the **Washing Machine Decoy** while **Covert Weapons** (`getCovertTargetPriority` gives `povtorit_politruk` tier `2` alongside `general`) can snipe the rear Politruk; **Article 5 Ambush** during whistle windup cancels the lunge and stuns the line.
  - **Collapse Payoff:** The instant `povtorit_politruk` dies, all linked `povtorit_grunt` members immediately disintegrate in a burst of grey museum dust and mothballs (`naftalín`), crediting the squad kill + generous dog-tag drop.

---

### 4. Díva z Prvního kanálu (`diva` + linked `teleprompter`)

- **Fantasy & Look:** Glamorous evening-gown propagandist in stilettos floating above the mud on a rolled **red carpet** (with two panicked tiny stagehands unrolling the carpet in her frame animation), framed by an oversized glowing **studio ring-light halo** and wielding a golden broadcast microphone scepter.
- **Positioning & Visibility Guard (`ADR-0007`):**
  - Kites at medium-long range (`310–410 px` from Pavel), clamped strictly inside the camera viewport (`margin = -48 px` inward) so she never fires full-screen attacks from off-camera.
- **Two Signature Attacks:**
  1. **Běžící titulky (Breaking News):** `0.95 s` telegraph (red broadcast chyron frame flashes) → projects `2` horizontal crimson ticker bands across the screen (`height ~ 28 px`, **guaranteed `>= 100 px` safe vertical gap** between bands, rendered with `Press Start 2P`-safe localized absurd headlines from `i18n/gameplay.ts` — e.g. `"BREAKING: PAVEL OUTLAWED BY SPACE-NATO"`). Deals laser damage if Pavel crosses an active band.
  2. **Jedovatý šarm (Toxic Charm):** Fires a fan of `3–5` glowing pink-gold **"studio kiss" & `!` projectiles** that apply a gentle **magnetic pull** toward themselves (`pull * (1 - computeSandalsHazardResist(sandalsRank))`, rewarding `Socks in Sandals`!) and inflict heavy hit damage + brief `0.55 s` daze/slow (`60%` speed reduction rather than full input lock, cleanly cleared by `Article 5 Ambush`).
- **Signature Weakness — Linked Teleprompter (`TELEPROMPTER SHATTERED!`):**
  - Spawns with a linked hovering **Teleprompter** target (`hp ~ 35%` of Diva's HP, rendered as a glowing cyan script screen `64 px` in front of her toward Pavel).
  - While the Teleprompter is active, Diva carries a shimmering **"TV Filter" Shield** (`65%` incoming damage reduction).
  - Destroying the Teleprompter (or detonating **Article 5 Ambush** next to it, which also clears active Breaking News bands!) shatters her filter, triggers a **`4.0 s` stammer stun** (`"Eee... takže..."` / `"Uhh... line?!"`), halts all attacks, and leaves her fragile glass-cannon body taking **`1.75×` damage**.

---

## 3. Codebase Integration & File-by-File Blueprint

Follow the exact module pattern used by `enemyTactics.ts`, `arenaPickups.ts`, and `seagalBoss.ts`:

1. **Pure Logic & Math (`src/game/eliteEnemies.ts` + `src/game/eliteEnemies.test.ts`)**
   - Define constants, config tables, and pure helpers (zero Phaser/DOM imports, named option objects):
     - `computeMercenaryShiverVelocity(...)`, `canFreezeMercenary(...)` (barrel break / Ambush / `vortex` / `kegs` / `pickle_jar` / ford).
     - `isElektronikaFrontalBlocked(...)`, `advanceElektronikaHeatCycle(...)`, `getElektronikaDamageMultiplier(...)`.
     - `computePovtoritParadeOffsets(...)` / `"parade_line"` in `enemyTactics.ts`, `shouldPovtoritGruntRespawn(...)`.
     - `clampDivaViewportPos(...)`, `computeBreakingNewsBands(...)` (verifying `>= 100 px` safe gap), `computeToxicCharmPull(...)` (respecting `computeSandalsHazardResist`), `getDivaDamageMultiplier(...)`.
   - Write comprehensive Vitest unit tests covering every counterplay rule, safe gap invariant, respawn anti-farming guard, and armor multiplier.

2. **Types, Durability & Tactics (`types.ts`, `enemyTactics.ts`, `bossDurability.ts`, `rules.ts`, `missions.ts`)**
   - Extend `Kind` (`types.ts`) with `"mercenary" | "elektronika" | "povtorit_grunt" | "povtorit_politruk" | "diva"`.
   - Add zero-allocation `EData` fields (e.g., `mercBarrelCd`, `mercFrozenT`, `elektronikaSalvos`, `elektronikaRebootT`, `povtoritSquadIdx`, `povtoritDownT`, `divaShieldActive`, `divaStammerT`, `divaTeleprompterHp`, `divaTeleprompterMaxHp`).
   - Update `REGULAR_ENEMY_TACTICAL_ROLES` and `SQUAD_RUSH_FORMATIONS` (`"povtorit_company": "parade_line"`) in `enemyTactics.ts`.
   - Add `"elektronika"` to `ALWAYS_ARMORED_OR_VEHICLE_KINDS` in `bossDurability.ts`.
   - Update `getCovertTargetPriority` (`rules.ts`) so `povtorit_politruk` shares tier `2` priority (`general`), making Covert Weapons feel smart in stealth.
   - Register in `ALL_REGULAR_HOSTILES` / `SquadRushKind` / `MISSION_ARSENAL` or Act II `unitRoster` + `vanguardSquads` (`M5`–`M12`) in `missions.ts`, and update shared count assertions in `enemyTactics.test.ts`, `missions.test.ts`, and `unlocks.test.ts`.

3. **Procedural 16-Bit Art & DevLab (`parodyPalettes.ts`, `EnemySpriteBuilder.ts`, `SpriteFactory.ts`, `devLabCatalog.ts`, `enemySprites.test.ts`)**
   - Add `ENEMY_VISUAL_SPECS` entries (`hasDamageState: true` for `mercenary`, `elektronika`, `diva`).
   - Enforce `enemySprites.test.ts` invariants: logical canvas `>= 56×52` (`2×` physical), `>= 8` palette colors, crisp `ENEMY_INK` outline, `>= 40` frame-diff pixels, and `BITMAP_GLYPHS`-only stencils (`"T-84"` / `"ZIL"` / `"1TV"` — zero Cyrillic or emoji glyphs).
   - Add auxiliary factory textures in `SpriteFactory.ts`: `burning_barrel`, `teleprompter`, `studio_kiss`, `contract_scroll`.
   - Register all new entries in `devLabCatalog.ts` so they are inspectable in DevLab (`npm run dev` → DevLab).

4. **Simulation, Hazards & Weapon Synergies (`EnemySystem.ts`, `WeaponSystem.ts`, `GameScene.ts`, `audio.ts`)**
   - Pre-allocated pools in `EnemySystem.ts`: `burningBarrels`, `povtoritCompanies`, `divaBreakingNewsBands`, `divaTeleprompters` (cleared cleanly on `reset()` / scene restart).
   - Wire `onArticle5Ambush` hooks: extinguish nearby `burningBarrels` + freeze `mercenary`, advance/trigger `elektronika` overheat, disrupt `povtorit_politruk` whistle windup, and clear `divaBreakingNewsBands` / damage `divaTeleprompter`.
   - Wire `WeaponSystem.ts` wet/cold hook: when `vortex`, `kegs`, or `pickle_jar` hits `mercenary`, call `enemySystem.freezeMercenaryFromCold(sprite)`.
   - Procedural Web Audio SFX in `audio.ts` (tracking all timeouts in `timers: number[]`): `zhiguliReboot()`, `politrukWhistle()`, `uraChant()`, `breakingNewsSting()`, `divaStammer()`, `contractFlutter()`.

5. **Localization & HUD Callouts (`i18n/roster.ts`, `i18n/gameplay.ts`, `i18n/missions.ts`, `i18n/i18n.test.ts`)**
   - Full `en`, `cs`, and `uk` translations for unit names, parody titles, Arsenal/Intel codex descriptions, floating counterplay banners (`REKLAMACE!`, `REBOOTING!`, `POLITRUK DOWN!`, `Eee...?!`), and Breaking News ticker lines (verified against `Press Start 2P` glyph allowlist).
   - Keep `missions.ts` briefing copy strictly qualitative (no exact timers, counts, or HP values — enforced by `missions.test.ts`).

6. **Testability & Verification (`GameScene.ts` `window.__flannel` + Playwright)**
   - Extend `Window["__flannel"]` in `GameScene.ts`: `spawnElite(kind)`, `triggerMercenaryFreeze()`, `triggerElektronikaReboot()`, `getPovtoritSquadState()`, `getDivaState()`, `damageDivaTeleprompter()`.
   - Playwright smoke verification at `1440×900` capturing each elite's signature attack & counterplay state with `0` console errors.

---

## 4. Shared-File & Regression Checklist

Before marking implementation complete, update and verify these coupled files:

- [ ] `src/game/types.ts` (`Kind`, `EData`)
- [ ] `src/game/eliteEnemies.ts` & `src/game/eliteEnemies.test.ts` (new)
- [ ] `src/game/enemyTactics.ts` & `src/game/enemyTactics.test.ts` (update `ALL_REGULAR_HOSTILES` length check & `"parade_line"` formation test)
- [ ] `src/game/bossDurability.ts` & `src/game/bossDurability.test.ts` (`elektronika` armor rule)
- [ ] `src/game/rules.ts` & `src/game/rules.test.ts` (`getCovertTargetPriority`, `ENEMY_VISUAL_SPECS` assertions)
- [ ] `src/game/missions.ts` & `src/game/missions.test.ts` (`ALL_REGULAR_HOSTILES`, wave weights, Act II vanguards, ADR-0004 check)
- [ ] `src/game/unlocks.test.ts` (unlocked regular hostiles assertion)
- [ ] `src/game/graphics/parodyPalettes.ts`, `EnemySpriteBuilder.ts`, `SpriteFactory.ts`, `devLabCatalog.ts`, `enemySprites.test.ts`, `devLabCatalog.test.ts`
- [ ] `src/game/i18n/roster.ts`, `gameplay.ts`, `missions.ts`, `i18n.test.ts`
- [ ] `src/game/systems/EnemySystem.ts`, `WeaponSystem.ts`, `GameScene.ts`, `audio.ts`
- [ ] `GLOSSARY.md`, `README.md`, `CHANGELOG.md` (sync hostile count & glossary terms in one pass; remove shipped items from `docs/backlog.md`)
- [ ] Final gate: `npm test && npm run typecheck && npm run lint && npx prettier --check . && npm run build`
