/**
 * EnemySpriteBuilder.ts — Caricature Big-Head Cartoonist Enemy Sprite Builders
 *
 * Pure DOM-free pixel-grid art generators (2px physical scale) for the entire
 * hostile parody roster (excluding `k9`, which lives in `K9SpriteBuilder.ts`).
 *
 * Design Principles:
 * 1. Caricature Big-Head Readability: Oversized expressive heads, glaring/panicked
 *    cartoon eyes, distinct silhouettes, and bold parody props readable at 60-165px height.
 * 2. High Contrast on Steppe Grass: Warm skin tones, bright white bandages/teeth/eyes,
 *    cyan/pink LEDs, Blue Isolenta (#0088ff), crimson/gold accents, and crisp 1px #10140d ink outline.
 * 3. Upright Directional Stencils: Right-facing ("r") and left-facing ("l") grids mirror
 *    the body silhouette first and stamp all text/Z stencils upright afterwards.
 * 4. Lively 2-Frame Animation & <50% HP Battle-Damaged States.
 */

export const ENEMY_PX_SCALE = 2;
export const ENEMY_INK = "#10140d";

export type EnemySpriteKey =
  | "conscript"
  | "tiktok"
  | "scooter"
  | "cart"
  | "bukhanka"
  | "mtlb"
  | "turtle"
  | "riot"
  | "ninja"
  | "kamikaze"
  | "bear"
  | "general"
  | "boss"
  | "prigozhin"
  | "mech"
  | "volokov"
  | "volokov_foot";

export interface EnemyStencilMark {
  /** Logical X center in the base orientation ("r" for most, "l" for boss) */
  x: number;
  /** Logical Y top/center */
  y: number;
  kind: "z" | "text";
  size?: "xs" | "sm" | "md" | "lg";
  text?: string;
  color: string;
  outline: string | null;
}

export interface EnemyGridBuild {
  key: EnemySpriteKey;
  width: number;
  height: number;
  /** Base orientation of the raw drawn pixels ("r" for standard enemies, "l" for boss) */
  baseFacing: "r" | "l";
  /** Row-major 2D array of CSS hex color strings ("" = transparent) */
  pixels: string[][];
  /** Upright stencils stamped AFTER horizontal mirroring */
  stencils: EnemyStencilMark[];
  /** Approximate bounding box of the caricature head/face region */
  headBounds: { x0: number; y0: number; x1: number; y1: number };
}

// 4x5 crisp pixel bitmap font for in-world stencils (upright on both Left & Right!)
const BITMAP_GLYPHS: Record<string, string[]> = {
  Z: ["1111", "0010", "0100", "1000", "1111"],
  L: ["100", "100", "100", "100", "111"],
  I: ["111", "010", "010", "010", "111"],
  V: ["101", "101", "101", "101", "010"],
  E: ["111", "100", "110", "100", "111"],
  S: ["111", "100", "111", "001", "111"],
  A: ["010", "101", "111", "101", "101"],
  T: ["111", "010", "010", "010", "010"],
  K: ["101", "101", "110", "101", "101"],
  O: ["111", "101", "101", "101", "111"],
  M: ["10001", "11011", "10101", "10001", "10001"],
  C: ["111", "100", "100", "100", "111"],
  "4": ["101", "101", "111", "001", "001"],
  "0": ["111", "101", "101", "101", "111"],
  "-": ["000", "000", "111", "000", "000"],
  "!": ["1", "1", "1", "0", "1"],
  "?": ["111", "001", "011", "000", "010"],
  " ": ["00", "00", "00", "00", "00"],
  // Cyrillic stencils
  О: ["111", "101", "101", "101", "111"],
  М: ["10001", "11011", "10101", "10001", "10001"],
  Н: ["101", "101", "111", "101", "101"],
  В: ["110", "101", "110", "101", "110"],
  Ф: ["01010", "11111", "10101", "11111", "00100"],
  Б: ["111", "100", "111", "101", "111"],
  У: ["101", "101", "011", "001", "110"],
  Х: ["101", "101", "010", "101", "101"],
  А: ["010", "101", "111", "101", "101"],
  К: ["101", "101", "110", "101", "101"],
  С: ["111", "100", "100", "100", "111"],
  Г: ["111", "100", "100", "100", "100"],
  Д: ["0110", "0110", "0110", "1111", "1001"],
  Е: ["111", "100", "110", "100", "111"],
  Т: ["111", "010", "010", "010", "010"],
  Ю: ["10111", "10101", "11101", "10101", "10111"],
  Ш: ["10101", "10101", "10101", "10101", "11111"],
  П: ["111", "101", "101", "101", "101"],
  И: ["101", "101", "111", "101", "101"],
};

class GridPen {
  readonly w: number;
  readonly h: number;
  readonly pixels: string[][];

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.pixels = Array.from({ length: h }, () => Array<string>(w).fill(""));
  }

  px(x: number, y: number, color: string) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix >= 0 && ix < this.w && iy >= 0 && iy < this.h) {
      this.pixels[iy]![ix] = color;
    }
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    for (let cy = ry; cy < ry + rh; cy++) {
      for (let cx = rx; cx < rx + rw; cx++) {
        this.px(cx, cy, color);
      }
    }
  }

  box(
    x: number,
    y: number,
    w: number,
    h: number,
    fill: string,
    outline: string | null = ENEMY_INK,
  ) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    if (outline) {
      this.rect(rx, ry, rw, rh, outline);
      if (rw > 2 && rh > 2) {
        this.rect(rx + 1, ry + 1, rw - 2, rh - 2, fill);
      }
    } else {
      this.rect(rx, ry, rw, rh, fill);
    }
  }

  hSpan(x0: number, x1: number, y: number, color: string) {
    const a = Math.round(Math.min(x0, x1));
    const b = Math.round(Math.max(x0, x1));
    this.rect(a, y, b - a + 1, 1, color);
  }

  vSpan(x: number, y0: number, y1: number, color: string) {
    const a = Math.round(Math.min(y0, y1));
    const b = Math.round(Math.max(y0, y1));
    this.rect(x, a, 1, b - a + 1, color);
  }

  poly(pts: ReadonlyArray<readonly [number, number]>, fill: string, outline: string | null = null) {
    if (pts.length < 3) return;
    const p0 = pts[0]!;
    for (let i = 1; i < pts.length - 1; i++) {
      const p1 = pts[i]!;
      const p2 = pts[i + 1]!;
      this.triangle(p0[0], p0[1], p1[0], p1[1], p2[0], p2[1], fill);
    }
    if (outline) {
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]!;
        const b = pts[(i + 1) % pts.length]!;
        this.line(a[0], a[1], b[0], b[1], outline, 1);
      }
    }
  }

  dither(x: number, y: number, w: number, h: number, c1: string, c2: string) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    for (let yy = 0; yy < rh; yy++) {
      for (let xx = 0; xx < rw; xx++) {
        this.px(rx + xx, ry + yy, ((xx + yy) & 1) === 0 ? c1 : c2);
      }
    }
  }

  ellipse(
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
      for (let dy = -iry - 1; dy <= iry + 1; dy++) {
        for (let dx = -irx - 1; dx <= irx + 1; dx++) {
          if (
            (dx * dx) / ((irx + 0.85) * (irx + 0.85)) + (dy * dy) / ((iry + 0.85) * (iry + 0.85)) <=
            1.0
          ) {
            this.px(icx + dx, icy + dy, outline);
          }
        }
      }
    }
    for (let dy = -iry; dy <= iry; dy++) {
      for (let dx = -irx; dx <= irx; dx++) {
        if ((dx * dx) / (irx * irx) + (dy * dy) / (iry * iry) <= 1.02) {
          this.px(icx + dx, icy + dy, fill);
        }
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, color: string, thickness = 1) {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      if (thickness <= 1) {
        this.px(ix0, iy0, color);
      } else {
        const half = Math.floor(thickness / 2);
        this.rect(ix0 - half, iy0 - half, thickness, thickness, color);
      }
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        ix0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }

  triangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, color: string) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
    const maxX = Math.min(this.w - 1, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
    const maxY = Math.min(this.h - 1, Math.ceil(Math.max(y0, y1, y2)));
    const edge = (ax: number, ay: number, bx: number, by: number, px: number, py: number) =>
      (px - ax) * (by - ay) - (py - ay) * (bx - ax);

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w0 = edge(x0, y0, x1, y1, x + 0.5, y + 0.5);
        const w1 = edge(x1, y1, x2, y2, x + 0.5, y + 0.5);
        const w2 = edge(x2, y2, x0, y0, x + 0.5, y + 0.5);
        const hasNeg = w0 < 0 || w1 < 0 || w2 < 0;
        const hasPos = w0 > 0 || w1 > 0 || w2 > 0;
        if (!(hasNeg && hasPos)) {
          this.px(x, y, color);
        }
      }
    }
  }

  stGeorge(x: number, y: number, w: number, h = 3) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.max(3, Math.round(h));
    for (let row = 0; row < rh; row++) {
      this.rect(rx, ry + row, rw, 1, (row & 1) === 0 ? "#ff7300" : "#18181b");
    }
  }

  telnyashka(x: number, y: number, w: number, h: number) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    for (let row = 0; row < rh; row++) {
      this.rect(rx, ry + row, rw, 1, (row & 1) === 0 ? "#f8fafc" : "#0284c7");
    }
  }

  addOutline(outlineColor = ENEMY_INK) {
    const toOutline: Array<[number, number]> = [];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (!this.pixels[y]![x]) {
          const up = y > 0 && this.pixels[y - 1]![x] !== "";
          const down = y < this.h - 1 && this.pixels[y + 1]![x] !== "";
          const left = x > 0 && this.pixels[y]![x - 1] !== "";
          const right = x < this.w - 1 && this.pixels[y]![x + 1] !== "";
          if (up || down || left || right) {
            toOutline.push([x, y]);
          }
        }
      }
    }
    for (const [x, y] of toOutline) {
      this.pixels[y]![x] = outlineColor;
    }
  }
}

/**
 * Helper: Draws a signature caricature big-head Soviet Mobik face & oversized SSh-68 pot helmet
 * (reused for conscript, scooter rider, golf-cart crew, and bukhanka driver!).
 */
function drawCaricatureMobikHead(
  pen: GridPen,
  cx: number,
  cy: number,
  opts: {
    scale?: "sm" | "md" | "lg";
    bandage?: boolean;
    panickedMouth?: boolean;
    frame?: 0 | 1;
    helmetColor?: string;
    helmetHi?: string;
    helmetDark?: string;
  } = {},
) {
  const sc = opts.scale ?? "lg";
  const cHelmMid = opts.helmetColor ?? "#556b32";
  const cHelmHi = opts.helmetHi ?? "#7e9950";
  const cHelmDark = opts.helmetDark ?? "#33421d";
  const cSkinHi = "#fbc599";
  const cSkinMid = "#eb9e6c";
  const cSkinShade = "#c27042";

  if (sc === "sm") {
    // Compact big-head crew member for vehicles (14x15 logical px)
    pen.ellipse(cx, cy + 2, 5, 5, cSkinMid, ENEMY_INK);
    pen.hSpan(cx - 3, cx + 3, cy + 1, cSkinHi);
    // Huge panicked cartoon eyes looking right
    pen.rect(cx - 2, cy + 1, 3, 3, "#ffffff");
    pen.rect(cx + 2, cy + 1, 3, 3, "#ffffff");
    pen.px(cx, cy + 2, "#09090b");
    pen.px(cx + 4, cy + 2, "#09090b");
    // Open screaming O-mouth
    pen.rect(cx + 1, cy + 5, 3, 2, "#450a0a");
    pen.px(cx + 2, cy + 5, "#ffffff");
    // Oversized SSh-68 dome helmet
    pen.ellipse(cx, cy - 3, 7, 4, cHelmMid, ENEMY_INK);
    pen.hSpan(cx - 4, cx + 3, cy - 5, cHelmHi);
    pen.hSpan(cx - 7, cx + 7, cy - 1, cHelmDark);
    return;
  }

  const rx = sc === "lg" ? 11 : 8;
  const ry = sc === "lg" ? 9 : 7;

  // 1. Big round caricature cranium & chubby cheeks
  pen.ellipse(cx, cy + 3, rx, ry, cSkinMid, ENEMY_INK);
  pen.ellipse(cx, cy + 2, rx - 2, ry - 2, cSkinHi);
  pen.hSpan(cx - rx + 3, cx + rx - 3, cy + ry, cSkinShade);
  // Protruding rear ear
  pen.ellipse(cx - rx, cy + 3, 2, 3, cSkinMid, ENEMY_INK);
  pen.px(cx - rx, cy + 3, cSkinShade);

  // 2. White gauze bandage peeking under helmet rim
  if (opts.bandage) {
    pen.box(cx - rx - 1, cy - 4, rx * 2 + 2, 4, "#f8fafc", ENEMY_INK);
    pen.hSpan(cx - rx + 1, cx + rx - 1, cy - 2, "#cbd5e1");
    // Little red bandage boo-boo spot
    pen.rect(cx - 5, cy - 3, 2, 2, "#ef4444");
  }

  // 3. Oversized crooked Soviet SSh-68 Steel Pot Helmet
  const hRx = rx + 2;
  const hRy = sc === "lg" ? 8 : 6;
  const hCy = cy - 6;
  pen.ellipse(cx, hCy, hRx, hRy, cHelmMid, ENEMY_INK);
  pen.ellipse(cx - 2, hCy - 2, hRx - 4, hRy - 3, cHelmHi);
  pen.hSpan(cx - 5, cx + 2, hCy - hRy + 2, "#a3be72");
  // Flared dark helmet brim
  pen.box(cx - hRx - 1, cy - 5, hRx * 2 + 2, 3, cHelmDark, ENEMY_INK);
  // Rusty dent spots on helmet
  pen.rect(cx + 4, hCy - 2, 3, 2, "#9a3412");
  pen.px(cx + 6, hCy, "#7c2d12");
  // Chinstrap down cheek
  pen.line(cx - rx + 3, cy - 2, cx - rx + 4, cy + 8, "#292524", 1);

  // 4. Huge Bug-Eyed Panicked Cartoon Eyes!
  const eyeY = cy + 1;
  // Left (near) eye
  pen.box(cx - 4, eyeY - 2, 6, 6, "#ffffff", ENEMY_INK);
  // Right (far) eye
  pen.box(cx + 3, eyeY - 2, 6, 6, "#ffffff", ENEMY_INK);
  // Tiny dilated terrified pupils looking forward-right
  const pupShift = opts.frame === 1 ? 1 : 0;
  pen.rect(cx - 1, eyeY + pupShift, 2, 2, "#09090b");
  pen.px(cx - 1, eyeY, "#ffffff");
  pen.rect(cx + 6, eyeY + pupShift, 2, 2, "#09090b");
  pen.px(cx + 6, eyeY, "#ffffff");
  // High arched worried eyebrows
  pen.line(cx - 5, eyeY - 3, cx, eyeY - 4, ENEMY_INK, 1);
  pen.line(cx + 3, eyeY - 4, cx + 8, eyeY - 3, ENEMY_INK, 1);

  // 5. Bulbous flushed cartoon nose
  pen.ellipse(cx + 3, cy + 4, 3, 2, "#f48c64", ENEMY_INK);
  pen.px(cx + 3, cy + 3, "#fed7aa");

  // 6. Unshaven Mobik stubble dots & chattering/screaming cartoon mouth
  pen.px(cx - 6, cy + 6, "#57534e");
  pen.px(cx - 4, cy + 8, "#57534e");
  pen.px(cx - 7, cy + 8, "#57534e");
  if (opts.panickedMouth !== false) {
    const mH = opts.frame === 0 ? 4 : 5;
    pen.box(cx - 2, cy + 6, 9, mH, "#450a0a", ENEMY_INK);
    // Chattering white cartoon teeth row
    pen.hSpan(cx - 1, cx + 5, cy + 7, "#ffffff");
    if (opts.frame === 1) {
      pen.hSpan(cx - 1, cx + 5, cy + 9, "#ffffff");
    } else {
      pen.rect(cx, cy + 8, 4, 1, "#fb7185");
    }
  }
}

// ============================================================================
// 1. MOBIK CONSCRIPT (`conscript` — 56x68 logical -> 112x136 physical)
// ============================================================================
export function buildConscriptGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 56;
  const H = 68;
  const pen = new GridPen(W, H);
  const bob = frame === 0 ? 0 : -1;

  // 1. Stolen White/Cyan Porcelain Toilet Brush sticking out of backpack (top-left)
  const bx = 13;
  const by = 14 + bob;
  pen.line(bx + 5, by + 18, bx, by + 4, "#0284c7", 3);
  pen.line(bx + 5, by + 18, bx, by + 4, "#38bdf8", 1);
  // Fluffy white toilet-brush bristle head
  pen.ellipse(bx - 1, by + 2, 5, 4, "#f8fafc", ENEMY_INK);
  pen.ellipse(bx - 1, by + 2, 3, 2, "#e0f2fe");
  pen.hSpan(bx - 4, bx + 2, by + 3, "#94a3b8");
  if (frame === 1) {
    pen.px(bx - 6, by, "#38bdf8"); // water droplet flying off toilet brush!
  }

  // 2. Lumpy olive canvas duffle bag on back
  pen.ellipse(17, 40 + bob, 5, 8, "#3f4d28", ENEMY_INK);
  pen.ellipse(16, 39 + bob, 3, 6, "#556638");

  // 3. Stubby Caricature Legs in Navy 3-Stripe Adidas Tracksuit Pants & mismatched shoes
  const legY = 48 + bob;
  if (frame === 0) {
    // Left (back) leg kicking back
    pen.box(16, legY, 8, 12, "#1e293b", ENEMY_INK);
    pen.line(18, legY + 1, 18, legY + 10, "#f8fafc", 1);
    pen.line(20, legY + 1, 20, legY + 10, "#f8fafc", 1);
    // White-soled grey sneaker on left foot
    pen.box(14, legY + 10, 11, 5, "#475569", ENEMY_INK);
    pen.hSpan(15, 24, legY + 13, "#ffffff");

    // Right (front) leg stepping forward
    pen.box(27, legY, 8, 12, "#1e293b", ENEMY_INK);
    pen.line(30, legY + 1, 30, legY + 10, "#f8fafc", 1);
    pen.line(32, legY + 1, 32, legY + 10, "#f8fafc", 1);
    // Scuffed black army boot on right foot
    pen.box(27, legY + 10, 12, 5, "#18181b", ENEMY_INK);
    pen.hSpan(28, 37, legY + 11, "#52525b");
  } else {
    // Dynamic mid-run stride swap
    pen.box(13, legY - 1, 8, 11, "#1e293b", ENEMY_INK);
    pen.line(15, legY, 15, legY + 8, "#f8fafc", 1);
    pen.line(17, legY, 17, legY + 8, "#f8fafc", 1);
    pen.box(11, legY + 8, 11, 5, "#475569", ENEMY_INK);
    pen.hSpan(12, 21, legY + 11, "#ffffff");

    pen.box(30, legY, 8, 12, "#1e293b", ENEMY_INK);
    pen.line(33, legY + 1, 33, legY + 10, "#f8fafc", 1);
    pen.line(35, legY + 1, 35, legY + 10, "#f8fafc", 1);
    pen.box(30, legY + 10, 12, 5, "#18181b", ENEMY_INK);
    pen.hSpan(31, 40, legY + 11, "#52525b");
  }

  // 4. Compact Torso: Ratty EMR Jacket open over Blue/White Striped Telnyashka
  pen.box(17, 32 + bob, 19, 17, "#3a4d2c", ENEMY_INK);
  pen.dither(18, 33 + bob, 5, 14, "#4b6138", "#3a4d2c");
  // Prominent V-neck / chest Telnyashka stripes
  pen.telnyashka(23, 33 + bob, 9, 12);
  // St. George ribbon pinned on chest
  pen.stGeorge(20, 37 + bob, 5, 3);
  // White armband on near shoulder
  pen.box(16, 36 + bob, 5, 6, "#f8fafc", ENEMY_INK);

  // 5. MASSIVE CARICATURE MOBIK HEAD (~45% of total character height!)
  drawCaricatureMobikHead(pen, 27, 19 + bob, {
    scale: "lg",
    bandage: true,
    panickedMouth: true,
    frame,
  });

  // 6. Rusty AK-47 wrapped in bright Blue Isolenta (#0088ff) held across chest
  const gy = 40 + bob;
  // Wooden buttstock
  pen.box(19, gy + 1, 8, 5, "#78350f", ENEMY_INK);
  pen.rect(20, gy + 2, 6, 2, "#9a3412");
  // Blue Isolenta wrap on stock
  pen.box(22, gy, 4, 6, "#0088ff", ENEMY_INK);
  // Receiver & barrel pointing right
  pen.box(26, gy, 15, 5, "#27272a", ENEMY_INK);
  pen.hSpan(27, 39, gy + 1, "#52525b");
  // Wooden handguard
  pen.box(34, gy, 8, 5, "#9a3412", ENEMY_INK);
  // Barrel & front sight
  pen.rect(42, gy + 1, 9, 2, "#18181b");
  pen.px(49, gy, "#18181b");
  // Banana magazine wrapped in Blue Isolenta!
  pen.box(31, gy + 4, 6, 8, "#78350f", ENEMY_INK);
  pen.box(31, gy + 6, 6, 4, "#0088ff", ENEMY_INK);
  // Chubby cartoon hands gripping rifle
  pen.ellipse(26, gy + 3, 2, 2, "#fbc599", ENEMY_INK);
  pen.ellipse(37, gy + 3, 2, 2, "#fbc599", ENEMY_INK);

  pen.addOutline(ENEMY_INK);

  return {
    key: "conscript",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [{ x: 27, y: 12 + bob, kind: "z", size: "sm", color: "#ffffff", outline: ENEMY_INK }],
    headBounds: { x0: 14, y0: 4, x1: 41, y1: 31 },
  };
}

