import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  computeStrideDelta,
  computeWeaponRigTransform,
  normalizeAngle,
  resolveHeroAnimation,
  stepAngleTowards,
} from "./heroAnim";
import { buildCzBren2PixelMatrix } from "./HeroSpriteBuilder";

describe("hero animation and weapon rig math", () => {
  it("selects dash, run, fire, and idle frames cleanly for both stances", () => {
    const dashRes = resolveHeroAnimation({
      stealth: false,
      speed: 520,
      dashT: 0.4,
      fireRecoilT: 0,
      stridePhase: 0.2,
      timeSurvived: 1.0,
      faceX: 1,
    });
    assert.equal(dashRes.mode, "dash");
    assert.equal(dashRes.textureKey, "pavel-loud_dash_0");
    assert.ok(dashRes.bodyLeanRad > 0);

    const runRes = resolveHeroAnimation({
      stealth: true,
      speed: 220,
      dashT: 0,
      fireRecoilT: 0.08,
      stridePhase: 0.76,
      timeSurvived: 3.1,
      faceX: -1,
    });
    assert.equal(runRes.mode, "run");
    assert.equal(runRes.frameIdx, 3);
    assert.equal(runRes.textureKey, "pavel-stealth_run_3");
    assert.ok(runRes.bodyLeanRad < 0);

    const fireRes = resolveHeroAnimation({
      stealth: false,
      speed: 0,
      dashT: 0,
      fireRecoilT: 0.09,
      stridePhase: 0,
      timeSurvived: 2.0,
      faceX: 1,
    });
    assert.equal(fireRes.mode, "fire");
    assert.equal(fireRes.textureKey, "pavel-loud_fire_0");

    const idleStealth = resolveHeroAnimation({
      stealth: true,
      speed: 0,
      dashT: 0,
      fireRecoilT: 0.09, // stealth suppresses normal firing pose
      stridePhase: 0,
      timeSurvived: 0.5,
      faceX: 1,
    });
    assert.equal(idleStealth.mode, "idle");
    assert.equal(idleStealth.textureKey, "pavel-stealth_idle_1");
  });

  it("scales stride cadence proportionally to speed and stays zero when stationary", () => {
    assert.equal(computeStrideDelta(0, 0.016), 0);
    assert.equal(computeStrideDelta(8, 0.016), 0);
    const slow = computeStrideDelta(168, 0.1);
    const fast = computeStrideDelta(336, 0.1);
    assert.ok(slow > 0.2);
    assert.ok(Math.abs(fast - slow * 2) < 1e-6);
  });

  it("wraps and smoothly steps aim angles across the PI/-PI seam", () => {
    assert.ok(Math.abs(normalizeAngle(Math.PI * 3) - Math.PI) < 1e-6);
    const stepped = stepAngleTowards(Math.PI - 0.1, -Math.PI + 0.1, 0.15);
    assert.ok(Math.abs(Math.abs(stepped) - (Math.PI - 0.05)) < 1e-5);
  });

  it("flips weapon vertically when aiming left and applies recoil opposite aim", () => {
    const rightIdle = computeWeaponRigTransform({
      playerX: 100,
      playerY: 200,
      aimAngle: 0,
      recoilT: 0,
      stealth: false,
      bodyBobPx: 0,
      baseScale: 1.25,
    });
    assert.equal(rightIdle.flipY, false);
    assert.equal(rightIdle.facingX, 1);
    assert.ok(rightIdle.muzzleX > rightIdle.gunX + 25);
    assert.ok(rightIdle.ejectVx < 0);

    const rightRecoil = computeWeaponRigTransform({
      playerX: 100,
      playerY: 200,
      aimAngle: 0,
      recoilT: 0.11,
      stealth: false,
      bodyBobPx: 0,
      baseScale: 1.25,
    });
    assert.ok(rightRecoil.gunX < rightIdle.gunX - 5);

    const leftAim = computeWeaponRigTransform({
      playerX: 100,
      playerY: 200,
      aimAngle: Math.PI,
      recoilT: 0,
      stealth: true,
      bodyBobPx: 0,
      baseScale: 1.25,
    });
    assert.equal(leftAim.flipY, true);
    assert.equal(leftAim.facingX, -1);
    assert.ok(leftAim.muzzleX < leftAim.gunX - 25);
    assert.ok(leftAim.ejectVx > 0);
  });

  it("builds authentic CZ BREN 2 50x22 pixel anatomy for loud and stealth configurations", () => {
    const loud = buildCzBren2PixelMatrix(true, false);
    const stealth = buildCzBren2PixelMatrix(false, false);

    assert.equal(loud.width, 50);
    assert.equal(loud.height, 22);

    // 1. Skeletonized folding waffle polymer stock & rubber buttpad (x: 1..12)
    assert.equal(loud.pixels[6]![1], "#0f172a"); // rubber buttpad
    assert.equal(loud.pixels[8]![6], "#09090b"); // skeletonized recess void
    assert.equal(loud.pixels[8]![7], "#334155"); // vertical stock reinforcement rib

    // 2. Uninterrupted flat-top MIL-STD-1913 Picatinny rail teeth across monolithic upper & handguard
    assert.equal(loud.pixels[4]![15], "#94a3b8");
    assert.equal(loud.pixels[4]![16], "#18181b");
    assert.equal(loud.pixels[4]![27], "#94a3b8");
    assert.equal(loud.pixels[3]![14], "#64748b"); // folded rear BUIS
    assert.equal(loud.pixels[3]![36], "#64748b"); // folded front BUIS

    // 3. Holographic Meopta/EOTech reflex sight reticle (Red in Loud, Cyan in Stealth)
    assert.equal(loud.pixels[2]![21], "#ef4444");
    assert.equal(stealth.pixels[2]![21], "#00f5d4");

    // 4. Two rows of oblong horizontal M-LOK cooling slots in free-float handguard + gas regulator block
    assert.equal(loud.pixels[7]![29], "#09090b");
    assert.equal(loud.pixels[7]![32], "#09090b");
    assert.equal(loud.pixels[7]![35], "#09090b");
    assert.equal(loud.pixels[9]![29], "#09090b");
    assert.equal(loud.pixels[6]![40], "#cbd5e1"); // protruding gas regulator valve cap

    // 5. Curved translucent-polymer 5.56mm magazine with visible brass cartridge window
    assert.equal(loud.pixels[15]![23], "#fbbf24");
    assert.equal(loud.pixels[20]![26], "#0f172a"); // forward-curved floorplate

    // 6. Loud 3-prong open-tine flash hider vs Stealth QD Rotex suppressor with cyan heat band
    assert.equal(loud.pixels[6]![47], "#94a3b8"); // top prong tine
    assert.equal(loud.pixels[7]![47], "#09090b"); // open gap between prongs
    assert.equal(loud.pixels[9]![47], "#475569"); // bottom prong tine
    assert.equal(stealth.pixels[7]![42], "#00f5d4"); // cyan suppressor band
  });
});
