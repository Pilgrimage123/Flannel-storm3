import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  computeEffectivePanDurationMs,
  computeHeroPanFallbackOffset,
  computeHeroPanMetrics,
  HERO_BANNER_NATURAL_HEIGHT,
  HERO_BANNER_NATURAL_WIDTH,
  HERO_PAN_MAX_DURATION_SEC,
  HERO_PAN_MIN_DURATION_SEC,
  HERO_REDUCED_MOTION_DURATION_MULTIPLIER,
} from "./heroPan";

describe("hero panorama pan metrics", () => {
  it("pans across the full 2170x725 panorama at 1440x900 desktop without cropping left/right edges", () => {
    const metrics = computeHeroPanMetrics(1440, 900);
    assert.equal(metrics.imageHeight, 900);
    assert.equal(metrics.offsetY, 0);
    assert.equal(
      metrics.imageWidth,
      Math.ceil(900 * (HERO_BANNER_NATURAL_WIDTH / HERO_BANNER_NATURAL_HEIGHT)),
    );
    assert.equal(metrics.travelPx, metrics.imageWidth - 1440);
    assert.ok(metrics.travelPx > 1200, `expected >1200px travel, got ${metrics.travelPx}`);
    assert.ok(metrics.durationSec >= 12 && metrics.durationSec <= 20);
  });

  it("provides full panoramic travel on mobile portrait 390x844 and clamps sweep duration", () => {
    const metrics = computeHeroPanMetrics(390, 844);
    assert.equal(metrics.imageHeight, 844);
    assert.equal(metrics.offsetY, 0);
    assert.ok(metrics.travelPx > 2000, `expected >2000px mobile travel, got ${metrics.travelPx}`);
    assert.equal(metrics.durationSec, HERO_PAN_MAX_DURATION_SEC);
  });

  it("overscans and vertically centers on super-ultrawide viewports so panning always works", () => {
    const metrics = computeHeroPanMetrics(3440, 1000);
    assert.ok(metrics.imageWidth >= Math.ceil(3440 * 1.22));
    assert.ok(metrics.imageHeight > 1000);
    assert.ok(metrics.offsetY < 0);
    assert.ok(metrics.travelPx >= 750);
    assert.ok(
      metrics.durationSec >= HERO_PAN_MIN_DURATION_SEC &&
        metrics.durationSec <= HERO_PAN_MAX_DURATION_SEC,
    );
  });

  it("falls back safely on zero or invalid dimensions", () => {
    const metrics = computeHeroPanMetrics(0, -100, 0, Number.NaN);
    assert.ok(metrics.imageWidth > 2000);
    assert.equal(metrics.imageHeight, 900);
    assert.ok(metrics.travelPx > 1000);
  });

  it("computes effective pan duration for normal and reduced-motion modes", () => {
    assert.equal(computeEffectivePanDurationMs(13.2, false), 13200);
    assert.equal(
      computeEffectivePanDurationMs(13.2, true),
      Math.round(13.2 * HERO_REDUCED_MOTION_DURATION_MULTIPLIER * 1000),
    );
  });

  it("computes smooth ping-pong fallback offsets across full left/right sweep", () => {
    assert.equal(computeHeroPanFallbackOffset(0, 1000, 10000), 0);
    assert.equal(Math.round(computeHeroPanFallbackOffset(5000, 1000, 10000)), -500);
    assert.equal(Math.round(computeHeroPanFallbackOffset(10000, 1000, 10000)), -1000);
    assert.equal(Math.round(computeHeroPanFallbackOffset(15000, 1000, 10000)), -500);
    assert.equal(Math.round(computeHeroPanFallbackOffset(20000, 1000, 10000)), 0);
  });
});
