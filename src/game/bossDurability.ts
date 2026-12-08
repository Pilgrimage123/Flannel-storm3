import type { Kind } from "./types";

export const BOSS_ENTRANCE_GRACE_SEC = 1.5;
export const BOSS_PHASE_GATE_INVULN_SEC = 1.0;
export const BOSS_VIEWPORT_MARGIN_PX = 40;

export const MULTI_TARGET_DPS_CAP_RATIO = 0.02;
export const MAJOR_BOSS_DPS_CAP_RATIO = 0.01;
export const BOSS_BURST_OVERFLOW_EFFICIENCY = 0.25;
export const BOSS_STAGGER_CAP_MULTIPLIER = 2.0;

export type BossScreenBounds = {
  x: number;
  y: number;
  viewLeft: number;
  viewRight: number;
  viewTop: number;
  viewBottom: number;
  margin?: number;
};

export type BossBurstDampeningOptions = {
  rawDamage: number;
  maxHp: number;
  rollingDamage1s: number;
  isMultiTarget: boolean;
  isCounterplayStaggered: boolean;
};

export type PhaseGateClampOptions = {
  currentHp: number;
  damage: number;
  maxHp: number;
  thresholds: readonly number[];
  crossedCount: number;
};

export type PhaseGateClampResult = {
  appliedDamage: number;
  triggeredGate: boolean;
  nextCrossedCount: number;
};

export function isPrankBossKind(kind: Kind): boolean {
  return kind === "balloon_tank";
}

export function isMissionBossKind(kind: Kind, isMissionTarget = false): boolean {
  if (kind === "general") return isMissionTarget;
  return (
    kind === "boss" ||
    kind === "prigozhin" ||
    kind === "volokov" ||
    kind === "mech" ||
    kind === "babayaga" ||
    kind === "catherine" ||
    kind === "kadyrov" ||
    kind === "historian_vlad" ||
    kind === "vladimir" ||
    kind === "seagal"
  );
}

export function isMultiTargetBossKind(kind: Kind): boolean {
  return kind === "general" || kind === "boss";
}

export function isBossOnScreen({
  x,
  y,
  viewLeft,
  viewRight,
  viewTop,
  viewBottom,
  margin = BOSS_VIEWPORT_MARGIN_PX,
}: BossScreenBounds): boolean {
  return (
    x >= viewLeft - margin &&
    x <= viewRight + margin &&
    y >= viewTop - margin &&
    y <= viewBottom + margin
  );
}

export function getBossDpsCapPerSec({
  maxHp,
  isMultiTarget,
  isCounterplayStaggered,
}: {
  maxHp: number;
  isMultiTarget: boolean;
  isCounterplayStaggered: boolean;
}): number {
  const ratio = isMultiTarget ? MULTI_TARGET_DPS_CAP_RATIO : MAJOR_BOSS_DPS_CAP_RATIO;
  const staggerMul = isCounterplayStaggered ? BOSS_STAGGER_CAP_MULTIPLIER : 1.0;
  return Math.max(1, maxHp * ratio * staggerMul);
}

export function applyBossBurstDampening({
  rawDamage,
  maxHp,
  rollingDamage1s,
  isMultiTarget,
  isCounterplayStaggered,
}: BossBurstDampeningOptions): number {
  if (rawDamage <= 0) return 0;
  const cap = getBossDpsCapPerSec({
    maxHp,
    isMultiTarget,
    isCounterplayStaggered,
  });
  const headroom = Math.max(0, cap - Math.max(0, rollingDamage1s));
  const fullPortion = Math.min(rawDamage, headroom);
  const overflowPortion = Math.max(0, rawDamage - fullPortion);
  const effective = fullPortion + overflowPortion * BOSS_BURST_OVERFLOW_EFFICIENCY;
  return Math.max(1, Math.round(effective));
}

export function getBossPhaseThresholds(kind: Kind): readonly number[] {
  switch (kind) {
    case "prigozhin":
      return [0.55];
    case "volokov":
      return [0.45];
    case "mech":
      return [0.55];
    case "babayaga":
      return [0.45];
    case "catherine":
      return [0.66, 0.33];
    case "kadyrov":
      return [0.65, 0.3];
    case "historian_vlad":
      return [0.8, 0.6, 0.4, 0.2];
    case "vladimir":
      return [0.6, 0.3];
    case "seagal":
      return [0.65, 0.3];
    default:
      return [];
  }
}

export function clampDamageToPhaseGate({
  currentHp,
  damage,
  maxHp,
  thresholds,
  crossedCount,
}: PhaseGateClampOptions): PhaseGateClampResult {
  if (damage <= 0 || crossedCount >= thresholds.length) {
    return { appliedDamage: damage, triggeredGate: false, nextCrossedCount: crossedCount };
  }
  const threshold = thresholds[crossedCount];
  const gateHp = Math.max(1, Math.floor(maxHp * threshold));
  if (currentHp > gateHp && currentHp - damage <= gateHp) {
    return {
      appliedDamage: Math.max(1, currentHp - gateHp),
      triggeredGate: true,
      nextCrossedCount: crossedCount + 1,
    };
  }
  return { appliedDamage: damage, triggeredGate: false, nextCrossedCount: crossedCount };
}

const ALWAYS_ARMORED_OR_VEHICLE_KINDS = new Set<Kind>([
  "turtle",
  "mtlb",
  "bukhanka",
  "cart",
  "scooter",
  "cossack",
  "matryoshka",
  "matryoshka_mini",
  "boss",
  "balloon_tank",
  "mech",
  "catherine",
]);

export function isArmoredOrVehicleHostile(kind: Kind, stageOrPhase?: string | number): boolean {
  if (ALWAYS_ARMORED_OR_VEHICLE_KINDS.has(kind)) return true;
  if (kind === "volokov") {
    return stageOrPhase !== "wolf";
  }
  if (kind === "babayaga") {
    return stageOrPhase === "hut";
  }
  if (kind === "kadyrov") {
    return stageOrPhase === "cybertruck" || stageOrPhase === 2;
  }
  if (kind === "vladimir") {
    return stageOrPhase === 2;
  }
  return false;
}
