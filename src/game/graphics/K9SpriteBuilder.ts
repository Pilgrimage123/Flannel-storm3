/**
 * K9SpriteBuilder.ts — Caricature Big-Head Conscript K9 Recon Hound Sprite Builder
 *
 * Pure pixel-grid art generator (64x52 logical pixels -> 128x104 physical at 2x)
 * producing high-contrast, instantly recognizable big-head caricature German Shepherd
 * attack dogs with:
 * - Oversized expressive caricature head (~45-50% of silhouette)
 * - Tall pointed Shepherd ears flanking a tilted Soviet SSh-68 steel pot helmet
 * - Huge glowing manic amber-yellow eyes, furrowed angry brows & tan Shepherd pips
 * - Prominent charcoal snout, bulbous glossy black nose, bared white fangs & wagging pink tongue
 * - Studded red tactical collar with brass tag separating head from compact body
 * - Olive flak vest with St. George ribbon, upright "Z" stencils & pulsing tin-can sniffer radar
 * - Distinct 2-frame bounding vs. mid-air gathered gallop leg animation
 */

export const K9_LOGICAL_W = 64;
export const K9_LOGICAL_H = 52;
export const K9_PX_SCALE = 2;
export const K9_INK = "#10140d";

export interface K9StencilMark {
  /** Logical X center when facing RIGHT */
  x: number;
  /** Logical Y center */
  y: number;
  size: "xs" | "sm";
  color: string;
  outline: string;
}

export interface K9GridBuild {
  width: number;
  height: number;
  /** Row-major 2D array of CSS hex color strings ("" = transparent) */
  pixels: string[][];
  /** Upright stencils to stamp AFTER horizontal mirroring */
  stencils: K9StencilMark[];
  /** Approximate bounding box of the caricature head region for proportion checks */
  headBounds: { x0: number; y0: number; x1: number; y1: number };
  /** Approximate bounding box of the compact torso region for proportion checks */
  bodyBounds: { x0: number; y0: number; x1: number; y1: number };
}

class PureGridPen {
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

