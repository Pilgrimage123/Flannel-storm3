# Changelog

All notable changes to **Operation: Flannel Storm** are documented in this file.

## [Unreleased] - 2026-12-04

### Mission 5, Boss Overhauls & Roster Expansion (`missions.ts`, `volokovBoss.ts`, `mechBoss.ts`, `EnemySpriteBuilder.ts`)

- **Mission 5 — Nu, Pogodi! Katyusha (`M5`)**: Added Mission 5 (`03:00` / `180s`) featuring **General Volokov & Katyusha** (`volokovBoss.ts`), a chain-smoking wolf general atop a 6x6 Katyusha rocket truck launching telegraphed rocket barrages, drift charges, 360° hurricanes, and damaging, screen-blinding cigarette smoke clouds (`smokeBlind` HUD vignette).
- **Mecha-Vlad MK-Z Arsenal Expansion (`mechBoss.ts`)**: Added tactical **Mini-Nukes** with lingering radioactive fallout zones, **20-Meter Kremlin Table Stomps**, and **Red-Line Reactor Tantrum Novas** alongside SARMAT salvos and rotary Vulcan sweeps.
- **16-Hostile Parody Roster (`parodyPalettes.ts`, `EnemySpriteBuilder.ts`)**: Added **Cossack Bear Cavalry Rider** (`bear`) and **General Volokov & Katyusha** (`volokov`), bringing the hostile roster to 16 archetypes.
- **All 5 Rally Flags Start Occupied (`TerrainSystem.ts`, `GameScene.ts`)**: All 5 sector flagpoles (including Crossroads Post) now start occupied and must be liberated by Pavel.
- **Domain Glossary & Maintenance**: Added root `GLOSSARY.md` with canonical terminology (including ASCII `Prigozhin` and exact `catalog.ts` passive names), fixed `volokov` target indicator/flag surge floaters, cleaned `metadata.json` / `eslint.config.mjs`, updated `scripts/gen_enemy_pngs.mjs`, and removed superseded hero image assets.

## [Unreleased] - 2026-12-03

### 4-Mission Campaign & Boss Encounters (`missions.ts`, `EnemySystem.ts`, `GameScene.ts`, `GameApp.tsx`)

- **Mission 1 — Decapitation Strike (`M1`)**: Eliminate 3 mission-exclusive **Enemy Generals** (`Maj. Gen. Blyatov`, `Lt. Gen. Kopemax`, `Col. Gen. Washingov`) spawning sequentially every 70s (`70s`, `140s`, `210s`), with HVT ground reticles and 3x command durability.
- **Mission 2 — Zombie Warlord (`M2`)**: Survive the 5-minute horde and defeat **Big Zombie Prigozhin Clone** when he deploys at `05:00` (`300s`). Mission exclusivity (`canSpawnPrigozhin`) guarantees Prigozhin never spawns inside Missions 1, 3, or 4.
- **Mission 3 — Balloon Buster (`M3`)**: Track down and puncture 3 **Inflatable S-400 Decoy Batteries** (`60s`, `135s`, `210s`) across the steppe.
- **Mission 4 — Iron Kremlin (`M4`)**: Endure the `01:25` Vanguard S-400 and destroy Putin's colossal **Mecha-Vlad MK-Z (Battle Mech)** when it arrives at `03:00` (`180s`), featuring:
  - **Shoulder Multi-Missile Rocket Salvo**: Telegraphed crimson ground reticle & dual shoulder lock-on lines before launching fanned homing/flanking rockets (`5` normal / `7` in Overdrive).
  - **Rotary Vulcan Cannon Sweep**: Golden laser sight spin-up followed by high-rate tracking rotary cannon bursts (`8` normal / `12` in Overdrive) with active aim tracer readout.
  - **Overdrive (`<55% HP`) & Armored Escorts**: Deploys MT-LB Franken-tanks and riot guards, emits hull overload sparks, and unlocks Endless Patrol + Mech encounters upon campaign victory.
- **Campaign Selector & Persistence (`save.ts`, `missions.ts`, `GameApp.tsx`)**: All 4 campaign missions (`M1`–`M4`) are unlocked from the start alongside completed mission checkmarks, a 4/4 `CAMPAIGN CLEARED` badge, and off-screen directional Target Edge Arrows separated cleanly from the Ukrainian Rally Compass (`separateEdgeIndicator`).

### Caricature Big-Head Pixel Art & Asset Overhaul (`src/game/graphics/`, `src/game/fx/`)

