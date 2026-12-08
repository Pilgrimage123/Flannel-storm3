import { getLocale, pick, type Locale } from "./i18n";
import { SEAGAL_COPY } from "./i18n/bossesExtended";

export type SeagalPhase = 1 | 2 | 3;

export type SeagalAttackKind =
  | "aikido_wave"
  | "chair_charge"
  | "carrot_crunch"
  | "prop_fan"
  | "kunoichi_summon"
  | "bunker_laser"
  | "palm_lunge"
  | "passport_orbs"
  | "putin_lockdown";

export const SEAGAL_BASE_HP = 82000;
export const SEAGAL_PHASE2_HP_RATIO = 0.65;
export const SEAGAL_PHASE3_HP_RATIO = 0.3;

export const SEAGAL_CHAIR_DISPLAY_HEIGHT = 188;
export const SEAGAL_STANDING_DISPLAY_HEIGHT = 176;

export const SEAGAL_CHARGE_WINDUP_SEC = 0.85;
export const SEAGAL_CHARGE_DURATION_SEC = 0.9;
export const SEAGAL_CHARGE_SPEED = 560;
export const SEAGAL_PALM_LUNGE_SPEED = 470;

export const SEAGAL_STAGGER_SEC = 3.0;
export const SEAGAL_STAGGER_DAMAGE_MUL = 1.6;
export const SEAGAL_STAGGER_BATTERY_REFUND = 0.45;

export const SEAGAL_CARROT_CHANNEL_SEC = 2.6;
export const SEAGAL_CARROT_HEAL_RATIO = 0.045;

export const SEAGAL_PASSPORT_ORB_COUNT = 4;
export const SEAGAL_PASSPORT_ORBIT_RADIUS = 132;
export const SEAGAL_PASSPORT_ORBIT_SPEED = 1.85;
export const SEAGAL_PASSPORT_DAMAGE_MUL = 0.72;

export const SEAGAL_DEFEAT_SEQUENCE_SEC = 1.8;
export const SEAGAL_CHEST_AUTO_COLLECT_SEC = 3.2;

export function computeSeagalMaxHp(pressure: number): number {
  const safePressure = Math.max(1, Number.isFinite(pressure) ? pressure : 1);
  return Math.round(SEAGAL_BASE_HP * Math.min(2.25, 0.86 + safePressure * 0.25));
}

export function getSeagalPhase(hp: number, maxHp: number): SeagalPhase {
  const safeMax = Math.max(1, maxHp);
  const ratio = Math.max(0, hp) / safeMax;
  if (ratio <= SEAGAL_PHASE3_HP_RATIO) return 3;
  if (ratio <= SEAGAL_PHASE2_HP_RATIO) return 2;
  return 1;
}

export function getSeagalBossTitle(
  phase: SeagalPhase,
  defeated = false,
  locale: Locale = getLocale(),
): string {
  if (defeated) return pick(SEAGAL_COPY.barTitles.defeated, locale);
  if (phase === 3) return pick(SEAGAL_COPY.barTitles.phase3, locale);
  if (phase === 2) return pick(SEAGAL_COPY.barTitles.phase2, locale);
  return pick(SEAGAL_COPY.barTitles.phase1, locale);
}

export function getSeagalPhaseLabel(phase: SeagalPhase, locale: Locale = getLocale()): string {
  return pick(SEAGAL_COPY.phaseLabels[phase], locale);
}

export function getSeagalPhaseTransitionBanner(phase: 2 | 3, locale: Locale = getLocale()): string {
  return pick(SEAGAL_COPY.phaseTransitions[phase], locale);
}

export function getSeagalDefeatBanner(locale: Locale = getLocale()): string {
  return pick(SEAGAL_COPY.defeatBanner, locale);
}

export function getSeagalStaggerBanner(
  kind: "decoy" | "ambush",
  locale: Locale = getLocale(),
): string {
  return pick(SEAGAL_COPY.staggerBanners[kind], locale);
}

export function getSeagalChestItem(locale: Locale = getLocale()): {
  name: string;
  effect: string;
  fullLore: string;
} {
  return {
    name: pick(SEAGAL_COPY.chestItemName, locale),
    effect: pick(SEAGAL_COPY.chestItemEffect, locale),
    fullLore: pick(SEAGAL_COPY.chestFullLore, locale),
  };
}

export function getSeagalQuote(
  phase: SeagalPhase,
  index: number,
  locale: Locale = getLocale(),
): string {
  const list = pick(SEAGAL_COPY.quotes[phase], locale);
  const safeIdx = ((Math.floor(index) % list.length) + list.length) % list.length;
  return list[safeIdx] ?? list[0]!;
}

