export const INK = "#10140d";
export const WARM_INK = "#1c120d";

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
