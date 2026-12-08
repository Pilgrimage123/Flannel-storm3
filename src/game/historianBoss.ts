import { getLocale, pick, type Locale } from "./i18n";
import { HISTORIAN_COPY } from "./i18n/bossesExtended";

export type HistorianFloor = 5 | 4 | 3 | 2 | 1;

export type HistorianAttackKind =
  | "hotline_rings"
  | "binder_carts"
  | "rurik_timeline"
  | "squinty_spotlight"
  | "grocery_stampede"
  | "teleprompter_meltdown";

export const HISTORIAN_BASE_HP = 48000;
export const HISTORIAN_DISPLAY_HEIGHT = 176;
export const HISTORIAN_PHASE_THRESHOLDS = [0.8, 0.6, 0.4, 0.2] as const;

export const HISTORIAN_FLOOR_COLLAPSE_SEC = 1.0;
export const HISTORIAN_HOTLINE_DMG_REDUCTION = 0.4;
export const HISTORIAN_HOTLINE_SLOW_MUL = 0.65;
export const HISTORIAN_HOTLINE_DURATION_SEC = 9.0;
export const HISTORIAN_HOTLINE_REDIAL_SEC = 10.5;

export const HISTORIAN_WHIRLPOOL_STUN_SEC = 3.2;
export const HISTORIAN_CALL_DROPPED_STUN_SEC = 2.8;
export const HISTORIAN_STAGGER_DMG_MUL = 1.55;
export const HISTORIAN_BATTERY_REFUND = 45;

export const HISTORIAN_SPOTLIGHT_RADIUS = 135;
export const HISTORIAN_SPOTLIGHT_SLOW_MUL = 0.62;
export const HISTORIAN_TIMELINE_YEARS = ["862", "1240", "1654", "1939"] as const;

export function computeHistorianMaxHp(pressure: number): number {
  const safePressure = Math.max(1, Number.isFinite(pressure) ? pressure : 1);
  return Math.round(HISTORIAN_BASE_HP * Math.min(2.2, 0.85 + safePressure * 0.25));
}

export function getHistorianFloor(hpRatio: number): HistorianFloor {
  const ratio = Number.isFinite(hpRatio) ? Math.max(0, Math.min(1, hpRatio)) : 1;
  if (ratio <= 0.2) return 1;
  if (ratio <= 0.4) return 2;
  if (ratio <= 0.6) return 3;
  if (ratio <= 0.8) return 4;
  return 5;
}

export function getHistorianFloorLabel(
  floor: HistorianFloor,
  locale: Locale = getLocale(),
): string {
  return pick(HISTORIAN_COPY.floorLabels[floor], locale);
}

export function getHistorianFloorCollapseBanner(
  nextFloor: 4 | 3 | 2 | 1,
  locale: Locale = getLocale(),
): string {
  return pick(HISTORIAN_COPY.floorCollapseBanners[nextFloor], locale);
}

export function getHistorianBossTitle(opts: {
  floor: HistorianFloor;
  staggered: boolean;
  whirlpoolStagger?: boolean;
  hotlineActive: boolean;
  locale?: Locale;
}): string {
  const loc = opts.locale ?? getLocale();
  if (opts.staggered) {
    return opts.whirlpoolStagger
      ? pick(HISTORIAN_COPY.barTitles.whirlpool, loc)
      : pick(HISTORIAN_COPY.barTitles.callDropped, loc);
  }
  if (opts.hotlineActive) {
    return pick(HISTORIAN_COPY.barTitles.hotline, loc);
  }
  return pick(HISTORIAN_COPY.barTitles.floor, loc).replace("{n}", String(opts.floor));
}

const FLOOR_ATTACK_POOLS: Record<HistorianFloor, readonly HistorianAttackKind[]> = {
  5: ["hotline_rings", "binder_carts"],
  4: ["binder_carts", "hotline_rings", "rurik_timeline"],
  3: ["rurik_timeline", "squinty_spotlight", "binder_carts"],
  2: ["grocery_stampede", "squinty_spotlight", "rurik_timeline"],
  1: ["teleprompter_meltdown", "grocery_stampede", "hotline_rings"],
};

export function selectHistorianAttack(opts: {
  floor: HistorianFloor;
  attackIndex: number;
  lastAttack: HistorianAttackKind | null;
}): HistorianAttackKind {
  const pool = FLOOR_ATTACK_POOLS[opts.floor];
  if (opts.attackIndex === 0) return pool[0];
  const filtered = pool.filter((k) => k !== opts.lastAttack);
  const candidates = filtered.length > 0 ? filtered : pool;
  return candidates[Math.abs(opts.attackIndex) % candidates.length];
}

export function getHistorianMoveSpeed(opts: {
  floor: HistorianFloor;
  hotlineActive: boolean;
  staggered: boolean;
}): number {
  if (opts.staggered) return 0;
  const base = 78 + (5 - opts.floor) * 10;
  return opts.hotlineActive ? Math.round(base * HISTORIAN_HOTLINE_SLOW_MUL) : base;
}

export function getHistorianIncomingDamageMul(opts: {
  hotlineActive: boolean;
  staggered: boolean;
}): number {
  if (opts.staggered) return HISTORIAN_STAGGER_DMG_MUL;
  if (opts.hotlineActive) return 1 - HISTORIAN_HOTLINE_DMG_REDUCTION;
  return 1.0;
}

export function getHistorianTrophyItem(locale: Locale = getLocale()): {
  name: string;
  effect: string;
  fullLore: string;
} {
  return {
    name: pick(HISTORIAN_COPY.trophyName, locale),
    effect: pick(HISTORIAN_COPY.trophyEffect, locale),
    fullLore: pick(HISTORIAN_COPY.trophyFullLore, locale),
  };
}

export function getHistorianDefeatBanner(locale: Locale = getLocale()): string {
  return pick(HISTORIAN_COPY.defeatBanner, locale);
}
