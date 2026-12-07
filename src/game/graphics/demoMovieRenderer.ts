import {
  DEMO_MOVIE_HEIGHT,
  DEMO_MOVIE_WIDTH,
  FLANNEL_JUMP_START_SEC,
  type DemoMovieState,
  type EvaMood,
} from "../demoMovie";
import { getLocale, interpolate, pick } from "../i18n";
import { DEMO_EXTRA_COPY } from "../i18n/demo";
import { buildTerrainSpriteCanvas } from "../systems/TerrainSystem";
import { buildEnemyStandaloneCanvas } from "./EnemySpriteBuilder";
import {
  buildBrenWeaponTexture,
  buildFlannelShardTexture,
  buildFootstepDustTexture,
  buildPavelBodyFrame,
} from "./HeroSpriteBuilder";
import { buildPixelGroundTexture } from "./PixelArt";
import { buildFactoryItemSpriteCanvas } from "./SpriteFactory";

const INK = "#10140d";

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
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function pxEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
  outline: string | null = null,
) {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const irx = Math.max(1, Math.round(rx));
  const iry = Math.max(1, Math.round(ry));
  if (outline) {
    ctx.fillStyle = outline;
    for (let dy = -iry - 1; dy <= iry + 1; dy++) {
      for (let dx = -irx - 1; dx <= irx + 1; dx++) {
        if (
          (dx * dx) / ((irx + 0.8) * (irx + 0.8)) + (dy * dy) / ((iry + 0.8) * (iry + 0.8)) <=
          1
        ) {
          ctx.fillRect(icx + dx, icy + dy, 1, 1);
        }
      }
    }
  }
  ctx.fillStyle = fill;
  for (let dy = -iry; dy <= iry; dy++) {
    for (let dx = -irx; dx <= irx; dx++) {
      if ((dx * dx) / (irx * irx) + (dy * dy) / (iry * iry) <= 1) {
        ctx.fillRect(icx + dx, icy + dy, 1, 1);
      }
    }
  }
}

/**
 * Czech Presidential Airbus A319CJ ("OK-BYR") in crisp 16-bit pixel art (220x88).
 */
function buildPresidentialPlaneCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(220, 88);

  // Tailfin (two-pass: dark ink silhouette first, then crisp Czech tricolor + coat-of-arms)
  for (let row = 0; row < 34; row++) {
    const xStart = 20 + Math.floor(row * 0.65);
    const width = 26 - Math.floor(row * 0.2);
    pxRect(ctx, xStart - 1, 8 + row, width + 2, 2, INK);
  }
  for (let row = 0; row < 34; row++) {
    const xStart = 20 + Math.floor(row * 0.65);
    const width = 26 - Math.floor(row * 0.2);
    pxRect(ctx, xStart, 9 + row, width, 1, row > 17 ? "#dc2626" : "#f8fafc");
    if (row >= 6 && row <= 28) {
      const triW = Math.min(width - 2, Math.max(2, 14 - Math.abs(row - 17)));
      pxRect(ctx, xStart, 9 + row, triW, 1, "#1d4ed8");
    }
  }
  // Golden Czech Lion crest badge on tailfin
  pxRect(ctx, 37, 23, 7, 8, INK);
  pxRect(ctx, 38, 24, 5, 6, "#dc2626");
  pxRect(ctx, 39, 25, 3, 4, "#fde047");

  // Rear horizontal stabilizer
  pxRect(ctx, 12, 46, 26, 7, INK);
  pxRect(ctx, 13, 47, 24, 5, "#cbd5e1");
  pxRect(ctx, 14, 47, 22, 2, "#f8fafc");

  // Main fuselage outline + crisp pearl-white aluminum body
  pxRect(ctx, 22, 36, 152, 26, INK);
  // Tapered nose cone
  for (let i = 0; i < 24; i++) {
    const h = Math.max(4, Math.round(24 - (i * i) / 28));
    const top = 49 - Math.floor(h * 0.52);
    pxRect(ctx, 174 + i, top - 1, 2, h + 2, INK);
    pxRect(ctx, 174 + i, top, 1, h, i > 16 ? "#1d4ed8" : "#f8fafc");
  }
  pxRect(ctx, 24, 37, 150, 24, "#f8fafc");
  pxRect(ctx, 24, 37, 150, 4, "#ffffff"); // bright top sun sheen
  pxRect(ctx, 24, 53, 150, 8, "#cbd5e1"); // cylindrical underside shading
  pxRect(ctx, 26, 58, 146, 3, "#94a3b8");

  // Czech Presidential Cheatline (Blue & Crimson stripe running nose to tail)
  pxRect(ctx, 24, 49, 150, 2, "#1d4ed8");
  pxRect(ctx, 24, 51, 150, 2, "#dc2626");

  // Cockpit windshield with cyan/sky reflection
  pxRect(ctx, 173, 41, 13, 6, INK);
  pxRect(ctx, 174, 42, 11, 4, "#0f172a");
  pxRect(ctx, 175, 42, 4, 2, "#38bdf8");
  pxRect(ctx, 180, 42, 4, 2, "#7dd3fc");

  // Illuminated Passenger Portholes + Tiny Pavel Silhouette in Seat #4!
  for (let i = 0; i < 11; i++) {
    const wx = 54 + i * 10;
    pxRect(ctx, wx, 42, 6, 6, INK);
    pxRect(ctx, wx + 1, 43, 4, 4, i === 4 ? "#fef08a" : "#38bdf8");
    if (i === 4) {
      // Tiny silver-haired Pavel silhouette + tiny newspaper!
      pxRect(ctx, wx + 2, 43, 2, 2, "#f8fafc");
      pxRect(ctx, wx + 1, 45, 2, 2, "#4b6928");
      pxRect(ctx, wx + 3, 45, 2, 2, "#f1f5f9");
    } else {
      pxRect(ctx, wx + 1, 43, 2, 1, "#e0f2fe");
    }
  }

  // Forward Presidential Door + Czech Flag Emblem
  pxRect(ctx, 156, 40, 8, 13, "#94a3b8");
  pxRect(ctx, 157, 41, 6, 11, "#e2e8f0");
  pxRect(ctx, 158, 43, 4, 3, "#0ea5e9");
  // Mini Czech flag beside door
  pxRect(ctx, 145, 42, 8, 5, INK);
  pxRect(ctx, 146, 43, 6, 1, "#ffffff");
  pxRect(ctx, 146, 44, 6, 2, "#dc2626");
  pxRect(ctx, 146, 43, 3, 3, "#1d4ed8");

  // Swept Wing + Winglet (two-pass so pearl-white top and slate shading stay crisp)
  for (let row = 0; row < 15; row++) {
    const wx = 92 - Math.floor(row * 1.3);
    const ww = 42 - row;
    pxRect(ctx, wx - 1, 51 + row, ww + 2, 3, INK);
  }
  for (let row = 0; row < 15; row++) {
    const wx = 92 - Math.floor(row * 1.3);
    const ww = 42 - row;
    pxRect(ctx, wx, 52 + row, ww, 1, row < 4 ? "#ffffff" : row < 9 ? "#e2e8f0" : "#94a3b8");
  }

  // Underwing Turbofan Engine Pod
  pxRect(ctx, 108, 56, 28, 13, INK);
  pxRect(ctx, 109, 57, 26, 11, "#e2e8f0");
  pxRect(ctx, 109, 57, 26, 3, "#ffffff");
  pxRect(ctx, 109, 64, 26, 4, "#64748b");
  pxRect(ctx, 131, 57, 5, 11, "#94a3b8"); // silver intake lip
  pxRect(ctx, 104, 59, 5, 7, "#334155"); // exhaust cone

  return c;
}

/**
 * 16-bit Ukrainian Blue & Gold Parachute Canopy with Czech Roundel Crest (136x72).
 */
export function buildParachuteCanopyCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(136, 72);
  const cx = 68;
  const rx = 60;
  const ry = 42;

  for (let y = 8; y <= 50; y++) {
    const normY = (y - 50) / ry;
    const halfW = Math.round(rx * Math.sqrt(Math.max(0, 1 - normY * normY)));
    if (halfW <= 0) continue;

    // Dark ink border
    pxRect(ctx, cx - halfW - 2, y, halfW * 2 + 4, 1, INK);

    // 7 distinct alternating Blue / Gold vertical fabric gores with top highlight
    for (let dx = -halfW; dx <= halfW; dx++) {
      const goreIdx = Math.floor(((dx + halfW) / Math.max(1, halfW * 2)) * 7);
      const isBlue = goreIdx % 2 === 0;
      const seam = Math.abs(dx + halfW - Math.round((goreIdx * (halfW * 2)) / 7)) <= 1;
      let col: string;
      if (seam) {
        col = isBlue ? "#033b7a" : "#b45309";
      } else if (y < 20) {
        col = isBlue ? "#38bdf8" : "#fef08a";
      } else if (y < 36) {
        col = isBlue ? "#0057b7" : "#ffd60a";
      } else {
        col = isBlue ? "#004494" : "#eab308";
      }
      ctx.fillStyle = col;
      ctx.fillRect(cx + dx, y, 1, 1);
    }
  }

  // Scalloped lower canopy skirt rim
  for (let i = -3; i <= 3; i++) {
    const sx = cx + i * 17;
    pxEllipse(ctx, sx, 50, 9, 4, i % 2 === 0 ? "#004494" : "#eab308", INK);
  }
  // Upper crown outline cap
  pxRect(ctx, cx - 22, 6, 44, 2, INK);

  // Czech Tricolor Roundel Crest on center canopy gore
  pxEllipse(ctx, cx, 26, 9, 9, "#ffffff", INK);
  pxEllipse(ctx, cx, 26, 6, 6, "#dc2626", null);
  pxEllipse(ctx, cx, 26, 3, 3, "#1d4ed8", null);

  return c;
}

