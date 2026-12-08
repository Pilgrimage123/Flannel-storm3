import * as Phaser from "phaser";
import { getLocale, pick } from "../i18n";
import { RALLY_FLAG_NAMES, TERRAIN_ZONE_COPY } from "../i18n/gameplay";
import type { HistorianFloor } from "../historianBoss";
import type { MissionTerrainPreset } from "../missions";
import { ROSNEFT_STATION_CORNERS } from "../kadyrovBoss";
import { RALLY_FLAG_RADIUS, type RallyFlagState } from "../rules";

const INK = "#10140d";

export type TerrainPropKind =
  | "tree"
  | "birch_tree"
  | "flowers"
  | "dragon_teeth"
  | "ruin"
  | "city_ruin"
  | "panelak"
  | "traffic_light"
  | "street_sign"
  | "church"
  | "sunflower_patch"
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

export interface CurbStripSpec {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TerrainBlueprint {
  worldSize: number;
  spawnX: number;
  spawnY: number;
  isBirchForest: boolean;
  isRussianCity: boolean;
  isTikTokSuburb: boolean;
  isParadeGround: boolean;
  isGoldenHall: boolean;
  isMediaTower: boolean;
  isUralBunker: boolean;
  mediaTowerFloor: HistorianFloor;
  curbs: CurbStripSpec[];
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

  const isBirchForest = options?.sectorId === "birchwood_hollow";
  const isRussianCity = options?.sectorId === "imperial_city";
  const isTikTokSuburb = options?.sectorId === "tiktok_suburb";
  const isParadeGround = options?.sectorId === "parade_ground";
  const isGoldenHall = options?.sectorId === "golden_hall";
  const isMediaTower = options?.sectorId === "media_tower";
  const isUralBunker = options?.sectorId === "ural_bunker";
  const curbs: CurbStripSpec[] = [];

