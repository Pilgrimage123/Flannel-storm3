import { getLocale, pick, plural, type Locale } from "./i18n";
import { VLADIMIR_COPY } from "./i18n/bossesExtended";

export type VladimirPhase = 1 | 2 | 3;

export type VladimirAttackKind = "red_line_bluff" | "fake_bubbles" | "bear_dash" | "bunker_spiral";

export const VLADIMIR_BASE_HP = 18500;
export const VLADIMIR_PHASE2_HP_RATIO = 0.6;
export const VLADIMIR_PHASE3_HP_RATIO = 0.3;

export const VLADIMIR_THRONE_DISPLAY_HEIGHT = 256;
export const VLADIMIR_BEAR_DISPLAY_HEIGHT = 280;
export const VLADIMIR_BUNKER_DISPLAY_HEIGHT = 124;

export const VLADIMIR_LONG_TABLE_LENGTH = 430;
export const VLADIMIR_LONG_TABLE_HALF_WIDTH = 22;
export const VLADIMIR_LONG_TABLE_ROT_SPEED = 0.44;
export const VLADIMIR_LONG_TABLE_DAMAGE = 16;

export const VLADIMIR_WASHER_COUNT = 3;
export const VLADIMIR_WASHER_ORBIT_RADIUS = 158;
export const VLADIMIR_WASHER_ORBIT_SPEED = 1.35;
export const VLADIMIR_WASHER_HP = 420;
export const VLADIMIR_WASHER_HIT_RADIUS = 38;
export const VLADIMIR_WASHER_RESPAWN_SEC = 18;

export const VLADIMIR_REDLINE_LENGTH = 640;
export const VLADIMIR_REDLINE_WIDTH = 72;
export const VLADIMIR_REDLINE_STEP_SEC = 1.65;
export const VLADIMIR_REDLINE_SHIFT_DIST = 135;

export const VLADIMIR_THREE_DAY_CYCLE_SEC = 9.0;
export const VLADIMIR_TRACTOR_INTERVAL_SEC = 12.0;
export const VLADIMIR_TRACTOR_WARN_SEC = 1.5;
export const VLADIMIR_TRACTOR_SPEED = 690;
export const VLADIMIR_TRACTOR_STUN_SEC = 3.0;
export const VLADIMIR_TRACTOR_DAMAGE_RATIO = 0.1;
export const VLADIMIR_TRACTOR_BATTERY_REFUND = 0.45;

export const VLADIMIR_BEAR_DASH_WINDUP_SEC = 0.85;
export const VLADIMIR_BEAR_DASH_DURATION_SEC = 0.95;
export const VLADIMIR_BEAR_DASH_SPEED = 610;
export const VLADIMIR_BEAR_SMOKE_INTERVAL_SEC = 0.24;
export const VLADIMIR_BEAR_SMOKE_LIFE_SEC = 3.5;

export const VLADIMIR_CLONE_COUNT = 4;
export const VLADIMIR_CLONE_HITS_TO_KILL = 4;
export const VLADIMIR_CLONE_RESPAWN_SEC = 14.0;
export const VLADIMIR_REAL_RETREAT_RADIUS = 290;

export const VLADIMIR_OPEN_WINDOW_PULL_RADIUS = 330;
export const VLADIMIR_OPEN_WINDOW_PULL_SPEED = 118;
export const VLADIMIR_OPEN_WINDOW_SILL_RADIUS = 44;
export const VLADIMIR_OPEN_WINDOW_DURATION_SEC = 7.5;
export const VLADIMIR_OPEN_WINDOW_COOLDOWN_SEC = 6.5;

export const VLADIMIR_ROCKET_ESCAPE_SEC = 1.65;
export const VLADIMIR_CHEST_AUTO_COLLECT_SEC = 3.2;

export const VLADIMIR_DEFEAT_BANNER = "ÚSPĚŠNÝ PŘESUN NA VÝHODNĚJŠÍ POZICE!";
export const VLADIMIR_CHEST_ITEM_NAME = "ČERVENÉ TLAČÍTKO (BEZ BATEREK)";
export const VLADIMIR_CHEST_ITEM_EFFECT = "+50 % ZASTRAŠOVÁNÍ · NEDĚLÁ VŮBEC NIC";
export const VLADIMIR_CHEST_FULL_LORE =
  "Červené tlačítko (bez baterek) — +50 % zastrašování, nedělá vůbec nic";

