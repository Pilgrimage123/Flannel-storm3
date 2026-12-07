import { getLocale, pick, type Locale } from "./i18n";
import {
  BALLOON_TANK_ATTACK_COPY,
  BALLOON_TANK_HIT_COPY,
  BALLOON_TANK_HYPE_BANNERS,
  BALLOON_TANK_NAMES,
  BALLOON_TANK_STAGE_COPY,
} from "./i18n/bosses";

// ============================================================================
// MISSION 4: "TSAR-TANK APOCALYPSE" — PUTIN BODY DOUBLE #7 IN AN INFLATABLE TANK
// Heralded as an apocalyptic OMEGA super-boss fight, actually a comically easy
// rubber morale prop that deflates after a few hits and raises a white flag!
// Pure deterministic math & tuning helpers (zero Phaser / DOM dependencies)
// ============================================================================

export type BalloonTankStage = "inflated" | "leaking" | "sagging" | "surrendering";

export type BalloonTankAttackKind = "morale_speech" | "foam_cannon" | "bouncy_parade";

export interface BalloonTankHypeAlert {
  readonly timeSec: number;
  readonly banner: string;
  readonly color: string;
  readonly playSiren: boolean;
}

export interface BalloonTankAttackTuning {
  readonly windupSec: number;
  readonly cooldownSec: number;
  readonly floaterText: string;
  readonly bannerText: string;
  readonly color: string;
}

export interface BalloonTankHitInput {
  readonly currentHp: number;
  readonly maxHp: number;
  readonly rawDamage: number;
  readonly hitsTakenSoFar: number;
  readonly isAmbushOrStealthRam: boolean;
  readonly alreadySurrendering: boolean;
}

export interface BalloonTankHitResult {
  readonly appliedDamage: number;
  readonly nextHp: number;
  readonly nextHitsTaken: number;
  readonly triggeredSurrender: boolean;
  readonly nextStage: BalloonTankStage;
  readonly floaterText: string;
  readonly bannerText: string | null;
}

export const BALLOON_TANK_HYPE_NAME = "SUPREME TSAR-TANK MK-9000";
export const BALLOON_TANK_REAL_NAME = "INFLATABLE TSAR-TANK (DOUBLE #7)";

// Intentionally comically low HP + per-hit cap so 3-4 hits deflate it with escalating comedy
// (while Article 5 Ambush or Flannel Stealth puncture pops it in 1-2 hilarious blasts).
export const BALLOON_TANK_BASE_HP = 200;
export const BALLOON_TANK_MAX_REGULAR_HIT_DMG = 55;
export const BALLOON_TANK_AMBUSH_OR_STEALTH_HIT_DMG = 115;

export const BALLOON_TANK_DISPLAY_HEIGHT = 188;
export const BALLOON_TANK_SURRENDER_DISPLAY_HEIGHT = 176;
export const BALLOON_TANK_BASE_SPEED = 42;
export const BALLOON_TANK_TOUCH_DMG = 4;
export const BALLOON_TANK_SURRENDER_DURATION_SEC = 2.4;
export const BALLOON_TANK_MORALE_RADIUS = 390;
export const BALLOON_TANK_FOAM_SHOT_SPEED = 135;
export const BALLOON_TANK_FOAM_SHOT_DMG = 3;
export const BALLOON_TANK_AMBUSH_BATTERY_REFUND = 0.5;

/**
 * Over-the-top propaganda alerts played during the short 40s Mission 4 buildup
 * to prank the player into expecting the hardest super-boss in the campaign.
 */
export const BALLOON_TANK_HYPE_ALERTS: readonly BalloonTankHypeAlert[] = [
  {
    timeSec: 12,
    banner: "[KREMLIN BROADCAST] UNSTOPPABLE 200-TON ARMATA TSAR-TANK ENTERING SECTOR!",
    color: "#ff2e42",
    playSiren: true,
  },
  {
    timeSec: 24,
    banner: "[OMEGA RADAR] MASSIVE HEAT SIGNATURE! (WAIT... IS THAT A LEAF BLOWER?!)",
    color: "#ffd60a",
    playSiren: false,
  },
  {
    timeSec: 32,
    banner: "[!!! EPIC SUPER-BOSS IN 8s !!!] BEHOLD THE SUPREME LEADER'S INVINCIBLE TITAN!",
    color: "#ff2e42",
    playSiren: true,
  },
];

export function getBalloonTankHypeName(locale: Locale = getLocale()): string {
  return pick(BALLOON_TANK_NAMES.hype, locale);
}

