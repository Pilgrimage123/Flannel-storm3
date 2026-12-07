import { describe, expect, it } from "vitest";
import { FAKE_STAT_SPECS } from "../vanityProgression";
import {
  buildFakeStatPixelGrid,
  buildPixelDogTagGrid,
  buildPixelStarburstGrid,
  buildRankEmblemGrid,
  getVanityRankTier,
  type VanityRankTier,
} from "./VanityPixelArt";

function countOpaquePixels(grid: {
  width: number;
  height: number;
  get(x: number, y: number): string;
}) {
  let count = 0;
  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) {
      if (grid.get(x, y)) count++;
    }
  }
  return count;
}

describe("VanityPixelArt procedural 16-bit sprites", () => {
  it("generates distinct non-empty pixel-art icons for all 6 cosmetic fake stats", () => {
    const signatures = new Set<string>();
    for (const spec of FAKE_STAT_SPECS) {
      const grid = buildFakeStatPixelGrid(spec.id);
      expect(grid.width).toBe(18);
      expect(grid.height).toBe(18);
      const opaque = countOpaquePixels(grid);
      expect(opaque).toBeGreaterThan(80);

      let sig = "";
      for (let y = 0; y < grid.height; y++) {
        for (let x = 0; x < grid.width; x++) {
          sig += grid.get(x, y) || ".";
        }
      }
      signatures.add(sig);
    }
    expect(signatures.size).toBe(FAKE_STAT_SPECS.length);
  });

  it("maps vanity levels cleanly onto 7 escalating rank tiers and builds emblems", () => {
    expect(getVanityRankTier(1)).toBe(0);
    expect(getVanityRankTier(10)).toBe(1);
    expect(getVanityRankTier(30)).toBe(2);
    expect(getVanityRankTier(70)).toBe(3);
    expect(getVanityRankTier(140)).toBe(4);
    expect(getVanityRankTier(250)).toBe(5);
    expect(getVanityRankTier(450)).toBe(6);

    const tiers: VanityRankTier[] = [0, 1, 2, 3, 4, 5, 6];
    let prevPixels = 0;
    for (const tier of tiers) {
      const emblem = buildRankEmblemGrid(tier);
      const count = countOpaquePixels(emblem);
      expect(count).toBeGreaterThan(95);
      // Higher tiers add wings (>=2) and crown (>=3)
      if (tier === 2 || tier === 3) {
        expect(count).toBeGreaterThan(prevPixels);
      }
      prevPixels = count;
    }
  });

  it("builds spinning dog tags and 4-point arcade starburst sprites", () => {
    expect(countOpaquePixels(buildPixelDogTagGrid(false, false))).toBeGreaterThan(60);
    expect(countOpaquePixels(buildPixelDogTagGrid(true, true))).toBeGreaterThan(60);
    expect(countOpaquePixels(buildPixelStarburstGrid("#ffd60a"))).toBeGreaterThan(24);
  });
});