// ============================================================================
// 2. TIKTOK BATTALION INFLUENCER (`tiktok` — 60x68 logical -> 120x136 physical)
// ============================================================================
export function buildTikTokGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 60;
  const H = 68;
  const pen = new GridPen(W, H);
  const bob = frame === 0 ? 0 : -1;

  // 1. Solid-Gold AK-74 fired blindly BACKWARDS/SIDEWAYS on left while looking at phone on right!
  const gy = 38 + bob;
  pen.box(7, gy, 16, 5, "#facc15", ENEMY_INK);
  pen.hSpan(8, 21, gy + 1, "#fef08a");
  pen.box(12, gy + 4, 5, 7, "#eab308", ENEMY_INK); // gold banana mag
  pen.rect(3, gy + 1, 5, 2, "#ca8a04"); // gold barrel pointing left
  if (frame === 1) {
    // Blind hip-fire cartoon muzzle flash on left!
    pen.ellipse(3, gy + 2, 3, 3, "#ff5400", ENEMY_INK);
    pen.ellipse(3, gy + 2, 2, 2, "#fef08a");
  }

  // 2. Stubby Legs in Designer Black Cargo Pants & Red-Bottom Prada Combat Boots
  const legY = 48 + bob;
  const lOff = frame === 0 ? 0 : -2;
  const rOff = frame === 0 ? 0 : 2;
  // Left boot
  pen.box(18 + lOff, legY, 8, 11, "#18181b", ENEMY_INK);
  pen.box(16 + lOff, legY + 9, 12, 6, "#09090b", ENEMY_INK);
  pen.rect(16 + lOff, legY + 13, 12, 2, "#ff0a36"); // Iconic Crimson Prada Sole!
  // Right boot
  pen.box(29 + rOff, legY, 8, 11, "#18181b", ENEMY_INK);
  pen.box(28 + rOff, legY + 9, 12, 6, "#09090b", ENEMY_INK);
  pen.rect(28 + rOff, legY + 13, 12, 2, "#ff0a36"); // Iconic Crimson Prada Sole!

  // 3. Tacticool Black Plate Carrier & Chunky Gold Bling Chain
  pen.box(17, 32 + bob, 21, 17, "#1e293b", ENEMY_INK);
  pen.rect(19, 34 + bob, 17, 13, "#0f172a");
  // Gold chain necklace on chest
  pen.hSpan(22, 32, 34 + bob, "#facc15");
  pen.hSpan(23, 31, 35 + bob, "#eab308");
  pen.rect(26, 36 + bob, 3, 3, "#fef08a"); // gold medallion

  // 4. MASSIVE CARICATURE KADYROVITE HEAD (Clout Sunglasses + Giant Bushy Chin Beard!)
  const hx = 27;
  const hy = 19 + bob;
  // Upper face skin
  pen.ellipse(hx, hy + 2, 11, 9, "#e5a06e", ENEMY_INK);
  pen.hSpan(hx - 8, hx + 8, hy, "#f7be91");

  // Giant luxuriant dark-brown bushy chin beard covering lower half of head!
  pen.ellipse(hx + 1, hy + 7, 11, 6, "#29170b", ENEMY_INK);
  pen.ellipse(hx + 1, hy + 6, 9, 5, "#3b2313");
  pen.dither(hx - 6, hy + 5, 14, 5, "#3b2313", "#29170b");
  // Shaved upper lip & smug gold-toothed grin cutout
  pen.rect(hx - 2, hy + 4, 8, 2, "#e5a06e");
  pen.box(hx - 1, hy + 5, 7, 4, "#450a0a", ENEMY_INK);
  pen.hSpan(hx, hx + 4, hy + 6, "#ffffff");
  pen.px(hx + 3, hy + 6, "#facc15"); // gold tooth glint!

  // Huge Flashy Gold-Rimmed Clout Sunglasses!
  pen.box(hx - 6, hy - 3, 8, 6, "#facc15", ENEMY_INK);
  pen.rect(hx - 5, hy - 2, 6, 4, "#09090b");
  pen.box(hx + 2, hy - 3, 8, 6, "#facc15", ENEMY_INK);
  pen.rect(hx + 3, hy - 2, 6, 4, "#09090b");
  pen.rect(hx + 1, hy - 1, 2, 2, "#facc15"); // gold nose bridge
  // Animated white lens reflection slash
  const glintX = frame === 0 ? 0 : 1;
  pen.line(hx - 4 + glintX, hy - 2, hx - 2 + glintX, hy, "#ffffff", 1);
  pen.line(hx + 4 + glintX, hy - 2, hx + 6 + glintX, hy, "#ffffff", 1);

  // Black Tacticool Helmet / Beanie with St. George Band
  pen.ellipse(hx, hy - 7, 12, 6, "#18181b", ENEMY_INK);
  pen.hSpan(hx - 7, hx + 5, hy - 10, "#3f3f46");
  pen.stGeorge(hx - 9, hy - 5, 19, 3);

  // 5. Right Arm Holding Selfie Stick, Glowing Neon LED Ring-Light & "LIVE" Badge!
  pen.line(36, 37 + bob, 47, 29 + bob, "#94a3b8", 2);
  pen.ellipse(37, 37 + bob, 2, 2, "#e5a06e", ENEMY_INK);
  // Giant Neon LED Ring-Light around smartphone at (48, 24)
  const rx = 48;
  const ry = 24 + bob;
  const ringOuter = frame === 0 ? "#ff0055" : "#00f5d4";
  const ringInner = frame === 0 ? "#ff85a1" : "#a5f3fc";
  pen.ellipse(rx, ry, 8, 8, ringOuter, ENEMY_INK);
  pen.ellipse(rx, ry, 6, 6, ringInner);
  // Smartphone in center of ring light
  pen.box(rx - 3, ry - 4, 6, 8, "#0f172a", ENEMY_INK);
  pen.rect(rx - 2, ry - 3, 4, 6, "#38bdf8");
  pen.px(rx, ry - 1, "#ff0055"); // tiny heart reaction floating on phone screen!
  if (frame === 1) {
    pen.px(rx - 1, ry - 2, "#facc15");
  }

  // Red "LIVE" broadcast banner above ring-light
  pen.box(40, 8 + bob, 17, 8, "#dc2626", ENEMY_INK);

  pen.addOutline(ENEMY_INK);

  return {
    key: "tiktok",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [{ x: 48, y: 10 + bob, kind: "text", text: "LIVE", color: "#ffffff", outline: null }],
    headBounds: { x0: 14, y0: 5, x1: 40, y1: 31 },
  };
}

// ============================================================================
// 3. STORM-SCOOTER ASSAULT RIDER (`scooter` — 64x66 logical -> 128x132 physical)
// ============================================================================
export function buildScooterGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 64;
  const H = 66;
  const pen = new GridPen(W, H);
  const bounce = frame === 0 ? 0 : -1;

  // 1. Electric Kick-Scooter Wheels & Glowing Neon Cyan Deck
  const wy = 56;
  // Rear wheel
  pen.ellipse(13, wy, 6, 6, "#0f172a", ENEMY_INK);
  pen.ellipse(13, wy, 3, 3, "#94a3b8", ENEMY_INK);
  // Front wheel
  pen.ellipse(49, wy, 6, 6, "#0f172a", ENEMY_INK);
  pen.ellipse(49, wy, 3, 3, "#94a3b8", ENEMY_INK);
  if (frame === 1) {
    pen.px(13, wy - 2, "#ffffff");
    pen.px(49, wy + 2, "#ffffff");
  }

  // Scooter footboard deck
  pen.box(13, 51 + bounce, 36, 5, "#334155", ENEMY_INK);
  // Bright Neon Cyan Underglow LED strip!
  pen.box(16, 55 + bounce, 30, 3, frame === 0 ? "#00f5d4" : "#38bdf8", ENEMY_INK);
  pen.hSpan(18, 44, 56 + bounce, "#e0f2fe");

  // 2. Stubby 3-Stripe Adidas Tracksuit Legs (Frame 1 kicks back off the ground!)
  if (frame === 0) {
    pen.box(19, 41 + bounce, 7, 11, "#1e293b", ENEMY_INK);
    pen.line(22, 42 + bounce, 22, 50 + bounce, "#f8fafc", 1);
    pen.box(26, 41 + bounce, 7, 11, "#1e293b", ENEMY_INK);
    pen.line(29, 42 + bounce, 29, 50 + bounce, "#f8fafc", 1);
  } else {
    // Kicking push-foot back!
    pen.line(20, 41 + bounce, 10, 48 + bounce, "#1e293b", 5);
    pen.line(20, 41 + bounce, 10, 48 + bounce, "#f8fafc", 1);
    pen.box(26, 41 + bounce, 7, 11, "#1e293b", ENEMY_INK);
    pen.line(29, 42 + bounce, 29, 50 + bounce, "#f8fafc", 1);
  }

  // 3. Compact Rider Torso (EMR Jacket + Telnyashka + St. George ribbon)
  pen.box(18, 28 + bounce, 16, 14, "#3a4d2c", ENEMY_INK);
  pen.telnyashka(24, 29 + bounce, 7, 9);
  pen.stGeorge(19, 32 + bounce, 5, 3);

  // 4. MASSIVE CARICATURE MOBIK HEAD leaning forward into the wind!
  drawCaricatureMobikHead(pen, 26, 16 + bounce, {
    scale: "lg",
    bandage: true,
    panickedMouth: true,
    frame,
  });

  // 5. Scooter Steering Stem, Stolen Pink Supermarket Basket & Blue-Isolenta RPG-7!
  pen.line(48, 52 + bounce, 43, 25 + bounce, "#475569", 3);
  pen.line(48, 52 + bounce, 43, 25 + bounce, "#94a3b8", 1);
  // Stolen Pink Supermarket Wire Basket on front stem
  pen.box(45, 34 + bounce, 11, 10, "#ec4899", ENEMY_INK);
  pen.dither(46, 35 + bounce, 9, 8, "#f472b6", "#db2777");
  // Stolen white kettle peeking out of basket
  pen.ellipse(50, 33 + bounce, 3, 2, "#f8fafc", ENEMY_INK);

  // Huge Conical Green RPG-7 Anti-Tank Warhead taped to handlebars with Blue Isolenta!
  const ry = 23 + bounce;
  pen.box(33, ry + 1, 16, 5, "#78350f", ENEMY_INK); // RPG launcher tube
  // Conical green warhead + copper nose cone jutting right
  pen.box(48, ry - 1, 8, 9, "#4d6b3c", ENEMY_INK);
  pen.hSpan(49, 55, ry + 1, "#739e5a");
  pen.box(55, ry + 1, 5, 5, "#ea580c", ENEMY_INK);
  pen.px(60, ry + 3, "#cbd5e1"); // fuse tip
  // Thick bright Blue Isolenta straps holding RPG to handlebars
  pen.box(39, ry, 4, 7, "#0088ff", ENEMY_INK);
  pen.box(45, ry, 4, 7, "#0088ff", ENEMY_INK);

  pen.addOutline(ENEMY_INK);

  return {
    key: "scooter",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [
      { x: 26, y: 9 + bounce, kind: "z", size: "sm", color: "#ffffff", outline: ENEMY_INK },
      { x: 50, y: 39 + bounce, kind: "z", size: "sm", color: "#ffffff", outline: ENEMY_INK },
    ],
    headBounds: { x0: 13, y0: 2, x1: 40, y1: 28 },
  };
}

// ============================================================================
// 4. DESERTCROSS ASSAULT GOLF CART (`cart` — 76x68 logical -> 152x136 physical)
// ============================================================================
export function buildCartGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 76;
  const H = 68;
  const pen = new GridPen(W, H);
  const bounce = frame === 0 ? 0 : -1;

  // 1. Stolen Gleaming White Porcelain Flushing Toilet strapped to rear bed (left)
  const tx = 7;
  const ty = 22 + bounce;
  pen.box(tx, ty, 8, 12, "#e2e8f0", ENEMY_INK); // porcelain cistern tank
  pen.box(tx - 1, ty - 1, 10, 3, "#ffffff", ENEMY_INK); // tank lid
  pen.px(tx + 2, ty + 2, "#facc15"); // gold flush handle
  pen.ellipse(tx + 9, ty + 11, 6, 5, "#ffffff", ENEMY_INK); // toilet bowl
  pen.ellipse(tx + 9, ty + 9, 4, 2, "#38bdf8"); // blue toilet water!
  // Red lashing rope tying toilet down
  pen.line(tx, ty + 5, tx + 14, ty + 13, "#ef4444", 1);

  // 2. Welded Rebar Cope-Cage ("Мангал") Canopy & Rear Struts
  pen.box(16, 6 + bounce, 46, 4, "#475569", ENEMY_INK);
  for (let gx = 19; gx <= 58; gx += 5) {
    pen.px(gx, 7 + bounce, "#cbd5e1");
  }
  // Vertical rebar posts
  pen.rect(18, 9 + bounce, 2, 24, "#334155");
  pen.rect(38, 9 + bounce, 2, 24, "#334155");
  pen.rect(57, 9 + bounce, 2, 24, "#334155");
  // Camo rag on roof
  pen.box(28, 4 + bounce, 18, 4, "#4d5d36", ENEMY_INK);

  // 3. TWO BIG-HEADED CARICATURE MOBIKS crammed inside the golf cart cab!
  // Rear passenger Mobik (waving arms)
  drawCaricatureMobikHead(pen, 28, 20 + bounce, {
    scale: "md",
    bandage: false,
    panickedMouth: true,
    frame,
  });
  pen.box(23, 28 + bounce, 10, 7, "#3a4d2c", ENEMY_INK);
  // Front driver Mobik (bigger caricature head!) with bandage & steering wheel
  drawCaricatureMobikHead(pen, 47, 19 + bounce, {
    scale: "md",
    bandage: true,
    panickedMouth: true,
    frame,
  });
  pen.box(41, 28 + bounce, 11, 7, "#3a4d2c", ENEMY_INK);
  pen.telnyashka(45, 29 + bounce, 5, 5);
  // Steering wheel
  pen.line(53, 27 + bounce, 57, 33 + bounce, "#0f172a", 2);

  // 4. Tan Chinese Desertcross-1000-3 Utility Golf Cart Hull
  pen.box(14, 33 + bounce, 54, 15, "#d4b475", ENEMY_INK);
  pen.hSpan(15, 66, 34 + bounce, "#edd29f");
  pen.rect(15, 41 + bounce, 52, 6, "#a6894c");
  // St. George stripe along side
  pen.stGeorge(20, 38 + bounce, 22, 3);
  // Glowing yellow headlight on right front fender
  pen.box(65, 35 + bounce, 4, 5, "#fef08a", ENEMY_INK);
  pen.px(67, 37 + bounce, "#ffffff");

  // 5. Chunky Knobby Off-Road ATV Tires
  const wy = 49;
  for (const wx of [23, 56]) {
    pen.ellipse(wx, wy, 10, 10, "#18181b", ENEMY_INK);
    pen.ellipse(wx, wy, 5, 5, "#64748b", ENEMY_INK);
    pen.ellipse(wx, wy, 2, 2, "#cbd5e1");
    if (frame === 1) {
      pen.rect(wx - 9, wy + 7, 3, 2, "#78350f"); // flying mud clods
    }
  }

  pen.addOutline(ENEMY_INK);

  return {
    key: "cart",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [
      { x: 54, y: 39 + bounce, kind: "z", size: "md", color: "#ffffff", outline: ENEMY_INK },
      { x: 47, y: 12 + bounce, kind: "z", size: "sm", color: "#ffffff", outline: ENEMY_INK },
      { x: 28, y: 13 + bounce, kind: "z", size: "sm", color: "#ffffff", outline: ENEMY_INK },
    ],
    headBounds: { x0: 20, y0: 9, x1: 56, y1: 30 },
  };
}

// ============================================================================
// 5. UAZ-452 "BUKHANKA" TACTICAL LOAF VAN (`bukhanka` — 78x68 logical -> 156x136 physical)
// ============================================================================
export function buildBukhankaGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 78;
  const H = 68;
  const pen = new GridPen(W, H);
  const bounce = frame === 0 ? 0 : -1;

  // 1. Roof Rebar Cope Cage & Rolled-Up Stolen Grandma's Persian Carpet!
  pen.line(16, 15 + bounce, 16, 7 + bounce, "#334155", 2);
  pen.line(60, 15 + bounce, 60, 7 + bounce, "#334155", 2);
  pen.hSpan(14, 62, 7 + bounce, "#475569");
  // Rich crimson & gold diamond-patterned Persian carpet roll
  pen.box(18, 8 + bounce, 40, 7, "#991b1b", ENEMY_INK);
  pen.dither(20, 9 + bounce, 36, 5, "#dc2626", "#f59e0b");
  pen.box(55, 9 + bounce, 3, 5, "#fef08a", ENEMY_INK); // golden carpet fringe

  // 2. Rounded Chibi Bread-Loaf Van Body
  pen.box(11, 14 + bounce, 58, 9, "#6d854c", ENEMY_INK); // rounded upper roof loaf
  pen.hSpan(14, 65, 15 + bounce, "#8ca665");
  pen.box(8, 20 + bounce, 63, 29, "#4b5e34", ENEMY_INK);
  pen.rect(9, 39 + bounce, 61, 9, "#334222");

  // 3. Large Cab Windows with BIG-HEADED PANICKED MOBIK DRIVER inside!
  // Rear cargo window
  pen.box(13, 22 + bounce, 14, 11, "#1e293b", ENEMY_INK);
  pen.line(15, 24 + bounce, 19, 28 + bounce, "#475569", 1);
  // Large front driver window + split windshield
  pen.box(31, 21 + bounce, 36, 15, "#0f172a", ENEMY_INK);
  pen.rect(32, 22 + bounce, 34, 13, "#1e293b");
  // Big-headed Mobik driver filling the cab window!
  drawCaricatureMobikHead(pen, 51, 27 + bounce, {
    scale: "md",
    bandage: true,
    panickedMouth: true,
    frame,
  });
  // Window frame divider
  pen.rect(44, 21 + bounce, 2, 15, "#4b5e34");
  pen.rect(62, 22 + bounce, 4, 13, "#38bdf8"); // front windshield glass glint

  // 4. St. George Ribbon & Iconic Round Headlight with Black Tape "X"
  pen.stGeorge(13, 35 + bounce, 22, 3);
  pen.ellipse(69, 40 + bounce, 4, 4, "#fef08a", ENEMY_INK);
  pen.line(67, 38 + bounce, 71, 42 + bounce, ENEMY_INK, 1);
  pen.line(71, 38 + bounce, 67, 42 + bounce, ENEMY_INK, 1);

  // 5. Raw White Birch-Log Side Armor strapped with Blue Isolenta & Front Pine Logs
  for (let i = 0; i < 2; i++) {
    const ly = 40 + i * 5 + bounce;
    pen.box(12, ly, 38, 5, "#f5f5f4", ENEMY_INK);
    pen.hSpan(13, 48, ly + 1, "#ffffff");
    // Birch bark black knots
    pen.rect(18 + i * 5, ly + 1, 3, 2, "#1c1917");
    pen.rect(31 - i * 3, ly + 2, 3, 2, "#1c1917");
    pen.rect(42, ly + 1, 2, 2, "#1c1917");
    // Cut orange-wood log end cap
    pen.box(47, ly, 4, 5, "#d97706", ENEMY_INK);
  }
  // Bright Blue Isolenta straps binding the birch logs
  pen.box(22, 39 + bounce, 4, 11, "#0088ff", ENEMY_INK);
  pen.box(38, 39 + bounce, 4, 11, "#0088ff", ENEMY_INK);

  // Front pine bumper logs
  pen.box(68, 43 + bounce, 6, 7, "#92400e", ENEMY_INK);
  pen.rect(69, 44 + bounce, 4, 5, "#b45309");

  // 6. Chunky Off-Road Mud Tires
  const wy = 53;
  for (const wx of [22, 57]) {
    pen.ellipse(wx, wy, 10, 10, "#18181b", ENEMY_INK);
    pen.ellipse(wx, wy, 5, 5, "#64748b", ENEMY_INK);
    pen.ellipse(wx, wy, 2, 2, "#cbd5e1");
  }

  pen.addOutline(ENEMY_INK);

  return {
    key: "bukhanka",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [
      { x: 58, y: 42 + bounce, kind: "z", size: "md", color: "#ffffff", outline: ENEMY_INK },
      {
        x: 26,
        y: 16 + bounce,
        kind: "text",
        text: "БУХАНКА",
        color: "#fef08a",
        outline: ENEMY_INK,
      },
    ],
    headBounds: { x0: 41, y0: 17, x1: 61, y1: 36 },
  };
}

