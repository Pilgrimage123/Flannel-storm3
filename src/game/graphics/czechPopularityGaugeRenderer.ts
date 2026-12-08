import {
  drawBeveledArcadePlate,
  drawCrtScanlines,
  drawStarburstImpact,
  px,
  SOR_INK,
} from "./demoMoviePixelArt";

export const CZECH_POPULARITY_GAUGE_WIDTH = 640;
export const CZECH_POPULARITY_GAUGE_HEIGHT = 64;
export const POPULARITY_SEGMENTS = 20;
export const POPULARITY_MIN_PCT = 40;
export const POPULARITY_MAX_PCT = 60;
export const POPULARITY_BONK_DURATION_SEC = 0.65;

export interface CzechPopularityGaugeState {
  percent: number;
  surgeProgress: number;
  bonkElapsedSec: number | null;
  reducedMotion: boolean;
}

export interface CzechPopularityGaugeCopy {
  label: string;
  marginTag: string;
  boingPop: string;
}

export interface CzechPopularityGaugeVisualState {
  clampedPercent: number;
  litCount: number;
  peakIndex: number;
  bonkProgress: number;
  bonkAlpha: number;
  hitFlash: number;
  recoilX: number;
  borderColor: string;
}

const SPARK_COLORS = ["#fde047", "#ef4444", "#00f5d4"] as const;

/**
 * Computes deterministic visual state for the streamlined Czech Republic Popularity gauge.
 */
export function computeCzechPopularityGaugeVisualState(
  percent: number,
  surgeProgress: number,
  bonkElapsedSec: number | null,
  reducedMotion: boolean,
): CzechPopularityGaugeVisualState {
  const safePercent = Number.isFinite(percent) ? Math.round(percent) : 50;
  const clampedPercent = Math.max(POPULARITY_MIN_PCT, Math.min(POPULARITY_MAX_PCT, safePercent));
  const offset = clampedPercent - POPULARITY_MIN_PCT;
  const litCount = Math.max(0, Math.min(POPULARITY_SEGMENTS, offset + 1));
  const peakIndex = Math.max(0, Math.min(POPULARITY_SEGMENTS - 1, offset));

  let bonkProgress = 0;
  let bonkAlpha = 0;
  let hitFlash = 0;
  let recoilX = 0;

  if (
    !reducedMotion &&
    bonkElapsedSec !== null &&
    Number.isFinite(bonkElapsedSec) &&
    bonkElapsedSec >= 0 &&
    bonkElapsedSec < POPULARITY_BONK_DURATION_SEC
  ) {
    bonkProgress = bonkElapsedSec / POPULARITY_BONK_DURATION_SEC;
    bonkAlpha = Math.max(0, 1 - Math.pow(bonkProgress, 1.4));
    hitFlash = bonkElapsedSec < 0.28 ? 1 - bonkElapsedSec / 0.28 : 0;
    recoilX =
      bonkElapsedSec < 0.22
        ? Math.round(Math.sin(bonkElapsedSec * 90) * 2.5 * (1 - bonkElapsedSec / 0.22))
        : 0;
  }

  const safeSurge = Number.isFinite(surgeProgress) ? surgeProgress : 0;
  const borderColor =
    hitFlash > 0.2 ? "#ef4444" : safeSurge > 0 && safeSurge < 1 ? "#fde047" : "#00f5d4";

  return {
    clampedPercent,
    litCount,
    peakIndex,
    bonkProgress,
    bonkAlpha,
    hitFlash,
    recoilX,
    borderColor,
  };
}

/**
 * Draws a crisp procedural 16-bit Czech flag emblem inside a recessed arcade bezel.
 */
