import { describe, expect, it } from "vitest";
import {
  computeCzechPopularityGaugeVisualState,
  POPULARITY_BONK_DURATION_SEC,
  POPULARITY_MAX_PCT,
  POPULARITY_MIN_PCT,
  POPULARITY_SEGMENTS,
} from "./czechPopularityGaugeRenderer";

describe("czechPopularityGaugeRenderer", () => {
  it("maps 48%..52% onto the zoomed 40%..60% 20-segment scale and clamps extremes", () => {
    const at48 = computeCzechPopularityGaugeVisualState(48, 1, null, false);
    expect(at48.clampedPercent).toBe(48);
    expect(at48.peakIndex).toBe(8);
    expect(at48.litCount).toBe(9);

    const at50 = computeCzechPopularityGaugeVisualState(50, 1, null, false);
    expect(at50.clampedPercent).toBe(50);
    expect(at50.peakIndex).toBe(10);
    expect(at50.litCount).toBe(11);

    const at52 = computeCzechPopularityGaugeVisualState(52, 1, null, false);
    expect(at52.clampedPercent).toBe(52);
    expect(at52.peakIndex).toBe(12);
    expect(at52.litCount).toBe(13);

    const low = computeCzechPopularityGaugeVisualState(10, 0, null, false);
    expect(low.clampedPercent).toBe(POPULARITY_MIN_PCT);
    expect(low.peakIndex).toBe(0);
    expect(low.litCount).toBe(1);

    const high = computeCzechPopularityGaugeVisualState(99, 1, null, false);
    expect(high.clampedPercent).toBe(POPULARITY_MAX_PCT);
    expect(high.peakIndex).toBe(POPULARITY_SEGMENTS - 1);
    expect(high.litCount).toBe(POPULARITY_SEGMENTS);
  });

  it("selects reactive border colors for settled, surging, and bonk hit-flash states", () => {
    const settled = computeCzechPopularityGaugeVisualState(50, 1, null, false);
    expect(settled.borderColor).toBe("#00f5d4");

    const surging = computeCzechPopularityGaugeVisualState(51, 0.5, null, false);
    expect(surging.borderColor).toBe("#fde047");

    const bonking = computeCzechPopularityGaugeVisualState(52, 0.7, 0.05, false);
    expect(bonking.borderColor).toBe("#ef4444");
    expect(bonking.hitFlash).toBeGreaterThan(0.2);
  });

  it("decays bonk starburst, hitFlash, and recoilX cleanly to zero after duration", () => {
    const mid = computeCzechPopularityGaugeVisualState(52, 0.75, 0.08, false);
    expect(mid.bonkProgress).toBeGreaterThan(0);
    expect(mid.bonkAlpha).toBeGreaterThan(0);
    expect(mid.hitFlash).toBeGreaterThan(0);

    const end = computeCzechPopularityGaugeVisualState(
      50,
      1,
      POPULARITY_BONK_DURATION_SEC + 0.01,
      false,
    );
    expect(end.bonkProgress).toBe(0);
    expect(end.bonkAlpha).toBe(0);
    expect(end.hitFlash).toBe(0);
    expect(end.recoilX).toBe(0);
  });

  it("suppresses bonk animation, hitFlash, and recoilX when reducedMotion is enabled", () => {
    const reduced = computeCzechPopularityGaugeVisualState(52, 0.75, 0.05, true);
    expect(reduced.bonkProgress).toBe(0);
    expect(reduced.bonkAlpha).toBe(0);
    expect(reduced.hitFlash).toBe(0);
    expect(reduced.recoilX).toBe(0);
    expect(reduced.borderColor).toBe("#fde047");
  });
});