// ============================================================================
// 6. MT-LB 2M-3 "FRANKEN-TANK" (`mtlb` — 80x74 logical -> 160x148 physical)
// ============================================================================
export function buildMtlbGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 80;
  const H = 74;
  const pen = new GridPen(W, H);
  const rumble = frame === 0 ? 0 : -1;

  // 1. BIG-HEADED CARICATURE NAVY GUNNER poking out of the top turret hatch!
  drawCaricatureMobikHead(pen, 28, 15 + rumble, {
    scale: "md",
    bandage: false,
    panickedMouth: true,
    frame,
    helmetColor: "#1e3a8a", // Russian Navy dark blue beret/helmet!
    helmetHi: "#3b82f6",
    helmetDark: "#172554",
  });
  // Navy striped Telnyashka shoulders above turret ring
  pen.telnyashka(23, 21 + rumble, 10, 4);

  // 2. Towering Top-Heavy Battleship-Grey 2M-3 Naval Ship Turret
  pen.box(16, 21 + rumble, 27, 22, "#64748b", ENEMY_INK);
  pen.dither(18, 23 + rumble, 23, 8, "#94a3b8", "#64748b");
  pen.rect(18, 35 + rumble, 23, 6, "#475569");

  // Twin 25mm Naval Autocannon Barrels + Alternating Muzzle Flash!
  const recoil = frame === 1 ? -2 : 0;
  pen.box(42 + recoil, 24 + rumble, 28, 4, "#334155", ENEMY_INK);
  pen.hSpan(43 + recoil, 68 + recoil, 25 + rumble, "#94a3b8");
  pen.box(42, 30 + rumble, 28, 4, "#1e293b", ENEMY_INK);
  pen.hSpan(43, 68, 31 + rumble, "#64748b");
  if (frame === 1) {
    pen.ellipse(72, 26 + rumble, 4, 3, "#ff5400", ENEMY_INK);
    pen.ellipse(72, 26 + rumble, 2, 2, "#fef08a");
  }

  // Rusty Orange Welded Adapter Neck Collar with glowing yellow sloppy weld beads
  pen.box(19, 41 + rumble, 21, 7, "#9a3412", ENEMY_INK);
  for (let wx = 21; wx <= 37; wx += 4) {
    pen.rect(wx, 44 + rumble, 2, 2, "#facc15");
  }

  // 3. Squat Olive Tracked MT-LB Hull + Big-Headed Driver in Front Viewport!
  pen.box(8, 46 + rumble, 64, 14, "#4b5e34", ENEMY_INK);
  pen.hSpan(10, 70, 47 + rumble, "#6d854c");
  // Front armored driver viewport with wide cartoon eyes peeking out!
  pen.box(56, 48 + rumble, 11, 7, "#0f172a", ENEMY_INK);
  pen.rect(58, 50 + rumble, 3, 3, "#ffffff");
  pen.rect(62, 50 + rumble, 3, 3, "#ffffff");
  pen.px(60, 51 + rumble, "#09090b");
  pen.px(64, 51 + rumble, "#09090b");

  // St. George ribbon & unditching log
  pen.stGeorge(35, 50 + rumble, 18, 3);
  pen.box(12, 54 + rumble, 40, 4, "#78350f", ENEMY_INK);

  // 4. Caterpillar Tracks & 6 Road Wheels
  const ty = 58;
  pen.box(6, ty, 68, 12, "#18181b", ENEMY_INK);
  for (let i = 0; i < 6; i++) {
    const wx = 13 + i * 10 + (frame === 1 ? 1 : 0);
    pen.ellipse(wx, ty + 6, 4, 4, "#64748b", ENEMY_INK);
    pen.px(wx, ty + 6, "#cbd5e1");
  }

  pen.addOutline(ENEMY_INK);

  return {
    key: "mtlb",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [
      { x: 29, y: 26 + rumble, kind: "text", text: "ВМФ", color: "#fef08a", outline: ENEMY_INK },
      { x: 29, y: 34 + rumble, kind: "z", size: "md", color: "#ffffff", outline: ENEMY_INK },
      { x: 22, y: 50 + rumble, kind: "z", size: "sm", color: "#ffffff", outline: ENEMY_INK },
    ],
    headBounds: { x0: 19, y0: 3, x1: 38, y1: 22 },
  };
}

// ============================================================================
// 7. TSAR-MANGAL BARN TANK (`turtle` — 82x74 logical -> 164x148 physical)
// ============================================================================
export function buildTurtleGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 82;
  const H = 74;
  const pen = new GridPen(W, H);
  const rumble = frame === 0 ? 0 : -1;

  // 1. Puffing Red-Brick Wood-Stove Chimney & Tin-Can Colander EW Jammer on Roof!
  pen.box(18, 6 + rumble, 8, 12, "#9a3412", ENEMY_INK);
  pen.dither(19, 7 + rumble, 6, 10, "#c2410c", "#7c2d12");
  // Smoke puff rising from chimney
  pen.ellipse(18 - frame * 2, 3, frame === 0 ? 4 : 5, 3, "#64748b", ENEMY_INK);
  pen.ellipse(18 - frame * 2, 3, 2, 1, "#cbd5e1");

  // Colander / Tin-Can EW Jammer Mast
  pen.rect(39, 5 + rumble, 3, 13, "#334155");
  pen.ellipse(40, 5 + rumble, 6, 3, "#94a3b8", ENEMY_INK);
  const ledCol = frame === 0 ? "#ef4444" : "#facc15";
  pen.ellipse(35, 3 + rumble, 2, 2, ledCol, ENEMY_INK);
  pen.ellipse(45, 3 + rumble, 2, 2, ledCol, ENEMY_INK);

  // 2. Sloped Corrugated Galvanized Barn Roof
  for (let row = 0; row < 12; row++) {
    const x0 = 14 - Math.floor(row * 0.6);
    const x1 = 64 + Math.floor(row * 0.7);
    const y = 16 + row + rumble;
    pen.hSpan(x0, x1, y, (row & 1) === 0 ? "#64748b" : "#475569");
    for (let cx = x0 + 2; cx < x1; cx += 5) {
      pen.px(cx, y, "#94a3b8");
      pen.px(cx + 2, y, "#78350f"); // rust streak
    }
  }

  // 3. Corrugated Barn Walls + Stolen Blue Wooden Outhouse Door + Big-Head Commander!
  pen.box(7, 28 + rumble, 62, 26, "#52525b", ENEMY_INK);
  for (let cx = 10; cx < 66; cx += 5) {
    pen.rect(cx, 29 + rumble, 2, 24, "#71717a");
    pen.rect(cx + 2, 29 + rumble, 1, 24, "#3f3f46");
  }
  // Rusty sheet-metal patch
  pen.box(11, 31 + rumble, 14, 12, "#9a3412", ENEMY_INK);
  pen.dither(12, 32 + rumble, 12, 10, "#b45309", "#7c2d12");

  // Stolen Bright-Blue Wooden Village Outhouse Door (with heart cutout!) nailed to side
  pen.box(27, 30 + rumble, 13, 21, "#2563eb", ENEMY_INK);
  pen.rect(29, 32 + rumble, 9, 17, "#3b82f6");
  // Little black heart cutout on outhouse door
  pen.rect(32, 35 + rumble, 3, 2, "#09090b");
  pen.px(33, 37 + rumble, "#09090b");
  pen.px(35, 41 + rumble, "#facc15"); // brass doorknob

  // Front Chicken-Wire Cave Opening with BIG-HEADED CARICATURE TANKER & 125mm Cannon!
  pen.box(55, 29 + rumble, 15, 22, "#0f172a", ENEMY_INK);
  drawCaricatureMobikHead(pen, 61, 38 + rumble, {
    scale: "sm",
    helmetColor: "#27272a", // black padded tanker helmet
    helmetHi: "#52525b",
    helmetDark: "#09090b",
  });
  // Heavy 125mm Tank Cannon Barrel jutting out right
  pen.box(58, 43 + rumble, 21, 5, "#3f4d28", ENEMY_INK);
  pen.hSpan(59, 77, 44 + rumble, "#6d854c");
  // Chicken-wire cope grid across front opening
  for (let gx = 57; gx <= 68; gx += 4) {
    pen.line(gx, 30 + rumble, gx, 49 + rumble, "#94a3b8", 1);
  }

  // St. George ribbon & hanging anti-drone chains along bottom skirt
  pen.stGeorge(11, 47 + rumble, 15, 3);
  for (let cx = 10; cx <= 66; cx += 4) {
    pen.rect(cx, 54 + rumble, 1, 4, "#cbd5e1");
  }

  // 4. Heavy T-62 Tank Tracks
  pen.box(9, 57, 60, 11, "#18181b", ENEMY_INK);
  for (let i = 0; i < 5; i++) {
    const wx = 16 + i * 11 + (frame === 1 ? 1 : 0);
    pen.ellipse(wx, 62, 4, 4, "#475569", ENEMY_INK);
    pen.px(wx, 62, "#94a3b8");
  }

  pen.addOutline(ENEMY_INK);

  return {
    key: "turtle",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [
      { x: 47, y: 39 + rumble, kind: "z", size: "lg", color: "#ffffff", outline: ENEMY_INK },
    ],
    headBounds: { x0: 54, y0: 31, x1: 69, y1: 46 },
  };
}

// ============================================================================
// 8. STORM-Z OMON SHIELD TROOPER (`riot` — 58x72 logical -> 116x144 physical)
// ============================================================================
export function buildRiotGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 58;
  const H = 72;
  const pen = new GridPen(W, H);
  const bob = frame === 0 ? 0 : -1;

  // 1. Rear Arm Brandishing a Crackling Electric Shock Baton (left side)
  const bx = 9;
  const by = 16 + bob;
  pen.box(bx, by, 5, 19, "#0f172a", ENEMY_INK);
  pen.rect(bx + 1, by + 2, 2, 14, "#334155");
  // Glowing Cyan/White High-Voltage Taser Arcs at baton tip!
  const sparkCol = frame === 0 ? "#00f5d4" : "#fef08a";
  pen.ellipse(bx + 2, by - 2, 4, 3, sparkCol, ENEMY_INK);
  pen.px(bx + 2, by - 2, "#ffffff");
  if (frame === 1) {
    pen.line(bx - 3, by - 5, bx + 1, by - 2, "#38bdf8", 1);
    pen.line(bx + 7, by - 5, bx + 3, by - 2, "#fef08a", 1);
  }

  // 2. Heavy Armored Legs & Stomping Boots
  const legY = 51 + bob;
  const lStep = frame === 0 ? 0 : -2;
  const rStep = frame === 0 ? 0 : 2;
  pen.box(16 + lStep, legY, 9, 13, "#334155", ENEMY_INK);
  pen.box(14 + lStep, legY + 10, 12, 6, "#0f172a", ENEMY_INK);
  pen.box(28 + rStep, legY, 9, 13, "#334155", ENEMY_INK);
  pen.box(28 + rStep, legY + 10, 12, 6, "#0f172a", ENEMY_INK);

  // 3. Bulky Padded Gorka Armor Torso & St. George Shoulder Ribbon
  pen.box(14, 31 + bob, 22, 21, "#3f4d34", ENEMY_INK);
  pen.dither(16, 33 + bob, 18, 17, "#4d5e40", "#3f4d34");
  pen.stGeorge(15, 34 + bob, 7, 3);

  // 4. MASSIVE CARICATURE SPHERICAL "ALTYN" TITANIUM DOME HELMET (~44% of height!)
  const hx = 26;
  const hy = 17 + bob;
  pen.ellipse(hx, hy, 13, 12, "#3a4a38", ENEMY_INK);
  pen.ellipse(hx - 2, hy - 3, 9, 8, "#536950");
  pen.hSpan(hx - 5, hx + 2, hy - 9, "#7d9979");
  // Heavy bolted titanium visor shield across upper brow
  pen.box(hx - 9, hy - 6, 22, 6, "#475569", ENEMY_INK);
  pen.hSpan(hx - 7, hx + 11, hy - 5, "#94a3b8");
  // Armored Visor Slit wide open revealing HUGE GLARING BLOODSHOT CARTOON EYES!
  pen.box(hx - 2, hy - 1, 14, 8, "#e5a06e", ENEMY_INK);
  // Left & Right furious bloodshot cartoon eyes
  pen.box(hx - 1, hy, 5, 5, "#ffffff", ENEMY_INK);
  pen.box(hx + 6, hy, 5, 5, "#ffffff", ENEMY_INK);
  pen.px(hx, hy + 1, "#ef4444"); // bloodshot vein
  pen.px(hx + 7, hy + 1, "#ef4444");
  pen.rect(hx + 2, hy + 1, 2, 2, "#09090b");
  pen.rect(hx + 9, hy + 1, 2, 2, "#09090b");
  // Angry V-slanted eyebrows
  pen.line(hx - 1, hy - 1, hx + 4, hy + 1, ENEMY_INK, 1);
  pen.line(hx + 10, hy - 1, hx + 6, hy + 1, ENEMY_INK, 1);
  // Lower chin bar with gritted teeth
  pen.box(hx - 1, hy + 5, 11, 4, "#334155", ENEMY_INK);
  pen.hSpan(hx + 1, hx + 8, hy + 6, "#ffffff");

  // 5. Battered Aluminum Ballistic Riot Shield (front right) with Stolen Road Warning Sign!
  const sx = 31;
  const sy = 25 + bob;
  pen.box(sx, sy, 21, 35, "#94a3b8", ENEMY_INK);
  pen.rect(sx + 2, sy + 2, 17, 31, "#cbd5e1");
  pen.dither(sx + 3, sy + 3, 15, 29, "#cbd5e1", "#94a3b8");
  // Viewing port slit at top of shield
  pen.box(sx + 4, sy + 3, 13, 5, "#1e293b", ENEMY_INK);
  pen.hSpan(sx + 5, sx + 15, sy + 5, "#38bdf8");

  // Stolen Yellow-and-Red Triangular Road Warning Sign bolted to center of shield!
  const tx = sx + 10;
  const ty = sy + 20;
  pen.triangle(tx, ty - 7, tx - 8, ty + 6, tx + 8, ty + 6, "#dc2626");
  pen.triangle(tx, ty - 4, tx - 5, ty + 4, tx + 5, ty + 4, "#ffd60a");
  // Bold black exclamation point "!" inside road sign
  pen.rect(tx, ty - 2, 1, 4, "#09090b");
  pen.px(tx, ty + 3, "#09090b");

  pen.addOutline(ENEMY_INK);

  return {
    key: "riot",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [
      { x: hx + 1, y: hy - 9, kind: "z", size: "sm", color: "#ffffff", outline: ENEMY_INK },
      { x: sx + 10, y: sy + 9, kind: "text", text: "ОМОН", color: "#ffffff", outline: ENEMY_INK },
      { x: sx + 10, y: sy + 30, kind: "z", size: "sm", color: "#ffffff", outline: ENEMY_INK },
    ],
    headBounds: { x0: 12, y0: 4, x1: 40, y1: 29 },
  };
}

// ============================================================================
// 9. GERAN-2 MOPED DRONE (`kamikaze` — 64x54 logical -> 128x108 physical)
// ============================================================================
export function buildKamikazeGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 64;
  const H = 54;
  const pen = new GridPen(W, H);
  const buzz = frame === 0 ? 0 : -1;

  // 1. Four Corner Quad-Rotor Spinning Blur Discs
  const rotors: Array<[number, number]> = [
    [15, 11 + buzz],
    [48, 11 + buzz],
    [15, 42 + buzz],
    [48, 42 + buzz],
  ];
  for (const [rx, ry] of rotors) {
    const discCol = frame === 0 ? "#38bdf8" : "#e0f2fe";
    const rimCol = frame === 0 ? "#0284c7" : "#38bdf8";
    pen.ellipse(rx, ry, 9, 4, rimCol, ENEMY_INK);
    pen.ellipse(rx, ry, 6, 2, discCol);
    pen.px(rx, ry, "#18181b"); // rotor hub
  }

  // Diagonal carbon X-frame struts connecting rotors to fuselage
  pen.line(15, 11 + buzz, 30, 26 + buzz, "#334155", 3);
  pen.line(48, 11 + buzz, 34, 26 + buzz, "#334155", 3);
  pen.line(15, 42 + buzz, 30, 27 + buzz, "#334155", 3);
  pen.line(48, 42 + buzz, 34, 27 + buzz, "#334155", 3);

  // 2. Sputtering Rear 2-Stroke Moped Engine & Exhaust Pipe (left rear)
  pen.box(7, 22 + buzz, 10, 10, "#64748b", ENEMY_INK);
  pen.hSpan(8, 15, 24 + buzz, "#cbd5e1"); // cooling fins
  pen.hSpan(8, 15, 27 + buzz, "#cbd5e1");
  // Red lawnmower pull-cord handle dangling behind engine
  pen.line(7, 26 + buzz, 3, 23 + buzz, "#e2e8f0", 1);
  pen.box(1, 21 + buzz, 3, 5, "#ef4444", ENEMY_INK);
  if (frame === 1) {
    // 2-stroke moped exhaust backfire puff!
    pen.ellipse(4, 30 + buzz, 3, 2, "#94a3b8", ENEMY_INK);
    pen.px(5, 29 + buzz, "#facc15");
  }

  // 3. Oversized Green RPG-7 Warhead Body Strapped with Bright Blue Isolenta!
  pen.box(16, 17 + buzz, 26, 19, "#3f6212", ENEMY_INK);
  pen.hSpan(17, 40, 19 + buzz, "#65a30d");
  pen.rect(17, 30 + buzz, 24, 5, "#273b09");
  // Bright Blue Isolenta straps wrapping the explosive payload
  pen.box(21, 16 + buzz, 4, 21, "#0088ff", ENEMY_INK);
  pen.box(31, 16 + buzz, 4, 21, "#0088ff", ENEMY_INK);

  // 4. CARICATURE ANGRY SHARK-MOUTH WARHEAD FACE & GLOWING OPTIC EYES (right front!)
  // Copper shaped-charge nose cone
  pen.triangle(41, 16 + buzz, 41, 36 + buzz, 59, 26 + buzz, "#ea580c");
  pen.triangle(42, 18 + buzz, 42, 26 + buzz, 57, 26 + buzz, "#fb923c");
  pen.box(58, 25 + buzz, 4, 3, "#cbd5e1", ENEMY_INK); // impact piezo fuse tip

  // Giant glaring cartoon camera-optic eyes mounted on warhead brow!
  const eyeGlow = frame === 0 ? "#fef08a" : "#ff0033";
  pen.box(37, 19 + buzz, 7, 6, "#ffffff", ENEMY_INK);
  pen.box(37, 28 + buzz, 7, 6, "#ffffff", ENEMY_INK);
  pen.rect(41, 21 + buzz, 2, 2, eyeGlow);
  pen.rect(41, 30 + buzz, 2, 2, eyeGlow);
  pen.px(42, 21 + buzz, "#09090b");
  pen.px(42, 30 + buzz, "#09090b");
  // Angry V-slanted metal eyebrows
  pen.line(36, 18 + buzz, 44, 21 + buzz, ENEMY_INK, 2);
  pen.line(36, 35 + buzz, 44, 32 + buzz, ENEMY_INK, 2);

  // Snarling white shark-teeth jaws painted on nose cone
  pen.rect(45, 24 + buzz, 8, 5, "#450a0a");
  for (let tx = 46; tx <= 51; tx += 2) {
    pen.px(tx, 25 + buzz, "#ffffff");
    pen.px(tx, 28 + buzz, "#ffffff");
  }

  pen.addOutline(ENEMY_INK);

  return {
    key: "kamikaze",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [
      { x: 26, y: 26 + buzz, kind: "z", size: "md", color: "#ffffff", outline: ENEMY_INK },
    ],
    headBounds: { x0: 35, y0: 15, x1: 60, y1: 37 },
  };
}

