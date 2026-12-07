import type * as Phaser from "phaser";

const INK = "#10140d";

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function registerCanvas(
  textures: Phaser.Textures.TextureManager,
  key: string,
  canvas: HTMLCanvasElement,
) {
  if (textures.exists(key)) {
    textures.remove(key);
  }
  textures.addCanvas(key, canvas);
}

class HeroPixelPen {
  ctx: CanvasRenderingContext2D;
  s: number;
  constructor(ctx: CanvasRenderingContext2D, pxSize = 2) {
    this.ctx = ctx;
    this.s = pxSize;
    this.ctx.imageSmoothingEnabled = false;
  }

  px(x: number, y: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x) * this.s, Math.round(y) * this.s, this.s, this.s);
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    if (w <= 0 || h <= 0) return;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(
      Math.round(x) * this.s,
      Math.round(y) * this.s,
      Math.round(w) * this.s,
      Math.round(h) * this.s,
    );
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
        if ((dx * dx) / (irx * irx) + (dy * dy) / (iry * iry) <= 1) {
          this.px(icx + dx, icy + dy, color);
        }
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, color: string, thick = 1) {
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
      if (thick <= 1) this.px(ix0, iy0, color);
      else this.rect(ix0, iy0, thick, thick, color);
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
}

/**
 * Stamps a crisp 1px dark inner ink silhouette and optional 2px neon outer aura
 * around all opaque pixels on a logical grid.
 */
function applyHeroOutline(
  canvas: HTMLCanvasElement,
  pxSize: number,
  innerColor: string,
  outerGlowColor: string | null = null,
) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const gw = Math.floor(canvas.width / pxSize);
  const gh = Math.floor(canvas.height / pxSize);
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;

  const solid = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      const idx = (y * pxSize * canvas.width + x * pxSize) * 4;
      if (d[idx + 3]! > 20) solid[y * gw + x] = 1;
    }
  }

  const inner = new Uint8Array(gw * gh);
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
        inner[i] = 1;
      }
    }
  }

  if (outerGlowColor) {
    const outer1 = new Uint8Array(gw * gh);
    const outer2 = new Uint8Array(gw * gh);
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const i = y * gw + x;
        if (solid[i] || inner[i]) continue;
        if (
          (x > 0 && inner[i - 1]) ||
          (x < gw - 1 && inner[i + 1]) ||
          (y > 0 && inner[i - gw]) ||
          (y < gh - 1 && inner[i + gw]) ||
          (x > 0 && y > 0 && inner[i - gw - 1]) ||
          (x < gw - 1 && y > 0 && inner[i - gw + 1]) ||
          (x > 0 && y < gh - 1 && inner[i + gw - 1]) ||
          (x < gw - 1 && y < gh - 1 && inner[i + gw + 1])
        ) {
          outer1[i] = 1;
        }
      }
    }
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const i = y * gw + x;
        if (solid[i] || inner[i] || outer1[i]) continue;
        if (
          (x > 0 && outer1[i - 1]) ||
          (x < gw - 1 && outer1[i + 1]) ||
          (y > 0 && outer1[i - gw]) ||
          (y < gh - 1 && outer1[i + gw])
        ) {
          outer2[i] = 1;
        }
      }
    }
    ctx.fillStyle = "rgba(0, 245, 212, 0.42)";
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        if (outer2[y * gw + x]) ctx.fillRect(x * pxSize, y * pxSize, pxSize, pxSize);
      }
    }
    ctx.fillStyle = outerGlowColor;
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        if (outer1[y * gw + x]) ctx.fillRect(x * pxSize, y * pxSize, pxSize, pxSize);
      }
    }
  }

  ctx.fillStyle = innerColor;
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      if (inner[y * gw + x]) ctx.fillRect(x * pxSize, y * pxSize, pxSize, pxSize);
    }
  }
}

export type HeroPoseName =
  "idle_0" | "idle_1" | "run_0" | "run_1" | "run_2" | "run_3" | "dash_0" | "dash_1" | "fire_0";
type PoseName = HeroPoseName;

interface PoseMetrics {
  headX: number;
  headY: number;
  torsoX: number;
  torsoY: number;
  leftHipX: number;
  leftKneeX: number;
  leftKneeY: number;
  leftFootX: number;
  leftFootY: number;
  rightHipX: number;
  rightKneeX: number;
  rightKneeY: number;
  rightFootX: number;
  rightFootY: number;
  antennaSway: number;
  glintShift: number;
  dashStreaks: boolean;
}

function getPoseMetrics(pose: PoseName): PoseMetrics {
  switch (pose) {
    case "idle_0":
      return {
        headX: 0,
        headY: 0,
        torsoX: 0,
        torsoY: 0,
        leftHipX: 22,
        leftKneeX: 20,
        leftKneeY: 51,
        leftFootX: 18,
        leftFootY: 59,
        rightHipX: 30,
        rightKneeX: 33,
        rightKneeY: 51,
        rightFootX: 34,
        rightFootY: 59,
        antennaSway: 0,
        glintShift: 0,
        dashStreaks: false,
      };
    case "idle_1":
      return {
        headX: 0,
        headY: 1,
        torsoX: 0,
        torsoY: 1,
        leftHipX: 22,
        leftKneeX: 20,
        leftKneeY: 51,
        leftFootX: 18,
        leftFootY: 59,
        rightHipX: 30,
        rightKneeX: 33,
        rightKneeY: 51,
        rightFootX: 34,
        rightFootY: 59,
        antennaSway: 1,
        glintShift: 1,
        dashStreaks: false,
      };
    case "run_0":
      // Right foot planted forward, left leg extended back
      return {
        headX: 1,
        headY: 0,
        torsoX: 1,
        torsoY: 0,
        leftHipX: 21,
        leftKneeX: 16,
        leftKneeY: 51,
        leftFootX: 11,
        leftFootY: 57,
        rightHipX: 30,
        rightKneeX: 36,
        rightKneeY: 51,
        rightFootX: 39,
        rightFootY: 59,
        antennaSway: -1,
        glintShift: 0,
        dashStreaks: false,
      };
    case "run_1":
      // Contact squash / passing low
      return {
        headX: 1,
        headY: 2,
        torsoX: 1,
        torsoY: 2,
        leftHipX: 23,
        leftKneeX: 22,
        leftKneeY: 52,
        leftFootX: 17,
        leftFootY: 56,
        rightHipX: 29,
        rightKneeX: 31,
        rightKneeY: 52,
        rightFootX: 30,
        rightFootY: 60,
        antennaSway: -2,
        glintShift: 1,
        dashStreaks: false,
      };
    case "run_2":
      // Left leg striding forward, right leg thrust back
      return {
        headX: 1,
        headY: 0,
        torsoX: 1,
        torsoY: 0,
        leftHipX: 24,
        leftKneeX: 31,
        leftKneeY: 51,
        leftFootX: 36,
        leftFootY: 59,
        rightHipX: 28,
        rightKneeX: 20,
        rightKneeY: 51,
        rightFootX: 14,
        rightFootY: 57,
        antennaSway: -1,
        glintShift: 2,
        dashStreaks: false,
      };
    case "run_3":
      // Athletic high lift / push-off
      return {
        headX: 2,
        headY: -1,
        torsoX: 1,
        torsoY: -1,
        leftHipX: 23,
        leftKneeX: 25,
        leftKneeY: 51,
        leftFootX: 24,
        leftFootY: 60,
        rightHipX: 30,
        rightKneeX: 36,
        rightKneeY: 49,
        rightFootX: 35,
        rightFootY: 55,
        antennaSway: -2,
        glintShift: 1,
        dashStreaks: false,
      };
    case "dash_0":
      return {
        headX: 4,
        headY: 2,
        torsoX: 3,
        torsoY: 2,
        leftHipX: 22,
        leftKneeX: 14,
        leftKneeY: 51,
        leftFootX: 8,
        leftFootY: 56,
        rightHipX: 31,
        rightKneeX: 39,
        rightKneeY: 50,
        rightFootX: 42,
        rightFootY: 58,
        antennaSway: -3,
        glintShift: 1,
        dashStreaks: true,
      };
    case "dash_1":
      return {
        headX: 5,
        headY: 1,
        torsoX: 4,
        torsoY: 1,
        leftHipX: 23,
        leftKneeX: 17,
        leftKneeY: 50,
        leftFootX: 10,
        leftFootY: 54,
        rightHipX: 31,
        rightKneeX: 40,
        rightKneeY: 49,
        rightFootX: 43,
        rightFootY: 57,
        antennaSway: -4,
        glintShift: 2,
        dashStreaks: true,
      };
    case "fire_0":
      // Braced firing recoil stance
      return {
        headX: -1,
        headY: 1,
        torsoX: -1,
        torsoY: 1,
        leftHipX: 21,
        leftKneeX: 18,
        leftKneeY: 52,
        leftFootX: 16,
        leftFootY: 59,
        rightHipX: 31,
        rightKneeX: 34,
        rightKneeY: 52,
        rightFootX: 36,
        rightFootY: 59,
        antennaSway: -2,
        glintShift: 0,
        dashStreaks: false,
      };
  }
}