export function computeVladimirMaxHp(pressure: number): number {
  const safePressure = Math.max(1, Number.isFinite(pressure) ? pressure : 1);
  return Math.round(VLADIMIR_BASE_HP * Math.min(2.2, 0.85 + safePressure * 0.25));
}

export function getVladimirPhase(hp: number, maxHp: number): VladimirPhase {
  const safeMax = Math.max(1, maxHp);
  const ratio = Math.max(0, hp) / safeMax;
  if (ratio <= VLADIMIR_PHASE3_HP_RATIO) return 3;
  if (ratio <= VLADIMIR_PHASE2_HP_RATIO) return 2;
  return 1;
}

export function getVladimirDefeatBanner(locale: Locale = getLocale()): string {
  return pick(VLADIMIR_COPY.defeatBanner, locale);
}

export function getVladimirChestItem(locale: Locale = getLocale()): {
  name: string;
  effect: string;
  fullLore: string;
} {
  return {
    name: pick(VLADIMIR_COPY.chestItemName, locale),
    effect: pick(VLADIMIR_COPY.chestItemEffect, locale),
    fullLore: pick(VLADIMIR_COPY.chestFullLore, locale),
  };
}

export function getVladimirBossTitle(
  phase: VladimirPhase,
  escaping = false,
  locale: Locale = getLocale(),
): string {
  if (escaping) return pick(VLADIMIR_COPY.barTitles.escaping, locale);
  if (phase === 3) return pick(VLADIMIR_COPY.barTitles.phase3, locale);
  if (phase === 2) return pick(VLADIMIR_COPY.barTitles.phase2, locale);
  return pick(VLADIMIR_COPY.barTitles.phase1, locale);
}

export function getVladimirPhaseLabel(
  phase: VladimirPhase,
  locale: Locale = getLocale(),
): string {
  return pick(VLADIMIR_COPY.phaseLabels[phase], locale);
}

export function getVladimirPhaseTransitionBanner(
  phase: 2 | 3,
  locale: Locale = getLocale(),
): string {
  return pick(VLADIMIR_COPY.phaseTransitions[phase], locale);
}

export function getVladimirMoveSpeed(opts: {
  phase: VladimirPhase;
  stunned: boolean;
  dashing: boolean;
  panicking: boolean;
}): number {
  if (opts.stunned) return 0;
  if (opts.phase === 1) return 24;
  if (opts.phase === 2) return opts.dashing ? VLADIMIR_BEAR_DASH_SPEED : 158;
  return opts.panicking ? 176 : 118;
}

export function computeVladimirDamageMultiplier(opts: {
  stunned: boolean;
  phase: VladimirPhase;
  washersRemaining: number;
}): number {
  if (opts.stunned) return 1.55;
  if (opts.phase === 1 && opts.washersRemaining > 0) return 0.78;
  return 1.0;
}

/**
 * Checks whether Pavel intersects Vladimír's rotating welded long white table.
 * Projects Pavel's position onto the table ray starting at the throne and extending
 * `tableLength` along `tableAngle`.
 */
export function computeLongTableSweepHit(opts: {
  bossX: number;
  bossY: number;
  tableAngle: number;
  targetX: number;
  targetY: number;
  targetRadius: number;
  tableLength?: number;
  halfWidth?: number;
}): { hit: boolean; pushX: number; pushY: number } {
  const len = opts.tableLength ?? VLADIMIR_LONG_TABLE_LENGTH;
  const halfW = opts.halfWidth ?? VLADIMIR_LONG_TABLE_HALF_WIDTH;
  const cos = Math.cos(opts.tableAngle);
  const sin = Math.sin(opts.tableAngle);
  const dx = opts.targetX - opts.bossX;
  const dy = opts.targetY - opts.bossY;

  // Coordinate along the table's forward axis [36..len] and perpendicular distance
  const along = dx * cos + dy * sin;
  const perp = -dx * sin + dy * cos;

  const minAlong = 36 - opts.targetRadius;
  const maxAlong = len + opts.targetRadius;
  if (along < minAlong || along > maxAlong) {
    return { hit: false, pushX: 0, pushY: 0 };
  }
  if (Math.abs(perp) > halfW + opts.targetRadius) {
    return { hit: false, pushX: 0, pushY: 0 };
  }
  // Push perpendicular to the table along its rotation tangent
  const sign = perp >= 0 ? 1 : -1;
  return {
    hit: true,
    pushX: -sin * sign,
    pushY: cos * sign,
  };
}

