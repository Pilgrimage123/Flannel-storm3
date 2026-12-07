import { PixelCanvas, buildPixelExplosionFrame } from "./PixelArt";
import type { FakeStatId } from "../vanityProgression";

const INK = "#0b0f0a";

export type VanityRankTier = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export function getVanityRankTier(vanityLevel: number): VanityRankTier {
  const lv = Math.max(1, Math.floor(vanityLevel));
  if (lv >= 450) return 6;
  if (lv >= 250) return 5;
  if (lv >= 140) return 4;
  if (lv >= 70) return 3;
  if (lv >= 30) return 2;
  if (lv >= 10) return 1;
  return 0;
}

/**
 * Builds an 18x18 logical (scale 2 -> 36x36px) crisp 16-bit pixel-art icon
 * for each cosmetic post-mission fake stat.
 */
export function buildFakeStatPixelGrid(statId: FakeStatId): PixelCanvas {
  const g = new PixelCanvas(18, 18, 2);

  if (statId === "manlyCharm") {
    // 16-bit arcade crimson heart with specular highlight + golden bicep sparkle
    const hi = "#ffccd5";
    const mid = "#ff4d6d";
    const dark = "#b5173d";
    const deep = "#6e0d25";
    // Heart silhouette
    g.rect(3, 4, 4, 2, mid);
    g.rect(11, 4, 4, 2, mid);
    g.rect(2, 6, 14, 3, mid);
    g.rect(3, 9, 12, 2, mid);
    g.rect(5, 11, 8, 2, dark);
    g.rect(7, 13, 4, 2, dark);
    g.rect(8, 15, 2, 1, deep);
    // Shading on right & bottom
    g.rect(13, 6, 3, 3, dark);
    g.rect(11, 9, 4, 2, dark);
    g.rect(9, 11, 4, 2, deep);
    // Crisp specular pixel shine
    g.rect(4, 5, 2, 2, hi);
    g.set(4, 7, "#ffffff");
    g.set(12, 5, hi);
    // Golden 90s charm sparkle top-right
    g.set(14, 2, "#ffd60a");
    g.set(13, 3, "#fff3b0");
    g.set(15, 3, "#fff3b0");
    g.set(14, 4, "#ffd60a");
    g.addOutline(INK);
    return g;
  }

  if (statId === "coolness") {
    // Iconic 90s "Deal With It" pixel aviator sunglasses with diagonal cyan sheen
    const frame = "#1e293b";
    const rim = "#94a3b8";
    const lens = "#0f172a";
    const cyan = "#00f5d4";
    const white = "#ffffff";
    // Top brow bar + arms
    g.rect(1, 6, 16, 2, rim);
    g.rect(2, 7, 14, 1, frame);
    // Left lens
    g.rect(2, 7, 6, 5, frame);
    g.rect(3, 8, 4, 3, lens);
    g.rect(3, 12, 4, 1, frame);
    // Right lens
    g.rect(10, 7, 6, 5, frame);
    g.rect(11, 8, 4, 3, lens);
    g.rect(11, 12, 4, 1, frame);
    // Bridge
    g.rect(8, 7, 2, 2, rim);
    // Diagonal 90s arcade lens gleam
    g.set(3, 8, white);
    g.set(4, 9, cyan);
    g.set(5, 10, cyan);
    g.set(11, 8, white);
    g.set(12, 9, cyan);
    g.set(13, 10, cyan);
    // Frosty coolness sparkles
    g.set(15, 3, cyan);
    g.set(14, 4, white);
    g.set(16, 4, cyan);
    g.set(15, 5, cyan);
    g.set(3, 3, cyan);
    g.addOutline(INK);
    return g;
  }

  if (statId === "instagramFollowers") {
    // 16-bit magenta/purple retro instant camera + golden flash + blue verified star
    const bodyTop = "#d946ef";
    const bodyMid = "#a855f7";
    const bodyDark = "#6b21a8";
    const gold = "#ffd60a";
    // Camera shell
    g.rect(3, 4, 12, 3, bodyTop);
    g.rect(3, 7, 12, 5, bodyMid);
    g.rect(3, 12, 12, 3, bodyDark);
    // Rainbow arcade stripe
    g.set(4, 5, "#ff4d6d");
    g.set(5, 5, "#ffd60a");
    g.set(6, 5, "#00f5d4");
    // Flash bulb
    g.rect(12, 5, 2, 2, gold);
    g.set(12, 5, "#ffffff");
    // Center lens
    g.rect(6, 7, 6, 6, "#1e1b4b");
    g.rect(7, 8, 4, 4, "#38bdf8");
    g.rect(8, 9, 2, 2, "#0f172a");
    g.set(7, 8, "#ffffff");
    // Verified checkmark spark top-left
    g.rect(1, 2, 4, 4, "#38bdf8");
    g.set(2, 4, "#ffffff");
    g.set(3, 3, "#ffffff");
    g.addOutline(INK);
    return g;
  }

  if (statId === "beardDensity") {
    // Majestic silver-white sculpted lumberjack beard + mustache with steel highlights
    const hi = "#ffffff";
    const light = "#e2e8f0";
    const mid = "#94a3b8";
    const dark = "#475569";
    // Upper cheeks & mustache
    g.rect(3, 4, 3, 5, light);
    g.rect(12, 4, 3, 5, light);
    g.rect(5, 6, 8, 3, hi);
    g.rect(6, 7, 6, 1, light);
    // Mouth gap
    g.rect(7, 8, 4, 1, "#c2410c");
    // Full beard body with sculpted pixel ridges
    g.rect(3, 9, 12, 3, light);
    g.rect(4, 12, 10, 2, mid);
    g.rect(6, 14, 6, 2, dark);
    g.rect(8, 16, 2, 1, dark);
    // Vertical silver sheen streaks
    g.rect(5, 9, 2, 3, hi);
    g.rect(10, 9, 2, 2, hi);
    g.set(8, 10, mid);
    g.set(8, 13, light);
    // Windproof gleam
    g.set(14, 2, "#fb923c");
    g.set(15, 3, "#ffd60a");
    g.addOutline(INK);
    return g;
  }

  if (statId === "flannelSwag") {
    // Crisp red-and-black buffalo plaid flannel shirt with gold collar buttons
    const red = "#ef4444";
    const darkRed = "#991b1b";
    const blk = "#1c1917";
    const collar = "#ffd60a";
    // Sleeves
    g.rect(2, 5, 3, 6, red);
    g.rect(13, 5, 3, 6, red);
    // Torso plaid grid
    for (let y = 4; y <= 14; y++) {
      for (let x = 5; x <= 12; x++) {
        const gx = Math.floor(x / 2) % 2;
        const gy = Math.floor(y / 2) % 2;
        if (gx === 0 && gy === 0) g.set(x, y, red);
        else if (gx === 1 && gy === 1) g.set(x, y, blk);
        else g.set(x, y, darkRed);
      }
    }
    // Sleeve plaid checkers
    g.rect(2, 7, 2, 2, blk);
    g.rect(14, 7, 2, 2, blk);
    g.rect(3, 9, 2, 2, darkRed);
    g.rect(13, 9, 2, 2, darkRed);
    // Crisp open V collar + gold placket buttons
    g.rect(7, 3, 4, 2, "#f8fafc");
    g.rect(8, 4, 2, 2, "#f6ad55");
    g.set(8, 7, collar);
    g.set(8, 10, collar);
    g.set(8, 13, collar);
    g.addOutline(INK);
    return g;
  }

  // pilsnerTolerance: Foaming golden Czech Pilsner glass mug with handle
  const foamHi = "#ffffff";
  const foam = "#fef3c7";
  const beerHi = "#fde047";
  const beer = "#eab308";
  const beerDark = "#ca8a04";
  const glass = "#cbd5e1";
  // Frothy overflowing foam crown
  g.rect(4, 3, 8, 3, foamHi);
  g.rect(3, 5, 10, 2, foam);
  g.rect(4, 7, 2, 2, foamHi); // foam drip
  // Golden pilsner body
  g.rect(4, 7, 8, 8, beer);
  g.rect(6, 7, 2, 7, beerHi);
  g.rect(10, 7, 2, 8, beerDark);
  // Glass base
  g.rect(3, 14, 10, 2, glass);
  // Mug handle
  g.rect(12, 7, 3, 2, glass);
  g.rect(14, 9, 2, 3, glass);
  g.rect(12, 12, 3, 2, glass);
  // Fizzy lime-gold sparkle
  g.set(14, 3, "#9ef01a");
  g.set(15, 4, "#ffffff");
  g.addOutline(INK);
  return g;
}