function drawLegAndBoot(
  pen: HeroPixelPen,
  hipX: number,
  hipY: number,
  kneeX: number,
  kneeY: number,
  footX: number,
  footY: number,
  isLoud: boolean,
  isFront: boolean,
) {
  const pantsBase = isLoud ? (isFront ? "#3f5727" : "#2c3d1b") : isFront ? "#243044" : "#161f2e";
  const pantsHi = isLoud ? (isFront ? "#577537" : "#3c5226") : isFront ? "#334155" : "#1e293b";
  const pantsDark = isLoud ? "#1e2b12" : "#0f172a";
  const padCol = isLoud ? "#1c2119" : "#0b111c";
  const bootMain = isFront ? "#1f2026" : "#14151a";
  const bootHi = isFront ? "#4b5563" : "#334155";
  const soleCol = "#0c0d10";

  // Thigh segment (thick tapered trousers)
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = hipX + (kneeX - hipX) * t;
    const y = hipY + (kneeY - hipY) * t;
    pen.rect(x - 3, y, 7, 2, pantsBase);
    pen.rect(x - 3, y, 2, 2, pantsDark);
    pen.px(x + 2, y, pantsHi);
  }

  // Shin segment
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = kneeX + (footX - kneeX) * t;
    const y = kneeY + (footY - kneeY) * t;
    pen.rect(x - 3, y, 6, 2, pantsBase);
    pen.rect(x - 3, y, 2, 2, pantsDark);
    pen.px(x + 2, y, pantsHi);
  }

  // Tactical knee pad
  pen.rect(kneeX - 1, kneeY - 1, 5, 4, padCol);
  pen.rect(kneeX, kneeY, 3, 1, bootHi);

  // Heavy treaded combat boot (angled forward with toe cap highlight)
  pen.rect(footX - 3, footY - 1, 8, 5, bootMain);
  pen.rect(footX + 3, footY + 1, 4, 3, bootMain);
  pen.rect(footX + 3, footY + 1, 3, 1, bootHi); // polished toe cap
  pen.rect(footX - 2, footY, 2, 2, bootHi); // ankle lace highlight
  pen.rect(footX - 3, footY + 3, 10, 2, soleCol); // chunky lug sole
  pen.px(footX - 2, footY + 4, "#3f3f46");
  pen.px(footX + 2, footY + 4, "#3f3f46");
  pen.px(footX + 5, footY + 4, "#3f3f46");
}

