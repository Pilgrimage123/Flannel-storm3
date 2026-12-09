# Introductory Movie: Remaining 16-Bit Art-Plate Overhaul (`31.2s–95.0s`)

Status: the **`0.0s–31.2s` Act 1 newspaper & reaction-cam arc** (Beats `01/10` through `05/10`, plus `PAVEL CAM` calm & overload/rage states) is wired with 9 optimized text-free plates in `src/assets/images/intro/`.

> **Gate 1 Approved ([ADR-0016](./adr/0016-arcade-comic-palette-and-art-direction.md))**: `src/assets/images/intro/act1_cabin.jpg` (`960×540`, JPEG Q88, `174.7 kB`) is approved as the canonical art-direction & likeness reference plate (gritty inked comic caricature craft, sharp/elegant Pavel contrast, authentic mature Eva Pavlová likeness, portly expressive Pilot, natural in-scene eye lines, bright daylight sky, strictly zero text). Migrating the other 8 existing Act 1 plates (`act1_broadsheet.jpg`–`act1_pavel_cam_rage.jpg`) and generating the remaining 10 plates are now unblocked.

Generation of the remaining **10 plates** (`31.2s–95.0s`) was paused by an `image-generator` server capacity limit (consecutive HTTP 503 `UNAVAILABLE` on `gemini-3.1-flash-image`). This document tracks everything left to finish the full 95-second movie.

---

## 1. Completed Baseline (`0.0s–31.2s`, 9 Plates)

Already bundled in `src/assets/images/intro/` and preloaded via `src/game/graphics/demoMovieIntroPlates.ts`:

| Asset                     | Dimensions       | Size    | Coverage                                                                                                          |
| ------------------------- | ---------------- | ------- | ----------------------------------------------------------------------------------------------------------------- |
| `act1_cabin.jpg`          | `960×540` (16:9) | ~175 KB | `0.0s–31.2s` cabin establishing shot (Gate 1 approved reference: sharp Pavel + mature Eva Pavlová + portly Pilot) |
| `act1_broadsheet.jpg`     | `960×540` (16:9) | ~107 KB | `2.8s–5.5s` front-page broadsheet POV (`front_page`)                                                              |
| `act1_ekonomika.jpg`      | `512×412` (5:4)  | ~82 KB  | `5.5s–10.5s` Ekonomika editorial cartoon (`ekonomika`)                                                            |
| `act1_pavel_cam.jpg`      | `512×512` (1:1)  | ~72 KB  | `5.5s–31.2s` `PAVEL CAM` Reaction Cam calm/stress portrait                                                        |
| `act1_martina.jpg`        | `512×412` (5:4)  | ~57 KB  | `10.5s–15.0s` Beat `03/10` `hlas_martina` (CRT explosion + remote spark + `Zzz...`)                               |
| `act1_tomas.jpg`          | `512×412` (5:4)  | ~74 KB  | `15.0s–19.5s` Beat `03/10` `hlas_tomas` (grill smoke + flickering eye flames)                                     |
| `act1_gastro.jpg`         | `512×412` (5:4)  | ~25 KB  | `19.5s–24.5s` Beat `04/10` `gastro` (weeping dumpling + descending borscht/varenyky)                              |
| `act1_kultura.jpg`        | `512×412` (5:4)  | ~67 KB  | `24.5s–31.2s` Beat `05/10` `kultura` (popstar spotlight + stage sparkles)                                         |
| `act1_pavel_cam_rage.jpg` | `512×512` (1:1)  | ~89 KB  | `15.0s–31.2s` `PAVEL CAM` overload / forehead-vein rage portrait                                                  |

---

## 2. Remaining Plates to Generate (10 Plates)

> **Generation rules ([ADR-0016](./adr/0016-arcade-comic-palette-and-art-direction.md)):**
>
> - Follow the **gritty, heavily inked 16-bit / Neo Geo _Metal Slug_ × _MAD Magazine_ pixel-comic** style: uniform pixel grid (zero mixels, zero blurry painterly airbrushing), thick ragged `#0c101c` ink outlines, crunchy pixel stipple/crosshatch shading, tactile textures, ~1:2.1–2.3 satirical caricature proportions, natural in-scene eye lines (no camera staring), and clean figure-ground separation. Keep **Petr Pavel** mostly elegant, neatly trimmed, and sharply dressed for comedic contrast against the wilder caricature world and portly expressive **Pilot**.
> - Generate **sequentially (one at a time)** to avoid transient HTTP 503 burst limits.
> - Enforce **strictly zero text, zero letters, zero numbers** in every generated image; inspect each output with `read_file` before resizing.
> - Resize via `.NET System.Drawing` (JPEG quality `88`) to `960×540` (16:9), `512×512` (1:1), or `512×412` (5:4) so total added bundle weight stays ~1.5–2.0 MB.
> - Cross-reference `src/assets/images/intro/act1_cabin.jpg`, `src/assets/images/intro/act1_pavel_cam.jpg`, and `src/assets/images/pavel_hud_loud_v2_1795894848410.jpg` so **Petr Pavel** and **Eva Pavlová** (authentic mature ~60-year-old non-supermodel build, feathered blonde bob with bangs, pearl drop earrings, no glasses) stay 1:1 consistent across every shot.