/**
 * Builds a 20x20 logical (scale 2 -> 40x40px) pixel-art Rank Emblem corresponding
 * to Pavel's current Vanity Rank Tier (0..6).
 */
export function buildRankEmblemGrid(tier: VanityRankTier): PixelCanvas {
  const g = new PixelCanvas(20, 20, 2);

  // Outer shield/medal palette escalates dramatically with tier
  const palettes: Record<VanityRankTier, { main: string; hi: string; dark: string; gem: string }> =
    {
      0: { main: "#65a30d", hi: "#bef264", dark: "#365314", gem: "#facc15" }, // Rookie
      1: { main: "#f97316", hi: "#fed7aa", dark: "#9a3412", gem: "#ff4d6d" }, // Heartthrob
      2: { main: "#38bdf8", hi: "#e0f2fe", dark: "#0369a1", gem: "#ffd60a" }, // Plaid Influencer
      3: { main: "#ffd60a", hi: "#fef9c3", dark: "#b45309", gem: "#00f5d4" }, // Certified Gigachad
      4: { main: "#e879f9", hi: "#fae8ff", dark: "#86198f", gem: "#ffd60a" }, // Supreme Beard Deity
      5: { main: "#00f5d4", hi: "#ccfbf1", dark: "#0f766e", gem: "#ff4d6d" }, // Planetary Lumberjack
      6: { main: "#ffd60a", hi: "#ffffff", dark: "#dc2626", gem: "#00f5d4" }, // Transcendent Flannel God
    };
  const p = palettes[tier];

  // Wings / laurel flares for tier >= 2
  if (tier >= 2) {
    g.rect(1, 6, 3, 2, p.hi);
    g.rect(2, 8, 3, 2, p.main);
    g.rect(3, 10, 3, 2, p.dark);
    g.rect(16, 6, 3, 2, p.hi);
    g.rect(15, 8, 3, 2, p.main);
    g.rect(14, 10, 3, 2, p.dark);
  }

  // Crown spikes for tier >= 3
  if (tier >= 3) {
    g.rect(5, 2, 2, 3, p.hi);
    g.rect(9, 1, 2, 4, p.hi);
    g.rect(13, 2, 2, 3, p.hi);
    g.rect(5, 4, 10, 2, p.main);
    g.set(9, 2, p.gem);
  }

  // Core octagonal arcade medal / shield
  g.rect(6, 5, 8, 10, p.main);
  g.rect(5, 6, 10, 8, p.main);
  g.rect(7, 15, 6, 2, p.dark);
  g.rect(9, 17, 2, 1, p.dark);
  // Bevel highlight top-left & shadow bottom-right
  g.rect(6, 6, 7, 2, p.hi);
  g.rect(6, 6, 2, 6, p.hi);
  g.rect(12, 8, 2, 6, p.dark);
  g.rect(7, 13, 6, 2, p.dark);

  // Inner dark recessed emblem face + bright pixel star / gem
  g.rect(7, 8, 6, 5, "#0f172a");
  g.rect(9, 9, 2, 3, p.gem);
  g.rect(8, 10, 4, 1, p.gem);
  g.set(9, 9, "#ffffff");

  g.addOutline(INK);
  return g;
}

