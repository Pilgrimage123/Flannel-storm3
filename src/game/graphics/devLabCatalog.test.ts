import { describe, expect, it } from "vitest";
import {
  computeInspectorLineupLayout,
  computeTrueScaleGridSize,
  DEVLAB_HERO_POSES,
  DEVLAB_MAX_WORLD_HEIGHT,
  DEVLAB_SPRITES,
  filterDevLabEntries,
  formatHeroScaleRatio,
  getDevLabCounts,
  getSizeTier,
  HERO_REF_WORLD_HEIGHT,
  resolveActiveTextureKey,
} from "./devLabCatalog";
import { ENEMY_VISUAL_SPECS } from "./parodyPalettes";

describe("devLabCatalog", () => {
  it("contains unique IDs and positive world dimensions across Hero, Enemy, and Item categories", () => {
    const ids = new Set<string>();
    for (const entry of DEVLAB_SPRITES) {
      expect(ids.has(entry.id), `duplicate id ${entry.id}`).toBe(false);
      ids.add(entry.id);
      expect(entry.width).toBeGreaterThan(0);
      expect(entry.height).toBeGreaterThan(0);
      expect(entry.worldWidth).toBeGreaterThan(0);
      expect(entry.worldHeight).toBeGreaterThan(0);
      expect(entry.textureKeys.length).toBeGreaterThanOrEqual(1);
    }

    const counts = getDevLabCounts();
    expect(counts.hero).toBeGreaterThanOrEqual(9);
    expect(counts.enemy).toBe(34);
    expect(counts.item).toBeGreaterThanOrEqual(39);
    expect(counts.all).toBe(counts.hero + counts.enemy + counts.item);
  });

  it("covers every enemy visual spec Kind, all 9 Pavel poses, and latest campaign item sprites", () => {
    const representedKinds = new Set(
      DEVLAB_SPRITES.filter((e) => e.category === "enemy").flatMap((e) => e.tags),
    );
    for (const kind of Object.keys(ENEMY_VISUAL_SPECS)) {
      expect(representedKinds.has(kind), `missing enemy spec ${kind}`).toBe(true);
    }

    expect(DEVLAB_HERO_POSES).toHaveLength(9);
    const loudHero = DEVLAB_SPRITES.find((e) => e.id === "hero-pavel-loud");
    expect(loudHero?.supportsPoses).toBe(true);
    expect(loudHero?.textureKeys).toHaveLength(9);

    const allTextureKeys = new Set(DEVLAB_SPRITES.flatMap((e) => e.textureKeys));
    for (const expectedKey of [
      "pavel-parachute",
      "ghost_jet",
      "ghost_trident",
      "fake_bubble",
      "golden_chest",
      "golden_chest_open",
    ]) {
      expect(allTextureKeys.has(expectedKey), `missing texture key ${expectedKey}`).toBe(true);
    }
  });

  it("records accurate in-game world heights, Pavel ratios, size tiers, and size sorting", () => {
    const pavel = DEVLAB_SPRITES.find((e) => e.id === "hero-pavel-loud")!;
    const catherine = DEVLAB_SPRITES.find((e) => e.id === "enemy-catherine")!;
    const conscript = DEVLAB_SPRITES.find((e) => e.id === "enemy-conscript")!;
    const casing = DEVLAB_SPRITES.find((e) => e.id === "hero-casing")!;

    expect(pavel.worldHeight).toBe(HERO_REF_WORLD_HEIGHT);
    expect(formatHeroScaleRatio(pavel)).toBe("1.00×");
    expect(getSizeTier(pavel)).toBe("STANDARD");

    expect(catherine.worldHeight).toBe(336);
    expect(DEVLAB_MAX_WORLD_HEIGHT).toBe(336);
    expect(formatHeroScaleRatio(catherine)).toBe("3.50×");
    expect(getSizeTier(catherine)).toBe("COLOSSAL");

    expect(conscript.worldHeight).toBe(68);
    expect(getSizeTier(conscript)).toBe("STANDARD");

    expect(casing.worldHeight).toBeLessThan(10);
    expect(getSizeTier(casing)).toBe("MICRO");

    const desc = filterDevLabEntries({ category: "all", query: "", sort: "size-desc" });
    expect(desc[0]?.id).toBe("enemy-catherine");
    expect(desc[desc.length - 1]?.id).toBe("hero-casing");

    const asc = filterDevLabEntries({ category: "all", query: "", sort: "size-asc" });
    expect(asc[0]?.id).toBe("hero-casing");
    expect(asc[asc.length - 1]?.id).toBe("enemy-catherine");

    // Size-tier text query matches every COLOSSAL-tier boss
    const colossalMatches = filterDevLabEntries({ category: "all", query: "colossal" });
    expect(colossalMatches.map((e) => e.id)).toContain("enemy-catherine");
    expect(colossalMatches.map((e) => e.id)).toContain("enemy-mech");
    expect(colossalMatches.map((e) => e.id)).toContain("enemy-vladimir_bear");
  });

  it("computes proportional True Scale grid sizes and flags micro objects", () => {
    const pavel = DEVLAB_SPRITES.find((e) => e.id === "hero-pavel-loud")!;
    const catherine = DEVLAB_SPRITES.find((e) => e.id === "enemy-catherine")!;
    const casing = DEVLAB_SPRITES.find((e) => e.id === "hero-casing")!;

    const pavelThumb = computeTrueScaleGridSize(pavel, 148, 104);
    const cathThumb = computeTrueScaleGridSize(catherine, 148, 104);
    const casingThumb = computeTrueScaleGridSize(casing, 148, 104);

    expect(cathThumb.height).toBe(104);
    expect(pavelThumb.height).toBe(pavelThumb.heroTickPx);
    expect(cathThumb.height / pavelThumb.height).toBeCloseTo(3.5, 0);
    expect(pavelThumb.isMicro).toBe(false);
    expect(cathThumb.isMicro).toBe(false);
    expect(casingThumb.isMicro).toBe(true);
    expect(casingThumb.height).toBeLessThan(pavelThumb.height);
  });

  it("computes Inspector lineup layouts across scale-fit, 1:1, 2x, and raw-tex modes", () => {
    const pavel = DEVLAB_SPRITES.find((e) => e.id === "hero-pavel-loud")!;
    const catherine = DEVLAB_SPRITES.find((e) => e.id === "enemy-catherine")!;
    const casing = DEVLAB_SPRITES.find((e) => e.id === "hero-casing")!;

    const cathFit = computeInspectorLineupLayout(catherine, pavel, 248, 180, "scale-fit", true);
    expect(cathFit.showReference).toBe(true);
    expect(cathFit.isOverflowing).toBe(false);
    expect(cathFit.entryH).toBeLessThanOrEqual(180);
    expect(cathFit.entryH / cathFit.refH).toBeCloseTo(3.5, 1);

    const cath1x = computeInspectorLineupLayout(catherine, pavel, 248, 180, "real-1x", true);
    expect(cath1x.pxPerWorldPx).toBe(1);
    expect(cath1x.entryH).toBe(336);
    expect(cath1x.refH).toBe(96);
    expect(cath1x.isOverflowing).toBe(true);

    const casing2x = computeInspectorLineupLayout(casing, pavel, 248, 180, "real-2x", true);
    expect(casing2x.pxPerWorldPx).toBe(2);
    expect(casing2x.refH).toBe(192);
    expect(casing2x.isMicro).toBe(true);

    const rawCath = computeInspectorLineupLayout(catherine, pavel, 248, 180, "raw-tex", true);
    expect(rawCath.showReference).toBe(false);
    expect(rawCath.entryW).toBe(catherine.width);
    expect(rawCath.entryH).toBe(catherine.height);
  });

  it("filters accurately by category, text search, damaged flag, and animated flag", () => {
    const onlyHeroes = filterDevLabEntries({ category: "hero", query: "" });
    expect(onlyHeroes.every((e) => e.category === "hero")).toBe(true);

    const onlyDamagedEnemies = filterDevLabEntries({
      category: "enemy",
      query: "",
      onlyDamaged: true,
    });
    expect(onlyDamagedEnemies.length).toBeGreaterThanOrEqual(15);
    expect(onlyDamagedEnemies.every((e) => e.supportsDamaged)).toBe(true);

    const kadyrovMatches = filterDevLabEntries({ category: "all", query: "cybertruck" });
    expect(kadyrovMatches.some((e) => e.id === "enemy-kadyrov_cybertruck")).toBe(true);

    const washerMatches = filterDevLabEntries({ category: "item", query: "washer" });
    expect(washerMatches.map((e) => e.id)).toContain("item-washer");
    expect(washerMatches.map((e) => e.id)).toContain("item-supply-washer");

    const ghostMatches = filterDevLabEntries({ category: "item", query: "ghost" });
    expect(ghostMatches.map((e) => e.id)).toContain("item-ghost-jet");
    expect(ghostMatches.map((e) => e.id)).toContain("item-ghost-trident");

    const animItems = filterDevLabEntries({ category: "item", query: "", onlyAnimated: true });
    expect(animItems.map((e) => e.id)).toContain("prop-flag-ua");
    expect(animItems.map((e) => e.id)).toContain("prop-flag-enemy");
    expect(animItems.map((e) => e.id)).toContain("item-golden-chest");
  });

  it("resolves active texture keys across poses, frames, facing, and damaged toggles", () => {
    const stealthHero = DEVLAB_SPRITES.find((e) => e.id === "hero-pavel-stealth")!;
    expect(
      resolveActiveTextureKey(stealthHero, {
        heroPose: "dash_1",
        frame: 0,
        facing: "r",
        damaged: false,
      }),
    ).toBe("pavel-stealth_dash_1");

    const parachute = DEVLAB_SPRITES.find((e) => e.id === "hero-parachute")!;
    expect(
      resolveActiveTextureKey(parachute, {
        heroPose: "idle_0",
        frame: 0,
        facing: "r",
        damaged: false,
      }),
    ).toBe("pavel-parachute");

    const goldenChest = DEVLAB_SPRITES.find((e) => e.id === "item-golden-chest")!;
    expect(
      resolveActiveTextureKey(goldenChest, {
        heroPose: "idle_0",
        frame: 0,
        facing: "r",
        damaged: false,
      }),
    ).toBe("golden_chest");
    expect(
      resolveActiveTextureKey(goldenChest, {
        heroPose: "idle_0",
        frame: 1,
        facing: "r",
        damaged: false,
      }),
    ).toBe("golden_chest_open");

    const mech = DEVLAB_SPRITES.find((e) => e.id === "enemy-mech")!;
    expect(
      resolveActiveTextureKey(mech, {
        heroPose: "idle_0",
        frame: 1,
        facing: "l",
        damaged: true,
      }),
    ).toBe("mech_dmg_l_1");

    const conscript = DEVLAB_SPRITES.find((e) => e.id === "enemy-conscript")!;
    expect(
      resolveActiveTextureKey(conscript, {
        heroPose: "idle_0",
        frame: 1,
        facing: "l",
        damaged: true,
      }),
    ).toBe("conscript_l_1");

    const barricade = DEVLAB_SPRITES.find((e) => e.id === "prop-potemkin-barricade")!;
    expect(
      resolveActiveTextureKey(barricade, {
        heroPose: "idle_0",
        frame: 0,
        facing: "r",
        damaged: true,
      }),
    ).toBe("potemkin_barricade_dmg");
  });
});