- **Procedural Enemy & K-9 Sprite Builders (`EnemySpriteBuilder.ts`, `K9SpriteBuilder.ts`, `SpriteFactory.ts`)**: Generated 14 caricature big-head enemy & boss designs with 2-frame locomotion, `<50% HP` battle-damaged states, upright directional text/`Z` stencils, and matching Arsenal roster thumbnails.
- **Explosion Profile System (`ExplosionTextures.ts`, `explosionProfiles.ts`)**: Added distinct procedural pixel explosion profiles per weapon and vehicle/boss class (`artillery`, `shrapnel`, `mech`, `s400`).

### Bug Fixes, Controls & Test Coverage (`GameApp.tsx`, `WeaponSystem.ts`, `LootSystem.ts`, `GameScene.ts`)

- **Pause-Safe Flame Animation (`WeaponSystem.ts`)**: Replaced `performance.now()` with accumulated simulation time (`flameAnimAcc`) so thermobaric flames freeze accurately while paused.
- **Boss Target Priority & Texture Guards (`GameScene.ts`, `LootSystem.ts`)**: Updated `window.__flannel.damageBoss` to prioritize `getPrimaryTargetSprite()`, and guarded `frame.height` division against zero/undefined values in sprite dressing and dogtag consolidation.
- **Global Keyboard Shortcuts & Fallback UI (`GameApp.tsx`)**: Added global `M` mute toggle with toast feedback, `Escape` exit from post-run screens, keyboard shortcut hints/ARIA attributes on HUD buttons, and procedural `onError` sprite fallback inside Arsenal roster cards.
- **Expanded Vitest Suite (`missions.test.ts`, `rules.test.ts`, `enemySprites.test.ts`, `k9Sprite.test.ts`)**: Verified campaign schedules, Prigozhin/Mech exclusivity, spawn standoff math, indicator separation, and completion tracking.

## [Unreleased] - 2026-12-02

### Frontpage-Inspired Gameplay Systems (`rules.ts`, `TerrainSystem.ts`, `EnemySystem.ts`, `GameScene.ts`, `GameApp.tsx`)

- **1. Flannel Fear & Stampede Rout (`rules.ts`, `EnemySystem.ts`, `GameScene.ts`)**:
  - Detonating an **Article 5 Ambush** or destroying heavy armor/vehicles (`Turtle Tank`, `MT-LB`, `Bukhanka`) and bosses (`Inflatable S-400`, `Big Zombie Prigozhin`) unleashes a radial **Flannel Fear** terror shockwave scaled by Article 5 stacks, Lumberjack Physique rank, and baited crowd size.
  - Eligible outer-ring survivors (Mobiks, TikTokers, Golf Carts, Storm-Scooters, Riot Police, K-9s) rout away in wide-eyed panic, drop contraband dog tags, lower Riot Shields, take **+35% rout damage**, and bowl through enemy formations in **Stampede collisions** with contagious panic spread.
- **2. Living Sunflowers & Pocket Seeds Kill-Bloom (`rules.ts`, `TerrainSystem.ts`, `FxSystem.ts`, `GameScene.ts`, `GameApp.tsx`)**:
  - Standing inside golden **Sunflower Patches** (`sunflower_patch`) grants General Pavel tactical **Flannel Camouflage**: `-30%` stealth battery drain, `+35%` loud battery recharge, and `+25%` faster Article 5 stack accumulation, accented by a golden-emerald ground cover ring, zero-GC fluttering petal bursts (`rustlingPetals`), acoustic rustle chimes (`synth.bloom()`), and a `SUNFLOWER COVER` HUD badge.
  - **Pocket Seeds (Kill-Bloom Evolution)**: Kills scored during Article 5 Ambush Overdrive, heavy armor/boss takedowns, and every 4th loud skirmish kill sprout fresh animated sunflower patches across the steppe (capped and spaced cleanly via `canPlaceKillBloom` and kept out of the Siverskyi River).
- **3. Ukrainian Rally Flags & Sector Liberation (`rules.ts`, `TerrainSystem.ts`, `GameScene.ts`, `GameApp.tsx`)**:
  - Added 5 tactical battlefield flagpoles rendered with animated 2-frame 16-bit flags (`flag_ua_0/1` and `flag_enemy_0/1`): **Crossroads Post** plus 4 sector outposts (**Sunflower Collective**, **Siverskyi Ford**, **Fortified Trench**, **Armor Boneyard**) guided by a zero-allocation off-screen directional blue-and-gold **Rally Compass**.
  - Holding an occupied flagpole perimeter raises the Ukrainian banner (`3.5s` base, `1.45x` faster in Overdrive; detonating an **Article 5 Ambush** inside surges progress by **+55%** immediately). Liberating a stronghold heals `+18 HP`, refills `+45%` stealth battery, drops a Pilsner Keg + high-value Dog Tags, blooms 3 Living Sunflowers around the flagpole, emits a Flannel Fear shockwave, and grants a permanent **+5% global damage** bonus per liberated outpost.
  - Fighting inside any liberated Ukrainian Rally Flag aura activates **Rally Stand** (`+25%` fire rate and `+15%` damage), displayed via animated perimeter rings and HUD `FLAGS X/5` / `RAISING FLAG` indicators.