function drawCzechFlagEmblem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  hitFlash: number,
) {
  px(ctx, x, y, w, h, "#090d16");
  const trimCol = hitFlash > 0.15 ? (hitFlash > 0.5 ? "#ef4444" : "#fde047") : "#1e293b";
  px(ctx, x + 1, y + 1, w - 2, h - 2, trimCol);
  px(ctx, x + 2, y + 2, w - 4, h - 4, "#0f172a");

  const fx = x + 4;
  const fy = y + 4;
  const fw = w - 8;
  const fh = h - 8;
  const halfH = Math.floor(fh / 2);

  // White upper band & lower subtle shade
  px(ctx, fx, fy, fw, halfH, "#f8fafc");
  px(ctx, fx, fy + halfH - 2, fw, 2, "#cbd5e1");

  // Red lower band & bottom subtle shade
  px(ctx, fx, fy + halfH, fw, fh - halfH, "#dc2626");
  px(ctx, fx, fy + fh - 3, fw, 3, "#991b1b");

  // Stepped blue Czech chevron triangle on the left
  const wedgeMaxW = Math.floor(fw * 0.52);
  for (let row = 0; row < fh; row++) {
    const distFromCenter = Math.abs(row - (fh - 1) / 2);
    const norm = 1 - distFromCenter / (fh / 2);
    const rowW = Math.max(1, Math.round(norm * wedgeMaxW));
    px(ctx, fx, fy + row, rowW, 1, "#1d4ed8");
    if (row <= 1 && rowW > 1) {
      px(ctx, fx, fy + row, Math.max(1, rowW - 1), 1, "#3b82f6");
    }
  }

  // 1px top specular highlight across flag face
  px(ctx, fx, fy, fw, 1, "rgba(255, 255, 255, 0.55)");
}

/**
 * Renders the streamlined 640x64 procedural Canvas 2D Czech Republic Popularity gauge
 * harmonized with the intro movie's Streets-of-Rage-2 beveled arcade HUD style.
 */