/**
 * Crisp 16-bit Pixel Cumulus Cloud (variant 0 large, variant 1 medium).
 */
function buildCloudCanvas(variant: 0 | 1): HTMLCanvasElement {
  const w = variant === 0 ? 116 : 76;
  const h = variant === 0 ? 44 : 30;
  const [c, ctx] = makeCanvas(w, h);
  if (variant === 0) {
    pxEllipse(ctx, 34, 26, 26, 12, "#dbeafe");
    pxEllipse(ctx, 64, 22, 30, 15, "#eff6ff");
    pxEllipse(ctx, 88, 28, 22, 11, "#dbeafe");
    pxEllipse(ctx, 48, 20, 24, 13, "#ffffff");
    pxEllipse(ctx, 72, 18, 20, 11, "#ffffff");
    pxRect(ctx, 18, 33, 82, 4, "#93c5fd");
  } else {
    pxEllipse(ctx, 24, 18, 18, 9, "#dbeafe");
    pxEllipse(ctx, 48, 16, 20, 10, "#eff6ff");
    pxEllipse(ctx, 36, 13, 17, 9, "#ffffff");
    pxRect(ctx, 12, 22, 50, 3, "#93c5fd");
  }
  return c;
}

/**
 * Heroic 16-bit Close-up Bust of General Petr Pavel for the Presidential Cabin scene (120x132).
 * Uses the exact same skin, silver hair, mustache, soul-patch, and buffalo flannel palette
 * as HeroSpriteBuilder.ts!
 */
function buildPavelCabinBust(
  isFlannel: boolean,
  hasAviators: boolean,
  determined: boolean,
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(120, 132);
  const s = 2; // 60x66 logical grid
  const r = (x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x) * s, Math.round(y) * s, Math.round(w) * s, Math.round(h) * s);
  };

  // Torso / Shoulders (y: 35..64)
  if (isFlannel) {
    // Red & black buffalo plaid flannel shirt over charcoal tee
    for (let row = 35; row < 64; row++) {
      const half = row < 43 ? 17 : 15;
      for (let dx = -half; dx <= half; dx++) {
        const cx = Math.floor((dx + 20) / 4) & 1;
        const cy = Math.floor(row / 4) & 1;
        const shade = dx < -8;
        const col =
          cx === 1 && cy === 1
            ? shade
              ? "#090406"
              : "#180b10"
            : cx === 0 && cy === 0
              ? shade
                ? "#dc2626"
                : "#ff2e42"
              : shade
                ? "#31121c"
                : "#881322";
        r(30 + dx, row, 1, 1, col);
      }
    }
    // Charcoal tactical tee V-neck + crisp red lapels
    r(26, 35, 9, 10, "#1f2937");
    r(27, 36, 7, 8, "#0f172a");
    r(23, 34, 4, 9, "#ff2e42");
    r(34, 34, 4, 9, "#ff2e42");
    // Button placket
    r(30, 45, 1, 18, "#450a0a");
    r(30, 48, 1, 1, "#94a3b8");
    r(30, 54, 1, 1, "#94a3b8");
    // Parachute shoulder harness straps over flannel
    r(20, 35, 3, 28, "#1e293b");
    r(38, 35, 3, 28, "#1e293b");
    r(20, 46, 21, 2, "#334155");
    r(28, 45, 5, 4, "#fbbf24"); // brass harness buckle
  } else {
    // Crisp Olive Presidential Tactical Jacket + Czech Flag Patch
    for (let row = 35; row < 64; row++) {
      const half = row < 43 ? 17 : 15;
      for (let dx = -half; dx <= half; dx++) {
        const hash = ((dx * 7 + row * 13) ^ (dx >> 1)) & 3;
        const col =
          dx < -8 ? "#2f4418" : hash === 0 ? "#2f4418" : hash === 1 ? "#698c3a" : "#4b6928";
        r(30 + dx, row, 1, 1, col);
      }
    }
    // Dark tactical plate carrier + Czech flag morale patch
    r(21, 38, 19, 24, "#26331a");
    r(22, 40, 17, 20, "#17200f");
    r(24, 42, 7, 2, "#f8fafc");
    r(24, 44, 7, 2, "#dc2626");
    r(24, 42, 3, 4, "#1d4ed8");
    // Collar lapels
    r(23, 33, 5, 5, "#698c3a");
    r(33, 33, 5, 5, "#698c3a");
  }

  // Neck
  r(25, 30, 11, 6, "#a36242");
  r(27, 32, 7, 4, "#6e3b24");

  // Face (x: 20..40, y: 11..31)
  r(20, 11, 20, 19, "#cf8c68");
  r(21, 12, 18, 17, "#eab08e");
  r(23, 12, 14, 9, "#f7cbb0");
  // Ears
  r(18, 17, 2, 7, "#cf8c68");
  r(40, 17, 2, 7, "#cf8c68");
  // Nose
  r(29, 17, 3, 6, "#f7cbb0");
  r(28, 21, 5, 2, "#eab08e");
  r(28, 22, 1, 1, "#a36242");
  r(32, 22, 1, 1, "#a36242");

  // Swept Silver-White Hair (matching HeroSpriteBuilder)
  r(23, 4, 15, 2, "#ffffff");
  r(20, 6, 20, 3, "#ffffff");
  r(18, 8, 23, 3, "#f1f5f9");
  r(18, 11, 23, 2, "#cbd5e1");
  r(24, 11, 14, 2, "#ffffff"); // swept forelock
  r(18, 12, 3, 6, "#94a3b8"); // left temple
  r(39, 12, 3, 6, "#94a3b8"); // right temple

  // Silver Eyebrows
  r(22, 15, 6, 1, "#f1f5f9");
  r(33, 15, 6, 1, "#f1f5f9");
  if (determined) {
    r(26, 16, 2, 1, "#cbd5e1");
    r(33, 16, 2, 1, "#cbd5e1");
  }

  // Eyes OR Gold Aviators
  if (hasAviators) {
    // Gold-rimmed aviator frames
    r(20, 16, 21, 1, "#fde047");
    r(21, 17, 8, 5, "#d97706");
    r(22, 18, 6, 3, "#07131a");
    r(22, 20, 5, 1, "#0e7490");
    r(32, 17, 8, 5, "#d97706");
    r(33, 18, 6, 3, "#07131a");
    r(33, 20, 5, 1, "#0e7490");
    // Cyan reflection glint
    r(23, 18, 1, 1, "#ffffff");
    r(24, 19, 1, 1, "#00f5d4");
    r(34, 18, 1, 1, "#ffffff");
    r(35, 19, 1, 1, "#00f5d4");
  } else {
    r(23, 17, 4, 2, "#f1f5f9");
    r(24, 17, 2, 2, "#1e3a5f");
    r(25, 17, 1, 1, "#38bdf8");
    r(34, 17, 4, 2, "#f1f5f9");
    r(35, 17, 2, 2, "#1e3a5f");
    r(36, 17, 1, 1, "#38bdf8");
  }

  // Signature Salt-and-Pepper Beard, Full Silver Mustache & Soul Patch
  r(20, 22, 3, 6, "#94a3b8");
  r(38, 22, 3, 6, "#94a3b8");
  r(21, 27, 19, 4, "#cbd5e1");
  r(23, 30, 15, 2, "#94a3b8");
  r(26, 29, 9, 2, "#ffffff"); // sunlit chin beard
  // Thick silver mustache
  r(24, 24, 13, 2, "#ffffff");
  r(23, 25, 15, 2, "#f1f5f9");
  // Firm mouth line + soul patch
  r(26, 27, 9, 1, "#6e3b24");
  r(29, 27, 3, 2, "#ffffff");

  // Crisp 1px dark outer contour around head/shoulders
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  const gw = Math.floor(c.width / s);
  const gh = Math.floor(c.height / s);
  const solid = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      if (d[(y * s * c.width + x * s) * 4 + 3]! > 20) solid[y * gw + x] = 1;
    }
  }
  ctx.fillStyle = INK;
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      const i = y * gw + x;
      if (solid[i]) continue;
      if (
        (x > 0 && solid[i - 1]) ||
        (x < gw - 1 && solid[i + 1]) ||
        (y > 0 && solid[i - gw]) ||
        (y < gh - 1 && solid[i + gw])
      ) {
        ctx.fillRect(x * s, y * s, s, s);
      }
    }
  }

  return c;
}