function drawHeroHead(
  pen: HeroPixelPen,
  hx: number,
  hy: number,
  isLoud: boolean,
  glintShift: number,
) {
  // Warm, weathered realistic skin palette matching reference portrait
  const skinHighlight = "#f7cbb0";
  const skinLight = "#eab08e";
  const skinMid = "#cf8c68";
  const skinShade = "#a36242";
  const skinDeep = "#6e3b24";

  // Multi-tone silver & salt-and-pepper hair/beard palette
  const silverPure = "#ffffff";
  const silverBright = "#f1f5f9";
  const silverMid = "#cbd5e1";
  const pepperMid = "#94a3b8";
  const pepperDark = "#64748b";

  // Strong neck & shadowed throat above collar
  pen.rect(hx - 4, hy + 17, 9, 4, skinShade);
  pen.rect(hx - 2, hy + 18, 5, 3, skinDeep);

  // Sculpted 3/4 face base with defined cheekbones and square tapered jaw
  pen.rect(hx - 6, hy + 5, 14, 10, skinMid);
  pen.rect(hx - 5, hy + 6, 12, 9, skinLight);
  pen.rect(hx - 2, hy + 6, 9, 5, skinHighlight); // sunlit forehead & cheekbone plane
  pen.rect(hx - 6, hy + 6, 2, 8, skinShade); // rear temple/cheek contour
  pen.px(hx - 3, hy + 11, skinMid); // nasolabial cheek crease
  pen.px(hx + 6, hy + 11, skinMid);

  // Left ear (3/4 profile, neatly framed by silver temple hair)
  pen.rect(hx - 8, hy + 9, 2, 5, skinMid);
  pen.px(hx - 8, hy + 10, skinLight);
  pen.px(hx - 7, hy + 11, skinShade);
  pen.px(hx - 8, hy + 13, skinLight);

  // Structured straight nose bridge & rounded tip
  pen.rect(hx + 2, hy + 8, 2, 4, skinHighlight);
  pen.rect(hx + 1, hy + 10, 4, 2, skinLight);
  pen.px(hx + 3, hy + 11, skinHighlight);
  pen.px(hx + 1, hy + 12, skinShade); // left nostril shadow
  pen.px(hx + 4, hy + 12, skinShade); // right nostril shadow

  // === SIGNATURE CLOSELY-CROPPED SALT-AND-PEPPER BEARD, FULL MUSTACHE & SOUL PATCH ===
  // 1. Salt-and-pepper sideburns & cheek beard transition
  pen.rect(hx - 6, hy + 9, 2, 6, pepperMid);
  pen.px(hx - 6, hy + 10, silverMid);
  pen.px(hx - 5, hy + 11, pepperDark);
  pen.px(hx - 6, hy + 12, silverBright);
  pen.px(hx - 5, hy + 13, pepperDark);
  pen.px(hx - 4, hy + 12, pepperMid);
  pen.px(hx - 4, hy + 13, silverMid);
  pen.px(hx + 7, hy + 11, pepperMid);
  pen.px(hx + 7, hy + 12, silverMid);

  // 2. Neatly contoured jaw & chin beard base (closely trimmed, not overly long)
  pen.hSpan(hx - 5, hx + 7, hy + 15, pepperMid);
  pen.hSpan(hx - 5, hx + 7, hy + 16, silverMid);
  pen.hSpan(hx - 4, hx + 6, hy + 17, silverBright);
  pen.hSpan(hx - 2, hx + 4, hy + 18, pepperMid);
  // Salt-and-pepper texture along lower jaw
  pen.px(hx - 5, hy + 16, pepperDark);
  pen.px(hx - 3, hy + 17, pepperMid);
  pen.px(hx + 5, hy + 17, pepperMid);
  pen.px(hx + 7, hy + 16, pepperDark);
  pen.hSpan(hx - 1, hx + 4, hy + 17, silverPure); // bright sunlit chin contour

  // 3. Prominent, thick silver-white mustache arching over upper lip
  pen.hSpan(hx - 3, hx + 6, hy + 13, silverPure);
  pen.hSpan(hx - 4, hx + 7, hy + 14, silverBright);
  pen.px(hx - 4, hy + 13, silverMid);
  pen.px(hx + 7, hy + 13, silverMid);
  pen.px(hx + 2, hy + 13, silverMid); // subtle philtrum dip in mustache top
  // Downward-curving mustache corners
  pen.px(hx - 4, hy + 15, silverMid);
  pen.px(hx + 7, hy + 15, silverMid);

  // 4. Calm, firm mouth line + warm chin hollows flanking the central soul-patch tuft
  pen.hSpan(hx - 1, hx + 5, hy + 15, skinDeep); // calm straight mouth shadow under mustache
  pen.px(hx - 2, hy + 15, skinShade); // left chin hollow beside soul patch
  pen.px(hx - 1, hy + 16, pepperDark);
  pen.px(hx + 5, hy + 16, pepperDark); // right chin hollow beside soul patch
  // Distinct central silver-white soul-patch tuft under lower lip (signature photo detail!)
  pen.rect(hx + 1, hy + 15, 3, 2, silverPure);
  pen.px(hx + 2, hy + 16, silverBright);

  if (isLoud) {
    // === NORMAL STANCE: PIERCE CALM STEEL-BLUE EYES + OLIVE ACH COMBAT HELMET ===
    const helmRim = "#f59e0b";
    const helmHi = "#7ba344";
    const helmBase = "#4f6f2b";
    const helmDark = "#304718";
    const helmDeep = "#1d2b0e";

    // Subtle helmet brow shadow & silver temple hair peeking beneath helmet rim
    pen.rect(hx - 6, hy + 6, 14, 1, skinShade);
    pen.rect(hx - 6, hy + 7, 2, 2, silverMid);
    pen.px(hx - 5, hy + 8, pepperDark);

    // Low, authoritative silver-grey eyebrows with inner furrow
    pen.hSpan(hx - 3, hx + 1, hy + 8, silverBright);
    pen.px(hx - 3, hy + 8, pepperDark);
    pen.px(hx + 1, hy + 8, silverMid);
    pen.hSpan(hx + 3, hx + 7, hy + 8, silverBright);
    pen.px(hx + 3, hy + 8, silverMid);
    pen.px(hx + 7, hy + 8, pepperDark);
    pen.px(hx + 2, hy + 8, skinShade); // glabella brow crease

    // Calm, focused steel-blue eyes with realistic crow's-feet crinkles
    pen.px(hx - 4, hy + 9, skinShade); // outer crow's feet
    pen.px(hx - 4, hy + 10, skinShade);
    pen.rect(hx - 2, hy + 9, 3, 2, "#f1f5f9");
    pen.px(hx - 1, hy + 9, "#1e3a5f"); // deep steel-blue iris
    pen.px(hx, hy + 9, "#0f172a"); // pupil
    pen.px(hx - 1, hy + 10, "#38bdf8"); // calm blue eye catchlight

    pen.rect(hx + 4, hy + 9, 3, 2, "#f1f5f9");
    pen.px(hx + 5, hy + 9, "#1e3a5f");
    pen.px(hx + 6, hy + 9, "#0f172a");
    pen.px(hx + 5, hy + 10, "#38bdf8");
    pen.px(hx + 7, hy + 9, skinShade); // outer eye corner crease

    // Lower eyelid bags / weathered cheek lines
    pen.hSpan(hx - 2, hx, hy + 11, skinMid);
    pen.hSpan(hx + 4, hx + 6, hy + 11, skinMid);

    // Olive chinstrap tucked cleanly behind jaw
    pen.line(hx - 6, hy + 9, hx - 5, hy + 16, "#27331a", 1);

    // Domed ACH Combat Helmet silhouette
    pen.hSpan(hx - 4, hx + 5, hy - 3, helmHi);
    pen.hSpan(hx - 7, hx + 7, hy - 2, helmBase);
    pen.hSpan(hx - 8, hx + 8, hy - 1, helmBase);
    pen.hSpan(hx - 9, hx + 9, hy, helmBase);
    pen.hSpan(hx - 9, hx + 9, hy + 1, helmBase);
    pen.hSpan(hx - 10, hx + 10, hy + 2, helmBase);
    pen.hSpan(hx - 10, hx + 10, hy + 3, helmDark);
    pen.hSpan(hx - 10, hx + 10, hy + 4, helmDark);
    pen.hSpan(hx - 9, hx + 10, hy + 5, helmDeep);
    pen.rect(hx - 10, hy + 5, 4, 4, helmDark);
    pen.rect(hx - 9, hy + 6, 2, 2, helmBase);

    // Subtle olive camo mottling on helmet dome
    pen.rect(hx - 6, hy - 1, 3, 2, helmDark);
    pen.rect(hx - 2, hy + 1, 3, 2, helmHi);
    pen.rect(hx + 3, hy - 2, 3, 2, helmHi);
    pen.rect(hx + 6, hy + 1, 3, 2, helmDark);
    pen.rect(hx - 8, hy + 2, 3, 2, helmDeep);

    // Tactical NVG mount shroud on front-right forehead
    pen.rect(hx + 2, hy - 1, 5, 5, "#28331c");
    pen.rect(hx + 3, hy, 3, 3, "#141a0e");
    pen.px(hx + 4, hy, "#64748b");
    pen.px(hx + 2, hy + 3, "#52525b");
    pen.px(hx + 6, hy + 3, "#52525b");

    // Side ARC rail + bolt rivets
    pen.rect(hx - 7, hy + 3, 6, 2, "#2f3b21");
    pen.px(hx - 5, hy + 3, "#64748b");
    pen.px(hx - 2, hy + 3, "#64748b");

    // Warm golden rim-light pixels along top-right helmet crest
    pen.hSpan(hx + 2, hx + 6, hy - 3, "#fbbf24");
    pen.px(hx + 7, hy - 2, helmRim);
    pen.px(hx + 8, hy - 1, helmRim);
    pen.px(hx + 9, hy, helmRim);
    pen.px(hx + 9, hy + 1, helmRim);
    pen.px(hx + 10, hy + 2, helmRim);
  } else {
    // === FLANNEL STEALTH: SIDE-PARTED SWEPT SILVER-WHITE HAIR + GOLD AVIATOR GLASSES ===
    const cyanRim = "#00f5d4";

    // Forehead & subtle horizontal brow line matching photo
    pen.rect(hx - 5, hy + 4, 12, 3, skinHighlight);
    pen.hSpan(hx - 3, hx + 5, hy + 5, skinLight);
    pen.px(hx - 5, hy + 5, skinMid);

    // Neatly side-parted, thick swept silver-white hair matching reference photo!
    // Crown & swept top volume (parted on left at hx - 5, sweeping up and right across crown)
    pen.hSpan(hx - 3, hx + 5, hy - 4, silverPure);
    pen.hSpan(hx - 6, hx + 7, hy - 3, silverPure);
    pen.hSpan(hx - 8, hx + 8, hy - 2, silverBright);
    pen.hSpan(hx - 9, hx + 9, hy - 1, silverBright);
    pen.hSpan(hx - 9, hx + 8, hy, silverMid);
    pen.hSpan(hx - 9, hx + 7, hy + 1, silverBright);
    pen.hSpan(hx - 9, hx + 6, hy + 2, silverMid);

    // Distinct side-part indentation on left-front temple (hx - 5, hy + 1..3)
    pen.px(hx - 5, hy + 1, pepperDark);
    pen.px(hx - 4, hy + 2, pepperMid);

    // Sweeping front silver forelock angling across upper right forehead (signature photo sweep)
    pen.hSpan(hx - 2, hx + 7, hy + 2, silverPure);
    pen.hSpan(hx + 1, hx + 8, hy + 3, silverBright);
    pen.hSpan(hx + 4, hx + 7, hy + 4, silverMid);

    // Combed diagonal silver strand texture across crown
    pen.line(hx - 4, hy - 1, hx + 4, hy - 2, silverPure, 1);
    pen.line(hx - 6, hy + 1, hx + 2, hy, pepperMid, 1);
    pen.line(hx - 2, hy + 1, hx + 6, hy, silverPure, 1);

    // Neatly tapered salt-and-pepper left temple & sideburn above ear (no wild anime spikes!)
    pen.rect(hx - 9, hy + 2, 3, 3, silverMid);
    pen.rect(hx - 8, hy + 5, 2, 4, pepperMid);
    pen.px(hx - 7, hy + 4, silverBright);
    pen.px(hx - 8, hy + 7, pepperDark);
    pen.px(hx - 7, hy + 8, silverMid);

    // Subtle cyan rim-light along top-right hair sweep
    pen.px(hx + 7, hy - 3, cyanRim);
    pen.px(hx + 8, hy - 2, cyanRim);
    pen.px(hx + 9, hy - 1, cyanRim);

    // Silver-grey eyebrows visible just along top of gold aviator frames
    pen.hSpan(hx - 3, hx + 1, hy + 6, silverBright);
    pen.hSpan(hx + 3, hx + 7, hy + 6, silverBright);

    // Iconic Gold-Rimmed Aviator Glasses with Animated Neon Cyan Reflection Glint
    const goldHi = "#fde047";
    const goldMid = "#d97706";
    const lensDark = "#07131a";
    const lensTeal = "#0e7490";

    // Top double-bar aviator bridge & temple arms
    pen.hSpan(hx - 6, hx + 8, hy + 7, goldHi);
    pen.hSpan(hx - 2, hx + 8, hy + 8, goldMid);
    pen.rect(hx - 7, hy + 8, 5, 1, goldMid); // temple arm to ear

    // Left teardrop lens (3/4 front-left)
    pen.rect(hx - 3, hy + 8, 6, 4, goldMid);
    pen.rect(hx - 2, hy + 9, 4, 3, lensDark);
    pen.rect(hx - 2, hy + 11, 3, 1, lensTeal);
    // Right teardrop lens (front-right)
    pen.rect(hx + 3, hy + 8, 6, 4, goldMid);
    pen.rect(hx + 4, hy + 9, 4, 3, lensDark);
    pen.rect(hx + 4, hy + 11, 3, 1, lensTeal);
    // Bottom gold rims
    pen.hSpan(hx - 2, hx + 2, hy + 12, goldMid);
    pen.hSpan(hx + 4, hx + 7, hy + 12, goldMid);
    // Sparkling cyan lens glint
    const gx1 = hx - 2 + (glintShift % 3);
    const gx2 = hx + 4 + (glintShift % 3);
    pen.px(gx1, hy + 9, "#ffffff");
    pen.px(gx1 + 1, hy + 10, "#00f5d4");
    pen.px(gx2, hy + 9, "#ffffff");
    pen.px(gx2 + 1, hy + 10, "#00f5d4");
  }
}