// ============================================================================
// 10. INFLATABLE S-400 DECOY BOSS (`boss` — 92x90 logical -> 184x180 physical)
// Note: Base orientation is LEFT ("l") per EnemyVisualSpec & rules.test.ts!
// ============================================================================
export function buildBossGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 92;
  const H = 90;
  const pen = new GridPen(W, H);
  const squish = frame === 0 ? 0 : 2; // Bouncy rubber squeeze-toy squash on frame 1!

  const cBalloonHi = "#84cc16";
  const cBalloonMid = "#4d7c0f";
  const cBalloonShade = "#365314";
  const cSeam = "#1a2e05";

  // 1. FOUR DROOPY BENT INFLATABLE MISSILE TUBES (pointing up-left, wobbling on frame 1!)
  const tubeY = 10 + squish;
  const droop = frame === 0 ? 0 : 2;
  // Main bloated green PVC missile canisters
  pen.ellipse(46, tubeY + 8, 28, 10, cBalloonMid, ENEMY_INK);
  pen.ellipse(46, tubeY + 5, 25, 5, cBalloonHi);
  // Droopy sagging left nose cones with red plastic beach-ball stopper plugs!
  pen.ellipse(16, tubeY + 11 + droop, 8, 7, cBalloonMid, ENEMY_INK);
  pen.ellipse(16, tubeY + 9 + droop, 5, 3, "#a3e635");
  pen.ellipse(8, tubeY + 12 + droop, 3, 3, "#ef4444", ENEMY_INK); // red rubber balloon knot nozzle!
  pen.px(7, tubeY + 11 + droop, "#fecaca");

  // Glossy white curved balloon specular reflection highlights!
  pen.hSpan(28, 62, tubeY + 3, "#ecfccb");
  pen.hSpan(32, 56, tubeY + 2, "#ffffff");
  // Welded rubber pinch seams dividing the tubes
  pen.hSpan(20, 70, tubeY + 9, cSeam);
  pen.hSpan(22, 68, tubeY + 14, cSeam);

  // 2. BLOATED BALLOON TRUCK BODY & GOOFY CARICATURE CAB FACE (facing LEFT!)
  const bodyY = 28 + squish;
  // Rounded pillowy inflatable truck bed
  pen.ellipse(52, bodyY + 18, 28, 17, cBalloonMid, ENEMY_INK);
  pen.box(22, bodyY + 4, 56, 28, cBalloonMid, ENEMY_INK);
  pen.hSpan(24, 76, bodyY + 6, cBalloonHi);
  pen.hSpan(26, 72, bodyY + 5, "#bef264");
  pen.rect(23, bodyY + 23, 54, 8, cBalloonShade);

  // Inflatable Truck Cab on LEFT side with a HUGE GOOFY CARTOON FACE painted on the windshield!
  const cabX = 10;
  const cabY = bodyY + 1;
  pen.box(cabX, cabY, 22, 31, cBalloonMid, ENEMY_INK);
  pen.hSpan(cabX + 2, cabX + 20, cabY + 2, cBalloonHi);
  // Big sky-blue vinyl windshield configured like wide derpy cartoon eyes!
  pen.box(cabX + 2, cabY + 5, 17, 12, "#e0f2fe", ENEMY_INK);
  // Crossed derpy cartoon pupils painted on decoy windshield
  const pShift = frame === 0 ? 0 : 1;
  pen.box(cabX + 3, cabY + 7, 6, 7, "#ffffff", ENEMY_INK);
  pen.box(cabX + 11, cabY + 7, 6, 7, "#ffffff", ENEMY_INK);
  pen.rect(cabX + 5, cabY + 9 + pShift, 2, 2, "#09090b");
  pen.rect(cabX + 12, cabY + 10 - pShift, 2, 2, "#09090b");
  // Goofy wavy cartoon decoy grin on front bumper
  pen.box(cabX + 3, cabY + 20, 14, 6, "#fef08a", ENEMY_INK);
  pen.hSpan(cabX + 4, cabX + 15, cabY + 23, "#dc2626"); // silly painted tongue/smile

  // 3. OVERSIZED YELLOW BRASS AIR-PUMP VALVE & FLAPPING "SALE!" ALIEXPRESS TAG (right rear)
  const vx = 78;
  const vy = bodyY + 12;
  pen.box(vx, vy, 8, 7, "#facc15", ENEMY_INK);
  pen.box(vx + 7, vy - 2, 4, 11, "#eab308", ENEMY_INK);
  // Flapping white & red "SALE" price tag hanging from valve
  const tagY = vy + 10 + (frame === 0 ? 0 : 2);
  pen.box(vx - 6, tagY, 19, 9, "#ffffff", ENEMY_INK);

  // 4. SQUISHY OVAL BALLOON TIRES (squash wider & flatter on frame 1!)
  const wy = 66;
  const wheelRx = frame === 0 ? 8 : 9;
  const wheelRy = frame === 0 ? 8 : 7;
  for (const wx of [20, 40, 62]) {
    pen.ellipse(wx, wy + (frame === 1 ? 1 : 0), wheelRx, wheelRy, "#1e293b", ENEMY_INK);
    pen.ellipse(wx, wy + (frame === 1 ? 1 : 0), 4, 4, "#94a3b8", ENEMY_INK);
    pen.px(wx - 2, wy - 2, "#ffffff"); // glossy rubber tire shine
  }

  pen.addOutline(ENEMY_INK);

  return {
    key: "boss",
    width: W,
    height: H,
    baseFacing: "l",
    pixels: pen.pixels,
    stencils: [
      { x: 52, y: bodyY + 14, kind: "text", text: "С-400 Z", color: "#fef08a", outline: ENEMY_INK },
      { x: vx + 3, y: tagY + 2, kind: "text", text: "SALE", color: "#dc2626", outline: null },
    ],
    headBounds: { x0: 10, y0: bodyY + 1, x1: 32, y1: bodyY + 32 },
  };
}

// ============================================================================
// 11. BIG ZOMBIE PRIGOŽIN CLONE (`prigozhin` — 92x104 logical -> 184x208 physical)
// ============================================================================
export function buildPrigozhinGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 92;
  const H = 104;
  const pen = new GridPen(W, H);
  const bob = frame === 0 ? 0 : -2;

  const cZomHi = "#a3c293";
  const cZomMid = "#789968";
  const cZomShade = "#4e6b40";
  const cZomDeep = "#2c4022";

  // 1. Toxic Neon-Green Undead Rage Sparks floating around shoulders
  const sparkY = frame === 0 ? 0 : -3;
  pen.ellipse(16, 22 + sparkY, 2, 2, "#39ff14", ENEMY_INK);
  pen.ellipse(76, 18 - sparkY, 2, 2, "#39ff14", ENEMY_INK);

  // 2. Heavy Combat Trousers with Spiked Steel Kneepads & Stomping Boots
  const legY = 74 + bob;
  const lOff = frame === 0 ? 0 : -2;
  const rOff = frame === 0 ? 0 : 2;
  // Left leg
  pen.box(27 + lOff, legY, 14, 18, "#334155", ENEMY_INK);
  pen.box(28 + lOff, legY + 5, 11, 7, "#18181b", ENEMY_INK); // kneepad
  pen.px(33 + lOff, legY + 8, "#f8fafc"); // metal knee spike
  pen.box(24 + lOff, legY + 15, 18, 9, "#09090b", ENEMY_INK);
  // Right leg
  pen.box(48 + rOff, legY, 14, 18, "#334155", ENEMY_INK);
  pen.box(50 + rOff, legY + 5, 11, 7, "#18181b", ENEMY_INK);
  pen.px(55 + rOff, legY + 8, "#f8fafc");
  pen.box(47 + rOff, legY + 15, 18, 9, "#09090b", ENEMY_INK);

  // 3. Hulking Wagner Tactical Plate Carrier, Bullet Bandoliers & St. George Ribbon
  pen.box(24, 44 + bob, 42, 31, "#27272a", ENEMY_INK);
  pen.rect(26, 46 + bob, 38, 27, "#18181b");
  // Crisscrossed brass machine-gun bullet belts across chest
  for (let i = 0; i < 10; i++) {
    pen.rect(28 + i * 3, 47 + i * 2 + bob, 3, 2, "#facc15");
    pen.rect(58 - i * 3, 47 + i * 2 + bob, 3, 2, "#eab308");
  }
  pen.stGeorge(27, 47 + bob, 10, 3);
  // Red stencil banner background across chest for "ГДЕ БК?!"
  pen.box(28, 56 + bob, 34, 9, "#7f1d1d", ENEMY_INK);

  // 4. Left Arm Clutching an Explosive Olive Ammo Crate with Red TNT Sticks!
  pen.ellipse(18, 54 + bob, 6, 9, cZomMid, ENEMY_INK);
  pen.box(6, 56 + bob, 18, 14, "#4d5e34", ENEMY_INK);
  pen.hSpan(7, 22, 58 + bob, "#6d854c");
  // Red dynamite / mortar shells poking out of ammo crate top
  pen.box(9, 52 + bob, 4, 5, "#dc2626", ENEMY_INK);
  pen.box(14, 51 + bob, 4, 6, "#dc2626", ENEMY_INK);
  pen.px(11, 50 + bob, "#fef08a"); // burning fuse spark!

  // 5. Right Arm Swinging a GIGANTIC Blood-Stained Wagner Sledgehammer!
  const hamLift = frame === 0 ? 0 : -4;
  pen.ellipse(70, 53 + bob, 6, 9, cZomMid, ENEMY_INK);
  // Long wooden sledgehammer handle
  pen.line(72, 68 + bob, 74, 18 + bob + hamLift, "#78350f", 4);
  pen.line(72, 68 + bob, 74, 18 + bob + hamLift, "#b45309", 2);
  // Massive steel sledgehammer head at top-right
  const hx = 63;
  const hy = 8 + bob + hamLift;
  pen.box(hx, hy, 24, 15, "#475569", ENEMY_INK);
  pen.rect(hx + 2, hy + 2, 20, 11, "#64748b");
  pen.hSpan(hx + 2, hx + 21, hy + 2, "#94a3b8");
  // Crimson blood splatters on hammer striking face
  pen.rect(hx + 18, hy + 2, 4, 11, "#b91c1c");
  pen.rect(hx + 16, hy + 5, 3, 5, "#ef4444");
  // White skull emblem painted on sledgehammer head
  pen.rect(hx + 9, hy + 4, 5, 5, "#ffffff");
  pen.rect(hx + 10, hy + 9, 3, 2, "#ffffff");
  pen.px(hx + 10, hy + 6, "#09090b");
  pen.px(hx + 12, hy + 6, "#09090b");

  // 6. MASSIVE CARICATURE BALD ZOMBIE PRIGOŽIN HEAD (~46% visual dominance!)
  const cx = 45;
  const cy = 24 + bob;
  // Frankenstein stitched bull neck
  pen.box(cx - 10, cy + 14, 20, 8, cZomShade, ENEMY_INK);
  pen.hSpan(cx - 7, cx + 7, cy + 18, "#18181b");
  for (let sx = cx - 5; sx <= cx + 5; sx += 4) {
    pen.line(sx, cy + 16, sx, cy + 20, "#18181b", 1);
  }

  // Huge bulbous bald zombie skull dome & heavy jowls
  pen.ellipse(cx, cy + 2, 18, 16, cZomMid, ENEMY_INK);
  pen.ellipse(cx, cy - 3, 15, 11, cZomHi);
  pen.ellipse(cx - 3, cy - 8, 9, 5, "#c4dec0"); // shiny bald scalp highlight
  // Protruding goblin-like zombie ears
  pen.ellipse(cx - 18, cy + 3, 3, 5, cZomMid, ENEMY_INK);
  pen.ellipse(cx + 18, cy + 3, 3, 5, cZomMid, ENEMY_INK);

  // Deep furrowed forehead wrinkles & crimson battle scar
  pen.hSpan(cx - 9, cx + 9, cy - 9, cZomShade);
  pen.hSpan(cx - 7, cx + 7, cy - 6, cZomShade);
  pen.line(cx - 12, cy - 8, cx - 6, cy - 1, "#991b1b", 2);

  // HUGE MANIC GLOWING RED & TOXIC-GREEN ZOMBIE EYES with dark eye-bags!
  pen.ellipse(cx - 7, cy + 1, 6, 5, cZomDeep);
  pen.ellipse(cx + 8, cy + 1, 6, 5, cZomDeep);
  pen.box(cx - 11, cy - 3, 9, 7, "#ff0033", ENEMY_INK);
  pen.box(cx + 4, cy - 3, 9, 7, "#ff0033", ENEMY_INK);
  // Glowing radioactive toxic-green pupils
  const eyePulse = frame === 0 ? "#39ff14" : "#fef08a";
  pen.rect(cx - 7, cy - 1, 3, 3, eyePulse);
  pen.rect(cx + 8, cy - 1, 3, 3, eyePulse);
  pen.px(cx - 6, cy - 1, "#ffffff");
  pen.px(cx + 9, cy - 1, "#ffffff");
  // Heavy furious V-scowl eyebrows
  pen.line(cx - 13, cy - 5, cx - 2, cy - 2, ENEMY_INK, 2);
  pen.line(cx + 13, cy - 5, cx + 3, cy - 2, ENEMY_INK, 2);

  // Big bulbous pugnacious potato nose between eyes
  pen.ellipse(cx + 1, cy + 4, 5, 4, cZomShade, ENEMY_INK);
  pen.ellipse(cx + 1, cy + 3, 3, 2, cZomHi);
  pen.px(cx - 1, cy + 6, ENEMY_INK);
  pen.px(cx + 3, cy + 6, ENEMY_INK);

  // CAVERNOUS ROARING MOUTH ("ШОЙГУ! ГЕРАСИМОВ!") with Jagged Yellow Zombie Fangs!
  const mouthOpen = frame === 0 ? 8 : 10;
  pen.box(cx - 11, cy + 8, 23, mouthOpen, "#2b0505", ENEMY_INK);
  pen.rect(cx - 9, cy + 10, 19, mouthOpen - 3, "#450a0a");
  // Upper jagged yellowed fangs
  for (let tx = cx - 9; tx <= cx + 9; tx += 4) {
    pen.rect(tx, cy + 9, 2, 3, "#fef08a");
  }
  // Lower jagged fangs & roaring red tongue
  pen.ellipse(cx + 1, cy + 8 + mouthOpen - 3, 6, 2, "#e11d48");
  for (let tx = cx - 7; tx <= cx + 7; tx += 4) {
    pen.rect(tx, cy + 8 + mouthOpen - 3, 2, 2, "#fef08a");
  }

  pen.addOutline(ENEMY_INK);

  return {
    key: "prigozhin",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [
      { x: 45, y: 58 + bob, kind: "text", text: "ГДЕ БК?!", color: "#fef08a", outline: ENEMY_INK },
      { x: 15, y: 61 + bob, kind: "text", text: "БК", color: "#ffffff", outline: ENEMY_INK },
    ],
    headBounds: { x0: 24, y0: 6, x1: 66, y1: 42 },
  };
}

// ============================================================================
// 12. ENEMY MAJOR-GENERAL (`general` — 80x90 logical -> 160x180 physical)
// Big, rotund fat General matching the frontpage key art: oversized furazhka
// visor cap with crimson band & gold eagle, bulging jowls & screaming mouth,
// huge gold epaulets, Russian tricolor sleeve patch, chest packed with
// medals, red-striped general breeches, jackboots, and commanding megaphone!
// ============================================================================
export function buildGeneralGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 80;
  const H = 90;
  const pen = new GridPen(W, H);
  const bob = frame === 0 ? 0 : -2;
  const lOff = frame === 0 ? 0 : -2;
  const rOff = frame === 0 ? 0 : 2;
  const handLift = frame === 0 ? 0 : -4;
  const cx = 38;

  // 1. Wide General Riding Breeches with Crimson General Stripes & Tall Black Jackboots
  const legY = 64 + bob;
  // Left leg
  pen.box(21 + lOff, legY, 13, 13, "#263022", ENEMY_INK);
  pen.rect(22 + lOff, legY + 1, 3, 10, "#dc2626"); // crimson general stripe
  pen.rect(26 + lOff, legY + 1, 6, 10, "#384632");
  pen.box(19 + lOff, legY + 11, 15, 11, "#09090b", ENEMY_INK);
  pen.hSpan(22 + lOff, 29 + lOff, legY + 13, "#334155"); // boot shine
  // Right leg
  pen.box(41 + rOff, legY, 13, 13, "#263022", ENEMY_INK);
  pen.rect(49 + rOff, legY + 1, 3, 10, "#dc2626"); // crimson general stripe
  pen.rect(43 + rOff, legY + 1, 5, 10, "#384632");
  pen.box(41 + rOff, legY + 11, 15, 11, "#09090b", ENEMY_INK);
  pen.hSpan(44 + rOff, 51 + rOff, legY + 13, "#334155");

  // 2. Massive Rotund Fat Torso & Parade/Field Uniform Tunic
  pen.ellipse(cx, 52 + bob, 22, 16, "#2c3826", ENEMY_INK);
  pen.ellipse(cx, 50 + bob, 19, 13, "#3b4a33");
  pen.ellipse(cx + 2, 56 + bob, 15, 8, "#222c1d"); // heavy overhanging belly shade

  // Crimson red down-center coat piping & straining brass buttons
  pen.rect(cx - 1, 36 + bob, 3, 23, "#dc2626");
  for (let by = 40; by <= 56; by += 4) {
    pen.px(cx, by + bob, "#facc15");
    pen.px(cx + 1, by + bob, "#fef08a");
  }

  // Heavy leather officer belt squeezing wide girth + big gold brass buckle
  pen.box(18, 58 + bob, 40, 5, "#18181b", ENEMY_INK);
  pen.box(cx - 4, 57 + bob, 9, 7, "#eab308", ENEMY_INK);
  pen.rect(cx - 2, 59 + bob, 5, 3, "#fef08a");

  // Huge Gold General Epaulets on broad shoulders
  pen.box(13, 35 + bob, 12, 6, "#b91c1c", ENEMY_INK);
  pen.rect(14, 36 + bob, 10, 4, "#facc15");
  pen.hSpan(14, 23, 36 + bob, "#fef08a");
  pen.px(16, 38 + bob, "#ffffff");
  pen.px(20, 38 + bob, "#ffffff");

  pen.box(51, 35 + bob, 12, 6, "#b91c1c", ENEMY_INK);
  pen.rect(52, 36 + bob, 10, 4, "#facc15");
  pen.hSpan(52, 61, 36 + bob, "#fef08a");
  pen.px(55, 38 + bob, "#ffffff");
  pen.px(59, 38 + bob, "#ffffff");

  // Rear/Left Arm reaching back/down with prominent Russian Tricolor Sleeve Patch
  pen.ellipse(12, 50 + bob, 6, 10, "#2c3826", ENEMY_INK);
  pen.rect(8, 42 + bob, 8, 2, "#ffffff");
  pen.rect(8, 44 + bob, 8, 2, "#2563eb");
  pen.rect(8, 46 + bob, 8, 2, "#dc2626");
  pen.box(8, 55 + bob, 7, 3, "#dc2626", ENEMY_INK); // red cuff
  pen.ellipse(11, 60 + bob, 4, 3, "#e09b77", ENEMY_INK); // plump fist

  // Chest Packed with Glinting Ribbon Bars & Shiny Gold/Red Medals (jiggle on frame 1!)
  const mJiggle = frame === 0 ? 0 : 1;
  const medalCols = ["#ef4444", "#38bdf8", "#ff7300", "#facc15", "#e11d48", "#22c55e"];
  // Left pectoral cluster
  for (let i = 0; i < 4; i++) {
    const mx = 22 + i * 3;
    const my = 42 + bob + (i % 2) * mJiggle;
    pen.rect(mx, my, 2, 3, medalCols[i % medalCols.length]!);
    pen.rect(mx, my + 3, 2, 2, "#facc15");
    pen.px(mx, my + 3, "#fef08a");
  }
  pen.box(23, 49 + bob + mJiggle, 5, 5, "#f59e0b", ENEMY_INK);
  pen.px(25, 51 + bob + mJiggle, "#fef08a");
  pen.box(29, 48 + bob - mJiggle, 5, 5, "#dc2626", ENEMY_INK);
  pen.px(31, 50 + bob - mJiggle, "#fef08a");

  // Right pectoral cluster
  for (let i = 0; i < 4; i++) {
    const mx = 43 + i * 3;
    const my = 42 + bob + ((i + 1) % 2) * mJiggle;
    pen.rect(mx, my, 2, 3, medalCols[(i + 2) % medalCols.length]!);
    pen.rect(mx, my + 3, 2, 2, "#facc15");
    pen.px(mx + 1, my + 3, "#fef08a");
  }
  pen.box(44, 49 + bob - mJiggle, 5, 5, "#facc15", ENEMY_INK);
  pen.px(46, 51 + bob - mJiggle, "#ffffff");
  pen.box(50, 48 + bob + mJiggle, 5, 5, "#38bdf8", ENEMY_INK);
  pen.px(52, 50 + bob + mJiggle, "#fef08a");

  // 3. Forward/Right Arm Raised Barking Orders with Gold-Tipped Command Megaphone!
  const armY = 45 + bob + Math.round(handLift * 0.5);
  pen.ellipse(58, armY + 2, 5, 7, "#3b4a33", ENEMY_INK);
  pen.box(57, armY - 4, 7, 3, "#dc2626", ENEMY_INK); // red sleeve cuff
  pen.ellipse(62, armY - 7, 4, 4, "#e09b77", ENEMY_INK); // waving hand
  pen.box(62, armY - 14, 5, 7, "#475569", ENEMY_INK);
  pen.triangle(65, armY - 12, 74, armY - 18, 74, armY - 5, "#dc2626");
  pen.line(74, armY - 18, 74, armY - 5, "#facc15", 1);
  if (frame === 1) {
    pen.line(76, armY - 17, 78, armY - 19, "#fef08a", 1);
    pen.line(76, armY - 6, 78, armY - 4, "#fef08a", 1);
  }

  // 4. BIG FAT CARICATURE GENERAL HEAD, DOUBLE CHIN & SCREAMING MOUTH
  const hx = 40;
  const hy = 24 + bob;
  // Red parade collar tabs
  pen.box(hx - 11, hy + 11, 22, 5, "#dc2626", ENEMY_INK);
  pen.px(hx - 8, hy + 13, "#facc15");
  pen.px(hx + 8, hy + 13, "#facc15");

  // Huge round face & drooping double-chin jowls
  pen.ellipse(hx, hy + 3, 15, 11, "#e09b77", ENEMY_INK);
  pen.ellipse(hx, hy - 1, 13, 8, "#f4b896");
  pen.ellipse(hx - 2, hy + 9, 12, 4, "#c47654"); // thick hanging double chin!
  pen.ellipse(hx - 14, hy + 2, 3, 4, "#e09b77", ENEMY_INK); // rear ear

  // Both Bugged-Out Panicked White Eyes & Furious Eyebrows cleanly visible below cap visor!
  pen.box(hx - 9, hy - 6, 7, 6, "#ffffff", ENEMY_INK);
  pen.box(hx + 3, hy - 6, 7, 6, "#ffffff", ENEMY_INK);
  pen.rect(hx - 6, hy - 4, 2, 2, ENEMY_INK);
  pen.rect(hx + 6, hy - 4, 2, 2, ENEMY_INK);
  pen.line(hx - 10, hy - 7, hx - 2, hy - 5, ENEMY_INK, 1);
  pen.line(hx + 10, hy - 7, hx + 3, hy - 5, ENEMY_INK, 1);

  // Flushed bulbous boozy nose tucked neatly between lower eyes & mouth
  pen.ellipse(hx + 1, hy + 1, 3, 2, "#ef4444", ENEMY_INK);
  pen.px(hx + 2, hy, "#fca5a5");

  // Giant screaming mouth with visible teeth & red tongue
  const mouthH = frame === 0 ? 7 : 8;
  pen.box(hx - 7, hy + 3, 16, mouthH, "#3b0712", ENEMY_INK);
  pen.hSpan(hx - 5, hx + 7, hy + 4, "#ffffff"); // upper teeth
  pen.ellipse(hx + 1, hy + 3 + mouthH - 2, 5, 2, "#fb7185"); // tongue
  pen.hSpan(hx - 4, hx + 6, hy + 3 + mouthH - 2, "#f8fafc"); // lower teeth

  // 5. OVERSIZED SOVIET/RUSSIAN PEAKED GENERAL'S CAP (FURAZHKA) — shifted up 1px so visor frames eyes!
  for (let row = 0; row < 9; row++) {
    const spread = Math.round((8 - row) * 0.55);
    const y = 2 + bob + row;
    pen.hSpan(hx - 15 - spread, hx + 15 + spread, y, row < 3 ? "#536647" : "#3b4a33");
  }
  pen.box(hx - 15, 10 + bob, 30, 4, "#dc2626", ENEMY_INK);
  pen.box(hx - 3, 5 + bob, 7, 7, "#facc15", ENEMY_INK);
  pen.rect(hx - 1, 7 + bob, 3, 3, "#fef08a");
  pen.px(hx - 4, 7 + bob, "#facc15");
  pen.px(hx + 4, 7 + bob, "#facc15");
  for (let x = hx - 13; x <= hx + 13; x += 2) {
    pen.px(x, 13 + bob, x % 4 === 0 ? "#fef08a" : "#ca8a04");
  }
  pen.box(hx - 11, 14 + bob, 29, 3, "#09090b", ENEMY_INK);
  pen.hSpan(hx - 6, hx + 14, 15 + bob, "#475569");

  pen.addOutline(ENEMY_INK);

  return {
    key: "general",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [{ x: 12, y: 52 + bob, kind: "z", size: "sm", color: "#ffffff", outline: ENEMY_INK }],
    headBounds: { x0: 22, y0: 2, x1: 59, y1: 37 },
  };
}