/**
 * High-detail 16-bit portrait bust of First Lady Eva Pavlova seated in the presidential cabin
 * facing slightly left toward Petr Pavel (120x120 scaled at 2x), with 5 comedic expressions.
 */
function buildEvaCabinBust(mood: EvaMood): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(120, 120);
  const s = 2;
  const r = (x: number, y: number, w: number, h: number, col: string) =>
    pxRect(ctx, x * s, y * s, w * s, h * s, col);

  // Elegant royal-blue First Lady blazer & tailored shoulders (x: 11..49, y: 34..59)
  for (let row = 34; row < 60; row++) {
    const half = Math.min(18, 10 + Math.floor((row - 34) * 0.55));
    r(30 - half, row, half * 2 + 1, 1, "#1e3a8a");
    r(30 - half, row, 4, 1, "#2563eb"); // cabin window highlight on left shoulder
    r(30 + half - 4, row, 4, 1, "#172554"); // shadowed right shoulder
  }
  // Cream silk blouse V-neck + blazer lapels
  for (let row = 35; row < 52; row++) {
    const vHalf = Math.max(1, 6 - Math.floor((row - 35) * 0.34));
    r(30 - vHalf, row, vHalf * 2, 1, "#f8fafc");
    r(30 - vHalf - 2, row, 2, 1, "#3b82f6");
    r(30 + vHalf, row, 2, 1, "#1d4ed8");
  }
  // Pearl necklace & tiny Czech tricolor lapel brooch
  for (let px = 25; px <= 35; px += 2) {
    r(px, 37 + (px === 29 || px === 31 ? 1 : 0), 1, 1, "#fffbeb");
  }
  r(36, 42, 4, 2, "#f8fafc");
  r(36, 44, 4, 2, "#dc2626");
  r(36, 42, 2, 4, "#1d4ed8");

  // Back layer of blonde shoulder-length bob hair
  r(18, 10, 25, 22, "#c69242");
  r(17, 15, 27, 17, "#d9a452");
  r(19, 28, 6, 7, "#c69242");
  r(36, 28, 7, 7, "#b5833b");

  // Neck
  r(26, 30, 8, 6, "#d79a79");
  r(27, 32, 6, 3, "#b97959");

  // Face (soft warm skin tones, x: 21..39, y: 12..30)
  r(21, 12, 18, 18, "#e3a787");
  r(22, 13, 16, 16, "#f3c0a3");
  r(23, 13, 13, 8, "#fad3bc");
  // Subtle warm cheek blush
  r(23, 22, 3, 2, "#f09ea0");
  r(34, 22, 3, 2, "#f09ea0");
  // Nose (shifted 1px left so she faces Pavel)
  r(28, 18, 2, 5, "#fad3bc");
  r(27, 22, 3, 1, "#d79a79");

  // Layered blonde bob crown & swept bangs
  r(21, 5, 19, 3, "#fff1c9");
  r(19, 7, 23, 4, "#f4d08a");
  r(18, 10, 25, 3, "#e2b15d");
  r(20, 11, 10, 3, "#f4d08a"); // side-swept bang left
  r(31, 11, 11, 2, "#fff1c9"); // sunlit crown highlight
  r(18, 13, 4, 15, "#e2b15d"); // left bob lock
  r(38, 13, 5, 16, "#d9a452"); // right bob lock
  r(39, 14, 2, 12, "#f4d08a");
  // Tiny pearl earring
  r(38, 22, 2, 2, "#fffbeb");

  // Eyebrows & Eyes by expression (looking LEFT toward Pavel!)
  if (mood === "sigh") {
    // Closed exasperated curved eyelids
    r(22, 16, 5, 1, "#9c6d2c");
    r(31, 16, 5, 1, "#9c6d2c");
    r(23, 19, 4, 1, "#3f2a1d");
    r(31, 19, 4, 1, "#3f2a1d");
    r(22, 20, 1, 1, "#3f2a1d");
    r(35, 20, 1, 1, "#3f2a1d");
  } else {
    // Expressive eyebrows
    if (mood === "scolding") {
      r(22, 15, 3, 1, "#9c6d2c");
      r(25, 16, 2, 1, "#7c521c");
      r(33, 15, 3, 1, "#9c6d2c");
      r(31, 16, 2, 1, "#7c521c");
    } else if (mood === "worried" || mood === "exasperated") {
      r(24, 14, 3, 1, "#9c6d2c");
      r(22, 15, 2, 1, "#9c6d2c");
      r(31, 14, 3, 1, "#9c6d2c");
      r(34, 15, 2, 1, "#9c6d2c");
    } else {
      r(22, 15, 5, 1, "#9c6d2c");
      r(31, 15, 5, 1, "#9c6d2c");
    }
    // Eyes (pupils looking left at Pavel)
    const eyeH = mood === "exasperated" ? 3 : 2;
    r(22, 17, 4, eyeH, "#ffffff");
    r(22, 17, 2, eyeH, "#1e3a5f");
    r(23, 17, 1, 1, "#60a5fa");
    r(31, 17, 4, eyeH, "#ffffff");
    r(31, 17, 2, eyeH, "#1e3a5f");
    r(32, 17, 1, 1, "#60a5fa");
    // Upper lash line
    r(22, 17, 4, 1, "#291a12");
    r(31, 17, 4, 1, "#291a12");
  }

  // Mouth (base expression; live talking flap overlays when speaking)
  if (mood === "calm") {
    r(26, 25, 6, 1, "#b45368");
    r(25, 24, 1, 1, "#b45368");
    r(32, 24, 1, 1, "#b45368");
  } else if (mood === "scolding") {
    r(26, 25, 6, 2, "#9f1239");
    r(27, 25, 4, 1, "#fecdd3");
  } else if (mood === "exasperated") {
    r(27, 25, 4, 2, "#881337");
  } else {
    // worried / sigh gentle frown
    r(26, 25, 6, 1, "#9f4a5d");
    r(25, 26, 1, 1, "#9f4a5d");
    r(32, 26, 1, 1, "#9f4a5d");
  }

  // Comedic Gestures & 16-bit Emote Props!
  if (mood === "scolding") {
    // Raised wagging index finger pointing toward Petr Pavel!
    r(10, 31, 5, 11, "#1e3a8a"); // raised sleeve
    r(9, 27, 6, 5, "#f3c0a3"); // hand
    r(10, 20, 2, 7, "#fad3bc"); // pointing index finger
    r(12, 26, 3, 2, "#e3a787"); // curled knuckles
  } else if (mood === "exasperated") {
    // Raised exasperated hand + anime/16-bit blue sweatdrop at temple!
    r(9, 34, 6, 9, "#1e3a8a");
    r(8, 28, 7, 6, "#f3c0a3");
    r(8, 25, 2, 3, "#fad3bc");
    r(11, 24, 2, 4, "#fad3bc");
    r(14, 25, 2, 3, "#fad3bc");
    // Comic sweatdrop
    r(43, 12, 2, 2, "#38bdf8");
    r(42, 14, 4, 3, "#0ea5e9");
    r(43, 14, 1, 2, "#e0f2fe");
  } else if (mood === "sigh") {
    // Classic hand-to-forehead exasperated facepalm (clean silhouette)
    r(12, 31, 6, 12, "#1e3a8a"); // raised blazer sleeve
    r(13, 25, 5, 6, "#2563eb"); // forearm cuff
    r(16, 18, 6, 7, "#f3c0a3"); // palm raised to temple/brow
    r(18, 15, 7, 4, "#fad3bc"); // fingers resting across forehead
    r(22, 16, 3, 2, "#e3a787"); // finger shading
  }

  // Crisp 1px dark outer contour around Eva's silhouette
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  const gw = Math.floor(c.width / s);
  const gh = Math.floor(c.height / s);
  const solid = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      if (d[(y * s * c.width + x * s) * 4 + 3]! > 20) solid[y * gw + x] = 1;
    }
  }
  ctx.fillStyle = INK;
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      const i = y * gw + x;
      if (solid[i]) continue;
      if (
        (x > 0 && solid[i - 1]) ||
        (x < gw - 1 && solid[i + 1]) ||
        (y > 0 && solid[i - gw]) ||
        (y < gh - 1 && solid[i + gw])
      ) {
        ctx.fillRect(x * s, y * s, s, s);
      }
    }
  }

  return c;
}

