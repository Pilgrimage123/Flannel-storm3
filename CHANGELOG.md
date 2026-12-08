# Changelog

All notable changes to **Operation: Flannel Storm** are documented in this file.

## [Unreleased] - 2026-12-08

### Mission 10 — Talk Show Diplomacy & Save v4 (`historianBoss.ts`, `missions.ts`, `save.ts`, `unlocks.ts`, `TerrainSystem.ts`, `EnemySpriteBuilder.ts`, `EnemySystem.ts`, `GameScene.ts`, `GameApp.tsx`)

- **Mission 10 — Talk Show Diplomacy (`TIER X`, `03:00`, `Kremlin Media Tower`)**: Inserted organically between `M9` (_TikTok Suburb_) and `Pán Dlouhého Stolu` (now **`M11`** via automatic `v3 → v4` save migration remapping cleared `10 → 11`).
- **5-Floor Collapsing Skyscraper & Allied-Nuisance Hotline (`historianBoss.ts`, `TerrainSystem.ts`, `EnemySystem.ts`)**: Battle **Putin Body Double #8 ("Historian Vlad")** across 5 collapsing floors (`80%` / `60%` / `40%` / `20%` HP Phase Gates): Penthouse Diplomatic Suite (Macron's **Marathon Hotline**, `WHIRLPOOL SUMMIT!` Decoy intercept, `CALL DROPPED!` Article 5 Ambush) → Imperial Map & Archive Room → Moscow Broadcast Studio (Tucker Carlson's sweeping **Squinty-Confused Spotlight** & `862 → 1240 → 1654 → 1939` timeline rings) → Moscow Supermarket Atrium (runaway **Grocery Carts**) → Propaganda Lobby & Teleprompter Vault.
- **New Hostile & Clear Rewards (`EnemySpriteBuilder.ts`, `arenaPickups.ts`, `unlocks.ts`)**: Added **FSO Bodyguard** (`bodyguard`) with armored briefcase shoulder-checks, unlocked **`Élysée Hotline`** as a rare Tactical Pickup across future runs, and awarded the **`862 AD History Binder`** Vanity Trophy.

## [Unreleased] - 2026-12-07

### 4× Extended Boss Fights (`bossDurability.ts`, `missions.ts`, `EnemySystem.ts`, `kadyrovBoss.ts`, `vladimirBoss.ts`, `docs/adr/0007-boss-survivability-and-visibility-gates.md`)

- **4× Boss Fight Duration Scaling (`M1`–`M3`, `M5`–`M10`)**: Scaled base HP `4×` across all non-prank Mission Targets (`M1` Generals `×8.8` baseline, `M2` S-400 `×7.2`, `M3` Prigozhin `14,960`, `M5` Volokov `22,400`, `M6` Mecha-Vlad `19,440`, `M7` Baba Yaga `20,240`, `M8` Catherine `17,600`, `M9` Kadyrov `21,600`, `M10` Vladimír `74,000`) and tightened the rolling `1.0s` DPS soft-cap `4×` (`2% max HP/s` for multi-target `M1`/`M2`, `1% max HP/s` for major bosses, doubled during Flannel counterplay staggers). `M4` Supreme Tsar-Tank MK-9000 remains untouched (`200 HP` comedy prank).

### Qualitative Mission Briefings Without Exact Numbers (`missions.ts`, `missions.test.ts`, `GameApp.tsx`, `docs/adr/0004-no-exact-numbers-in-mission-descriptions.md`)

- **Spoiler-Free Mission Descriptions (`M1`–`M10`)**: Removed exact spawn timestamps, boss/target/phase/double counts, stun durations, measurements, and tonnages from every mission's `description`, `shortObjective`, `tacticalTwist`, `deployBanner`, `newlyDeployedUnits`, `.mission-boss-spotlight` tags, and classified `M4` Arsenal intel while preserving canonical terminology (`S-400`, `Article 5`, `CARS-BOT 3000`, `MK-9000`).
- **Automated Regression Guard & Documentation**: Added a Vitest invariant check in `src/game/missions.test.ts` verifying mission briefing copy stays free of exact numbers, wrote `docs/adr/0004-no-exact-numbers-in-mission-descriptions.md`, and updated `docs/mission-design-guide.md` and `AGENTS.md`.