// ============================================================================
// 13. COLOSSAL PUTIN BATTLE ROBOT MECH (`mech` — 140x152 logical -> 280x304 physical)
// Towering armored Kremlin titan piloted from a crystal glass dome by a giant
// caricature Putin head, sporting golden onion-dome shoulder missile/mini-nuke
// silos, golden double-headed eagle chestplate, Chernobyl reactor core, Cheget
// Big-Red-Button nuclear briefcase arm, and a 6-barrel rotary Vulcan Gatling!
// ============================================================================
export function buildMechGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 140;
  const H = 152;
  const pen = new GridPen(W, H);
  const bob = frame === 0 ? 0 : -2;
  const lStep = frame === 0 ? -3 : 3;
  const rStep = frame === 0 ? 3 : -3;
  const cx = 70;

  // 1. Heavy Bipedal Hydraulic Legs & Steel Stomper Feet
  const legTop = 102 + bob;
  // Left leg
  pen.box(34 + lStep, legTop, 23, 18, "#334155", ENEMY_INK);
  // Chrome hydraulic piston rod on left thigh
  pen.rect(37 + lStep, legTop + 2, 5, 14, "#94a3b8");
  pen.rect(38 + lStep, legTop + 2, 2, 14, "#e2e8f0");
  pen.box(31 + lStep, legTop + 16, 27, 17, "#2f3e2b", ENEMY_INK);
  pen.rect(33 + lStep, legTop + 18, 23, 4, "#43563c");
  // Crimson-and-gold Soviet Star knee guard
  pen.box(38 + lStep, legTop + 12, 12, 9, "#991b1b", ENEMY_INK);
  pen.rect(40 + lStep, legTop + 14, 8, 5, "#dc2626");
  pen.px(44 + lStep, legTop + 14, "#facc15");
  pen.hSpan(42 + lStep, 46 + lStep, legTop + 16, "#facc15");
  pen.px(43 + lStep, legTop + 17, "#facc15");
  pen.px(45 + lStep, legTop + 17, "#facc15");
  // Left stomper foot with toe claws & hazard bumper
  pen.box(25 + lStep, legTop + 32, 35, 13, "#1e293b", ENEMY_INK);
  pen.hSpan(27 + lStep, 57 + lStep, legTop + 34, "#475569");
  pen.hSpan(27 + lStep, 57 + lStep, legTop + 36, "#334155");
  pen.rect(28 + lStep, legTop + 38, 8, 3, "#eab308");
  pen.rect(48 + lStep, legTop + 38, 8, 3, "#eab308");
  pen.box(26 + lStep, legTop + 42, 8, 5, "#94a3b8", ENEMY_INK);
  pen.box(40 + lStep, legTop + 42, 7, 5, "#64748b", ENEMY_INK);
  pen.box(51 + lStep, legTop + 42, 8, 5, "#94a3b8", ENEMY_INK);

  // Right leg
  pen.box(83 + rStep, legTop, 23, 18, "#334155", ENEMY_INK);
  pen.rect(98 + rStep, legTop + 2, 5, 14, "#94a3b8");
  pen.rect(100 + rStep, legTop + 2, 2, 14, "#e2e8f0");
  pen.box(82 + rStep, legTop + 16, 27, 17, "#2f3e2b", ENEMY_INK);
  pen.rect(84 + rStep, legTop + 18, 23, 4, "#43563c");
  // Crimson-and-gold Soviet Star knee guard
  pen.box(90 + rStep, legTop + 12, 12, 9, "#991b1b", ENEMY_INK);
  pen.rect(92 + rStep, legTop + 14, 8, 5, "#dc2626");
  pen.px(96 + rStep, legTop + 14, "#facc15");
  pen.hSpan(94 + rStep, 98 + rStep, legTop + 16, "#facc15");
  pen.px(95 + rStep, legTop + 17, "#facc15");
  pen.px(97 + rStep, legTop + 17, "#facc15");
  // Right stomper foot
  pen.box(80 + rStep, legTop + 32, 35, 13, "#1e293b", ENEMY_INK);
  pen.hSpan(82 + rStep, 112 + rStep, legTop + 34, "#475569");
  pen.hSpan(82 + rStep, 112 + rStep, legTop + 36, "#334155");
  pen.rect(83 + rStep, legTop + 38, 8, 3, "#eab308");
  pen.rect(103 + rStep, legTop + 38, 8, 3, "#eab308");
  pen.box(81 + rStep, legTop + 42, 8, 5, "#94a3b8", ENEMY_INK);
  pen.box(94 + rStep, legTop + 42, 7, 5, "#64748b", ENEMY_INK);
  pen.box(106 + rStep, legTop + 42, 8, 5, "#94a3b8", ENEMY_INK);

  // Pelvis Waist Actuator, Hazard Stripes & Black Judo Belt Buckle!
  pen.box(39, 93 + bob, 62, 12, "#1e293b", ENEMY_INK);
  for (let hx = 42; hx <= 94; hx += 7) {
    pen.rect(hx, 95 + bob, 4, 7, "#eab308");
  }
  // Black Judo Belt knot in center pelvis
  pen.box(cx - 10, 94 + bob, 20, 10, "#111827", ENEMY_INK);
  pen.box(cx - 4, 96 + bob, 8, 6, "#facc15", ENEMY_INK);
  pen.rect(cx - 2, 97 + bob, 4, 4, "#991b1b");

  // 2. Massive Armored Torso Chassis, Kremlin Eagle Crest & Chernobyl Reactor Core
  pen.box(33, 53 + bob, 74, 42, "#2c3927", ENEMY_INK);
  pen.rect(35, 55 + bob, 70, 36, "#3b4d34");
  pen.hSpan(35, 104, 55 + bob, "#637a58");
  pen.hSpan(35, 104, 56 + bob, "#526947");

  // Heavy beveled reactive ERA chest side plates, rivets & glowing cooling vents
  pen.box(35, 57 + bob, 17, 29, "#334155", ENEMY_INK);
  pen.rect(37, 59 + bob, 13, 25, "#475569");
  pen.px(38, 60 + bob, "#cbd5e1");
  pen.px(48, 60 + bob, "#cbd5e1");
  pen.px(38, 82 + bob, "#cbd5e1");
  pen.px(48, 82 + bob, "#cbd5e1");
  // Left cooling vents glowing radioactive lime/amber
  for (let vy = 71; vy <= 79; vy += 3) {
    pen.rect(38, vy + bob, 10, 2, frame === 0 ? "#84cc16" : "#facc15");
  }

  pen.box(88, 57 + bob, 17, 29, "#334155", ENEMY_INK);
  pen.rect(90, 59 + bob, 13, 25, "#475569");
  pen.px(91, 60 + bob, "#cbd5e1");
  pen.px(101, 60 + bob, "#cbd5e1");
  pen.px(91, 82 + bob, "#cbd5e1");
  pen.px(101, 82 + bob, "#cbd5e1");
  // Right cooling vents
  for (let vy = 71; vy <= 79; vy += 3) {
    pen.rect(92, vy + bob, 10, 2, frame === 0 ? "#facc15" : "#84cc16");
  }

  // Golden Double-Headed Kremlin Eagle Relief above reactor core
  pen.hSpan(cx - 14, cx + 14, 59 + bob, "#ca8a04");
  pen.hSpan(cx - 12, cx + 12, 60 + bob, "#facc15");
  pen.hSpan(cx - 9, cx + 9, 61 + bob, "#facc15");
  pen.hSpan(cx - 5, cx + 5, 62 + bob, "#eab308");
  pen.rect(cx - 6, 57 + bob, 3, 2, "#facc15"); // left eagle head/crown
  pen.rect(cx + 4, 57 + bob, 3, 2, "#facc15"); // right eagle head/crown
  pen.px(cx, 56 + bob, "#fef08a"); // central crown jewel
  pen.px(cx - 13, 58 + bob, "#fef08a");
  pen.px(cx + 13, 58 + bob, "#fef08a");

  // St. George ribbon trim along lower torso
  pen.stGeorge(36, 88 + bob, 68, 4);

  // Pulsing Chernobyl-Green / Molten-Orange Nuclear Reactor Core in Center Chest
  pen.ellipse(cx, 75 + bob, 12, 10, "#18181b", ENEMY_INK);
  pen.ellipse(cx, 75 + bob, 10, 8, "#334155");
  // 4 containment clamp bolts
  pen.rect(cx - 11, 74 + bob, 3, 3, "#94a3b8");
  pen.rect(cx + 9, 74 + bob, 3, 3, "#94a3b8");
  pen.rect(cx - 1, 65 + bob, 3, 3, "#94a3b8");
  pen.rect(cx - 1, 83 + bob, 3, 3, "#94a3b8");
  // Molten radioactive core glow
  pen.ellipse(cx, 75 + bob, 8, 6, frame === 0 ? "#15803d" : "#dc2626");
  pen.ellipse(
    cx,
    75 + bob,
    frame === 0 ? 6 : 7,
    frame === 0 ? 4 : 5,
    frame === 0 ? "#84cc16" : "#ff5400",
  );
  pen.ellipse(cx, 75 + bob, 3, 3, frame === 0 ? "#ecfccb" : "#fef08a");
  pen.px(cx, 75 + bob, "#ffffff");

  // 3. Twin Rear Exhaust Stacks + Dual Kremlin Onion-Dome Shoulder Silo Pods!
  // Rear twin belching smokestacks
  pen.box(29, 14 + bob, 7, 19, "#334155", ENEMY_INK);
  pen.rect(31, 16 + bob, 3, 15, "#64748b");
  pen.box(104, 14 + bob, 7, 19, "#334155", ENEMY_INK);
  pen.rect(106, 16 + bob, 3, 15, "#64748b");
  if (frame === 1) {
    pen.ellipse(32, 9 + bob, 4, 4, "#94a3b8");
    pen.ellipse(30, 5 + bob, 3, 2, "#cbd5e1");
    pen.ellipse(107, 9 + bob, 4, 4, "#94a3b8");
    pen.ellipse(109, 5 + bob, 3, 2, "#cbd5e1");
  } else {
    pen.ellipse(33, 11 + bob, 3, 2, "#64748b");
    pen.ellipse(106, 11 + bob, 3, 2, "#64748b");
  }

  // Left Shoulder MINI-NUKE Silo Pod + Golden Kremlin Onion-Dome Spire
  // Golden Kremlin Onion Dome on left shoulder
  pen.ellipse(20, 26 + bob, 7, 6, "#ca8a04", ENEMY_INK);
  pen.ellipse(20, 25 + bob, 5, 5, "#facc15");
  pen.rect(19, 17 + bob, 3, 6, "#eab308");
  pen.px(20, 14 + bob, "#ef4444"); // crimson Kremlin star tip
  pen.hSpan(19, 21, 15 + bob, "#dc2626");
  pen.px(18, 24 + bob, "#fef08a"); // dome glint
  // Armored silo box
  pen.box(6, 31 + bob, 30, 25, "#293425", ENEMY_INK);
  pen.box(8, 33 + bob, 26, 21, "#334155", ENEMY_INK);
  pen.hSpan(9, 32, 34 + bob, "#64748b");
  // 3 Yellow-and-Black Radioactive Mini-Nuke Warheads peeking out!
  for (let col = 0; col < 3; col++) {
    const nx = 10 + col * 8;
    const ny = 42 + bob;
    pen.box(nx, ny, 7, 10, "#18181b", null);
    pen.rect(nx + 1, ny + 1, 5, 8, "#facc15");
    pen.rect(nx + 1, ny + 4, 5, 2, "#18181b"); // black hazard band
    pen.rect(nx + 2, ny + 1, 3, 2, frame === 0 ? "#84cc16" : "#fef08a"); // glowing nuclear tip
  }

  // Right Shoulder SARMAT ICBM Rocket Pod + Golden Kremlin Onion-Dome Spire
  pen.ellipse(120, 26 + bob, 7, 6, "#ca8a04", ENEMY_INK);
  pen.ellipse(120, 25 + bob, 5, 5, "#facc15");
  pen.rect(119, 17 + bob, 3, 6, "#eab308");
  pen.px(120, 14 + bob, "#ef4444");
  pen.hSpan(119, 121, 15 + bob, "#dc2626");
  pen.px(118, 24 + bob, "#fef08a");
  // Armored rocket pod
  pen.box(104, 31 + bob, 30, 25, "#293425", ENEMY_INK);
  pen.box(106, 33 + bob, 26, 21, "#334155", ENEMY_INK);
  pen.hSpan(107, 130, 34 + bob, "#64748b");
  // 2x3 Red-and-Gold SARMAT rocket grid
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const rx = 109 + col * 7;
      const ry = 37 + row * 8 + bob;
      pen.box(rx - 1, ry - 1, 6, 6, "#18181b", null);
      pen.rect(rx, ry, 4, 4, "#dc2626");
      pen.rect(rx + 1, ry + 1, 2, 2, frame === 0 ? "#fef08a" : "#ff9e00");
    }
  }

  // 4. Arm Weapons — Left CHEGET NUCLEAR BRIEFCASE + Twin Plasma Barrels
  // Left armored shoulder & arm mount
  pen.box(15, 57 + bob, 19, 26, "#334155", ENEMY_INK);
  pen.rect(17, 59 + bob, 15, 22, "#475569");
  // Open Cheget Nuclear Briefcase mounted on left forearm!
  pen.box(5, 60 + bob, 20, 23, "#18181b", ENEMY_INK);
  pen.rect(7, 62 + bob, 16, 19, "#27272a");
  // Briefcase chrome trim & miniature radar display
  pen.hSpan(7, 22, 62 + bob, "#94a3b8");
  pen.rect(9, 64 + bob, 12, 5, "#052e16");
  pen.hSpan(10, 19, 66 + bob, frame === 0 ? "#22c55e" : "#84cc16");
  pen.px(14, 65 + bob, "#fef08a");
  // BIG PULSING RED NUCLEAR LAUNCH BUTTON!
  pen.box(9, 71 + bob, 12, 9, "#7f1d1d", ENEMY_INK);
  pen.ellipse(15, 75 + bob, 4, 3, frame === 0 ? "#dc2626" : "#ef4444");
  pen.px(14, 74 + bob, frame === 0 ? "#fca5a5" : "#fef08a");
  // Twin underslung plasma/flare barrels pointing left
  pen.box(1, 70 + bob, 6, 4, "#1e293b", ENEMY_INK);
  pen.box(1, 77 + bob, 6, 4, "#1e293b", ENEMY_INK);
  pen.px(1, 71 + bob, frame === 1 ? "#84cc16" : "#94a3b8");
  pen.px(1, 78 + bob, frame === 0 ? "#ff7300" : "#94a3b8");

  // Right Arm — Colossal 6-Barrel Rotary Vulcan Gatling Cannon + Linked Brass Ammo Belt!
  pen.box(106, 57 + bob, 15, 26, "#334155", ENEMY_INK);
  pen.rect(108, 59 + bob, 11, 22, "#64748b");
  pen.hSpan(108, 118, 60 + bob, "#94a3b8");
  // Linked brass 20mm Vulcan ammo belt looping from waist hopper
  for (let ay = 80; ay <= 94; ay += 3) {
    const bx = ay > 86 ? 99 : 103;
    pen.box(bx, ay + bob, 10, 3, "#eab308", ENEMY_INK);
    pen.px(bx + 3, ay + 1 + bob, "#fef08a");
    pen.px(bx + 6, ay + 1 + bob, "#fef08a");
  }
  // Colossal spinning multi-barrel Vulcan Gatling cluster pointing right
  const bShift = frame === 0 ? 0 : 1;
  pen.box(116, 61 + bob, 21, 18, "#1e293b", ENEMY_INK);
  pen.rect(117, 62 + bShift + bob, 19, 3, frame === 0 ? "#94a3b8" : "#cbd5e1");
  pen.rect(117, 66 + bob, 20, 3, frame === 1 ? "#fb923c" : "#64748b");
  pen.rect(117, 70 + bob, 20, 3, frame === 0 ? "#cbd5e1" : "#f97316");
  pen.rect(117, 74 + (1 - bShift) + bob, 19, 3, frame === 0 ? "#64748b" : "#94a3b8");
  // Twin perforated barrel clamp collars
  pen.rect(123, 61 + bob, 3, 18, "#475569");
  pen.rect(131, 61 + bob, 3, 18, "#475569");
  pen.px(124, 65 + bob, "#18181b");
  pen.px(124, 73 + bob, "#18181b");
  // Muzzle heat & spin flash
  if (frame === 1) {
    pen.rect(137, 65 + bob, 2, 3, "#ff5400");
    pen.rect(137, 68 + bob, 3, 4, "#fef08a");
    pen.rect(137, 72 + bob, 2, 3, "#ff5400");
  }

  // 5. Armored Glass Kremlin Cockpit Canopy & Giant Caricature Putin Head!
  const hx = cx;
  const hy = 31 + bob;
  // Armored Kremlin-red battlement base collar around cockpit
  pen.box(44, 46 + bob, 52, 9, "#7f1d1d", ENEMY_INK);
  pen.rect(46, 48 + bob, 48, 5, "#991b1b");
  for (let bx = 48; bx <= 88; bx += 8) {
    pen.rect(bx, 46 + bob, 4, 3, "#facc15"); // gold Kremlin merlon studs
  }

  // Armored glass dome backdrop
  pen.ellipse(hx, hy + 1, 25, 22, "#0e7490", ENEMY_INK);
  pen.ellipse(hx, hy, 23, 20, "#0c4a6e");
  pen.ellipse(hx, hy - 2, 20, 17, "#155e75");

  // Presidential Dark Suit Collar & Bold Crimson Kremlin Necktie inside dome
  pen.box(hx - 14, hy + 13, 28, 7, "#0f172a", ENEMY_INK);
  pen.rect(hx - 6, hy + 13, 12, 6, "#f8fafc");
  pen.rect(hx - 2, hy + 13, 4, 7, "#dc2626");
  pen.px(hx - 1, hy + 14, "#fca5a5");

  // HUGE BALD CARICATURE PUTIN HEAD inside glass dome
  pen.ellipse(hx, hy - 1, 17, 15, "#d9926a", ENEMY_INK);
  pen.ellipse(hx, hy - 3, 15, 13, "#eca983");
  pen.ellipse(hx, hy - 5, 13, 9, "#f6c4a2");
  // Gleaming high shiny bald forehead dome highlight
  pen.ellipse(hx - 3, hy - 10, 8, 4, "#fee2cf");
  pen.ellipse(hx - 4, hy - 11, 4, 2, "#fff5eb");
  // Receding grey-blonde hair tufts at temples
  pen.rect(hx - 17, hy - 5, 4, 6, "#94a3b8");
  pen.rect(hx + 13, hy - 5, 4, 6, "#94a3b8");
  // Ears
  pen.ellipse(hx - 17, hy + 1, 3, 5, "#d9926a", ENEMY_INK);
  pen.ellipse(hx + 17, hy + 1, 3, 5, "#d9926a", ENEMY_INK);
  pen.px(hx - 17, hy + 1, "#b46b45");
  pen.px(hx + 17, hy + 1, "#b46b45");

  // Deep furrowed angry brow wrinkles
  pen.hSpan(hx - 9, hx + 9, hy - 7, "#c27d57");
  pen.hSpan(hx - 6, hx + 6, hy - 9, "#d48d66");
  pen.line(hx - 11, hy - 5, hx - 2, hy - 2, ENEMY_INK, 2);
  pen.line(hx + 11, hy - 5, hx + 2, hy - 2, ENEMY_INK, 2);

  // Piercing narrowed glaring icy-blue eyes with white highlight glints
  pen.box(hx - 11, hy - 2, 8, 5, "#ffffff", ENEMY_INK);
  pen.box(hx + 3, hy - 2, 8, 5, "#ffffff", ENEMY_INK);
  pen.rect(hx - 8, hy - 1, 3, 3, "#0284c7");
  pen.rect(hx + 5, hy - 1, 3, 3, "#0284c7");
  pen.px(hx - 7, hy, ENEMY_INK);
  pen.px(hx + 6, hy, ENEMY_INK);
  pen.px(hx - 8, hy - 1, "#e0f2fe");
  pen.px(hx + 5, hy - 1, "#e0f2fe");

  // Sharp angular nose & stern cheek lines
  pen.rect(hx - 1, hy + 1, 3, 5, "#cf8660");
  pen.px(hx, hy + 2, "#fee2cf");
  pen.px(hx - 9, hy + 5, "#c27d57");
  pen.px(hx + 9, hy + 5, "#c27d57");

  // Animated Mouth: Frame 0 tight angry scowl, Frame 1 furious roaring snarl!
  if (frame === 0) {
    pen.hSpan(hx - 6, hx + 6, hy + 8, "#883424");
    pen.hSpan(hx - 4, hx + 4, hy + 9, "#601f14");
  } else {
    pen.box(hx - 7, hy + 7, 14, 5, "#450a0a", ENEMY_INK);
    pen.hSpan(hx - 5, hx + 5, hy + 8, "#f8fafc"); // bared teeth!
    pen.hSpan(hx - 4, hx + 4, hy + 10, "#ef4444"); // tongue
  }

  // Pilot comms mic boom sweeping from right ear
  pen.line(hx + 16, hy + 4, hx + 6, hy + 10, "#1e293b", 1);
  pen.rect(hx + 4, hy + 9, 3, 2, "#94a3b8");

  // Armored glass dome specular reflection arcs
  pen.line(hx - 19, hy - 13, hx - 11, hy - 18, "#67e8f9", 2);
  pen.line(hx - 17, hy - 14, hx - 12, hy - 17, "#e0f2fe", 1);
  pen.line(hx + 12, hy - 17, hx + 19, hy - 11, "#67e8f9", 1);

  pen.addOutline(ENEMY_INK);

  return {
    key: "mech",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [
      { x: 43, y: 63 + bob, kind: "z", size: "md", color: "#ffffff", outline: ENEMY_INK },
      { x: 21, y: 37 + bob, kind: "text", text: "MK-Z", color: "#fef08a", outline: ENEMY_INK },
    ],
    headBounds: { x0: 45, y0: 9, x1: 95, y1: 54 },
  };
}

