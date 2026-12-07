---
status: accepted
---

# 0004: Qualitative, Spoiler-Free Mission Descriptions (No Exact Numbers)

## Context

Previously, mission briefing copy in `src/game/missions.ts` (`description`, `shortObjective`, `tacticalTwist`, `deployBanner`, `newlyDeployedUnits`) and `.mission-boss-spotlight` tags in `src/components/flannel/GameApp.tsx` exposed exact numerical mechanics before deployment:

- Exact boss spawn timestamps (`60s, 120s, and 180s`, `55s, 115s, and 175s`, `00:40`, `03:30`, `04:00`, `03:00`).
- Exact target, phase, shield, or clone counts (`3 distinct Enemy Generals`, `3 escalating Inflatable S-400`, `2-phase`, `3-phase`, `3 Washing Machine shields`, `1 real ... among 4 body doubles`, `5 DVOJNÍKŮ`).
- Exact durations, distances, weights, and vehicle configurations (`200-ton`, `20m Table Stomp`, `3s STUN`, `6x6`, `Body Double #4`, `3-Day`).

Surfacing exact numbers in pre-mission briefings turned the campaign selector into a technical spec sheet and dulled first-run surprises (especially the M4 Tsar-Tank fake-out and multi-phase boss reveals).

## Decision

Keep all simulation timings, phase thresholds, and target counts strictly in data fields (`spawnTimesSec`, `targetCount`, boss modules) and live in-combat HUD telemetry, while requiring all player-facing mission briefing copy to stay **qualitative and free of exact numbers**:

- **No exact spawn timers or clock marks** (use _"staggered waves"_, _"outlast the garrison"_, _"until the mech drops"_).
- **No exact counts, durations, measurements, weights, or phase numbers** (use _"several"_, _"escalating"_, _"multi-phase"_, _"multi-stage"_, _"crippling stun"_, _"heavy stun"_, _"sweeping Table Stomp"_, _"super-heavy"_).
- **Canonical proper designations remain intact** per `GLOSSARY.md` (`S-400`, `K-9`, `Article 5`, `CARS-BOT 3000`, `MK-9000`, `MISSION 1..10` header codes).

## Updated Mission Descriptions (`M1`–`M10`)

| Mission | Title                 | Qualitative Description                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `M1`    | Decapitation Strike   | Several distinct Enemy Generals deploy in staggered waves: Artillery Bürokrat Blyatov, Cope-Cage Kopemax, and Appliance Kleptocrat Washingov. Ambush them for PARADE DISGRACE! or bait Washingov into a Washing Machine Decoy for LAUNDRY DAY KO!                                                                                                                                                                                                       |
| `M2`    | Balloon Buster        | Locate and puncture escalating Inflatable S-400 Batteries deploying in staggered waves. Break cyan Radar Lock Cones with Flannel Stealth, smash linked Air-Compressor Blowers, and detonate Article 5 Ambush for PSHHHHHT! AIR LEAK!                                                                                                                                                                                                                    |
| `M3`    | Zombie Warlord        | Hold the trench line against Bear Cavalry and defeat the evolving Big Zombie Prigozhin Clone. Bait his Sledgehammer Slam into a Washing Machine Decoy or Article 5 Ambush for SHOI-GUUU! HAMMER JAMMED! and smash Stolen Shell Crates for Ammo Boosts!                                                                                                                                                                                                  |
| `M4`    | Tsar-Tank Apocalypse  | CRITICAL OMEGA RED ALERT! Kremlin Propaganda Command claims the 'Supreme Leader' himself is rolling onto Red Square Parade Field inside an invincible Super-Heavy Armata Tsar-Tank to end the war! Brace for the ultimate apocalyptic final battle!                                                                                                                                                                                                     |
| `M5`    | Nu, Pogodi! Katyusha  | Ну, погоди! (Jen počkej, zajíci!) Survive the mechanized river blitz and defeat Wolf General Volokov riding his heavy multi-axle Katyusha rocket truck.                                                                                                                                                                                                                                                                                                 |
| `M6`    | Iron Kremlin          | Real Putin is too cowardly to leave his Russian bunker, so he sent a Body Double welded inside Mecha-Vlad MK-Z! Survive combined arms until the mech drops, jam his Bunker Wi-Fi uplink with Article 5 Ambush, trip his sweeping Table Stomp on a Decoy, and smash Relay Pylons!                                                                                                                                                                        |
| `M7`    | Baba Yaga's Labyrinth | Survive the Haunted Birch Forest against Walking Tree Saplings, blast out of Z-tattooed Baba Yaga's Living Tree Maze, and scrap her Flying Mortar & Chicken-Legged Hut Mech!                                                                                                                                                                                                                                                                            |
| `M8`    | Imperial Petrograd    | Storm the ruined Russian imperial boulevard ringed with sunflowers! Collect sunflower seeds to charge your Resistance Shield, sabotage CARS-BOT 3000's exposed gears for a crippling stun, and ride the Allied Cyber-Tractor slow through her escalating phases!                                                                                                                                                                                        |
| `M9`    | TikTok Suburb         | Storm the abandoned panelák suburb of decorative traffic lights and Rosněfť gas stations! Outlast the garrison to confront Genplk. Ramzan 'Don' Kadyrov: dodge DON! brain-rot waves & selfie flashes, exploit his Remotely Disabled Cybertruck, lure his Prada boots across curbs and mud, and expose him behind the Green-Screen Hologram!                                                                                                             |
| `M10`   | Pán Dlouhého Stolu    | Breach the Kremlin's Golden Marble Hall for the true multi-phase final showdown! Orbit Vladimír's rotating Endless Table, shatter his orbiting Washing Machine shields, and laugh off shifting Red Lines & FAKE bubbles. Survive the looping Special Operation countdown and bait Mecha-Bear into the friendly Blue-Yellow Tractor for a heavy stun! Resist Open Windows and hunt down the real panicking Vladimír hiding among his decoy body doubles! |

## Consequences

- `src/game/missions.test.ts` enforces that `description`, `shortObjective`, `tacticalTwist`, `deployBanner`, and `newlyDeployedUnits` across all `MISSIONS` contain no digits outside canonical equipment/doctrine designations (`S-400`, `Article 5`, `CARS-BOT 3000`, `MK-9000`, and `MISSION N:` prefix).
- `.mission-boss-spotlight` tags and classified `M4` Arsenal intel in `src/components/flannel/GameApp.tsx` follow the same qualitative standard (`MULTI-STAGE`, `MULTI-PHASE`, `ESKALUJÍCÍ FÁZE`, `CLASSIFIED SUPER-HEAVY ARMATA · INCOMING`).
- Live countdowns and exact objective progress remain visible in-game on the top HUD (`MISSION_CUE`, `GENERALS 0/3`, boss health bar).
