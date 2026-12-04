import { describe, expect, it } from "vitest";
import {
  buildEnemyDamagedGrid,
  buildEnemyFinalGrid,
  buildEnemyRawGrid,
  ENEMY_INK,
  type EnemySpriteKey,
} from "./EnemySpriteBuilder";

const ALL_KEYS: EnemySpriteKey[] = [
  "conscript",
  "tiktok",
  "scooter",
  "cart",
  "bukhanka",
  "mtlb",
  "turtle",
  "riot",
  "kamikaze",
  "bear",
  "general",
  "boss",
  "prigozhin",
  "mech",
  "volokov",
];

describe("EnemySpriteBuilder (Caricature Big-Head Hostile Roster)", () => {
  it("renders all 15 EnemySpriteBuilder enemies with prominent caricature head regions, dark ink outlines, and high palette variety", () => {
    for (const key of ALL_KEYS) {
      const raw = buildEnemyRawGrid(key, 0);
      expect(raw.width).toBeGreaterThanOrEqual(56);
      expect(raw.height).toBeGreaterThanOrEqual(52);

      let totalOpaque = 0;
      let headOpaque = 0;
      let outlineCount = 0;
      const colors = new Set<string>();

      for (let y = 0; y < raw.height; y++) {
        for (let x = 0; x < raw.width; x++) {
          const c = raw.pixels[y]![x]!;
          if (c !== "") {
            totalOpaque++;
            colors.add(c);
            if (c === ENEMY_INK) outlineCount++;
            if (
              x >= raw.headBounds.x0 &&
              x <= raw.headBounds.x1 &&
              y >= raw.headBounds.y0 &&
              y <= raw.headBounds.y1
            ) {
              headOpaque++;
            }
          }
        }
      }

      expect(totalOpaque, `${key} total opaque pixels`).toBeGreaterThan(400);
      expect(headOpaque, `${key} caricature head region pixels`).toBeGreaterThan(95);
      expect(outlineCount, `${key} crisp 1px dark outline`).toBeGreaterThan(80);
      expect(colors.size, `${key} rich cartoonist color palette`).toBeGreaterThanOrEqual(8);
    }
  });

  it("animates every enemy across frame 0 and frame 1 with clear pixel movement", () => {
    for (const key of ALL_KEYS) {
      const f0 = buildEnemyFinalGrid(key, 0, "r");
      const f1 = buildEnemyFinalGrid(key, 1, "r");
      let diffPixels = 0;
      for (let y = 0; y < f0.length; y++) {
        for (let x = 0; x < f0[y]!.length; x++) {
          if (f0[y]![x] !== f1[y]![x]) {
            diffPixels++;
          }
        }
      }
      expect(diffPixels, `${key} 2-frame animation pixel diff`).toBeGreaterThanOrEqual(40);
    }
  });

  it("stamps upright stencils on both right-facing and left-facing grids and differentiates <50% HP damaged states", () => {
    for (const key of ALL_KEYS) {
      const raw = buildEnemyRawGrid(key, 0);
      expect(raw.stencils.length, `${key} has upright stencils`).toBeGreaterThanOrEqual(1);

      const rightGrid = buildEnemyFinalGrid(key, 0, "r");
      const leftGrid = buildEnemyFinalGrid(key, 0, "l");
      expect(rightGrid.length).toBe(leftGrid.length);
      expect(rightGrid[0]!.length).toBe(leftGrid[0]!.length);

      // Verify damaged state modifies pixels (craters, flames, or Isolenta patches)
      const dmgGrid = buildEnemyDamagedGrid(key, 0, "r");
      let dmgDiff = 0;
      for (let y = 0; y < rightGrid.length; y++) {
        for (let x = 0; x < rightGrid[y]!.length; x++) {
          if (rightGrid[y]![x] !== dmgGrid[y]![x]) {
            dmgDiff++;
          }
        }
      }
      expect(dmgDiff, `${key} damaged state pixel delta`).toBeGreaterThanOrEqual(25);
    }
  });

  it("renders Mecha-Vlad MK-Z at colossal boss scale with rich multi-tone detail", () => {
    const raw = buildEnemyRawGrid("mech", 0);
    expect(raw.width).toBeGreaterThanOrEqual(136);
    expect(raw.height).toBeGreaterThanOrEqual(148);

    const colors = new Set<string>();
    for (const row of raw.pixels) {
      for (const px of row) {
        if (px !== "") colors.add(px);
      }
    }
    expect(colors.size).toBeGreaterThanOrEqual(18);
  });
});