// ============================================================================
// STENCIL STAMPING, MIRRORING & <50% HP BATTLE-DAMAGED COMPOSITOR
// ============================================================================

function stampZOnGrid(
  pixels: string[][],
  cx: number,
  cy: number,
  size: "xs" | "sm" | "md" | "lg",
  color: string,
  outline: string | null,
) {
  const map =
    size === "xs"
      ? ["111", "010", "111"]
      : size === "sm"
        ? ["1111", "0010", "0100", "1111"]
        : size === "md"
          ? ["11111", "00010", "00100", "01000", "11111"]
          : ["1111111", "1111111", "0000110", "0001100", "0011000", "1111111", "1111111"];
  const h = map.length;
  const w = map[0]!.length;
  const ox = Math.round(cx - w / 2);
  const oy = Math.round(cy - h / 2);
  const gh = pixels.length;
  const gw = pixels[0]!.length;

  const setSafe = (x: number, y: number, col: string) => {
    if (x >= 0 && x < gw && y >= 0 && y < gh) {
      pixels[y]![x] = col;
    }
  };

  if (outline) {
    for (let r = 0; r < h; r++) {
      for (let c = 0; c < w; c++) {
        if (map[r]![c] === "1") {
          setSafe(ox + c - 1, oy + r, outline);
          setSafe(ox + c + 1, oy + r, outline);
          setSafe(ox + c, oy + r - 1, outline);
          setSafe(ox + c, oy + r + 1, outline);
        }
      }
    }
  }
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      if (map[r]![c] === "1") {
        setSafe(ox + c, oy + r, color);
      }
    }
  }
}

function stampTextOnGrid(
  pixels: string[][],
  text: string,
  cx: number,
  topY: number,
  color: string,
  outline: string | null,
) {
  const chars = [...text.toUpperCase()];
  let totalW = 0;
  for (const ch of chars) {
    const g = BITMAP_GLYPHS[ch];
    if (!g) continue;
    totalW += g[0]!.length + 1;
  }
  if (totalW > 0) totalW -= 1;
  let curX = Math.round(cx - totalW / 2);
  const iy = Math.round(topY);
  const gh = pixels.length;
  const gw = pixels[0]!.length;

  const setSafe = (x: number, y: number, col: string) => {
    if (x >= 0 && x < gw && y >= 0 && y < gh) {
      pixels[y]![x] = col;
    }
  };

  if (outline) {
    for (const ch of chars) {
      const g = BITMAP_GLYPHS[ch];
      if (!g) continue;
      for (let row = 0; row < g.length; row++) {
        const line = g[row]!;
        for (let col = 0; col < line.length; col++) {
          if (line[col] === "1") {
            setSafe(curX + col - 1, iy + row, outline);
            setSafe(curX + col + 1, iy + row, outline);
            setSafe(curX + col, iy + row - 1, outline);
            setSafe(curX + col, iy + row + 1, outline);
          }
        }
      }
      curX += g[0]!.length + 1;
    }
    curX = Math.round(cx - totalW / 2);
  }

  for (const ch of chars) {
    const g = BITMAP_GLYPHS[ch];
    if (!g) continue;
    for (let row = 0; row < g.length; row++) {
      const line = g[row]!;
      for (let col = 0; col < line.length; col++) {
        if (line[col] === "1") {
          setSafe(curX + col, iy + row, color);
        }
      }
    }
    curX += g[0]!.length + 1;
  }
}

// ============================================================================
// 14. RUSSIAN BEAR RIDER (`bear` — 78x74 logical -> 156x148 physical)
//     Inspired directly by the main page hero illustration:
//     A wild-eyed shaggy brown grizzly bear wearing a dark Soviet Ushanka fur
//     hat with a gold-rimmed Red Star badge, roaring jaws, white fangs, and a
//     lolling red tongue, ridden by a screaming Mobik in an SSh-68 "Z" helmet
//     and Russian tricolor sleeve patch waving one arm in the air!
// ============================================================================
export function buildBearGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 78;
  const H = 74;
  const pen = new GridPen(W, H);
  const bounce = frame === 0 ? 0 : -2;
  const stride = frame === 0 ? 0 : 1;

  // Bear fur palette (rich warm grizzly browns matching the title screen artwork)
  const cFurDark = "#4a2208";
  const cFurMid = "#7c3a12";
  const cFurHi = "#a65421";
  const cFurTan = "#d48c54";

  // 1. Far-Side Bear Legs (behind torso, alternating 2-frame gallop stride)
  if (frame === 0) {
    // Far hind leg extended back
    pen.box(10, 49, 9, 15, cFurDark, ENEMY_INK);
    pen.box(9, 61, 11, 5, "#2b1304", ENEMY_INK);
    pen.px(20, 64, "#e2e8f0"); // claws
    // Far front leg reaching forward
    pen.box(47, 48, 9, 16, cFurDark, ENEMY_INK);
    pen.box(47, 61, 11, 5, "#2b1304", ENEMY_INK);
    pen.px(58, 64, "#e2e8f0");
  } else {
    // Gathered mid-gallop leap
    pen.box(18, 48, 9, 14, cFurDark, ENEMY_INK);
    pen.box(17, 59, 11, 5, "#2b1304", ENEMY_INK);
    pen.px(28, 62, "#e2e8f0");
    pen.box(41, 49, 9, 14, cFurDark, ENEMY_INK);
    pen.box(41, 60, 11, 5, "#2b1304", ENEMY_INK);
    pen.px(52, 63, "#e2e8f0");
  }

  // 2. Screaming Mobik Rider's Far Arm Waving Frantically in the Air (top-left, like the banner!)
  const waveY = frame === 0 ? 11 : 8;
  pen.line(22, 27 + bounce, 12, waveY + 4, "#3a4d2c", 4);
  pen.line(22, 27 + bounce, 12, waveY + 4, "#536b3f", 2);
  // Wide-splayed cartoon hand waving in panic
  pen.ellipse(10, waveY + 2, 3, 3, "#fbc599", ENEMY_INK);
  pen.px(8, waveY - 1, "#fbc599");
  pen.px(10, waveY - 2, "#fbc599");
  pen.px(12, waveY - 1, "#fbc599");

  // 3. Massive Shaggy Grizzly Bear Torso, Humped Shoulders & Stubby Tail
  const by = 43 + bounce;
  // Stubby round bear tail
  pen.ellipse(10, by - 2, 4, 4, cFurMid, ENEMY_INK);
  pen.px(9, by - 3, cFurHi);
  // Main barrel body & powerful shoulder hump
  pen.ellipse(31, by, 21, 13, cFurMid, ENEMY_INK);
  pen.ellipse(39, by - 3, 14, 11, cFurMid, ENEMY_INK);
  pen.dither(15, by - 8, 34, 15, cFurHi, cFurMid);
  // Shaggy fur tufts along back and belly
  for (let tx = 14; tx <= 46; tx += 5) {
    pen.triangle(tx, by + 10, tx + 2, by + 14, tx + 4, by + 10, cFurDark);
    pen.px(tx + 1, by - 11, cFurHi);
  }
  // Crimson Soviet saddle blanket & St. George trim under the rider
  pen.box(20, by - 12, 17, 11, "#991b1b", ENEMY_INK);
  pen.rect(21, by - 11, 15, 8, "#dc2626");
  pen.hSpan(21, 35, by - 3, "#facc15"); // gold saddle fringe
  pen.stGeorge(22, by - 6, 13, 2);

  // 4. Screaming Caricature Mobik Rider Mounted on the Bear's Back!
  const rx = 28;
  const ry = 28 + bounce;
  // Rider leg straddling the bear's flank in olive pants & scuffed black combat boot
  pen.box(24, by - 4, 8, 12, "#2e3d23", ENEMY_INK);
  pen.rect(25, by - 3, 5, 9, "#3f5430");
  pen.box(23, by + 6, 10, 5, "#18181b", ENEMY_INK);
  pen.hSpan(24, 31, by + 7, "#52525b"); // boot highlight
  // Rider olive uniform torso & tan AK chest-rig pouches
  pen.box(20, ry - 2, 16, 14, "#3a4d2c", ENEMY_INK);
  pen.dither(21, ry - 1, 14, 12, "#4b6138", "#3a4d2c");
  pen.telnyashka(26, ry - 1, 6, 6);
  // Tan chest webbing pouches
  pen.box(23, ry + 4, 5, 5, "#a6894c", ENEMY_INK);
  pen.box(29, ry + 4, 5, 5, "#a6894c", ENEMY_INK);
  // Near arm gripping leather reins / bear neck fur + Russian Tricolor Sleeve Patch (white/blue/red!)
  pen.box(21, ry + 1, 8, 7, "#4b6138", ENEMY_INK);
  pen.rect(23, ry + 2, 4, 1, "#ffffff"); // White stripe
  pen.rect(23, ry + 3, 4, 1, "#1d4ed8"); // Blue stripe
  pen.rect(23, ry + 4, 4, 1, "#dc2626"); // Red stripe
  // Forearm & hand clutching bear's collar/reins
  pen.line(28, ry + 5, 41, ry + 9, "#3a4d2c", 4);
  pen.ellipse(41, ry + 9, 2, 2, "#fbc599", ENEMY_INK);
  // Leather rein strap leading to bear's snout
  pen.line(41, ry + 9, 54, by - 3, "#451a03", 1);

  // Rider's Big Panicked Caricature Mobik Head in Olive SSh-68 Helmet (with upright "Z" stencil!)
  drawCaricatureMobikHead(pen, rx, 15 + bounce, {
    scale: "md",
    bandage: false,
    panickedMouth: true,
    frame,
  });

  // 5. Near-Side Bear Legs & Clawed Paws (2-frame bounding gallop)
  if (frame === 0) {
    // Near hind leg pushing off back
    pen.box(14, 49, 10, 16, cFurMid, ENEMY_INK);
    pen.dither(15, 50, 8, 12, cFurHi, cFurMid);
    pen.box(13, 62, 12, 6, cFurDark, ENEMY_INK);
    pen.px(25, 65, "#ffffff");
    pen.px(25, 67, "#ffffff");
    // Near front leg lunging forward-right
    pen.box(52, 47, 10, 17, cFurMid, ENEMY_INK);
    pen.dither(53, 48, 8, 13, cFurHi, cFurMid);
    pen.box(52, 61, 13, 6, cFurDark, ENEMY_INK);
    pen.px(65, 64, "#ffffff");
    pen.px(65, 66, "#ffffff");
  } else {
    // Near legs kicking out in full sprint + flying mud clod
    pen.box(9, 47, 10, 15, cFurMid, ENEMY_INK);
    pen.dither(10, 48, 8, 11, cFurHi, cFurMid);
    pen.box(7, 59, 12, 6, cFurDark, ENEMY_INK);
    pen.px(19, 62, "#ffffff");
    pen.rect(3, 62, 3, 2, "#78350f"); // mud clod
    pen.box(56, 45, 10, 16, cFurMid, ENEMY_INK);
    pen.dither(57, 46, 8, 12, cFurHi, cFurMid);
    pen.box(57, 58, 13, 6, cFurDark, ENEMY_INK);
    pen.px(70, 61, "#ffffff");
    pen.px(70, 63, "#ffffff");
  }

  // 6. Huge Roaring Bear Head in Soviet Red-Star Ushanka Fur Hat! (front-right)
  const bhx = 54;
  const bhy = 34 + bounce;
  // Round furry bear cranium & shaggy cheek ruff
  pen.ellipse(bhx, bhy, 12, 11, cFurMid, ENEMY_INK);
  pen.dither(bhx - 9, bhy - 7, 18, 14, cFurHi, cFurMid);
  // Round bear ears peeking out beside the Ushanka
  pen.ellipse(bhx - 9, bhy - 9, 4, 4, cFurDark, ENEMY_INK);
  pen.ellipse(bhx - 9, bhy - 9, 2, 2, cFurTan);

  // Iconic Dark Navy/Charcoal Soviet Ushanka Fur Hat perched on the bear's head!
  const ux = bhx - 1;
  const uy = bhy - 11;
  pen.box(ux - 10, uy - 5, 20, 10, "#1e293b", ENEMY_INK);
  pen.dither(ux - 9, uy - 4, 18, 8, "#334155", "#1e293b");
  // Fluffy grey-blue front visor flap of the Ushanka
  pen.box(ux - 8, uy - 3, 17, 7, "#475569", ENEMY_INK);
  pen.dither(ux - 7, uy - 2, 15, 5, "#64748b", "#334155");
  // Hanging Ushanka ear-flap on the near side of the bear's head
  pen.box(ux - 9, uy + 3, 6, 9, "#1e293b", ENEMY_INK);
  pen.dither(ux - 8, uy + 4, 4, 7, "#475569", "#1e293b");
  pen.line(ux - 7, uy + 12, ux - 8 - stride, uy + 15, "#cbd5e1", 1); // tie string
  // Bright Soviet Red Star Cockade with Gold Outline on the front of the Bear's Ushanka!
  const sx = ux + 2;
  const sy = uy;
  pen.rect(sx - 2, sy - 2, 5, 5, "#facc15"); // gold star backing
  pen.px(sx, sy - 3, "#facc15");
  pen.px(sx, sy + 3, "#facc15");
  pen.px(sx - 3, sy, "#facc15");
  pen.px(sx + 3, sy, "#facc15");
  pen.rect(sx - 1, sy - 1, 3, 3, "#ef4444"); // crimson star core
  pen.px(sx, sy - 2, "#ef4444");
  pen.px(sx, sy + 2, "#ef4444");
  pen.px(sx - 2, sy, "#ef4444");
  pen.px(sx + 2, sy, "#ef4444");
  pen.px(sx, sy, "#fef08a"); // center glint

  // Wild Bugged-Out Crazed Bear Cartoon Eyes!
  pen.box(bhx - 2, bhy - 4, 6, 6, "#ffffff", ENEMY_INK);
  pen.box(bhx + 4, bhy - 4, 5, 6, "#ffffff", ENEMY_INK);
  pen.rect(bhx + 1, bhy - 2 + stride, 2, 2, "#09090b");
  pen.px(bhx + 1, bhy - 3, "#ef4444"); // bloodshot rage speck
  pen.rect(bhx + 6, bhy - 2 + stride, 2, 2, "#09090b");
  // Heavy furrowed bear brow
  pen.line(bhx - 3, bhy - 5, bhx + 3, bhy - 3, ENEMY_INK, 2);
  pen.line(bhx + 4, bhy - 3, bhx + 9, bhy - 5, ENEMY_INK, 1);

  // Light-Tan Bear Muzzle, Big Black Nose, Wide-Open Snarling Jaws, White Fangs & Lolling Tongue!
  const mx = bhx + 11;
  const my = bhy + 2;
  // Upper snout
  pen.ellipse(mx, my - 2, 8, 5, cFurTan, ENEMY_INK);
  pen.hSpan(mx - 5, mx + 5, my - 5, "#edc098");
  // Big wet black bear nose tip
  pen.ellipse(mx + 6, my - 4, 3, 3, "#09090b", ENEMY_INK);
  pen.px(mx + 6, my - 5, "#ffffff"); // nose highlight

  // Wide-open roaring bear mouth cavern
  const jawDrop = frame === 0 ? 0 : 1;
  pen.box(mx - 5, my, 13, 8 + jawDrop, "#450a0a", ENEMY_INK);
  // Lower furry jaw
  pen.box(mx - 6, my + 6 + jawDrop, 13, 4, cFurMid, ENEMY_INK);
  pen.hSpan(mx - 4, mx + 5, my + 7 + jawDrop, cFurTan);

  // Gleaming White Bear Fangs (top and bottom canines!)
  pen.triangle(mx + 4, my + 1, mx + 7, my + 1, mx + 5, my + 5, "#ffffff");
  pen.triangle(mx - 1, my + 1, mx + 2, my + 1, mx, my + 4, "#ffffff");
  pen.triangle(mx + 3, my + 7 + jawDrop, mx + 6, my + 7 + jawDrop, mx + 5, my + 4, "#ffffff");
  pen.triangle(mx - 2, my + 7 + jawDrop, mx + 1, my + 7 + jawDrop, mx, my + 5, "#ffffff");

  // Long Lolling Pink/Red Cartoon Bear Tongue flapping out the front!
  const tongueY = my + 4 + jawDrop;
  pen.ellipse(mx + 8, tongueY + 2, 5, 3, "#fb7185", ENEMY_INK);
  pen.hSpan(mx + 5, mx + 11, tongueY + 1, "#fda4af");
  pen.line(mx + 4, tongueY + 2, mx + 10, tongueY + 2, "#e11d48", 1);
  if (frame === 1) {
    // Flying slobber droplets during roar!
    pen.px(mx + 14, my - 1, "#e0f2fe");
    pen.px(mx + 15, my + 4, "#e0f2fe");
  }

  pen.addOutline(ENEMY_INK);

  return {
    key: "bear",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [
      { x: rx, y: 8 + bounce, kind: "z", size: "sm", color: "#ffffff", outline: ENEMY_INK },
    ],
    headBounds: { x0: 16, y0: 4, x1: 70, y1: 44 },
  };
}