### A. Remaining Act 1 Plates (`31.2s–53.0s`, 2 plates)

1. **`src/assets/images/intro/act1_cabin_dialogue.jpg`** (`960×540`, Beat `06/10` `31.2s–43.2s`)
   - Cross-reference `act1_cabin.jpg`: medium 2-shot inside the **high-altitude cobalt daylight cabin** (electric-blue sky `#1464f6` + puffy white pixel clouds outside portholes, sunlit warm cabin)—stern Petr Pavel folding his newspaper on the left, authentic mature **Eva Pavlová** (shoulder-length feathered blonde bob with wispy bangs, natural 60-year-old face & realistic non-supermodel build, pearl drop earrings, no glasses, tailored rose-crimson blazer over dark navy polka-dot blouse) giving a dry raised-eyebrow glare over her cocktail glass on the right.
2. **`src/assets/images/intro/act1_cabin_bank.jpg`** (`960×540`, Beat `06/10` `43.2s–53.0s`)
   - Cross-reference `act1_cabin.jpg`: wild 90°-banked cabin action shot—tilted electric-cobalt daylight portholes with puffy clouds, flying pink cocktail & tumbling fashion magazine, shocked authentic mature **Eva Pavlová** clutching her armrest, portly expressive **Pilot** glancing back from the cockpit with a wild thumbs-up grin, and Petr Pavel bracing foreground-left.

### B. Act 2 High-Contrast Industrial Comic Bunker Plates (`53.0s–95.0s`, 8 plates)

All `960×540` (16:9), using deep midnight-navy steel shadows (`#0c101c` / `#131d33`), warm tungsten/amber floodlights (`#ff9e00`), electric-cobalt radar/hologram displays (`#1464f6`), sunflower-gold hazard stripes & heraldic brass (`#ffd000`), and fiery orange-crimson sparks (`#e62e3d`) (no purple/magenta neon-noir synthwave), cross-referencing `act1_pavel_cam.jpg` & `pavel_hud_loud_v2_1795894848410.jpg`:

1. **`src/assets/images/intro/act2_corridor.jpg`** (Beat `07/10` `armory_door` `53.0s–60.0s`)
   - Low-angle rear view of broad-shouldered Petr Pavel striding down the midnight-navy armored jet corridor toward an opening vault blast door bursting with electric-cobalt/amber steam & light rays (keep the overhead sign housing blank).
2. **`src/assets/images/intro/act2_pushups.jpg`** (Beat `08/10` `montage_workout` · `pushups` `60.0s–63.6s`)
   - Industrial comic bunker gym (electric-cobalt perspective floor grid, tungsten-amber & hazard-gold light bars); shirtless muscular Petr Pavel (~50% bigger caricature head, silver hair, mustache, gold-rimmed black aviators) doing an absurd one-finger pushup with impact sparks.
3. **`src/assets/images/intro/act2_barbell.jpg`** (Beat `08/10` `montage_workout` · `barbell` `63.6s–67.2s`)
   - Same industrial comic bunker gym; shirtless muscular Petr Pavel overhead-pressing a massive steel barbell loaded with ornate sunflower-gold and crimson Czech heraldic lion banners/weights.
4. **`src/assets/images/intro/act2_bike.jpg`** (Beat `08/10` `montage_workout` · `bike` `67.2s–71.0s`)
   - Same industrial comic bunker gym; muscular Petr Pavel in dark navy athletic shorts furiously pedaling a glowing futuristic ergometer bike whose flywheel erupts in fiery orange-crimson and electric-cobalt flames.
5. **`src/assets/images/intro/act2_suit_rip.jpg`** (Beat `09/10` `montage_gear_arsenal` · `suit_rip` `71.0s–73.2s`)
   - Armored tactical bay; roaring Petr Pavel striking a massive double-bicep flex that shreds his navy presidential suit & white shirt into flying rags and popping buttons, with his red tie flying toward a bristle dartboard.
6. **`src/assets/images/intro/act2_robo_dress.jpg`** (Beat `09/10` `montage_gear_arsenal` · `robo_dress` `73.2s–78.0s`)
   - Neon tactical armory; two yellow-and-gunmetal hydraulic robotic arms clamping Czech vz. 95 leaf-camo uniform, MOLLE vest, and combat boots onto heroic Petr Pavel (with cheek warpaint and untouched gleaming silver hair).
