export const HERO_BANNER_NATURAL_WIDTH = 2170;
export const HERO_BANNER_NATURAL_HEIGHT = 725;

export const HERO_MIN_OVERSCAN_RATIO = 1.22;
export const HERO_PAN_TARGET_PX_PER_SEC = 95;
export const HERO_PAN_ACTIVE_RATIO = 1;
export const HERO_PAN_MIN_DURATION_SEC = 12;
export const HERO_PAN_MAX_DURATION_SEC = 20;
export const HERO_PAN_EASING = "cubic-bezier(0.22, 0.12, 0.78, 0.88)";
export const HERO_REDUCED_MOTION_DURATION_MULTIPLIER = 1.6;

export interface HeroPanMetrics {
  /** Rendered panorama image width in CSS pixels. */
  imageWidth: number;
  /** Rendered panorama image height in CSS pixels. */
  imageHeight: number;
  /** Vertical offset in CSS pixels (<= 0) to keep ultrawide-zoomed artwork centered. */
  offsetY: number;
  /** Horizontal travel distance in CSS pixels from flush-left (0) to flush-right (-travelPx). */
  travelPx: number;
  /** Single-sweep duration in seconds (left-to-right or right-to-left). */
  durationSec: number;
}

export function computeHeroPanMetrics(
  viewportWidth: number,
  viewportHeight: number,
  naturalWidth = HERO_BANNER_NATURAL_WIDTH,
  naturalHeight = HERO_BANNER_NATURAL_HEIGHT,
): HeroPanMetrics {
  const safeVw = Number.isFinite(viewportWidth) && viewportWidth > 0 ? viewportWidth : 1440;
  const safeVh = Number.isFinite(viewportHeight) && viewportHeight > 0 ? viewportHeight : 900;
  const safeNatW =
    Number.isFinite(naturalWidth) && naturalWidth > 0 ? naturalWidth : HERO_BANNER_NATURAL_WIDTH;
  const safeNatH =
    Number.isFinite(naturalHeight) && naturalHeight > 0
      ? naturalHeight
      : HERO_BANNER_NATURAL_HEIGHT;

  const aspect = safeNatW / safeNatH;
  const fitHeightWidth = safeVh * aspect;
  const minPanWidth = safeVw * HERO_MIN_OVERSCAN_RATIO;

  let imageWidth: number;
  let imageHeight: number;
  let offsetY: number;

  if (fitHeightWidth >= minPanWidth) {
    imageWidth = Math.ceil(fitHeightWidth);
    imageHeight = Math.ceil(safeVh);
    offsetY = 0;
  } else {
    imageWidth = Math.ceil(minPanWidth);
    imageHeight = Math.ceil(imageWidth / aspect);
    offsetY = Math.round((safeVh - imageHeight) / 2);
  }

  const travelPx = Math.max(0, imageWidth - Math.floor(safeVw));
  const rawDuration = travelPx / (HERO_PAN_TARGET_PX_PER_SEC * HERO_PAN_ACTIVE_RATIO);
  const clampedDuration = Math.min(
    HERO_PAN_MAX_DURATION_SEC,
    Math.max(HERO_PAN_MIN_DURATION_SEC, rawDuration),
  );
  const durationSec = Math.round(clampedDuration * 10) / 10;

  return {
    imageWidth,
    imageHeight,
    offsetY,
    travelPx,
    durationSec,
  };
}

export function computeEffectivePanDurationMs(durationSec: number, reducedMotion: boolean): number {
  const safeSec =
    Number.isFinite(durationSec) && durationSec > 0 ? durationSec : HERO_PAN_MIN_DURATION_SEC;
  const multiplier = reducedMotion ? HERO_REDUCED_MOTION_DURATION_MULTIPLIER : 1;
  return Math.round(safeSec * multiplier * 1000);
}

export function computeHeroPanFallbackOffset(
  elapsedMs: number,
  travelPx: number,
  durationMs: number,
): number {
  if (
    !Number.isFinite(travelPx) ||
    travelPx <= 0 ||
    !Number.isFinite(durationMs) ||
    durationMs <= 0
  ) {
    return 0;
  }
  const safeElapsed = Number.isFinite(elapsedMs) && elapsedMs >= 0 ? elapsedMs : 0;
  const cycleMs = durationMs * 2;
  const phaseMs = safeElapsed % cycleMs;
  const u = phaseMs <= durationMs ? phaseMs / durationMs : 2 - phaseMs / durationMs;
  const eased = 0.5 - 0.5 * Math.cos(Math.PI * u);
  return eased === 0 ? 0 : -eased * travelPx;
}