  hSpan(x0: number, x1: number, y: number, color: string) {
    const a = Math.round(Math.min(x0, x1));
    const b = Math.round(Math.max(x0, x1));
    this.rect(a, y, b - a + 1, 1, color);
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, color: string) {
    const icx = Math.round(cx);
    const icy = Math.round(cy);
    const irx = Math.max(1, Math.round(rx));
    const iry = Math.max(1, Math.round(ry));
    for (let dy = -iry; dy <= iry; dy++) {
      for (let dx = -irx; dx <= irx; dx++) {
        if ((dx * dx) / (irx * irx) + (dy * dy) / (iry * iry) <= 1.02) {
          this.px(icx + dx, icy + dy, color);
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

  addOutline(outlineColor = K9_INK) {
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

const Z_GLYPH_SM = ["1111", "0010", "0100", "1111"];
const Z_GLYPH_XS = ["111", "010", "111"];

function stampZOnGrid(
  pixels: string[][],
  cx: number,
  cy: number,
  size: "xs" | "sm",
  color: string,
  outline: string,
) {
  const map = size === "xs" ? Z_GLYPH_XS : Z_GLYPH_SM;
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
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      if (map[r]![c] === "1") {
        setSafe(ox + c, oy + r, color);
      }
    }
  }
}

/**
 * Draws a single articulated quadruped leg with paw & claws.
 */
function drawDogLeg(
  pen: PureGridPen,
  hipX: number,
  hipY: number,
  kneeX: number,
  kneeY: number,
  pawX: number,
  pawY: number,
  furColor: string,
  furShade: string,
  pawColor: string,
  clawColor: string,
) {
  pen.line(hipX, hipY, kneeX, kneeY, furColor, 3);
  pen.line(hipX - 1, hipY + 1, kneeX - 1, kneeY, furShade, 1);
  pen.line(kneeX, kneeY, pawX, pawY, furColor, 2);
  // Chunky paw pad + forward toes
  pen.rect(pawX - 1, pawY - 1, 5, 3, furColor);
  pen.rect(pawX + 1, pawY, 4, 2, pawColor);
  pen.px(pawX + 4, pawY + 1, clawColor);
  pen.px(pawX + 3, pawY + 1, clawColor);
}

/**
 * Pure, DOM-free builder for the right-facing Caricature Big-Head K9 Hound pixel grid.
 * Stencils are returned separately so directional left/right bakes can stamp them upright.
 */
export function buildK9PixelGrid(frame: 0 | 1): K9GridBuild {
  const pen = new PureGridPen(K9_LOGICAL_W, K9_LOGICAL_H);

  // Palette tuned for maximum pop against muted olive Ukrainian steppe grass
  const cTanBright = "#f8c978";
  const cTanHi = "#f0aa54";
  const cTanMid = "#d98236";
  const cTanShade = "#9e531c";
  const cTanDeep = "#6e3610";
  const cCream = "#fde6b8";

  const cBlackHi = "#3e4656";
  const cBlackMid = "#222730";
  const cBlackDeep = "#12151c";

  const cEarPink = "#e68572";
  const cEarPinkHi = "#f8b4a6";

  const cVestHi = "#738f4a";
  const cVestMid = "#4d6331";
  const cVestDark = "#2d3b1c";

  const cHelmHi = "#82a154";
  const cHelmMid = "#536b34";
  const cHelmDark = "#30401d";

  const cCollarHi = "#ef4444";
  const cCollarMid = "#b91c1c";
  const cCollarDark = "#7f1d1d";

  const cEyeBright = "#fef08a";
  const cEyeGold = "#facc15";
  const cEyeOrange = "#f59e0b";

  const cTongueHi = "#fda4af";
  const cTongueMid = "#fb7185";
  const cTongueDark = "#e11d48";
  const cMouthDark = "#680e16";

  const bodyY = frame === 0 ? 0 : -2;
  const headY = frame === 0 ? 0 : -2;
  const headX = frame === 0 ? 1 : 0;

  // =========================================================================
  // 1. FAR-SIDE LEGS (darker fur for clear depth separation)
  // =========================================================================
  if (frame === 0) {
    // Extended bound: far-back leg kicking back-left, far-front leg lunging forward-right
    drawDogLeg(
      pen,
      15,
      33 + bodyY,
      10,
      40 + bodyY,
      5,
      45,
      cTanShade,
      cTanDeep,
      cBlackMid,
      "#cbd5e1",
    );
    drawDogLeg(
      pen,
      32,
      33 + bodyY,
      37,
      40 + bodyY,
      44,
      45,
      cTanShade,
      cTanDeep,
      cBlackMid,
      "#cbd5e1",
    );
  } else {
    // Mid-air gathered tuck: legs drawn compactly underneath belly with clean negative space
    drawDogLeg(
      pen,
      17,
      32 + bodyY,
      19,
      39 + bodyY,
      20,
      44,
      cTanShade,
      cTanDeep,
      cBlackMid,
      "#cbd5e1",
    );
    drawDogLeg(
      pen,
      31,
      32 + bodyY,
      29,
      39 + bodyY,
      28,
      44,
      cTanShade,
      cTanDeep,
      cBlackMid,
      "#cbd5e1",
    );
  }

  // =========================================================================
  // 2. BUSHY CURVED SHEPHERD TAIL (left rear, wagging higher on frame 1)
  // =========================================================================
  const tailTipX = frame === 0 ? 4 : 6;
  const tailTipY = (frame === 0 ? 19 : 14) + bodyY;
  pen.line(14, 27 + bodyY, 8, 24 + bodyY, cTanMid, 4);
  pen.line(9, 24 + bodyY, tailTipX, tailTipY, cBlackMid, 3);
  pen.line(12, 26 + bodyY, tailTipX + 1, tailTipY + 1, cBlackMid, 2);
  pen.line(12, 28 + bodyY, tailTipX + 2, tailTipY + 3, cTanHi, 2);
  pen.px(tailTipX, tailTipY, cBlackDeep);
  pen.px(tailTipX + 1, tailTipY - 1, cBlackHi);

  // =========================================================================
  // 3. COMPACT QUADRUPED TORSO (gives classic big-head caricature proportions!)
  // =========================================================================
  // Rounded muscular rump + chest
  pen.ellipse(17, 30 + bodyY, 6, 6, cTanMid);
  pen.ellipse(30, 30 + bodyY, 6, 6, cTanHi);
  pen.rect(16, 25 + bodyY, 15, 11, cTanMid);
  // Warm cream chest fluff & belly underside highlight
  pen.ellipse(33, 32 + bodyY, 4, 4, cTanBright);
  pen.rect(32, 30 + bodyY, 4, 4, cCream);
  pen.hSpan(17, 30, 35 + bodyY, cTanShade);
  // Dark German Shepherd saddle over upper back & rump
  pen.hSpan(13, 22, 25 + bodyY, cBlackMid);
  pen.hSpan(12, 20, 26 + bodyY, cBlackMid);
  pen.hSpan(13, 18, 27 + bodyY, cBlackHi);
  // Sunlit hip highlight
  pen.rect(13, 29 + bodyY, 3, 3, cTanHi);

  // =========================================================================
  // 4. OLIVE SOVIET FLAK VEST + ST. GEORGE RIBBON + TIN-CAN SNIFFER RADAR
  // =========================================================================
  // Tin-can sniffer radar mounted on vest back
  const radX = 21;
  const radY = 18 + bodyY;
  pen.line(radX + 1, radY + 6, radX + 1, radY + 2, "#475569", 2);
  // Little tilted metallic tin can
  pen.rect(radX - 2, radY - 1, 6, 5, "#64748b");
  pen.rect(radX - 1, radY, 4, 3, "#cbd5e1");
  pen.px(radX + 2, radY, "#f8fafc");
  pen.px(radX - 1, radY + 2, "#334155");
  // Pulsing stealth-sniffer radar waves above the tin can
  const waveCol = frame === 0 ? "#38bdf8" : "#ffd60a";
  pen.hSpan(radX - 1, radX + 3, radY - 3, waveCol);
  pen.px(radX - 2, radY - 2, waveCol);
  pen.px(radX + 4, radY - 2, waveCol);
  if (frame === 1) {
    pen.hSpan(radX - 2, radX + 4, radY - 5, "#fef08a");
    pen.px(radX - 3, radY - 4, waveCol);
    pen.px(radX + 5, radY - 4, waveCol);
  }

  // Olive tactical flak vest wrapping mid-body
  pen.rect(17, 24 + bodyY, 13, 12, cVestMid);
  pen.hSpan(18, 29, 24 + bodyY, cVestHi);
  pen.hSpan(18, 29, 25 + bodyY, cVestHi);
  pen.rect(17, 33 + bodyY, 13, 3, cVestDark);
  // Dark belly strap & buckle
  pen.rect(19, 36 + bodyY, 9, 2, cBlackDeep);
  pen.rect(22, 36 + bodyY, 3, 2, "#94a3b8");

  // Bold Orange-Black St. George ribbon across upper vest shoulder
  pen.hSpan(17, 29, 26 + bodyY, "#ff7300");
  pen.hSpan(17, 29, 27 + bodyY, "#18181b");
  pen.hSpan(17, 29, 28 + bodyY, "#ff7300");

  // =========================================================================
  // 5. NEAR-SIDE LEGS (bright golden-tan foreground gallop stride!)
  // =========================================================================
  if (frame === 0) {
    // Full stretch gallop: rear leg pushing hard off ground, front paw lunging forward
    drawDogLeg(pen, 16, 32 + bodyY, 12, 40 + bodyY, 9, 47, cTanHi, cTanMid, cTanBright, cBlackDeep);
    drawDogLeg(
      pen,
      31,
      32 + bodyY,
      36,
      40 + bodyY,
      41,
      47,
      cTanHi,
      cTanMid,
      cTanBright,
      cBlackDeep,
    );
  } else {
    // Gathered mid-air leap: paws tucked briskly under chest/belly
    drawDogLeg(
      pen,
      15,
      31 + bodyY,
      16,
      39 + bodyY,
      16,
      45,
      cTanHi,
      cTanMid,
      cTanBright,
      cBlackDeep,
    );
    drawDogLeg(
      pen,
      32,
      31 + bodyY,
      30,
      39 + bodyY,
      29,
      45,
      cTanHi,
      cTanMid,
      cTanBright,
      cBlackDeep,
    );
  }

  // =========================================================================
  // 6. STUDDED CRIMSON TACTICAL COLLAR (crisp visual neck break!)
  // =========================================================================
  pen.line(30, 25 + bodyY, 36, 33 + bodyY, cCollarDark, 4);
  pen.line(31, 25 + bodyY, 37, 32 + bodyY, cCollarMid, 3);
  pen.line(32, 26 + bodyY, 37, 31 + bodyY, cCollarHi, 1);
  // Gleaming metal collar studs resting squarely on crimson leather
  pen.px(31, 26 + bodyY, "#f8fafc");
  pen.px(33, 29 + bodyY, "#f8fafc");
  pen.px(35, 31 + bodyY, "#f8fafc");
  // Dangling gold brass dog-tag at chest
  pen.rect(36, 33 + bodyY, 3, 3, "#facc15");
  pen.px(37, 34 + bodyY, "#fef08a");

  // =========================================================================
  // 7. MASSIVE CARICATURE GERMAN SHEPHERD HEAD (the star of the sprite!)
  // =========================================================================
  const hx = 42 + headX;
  const hy = 20 + headY;

  // 7a. FAR-FRONT POINTED SHEPHERD EAR (angled outward-right past helmet!)
  pen.triangle(hx + 3, hy - 7, hx + 10, hy - 6, hx + 10, hy - 17, cBlackMid);
  pen.triangle(hx + 5, hy - 7, hx + 9, hy - 7, hx + 9, hy - 14, cEarPink);
  pen.line(hx + 7, hy - 8, hx + 8, hy - 13, cEarPinkHi, 1);

  // 7b. HUGE CARICATURE CRANIUM, PUFFY CHEEKS & FLUFFY CHEEK RUFF
  // Upper dark Shepherd skull dome
  pen.ellipse(hx, hy - 2, 10, 8, cBlackMid);
  pen.ellipse(hx - 1, hy - 4, 8, 5, cBlackHi);
  // Broad warm golden-tan lower face & puffy cheeks (super vibrant!)
  pen.ellipse(hx - 1, hy + 3, 10, 7, cTanMid);
  pen.ellipse(hx - 1, hy + 2, 9, 6, cTanHi);
  pen.ellipse(hx - 2, hy + 3, 6, 4, cTanBright);
  // Fluffy cartoon cheek fur tufts jutting out the back-left jaw
  pen.triangle(hx - 8, hy + 1, hx - 8, hy + 6, hx - 12, hy + 3, cTanHi);
  pen.triangle(hx - 7, hy + 4, hx - 6, hy + 8, hx - 11, hy + 6, cTanBright);
  pen.px(hx - 10, hy + 3, cCream);
  pen.px(hx - 9, hy + 6, cCream);
  // Subtle Shepherd cheek dimple/whisker dot
  pen.px(hx - 5, hy + 4, cTanShade);

  // 7c. NEAR-BACK POINTED SHEPHERD EAR (flared tall & back-left behind helmet rim!)
  pen.triangle(hx - 11, hy - 4, hx - 3, hy - 7, hx - 11, hy - 17, cBlackMid);
  pen.line(hx - 11, hy - 5, hx - 11, hy - 16, cBlackDeep, 1);
  pen.triangle(hx - 9, hy - 5, hx - 5, hy - 7, hx - 9, hy - 14, cEarPink);
  pen.line(hx - 8, hy - 6, hx - 9, hy - 12, cEarPinkHi, 1);
  // Warm tan fur tuft at ear base
  pen.rect(hx - 10, hy - 5, 4, 2, cTanHi);

  // 7d. TILTED SOVIET SSh-68 STEEL POT HELMET (smooth dome between flared ears!)
  pen.hSpan(hx - 4, hx + 4, hy - 14, cHelmHi);
  pen.hSpan(hx - 6, hx + 6, hy - 13, cHelmHi);
  pen.hSpan(hx - 7, hx + 7, hy - 12, cHelmMid);
  pen.hSpan(hx - 7, hx + 7, hy - 11, cHelmMid);
  pen.hSpan(hx - 7, hx + 7, hy - 10, cHelmMid);
  pen.hSpan(hx - 7, hx + 7, hy - 9, cHelmMid);
  // Flared helmet brim tilted aggressively down over forehead
  pen.hSpan(hx - 8, hx + 8, hy - 8, cHelmDark);
  pen.hSpan(hx - 8, hx + 8, hy - 7, cHelmDark);
  pen.px(hx - 5, hy - 12, "#a3be72"); // subtle steel sheen
  pen.px(hx - 4, hy - 13, "#b7cf88");
  pen.px(hx + 5, hy - 8, cHelmMid);
  // Helmet chinstrap curving neatly down behind cheek
  pen.line(hx - 7, hy - 7, hx - 7, hy + 2, "#2c3621", 1);

  // 7e. PROMINENT CHARCOAL SNOUT, BULBOUS GLOSSY NOSE & SNARLING FANGED JAWS
  const jawOpen = frame === 0 ? 1 : 0; // Frame 0 wide snarl, Frame 1 aggressive chomp!

  // Upper muzzle bridge (bold dark Shepherd mask jutting right)
  pen.rect(hx + 4, hy - 2, 11, 6, cBlackMid);
  pen.hSpan(hx + 5, hx + 13, hy - 2, cBlackHi); // bright nose bridge ridge
  pen.hSpan(hx + 6, hx + 12, hy - 1, cBlackHi);
  // Warm tan muzzle cheek blend under eyes
  pen.rect(hx + 3, hy + 1, 5, 3, cTanHi);
  pen.rect(hx + 5, hy + 2, 5, 2, cTanMid);

  // Big bulbous glossy wet black dog nose at tip of snout!
  pen.ellipse(hx + 15, hy - 1, 3, 2, cBlackDeep);
  pen.rect(hx + 14, hy - 3, 3, 2, cBlackDeep);
  pen.px(hx + 14, hy - 2, "#ffffff"); // wet nose shine glint!
  pen.px(hx + 15, hy - 2, "#94a3b8");

  // Open snarling crimson mouth cavity
  pen.rect(hx + 4, hy + 4, 11, 4 + jawOpen, cMouthDark);
  pen.rect(hx + 5, hy + 5, 9, 2 + jawOpen, "#991b1b");

  // Lower jaw & chin fur
  const lowerJawY = hy + 8 + jawOpen;
  pen.rect(hx + 2, lowerJawY, 12, 3, cTanMid);
  pen.hSpan(hx + 3, hx + 12, lowerJawY + 2, cTanShade);
  pen.hSpan(hx + 4, hx + 13, lowerJawY, cBlackMid); // dark lower lip line

  // RAZOR-SHARP WHITE FANGS (upper & lower canines popping against crimson mouth!)
  // Upper fangs pointing down
  pen.px(hx + 6, hy + 4, "#ffffff");
  pen.px(hx + 9, hy + 4, "#ffffff");
  pen.px(hx + 9, hy + 5, "#e2e8f0");
  pen.px(hx + 12, hy + 4, "#ffffff");
  // Prominent front canine fang!
  pen.rect(hx + 13, hy + 4, 2, 2, "#ffffff");
  pen.px(hx + 14, hy + 6, "#ffffff");

  // Lower fangs pointing up
  pen.px(hx + 7, lowerJawY - 1, "#ffffff");
  pen.px(hx + 11, lowerJawY - 1, "#ffffff");
  pen.px(hx + 13, lowerJawY - 1, "#ffffff");
  pen.px(hx + 13, lowerJawY - 2, "#e2e8f0");

  // BIG FLOPPY BRIGHT PINK CARICATURE TONGUE (lolling & flapping between frames!)
  if (frame === 0) {
    pen.rect(hx + 7, hy + 6, 6, 4, cTongueMid);
    pen.rect(hx + 9, hy + 9, 5, 3, cTongueMid);
    pen.rect(hx + 10, hy + 11, 3, 2, cTongueDark);
    pen.line(hx + 8, hy + 7, hx + 12, hy + 10, cTongueHi, 1); // glossy highlight
    pen.px(hx + 10, hy + 8, cTongueDark); // central tongue crease
  } else {
    pen.rect(hx + 8, hy + 6, 6, 3, cTongueMid);
    pen.rect(hx + 11, hy + 8, 5, 2, cTongueMid);
    pen.px(hx + 14, hy + 9, cTongueDark);
    pen.line(hx + 9, hy + 7, hx + 13, hy + 8, cTongueHi, 1);
    // Tiny animated drool speck flying off snout on chomp frame!
    pen.px(hx + 17, hy + 5, "#e0f2fe");
  }

  // 7f. HUGE EXPRESSIVE CARICATURE EYES & ANGRY SLANTED BROWS
  // Iconic tan Shepherd eyebrow pips above dark brow
  pen.rect(hx - 1, hy - 6, 3, 1, cTanBright);
  pen.rect(hx + 6, hy - 6, 2, 1, cTanBright);

  // Warm tan fur bridge separating the two big cartoon eyes (prevents "sunglasses" read!)
  pen.rect(hx + 4, hy - 4, 2, 5, cTanMid);
  pen.px(hx + 4, hy - 2, cTanHi);

  // Near eye (big manic amber-yellow eye!)
  pen.rect(hx - 2, hy - 4, 6, 5, cBlackDeep); // dark expressive eye rim
  pen.rect(hx - 1, hy - 3, 4, 3, cEyeBright);
  pen.hSpan(hx - 1, hx + 2, hy - 1, cEyeGold);
  pen.px(hx - 1, hy - 1, cEyeOrange);
  // Fierce focused black pupil + bright white specular glint
  pen.rect(hx + 1, hy - 3, 2, 2, "#09090b");
  pen.px(hx, hy - 3, "#ffffff");

  // Far eye (3/4 perspective on right side of brow, locking onto General Pavel!)
  pen.rect(hx + 6, hy - 4, 4, 4, cBlackDeep);
  pen.rect(hx + 7, hy - 3, 3, 2, cEyeBright);
  pen.px(hx + 7, hy - 2, cEyeGold);
  pen.px(hx + 9, hy - 3, "#09090b");
  pen.px(hx + 8, hy - 3, "#ffffff");

  // Angry furrowed brow line slashing down toward nose bridge (`\`)
  pen.line(hx - 3, hy - 5, hx + 3, hy - 3, cBlackDeep, 1);
  pen.line(hx + 6, hy - 3, hx + 10, hy - 5, cBlackDeep, 1);

  // =========================================================================
  // 8. CRISP 1PX PIXEL-ART INK SILHOUETTE OUTLINE
  // =========================================================================
  pen.addOutline(K9_INK);

  // Upright "Z" stencil anchors (stamped AFTER horizontal mirroring so never reversed!)
  const stencils: K9StencilMark[] = [
    // Bold white Z on the olive flak vest flank
    { x: 23, y: 32 + bodyY, size: "sm", color: "#ffffff", outline: K9_INK },
    // Crisp white Z on the tilted Soviet helmet front
    { x: hx, y: hy - 10, size: "sm", color: "#ffffff", outline: K9_INK },
  ];

  return {
    width: K9_LOGICAL_W,
    height: K9_LOGICAL_H,
    pixels: pen.pixels,
    stencils,
    headBounds: {
      x0: Math.max(0, hx - 12),
      y0: Math.max(0, hy - 17),
      x1: Math.min(K9_LOGICAL_W - 1, hx + 17),
      y1: Math.min(K9_LOGICAL_H - 1, hy + 13),
    },
    bodyBounds: {
      x0: 12,
      y0: Math.max(0, 24 + bodyY),
      x1: 35,
      y1: Math.min(K9_LOGICAL_H - 1, 37 + bodyY),
    },
  };
}

/**
 * Produces a standalone pixel grid with upright "Z" stencils already baked in
 * (facing RIGHT or LEFT). Useful for PNG export and unit tests.
 */
export function buildK9FinalGrid(frame: 0 | 1, facing: "r" | "l" = "r"): string[][] {
  const built = buildK9PixelGrid(frame);
  const out = built.pixels.map((row) => (facing === "r" ? [...row] : [...row].reverse()));

  for (const st of built.stencils) {
    const sx = facing === "r" ? st.x : built.width - 1 - st.x;
    stampZOnGrid(out, sx, st.y, st.size, st.color, st.outline);
  }
  return out;
}

function renderGridToCanvas(grid: string[][], pxScale = K9_PX_SCALE): HTMLCanvasElement {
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

/**
 * Builds both right-facing (`r`) and left-facing (`l`) 128x104 Phaser canvases
 * with upright "Z" stencils baked cleanly on both orientations.
 */
export function buildK9DirectionalPair(frame: 0 | 1): {
  r: HTMLCanvasElement;
  l: HTMLCanvasElement;
} {
  return {
    r: renderGridToCanvas(buildK9FinalGrid(frame, "r"), K9_PX_SCALE),
    l: renderGridToCanvas(buildK9FinalGrid(frame, "l"), K9_PX_SCALE),
  };
}

/**
 * Builds a single right-facing 128x104 canvas for PixelArt compatibility.
 */
export function buildK9StandaloneCanvas(frame: 0 | 1): HTMLCanvasElement {
  return renderGridToCanvas(buildK9FinalGrid(frame, "r"), K9_PX_SCALE);
}
