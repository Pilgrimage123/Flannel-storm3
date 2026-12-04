import * as Phaser from "phaser";
import type { MissionTerrainPreset } from "../missions";
import { RALLY_FLAG_RADIUS, type RallyFlagState } from "../rules";

const INK = "#10140d";

export type TerrainPropKind =
  | "tree"
  | "flowers"
  | "dragon_teeth"
  | "ruin"
  | "church"
  | "sunflower_patch"
  | "tractor"
  | "bunker"
  | "checkpoint"
  | "hay_bales";

export interface TerrainZone {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  cx: number;
  cy: number;
  radius: number;
}

export interface RoadNode {
  x: number;
  y: number;
}

export interface RiverBend {
  x: number;
  y: number;
}

export interface BridgeSpec {
  id: string;
  x: number;
  y: number;
  angle: number;
  width: number;
  length: number;
}

export interface TrenchSpec {
  id: string;
  x: number;
  y: number;
  length: number;
  angle: number;
}

export interface TerrainPropPlacement {
  id: number;
  kind: TerrainPropKind;
  x: number;
  y: number;
  solid: boolean;
  destructible: boolean;
  hp: number;
  targetHeight: number;
  flipX: boolean;
}

export interface DestructibleCratePlacement {
  id: number;
  kind: "munitions" | "washer_cache" | "pilsner_cache";
  x: number;
  y: number;
  hp: number;
}

export interface MudHazardPlacement {
  id: number;
  x: number;
  y: number;
  rx: number;
  ry: number;
}

export interface TerrainBlueprint {
  worldSize: number;
  spawnX: number;
  spawnY: number;
  zones: TerrainZone[];
  ewRoad: RoadNode[];
  nsRoad: RoadNode[];
  river: RiverBend[];
  bridges: BridgeSpec[];
  trenches: TrenchSpec[];
  mudHazards: MudHazardPlacement[];
  props: TerrainPropPlacement[];
  crates: DestructibleCratePlacement[];
  rallyFlags: RallyFlagState[];
}

function makeRng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Pure distance from point (px, py) to line segment (x1, y1)-(x2, y2).
 */
export function distToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const wx = px - x1;
  const wy = py - y1;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(px - x1, py - y1);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - x2, py - y2);
  const b = c1 / c2;
  const bx = x1 + b * vx;
  const by = y1 + b * vy;
  return Math.hypot(px - bx, py - by);
}

export function distToPolyline(
  px: number,
  py: number,
  nodes: readonly { x: number; y: number }[],
): number {
  let best = Infinity;
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i]!;
    const b = nodes[i + 1]!;
    const d = distToSegment(px, py, a.x, a.y, b.x, b.y);
    if (d < best) best = d;
  }
  return best;
}

/**
 * Deterministically generates the full multi-biome battlefield layout for the 3600x3600 world.
 * Guarantees the active Deployment Sector spawn meadow (radius 285px around spawnX, spawnY)
 * and main roads/bridges remain unobstructed so General Pavel never spawns trapped in a wall.
 */