// ============================================================================
// 17. NORTH KOREAN NINJA (`ninja` — 54x68 logical -> 108x136 physical)
// ============================================================================
export function buildNinjaGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 54;
  const H = 68;
  const pen = new GridPen(W, H);
  const bob = frame === 0 ? 0 : -2;

  // 1. Katana Scabbard & Hilt strapped diagonally across back
  pen.line(10, 12 + bob, 32, 40 + bob, "#1e293b", 2);
  pen.line(11, 13 + bob, 31, 39 + bob, "#475569", 1);
  // Crimson wrapped katana hilt + gold tsuba guard sticking above left shoulder
  pen.line(7, 8 + bob, 13, 15 + bob, "#b91c1c", 2);
  pen.rect(12, 13 + bob, 4, 3, "#facc15");

  // 2. Flowing Crimson Headband Tails streaming behind in the wind
  const tailY = frame === 0 ? 15 : 13;
  pen.line(14, 15 + bob, 4, tailY + 3 + bob, "#dc2626", 2);
  pen.line(13, 17 + bob, 6, tailY + 8 + bob, "#ef4444", 2);
  pen.px(4, tailY + 3 + bob, "#fca5a5");

  // 3. Agile Crouched Shinobi Legs & Tabi Boots
  const legY = 47 + bob;
  const lStep = frame === 0 ? -3 : 3;
  const rStep = frame === 0 ? 3 : -3;
  pen.box(15 + lStep, legY, 8, 12, "#111827", ENEMY_INK);
  pen.box(13 + lStep, legY + 9, 10, 5, "#1f2937", ENEMY_INK);
  pen.box(27 + rStep, legY, 8, 12, "#111827", ENEMY_INK);
  pen.box(27 + rStep, legY + 9, 10, 5, "#1f2937", ENEMY_INK);
  // Red shin wraps
  pen.hSpan(16 + lStep, 21 + lStep, legY + 7, "#dc2626");
  pen.hSpan(28 + rStep, 33 + rStep, legY + 7, "#dc2626");

  // 4. Sleek Midnight-Black Shinobi Tunic, Red Sash & Star Lapel Badge
  pen.box(16, 29 + bob, 20, 19, "#111827", ENEMY_INK);
  pen.dither(18, 31 + bob, 16, 15, "#1e293b", "#0f172a");
  // Crimson waist sash
  pen.rect(16, 42 + bob, 20, 4, "#dc2626");
  pen.hSpan(17, 34, 42 + bob, "#f87171");
  // Blue-and-red chest trim + gold star lapel emblem
  pen.hSpan(18, 33, 33 + bob, "#1d4ed8");
  pen.rect(24, 34 + bob, 3, 3, "#ef4444");
  pen.px(25, 35 + bob, "#fde047");

  // 5. Big-Head Caricature Shinobi Cowl & Crimson Star Headband
  const hx = 27;
  const hy = 16 + bob;
  pen.ellipse(hx, hy, 12, 11, "#0f172a", ENEMY_INK);
  pen.ellipse(hx - 2, hy - 3, 8, 6, "#1e293b");
  // Red headband across brow with white circle & red star emblem
  pen.rect(hx - 11, hy - 5, 22, 4, "#dc2626");
  pen.hSpan(hx - 10, hx + 10, hy - 5, "#ef4444");
  pen.rect(hx + 1, hy - 5, 5, 4, "#f8fafc");
  pen.px(hx + 3, hy - 4, "#dc2626");
  pen.px(hx + 3, hy - 3, "#dc2626");
  pen.px(hx + 2, hy - 3, "#dc2626");
  pen.px(hx + 4, hy - 3, "#dc2626");

  // Narrow eye slit with intense glowing stealth-hunter crimson eyes!
  pen.rect(hx - 6, hy - 1, 16, 5, "#fed7aa");
  pen.hSpan(hx - 5, hx + 9, hy - 1, "#fdba74");
  // Fierce angled brows
  pen.line(hx - 4, hy - 1, hx + 1, hy + 1, "#0f172a", 1);
  pen.line(hx + 9, hy - 1, hx + 4, hy + 1, "#0f172a", 1);
  // Glowing red pupils
  pen.rect(hx - 2, hy + 1, 3, 2, "#ef4444");
  pen.px(hx - 1, hy + 1, "#fef08a");
  pen.rect(hx + 5, hy + 1, 3, 2, "#ef4444");
  pen.px(hx + 6, hy + 1, "#fef08a");

  // 6. Forward Arm Holding a Gleaming Crimson-Edged Shuriken
  const sx = 39 + (frame === 0 ? 0 : 2);
  const sy = 33 + bob + (frame === 0 ? 0 : -2);
  pen.box(33, 33 + bob, 7, 5, "#111827", ENEMY_INK);
  // 4-point throwing star
  pen.line(sx - 4, sy, sx + 4, sy, "#e2e8f0", 2);
  pen.line(sx, sy - 4, sx, sy + 4, "#e2e8f0", 2);
  pen.px(sx - 4, sy, "#ff2e42");
  pen.px(sx + 4, sy, "#ff2e42");
  pen.px(sx, sy - 4, "#ff2e42");
  pen.px(sx, sy + 4, "#ff2e42");
  pen.px(sx, sy, "#111827");

  pen.addOutline(ENEMY_INK);

  return {
    key: "ninja",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [],
    headBounds: { x0: 14, y0: 4, x1: 40, y1: 28 },
  };
}

export function buildEnemyRawGrid(key: EnemySpriteKey, frame: 0 | 1): EnemyGridBuild {
  switch (key) {
    case "conscript":
      return buildConscriptGrid(frame);
    case "tiktok":
      return buildTikTokGrid(frame);
    case "scooter":
      return buildScooterGrid(frame);
    case "cart":
      return buildCartGrid(frame);
    case "bukhanka":
      return buildBukhankaGrid(frame);
    case "mtlb":
      return buildMtlbGrid(frame);
    case "turtle":
      return buildTurtleGrid(frame);
    case "riot":
      return buildRiotGrid(frame);
    case "ninja":
      return buildNinjaGrid(frame);
    case "kamikaze":
      return buildKamikazeGrid(frame);
    case "bear":
      return buildBearGrid(frame);
    case "general":
      return buildGeneralGrid(frame);
    case "boss":
      return buildBossGrid(frame);
    case "prigozhin":
      return buildPrigozhinGrid(frame);
    case "mech":
      return buildMechGrid(frame);
    case "volokov":
      return buildVolokovGrid(frame);
    case "volokov_foot":
      return buildVolokovFootGrid(frame);
  }
}

/**
 * 15. GENERAL VOLOKOV & KATYUSHA BM-13 ("Ну, погоди!" / "Jen počkej, zajíci!" Cartoon Wolf Boss)
 * 116x104 logical grid -> 232x208 physical canvas.
 * Faithfully depicts the smoking Cartoon Wolf in Soviet General uniform, red cape, and peaked
 * furazhka cap riding atop a 6x6 olive military truck with angled "★ КАТЮША" rocket rails
 * loaded with red-nosed rockets and gold stars, pointing forward with a glowing cigarette!
 */
function buildVolokovGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 116;
  const H = 104;
  const pen = new GridPen(W, H);
  const bounce = frame === 0 ? 0 : -1;

  // 1. Dust clouds kicking up behind the 6x6 off-road tires
  const dustShift = frame === 0 ? 0 : 2;
  pen.ellipse(10 - dustShift, 86, 8, 7, "#cbb389", ENEMY_INK);
  pen.ellipse(6, 78 + bounce, 6, 5, "#dfd0b2", ENEMY_INK);
  pen.ellipse(16, 91, 9, 5, "#b89f72", ENEMY_INK);
  pen.ellipse(82 + dustShift, 92, 8, 4, "#cbb389", ENEMY_INK);

  // 2. Crimson General's Cape billowing behind Volokov
  pen.poly(
    [
      [34, 21 + bounce],
      [18, 19 - bounce],
      [6, 26 + bounce],
      [4, 34 - bounce],
      [14, 38 + bounce],
      [30, 36 + bounce],
    ],
    "#dc2626",
    ENEMY_INK,
  );
  pen.poly(
    [
      [32, 23 + bounce],
      [18, 22 - bounce],
      [9, 28 + bounce],
      [18, 33 + bounce],
    ],
    "#ef4444",
    null,
  );
  pen.line(12, 33 + bounce, 28, 35 + bounce, "#991b1b", 2);

  // 3. General Volokov's Legs, Boots & Torso riding atop the Katyusha launcher frame
  // Grey wolf tail curling out under the cape
  pen.line(23, 35 + bounce, 16, 37 - bounce, "#9ca3af", 3);
  pen.line(23, 35 + bounce, 16, 37 - bounce, "#cbd5e1", 1);
  // Olive breeches + black officer jackboots
  pen.box(25, 36 + bounce, 10, 10, "#5c6b32", ENEMY_INK);
  pen.line(27, 37 + bounce, 27, 44 + bounce, "#dc2626", 1); // red general stripe
  pen.box(24, 44 + bounce, 8, 9, "#111827", ENEMY_INK);
  pen.rect(25, 45 + bounce, 2, 6, "#475569"); // boot shine

  // Olive General's Tunic with medals & gold aiguillette cords
  pen.box(28, 20 + bounce, 22, 18, "#55682c", ENEMY_INK);
  pen.rect(30, 22 + bounce, 18, 14, "#677c38");
  // Red collar & gold shoulder boards (epaulettes)
  pen.box(29, 19 + bounce, 11, 4, "#facc15", ENEMY_INK);
  pen.px(34, 21 + bounce, "#dc2626");
  pen.box(41, 19 + bounce, 9, 4, "#dc2626", ENEMY_INK);
  pen.px(45, 21 + bounce, "#facc15");
  // Gold braided aiguillette & row of Soviet medals on chest
  pen.line(32, 24 + bounce, 37, 31 + bounce, "#facc15", 1);
  pen.line(34, 24 + bounce, 39, 30 + bounce, "#eab308", 1);
  // Medals (Red Banner, Gold Star, Purple ribbon)
  pen.rect(40, 26 + bounce, 8, 3, "#dc2626");
  pen.px(42, 27 + bounce, "#38bdf8");
  pen.px(45, 27 + bounce, "#a855f7");
  pen.px(40, 30 + bounce, "#facc15");
  pen.px(43, 30 + bounce, "#fde047");
  pen.px(46, 30 + bounce, "#f59e0b");

  // Extended right arm pointing forward toward General Pavel ("Ну, погоди!")
  pen.poly(
    [
      [48, 21 + bounce],
      [62, 16 + bounce],
      [64, 22 + bounce],
      [49, 27 + bounce],
    ],
    "#55682c",
    ENEMY_INK,
  );
  pen.line(61, 17 + bounce, 62, 22 + bounce, "#dc2626", 1); // red cuff trim
  // Grey wolf pointing hand & extended index finger
  pen.box(63, 14 + bounce, 7, 7, "#9ca3af", ENEMY_INK);
  pen.box(69, 13 + bounce, 7, 3, "#cbd5e1", ENEMY_INK);
  pen.px(65, 16 + bounce, "#e2e8f0");

  // Left arm & grey wolf paw gripping the steel handrail on the Katyusha rack
  pen.line(37, 46 + bounce, 39, 34 + bounce, "#94a3b8", 2);
  pen.line(39, 34 + bounce, 45, 34 + bounce, "#cbd5e1", 2);
  pen.box(38, 31 + bounce, 7, 6, "#9ca3af", ENEMY_INK);
  pen.rect(39, 32 + bounce, 5, 3, "#cbd5e1");

  // 4. Cartoon Wolf Head (from "Ну, погоди!") + Soviet General's Furazhka Cap + Glowing Cigarette!
  // Shaggy black wolf hair/mane tufts behind neck & ears
  pen.poly(
    [
      [27, 15 + bounce],
      [35, 10 + bounce],
      [37, 20 + bounce],
      [25, 20 + bounce],
    ],
    "#111827",
    ENEMY_INK,
  );
  pen.line(25, 17 + bounce, 30, 17 + bounce, "#374151", 1);

  // Grey wolf head, cheek & protruding snout
  pen.ellipse(41, 14 + bounce, 8, 6, "#9ca3af", ENEMY_INK);
  pen.ellipse(50, 13 + bounce, 9, 5, "#cbd5e1", ENEMY_INK);
  // Whisker dots on snout
  pen.px(51, 12 + bounce, ENEMY_INK);
  pen.px(53, 11 + bounce, ENEMY_INK);
  pen.px(54, 13 + bounce, ENEMY_INK);
  // Big glossy black cartoon wolf nose tip
  pen.ellipse(57, 9 + bounce, 3, 3, "#0f172a", ENEMY_INK);
  pen.px(56, 8 + bounce, "#ffffff");

  // Angry glaring cartoon eyes & furrowed brow
  pen.box(39, 10 + bounce, 6, 4, "#ffffff", ENEMY_INK);
  pen.rect(42, 11 + bounce, 2, 2, "#0f172a");
  pen.line(38, 9 + bounce, 45, 11 + bounce, ENEMY_INK, 2);

  // Open snarling wolf mouth, red tongue & sharp white fangs
  pen.poly(
    [
      [42, 16 + bounce],
      [54, 15 + bounce],
      [52, 21 + bounce],
      [43, 20 + bounce],
    ],
    "#7f1d1d",
    ENEMY_INK,
  );
  pen.rect(45, 18 + bounce, 5, 2, "#ef4444"); // red tongue
  pen.px(46, 16 + bounce, "#ffffff"); // upper fang
  pen.px(51, 16 + bounce, "#ffffff"); // front fang
  pen.px(49, 19 + bounce, "#ffffff"); // lower fang

  // Iconic Soviet Belomorkanal / Papirósa Cigarette & Curling Tobacco Smoke!
  pen.line(52, 17 + bounce, 61, 19 + bounce, ENEMY_INK, 3);
  pen.line(52, 17 + bounce, 59, 19 + bounce, "#ffffff", 1);
  // Glowing red-orange ember at cigarette tip
  pen.rect(59, 18 + bounce, 3, 2, frame === 0 ? "#ff5400" : "#ef4444");
  pen.px(61, 19 + bounce, "#fef08a");
  // Rising cartoon smoke curl above cigarette & nose
  const smokeX = 61 + (frame === 0 ? 0 : 1);
  pen.line(smokeX, 15 + bounce, smokeX + 2, 10 + bounce, "#cbd5e1", 2);
  pen.line(smokeX + 2, 10 + bounce, smokeX - 1, 5 + bounce, "#e2e8f0", 2);
  pen.ellipse(smokeX + 1, 3, frame === 0 ? 4 : 5, 2, "#cbd5e1", null);

  // Oversized Soviet General's Peaked Furazhka Cap with Red Band, Gold Laurels & Red Star
  pen.poly(
    [
      [29, 7 + bounce],
      [43, 1 + bounce],
      [53, 5 + bounce],
      [48, 10 + bounce],
      [32, 11 + bounce],
    ],
    "#55682c",
    ENEMY_INK,
  );
  pen.line(31, 6 + bounce, 43, 2 + bounce, "#788f42", 2);
  // Red cap band + gold chin cord + dark visor
  pen.line(33, 10 + bounce, 48, 8 + bounce, "#dc2626", 2);
  pen.line(34, 11 + bounce, 49, 9 + bounce, "#facc15", 1);
  // Big Red Star & Gold Laurel Cockade on Cap Crown
  pen.box(41, 4 + bounce, 5, 5, "#ef4444", "#facc15");
  pen.px(43, 6 + bounce, "#fef08a");

  // 5. Angled Multi-Rail "★ КАТЮША" Rocket Launcher Rack & Double-Tiered Red-Tipped Rockets
  // Lattice truss support struts rising from truck bed
  pen.line(22, 68, 38, 45, "#656d39", 3);
  pen.line(35, 66, 52, 40, "#656d39", 3);

  // Angled main Katyusha truss beam (from bottom-left x=8,y=62 up to x=78,y=24)
  pen.poly(
    [
      [6, 58 + bounce],
      [76, 21 + bounce],
      [80, 31 + bounce],
      [10, 68 + bounce],
    ],
    "#52582c",
    ENEMY_INK,
  );
  pen.line(8, 59 + bounce, 75, 23 + bounce, "#848c4a", 2);
  pen.line(10, 66 + bounce, 78, 30 + bounce, "#3a3f1d", 2);

  // Dark banner plate on side of Katyusha rail for "★ КАТЮША" stencil
  pen.poly(
    [
      [18, 53 + bounce],
      [52, 35 + bounce],
      [54, 44 + bounce],
      [20, 62 + bounce],
    ],
    "#262b15",
    ENEMY_INK,
  );
  // Red Star with Gold Trim on left of КАТЮША banner
  pen.box(19, 53 + bounce, 6, 6, "#ef4444", "#facc15");

  // Double-tiered salvo of Red-Tipped Katyusha Rockets with Gold Stars pointing up-right!
  const rocketOrigins: Array<[number, number]> = [
    [60, 26],
    [68, 29],
    [76, 32],
    [84, 35],
    [56, 37],
    [64, 40],
    [72, 43],
    [80, 46],
  ];
  for (let i = 0; i < rocketOrigins.length; i++) {
    const [rx, ry0] = rocketOrigins[i]!;
    const ry = ry0 + bounce;
    // Olive rocket body angled up-right
    pen.line(rx, ry, rx + 16, ry - 9, ENEMY_INK, 6);
    pen.line(rx, ry, rx + 15, ry - 8, "#6f773d", 4);
    pen.line(rx + 1, ry - 1, rx + 14, ry - 8, "#8c9650", 2);
    // Gold Star on rocket body
    pen.rect(rx + 6, ry - 5, 3, 3, "#facc15");
    pen.px(rx + 7, ry - 4, "#ef4444");
    // Bright Crimson-Red Conical Warhead Nose
    pen.poly(
      [
        [rx + 12, ry - 10],
        [rx + 23, ry - 13],
        [rx + 15, ry - 5],
      ],
      "#dc2626",
      ENEMY_INK,
    );
    pen.line(rx + 14, ry - 9, rx + 21, ry - 12, "#f87171", 1);
    // Frame 1 ignition flash at tail nozzles
    if (frame === 1 && i % 2 === 0) {
      pen.ellipse(rx - 2, ry + 1, 3, 2, "#ff5400", null);
      pen.px(rx - 2, ry + 1, "#fef08a");
    }
  }

  // 6. 6x6 Military Truck Cab, Red Door Star, Slatted Grille, Headlights & Hammer-and-Sickle Bumper
  // Rear truck bed fenders over rear tandem axles
  pen.box(12, 66, 44, 10, "#5c6432", ENEMY_INK);
  pen.hSpan(14, 54, 68, "#7c8545");

  // Armored Cab & Engine Hood
  pen.box(50, 48, 28, 28, "#6d753b", ENEMY_INK);
  pen.rect(52, 50, 24, 24, "#828c49");
  // Split Front & Side Windshield Windows
  pen.box(53, 51, 9, 8, "#cbd5e1", ENEMY_INK);
  pen.rect(54, 52, 4, 6, "#475569");
  pen.box(64, 51, 12, 8, "#e2e8f0", ENEMY_INK);
  pen.line(69, 51, 69, 58, ENEMY_INK, 1);
  pen.rect(65, 52, 3, 5, "#64748b");

  // Big Soviet Red Star with Gold Outline on Cab Door
  pen.box(54, 62, 9, 9, "#dc2626", "#facc15");
  pen.rect(56, 64, 5, 5, "#ef4444");

  // Long Nose Hood & Slatted Radiator Grille
  pen.box(75, 57, 25, 19, "#6d753b", ENEMY_INK);
  pen.hSpan(76, 98, 59, "#939e54");
  // Vertical black radiator grille slats
  pen.box(82, 61, 14, 11, "#1e2412", ENEMY_INK);
  for (let gx = 84; gx <= 94; gx += 2) {
    pen.vSpan(gx, 62, 70, "#828c49");
  }

  // Twin Glowing Yellow Headlights
  pen.ellipse(78, 68, 3, 3, "#facc15", ENEMY_INK);
  pen.px(78, 68, "#ffffff");
  pen.ellipse(99, 68, 3, 3, "#facc15", ENEMY_INK);
  pen.px(99, 68, "#ffffff");

  // Heavy Front Bumper with Red & Gold Hammer-and-Sickle Plaque
  pen.box(74, 74, 32, 7, "#52582c", ENEMY_INK);
  pen.hSpan(76, 104, 76, "#7c8545");
  pen.box(87, 74, 9, 7, "#dc2626", "#facc15");
  pen.px(90, 76, "#facc15");
  pen.px(91, 77, "#facc15");
  pen.px(92, 78, "#facc15");
  pen.px(92, 76, "#fde047");

  // 7. Three Chunky 6x6 Off-Road Tires with Lug Treads & Olive-Gold Wheel Hubs
  const wheelXs = [22, 42, 66, 90];
  const wheelYs = [83, 83, 84, 84];
  const wheelRs = [10, 11, 12, 11];
  for (let i = 0; i < wheelXs.length; i++) {
    const wx = wheelXs[i]!;
    const wy = wheelYs[i]!;
    const wr = wheelRs[i]!;
    pen.ellipse(wx, wy, wr, wr, "#27272a", ENEMY_INK);
    pen.ellipse(wx, wy, wr - 2, wr - 2, "#3f3f46", ENEMY_INK);
    // Rotating tire tread lugs
    const lugOff = frame === 0 ? 0 : 2;
    pen.px(wx - wr + 1, wy - 2 + lugOff, "#18181b");
    pen.px(wx + wr - 1, wy + 2 - lugOff, "#18181b");
    pen.px(wx - 2 + lugOff, wy - wr + 1, "#18181b");
    pen.px(wx + 2 - lugOff, wy + wr - 1, "#18181b");
    // Olive-gold military wheel rim
    pen.ellipse(wx, wy, Math.max(4, wr - 5), Math.max(4, wr - 5), "#7c7435", ENEMY_INK);
    pen.ellipse(wx, wy, 2, 2, "#a19645", ENEMY_INK);
  }

  return {
    key: "volokov",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [
      {
        x: 37,
        y: 44 + bounce,
        kind: "text",
        text: "КАТЮША",
        color: "#f8fafc",
        outline: ENEMY_INK,
      },
    ],
    headBounds: { x0: 27, y0: 1, x1: 63, y1: 23 },
  };
}

