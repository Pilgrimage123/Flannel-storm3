---
status: accepted
---

# 0009: Hybrid Bespoke 16-Bit Arcade Cutscene Plates & Caricature Escalation for the Introductory Movie

> **Art Direction Update ([ADR-0016](./0016-arcade-comic-palette-and-art-direction.md))**: Newly created plates and the upcoming full-movie refresh refine this direction into a crisp 16-bit / Neo Geo _Metal Slug_ pixel-comic hybrid with bold `#0c101c` ink outlines, cel/cluster shading, high-altitude electric-cobalt daylight in Act 1 (replacing purple-magenta sunset), and a High-Contrast Industrial Comic Bunker palette in Act 2 (replacing neon-noir magenta synthwave).

## Context

While [ADR-0008](./0008-intro-movie-cinematography.md) established the deterministic virtual camera rig and pre-baked sprite bank for the 95-second Introductory Movie, drawing characters and cabin architecture solely from procedural `fillRect` / `fillPixelEllipse` primitives still yielded stiff, flat "dollhouse" geometry that fell short of authentic 16-bit Sega Genesis / _Streets of Rage 2_ cutscene art. Meanwhile, the game's HUD portraits (`src/assets/images/pavel_hud_*.jpg`) already demonstrated the punchy pixel-art craft achievable with bundled bespoke artwork.

## Decision

1. **Hybrid Bespoke 16-Bit Arcade Cutscene Plates + Live Canvas Compositing (Phased Rollout: `0.0s–31.2s` Active)**:
   - Replace procedural `fillRect` character and environment art with **bespoke, text-free 16-bit Sega Genesis / _Streets of Rage 2_ × _Metal Slug_ pixel-art plates** bundled as static Vite assets in `src/assets/images/intro/`.
   - Rolled out first as a `0.0s–10.5s` vertical slice (4 plates) and expanded to **`0.0s–31.2s` (Beats `01/10`–`05/10`, 9 plates)**: `act1_cabin.jpg`, `act1_broadsheet.jpg`, `act1_ekonomika.jpg`, `act1_pavel_cam.jpg`, `act1_pavel_cam_rage.jpg`, `act1_martina.jpg`, `act1_tomas.jpg`, `act1_gastro.jpg`, and `act1_kultura.jpg`, keeping `31.2s–95.0s` on the existing procedural rig until the remaining 10 plates are generated.
   - Preload plates in `DemoMovieSpriteBank` (`src/game/graphics/demoMovieIntroPlates.ts`) with graceful fallback to procedural rendering before decode and safe `null` stubs in Node/Vitest environments.

2. **Arcade Beat-'Em-Up Caricature Proportions & Authentic Likeness**:
   - Combine _Streets of Rage 2_ heroic broad-shouldered bodies with **~50% enlarged expressive caricature heads** (~1:2.8 head-to-body ratio), chunky ink outlines, Bayer dithering, and authentic Petr Pavel photographic traits (swept-back silver-white hair, trim salt-and-pepper beard, bushy silver mustache, weathered square jaw, calm steel-blue eyes, Czech flag lapel pin).
   - Cross-reference `act1_cabin.jpg` and `pavel_hud_loud_v2_1795894848410.jpg` when generating `act1_pavel_cam.jpg` to preserve 1:1 likeness across shots.

3. **Strictly Text-Free Plates + Live Multi-Locale Canvas Overlay**:
   - Keep all generated plates strictly free of baked-in words, letters, or numbers so live headlines, fuel prices, and HUD labels render crisply in `en`, `cs`, and `uk` on the `640×360` Canvas alongside live camera motion, animated sweat drops, and beveled arcade gauges.

4. **16-Bit Arcade Brawler Chrome & Accessibility**:
   - Style screen-space overlays (Calm Meter, Reaction Cam, dialogue plates) as beveled Genesis/Neo Geo arcade frames with subtle CRT scanline polish, dampening motion/strobes when `prefers-reduced-motion: reduce` is active.

## Alternatives Considered

- **Pure Procedural `fillRect` / `fillPixelEllipse` Geometry**: Cannot match hand-crafted 16-bit arcade anatomy, perspective, or expressive caricature shading.
- **Baking Localized Text into Generated Images**: Produces unreadable/garbled glyphs and breaks `en`/`cs`/`uk` localization.
- **Reworking All 95 Seconds at Once**: Higher upfront iteration cost before validating the new visual direction on the opening 10 seconds.

## Consequences

- Dramatic leap in visual craft, perspective depth, and satirical caricature quality in the opening 10 seconds while keeping deterministic camera/timeline scrubbing and `en`/`cs`/`uk` localization intact.
- Adds static JPG assets to the Vite client bundle (`src/assets/images/intro/`), with zero impact on Vitest/Node unit tests.
