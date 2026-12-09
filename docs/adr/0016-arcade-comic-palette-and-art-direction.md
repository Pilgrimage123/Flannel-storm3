---
status: accepted
---

# 0016: Arcade-Comic Palette and Art Direction

## Context

The front-page panorama (`public/assets/aistudio/image_7026839f.png`) demonstrated an energetic, high-contrast daylight arcade-comic identity anchored by electric cobalt blue, sunflower gold, and flannel crimson, with bold black ink outlines and _Metal Slug_ × _MAD Magazine_ satirical caricature energy. However, earlier UI chrome (`src/styles.css`) used muddy military olive-drab (`#10160e` / `#162117`), and the initial Introductory Movie plates ([ADR-0009](./0009-intro-movie-arcade-caricature-style.md)) leaned on soft Bayer-dithered purple-magenta sunset and neon-noir synthwave palettes.

At the same time, the front-page panorama itself exhibits several AI-illustration faults that would harm gameplay clarity and localization if copied directly.

## Decision

### 1. Art Style Medium: Gritty 16-Bit / Neo Geo _Metal Slug_ Pixel-Comic Hybrid

- **Unified Pixel Grid**: Keep a true, consistent pixel-art grid across cutscenes, portraits, and newly created gameplay sprites (zero "mixels" or blurry painterly airbrushing).
- **Gritty, Heavily Inked Pixel-Comic Craft**: Use **gritty, heavily inked _MAD Magazine_ × _Metal Slug_ underground-comic pixel art** — thick ragged black ink outlines (`#0c101c`), crunchy pixel stipple/crosshatch shading, rich tactile pixel textures (creased tufted leather, woodgrain, crumpled paper), and punchy saturated contrast with sunlit rim highlights (never smooth, sterile vector/cel shading or soft synthwave gradients), while still enforcing zero baked-in text, no anatomical glitches, and clear subject silhouettes.
- **Caricature Proportions & Natural In-Scene Eye Lines**: Push into wilder ~1:2.1–2.3 satirical caricature proportions and exaggerated expressions. Characters in establishing shots stay absorbed in their own actions (reading, flying) rather than staring into the camera.
- **Comedic Contrast & Authentic Likenesses (No Supermodel Idealization)**:
  - **Petr Pavel**: Kept **mostly elegant, neatly trimmed, and sharply dressed** (crisp midnight-navy suit, tailored white shirt, flannel-crimson tie, Czech flag lapel pin, neat swept-back silver-white hair, neatly trimmed salt-and-pepper beard & bold heroic mustache) so his sharp presidential composure contrasts comically with the wild, gritty caricature world around him.
  - **Eva Pavlová**: Shoulder-length fluffy layered feathered blonde bob with wispy curtain bangs, warm blue-grey eyes with natural ~60-year-old laugh lines and fuller cheeks, small pearl drop earrings, no glasses, grounded realistic mature ~60-year-old non-supermodel build and comfortable seated posture, tailored rose-crimson blazer over a dark navy polka-dot blouse and practical shoes.
  - **Cockpit Pilot**: A **fatter, portly, highly expressive caricature** (heavy-set, chunky cheeks/jowls, tight white uniform shirt, intense comedic concentration at the controls).

### 2. Master 4-Tier Color Palette

1. **Ink & UI Chrome**:
   - Deep Ink `#0c101c`
   - Midnight Navy Panel `#131d33`
   - Slate Elevation `#1d2b48`
   - Steel Border `#324a72`
   - Newsprint Cream `#faf2d6`
2. **Heroic Triad (Focal & Chrome Accents)**:
   - Electric Cobalt `#1464f6` (sky highlight `#4ea8ff`)
   - Sunflower Gold `#ffd000` (amber `#ff9e00`)
   - Flannel Crimson `#e62e3d` (deep scarlet `#a61728`)
3. **Battlefield Grounds (20–30% calmer than sprites/FX for figure-ground clarity)**:
   - Sunlit Steppe Green `#4d7c2e` / `#2d4f1e`
   - Warm Sienna Mud `#8f4f28` / `#5c2e14`
   - Cool Asphalt `#5c6678`
4. **Combat Semantic Signals (preserving [ADR-0013](./0013-friendly-vs-hostile-visual-readability.md))**:
   - Friendly/NATO/Stealth Cyan `#28d7ff`
   - Pilsner/Rally Gold `#ffd000`
   - Hostile Telegraph Scarlet `#ff2a4b`
   - Radar/Heal Emerald `#2ecc40`

### 3. Front-Page Faults Explicitly Rejected

- Mud-splatter visual noise and 100%-everywhere saturation that destroys figure-ground separation.
- Baked-in or garbled AI text (e.g., `BODKA`, `LED TV 4K`, `BREN 2 CZ`).
- Inconsistent pixel sizes ("mixels") and AI painterly blur.
- Anatomical glitches and random off-canon clutter.
- Harsh eye-fatiguing clipping that compromises bullet-heaven combat readability.

### 4. Introductory Movie Lighting & Palette

- **Act 1 (`0.0s–53.0s`)**: High-altitude **electric-cobalt daylight** (`#1464f6` / `#4ea8ff`) with crisp puffy white pixel clouds, sunlit warm cabin interior, and punchy navy/crimson/gold focal accents (replacing purple-magenta sunset).
- **Act 2 (`53.0s–95.0s`)**: **High-Contrast Industrial Comic Bunker** — deep midnight-navy steel shadows (`#0c101c` / `#131d33`), warm tungsten/amber floodlights (`#ff9e00`), electric-cobalt radar/hologram displays (`#1464f6`), sunflower-gold hazard stripes and Czech heraldic brass (`#ffd000`), and fiery orange-crimson sparks/flames (`#e62e3d`) (replacing purple/magenta neon-noir synthwave).

### 5. Phased Rollout & Existing-Asset Boundary

- **Gate 1 (Approved)**: `src/assets/images/intro/act1_cabin.jpg` (`960×540`, JPEG Q88, `174.7 kB`, strictly text-free) was redrawn and approved as the canonical visual reference plate — establishing the gritty inked halftone-comic caricature craft, sharp/elegant Petr Pavel contrast, authentic mature Eva Pavlová likeness, portly expressive cockpit Pilot, natural in-scene eye lines, and bright daylight blue sky.
- **Phase 2 (Unblocked — ready to execute)**: Update UI/HUD chrome (`src/styles.css`) and procedural battlefield ground/accent palettes (`src/game/systems/TerrainSystem.ts`) to the Master Palette.
- **Phase 3 (Unblocked — ready to execute)**: Migrate the remaining 8 Act 1 intro plates (`act1_broadsheet.jpg`–`act1_pavel_cam_rage.jpg`) and generate the 10 unbuilt Act 1/Act 2 plates (`docs/intro-movie-art-todo.md`), using `act1_cabin.jpg` as the canonical art-direction & likeness reference.
- **Ongoing Policy**: Effective for all **newly created** in-game sprites, bosses, props, and portraits; existing `public/sprites/*.png` and `src/assets/images/pavel_hud_*.jpg` remain untouched unless explicitly scheduled later.

## Consequences

- Establishes one cohesive arcade-comic color and ink language across UI, terrain, and cutscenes while preserving bullet-heaven figure-ground contrast.
- Prevents premature churn across 19 intro plates and `styles.css` by validating the style on `act1_cabin.jpg` first.