export interface DemoMovieSpriteBank {
  plane: HTMLCanvasElement;
  chute: HTMLCanvasElement;
  cloudLg: HTMLCanvasElement;
  cloudSm: HTMLCanvasElement;
  pavelCabinCalm: HTMLCanvasElement;
  pavelCabinStern: HTMLCanvasElement;
  pavelCabinFlannel: HTMLCanvasElement;
  evaCalm: HTMLCanvasElement;
  evaWorried: HTMLCanvasElement;
  evaScolding: HTMLCanvasElement;
  evaExasperated: HTMLCanvasElement;
  evaSigh: HTMLCanvasElement;
  pavelLoud: HTMLCanvasElement;
  pavelStealth: HTMLCanvasElement;
  pavelDash: HTMLCanvasElement;
  brenLoud: HTMLCanvasElement;
  brenStealth: HTMLCanvasElement;
  mobik0: HTMLCanvasElement;
  mobik1: HTMLCanvasElement;
  bukhanka0: HTMLCanvasElement;
  washer: HTMLCanvasElement;
  keg: HTMLCanvasElement;
  dogtag: HTMLCanvasElement;
  shiba: HTMLCanvasElement;
  tree: HTMLCanvasElement;
  church: HTMLCanvasElement;
  dragonTeeth: HTMLCanvasElement;
  sunflowerPatch: HTMLCanvasElement;
  flagUa0: HTMLCanvasElement;
  flagUa1: HTMLCanvasElement;
  flagEnemy0: HTMLCanvasElement;
  ground: HTMLCanvasElement;
  flannelShard0: HTMLCanvasElement;
  flannelShard1: HTMLCanvasElement;
  dust: HTMLCanvasElement;
}

export function createDemoMovieSpriteBank(): DemoMovieSpriteBank {
  return {
    plane: buildPresidentialPlaneCanvas(),
    chute: buildParachuteCanopyCanvas(),
    cloudLg: buildCloudCanvas(0),
    cloudSm: buildCloudCanvas(1),
    pavelCabinCalm: buildPavelCabinBust(false, false, false),
    pavelCabinStern: buildPavelCabinBust(false, false, true),
    pavelCabinFlannel: buildPavelCabinBust(true, true, true),
    evaCalm: buildEvaCabinBust("calm"),
    evaWorried: buildEvaCabinBust("worried"),
    evaScolding: buildEvaCabinBust("scolding"),
    evaExasperated: buildEvaCabinBust("exasperated"),
    evaSigh: buildEvaCabinBust("sigh"),
    pavelLoud: buildPavelBodyFrame("idle_0", true),
    pavelStealth: buildPavelBodyFrame("idle_0", false),
    pavelDash: buildPavelBodyFrame("dash_0", false),
    brenLoud: buildBrenWeaponTexture(true),
    brenStealth: buildBrenWeaponTexture(false),
    mobik0: buildEnemyStandaloneCanvas("conscript", 0),
    mobik1: buildEnemyStandaloneCanvas("conscript", 1),
    bukhanka0: buildEnemyStandaloneCanvas("bukhanka", 0),
    washer: buildFactoryItemSpriteCanvas("washer"),
    keg: buildFactoryItemSpriteCanvas("keg"),
    dogtag: buildFactoryItemSpriteCanvas("dogtag"),
    shiba: buildFactoryItemSpriteCanvas("shiba"),
    tree: buildFactoryItemSpriteCanvas("tree"),
    church: buildFactoryItemSpriteCanvas("church"),
    dragonTeeth: buildFactoryItemSpriteCanvas("dragon_teeth"),
    sunflowerPatch: buildTerrainSpriteCanvas("sunflower_patch"),
    flagUa0: buildTerrainSpriteCanvas("flag_ua_0"),
    flagUa1: buildTerrainSpriteCanvas("flag_ua_1"),
    flagEnemy0: buildTerrainSpriteCanvas("flag_enemy_0"),
    ground: buildPixelGroundTexture(),
    flannelShard0: buildFlannelShardTexture(0),
    flannelShard1: buildFlannelShardTexture(1),
    dust: buildFootstepDustTexture(),
  };
}

function drawSkyGradient(ctx: CanvasRenderingContext2D, bands: readonly string[]) {
  const bandH = Math.ceil(DEMO_MOVIE_HEIGHT / bands.length);
  for (let i = 0; i < bands.length; i++) {
    pxRect(ctx, 0, i * bandH, DEMO_MOVIE_WIDTH, bandH + 1, bands[i]!);
  }
}

function renderFlightBeat(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
) {
  drawSkyGradient(ctx, [
    "#0b2559",
    "#133c8c",
    "#1d4ed8",
    "#2563eb",
    "#3b82f6",
    "#60a5fa",
    "#93c5fd",
  ]);

  // Distant sunlit cloud bank along bottom horizon
  const seaShift = (state.timeSec * 22 * state.plane.cloudSpeed) % 116;
  for (let x = -116; x < DEMO_MOVIE_WIDTH + 116; x += 96) {
    ctx.drawImage(bank.cloudLg, Math.round(x - seaShift), 216);
  }

  // Far parallax clouds
  const farShift = (state.timeSec * 38 * state.plane.cloudSpeed) % 480;
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 145 - farShift + 960) % 620) - 100;
    const cy = 28 + (i % 2) * 34;
    ctx.drawImage(bank.cloudSm, Math.round(cx), cy);
  }

  // Camera zoom push toward cabin window in the final 1.5s of Beat 1
  ctx.save();
  const zoom = state.plane.zoom;
  const planeCx = Math.round(state.plane.xNorm * DEMO_MOVIE_WIDTH);
  const planeCy = Math.round(state.plane.yNorm * DEMO_MOVIE_HEIGHT + state.plane.bobPx);
  if (zoom > 1.001) {
    ctx.translate(planeCx + 28, planeCy - 4);
    ctx.scale(zoom, zoom);
    ctx.translate(-(planeCx + 28), -(planeCy - 4));
  }

  // Twin engine contrails behind jet
  const trailLen = 190;
  for (let seg = 0; seg < 16; seg++) {
    const t = seg / 16;
    const tx = planeCx - 12 - t * trailLen;
    const ty = planeCy + 10 + Math.sin(state.timeSec * 8 + seg * 0.7) * (1.2 + t * 2);
    const alpha = (1 - t) * 0.65;
    ctx.fillStyle = `rgba(241, 245, 249, ${alpha.toFixed(2)})`;
    ctx.fillRect(Math.round(tx), Math.round(ty), 12, Math.max(2, Math.round(5 - t * 3)));
  }

  // Czech Presidential Jet (OK-BYR)
  ctx.save();
  ctx.translate(planeCx, planeCy);
  ctx.rotate((state.plane.pitchDeg * Math.PI) / 180);
  ctx.drawImage(bank.plane, -110, -44);
  ctx.restore();

  ctx.restore();

  // Foreground speedy wispy cloud passing across lower third
  const fgShift = (state.timeSec * 140 * state.plane.cloudSpeed) % 720;
  ctx.drawImage(bank.cloudLg, Math.round(520 - fgShift), 182);

  // Subtle radar telemetry tag in upper-left sky
  const locale = getLocale();
  ctx.font = 'bold 8px "Press Start 2P", monospace';
  const jetLabel = pick(DEMO_EXTRA_COPY.jetLabel, locale);
  const jetBoxW = Math.ceil(ctx.measureText(jetLabel).width) + 18;
  ctx.fillStyle = "rgba(16, 22, 14, 0.82)";
  ctx.fillRect(14, 24, jetBoxW, 22);
  ctx.strokeStyle = "#d7a21a";
  ctx.lineWidth = 1;
  ctx.strokeRect(14.5, 24.5, jetBoxW - 1, 21);
  ctx.fillStyle = "#ffd60a";
  ctx.fillText(jetLabel, 23, 39);
}

