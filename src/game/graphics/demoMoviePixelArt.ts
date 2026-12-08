export const INK = "#10140d";
export const WARM_INK = "#1c120d";
export const SOR_INK = "#0c0a18";
export const SOR_WARM_INK = "#1b0c14";

// Classic 4x4 Bayer ordered dithering threshold matrix (0..15)
const BAYER_4X4: readonly (readonly number[])[] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

export function mirrorCanvasX(src: HTMLCanvasElement): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(src.width, src.height);
  ctx.translate(src.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(src, 0, 0);
  return c;
}

export function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function bayerPick(x: number, y: number, t: number, colA: string, colB: string): string {
  const clamped = Math.max(0, Math.min(1, t));
  const threshold = (BAYER_4X4[Math.abs(y) & 3]![Math.abs(x) & 3]! + 0.5) / 16;
  return clamped > threshold ? colB : colA;
}

export function fillBayerVGrad(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  stops: readonly string[],
) {
  if (stops.length < 2 || w <= 0 || h <= 0) return;
  const segs = stops.length - 1;
  for (let dy = 0; dy < h; dy++) {
    const u = h > 1 ? (dy / (h - 1)) * segs : 0;
    const idx = Math.min(segs - 1, Math.floor(u));
    const localT = u - idx;
    const colA = stops[idx]!;
    const colB = stops[idx + 1]!;
    for (let dx = 0; dx < w; dx++) {
      ctx.fillStyle = bayerPick(x0 + dx, y0 + dy, localT, colA, colB);
      ctx.fillRect(x0 + dx, y0 + dy, 1, 1);
    }
  }
}

export function fillPixelEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
) {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const irx = Math.max(1, Math.round(rx));
  const iry = Math.max(1, Math.round(ry));
  ctx.fillStyle = color;
  for (let dy = -iry; dy <= iry; dy++) {
    const span = Math.floor(irx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (iry * iry))));
    ctx.fillRect(icx - span, icy + dy, span * 2 + 1, 1);
  }
}

export function fillPixelQuad(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  thickness: number,
  color: string,
) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
  const r = Math.max(1, thickness / 2);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    fillPixelEllipse(ctx, x0 + dx * t, y0 + dy * t, r, r, color);
  }
}

export function fillWoodGrain(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  palette: readonly [string, string, string, string],
  horizontal = true,
) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const gx = horizontal ? dx : dy;
      const gy = horizontal ? dy : dx;
      const wave =
        Math.sin(gy * 0.55 + Math.sin(gx * 0.045) * 2.4) + Math.sin(gy * 1.35 + gx * 0.02) * 0.45;
      const hash = ((dx * 374761393 + dy * 668265263) ^ (dx * dy)) & 255;
      const n = (wave + 1.45) / 2.9 + (hash / 255 - 0.5) * 0.14;
      const idx = n < 0.24 ? 0 : n < 0.56 ? 1 : n < 0.84 ? 2 : 3;
      ctx.fillStyle = palette[idx]!;
      ctx.fillRect(x0 + dx, y0 + dy, 1, 1);
    }
  }
}

export function fillBrushedMetal(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  palette: readonly [string, string, string, string] = ["#0f172a", "#1e293b", "#334155", "#475569"],
) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const streak = ((dx * 11 + dy * 3) ^ (dy * 17)) & 15;
      const band = Math.sin(dy * 0.18) * 0.5 + 0.5;
      const idx = streak === 0 ? 3 : streak < 4 ? 2 : band > 0.65 ? 2 : band > 0.25 ? 1 : 0;
      ctx.fillStyle = palette[idx]!;
      ctx.fillRect(x0 + dx, y0 + dy, 1, 1);
    }
  }
}

export function applySelectiveOutline(
  c: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  outlineColor = INK,
) {
  const w = c.width;
  const h = c.height;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const solid = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3]! > 24) solid[y * w + x] = 1;
    }
  }
  ctx.fillStyle = outlineColor;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (solid[i]) continue;
      if (
        (x > 0 && solid[i - 1]) ||
        (x < w - 1 && solid[i + 1]) ||
        (y > 0 && solid[i - w]) ||
        (y < h - 1 && solid[i + w])
      ) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

/**
 * 8-neighbor chunky 1px or 2px silhouette outline pass (pre-bake time only).
 */