function drawHeroTorso(
  pen: HeroPixelPen,
  tx: number,
  ty: number,
  isLoud: boolean,
  antennaSway: number,
  dashStreaks: boolean,
) {
  if (isLoud) {
    // === NORMAL STANCE: OLIVE CAMO JACKET, PLATE CARRIER, CZECH PATCH, RADIO WHIP ===
    const camoHi = "#698c3a";
    const camoMid = "#4b6928";
    const camoDark = "#2f4418";
    const vestMain = "#26331a";
    const vestHi = "#3d4f2b";
    const vestDark = "#17200f";
    const pouchCol = "#3c4b2c";
    const pouchDark = "#232e18";
    const rimGold = "#f59e0b";

    // Tactical radio whip antenna rising behind rear left shoulder
    pen.line(tx - 11, ty + 2, tx - 13 + antennaSway, ty - 14, "#1e293b", 1);
    pen.px(tx - 13 + antennaSway, ty - 14, "#94a3b8");
    pen.rect(tx - 12, ty + 1, 3, 5, "#27272a"); // backpack radio unit

    // Broad combat jacket torso (slightly tapered heroic V-shape)
    for (let row = 0; row <= 18; row++) {
      const halfLeft = row < 5 ? 11 : row < 14 ? 10 : 9;
      const halfRight = row < 5 ? 11 : row < 14 ? 10 : 9;
      for (let dx = -halfLeft; dx <= halfRight; dx++) {
        const x = tx + dx;
        const y = ty + row;
        const hash = ((x * 11 + y * 17) ^ (x >> 1)) & 3;
        const col =
          dx < -6 ? camoDark : hash === 0 ? camoDark : hash === 1 && dx > -2 ? camoHi : camoMid;
        pen.px(x, y, col);
      }
    }

    // Upturned military collar lapels
    pen.rect(tx - 7, ty - 2, 5, 4, camoHi);
    pen.rect(tx + 3, ty - 2, 5, 4, camoHi);
    pen.rect(tx - 5, ty - 1, 3, 2, camoDark);
    pen.rect(tx + 3, ty - 1, 3, 2, camoDark);
    // Warm golden rim-light on right shoulder pauldron
    pen.rect(tx + 8, ty, 3, 2, rimGold);
    pen.px(tx + 11, ty + 2, rimGold);

    // Rear left shoulder sleeve (arm tucked behind rifle stock)
    pen.rect(tx - 12, ty + 2, 4, 9, camoDark);
    pen.rect(tx - 11, ty + 3, 2, 5, camoMid);

    // Contoured Tactical Plate Carrier Vest
    pen.rect(tx - 6, ty + 2, 14, 14, vestMain);
    pen.rect(tx - 5, ty + 3, 12, 12, vestDark);
    // Padded shoulder straps
    pen.rect(tx - 6, ty, 3, 4, vestHi);
    pen.rect(tx + 5, ty, 3, 4, vestHi);
    // Upper MOLLE plate highlight
    pen.rect(tx - 5, ty + 3, 12, 5, vestMain);
    pen.hSpan(tx - 5, tx + 6, ty + 3, vestHi);

    // Iconic Czech Tricolor Flag Morale Patch on upper chest (matches portrait!)
    pen.rect(tx - 4, ty + 4, 5, 2, "#f8fafc"); // white top
    pen.rect(tx - 4, ty + 6, 5, 2, "#dc2626"); // red bottom
    pen.rect(tx - 4, ty + 4, 2, 4, "#1d4ed8"); // blue triangle hoist
    pen.px(tx - 2, ty + 5, "#1d4ed8");
    pen.px(tx - 2, ty + 6, "#1d4ed8");

    // General rank chevron & ribbon bar beside flag
    pen.rect(tx + 2, ty + 4, 3, 3, "#4b5e30");
    pen.px(tx + 3, ty + 5, "#ffd60a");
    pen.px(tx + 5, ty + 5, "#ef4444");
    pen.px(tx + 6, ty + 5, "#3b82f6");

    // 3 Sculpted Magazine Pouches along bottom of plate carrier
    for (let p = 0; p < 3; p++) {
      const px = tx - 5 + p * 4;
      pen.rect(px, ty + 10, 3, 5, pouchCol);
      pen.rect(px, ty + 10, 3, 1, camoHi);
      pen.rect(px, ty + 14, 3, 1, pouchDark);
    }

    // Heavy tactical belt + brass buckle + side utility pouch
    pen.rect(tx - 9, ty + 16, 19, 3, "#18181b");
    pen.rect(tx - 8, ty + 16, 4, 3, "#3f4f2b");
    pen.rect(tx - 1, ty + 16, 4, 3, "#d97706");
    pen.rect(tx, ty + 17, 2, 1, "#fef08a");

    // Subtle olive camo wind/dash streaks behind shoulders during moto charge
    if (dashStreaks) {
      pen.hSpan(tx - 19, tx - 13, ty + 3, "#ffd60a");
      pen.hSpan(tx - 17, tx - 12, ty + 9, "#f59e0b");
    }
  } else {
    // === FLANNEL STEALTH: RICH RED-AND-BLACK BUFFALO PLAID SHIRT + CHARCOAL TEE ===
    const redBright = "#ff2e42";
    const redMid = "#dc2626";
    const redDeep = "#881322";
    const plaidBlk = "#180b10";
    const plaidBlkHi = "#31121c";
    const teeMid = "#1f2937";
    const teeDark = "#0f172a";

    // Heroic tapered flannel torso with rich 4-tone buffalo plaid & cylindrical shading
    for (let row = 0; row <= 18; row++) {
      const halfLeft = row < 5 ? 11 : row < 14 ? 10 : 9;
      const halfRight = row < 5 ? 11 : row < 14 ? 10 : 9;
      for (let dx = -halfLeft; dx <= halfRight; dx++) {
        const x = tx + dx;
        const y = ty + row;
        const cellX = Math.floor((dx + 16) / 3) & 1;
        const cellY = Math.floor(row / 3) & 1;
        const shadedSide = dx < -5;
        let col: string;
        if (cellX === 1 && cellY === 1) {
          col = shadedSide ? "#0c0609" : plaidBlk;
        } else if (cellX === 0 && cellY === 0) {
          col = shadedSide ? redMid : redBright;
        } else {
          col = shadedSide ? plaidBlkHi : redDeep;
        }
        pen.px(x, y, col);
      }
    }

    // Open V-neck flannel collar revealing dark charcoal tactical tee underneath
    pen.rect(tx - 3, ty, 7, 7, teeMid);
    pen.rect(tx - 2, ty + 1, 5, 5, teeDark);
    pen.hSpan(tx - 3, tx + 3, ty + 1, "#334155"); // crew-neck collar seam
    // Crisp folded red flannel shirt lapels framing the charcoal tee
    pen.line(tx - 6, ty - 1, tx - 3, ty + 6, redBright, 2);
    pen.line(tx + 4, ty - 1, tx + 3, ty + 6, redBright, 2);
    // Button placket down center
    pen.line(tx + 1, ty + 7, tx + 1, ty + 16, "#450a0a", 1);
    pen.px(tx + 1, ty + 9, "#94a3b8");
    pen.px(tx + 1, ty + 13, "#94a3b8");

    // Rear rolled-sleeve flannel arm & tanned muscular forearm
    pen.rect(tx - 12, ty + 2, 4, 6, redDeep);
    pen.rect(tx - 12, ty + 4, 4, 2, plaidBlk);
    pen.rect(tx - 11, ty + 8, 3, 4, "#d98d52");
    pen.px(tx - 10, ty + 9, "#f4be86");

    // Rugged black tactical belt + brushed silver buckle
    pen.rect(tx - 9, ty + 16, 19, 3, "#111827");
    pen.rect(tx - 1, ty + 16, 5, 3, "#94a3b8");
    pen.rect(tx, ty + 17, 3, 1, "#f8fafc");

    // Flowing flannel shirt hem fluttering behind during dash!
    if (dashStreaks) {
      pen.rect(tx - 13, ty + 14, 5, 4, redMid);
      pen.rect(tx - 12, ty + 15, 2, 2, plaidBlk);
      pen.hSpan(tx - 20, tx - 14, ty + 4, "#00f5d4");
      pen.hSpan(tx - 18, tx - 13, ty + 10, "#38bdf8");
    }
  }
}

