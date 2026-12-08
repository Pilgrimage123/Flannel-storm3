import { DEMO_MOVIE_HD_HEIGHT, DEMO_MOVIE_HD_WIDTH } from "../demoMovie";
import {
  applyChunkyOutline,
  applyDirectionalRimLight,
  bayerPick,
  fillBayerVGrad,
  fillPixelEllipse,
  fillPixelQuad,
  fillWoodGrain,
  INK,
  makeCanvas,
  mirrorCanvasX,
  px,
  SOR_INK,
  SOR_WARM_INK,
  WARM_INK,
} from "./demoMoviePixelArt";

export interface PortholeSpec {
  readonly cx: number;
  readonly cy: number;
  readonly rx: number;
  readonly ry: number;
}

export const CABIN_PORTHOLES: readonly PortholeSpec[] = [
  { cx: 88, cy: 128, rx: 33, ry: 42 },
  { cx: 224, cy: 128, rx: 33, ry: 42 },
  { cx: 366, cy: 128, rx: 33, ry: 42 },
] as const;

// Canonical anchor coordinates for cockpit avionics and full-body facial overlays
export const COCKPIT_RADAR_CENTER = { x: 584, y: 168, r: 10 } as const;

export const PAVEL_FULL_ANCHORS = {
  leftEyeX: 46,
  rightEyeX: 70,
  eyeY: 46,
  leftEyeW: 13,
  rightEyeW: 12,
  eyeH: 7,
  mouthX: 54,
  mouthY: 74,
  sweatX: 28,
  sweatY: 28,
  veinX: 74,
  veinY: 26,
  mustacheX: 74,
  mustacheY: 66,
  shadesX: 40,
  shadesY: 43,
  exclaimX: 44,
  exclaimY: -36,
} as const;

export const EVA_FULL_ANCHORS = {
  mouthX: 90,
  mouthY: 72,
  stormX: 108,
  stormY: -12,
} as const;

export interface DemoMovieIntroSprites {
  cabinBackdrop: HTMLCanvasElement;
  portholeOverlay: HTMLCanvasElement;
  goldenSky: HTMLCanvasElement;
  cloudFar: HTMLCanvasElement;
  cloudMid: HTMLCanvasElement;
  cloudNear: HTMLCanvasElement;
  armchairLeftBack: HTMLCanvasElement;
  armchairLeftArm: HTMLCanvasElement;
  armchairRightBack: HTMLCanvasElement;
  armchairRightArm: HTMLCanvasElement;
  mahoganyTable: HTMLCanvasElement;
  cocktailGlass: HTMLCanvasElement;
  parisCatalog: HTMLCanvasElement;
  heldNewspaper: HTMLCanvasElement;
  pavelFront: HTMLCanvasElement;
  pavelTurn: HTMLCanvasElement;
  pavelRising: HTMLCanvasElement;
  pavelStandingWalk: readonly [
    HTMLCanvasElement,
    HTMLCanvasElement,
    HTMLCanvasElement,
    HTMLCanvasElement,
    HTMLCanvasElement,
    HTMLCanvasElement,
  ];
  evaBored: HTMLCanvasElement;
  evaLowered: HTMLCanvasElement;
  evaShocked: HTMLCanvasElement;
  pilotTurned: HTMLCanvasElement;
  pilotGlanceBack: HTMLCanvasElement;
  frontPageBroadsheet: HTMLCanvasElement;
}

/**
 * Neon-Noir Sunset-Magenta & Amber-Gold Bayer-dithered sky square (144x144).
 */
function buildGoldenHourSky(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(144, 144);
  fillBayerVGrad(ctx, 0, 0, 144, 144, [
    "#1e1b4b",
    "#4c1d95",
    "#9d174d",
    "#ec4899",
    "#f97316",
    "#fbbf24",
    "#fde047",
    "#fef9c3",
  ]);
  for (let dy = -24; dy <= 24; dy++) {
    for (let dx = -24; dx <= 24; dx++) {
      const dist = Math.hypot(dx, dy);
      if (dist < 11) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(92 + dx, 84 + dy, 1, 1);
      } else if (dist < 22) {
        const t = 1 - (dist - 11) / 11;
        if (bayerPick(92 + dx, 84 + dy, t, "0", "1") === "1") {
          ctx.fillStyle = "#fde047";
          ctx.fillRect(92 + dx, 84 + dy, 1, 1);
        }
      }
    }
  }
  return c;
}

/**
 * Volumetric 16-bit arcade cumulus cloud builders with hot sunset-magenta & gold rim-lights.
 */
function buildCloudLayer(tier: "far" | "mid" | "near"): HTMLCanvasElement {
  const w = tier === "near" ? 104 : tier === "mid" ? 84 : 72;
  const h = tier === "near" ? 40 : tier === "mid" ? 30 : 22;
  const [c, ctx] = makeCanvas(w, h);

  const puffs: ReadonlyArray<readonly [number, number, number, number]> =
    tier === "near"
      ? [
          [26, 23, 20, 11],
          [48, 17, 22, 14],
          [70, 21, 19, 12],
          [84, 26, 14, 8],
          [16, 27, 13, 7],
        ]
      : tier === "mid"
        ? [
            [20, 18, 16, 8],
            [39, 13, 18, 10],
            [58, 17, 16, 8],
            [70, 21, 10, 6],
          ]
        : [
            [18, 13, 15, 5],
            [36, 10, 18, 6],
            [54, 13, 14, 5],
          ];

  const shadowCol = tier === "near" ? "#7e22ce" : tier === "mid" ? "#9d174d" : "#be185d";
  const midCol = tier === "near" ? "#f472b6" : tier === "mid" ? "#fb923c" : "#f9a8d4";
  const litCol = tier === "near" ? "#fde047" : tier === "mid" ? "#fef08a" : "#fde68a";
  const rimCol = "#fffbeb";

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let bestNormY = 99;
      let inside = false;
      for (const [cx, cy, rx, ry] of puffs) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) {
          inside = true;
          const relY = (y - (cy - ry)) / (ry * 2);
          if (relY < bestNormY) bestNormY = relY;
        }
      }
      if (!inside) continue;
      let col: string;
      if (bestNormY < 0.16) {
        col = bayerPick(x, y, bestNormY / 0.16, rimCol, litCol);
      } else if (bestNormY < 0.54) {
        col = bayerPick(x, y, (bestNormY - 0.16) / 0.38, litCol, midCol);
      } else {
        col = bayerPick(x, y, (bestNormY - 0.54) / 0.46, midCol, shadowCol);
      }
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

/**
 * Full 640x360 Presidential Special Cabin Backdrop with punched-out oval portholes
 * and a realistic forward-right oriented cockpit interior (windshield, avionics console,
 * emerald CRT radar, yoke column, and rudder pedals ahead of the right-facing pilot!).
 */