export function generateTerrainBlueprint(
  worldSize = 3600,
  seed = 202611,
  options?: Partial<MissionTerrainPreset>,
): TerrainBlueprint {
  const rnd = makeRng(seed);
  const center = worldSize / 2;
  const spawnX = options?.spawnX ?? center;
  const spawnY = options?.spawnY ?? center;

  const zones: TerrainZone[] = [
    {
      id: "crossroads",
      name: "PAVEL'S FLANNEL CROSSROADS",
      subtitle: "CENTRAL STEPPE MUSTER POINT",
      color: "#ffd60a",
      cx: center,
      cy: center,
      radius: 560,
    },
    {
      id: "sunflower_ridge",
      name: "GOLDEN SUNFLOWER COLLECTIVE",
      subtitle: "NORTHWEST TRACTOR BRIGADE FARMLANDS",
      color: "#facc15",
      cx: 860,
      cy: 860,
      radius: 760,
    },
    {
      id: "siverskyi_ford",
      name: "SIVERSKYI RIVER PONTOON FORD",
      subtitle: "NORTHEAST RIVERBANK & TIMBER CROSSING",
      color: "#38bdf8",
      cx: 2740,
      cy: 900,
      radius: 780,
    },
    {
      id: "bakhmut_line",
      name: "FORTIFIED TRENCH & BUNKER LINE",
      subtitle: "SOUTHWEST ARTILLERY REDOUBT",
      color: "#fb923c",
      cx: 880,
      cy: 2720,
      radius: 760,
    },
    {
      id: "radar_scrapyard",
      name: "COPE-CAGE & RADAR BONEYARD",
      subtitle: "SOUTHEAST CAPTURED ARMOR DEPOT",
      color: "#4ade80",
      cx: 2740,
      cy: 2720,
      radius: 760,
    },
  ];

  // Winding East-West dirt convoy road passing smoothly through the central crossroads
  const ewRoad: RoadNode[] = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = 80 + t * (worldSize - 160);
    // Smooth sine curve that passes near y = center at t = 0.5
    const wave = Math.sin((t - 0.5) * Math.PI * 2) * 210;
    const y = Math.round(center + wave);
    ewRoad.push({ x: Math.round(x), y });
  }

  // Winding North-South country lane intersecting at center
  const nsRoad: RoadNode[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = 80 + t * (worldSize - 160);
    const wave = Math.sin((t - 0.5) * Math.PI * 2) * 190;
    const x = Math.round(center - wave);
    nsRoad.push({ x, y: Math.round(y) });
  }

  // Scenic Siverskyi Creek meandering across the Northeast quadrant (from North edge to East edge)
  const river: RiverBend[] = [
    { x: 2220, y: 60 },
    { x: 2310, y: 380 },
    { x: 2480, y: 680 },
    { x: 2720, y: 940 },
    { x: 2980, y: 1150 },
    { x: 3260, y: 1320 },
    { x: 3540, y: 1460 },
  ];

  // Two sturdy timber pontoon bridges across the river
  const bridges: BridgeSpec[] = [
    {
      id: "bridge_north",
      x: 2480,
      y: 680,
      angle: -0.58,
      width: 124,
      length: 96,
    },
    {
      id: "bridge_east",
      x: 2980,
      y: 1150,
      angle: -0.68,
      width: 124,
      length: 96,
    },
  ];

  // Defensive zig-zag sandbag trenches & wooden duckboard positions
  const trenches: TrenchSpec[] = [
    { id: "trench_sw_1", x: 760, y: 2480, length: 240, angle: -0.35 },
    { id: "trench_sw_2", x: 1080, y: 2820, length: 220, angle: 0.42 },
    { id: "trench_nw_1", x: 1180, y: 1140, length: 190, angle: -0.52 },
    { id: "trench_se_1", x: 2460, y: 2520, length: 230, angle: 0.38 },
    { id: "trench_center_n", x: 1780, y: 1320, length: 180, angle: 0.08 },
    { id: "trench_center_s", x: 1820, y: 2290, length: 180, angle: -0.1 },
  ];

  // Rasputitsa Mud Bogs (slow enemy vehicles/infantry by 45% when slogging through!)
  const mudHazards: MudHazardPlacement[] = [
    { id: 1, x: 1440, y: 1520, rx: 95, ry: 58 },
    { id: 2, x: 2180, y: 1960, rx: 105, ry: 64 },
    { id: 3, x: 1520, y: 2240, rx: 92, ry: 56 },
    { id: 4, x: 2160, y: 1380, rx: 98, ry: 60 },
    { id: 5, x: 920, y: 2260, rx: 112, ry: 68 },
    { id: 6, x: 2560, y: 2220, rx: 104, ry: 62 },
    { id: 7, x: 1180, y: 740, rx: 96, ry: 58 },
  ];

  const props: TerrainPropPlacement[] = [];
  let propId = 1;

  const rallyFlags: RallyFlagState[] = [
    {
      id: "flag_crossroads",
      zoneId: "crossroads",
      name: "CROSSROADS POST",
      x: 1965,
      y: 1615,
      radius: RALLY_FLAG_RADIUS,
      liberated: false,
      progress: 0,
    },
    {
      id: "flag_sunflower",
      zoneId: "sunflower_ridge",
      name: "SUNFLOWER COLLECTIVE",
      x: 940,
      y: 860,
      radius: RALLY_FLAG_RADIUS,
      liberated: false,
      progress: 0,
    },
    {
      id: "flag_ford",
      zoneId: "siverskyi_ford",
      name: "SIVERSKYI FORD",
      x: 2610,
      y: 1020,
      radius: RALLY_FLAG_RADIUS,
      liberated: false,
      progress: 0,
    },
    {
      id: "flag_bakhmut",
      zoneId: "bakhmut_line",
      name: "FORTIFIED TRENCH",
      x: 960,
      y: 2530,
      radius: RALLY_FLAG_RADIUS,
      liberated: false,
      progress: 0,
    },
    {
      id: "flag_radar",
      zoneId: "radar_scrapyard",
      name: "ARMOR BONEYARD",
      x: 2660,
      y: 2480,
      radius: RALLY_FLAG_RADIUS,
      liberated: false,
      progress: 0,
    },
  ];

  const isClearForProp = (x: number, y: number, minPad = 85): boolean => {
    // Keep spawn meadow around (spawnX, spawnY) clear
    if (Math.hypot(x - spawnX, y - spawnY) < 285) return false;
    // Keep off the main roadways so vehicles & player have clean lanes
    if (distToPolyline(x, y, ewRoad) < 62) return false;
    if (distToPolyline(x, y, nsRoad) < 62) return false;
    // Keep out of the creek water channel
    if (distToPolyline(x, y, river) < 82) return false;
    // Keep clear of sector Rally Flagpoles
    for (const fl of rallyFlags) {
      if (Math.hypot(x - fl.x, y - fl.y) < 105) return false;
    }
    // Keep away from trenches
    for (const tr of trenches) {
      if (Math.hypot(x - tr.x, y - tr.y) < tr.length * 0.62) return false;
    }
    // Keep away from existing props
    for (const p of props) {
      if (Math.hypot(x - p.x, y - p.y) < minPad) return false;
    }
    return true;
  };

  const addProp = (
    kind: TerrainPropKind,
    x: number,
    y: number,
    solid: boolean,
    destructible: boolean,
    hp: number,
    targetHeight: number,
  ) => {
    props.push({
      id: propId++,
      kind,
      x: Math.round(x),
      y: Math.round(y),
      solid,
      destructible,
      hp,
      targetHeight,
      flipX: rnd() < 0.5,
    });
  };

  // 1. Curated Landmark Props in Each Biome Sector so every direction feels memorable
  const curatedLandmarks: Array<{
    kind: TerrainPropKind;
    x: number;
    y: number;
    solid: boolean;
    destructible: boolean;
    hp: number;
    h: number;
  }> = [
    // Near Central Crossroads (visible right after deployment!)
    { kind: "checkpoint", x: 1520, y: 1690, solid: true, destructible: true, hp: 55, h: 92 },
    { kind: "tractor", x: 2110, y: 1640, solid: true, destructible: false, hp: 999, h: 108 },
    { kind: "sunflower_patch", x: 1590, y: 1990, solid: false, destructible: false, hp: 0, h: 86 },
    { kind: "hay_bales", x: 2040, y: 2030, solid: true, destructible: true, hp: 45, h: 78 },
    { kind: "bunker", x: 1710, y: 1410, solid: true, destructible: false, hp: 999, h: 116 },

    // Northwest Golden Sunflower Collective
    { kind: "tractor", x: 740, y: 820, solid: true, destructible: false, hp: 999, h: 112 },
    { kind: "tractor", x: 1140, y: 980, solid: true, destructible: false, hp: 999, h: 108 },
    { kind: "church", x: 640, y: 580, solid: true, destructible: false, hp: 999, h: 156 },
    { kind: "hay_bales", x: 920, y: 690, solid: true, destructible: true, hp: 45, h: 80 },
    { kind: "hay_bales", x: 620, y: 1040, solid: true, destructible: true, hp: 45, h: 80 },

    // Northeast Siverskyi River Ford
    { kind: "bunker", x: 2320, y: 780, solid: true, destructible: false, hp: 999, h: 118 },
    { kind: "checkpoint", x: 2630, y: 580, solid: true, destructible: true, hp: 55, h: 92 },
    { kind: "church", x: 3120, y: 640, solid: true, destructible: false, hp: 999, h: 154 },

    // Southwest Fortified Trench Line
    { kind: "bunker", x: 680, y: 2640, solid: true, destructible: false, hp: 999, h: 120 },
    { kind: "bunker", x: 1160, y: 2940, solid: true, destructible: false, hp: 999, h: 118 },
    { kind: "ruin", x: 920, y: 2680, solid: true, destructible: false, hp: 999, h: 134 },
    { kind: "dragon_teeth", x: 790, y: 2340, solid: true, destructible: true, hp: 75, h: 70 },
    { kind: "dragon_teeth", x: 1020, y: 2390, solid: true, destructible: true, hp: 75, h: 70 },

    // Southeast Cope-Cage & Radar Boneyard
    { kind: "ruin", x: 2680, y: 2660, solid: true, destructible: false, hp: 999, h: 136 },
    { kind: "bunker", x: 2940, y: 2820, solid: true, destructible: false, hp: 999, h: 118 },
    { kind: "tractor", x: 2420, y: 2860, solid: true, destructible: false, hp: 999, h: 110 },
    { kind: "checkpoint", x: 2820, y: 2440, solid: true, destructible: true, hp: 55, h: 92 },
  ];

  for (const lm of curatedLandmarks) {
    if (isClearForProp(lm.x, lm.y, 70)) {
      addProp(lm.kind, lm.x, lm.y, lm.solid, lm.destructible, lm.hp, lm.h);
    }
  }

  // 2. Scatter biome-weighted natural & tactical props across the 3600x3600 world
  for (let i = 0; i < 115; i++) {
    const x = 160 + rnd() * (worldSize - 320);
    const y = 160 + rnd() * (worldSize - 320);
    if (!isClearForProp(x, y, 92)) continue;

    const isNW = x < center && y < center;
    const isSW = x < center && y >= center;
    const isSE = x >= center && y >= center;
    const roll = rnd();

    let kind: TerrainPropKind = "tree";
    if (isNW) {
      kind =
        roll < 0.34
          ? "sunflower_patch"
          : roll < 0.56
            ? "hay_bales"
            : roll < 0.78
              ? "tree"
              : roll < 0.9
                ? "flowers"
                : "tractor";
    } else if (isSW) {
      kind =
        roll < 0.3
          ? "dragon_teeth"
          : roll < 0.52
            ? "ruin"
            : roll < 0.72
              ? "bunker"
              : roll < 0.88
                ? "tree"
                : "checkpoint";
    } else if (isSE) {
      kind =
        roll < 0.28
          ? "dragon_teeth"
          : roll < 0.52
            ? "checkpoint"
            : roll < 0.74
              ? "ruin"
              : roll < 0.9
                ? "sunflower_patch"
                : "bunker";
    } else {
      // NE River & Woodland sector
      kind =
        roll < 0.42
          ? "tree"
          : roll < 0.68
            ? "flowers"
            : roll < 0.84
              ? "sunflower_patch"
              : roll < 0.94
                ? "hay_bales"
                : "church";
    }

    const solid =
      kind === "church" ||
      kind === "ruin" ||
      kind === "dragon_teeth" ||
      kind === "tractor" ||
      kind === "bunker" ||
      kind === "checkpoint" ||
      kind === "hay_bales";
    const destructible = kind === "hay_bales" || kind === "checkpoint" || kind === "dragon_teeth";
    const hp =
      kind === "dragon_teeth" ? 80 : kind === "checkpoint" ? 50 : kind === "hay_bales" ? 40 : 999;
    const targetHeight =
      kind === "church"
        ? 152
        : kind === "ruin"
          ? 132
          : kind === "tree"
            ? 132
            : kind === "bunker"
              ? 116
              : kind === "tractor"
                ? 108
                : kind === "checkpoint"
                  ? 90
                  : kind === "sunflower_patch"
                    ? 84
                    : kind === "hay_bales"
                      ? 76
                      : kind === "dragon_teeth"
                        ? 68
                        : 68;

    addProp(kind, x, y, solid, destructible, hp, targetHeight);
  }

  // 2b. Mission-specific extra mud bogs, trenches, sunflower patches, and tactical cover
  const extraMudCount = options?.extraMudCount ?? 0;
  for (let i = 0; i < extraMudCount; i++) {
    for (let attempt = 0; attempt < 24; attempt++) {
      const ang = rnd() * Math.PI * 2;
      const dist = 260 + rnd() * 980;
      const mx = Math.max(
        220,
        Math.min(worldSize - 220, Math.round(spawnX + Math.cos(ang) * dist)),
      );
      const my = Math.max(
        220,
        Math.min(worldSize - 220, Math.round(spawnY + Math.sin(ang) * dist)),
      );
      if (Math.hypot(mx - spawnX, my - spawnY) < 240) continue;
      if (distToPolyline(mx, my, ewRoad) < 75 || distToPolyline(mx, my, nsRoad) < 75) continue;
      if (distToPolyline(mx, my, river) < 100) continue;
      if (rallyFlags.some((fl) => Math.hypot(mx - fl.x, my - fl.y) < 150)) continue;
      if (mudHazards.some((m) => Math.hypot(mx - m.x, my - m.y) < 180)) continue;
      mudHazards.push({
        id: mudHazards.length + 1,
        x: mx,
        y: my,
        rx: 92 + Math.round(rnd() * 24),
        ry: 56 + Math.round(rnd() * 14),
      });
      break;
    }
  }

  const extraTrenchCount = options?.extraTrenchCount ?? 0;
  for (let i = 0; i < extraTrenchCount; i++) {
    for (let attempt = 0; attempt < 24; attempt++) {
      const ang = rnd() * Math.PI * 2;
      const dist = 320 + rnd() * 920;
      const tx = Math.max(
        240,
        Math.min(worldSize - 240, Math.round(spawnX + Math.cos(ang) * dist)),
      );
      const ty = Math.max(
        240,
        Math.min(worldSize - 240, Math.round(spawnY + Math.sin(ang) * dist)),
      );
      if (Math.hypot(tx - spawnX, ty - spawnY) < 290) continue;
      if (distToPolyline(tx, ty, ewRoad) < 95 || distToPolyline(tx, ty, nsRoad) < 95) continue;
      if (distToPolyline(tx, ty, river) < 120) continue;
      if (rallyFlags.some((fl) => Math.hypot(tx - fl.x, ty - fl.y) < 180)) continue;
      if (trenches.some((tr) => Math.hypot(tx - tr.x, ty - tr.y) < 240)) continue;
      trenches.push({
        id: `trench_mission_${i + 1}`,
        x: tx,
        y: ty,
        length: 190 + Math.round(rnd() * 45),
        angle: (rnd() - 0.5) * 1.1,
      });
      break;
    }
  }

  const extraSunflowerCount = options?.extraSunflowerCount ?? 0;
  for (let i = 0; i < extraSunflowerCount; i++) {
    for (let attempt = 0; attempt < 24; attempt++) {
      const ang = rnd() * Math.PI * 2;
      const dist = 320 + rnd() * 640;
      const sx = Math.max(180, Math.min(worldSize - 180, spawnX + Math.cos(ang) * dist));
      const sy = Math.max(180, Math.min(worldSize - 180, spawnY + Math.sin(ang) * dist));
      if (!isClearForProp(sx, sy, 82)) continue;
      addProp("sunflower_patch", sx, sy, false, false, 0, 86);
      break;
    }
  }

  const extraCoverCount = options?.extraCoverCount ?? 0;
  for (let i = 0; i < extraCoverCount; i++) {
    for (let attempt = 0; attempt < 24; attempt++) {
      const ang = rnd() * Math.PI * 2;
      const dist = 320 + rnd() * 730;
      const cx = Math.max(180, Math.min(worldSize - 180, spawnX + Math.cos(ang) * dist));
      const cy = Math.max(180, Math.min(worldSize - 180, spawnY + Math.sin(ang) * dist));
      if (!isClearForProp(cx, cy, 88)) continue;
      const coverKind: TerrainPropKind = rnd() < 0.6 ? "dragon_teeth" : "checkpoint";
      const hp = coverKind === "dragon_teeth" ? 80 : 50;
      const h = coverKind === "dragon_teeth" ? 68 : 90;
      addProp(coverKind, cx, cy, true, true, hp, h);
      break;
    }
  }

  // 3. Interactive Destructible Supply & Munitions Caches (shoot or blast to trigger explosive chain reactions + XP/Pilsner!)
  const crates: DestructibleCratePlacement[] = [];
  const crateCoords: Array<[number, number, DestructibleCratePlacement["kind"]]> = [
    [1620, 1660, "munitions"],
    [1980, 1710, "pilsner_cache"],
    [1670, 1980, "washer_cache"],
    [2010, 1950, "munitions"],
    [1360, 1420, "munitions"],
    [2240, 1440, "pilsner_cache"],
    [1340, 2180, "washer_cache"],
    [2280, 2190, "munitions"],
    [880, 920, "pilsner_cache"],
    [1080, 1280, "munitions"],
    [2440, 840, "munitions"],
    [2760, 1260, "pilsner_cache"],
    [860, 2540, "munitions"],
    [1180, 2760, "washer_cache"],
    [2580, 2580, "munitions"],
    [2880, 2740, "pilsner_cache"],
  ];

  let crateId = 1;
  for (const [cx, cy, ckind] of crateCoords) {
    if (Math.hypot(cx - spawnX, cy - spawnY) < 120) continue;
    crates.push({
      id: crateId++,
      kind: ckind,
      x: cx,
      y: cy,
      hp: ckind === "munitions" ? 28 : 34,
    });
  }

  const extraCrateCount = options?.extraCrateCount ?? 0;
  const extraCrateKind = options?.extraCrateKind;
  if (extraCrateCount > 0 && extraCrateKind) {
    for (let i = 0; i < extraCrateCount; i++) {
      for (let attempt = 0; attempt < 24; attempt++) {
        const ang = rnd() * Math.PI * 2;
        const dist = 190 + rnd() * 490;
        const kx = Math.max(
          180,
          Math.min(worldSize - 180, Math.round(spawnX + Math.cos(ang) * dist)),
        );
        const ky = Math.max(
          180,
          Math.min(worldSize - 180, Math.round(spawnY + Math.sin(ang) * dist)),
        );
        if (distToPolyline(kx, ky, ewRoad) < 60 || distToPolyline(kx, ky, nsRoad) < 60) continue;
        if (distToPolyline(kx, ky, river) < 90) continue;
        if (props.some((p) => Math.hypot(kx - p.x, ky - p.y) < 68)) continue;
        if (crates.some((c) => Math.hypot(kx - c.x, ky - c.y) < 110)) continue;
        crates.push({
          id: crateId++,
          kind: extraCrateKind,
          x: kx,
          y: ky,
          hp: extraCrateKind === "munitions" ? 28 : 34,
        });
        break;
      }
    }
  }

  return {
    worldSize,
    spawnX,
    spawnY,
    zones,
    ewRoad,
    nsRoad,
    river,
    bridges,
    trenches,
    mudHazards,
    props,
    crates,
    rallyFlags,
  };
}