export function computeWasherOrbitPos(
  bossX: number,
  bossY: number,
  orbitAngle: number,
  index: number,
  count = VLADIMIR_WASHER_COUNT,
  radius = VLADIMIR_WASHER_ORBIT_RADIUS,
): { x: number; y: number } {
  const safeCount = Math.max(1, count);
  const ang = orbitAngle + (Math.PI * 2 * index) / safeCount;
  return {
    x: bossX + Math.cos(ang) * radius,
    y: bossY + Math.sin(ang) * radius,
  };
}

const RED_LINE_LABELS: readonly string[] = [
  "POSLEDNÍ VAROVÁNÍ!",
  "TEĎ UŽ OPRAVDU POSLEDNÍ!",
  "NO DOBŘE, TAK PŘÍŠTĚ!",
];

export function getRedLineBluffLabel(step: number, locale: Locale = getLocale()): string {
  const idx = Math.max(0, Math.min(VLADIMIR_COPY.redLineLabels.length - 1, Math.floor(step)));
  return pick(VLADIMIR_COPY.redLineLabels[idx]!, locale);
}

/**
 * Advances Vladimír's comical "Červená linie" bluff: instead of firing a laser,
 * it shifts further away twice with increasingly desperate text before fizzling harmlessly.
 */
export function advanceRedLineBluff(
  step: number,
  locale: Locale = getLocale(),
): {
  nextStep: number;
  finished: boolean;
  label: string;
  shiftDist: number;
} {
  const nextStep = Math.floor(step) + 1;
  if (nextStep >= VLADIMIR_COPY.redLineLabels.length) {
    return {
      nextStep,
      finished: true,
      label: pick(VLADIMIR_COPY.redLineLabels[VLADIMIR_COPY.redLineLabels.length - 1]!, locale),
      shiftDist: 0,
    };
  }
  return {
    nextStep,
    finished: false,
    label: pick(VLADIMIR_COPY.redLineLabels[nextStep]!, locale),
    shiftDist: VLADIMIR_REDLINE_SHIFT_DIST,
  };
}

/**
 * Steps Phase 2's rapid "Zbývá: 3 dny" countdown. Reaching 0 resets it back to 3 dny
 * and triggers a fresh wave of weaker enemy reinforcements.
 */
export function stepThreeDayCountdown(
  remainingSec: number,
  dt: number,
  locale: Locale = getLocale(),
): {
  nextRemainingSec: number;
  daysDisplay: number;
  label: string;
  resetTriggered: boolean;
} {
  const safeDt = Math.max(0, dt);
  const next = remainingSec - safeDt;
  const prefix = pick(VLADIMIR_COPY.countdownPrefix, locale);
  const forms = pick(VLADIMIR_COPY.dayForms, locale);
  if (next <= 0) {
    const unit = plural(locale, 3, forms);
    return {
      nextRemainingSec: VLADIMIR_THREE_DAY_CYCLE_SEC,
      daysDisplay: 3,
      label: `${prefix} 3 ${unit}`,
      resetTriggered: true,
    };
  }
  const daysDisplay = Math.max(
    1,
    Math.min(3, Math.ceil((next / VLADIMIR_THREE_DAY_CYCLE_SEC) * 3)),
  );
  const unit = plural(locale, daysDisplay, forms);
  return {
    nextRemainingSec: next,
    daysDisplay,
    label: `${prefix} ${daysDisplay} ${unit}`,
    resetTriggered: false,
  };
}

/**
 * Resolves the friendly blue-and-yellow tractor smashing into Phase 2 Mecha-Bear.
 */