function buildCabinBackdrop(): [HTMLCanvasElement, HTMLCanvasElement] {
  const [c, ctx] = makeCanvas(DEMO_MOVIE_HD_WIDTH, DEMO_MOVIE_HD_HEIGHT);
  const [ov, octx] = makeCanvas(DEMO_MOVIE_HD_WIDTH, DEMO_MOVIE_HD_HEIGHT);

  // 1. Curved Sunset-Lit Aviation Ceiling & Overhead Luggage Bins (y: 16..62)
  fillBayerVGrad(ctx, 0, 16, DEMO_MOVIE_HD_WIDTH, 46, [
    "#3b1d36",
    "#6b2d4a",
    "#a84a54",
    "#d97757",
    "#8c3845",
  ]);
  px(ctx, 0, 26, DEMO_MOVIE_HD_WIDTH, 1, "#4c1d3d");
  px(ctx, 0, 56, DEMO_MOVIE_HD_WIDTH, 2, "#2d1226");
  for (let bx = 26; bx <= 426; bx += 132) {
    px(ctx, bx, 26, 2, 31, "#4a1e38");
    px(ctx, bx + 2, 26, 1, 31, "#fbcfe8");
    px(ctx, bx + 54, 46, 24, 6, SOR_WARM_INK);
    px(ctx, bx + 55, 47, 22, 4, "#b45309");
    px(ctx, bx + 56, 47, 20, 2, "#fbbf24");
    px(ctx, bx + 57, 48, 18, 1, "#fef08a");
  }
  // Illuminated "FASTEN SEAT BELT" vintage aviation indicator panel
  px(ctx, 186, 30, 76, 15, SOR_WARM_INK);
  px(ctx, 187, 31, 74, 13, "#1b0c14");
  px(ctx, 189, 33, 34, 9, "#78350f");
  px(ctx, 190, 34, 32, 7, "#f59e0b");
  px(ctx, 193, 36, 26, 3, "#fef3c7");
  px(ctx, 227, 33, 32, 9, "#1e1b4b");
  px(ctx, 229, 35, 28, 5, "#312e81");
  px(ctx, 238, 36, 10, 3, "#f43f5e");

  for (const lx of [92, 224, 366]) {
    px(ctx, lx - 9, 53, 18, 5, "#4c1d3d");
    px(ctx, lx - 7, 54, 14, 3, "#fde047");
    px(ctx, lx - 4, 55, 8, 2, "#ffffff");
  }

  // 2. Deep Plum-Mahogany Crown Molding + Hot Amber Brass Strip (y: 58..67)
  fillWoodGrain(ctx, 0, 58, DEMO_MOVIE_HD_WIDTH, 9, ["#1b0e1e", "#381624", "#5e2124", "#8a3228"]);
  px(ctx, 0, 58, DEMO_MOVIE_HD_WIDTH, 1, SOR_WARM_INK);
  px(ctx, 0, 62, DEMO_MOVIE_HD_WIDTH, 2, "#f59e0b");
  px(ctx, 0, 62, DEMO_MOVIE_HD_WIDTH, 1, "#fef08a");
  px(ctx, 0, 66, DEMO_MOVIE_HD_WIDTH, 1, SOR_WARM_INK);

  // 3. Sunset-Tinted Quilted Bulkhead Wall (y: 67..218)
  fillBayerVGrad(ctx, 0, 67, 468, 151, ["#c7897b", "#b56e69", "#9b525a", "#78384a", "#4d233a"]);
  for (let y = 72; y < 214; y++) {
    for (let x = 8; x < 462; x++) {
      const m1 = (x + y) % 24;
      const m2 = (x - y + 480) % 24;
      if (m1 === 0 || m2 === 0) {
        if ((x + y) % 2 === 0) {
          ctx.fillStyle = "#5c253d";
          ctx.fillRect(x, y, 1, 1);
        }
      } else if (m1 === 1 || m2 === 1) {
        if ((x + y) % 3 === 0) {
          ctx.fillStyle = "#fbcfe8";
          ctx.fillRect(x, y, 1, 1);
        }
      }
      if (m1 === 0 && m2 === 0) {
        ctx.fillStyle = "#3f172c";
        ctx.fillRect(x, y, 2, 2);
        ctx.fillStyle = "#fde68a";
        ctx.fillRect(x - 1, y - 1, 1, 1);
      }
    }
  }

  for (const lx of [92, 224, 366]) {
    for (let dy = 0; dy < 44; dy++) {
      const half = 14 + Math.floor(dy * 0.85);
      const t = (1 - dy / 44) * 0.42;
      for (let dx = -half; dx <= half; dx++) {
        const edge = 1 - Math.abs(dx) / Math.max(1, half);
        if (bayerPick(lx + dx, 67 + dy, t * edge, "0", "1") === "1") {
          ctx.fillStyle = dy < 16 ? "#fef08a" : "#f472b6";
          ctx.fillRect(lx + dx, 67 + dy, 1, 1);
        }
      }
    }
  }

  // Vertical Walnut Pilasters separating cabin bays
  for (const pxCol of [16, 150, 290, 434]) {
    fillWoodGrain(ctx, pxCol, 67, 14, 151, ["#1b0e1e", "#381624", "#5e2124", "#8a3228"], false);
    px(ctx, pxCol, 67, 1, 151, SOR_WARM_INK);
    px(ctx, pxCol + 13, 67, 1, 151, SOR_WARM_INK);
    px(ctx, pxCol + 2, 67, 1, 151, "#f59e0b");
    px(ctx, pxCol + 11, 67, 1, 151, "#1b0e1e");
  }

  // Mounted Czech Presidential Coat-of-Arms Brass Crest Plaque on Center Pilaster
  px(ctx, 281, 100, 32, 38, WARM_INK);
  px(ctx, 282, 101, 30, 36, "#78350f");
  px(ctx, 284, 103, 26, 32, "#b45309");
  px(ctx, 285, 104, 24, 30, "#fbbf24");
  px(ctx, 287, 106, 20, 26, "#7f1d1d");
  px(ctx, 288, 107, 9, 12, "#dc2626");
  px(ctx, 297, 107, 9, 12, "#1d4ed8");
  px(ctx, 288, 119, 9, 12, "#f59e0b");
  px(ctx, 297, 119, 9, 12, "#dc2626");
  px(ctx, 290, 109, 5, 8, "#ffffff");
  px(ctx, 291, 110, 3, 2, "#fde047");
  px(ctx, 299, 109, 5, 7, "#ef4444");
  px(ctx, 300, 111, 3, 2, "#ffffff");
  px(ctx, 290, 121, 5, 7, "#111827");
  px(ctx, 299, 121, 5, 8, "#ffffff");
  px(ctx, 283, 102, 2, 2, "#fef08a");
  px(ctx, 309, 102, 2, 2, "#fef08a");
  px(ctx, 283, 134, 2, 2, "#fef08a");
  px(ctx, 309, 134, 2, 2, "#fef08a");

  // 4. Deep Mahogany Wainscot & Hot Brass Dado Rail (y: 218..246)
  fillWoodGrain(ctx, 0, 218, 468, 28, ["#1b0e1e", "#381624", "#5e2124", "#8a3228"]);
  px(ctx, 0, 218, 468, 1, SOR_WARM_INK);
  px(ctx, 0, 219, 468, 2, "#f59e0b");
  px(ctx, 0, 219, 468, 1, "#fef08a");
  px(ctx, 0, 243, 468, 2, "#b45309");
  px(ctx, 0, 245, 468, 1, SOR_WARM_INK);
  for (let wx = 34; wx < 420; wx += 136) {
    px(ctx, wx, 224, 110, 15, "#1b0e1e");
    px(ctx, wx + 1, 225, 108, 13, "#5e2124");
    px(ctx, wx + 2, 226, 106, 1, "#fbbf24");
    px(ctx, wx + 2, 237, 106, 1, "#2d1226");
  }

  // 5. Deep Indigo Aviation Carpet & Crimson-Gold Aisle Runner (y: 246..360)
  for (let y = 246; y < DEMO_MOVIE_HD_HEIGHT; y++) {
    const depth = (y - 246) / (DEMO_MOVIE_HD_HEIGHT - 246);
    for (let x = 0; x < DEMO_MOVIE_HD_WIDTH; x++) {
      const weave = (x + y * 2) % 4 === 0;
      let col: string;
      if (y >= 288 && y <= 324) {
        if (y === 288 || y === 324) col = SOR_WARM_INK;
        else if (y === 290 || y === 291 || y === 321 || y === 322) {
          col = (x + y) % 3 === 0 ? "#fef08a" : "#f59e0b";
        } else {
          col = weave ? "#7f1d1d" : "#b91c1c";
        }
      } else {
        col = depth < 0.16 ? (weave ? "#0c0a18" : "#15122b") : weave ? "#1e1b4b" : "#28235c";
      }
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  px(ctx, 0, 246, DEMO_MOVIE_HD_WIDTH, 3, "#0c0a18");

  // 6. Half-Open Armored Cockpit Doorway & Forward-Right Oriented Flight Deck (x: 464..628, y: 66..280)
  px(ctx, 464, 66, 164, 214, WARM_INK);
  px(ctx, 466, 68, 160, 210, "#0b1120");
  // Subtle cockpit rear bulkhead paneling & overhead avionics shelf
  px(ctx, 498, 68, 128, 184, "#111827");
  px(ctx, 498, 68, 128, 18, "#1e293b");
  px(ctx, 502, 72, 118, 10, "#0f172a");
  // Overhead breaker & toggle switch bank
  for (let sx = 508; sx <= 596; sx += 8) {
    px(ctx, sx, 74, 4, 6, "#334155");
    px(ctx, sx + 1, 75, 2, 2, sx % 16 === 0 ? "#22c55e" : "#94a3b8");
  }

  // Forward-Right Sloped Cockpit Windshield (x: 562..624, y: 84..148) facing right toward flight path!
  for (let y = 84; y <= 148; y++) {
    const slope = Math.floor(((y - 84) / 64) * 16);
    const wx0 = 562 + slope;
    const wx1 = 624;
    const u = (y - 84) / 64;
    const stops = ["#1e3a8a", "#0284c7", "#38bdf8", "#fb923c", "#fde047"];
    const seg = Math.min(stops.length - 2, Math.floor(u * (stops.length - 1)));
    const lt = u * (stops.length - 1) - seg;
    for (let x = wx0; x <= wx1; x++) {
      ctx.fillStyle = bayerPick(x, y, lt, stops[seg]!, stops[seg + 1]!);
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Golden-hour horizon cloud streak visible ahead through windshield
  px(ctx, 588, 126, 34, 6, "#fff7ed");
  px(ctx, 594, 122, 24, 5, "#ffffff");
  px(ctx, 582, 132, 40, 4, "#fb923c");

  // Angled dark steel windshield pillar & glass reflection streaks
  for (let y = 82; y <= 150; y++) {
    const slope = Math.floor(((y - 82) / 68) * 16);
    px(ctx, 558 + slope, y, 5, 1, "#1e293b");
    px(ctx, 560 + slope, y, 1, 1, "#64748b");
  }
  px(ctx, 558, 82, 68, 3, "#1e293b");
  px(ctx, 570, 146, 56, 4, "#0f172a");
  // Center windshield divider mullion
  px(ctx, 606, 84, 3, 64, "#0f172a");
  px(ctx, 607, 84, 1, 64, "#475569");
  // Subtle diagonal glass reflections
  for (let i = 0; i < 16; i++) {
    px(ctx, 580 + i, 92 + i, 2, 1, "rgba(255,251,235,0.45)");
  }

  // Side cockpit quarter-window behind pilot's left shoulder (soft golden rim light)
  fillBayerVGrad(ctx, 502, 92, 48, 34, ["#1e3a8a", "#0284c7", "#38bdf8", "#fb923c"]);
  px(ctx, 500, 90, 52, 2, "#334155");
  px(ctx, 500, 126, 52, 2, "#334155");
  px(ctx, 500, 90, 2, 38, "#334155");
  px(ctx, 550, 90, 2, 38, "#334155");

  // Forward-Right Angled Glare-Shield & Avionics Console facing back-left toward the pilot!
  px(ctx, 560, 148, 66, 9, "#1e293b");
  px(ctx, 560, 148, 66, 2, "#64748b");
  px(ctx, 560, 156, 66, 2, "#090d16");
  // Warning annunciator LED strip along glare-shield
  px(ctx, 564, 151, 8, 3, "#f59e0b");
  px(ctx, 576, 151, 8, 3, "#ef4444");
  px(ctx, 588, 151, 8, 3, "#10b981");
  px(ctx, 600, 151, 14, 3, "#38bdf8");

  // Instrument console cabinet (x: 562..626, y: 158..224)
  px(ctx, 562, 158, 64, 68, "#162032");
  px(ctx, 564, 160, 60, 62, "#1e293b");
  px(ctx, 562, 158, 2, 68, "#475569");

  // Emerald CRT Radar Bezel at COCKPIT_RADAR_CENTER (584, 168, r=10)
  fillPixelEllipse(ctx, COCKPIT_RADAR_CENTER.x, COCKPIT_RADAR_CENTER.y, 13, 13, "#090d16");
  fillPixelEllipse(ctx, COCKPIT_RADAR_CENTER.x, COCKPIT_RADAR_CENTER.y, 11, 11, "#064e3b");
  fillPixelEllipse(ctx, COCKPIT_RADAR_CENTER.x, COCKPIT_RADAR_CENTER.y, 10, 10, "#022c22");
  px(ctx, COCKPIT_RADAR_CENTER.x - 10, COCKPIT_RADAR_CENTER.y, 21, 1, "#065f46");
  px(ctx, COCKPIT_RADAR_CENTER.x, COCKPIT_RADAR_CENTER.y - 10, 1, 21, "#065f46");

  // Attitude Horizon & Airspeed Dials to the right of radar
  px(ctx, 602, 160, 20, 18, "#090d16");
  px(ctx, 604, 162, 16, 7, "#0284c7");
  px(ctx, 604, 169, 16, 7, "#78350f");
  px(ctx, 604, 169, 16, 1, "#ffffff");
  px(ctx, 608, 168, 8, 2, "#fbbf24");

  fillPixelEllipse(ctx, 610, 190, 7, 7, "#090d16");
  fillPixelEllipse(ctx, 610, 190, 5, 5, "#1e293b");
  px(ctx, 610, 187, 1, 4, "#22c55e");

  // Pedestal Center Console, Control Yoke Column & Dual Throttle Quadrant
  px(ctx, 568, 184, 28, 38, "#0f172a");
  px(ctx, 570, 186, 24, 34, "#1e293b");
  // Static throttle housing slot & base levers
  px(ctx, 574, 188, 18, 10, "#090d16");
  px(ctx, 577, 189, 3, 8, "#64748b");
  px(ctx, 585, 189, 3, 8, "#64748b");
  // Steel Yoke Column rising from cockpit floor up to pilot's hands
  px(ctx, 564, 194, 6, 58, "#334155");
  px(ctx, 565, 194, 2, 58, "#94a3b8");

  // Ribbed Dark Aviation Flight Deck Floor & Steel Rudder Pedals (y: 250..278)
  px(ctx, 498, 250, 128, 28, "#0f172a");
  for (let fy = 252; fy < 276; fy += 4) {
    px(ctx, 500, fy, 124, 1, "#1e293b");
  }
  // Steel rudder pedals ahead of pilot's boots
  px(ctx, 584, 252, 8, 14, "#475569");
  px(ctx, 585, 253, 5, 12, "#94a3b8");
  px(ctx, 594, 254, 8, 12, "#334155");

  // Half-Open Brushed-Steel Armored Door Leaf (x: 466..498, y: 68..276)
  for (let y = 68; y < 276; y++) {
    for (let x = 466; x < 498; x++) {
      const streak = ((x * 13 + y * 3) & 7) === 0;
      const edgeHi = x < 470;
      const edgeLo = x > 493;
      ctx.fillStyle = edgeHi ? "#cbd5e1" : edgeLo ? "#475569" : streak ? "#94a3b8" : "#64748b";
      ctx.fillRect(x, y, 1, 1);
    }
  }
  px(ctx, 466, 68, 32, 2, "#e2e8f0");
  px(ctx, 497, 68, 1, 208, INK);
  for (let ly = 86; ly <= 110; ly += 6) {
    px(ctx, 471, ly, 20, 2, "#334155");
    px(ctx, 471, ly + 2, 20, 1, "#cbd5e1");
  }
  px(ctx, 486, 158, 8, 28, WARM_INK);
  px(ctx, 487, 159, 6, 26, "#b45309");
  px(ctx, 488, 160, 2, 24, "#fde047");
  px(ctx, 488, 190, 5, 5, WARM_INK);
  px(ctx, 489, 191, 3, 3, "#fbbf24");
  px(ctx, 468, 252, 28, 18, "#1e293b");
  for (let hx = 468; hx < 496; hx += 7) {
    px(ctx, hx, 256, 3, 10, "#eab308");
  }
  // Threshold door sill shadow onto cabin carpet
  px(ctx, 464, 276, 164, 4, "#090d16");

  // Right wall trim strip beyond cockpit door (x: 626..640)
  fillWoodGrain(ctx, 626, 67, 14, 181, ["#3d190a", "#5c2610", "#7c3415", "#9a451e"], false);

  // 7. Punch transparent holes for the 3 oval portholes & build crisp layered porthole frames on overlay!
  for (const p of CABIN_PORTHOLES) {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    fillPixelEllipse(ctx, p.cx, p.cy, p.rx, p.ry, "#000000");
    ctx.restore();

    for (let dy = -p.ry - 8; dy <= p.ry + 8; dy++) {
      for (let dx = -p.rx - 8; dx <= p.rx + 8; dx++) {
        const dIn = (dx * dx) / (p.rx * p.rx) + (dy * dy) / (p.ry * p.ry);
        if (dIn <= 1) continue;
        const dGasket =
          (dx * dx) / ((p.rx + 2) * (p.rx + 2)) + (dy * dy) / ((p.ry + 2) * (p.ry + 2));
        const dIvory =
          (dx * dx) / ((p.rx + 5) * (p.rx + 5)) + (dy * dy) / ((p.ry + 5) * (p.ry + 5));
        const dBrass =
          (dx * dx) / ((p.rx + 7) * (p.rx + 7)) + (dy * dy) / ((p.ry + 7) * (p.ry + 7));
        const dOut = (dx * dx) / ((p.rx + 8) * (p.rx + 8)) + (dy * dy) / ((p.ry + 8) * (p.ry + 8));
        let col: string | null = null;
        if (dGasket <= 1) {
          col = dy > 14 ? "#d97706" : "#1e293b";
        } else if (dIvory <= 1) {
          col = dy > 8 ? "#fef3c7" : dy < -14 ? "#bfa982" : "#f5ebd2";
        } else if (dBrass <= 1) {
          col = dx + dy < 0 ? "#fde047" : "#92400e";
        } else if (dOut <= 1) {
          col = WARM_INK;
        }
        if (col) {
          octx.fillStyle = col;
          octx.fillRect(p.cx + dx, p.cy + dy, 1, 1);
        }
      }
    }

    for (let dy = -p.ry; dy <= -p.ry + 10; dy++) {
      const span = Math.floor(p.rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (p.ry * p.ry))));
      const col = dy === -p.ry + 10 ? "#78350f" : (dy & 1) === 0 ? "#e7dcc0" : "#cfc09d";
      px(octx, p.cx - span, p.cy + dy, span * 2 + 1, 1, col);
    }
    px(octx, p.cx - 6, p.cy - p.ry + 9, 12, 3, "#b45309");
    px(octx, p.cx - 4, p.cy - p.ry + 10, 8, 1, "#fde047");

    octx.fillStyle = "rgba(255, 251, 235, 0.36)";
    for (let i = -18; i <= 18; i++) {
      const gx = p.cx - 12 + i;
      const gy = p.cy - 8 + i;
      if ((gx - p.cx) ** 2 / (p.rx - 3) ** 2 + (gy - p.cy) ** 2 / (p.ry - 3) ** 2 < 1) {
        octx.fillRect(gx, gy, 2, 1);
        octx.fillRect(gx + 8, gy - 4, 1, 1);
      }
    }
  }

  return [c, ov];
}

/**
 * Side-3/4 Facing Tufted Cognac Leather Aviation Club Armchair (148x172 native 1px).
 * Returns [backAndSeatLayer, foregroundArmrestLayer] so full-body seated characters sit
 * genuinely INSIDE the chair with hips tucked behind the near armrest and legs/elbows free!
 */
function buildSideClubArmchair(): [HTMLCanvasElement, HTMLCanvasElement] {
  const [backC, bctx] = makeCanvas(148, 172);
  const [armC, actx] = makeCanvas(148, 172);

  // 1. Far-side tapered mahogany legs (drawn behind cushion)
  px(bctx, 32, 140, 10, 24, "#381508");
  px(bctx, 34, 140, 4, 22, "#6b2b11");
  px(bctx, 33, 159, 8, 5, "#b45309"); // brass ferrule

  px(bctx, 114, 138, 10, 26, "#381508");
  px(bctx, 116, 138, 4, 24, "#6b2b11");
  px(bctx, 115, 159, 8, 5, "#b45309");

  // 2. Far-side rolled leather armrest (behind seated character's far thigh)
  px(bctx, 64, 86, 58, 28, "#5c210b");
  px(bctx, 66, 87, 54, 10, "#9a3412");
  px(bctx, 68, 88, 50, 4, "#d97706");

  // 3. Tall Sculpted Side-3/4 Tufted Cognac Leather Wingback & Headrest (x: 6..68, y: 8..140)
  for (let y = 8; y <= 138; y++) {
    const lean = Math.round(((y - 8) / 130) * 14);
    const x0 = 6 + lean;
    const x1 = 56 + lean + (y < 24 ? -Math.round((24 - y) * 0.4) : 0);
    for (let x = x0; x <= x1; x++) {
      const dxL = x - x0;
      const dxR = x1 - x;
      let col: string;
      if (y < 14) {
        col = bayerPick(x, y, (y - 8) / 6, "#fbbf24", "#c25918");
      } else if (dxL < 10) {
        // Outer curved leather shell (back edge)
        col = bayerPick(x, y, dxL / 10, "#4a1907", "#782b0f");
      } else if (dxR < 7) {
        // Sunlit inner bolster edge facing table
        col = bayerPick(x, y, dxR / 7, "#c25918", "#9a3412");
      } else {
        // Diamond-tufted inner leather cushion
        const tx = ((x - 12) % 20) - 10;
        const ty = ((y - 18) % 22) - 11;
        const d = Math.abs(tx) / 10 + Math.abs(ty) / 11;
        if (d > 0.9) col = "#4a1907";
        else if (d > 0.7) col = "#6e270d";
        else if (ty < -2) col = bayerPick(x, y, 0.5, "#b45309", "#9a3412");
        else col = "#8a3210";
      }
      bctx.fillStyle = col;
      bctx.fillRect(x, y, 1, 1);
    }
  }
  // Tuft buttons inside backrest
  for (let by = 29; by <= 106; by += 22) {
    const lean = Math.round(((by - 8) / 130) * 14);
    for (const bxOff of [26, 46]) {
      const bx = bxOff + lean;
      px(bctx, bx - 2, by - 2, 4, 4, "#3b1305");
      px(bctx, bx - 1, by - 1, 2, 2, "#b45309");
      px(bctx, bx - 1, by - 1, 1, 1, "#fbbf24");
    }
  }

  // Folded White Embroidered Antimacassar Cloth draped over the headrest
  px(bctx, 22, 10, 36, 32, "#d6ccb4");
  px(bctx, 24, 11, 32, 29, "#f8f4e8");
  px(bctx, 24, 11, 32, 5, "#ffffff");
  px(bctx, 22, 41, 36, 2, "#5c210b");
  px(bctx, 26, 37, 28, 1, "#d97706");
  // Miniature gold Czech lion crest
  px(bctx, 37, 21, 7, 9, "#d97706");
  px(bctx, 39, 23, 3, 5, "#fde047");

  // 4. Deep Padded Horizontal Seat Cushion (x: 42..126, y: 114..142)
  for (let y = 114; y <= 140; y++) {
    const t = (y - 114) / 26;
    for (let x = 42; x <= 126; x++) {
      let col: string;
      if (y < 120) col = bayerPick(x, y, (y - 114) / 6, "#d97706", "#b45309");
      else if (x > 118) col = bayerPick(x, y, (x - 118) / 8, "#9a3412", "#5c210b");
      else col = bayerPick(x, y, t, "#9a3412", "#5c210b");
      bctx.fillStyle = col;
      bctx.fillRect(x, y, 1, 1);
    }
  }
  // Leather piping seam on seat front
  px(bctx, 44, 115, 80, 1, "#fbbf24");
  px(bctx, 44, 134, 80, 2, "#3b1305");

  // Carved Mahogany Seat Apron & Near-Side Front/Back Tapered Legs
  fillWoodGrain(bctx, 20, 138, 106, 12, ["#381508", "#59220e", "#7a3214", "#9e461d"]);
  px(bctx, 20, 138, 106, 1, "#d97706");
  px(bctx, 20, 149, 106, 1, WARM_INK);

  // Near-side back leg (left) and front leg (right) landing firmly at y=168 (world y=314)
  px(bctx, 22, 148, 12, 20, "#381508");
  px(bctx, 24, 148, 5, 18, "#7c3415");
  px(bctx, 23, 162, 10, 6, "#d97706");
  px(bctx, 24, 163, 6, 3, "#fef08a");

  px(bctx, 106, 148, 12, 20, "#381508");
  px(bctx, 108, 148, 5, 18, "#7c3415");
  px(bctx, 107, 162, 10, 6, "#d97706");
  px(bctx, 108, 163, 6, 3, "#fef08a");

  applyDirectionalRimLight(backC, bctx, "#fde047", "top-left", "#ec4899");
  applyChunkyOutline(backC, bctx, SOR_WARM_INK, 2);

  // 5. Foreground Near-Side Rolled Leather Armrest & Side Bolster (drawn IN FRONT OF character's hip!)
  // Top rolled bolster sits at y: 102..116 (world y: 248..262) so elbows rest cleanly ON TOP of it!
  for (let y = 102; y <= 148; y++) {
    const x0 = 16;
    const x1 = y < 118 ? 86 : 84;
    for (let x = x0; x <= x1; x++) {
      let col: string;
      if (y < 107) col = bayerPick(x, y, (y - 102) / 5, "#fbbf24", "#c25918");
      else if (y < 115) col = bayerPick(x, y, (y - 107) / 8, "#c25918", "#8a3210");
      else if (x > 76) col = bayerPick(x, y, (x - 76) / 8, "#7c2d12", "#4a1907");
      else col = bayerPick(x, y, (y - 115) / 33, "#8a3210", "#4a1907");
      actx.fillStyle = col;
      actx.fillRect(x, y, 1, 1);
    }
  }
  // Curved front bolster medallion with brass upholstery studs
  fillPixelEllipse(actx, 81, 110, 7, 8, "#6e270d");
  fillPixelEllipse(actx, 80, 109, 5, 6, "#b45309");
  px(actx, 78, 106, 3, 2, "#fde047");
  for (let sy = 120; sy <= 144; sy += 6) {
    px(actx, 78, sy, 2, 2, "#fde047");
    px(actx, 78, sy + 1, 1, 1, "#b45309");
  }
  // Subtle mahogany bottom trim on armrest skirt
  px(actx, 18, 144, 66, 5, "#59220e");
  px(actx, 18, 144, 66, 1, "#d97706");

  applyDirectionalRimLight(armC, actx, "#fde047", "top-left");
  applyChunkyOutline(armC, actx, SOR_WARM_INK, 2);
  return [backC, armC];
}

/**
 * Polished Wood-Grained Mahogany Cabin Table with Brass Rail & Pedestal (98x90).
 */
function buildMahoganyTable(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(98, 90);

  // Brass pedestal column & bolted floor flange (lands cleanly at y=86 -> world y=312)
  px(ctx, 41, 22, 16, 56, "#78350f");
  px(ctx, 43, 22, 5, 56, "#f59e0b");
  px(ctx, 45, 22, 2, 56, "#fef08a");
  px(ctx, 52, 22, 4, 56, "#451a03");
  px(ctx, 24, 77, 50, 9, "#78350f");
  px(ctx, 26, 78, 46, 4, "#fbbf24");
  px(ctx, 28, 79, 42, 2, "#fef08a");

  // Mahogany tabletop with wood grain & golden-hour specular gleam
  fillWoodGrain(ctx, 4, 6, 90, 16, ["#3d1508", "#61240e", "#873515", "#ad4b20"]);
  for (let x = 12; x < 86; x++) {
    const gleam = Math.sin(((x - 12) / 74) * Math.PI);
    if (gleam > 0.35) {
      ctx.fillStyle = bayerPick(x, 8, gleam, "#ad4b20", "#f59e0b");
      ctx.fillRect(x, 8, 1, 2);
    }
  }
  px(ctx, 4, 5, 90, 2, "#d97706");
  px(ctx, 8, 5, 82, 1, "#fef08a");
  px(ctx, 4, 21, 90, 3, "#451a03");
  px(ctx, 6, 20, 86, 1, "#b45309");

  // White linen folded napkin & small porcelain saucer on left of table
  px(ctx, 14, 8, 20, 6, "#cbd5e1");
  px(ctx, 15, 8, 18, 4, "#ffffff");
  px(ctx, 17, 10, 14, 1, "#e2e8f0");

  applyDirectionalRimLight(c, ctx, "#fde047", "top");
  applyChunkyOutline(c, ctx, SOR_WARM_INK, 2);
  return c;
}

/**
 * Faceted Crystal Cocktail Glass with Sparkling Rose Drink, Ice Cubes, Lime & Striped Straw (36x46).
 */
function buildCocktailGlass(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(36, 46);

  // Red-and-white bendy striped straw leaning slightly right toward Eva
  for (let i = 0; i < 16; i++) {
    const col = Math.floor(i / 2) % 2 === 0 ? "#ef4444" : "#ffffff";
    px(ctx, 19 + Math.floor(i * 0.2), 4 + i, 2, 1, col);
  }
  px(ctx, 20, 3, 6, 2, "#ef4444");
  px(ctx, 22, 3, 2, 1, "#ffffff");

  // Tiny paper cocktail umbrella sticking out left side
  px(ctx, 12, 9, 1, 12, "#d97706");
  px(ctx, 6, 6, 11, 4, "#fbbf24");
  px(ctx, 8, 5, 7, 2, "#fde047");
  px(ctx, 10, 6, 3, 3, "#ec4899");

  // Green lime wedge perched on left rim
  fillPixelEllipse(ctx, 10, 16, 4, 4, "#15803d");
  fillPixelEllipse(ctx, 10, 16, 3, 3, "#86efac");
  px(ctx, 9, 15, 2, 2, "#dcfce7");

  // Crystal glass body (y: 16..37)
  px(ctx, 9, 16, 18, 22, "#bae6fd");
  px(ctx, 10, 17, 16, 20, "#e0f2fe");
  fillBayerVGrad(ctx, 10, 21, 16, 15, ["#fda4af", "#fb7185", "#f43f5e", "#be123c"]);
  px(ctx, 12, 22, 5, 5, "#ffe4e6");
  px(ctx, 13, 22, 3, 2, "#ffffff");
  px(ctx, 19, 25, 5, 5, "#fecdd3");
  px(ctx, 20, 25, 3, 2, "#ffffff");
  px(ctx, 11, 17, 2, 18, "rgba(255,255,255,0.7)");
  px(ctx, 23, 18, 1, 16, "rgba(255,255,255,0.45)");
  px(ctx, 10, 36, 16, 4, "#7dd3fc");
  px(ctx, 11, 37, 14, 2, "#e0f2fe");

  applyDirectionalRimLight(c, ctx, "#fde047", "top");
  applyChunkyOutline(c, ctx, SOR_WARM_INK, 2);
  return c;
}

/**
 * Illustrated Open "PAŘÍŽSKÉ BUTIKY" Luxury Fashion Catalog (96x42).
 */
function buildParisCatalog(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 42);

  px(ctx, 3, 5, 90, 33, "#9d174d");
  px(ctx, 5, 3, 86, 33, "#fdf2f8");
  fillBayerVGrad(ctx, 6, 4, 41, 31, ["#fce7f3", "#fbcfe8", "#f9a8d4"]);
  fillBayerVGrad(ctx, 49, 4, 41, 31, ["#ffffff", "#fdf2f8", "#fce7f3"]);
  px(ctx, 46, 3, 4, 33, "#db2777");
  px(ctx, 47, 3, 2, 33, "#831843");

  px(ctx, 7, 5, 39, 10, "#fff1f2");
  px(ctx, 50, 5, 39, 10, "#fff1f2");
  px(ctx, 7, 15, 39, 1, "#f472b6");
  px(ctx, 50, 15, 39, 1, "#f472b6");

  // Miniature pixel Eiffel Tower on left page
  px(ctx, 17, 18, 2, 13, "#831843");
  px(ctx, 16, 22, 4, 9, "#831843");
  px(ctx, 13, 27, 10, 4, "#831843");
  px(ctx, 16, 28, 4, 3, "#fbcfe8");
  px(ctx, 12, 31, 12, 2, "#be185d");
  px(ctx, 27, 19, 15, 2, "#9d174d");
  px(ctx, 27, 23, 13, 1, "#be185d");
  px(ctx, 27, 26, 14, 1, "#be185d");
  px(ctx, 27, 29, 11, 1, "#be185d");

  // Miniature Parisian handbag on right page
  px(ctx, 54, 21, 14, 10, "#be185d");
  px(ctx, 56, 23, 10, 6, "#ec4899");
  px(ctx, 58, 18, 6, 3, "#fbbf24");
  px(ctx, 60, 25, 2, 2, "#fde047");
  px(ctx, 71, 19, 14, 2, "#831843");
  px(ctx, 71, 23, 12, 1, "#9d174d");
  px(ctx, 71, 26, 4, 4, "#ec4899");
  px(ctx, 77, 26, 4, 4, "#fbbf24");
  px(ctx, 83, 26, 4, 4, "#1e293b");

  applyDirectionalRimLight(c, ctx, "#fde047", "top");
  applyChunkyOutline(c, ctx, SOR_WARM_INK, 2);
  return c;
}

/**
 * Held Unfolded Broadsheet Newspaper in Pavel's hands (96x64 native 1px).
 */
function buildHeldNewspaper(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 64);

  fillBayerVGrad(ctx, 8, 5, 39, 53, ["#faf5e4", "#f2e9cc", "#e3d6b2"]);
  fillBayerVGrad(ctx, 49, 5, 39, 53, ["#f6efd8", "#e8ddc0", "#d9caa2"]);
  px(ctx, 46, 5, 4, 53, "#a89872");
  px(ctx, 47, 5, 2, 53, "#78694b");

  px(ctx, 11, 9, 33, 7, "#18181b");
  px(ctx, 13, 11, 29, 3, "#dc2626");
  px(ctx, 52, 9, 33, 7, "#18181b");
  px(ctx, 54, 11, 29, 3, "#ffd60a");

  px(ctx, 11, 19, 33, 11, "#991b1b");
  px(ctx, 13, 21, 29, 3, "#ffffff");
  px(ctx, 13, 26, 22, 2, "#fde047");

  px(ctx, 11, 34, 16, 16, "#3f3a31");
  px(ctx, 13, 36, 12, 12, "#78716c");
  px(ctx, 16, 39, 6, 6, "#d6d3d1");
  for (let ly = 35; ly <= 50; ly += 3) {
    px(ctx, 30, ly, 14, 1, "#57534e");
  }
  for (let ly = 20; ly <= 50; ly += 4) {
    px(ctx, 53, ly, 31, 2, ly < 28 ? "#1c1917" : "#6b6356");
  }

  // Pavel's detailed 1px fingers gripping left & right paper margins
  px(ctx, 3, 25, 10, 16, "#cf8762");
  px(ctx, 4, 26, 8, 14, "#e8ab88");
  px(ctx, 5, 27, 5, 3, "#f9cfb4");
  px(ctx, 5, 32, 5, 3, "#f9cfb4");
  px(ctx, 5, 37, 5, 3, "#f9cfb4");

  px(ctx, 83, 25, 10, 16, "#cf8762");
  px(ctx, 84, 26, 8, 14, "#e8ab88");
  px(ctx, 86, 27, 5, 3, "#f9cfb4");
  px(ctx, 86, 32, 5, 3, "#f9cfb4");
  px(ctx, 86, 37, 5, 3, "#f9cfb4");

  applyDirectionalRimLight(c, ctx, "#fde047", "top");
  applyChunkyOutline(c, ctx, SOR_WARM_INK, 2);
  return c;
}

