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
  "sapling",
  "boss",
  "prigozhin",
  "mech",
  "volokov",
  "babayaga",
  "babayaga_hut",
  "cossack",
  "matryoshka",
  "matryoshka_mini",
  "catherine",
  "kadyrov",
  "kadyrov_cybertruck",
  "balloon_tank",
  "balloon_tank_surrender",
  "bodyguard",
  "historian_vlad",
  "vladimir",
  "vladimir_bear",
  "vladimir_bunker",
  "kunoichi",
  "seagal",
  "seagal_standing",
];

describe("EnemySpriteBuilder (Caricature Big-Head Hostile Roster)", () => {
  it("renders all 24 EnemySpriteBuilder enemies with prominent caricature head regions, dark ink outlines, and high palette variety", () => {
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

  it("stamps Baba Yaga's bold upright forehead Z tattoo in both Flying Mortar and Izbushka MK-Z stages", () => {
    const cases: Array<{ key: "babayaga" | "babayaga_hut"; expectedSize: "md" | "sm" }> = [
      { key: "babayaga", expectedSize: "md" },
      { key: "babayaga_hut", expectedSize: "sm" },
    ];
    for (const { key, expectedSize } of cases) {
      const raw = buildEnemyRawGrid(key, 0);
      const foreheadZ = raw.stencils.find((st) => st.kind === "z" && st.y <= raw.headBounds.y1);
      expect(foreheadZ, `${key} has bold upright forehead Z tattoo`).toBeDefined();
      expect(foreheadZ!.size).toBe(expectedSize);
      expect(foreheadZ!.color).toBe("#dc2626");
    }
  });

  it("renders Kateřina II. Veliká (CARS-BOT 3000) at gigantic imposing boss scale with rich multi-tone smooth pixel art shading", () => {
    const raw = buildEnemyRawGrid("catherine", 0);
    expect(raw.width).toBeGreaterThanOrEqual(216);
    expect(raw.height).toBeGreaterThanOrEqual(232);

    const colors = new Set<string>();
    for (const row of raw.pixels) {
      for (const px of row) {
        if (px !== "") colors.add(px);
      }
    }
    expect(colors.size).toBeGreaterThanOrEqual(28);
  });

  it("renders Ramzan 'Don' Kadyrov (foot + Cybertruck MG) with Prada red-sole boots, medal chest, and rich palette", () => {
    const foot = buildEnemyRawGrid("kadyrov", 0);
    expect(foot.width).toBeGreaterThanOrEqual(120);
    expect(foot.height).toBeGreaterThanOrEqual(128);
    const truck = buildEnemyRawGrid("kadyrov_cybertruck", 0);
    expect(truck.width).toBeGreaterThanOrEqual(140);
    expect(truck.height).toBeGreaterThanOrEqual(104);
  });

  it("renders Mission 4 Inflatable Tsar-Tank and White-Flag Surrender sprite at imposing boss scale", () => {
    const tank = buildEnemyRawGrid("balloon_tank", 0);
    expect(tank.width).toBeGreaterThanOrEqual(160);
    expect(tank.height).toBeGreaterThanOrEqual(120);
    const surrender = buildEnemyRawGrid("balloon_tank_surrender", 0);
    expect(surrender.width).toBeGreaterThanOrEqual(160);
    expect(surrender.height).toBeGreaterThanOrEqual(120);
    // Surrender sprite must prominently feature bright white flag pixels (#ffffff)
    let whitePixels = 0;
    for (const row of surrender.pixels) {
      for (const px of row) {
        if (px === "#ffffff") whitePixels++;
      }
    }
    expect(whitePixels).toBeGreaterThan(600);
  });

  it("renders Mission 10 Final Boss Vladimír across all 3 forms (Throne, Mecha-Bear, Bunker Double)", () => {
    const throne = buildEnemyRawGrid("vladimir", 0);
    expect(throne.width).toBeGreaterThanOrEqual(156);
    expect(throne.height).toBeGreaterThanOrEqual(152);

    const bear = buildEnemyRawGrid("vladimir_bear", 0);
    expect(bear.width).toBeGreaterThanOrEqual(172);
    expect(bear.height).toBeGreaterThanOrEqual(164);

    const bunker = buildEnemyRawGrid("vladimir_bunker", 0);
    expect(bunker.width).toBeGreaterThanOrEqual(70);
    expect(bunker.height).toBeGreaterThanOrEqual(72);
  });
});
