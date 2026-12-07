---
status: accepted
---

# 0006: Entity Scale Tiers Anchored to General Pavel

## Context

Display heights across `GameScene.ts`, `EnemySystem.ts`, `TerrainSystem.ts`, `LootSystem.ts`, and boss modules had grown organically per mission, producing inverted proportions relative to General Pavel (`HERO_DISPLAY_H = 96 px`):

- All regular vehicles (`cart` `78 px`, `bukhanka` `82 px`, `turtle` tank `88 px`, `mtlb` APC `92 px`) and `bear` (`86 px`) rendered shorter than Pavel (`96 px`).
- `K-9 Recon Hound` (`81 × 66 px`) rendered wider than Pavel (`79 × 96 px`) and nearly twice as large as the allied `NAFO Fella` Shiba (`45 × 48 px`).
- `M9 Kadyrov` on foot (`178 px`) towered over both his own `Cybertruck` (`164 px`) and the `M2 Inflatable S-400` (`134 px`).
- `Washing Machine Decoy` (`74 px`) was 77% of Pavel's height, `M7 Living Maze Tree` (`84 px`) was shorter than Pavel, and `cyber_tractor` used two different heights (`96 px` in M8 vs. `112 px` in M10).

## Decision

Anchor all battlefield sprites to **General Pavel = `96 px` (`1.0×`)** using a **grounded-but-readable tier system** with hitboxes coupled via `hitRatio`:

| Tier                             | Ratio to Pavel | Display Heights (`px`)                                                                                                                                                                                                                                                                                                                                |
| -------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pickups & Allied Companion**   | `0.29×–0.50×`  | `dogtag` `28`, `sunflower_seed` `30`, `keg` `40`, `ghost_trident` `44`, `shiba` `48` (arcade-readable)                                                                                                                                                                                                                                                |
| **Small Critters & Hazards**     | `0.42×–0.60×`  | `matryoshka_mini` `40`, `dog` `52`, `kamikaze` `52`, `sapling` `58`                                                                                                                                                                                                                                                                                   |
| **Props & Decoys**               | `0.56×–1.25×`  | `washer` / `toilet` decoy `56`, M10 orbiting `washer` `54`, `maze_tree` `120`, terrain `tractor` `120`, active `cyber_tractor` `124` (M8 & M10 unified); keep `panelak`/`church` (`152`), `bunker` (`118`), `ruin` (`132–142`), and `Rally Flags` (`108`) compact                                                                                     |
| **Human Infantry**               | `0.85×–0.92×`  | `conscript`, `ninja`, `tiktok`, `cossack`, `matryoshka` `82`, `scooter` `84`, `riot` `88`                                                                                                                                                                                                                                                             |
| **Vehicles & Heavy Beasts**      | `1.08×–1.48×`  | `cart` `104`, `bear` `114`, `bukhanka` `116`, `mtlb` `132` (`hitRatio` `0.34`), `turtle` `142` (`hitRatio` `0.34`)                                                                                                                                                                                                                                    |
| **Commanders & Imposing Bosses** | `1.17×–3.50×`  | `general` `112` (M1 Targets `132`), `vladimir_bunker` `124`, `volokov_foot` `128`, `kadyrov` `144` (vs. `kadyrov_cybertruck` `184`), `boss` S-400 `168`, `prigozhin` `172`, `babayaga` mortar `184` / hut `268`, `balloon_tank` `208` (surrender `188`), `volokov` truck `232`, `vladimir` throne `256` / bear `280`, `mech` `264`, `catherine` `336` |

## Consequences

- Vehicles and armored bosses always read as larger than infantry and Pavel; no human boss on foot exceeds their own vehicle or heavy missile battery.
- Hitboxes remain coupled to display height via `dress(sprite, key, height, hitRatio)`, with `mtlb` and `turtle` tightened slightly to `hitRatio = 0.34` to preserve dodging lanes.
- Existing boss-scale assertions in unit tests (`mechBoss.test.ts`, `babaYagaBoss.test.ts`, etc.) remain satisfied (`MECH_DISPLAY_HEIGHT = 264 >= 240`, `BABA_HUT_DISPLAY_HEIGHT = 268 > BABA_MORTAR_DISPLAY_HEIGHT = 184`).