export function applyChunkyOutline(
  c: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  outlineColor = SOR_INK,
  thickness: 1 | 2 = 2,
) {
  const w = c.width;
  const h = c.height;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const solid = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (d[i * 4 + 3]! > 24) solid[i] = 1;
  }

  ctx.fillStyle = outlineColor;
  const r = thickness;
  const maxDistSq = r === 2 ? 5 : 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (solid[i]) continue;
      let hit = false;
      for (let dy = -r; dy <= r && !hit; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= h) continue;
        for (let dx = -r; dx <= r; dx++) {
          if (dx === 0 && dy === 0) continue;
          if (dx * dx + dy * dy > maxDistSq) continue;
          const nx = x + dx;
          if (nx < 0 || nx >= w) continue;
          if (solid[ny * w + nx]) {
            hit = true;
            break;
          }
        }
      }
      if (hit) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

/**
 * Paints crisp 1px interior rim-light pixels along lit edges of opaque sprite silhouettes
 * (run during pre-bake before applyChunkyOutline).
 */
export function applyDirectionalRimLight(
  c: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  rimColor: string,
  lightDir: "left" | "right" | "top" | "top-left" | "top-right" = "left",
  secondaryRimColor?: string,
) {
  const w = c.width;
  const h = c.height;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const isOpaque = (x: number, y: number) =>
    x >= 0 && x < w && y >= 0 && y < h && d[(y * w + x) * 4 + 3]! > 24;

  const checkLeft = lightDir === "left" || lightDir === "top-left";
  const checkRight = lightDir === "right" || lightDir === "top-right";
  const checkTop = lightDir === "top" || lightDir === "top-left" || lightDir === "top-right";

  ctx.fillStyle = rimColor;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!isOpaque(x, y)) continue;
      const openLeft = checkLeft && !isOpaque(x - 1, y);
      const openRight = checkRight && !isOpaque(x + 1, y);
      const openTop = checkTop && !isOpaque(x, y - 1);
      if (openLeft || openRight || openTop) {
        ctx.fillStyle = rimColor;
        ctx.fillRect(x, y, 1, 1);
      } else if (secondaryRimColor && !isOpaque(x + 1, y) && checkLeft) {
        ctx.fillStyle = secondaryRimColor;
        ctx.fillRect(x, y, 1, 1);
      } else if (secondaryRimColor && !isOpaque(x - 1, y) && checkRight) {
        ctx.fillStyle = secondaryRimColor;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

/**
 * Zero-allocation deterministic arcade speedlines renderer (dampened when reducedMotion is true).
 */
export function drawArcadeSpeedlines(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  phase: number,
  mode: "horizontal" | "diagonal" | "radial" = "horizontal",
  intensity = 0.7,
  reducedMotion = false,
) {
  if (reducedMotion || intensity <= 0.02) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = color;
  const clamped = Math.max(0, Math.min(1, intensity));

  if (mode === "horizontal") {
    const count = Math.round(10 + clamped * 14);
    for (let i = 0; i < count; i++) {
      const hash = ((i * 73 + 19) % 100) / 100;
      const ly = y + Math.round(hash * h);
      const speed = 1.4 + (i % 4) * 0.55;
      const len = Math.round(48 + (i % 5) * 32);
      const travel = ((phase * speed + hash * 2.3) % 1.4) * (w + len) - len;
      ctx.globalAlpha = (0.22 + (i % 3) * 0.14) * clamped;
      ctx.lineWidth = i % 3 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(x + travel, ly);
      ctx.lineTo(x + travel + len, ly);
      ctx.stroke();
    }
  } else if (mode === "diagonal") {
    const count = Math.round(12 + clamped * 16);
    for (let i = 0; i < count; i++) {
      const hash = ((i * 59 + 11) % 100) / 100;
      const offset = ((phase * (1.2 + (i % 3) * 0.45) + hash) % 1.3) * (w + h) - h * 0.3;
      const sx = x + offset;
      const sy = y + ((i * 37) % Math.max(1, h));
      const len = 64 + (i % 4) * 28;
      ctx.globalAlpha = (0.24 + (i % 3) * 0.12) * clamped;
      ctx.lineWidth = i % 4 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + len, sy - len * 0.52);
      ctx.stroke();
    }
  } else {
    const cx = x + w * 0.5;
    const cy = y + h * 0.5;
    const count = Math.round(18 + clamped * 18);
    const maxR = Math.hypot(w, h) * 0.58;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.sin(phase * 1.3 + i) * 0.03;
      const pulse = ((phase * 2.2 + i * 0.17) % 1) * 0.25;
      const r0 = maxR * (0.26 + (i % 3) * 0.08 + pulse);
      const r1 = maxR;
      ctx.globalAlpha = (0.25 + (i % 3) * 0.14) * clamped;
      ctx.lineWidth = i % 3 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
      ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Crisp polygonal arcade comic-impact starburst for big hits/flashes.
 */
export function drawStarburstImpact(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  spikes = 10,
  fill = "#fde047",
  rim = "#ef4444",
  outline = SOR_INK,
) {
  ctx.save();
  const drawPoly = (rOut: number, rIn: number) => {
    ctx.beginPath();
    const total = spikes * 2;
    for (let i = 0; i < total; i++) {
      const r = i % 2 === 0 ? rOut : rIn;
      const ang = (i / total) * Math.PI * 2 - Math.PI / 2;
      const pxPos = Math.round(cx + Math.cos(ang) * r);
      const pyPos = Math.round(cy + Math.sin(ang) * r);
      if (i === 0) ctx.moveTo(pxPos, pyPos);
      else ctx.lineTo(pxPos, pyPos);
    }
    ctx.closePath();
  };

  drawPoly(outerR + 3, innerR + 2);
  ctx.fillStyle = outline;
  ctx.fill();

  drawPoly(outerR, innerR);
  ctx.fillStyle = rim;
  ctx.fill();

  drawPoly(outerR * 0.72, innerR * 0.72);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

/**
 * Genesis / Neo Geo metallic-bevel HUD & dialogue plate helper.
 */
export function drawBeveledArcadePlate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  topCol = "#1e1b4b",
  botCol = "#090814",
  borderLight = "#fde047",
  borderDark = "#78350f",
  glowCol?: string,
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  if (rw <= 4 || rh <= 4) return;

  ctx.save();
  if (glowCol) {
    ctx.fillStyle = glowCol;
    ctx.fillRect(rx - 3, ry - 3, rw + 6, rh + 6);
  }
  // Outer dark ink frame
  ctx.fillStyle = SOR_INK;
  ctx.fillRect(rx - 2, ry - 2, rw + 4, rh + 4);

  // Beveled top/left light + bottom/right dark rim
  ctx.fillStyle = borderDark;
  ctx.fillRect(rx, ry, rw, rh);
  ctx.fillStyle = borderLight;
  ctx.fillRect(rx, ry, rw - 1, 2);
  ctx.fillRect(rx, ry, 2, rh - 1);

  // Interior vertical gradient
  const grad = ctx.createLinearGradient(rx, ry + 2, rx, ry + rh - 2);
  grad.addColorStop(0, topCol);
  grad.addColorStop(1, botCol);
  ctx.fillStyle = grad;
  ctx.fillRect(rx + 2, ry + 2, rw - 4, rh - 4);

  // Subtle top specular inner line
  ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
  ctx.fillRect(rx + 3, ry + 3, rw - 6, 1);
  ctx.restore();
}

/**
 * Subtle 1px-every-2px CRT scanline & edge-bloom polish (kept light so text stays razor-sharp).
 */
export function drawCrtScanlines(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  alpha = 0.07,
) {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.fillStyle = `rgba(6, 4, 14, ${alpha.toFixed(3)})`;
  for (let y = 1; y < h; y += 2) {
    ctx.fillRect(0, y, w, 1);
  }
  ctx.restore();
}

export function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const sw = img.naturalWidth;
  const sh = img.naturalHeight;
  if (sw <= 0 || sh <= 0) return;
  const srcRatio = sw / sh;
  const dstRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let cropW = sw;
  let cropH = sh;
  if (srcRatio > dstRatio) {
    cropW = sh * dstRatio;
    sx = (sw - cropW) * 0.5;
  } else if (srcRatio < dstRatio) {
    cropH = sw / dstRatio;
    sy = (sh - cropH) * 0.5;
  }
  ctx.drawImage(img, sx, sy, cropW, cropH, dx, dy, dw, dh);
}