function renderCabinBeat(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
) {
  const { cabin } = state;

  // 1. Presidential Cabin Bulkhead & Ceiling Trim
  pxRect(ctx, 0, 0, DEMO_MOVIE_WIDTH, DEMO_MOVIE_HEIGHT, "#e7e1cf");
  pxRect(ctx, 0, 18, DEMO_MOVIE_WIDTH, 18, "#cbbfa2");
  pxRect(ctx, 0, 36, DEMO_MOVIE_WIDTH, 3, "#78350f");
  // Subtle vertical panel ribs
  for (let x = 20; x < DEMO_MOVIE_WIDTH; x += 92) {
    pxRect(ctx, x, 39, 2, 150, "#d2c7ab");
  }
  // Walnut cabin wainscot & carpet floor
  pxRect(ctx, 0, 174, DEMO_MOVIE_WIDTH, 10, "#92400e");
  pxRect(ctx, 0, 184, DEMO_MOVIE_WIDTH, 86, "#1e293b");
  pxRect(ctx, 0, 184, DEMO_MOVIE_WIDTH, 3, "#475569");

  // 2. Three Oval Porthole Windows with scrolling blue sky & clouds outside
  const cloudX = (state.timeSec * 65) % 180;
  for (let i = 0; i < 3; i++) {
    const wx = 44 + i * 110;
    const wy = 66;
    pxRect(ctx, wx - 4, wy - 4, 48, 60, "#78350f");
    pxRect(ctx, wx - 2, wy - 2, 44, 56, "#f8fafc");
    pxRect(ctx, wx, wy, 40, 52, "#38bdf8");
    pxRect(ctx, wx, wy + 34, 40, 18, "#93c5fd");
    // Tiny scrolling cloud inside window clip
    ctx.save();
    ctx.beginPath();
    ctx.rect(wx, wy, 40, 52);
    ctx.clip();
    ctx.drawImage(bank.cloudSm, Math.round(wx + 44 - ((cloudX + i * 45) % 110)), wy + 18, 42, 16);
    ctx.restore();
  }

  // 3. Right-hand Cargo / Airstair Cabin Door (slides open in Beat 4!)
  const doorX = 344;
  const doorY = 48;
  const doorW = 102;
  const doorH = 148;

  // Overhead "EXIT / VYCHOD" status lamp
  const exitHot = cabin.doorOpen > 0 || state.beatId === "flannel_jump";
  pxRect(ctx, doorX + 18, 22, 66, 14, INK);
  pxRect(ctx, doorX + 20, 24, 62, 10, exitHot ? "#dc2626" : "#14532d");
  const loc = getLocale();
  ctx.fillStyle = exitHot ? "#fef08a" : "#86efac";
  ctx.font = "bold 7px monospace";
  ctx.fillText(
    exitHot ? pick(DEMO_EXTRA_COPY.doorJump, loc) : pick(DEMO_EXTRA_COPY.doorLock, loc),
    doorX + 25,
    32,
  );

  // Door frame & exterior open sky when door slides open
  pxRect(ctx, doorX - 3, doorY - 3, doorW + 6, doorH + 6, INK);
  pxRect(ctx, doorX, doorY, doorW, doorH, "#0284c7");
  if (cabin.doorOpen > 0.02) {
    // Bright open sky + rushing clouds + sunlit slipstream outside the hatch!
    pxRect(ctx, doorX, doorY, doorW, Math.round(doorH * 0.68), "#38bdf8");
    pxRect(
      ctx,
      doorX,
      doorY + Math.round(doorH * 0.68),
      doorW,
      Math.round(doorH * 0.32),
      "#bae6fd",
    );
    const openCloudX = (state.timeSec * 190) % 140;
    ctx.save();
    ctx.beginPath();
    ctx.rect(doorX, doorY, doorW, doorH);
    ctx.clip();
    ctx.drawImage(bank.cloudSm, Math.round(doorX + 96 - openCloudX), doorY + 42);
    ctx.drawImage(bank.cloudSm, Math.round(doorX + 40 - openCloudX), doorY + 95);
    ctx.restore();
  }

  // Sliding armored cabin door panel
  const slidePx = Math.round(cabin.doorOpen * (doorW - 8));
  if (slidePx < doorW - 6) {
    const panelX = doorX + slidePx;
    const panelW = doorW - slidePx;
    pxRect(ctx, panelX, doorY, panelW, doorH, "#94a3b8");
    pxRect(ctx, panelX + 3, doorY + 3, Math.max(0, panelW - 6), doorH - 6, "#cbd5e1");
    if (panelW > 28) {
      pxRect(ctx, panelX + 18, doorY + 26, Math.min(32, panelW - 24), 42, "#38bdf8");
      pxRect(ctx, panelX + 8, doorY + 86, 10, 18, "#d97706"); // yellow emergency lever
    }
  }

  // 4. Center-Back Walnut Gear Console holding Folded Red Flannel, Gold Aviators & CZ BREN 2
  pxRect(ctx, 134, 136, 70, 50, INK);
  pxRect(ctx, 136, 138, 66, 46, "#78350f");
  pxRect(ctx, 136, 138, 66, 4, "#b45309");
  if (cabin.flannelSwap < 0.45) {
    // Folded red-and-black buffalo flannel shirt & gold aviators waiting between the seats
    pxRect(ctx, 142, 124, 34, 14, INK);
    pxRect(ctx, 144, 126, 30, 10, "#dc2626");
    pxRect(ctx, 144, 126, 10, 5, "#180b10");
    pxRect(ctx, 160, 131, 10, 5, "#180b10");
    // Gold aviators resting atop folded flannel
    pxRect(ctx, 150, 121, 16, 4, "#fde047");
    pxRect(ctx, 151, 122, 5, 3, "#07131a");
    pxRect(ctx, 160, 122, 5, 3, "#07131a");
    // CZ BREN 2 leaning diagonally beside the gear console
    ctx.save();
    ctx.translate(188, 134);
    ctx.rotate(-1.26);
    ctx.drawImage(bank.brenLoud, -30, -13, 60, 26);
    ctx.restore();
  }

  // 5A. Pavel's Executive Seat Backrest (Left)
  pxRect(ctx, 38, 102, 82, 100, INK);
  pxRect(ctx, 40, 104, 78, 96, "#7c2d12");
  pxRect(ctx, 46, 108, 66, 64, "#9a3412");
  pxRect(ctx, 56, 110, 46, 16, "#f8fafc");
  pxRect(ctx, 72, 113, 14, 10, "#1d4ed8");
  pxRect(ctx, 76, 115, 6, 6, "#fde047");

  // 5B. First Lady Eva Pavlova's Executive Seat Backrest (Right, facing Pavel!)
  pxRect(ctx, 212, 102, 82, 100, INK);
  pxRect(ctx, 214, 104, 78, 96, "#7c2d12");
  pxRect(ctx, 220, 108, 66, 64, "#9a3412");
  pxRect(ctx, 230, 110, 46, 16, "#f8fafc");
  pxRect(ctx, 246, 113, 14, 10, "#1d4ed8");
  pxRect(ctx, 250, 115, 6, 6, "#fde047");

  // 6A. First Lady Eva Pavlova Seated Across the Table (reacts live throughout!)
  const evaBust =
    cabin.evaMood === "scolding"
      ? bank.evaScolding
      : cabin.evaMood === "exasperated"
        ? bank.evaExasperated
        : cabin.evaMood === "sigh"
          ? bank.evaSigh
          : cabin.evaMood === "worried"
            ? bank.evaWorried
            : bank.evaCalm;
  const evaTalkBounce = cabin.activeSpeaker === "eva" && cabin.mouthOpen ? -2 : 0;
  const ex = 194;
  const ey = 84 + Math.round(-cabin.breathPx * 0.7) + evaTalkBounce;
  ctx.drawImage(evaBust, ex, ey);
  // Live talking mouth flap on Eva while speaking
  if (cabin.activeSpeaker === "eva" && cabin.mouthOpen && cabin.evaMood !== "sigh") {
    pxRect(ctx, ex + 54, ey + 49, 8, 5, "#881337");
    pxRect(ctx, ex + 55, ey + 50, 6, 2, "#fecdd3");
  }

  // 6B. General Petr Pavel in Cabin (or leaping out the open door past Eva!)
  if (cabin.leapProgress <= 0.02) {
    const useFlannel = cabin.pavelMood === "flannel" || cabin.flannelSwap >= 0.45;
    const bust = useFlannel
      ? bank.pavelCabinFlannel
      : cabin.pavelMood === "stern"
        ? bank.pavelCabinStern
        : bank.pavelCabinCalm;

    const pavelTalkBounce = cabin.activeSpeaker === "pavel" && cabin.mouthOpen ? -2 : 0;
    const px = 22;
    const py = 82 + Math.round(cabin.breathPx) + pavelTalkBounce;
    ctx.drawImage(bust, px, py);

    // Live talking mouth flap under Pavel's silver mustache while speaking
    if (cabin.activeSpeaker === "pavel" && cabin.mouthOpen) {
      pxRect(ctx, px + 54, py + 53, 10, 4, "#3f1d14");
      pxRect(ctx, px + 56, py + 54, 6, 1, "#f8fafc");
    }

    // Flannel swap cloth shard particles burst at moment of swap
    if (cabin.flannelSwap > 0.25 && cabin.flannelSwap < 0.95) {
      const spread = (cabin.flannelSwap - 0.25) * 65;
      ctx.drawImage(
        bank.flannelShard0,
        Math.round(px + 30 - spread),
        Math.round(py + 58 - spread * 0.4),
      );
      ctx.drawImage(
        bank.flannelShard1,
        Math.round(px + 86 + spread),
        Math.round(py + 62 - spread * 0.3),
      );
    }

    // Cyan/Gold Aviator Glint Sparkle
    if (cabin.glassesGlint > 0.05) {
      const gx = px + (useFlannel ? 68 : 70);
      const gy = py + 36;
      const len = Math.round(cabin.glassesGlint * 14);
      pxRect(ctx, gx - len, gy, len * 2, 2, useFlannel ? "#00f5d4" : "#fde047");
      pxRect(ctx, gx, gy - len, 2, len * 2, "#ffffff");
    }

    // Slung CZ BREN 2 once suited up in Flannel!
    if (useFlannel) {
      ctx.save();
      ctx.translate(px + 94, py + 110);
      ctx.rotate(-0.42);
      ctx.drawImage(bank.brenStealth, -42, -16, 84, 37);
      ctx.restore();
    }

    // Held Newspaper prop (stays lowered slightly during Eva debate, vanishes on flannel swap)
    if (cabin.flannelSwap < 0.25) {
      const debateLower = state.beatId === "eva_dialogue" ? 10 : 0;
      const paperDrop = Math.round(cabin.flannelSwap * 160) + debateLower;
      const wave =
        state.beatId === "eva_dialogue" && cabin.dialogueIndex === 0
          ? Math.sin(state.timeSec * 9) * 0.14
          : Math.sin(cabin.pageTurn * Math.PI) * 0.14;
      ctx.save();
      ctx.translate(116, 174 + paperDrop);
      ctx.rotate(wave);
      pxRect(ctx, -34, -22, 68, 44, INK);
      pxRect(ctx, -32, -20, 64, 40, "#f5f0dc");
      pxRect(ctx, -28, -16, 56, 6, "#18181b");
      pxRect(ctx, -28, -7, 26, 18, "#cbd5e1");
      pxRect(ctx, 2, -7, 26, 4, "#dc2626");
      pxRect(ctx, 2, 0, 24, 3, "#475569");
      pxRect(ctx, 2, 6, 22, 3, "#475569");
      ctx.restore();
    }
  } else {
    // Pavel leaps heroically right past Eva and out the open cabin doorway!
    const lx = 112 + cabin.leapProgress * 285;
    const ly = 136 - Math.sin(cabin.leapProgress * Math.PI) * 40 + cabin.leapProgress * 44;
    ctx.save();
    ctx.translate(Math.round(lx), Math.round(ly));
    ctx.rotate(cabin.leapProgress * 0.55);
    ctx.drawImage(bank.pavelDash, -42, -52, 84, 102);
    ctx.drawImage(bank.brenStealth, -16, -6, 68, 30);
    ctx.restore();
  }

  // 7. Foreground Mahogany Cabin Table + Pavel's Pilsner Mug + Eva's Porcelain Teacup
  pxRect(ctx, 104, 188, 144, 12, INK);
  pxRect(ctx, 106, 190, 140, 8, "#78350f");
  pxRect(ctx, 106, 190, 140, 2, "#b45309");

  // Pavel's Czech mug (hops briefly when Pavel slaps the table at Flannel Jump start!)
  const mugHop =
    state.timeSec >= FLANNEL_JUMP_START_SEC && state.timeSec < FLANNEL_JUMP_START_SEC + 0.35
      ? -Math.round(Math.sin(((state.timeSec - FLANNEL_JUMP_START_SEC) / 0.35) * Math.PI) * 6)
      : 0;
  pxRect(ctx, 140, 172 + mugHop, 16, 18, INK);
  pxRect(ctx, 142, 174 + mugHop, 12, 14, "#f8fafc");
  pxRect(ctx, 142, 174 + mugHop, 12, 3, "#fbbf24");
  pxRect(ctx, 154, 177 + mugHop, 4, 8, "#cbd5e1");

  // Eva's porcelain teacup & saucer
  pxRect(ctx, 194, 185, 22, 4, INK);
  pxRect(ctx, 195, 186, 20, 2, "#f8fafc");
  pxRect(ctx, 198, 175, 14, 11, INK);
  pxRect(ctx, 200, 177, 10, 7, "#fff1f2");
  pxRect(ctx, 200, 177, 10, 2, "#f43f5e");
  pxRect(ctx, 210, 179, 4, 5, "#f8fafc");

  // Pixel steam curls above both mugs
  const stY = Math.round(cabin.steamPhase * 8);
  pxRect(ctx, 145, 164 - stY + mugHop, 2, 4, "rgba(255,255,255,0.65)");
  pxRect(ctx, 150, 160 - ((stY + 4) % 8) + mugHop, 2, 4, "rgba(255,255,255,0.5)");
  pxRect(ctx, 203, 167 - ((stY + 2) % 8), 2, 4, "rgba(255,255,255,0.55)");

  // 8. Slipstream wind particles blowing across cabin once door opens
  if (cabin.windStrength > 0.05) {
    ctx.fillStyle = `rgba(241, 245, 249, ${(cabin.windStrength * 0.55).toFixed(2)})`;
    for (let i = 0; i < 10; i++) {
      const wx = 390 - ((state.timeSec * 420 + i * 53) % 360);
      const wy = 56 + ((i * 13) % 120);
      ctx.fillRect(Math.round(wx), wy, 24, 2);
    }
  }

  // 9. Newspaper Front-Page Close-Up Insert (uses REAL in-game Mobik, Bukhanka & Washer!)
  if (cabin.newspaperZoom > 0.03) {
    const z = cabin.newspaperZoom;
    ctx.save();
    ctx.fillStyle = `rgba(10, 14, 8, ${(0.55 * z).toFixed(2)})`;
    ctx.fillRect(0, 0, DEMO_MOVIE_WIDTH, DEMO_MOVIE_HEIGHT);

    ctx.translate(DEMO_MOVIE_WIDTH / 2, DEMO_MOVIE_HEIGHT / 2 - 4);
    ctx.scale(z, z);

    // Broadsheet Card
    pxRect(ctx, -162, -96, 324, 192, INK);
    pxRect(ctx, -158, -92, 316, 184, "#f4efd8");
    pxRect(ctx, -150, -84, 300, 18, "#18181b");
    const paperLoc = getLocale();
    ctx.fillStyle = "#ffd60a";
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.fillText(pick(DEMO_EXTRA_COPY.paperMasthead, paperLoc), -138, -71);
    ctx.fillStyle = "#f4f1de";
    ctx.font = "bold 7px monospace";
    ctx.fillText(pick(DEMO_EXTRA_COPY.paperEdition, paperLoc), 72, -71);

    // Headline Banner
    pxRect(ctx, -150, -60, 300, 30, "#dc2626");
    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 10px "Press Start 2P", monospace';
    const revealW = Math.round(300 * cabin.headlineReveal);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-150, -60, revealW, 30);
    ctx.clip();
    ctx.fillText(pick(DEMO_EXTRA_COPY.paperHeadline, paperLoc), -142, -41, 284);
    ctx.restore();

    // Halftone Photo Box featuring real gameplay sprites (Mobik + Bukhanka + Washer)
    pxRect(ctx, -150, -24, 174, 108, INK);
    pxRect(ctx, -148, -22, 170, 104, "#526334");
    ctx.drawImage(bank.sunflowerPatch, -142, 34, 42, 42);
    ctx.drawImage(bank.bukhanka0, -138, 6, 86, 62);
    ctx.drawImage(bank.mobik0, -56, 14, 52, 62);
    ctx.drawImage(bank.washer, -26, 20, 46, 50);

    // Right Column Article Copy + "3-DAY PLAN" gag
    ctx.fillStyle = "#18181b";
    ctx.font = 'bold 7px "Press Start 2P", monospace';
    ctx.fillText(pick(DEMO_EXTRA_COPY.paperFrontAlert, paperLoc), 34, -12, 116);
    ctx.font = "bold 7px monospace";
    ctx.fillStyle = "#334155";
    const bodyWords = pick(DEMO_EXTRA_COPY.paperBody, paperLoc).split(" ");
    const bodyLine1 = bodyWords.slice(0, 2).join(" ");
    const bodyLine2 = bodyWords.slice(2, 4).join(" ");
    const bodyLine3 = bodyWords.slice(4).join(" ");
    ctx.fillText(bodyLine1, 34, 4, 114);
    ctx.fillText(bodyLine2, 34, 16, 114);
    ctx.fillText(bodyLine3, 34, 28, 114);
    pxRect(ctx, 34, 40, 114, 2, "#94a3b8");
    ctx.fillStyle = "#b91c1c";
    ctx.fillText(pick(DEMO_EXTRA_COPY.paperKremlin, paperLoc), 34, 56, 114);
    ctx.fillText(pick(DEMO_EXTRA_COPY.paperPlan, paperLoc), 34, 68, 114);
    ctx.fillStyle = "#0f172a";
    ctx.fillText(pick(DEMO_EXTRA_COPY.paperStatus, paperLoc), 34, 82, 114);

    ctx.restore();
  }
}