/**
 * 16. DISMOUNTED GENERAL VOLOKOV (Stage 2 "Ну, погоди!" Wolf Chase on Foot)
 * 68x68 logical grid -> 136x136 physical canvas.
 * Enraged cartoon grey wolf in tattered Soviet General uniform, billowing crimson cape,
 * askew furazhka cap, oversized glowing Belomorkanal cigar, and shoulder-fired Katyusha tube!
 */
function buildVolokovFootGrid(frame: 0 | 1): EnemyGridBuild {
  const W = 68;
  const H = 68;
  const pen = new GridPen(W, H);
  const bounce = frame === 0 ? 0 : -2;
  const stride = frame === 0 ? 1 : -1;

  // 1. Ground shadow
  pen.ellipse(34, 63, 18, 4, "rgba(16,20,13,0.45)", null);

  // 2. Billowing torn crimson General's Cape behind running wolf
  pen.poly(
    [
      [27, 25 + bounce],
      [11, 22 - bounce],
      [4, 34 + bounce],
      [8, 45 - bounce],
      [19, 43 + bounce],
      [28, 38 + bounce],
    ],
    "#dc2626",
    ENEMY_INK,
  );
  pen.poly(
    [
      [26, 27 + bounce],
      [13, 25 - bounce],
      [8, 35 + bounce],
      [18, 39 + bounce],
    ],
    "#ef4444",
    null,
  );

  // 3. Bushy grey wolf tail
  pen.line(23, 41 + bounce, 11, 44 - bounce, "#9ca3af", 4);
  pen.line(22, 41 + bounce, 12, 43 - bounce, "#cbd5e1", 2);

  // 4. Running Wolf Legs (olive breeches w/ red general stripe + black jackboots)
  // Back leg
  pen.box(24 - stride * 5, 44 + bounce, 8, 10, "#5c6b32", ENEMY_INK);
  pen.line(27 - stride * 5, 45 + bounce, 27 - stride * 5, 52 + bounce, "#dc2626", 1);
  pen.box(22 - stride * 6, 53 + bounce, 9, 9, "#111827", ENEMY_INK);
  pen.rect(23 - stride * 6, 54 + bounce, 2, 6, "#475569");
  // Front leg
  pen.box(34 + stride * 5, 44 + bounce, 8, 10, "#5c6b32", ENEMY_INK);
  pen.line(37 + stride * 5, 45 + bounce, 37 + stride * 5, 52 + bounce, "#dc2626", 1);
  pen.box(35 + stride * 6, 53 + bounce, 10, 9, "#111827", ENEMY_INK);
  pen.rect(36 + stride * 6, 54 + bounce, 2, 6, "#475569");

  // 5. Olive General's Tunic (scorched from truck wreck) + Epaulettes & Medals
  pen.box(23, 24 + bounce, 22, 22, "#55682c", ENEMY_INK);
  pen.rect(25, 26 + bounce, 18, 18, "#677c38");
  // Sooty blast smudge on chest
  pen.ellipse(30, 38 + bounce, 4, 3, "#1f2937", null);
  // Gold shoulder boards & red collar
  pen.box(23, 23 + bounce, 10, 4, "#facc15", ENEMY_INK);
  pen.px(28, 25 + bounce, "#dc2626");
  pen.box(35, 23 + bounce, 10, 4, "#dc2626", ENEMY_INK);
  pen.px(40, 25 + bounce, "#facc15");
  // Medals
  pen.rect(33, 30 + bounce, 9, 3, "#dc2626");
  pen.px(35, 31 + bounce, "#38bdf8");
  pen.px(39, 31 + bounce, "#facc15");
  pen.px(34, 34 + bounce, "#facc15");
  pen.px(38, 34 + bounce, "#fde047");
  // Officer belt + gold star buckle
  pen.rect(24, 41 + bounce, 20, 3, "#18181b");
  pen.rect(32, 41 + bounce, 4, 3, "#facc15");

  // 6. Portable Shoulder-Fired Katyusha Rocket Tube hoisted on Volokov's shoulder!
  pen.box(14, 24 + bounce, 38, 8, "#3f4f28", ENEMY_INK);
  pen.rect(16, 26 + bounce, 34, 4, "#526635");
  // Steel guide rail stripes
  pen.line(17, 25 + bounce, 49, 25 + bounce, "#94a3b8", 1);
  // Red-nosed Katyusha rocket protruding out the front
  pen.box(51, 25 + bounce, 9, 6, "#ef4444", ENEMY_INK);
  pen.box(58, 26 + bounce, 5, 4, "#facc15", ENEMY_INK);
  // Rear exhaust vent
  pen.box(11, 25 + bounce, 4, 6, "#1f2937", ENEMY_INK);
  if (frame === 1) {
    pen.ellipse(9, 28 + bounce, 3, 2, "#ff5400", null);
  }

  // Wolf paw gripping the rocket tube + front clawing arm
  pen.box(35, 28 + bounce, 7, 6, "#9ca3af", ENEMY_INK);
  pen.box(44, 34 + bounce, 9, 6, "#55682c", ENEMY_INK);
  pen.box(51, 33 + bounce, 7, 6, "#cbd5e1", ENEMY_INK);

  // 7. Enraged Cartoon Wolf Head + Askew Furazhka Cap + Oversized Glowing Cigar!
  // Shaggy black wolf mane tufts
  pen.poly(
    [
      [21, 14 + bounce],
      [29, 9 + bounce],
      [31, 22 + bounce],
      [19, 22 + bounce],
    ],
    "#111827",
    ENEMY_INK,
  );
  // Grey wolf head & snarling snout
  pen.ellipse(34, 15 + bounce, 9, 7, "#9ca3af", ENEMY_INK);
  pen.ellipse(44, 15 + bounce, 9, 5, "#cbd5e1", ENEMY_INK);
  // Black button nose at snout tip
  pen.ellipse(52, 13 + bounce, 3, 2, "#111827", ENEMY_INK);
  // Enraged yellow eyes & angry V-brows
  pen.box(36, 10 + bounce, 4, 4, "#fef08a", ENEMY_INK);
  pen.px(38, 12 + bounce, "#dc2626");
  pen.line(34, 9 + bounce, 41, 11 + bounce, "#111827", 2);
  // Bared fangs
  pen.rect(41, 18 + bounce, 9, 2, "#f8fafc");
  pen.px(43, 19 + bounce, ENEMY_INK);
  pen.px(47, 19 + bounce, ENEMY_INK);

  // Askew Soviet General's Furazhka Peaked Cap (tilted in rage!)
  pen.poly(
    [
      [22, 9 + bounce],
      [42, 4 + bounce],
      [45, 9 + bounce],
      [25, 13 + bounce],
    ],
    "#55682c",
    ENEMY_INK,
  );
  pen.line(25, 11 + bounce, 44, 8 + bounce, "#dc2626", 2); // crimson band
  pen.box(33, 6 + bounce, 4, 4, "#dc2626", ENEMY_INK); // red star cockade
  pen.px(34, 7 + bounce, "#facc15");
  pen.line(37, 9 + bounce, 49, 8 + bounce, "#111827", 2); // glossy black visor

  // Oversized glowing Belomorkanal cigar clenched in jaw!
  pen.box(47, 17 + bounce, 12, 4, "#f1f5f9", ENEMY_INK);
  pen.rect(48, 18 + bounce, 5, 2, "#cbd5e1");
  // Glowing red-orange cigar ember tip
  const emberColor = frame === 0 ? "#ff5400" : "#facc15";
  pen.box(58, 17 + bounce, 4, 4, emberColor, ENEMY_INK);
  pen.px(60, 18 + bounce, "#ffffff");
  // Rising cigar smoke curl
  pen.px(61, 14 + bounce, "#cbd5e1");
  pen.px(63, 12 + bounce + (frame === 0 ? 0 : -1), "#e2e8f0");

  return {
    key: "volokov_foot",
    width: W,
    height: H,
    baseFacing: "r",
    pixels: pen.pixels,
    stencils: [],
    headBounds: { x0: 20, y0: 3, x1: 58, y1: 22 },
  };
}

/**
 * Produces a finalized 2D color grid for `key` facing `"r"` or `"l"`, with all
 * stencils ("Z", "LIVE", "ОМОН", "БУХАНКА", "ВМФ", "С-400 Z", "ГДЕ БК?!", "КАТЮША") stamped upright.
 * Note: `boss` never flips horizontally in gameplay so `"r"` and `"l"` both keep its natural left orientation.
 */
export function buildEnemyFinalGrid(
  key: EnemySpriteKey,
  frame: 0 | 1,
  facing: "r" | "l" = "r",
): string[][] {
  const built = buildEnemyRawGrid(key, frame);
  const shouldMirror = key === "boss" ? false : facing !== built.baseFacing;
  const out = built.pixels.map((row) => (shouldMirror ? [...row].reverse() : [...row]));

  for (const st of built.stencils) {
    const sx = shouldMirror ? built.width - 1 - st.x : st.x;
    if (st.kind === "z") {
      stampZOnGrid(out, sx, st.y, st.size ?? "sm", st.color, st.outline);
    } else if (st.text) {
      stampTextOnGrid(out, st.text, sx, st.y, st.color, st.outline);
    }
  }
  return out;
}

/**
 * Composites crisp pixel-art battle damage (<50% HP) onto a healthy enemy grid:
 * scorched craters, glowing embers, flickering 2-frame fire tongues on vehicles,
 * and Blue Isolenta X-patches with hissing air jets on the Inflatable S-400 Boss!
 */
export function buildEnemyDamagedGrid(
  key: EnemySpriteKey,
  frame: 0 | 1,
  facing: "r" | "l" = "r",
): string[][] {
  const base = buildEnemyFinalGrid(key, frame, facing);
  const H = base.length;
  const W = base[0]!.length;
  const pen = new GridPen(W, H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      pen.pixels[y]![x] = base[y]![x]!;
    }
  }

  const cx = Math.round(W * 0.5);
  const cy = Math.round(H * 0.55);
  const ember = frame === 0 ? "#ff5400" : "#ffd60a";

  // Scorched shrapnel craters & glowing cracks
  pen.ellipse(cx - 6, cy + 2, 5, 4, "#18181b", ENEMY_INK);
  pen.ellipse(cx + 7, cy - 3, 4, 3, "#18181b", ENEMY_INK);
  pen.line(cx - 8, cy + 1, cx - 4, cy + 3, ember, 1);
  pen.line(cx + 5, cy - 4, cx + 9, cy - 2, ember, 1);

  if (key === "cart" || key === "bukhanka" || key === "mtlb" || key === "turtle") {
    // Flickering 2-frame cartoon pixel fire tongue rising from hull/engine
    const fx = Math.round(W * 0.46);
    const fy = Math.round(H * 0.36);
    const fh = frame === 0 ? 10 : 13;
    for (let row = 0; row < fh; row++) {
      const t = row / fh;
      const halfW = Math.max(1, Math.round((1 - t * 0.85) * 5));
      const sway = frame === 0 ? Math.round(Math.sin(t * 3) * 1) : -Math.round(Math.sin(t * 3) * 1);
      pen.hSpan(fx - halfW + sway - 1, fx + halfW + sway + 1, fy - row, ENEMY_INK);
      pen.hSpan(
        fx - halfW + sway,
        fx + halfW + sway,
        fy - row,
        row > fh * 0.55 ? "#ff5400" : "#ef4444",
      );
      if (row < fh * 0.6 && halfW >= 2) {
        pen.hSpan(fx - halfW + 1 + sway, fx + halfW - 1 + sway, fy - row, "#fef08a");
      }
    }
  } else if (key === "boss") {
    // Inflatable S-400 (<50% HP): Blue Isolenta X-patch + hissing white air jets on upper missile tube!
    const bx = cx - 4;
    const by = 18;
    pen.box(bx - 5, by - 1, 11, 3, "#0088ff", ENEMY_INK);
    pen.box(bx - 1, by - 5, 3, 11, "#0088ff", ENEMY_INK);
    pen.line(bx, by, bx - 7 - frame * 2, by - 8 - frame * 2, "#ffffff", 1);
    pen.line(bx + 2, by - 2, bx - 3 - frame * 2, by - 10 - frame * 2, "#38bdf8", 1);
  } else if (key === "general") {
    // Below 50% HP: medals pop off and scatter in the air like the frontpage art!
    const popOff = frame === 0 ? 0 : 3;
    const mx1 = facing === "l" ? 73 - popOff : 3 + popOff;
    const mx2 = facing === "l" ? 70 + popOff : 6 - popOff;
    pen.box(mx1, 29 - popOff, 5, 5, "#facc15", ENEMY_INK);
    pen.rect(mx1 + 1, 26 - popOff, 3, 3, "#dc2626");
    pen.box(mx2, 54 + popOff, 5, 5, "#f59e0b", ENEMY_INK);
    pen.rect(mx2 + 1, 51 + popOff, 3, 3, "#38bdf8");
    const mx3 = facing === "l" ? 10 : W - 15;
    pen.box(mx3, 56 - popOff, 5, 5, "#facc15", ENEMY_INK);
    pen.rect(mx3 + 1, 53 - popOff, 3, 3, "#ef4444");
  } else if (key === "mech") {
    // Battle-damaged colossal mech (<50% HP): raging shoulder silo fire, cracked cockpit dome,
    // radioactive Chernobyl core arcs, and oversized Blue Isolenta X-patch holding chest together!
    const fx = facing === "l" ? Math.round(W * 0.78) : Math.round(W * 0.22);
    const fy = 33;
    const fh = frame === 0 ? 15 : 19;
    for (let row = 0; row < fh; row++) {
      const halfW = Math.max(1, Math.round((1 - row / fh) * 7));
      const sway = frame === 0 ? row % 2 : -(row % 2);
      pen.hSpan(
        fx - halfW + sway,
        fx + halfW + sway,
        fy - row,
        row > fh * 0.55 ? "#ff5400" : "#ef4444",
      );
      if (row < fh * 0.52 && halfW >= 2) {
        pen.hSpan(fx - halfW + 1 + sway, fx + halfW - 1 + sway, fy - row, "#fef08a");
      }
    }
    // Oversized Blue Isolenta X-patch across cracked chest armor
    pen.box(cx - 22, cy - 6, 16, 4, "#0088ff", ENEMY_INK);
    pen.box(cx - 16, cy - 12, 4, 16, "#0088ff", ENEMY_INK);
    // Cracked glass cockpit fracture spiderweb
    pen.line(cx - 15, 16, cx - 4, 25, "#67e8f9", 1);
    pen.line(cx - 4, 25, cx - 10, 32, "#e0f2fe", 1);
    pen.line(cx + 14, 19, cx + 8, 28, "#67e8f9", 1);
    // Radioactive meltdown electrical arcs from reactor core
    pen.line(cx + 9, 71, cx + 20 + frame * 2, 64, "#84cc16", 2);
    pen.line(cx + 20 + frame * 2, 64, cx + 25, 72, "#38bdf8", 1);
    pen.line(cx - 9, 78, cx - 19 - frame * 2, 83, "#84cc16", 1);
  } else if (key === "volokov") {
    // Battle-damaged General Volokov & Katyusha (<50% HP): raging engine hood fire,
    // Blue Isolenta X-patch across cab door, and huge dark tobacco smoke clouds!
    const fx = facing === "l" ? Math.round(W * 0.25) : Math.round(W * 0.75);
    const fy = 55;
    const fh = frame === 0 ? 13 : 17;
    for (let row = 0; row < fh; row++) {
      const halfW = Math.max(1, Math.round((1 - row / fh) * 6));
      const sway = frame === 0 ? row % 2 : -(row % 2);
      pen.hSpan(
        fx - halfW + sway,
        fx + halfW + sway,
        fy - row,
        row > fh * 0.55 ? "#ff5400" : "#ef4444",
      );
      if (row < fh * 0.52 && halfW >= 2) {
        pen.hSpan(fx - halfW + 1 + sway, fx + halfW - 1 + sway, fy - row, "#fef08a");
      }
    }
    // Blue Isolenta X-patch across Katyusha truck cab
    pen.box(cx + 2, cy + 4, 14, 3, "#0088ff", ENEMY_INK);
    pen.box(cx + 7, cy - 1, 3, 13, "#0088ff", ENEMY_INK);
  } else if (key === "bear") {
    // Battle-damaged Bear Rider (<50% HP): white bandage & Blue Isolenta strap on bear flank + smoldering Ushanka tuft
    const bx = facing === "l" ? Math.round(W * 0.62) : Math.round(W * 0.38);
    pen.box(bx - 5, cy - 3, 10, 5, "#f8fafc", ENEMY_INK);
    pen.rect(bx - 2, cy - 2, 4, 3, "#ef4444");
    pen.box(bx - 6, cy + 1, 12, 3, "#0088ff", ENEMY_INK);
    const ux = facing === "l" ? 24 : 53;
    pen.ellipse(ux, 21 - frame, frame === 0 ? 3 : 4, frame === 0 ? 4 : 5, "#ff5400", ENEMY_INK);
    pen.ellipse(ux, 21 - frame, 2, 2, "#fef08a");
  } else {
    // Riot shield crack / Prigozhin rage fire
    pen.ellipse(cx, cy - 6, frame === 0 ? 4 : 5, frame === 0 ? 5 : 6, "#ff5400", ENEMY_INK);
    pen.ellipse(cx, cy - 5, 2, 3, "#fef08a");
  }

  return pen.pixels;
}

export function renderEnemyGridToCanvas(
  grid: string[][],
  pxScale = ENEMY_PX_SCALE,
): HTMLCanvasElement {
  const h = grid.length;
  const w = grid[0]!.length;
  const canvas = document.createElement("canvas");
  canvas.width = w * pxScale;
  canvas.height = h * pxScale;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < h; y++) {
    const row = grid[y]!;
    for (let x = 0; x < w; x++) {
      const col = row[x];
      if (col) {
        ctx.fillStyle = col;
        ctx.fillRect(x * pxScale, y * pxScale, pxScale, pxScale);
      }
    }
  }
  return canvas;
}

export function buildEnemyDirectionalPair(
  key: EnemySpriteKey,
  frame: 0 | 1,
): { r: HTMLCanvasElement; l: HTMLCanvasElement } {
  return {
    r: renderEnemyGridToCanvas(buildEnemyFinalGrid(key, frame, "r"), ENEMY_PX_SCALE),
    l: renderEnemyGridToCanvas(buildEnemyFinalGrid(key, frame, "l"), ENEMY_PX_SCALE),
  };
}

export function buildEnemyDamagedDirectionalPair(
  key: EnemySpriteKey,
  frame: 0 | 1,
): { r: HTMLCanvasElement; l: HTMLCanvasElement } {
  return {
    r: renderEnemyGridToCanvas(buildEnemyDamagedGrid(key, frame, "r"), ENEMY_PX_SCALE),
    l: renderEnemyGridToCanvas(buildEnemyDamagedGrid(key, frame, "l"), ENEMY_PX_SCALE),
  };
}

export function buildEnemyStandaloneCanvas(
  key: EnemySpriteKey,
  frame: 0 | 1,
  damaged = false,
): HTMLCanvasElement {
  const defaultFacing = key === "boss" ? "l" : "r";
  const grid = damaged
    ? buildEnemyDamagedGrid(key, frame, defaultFacing)
    : buildEnemyFinalGrid(key, frame, defaultFacing);
  return renderEnemyGridToCanvas(grid, ENEMY_PX_SCALE);
}

const cachedEnemyPreviews = new Map<EnemySpriteKey, string>();

export function buildEnemyPreviewDataUrl(key: EnemySpriteKey): string {
  if (typeof document === "undefined") return "";
  const existing = cachedEnemyPreviews.get(key);
  if (existing) return existing;
  const url = buildEnemyStandaloneCanvas(key, 0).toDataURL();
  cachedEnemyPreviews.set(key, url);
  return url;
}