/**
 * Pure helper to determine which named tactical sector a position (x, y) belongs to.
 */
export function resolveActiveZone(
  x: number,
  y: number,
  zones: readonly TerrainZone[],
): TerrainZone | null {
  let best: TerrainZone | null = null;
  let bestDist = Infinity;
  for (const z of zones) {
    const d = Math.hypot(x - z.cx, y - z.cy);
    if (d <= z.radius && d < bestDist) {
      best = z;
      bestDist = d;
    }
  }
  return best;
}

/**
 * Pure helper checking if a coordinate (x, y) lies inside a Rasputitsa mud bog hazard.
 */
export function isInsideMudBog(
  x: number,
  y: number,
  mudHazards: readonly MudHazardPlacement[],
): boolean {
  for (let i = 0; i < mudHazards.length; i++) {
    const m = mudHazards[i]!;
    const dx = (x - m.x) / m.rx;
    const dy = (y - m.y) / m.ry;
    if (dx * dx + dy * dy <= 1.0) return true;
  }
  return false;
}

/**
 * Helper to draw pixel-art textures for the new landmark props & interactive caches.
 */
function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function pxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  s = 2,
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x) * s, Math.round(y) * s, Math.round(w) * s, Math.round(h) * s);
}

function pxBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline: string | null = INK,
  s = 2,
) {
  if (outline) {
    pxRect(ctx, x, y, w, h, outline, s);
    if (w > 2 && h > 2) pxRect(ctx, x + 1, y + 1, w - 2, h - 2, fill, s);
  } else {
    pxRect(ctx, x, y, w, h, fill, s);
  }
}

function pxEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
  outline: string | null = INK,
  s = 2,
) {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const irx = Math.max(1, Math.round(rx));
  const iry = Math.max(1, Math.round(ry));
  if (outline) {
    for (let dy = -iry - 1; dy <= iry + 1; dy++) {
      for (let dx = -irx - 1; dx <= irx + 1; dx++) {
        const n = (dx * dx) / ((irx + 0.8) * (irx + 0.8)) + (dy * dy) / ((iry + 0.8) * (iry + 0.8));
        if (n <= 1) pxRect(ctx, icx + dx, icy + dy, 1, 1, outline, s);
      }
    }
  }
  for (let dy = -iry; dy <= iry; dy++) {
    for (let dx = -irx; dx <= irx; dx++) {
      const n = (dx * dx) / (irx * irx) + (dy * dy) / (iry * iry);
      if (n <= 1) pxRect(ctx, icx + dx, icy + dy, 1, 1, fill, s);
    }
  }
}

/**
 * 1. Ukrainian Blue & Yellow Farm Tractor (`tractor`) — Iconic Tractor Brigade landmark!
 */
function buildTractorPropTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(136, 112);
  // Ground shadow
  pxEllipse(ctx, 34, 48, 28, 7, "rgba(10, 14, 8, 0.45)", null);

  // Rear oversized mud tire
  pxEllipse(ctx, 20, 39, 11, 11, "#18181b", INK);
  pxEllipse(ctx, 20, 39, 6, 6, "#facc15", INK);
  pxRect(ctx, 19, 38, 2, 2, "#475569");

  // Front steerable tire
  pxEllipse(ctx, 49, 43, 7, 7, "#18181b", INK);
  pxEllipse(ctx, 49, 43, 3, 3, "#facc15", INK);

  // Tractor chassis & engine hood (Ukrainian sky-blue & golden-yellow)
  pxBox(ctx, 14, 22, 40, 14, "#0284c7", INK);
  pxRect(ctx, 15, 23, 38, 4, "#38bdf8"); // hood highlight
  pxRect(ctx, 15, 29, 38, 3, "#facc15"); // yellow racing stripe
  // Radiator grille & headlights
  pxBox(ctx, 51, 23, 4, 11, "#334155", INK);
  pxRect(ctx, 54, 25, 2, 3, "#fef08a");

  // Tall glass cab
  pxBox(ctx, 13, 8, 20, 16, "#0369a1", INK);
  pxBox(ctx, 15, 10, 16, 9, "#7dd3fc", INK);
  pxRect(ctx, 16, 11, 5, 3, "#e0f2fe"); // sun glint
  // Tractor roof cap
  pxBox(ctx, 11, 6, 24, 4, "#facc15", INK);

  // Exhaust stack with towing chain on rear hitch
  pxBox(ctx, 38, 11, 3, 12, "#334155", INK);
  pxRect(ctx, 5, 36, 9, 3, "#94a3b8");

  return c;
}

/**
 * 2. Golden Ukrainian Sunflower Patch (`sunflower_patch`)
 */
function buildSunflowerPatchTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(124, 96);
  pxEllipse(ctx, 31, 39, 25, 8, "rgba(18, 26, 12, 0.35)", null);

  // Lush deep green foliage bed
  const leaves: Array<[number, number, number]> = [
    [16, 32, 7],
    [28, 35, 9],
    [42, 33, 8],
    [22, 26, 8],
    [36, 25, 9],
    [47, 28, 7],
  ];
  for (const [lx, ly, r] of leaves) {
    pxEllipse(ctx, lx, ly, r, r - 2, "#2d4c1e", INK);
    pxEllipse(ctx, lx - 1, ly - 1, r - 2, r - 3, "#4d7c2b", null);
  }

  // Tall vibrant golden-yellow sunflower blooms facing the sun
  const blooms: Array<[number, number, number]> = [
    [15, 22, 5],
    [26, 16, 6],
    [39, 18, 6],
    [48, 23, 5],
    [22, 29, 5],
    [34, 28, 6],
  ];
  for (const [bx, by, br] of blooms) {
    // Stems
    pxRect(ctx, bx - 1, by + 2, 2, 11, "#1e3a12");
    // Golden petal corona
    pxEllipse(ctx, bx, by, br, br, "#facc15", INK);
    pxEllipse(ctx, bx, by, br - 1, br - 1, "#fde047", null);
    // Dark brown seed disk center
    pxEllipse(ctx, bx, by, Math.max(2, br - 3), Math.max(2, br - 3), "#451a03", null);
    pxRect(ctx, bx, by, 1, 1, "#92400e");
  }

  return c;
}

/**
 * 3. Timber & Sandbag Artillery Dugout Bunker (`bunker`)
 */
function buildBunkerPropTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(148, 118);
  pxEllipse(ctx, 37, 49, 32, 8, "rgba(10, 14, 8, 0.48)", null);

  // Earthwork camouflage mound roof
  pxEllipse(ctx, 37, 26, 28, 14, "#3f4f26", INK);
  pxEllipse(ctx, 37, 24, 23, 10, "#536832", null);

  // Pine log support wall & dark firing embrasure slit
  pxBox(ctx, 13, 25, 48, 18, "#78350f", INK);
  pxRect(ctx, 15, 27, 44, 2, "#92400e");
  pxRect(ctx, 15, 31, 44, 2, "#92400e");
  pxBox(ctx, 23, 29, 28, 6, "#090d08", INK);
  // Binocular / periscope glint inside slit
  pxRect(ctx, 34, 31, 3, 2, "#38bdf8");
  pxRect(ctx, 41, 31, 3, 2, "#38bdf8");

  // Stacked sandbag breastwork apron around the front base
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 5; col++) {
      const sx = 11 + col * 10 + (row % 2) * 3;
      const sy = 39 + row * 5;
      pxBox(ctx, sx, sy, 10, 5, "#bca371", INK);
      pxRect(ctx, sx + 1, sy + 1, 8, 1, "#d6c194");
    }
  }

  // Camo netting & radio whip antenna on top
  pxRect(ctx, 52, 6, 1, 18, "#334155");
  pxRect(ctx, 51, 5, 3, 2, "#ef4444");

  return c;
}

/**
 * 4. Improvised Checkpoint Barricade (`checkpoint`) — Tire stack, hedgehog, & warning sign
 */
function buildCheckpointPropTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(128, 96);
  pxEllipse(ctx, 32, 40, 26, 6, "rgba(10, 14, 8, 0.42)", null);

  // Stacked black rubber truck tires on left & right
  for (let stack = 0; stack < 2; stack++) {
    const tx = stack === 0 ? 15 : 47;
    for (let tier = 0; tier < 3; tier++) {
      pxBox(ctx, tx - 6, 33 - tier * 5, 13, 5, "#1e293b", INK);
      pxRect(ctx, tx - 4, 34 - tier * 5, 9, 1, "#475569");
    }
  }

  // Red-and-white striped wooden barrier gate bar
  pxBox(ctx, 12, 23, 40, 5, "#f8fafc", INK);
  for (let sx = 14; sx < 48; sx += 8) {
    pxRect(ctx, sx, 24, 4, 3, "#dc2626");
  }

  // Steel Czech Hedgehog anti-tank cross in center foreground
  pxRect(ctx, 29, 26, 3, 14, "#334155");
  pxRect(ctx, 24, 31, 13, 3, "#475569");
  pxRect(ctx, 26, 28, 9, 3, "#64748b");

  // Yellow/Red Mine warning triangle sign
  pxBox(ctx, 35, 13, 11, 9, "#facc15", "#dc2626");
  pxRect(ctx, 40, 15, 2, 5, "#18181b");

  return c;
}

/**
 * 5. Rolled Golden Steppe Hay Bales (`hay_bales`)
 */
function buildHayBalesPropTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(116, 88);
  pxEllipse(ctx, 29, 36, 24, 6, "rgba(10, 14, 8, 0.4)", null);

  const drawBale = (cx: number, cy: number, r: number) => {
    pxBox(ctx, cx - r, cy - r + 2, r * 2 + 2, r * 2 - 2, "#d97706", INK);
    pxEllipse(ctx, cx, cy, r, r, "#f59e0b", INK);
    pxEllipse(ctx, cx, cy, r - 2, r - 2, "#fbbf24", null);
    // Spiral hay swirl
    pxEllipse(ctx, cx, cy, 3, 3, "#b45309", null);
    pxRect(ctx, cx - r + 2, cy - r + 3, r * 2 - 2, 2, "#fde047");
  };

  drawBale(19, 28, 9);
  drawBale(38, 29, 9);
  drawBale(29, 18, 8);

  return c;
}

/**
 * 6. Interactive Supply & Munitions Cache (`supply_crate_munitions`, `supply_crate_pilsner`, `supply_crate_washer`)
 */
function buildInteractiveCrateTexture(
  kind: "munitions" | "washer_cache" | "pilsner_cache",
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(76, 68);
  pxEllipse(ctx, 19, 29, 15, 4, "rgba(10, 14, 8, 0.48)", null);

  if (kind === "munitions") {
    // Olive military ammo crate with brass corner brackets, TNT stencil & red volatile fuel drum
    pxBox(ctx, 4, 12, 24, 17, "#3f4f2e", INK);
    pxRect(ctx, 5, 13, 22, 3, "#657d47"); // lid bevel
    pxRect(ctx, 5, 17, 22, 1, "#27331c"); // lid seam
    // Brass corner reinforcements
    pxRect(ctx, 5, 13, 2, 2, "#facc15");
    pxRect(ctx, 25, 13, 2, 2, "#facc15");
    pxRect(ctx, 5, 26, 2, 2, "#facc15");
    pxRect(ctx, 25, 26, 2, 2, "#facc15");
    // Red hazard band + 155MM shell tips peeking out
    pxRect(ctx, 5, 20, 22, 4, "#dc2626");
    pxRect(ctx, 10, 21, 12, 2, "#fef08a");
    // Volatile red fuel drum beside crate
    pxBox(ctx, 24, 6, 11, 22, "#b91c1c", INK);
    pxRect(ctx, 25, 7, 3, 20, "#ef4444"); // cylindrical highlight
    pxRect(ctx, 25, 13, 9, 4, "#facc15");
    pxRect(ctx, 28, 14, 3, 2, "#18181b");
  } else if (kind === "pilsner_cache") {
    // Czech Golden Pilsner wooden brewer's crate + upright foamy oak keg
    pxBox(ctx, 5, 14, 27, 15, "#78350f", INK);
    pxRect(ctx, 6, 15, 25, 3, "#b45309");
    pxRect(ctx, 6, 21, 25, 2, "#451a03");
    // Golden bottles inside crate
    pxRect(ctx, 8, 11, 3, 4, "#f59e0b");
    pxRect(ctx, 12, 11, 3, 4, "#f59e0b");
    // Standing Pilsner oak keg with brass hoops & white foam crown
    pxBox(ctx, 16, 6, 14, 21, "#b45309", INK);
    pxRect(ctx, 17, 7, 4, 19, "#d97706");
    pxRect(ctx, 16, 10, 14, 2, "#ffd60a");
    pxRect(ctx, 16, 21, 14, 2, "#ffd60a");
    pxEllipse(ctx, 23, 6, 6, 2, "#ffffff", INK);
    pxRect(ctx, 21, 15, 4, 3, "#fef08a");
  } else {
    // Booby-trapped Indesit Washing Machine Loot Cache with C4 brick & glowing cyan detonator
    pxBox(ctx, 7, 5, 23, 24, "#f8fafc", INK);
    pxRect(ctx, 8, 6, 21, 5, "#e2e8f0");
    pxRect(ctx, 8, 11, 21, 1, "#94a3b8");
    pxRect(ctx, 10, 8, 5, 2, "#00f5d4");
    pxRect(ctx, 23, 8, 3, 2, "#ef4444");
    // Glass porthole drum
    pxEllipse(ctx, 18, 19, 7, 7, "#334155", INK);
    pxEllipse(ctx, 18, 19, 5, 5, "#0284c7", null);
    pxRect(ctx, 16, 17, 3, 2, "#e0f2fe");
    // Strapped red/cyan C4 charge pack on side
    pxBox(ctx, 25, 14, 7, 10, "#dc2626", INK);
    pxRect(ctx, 27, 16, 3, 2, "#00f5d4");
  }

  return c;
}