/**
 * Builds a chunky 16-bit pixel dog tag (standard silver or golden overdrive variant)
 * for crisp integer-snapped Canvas 2D rendering.
 */
export function buildPixelDogTagGrid(gold: boolean, tilted: boolean): PixelCanvas {
  const g = new PixelCanvas(14, 10, 2);
  const rim = gold ? "#ffd60a" : "#e2e8f0";
  const mid = gold ? "#f59e0b" : "#94a3b8";
  const dark = gold ? "#b45309" : "#475569";

  const yOff = tilted ? 1 : 0;
  g.rect(2, 2 + yOff, 10, 6, mid);
  g.rect(3, 1 + yOff, 8, 1, rim);
  g.rect(2, 2 + yOff, 9, 1, rim);
  g.rect(2, 7 + yOff, 10, 1, dark);
  // Chain hole
  g.set(3, 4 + yOff, INK);
  // Ukrainian blue-and-yellow battle stripe on tag
  g.rect(5, 3 + yOff, 5, 2, "#0057b7");
  g.rect(5, 5 + yOff, 5, 2, "#ffd60a");
  // Pixel glint
  g.set(10, 2 + yOff, "#ffffff");
  g.addOutline(INK);
  return g;
}

/**
 * Builds an 18x18 logical (scale 2 -> 36x36px) crisp 16-bit pixel-art Czech Republic
 * flag + live zigzag poll icon for the "Czech Republic Popularity" 48-52% gag gauge.
 */