/**
 * Renders one full 16-bit 56x68 logical (112x136 physical) General Pavel frame.
 */
export function buildPavelBodyFrame(pose: PoseName, isLoud: boolean): HTMLCanvasElement {
  const px = 2;
  const [c, ctx] = makeCanvas(56 * px, 68 * px);
  const pen = new HeroPixelPen(ctx, px);
  const m = getPoseMetrics(pose);

  const torsoCx = 27 + m.torsoX;
  const torsoTop = 27 + m.torsoY;
  const headCx = 27 + m.headX;
  const headTop = 10 + m.headY;
  const hipY = torsoTop + 17;

  // 1. Back leg (left leg in 3/4 view)
  drawLegAndBoot(
    pen,
    m.leftHipX + m.torsoX,
    hipY,
    m.leftKneeX,
    m.leftKneeY,
    m.leftFootX,
    m.leftFootY,
    isLoud,
    false,
  );

  // 2. Front leg (right leg in 3/4 view)
  drawLegAndBoot(
    pen,
    m.rightHipX + m.torsoX,
    hipY,
    m.rightKneeX,
    m.rightKneeY,
    m.rightFootX,
    m.rightFootY,
    isLoud,
    true,
  );

  // 3. Detailed heroic torso (olive combat plate carrier OR red buffalo flannel)
  drawHeroTorso(pen, torsoCx, torsoTop, isLoud, m.antennaSway, m.dashStreaks);

  // 4. Expressive 16-bit head (helmet + stern eyes OR swept silver hair + aviators)
  drawHeroHead(pen, headCx, headTop, isLoud, m.glintShift);

  // 5. Crisp pixel silhouette outline (+ electric 2px cyan edge glow in Flannel Stealth!)
  if (isLoud) {
    applyHeroOutline(c, px, INK, null);
  } else {
    applyHeroOutline(c, px, "#07131a", "#00f5d4");
  }

  return c;
}