export function computeTractorHitOutcome(
  opts: { maxHp: number; alreadyStunned: boolean },
  locale: Locale = getLocale(),
): {
  damage: number;
  stunSec: number;
  batteryRefund: number;
  banner: string;
} {
  const safeMax = Math.max(1, opts.maxHp);
  const mult = opts.alreadyStunned ? 0.55 : 1.0;
  return {
    damage: Math.round(safeMax * VLADIMIR_TRACTOR_DAMAGE_RATIO * mult),
    stunSec: VLADIMIR_TRACTOR_STUN_SEC,
    batteryRefund: VLADIMIR_TRACTOR_BATTERY_REFUND,
    banner: pick(VLADIMIR_COPY.tractorBanner, locale),
  };
}

/**
 * Phase 3 tell: the real Vladimír panics and backs away whenever Pavel approaches,
 * while his 4 body-double clones keep striding/orbiting forward.
 */
export function computePhase3RealBehavior(opts: {
  bossX: number;
  bossY: number;
  playerX: number;
  playerY: number;
  retreatRadius?: number;
}): { panicking: boolean; vxDir: number; vyDir: number } {
  const radius = opts.retreatRadius ?? VLADIMIR_REAL_RETREAT_RADIUS;
  const dx = opts.bossX - opts.playerX;
  const dy = opts.bossY - opts.playerY;
  const dist = Math.hypot(dx, dy);
  if (dist < radius) {
    if (dist < 1) {
      return { panicking: true, vxDir: 1, vyDir: 0 };
    }
    return { panicking: true, vxDir: dx / dist, vyDir: dy / dist };
  }
  return { panicking: false, vxDir: 0, vyDir: 0 };
}

/**
 * Computes the gentle draft pull from an Open Window on the Golden Marble Hall perimeter.
 */
export function computeOpenWindowPull(opts: {
  playerX: number;
  playerY: number;
  windowX: number;
  windowY: number;
  pullRadius?: number;
  pullSpeed?: number;
  sillRadius?: number;
}): { pulling: boolean; pullVx: number; pullVy: number; onSill: boolean } {
  const r = opts.pullRadius ?? VLADIMIR_OPEN_WINDOW_PULL_RADIUS;
  const spd = opts.pullSpeed ?? VLADIMIR_OPEN_WINDOW_PULL_SPEED;
  const sillR = opts.sillRadius ?? VLADIMIR_OPEN_WINDOW_SILL_RADIUS;
  const dx = opts.windowX - opts.playerX;
  const dy = opts.windowY - opts.playerY;
  const dist = Math.hypot(dx, dy);
  if (dist > r || dist < 1) {
    return { pulling: false, pullVx: 0, pullVy: 0, onSill: dist <= sillR };
  }
  // Smooth falloff from gentle outer breeze to stronger pull near the sill
  const strength = 0.45 + 0.55 * (1 - dist / r);
  return {
    pulling: true,
    pullVx: (dx / dist) * spd * strength,
    pullVy: (dy / dist) * spd * strength,
    onSill: dist <= sillR,
  };
}

const PHASE1_QUOTES: readonly string[] = [
  "SEDNI SI NA KONEC STOLU!",
  "TOHLE JE POSLEDNÍ ČERVENÁ LINIE!",
  "VŠECHNO JE FAKE NEWS!",
  "MOJE PRAČKY JSOU NEPRŮSTŘELNÉ!",
];

const PHASE2_QUOTES: readonly string[] = [
  "TŘÍDENNÍ OPERACE JDE PODLE PLÁNU!",
  "MECHA-MEDVĚD VPŘED! NAFTU MÁME!",
  "POZOR, NĚKDO JEDE TRAKTOREM?!",
  "ZBÝVAJÍ UŽ JEN TŘI DNY! OPĚT!",
];

const PHASE3_QUOTES: readonly string[] = [
  "NECHOĎ KE MNĚ! TO JÁ NEJSEM!",
  "ZAVŘETE NĚKDO TO OKNO!!",
  "DVOJNÍCI, KRYJTE MĚ!",
  "VOLÁM BUNKR! VYTAHUJTE ŽEBŘÍK!",
];

export function getVladimirQuote(
  phase: VladimirPhase,
  index: number,
  locale: Locale = getLocale(),
): string {
  const pool = pick(VLADIMIR_COPY.quotes[phase], locale);
  const safeIdx = Math.abs(Math.floor(index)) % pool.length;
  return pool[safeIdx] ?? pool[0]!;
}