function buildRallyFlagTexture(liberated: boolean, waveFrame: 0 | 1): HTMLCanvasElement {
  // Anchor center at (36, 118) cleanly on 96x132 canvas (logical 48x66 at 2px pixel scale)
  const [c, ctx] = makeCanvas(96, 132);
  pxEllipse(ctx, 18, 59, 15, 4, "rgba(10, 14, 8, 0.48)", null);

  if (liberated) {
    // Fortified two-tier sandbag & timber redoubt pedestal at flagpole base
    pxBox(ctx, 7, 55, 22, 5, "#bca371", INK);
    pxRect(ctx, 9, 56, 18, 1, "#d6c194");
    pxBox(ctx, 10, 51, 16, 5, "#a38b59", INK);
    pxRect(ctx, 12, 52, 12, 1, "#d6c194");
    // Small golden sunflower sprout beside the sandbag base!
    pxEllipse(ctx, 27, 54, 3, 3, "#facc15", INK);
    pxRect(ctx, 27, 54, 1, 1, "#451a03");

    // Tall timber & brass-ringed flagpole + golden Ukrainian Tryzub trident finial
    pxBox(ctx, 16, 10, 4, 43, "#78350f", INK);
    pxRect(ctx, 17, 11, 1, 41, "#d97706");
    pxBox(ctx, 14, 3, 8, 7, "#ffd60a", INK);
    pxRect(ctx, 15, 4, 1, 4, "#fef08a");
    pxRect(ctx, 17, 3, 2, 6, "#fef08a");
    pxRect(ctx, 20, 4, 1, 4, "#fef08a");

    // Fluttering Ukrainian Blue & Golden Yellow Flag (2-frame wave with cloth shading)
    for (let col = 0; col < 25; col++) {
      const wave =
        waveFrame === 0
          ? Math.round(Math.sin(col * 0.34) * 1.7)
          : Math.round(Math.sin(col * 0.34 + Math.PI * 0.85) * 1.7);
      const yTop = 12 + wave;
      const x = 19 + col;
      // Black pixel border top & bottom + right edge
      pxRect(ctx, x, yTop - 1, 1, 1, INK);
      pxRect(ctx, x, yTop + 14, 1, 1, INK);
      if (col === 24) pxRect(ctx, x + 1, yTop, 1, 14, INK);
      // Sky/Cobalt Ukrainian Blue upper half + Golden Steppe Yellow lower half
      const foldHigh = (col + waveFrame * 3) % 7 === 2;
      const foldShade = (col + waveFrame * 3) % 7 === 5;
      pxRect(ctx, x, yTop, 1, 7, foldHigh ? "#2582f2" : foldShade ? "#004494" : "#0057b7");
      pxRect(ctx, x, yTop + 7, 1, 7, foldHigh ? "#fef08a" : foldShade ? "#eab308" : "#ffd60a");
    }
  } else {
    // Occupied concrete bunker block + iron mast + crimson spear finial
    pxBox(ctx, 9, 55, 18, 5, "#334155", INK);
    pxRect(ctx, 11, 56, 14, 1, "#64748b");
    pxBox(ctx, 11, 51, 14, 4, "#1e293b", INK);
    pxBox(ctx, 16, 10, 4, 42, "#475569", INK);
    pxRect(ctx, 17, 11, 1, 40, "#94a3b8");
    pxBox(ctx, 15, 5, 6, 5, "#991b1b", INK);
    pxRect(ctx, 17, 6, 2, 3, "#ef4444");

    // Fluttering Russian white-blue-red horizontal tricolor banner (2-frame wave)
    for (let col = 0; col < 24; col++) {
      const wave =
        waveFrame === 0
          ? Math.round(Math.sin(col * 0.34) * 1.6)
          : Math.round(Math.sin(col * 0.34 + Math.PI * 0.85) * 1.6);
      const yTop = 12 + wave;
      const x = 19 + col;
      const cutH = 15;
      pxRect(ctx, x, yTop - 1, 1, 1, INK);
      pxRect(ctx, x, yTop + cutH, 1, 1, INK);
      if (col === 23) pxRect(ctx, x + 1, yTop, 1, cutH, INK);
      const foldHigh = (col + waveFrame * 3) % 7 === 2;
      const foldShade = (col + waveFrame * 3) % 7 === 5;
      // Top stripe: crisp white
      pxRect(ctx, x, yTop, 1, 5, foldHigh ? "#ffffff" : foldShade ? "#cbd5e1" : "#f1f5f9");
      // Middle stripe: Russian blue
      pxRect(ctx, x, yTop + 5, 1, 5, foldHigh ? "#3b82f6" : foldShade ? "#1e3a8a" : "#1d4ed8");
      // Bottom stripe: crimson red
      pxRect(ctx, x, yTop + 10, 1, 5, foldHigh ? "#f87171" : foldShade ? "#991b1b" : "#dc2626");
    }
  }

  return c;
}

export function installTerrainTextures(textures: Phaser.Textures.TextureManager) {
  const register = (key: string, canvas: HTMLCanvasElement) => {
    if (textures.exists(key)) textures.remove(key);
    textures.addCanvas(key, canvas);
  };

  if (!textures.exists("tractor")) {
    register("tractor", buildTractorPropTexture());
  }
  if (!textures.exists("sunflower_patch")) {
    register("sunflower_patch", buildSunflowerPatchTexture());
  }
  if (!textures.exists("bunker")) {
    register("bunker", buildBunkerPropTexture());
  }
  if (!textures.exists("checkpoint")) {
    register("checkpoint", buildCheckpointPropTexture());
  }
  if (!textures.exists("hay_bales")) {
    register("hay_bales", buildHayBalesPropTexture());
  }
  if (!textures.exists("supply_crate_munitions")) {
    register("supply_crate_munitions", buildInteractiveCrateTexture("munitions"));
  }
  if (!textures.exists("supply_crate_pilsner_cache")) {
    register("supply_crate_pilsner_cache", buildInteractiveCrateTexture("pilsner_cache"));
  }
  if (!textures.exists("supply_crate_washer_cache")) {
    register("supply_crate_washer_cache", buildInteractiveCrateTexture("washer_cache"));
  }
  if (!textures.exists("flag_ua_0")) {
    register("flag_ua_0", buildRallyFlagTexture(true, 0));
  }
  if (!textures.exists("flag_ua_1")) {
    register("flag_ua_1", buildRallyFlagTexture(true, 1));
  }
  if (!textures.exists("flag_enemy_0")) {
    register("flag_enemy_0", buildRallyFlagTexture(false, 0));
  }
  if (!textures.exists("flag_enemy_1")) {
    register("flag_enemy_1", buildRallyFlagTexture(false, 1));
  }
}

/**
 * Renders the rich static battlefield terrain layer (winding convoy dirt roads,
 * tank tracks, wooden crossroad signposts, Siverskyi creek channel & bridges,
 * sandbag trenches, and Rasputitsa mud bogs) onto a Phaser Graphics object at depth -25.
 */