export function renderCzechPopularityGauge(
  ctx: CanvasRenderingContext2D,
  state: CzechPopularityGaugeState,
  copy: CzechPopularityGaugeCopy,
) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, CZECH_POPULARITY_GAUGE_WIDTH, CZECH_POPULARITY_GAUGE_HEIGHT);

  const visual = computeCzechPopularityGaugeVisualState(
    state.percent,
    state.surgeProgress,
    state.bonkElapsedSec,
    state.reducedMotion,
  );

  const bx = 4 + visual.recoilX;
  const by = 5;
  const boxW = 632;
  const boxH = 54;

  // Beveled dark-indigo arcade plate matching renderCalmMeterHD
  drawBeveledArcadePlate(
    ctx,
    bx,
    by,
    boxW,
    boxH,
    "#1e1b4b",
    "#0c0a18",
    visual.borderColor,
    "#312e81",
    "rgba(0,0,0,0.48)",
  );

  // Corner pixel rivets
  const rivetInset = 5;
  const rivetPositions: readonly [number, number][] = [
    [bx + rivetInset, by + rivetInset],
    [bx + boxW - rivetInset - 2, by + rivetInset],
    [bx + rivetInset, by + boxH - rivetInset - 2],
    [bx + boxW - rivetInset - 2, by + boxH - rivetInset - 2],
  ];
  for (let i = 0; i < rivetPositions.length; i++) {
    const [rx, ry] = rivetPositions[i]!;
    px(ctx, rx - 1, ry - 1, 4, 4, "#090d16");
    px(ctx, rx, ry, 2, 2, "#fde047");
  }

  // Left recessed Czech flag emblem
  drawCzechFlagEmblem(ctx, bx + 12, by + 10, 38, 34, visual.hitFlash);

  // Compact ±2% tag on top-right
  ctx.save();
  ctx.font = 'bold 12px "Pixelify Sans", monospace';
  const tagTextW = Math.ceil(ctx.measureText(copy.marginTag).width);
  const tagW = Math.max(38, tagTextW + 12);
  const tagH = 18;
  const tagX = bx + boxW - 14 - tagW;
  const tagY = by + 9;
  px(ctx, tagX - 1, tagY - 1, tagW + 2, tagH + 2, "#fde047");
  px(ctx, tagX, tagY, tagW, tagH, "#0f172a");
  ctx.fillStyle = "#fde047";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(copy.marginTag, tagX + tagW / 2, tagY + tagH / 2 + 1);

  // Top-row header label: "POPULARITA V ČR: 50 %"
  const displayPct = Math.round(Number.isFinite(state.percent) ? state.percent : 50);
  const headerText = `${copy.label}: ${displayPct} %`;
  const labelX = bx + 60;
  const labelY = by + 23;
  const maxLabelW = tagX - labelX - 10;
  ctx.font = 'bold 17px "Pixelify Sans", monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#090d16";
  ctx.fillText(headerText, labelX + 1, labelY + 1, maxLabelW);
  ctx.fillStyle = visual.hitFlash > 0.45 ? "#ffffff" : "#fde047";
  ctx.fillText(headerText, labelX, labelY, maxLabelW);
  ctx.restore();

  // Bottom-row 20-cell recessed specular LCD bar (40%..60% zoomed scale)
  const barX = bx + 60;
  const barY = by + 31;
  const barW = boxW - 74;
  const barH = 14;
  px(ctx, barX - 1, barY - 1, barW + 2, barH + 2, "#020617");
  px(ctx, barX, barY, barW, barH, "#0f172a");

  const gap = 2;
  const segW = Math.floor((barW - gap * (POPULARITY_SEGMENTS + 1)) / POPULARITY_SEGMENTS);
  const trackUsedW = gap + POPULARITY_SEGMENTS * (segW + gap);
  const startOffsetX = Math.floor((barW - trackUsedW) / 2);

  for (let s = 0; s < POPULARITY_SEGMENTS; s++) {
    const sx = barX + startOffsetX + gap + s * (segW + gap);
    const isPeak = s === visual.peakIndex;
    const isLit = s < visual.litCount;

    if (isPeak) {
      px(ctx, sx, barY + 2, segW, barH - 4, "#fde047");
      px(ctx, sx, barY + 2, segW, 2, "#ffffff");
    } else if (isLit) {
      const segFill = visual.hitFlash > 0.35 ? "#ef4444" : s >= 9 ? "#00f5d4" : "#38bdf8";
      const segHi = visual.hitFlash > 0.35 ? "#fca5a5" : "#cffafe";
      px(ctx, sx, barY + 2, segW, barH - 4, segFill);
      px(ctx, sx, barY + 2, segW, 2, segHi);
    } else {
      px(ctx, sx, barY + 2, segW, barH - 4, "#1e293b");
    }
  }

  // Gold 50% centerline marker between segments 9 and 10
  const centerLineX = barX + startOffsetX + gap + 10 * (segW + gap) - Math.ceil(gap / 2) - 1;
  px(ctx, centerLineX - 1, barY - 2, 4, barH + 4, "#090d16");
  px(ctx, centerLineX, barY - 2, 2, barH + 4, "#fde047");
  px(ctx, centerLineX, barY + 2, 2, barH - 4, "#ffffff");

  // Ceiling-bonk comic starburst + pixel sparks
  if (visual.bonkAlpha > 0.02) {
    const popX = bx + boxW - 96;
    const popY = by + 27;

    ctx.save();
    ctx.globalAlpha = visual.bonkAlpha;

    const numSparks = 10;
    for (let i = 0; i < numSparks; i++) {
      const ang = (i / numSparks) * Math.PI * 2 + 0.18;
      const dist = visual.bonkProgress * 44;
      const sx = Math.round(popX + Math.cos(ang) * dist);
      const sy = Math.round(popY + Math.sin(ang) * dist * 0.65);
      px(ctx, sx - 2, sy - 2, 4, 4, SPARK_COLORS[i % SPARK_COLORS.length]!);
    }

    drawStarburstImpact(ctx, popX, popY, 36, 22, 10, "#fde047", "#ef4444", SOR_INK);

    ctx.font = 'bold 14px "Pixelify Sans", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#090d16";
    ctx.fillText(copy.boingPop, popX + 1, popY + 1);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(copy.boingPop, popX, popY);
    ctx.restore();
  }

  drawCrtScanlines(ctx, CZECH_POPULARITY_GAUGE_WIDTH, CZECH_POPULARITY_GAUGE_HEIGHT, 0.06);
}
