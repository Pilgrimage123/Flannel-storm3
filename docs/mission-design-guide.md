# Mission Design Guide & Retrospectives (`M5`, `M6` & `M7`)

> Lessons learned from building and upgrading **Mission 5 — Iron Kremlin: Mecha-Vlad MK-Z (Putin Body Double #4)**, **Mission 6 — Baba Yaga's Labyrinth**, and **Mission 7 — Imperial Petrograd: Kateřina II. Veliká (CARS-BOT 3000)**, plus a practical blueprint for making future campaign missions (`M8+`) even sharper, fairer, and more fun.

---

## Part I — Retrospective: Building & Upgrading Mission 5 (`Iron Kremlin`)

Mission 5 evolved across two distinct creative passes: (1) rebuilding the Kremlin battle mech into a colossal, multi-attack spectacle led by **Tactical Mini-Nukes** (`small atomic explosions` + lingering radioactive fallout), **20-Meter Kremlin Table Stomps**, **SARMAT Shoulder Rockets**, **Rotary Vulcan Laser Sweeps**, and **Red-Line Novas**, followed by (2) a comedy, pixel-art, and documentation overhaul establishing that the real Putin is far too cowardly to ever leave his underground bunker in Russia — so **Body Double #4 ("Banquet Vlad")** is welded inside the cockpit dome under blinking 1-bar **Bunker Wi-Fi**.

### What Worked Brilliantly

1. **Guaranteeing the Headline Gimmick on Attack `0` (`selectNextMechAttack`)**
   - In `src/game/mechBoss.ts`, `attackIndex === 0` deterministically triggers `mini_nuke` (followed by `vulcan_sweep`, then rotating without back-to-back repeats across `table_slam`, `rocket_salvo`, and phase-gated `redline_nova`).
   - Players see mushroom clouds and radioactive fallout zones within seconds of boss spawn instead of waiting on random rolls — a huge improvement to first-impression spectacle.

2. **Fair, Readable Multi-Zone Hazard Math (`computeMiniNukeTargets`)**
   - Rather than dropping instant overlapping circles on Pavel, `computeMiniNukeTargets` clamps velocity prediction lead to `±70px`, places flanking zones `175–225px` out to preserve clean sprint/stealth escape corridors, and staggers detonation delays by `0.16s` (`3` normal → `4` overdrive → `5` critical).
   - That small stagger turns a dangerous 5-nuke pattern into an exhilarating sequential mushroom-cloud cascade that feels fair to weave through.

3. **Landing the Parody Premise at Three Zoom Levels ("Body Double #4")**
   - Turning a standard "dictator in a robot" into **Putin Body Double #4** forced to fight via remote **Bunker Wi-Fi** worked because the joke showed up at every zoom level:
     - _Briefing & Radar_: Countdown stays `"PUTIN MECH"` right up until arrival, setting up the punchline when `MECHA-VLAD MK-Z (PUTIN DOUBLE #4)` stomps onto the screen.
     - _Pixel Art & `<50% HP` Storytelling_: The `140×152` logical (`280×304` physical / `256px` in-world) sprite pairs golden onion-dome silos and a Cheget red-button briefcase with a sparking **Bunker Wi-Fi** dome antenna and yellow `"04"` collar badge — and below `50% HP`, the cracked glass dome reveals a **slipped wig strap, curling silicone disguise cheek flap, and frantic sweat sprays**.
     - _Live Combat & Defeat_: Dynamic phase titles (`getMechBossTitle`), bunker-cowardice banter (`getMechIdleTaunt`), and unmasking defeat callouts (`getMechDoubleExposeCallout`) carry the gag cleanly from spawn to scrap pile.

4. **Extracting Boss Copy & Titles into Pure Unit-Tested Helpers (`mechBoss.ts` + `mechBoss.test.ts`)**
   - Pulling boss bar titles, idle barks, and defeat callouts out of inline `EnemySystem.ts` string arrays into pure functions eliminated per-tick array allocations and let Vitest verify both phase scaling and Body Double lore directly.

5. **Preserving Stable Mechanical Contracts During Lore Refactors**
   - Keeping canonical identifiers (`objectiveKind: "mech"`, `objectiveLabel: "MECH"`, countdown label `"PUTIN MECH"`) untouched while upgrading descriptions, target names, sprites, and quotes prevented brittle test churn across `missions.test.ts`.

---

### Real Pitfalls & Bugs We Encountered (and Fixes)

| Pitfall / Bug                                        | What Happened                                                                                                                                                                                            | How We Fixed It                                                                                                                                                                                                                                   | Takeaway for Future Missions                                                                                                                                                                                          |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Boss Bar HP Readout Wrapping on Long Titles**      | Verbose Overdrive/Meltdown names (`[!] MECHA-VLAD MK-Z (SWEATING BODY DOUBLE #4)`) squeezed the `14,764 / 14,764 HP` counter onto two lines inside `.boss-title`.                                        | Shortened Overdrive/Critical titles in `getMechBossTitle()` and added `white-space: nowrap; flex-shrink: 0;` to `.boss-title b`.                                                                                                                  | Budget boss bar titles to `<= 38` characters and lock numeric HUD counters with `white-space: nowrap`.                                                                                                                |
| **Multi-File Doc & In-Game Field Manual Drift**      | After earlier mission reorderings, `README.md`, `GLOSSARY.md`, `AGENTS.md`, `CHANGELOG.md`, ADRs, and `GameApp.tsx` **Field Manual Step 6** all showed outdated mission slots and spawn timers.          | Audited `src/game/missions.ts` as the single source of truth and synchronized every `.md` file alongside `GameApp.tsx` Step 6 in one pass.                                                                                                        | Treat `GameApp.tsx` Field Manual Step 6 and `docs/adr/*` as part of the mandatory mission-ship checklist — never leave manual copy lagging behind `missions.ts`.                                                      |
| **Silent Character Drops in `BITMAP_GLYPHS`**        | Adding cockpit stencils (like `"04"`) to `EnemySpriteBuilder.ts` only renders characters defined in `BITMAP_GLYPHS`; unsupported symbols silently disappear in `stampTextOnGrid`.                        | Verified `"M"`, `"K"`, `"-"`, `"Z"`, `"0"`, `"4"` in `BITMAP_GLYPHS` before stamping the collar badge.                                                                                                                                            | Always check `BITMAP_GLYPHS` (or add the missing 3×5 / 4×5 glyph rows) whenever introducing new upright pixel stencils.                                                                                               |
| **Missing Boss Bar Avatar & Playwright Boot Timing** | Unlike `volokov` and `babayaga`, `mech` had no `.boss-bar-avatar` in the boss HP bar; during headless verification, clicking `[data-start="true"]` before `"ARMING..."` cleared silently skipped deploy. | Added `buildEnemyPreviewDataUrl("mech")` to `.boss-bar-avatar` and waited for `[data-start="true"]:not([disabled])` before spawning the boss.                                                                                                     | Wire `.boss-bar-avatar` for every major boss from day one, and always gate Playwright deploy scripts on `[data-start="true"]:not([disabled])`.                                                                        |
| **Missing Signature Flannel Decoy Counterplay**      | Looking back beside `M4` (`Decoy Drift Crash`), `M6` (`Mortar Spin-Out`), and `M7` (`Pračka v ozubení!`), `M5`'s mech initially lacked a dedicated Washing Machine / Ambush stagger.                     | Added `BUNKER WI-FI EMP JAM!` (`2.5s` stun on Article 5 Ambush during windups), `20M TABLE TRIP!` (`2.5s` stun when 20m Table Stomp hits a Decoy or Ambush), fallout vaporization, and Overdrive **Bunker Signal Relay Pylons** in `mechBoss.ts`. | Even an artillery/nuke mech benefits from active **Washing Machine Decoy & Article 5 Ambush** counterplay hooks (`+50%` damage, `+40%` battery refund) — treat boss counterplay as a non-negotiable pillar for `M8+`. |

---

## Part II — Retrospective: Building Mission 6 (`Baba Yaga's Labyrinth`)

Mission 6 began with a vivid Czech folklore prompt: **Baba Yaga** with a bold crimson `Z` tattooed across her forehead, zipping through the air in her mortar and trying to trap General Pavel inside a labyrinth of living trees.

We built Mission 6 across two focused passes — (1) locking four concrete design pillars and shipping the complete 2-stage boss, destructible Living Tree Maze, Walking Birch Sapling hostile, Haunted Birchwood Hollow biome, and unit tests, followed by (2) a dedicated 16-bit pixel-art, ground-prop, and combat-telegraph detail upgrade.

### What Worked Brilliantly

1. **Locking the 4 Pillars Up Front Before Touching Code**
   - Turning an open-ended folklore concept into four explicit commitments before writing code — **Haunted Birchwood Hollow** twilight biome, destructible **Living Tree Maze** with Article 5 breach counterplay, 2-stage **Flying Mortar → Chicken-Legged Hut Mech (`Izbushka MK-Z`)** boss, and **Walking Birch Sapling** + 2 mid-mission Vanguards — eliminated mid-build scope thrash and gave every system a clear job.

2. **Pure Trap Geometry & Soft-Lock Prevention (`src/game/babaYagaBoss.ts` + `babaYagaBoss.test.ts`)**
   - Computing the staggered 2-ring **Living Tree Maze** layout as pure math in `babaYagaBoss.ts` — enforcing a guaranteed `>= 104px` inner clearance ring around Pavel, world-margin clamping, and a hard tree pool cap (`26`) — made arena entrapment completely safe against soft-locks while keeping `EnemySystem.ts` zero-allocation via pre-allocated tree slots.

3. **Multi-Verb Counterplay Against Arena Traps**
   - Traps feel oppressive when there is only one slow escape. Giving Pavel **three** distinct ways to break out of the Living Tree Maze — sustained gunfire (amplified by **Lumberjack Physique**), instant **Article 5 Ambush** `TIMBER BREACH!`, and **BMW R1250 GS** motorcycle ramming — turned getting boxed in into an exhilarating power moment.
   - Pairing Stage 1's fast mortar swoops with **Mortar Spin-Out** (baiting her into a **Washing Machine Decoy** for `2.6s` stun, `+60%` damage taken, and a stealth battery refund) tied Baba Yaga straight into Pavel's signature one-button loop.

4. **Two-Stage Silhouette & Pacing Flip (`babayaga` → `babayaga_hut`)**
   - Dropping Baba Yaga to `<=45% HP` transforms the fight's tempo completely: she ditches her nimble `88×86` aerial mortar strafing and stomps onto the field inside her `114×112` Chicken-Legged **Izbushka MK-Z** battle hut (chicken-leg shockwave stomps + chimney ember barrages), while her face and crimson forehead `Z` tattoo stay visibly peering out of the front gable window for visual continuity.

5. **Dedicated Pass-2 16-Bit Art & Telegraph Detail Upgrade**
   - Shipping playable sprites first and then running a focused visual craft pass — adding full ink outlines (`pen.addOutline(ENEMY_INK)`), cylindrical trunk/mortar shading, Amanita toadstools, birch catkins, skull talismans, hanging roof lanterns, Haunted Birchwood Hollow folklore rune rings, and diegetic combat telegraphs (root-eruption cracks, 3-talon stomp claw prints, glowing cauldron ember trails) — lifted the entire mission from "readable prototype" to "distinctive 16-bit set piece."

---

### Real Pitfalls & Bugs We Encountered (and Fixes)

| Pitfall / Bug                                    | What Happened                                                                                                                                                                                                                                                            | How We Fixed It                                                                                           | Takeaway for Future Missions                                                                                                                                                    |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sprite Minimum Width Invariant**               | `buildSaplingGrid` initially used `W = 52`, which failed `enemySprites.test.ts`'s `>= 56px` caricature width contract.                                                                                                                                                   | Resized the sapling canvas to `56×56` with richer silhouette detail.                                      | Check `enemySprites.test.ts` dimension and color-variety invariants **before** sketching new sprites.                                                                           |
| **Upright Stencil Case & Forehead Pixel Budget** | Tests initially checked `st.kind === "Z"` and `size === "md"` for both stages, failing because `UprightStencil.kind` is lowercase `"z"` and the smaller portrait inside `babayaga_hut`'s gable window needed `size: "sm"` (`5×5`) so the tattoo wouldn't cover her eyes. | Used `"z"` and matched stencil size per stage (`"md"` for Stage 1 mortar, `"sm"` for Stage 2 hut window). | Budget upright stencil scale (`sm` vs `md`) to each form's actual forehead pixel space and lock exact stencil specs in `enemySprites.test.ts`.                                  |
| **Terrain Property Naming Drift**                | A mission test asserted `m6.terrain.primarySector` when `MissionTerrainSpec` defines `sectorId`.                                                                                                                                                                         | Updated to `sectorId` and verified with `npm run typecheck`.                                              | Rely on TypeScript interfaces and `tsc` rather than guessing field names when writing mission tests.                                                                            |
| **Hardcoded Roster Counts & Mission-Tab Grid**   | Adding `sapling` and `babayaga` broke a hardcoded `ENEMY_VISUAL_SPECS` count check in `rules.test.ts`, and `.mission-tabs` in `styles.css` hardcoded `repeat(5, ...)` columns.                                                                                           | Updated test expectations and expanded `.mission-tabs` grid sizing cleanly.                               | Follow a shared-file checklist (`rules.test.ts`, `missions.test.ts`, `save.ts`, `.mission-tabs` in `styles.css`) every time you add a mission or hostile.                       |
| **Cross-Session Type Drift & Sign Narrowing**    | `npm run typecheck` surfaced 32 errors from missing Stage-2 exports in `volokovBoss.ts` plus `(e.babaOrbitDir ?? 1) * -1` widening `-1 \| 1` to `number`.                                                                                                                | Synced the missing exports and replaced `* -1` with an explicit ternary (`dir === -1 ? 1 : -1`).          | Always run `npm run typecheck` alongside `npm test` (Vitest strips types and won't catch missing exports or union widening), and use ternaries for `-1 \| 1` direction toggles. |
| **`window.__flannel` Boss Probe Ergonomics**     | During Playwright verification, `advanceTime()` only incremented `timeSurvived` instead of stepping boss AI (requiring `step(frames)`), and raw `damageBoss(n)` made hitting the exact `45% HP` Stage 2 threshold brittle under pressure scaling.                        | Stepped simulation frames explicitly with `step(frames)` and read live boss HP before applying damage.    | Return `hp` and `maxHp` in `get<Boss>State()`, document `step(frames)` vs `advanceTime()`, and consider a `setBossHpRatio(ratio)` probe for deterministic stage captures.       |

---

## Part III — Retrospective: Building Mission 7 (`Imperial Petrograd`)

Mission 7 started from an ambitious brief: drop Pavel into a ruined Russian city plaza ringed with golden sunflowers and pit him against a gigantic, 3-phase rococo robotic empress (**Kateřina II. Veliká / CARS-BOT 3000**) with bullet-hell patterns, destructible barricades, falling monuments, a sunflower-powered **Resistance Shield (`Odporový štít`)**, and an **Allied Cyber-Tractor**.

Over three focused passes — (1) core mission & 3-phase boss implementation, (2) colossal smooth pixel-art overhaul, and (3) gameplay feel, counterplay, and documentation polish — several clear lessons emerged.

### What Worked Brilliantly

1. **Pure Rules Module First (`src/game/catherineBoss.ts` + `catherineBoss.test.ts`)**
   - Keeping phase thresholds (`66%` / `33%`), speed calculations, Resistance Shield seed math, attack pools, telegraph dimensions, and Decoy Jam eligibility completely pure (zero Phaser/DOM imports) allowed rapid iteration with 10 deterministic Vitest specs running in ~20ms.
   - Whenever we tuned a gameplay rule (e.g., adding 2-wave Royal Fans in Phase 2/3 or verifying Article 5 tread-fire extinguishing), unit tests locked in the math before touching `EnemySystem.ts`.

2. **Giving the Mission a Distinct Battlefield Identity (`Imperial Petrograd Ruins`)**
   - Creating a dedicated ruined city plaza sector in `TerrainSystem.ts` — cracked imperial cobblestones, craters, urban rubble, and a perimeter ring of golden sunflowers — instantly made `M7` feel like an event rather than "another wave on the steppe."
   - Pairing the arena with bespoke mission minions (**Steam Cossacks** and splitting **Suicide Matryoshkas**) ensured the pre-boss waves taught the player the rhythm of the sector before `03:00`.

3. **Going Truly Colossal & Smooth on Boss Pixel Art (`220×236` Logical / `440×472` Physical)**
   - In Pass 1, Catherine read well functionally, but Pass 2's jump to a massive `336px`-tall in-world canvas with multi-tone Bayer-2×2 dithered gradients, gold filigree, pleated crimson crinoline, steel-pipe smokestack wig, glowing optical sensors, Laser Scepter, pulsing Fabergé Orb, and `<50% HP` scorched battle damage transformed the fight's emotional impact.
   - A bullet-heaven boss should physically dominate the screen and make Pavel's small silhouette feel heroic by contrast.

4. **Tying Boss Counterplay Back to Pavel's Core Flannel Loop (`Pračka v ozubení!`)**
   - The single biggest "fun" jump in Pass 3 came from connecting Catherine directly to Pavel's signature **one-button Flannel Stealth / Washing Machine Decoy / Article 5 Ambush** identity:
     - Baiting her **Crinoline Buzzsaw** lunge into a **Washing Machine Decoy** (or catching her with an **Article 5 Ambush**) triggers **`PRAČKA V OZUBENÍ!`** — an instant `3.0s` stun (`+45%` damage taken, `+45%` stealth battery refund, XP + 2 Sunflower Seeds, and a hilarious Czech bark).
     - Detonating **Article 5 Ambush** also snuffs out nearby **Nové Rusko** tread fires (`[OHEN UHAŠEN!]`) and shatters nearby **Potemkin Villages** (`[POTĚMKIN ZBOŘEN!]`).
   - Instead of feeling like a generic bullet-hell guest boss, Catherine now rewards mastering _Operation: Flannel Storm_'s exact core verb.

5. **Turning Passive Support into Active Burst Windows (Cyber-Tractor + Attack Vents)**
   - Originally, the **Allied Cyber-Tractor** slowed Catherine and gear openings happened mostly on an internal timer. Upgrading the tractor to physically tug her backward **and** pry her rotating gears open for `2.8s` — plus venting her overheated gears open for `3.0s` after heavy Laser Scepter and Buzzsaw attacks — created natural, readable **dodge → punish** rhythms.

---

### Real Pitfalls & Bugs We Encountered (and Fixes)

| Pitfall / Bug                                    | What Happened                                                                                                                                                                                          | How We Fixed It                                                                                                | Takeaway for Future Missions                                                                                                               |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Swapped Positional Booleans**                  | `getCatherineMoveSpeed(phase, false, tractorSlowed)` swapped `tractorSlowed` and `stunned`, silently freezing Catherine to `0` speed whenever the Cyber-Tractor hooked her instead of applying `-60%`. | Fixed argument order and verified live speed + tug physics in Playwright.                                      | **Never pass 2+ booleans positionally** in boss helpers — always pass an options object (`{ tractorSlowed, stunned }`).                    |
| **Hardcoded VFX Offsets After Rescaling Boss**   | Scaling Catherine up to `336px` tall left Nové Rusko tread fires and minion spawns anchored near her mid-skirt instead of her treads and hatches.                                                      | Re-anchored tread fires to `s.y + 132` and minion hatches to `s.y + 108` to match the `336px` silhouette.      | Express world-space anchor points as **named ratios or constants tied to display height** (`CATHERINE_DISPLAY_HEIGHT * 0.39`).             |
| **Pixel Font Missing Glyphs (`Press Start 2P`)** | Emojis and decorative symbols (`🌻`, `✦`, `⚡`) render as tofu boxes or jarring system fallback fonts in `Press Start 2P`.                                                                             | Replaced them with pure-CSS pixel dots (`.seed-dot`) and font-safe glyphs (`*`, `★`, `[!]`, Czech diacritics). | Test every new HUD badge, banner, and canvas floater in a real browser; maintain a strict `Press Start 2P` glyph allowlist.                |
| **Unfair Bullet Clutter on Phase Transitions**   | Crossing `66%` or `33%` HP mid-pattern could stack old projectiles on top of new Phase 2/3 telegraphs.                                                                                                 | Added `clearHostileBulletsInRadius(x, y, 900)` + 2 bonus Sunflower Seed drops on phase shifts.                 | Every boss phase change should give the player a clean 1-second **visual breath** (bullet wipe + screen shake + phase title).              |
| **Tall-Boss World Floaters Near Top HUD**        | World-space comic quotes spawned at `s.y - 195` can clip behind the top HUD bar when a `336px` boss sits near the upper camera edge.                                                                   | Paired world barks with guaranteed-visible tactical banners cleanly stacked under the boss health bar.         | Always clamp high-priority boss callouts to safe screen/banner channels rather than relying solely on world-space text above tall sprites. |
| **Return-Type Drift on Shared Hooks**            | Extending `onArticle5Ambush` to return Mission 7 metrics (`clearedTreadFires`, `smashedPotemkin`, `jammedCatherine`) initially broke `tsc` because of its explicit inline return type.                 | Updated the return interface cleanly and validated with `npm run typecheck`.                                   | Keep shared hook result interfaces in `types.ts` (or typed interfaces) so adding new mission hooks stays clean and discoverable.           |

---

## Part IV — Playbook: How to Make Future Missions (`M8+`) Even Better

Use this checklist whenever designing and building a new campaign mission.

### 1. The 5-Pillar Mission Design Checklist

Before writing code, define all five pillars in one short spec:

1. **Signature Sector Biome**: Give the mission a recognizable deployment ground (unique ground tiles, environmental landmarks, or perimeter framing) so a player can identify the mission from a single screenshot.
2. **Bespoke Minion Loop (2–3 New or Remixed Archetypes)**: Introduce at least 1–2 wave hostiles that preview the boss's theme (e.g., splitting Matryoshkas, stealth-sniffing Ninjas, Walking Birch Saplings) and teach positioning before the boss arrives.
3. **3-Beat Boss Escalation & Parody Reveal**: Structure the boss into clear phases or stages with:
   - **Joke at Three Zoom Levels**: Land the parody premise in (a) mission briefing / radar cue, (b) sprite props & `<50% HP` battle-damage reveal (e.g., Body Double #4's Bunker Wi-Fi antenna and peeling silicone mask, Catherine's flaming wig), and (c) escalating combat & defeat barks.
   - **Guaranteed Signature Opener (`attackIndex === 0`)**: Fire the boss's most memorable attack immediately on spawn so players never wait on RNG to see the headline spectacle.
   - **Telegraphed Signature Attacks**: Minimum `0.7s–1.2s` clear ground/line windup with directional cues (scrolling chevrons, staggered `0.14s–0.18s` multi-zone impacts, clamped velocity lead `<= 70px`).
   - **Clean Phase Transitions**: Bullet clear + brief shake + escalating audio/HUD title.
4. **Mandatory Flannel Stealth / Article 5 Ambush Counterplay**: Every boss MUST interact meaningfully with Pavel's one-button stealth & ambush mechanic:
   - _Bait Counterplay_: Luring a rush/charge/swoop into the **Washing Machine Decoy** triggers a bespoke named stagger (`Decoy Drift Crash`, `Mortar Spin-Out`, `Pračka v ozubení!`), bonus damage window, battery refund, and comedic boss quote.
   - _Arena Ambush Synergy_: Detonating **Article 5 Ambush** clears or flips a boss hazard (smoke clouds, maze trees, tread fires, barricades, or remote antennas).
   - _Arena Economy or Allied Twist_: Add one proactive map objective during the boss fight — collectible pickups that charge a defensive/offensive gauge (like Sunflower Seeds → Resistance Shield), destructible cover with risk/reward drops (Potemkin Villages), or a periodic ally cameo (Cyber-Tractor).
   - _Spoiler-Free Briefing Copy_: Never expose exact spawn timestamps, target/phase/double counts, durations, measurements, or tonnages inside mission `description`, `shortObjective`, `tacticalTwist`, `deployBanner`, `newlyDeployedUnits`, or `.mission-boss-spotlight` tags (`ADR-0004`). Keep briefing copy evocative and qualitative; leave exact numbers for `missions.ts` data fields and live HUD telemetry.

---

### 2. Recommended File-by-File Build Order

Follow this exact sequence to keep changes modular, testable, and conflict-free:

1. **Pure Boss Logic & Tests (`src/game/<boss>Boss.ts`, `src/game/<boss>Boss.test.ts`)**
   - Define constants, phases, attack pool selectors (with deterministic opener `0` and no back-to-back repeats), speed/damage formulas (using **named option objects**, never multi-boolean positional args), counterplay eligibility predicates, concise boss bar titles (`<= 38` chars), and comedic quotes/defeat callouts.
   - Write Vitest unit tests covering every phase transition, stagger condition, hazard spacing/clearance invariant, speed modifier, and edge case.
2. **Campaign Registration & Types (`src/game/types.ts`, `src/game/missions.ts`, `src/game/missions.test.ts`, `src/game/rules.test.ts`, `src/game/save.ts`)**
   - Add new hostile `Kind` IDs, mission ID (`M8+`), spawn timestamp, `canSpawn<Boss>()` exclusivity guard, Unit Roster, Deployment Sector (`sectorId`), and HUD cue strings, keeping briefing copy free of exact numbers (`missions.test.ts` enforces this).
   - Update shared count assertions (`ENEMY_VISUAL_SPECS` in `rules.test.ts`, mission lists in `missions.test.ts`, campaign completion checks in `save.ts`).
3. **Sector Terrain (`src/game/systems/TerrainSystem.ts`)**
   - Build the mission's bespoke arena preset/biome visuals and ensure destructibles/pickups stay clear of impassable boundaries.
4. **Procedural Pixel Art (`src/game/graphics/parodyPalettes.ts`, `EnemySpriteBuilder.ts`, `enemySprites.test.ts`)**
   - Check `enemySprites.test.ts` invariants first (`>= 56px` caricature width, color variety, lowercase upright stencil kinds like `"z"`, and per-stage forehead stencil pixel budget).
   - Verify every character of any upright text stencil exists in `BITMAP_GLYPHS` (or add the missing pixel glyph matrix explicitly).
   - Register palette metadata, Arsenal codex descriptions, and thumbnails (`buildEnemyPreviewDataUrl`).
   - Render smooth, high-detail sprites with directional `_r_0/_r_1/_l_0/_l_1` locomotion frames and `<50% HP` battle-damaged states.
   - Export display-height and VFX anchor constants so `EnemySystem.ts` never guesses sprite offsets.
5. **Boss AI, Counterplay & Scene Wiring (`src/game/systems/EnemySystem.ts`, `src/game/GameScene.ts`, `src/game/audio.ts`)**
   - Implement telegraphs, projectile patterns, passive hazards, decoy/ambush counterplay hooks in `onArticle5Ambush`, phase bullet wipes, procedural Web Audio SFX (`synth`), and `window.__flannel` debug probes.
6. **HUD, Boss Avatar, Field Manual & Mission Selector (`src/components/flannel/GameApp.tsx`, `src/styles.css`)**
   - Wire custom boss bar theming/phase labels, `.boss-bar-avatar` portrait (`buildEnemyPreviewDataUrl`), mission-specific HUD counters (if any), responsive `.mission-tabs` grid column counts in `styles.css`, and clean non-overlapping stacking rules (`white-space: nowrap` on numeric readouts).
   - Update **Field Manual Step 6** in `GameApp.tsx` in the same change so in-game player instructions stay 100% aligned with `missions.ts`.
7. **Documentation Sync (`README.md`, `GLOSSARY.md`, `AGENTS.md`, `CHANGELOG.md`, `docs/adr/*`)**
   - Update mission counts, hostile archetype totals, canonical glossary terms, ADRs, and debug hook listings immediately after verification.

---

### 3. Boss Feel & "Fun" Engineering Rules

- **Respect the Dodge → Punish Cadence**: Never force pure passive kiting for 30 seconds straight. After every high-intensity attack (laser sweep, buzzsaw lunge, mega salvo), open a `2.5s–3.5s` punishable weak-spot or cooldown window so brave positioning feels electrifying.
- **Make Telegraphs Unmistakable at 60 FPS**:
  - Use **directional motion** inside telegraphs (scrolling chevrons for charges, contracting fill rings for artillery/bombs, tightening lock-on beams for lasers) rather than static flat circles.
  - Stagger multi-zone hazards (`0.14s–0.18s` between blasts) and clamp predictive aim lead (`<= 70px`) so alert players always have a readable sprint or stealth lane.
  - Pair visual windups with distinct synthesized audio cues (`synth`) so players can react even when tracking bullets.
- **Reward Destruction & Guarantee Multi-Verb Trap Escape**:
  - Destructible boss props (barricades, crates, shrines, maze walls) should always drop something tangible — health, Sunflower Seeds, dog tags, or a stealth battery bump — so shooting them feels like a smart tactical choice, not a chore.
  - Any arena-trap mechanic (like Baba Yaga's **Living Tree Maze**) must enforce **pure inner player clearance** (`>= 100px` safe spawn radius), a **hard pre-allocated pool cap**, and at least **2–3 distinct escape verbs** (gunfire/passive synergy + **Article 5 Ambush** instant breach + mobility dash/ram) so entrapment feels tense rather than unfair.
- **Clean Multi-Stage Geometry Transitions**: When a boss transforms mid-fight (e.g., Flying Mortar → `Izbushka MK-Z`), update its texture prefix, display scale, physics hitbox, and VFX anchors atomically in one helper (`dress()`) so collisions and projectiles stay aligned with the new silhouette.
- **Zero-Allocation Hot Paths**: Pre-allocate pools and reuse arrays inside `EnemySystem.update()`. Never allocate temporary objects, closures, or Phaser Graphics objects per frame during bullet-hell waves (including static quote arrays — keep them module-scoped in `<boss>Boss.ts`).
- **Simulation-Time Timers Everywhere**: Drive all boss windups, stun timers, telegraph pulses, and hazard lifecycles from simulation `dt` (never `Date.now()` or `performance.now()`) so pressing `P` / `Esc` freezes the entire fight cleanly.
- **Use Named Option Objects & Explicit Union Toggles in Pure Helpers**:
  ```ts
  // Prefer this:
  getBossMoveSpeed({ phase, tractorSlowed, stunned });
  const nextDir: -1 | 1 = currentDir === -1 ? 1 : -1;
  // Avoid this (easy to swap booleans silently or widen -1 | 1 to number):
  getBossMoveSpeed(phase, false, tractorSlowed);
  const brokenDir = currentDir * -1;
  ```

---

### 4. 16-Bit Pixel Art & Font Standards

- **Canvas Budgeting**:
  - Regular wave hostiles: compact, readable caricature silhouettes (`56–64px` logical width to satisfy `enemySprites.test.ts` invariants).
  - Major campaign bosses: go bold (`110–240px` logical at `2x` physical scale) with **4-step tonal ramps**, full perimeter ink outlines (`pen.addOutline(ENEMY_INK)`), and subtle **Bayer-2×2 dithering** on large armor/fabric/wood surfaces so they look like authentic high-budget 16-bit arcade finale sprites rather than flat rectangles.
- **Two-Pass Visual Elevation**: Ship clean, gameplay-readable silhouettes in Pass 1, then run a dedicated Pass 2 detail sweep adding biome props (fairy rings, rune circles, rubble, catkins), boss micro-storytelling (skull talismans, roof lanterns, Bunker Wi-Fi dome antennas, optical sensors), and diegetic telegraph iconography (3-talon stomp prints, root cracks, scrolling chevrons).
- **Silhouette, Damage & Stencil Storytelling**:
  - Always provide a distinct `<50% HP` damaged texture state (cracked glass with peeling silicone disguise, scorched armor, exposed gears/wiring, smoke/flames) or full Stage 2 transformation so the player _feels_ their DPS tearing the boss apart without looking at the HP bar.
  - Size upright stencils (`"sm"` vs `"md"`) to the available pixel budget of each stage's head/window so signature markings (such as Baba Yaga's forehead `"z"` tattoo or Double #4's `"04"` collar badge) remain crisp without covering facial features, and verify every glyph exists in `BITMAP_GLYPHS`.
- **`Press Start 2P` Safe Glyph Policy**:
  - Allowed: ASCII letters/numbers/punctuation, supported Latin/Czech diacritics (`Á Č Ď É Ě Í Ň Ó Ř Š Ť Ú Ů Ý Ž`), `*`, `★`, `[!]`, `·`.
  - Forbidden: Emojis (`🌻`, `🔥`, `🚜`), rare geometric symbols (`✦`, `⚡`). Render icon pips as pure CSS/pixel elements instead.

---

### 5. Deterministic Testing & Visual Verification Protocol

Never ship a mission without running both automated logic tests and a real browser visual pass:

1. **Unit Tests & Typecheck Together (`npm test && npm run typecheck`)**:
   - Verify mission exclusivity (new boss never leaks into other campaign missions), phase/stage thresholds, trap clearance invariants, damage multipliers, stagger/counterplay rules, and sprite dimensions.
   - Always pair `npm test` with `npm run typecheck` — Vitest strips types and will miss cross-file export drift or narrowed-union regressions.
2. **Expose Deterministic `window.__flannel` Probes**:
   - Every new boss should expose:
     - `spawn<Boss>()`
     - `trigger<Boss>Attack(kind)`
     - `trigger<Boss>Stagger(fromDecoy?: boolean)`
     - `get<Boss>State()` (including current `hp`, `maxHp`, `stage`/`phase`, and `state`)
     - Optional `setBossHpRatio(ratio)` or stage-forcing helper so tests never guess raw pressure-scaled damage numbers.
   - Remember that `step(frames)` advances simulation AI and animations, whereas `advanceTime(sec)` shifts the mission clock (`timeSurvived`) for testing timed boss/vanguard spawns.
3. **Targeted Playwright Visual Pass (`1440×900`)**:
   - Wait for `[data-start="true"]:not([disabled])` before clicking deploy so `"ARMING..."` never eats the click.
   - Capture at least **two** high-signal screenshots per new boss (inside `.playwright-cli/`, deleted after inspection):
     1. **Signature Telegraph / Silhouette Shot** (confirming boss scale, sprite crispness, arena readability, single-line boss bar + avatar, and attack telegraph contrast).
     2. **Counterplay / Stage 2 or `<50% HP` Damaged Climax Shot** (confirming decoy stagger banner, ally/trap VFX, damaged or transformed sprite state, and zero HUD overlap).
   - Verify `playwright-cli console error` reports **0 errors**.
4. **Final Gate**:
   - Run `npm test`, `npm run typecheck`, `npm run lint`, `npx prettier --check .`, and `npm run build` — all green before calling a mission complete.

---

### 6. Mission 10 Final Boss Retrospective (`Pán Dlouhého Stolu`)

Mission 10 (**Vladimír, Pán Dlouhého Stolu**, `Zlatý mramorový sál · Kreml`) serves as the true campaign finale after Mission 4's fake-out prank reveal (`M5`–`M10`) and balances **imposing multi-phase mechanical rigor** with **escalating satirical punchlines**:

- **Phase-by-Phase Mechanical Escalation**:
  - **Phase 1 (`100%–60% HP`)** establishes spatial control via the rotating `430px` welded white table and bullet-blocking orbiting washing machines (rewarding deliberate flank angles or Article 5 Ambush bursts to shatter all 3 for a `2.2s` stun), while weaponizing comedy through the retreating `"Červená linie"` bluff that chickens out twice and fizzles harmlessly.
  - **Phase 2 (`60%–30% HP`)** flips the tempo into aggressive pursuit (`Mecha-Medvěd` dashes + diesel smoke) paired with a perpetually resetting **`ZBÝVÁ: 3 DNY`** reinforcement clock and a high-payoff `12s` **Blue-Yellow Tractor** arena hazard (`10%` max HP `CRIT!`, `3.0s` stun, `+45%` battery refund).
  - **Phase 3 (`<30% HP`)** raises bullet density via 5 bunker-suit doubles and perimeter **Open Windows** suction pulls, while giving observant players an unmistakable behavioral tell: only the real Vladimír panics and backs away (`COUVÁ!`) when Pavel walks right up to him (`<290px`).
- **Comical Payoff Without Undercutting the Victory**:
  - Rather than a generic explosion, hitting `0 HP` triggers an instant vertical rocket exit (`"ÚSPĚŠNÝ PŘESUN NA VÝHODNĚJŠÍ POZICE!"`) and drops an interactive **Golden Chest** awarding **`"ČERVENÉ TLAČÍTKO (BEZ BATEREK)"` (`+50 % ZASTRAŠOVÁNÍ · NEDĚLÁ VŮBEC NIC`)** — preserving the epic 3-phase struggle while delivering an unforgettable comedic capstone on the Grand Victory Debrief.
- **Deterministic Final-Boss Probe Coverage**:
  - Exposing `spawnVladimir()`, `setVladimirHpRatio(ratio)`, `triggerVladimirTractor(forceHit)`, `triggerVladimirRedLine()`, `openVladimirWindows()`, and `getVladimirState()` on `window.__flannel` lets headless verification inspect every phase transition, tractor stun, window suction, rocket escape, and Golden Chest handoff in seconds.