export function renderStaticTerrainArt(
  gfx: Phaser.GameObjects.Graphics,
  animatedWaterGfx: Phaser.GameObjects.Graphics,
  bp: TerrainBlueprint,
) {
  gfx.clear();
  animatedWaterGfx.clear();

  // 1. Subtle Biome Ground Tinting Underlays
  // Northwest Golden Sunflower Farmland warm golden-olive sheen
  gfx.fillStyle(0x8a7930, 0.14);
  gfx.fillCircle(860, 860, 740);
  // Plowed crop rows in NW farmland
  gfx.fillStyle(0x3a4820, 0.18);
  for (let ry = 260; ry <= 1420; ry += 36) {
    gfx.fillRect(220, ry, 1180, 12);
  }

  // Southwest Fortified Trench Sector scorched earth tint
  gfx.fillStyle(0x3b2f20, 0.22);
  gfx.fillCircle(880, 2720, 720);

  // Southeast Radar & Armor Boneyard gravel pad
  gfx.fillStyle(0x333c38, 0.2);
  gfx.fillCircle(2740, 2720, 700);

  // Central Crossroads cobbled muster circle & pixel directional signpost
  const cx = bp.worldSize / 2;
  const cy = bp.worldSize / 2;
  gfx.fillStyle(0x6e5d3e, 0.26);
  gfx.fillCircle(cx, cy, 170);
  gfx.lineStyle(3, 0x8c7853, 0.32);
  gfx.strokeCircle(cx, cy, 166);

  // Subtle tactical earthwork circles under each Rally Flag Stronghold
  for (const rf of bp.rallyFlags) {
    gfx.fillStyle(0x5c4d32, 0.24);
    gfx.fillCircle(rf.x, rf.y, 44);
    gfx.lineStyle(2, 0x8c7853, 0.35);
    gfx.strokeCircle(rf.x, rf.y, 44);
  }

  // 2. Organic Multi-Lobed Rasputitsa Mud Bogs (dark glossy bog clusters with water sheen & reed tufts)
  for (const mud of bp.mudHazards) {
    // Outer damp earth halo (3 overlapping lobes so it looks natural, never a single bullseye oval!)
    gfx.fillStyle(0x2e2315, 0.48);
    gfx.fillEllipse(mud.x - mud.rx * 0.22, mud.y + mud.ry * 0.1, mud.rx * 1.45, mud.ry * 1.35);
    gfx.fillEllipse(mud.x + mud.rx * 0.25, mud.y - mud.ry * 0.12, mud.rx * 1.35, mud.ry * 1.25);
    gfx.fillEllipse(mud.x, mud.y, mud.rx * 1.75, mud.ry * 1.55);

    // Deep churned chocolate mud core
    gfx.fillStyle(0x3d2d1b, 0.78);
    gfx.fillEllipse(mud.x - mud.rx * 0.18, mud.y + mud.ry * 0.08, mud.rx * 1.15, mud.ry * 1.05);
    gfx.fillEllipse(mud.x + mud.rx * 0.2, mud.y - mud.ry * 0.1, mud.rx * 1.1, mud.ry * 0.98);

    // Standing rainwater puddle pockets inside the bog
    gfx.fillStyle(0x1e3a4c, 0.55);
    gfx.fillEllipse(mud.x - mud.rx * 0.24, mud.y - mud.ry * 0.06, mud.rx * 0.52, mud.ry * 0.36);
    gfx.fillEllipse(mud.x + mud.rx * 0.22, mud.y + mud.ry * 0.15, mud.rx * 0.42, mud.ry * 0.28);
    // Sky reflection glint on puddle
    gfx.fillStyle(0x7dd3fc, 0.28);
    gfx.fillEllipse(mud.x - mud.rx * 0.28, mud.y - mud.ry * 0.1, mud.rx * 0.22, mud.ry * 0.14);

    // Churned tank-tread ruts cutting through the mud bog
    gfx.fillStyle(0x1c140b, 0.65);
    for (let s = -3; s <= 3; s++) {
      gfx.fillRect(mud.x + s * 16 - 4, mud.y - 10 + s * 2, 10, 4);
      gfx.fillRect(mud.x + s * 16 - 2, mud.y + 8 + s * 2, 10, 4);
    }

    // Marsh grass & reed tufts along the bog perimeter
    gfx.fillStyle(0x3f5e2a, 0.85);
    for (let k = 0; k < 7; k++) {
      const ang = (k / 7) * Math.PI * 2 + mud.id;
      const gx = mud.x + Math.cos(ang) * (mud.rx * 0.78);
      const gy = mud.y + Math.sin(ang) * (mud.ry * 0.72);
      gfx.fillRect(gx - 2, gy - 6, 3, 7);
      gfx.fillRect(gx + 2, gy - 5, 2, 6);
    }
  }

  // 3. Winding Dirt Convoy Roads (East-West & North-South) with dual tank-tread ruts & shoulder pebbles
  const drawRoadPolyline = (nodes: RoadNode[], width: number) => {
    // Outer grassy-muddy shoulder
    gfx.lineStyle(width + 18, 0x453823, 0.46);
    gfx.beginPath();
    gfx.moveTo(nodes[0]!.x, nodes[0]!.y);
    for (let i = 1; i < nodes.length; i++) {
      gfx.lineTo(nodes[i]!.x, nodes[i]!.y);
    }
    gfx.strokePath();

    // Main packed dirt roadbed
    gfx.lineStyle(width, 0x6b5839, 0.72);
    gfx.beginPath();
    gfx.moveTo(nodes[0]!.x, nodes[0]!.y);
    for (let i = 1; i < nodes.length; i++) {
      gfx.lineTo(nodes[i]!.x, nodes[i]!.y);
    }
    gfx.strokePath();

    // Center lighter gravel crown
    gfx.lineStyle(Math.max(10, width * 0.26), 0x85704b, 0.52);
    gfx.beginPath();
    gfx.moveTo(nodes[0]!.x, nodes[0]!.y);
    for (let i = 1; i < nodes.length; i++) {
      gfx.lineTo(nodes[i]!.x, nodes[i]!.y);
    }
    gfx.strokePath();

    // Dashed tank-tread tire marks & roadside gravel stones along every segment
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i]!;
      const b = nodes[i + 1]!;
      const segLen = Math.hypot(b.x - a.x, b.y - a.y);
      const ux = (b.x - a.x) / segLen;
      const uy = (b.y - a.y) / segLen;
      const nx = -uy;
      const ny = ux;
      const trackOffset = width * 0.28;

      for (let d = 8; d < segLen - 8; d += 18) {
        const px = a.x + ux * d;
        const py = a.y + uy * d;
        // Left & right tread ruts
        gfx.fillStyle(0x3b2f1d, 0.52);
        gfx.fillRect(px + nx * trackOffset - 3, py + ny * trackOffset - 3, 6, 4);
        gfx.fillRect(px - nx * trackOffset - 3, py - ny * trackOffset - 3, 6, 4);
      }
    }
  };

  drawRoadPolyline(bp.ewRoad, 64);
  drawRoadPolyline(bp.nsRoad, 56);

  // Wooden Crossroads Fingerpost Sign right near the central junction (non-blocking ground landmark)
  const signX = cx + 66;
  const signY = cy - 58;
  gfx.fillStyle(0x0a0e08, 0.42);
  gfx.fillEllipse(signX + 2, signY + 2, 22, 8);
  gfx.fillStyle(0x451a03, 1);
  gfx.fillRect(signX - 3, signY - 30, 6, 32);
  // Top sign plank pointing NW ("SUNFLOWERS") & bottom plank pointing NE ("RIVER FORD")
  gfx.fillStyle(0xd97706, 1);
  gfx.fillRect(signX - 24, signY - 28, 24, 7);
  gfx.fillStyle(0x0284c7, 1);
  gfx.fillRect(signX + 1, signY - 20, 24, 7);
  gfx.fillStyle(0xfacc15, 1);
  gfx.fillRect(signX - 22, signY - 26, 18, 3);

  // 4. Siverskyi River Creek Channel (Northeast Quadrant)
  // Muddy/reedy riverbanks
  gfx.lineStyle(112, 0x3d4c28, 0.65);
  gfx.beginPath();
  gfx.moveTo(bp.river[0]!.x, bp.river[0]!.y);
  for (let i = 1; i < bp.river.length; i++) {
    gfx.lineTo(bp.river[i]!.x, bp.river[i]!.y);
  }
  gfx.strokePath();

  // Sandy bank rim
  gfx.lineStyle(88, 0x7c6d46, 0.75);
  gfx.beginPath();
  gfx.moveTo(bp.river[0]!.x, bp.river[0]!.y);
  for (let i = 1; i < bp.river.length; i++) {
    gfx.lineTo(bp.river[i]!.x, bp.river[i]!.y);
  }
  gfx.strokePath();

  // Deep river water channel
  gfx.lineStyle(68, 0x0c4a6e, 0.92);
  gfx.beginPath();
  gfx.moveTo(bp.river[0]!.x, bp.river[0]!.y);
  for (let i = 1; i < bp.river.length; i++) {
    gfx.lineTo(bp.river[i]!.x, bp.river[i]!.y);
  }
  gfx.strokePath();

  // Shallower turquoise center current
  gfx.lineStyle(42, 0x0284c7, 0.85);
  gfx.beginPath();
  gfx.moveTo(bp.river[0]!.x, bp.river[0]!.y);
  for (let i = 1; i < bp.river.length; i++) {
    gfx.lineTo(bp.river[i]!.x, bp.river[i]!.y);
  }
  gfx.strokePath();

  // 5. Timber Pontoon Bridges over the River
  for (const br of bp.bridges) {
    const cos = Math.cos(br.angle);
    const sin = Math.sin(br.angle);
    const hw = br.width / 2;
    const hl = br.length / 2;

    // Pontoon floats underneath
    gfx.fillStyle(0x1e293b, 0.95);
    gfx.fillCircle(br.x - cos * (hw * 0.5), br.y - sin * (hw * 0.5), 24);
    gfx.fillCircle(br.x + cos * (hw * 0.5), br.y + sin * (hw * 0.5), 24);

    // Bridge timber deck planks
    const planks = 9;
    for (let p = -planks; p <= planks; p++) {
      const offset = (p / planks) * hw;
      const px = br.x + cos * offset;
      const py = br.y + sin * offset;
      const nx = -sin * hl;
      const ny = cos * hl;

      gfx.lineStyle(6, p % 2 === 0 ? 0x78350f : 0x92400e, 1);
      gfx.beginPath();
      gfx.moveTo(px - nx, py - ny);
      gfx.lineTo(px + nx, py + ny);
      gfx.strokePath();
    }

    // Side guard rails
    for (const side of [-1, 1]) {
      const rx = br.x - sin * (hl * 0.88) * side;
      const ry = br.y + cos * (hl * 0.88) * side;
      gfx.lineStyle(5, 0x451a03, 1);
      gfx.beginPath();
      gfx.moveTo(rx - cos * hw, ry - sin * hw);
      gfx.lineTo(rx + cos * hw, ry + sin * hw);
      gfx.strokePath();
    }
  }

  // 6. Fortified Sandbag Trenches with Wooden Duckboards
  for (const tr of bp.trenches) {
    const cos = Math.cos(tr.angle);
    const sin = Math.sin(tr.angle);
    const half = tr.length / 2;
    const x1 = tr.x - cos * half;
    const y1 = tr.y - sin * half;
    const x2 = tr.x + cos * half;
    const y2 = tr.y + sin * half;

    // Excavated earth spoil embankment
    gfx.lineStyle(36, 0x3b2d1d, 0.78);
    gfx.beginPath();
    gfx.moveTo(x1, y1);
    gfx.lineTo(x2, y2);
    gfx.strokePath();

    // Dark trench floor
    gfx.lineStyle(18, 0x1a140e, 0.92);
    gfx.beginPath();
    gfx.moveTo(x1, y1);
    gfx.lineTo(x2, y2);
    gfx.strokePath();

    // Wooden duckboard slats & sandbag parapet along trench
    const steps = Math.floor(tr.length / 18);
    for (let s = 0; s <= steps; s++) {
      const t = s / Math.max(1, steps);
      const sx = x1 + (x2 - x1) * t;
      const sy = y1 + (y2 - y1) * t;
      // Duckboard plank
      gfx.fillStyle(0x78350f, 0.95);
      gfx.fillRect(sx - 4, sy - 4, 8, 8);
      // Sandbags on both rims
      const nx = -sin * 15;
      const ny = cos * 15;
      gfx.fillStyle(0xbca371, 0.95);
      gfx.fillCircle(sx + nx, sy + ny, 5);
      gfx.fillCircle(sx - nx, sy - ny, 5);
    }
  }
}