/**
 * Full-Body Seated Streets-of-Rage-2 + Big-Head Caricature Petr Pavel (172x214 native 1px).
 * ~50% enlarged heroic caricature head, broad brawler suit shoulders, 4-tone cel shading,
 * sunset-gold/magenta rim lighting, and chunky 2px ink outline.
 */
function buildPavelFullBody32Bit(turnRight: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(172, 214);
  const hs = turnRight ? 4 : 0;

  // 1. FAR (RIGHT) LEG: Seated thigh, bent knee, trouser calf, sock & black Oxford shoe
  fillPixelQuad(ctx, 78, 152, 134, 156, 22, "#0c0a18");
  fillPixelQuad(ctx, 80, 149, 132, 153, 14, "#1e1b4b");
  fillPixelQuad(ctx, 134, 157, 141, 198, 17, "#0c0a18");
  fillPixelQuad(ctx, 131, 157, 137, 196, 8, "#1e1b4b");
  px(ctx, 133, 195, 14, 7, "#1e1b4b");
  px(ctx, 136, 200, 10, 5, "#312e81");
  px(ctx, 133, 203, 30, 8, "#0c0a18");
  px(ctx, 135, 202, 24, 5, "#1e1b4b");
  px(ctx, 148, 203, 10, 2, "#94a3b8");
  px(ctx, 133, 209, 30, 2, "#581c2b");

  // 2. FAR (RIGHT) ARM reaching forward-right toward broadsheet
  fillPixelQuad(ctx, 88, 110, 120, 124, 17, "#0c0a18");
  fillPixelQuad(ctx, 90, 107, 118, 120, 8, "#1e1b4b");
  px(ctx, 118, 115, 6, 12, "#f8fafc");

  // 3. NEAR (LEFT) LEG: Seated charcoal trouser thigh, bent knee, calf, sock & Oxford shoe
  fillPixelQuad(ctx, 56, 156, 118, 160, 24, "#111827");
  fillPixelQuad(ctx, 58, 150, 116, 154, 12, "#312e81");
  fillPixelQuad(ctx, 60, 148, 112, 151, 5, "#6366f1");
  fillPixelQuad(ctx, 118, 161, 124, 202, 18, "#111827");
  fillPixelQuad(ctx, 114, 161, 119, 198, 8, "#312e81");
  px(ctx, 115, 198, 16, 5, "#1e1b4b");
  px(ctx, 118, 202, 10, 5, "#334155");
  px(ctx, 114, 205, 32, 8, "#0c0a18");
  px(ctx, 116, 204, 26, 5, "#1e1b4b");
  px(ctx, 128, 205, 12, 2, "#cbd5e1");
  px(ctx, 114, 211, 32, 2, "#581c2b");

  // 4. HEROIC STREETS-OF-RAGE-2 BROAD-SHOULDERED PRESIDENTIAL SUIT TORSO (y: 94..160)
  for (let y = 94; y <= 160; y++) {
    const t = Math.min(1, (y - 94) / 18);
    const leftX = Math.round(
      24 - Math.sin(t * Math.PI * 0.5) * 5 + (y > 134 ? (y - 134) * 0.28 : 0),
    );
    const rightX = Math.round(
      92 + Math.sin(t * Math.PI * 0.5) * 9 - (y > 136 ? (y - 136) * 0.16 : 0),
    );
    for (let x = leftX; x <= rightX; x++) {
      const dxL = x - leftX;
      const dxR = rightX - x;
      let col: string;
      if (dxL < 4 && y < 140) {
        col = dxL < 2 ? "#fbbf24" : "#4338ca";
      } else if (dxL < 16) {
        col = bayerPick(x, y, dxL / 16, "#312e81", "#1e1b4b");
      } else if (dxR < 14) {
        col = bayerPick(x, y, dxR / 14, "#0c0a18", "#15122b");
      } else {
        col = ((x + y) & 3) === 0 ? "#1e1b4b" : "#141229";
      }
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  px(ctx, 34, 156, 56, 4, "#0c0a18");
  px(ctx, 74, 142, 4, 4, "#fbbf24");

  // Crisp White Dress Shirt V-Front, Collar & Shadowed Crimson Silk Tie
  for (let y = 94; y <= 142; y++) {
    const vHalf = Math.max(1, Math.round(14 - (y - 94) * 0.25));
    const cx = 71;
    px(ctx, cx - vHalf, y, vHalf * 2 + 1, 1, y < 104 ? "#e2e8f0" : "#ffffff");
    px(ctx, cx - vHalf, y, 2, 1, "#cbd5e1");
    const lapelW = y < 120 ? 10 : 8;
    px(ctx, cx - vHalf - lapelW, y, lapelW, 1, "#1e1b4b");
    px(ctx, cx - vHalf - lapelW, y, 2, 1, "#4338ca");
    px(ctx, cx - vHalf - 1, y, 1, 1, "#0c0a18");
    px(ctx, cx + vHalf + 1, y, Math.max(4, lapelW - 2), 1, "#1e1b4b");
    px(ctx, cx + vHalf + 1, y, 1, 1, "#0c0a18");
  }
  px(ctx, 56, 92, 13, 7, "#ffffff");
  px(ctx, 73, 92, 12, 7, "#f1f5f9");

  // Crimson Presidential Silk Tie
  px(ctx, 68, 97, 8, 7, "#7f1d1d");
  px(ctx, 69, 98, 6, 5, "#ef4444");
  px(ctx, 70, 98, 2, 2, "#fecaca");
  for (let y = 104; y <= 140; y++) {
    const tw = y < 126 ? 3 : 4;
    px(ctx, 72 - tw, y, tw * 2 + 1, 1, "#991b1b");
    px(ctx, 72 - tw + 1, y, tw * 2 - 2, 1, "#dc2626");
    px(ctx, 72 - tw + 2, y, 2, 1, (y & 3) === 0 ? "#fecaca" : "#ef4444");
  }

  // Gleaming Miniature Czech Flag Lapel Pin
  px(ctx, 43, 108, 15, 11, "#0c0a18");
  px(ctx, 44, 109, 13, 9, "#fbbf24");
  px(ctx, 45, 110, 11, 4, "#ffffff");
  px(ctx, 45, 114, 11, 3, "#dc2626");
  for (let row = 0; row < 7; row++) {
    const blueW = row <= 3 ? row + 2 : 7 - row + 1;
    px(ctx, 45, 110 + row, blueW, 1, "#1d4ed8");
  }
  px(ctx, 46, 110, 2, 1, "#fef08a");

  // Folded White Linen Pocket Square
  px(ctx, 39, 126, 13, 4, "#cbd5e1");
  px(ctx, 40, 124, 11, 4, "#ffffff");
  px(ctx, 38, 129, 15, 2, "#0c0a18");

  // 5. NEAR (LEFT) ARM: Broad brawler sleeve resting on armrest -> reaching to newspaper
  fillPixelQuad(ctx, 32, 106, 40, 140, 21, "#141229");
  fillPixelQuad(ctx, 27, 106, 35, 138, 8, "#312e81");
  fillPixelQuad(ctx, 42, 142, 92, 124, 17, "#141229");
  fillPixelQuad(ctx, 42, 138, 90, 121, 7, "#312e81");
  px(ctx, 92, 115, 7, 14, "#ffffff");
  px(ctx, 98, 117, 7, 10, "#e8ab88");

  // 6. SCULPTED NECK & STRONG JAW SHADOW
  px(ctx, 46 + hs, 82, 32, 14, "#9e5c3b");
  px(ctx, 50 + hs, 83, 24, 12, "#cf8762");
  px(ctx, 48 + hs, 83, 28, 6, "#6e381f");

  // 7. LEFT (NEAR) EAR sunlit from porthole
  fillPixelEllipse(ctx, 29 + hs, 54, 7, 11, "#cf8762");
  fillPixelEllipse(ctx, 29 + hs, 54, 4, 7, "#a35c3c");
  px(ctx, 24 + hs, 48, 3, 9, "#fde68a");

  // 8. ~50% ENLARGED HEROIC CARICATURE FACE (x: 32..96, y: 20..90)
  for (let y = 20; y <= 89; y++) {
    const jawTaper = y > 68 ? Math.round(((y - 68) / 21) * 12) : 0;
    const crownTaper = y < 32 ? Math.round(((32 - y) / 12) * 7) : 0;
    const x0 = 32 + hs + jawTaper + crownTaper;
    const x1 = 95 + hs - Math.round(jawTaper * 0.65) - crownTaper;
    for (let x = x0; x <= x1; x++) {
      const relX = (x - (32 + hs)) / 63;
      let col: string;
      if (relX < 0.09) col = "#fde68a";
      else if (relX < 0.48 && y < 64) col = bayerPick(x, y, relX / 0.48, "#fbd6be", "#e8ab88");
      else if (relX < 0.8) col = bayerPick(x, y, (relX - 0.48) / 0.32, "#e8ab88", "#cf8762");
      else col = bayerPick(x, y, (relX - 0.8) / 0.2, "#cf8762", "#9e5c3b");
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Brow ridge & cheekbone specular
  px(ctx, 46 + hs, 32, 34, 2, "#cf8762");
  px(ctx, 50 + hs, 35, 26, 1, "#a35c3c");
  px(ctx, 37 + hs, 56, 11, 3, "#fbd6be");

  // Sculpted Heroic 3/4-Right Nose
  const noseX = 64 + hs + (turnRight ? 4 : 0);
  px(ctx, noseX, 44, 7, 17, "#fbd6be");
  px(ctx, noseX + 5, 46, 4, 14, "#cf8762");
  px(ctx, noseX - 3, 57, 13, 6, "#e8ab88");
  px(ctx, noseX - 2, 62, 11, 2, "#9e5c3b");

  // 9. LUSH SWEPT SILVER-WHITE POMPADOUR HAIR (y: 4..50)
  const hairLocks: ReadonlyArray<readonly [number, number, number, number]> = [
    [62 + hs, 16, 36, 14],
    [41 + hs, 22, 18, 12],
    [82 + hs, 21, 17, 10],
    [30 + hs, 38, 8, 16],
  ];
  for (let y = 3; y <= 52; y++) {
    for (let x = 22 + hs; x <= 104 + hs; x++) {
      let inside = false;
      for (const [cx, cy, rx, ry] of hairLocks) {
        if (((x - cx) * (x - cx)) / (rx * rx) + ((y - cy) * (y - cy)) / (ry * ry) <= 1) {
          inside = true;
          break;
        }
      }
      if (!inside) continue;
      if (y > 28 && x > 38 + hs && x < 92 + hs) continue;
      const strand = (x * 3 + y) % 7 === 0 ? 1 : 0;
      let col: string;
      if (y < 12) col = x < 60 + hs ? "#fef9c3" : "#ffffff";
      else if (y < 21) col = strand ? "#e2e8f0" : "#ffffff";
      else if (y < 32) col = strand ? "#cbd5e1" : "#f1f5f9";
      else col = "#94a3b8";
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  px(ctx, 44 + hs, 12, 34, 2, "#cbd5e1");
  px(ctx, 48 + hs, 19, 36, 2, "#94a3b8");
  px(ctx, 42 + hs, 26, 40, 2, "#64748b");

  // 10. BUSHY SILVER EYEBROWS & EXPRESSIVE ARCADE EYES (matched to PAVEL_FULL_ANCHORS)
  const { leftEyeX, rightEyeX, eyeY, leftEyeW, rightEyeW, eyeH } = PAVEL_FULL_ANCHORS;
  px(ctx, leftEyeX - 3 + hs, eyeY - 7, leftEyeW + 5, 4, "#cbd5e1");
  px(ctx, leftEyeX - 2 + hs, eyeY - 7, leftEyeW + 3, 2, "#ffffff");
  px(ctx, rightEyeX - 2 + hs, eyeY - 7, rightEyeW + 5, 4, "#cbd5e1");
  px(ctx, rightEyeX - 1 + hs, eyeY - 7, rightEyeW + 3, 2, "#f1f5f9");

  const pupilDx = turnRight ? 5 : 3;
  px(ctx, leftEyeX - 1 + hs, eyeY - 1, leftEyeW + 2, eyeH + 2, "#6e381f");
  px(ctx, leftEyeX + hs, eyeY, leftEyeW, eyeH, "#ffffff");
  px(ctx, leftEyeX + hs, eyeY - 1, leftEyeW, 1, "#27140b");
  px(ctx, leftEyeX + pupilDx + hs, eyeY, 6, eyeH, "#1e3a8a");
  px(ctx, leftEyeX + pupilDx + 1 + hs, eyeY + 1, 4, eyeH - 2, "#0c0a18");
  px(ctx, leftEyeX + pupilDx + 1 + hs, eyeY + 1, 2, 2, "#ffffff");

  px(ctx, rightEyeX - 1 + hs, eyeY - 1, rightEyeW + 2, eyeH + 2, "#6e381f");
  px(ctx, rightEyeX + hs, eyeY, rightEyeW, eyeH, "#ffffff");
  px(ctx, rightEyeX + hs, eyeY - 1, rightEyeW, 1, "#27140b");
  px(ctx, rightEyeX + Math.min(5, pupilDx) + hs, eyeY, 5, eyeH, "#1e3a8a");
  px(ctx, rightEyeX + Math.min(5, pupilDx) + 1 + hs, eyeY + 1, 3, eyeH - 2, "#0c0a18");
  px(ctx, rightEyeX + Math.min(5, pupilDx) + 1 + hs, eyeY + 1, 2, 2, "#ffffff");

  // 11. SIGNATURE SALT-AND-PEPPER BEARD, THICK SILVER MUSTACHE & SOUL PATCH
  for (let y = 58; y <= 90; y++) {
    const jawTaper = y > 68 ? Math.round(((y - 68) / 22) * 13) : 0;
    const x0 = 32 + hs + jawTaper;
    const x1 = 95 + hs - Math.round(jawTaper * 0.65);
    for (let x = x0; x <= x1; x++) {
      const isJawEdge = x < x0 + 10 || x > x1 - 8 || y > 74;
      if (!isJawEdge) continue;
      const hash = ((x * 73 + y * 137) ^ (x + y * 3)) & 15;
      let col: string;
      if (y > 83) col = hash < 7 ? "#475569" : "#94a3b8";
      else if (x > 56 + hs && x < 76 + hs && y > 78) col = hash < 5 ? "#ffffff" : "#e2e8f0";
      else col = hash < 4 ? "#64748b" : hash < 10 ? "#94a3b8" : "#cbd5e1";
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  for (let y = 63; y <= 73; y++) {
    const drop = y > 67 ? y - 67 : 0;
    const mx0 = 49 + hs - drop * 2;
    const mx1 = 85 + hs + drop * 2;
    for (let x = mx0; x <= mx1; x++) {
      if (y > 69 && x > 56 + hs && x < 76 + hs) continue;
      const ridge = (x & 1) === 0;
      const col = y < 67 ? (ridge ? "#ffffff" : "#f1f5f9") : ridge ? "#e2e8f0" : "#cbd5e1";
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  px(ctx, 56 + hs, 73, 18, 3, "#6e381f");
  px(ctx, 59 + hs, 76, 12, 2, "#cf8762");
  px(ctx, 61 + hs, 78, 8, 4, "#ffffff");

  applyDirectionalRimLight(c, ctx, "#fde047", "left", "#ec4899");
  applyChunkyOutline(c, ctx, SOR_WARM_INK, 2);
  return c;
}

/**
 * Reusable Streets-of-Rage-2 + Big-Head Petr Pavel Head & Sunglasses helper for Rising & Upright Walking poses.
 */
function drawPavelStandingHeadAndTorso(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  withShades: boolean,
) {
  // Tailored charcoal suit torso (ox+24..ox+100, oy+94..oy+160)
  for (let y = 94; y <= 160; y++) {
    const t = Math.min(1, (y - 94) / 18);
    const leftX = Math.round(
      26 - Math.sin(t * Math.PI * 0.5) * 5 + (y > 134 ? (y - 134) * 0.14 : 0),
    );
    const rightX = Math.round(92 + Math.sin(t * Math.PI * 0.5) * 9);
    for (let x = leftX; x <= rightX; x++) {
      const dxL = x - leftX;
      const dxR = rightX - x;
      let col: string;
      if (dxL < 4 && y < 140) col = dxL < 2 ? "#fbbf24" : "#4338ca";
      else if (dxL < 16) col = bayerPick(x, y, dxL / 16, "#312e81", "#1e1b4b");
      else if (dxR < 14) col = bayerPick(x, y, dxR / 14, "#0c0a18", "#15122b");
      else col = ((x + y) & 3) === 0 ? "#1e1b4b" : "#141229";
      ctx.fillStyle = col;
      ctx.fillRect(ox + x, oy + y, 1, 1);
    }
  }
  px(ctx, ox + 34, oy + 157, 58, 4, "#0c0a18");
  px(ctx, ox + 74, oy + 142, 4, 4, "#fbbf24");

  // White dress shirt, notched lapels & crimson silk tie
  for (let y = 94; y <= 142; y++) {
    const vHalf = Math.max(1, Math.round(14 - (y - 94) * 0.25));
    const cx = 71;
    px(ctx, ox + cx - vHalf, oy + y, vHalf * 2 + 1, 1, y < 104 ? "#e2e8f0" : "#ffffff");
    const lapelW = y < 120 ? 10 : 8;
    px(ctx, ox + cx - vHalf - lapelW, oy + y, lapelW, 1, "#1e1b4b");
    px(ctx, ox + cx - vHalf - lapelW, oy + y, 2, 1, "#4338ca");
    px(ctx, ox + cx + vHalf + 1, oy + y, Math.max(4, lapelW - 2), 1, "#1e1b4b");
  }
  px(ctx, ox + 56, oy + 92, 13, 7, "#ffffff");
  px(ctx, ox + 73, oy + 92, 12, 7, "#f1f5f9");
  px(ctx, ox + 68, oy + 97, 8, 7, "#7f1d1d");
  px(ctx, ox + 69, oy + 98, 6, 5, "#ef4444");
  for (let y = 104; y <= 140; y++) {
    const tw = y < 126 ? 3 : 4;
    px(ctx, ox + 72 - tw, oy + y, tw * 2 + 1, 1, "#991b1b");
    px(ctx, ox + 72 - tw + 1, oy + y, tw * 2 - 2, 1, "#dc2626");
    px(ctx, ox + 72 - tw + 2, oy + y, 2, 1, (y & 3) === 0 ? "#fecaca" : "#ef4444");
  }

  // Czech flag lapel pin & pocket square
  px(ctx, ox + 43, oy + 108, 15, 11, "#0c0a18");
  px(ctx, ox + 44, oy + 109, 13, 9, "#fbbf24");
  px(ctx, ox + 45, oy + 110, 11, 4, "#ffffff");
  px(ctx, ox + 45, oy + 114, 11, 3, "#dc2626");
  for (let row = 0; row < 7; row++) {
    const blueW = row <= 3 ? row + 2 : 7 - row + 1;
    px(ctx, ox + 45, oy + 110 + row, blueW, 1, "#1d4ed8");
  }
  px(ctx, ox + 40, oy + 124, 11, 4, "#ffffff");

  // Neck, ear & ~50% enlarged 3/4 right-facing sculpted face
  px(ctx, ox + 48, oy + 82, 32, 14, "#9e5c3b");
  px(ctx, ox + 52, oy + 83, 24, 12, "#cf8762");
  fillPixelEllipse(ctx, ox + 31, oy + 54, 7, 11, "#cf8762");
  for (let y = 20; y <= 89; y++) {
    const jawTaper = y > 68 ? Math.round(((y - 68) / 21) * 12) : 0;
    const crownTaper = y < 32 ? Math.round(((32 - y) / 12) * 7) : 0;
    const x0 = 34 + jawTaper + crownTaper;
    const x1 = 97 - Math.round(jawTaper * 0.65) - crownTaper;
    for (let x = x0; x <= x1; x++) {
      const relX = (x - 34) / 63;
      let col: string;
      if (relX < 0.09) col = "#fde68a";
      else if (relX < 0.48 && y < 64) col = bayerPick(x, y, relX / 0.48, "#fbd6be", "#e8ab88");
      else if (relX < 0.8) col = bayerPick(x, y, (relX - 0.48) / 0.32, "#e8ab88", "#cf8762");
      else col = "#9e5c3b";
      ctx.fillStyle = col;
      ctx.fillRect(ox + x, oy + y, 1, 1);
    }
  }
  px(ctx, ox + 66, oy + 44, 7, 17, "#fbd6be");
  px(ctx, ox + 63, oy + 57, 13, 6, "#e8ab88");

  // Swept silver-white pompadour hair
  fillPixelEllipse(ctx, ox + 64, oy + 16, 36, 14, "#ffffff");
  fillPixelEllipse(ctx, ox + 43, oy + 22, 18, 12, "#f1f5f9");
  fillPixelEllipse(ctx, ox + 84, oy + 21, 17, 10, "#f1f5f9");
  fillPixelEllipse(ctx, ox + 32, oy + 38, 8, 16, "#94a3b8");
  px(ctx, ox + 46, oy + 12, 34, 2, "#cbd5e1");
  px(ctx, ox + 50, oy + 19, 36, 2, "#94a3b8");

  // Salt-and-pepper beard & thick silver mustache
  for (let y = 58; y <= 90; y++) {
    const jawTaper = y > 68 ? Math.round(((y - 68) / 22) * 13) : 0;
    const x0 = 34 + jawTaper;
    const x1 = 97 - Math.round(jawTaper * 0.65);
    for (let x = x0; x <= x1; x++) {
      if (!(x < x0 + 10 || x > x1 - 8 || y > 74)) continue;
      ctx.fillStyle = ((x * 5 + y * 3) & 7) < 3 ? "#94a3b8" : "#cbd5e1";
      ctx.fillRect(ox + x, oy + y, 1, 1);
    }
  }
  px(ctx, ox + 51, oy + 63, 36, 7, "#ffffff");
  px(ctx, ox + 49, oy + 67, 40, 4, "#e2e8f0");
  px(ctx, ox + 58, oy + 73, 18, 3, "#6e381f");
  px(ctx, ox + 63, oy + 78, 8, 4, "#ffffff");

  // Bold Deal-With-It pixel sunglasses locked squarely onto enlarged eyes
  if (withShades) {
    const gx = ox + PAVEL_FULL_ANCHORS.shadesX + 2;
    const gy = oy + PAVEL_FULL_ANCHORS.shadesY;
    px(ctx, gx - 2, gy, 54, 5, SOR_INK);
    px(ctx, gx, gy + 5, 22, 12, "#0c0a18");
    px(ctx, gx + 28, gy + 5, 21, 12, "#0c0a18");
    px(ctx, gx + 22, gy + 5, 6, 5, "#1e1b4b");
    px(ctx, gx + 4, gy + 7, 5, 3, "#ffffff");
    px(ctx, gx + 8, gy + 10, 5, 2, "#38bdf8");
    px(ctx, gx + 32, gy + 7, 5, 3, "#ffffff");
    px(ctx, gx + 36, gy + 10, 5, 2, "#38bdf8");
  }
}

/**
 * Mid-Rise Pose (172x228): Pavel leaning forward and pushing upright off his armchair
 * with feet firmly planted on carpet (y=226), never sliding while seated!
 */
function buildPavelRising32Bit(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(172, 228);

  // Far leg extending straighter while rising, Oxford planted at y=224
  fillPixelQuad(ctx, 88, 154, 122, 176, 20, "#0f172a");
  fillPixelQuad(ctx, 122, 176, 126, 214, 17, "#0f172a");
  px(ctx, 118, 215, 30, 9, "#090d16");
  px(ctx, 120, 214, 24, 5, "#1e293b");
  px(ctx, 132, 215, 10, 2, "#64748b");

  // Far arm swinging forward for balance
  fillPixelQuad(ctx, 96, 108, 118, 142, 16, "#0f172a");
  fillPixelQuad(ctx, 118, 142, 124, 162, 12, "#111827");
  px(ctx, 119, 161, 10, 7, "#e8ab88");

  // Near leg pushing up from armchair, Oxford planted squarely at y=226
  fillPixelQuad(ctx, 72, 158, 106, 178, 22, "#111827");
  fillPixelQuad(ctx, 74, 152, 104, 172, 9, "#334155");
  fillPixelQuad(ctx, 106, 178, 104, 216, 18, "#111827");
  fillPixelQuad(ctx, 102, 178, 100, 214, 7, "#273449");
  px(ctx, 96, 217, 32, 9, "#090d16");
  px(ctx, 98, 216, 26, 5, "#1e293b");
  px(ctx, 110, 217, 12, 2, "#94a3b8");

  // Slightly forward-leaning torso & head rising out of chair
  drawPavelStandingHeadAndTorso(ctx, 16, 10, true);

  // Near arm pushing down against armchair armrest to stand cleanly
  fillPixelQuad(ctx, 50, 108, 42, 142, 18, "#111827");
  fillPixelQuad(ctx, 46, 108, 39, 140, 6, "#334155");
  fillPixelQuad(ctx, 42, 142, 54, 166, 15, "#111827");
  px(ctx, 50, 164, 12, 9, "#e8ab88");

  applyDirectionalRimLight(c, ctx, "#fde047", "top");
  applyChunkyOutline(c, ctx, SOR_WARM_INK, 2);
  return c;
}

/**
 * 6-Frame Upright Presidential Stride (172x228): Tall upright Pavel stepping out from his
 * armchair past the cabin table toward the rear corridor, feet grounded on y=226!
 */
function buildPavelStandingWalkFrame32Bit(frame: 0 | 1 | 2 | 3 | 4 | 5): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(172, 228);
  const phase = (frame / 6) * Math.PI * 2;
  const stride = Math.sin(phase);
  const bob = Math.round(Math.abs(Math.cos(phase)) * -3);

  const farFootX = Math.round(78 - stride * 24);
  const farFootY = Math.round(218 - Math.max(0, -Math.cos(phase)) * 5);
  const nearFootX = Math.round(78 + stride * 24);
  const nearFootY = Math.round(218 - Math.max(0, Math.cos(phase)) * 5);

  // Far (Right) Leg + Polished Black Oxford
  const farKneeX = Math.round((84 + farFootX) / 2 + 6);
  const farKneeY = 186 + bob;
  fillPixelQuad(ctx, 84, 150 + bob, farKneeX, farKneeY, 19, "#0f172a");
  fillPixelQuad(ctx, farKneeX, farKneeY, farFootX, farFootY, 16, "#0f172a");
  px(ctx, farFootX - 8, farFootY - 2, 28, 9, "#090d16");
  px(ctx, farFootX - 6, farFootY - 3, 22, 5, "#1e293b");
  px(ctx, farFootX + 6, farFootY - 2, 9, 2, "#64748b");

  // Far Swinging Suit Arm
  const farHandX = Math.round(92 + stride * 18);
  const farHandY = 158 + bob;
  fillPixelQuad(ctx, 90, 96 + bob, farHandX, farHandY, 15, "#0f172a");
  px(ctx, farHandX - 4, farHandY, 10, 9, "#cf8762");

  // Near (Left) Leg + Polished Black Oxford
  const nearKneeX = Math.round((74 + nearFootX) / 2 + 6);
  const nearKneeY = 186 + bob;
  fillPixelQuad(ctx, 74, 150 + bob, nearKneeX, nearKneeY, 21, "#111827");
  fillPixelQuad(ctx, 71, 150 + bob, nearKneeX - 3, nearKneeY, 7, "#273449");
  fillPixelQuad(ctx, nearKneeX, nearKneeY, nearFootX, nearFootY, 17, "#111827");
  fillPixelQuad(ctx, nearKneeX - 3, nearKneeY, nearFootX - 3, nearFootY, 6, "#273449");
  px(ctx, nearFootX - 8, nearFootY - 1, 30, 9, "#090d16");
  px(ctx, nearFootX - 6, nearFootY - 2, 24, 5, "#1e293b");
  px(ctx, nearFootX + 6, nearFootY - 1, 11, 2, "#94a3b8");

  // Tall Upright Tailored Suit Torso & Head with Shades
  drawPavelStandingHeadAndTorso(ctx, 14, bob, true);

  // Near Swinging Suit Arm (counter-phase to near leg!)
  const nearElbowX = Math.round(52 - stride * 10);
  const nearElbowY = 132 + bob;
  const nearHandX = Math.round(58 - stride * 20);
  const nearHandY = 160 + bob;
  fillPixelQuad(ctx, 50, 96 + bob, nearElbowX, nearElbowY, 17, "#111827");
  fillPixelQuad(ctx, 47, 96 + bob, nearElbowX - 3, nearElbowY, 6, "#334155");
  fillPixelQuad(ctx, nearElbowX, nearElbowY, nearHandX, nearHandY, 14, "#111827");
  px(ctx, nearHandX - 4, nearHandY - 3, 9, 4, "#f8fafc"); // white cuff
  px(ctx, nearHandX - 4, nearHandY + 1, 10, 9, "#e8ab88");

  applyDirectionalRimLight(c, ctx, "#fde047", "top");
  applyChunkyOutline(c, ctx, SOR_WARM_INK, 2);
  return c;
}

/**
 * Full-Body Seated 32-Bit Arcade First Lady Eva Pavlová (172x214 native 1px).
 * Seated in 3/4 left-facing pose facing Pavel across the table: golden-blonde bob, pearl earrings
 * & necklace, oversized Parisian sunglasses (or lowered on nose), raspberry-rose tailored blazer &
 * skirt, cream silk blouse, articulated arms, elegantly crossed hosiery-shaded legs & chic crimson
 * Parisian stiletto pumps resting cleanly on/above the carpet!
 */
function buildEvaFullBody32Bit(glassesLowered: boolean, shocked: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(172, 214);

  // 1. FAR (LEFT) ARM reaching gracefully left toward her rose cocktail glass (or up to lower shades!)
  if (!glassesLowered || shocked) {
    fillPixelQuad(ctx, 84, 110, 52, 126, 13, "#9d174d");
    fillPixelQuad(ctx, 84, 107, 54, 122, 5, "#f472b6");
    fillPixelQuad(ctx, 52, 126, 42, 122, 7, "#f3be9f");
    px(ctx, 38, 120, 6, 4, "#fbd6be");
    px(ctx, 37, 121, 2, 2, "#e11d48");
  }

  // 2. SUPPORTING (LOWER) LEG & PARISIAN STILETTO HEEL planted on carpet (y=212)
  fillPixelQuad(ctx, 60, 166, 64, 200, 12, "#c98766");
  fillPixelQuad(ctx, 58, 166, 61, 198, 5, "#e6a788");
  px(ctx, 43, 202, 23, 8, "#881337");
  px(ctx, 45, 201, 18, 5, "#be123c");
  px(ctx, 47, 202, 7, 2, "#fda4af");
  px(ctx, 62, 204, 3, 8, "#4c0519");
  px(ctx, 43, 208, 19, 2, "#290510");

  // 3. CROSSED (UPPER) LEG draping gracefully over knee toward table + pointed stiletto pump!
  fillPixelQuad(ctx, 68, 158, 48, 166, 15, "#dfa07f");
  fillPixelQuad(ctx, 66, 154, 49, 162, 6, "#fbd6be");
  fillPixelQuad(ctx, 48, 168, 32, 198, 12, "#dfa07f");
  fillPixelQuad(ctx, 46, 168, 30, 194, 5, "#f7cbb0");
  fillPixelQuad(ctx, 33, 194, 28, 202, 7, "#e8ab88");
  px(ctx, 13, 201, 25, 7, "#881337");
  px(ctx, 16, 200, 19, 5, "#e11d48");
  px(ctx, 18, 201, 7, 2, "#fda4af");
  px(ctx, 33, 203, 3, 8, "#4c0519");
  px(ctx, 13, 207, 19, 2, "#290510");

  // 4. TAILORED RASPBERRY-ROSE PENCIL SKIRT covering seated hips & thighs (x: 56..134, y: 144..170)
  for (let y = 144; y <= 170; y++) {
    const x0 = y < 156 ? 64 - Math.round((y - 144) * 0.6) : 56 + Math.round((y - 156) * 0.4);
    const x1 = 132 - Math.round((y - 144) * 0.25);
    for (let x = x0; x <= x1; x++) {
      const topLit = y < 151;
      let col: string;
      if (topLit) col = bayerPick(x, y, (y - 144) / 7, "#f472b6", "#db2777");
      else if (x > 116) col = bayerPick(x, y, (x - 116) / 16, "#9d174d", "#6b1035");
      else col = bayerPick(x, y, (y - 151) / 19, "#be185d", "#831843");
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  px(ctx, 56, 167, 68, 2, "#500724");

  // 5. STRUCTURED RASPBERRY-ROSE PARISIAN BLAZER & CREAM SILK BLOUSE (x: 80..138, y: 92..152)
  for (let y = 92; y <= 152; y++) {
    const t = Math.min(1, (y - 92) / 22);
    const leftX = Math.round(
      84 - Math.sin(t * Math.PI * 0.5) * 7 + (y > 128 ? (y - 128) * 0.15 : 0),
    );
    const rightX = Math.round(132 + Math.sin(t * Math.PI * 0.5) * 9);
    for (let x = leftX; x <= rightX; x++) {
      const dxL = x - leftX;
      const dxR = rightX - x;
      let col: string;
      if (dxL < 5 && y < 134) {
        col = dxL < 2 ? "#fbcfe8" : "#f472b6";
      } else if (dxL < 14) {
        col = bayerPick(x, y, dxL / 14, "#ec4899", "#be185d");
      } else if (dxR < 14) {
        col = bayerPick(x, y, dxR / 14, "#6b1035", "#9d174d");
      } else {
        col = ((x + y) & 3) === 0 ? "#a91552" : "#be185d";
      }
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  for (let y = 94; y <= 134; y++) {
    const vHalf = Math.max(1, Math.round(12 - (y - 94) * 0.27));
    const cx = 101;
    px(ctx, cx - vHalf, y, vHalf * 2 + 1, 1, y < 104 ? "#fff1f2" : "#ffe4e6");
    px(ctx, cx - vHalf - 5, y, 5, 1, "#db2777");
    px(ctx, cx - vHalf - 5, y, 2, 1, "#f472b6");
    px(ctx, cx + vHalf + 1, y, 6, 1, "#831843");
  }
  for (let i = -4; i <= 4; i++) {
    const pxX = 102 + i * 4;
    const pxY = 98 + Math.round((16 - i * i) * 0.18);
    px(ctx, pxX - 1, pxY - 1, 3, 3, "#e2e8f0");
    px(ctx, pxX - 1, pxY - 1, 2, 2, "#ffffff");
  }

  // 6. NEAR (RIGHT) ARM resting down on armrest & manicured hand poised over her lap catalog
  fillPixelQuad(ctx, 130, 108, 126, 140, 15, "#9d174d");
  fillPixelQuad(ctx, 126, 108, 122, 138, 6, "#db2777");
  fillPixelQuad(ctx, 124, 140, 92, 142, 12, "#be185d");
  fillPixelQuad(ctx, 90, 142, 78, 144, 7, "#f3be9f");
  px(ctx, 75, 143, 4, 3, "#e11d48");

  // 7. ~50% ENLARGED LAYERED GOLDEN-BLONDE BOB BACK VOLUME (y: 8..92)
  for (let y = 8; y <= 92; y++) {
    const spread = y < 40 ? 37 : Math.max(30, 40 - Math.floor((y - 40) * 0.14));
    for (let x = 106 - spread; x <= 106 + spread; x++) {
      const dist = Math.abs(x - 106) / spread;
      const strand = (x * 2 + Math.floor(y / 2)) % 5 === 0;
      let col: string;
      if (x < 92 && y < 58) col = strand ? "#fff5cc" : "#f4cf7e";
      else if (dist > 0.72) col = strand ? "#8f5d1e" : "#b87e2d";
      else col = strand ? "#c89038" : "#dda64b";
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  // 8. SLENDER NECK & ~50% ENLARGED 3/4 LEFT-FACING FACE (x: 78..134, y: 22..84)
  px(ctx, 96, 80, 20, 16, "#d49473");
  px(ctx, 98, 82, 16, 13, "#efb89a");
  px(ctx, 97, 81, 18, 5, "#b57455");

  for (let y = 22; y <= 84; y++) {
    const chin = y > 62 ? Math.round(((y - 62) / 22) * 15) : 0;
    const x0 = 78 + Math.round(chin * 0.75);
    const x1 = 134 - chin;
    for (let x = x0; x <= x1; x++) {
      const relX = (x - 78) / 56;
      let col: string;
      if (relX < 0.12) col = "#fef3c7";
      else if (relX < 0.5 && y < 58) col = bayerPick(x, y, relX / 0.5, "#fbd6be", "#f3be9f");
      else if (relX < 0.82) col = bayerPick(x, y, (relX - 0.5) / 0.32, "#f3be9f", "#dfa07f");
      else col = "#c98766";
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  fillPixelEllipse(ctx, 86, 60, 5, 3, "#f4979c");
  fillPixelEllipse(ctx, 118, 60, 5, 3, "#e8848c");
  px(ctx, 95, 50, 6, 12, "#fbd6be");
  px(ctx, 93, 60, 7, 3, "#dfa07f");

  // 9. GOLDEN-BLONDE CROWN, SIDE-SWEPT BANGS & PEARL STUD EARRING
  for (let y = 4; y <= 36; y++) {
    const half = y < 18 ? 26 + (y - 4) : 39;
    for (let x = 106 - half; x <= 106 + half; x++) {
      if (y > 26 && x > 82 && x < 122 && y > 26 + Math.floor((x - 82) * 0.16)) continue;
      const strand = (x * 3 - y) % 6 === 0;
      let col: string;
      if (y < 12) col = "#fffbeb";
      else if (y < 21) col = strand ? "#f4cf7e" : "#fff1bd";
      else col = strand ? "#c89038" : "#eab85c";
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  px(ctx, 71, 32, 8, 46, "#dda64b");
  px(ctx, 72, 32, 4, 42, "#f4cf7e");
  px(ctx, 134, 32, 10, 50, "#b87e2d");
  px(ctx, 135, 32, 5, 44, "#dda64b");
  px(ctx, 130, 62, 5, 5, "#ffffff");

  // 10. DEADPAN EYES & OVERSIZED PARISIAN CAT-EYE SUNGLASSES
  if (glassesLowered) {
    px(ctx, 81, 37, 13, 3, "#9c6b27");
    px(ctx, 106, 37, 14, 3, "#9c6b27");
    px(ctx, 82, 42, 12, 6, "#ffffff");
    px(ctx, 82, 42, 6, 6, "#1e3a8a");
    px(ctx, 83, 43, 2, 2, "#ffffff");
    px(ctx, 107, 42, 12, 6, "#ffffff");
    px(ctx, 107, 42, 6, 6, "#1e3a8a");
    px(ctx, 108, 43, 2, 2, "#ffffff");

    px(ctx, 73, 52, 26, 14, "#0c0a18");
    px(ctx, 75, 54, 22, 10, "#4c1d95");
    px(ctx, 78, 56, 6, 4, "#fbbf24");
    px(ctx, 99, 54, 6, 4, "#f59e0b");
    px(ctx, 105, 52, 27, 14, "#0c0a18");
    px(ctx, 107, 54, 23, 10, "#4c1d95");
    px(ctx, 110, 56, 6, 4, "#fbbf24");

    if (!shocked) {
      fillPixelQuad(ctx, 80, 110, 70, 80, 11, "#be185d");
      fillPixelQuad(ctx, 70, 78, 74, 58, 8, "#f3be9f");
      px(ctx, 72, 53, 12, 6, "#fbd6be");
      px(ctx, 82, 53, 3, 3, "#e11d48");
    }
  } else {
    px(ctx, 71, 38, 28, 19, "#0c0a18");
    px(ctx, 72, 37, 26, 3, "#d97706");
    fillBayerVGrad(ctx, 73, 40, 24, 15, ["#701a75", "#4c1d95", "#1e1b4b"]);
    px(ctx, 77, 43, 6, 7, "#fde047");
    px(ctx, 79, 44, 3, 4, "#ffffff");
    px(ctx, 87, 46, 3, 4, "#ec4899");

    px(ctx, 99, 44, 7, 4, "#fbbf24");
    px(ctx, 100, 44, 5, 2, "#fef08a");

    px(ctx, 106, 38, 29, 19, "#0c0a18");
    px(ctx, 107, 37, 27, 3, "#d97706");
    fillBayerVGrad(ctx, 108, 40, 25, 15, ["#701a75", "#4c1d95", "#1e1b4b"]);
    px(ctx, 112, 43, 6, 7, "#fde047");
    px(ctx, 114, 44, 3, 4, "#ffffff");
    px(ctx, 122, 46, 3, 4, "#ec4899");

    px(ctx, 135, 41, 4, 5, "#fbbf24");
  }

  // 11. PAINTED ROSE LIPS (aligned to EVA_FULL_ANCHORS mouthX=90, mouthY=72)
  if (shocked) {
    fillPixelEllipse(ctx, 97, 74, 5, 5, "#881337");
    px(ctx, 95, 72, 4, 2, "#fecdd3");
  } else {
    px(ctx, 90, 72, 16, 4, "#be123c");
    px(ctx, 92, 71, 11, 2, "#e11d48");
    px(ctx, 93, 73, 7, 1, "#fda4af");
  }

  applyDirectionalRimLight(c, ctx, "#f472b6", "right", "#fde047");
  applyChunkyOutline(c, ctx, SOR_WARM_INK, 2);
  return c;
}

/**
 * Full-Body Realistically Turned Cockpit Pilot seated in his sheepskin-trimmed captain's chair
 * facing FORWARD-RIGHT toward the windshield, radar console, yoke & throttles (124x168 native 1px).
 * Supports both normal forward-looking 3/4 rear-side profile and a glance-back-over-shoulder pose!
 */
function buildPilotFullBody32Bit(glanceBack: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(124, 168);

  // 1. SHEEPSKIN-TRIMMED AVIATION CAPTAIN'S CHAIR (swivel pedestal, seat & high contoured backrest)
  // Steel pedestal bolted to flight deck floor (lands cleanly at y=160 -> world y=270)
  px(ctx, 26, 120, 16, 36, "#1e293b");
  px(ctx, 29, 120, 5, 34, "#475569");
  px(ctx, 18, 152, 34, 8, "#0f172a");
  px(ctx, 20, 153, 30, 3, "#334155");

  // Contoured backrest behind pilot's back (x: 6..32, y: 28..122)
  for (let y = 28; y <= 122; y++) {
    const lean = Math.round(((y - 28) / 94) * 10);
    const x0 = 6 + lean;
    const x1 = 28 + lean;
    px(ctx, x0, y, x1 - x0, 1, "#1e293b");
    px(ctx, x0 + 2, y, 4, 1, "#334155");
    // Cream aviation sheepskin backrest padding facing pilot
    px(ctx, x1 - 7, y, 7, 1, (y & 1) === 0 ? "#e7dcc0" : "#d6ccb4");
  }
  // Horizontal seat cushion
  px(ctx, 16, 108, 46, 14, "#1e293b");
  px(ctx, 18, 108, 42, 6, "#d6ccb4");
  px(ctx, 20, 109, 38, 2, "#f5eed6");

  // 2. PILOT'S SEATED FULL LOWER BODY (Navy captain's trousers & flight boots reaching rudder pedals!)
  // Far (right) leg extending toward forward-right rudder pedal
  fillPixelQuad(ctx, 38, 102, 74, 104, 15, "#0f172a");
  fillPixelQuad(ctx, 74, 106, 86, 142, 13, "#0f172a");
  px(ctx, 82, 139, 18, 10, "#020617"); // far flight boot
  px(ctx, 86, 140, 10, 3, "#334155");

  // Near (left) leg in crisp navy uniform trousers
  fillPixelQuad(ctx, 26, 102, 66, 106, 17, "#1e293b");
  fillPixelQuad(ctx, 28, 98, 64, 102, 7, "#334155"); // thigh top highlight
  fillPixelQuad(ctx, 66, 108, 76, 146, 14, "#1e293b");
  fillPixelQuad(ctx, 63, 108, 72, 144, 5, "#334155");
  // Polished black captain flight boot resting near rudder pedal
  px(ctx, 70, 144, 22, 10, "#090d16");
  px(ctx, 72, 143, 16, 5, "#1e293b");
  px(ctx, 80, 144, 7, 2, "#64748b");

  // 3. FAR (RIGHT) ARM reaching forward-right toward cockpit throttle quadrant
  fillPixelQuad(ctx, 48, 60, 74, 74, 12, "#cbd5e1");
  fillPixelQuad(ctx, 50, 58, 72, 71, 5, "#f8fafc");
  px(ctx, 73, 70, 8, 7, "#e8ab88"); // pilot's right hand resting on throttle knob

  // 4. BROAD TORSO IN 3/4 REAR-SIDE PROFILE (Crisp White Captain Shirt, 4-Stripe Epaulets & Harness)
  for (let y = 44; y <= 102; y++) {
    const t = (y - 44) / 58;
    const x0 = Math.round(20 + t * 5);
    const x1 = Math.round(54 - t * 2);
    for (let x = x0; x <= x1; x++) {
      const dxL = x - x0;
      const dxR = x1 - x;
      let col: string;
      if (dxL < 6) col = bayerPick(x, y, dxL / 6, "#cbd5e1", "#e2e8f0");
      else if (dxR < 7) col = bayerPick(x, y, dxR / 7, "#94a3b8", "#e2e8f0");
      else col = y < 74 ? "#f8fafc" : "#e2e8f0";
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Captain's dark leather belt & silver buckle
  px(ctx, 25, 96, 28, 5, "#0f172a");
  px(ctx, 45, 97, 5, 3, "#cbd5e1");
  // Dark aviation shoulder harness strap across back/shoulder
  fillPixelQuad(ctx, 26, 48, 42, 94, 4, "#334155");
  // Iconic 4-Stripe Navy & Gold Captain's Epaulet on visible left shoulder!
  px(ctx, 26, 44, 15, 7, "#0f172a");
  for (let s = 0; s < 4; s++) {
    px(ctx, 28 + s * 3, 45, 2, 5, "#fbbf24");
  }

  // 5. NEAR (LEFT) ARM bent naturally forward gripping the matte-black Control Yoke Horn!
  fillPixelQuad(ctx, 32, 56, 38, 78, 13, "#e2e8f0"); // upper white sleeve
  fillPixelQuad(ctx, 29, 56, 34, 76, 5, "#ffffff");
  fillPixelQuad(ctx, 38, 78, 66, 78, 11, "#e2e8f0"); // forearm reaching forward to yoke
  fillPixelQuad(ctx, 38, 75, 64, 75, 4, "#ffffff");
  // Control yoke horn held in hand
  px(ctx, 64, 68, 4, 18, "#0f172a");
  px(ctx, 68, 70, 5, 4, "#334155");
  px(ctx, 68, 80, 5, 4, "#334155");
  // Pilot's left hand gripping yoke horn
  fillPixelEllipse(ctx, 66, 77, 5, 5, "#e8ab88");
  px(ctx, 64, 75, 4, 3, "#f9cfb4");

  // 6. ~50% ENLARGED HEAD (HEROIC ARCADE CARICATURE)
  px(ctx, 32, 41, 16, 10, "#b87451");

  if (!glanceBack) {
    fillPixelEllipse(ctx, 43, 25, 21, 20, "#e8ab88");
    px(ctx, 59, 22, 8, 8, "#f5c4a6");
    px(ctx, 63, 26, 5, 4, "#fbd6be");
    px(ctx, 56, 30, 8, 11, "#e8ab88");
    px(ctx, 58, 35, 5, 2, "#8c4a2e");
    px(ctx, 54, 40, 7, 3, "#cf8762");

    for (let y = 5; y <= 38; y++) {
      for (let x = 20; x <= 57; x++) {
        const dx = (x - 41) / 21;
        const dy = (y - 23) / 19;
        if (dx * dx + dy * dy > 1) continue;
        if (y > 20 && x > 49) continue;
        if (y > 32 && x > 41) continue;
        const strand = (x + y * 2) % 5 === 0;
        ctx.fillStyle = y < 14 ? (strand ? "#94a3b8" : "#64748b") : strand ? "#475569" : "#334155";
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Huge Reflective Cyan-Emerald Aviator Visor Goggles
    px(ctx, 49, 20, 15, 9, "#0c0a18");
    px(ctx, 51, 21, 11, 7, "#065f46");
    px(ctx, 53, 22, 6, 3, "#38bdf8");
    px(ctx, 37, 23, 13, 3, "#fbbf24");

    // Chunky Neon-Cyan Arcade Aviation Headset
    for (let y = 5; y <= 24; y++) {
      const hx = 34 + Math.round(((y - 5) / 19) * 5);
      px(ctx, hx, y, 6, 2, "#22d3ee");
      px(ctx, hx + 1, y, 2, 1, "#ecfeff");
    }
    fillPixelEllipse(ctx, 36, 28, 10, 13, "#0c0a18");
    fillPixelEllipse(ctx, 35, 28, 8, 11, "#00f5d4");
    fillPixelEllipse(ctx, 35, 28, 5, 7, "#0891b2");
    px(ctx, 31, 22, 3, 9, "#ecfeff");
    px(ctx, 36, 36, 24, 2, "#cbd5e1");
    px(ctx, 58, 34, 6, 5, "#ef4444");
    px(ctx, 59, 35, 3, 2, "#fecaca");
  } else {
    fillPixelEllipse(ctx, 41, 25, 21, 20, "#e8ab88");
    fillPixelEllipse(ctx, 38, 24, 15, 14, "#fbd6be");
    fillPixelEllipse(ctx, 44, 13, 18, 9, "#475569");
    px(ctx, 29, 9, 29, 6, "#64748b");
    px(ctx, 51, 15, 9, 19, "#334155");
    // Huge mirrored aviator visor goggles
    px(ctx, 23, 21, 30, 9, "#0c0a18");
    px(ctx, 25, 22, 11, 7, "#0e7490");
    px(ctx, 27, 23, 6, 3, "#67e8f9");
    px(ctx, 40, 22, 11, 7, "#0e7490");
    px(ctx, 42, 23, 6, 3, "#67e8f9");
    px(ctx, 36, 23, 4, 3, "#fbbf24");
    // Cheesy Ace Grin!
    px(ctx, 30, 34, 14, 4, "#8c4a2e");
    px(ctx, 32, 34, 10, 2, "#ffffff");
    for (let x = 18; x <= 63; x++) {
      const dy = Math.round(((x - 41) * (x - 41)) / 54);
      px(ctx, x, 4 + dy, 3, 4, "#22d3ee");
    }
    px(ctx, 16, 17, 10, 20, "#0c0a18");
    px(ctx, 17, 18, 8, 18, "#00f5d4");
    px(ctx, 56, 17, 11, 20, "#0c0a18");
    px(ctx, 57, 18, 9, 18, "#00f5d4");
    px(ctx, 37, 36, 18, 2, "#cbd5e1");
    px(ctx, 33, 35, 5, 4, "#ef4444");
  }

  applyDirectionalRimLight(c, ctx, "#38bdf8", "right", "#fde047");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

/**
 * High-Detail Native 640x360 Front-Page Broadsheet Base (576x242) with:
 * - Textured Bayer newsprint grain, center crease shadow, serrated bottom tear edge
 * - Pavel's articulated 1px fingers & suit cuffs gripping both margins
 * - Classic Czech tabloid masthead framing & distressed crimson breaking banner
 * - Engraved 1px sepia/halftone front-page editorial illustration + miniature news columns
 */
function buildFrontPageBroadsheetBase(): HTMLCanvasElement {
  const w = 576;
  const h = 242;
  const [c, ctx] = makeCanvas(w, h);

  const paperX = 24;
  const paperY = 6;
  const paperW = w - 48;
  const paperH = h - 12;

  px(ctx, paperX + 4, paperY + 4, paperW, paperH, "rgba(0,0,0,0.5)");
  px(ctx, paperX - 2, paperY - 2, paperW + 4, paperH + 4, WARM_INK);

  for (let y = 0; y < paperH; y++) {
    for (let x = 0; x < paperW; x++) {
      if (y > paperH - 4 && (x + 2) % 8 < 3) continue;
      const distFold = Math.abs(x - paperW / 2);
      const fiber = ((x * 29 + y * 53) ^ (x * 7)) & 31;
      let col: string;
      if (distFold < 3) col = "#bfb28f";
      else if (distFold < 9) col = bayerPick(x, y, distFold / 9, "#cfc3a1", "#ebe2c5");
      else if (x < 8 || x > paperW - 8) col = "#e2d7b6";
      else col = fiber < 5 ? "#ebe2c5" : fiber < 24 ? "#f5eed6" : "#faf5e3";
      ctx.fillStyle = col;
      ctx.fillRect(paperX + x, paperY + y, 1, 1);
    }
  }

  for (let i = 0; i < 16; i++) {
    px(ctx, paperX + paperW - 16 + i, paperY, 16 - i, 1, "#090d16");
    px(ctx, paperX + paperW - 16, paperY + i, i, 1, "#d4c8a6");
  }
  px(ctx, paperX + paperW - 16, paperY + 15, 16, 1, "#9c8e6c");

  px(ctx, paperX + 12, paperY + 8, paperW - 24, 30, "#141417");
  px(ctx, paperX + 14, paperY + 10, paperW - 28, 26, "#1f1f24");
  px(ctx, paperX + 14, paperY + 10, paperW - 28, 1, "#f59e0b");
  px(ctx, paperX + 14, paperY + 35, paperW - 28, 1, "#f59e0b");
  for (const dx of [paperX + 18, paperX + paperW - 24]) {
    px(ctx, dx + 2, paperY + 19, 2, 6, "#fde047");
    px(ctx, dx, paperY + 21, 6, 2, "#fde047");
  }
  px(ctx, paperX + 12, paperY + 41, paperW - 24, 2, "#292524");
  px(ctx, paperX + 12, paperY + 44, paperW - 24, 1, "#78716c");

  const bx = paperX + 14;
  const by = paperY + 50;
  const bw = paperW - 28;
  const bh = 80;
  px(ctx, bx - 2, by - 2, bw + 4, bh + 4, WARM_INK);
  fillBayerVGrad(ctx, bx, by, bw, bh, ["#dc2626", "#b91c1c", "#991b1b", "#7f1d1d"]);
  px(ctx, bx + 4, by + 4, bw - 8, 1, "#fecaca");
  px(ctx, bx + 4, by + bh - 5, bw - 8, 1, "#fecaca");
  px(ctx, bx + 4, by + 4, 1, bh - 8, "#fecaca");
  px(ctx, bx + bw - 5, by + 4, 1, bh - 8, "#fecaca");
  for (let cy = 0; cy < 10; cy += 2) {
    for (let cx = 0; cx < 10 - cy; cx += 2) {
      px(ctx, bx + 7 + cx, by + 7 + cy, 1, 1, "#fde047");
      px(ctx, bx + bw - 8 - cx, by + 7 + cy, 1, 1, "#fde047");
    }
  }

  const photoX = paperX + 16;
  const photoY = paperY + 138;
  const photoW = 134;
  const photoH = 62;
  px(ctx, photoX - 2, photoY - 2, photoW + 4, photoH + 4, "#292524");
  fillBayerVGrad(ctx, photoX, photoY, photoW, photoH, ["#d6ccb2", "#bdb093", "#9c8f73", "#6b614d"]);
  px(ctx, photoX + 12, photoY + 6, 36, 22, "#44403c");
  px(ctx, photoX + 14, photoY + 8, 32, 18, "#e7e0cb");
  px(ctx, photoX + 20, photoY + 13, 18, 8, "#78716c");
  px(ctx, photoX + 32, photoY + 15, 4, 4, "#b91c1c");
  px(ctx, photoX + 92, photoY + 16, 34, 28, "#292524");
  px(ctx, photoX + 95, photoY + 19, 24, 18, "#f5eed6");
  px(ctx, photoX + 100, photoY + 24, 12, 8, "#57534e");
  px(ctx, photoX + 107, photoY + 22, 6, 3, "#dc2626");
  px(ctx, photoX + 121, photoY + 21, 3, 3, "#78716c");
  px(ctx, photoX + 121, photoY + 27, 3, 3, "#78716c");
  px(ctx, photoX + 14, photoY + 34, 62, 24, "#44403c");
  px(ctx, photoX + 16, photoY + 36, 58, 18, "#57534e");
  fillPixelEllipse(ctx, photoX + 46, photoY + 26, 9, 9, "#292524");
  fillPixelEllipse(ctx, photoX + 45, photoY + 26, 6, 6, "#d6ccb2");
  px(ctx, photoX + 34, photoY + 34, 26, 18, "#292524");
  px(ctx, photoX + 76, photoY + 46, 10, 10, "#e7e0cb");
  px(ctx, photoX + 78, photoY + 40, 2, 4, "#f5eed6");
  px(ctx, photoX + 82, photoY + 38, 2, 5, "#f5eed6");

  const colStarts = [paperX + 164, paperX + 286, paperX + 406];
  for (const cx of colStarts) {
    px(ctx, cx, photoY, 104, 5, "#292524");
    px(ctx, cx, photoY + 7, 74, 3, "#b91c1c");
    for (let line = 0; line < 8; line++) {
      const ly = photoY + 15 + line * 6;
      const lw = line === 7 ? 64 : 96 + ((cx + line * 17) % 10);
      px(ctx, cx, ly, lw, 2, "#57534e");
      px(ctx, cx, ly + 2, Math.max(24, lw - 12), 1, "#a8a29e");
    }
  }
  px(ctx, paperX + 276, photoY, 1, photoH, "#a89872");
  px(ctx, paperX + 396, photoY, 1, photoH, "#a89872");

  px(ctx, paperX + 14, paperY + 204, paperW - 28, 20, "#18181b");
  px(ctx, paperX + 16, paperY + 205, paperW - 32, 1, "#f59e0b");

  // Pavel's Detailed 1px Suit Cuffs & Articulated Thumbs Gripping Both Margins
  px(ctx, 0, 128, 24, 52, "#111827");
  px(ctx, 2, 130, 18, 48, "#1e293b");
  px(ctx, 18, 132, 7, 44, "#f8fafc");
  fillPixelEllipse(ctx, 30, 152, 12, 18, "#cf8762");
  fillPixelEllipse(ctx, 31, 150, 9, 14, "#e8ab88");
  px(ctx, 30, 142, 9, 7, "#f9cfb4");
  px(ctx, 35, 143, 4, 5, "#fde68a");
  px(ctx, 18, 132, 24, 2, WARM_INK);
  px(ctx, 18, 174, 20, 2, WARM_INK);

  px(ctx, w - 24, 128, 24, 52, "#111827");
  px(ctx, w - 20, 130, 18, 48, "#1e293b");
  px(ctx, w - 25, 132, 7, 44, "#f8fafc");
  fillPixelEllipse(ctx, w - 30, 152, 12, 18, "#cf8762");
  fillPixelEllipse(ctx, w - 31, 150, 9, 14, "#e8ab88");
  px(ctx, w - 39, 142, 9, 7, "#f9cfb4");
  px(ctx, w - 39, 143, 4, 5, "#fde68a");
  px(ctx, w - 42, 132, 24, 2, WARM_INK);
  px(ctx, w - 38, 174, 20, 2, WARM_INK);

  return c;
}

export function createDemoMovieIntroSprites(): DemoMovieIntroSprites {
  const [cabinBackdrop, portholeOverlay] = buildCabinBackdrop();
  const [armchairLeftBack, armchairLeftArm] = buildSideClubArmchair();
  return {
    cabinBackdrop,
    portholeOverlay,
    goldenSky: buildGoldenHourSky(),
    cloudFar: buildCloudLayer("far"),
    cloudMid: buildCloudLayer("mid"),
    cloudNear: buildCloudLayer("near"),
    armchairLeftBack,
    armchairLeftArm,
    armchairRightBack: mirrorCanvasX(armchairLeftBack),
    armchairRightArm: mirrorCanvasX(armchairLeftArm),
    mahoganyTable: buildMahoganyTable(),
    cocktailGlass: buildCocktailGlass(),
    parisCatalog: buildParisCatalog(),
    heldNewspaper: buildHeldNewspaper(),
    pavelFront: buildPavelFullBody32Bit(false),
    pavelTurn: buildPavelFullBody32Bit(true),
    pavelRising: buildPavelRising32Bit(),
    pavelStandingWalk: [
      buildPavelStandingWalkFrame32Bit(0),
      buildPavelStandingWalkFrame32Bit(1),
      buildPavelStandingWalkFrame32Bit(2),
      buildPavelStandingWalkFrame32Bit(3),
      buildPavelStandingWalkFrame32Bit(4),
      buildPavelStandingWalkFrame32Bit(5),
    ],
    evaBored: buildEvaFullBody32Bit(false, false),
    evaLowered: buildEvaFullBody32Bit(true, false),
    evaShocked: buildEvaFullBody32Bit(true, true),
    pilotTurned: buildPilotFullBody32Bit(false),
    pilotGlanceBack: buildPilotFullBody32Bit(true),
    frontPageBroadsheet: buildFrontPageBroadsheetBase(),
  };
}