### Frontpage Panoramic Showcase & Collapsible HUD

- **Full-Panorama Left/Right Hero Panning (`src/game/heroPan.ts`, `src/components/flannel/HeroPanorama.tsx`, `src/styles.css`)**:
  - Replaced `object-fit: cover` horizontal clipping on the 2170×725 wide battlefield banner with a GPU-composited panoramic sweep (`translate3d` with smooth sinusoidal `cubic-bezier(0.37, 0, 0.63, 1)` easing and `infinite alternate` direction) backed by `ResizeObserver` sizing math.
  - Dynamically calculates rendered width, overscan (`>= 1.22x` on ultrawide screens), vertical centering, horizontal travel (`travelPx`), and sweep duration (`12–20s`) across desktop, ultrawide, and mobile viewports while respecting `prefers-reduced-motion: reduce`.
  - Added Vitest unit coverage in `src/game/heroPan.test.ts` validating desktop, mobile portrait, super-ultrawide overscan, and invalid-dimension fallbacks.
- **Full-Bleed Floating & Roll-Down Menu UI (`src/components/flannel/GameApp.tsx`, `src/styles.css`)**:
  - Removed the opaque right-hand sidebar and heavy bottom bar so the panning panorama fills 100% of the viewport behind and around compact floating controls.
  - Added a right-edge floating dock keeping **DEPLOY TO FRONT** always visible alongside a **MENU** roll-down drawer (`ARSENAL`, `FIELD MANUAL`, `SETTINGS`, `QUIT GAME`) with `Escape` key dismissal and accessible `aria-expanded` / `tabIndex` management.
  - Replaced the bottom stat row with a slim collapsible telemetry strip (`STATS` toggle) and compact utility buttons (`AUDIO`, `SLAVA UKRAINI`, `FULLSCREEN`), defaulting to collapsed on narrow mobile viewports (`<= 720px`) to maximize artwork visibility.

### TypeScript & Formatting

- **Strict TypeScript Guards (`src/game/createGame.ts`)**:
  - Fixed `Phaser.Scale.ScaleManager` and `Phaser.Renderer.WebGL.WebGLRenderer` prototype guard signatures so `tsc --noEmit --strict` passes with zero errors.

## [Unreleased] - 2026-11-30

### Graphics & Authentic CZ BREN 2 Assault Rifle Overhaul

- **Front-Page Hero Key Art (`flannel_storm_hero_bren2` & `public/menu-hero.jpg`)**:
  - Replaced the legacy M4/M16 carry-handle carbine on the title screen with an authentic Czech military **CZ BREN 2 (5.56×45mm NATO)** modular assault rifle featuring a monolithic slab-sided upper receiver, uninterrupted full-length flat-top Picatinny rail, holographic reflex optic, forward non-reciprocating charging handle, rectangular M-LOK handguard with dual rows of oblong horizontal cooling slots, protruding gas regulator block, 3-prong spiral flash hider, side-folding waffle polymer buttstock, flared angled magwell, and curved polymer magazine.
- **In-Game Articulated Weapon Rig (`src/game/graphics/HeroSpriteBuilder.ts` & `src/game/graphics/heroAnim.ts`)**:
  - Upgraded `buildBrenWeaponTexture` and `buildCzBren2PixelMatrix` to a high-detail 50×22 logical (100×44 physical) pixel blueprint with accurate CZ BREN 2 landmarks for both Loud (3-prong flash hider + red MeoRed reticle) and Flannel Stealth (quick-detach GIS/Rotex suppressor with cyan heat-index ring) configurations.
- **Arsenal Codex Schematic & Sprite Assets (`GameApp.tsx`, `PixelArt.ts`, `public/sprites/pavel-*.png`)**:
  - Added dual-mode 16-bit pixel-art CZ BREN 2 schematic previews to the **Arsenal & Invader Intel** modal and regenerated standalone hero PNG sprites with CZ BREN 2 geometry.

### Gameplay & Grand Finale

- **5-Minute Grand Finale Boss Encounter**:
  - Scheduled the climactic final boss battle against **Big Zombie Prigozhin Clone (Warlord)** to spawn at the 5-minute (300s) mark.
  - Accompanied by Wagner shockguard convoy, iconic quotes ("WHERE IS THE AMMUNITION?!"), sledgehammer ground slams, explosive ammo crate projectiles, and an enraged phase below 50% HP.
  - Defeating the final boss triggers an epic finale sequence: mass enemy retreat, victory fanfare, confetti and fireworks, a grand loot shower, and an victory screen awarding "SUPREME ALLIED FIELD MARSHAL" with an option to continue into **Endless Patrol Mode**.