/**
 * Renders animated water ripples on the Siverskyi River and subtle bubbling mud bog highlights.
 * Zero heap allocations per frame.
 */
export function renderAnimatedTerrainOverlays(
  waterGfx: Phaser.GameObjects.Graphics,
  bp: TerrainBlueprint,
  timeSurvived: number,
  cam: Phaser.Cameras.Scene2D.Camera,
) {
  waterGfx.clear();
  const minX = cam.scrollX - 160;
  const maxX = cam.scrollX + cam.width / cam.zoom + 160;
  const minY = cam.scrollY - 160;
  const maxY = cam.scrollY + cam.height / cam.zoom + 160;

  // 1. Animated glistening current lines along the Siverskyi River
  waterGfx.lineStyle(3, 0x7dd3fc, 0.48);
  const phase = (timeSurvived * 28) % 40;
  for (let i = 0; i < bp.river.length - 1; i++) {
    const a = bp.river[i]!;
    const b = bp.river[i + 1]!;
    if (
      Math.max(a.x, b.x) < minX ||
      Math.min(a.x, b.x) > maxX ||
      Math.max(a.y, b.y) < minY ||
      Math.min(a.y, b.y) > maxY
    ) {
      continue;
    }
    const segLen = Math.hypot(b.x - a.x, b.y - a.y);
    const ux = (b.x - a.x) / segLen;
    const uy = (b.y - a.y) / segLen;
    const nx = -uy;
    const ny = ux;

    for (let d = phase; d < segLen - 14; d += 40) {
      const rx = a.x + ux * d + nx * Math.sin(d * 0.08 + timeSurvived * 3) * 10;
      const ry = a.y + uy * d + ny * Math.sin(d * 0.08 + timeSurvived * 3) * 10;
      let underBridge = false;
      for (let bi = 0; bi < bp.bridges.length; bi++) {
        const br = bp.bridges[bi]!;
        if (Math.hypot(rx - br.x, ry - br.y) < br.width * 0.56) {
          underBridge = true;
          break;
        }
      }
      if (underBridge) continue;
      waterGfx.beginPath();
      waterGfx.moveTo(rx, ry);
      waterGfx.lineTo(rx + ux * 12, ry + uy * 12);
      waterGfx.strokePath();
    }
  }

  // 2. Subtle animated mud bubbles inside visible Rasputitsa mud bogs
  waterGfx.fillStyle(0x78552b, 0.55);
  for (let i = 0; i < bp.mudHazards.length; i++) {
    const m = bp.mudHazards[i]!;
    if (m.x + m.rx < minX || m.x - m.rx > maxX || m.y + m.ry < minY || m.y - m.ry > maxY) continue;
    for (let b = 0; b < 3; b++) {
      const bPhase = (timeSurvived * 1.6 + m.id * 0.7 + b * 2.1) % 2.0;
      if (bPhase < 1.0) {
        const bx = m.x + Math.cos(b * 2.3 + m.id) * (m.rx * 0.35);
        const by = m.y + Math.sin(b * 1.9 + m.id) * (m.ry * 0.32);
        waterGfx.fillCircle(bx, by, 2 + bPhase * 3);
      }
    }
  }
}