export function buildCzechPopularityPixelGrid(): PixelCanvas {
  const g = new PixelCanvas(18, 18, 2);
  const white = "#f8fafc";
  const red = "#dc2626";
  const blue = "#1d4ed8";
  const gold = "#ffd60a";

  // Flag frame (14x10 centered)
  g.rect(2, 4, 14, 5, white);
  g.rect(2, 9, 14, 5, red);
  // Blue Czech chevron wedge on left
  g.rect(2, 4, 2, 10, blue);
  g.rect(4, 5, 2, 8, blue);
  g.rect(6, 6, 2, 6, blue);
  g.rect(8, 8, 1, 2, blue);

  // Tiny 50/50 poll needle spark on bottom-right
  g.rect(11, 10, 5, 4, "#0f172a");
  g.set(12, 12, gold);
  g.set(13, 11, "#00f5d4");
  g.set(14, 12, gold);
  g.set(15, 11, "#ff4d6d");

  g.addOutline(INK);
  return g;
}

/**
 * Builds an 18x18 16-bit golden crate/star badge for Beat 3 Arsenal Unlocks.
 */
export function buildArsenalUnlockBadgeGrid(): PixelCanvas {
  const g = new PixelCanvas(18, 18, 2);
  g.rect(3, 4, 12, 10, "#d97706");
  g.rect(4, 5, 10, 2, "#fde047");
  g.rect(4, 11, 10, 2, "#92400e");
  // Golden star emblem
  g.rect(8, 6, 2, 6, "#ffffff");
  g.rect(6, 8, 6, 2, "#ffffff");
  g.set(7, 7, "#ffd60a");
  g.set(10, 7, "#ffd60a");
  g.set(7, 10, "#ffd60a");
  g.set(10, 10, "#ffd60a");
  g.addOutline(INK);
  return g;
}

/**
 * Builds an 18x18 16-bit crimson radar/skull badge for Beat 3 Hostile Intel Unlocks.
 */
export function buildHostileUnlockBadgeGrid(): PixelCanvas {
  const g = new PixelCanvas(18, 18, 2);
  g.rect(4, 3, 10, 11, "#991b1b");
  g.rect(5, 4, 8, 9, "#ef4444");
  // Warning visor eyes
  g.rect(6, 7, 2, 2, "#ffd60a");
  g.rect(10, 7, 2, 2, "#ffd60a");
  g.rect(7, 11, 4, 1, "#0f172a");
  // Alert beacon top
  g.rect(8, 1, 2, 2, "#ffd60a");
  g.addOutline(INK);
  return g;
}

