# Introductory Movie: Remaining 16-Bit Art-Plate Overhaul (`31.2s–95.0s`)

Status: the **`0.0s–31.2s` Act 1 newspaper & reaction-cam arc** (Beats `01/10` through `05/10`, plus `PAVEL CAM` calm & overload/rage states) is complete and wired with 9 optimized text-free 16-bit Sega Genesis / _Streets of Rage 2_ art plates in `src/assets/images/intro/`.

Generation of the remaining **10 plates** (`31.2s–95.0s`) was paused by an `image-generator` server capacity limit (consecutive HTTP 503 `UNAVAILABLE` on `gemini-3.1-flash-image`). This document tracks everything left to finish the full 95-second movie.

---

## 1. Completed Baseline (`0.0s–31.2s`, 9 Plates)

Already bundled in `src/assets/images/intro/` and preloaded via `src/game/graphics/demoMovieIntroPlates.ts`:

| Asset                     | Dimensions       | Size    | Coverage                                                                                  |
| ------------------------- | ---------------- | ------- | ----------------------------------------------------------------------------------------- |
| `act1_cabin.jpg`          | `960×540` (16:9) | ~153 KB | `0.0s–31.2s` cabin establishing shot (Petr Pavel + updated real-life Eva Pavlová + Pilot) |
| `act1_broadsheet.jpg`     | `960×540` (16:9) | ~107 KB | `2.8s–5.5s` front-page broadsheet POV (`front_page`)                                      |
| `act1_ekonomika.jpg`      | `512×412` (5:4)  | ~82 KB  | `5.5s–10.5s` Ekonomika editorial cartoon (`ekonomika`)                                    |
| `act1_pavel_cam.jpg`      | `512×512` (1:1)  | ~72 KB  | `5.5s–31.2s` `PAVEL CAM` Reaction Cam calm/stress portrait                                |
| `act1_martina.jpg`        | `512×412` (5:4)  | ~57 KB  | `10.5s–15.0s` Beat `03/10` `hlas_martina` (CRT explosion + remote spark + `Zzz...`)       |
| `act1_tomas.jpg`          | `512×412` (5:4)  | ~74 KB  | `15.0s–19.5s` Beat `03/10` `hlas_tomas` (grill smoke + flickering eye flames)             |
| `act1_gastro.jpg`         | `512×412` (5:4)  | ~25 KB  | `19.5s–24.5s` Beat `04/10` `gastro` (weeping dumpling + descending borscht/varenyky)      |
| `act1_kultura.jpg`        | `512×412` (5:4)  | ~67 KB  | `24.5s–31.2s` Beat `05/10` `kultura` (popstar spotlight + stage sparkles)                 |
| `act1_pavel_cam_rage.jpg` | `512×512` (1:1)  | ~89 KB  | `15.0s–31.2s` `PAVEL CAM` overload / forehead-vein rage portrait                          |

---

## 2. Remaining Plates to Generate (10 Plates)

> **Generation rules:**
>
> - Generate **sequentially (one at a time)** to avoid transient HTTP 503 burst limits.
> - Enforce **strictly zero text, zero letters, zero numbers** in every generated image; inspect each output with `read_file` before resizing.
> - Resize via `.NET System.Drawing` (JPEG quality `88`) to `960×540` (16:9), `512×512` (1:1), or `512×412` (5:4) so total added bundle weight stays ~1.5–2.0 MB.
> - Cross-reference `src/assets/images/intro/act1_cabin.jpg`, `src/assets/images/intro/act1_pavel_cam.jpg`, and `src/assets/images/pavel_hud_loud_v2_1795894848410.jpg` so **Petr Pavel** and **Eva Pavlová** stay 1:1 consistent across every shot.

### A. Remaining Act 1 Plates (`31.2s–53.0s`, 2 plates)

1. **`src/assets/images/intro/act1_cabin_dialogue.jpg`** (`960×540`, Beat `06/10` `31.2s–43.2s`)
   - Cross-reference `act1_cabin.jpg`: medium 2-shot inside the sunset-magenta cabin—stern Petr Pavel folding his newspaper on the left, authentic **Eva Pavlová** (short layered ash-blonde pixie-bob, rose blazer) lowering her sleek glasses with an unimpressed glare on the right.
2. **`src/assets/images/intro/act1_cabin_bank.jpg`** (`960×540`, Beat `06/10` `43.2s–53.0s`)
   - Cross-reference `act1_cabin.jpg`: wild 90°-banked cabin action shot—tilted sunset portholes, flying pink cocktail & tumbling fashion magazine, shocked **Eva Pavlová** clutching her armrest, Pilot glancing back from the cockpit with a thumbs-up grin, and Petr Pavel bracing foreground-left.

### B. Act 2 Neon-Noir _Streets of Rage 2_ Plates (`53.0s–95.0s`, 8 plates)

All `960×540` (16:9), cross-referencing `act1_pavel_cam.jpg` & `pavel_hud_loud_v2_1795894848410.jpg`:

1. **`src/assets/images/intro/act2_corridor.jpg`** (Beat `07/10` `armory_door` `53.0s–60.0s`)
   - Low-angle rear view of broad-shouldered Petr Pavel striding down the moody jet corridor toward an opening armored vault blast door bursting with electric-emerald/cyan steam & light rays (keep the overhead neon sign housing blank).
2. **`src/assets/images/intro/act2_pushups.jpg`** (Beat `08/10` `montage_workout` · `pushups` `60.0s–63.6s`)
   - Neon-noir gym (glowing electric-cyan perspective floor grid, crimson/magenta light tubes); shirtless muscular Petr Pavel (~50% bigger caricature head, silver hair, mustache, gold-rimmed black aviators) doing an absurd one-finger pushup with impact sparks.
3. **`src/assets/images/intro/act2_barbell.jpg`** (Beat `08/10` `montage_workout` · `barbell` `63.6s–67.2s`)
   - Same neon-noir gym; shirtless muscular Petr Pavel overhead-pressing a massive steel barbell loaded with ornate gold-and-red Czech heraldic lion banners/weights.
4. **`src/assets/images/intro/act2_bike.jpg`** (Beat `08/10` `montage_workout` · `bike` `67.2s–71.0s`)
   - Same neon-noir gym; muscular Petr Pavel in dark athletic shorts furiously pedaling a glowing futuristic ergometer bike whose flywheel erupts in neon-orange and electric-cyan flames.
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