## [Unreleased] - 2026-12-06

### Mission 10 Final Boss — Vladimír, Pán Dlouhého Stolu (`vladimirBoss.ts`, `missions.ts`, `TerrainSystem.ts`, `EnemySpriteBuilder.ts`, `EnemySystem.ts`, `audio.ts`, `GameScene.ts`, `GameApp.tsx`)

- **Mission 10 — Pán Dlouhého Stolu (`FINAL TIER X`, `03:00`, `Zlatý mramorový sál · Kreml`)**: Expanded the liberation campaign to 10 missions (hidden Act II `M5`–`M10` behind M4's Fake Final-Victory twist, arranged in a crisp 5×2 Act II campaign grid) and 26 hostile archetypes, plus added `"vladimir"` to the 8-boss Endless Patrol rotation.
- **Golden Marble Hall Sector (`TerrainSystem.ts`)**: Built the bespoke `golden_hall` Kremlin palace arena featuring cream marble checkerboard tiles, gold grout lines, royal crimson carpets, a central gilded dais, 12 gilded baroque pillars, and 4 arched perimeter windows that open as suction hazards in Phase 3.
- **3-Phase Escalating Final Encounter (`vladimirBoss.ts`, `EnemySystem.ts`, `GameScene.ts`, `GameApp.tsx`)**:
  - **Fáze 1 (`100%–60% HP` — Nekonečný stůl a Červené linie)**: Rides a gilded baroque throne with a welded rotating `430px` white banquet table sweeping like a clock hand, shielded by 3 destructible orbiting white washing machines intercepting Pavel's bullets (destroying all 3 stuns for `2.2s`), drawing shifting harmless `"Červená linie"` bluffs (`"POSLEDNÍ VAROVÁNÍ!"` → `"TEĎ UŽ OPRAVDU POSLEDNÍ!"` → `"NO DOBŘE, TAK PŘÍŠTĚ!"`), and lobbing slow translucent `"FAKE"` propaganda bubbles.
  - **Fáze 2 (`60%–30% HP` — Třídenní operace & Mecha-Medvěd)**: Activates a pulsing **`ZBÝVÁ: 3 DNY`** HUD countdown that perpetually resets to `3 DNY` while spawning reinforcements (`4` conscripts + `2` scooters), mounts a diesel-smoking tank-tread **Mecha-Medvěd** (`PRAČKOVÁ PAST!` when dashed into a Washing Machine Decoy), and summons a friendly **blue-and-yellow tractor** every `12s` that deals `10%` max HP `CRIT!`, `3.0s` stun, and `+45%` stealth battery refund when Mecha-Bear is lured into its path.
  - **Fáze 3 (`<30% HP` — Bunkr a dvojníci)**: Splits into **5 identical bunker-suit figures** (1 real Vladimír + 4 4-hit clones) unleashing dense bullet-hell spirals; the real Vladimír panics and backs away (`COUVÁ!`) when Pavel approaches (`<290px`), while perimeter **Otevřená okna** pull Pavel toward window sills (slammed shut by Article 5 Ambush).
- **Comical Ending & Golden Chest Trophy (`EnemySystem.ts`, `audio.ts`, `GameApp.tsx`)**: At `0 HP`, Vladimír refuses to explode — flashing **`"ÚSPĚŠNÝ PŘESUN NA VÝHODNĚJŠÍ POZICE!"`**, rocketing straight up offscreen, and dropping a **Golden Chest** containing **`"ČERVENÉ TLAČÍTKO (BEZ BATEREK)"` (`+50 % ZASTRAŠOVÁNÍ · NEDĚLÁ VŮBEC NIC`)**, highlighted both in-world and on the M10 Grand Victory Debrief card.
- **Procedural 16-Bit Art, Audio & Documentation (`EnemySpriteBuilder.ts`, `SpriteFactory.ts`, `devLabCatalog.ts`, `audio.ts`)**: Added 3 full 16-bit boss sprite sheets (`vladimir`, `vladimir_bear`, `vladimir_bunker` + `<50% HP` damaged states), `fake_bubble` / `golden_chest` / `golden_chest_open` props, custom Web Audio SFX (`redLineBluff`, `threeDayReset`, `tractorHonkSmash`, `vladimirRocketEscape`, `goldenChestOpen`), `window.__flannel` test probes, unit tests (`vladimirBoss.test.ts`), and synced `README.md`, `GLOSSARY.md`, `AGENTS.md`, `CHANGELOG.md`, and `docs/mission-design-guide.md`.

## [Unreleased] - 2026-12-05

### Mission 4 — Tsar-Tank Apocalypse Reposition, Hidden Act II (`M5`–`M9`) & Fake Final-Victory Twist (`missions.ts`, `save.ts`, `GameApp.tsx`, `GameScene.ts`, `audio.ts`, `styles.css`)

- **Act I / Act II Campaign Restructuring (`missions.ts`)**: Repositioned **Tsar-Tank Apocalypse** from `M9` into **`M4`** (`ACT_ONE_MISSION_COUNT = 4`) as the decoy campaign finale, shifting former `M4`–`M8` down by +1 to become **Act II (`M5`–`M9`)**: `M5` _Nu, Pogodi! Katyusha_, `M6` _Iron Kremlin_, `M7` _Baba Yaga's Labyrinth_, `M8` _Imperial Petrograd_, and `M9` _TikTok Suburb_ (`FINAL TIER IX` true campaign finale). Preserved monotonic `unitRoster` expansion across all 9 missions (`M1` → `M9`) while keeping `M4`'s wave weights focused on cheering parade crowds.
- **Hidden `M5`–`M9` Before Clearing `M4` (`missions.ts`, `GameApp.tsx`, `styles.css`)**: Added `areHiddenMissionsUnlocked`, `getVisibleMissions`, `getVisibleCampaignSummary`, and `clampVisibleMissionId` so fresh players see a balanced 4-column `M1`–`M4` mission strip (`0/4 CLEARED`), zero `M5`–`M9` tabs or padlocks, spoiler-free Field Manual & Arsenal entries prior to clearing M4, and clamped `?mission=` URL autostart overrides.
- **Fake Final-Victory Celebration & Plot-Twist Reveal (`GameApp.tsx`, `audio.ts`, `styles.css`)**: First-time M4 victory opens a gold-bordered **Fake Final-Victory Celebration** debrief (`FINAL CAMPAIGN CLEARED!` / `4/4 CLEARED` / `CLAIM FINAL VICTORY`) after the Dog Tag Audit; clicking `CLAIM FINAL VICTORY` plays a comic record-scratch & brass reveal sting (`plotTwistReveal`) and flips into the **Act II Plot-Twist Reveal** (`THAT WAS A $19 POOL FLOAT! MISSIONS 5–9 UNLOCKED!`) with an unboxed preview of `M5`–`M9` and a subtle pulse highlight on the newly expanded 9-tab menu.
- **Save Version 3 Migration & Semantic Mission Gates (`save.ts`, `GameScene.ts`, `GameApp.tsx`)**: Upgraded save persistence to `version: 3` with automatic `v1 → v2 → v3` and `v2 → v3` mission ID remapping (`V2_TO_V3_MISSION_MAP`) and replaced hardcoded `missionId === 7` / `missionId === 8` HUD & scene checks with semantic `objectiveKind` / `activeBoss.kind` checks.

### Tsar-Tank Apocalypse: Inflatable Morale Prank Boss (`balloonTankBoss.ts`, `missions.ts`, `TerrainSystem.ts`, `EnemySpriteBuilder.ts`, `EnemySystem.ts`, `audio.ts`, `GameScene.ts`, `GameApp.tsx`)

- **Fake-Out OMEGA Super-Boss Hype (`missions.ts`, `balloonTankBoss.ts`, `GameApp.tsx`)**: Added **Tsar-Tank Apocalypse** (`00:40` boss arrival, `Red Square Parade Field`) heralded across the OMEGA-tier briefing spotlight, HUD countdown (`TSAR-TANK`), deploy banner, and 3 escalating Kremlin propaganda alerts (`12s`, `24s`, `32s`) as an invincible 200-ton Armata super-weapon — complete with a fake `999,999* HP` boss bar that instantly collapses to the true `200 HP` readout on the very first hit!
- **Comically Easy Morale-Prank Encounter (`EnemySystem.ts`, `balloonTankBoss.ts`, `audio.ts`)**: Deploys **Putin Body Double #7 ("Morale Vlad")** inside a giant AliExpress PVC inflatable tank (`balloon_tank`) backed by light parade cheer waves. Performs harmless megaphone morale pep-talks, telegraphs a dramatic crimson `"OMEGA LASER"` sightline that fires a slow squeaky orange foam ball (`3` dmg), and bounces playfully across the red carpet. Per-hit damage caps guarantee players see 3–4 slapstick deflation stages (`inflated` → `leaking` → `sagging` → `surrendering`) with custom Web Audio squeaks, foam pops, hissing deflation, and sad-trombone surrender fanfare.
- **Deflation & Crisp White Surrender Flag (`EnemySpriteBuilder.ts`, `EnemySystem.ts`, `GameApp.tsx`)**: At `0 HP`, the tank collapses into a flat PVC pancake sprite (`balloon_tank_surrender`) as Body Double #7 frantically waves a giant crisp white flag (`[WHITE FLAG!] DOUBLE #7 SURRENDERS!`) for `2.4s`, shattering nearby troop morale with Flannel Fear and clearing the mission.
- **Red Square Parade Field Biome & 25-Hostile Roster (`TerrainSystem.ts`, `parodyPalettes.ts`, `SpriteFactory.ts`)**: Added the `parade_ground` deployment sector with cobblestones, gold-trimmed crimson parade carpet, marching ticks, central gold star medallion, and VIP review stand; updated `AGENTS.md`, `GLOSSARY.md`, `README.md`, and `CHANGELOG.md` for the 9-mission campaign and 25 hostile archetypes.

### Standing 7-Mission Campaign Parity, Universal Boss Counterplay & 6 Tactical Enemy Roles (`campaignBosses.ts`, `enemyTactics.ts`, `mechBoss.ts`, `missions.ts`, `EnemySystem.ts`, `GameScene.ts`, `GameApp.tsx`)

- **Mission 1 — Decapitation Strike Overhaul (`campaignBosses.ts`, `EnemySystem.ts`)**: Differentiated the 3 Target Generals (`60s/120s/180s`) into unique Oligarch Command Archetypes: **Maj. Gen. Blyatov** (`Red-Tape Mortar Grid` target zones), **Lt. Gen. Kopemax** (`Cope-Cage Sidearm Fan` & escort summon), and **Col. Gen. Washingov** (`Looter Sprint Charge` bull-rushing straight toward Pavel's Washing Machine Decoy). Added `PARADE DISGRACE!` (Article 5 Ambush suppresses aura for `2.5s` & staggers for `2.2s`, `+50%` damage) and `LAUNDRY DAY KO!` (`2.8s` stun, `+60%` damage & `+40%` battery refund when Washingov rams an active Decoy), plus a `32s` **Checkpoint Patrol** vanguard squad.
- **Mission 2 — Balloon Buster Overhaul (`campaignBosses.ts`, `EnemySystem.ts`)**: Upgraded the 3 Inflatable S-400 Triumph decoys (`55s/115s/175s`) into escalating variants (**#1 Inflatable S-400 #1**, **#2 Inflatable S-400 #2**, **#3 Tsar-Balloon S-400 #3**). Added a sweeping cyan **Radar Lock Cone** (`420px`, broken immediately by Flannel Stealth or Decoy bait), linked **Air-Compressor Blowers** that re-inflate S-400 #2 & #3 until destroyed or severed by Article 5 Ambush (`BLOWER HOSE SEVERED!`, `4.0s` `+45%` vulnerability), Variant #3 **Rubber Pop-Mines**, `PSHHHHHT! AIR LEAK!` (`2.4s` puncture stagger, `+35%` vulnerability, `+35%` battery refund), and an `85s` **Radar Jammer Screen** vanguard.
- **Mission 3 — Zombie Warlord 2-Phase Overhaul (`campaignBosses.ts`, `EnemySystem.ts`)**: Upgraded **Big Zombie Prigozhin Clone** (`210s`) into a 2-phase encounter (**Phase 1**: `Stolen Shell Crate Volley` dropping destructible Wagner ammo crates, `Wagner Sledgehammer Slam`, `Wagner Shock-Guard Summon`; **Phase 2 `<=55% HP`**: `Wagner Leap Slam` and `Rostov Mutiny Mortar Barrage`). Detonating Article 5 Ambush during his hammer windup triggers `SHOI-GUUU! HAMMER JAMMED!` (`2.6s` stun, `+55%` damage, `+40%` battery refund). Added `105s` **Wagner Shock Vanguard** and `155s` **Mutiny Breach Team** vanguard squads.
- **Mission 5 — Iron Kremlin Signature Counterplay & Relay Pylons (`mechBoss.ts`, `EnemySystem.ts`)**: Added `BUNKER WI-FI EMP JAM!` (`2.5s` stun, `+50%` damage & `+40%` battery refund when Article 5 Ambush detonates near Mecha-Vlad), `20M TABLE TRIP!` (`2.5s` stun when a 20m Table Stomp hits a Washing Machine Decoy or is interrupted by Ambush), Ambush fallout-pool vaporization, and 2 destructible **Bunker Signal Relay Pylons** in Overdrive (`<=55% HP`).
- **Mission 4 & Mission 6 Polish (`missions.ts`, `EnemySystem.ts`, `GameApp.tsx`)**: Added `105s` **Motorized Convoy Ambush** and `155s` **Pontoon Bridge Assault** vanguards plus a celebratory Pilsner Keg drop on Volokov's Stage 1 → Stage 2 truck wreck in `M4`, allowed Article 5 Ambush to extinguish Stage 2 Stove-Chimney Ember zones in `M6`, and rendered crisp pixel portraits (`.boss-bar-avatar`) for all 7 campaign bosses in the top HUD Boss Health Bar.
- **6 Tactical Enemy Roles, Crowd Attack Token Pool & Formation Squad Rushes (`enemyTactics.ts`, `EnemySystem.ts`)**:
  - Assigned all 17 regular/minion hostiles to 6 tactical roles: **Swarm & Skirmishers** (`conscript`, root-hopping `sapling`, splitting `matryoshka` & `matryoshka_mini`), **Troop Carriers & Mobile Cover** (mid-field unloading `bukhanka` with `BUKHANKA PINATA!` early-intercept bonus, `turtle` with `BARN ARMOR CRACKED!` `+40%` Ambush counterplay), **Frontline Bruisers & Shield Phalanxes** (`riot`, charging `bear` with `BEAR HONEY-TRAP!` `+45%` Decoy stun, saber-lunging `cossack`), **Ranged Disruptors & Force Multipliers** (`tiktok` ring-light volleys, `mtlb` amber laser sightline bursts, `general` with Ambush `COMMAND SILENCED!`), **Velocity Flankers & Explosive Threats** (oblique `scooter`, `cart`, terminal-diving `kamikaze`), and **Anti-Stealth Hunters** (`dog`, `ninja`).
  - Added a wave-scaled **Crowd Attack Token Pool** (`max 3–5` concurrent special windups) and **Formation-Shaped Squad Rushes** (`v_wedge`, `pincer_flank`, `armored_column`, `shield_phalanx`, `crescent_swarm`).

### Mission 7 — Imperial Petrograd: Kateřina II. Veliká (CARS-BOT 3000) (`catherineBoss.ts`, `missions.ts`, `TerrainSystem.ts`, `EnemySpriteBuilder.ts`, `EnemySystem.ts`, `GameScene.ts`, `GameApp.tsx`)

- **Mission 7 — Imperial Petrograd (`M7`, `180s` / `03:00`)**: Added a dedicated ruined Russian city plaza sector (`Imperial Petrograd Ruins`) featuring cracked imperial cobblestones, craters, debris rubble, a golden sunflower perimeter ring, and a new `M7` mission card with **23 total hostile archetypes** (adding **Steam Cossacks** `cossack`, splitting **Suicide Matryoshkas** `matryoshka`, **Mini Matryoshkas** `matryoshka_mini`, and **Kateřina II. Veliká (CARS-BOT 3000)** `catherine`).
- **Colossal Smooth Pixel Art (`EnemySpriteBuilder.ts`, `parodyPalettes.ts`)**: Crafted Kateřina II. Veliká on a gigantic `220×236` logical (`440×472` physical, `336px` tall in-world) canvas with multi-tone Bayer-2×2 dithered rococo gold filigree, pleated crimson crinoline over heavy tank treads, steel-pipe smokestack wig (flaming in Phase 3), glowing red optical sensors, Laser Scepter, pulsing Fabergé Imperial Orb, and `<50% HP` scorched armor plates, exposed copper wiring, and glowing gear-well cracks.
- **3-Phase Bullet-Hell Encounter & Counterplay (`catherineBoss.ts`, `EnemySystem.ts`, `GameScene.ts`)**:
  - **Phase 1 (`100%–66%`, Defenzivní imperiální val)**, **Phase 2 (`66%–33%`, Potěmkinova mobilizace)**, and **Phase 3 (`<33%`, Přetížení a anexe)** with distinct HUD banners, ornate imperial boss health bar, phase bullet-clear grace windows, and screen-shake shockwaves.
  - **Active & Passive Arsenal**: Burning **Nové Rusko** tread zones aligned directly under treads, **Industriální rusifikace** minion vents, staggered 2-wave **Královský vějíř** bullet fans in Phase 2/3, **Fabergé Cluster Bombs**, **Gubernátorský hněv** sweeping laser scepter, telegraphed **Crinoline Buzzsaw** corridor rush with animated golden chevron arrows, destructible **Potemkin Villages**, and Phase 3 **Absolutní samoděržaví** concentric golden rings + falling bronze monuments.
  - **Whirlpool Gear Jam (`Pračka v ozubení!`) & Flannel Ambush Synergy**: Baiting Kateřina's buzzsaw rush into Pavel's Washing Machine Decoy (or catching her with an Article 5 Ambush) instantly jams her gears into a `3.0s` stun (`+45%` damage, `+45%` battery refund, XP + 2 Sunflower Seeds); Article 5 Ambush blasts also extinguish nearby Nové Rusko tread fires and smash nearby Potemkin Villages.
  - **Gear Sabotage & Allied Cyber-Tractor Synergy**: Finishing heavy laser/buzzsaw attacks vents Kateřina's overheated gears open for `3.0s`; every 25–30s the **Allied Cyber-Tractor** grapples her with a taut tow cable, physically tugging her backward while cutting speed by `-60%` (fixing a prior speed-argument swap) and prying her rotating gears open (`2.8s`) for coordinated `CRIT!` bursts.
  - **Resistance Shield (`Odporový štít`)**: Collecting arena, Potemkin, and stun-dropped **Sunflower Seeds** builds up to 2 hit-absorbing shield charges displayed in the top-left HUD alongside an imperial companion drone orbiting Pavel.
- **Documentation Sync**: Updated `README.md`, `GLOSSARY.md`, `AGENTS.md`, and `CHANGELOG.md` for the 7-mission campaign and 23-hostile roster.

## [Unreleased] - 2026-12-04

### Post-Mission Dog-Tag Level-Up Ceremony & Fake Vanity Stats (`vanityProgression.ts`, `PostMissionLevelUp.tsx`, `LootSystem.ts`, `save.ts`)

- **Dog Tag Collection & Victory Vacuum Sweep (`LootSystem.ts`, `GameScene.ts`)**: Tracked exact `dogTags` collected (preserving counts across gem pool consolidation and saturation), vacuum-pulled surviving tags during victory fireworks, swept remaining field tags on mission finish, and reported `dogTagsDelta` cleanly to avoid double-counting during Endless Patrol.
- **Absurdly Fast Vanity Leveling (`vanityProgression.ts`, `save.ts`)**: Added `resolvePostMissionVanity`, `vanityXpNeed` (capped at `320` XP per level for multi-dozen-level post-mission cascades), Victory Spoils (`+8` tags & `1.5x` XP overdrive), and 6 strictly cosmetic Fake Stats (`Manly Charm`, `Coolness`, `Instagram Followers`, `Beard Density`, `Flannel Swag`, `Pilsner Tolerance`) persisted in `localStorage` with `recordRunWithVanity`.
- **16-Bit Celebration Ceremony & Career Telemetry (`PostMissionLevelUp.tsx`, `GameApp.tsx`, `audio.ts`)**: Added a Canvas 2D arcade celebration stage with rotating sunburst rays, flying pixel dog tags, spark bursts, floating popups, ascending chiptune arpeggios (`vanityLevelTick` / `vanityCrescendo`), Debrief replay button, and Menu `STATS` integration (`VANITY LV.`, `IG FOLLOWERS`).

### Mission 6, Boss Overhauls, Body Double #4 & 19-Hostile Roster (`missions.ts`, `babaYagaBoss.ts`, `volokovBoss.ts`, `mechBoss.ts`, `EnemySpriteBuilder.ts`)

- **Mission 6 — Baba Yaga's Labyrinth (`M6`)**: Added the 6th campaign finale (`04:00` / `240s`, `Haunted Birchwood Hollow`) featuring Z-tattooed **Baba Yaga** (`babaYagaBoss.ts`) in a two-stage encounter: Stage 1 **Flying Mortar** conjuring destructible **Living Tree Mazes** (`spawnLivingMazeAt`, breachable via Article 5 Ambush or gunfire, staggerable via `Mortar Spin-Out`) and Stage 2 (`<=45%` HP) Chicken-Legged Hut Mech (**Izbushka MK-Z**) unleashing chicken-leg shockwave stomps, stove-chimney ember barrages, and **Walking Birch Sapling** swarms.
- **Mission 5 — Iron Kremlin: Putin Body Double #4 Overhaul (`mechBoss.ts`, `missions.ts`, `EnemySpriteBuilder.ts`, `EnemySystem.ts`)**: Clarified both mechanically and visually that real Putin is too cowardly to leave his underground bunker in Russia, so he welded **Body Double #4 ("Banquet Vlad")** inside **Mecha-Vlad MK-Z** via blinking Bunker Wi-Fi telemetry; added tactical **Mini-Nukes** with radioactive fallout, **20-Meter Table Stomps**, **Red-Line Reactor Novas**, Boss Bar avatar + dynamic phase titles (`getMechBossTitle`), bunker-cowardice quotes (`getMechIdleTaunt` / `getMechDoubleExposeCallout`), and `<50% HP` cracked-dome peeling silicone mask + sweat sprite details.
- **Mission 4 — Nu, Pogodi! Katyusha (`M4`)**: Added **General Volokov & Katyusha** (`volokovBoss.ts`) at `03:30` (`210s`, `Siverskyi River Pontoon Ford`), riding a 6x6 Katyusha rocket truck with rolling barrages, `Decoy Drift Crash` stagger windows, blinding/damaging cigarette smoke clouds (`smokeBlind` HUD vignette), and an on-foot wolf-chase phase.
- **19-Hostile Parody Roster (`parodyPalettes.ts`, `EnemySpriteBuilder.ts`, `missions.ts`)**: Expanded regular wave/elite hostiles to 14 archetypes (adding **Cossack Bear Cavalry Rider** `bear`, stealth-hunting **North Korean Ninja** `ninja`, and **Walking Birch Sapling** `sapling`) plus 5 major campaign/endless bosses (`boss`, `prigozhin`, `volokov`, `mech`, `babayaga`).
- **All 5 Rally Flags Start Occupied (`TerrainSystem.ts`, `GameScene.ts`)**: All 5 sector flagpoles (including Crossroads Post) now start occupied and must be liberated by Pavel.
- **Domain Glossary, Field Manual & Docs Sync**: Added root `GLOSSARY.md`, synchronized `README.md`, `AGENTS.md`, `CHANGELOG.md`, `docs/adr/*`, and `GameApp.tsx` Field Manual Step 6 with the complete `M1`–`M6` campaign (`M1` 60/120/180s, `M2` 55/115/175s, `M3` 210s, `M4` 210s, `M5` 240s, `M6` 240s).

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