- **Boss Scheduling & Escalation**:
  - Paced intermediate boss battles: Inflatable S-400 Decoy Battery at 60s, Hardened S-400 at 135s, and Twin S-400 Batteries at 210s.
  - Endless mode alternates between Inflatable S-400 Batteries and Prigozhin Clones every 60–65 seconds.
- **Dynamic Squad Rushes**:
  - Specialized squad rushes cycle dynamically every ~25 seconds: K9 Attack Dog packs, Suicide Drone Kamikaze swarms, Golf Cart motorcades, Riot Shield phalanxes, and Turtle Tank squadrons.
- **Boss Encounter Health Bar & HUD Indicators**:
  - Added a dedicated pixel-styled HUD boss health bar (`.boss-health-bar`) with boss name, HP readout, and an animated pulsing glow for the grand finale.
  - Integrated smart HUD countdown timers showing `BOSS mm:ss`, `FINALE mm:ss`, or `⚠️ BOSS FIGHT!`.

### Bug Fixes & Refinements

- **Enemy & Boss Spawning State Desync**:
  - Fixed a critical bug where primitive copies of `timeSurvived`, `stealth`, `dashT`, and `alive` were passed to `EnemySystem`, leaving `timeSurvived` permanently frozen at `0`.
  - Converted `EnemyContext` properties to live getters closed over `GameScene`, restoring enemy wave escalations, attack dog sniffing, stealth immunity, and boss triggers.
- **Wave Progression & Archetype Variety**:
  - Rebalanced `rollKind()` across the 5-minute run so all 8 enemy archetypes spawn smoothly across escalating waves instead of only spawning basic grunts.
  - Added pool exhaustion fallback in `birth()` to guarantee boss and squad spawns are never dropped.
  - Sanitized boss attack timers on recycled sprite bodies to prevent basic grunts from inheriting boss attacks.
- **UI & TypeScript Integrity**:
  - Fixed TypeScript prop typing for `onEndless` in `PlayChrome` and connected the victory continuation flow to Endless Patrol mode.

## [0.2.0] - 2026-10-16

### Architecture & Modularity

- **Subsystem Decomposition**: Refactored monolithic `GameScene.ts` (~1,828 lines) into dedicated, cohesive subsystems:
  - `src/game/systems/EnemySystem.ts`: Encapsulates AI behaviors for all 8 enemy types, spawner progression, riot shield mechanics, combat hit registration, and enemy death drops.
  - `src/game/systems/WeaponSystem.ts`: Manages weapon cooldowns, volleys (Bren guns, artillery barrage, drone swarms, motorcycle charge, MLRS rockets), thermobaric flame patches, and ambush attack multipliers.
  - `src/game/systems/LootSystem.ts`: Handles dog tag and pilsner keg drops, magnetic attraction curves, XP calculation, level-up choices, and NAFO Shiba companion behavior.
  - `src/game/systems/FxSystem.ts`: Manages canvas procedural texture synthesis, visual explosion/smoke lifecycles, and a pre-allocated pool of 40 floating combat damage numbers.
  - `src/game/GameScene.ts`: Streamlined into a lean scene orchestrator (~820 lines) coordinating Phaser lifecycle events, input translation, camera tracking, and collision bindings.

### Performance & Algorithms

- **2D Spatial Hash Grid**: Introduced `src/game/spatial/SpatialGrid.ts` replacing the $O(N^2)$ nested pairwise distance checks with an $O(N)$ bucketed spatial index ($C = 32\text{px}$).
  - Uses symmetrical forward neighbor cell checks `(1, 0), (-1, 1), (0, 1), (1, 1)` and center cell to prevent duplicate checks.
  - Zero per-frame heap allocations using pre-allocated `Int32Array` linked lists (`head` and `next`) and an `activeCells` tracking buffer.
  - Added automated unit tests in `src/game/spatial/SpatialGrid.test.ts` verifying cluster separation and distance invariants.

### Type Safety & Audio Polish

- **Strongly Typed Event Bus**: Updated `BusMap["select-upgrade"]` in `src/game/eventBus.ts` and `GameApp.tsx` from raw strings to strongly-typed `UpgradeId`.
- **Audio Lifecycle Management**: Added timer tracking (`timers: number[]`) to `Synth` in `src/game/audio.ts` with `stop()` and `setMuted(m)` to cleanly clear pending Web Audio timeouts when muted or destroyed.
- **Defensive Persistence**: Hardened `loadSave()`, `recordRun()`, and `writeSave()` in `src/game/save.ts` with finite number sanitization (`sanitizeNum`) and error handling for storage quota / private browsing environments.
- **HUD Normalization**: Normalized Article 5 Overcharge gauge calculation dynamically in `GameApp.tsx`.
