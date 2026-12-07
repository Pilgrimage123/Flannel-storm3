---
status: accepted
---

# 0008: Deterministic Virtual Camera Rig and Pre-Baked Outlined Sprite Bank for the Introductory Movie

## Context

The Introductory Movie (`src/game/demoMovie.ts`, `src/game/graphics/demoMovieRenderer.ts`, `src/game/graphics/demoMovieAct2Renderer.ts`) spans two contiguous acts (`95.0 s`) with interactive scrubbing, chapter jumping, pause/resume, and `prefers-reduced-motion` support. Initially:

- Only screen-space `cameraShake` existed—every shot sat locked at `1:1` center framing without dollies, reaction push-ins, banking roll, whip-pans, or vertical tilt-ups.
- Act 2 drew Pavel and props with inline `fillRect` geometry on every frame, producing flat silhouettes compared to Act 1's outlined busts and `HeroSpriteBuilder`'s 16-bit character art.
- Mixing world-space camera motion with screen-space UI overlays (newspaper broadsheet, Reaction Cam, Calm Meter, top arcade HUD, dialogue boxes) would blur or clip HUD text if applied naively.

## Decision

1. **Pure Deterministic `DemoCameraState` (`computeDemoMovieState`)**:
   - Compute `camera: { zoom, panX, panY, tiltDeg, whipPanX, vignette }` purely as a function of `timeSec` alongside `cabin` and `armory` state slices, with zero stateful tweening or per-frame allocations.
   - Split rendering into a **world layer** (transformed by `camera` + `cameraShake`) and a **screen-space overlay layer** (drawn after restoring the world transform) so HUD gauges, Reaction Cam, subtitles, and fiery dialogue remain razor-sharp and unclipped at any zoom or tilt angle.
   - Dampen `camera` motion (`zoom`, `pan`, `tiltDeg: 0`, `whipPanX: 0`) in `DemoMovieModal.tsx` when `prefers-reduced-motion: reduce` is active.

2. **Pre-Baked Outlined 16-Bit Act 2 Sprite Bank (`src/game/graphics/demoMovieAct2Sprites.ts`)**:
   - Pre-bake multi-tone shaded, `applyPixelOutline`-framed Act 2 sprites and props (`pavelBackWalk` 4-frame stride, `pavelMuscularBase`, `pavelVz95Full`, `tacticalVest`, `czBren2` + `czBren2Mag`, `presidentialStandard`, `dartboard`, `tinMug`, `foilSchnitzel`, `parachutePack`, and `reflectionBasket`/`reflectionDumpling`) once inside `createDemoMovieSpriteBank()`.

## Alternatives Considered

- **Stateful GSAP/Phaser camera tweens**: Would break instant timeline scrubbing, chapter seeking, and deterministic unit testing of arbitrary timestamps.
- **Inline procedural Canvas drawing per frame**: Causes visual inconsistency with `HeroSpriteBuilder` and prevents crisp 1-pixel ink outlines (`applyPixelOutline`) without expensive per-frame `getImageData` readbacks.

## Consequences

- Scrubbing to any timestamp in `[0, 95.0]` produces exact, repeatable framing, kinematics, and audio-visual sync.
- Zero `getImageData` or offscreen canvas allocations occur during playback.
- `DemoMovieSpriteBank` initialization does a small one-time pre-bake when opening the movie modal.