export interface CzBren2PixelMatrix {
  readonly width: number;
  readonly height: number;
  readonly pixels: readonly (readonly string[])[];
}

/**
 * Generates a pure, deterministic 50x22 logical-pixel matrix of the Czech Military
 * CZ BREN 2 (5.56x45mm NATO) modular assault rifle + tactical gloved hands.
 *
 * Authentic CZ BREN 2 anatomical landmarks:
 * 1. Side-folding / telescoping waffle polymer buttstock (x: 1..12) with raised cheek riser,
 *    skeletonized triangular weight-reduction recess, folding hinge pin, and rubber buttpad.
 * 2. Monolithic slab-sided aluminum upper receiver (x: 13..27) with uninterrupted full-length
 *    flat-top MIL-STD-1913 Picatinny rail teeth (x: 13..37, y: 4..5), horizontal lightening
 *    mill-groove, brass deflector, gleaming bolt carrier in ejection port, and forward
 *    non-reciprocating charging handle (x: 25..27).
 * 3. Folded low-profile flip-up BUIS (x: 14, x: 36) + Meopta/EOTech holographic reflex optic
 *    (x: 18..24, y: 1..4) with red reticle (Loud) or neon-cyan reticle (Stealth).
 * 4. Carbon-fiber polymer lower receiver with ambidextrous selector, ergonomic pistol grip,
 *    and signature 15-degree flared angled magazine well with front grip serrations (x: 21..26).
 * 5. Curved translucent-polymer 30-round CZ 5.56mm magazine (x: 21..27, y: 14..20) with
 *    reinforcement ribs and visible brass cartridge window.
 * 6. Free-float rectangular M-LOK handguard (x: 28..37) with two rows of 3 oblong horizontal
 *    cooling slots (y: 7 and y: 9) and protruding 3-position gas regulator block (x: 38..40).
 * 7. Cold-hammer-forged barrel + signature CZ 3-prong open-tine spiral flash hider (Loud, x: 44..48)
 *    or quick-detach GIS/Rotex tactical suppressor with cyan heat-index ring (Stealth, x: 39..48).
 */
export function buildCzBren2PixelMatrix(isLoud: boolean, includeHands = true): CzBren2PixelMatrix {
  const width = 50;
  const height = 22;
  const grid: string[][] = Array.from({ length: height }, () => Array<string>(width).fill(""));

  const set = (x: number, y: number, color: string) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix >= 0 && ix < width && iy >= 0 && iy < height) {
      grid[iy]![ix] = color;
    }
  };

  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        set(x + dx, y + dy, color);
      }
    }
  };

  const gunVoid = "#09090b";
  const gunDark = "#18181b";
  const gunLower = "#27272a";
  const gunMid = "#334155";
  const gunUpper = "#475569";
  const gunHi = "#64748b";
  const gunRail = "#94a3b8";
  const gunSpec = "#cbd5e1";
  const brass = "#d97706";
  const brassHi = "#fbbf24";

  // 1. CZ BREN 2 Side-Folding / Telescoping Waffle Polymer Buttstock (x: 1..12)
  rect(1, 6, 2, 8, "#0f172a"); // Textured rubber buttpad
  set(1, 7, gunDark);
  set(1, 10, gunDark);
  set(1, 12, gunDark);
  // Upper angled cheek-weld comb
  rect(3, 6, 8, 2, gunUpper);
  rect(4, 6, 6, 1, gunHi);
  // Stock body & tapered lower strut
  rect(3, 8, 8, 4, gunDark);
  rect(3, 12, 5, 1, gunDark);
  // Skeletonized triangular "waffle" weight-reduction recess + vertical rib
  rect(5, 8, 5, 2, gunVoid);
  set(7, 8, gunMid);
  set(7, 9, gunMid);
  // Folding stock hinge block & latch button at receiver rear
  rect(11, 6, 2, 5, gunLower);
  set(11, 7, gunHi);
  set(12, 9, gunRail);

  // 2. Monolithic Slab-Sided Aluminum Upper Receiver (x: 13..27, y: 5..9)
  rect(13, 5, 25, 1, gunUpper); // Continuous monolithic flat-top rail base (x: 13..37)
  // MIL-STD-1913 Picatinny rail teeth spanning uninterrupted across upper & handguard
  for (let rx = 13; rx <= 37; rx++) {
    set(rx, 4, rx % 2 === 1 ? gunRail : gunDark);
    set(rx, 5, rx % 2 === 1 ? gunSpec : gunUpper);
  }
  rect(13, 6, 15, 4, gunMid);
  rect(13, 6, 15, 1, gunUpper);
  // Signature CZ BREN 2 horizontal slab lightening mill-groove
  rect(14, 8, 12, 1, gunDark);
  // Ejection port & angled brass deflector
  set(17, 7, gunHi); // Brass deflector bump
  rect(18, 7, 5, 2, gunRail); // Bolt carrier group in ejection port
  rect(19, 7, 3, 1, "#f8fafc");
  // Forward-angled non-reciprocating charging handle track & knurled knob
  rect(24, 7, 4, 1, gunVoid);
  rect(26, 6, 2, 2, gunSpec);
  set(27, 6, "#ffffff");

  // 3. Folded Low-Profile Flip-Up BUIS & Meopta / EOTech Holographic Reflex Sight
  rect(13, 3, 2, 2, gunDark); // Folded rear BUIS
  set(14, 3, gunHi);
  rect(35, 3, 2, 2, gunDark); // Folded front BUIS (no M16 triangle tower!)
  set(36, 3, gunHi);
  // Ruggedized Czech military holographic reflex optic on Picatinny rail (x: 18..24, y: 1..4)
  rect(18, 1, 6, 3, gunDark);
  rect(19, 1, 4, 1, gunUpper);
  rect(19, 2, 4, 2, "#0f172a");
  set(20, 4, gunHi); // Quick-detach rail clamp bolt
  set(22, 4, gunHi);
  set(21, 2, isLoud ? "#ef4444" : "#00f5d4"); // Glowing reflex reticle
  set(20, 2, isLoud ? "#fca5a5" : "#a5f3fc");

  // 4. Polymer Lower Receiver, Ambidextrous Fire Selector & Flared Angled Magwell
  rect(13, 10, 14, 2, gunLower);
  set(14, 10, gunHi); // Rear takedown pin
  set(24, 10, gunHi); // Front pivot pin
  set(16, 10, "#ef4444"); // Ambidextrous safety/fire selector dot
  // Ergonomic swept polymer pistol grip
  rect(13, 11, 4, 4, gunDark);
  rect(12, 13, 4, 3, gunDark);
  set(13, 12, gunLower);
  // Enlarged trigger guard & curved trigger
  rect(17, 12, 4, 2, gunLower);
  set(18, 12, gunHi);
  // Signature 15-degree flared angled CZ BREN 2 magazine well with front grip ribs
  rect(21, 10, 6, 4, gunDark);
  rect(21, 11, 5, 2, gunLower);
  rect(20, 13, 7, 1, gunUpper); // Flared magwell bottom skirt lip
  set(26, 11, gunHi); // Front magwell serration ribs
  set(26, 12, gunHi);

  // 5. Curved Translucent-Polymer 30-Round CZ 5.56x45mm NATO Magazine
  rect(21, 14, 5, 3, gunDark);
  rect(22, 17, 5, 2, gunDark);
  rect(23, 19, 5, 2, "#0f172a"); // Angled polymer floorplate
  // Translucent smoke window with visible brass 5.56mm cartridge stack
  rect(23, 15, 2, 4, "#27272a");
  set(23, 15, brassHi);
  set(24, 16, brass);
  set(24, 17, brassHi);
  set(24, 18, brass);
  // Polymer magazine horizontal reinforcement ribs
  set(22, 15, gunUpper);
  set(22, 17, gunUpper);
  set(25, 16, gunUpper);
  set(26, 18, gunUpper);

  // 6. Free-Float Ventilated M-LOK Handguard & Protruding 3-Position Gas Regulator Block
  rect(28, 6, 10, 5, gunMid);
  rect(28, 6, 10, 1, gunUpper);
  rect(28, 10, 10, 1, gunDark);
  // Upper row of 3 oblong horizontal M-LOK cooling slots (signature CZ BREN 2 vents)
  rect(29, 7, 2, 1, gunVoid);
  rect(32, 7, 2, 1, gunVoid);
  rect(35, 7, 2, 1, gunVoid);
  // Lower row of 3 oblong horizontal M-LOK slots
  rect(29, 9, 2, 1, gunVoid);
  rect(32, 9, 2, 1, gunVoid);
  rect(35, 9, 2, 1, gunVoid);
  // Center structural M-LOK rail bridge between upper & lower vent rows
  rect(29, 8, 8, 1, gunHi);
  // Protruding CZ BREN 2 3-position gas regulator block & piston plug ahead of handguard
  rect(38, 6, 3, 2, gunUpper);
  set(40, 6, gunSpec); // Gas regulator valve cap
  set(38, 9, gunDark); // Lower bayonet/accessory lug

  // 7. Cold-Hammer-Forged Barrel & Muzzle Assembly (Loud 3-Prong Flash Hider vs Stealth Suppressor)
  if (isLoud) {
    // Exposed CHF barrel
    rect(38, 7, 6, 2, gunHi);
    rect(38, 8, 6, 1, gunDark);
    set(41, 7, gunSpec);
    // Signature CZ BREN 2 three-prong spiral open-tine flash hider (x: 44..48)
    rect(44, 6, 2, 4, gunDark); // Flash hider wrench flats collar
    rect(46, 6, 3, 1, gunRail); // Top prong tine
    rect(46, 7, 3, 2, gunMid); // Center prong tine (with dark open gap feel)
    set(47, 7, gunVoid);
    set(48, 7, gunVoid);
    set(46, 8, gunSpec);
    rect(46, 9, 3, 1, gunUpper); // Bottom prong tine
  } else {
    // Quick-detach GIS / B&T Rotex-V tactical suppressor with neon-cyan Flannel Stealth heat ring
    rect(39, 6, 10, 4, "#0f172a");
    rect(39, 6, 10, 1, gunMid);
    rect(39, 6, 2, 4, gunLower); // QD ratchet locking collar
    rect(42, 6, 1, 4, "#00f5d4"); // Primary neon-cyan Flannel Stealth index band
    rect(45, 6, 1, 4, "#0891b2"); // Secondary teal baffle rib
    set(48, 7, "#00f5d4"); // Suppressor front bore highlight
    set(48, 8, "#0891b2");
  }

  // 8. Tactical Gloved Hands & Forearm Sleeves (when mounted on General Pavel)
  if (includeHands) {
    const gloveDark = "#1f2937";
    const gloveHi = "#475569";
    const sleeveCol = isLoud ? "#4b6928" : "#dc2626";
    const sleeveShade = isLoud ? "#2f4418" : "#881322";
    const skinCol = "#e2985d";

    // Rear firing hand gripping pistol grip
    rect(12, 10, 4, 3, gloveDark);
    set(13, 10, gloveHi);
    rect(9, 10, 3, 3, isLoud ? sleeveCol : skinCol);
    set(9, 12, sleeveShade);

    // Forward support hand gripping ventilated M-LOK handguard
    rect(29, 10, 5, 3, gloveDark);
    rect(30, 10, 3, 1, gloveHi);
    rect(27, 11, 2, 2, isLoud ? sleeveShade : skinCol);
  }

  return { width, height, pixels: grid };
}