export function getBalloonTankRealName(locale: Locale = getLocale()): string {
  return pick(BALLOON_TANK_NAMES.real, locale);
}

export function getDueBalloonTankHypeAlert(
  triggeredCount: number,
  timeSurvived: number,
  locale: Locale = getLocale(),
): BalloonTankHypeAlert | null {
  if (triggeredCount < 0 || triggeredCount >= BALLOON_TANK_HYPE_ALERTS.length) {
    return null;
  }
  const alert = BALLOON_TANK_HYPE_ALERTS[triggeredCount];
  if (!alert || timeSurvived < alert.timeSec) {
    return null;
  }
  const localizedBanner = BALLOON_TANK_HYPE_BANNERS[triggeredCount];
  return localizedBanner ? { ...alert, banner: pick(localizedBanner, locale) } : alert;
}

/**
 * Resolves the balloon tank's visual & comedic deflation stage.
 */
export function resolveBalloonTankStage(options: {
  readonly hp: number;
  readonly maxHp: number;
  readonly hitsTaken: number;
  readonly surrendering: boolean;
}): BalloonTankStage {
  if (options.surrendering || options.hp <= 0) {
    return "surrendering";
  }
  const ratio = options.maxHp > 0 ? options.hp / options.maxHp : 1;
  if (ratio <= 0.48 || options.hitsTaken >= 2) {
    return "sagging";
  }
  if (options.hitsTaken >= 1 || ratio < 0.99) {
    return "leaking";
  }
  return "inflated";
}

/**
 * Evaluates a hit against the Inflatable Tsar-Tank:
 * - Caps single regular hits to 55 HP so the player always experiences 3-4 hilarious deflation
 *   beats rather than accidentally blinking past the joke on frame 1.
 * - Ambush / Flannel Stealth puncture deals up to 115 HP (2-shot or instant pop if leaking).
 * - Reaching 0 HP enters the White Flag Surrender sequence instead of dying silently.
 */
export function evaluateBalloonTankHit(
  input: BalloonTankHitInput,
  locale: Locale = getLocale(),
): BalloonTankHitResult {
  if (input.alreadySurrendering || input.currentHp <= 0) {
    return {
      appliedDamage: 0,
      nextHp: 0,
      nextHitsTaken: input.hitsTakenSoFar,
      triggeredSurrender: false,
      nextStage: "surrendering",
      floaterText: pick(BALLOON_TANK_HIT_COPY.alreadySurrenderingFloater, locale),
      bannerText: null,
    };
  }

  const cap = input.isAmbushOrStealthRam
    ? BALLOON_TANK_AMBUSH_OR_STEALTH_HIT_DMG
    : BALLOON_TANK_MAX_REGULAR_HIT_DMG;
  const clampedDmg = Math.max(1, Math.min(cap, Math.round(Math.max(1, input.rawDamage))));
  const nextHp = Math.max(0, input.currentHp - clampedDmg);
  const nextHitsTaken = input.hitsTakenSoFar + 1;
  const triggeredSurrender = nextHp <= 0;
  const nextStage = resolveBalloonTankStage({
    hp: nextHp,
    maxHp: input.maxHp,
    hitsTaken: nextHitsTaken,
    surrendering: triggeredSurrender,
  });

  if (triggeredSurrender) {
    return {
      appliedDamage: clampedDmg,
      nextHp: 0,
      nextHitsTaken,
      triggeredSurrender: true,
      nextStage: "surrendering",
      floaterText: pick(BALLOON_TANK_HIT_COPY.surrenderFloater, locale),
      bannerText: pick(BALLOON_TANK_HIT_COPY.surrenderBanner, locale),
    };
  }

  if (nextHitsTaken === 1) {
    return {
      appliedDamage: clampedDmg,
      nextHp,
      nextHitsTaken,
      triggeredSurrender: false,
      nextStage,
      floaterText: input.isAmbushOrStealthRam
        ? pick(BALLOON_TANK_HIT_COPY.hit1NeedleFloater, locale)
        : pick(BALLOON_TANK_HIT_COPY.hit1SqueakFloater, locale),
      bannerText: pick(BALLOON_TANK_HIT_COPY.hit1Banner, locale),
    };
  }

  if (nextHitsTaken === 2) {
    return {
      appliedDamage: clampedDmg,
      nextHp,
      nextHitsTaken,
      triggeredSurrender: false,
      nextStage,
      floaterText: pick(BALLOON_TANK_HIT_COPY.hit2Floater, locale),
      bannerText: pick(BALLOON_TANK_HIT_COPY.hit2Banner, locale),
    };
  }

  return {
    appliedDamage: clampedDmg,
    nextHp,
    nextHitsTaken,
    triggeredSurrender: false,
    nextStage,
    floaterText: pick(BALLOON_TANK_HIT_COPY.hit3Floater, locale),
    bannerText: null,
  };
}