function renderParachuteBeat(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
) {
  const { sky } = state;

  // Sky gradient shifting smoothly down toward the Ukrainian Steppe Map
  drawSkyGradient(ctx, [
    "#0a1d4d",
    "#12347a",
    "#1d4ed8",
    "#2563eb",
    "#38bdf8",
    "#7dd3fc",
    "#bae6fd",
  ]);

  // Zooming Aerial View of the Ukrainian Battlefield below!
  const mapReveal = sky.groundZoom;
  if (mapReveal > 0.02) {
    const mapAlpha = Math.min(1, mapReveal * 1.4);
    ctx.save();
    ctx.globalAlpha = mapAlpha;
    const mapScale = 0.28 + mapReveal * 0.58;
    const mapCy = 225 - mapReveal * 42;
    ctx.translate(DEMO_MOVIE_WIDTH / 2, mapCy);
    ctx.scale(mapScale, mapScale);

    // Steppe grass tile patch + dirt crossroads + Siverskyi River ribbon
    for (let gx = -512; gx < 512; gx += 256) {
      for (let gy = -256; gy < 256; gy += 256) {
        ctx.drawImage(bank.ground, gx, gy, 256, 256);
      }
    }
    pxRect(ctx, -460, -24, 920, 48, "#6b5539");
    pxRect(ctx, -26, -240, 52, 480, "#6b5539");
    // Blue Siverskyi River bend
    pxRect(ctx, -460, 110, 920, 42, "#0284c7");
    pxRect(ctx, -460, 114, 920, 10, "#38bdf8");

    // Landmarks & hostile convoy on the ground
    ctx.drawImage(bank.church, -180, -145, 96, 108);
    ctx.drawImage(bank.sunflowerPatch, 90, 40, 68, 68);
    ctx.drawImage(bank.sunflowerPatch, -140, 36, 68, 68);
    ctx.drawImage(bank.tree, 175, -110, 76, 94);
    ctx.drawImage(bank.flagEnemy0, 54, -84, 54, 72);
    ctx.drawImage(bank.bukhanka0, 120, -28, 72, 52);
    ctx.drawImage(bank.mobik0, 92, -16, 40, 48);
    ctx.drawImage(bank.washer, 186, -6, 36, 40);

    // Tactical LZ Drop-Zone Reticle at crossroads
    if (sky.reticleAlpha > 0.05) {
      ctx.strokeStyle = `rgba(0, 245, 212, ${sky.reticleAlpha.toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 48 + Math.sin(state.timeSec * 8) * 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Upward rushing skydiving clouds & speedlines
  const cloudRate = sky.chuteDeploy > 0.2 ? 95 : 320;
  const shiftY = (state.timeSec * cloudRate) % 340;
  for (let i = 0; i < 5; i++) {
    const cx = (i * 112 + 24) % (DEMO_MOVIE_WIDTH - 60);
    const cy = 300 - ((shiftY + i * 74) % 360);
    ctx.drawImage(i % 2 === 0 ? bank.cloudLg : bank.cloudSm, cx, cy);
  }

  // Speedlines during freefall before chute pops open
  if (sky.chuteDeploy < 0.7) {
    const lineAlpha = (1 - sky.chuteDeploy) * 0.55;
    ctx.fillStyle = `rgba(255, 255, 255, ${lineAlpha.toFixed(2)})`;
    for (let i = 0; i < 14; i++) {
      const lx = 28 + ((i * 37) % (DEMO_MOVIE_WIDTH - 56));
      const ly = 290 - ((state.timeSec * 620 + i * 47) % 320);
      ctx.fillRect(lx, ly, 2, 26);
    }
  }

  // Pavel + Parachute Canopy Rig
  const heroX = Math.round(DEMO_MOVIE_WIDTH / 2 + Math.sin(state.timeSec * 2.1) * 16);
  const heroY = Math.round(142 + sky.chuteBounce * 18);

  ctx.save();
  ctx.translate(heroX, heroY);
  ctx.rotate((sky.swayDeg * Math.PI) / 180);

  if (sky.chuteDeploy > 0.01) {
    const scaleX = 0.25 + sky.chuteDeploy * 0.75 + Math.abs(sky.chuteBounce) * 0.1;
    const scaleY = 0.35 + sky.chuteDeploy * 0.65;
    const canopyTopY = -98;

    // Crisp pixel parachute suspension lines
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 1.5;
    for (const anchorX of [-52, -26, 0, 26, 52]) {
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(Math.round(anchorX * scaleX), canopyTopY + Math.round(46 * scaleY));
      ctx.stroke();
    }

    // Blue-and-Gold 16-bit Parachute Canopy
    ctx.save();
    ctx.translate(0, canopyTopY);
    ctx.scale(scaleX, scaleY);
    ctx.drawImage(bank.chute, -68, 0);
    ctx.restore();
  }

  // Real in-game Pavel sprite (Flannel Stealth + CZ BREN 2!)
  ctx.drawImage(sky.chuteDeploy > 0.2 ? bank.pavelStealth : bank.pavelDash, -36, -42, 72, 88);
  ctx.drawImage(bank.brenStealth, -28, -2, 62, 27);
  ctx.restore();

  // Compact Altimeter HUD Badge in upper-left corner
  const skyLoc = getLocale();
  ctx.font = 'bold 8px "Press Start 2P", monospace';
  const altLabel = interpolate(pick(DEMO_EXTRA_COPY.altitudeLabel, skyLoc), {
    meters: sky.altitudeMeters,
  });
  const altBoxW = Math.max(108, Math.ceil(ctx.measureText(altLabel).width) + 18);
  ctx.fillStyle = "rgba(16, 22, 14, 0.85)";
  ctx.fillRect(14, 24, altBoxW, 22);
  ctx.strokeStyle = "#00f5d4";
  ctx.lineWidth = 1;
  ctx.strokeRect(14.5, 24.5, altBoxW - 1, 21);
  ctx.fillStyle = "#00f5d4";
  ctx.fillText(altLabel, 23, 39);
}

function renderLandingBeat(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
) {
  const { landing } = state;

  // 1. Authentic 1:1 Steppe Battlefield Floor
  for (let gx = 0; gx < DEMO_MOVIE_WIDTH; gx += 256) {
    for (let gy = 0; gy < DEMO_MOVIE_HEIGHT; gy += 256) {
      ctx.drawImage(bank.ground, gx, gy, 256, 256);
    }
  }

  // Dirt Crossroads
  pxRect(ctx, 0, 144, DEMO_MOVIE_WIDTH, 48, "#6b5539");
  pxRect(ctx, 0, 144, DEMO_MOVIE_WIDTH, 4, "#4e3d28");
  pxRect(ctx, 0, 188, DEMO_MOVIE_WIDTH, 4, "#4e3d28");
  pxRect(ctx, 188, 0, 56, DEMO_MOVIE_HEIGHT, "#6b5539");

  // Battlefield Props (Church, Trees, Sunflowers, Dragon's Teeth, Rally Flag)
  ctx.drawImage(bank.church, 24, 16, 98, 112);
  ctx.drawImage(bank.tree, 384, 14, 82, 102);
  ctx.drawImage(bank.sunflowerPatch, 54, 194, 72, 72);
  ctx.drawImage(bank.sunflowerPatch, 286, 198, 72, 72);
  ctx.drawImage(bank.dragonTeeth, 260, 126, 68, 54);
  ctx.drawImage(landing.readyStance > 0.6 ? bank.flagUa0 : bank.flagEnemy0, 134, 62, 58, 78);

  // Enemy Looters caught off-guard on the right!
  const mobikRecoil = Math.round(landing.dustBurst * 16);
  ctx.drawImage(bank.bukhanka0, 344 + mobikRecoil, 118, 92, 68);
  ctx.drawImage(bank.mobik1, 308 + mobikRecoil, 148, 52, 62);
  ctx.drawImage(bank.washer, 314, 178, 42, 46);
  ctx.drawImage(bank.keg, 148, 198, 32, 34);
  ctx.drawImage(bank.dogtag, 182, 206, 24, 24);

  if (landing.readyStance > 0.15) {
    // Classic 16-bit "!" shock alert above surprised Mobik
    pxRect(ctx, 330 + mobikRecoil, 124, 16, 18, INK);
    pxRect(ctx, 332 + mobikRecoil, 126, 12, 14, "#ef4444");
    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 10px "Press Start 2P", monospace';
    ctx.fillText("!", 333 + mobikRecoil, 137);
  }

  // Pavel Landing at Crossroads Center
  const px = 216;
  const py = 164 - landing.descentPx;

  // Shrinking ground shadow beneath Pavel while descending
  const shadowScale = Math.max(0.35, 1 - landing.descentPx / 180);
  pxEllipse(
    ctx,
    px,
    194,
    Math.round(22 * shadowScale),
    Math.round(7 * shadowScale),
    "rgba(10, 14, 8, 0.52)",
  );

  // Detaching Parachute Canopy drifting up-left on touchdown
  if (landing.chuteDetach < 0.98) {
    const cx = px - Math.round(landing.chuteDetach * 140);
    const cy = py - 98 - Math.round(landing.chuteDetach * 56);
    ctx.save();
    ctx.globalAlpha = 1 - landing.chuteDetach;
    ctx.drawImage(bank.chute, cx - 56, cy, 112, 60);
    ctx.restore();
  }

  // Boot Impact Dust Burst
  if (landing.dustBurst > 0 && landing.dustBurst < 1) {
    const spread = Math.round(landing.dustBurst * 44);
    ctx.save();
    ctx.globalAlpha = 1 - landing.dustBurst;
    ctx.drawImage(bank.dust, px - 28 - spread, 180, 28, 22);
    ctx.drawImage(bank.dust, px + 4 + spread, 180, 28, 22);
    ctx.restore();
  }

  // Real In-Game General Pavel + Articulated CZ BREN 2!
  const squashX = landing.descentPx === 0 && landing.readyStance < 0.4 ? 1.16 : 1;
  const squashY = landing.descentPx === 0 && landing.readyStance < 0.4 ? 0.86 : 1;
  const pw = Math.round(80 * squashX);
  const ph = Math.round(98 * squashY);
  ctx.drawImage(bank.pavelStealth, px - Math.round(pw / 2), py - ph + 32, pw, ph);
  ctx.drawImage(bank.brenStealth, px - 12, py - 24, 72, 32);

  // NAFO Shiba Fella pops up beside Pavel!
  if (landing.shibaPop > 0.05) {
    const sy = Math.round(160 + (1 - landing.shibaPop) * 26);
    ctx.save();
    ctx.globalAlpha = Math.min(1, landing.shibaPop * 1.4);
    ctx.drawImage(bank.shiba, 134, sy, 48, 52);
    ctx.restore();
  }

  // Heroic Title Stamp across upper negative space
  if (landing.titleStamp > 0.05) {
    const stampScale = 1 + (1 - landing.titleStamp) * 0.45;
    ctx.save();
    ctx.globalAlpha = Math.min(1, landing.titleStamp * 1.3);
    ctx.translate(DEMO_MOVIE_WIDTH / 2, 42);
    ctx.scale(stampScale, stampScale);
    pxRect(ctx, -184, -22, 368, 44, "rgba(10, 16, 10, 0.92)");
    ctx.strokeStyle = "#ffd60a";
    ctx.lineWidth = 2;
    ctx.strokeRect(-184, -22, 368, 44);
    const landLoc = getLocale();
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd60a";
    ctx.font = 'bold 12px "Press Start 2P", monospace';
    ctx.fillText(pick(DEMO_EXTRA_COPY.touchdownHeadline, landLoc), 0, -2);
    ctx.fillStyle = "#00f5d4";
    ctx.font = 'bold 8px "Press Start 2P", monospace';
    ctx.fillText(pick(DEMO_EXTRA_COPY.touchdownSubtitle, landLoc), 0, 14);
    ctx.restore();
  }
}

function wrapPixelLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawSpeechBubble(ctx: CanvasRenderingContext2D, state: DemoMovieState) {
  if (!state.speechBubble) return;
  const { speakerId, speaker, text, visibleChars, alpha } = state.speechBubble;
  if (alpha <= 0.05) return;

  const isEva = speakerId === "eva";
  const isParachute = state.beatId === "parachute";

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'bold 7px "Press Start 2P", monospace';
  const maxTextW = isParachute ? 230 : 272;
  const wrapped = wrapPixelLines(ctx, text, maxTextW);
  let longestW = 0;
  for (const line of wrapped) {
    longestW = Math.max(longestW, Math.ceil(ctx.measureText(line).width));
  }

  const bw = Math.min(maxTextW + 24, Math.max(176, longestW + 24));
  const lineH = 11;
  const bh = Math.max(30, 14 + wrapped.length * lineH);
  const bx = isParachute
    ? 14
    : isEva
      ? Math.max(16, Math.min(DEMO_MOVIE_WIDTH - bw - 14, 152))
      : 16;
  const by = isParachute ? 52 : 30;
  const tailX = isParachute
    ? bx + bw - 26
    : isEva
      ? Math.max(bx + 18, Math.min(bx + bw - 24, 246))
      : Math.max(bx + 18, Math.min(bx + bw - 24, 78));

  // Crisp comic drop shadow + outer border + speaker-tinted cream fill
  pxRect(ctx, bx + 2, by + 2, bw, bh, "rgba(0,0,0,0.35)");
  pxRect(ctx, bx, by, bw, bh, INK);
  pxRect(ctx, bx + 2, by + 2, bw - 4, bh - 4, isEva ? "#fff5f7" : "#f4f1de");
  // Subtle accent trim inside top edge
  pxRect(ctx, bx + 2, by + 2, bw - 4, 2, isEva ? "#1e3a8a" : "#d97706");

  // Speaker Nameplate Tag sitting neatly on top-left corner of the bubble
  const tagText = speaker;
  ctx.font = 'bold 6px "Press Start 2P", monospace';
  const tagW = Math.ceil(ctx.measureText(tagText).width) + 12;
  const tagX = isEva ? bx + bw - tagW - 8 : bx + 8;
  const tagY = by - 9;
  pxRect(ctx, tagX, tagY, tagW, 12, INK);
  pxRect(ctx, tagX + 1, tagY + 1, tagW - 2, 10, isEva ? "#1e3a8a" : "#1f2d14");
  ctx.fillStyle = isEva ? "#fde047" : "#ffd60a";
  ctx.fillText(tagText, tagX + 6, tagY + 9);

  // Comic tail pointer down toward active speaker
  pxRect(ctx, tailX, by + bh, 8, 6, INK);
  pxRect(ctx, tailX + 2, by + bh - 2, 4, 5, isEva ? "#fff5f7" : "#f4f1de");

  // Typewriter text reveal across pre-wrapped lines (zero line-jump jitter!)
  ctx.font = 'bold 7px "Press Start 2P", monospace';
  ctx.fillStyle = "#10140d";
  let charsLeft = visibleChars;
  for (let i = 0; i < wrapped.length; i++) {
    const line = wrapped[i]!;
    if (charsLeft <= 0) break;
    const shown = line.slice(0, charsLeft);
    ctx.fillText(shown, bx + 12, by + 17 + i * lineH, bw - 24);
    charsLeft -= line.length + 1;
  }
  ctx.restore();
}

export function renderDemoMovieFrame(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
) {
  ctx.imageSmoothingEnabled = false;
  ctx.save();

  // Camera shake offset on dramatic hits
  if (state.cameraShake > 0.02) {
    const sx = Math.round(Math.sin(state.timeSec * 67) * state.cameraShake * 5);
    const sy = Math.round(Math.cos(state.timeSec * 53) * state.cameraShake * 4);
    ctx.translate(sx, sy);
  }

  if (state.beatId === "flight") {
    renderFlightBeat(ctx, bank, state);
  } else if (state.cabin.active) {
    renderCabinBeat(ctx, bank, state);
  } else if (state.sky.active) {
    renderParachuteBeat(ctx, bank, state);
  } else {
    renderLandingBeat(ctx, bank, state);
  }

  drawSpeechBubble(ctx, state);

  ctx.restore();

  // Cinematic Letterbox Bars
  if (state.letterboxPx > 0) {
    pxRect(ctx, 0, 0, DEMO_MOVIE_WIDTH, state.letterboxPx, "#080b07");
    pxRect(
      ctx,
      0,
      DEMO_MOVIE_HEIGHT - state.letterboxPx,
      DEMO_MOVIE_WIDTH,
      state.letterboxPx,
      "#080b07",
    );
  }

  // Crisp Subtitle Caption Bar at bottom safe area
  ctx.fillStyle = "rgba(9, 13, 8, 0.88)";
  ctx.fillRect(22, DEMO_MOVIE_HEIGHT - 24, DEMO_MOVIE_WIDTH - 44, 18);
  ctx.strokeStyle = "rgba(215, 162, 26, 0.55)";
  ctx.lineWidth = 1;
  ctx.strokeRect(22.5, DEMO_MOVIE_HEIGHT - 23.5, DEMO_MOVIE_WIDTH - 45, 17);
  ctx.fillStyle = "#f4f1de";
  ctx.textAlign = "center";
  ctx.font = 'bold 7px "Press Start 2P", monospace';
  ctx.fillText(state.subtitle, DEMO_MOVIE_WIDTH / 2, DEMO_MOVIE_HEIGHT - 11, DEMO_MOVIE_WIDTH - 60);
  ctx.textAlign = "left";

  // 16-bit Flash (Flannel transformation / Chute snap)
  if (state.flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 255, 255, ${state.flashAlpha.toFixed(2)})`;
    ctx.fillRect(0, 0, DEMO_MOVIE_WIDTH, DEMO_MOVIE_HEIGHT);
  }

  // Clean Cross-Scene Wipe Pulse
  if (state.transitionAlpha > 0.02) {
    ctx.fillStyle = `rgba(10, 14, 8, ${(state.transitionAlpha * 0.85).toFixed(2)})`;
    ctx.fillRect(0, 0, DEMO_MOVIE_WIDTH, DEMO_MOVIE_HEIGHT);
  }
}