/**
 * Builds Pavel's detached articulated CZ BREN 2 rifle + tactical gloved hands.
 * Pivot origin is designed for (0.28, 0.52) so it rotates seamlessly from shoulder.
 */
export function buildBrenWeaponTexture(isLoud: boolean): HTMLCanvasElement {
  const px = 2;
  const spec = buildCzBren2PixelMatrix(isLoud, true);
  const [c, ctx] = makeCanvas(spec.width * px, spec.height * px);
  const pen = new HeroPixelPen(ctx, px);

  for (let y = 0; y < spec.height; y++) {
    const row = spec.pixels[y]!;
    for (let x = 0; x < spec.width; x++) {
      const col = row[x];
      if (col) pen.px(x, y, col);
    }
  }

  applyHeroOutline(c, px, INK, isLoud ? null : "#00f5d4");
  return c;
}

let cachedBrenPreviewLoud: string | null = null;
let cachedBrenPreviewStealth: string | null = null;

/**
 * Renders a crisp 3x-scaled 16-bit pixel-art CZ BREN 2 assault rifle schematic
 * data URL (without hands) for the Arsenal codex and UI inspection cards.
 */
export function buildBrenArsenalPreviewDataUrl(isLoud = true): string {
  if (typeof document === "undefined") return "";
  if (isLoud && cachedBrenPreviewLoud) return cachedBrenPreviewLoud;
  if (!isLoud && cachedBrenPreviewStealth) return cachedBrenPreviewStealth;

  const px = 3;
  const spec = buildCzBren2PixelMatrix(isLoud, false);
  const [c, ctx] = makeCanvas(spec.width * px, spec.height * px);
  const pen = new HeroPixelPen(ctx, px);

  for (let y = 0; y < spec.height; y++) {
    const row = spec.pixels[y]!;
    for (let x = 0; x < spec.width; x++) {
      const col = row[x];
      if (col) pen.px(x, y, col);
    }
  }

  applyHeroOutline(c, px, INK, isLoud ? null : "#00f5d4");
  const url = c.toDataURL("image/png");
  if (isLoud) cachedBrenPreviewLoud = url;
  else cachedBrenPreviewStealth = url;
  return url;
}

/**
 * Crisp 2-frame 16-bit starburst pixel muzzle flash anchored at barrel tip (origin 0.1, 0.5).
 */