export function getSeagalMoveSpeed(opts: {
  phase: SeagalPhase;
  stunned: boolean;
  charging: boolean;
  channelingCarrot: boolean;
}): number {
  if (opts.stunned || opts.channelingCarrot) return 0;
  if (opts.charging) {
    return opts.phase === 3 ? SEAGAL_PALM_LUNGE_SPEED : SEAGAL_CHARGE_SPEED;
  }
  if (opts.phase === 1) return 108;
  if (opts.phase === 2) return 132;
  return 92; // Reluctantly standing up: slower, heavier waddle
}

export function computeSeagalDamageMultiplier(opts: {
  stunned: boolean;
  passportOrbsActive: number;
}): number {
  if (opts.stunned) return SEAGAL_STAGGER_DAMAGE_MUL;
  if (opts.passportOrbsActive > 0) return SEAGAL_PASSPORT_DAMAGE_MUL;
  return 1.0;
}

export function computePassportOrbPos(
  bossX: number,
  bossY: number,
  orbitAngle: number,
  index: number,
  count = SEAGAL_PASSPORT_ORB_COUNT,
  radius = SEAGAL_PASSPORT_ORBIT_RADIUS,
): { x: number; y: number } {
  const safeCount = Math.max(1, count);
  const ang = orbitAngle + (Math.PI * 2 * index) / safeCount;
  return {
    x: bossX + Math.cos(ang) * radius,
    y: bossY + Math.sin(ang) * radius,
  };
}

export function pickSeagalAttack(opts: {
  phase: SeagalPhase;
  attackIndex: number;
  lastAttack: SeagalAttackKind | null;
  hpRatio: number;
  passportOrbsActive: number;
}): SeagalAttackKind {
  // Guaranteed signature opener for each phase
  if (opts.attackIndex === 0) {
    if (opts.phase === 1) return "aikido_wave";
    if (opts.phase === 2) return "prop_fan";
    return opts.passportOrbsActive <= 0 ? "passport_orbs" : "palm_lunge";
  }

  let pool: readonly SeagalAttackKind[];
  if (opts.phase === 1) {
    pool =
      opts.hpRatio < 0.92
        ? ["chair_charge", "aikido_wave", "carrot_crunch"]
        : ["chair_charge", "aikido_wave"];
  } else if (opts.phase === 2) {
    pool = ["prop_fan", "chair_charge", "kunoichi_summon", "bunker_laser"];
  } else {
    pool =
      opts.passportOrbsActive <= 0
        ? ["passport_orbs", "palm_lunge", "putin_lockdown", "aikido_wave"]
        : ["palm_lunge", "putin_lockdown", "prop_fan", "aikido_wave"];
  }

  const start = Math.abs(Math.floor(opts.attackIndex)) % pool.length;
  for (let i = 0; i < pool.length; i++) {
    const candidate = pool[(start + i) % pool.length]!;
    if (candidate !== opts.lastAttack) return candidate;
  }
  return pool[0]!;
}

export function shouldTriggerBullshidoSelfThrow(opts: {
  charging: boolean;
  bossX: number;
  bossY: number;
  decoyX: number;
  decoyY: number;
  decoyActive: boolean;
  hitRadius?: number;
}): boolean {
  if (!opts.charging || !opts.decoyActive) return false;
  const r = opts.hitRadius ?? 92;
  const dx = opts.bossX - opts.decoyX;
  const dy = opts.bossY - opts.decoyY;
  return dx * dx + dy * dy <= r * r;
}

export function resolveSeagalAmbushCounterplay(opts: {
  distance: number;
  ambushRadius: number;
  channelingCarrot: boolean;
  passportOrbsActive: number;
  activeLasers: number;
}): {
  triggered: boolean;
  interruptedCarrot: boolean;
  shatteredPassports: number;
  clearedLasers: number;
  staggerSec: number;
  batteryRefund: number;
} {
  const inRange = opts.distance <= opts.ambushRadius + 80;
  const interruptedCarrot = inRange && opts.channelingCarrot;
  const shatteredPassports = inRange ? Math.max(0, opts.passportOrbsActive) : 0;
  const clearedLasers = Math.max(0, opts.activeLasers);
  const triggered = interruptedCarrot || shatteredPassports > 0 || clearedLasers > 0;
  return {
    triggered,
    interruptedCarrot,
    shatteredPassports,
    clearedLasers,
    staggerSec: interruptedCarrot || shatteredPassports > 0 ? 2.2 : 0,
    batteryRefund: interruptedCarrot || shatteredPassports > 0 ? 0.35 : 0,
  };
}