/**
 * Returns boss bar title strictly budgeted to <= 38 chars for single-line HUD rendering.
 */
export function formatBalloonTankBossTitle(
  stage: BalloonTankStage,
  locale: Locale = getLocale(),
): string {
  return pick(BALLOON_TANK_STAGE_COPY[stage], locale).title;
}

export function getBalloonTankCrest(
  stage: BalloonTankStage,
  locale: Locale = getLocale(),
): string {
  return pick(BALLOON_TANK_STAGE_COPY[stage], locale).crest;
}

export function getBalloonTankPhaseLabel(
  stage: BalloonTankStage,
  locale: Locale = getLocale(),
): string {
  return pick(BALLOON_TANK_STAGE_COPY[stage], locale).phaseLabel;
}

/**
 * Computes squash-and-deflate scale multipliers so the rubber tank visibly sags & bounces
 * as air leaks out, then flattens cleanly during surrender.
 */
export function computeBalloonTankScale(options: {
  readonly hp: number;
  readonly maxHp: number;
  readonly surrendering: boolean;
  readonly surrenderElapsed: number;
  readonly simTime: number;
}): { readonly scaleX: number; readonly scaleY: number } {
  const wobble = Math.sin(options.simTime * 6.5) * 0.04;
  if (options.surrendering) {
    const t = Math.max(0, Math.min(1, options.surrenderElapsed / 0.55));
    // Smooth comical rubber squash into the flat surrender sprite
    const scaleX = Number((1.06 - t * 0.06).toFixed(3));
    const scaleY = Number((0.92 + t * 0.08).toFixed(3));
    return { scaleX, scaleY };
  }
  const ratio = options.maxHp > 0 ? Math.max(0, Math.min(1, options.hp / options.maxHp)) : 1;
  // Slightly sag vertically and bulge horizontally as pressure drops
  const deflate = 1 - ratio;
  const scaleX = Number((1 + deflate * 0.08 + wobble).toFixed(3));
  const scaleY = Number((1 - deflate * 0.24 - wobble * 0.8).toFixed(3));
  return { scaleX, scaleY };
}

/**
 * Deterministic comical attack cycle:
 * Opener (0) is ALWAYS morale_speech so Double #7 immediately tries to pep-talk the troops,
 * followed by a hilariously over-telegraphed foam_cannon squeak shot and bouncy_parade hop.
 */
export function selectNextBalloonTankAttack(options: {
  readonly attackIdx: number;
  readonly lastAttack: BalloonTankAttackKind | null;
}): BalloonTankAttackKind {
  const cycle: readonly BalloonTankAttackKind[] = ["morale_speech", "foam_cannon", "bouncy_parade"];
  let pick = cycle[Math.abs(options.attackIdx) % cycle.length]!;
  if (pick === options.lastAttack) {
    pick = cycle[(Math.abs(options.attackIdx) + 1) % cycle.length]!;
  }
  return pick;
}

export function getBalloonTankAttackTuning(
  attack: BalloonTankAttackKind,
  locale: Locale = getLocale(),
): BalloonTankAttackTuning {
  const copy = pick(BALLOON_TANK_ATTACK_COPY[attack], locale);
  switch (attack) {
    case "morale_speech":
      return {
        windupSec: 0.75,
        cooldownSec: 2.6,
        floaterText: copy.floaterText,
        bannerText: copy.bannerText,
        color: "#ffd60a",
      };
    case "foam_cannon":
      return {
        windupSec: 1.05,
        cooldownSec: 2.8,
        floaterText: copy.floaterText,
        bannerText: copy.bannerText,
        color: "#ff2e42",
      };
    case "bouncy_parade":
      return {
        windupSec: 0.65,
        cooldownSec: 2.4,
        floaterText: copy.floaterText,
        bannerText: copy.bannerText,
        color: "#38bdf8",
      };
  }
}

export function getBalloonTankQuote(
  stage: BalloonTankStage,
  seed = 0,
  locale: Locale = getLocale(),
): string {
  const idx = Math.abs(seed) % 2;
  return pick(BALLOON_TANK_STAGE_COPY[stage], locale).quotes[idx]!;
}