7. **`src/assets/images/intro/act2_arsenal.jpg`** (Beat `09/10` `montage_gear_arsenal` · `arsenal` `78.0s–85.0s`)
   - Backlit emerald-and-gold secret weapon vault; fully geared Petr Pavel (vz. 95 uniform, red-black flannel collar peek, warpaint, aviators, blue-and-gold parachute pack) hoisting a `CZ BREN 2` inside a golden god-ray aura, with tin mug & foil-wrapped schnitzel clipped to his belt.
8. **`src/assets/images/intro/act2_closeup.jpg`** (Beat `10/10` `ready_to_deploy` · `closeup` `85.0s–95.0s`)
   - Extreme Sergio Leone / _Streets of Rage 2_ boss-intro closeup of Petr Pavel in vz. 95 + flannel collar + cheek warpaint inside a dark-crimson cargo bay, wearing **oversized curved gold-rimmed black aviators with clean jet-black lenses** positioned symmetrically so live animated flames + `reflectionBasket` + `reflectionDumpling` composite cleanly inside both lenses.

---

## 3. Code & Integration Tasks

1. **Share `drawImageCover` Helper (`src/game/graphics/demoMoviePixelArt.ts`) — DONE**
   - Exported `drawImageCover` from `src/game/graphics/demoMoviePixelArt.ts` and imported it into `src/game/graphics/demoMovieRenderer.ts`.

2. **Expand Plate Preloader (`src/game/graphics/demoMovieIntroPlates.ts`) — PARTIAL (9/19)**
   - Preloaded `martina`, `tomas`, `gastro`, `kultura`, and `pavelCamRage`. Still remaining: `cabinDialogue`, `cabinBank`, and the 8 Act 2 plates (`act2Corridor`..`act2Closeup`).

3. **Wire Remaining Act 1 Beats (`src/game/graphics/demoMovieRenderer.ts`) — PARTIAL**
   - **DONE**: `renderPresidentialCabinHD` holds `cabin` across `0.0s–31.2s`; `renderPavelReactionCamHD` switches between `pavelCam` and `pavelCamRage` across `5.5s–31.2s`; `renderNewspaperPanelContentHD` renders `martina`, `tomas`, `gastro`, and `kultura` with aligned live overlays.
   - **Remaining**: wire `cabinDialogue` (`31.2s–43.2s`, keeping mustache `*CINK!*` starburst) and `cabinBank` (`43.2s–53.0s`, keeping camera tilt/shake, diagonal speedlines, and Deal-With-It sunglasses drop).

4. **Wire Act 2 Subscenes (`src/game/graphics/demoMovieAct2Renderer.ts`)**
   - `renderAisleAndDoorHD`: draw `act2Corridor` with subtle walk-pace zoom/bob, flickering localized `NEDIPLOMATICKÁ ŘEŠENÍ` neon sign, and blast-door steam/glow.
   - `renderWorkoutMontageHD`: draw `act2Pushups` / `act2Barbell` / `act2Bike` with rhythmic pump/bounce synced to `pushupPhase` / `barbellLiftPhase` / `bikeSpeed`, keeping diagonal neon speedlines, rising sparks, `50 / 50` starburst counter, `+10 STR` / `+25 STAMINA` popups, and `MAX LEVEL!` banner.
   - `renderGearAndArsenalHD`: draw `act2SuitRip` / `act2RoboDress` / `act2Arsenal` while keeping radial speedlines, `BUM!` / `KLIK-KLAK!` / `CINK!` bursts, cyan scanner sweep, and `LEGENDARY WEAPON ACQUIRED: CZ BREN 2` banner.
   - `renderDramaticCloseupHD`: draw `act2Closeup`, inspect exact pixel lens coordinates so live animated flames + `reflectionBasket` + `reflectionDumpling` align dead-center inside both aviator lenses, and keep red→green Jump Light, `KLAK!` burst, horizontal speedlines, and fiery dialogue plate.

5. **Update Documentation (`docs/adr/0009-intro-movie-arcade-caricature-style.md`)**
   - Update ADR-0009 from the `0.0s–10.5s` vertical slice to full 19-plate 2-Act coverage, documenting both Petr Pavel and Eva Pavlová likeness references and the `960×540` / `512×512` / `512×412` asset budget.

---

## 4. Verification Checklist Before Merging

- [ ] `npx prettier --check` passes on all modified `.ts` and `.md` files
- [ ] `npm run typecheck` passes (0 errors)
- [ ] `npm run lint` passes (0 errors, 0 warnings)
- [ ] `npm test` passes (all Vitest suites green)
- [ ] `npm run build` succeeds and `dist/assets/` intro plates stay within budget (~1.5–2.5 MB total)
- [ ] Browser visual QA across Beats `03/10`–`10/10` confirms zero garbled text, aligned Beat 10 aviator lens reflections, crisp localized overlays (`en`/`cs`/`uk`), and 0 console errors