  const locale = getLocale();
  const zoneCopy = (id: string, fallbackName: string, fallbackSubtitle: string) => {
    const entry = TERRAIN_ZONE_COPY[id];
    return entry ? pick(entry, locale) : { name: fallbackName, subtitle: fallbackSubtitle };
  };
  const zones: TerrainZone[] = [
    ...(isRussianCity
      ? [
          {
            id: "imperial_city",
            ...zoneCopy(
              "imperial_city",
              "IMPERIAL PETROGRAD RUINS",
              "BOMBED PLAZA · SUNFLOWER OUTSKIRTS · CARS-BOT ZONE",
            ),
            color: "#eab308",
            cx: spawnX,
            cy: spawnY,
            radius: 920,
          },
        ]
      : isTikTokSuburb
        ? [
            {
              id: "tiktok_suburb",
              ...zoneCopy(
                "tiktok_suburb",
                "ABANDONED SUBURB · TRAFFIC LIGHTS",
                "EMPTY FLATS · ROAD SIGNS · ROSNEFT GAS STATIONS",
              ),
              color: "#facc15",
              cx: spawnX,
              cy: spawnY,
              radius: 960,
            },
          ]
        : isParadeGround
          ? [
              {
                id: "parade_ground",
                ...zoneCopy(
                  "parade_ground",
                  "RED SQUARE PARADE FIELD",
                  "PROPAGANDA STAGE · VICTORY CARPET · OMEGA ALERT ZONE",
                ),
                color: "#ef4444",
                cx: spawnX,
                cy: spawnY,
                radius: 940,
              },
            ]
          : isGoldenHall
            ? [
                {
                  id: "golden_hall",
                  ...zoneCopy(
                    "golden_hall",
                    "GOLDEN MARBLE HALL · KREMLIN",
                    "LONG TABLE THRONE HALL · FINAL ARENA",
                  ),
                  color: "#ffd60a",
                  cx: center,
                  cy: center,
                  radius: 960,
                },
              ]
            : isMediaTower
              ? [
                  {
                    id: "media_tower",
                    ...zoneCopy(
                      "media_tower",
                      "KREMLIN MEDIA TOWER",
                      "FIVE-FLOOR SUMMIT & LIVE BROADCAST DESCENT",
                    ),
                    color: "#38bdf8",
                    cx: center,
                    cy: center,
                    radius: 960,
                  },
                ]
              : isUralBunker
                ? [
                    {
                      id: "ural_bunker",
                      ...zoneCopy(
                        "ural_bunker",
                        "URAL PRESIDENTIAL BUNKER",
                        "REINFORCED VAULT · OBSERVATION BOOTH · CHAIR-FU DOJO",
                      ),
                      color: "#ef4444",
                      cx: center,
                      cy: center,
                      radius: 960,
                    },
                  ]
                : [
                    {
                      id: "crossroads",
                      ...zoneCopy(
                        "crossroads",
                        "PAVEL'S FLANNEL CROSSROADS",
                        "CENTRAL STEPPE MUSTER POINT",
                      ),
                      color: "#ffd60a",
                      cx: center,
                      cy: center,
                      radius: 560,
                    },
                  ]),
    ...(isBirchForest
      ? [
          {
            id: "birchwood_hollow",
            ...zoneCopy(
              "birchwood_hollow",
              "HAUNTED BIRCHWOOD HOLLOW",
              "TWILIGHT WITCH FOREST & LIVING LABYRINTH",
            ),
            color: "#4ade80",
            cx: spawnX,
            cy: spawnY,
            radius: 780,
          },
        ]
      : []),
    {
      id: "sunflower_ridge",
      ...zoneCopy(
        "sunflower_ridge",
        "GOLDEN SUNFLOWER COLLECTIVE",
        "NORTHWEST TRACTOR BRIGADE FARMLANDS",
      ),
      color: "#facc15",
      cx: 860,
      cy: 860,
      radius: 760,
    },
    {
      id: "siverskyi_ford",
      ...zoneCopy(
        "siverskyi_ford",
        "SIVERSKYI RIVER PONTOON FORD",
        "NORTHEAST RIVERBANK & TIMBER CROSSING",
      ),
      color: "#38bdf8",
      cx: 2740,
      cy: 900,
      radius: 780,
    },
    {
      id: "bakhmut_line",
      ...zoneCopy("bakhmut_line", "FORTIFIED TRENCH & BUNKER LINE", "SOUTHWEST ARTILLERY REDOUBT"),
      color: "#fb923c",
      cx: 880,
      cy: 2720,
      radius: 760,
    },
    {
      id: "radar_scrapyard",
      ...zoneCopy(
        "radar_scrapyard",
        "COPE-CAGE & RADAR BONEYARD",
        "SOUTHEAST CAPTURED ARMOR DEPOT",
      ),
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

  const flagName = (id: string, fallback: string) =>
    RALLY_FLAG_NAMES[id] ? pick(RALLY_FLAG_NAMES[id]!, locale) : fallback;
  const rallyFlags: RallyFlagState[] = [
    {
      id: "flag_crossroads",
      zoneId: "crossroads",
      name: flagName("flag_crossroads", "CROSSROADS POST"),
      x: 1965,
      y: 1615,
      radius: RALLY_FLAG_RADIUS,
      liberated: false,
      progress: 0,
    },
    {
      id: "flag_sunflower",
      zoneId: "sunflower_ridge",
      name: flagName("flag_sunflower", "SUNFLOWER COLLECTIVE"),
      x: 940,
      y: 860,
      radius: RALLY_FLAG_RADIUS,
      liberated: false,
      progress: 0,
    },
    {
      id: "flag_ford",
      zoneId: "siverskyi_ford",
      name: flagName("flag_ford", "SIVERSKYI FORD"),
      x: 2610,
      y: 1020,
      radius: RALLY_FLAG_RADIUS,
      liberated: false,
      progress: 0,
    },
    {
      id: "flag_bakhmut",
      zoneId: "bakhmut_line",
      name: flagName("flag_bakhmut", "FORTIFIED TRENCH"),
      x: 960,
      y: 2530,
      radius: RALLY_FLAG_RADIUS,
      liberated: false,
      progress: 0,
    },
    {
      id: "flag_radar",
      zoneId: "radar_scrapyard",
      name: flagName("flag_radar", "ARMOR BONEYARD"),
      x: 2660,
      y: 2480,
      radius: RALLY_FLAG_RADIUS,
      liberated: false,
      progress: 0,
    },
  ];

  const isInsideGoldenHall = (x: number, y: number, pad = 40): boolean =>
    (isGoldenHall || isUralBunker) &&
    Math.abs(x - center) < 840 + pad &&
    Math.abs(y - center) < 640 + pad;

  const isClearForProp = (x: number, y: number, minPad = 85): boolean => {
    // Keep spawn meadow around (spawnX, spawnY) clear
    if (Math.hypot(x - spawnX, y - spawnY) < 285) return false;
    // Keep outdoor steppe clutter out of the Kremlin Golden Marble Hall interior
    if (isInsideGoldenHall(x, y, 20)) return false;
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
    { kind: "sunflower_patch", x: 1590, y: 1990, solid: false, destructible: false, hp: 0, h: 86 },
    { kind: "hay_bales", x: 2040, y: 2030, solid: true, destructible: true, hp: 45, h: 78 },
    { kind: "bunker", x: 1710, y: 1410, solid: true, destructible: false, hp: 999, h: 116 },

    // Northwest Golden Sunflower Collective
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
                : "hay_bales";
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
      if (isBirchForest) {
        addProp("birch_tree", cx, cy, false, false, 0, 144);
      } else {
        const coverKind: TerrainPropKind = rnd() < 0.6 ? "dragon_teeth" : "checkpoint";
        const hp = coverKind === "dragon_teeth" ? 80 : 50;
        const h = coverKind === "dragon_teeth" ? 68 : 90;
        addProp(coverKind, cx, cy, true, true, hp, h);
      }
      break;
    }
  }

  // Extra dense pale-barked Russian birch groves encircling the Haunted Birchwood Hollow
  if (isBirchForest) {
    for (let i = 0; i < 48; i++) {
      const bx = 180 + rnd() * (worldSize - 360);
      const by = 180 + rnd() * (worldSize - 360);
      if (!isClearForProp(bx, by, 78)) continue;
      addProp("birch_tree", bx, by, false, false, 0, 138 + Math.round(rnd() * 18));
    }
  }

  // Mission 7 Ruined Russian City: shattered neoclassical city ruins & lush sunflower perimeter ring
  if (isRussianCity) {
    // 1. Neoclassical shattered palace & city block ruins framing the central square
    const ruinAngles = [0.32, 1.08, 1.88, 2.62, 3.45, 4.24, 5.05, 5.82];
    for (let i = 0; i < ruinAngles.length; i++) {
      const a = ruinAngles[i]!;
      const dist = 420 + (i % 2) * 145;
      const rx = spawnX + Math.cos(a) * dist;
      const ry = spawnY + Math.sin(a) * dist;
      if (isClearForProp(rx, ry, 74)) {
        addProp("city_ruin", rx, ry, true, false, 999, 142);
      }
    }
    // 2. Vibrant golden sunflower ring encircling the bombed city outskirts!
    const ringCount = 24;
    for (let i = 0; i < ringCount; i++) {
      const a = (i / ringCount) * Math.PI * 2;
      const dist = 690 + (i % 3) * 58;
      const sx = spawnX + Math.cos(a) * dist;
      const sy = spawnY + Math.sin(a) * dist;
      if (sx < 160 || sx > worldSize - 160 || sy < 160 || sy > worldSize - 160) continue;
      if (isClearForProp(sx, sy, 62)) {
        addProp("sunflower_patch", sx, sy, false, false, 0, 90);
      }
    }
  }

  // Mission 8 TikTok Suburb: Abandoned paneláks, decorative traffic lights, harmless street signs & raised curbs!
  if (isTikTokSuburb) {
    // Raised suburban concrete street curbs flanking the intersecting avenues (trigger Kadyrov's Prada Boot Slip!)
    curbs.push(
      { x: spawnX - 840, y: spawnY - 94, w: 1680, h: 24 },
      { x: spawnX - 840, y: spawnY + 70, w: 1680, h: 24 },
      { x: spawnX - 94, y: spawnY - 840, w: 24, h: 1680 },
      { x: spawnX + 70, y: spawnY - 840, w: 24, h: 1680 },
      { x: spawnX - 540, y: spawnY - 430, w: 1080, h: 22 },
      { x: spawnX - 540, y: spawnY + 408, w: 1080, h: 22 },
    );

    // Ring of empty Soviet paneláks framing the abandoned suburb
    const panelakAngles = [0.34, 1.12, 1.9, 2.68, 3.48, 4.26, 5.04, 5.82];
    for (let i = 0; i < panelakAngles.length; i++) {
      const a = panelakAngles[i]!;
      const dist = 540 + (i % 2) * 145;
      const px = spawnX + Math.cos(a) * dist;
      const py = spawnY + Math.sin(a) * dist;
      if (isClearForProp(px, py, 78)) {
        addProp("panelak", px, py, true, false, 999, 152);
      }
    }

    // Decorative traffic lights & harmless street signs lining the intersection (Kadyrov's favorite targets!)
    const lightSpots: Array<[number, number, "traffic_light" | "street_sign"]> = [
      [spawnX - 310, spawnY - 220, "traffic_light"],
      [spawnX + 310, spawnY - 220, "traffic_light"],
      [spawnX - 310, spawnY + 230, "traffic_light"],
      [spawnX + 310, spawnY + 230, "traffic_light"],
      [spawnX - 560, spawnY - 140, "traffic_light"],
      [spawnX + 560, spawnY + 140, "traffic_light"],
      [spawnX - 180, spawnY - 440, "street_sign"],
      [spawnX + 180, spawnY + 440, "street_sign"],
      [spawnX - 440, spawnY + 340, "street_sign"],
      [spawnX + 440, spawnY - 340, "street_sign"],
      [spawnX - 680, spawnY + 220, "traffic_light"],
      [spawnX + 680, spawnY - 220, "street_sign"],
    ];
    for (const [lx, ly, lkind] of lightSpots) {
      if (isClearForProp(lx, ly, 58)) {
        addProp(lkind, lx, ly, false, true, 30, lkind === "traffic_light" ? 114 : 96);
      }
    }
  }

  if (isGoldenHall || isUralBunker) {
    // Symmetrical sunflower planters inside the arena (stealth cover for Pavel)
    const hallPlanters: Array<[number, number]> = [
      [spawnX - 520, spawnY - 380],
      [spawnX + 520, spawnY - 380],
      [spawnX - 520, spawnY + 380],
      [spawnX + 520, spawnY + 380],
      [spawnX - 660, spawnY],
      [spawnX + 660, spawnY],
    ];
    for (const [hx, hy] of hallPlanters) {
      if (isClearForProp(hx, hy, 70)) {
        addProp("sunflower_patch", hx, hy, false, false, 0, 86);
      }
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
    isBirchForest,
    isRussianCity,
    isTikTokSuburb,
    isParadeGround,
    isGoldenHall,
    isMediaTower,
    isUralBunker,
    mediaTowerFloor: 5,
    curbs,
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
 * Pure helper checking if a coordinate (x, y) is inside a mud bog OR stepping across
 * a raised suburban concrete curb (used by Kadyrov's Prada Boot Slip weakness!).
 */
export function isOnSuburbCurbOrMud(x: number, y: number, bp: TerrainBlueprint): boolean {
  if (isInsideMudBog(x, y, bp.mudHazards)) return true;
  for (let i = 0; i < bp.curbs.length; i++) {
    const c = bp.curbs[i]!;
    if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) {
      return true;
    }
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

export type TerrainSpriteKey =
  | "sunflower_patch"
  | "bunker"
  | "checkpoint"
  | "hay_bales"
  | "supply_crate_munitions"
  | "supply_crate_pilsner_cache"
  | "supply_crate_washer_cache"
  | "flag_ua_0"
  | "flag_ua_1"
  | "flag_enemy_0"
  | "flag_enemy_1";

export function buildTerrainSpriteCanvas(key: TerrainSpriteKey): HTMLCanvasElement {
  switch (key) {
    case "sunflower_patch":
      return buildSunflowerPatchTexture();
    case "bunker":
      return buildBunkerPropTexture();
    case "checkpoint":
      return buildCheckpointPropTexture();
    case "hay_bales":
      return buildHayBalesPropTexture();
    case "supply_crate_munitions":
      return buildInteractiveCrateTexture("munitions");
    case "supply_crate_pilsner_cache":
      return buildInteractiveCrateTexture("pilsner_cache");
    case "supply_crate_washer_cache":
      return buildInteractiveCrateTexture("washer_cache");
    case "flag_ua_0":
      return buildRallyFlagTexture(true, 0);
    case "flag_ua_1":
      return buildRallyFlagTexture(true, 1);
    case "flag_enemy_0":
      return buildRallyFlagTexture(false, 0);
    case "flag_enemy_1":
      return buildRallyFlagTexture(false, 1);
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

  // Haunted Birchwood Hollow twilight mossy forest floor, witch sigil ring & Amanita fairy rings (Mission 6)
  if (bp.isBirchForest) {
    gfx.fillStyle(0x0b2422, 0.34);
    gfx.fillRect(0, 0, bp.worldSize, bp.worldSize);
    gfx.fillStyle(0x14532d, 0.24);
    gfx.fillCircle(bp.spawnX, bp.spawnY, 820);
    gfx.fillStyle(0x0f3d2e, 0.22);
    gfx.fillCircle(bp.spawnX, bp.spawnY, 440);
    // Double folklore rune circle & 8 radial compass spokes around the Haunted Hollow clearing
    gfx.lineStyle(3, 0x4ade80, 0.22);
    gfx.strokeCircle(bp.spawnX, bp.spawnY, 270);
    gfx.lineStyle(2, 0x2dd4bf, 0.16);
    gfx.strokeCircle(bp.spawnX, bp.spawnY, 248);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const rx1 = bp.spawnX + Math.cos(a) * 246;
      const ry1 = bp.spawnY + Math.sin(a) * 246;
      const rx2 = bp.spawnX + Math.cos(a) * 272;
      const ry2 = bp.spawnY + Math.sin(a) * 272;
      gfx.lineStyle(2.5, 0x4ade80, 0.28);
      gfx.lineBetween(rx1, ry1, rx2, ry2);
      // Red-and-white Amanita toadstool fairy-ring clusters outside the clearing perimeter
      const mx = bp.spawnX + Math.cos(a + 0.2) * 340;
      const my = bp.spawnY + Math.sin(a + 0.2) * 340;
      gfx.fillStyle(0x14532d, 0.45);
      gfx.fillEllipse(mx, my + 2, 26, 12);
      gfx.fillStyle(0xdc2626, 0.85);
      gfx.fillCircle(mx - 5, my, 5);
      gfx.fillCircle(mx + 6, my + 2, 4);
      gfx.fillStyle(0xffffff, 0.9);
      gfx.fillRect(mx - 6, my - 1, 2, 2);
      gfx.fillRect(mx + 5, my + 1, 2, 2);
    }
  }

  // Ruined Russian City Imperial Plaza, Cracked Boulevards & Bombed Shell Craters (Mission 7)
  if (bp.isRussianCity) {
    // Charcoal-slate war-torn urban ground overlay across the city arena
    gfx.fillStyle(0x1e242b, 0.52);
    gfx.fillCircle(bp.spawnX, bp.spawnY, 820);
    gfx.fillStyle(0x2d333b, 0.72);
    gfx.fillCircle(bp.spawnX, bp.spawnY, 640);

    // Grand intersecting ruined asphalt avenues with faded imperial boulevard lines
    gfx.fillStyle(0x22272e, 0.86);
    gfx.fillRect(bp.spawnX - 780, bp.spawnY - 76, 1560, 152);
    gfx.fillRect(bp.spawnX - 76, bp.spawnY - 780, 152, 1560);
    // Dashed faded boulevard lane markings & cracked concrete curbs
    gfx.fillStyle(0xcbd5e1, 0.28);
    for (let d = -700; d <= 700; d += 58) {
      if (Math.abs(d) < 160) continue;
      gfx.fillRect(bp.spawnX + d - 14, bp.spawnY - 3, 28, 6);
      gfx.fillRect(bp.spawnX - 3, bp.spawnY + d - 14, 6, 28);
    }
    // Ornate cracked golden-red imperial plaza mosaic ring at city center
    gfx.fillStyle(0x3a3f47, 0.85);
    gfx.fillCircle(bp.spawnX, bp.spawnY, 220);
    gfx.lineStyle(5, 0xeab308, 0.36);
    gfx.strokeCircle(bp.spawnX, bp.spawnY, 214);
    gfx.lineStyle(3, 0xb91c1c, 0.32);
    gfx.strokeCircle(bp.spawnX, bp.spawnY, 186);
    // Cobblestone tile grid accents on the imperial plaza
    gfx.lineStyle(1, 0x0f172a, 0.25);
    for (let gx = -180; gx <= 180; gx += 36) {
      gfx.lineBetween(bp.spawnX + gx, bp.spawnY - 170, bp.spawnX + gx, bp.spawnY + 170);
      gfx.lineBetween(bp.spawnX - 170, bp.spawnY + gx, bp.spawnX + 170, bp.spawnY + gx);
    }
    // Bombed artillery shell craters & rubble rings scattered across the city plaza
    const craters: Array<[number, number, number]> = [
      [-260, -190, 44],
      [290, -210, 52],
      [-310, 230, 48],
      [250, 240, 42],
      [-480, 40, 56],
      [470, -60, 50],
      [40, -410, 46],
      [-70, 420, 54],
      [-150, -340, 34],
      [380, 310, 38],
    ];
    for (const [ox, oy, cr] of craters) {
      const cxp = bp.spawnX + ox;
      const cyp = bp.spawnY + oy;
      gfx.fillStyle(0x111827, 0.58);
      gfx.fillCircle(cxp, cyp, cr + 10);
      gfx.fillStyle(0x1f2937, 0.85);
      gfx.fillCircle(cxp, cyp, cr);
      gfx.fillStyle(0x090d08, 0.92);
      gfx.fillCircle(cxp, cyp, cr * 0.62);
      // Cracked radial asphalt fractures & rubble bits around crater rim
      gfx.lineStyle(2, 0x0f172a, 0.65);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + ox * 0.01;
        gfx.lineBetween(
          cxp + Math.cos(a) * cr * 0.7,
          cyp + Math.sin(a) * cr * 0.7,
          cxp + Math.cos(a) * (cr + 16),
          cyp + Math.sin(a) * (cr + 16),
        );
      }
      gfx.fillStyle(0x64748b, 0.85);
      gfx.fillRect(cxp + cr * 0.75, cyp - 4, 7, 6);
      gfx.fillRect(cxp - cr * 0.82, cyp + 5, 6, 5);
    }
    // Outer golden-green sunflower outskirts meadow border glow
    gfx.lineStyle(18, 0xca8a04, 0.16);
    gfx.strokeCircle(bp.spawnX, bp.spawnY, 710);
  }

  // Abandoned Suburban Asphalt Streets, Raised Curbs & 4 Corner Čerpací stanice Rosněfť (Mission 8)
  if (bp.isTikTokSuburb) {
    gfx.fillStyle(0x1f2937, 0.56);
    gfx.fillCircle(bp.spawnX, bp.spawnY, 920);
    // Cracked suburban concrete avenues & crosswalks
    gfx.fillStyle(0x27303f, 0.9);
    gfx.fillRect(bp.spawnX - 860, bp.spawnY - 76, 1720, 152);
    gfx.fillRect(bp.spawnX - 76, bp.spawnY - 860, 152, 1720);
    // Faded zebra crosswalk stripes at the abandoned intersection
    gfx.fillStyle(0xe2e8f0, 0.42);
    for (let z = -54; z <= 54; z += 18) {
      gfx.fillRect(bp.spawnX - 118, bp.spawnY + z - 5, 34, 9);
      gfx.fillRect(bp.spawnX + 84, bp.spawnY + z - 5, 34, 9);
      gfx.fillRect(bp.spawnX + z - 5, bp.spawnY - 118, 9, 34);
      gfx.fillRect(bp.spawnX + z - 5, bp.spawnY + 84, 9, 34);
    }
    // Raised concrete street curbs (visual Prada boot slip hazards!)
    for (const curb of bp.curbs) {
      gfx.fillStyle(0x94a3b8, 0.85);
      gfx.fillRect(curb.x, curb.y, curb.w, curb.h);
      gfx.lineStyle(2, 0x334155, 0.85);
      gfx.strokeRect(curb.x, curb.y, curb.w, curb.h);
      // Hazard yellow/black curb stripes every 72px
      gfx.fillStyle(0xfacc15, 0.65);
      if (curb.w > curb.h) {
        for (let sx = curb.x + 12; sx < curb.x + curb.w - 28; sx += 72) {
          gfx.fillRect(sx, curb.y + 4, 24, curb.h - 8);
        }
      } else {
        for (let sy = curb.y + 12; sy < curb.y + curb.h - 28; sy += 72) {
          gfx.fillRect(curb.x + 4, sy, curb.w - 8, 24);
        }
      }
    }

    // 4 Corner Čerpací stanice Rosněfť Gas Station Forecourts (Phase 3 hiding spots!)
    for (const st of ROSNEFT_STATION_CORNERS) {
      // Concrete forecourt pad
      gfx.fillStyle(0x334155, 0.92);
      gfx.fillRect(st.x - 130, st.y - 95, 260, 190);
      gfx.lineStyle(4, 0xfacc15, 0.85);
      gfx.strokeRect(st.x - 130, st.y - 95, 260, 190);
      // Rosněfť bright yellow & black canopy roof bar
      gfx.fillStyle(0xfacc15, 0.92);
      gfx.fillRect(st.x - 110, st.y - 82, 220, 34);
      gfx.fillStyle(0x09090b, 0.9);
      gfx.fillRect(st.x - 102, st.y - 74, 204, 18);
      // Fuel pump islands (yellow/red nozzles)
      for (const px of [-54, 0, 54]) {
        gfx.fillStyle(0x1e293b, 1);
        gfx.fillRect(st.x + px - 12, st.y - 12, 24, 34);
        gfx.fillStyle(0xfacc15, 1);
        gfx.fillRect(st.x + px - 9, st.y - 8, 18, 12);
        gfx.fillStyle(0xef4444, 1);
        gfx.fillRect(st.x + px - 6, st.y + 8, 12, 8);
      }
      // Subtle green-screen tripod prop waiting in the corner!
      gfx.fillStyle(0x22c55e, 0.85);
      gfx.fillRect(st.x + 74, st.y + 38, 42, 22);
      gfx.lineStyle(2, 0x052e16, 0.9);
      gfx.strokeRect(st.x + 74, st.y + 38, 42, 22);
    }
  }

  // Red Square Parade Field Cobblestones, Crimson Parade Carpet & Painted White Marching Stripes (Mission 4)
  if (bp.isParadeGround) {
    // Broad dark slate cobblestone square
    gfx.fillStyle(0x23262d, 0.72);
    gfx.fillRect(bp.spawnX - 880, bp.spawnY - 620, 1760, 1240);
    // Subtle cobblestone masonry grid rows
    gfx.lineStyle(2, 0x15181e, 0.55);
    for (let y = bp.spawnY - 600; y <= bp.spawnY + 600; y += 44) {
      gfx.lineBetween(bp.spawnX - 860, y, bp.spawnX + 860, y);
    }
    for (let x = bp.spawnX - 840; x <= bp.spawnX + 840; x += 68) {
      gfx.lineBetween(x, bp.spawnY - 600, x, bp.spawnY + 600);
    }
    // Grand crimson propaganda parade carpet running east-west through the center
    gfx.fillStyle(0x7f1d1d, 0.84);
    gfx.fillRect(bp.spawnX - 820, bp.spawnY - 96, 1640, 192);
    // Gold parade trim borders
    gfx.fillStyle(0xfacc15, 0.78);
    gfx.fillRect(bp.spawnX - 820, bp.spawnY - 96, 1640, 8);
    gfx.fillRect(bp.spawnX - 820, bp.spawnY + 88, 1640, 8);
    // Painted white ceremonial marching lane ticks
    gfx.fillStyle(0xf8fafc, 0.45);
    for (let x = bp.spawnX - 760; x <= bp.spawnX + 760; x += 88) {
      gfx.fillRect(x - 20, bp.spawnY - 148, 40, 6);
      gfx.fillRect(x - 20, bp.spawnY + 142, 40, 6);
    }
    // Central gold star propaganda medallion right at spawn
    gfx.lineStyle(5, 0xfacc15, 0.65);
    gfx.strokeCircle(bp.spawnX, bp.spawnY, 156);
    gfx.lineStyle(2, 0xef4444, 0.65);
    gfx.strokeCircle(bp.spawnX, bp.spawnY, 134);
    // Grand Kremlin VIP Review Stand (cardboard facade) on the north edge
    gfx.fillStyle(0x991b1b, 0.92);
    gfx.fillRect(bp.spawnX - 260, bp.spawnY - 430, 520, 64);
    gfx.lineStyle(3, 0xfacc15, 0.85);
    gfx.strokeRect(bp.spawnX - 260, bp.spawnY - 430, 520, 64);
    gfx.fillStyle(0x450a0a, 0.9);
    gfx.fillRect(bp.spawnX - 230, bp.spawnY - 418, 460, 26);
  }

  // Ural Presidential Bunker (Mission 12 True Finale: Reinforced Vault & North-Wall Observation Booth)
  const cx = bp.worldSize / 2;
  const cy = bp.worldSize / 2;
  if (bp.isUralBunker) {
    const bunkerHalfW = 840;
    const bunkerHalfH = 640;
    const left = cx - bunkerHalfW;
    const top = cy - bunkerHalfH;

    // Outer reinforced Soviet concrete blast-shell
    gfx.fillStyle(0x111827, 0.98);
    gfx.fillRect(left - 44, top - 44, bunkerHalfW * 2 + 88, bunkerHalfH * 2 + 88);
    gfx.lineStyle(6, 0x374151, 0.95);
    gfx.strokeRect(left - 34, top - 34, bunkerHalfW * 2 + 68, bunkerHalfH * 2 + 68);

    // Brutalist concrete floor slabs with subtle steel expansion seams
    const tile = 80;
    for (let gx = left; gx < cx + bunkerHalfW; gx += tile) {
      const col = Math.floor((gx - left) / tile);
      for (let gy = top; gy < cy + bunkerHalfH; gy += tile) {
        const row = Math.floor((gy - top) / tile);
        const alt = (col + row) % 2 === 0;
        gfx.fillStyle(alt ? 0x2a313c : 0x232933, 0.98);
        gfx.fillRect(gx, gy, tile, tile);
        gfx.fillStyle(alt ? 0x323a47 : 0x28303b, 0.4);
        gfx.fillRect(gx + 5, gy + 5, tile - 10, tile - 10);
      }
    }

    // Steel grid seams & gold-trimmed oligarch bunker trim
    gfx.lineStyle(1, 0x4b5563, 0.45);
    for (let gx = left; gx <= cx + bunkerHalfW; gx += tile) {
      gfx.lineBetween(gx, top, gx, cy + bunkerHalfH);
    }
    for (let gy = top; gy <= cy + bunkerHalfH; gy += tile) {
      gfx.lineBetween(left, gy, cx + bunkerHalfW, gy);
    }
    gfx.lineStyle(8, 0xb45309, 0.88);
    gfx.strokeRect(left, top, bunkerHalfW * 2, bunkerHalfH * 2);
    gfx.lineStyle(2, 0xf59e0b, 0.72);
    gfx.strokeRect(left + 14, top + 14, bunkerHalfW * 2 - 28, bunkerHalfH * 2 - 28);

    // Emergency red-amber warning chevron strips along perimeter
    for (let sx = left + 40; sx < cx + bunkerHalfW - 40; sx += 96) {
      gfx.fillStyle(0xef4444, 0.55);
      gfx.fillRect(sx, top + 18, 44, 8);
      gfx.fillRect(sx, cy + bunkerHalfH - 26, 44, 8);
      gfx.fillStyle(0xf59e0b, 0.55);
      gfx.fillRect(sx + 44, top + 18, 36, 8);
      gfx.fillRect(sx + 44, cy + bunkerHalfH - 26, 36, 8);
    }

    // Plush royal red VIP carpet leading north toward the Bunker Observation Booth
    gfx.fillStyle(0x7f1d1d, 0.92);
    gfx.fillRect(cx - 88, top + 110, 176, bunkerHalfH * 2 - 140);
    gfx.lineStyle(4, 0xfacc15, 0.82);
    gfx.strokeRect(cx - 80, top + 116, 160, bunkerHalfH * 2 - 152);

    // Central Dojo Tatami Mat (Seagal's Chair-Fu Arena)
    gfx.fillStyle(0x3f4e35, 0.9);
    gfx.fillCircle(cx, cy + 40, 215);
    gfx.lineStyle(5, 0xd97706, 0.88);
    gfx.strokeCircle(cx, cy + 40, 215);
    gfx.lineStyle(2, 0xfef08a, 0.52);
    gfx.strokeCircle(cx, cy + 40, 165);

    // North-Wall Reinforced Glass Bunker Observation Booth with Cowering Putin!
    const boothW = 300;
    const boothH = 92;
    const boothX = cx - boothW / 2;
    const boothY = top + 20;
    // Armored steel booth housing
    gfx.fillStyle(0x1f2937, 0.98);
    gfx.fillRect(boothX - 10, boothY - 6, boothW + 20, boothH + 16);
    gfx.lineStyle(4, 0x9ca3af, 0.95);
    gfx.strokeRect(boothX - 10, boothY - 6, boothW + 20, boothH + 16);
    // Warm interior control room glow
    gfx.fillStyle(0x312e81, 0.92);
    gfx.fillRect(boothX, boothY, boothW, boothH);
    // Panic-button console & glowing red buttons
    gfx.fillStyle(0x111827, 0.98);
    gfx.fillRect(boothX + 24, boothY + 54, boothW - 48, 28);
    for (let bx = boothX + 44; bx < boothX + boothW - 44; bx += 38) {
      gfx.fillStyle(0xef4444, 0.95);
      gfx.fillCircle(bx, boothY + 66, 7);
      gfx.fillStyle(0xfef08a, 0.7);
      gfx.fillCircle(bx - 2, boothY + 64, 2);
    }
    // Cowering pixel Putin silhouette peeking behind the console!
    const px = cx;
    const py = boothY + 38;
    gfx.fillStyle(0x0f172a, 1); // dark suit shoulders
    gfx.fillRect(px - 20, py + 8, 40, 18);
    gfx.fillStyle(0xef4444, 1); // red tie
    gfx.fillRect(px - 3, py + 12, 6, 12);
    gfx.fillStyle(0xf5d0b5, 1); // pale bald head
    gfx.fillCircle(px, py, 14);
    gfx.fillStyle(0x111827, 1); // panicked wide eyes
    gfx.fillRect(px - 6, py - 3, 4, 4);
    gfx.fillRect(px + 2, py - 3, 4, 4);
    gfx.fillStyle(0x38bdf8, 0.9); // sweat drop
    gfx.fillRect(px + 12, py - 8, 4, 7);
    // Cyan-tinted reinforced bulletproof glass pane over the booth
    gfx.fillStyle(0x38bdf8, 0.22);
    gfx.fillRect(boothX, boothY, boothW, boothH);
    gfx.lineStyle(3, 0x7dd3fc, 0.72);
    gfx.strokeRect(boothX, boothY, boothW, boothH);
    gfx.lineStyle(2, 0xe0f2fe, 0.4);
    gfx.lineBetween(boothX + 18, boothY + 8, boothX + 64, boothY + boothH - 10);
    gfx.lineBetween(boothX + boothW - 80, boothY + 12, boothX + boothW - 30, boothY + boothH - 8);

    // Heavy Blast Doors on West, East, and South walls
    const blastDoors = [
      { x: left + 6, y: cy - 64, w: 22, h: 128 },
      { x: cx + bunkerHalfW - 28, y: cy - 64, w: 22, h: 128 },
      { x: cx - 72, y: cy + bunkerHalfH - 28, w: 144, h: 22 },
    ];
    for (const d of blastDoors) {
      gfx.fillStyle(0x475569, 0.98);
      gfx.fillRect(d.x, d.y, d.w, d.h);
      gfx.lineStyle(3, 0xf59e0b, 0.9);
      gfx.strokeRect(d.x, d.y, d.w, d.h);
    }
  }

  // Golden Marble Hall (Zlatý mramorový sál — Mission 10 Final Boss Arena)
  if (bp.isGoldenHall) {
    const hallHalfW = 840;
    const hallHalfH = 640;
    const left = cx - hallHalfW;
    const top = cy - hallHalfH;

    // Outer palace masonry foundation & royal dark-gold plinth
    gfx.fillStyle(0x1f160a, 0.96);
    gfx.fillRect(left - 36, top - 36, hallHalfW * 2 + 72, hallHalfH * 2 + 72);
    gfx.lineStyle(5, 0x92400e, 0.9);
    gfx.strokeRect(left - 28, top - 28, hallHalfW * 2 + 56, hallHalfH * 2 + 56);

    // Burnished royal champagne-gold marble checkerboard slabs (luminous & opulent, while keeping pure white table & bullets crisp!)
    const tile = 80;
    for (let gx = left; gx < cx + hallHalfW; gx += tile) {
      const col = Math.floor((gx - left) / tile);
      for (let gy = top; gy < cy + hallHalfH; gy += tile) {
        const row = Math.floor((gy - top) / tile);
        const alt = (col + row) % 2 === 0;
        gfx.fillStyle(alt ? 0x6f5b38 : 0x5b492b, 0.98);
        gfx.fillRect(gx, gy, tile, tile);
        // Inner recessed polish sheen
        gfx.fillStyle(alt ? 0x7e6841 : 0x675332, 0.45);
        gfx.fillRect(gx + 5, gy + 5, tile - 10, tile - 10);
        // Diagonal cream-gold marble veins
        gfx.lineStyle(1, alt ? 0xc8a45c : 0x9c7c41, 0.42);
        gfx.lineBetween(gx + 10, gy + tile - 12, gx + tile - 14, gy + 12);
        gfx.lineStyle(1, alt ? 0xfef3c7 : 0xd4af37, 0.16);
        gfx.lineBetween(gx + 22, gy + tile - 8, gx + tile - 8, gy + 26);
      }
    }

    // Gilded brass grout grid & inlaid baroque double floor frame
    gfx.lineStyle(1, 0xeab308, 0.28);
    for (let gx = left; gx <= cx + hallHalfW; gx += tile) {
      gfx.lineBetween(gx, top, gx, cy + hallHalfH);
    }
    for (let gy = top; gy <= cy + hallHalfH; gy += tile) {
      gfx.lineBetween(left, gy, cx + hallHalfW, gy);
    }
    gfx.lineStyle(8, 0xfacc15, 0.88);
    gfx.strokeRect(left, top, hallHalfW * 2, hallHalfH * 2);
    gfx.lineStyle(2, 0xfef08a, 0.68);
    gfx.strokeRect(left + 16, top + 16, hallHalfW * 2 - 32, hallHalfH * 2 - 32);

    // Grand crimson-velvet royal carpets radiating in a cross with ornate gold braided runners
    gfx.fillStyle(0x7f1d1d, 0.9);
    gfx.fillRect(cx - 76, top + 24, 152, hallHalfH * 2 - 48);
    gfx.fillRect(left + 24, cy - 76, hallHalfW * 2 - 48, 152);
    gfx.fillStyle(0x991b1b, 0.85);
    gfx.fillRect(cx - 58, top + 30, 116, hallHalfH * 2 - 60);
    gfx.fillRect(left + 30, cy - 58, hallHalfW * 2 - 60, 116);
    gfx.lineStyle(4, 0xfacc15, 0.88);
    gfx.strokeRect(cx - 68, top + 28, 136, hallHalfH * 2 - 56);
    gfx.strokeRect(left + 28, cy - 68, hallHalfW * 2 - 56, 136);
    gfx.lineStyle(1, 0xfef08a, 0.55);
    gfx.strokeRect(cx - 60, top + 36, 120, hallHalfH * 2 - 72);
    gfx.strokeRect(left + 36, cy - 60, hallHalfW * 2 - 72, 120);

    // Warm golden chandelier light pools cast onto the palace floor
    const chandelierPools: Array<[number, number]> = [
      [cx - 380, cy - 260],
      [cx + 380, cy - 260],
      [cx - 380, cy + 260],
      [cx + 380, cy + 260],
      [cx, cy],
    ];
    for (const [lx, ly] of chandelierPools) {
      gfx.fillStyle(0xfef08a, 0.08);
      gfx.fillCircle(lx, ly, 165);
      gfx.fillStyle(0xfacc15, 0.07);
      gfx.fillCircle(lx, ly, 96);
    }

    // Central golden marble throne dais & baroque parquet clock-dial rings for the rotating Long Table
    gfx.fillStyle(0x5c4417, 0.92);
    gfx.fillCircle(cx, cy, 206);
    gfx.fillStyle(0x7c5d22, 0.92);
    gfx.fillCircle(cx, cy, 174);
    gfx.fillStyle(0x7f1d1d, 0.85);
    gfx.fillCircle(cx, cy, 124);
    gfx.lineStyle(6, 0xfacc15, 0.92);
    gfx.strokeCircle(cx, cy, 206);
    gfx.lineStyle(2, 0xfef08a, 0.72);
    gfx.strokeCircle(cx, cy, 174);
    gfx.lineStyle(3, 0xfacc15, 0.78);
    gfx.strokeCircle(cx, cy, 124);
    // 12 golden clock-hour inlaid rays on the central dais
    gfx.lineStyle(2, 0xfacc15, 0.42);
    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * Math.PI * 2;
      gfx.lineBetween(
        cx + Math.cos(a) * 126,
        cy + Math.sin(a) * 126,
        cx + Math.cos(a) * 204,
        cy + Math.sin(a) * 204,
      );
    }
    gfx.lineStyle(2, 0xeab308, 0.36);
    gfx.strokeCircle(cx, cy, 430); // Long table outer sweep hint ring

    // 12 ornate gilded palace marble columns framing the north & south colonnades
    for (let px = left + 120; px <= cx + hallHalfW - 120; px += 220) {
      for (const py of [top + 42, cy + hallHalfH - 42]) {
        gfx.fillStyle(0x1f160a, 0.72);
        gfx.fillCircle(px + 5, py + 6, 30);
        gfx.fillStyle(0xfef3c7, 0.96);
        gfx.fillCircle(px, py, 25);
        gfx.lineStyle(4, 0xd97706, 0.98);
        gfx.strokeCircle(px, py, 25);
        gfx.fillStyle(0xfacc15, 0.95);
        gfx.fillCircle(px, py, 10);
        gfx.fillStyle(0xffffff, 0.65);
        gfx.fillCircle(px - 6, py - 6, 5);
      }
    }

    // 4 Grand Arched Kremlin Windows on North/South/West/East walls (exact visual anchors for Phase 3 Open Windows!)
    const windowFrames = [
      { x: cx - 70, y: top + 6, w: 140, h: 24, lightX: cx - 58, lightY: top + 30, lw: 116, lh: 84 },
      {
        x: cx - 70,
        y: cy + hallHalfH - 30,
        w: 140,
        h: 24,
        lightX: cx - 58,
        lightY: cy + hallHalfH - 114,
        lw: 116,
        lh: 84,
      },
      {
        x: left + 6,
        y: cy - 70,
        w: 24,
        h: 140,
        lightX: left + 30,
        lightY: cy - 58,
        lw: 84,
        lh: 116,
      },
      {
        x: cx + hallHalfW - 30,
        y: cy - 70,
        w: 24,
        h: 140,
        lightX: cx + hallHalfW - 114,
        lightY: cy - 58,
        lw: 84,
        lh: 116,
      },
    ];
    for (const wf of windowFrames) {
      // Soft cool daylight shaft spilled onto the golden marble floor
      gfx.fillStyle(0x7dd3fc, 0.14);
      gfx.fillRect(wf.lightX, wf.lightY, wf.lw, wf.lh);
      // Window frame & sky glass
      gfx.fillStyle(0x0ea5e9, 0.82);
      gfx.fillRect(wf.x, wf.y, wf.w, wf.h);
      gfx.lineStyle(3, 0xfacc15, 0.95);
      gfx.strokeRect(wf.x, wf.y, wf.w, wf.h);
      // Mullion crossbars
      gfx.lineStyle(2, 0xfef08a, 0.8);
      if (wf.w > wf.h) {
        gfx.lineBetween(wf.x + wf.w * 0.33, wf.y, wf.x + wf.w * 0.33, wf.y + wf.h);
        gfx.lineBetween(wf.x + wf.w * 0.66, wf.y, wf.x + wf.w * 0.66, wf.y + wf.h);
      } else {
        gfx.lineBetween(wf.x, wf.y + wf.h * 0.33, wf.x + wf.w, wf.y + wf.h * 0.33);
        gfx.lineBetween(wf.x, wf.y + wf.h * 0.66, wf.x + wf.w, wf.y + wf.h * 0.66);
      }
    }
  }

  // Kremlin Media Tower 5-Floor Collapsing Skyscraper Arena (Mission 10)
  if (bp.isMediaTower) {
    const towerHalfW = 720;
    const towerHalfH = 540;
    const left = cx - towerHalfW;
    const top = cy - towerHalfH;
    const floor = bp.mediaTowerFloor;
    const tile = 90;

    if (floor === 5) {
      // Floor 5: Penthouse Diplomatic Suite (navy skyline, velvet drapes, Elysee phone booth)
      gfx.fillStyle(0x0f172a, 0.94);
      gfx.fillRect(left - 24, top - 24, towerHalfW * 2 + 48, towerHalfH * 2 + 48);
      for (let tx = left; tx < cx + towerHalfW; tx += tile) {
        for (let ty = top; ty < cy + towerHalfH; ty += tile) {
          const alt = ((Math.floor((tx - left) / tile) + Math.floor((ty - top) / tile)) & 1) === 0;
          gfx.fillStyle(alt ? 0x1e293b : 0x263549, 0.95);
          gfx.fillRect(tx, ty, tile, tile);
        }
      }
      gfx.fillStyle(0x7f1d1d, 0.85);
      gfx.fillRect(cx - 120, top + 30, 240, towerHalfH * 2 - 60);
      gfx.lineStyle(4, 0xfacc15, 0.85);
      gfx.strokeRect(left, top, towerHalfW * 2, towerHalfH * 2);
      // North Élysée Phone Booth landmark
      gfx.fillStyle(0x1d4ed8, 0.95);
      gfx.fillRect(cx - 34, top + 28, 68, 56);
      gfx.lineStyle(3, 0xfacc15, 0.95);
      gfx.strokeRect(cx - 34, top + 28, 68, 56);
    } else if (floor === 4) {
      // Floor 4: Imperial Map & Archive Room (sepia parchment map inlays, archival cabinets)
      gfx.fillStyle(0x271c12, 0.95);
      gfx.fillRect(left - 24, top - 24, towerHalfW * 2 + 48, towerHalfH * 2 + 48);
      for (let tx = left; tx < cx + towerHalfW; tx += tile) {
        for (let ty = top; ty < cy + towerHalfH; ty += tile) {
          const alt = ((Math.floor((tx - left) / tile) + Math.floor((ty - top) / tile)) & 1) === 0;
          gfx.fillStyle(alt ? 0x452f1c : 0x573b23, 0.94);
          gfx.fillRect(tx, ty, tile, tile);
        }
      }
      gfx.fillStyle(0xd6be8a, 0.28);
      gfx.fillCircle(cx, cy, 240);
      gfx.lineStyle(3, 0x92400e, 0.7);
      gfx.strokeCircle(cx, cy, 240);
      gfx.lineStyle(4, 0xd97706, 0.85);
      gfx.strokeRect(left, top, towerHalfW * 2, towerHalfH * 2);
    } else if (floor === 3) {
      // Floor 3: Moscow Broadcast Studio (golden-hour parquet, ON AIR red tally border, dolly tracks)
      gfx.fillStyle(0x18181b, 0.96);
      gfx.fillRect(left - 24, top - 24, towerHalfW * 2 + 48, towerHalfH * 2 + 48);
      for (let tx = left; tx < cx + towerHalfW; tx += tile) {
        for (let ty = top; ty < cy + towerHalfH; ty += tile) {
          const alt = ((Math.floor((tx - left) / tile) + Math.floor((ty - top) / tile)) & 1) === 0;
          gfx.fillStyle(alt ? 0x3b2416 : 0x4a2e1b, 0.94);
          gfx.fillRect(tx, ty, tile, tile);
        }
      }
      gfx.lineStyle(5, 0x94a3b8, 0.72);
      gfx.lineBetween(left + 90, cy - 170, cx + towerHalfW - 90, cy - 170);
      gfx.lineBetween(left + 90, cy + 170, cx + towerHalfW - 90, cy + 170);
      gfx.fillStyle(0x9a3412, 0.78);
      gfx.fillEllipse(cx, cy, 340, 200);
      gfx.lineStyle(6, 0xef4444, 0.92);
      gfx.strokeRect(left, top, towerHalfW * 2, towerHalfH * 2);
    } else if (floor === 2) {
      // Floor 2: Moscow Supermarket Atrium (bright checkered grocery tiles, aisle runners)
      gfx.fillStyle(0x1e293b, 0.94);
      gfx.fillRect(left - 24, top - 24, towerHalfW * 2 + 48, towerHalfH * 2 + 48);
      for (let tx = left; tx < cx + towerHalfW; tx += tile) {
        for (let ty = top; ty < cy + towerHalfH; ty += tile) {
          const alt = ((Math.floor((tx - left) / tile) + Math.floor((ty - top) / tile)) & 1) === 0;
          gfx.fillStyle(alt ? 0xe2e8f0 : 0xcbd5e1, 0.88);
          gfx.fillRect(tx, ty, tile, tile);
        }
      }
      gfx.fillStyle(0x16a34a, 0.78);
      gfx.fillRect(cx - 420, cy - 230, 260, 42);
      gfx.fillRect(cx + 160, cy - 230, 260, 42);
      gfx.fillStyle(0xf59e0b, 0.78);
      gfx.fillRect(cx - 420, cy + 190, 260, 42);
      gfx.fillRect(cx + 160, cy + 190, 260, 42);
      gfx.lineStyle(5, 0x22c55e, 0.88);
      gfx.strokeRect(left, top, towerHalfW * 2, towerHalfH * 2);
    } else {
      // Floor 1: Propaganda Lobby & Teleprompter Vault (cracked marble, sparking racks, smashed payphone)
      gfx.fillStyle(0x090d16, 0.96);
      gfx.fillRect(left - 24, top - 24, towerHalfW * 2 + 48, towerHalfH * 2 + 48);
      for (let tx = left; tx < cx + towerHalfW; tx += tile) {
        for (let ty = top; ty < cy + towerHalfH; ty += tile) {
          const alt = ((Math.floor((tx - left) / tile) + Math.floor((ty - top) / tile)) & 1) === 0;
          gfx.fillStyle(alt ? 0x1e293b : 0x334155, 0.92);
          gfx.fillRect(tx, ty, tile, tile);
        }
      }
      gfx.lineStyle(3, 0x38bdf8, 0.45);
      gfx.strokeCircle(cx, cy, 220);
      gfx.lineStyle(2, 0xf43f5e, 0.55);
      gfx.lineBetween(left + 40, top + 40, cx + towerHalfW - 40, cy + towerHalfH - 40);
      gfx.lineBetween(cx + towerHalfW - 40, top + 40, left + 40, cy + towerHalfH - 40);
      gfx.lineStyle(6, 0x38bdf8, 0.85);
      gfx.strokeRect(left, top, towerHalfW * 2, towerHalfH * 2);
    }
  }

  // Central Crossroads cobbled muster circle & pixel directional signpost
  if (
    !bp.isRussianCity &&
    !bp.isTikTokSuburb &&
    !bp.isParadeGround &&
    !bp.isGoldenHall &&
    !bp.isMediaTower &&
    !bp.isUralBunker
  ) {
    gfx.fillStyle(0x6e5d3e, 0.26);
    gfx.fillCircle(cx, cy, 170);
    gfx.lineStyle(3, 0x8c7853, 0.32);
    gfx.strokeCircle(cx, cy, 166);
  }

  // Subtle tactical earthwork circles under each Rally Flag Stronghold
  for (const rf of bp.rallyFlags) {
    gfx.fillStyle(0x5c4d32, 0.24);
    gfx.fillCircle(rf.x, rf.y, 44);
    gfx.lineStyle(2, 0x8c7853, 0.35);
    gfx.strokeCircle(rf.x, rf.y, 44);
  }

  // 2. Organic Multi-Lobed Rasputitsa Mud Bogs (dark glossy bog clusters with water sheen & reed tufts)
  for (const mud of bp.mudHazards) {
    if (
      (bp.isGoldenHall || bp.isMediaTower || bp.isUralBunker) &&
      Math.abs(mud.x - cx) < 900 &&
      Math.abs(mud.y - cy) < 700
    ) {
      continue;
    }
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

  if (!bp.isTikTokSuburb && !bp.isGoldenHall && !bp.isUralBunker) {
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
  }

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

  // 3. Eerie Drifting Twilight Mist Wisps & Firefly Motes across Haunted Birchwood Hollow (Mission 6)
  if (bp.isBirchForest) {
    const viewW = maxX - minX;
    const viewH = maxY - minY;
    for (let i = 0; i < 14; i++) {
      const mx = minX + ((i * 277 + timeSurvived * (16 + (i % 4) * 5)) % Math.max(1, viewW));
      const my =
        minY +
        ((i * 193 + Math.sin(timeSurvived * 0.65 + i * 1.3) * 34 + viewH) % Math.max(1, viewH));
      const pulse = 0.08 + Math.sin(timeSurvived * 1.4 + i) * 0.035;
      waterGfx.fillStyle(i % 3 === 0 ? 0x5eead4 : 0x4ade80, pulse);
      waterGfx.fillEllipse(mx, my, 128 + (i % 3) * 38, 30 + (i % 2) * 14);
      // Tiny glowing twilight forest firefly mote
      waterGfx.fillStyle(0xbbf7d0, 0.45 + Math.sin(timeSurvived * 4 + i * 2.1) * 0.3);
      waterGfx.fillCircle(mx + Math.cos(timeSurvived + i) * 26, my - 12, 2.2);
    }
  }

  // 4. Drifting Ruined City Ash & Glowing Imperial Embers (Mission 7)
  if (bp.isRussianCity) {
    const viewW = maxX - minX;
    const viewH = maxY - minY;
    for (let i = 0; i < 16; i++) {
      const ex = minX + ((i * 233 + timeSurvived * (24 + (i % 5) * 7)) % Math.max(1, viewW));
      const ey =
        minY + ((i * 181 - timeSurvived * (14 + (i % 3) * 6) + viewH * 10) % Math.max(1, viewH));
      const glow = 0.35 + Math.sin(timeSurvived * 5 + i * 1.7) * 0.25;
      waterGfx.fillStyle(i % 3 === 0 ? 0xfacc15 : 0xff5400, glow);
      waterGfx.fillCircle(ex, ey, i % 4 === 0 ? 2.6 : 1.8);
    }
  }
}