export function buildMuzzleFlashTexture(frame: 0 | 1): HTMLCanvasElement {
  const px = 2;
  const [c, ctx] = makeCanvas(24 * px, 20 * px);
  const pen = new HeroPixelPen(ctx, px);

  if (frame === 0) {
    // Intense spiky forward jet + cross star
    pen.ellipse(6, 10, 5, 5, "#ff5400");
    pen.rect(6, 7, 13, 6, "#ff9e00");
    pen.rect(10, 8, 12, 4, "#ffd60a");
    pen.rect(18, 9, 5, 2, "#fff3b0");
    // Diagonal starburst prongs
    pen.line(5, 10, 14, 3, "#ff9e00", 2);
    pen.line(5, 10, 14, 16, "#ff9e00", 2);
    pen.line(4, 10, 8, 1, "#ffd60a", 1);
    pen.line(4, 10, 8, 18, "#ffd60a", 1);
    // White-hot core
    pen.ellipse(7, 10, 4, 3, "#ffffff");
    pen.rect(8, 9, 7, 2, "#ffffff");
  } else {
    // Tighter snapping secondary flash
    pen.ellipse(5, 10, 4, 4, "#ff6d00");
    pen.rect(6, 8, 9, 4, "#ffd60a");
    pen.line(4, 10, 11, 5, "#ffd60a", 1);
    pen.line(4, 10, 11, 14, "#ffd60a", 1);
    pen.ellipse(6, 10, 3, 2, "#ffffff");
  }

  return c;
}

/**
 * Crisp gleaming brass 5.56mm shell casing sprite for ballistic ejection.
 */
export function buildBrassCasingTexture(): HTMLCanvasElement {
  const px = 2;
  const [c, ctx] = makeCanvas(5 * px, 3 * px);
  const pen = new HeroPixelPen(ctx, px);
  pen.rect(1, 1, 3, 1, "#fef08a");
  pen.px(1, 1, "#f59e0b");
  pen.px(4, 1, "#78350f");
  applyHeroOutline(c, px, INK, null);
  return c;
}

/**
 * Red-and-black buffalo plaid cloth shards flung during Flannel Stealth transformation.
 */
export function buildFlannelShardTexture(variant: 0 | 1): HTMLCanvasElement {
  const px = 2;
  const [c, ctx] = makeCanvas(8 * px, 6 * px);
  const pen = new HeroPixelPen(ctx, px);
  if (variant === 0) {
    pen.rect(1, 1, 6, 4, "#dc2626");
    pen.rect(1, 1, 3, 2, "#ff2e42");
    pen.rect(4, 3, 3, 2, "#180b10");
    pen.px(6, 1, "#00f5d4");
  } else {
    pen.rect(1, 1, 5, 4, "#b91c1c");
    pen.rect(1, 1, 2, 2, "#180b10");
    pen.rect(3, 3, 3, 2, "#ff2e42");
    pen.px(1, 4, "#00f5d4");
  }
  applyHeroOutline(c, px, INK, null);
  return c;
}

/**
 * Crisp 16-bit steppe boot dust puff kicked up on stride contacts.
 */
export function buildFootstepDustTexture(): HTMLCanvasElement {
  const px = 2;
  const [c, ctx] = makeCanvas(12 * px, 9 * px);
  const pen = new HeroPixelPen(ctx, px);
  pen.ellipse(6, 5, 4, 3, "rgba(214, 198, 165, 0.78)");
  pen.ellipse(4, 4, 2, 2, "rgba(244, 236, 214, 0.82)");
  pen.ellipse(8, 5, 2, 2, "rgba(176, 158, 126, 0.7)");
  return c;
}

const ALL_POSES: readonly PoseName[] = [
  "idle_0",
  "idle_1",
  "run_0",
  "run_1",
  "run_2",
  "run_3",
  "dash_0",
  "dash_1",
  "fire_0",
];

export const HERO_POSES: readonly HeroPoseName[] = ALL_POSES;

export type HeroAttachmentKey =
  | "pavel-gun-loud"
  | "pavel-gun-stealth"
  | "pavel-muzzle_0"
  | "pavel-muzzle_1"
  | "pavel-casing"
  | "pavel-flannel-shard_0"
  | "pavel-flannel-shard_1"
  | "pavel-dust";

export function buildHeroAttachmentCanvas(key: HeroAttachmentKey): HTMLCanvasElement {
  switch (key) {
    case "pavel-gun-loud":
      return buildBrenWeaponTexture(true);
    case "pavel-gun-stealth":
      return buildBrenWeaponTexture(false);
    case "pavel-muzzle_0":
      return buildMuzzleFlashTexture(0);
    case "pavel-muzzle_1":
      return buildMuzzleFlashTexture(1);
    case "pavel-casing":
      return buildBrassCasingTexture();
    case "pavel-flannel-shard_0":
      return buildFlannelShardTexture(0);
    case "pavel-flannel-shard_1":
      return buildFlannelShardTexture(1);
    case "pavel-dust":
      return buildFootstepDustTexture();
  }
}

/**
 * Installs General Pavel's complete multi-frame 16-bit arcade sprite sheet,
 * detached articulated CZ Bren 2 weapon textures, muzzle flashes, brass casings,
 * flannel-swap cloth shards, and boot dust into Phaser's TextureManager.
 */
export function installPavelHeroGraphics(textures: Phaser.Textures.TextureManager) {
  if (textures.exists("pavel-loud_run_3")) return;

  for (const pose of ALL_POSES) {
    registerCanvas(textures, `pavel-loud_${pose}`, buildPavelBodyFrame(pose, true));
    registerCanvas(textures, `pavel-stealth_${pose}`, buildPavelBodyFrame(pose, false));
  }

  // Backwards-compatible aliases used during scene init & fallback checks
  const loudIdle0 = textures.get("pavel-loud_idle_0").getSourceImage() as HTMLCanvasElement;
  const loudRun0 = textures.get("pavel-loud_run_0").getSourceImage() as HTMLCanvasElement;
  registerCanvas(textures, "pavel-loud", loudIdle0);
  registerCanvas(textures, "pavel-loud_0", loudIdle0);
  registerCanvas(textures, "pavel-loud_1", loudRun0);

  const stealthIdle0 = textures.get("pavel-stealth_idle_0").getSourceImage() as HTMLCanvasElement;
  const stealthRun0 = textures.get("pavel-stealth_run_0").getSourceImage() as HTMLCanvasElement;
  registerCanvas(textures, "pavel-stealth", stealthIdle0);
  registerCanvas(textures, "pavel-stealth_0", stealthIdle0);
  registerCanvas(textures, "pavel-stealth_1", stealthRun0);

  // Detached CZ Bren 2 rifles & combat VFX textures
  registerCanvas(textures, "pavel-gun-loud", buildBrenWeaponTexture(true));
  registerCanvas(textures, "pavel-gun-stealth", buildBrenWeaponTexture(false));
  registerCanvas(textures, "pavel-muzzle_0", buildMuzzleFlashTexture(0));
  registerCanvas(textures, "pavel-muzzle_1", buildMuzzleFlashTexture(1));
  registerCanvas(textures, "pavel-casing", buildBrassCasingTexture());
  registerCanvas(textures, "pavel-flannel-shard_0", buildFlannelShardTexture(0));
  registerCanvas(textures, "pavel-flannel-shard_1", buildFlannelShardTexture(1));
  registerCanvas(textures, "pavel-dust", buildFootstepDustTexture());
}