/**
 * Builds a 4-point 90s arcade starburst glint sprite.
 */
export function buildPixelStarburstGrid(color: string): PixelCanvas {
  const g = new PixelCanvas(11, 11, 2);
  // Cross arms
  g.rect(5, 1, 1, 9, color);
  g.rect(1, 5, 9, 1, color);
  // Inner diamond
  g.rect(4, 3, 3, 5, color);
  g.rect(3, 4, 5, 3, color);
  // Hot white center
  g.rect(4, 4, 3, 3, "#ffffff");
  return g;
}

export interface VanityCanvasSprites {
  dogTagSilver: [HTMLCanvasElement, HTMLCanvasElement];
  dogTagGold: [HTMLCanvasElement, HTMLCanvasElement];
  stars: HTMLCanvasElement[];
  explosions: HTMLCanvasElement[];
}

let cachedDataUrls: {
  stats: Record<FakeStatId, string>;
  emblems: Record<VanityRankTier, string>;
  czechPopularity: string;
  arsenalUnlock: string;
  hostileUnlock: string;
} | null = null;

let cachedCanvasSprites: VanityCanvasSprites | null = null;

export function getVanityPixelDataUrls(): {
  stats: Record<FakeStatId, string>;
  emblems: Record<VanityRankTier, string>;
  czechPopularity: string;
  arsenalUnlock: string;
  hostileUnlock: string;
} {
  if (cachedDataUrls) return cachedDataUrls;
  if (typeof document === "undefined") {
    return {
      stats: {
        manlyCharm: "",
        coolness: "",
        instagramFollowers: "",
        beardDensity: "",
        flannelSwag: "",
        pilsnerTolerance: "",
      },
      emblems: { 0: "", 1: "", 2: "", 3: "", 4: "", 5: "", 6: "" },
      czechPopularity: "",
      arsenalUnlock: "",
      hostileUnlock: "",
    };
  }

  const statIds: FakeStatId[] = [
    "manlyCharm",
    "coolness",
    "instagramFollowers",
    "beardDensity",
    "flannelSwag",
    "pilsnerTolerance",
  ];
  const stats = {} as Record<FakeStatId, string>;
  for (const id of statIds) {
    stats[id] = buildFakeStatPixelGrid(id).toCanvas().toDataURL("image/png");
  }

  const emblems = {} as Record<VanityRankTier, string>;
  const tiers: VanityRankTier[] = [0, 1, 2, 3, 4, 5, 6];
  for (const tier of tiers) {
    emblems[tier] = buildRankEmblemGrid(tier).toCanvas().toDataURL("image/png");
  }

  cachedDataUrls = {
    stats,
    emblems,
    czechPopularity: buildCzechPopularityPixelGrid().toCanvas().toDataURL("image/png"),
    arsenalUnlock: buildArsenalUnlockBadgeGrid().toCanvas().toDataURL("image/png"),
    hostileUnlock: buildHostileUnlockBadgeGrid().toCanvas().toDataURL("image/png"),
  };
  return cachedDataUrls;
}

export function getVanityCanvasSprites(): VanityCanvasSprites | null {
  if (typeof document === "undefined") return null;
  if (cachedCanvasSprites) return cachedCanvasSprites;

  cachedCanvasSprites = {
    dogTagSilver: [
      buildPixelDogTagGrid(false, false).toCanvas(),
      buildPixelDogTagGrid(false, true).toCanvas(),
    ],
    dogTagGold: [
      buildPixelDogTagGrid(true, false).toCanvas(),
      buildPixelDogTagGrid(true, true).toCanvas(),
    ],
    stars: ["#ffd60a", "#00f5d4", "#ff4d6d", "#9ef01a", "#c084fc"].map((c) =>
      buildPixelStarburstGrid(c).toCanvas(),
    ),
    explosions: [
      buildPixelExplosionFrame(0),
      buildPixelExplosionFrame(1),
      buildPixelExplosionFrame(2),
      buildPixelExplosionFrame(3),
    ],
  };
  return cachedCanvasSprites;
}
