import { getLocale, pick, type Locale } from "./i18n";
import { GHOST_FLAVOR_QUOTES_I18N } from "./i18n/catalog";
import type { Kind } from "./types";
import { GHOST_RANK_PROFILES, type GhostRankBalance } from "./upgradeBalance";

export const GHOST_TELEGRAPH_SEC = 0.55;
export const GHOST_FLYBY_SEC = 0.48;
export const GHOST_CONTRAIL_DURATION_SEC = 5.5;
export const GHOST_CONTRAIL_HALF_WIDTH = 76;
export const GHOST_CONTRAIL_SLOW_MUL = 0.58;
export const GHOST_CONTRAIL_TICK_SEC = 0.35;
export const GHOST_MORALE_DURATION_SEC = 8.0;
export const GHOST_EMERGENCY_HP_RATIO = 0.25;
export const GHOST_EMERGENCY_CROWD_THRESHOLD = 45;
export const GHOST_EMERGENCY_COOLDOWN_SEC = 65;
export const GHOST_AMBUSH_COOLDOWN_TRIM_SEC = 4.0;
export const GHOST_SCREEN_CLEAR_RADIUS = 880;
export const GHOST_CORRIDOR_MIN_PLAYER_CLEARANCE = 160;
export const GHOST_TRIDENT_DROP_COOLDOWN_SEC = 34;
export const GHOST_TRIDENT_CRATE_CHANCE = 0.14;
export const GHOST_TRIDENT_ELITE_CHANCE = 0.07;
export const GHOST_TRIDENT_HEAL_RATIO = 0.15;

export type GhostStrikePhase = "idle" | "telegraph" | "flyby" | "aftermath";
export type GhostStrikeSource = "passive" | "emergency" | "pickup";

export type GhostRankProfile = GhostRankBalance;

export interface GhostMoraleBuff {
  enemiesCleared: number;
  moveSpeedBonus: number;
  attackSpeedBonus: number;
  moveSpeedMul: number;
  attackSpeedMul: number;
  durationSec: number;
  pctLabel: number;
}

export interface GhostFlightCorridor {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  angle: number;
  nx: number;
  ny: number;
}

export interface GhostCorridorAvoidance {
  avoidX: number;
  avoidY: number;
  targetX?: number;
  targetY?: number;
  minClearance?: number;
}

export interface GhostContrailRibbon {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  nx: number;
  ny: number;
  halfWidth: number;
  life: number;
  maxLife: number;
  dps: number;
  tickCd: number;
}

export const GHOST_FLAVOR_QUOTES: readonly string[] = [
  "They say it's just a story. Tell that to the empty sky.",
  "Clears the skies. Clears the board. Leaves only contrails.",
  "Born from defiance, faster than sound. No one has ever seen the pilot's face.",
];

export function getGhostFlavorQuote(strikeCount: number, locale: Locale = getLocale()): string {
  const idx = Math.max(0, Math.floor(strikeCount)) % GHOST_FLAVOR_QUOTES_I18N.length;
  return pick(GHOST_FLAVOR_QUOTES_I18N[idx]!, locale);
}

export function getGhostRankProfile(rank: number): GhostRankProfile {
  const clamped = Math.max(0, Math.min(5, Math.floor(rank)));
  return GHOST_RANK_PROFILES[clamped]!;
}

/**
 * Last Stand emergency trigger (Concept B): when the Ghost of Kyiv passive is equipped,
 * dropping to <=25% HP or getting swarmed by >=45 on-screen hostiles scrambles an immediate
 * emergency supersonic pass (gated by an internal cooldown).
 */
export function shouldTriggerGhostEmergency(params: {
  passiveRank: number;
  hp: number;
  maxHp: number;
  onScreenEnemies: number;
  emergencyCd: number;
  activeStrike: boolean;
}): { trigger: boolean; reason: "low_hp" | "swarm" | null } {
  if (params.passiveRank <= 0 || params.activeStrike || params.emergencyCd > 0) {
    return { trigger: false, reason: null };
  }
  const safeMax = Math.max(1, params.maxHp);
  if (params.hp > 0 && params.hp / safeMax <= GHOST_EMERGENCY_HP_RATIO) {
    return { trigger: true, reason: "low_hp" };
  }
  if (params.onScreenEnemies >= GHOST_EMERGENCY_CROWD_THRESHOLD) {
    return { trigger: true, reason: "swarm" };
  }
  return { trigger: false, reason: null };
}

/**
 * Folklore Scaling (Concept A): every enemy erased by the flyby fuels a temporary
 * Kyiv Morale surge (+5% base legend aura + 1% per 2 enemies cleared, capped by rank)
 * boosting both Move Speed and Attack Speed for 8 seconds.
 */
export function computeGhostMoraleBuff(enemiesCleared: number, rank: number): GhostMoraleBuff {
  const safeCleared = Math.max(0, Math.floor(enemiesCleared));
  const profile = getGhostRankProfile(rank);
  const rawBonus = 0.05 + Math.floor(safeCleared / 2) * 0.01;
  const bonus = Math.min(profile.moraleMaxBonus, Number(rawBonus.toFixed(2)));
  return {
    enemiesCleared: safeCleared,
    moveSpeedBonus: bonus,
    attackSpeedBonus: bonus,
    moveSpeedMul: 1 + bonus,
    attackSpeedMul: 1 + bonus,
    durationSec: GHOST_MORALE_DURATION_SEC,
    pctLabel: Math.round(bonus * 100),
  };
}

/**
 * Bosses and campaign mission targets survive the board-clear pass and take heavy
 * percentage strike damage instead of being instantly deleted.
 */
export function isGhostProtectedBossKind(kind: Kind, missionTarget = false): boolean {
  if (missionTarget) return true;
  return (
    kind === "boss" ||
    kind === "prigozhin" ||
    kind === "mech" ||
    kind === "volokov" ||
    kind === "babayaga" ||
    kind === "catherine" ||
    kind === "kadyrov" ||
    kind === "balloon_tank" ||
    kind === "vladimir"
  );
}

/**
 * High-priority targets that receive glowing golden-cyan radar lock reticles during
 * the Ghost of Kyiv telegraph phase.
 */
export function isGhostEliteLockKind(kind: Kind, missionTarget = false): boolean {
  if (isGhostProtectedBossKind(kind, missionTarget)) return true;
  return (
    kind === "general" ||
    kind === "turtle" ||
    kind === "mtlb" ||
    kind === "bukhanka" ||
    kind === "bear" ||
    kind === "riot"
  );
}

/**
 * Computes percentage strike damage dealt to bosses and mission targets.
 * Preserves Mission 4's Inflatable Tsar-Tank prank cadence by dealing 1 comic squeak puncture hit.
 */
export function computeGhostBossStrikeDamage(kind: Kind, maxHp: number, rank: number): number {
  if (kind === "balloon_tank") return 1;
  const profile = getGhostRankProfile(rank);
  return Math.max(1, Math.round(Math.max(1, maxHp) * profile.bossDamageRatio));
}

/**
 * Computes a diagonal supersonic flight corridor across the active camera viewport.
 * Alternates between SW->NE and NW->SE passes for kinetic variety, and when
 * avoidance is provided, routes toward off-center targets while keeping a safe
 * perpendicular clearance from Pavel so friendly air support never reads like
 * an incoming strike on the player.
 */
export function computeGhostFlightCorridor(
  centerX: number,
  centerY: number,
  span = 1120,
  passIndex = 0,
  avoidance?: GhostCorridorAvoidance,
): GhostFlightCorridor {
  const half = Math.max(360, span * 0.5);
  const flipDiag = passIndex % 2 === 1;
  // ~28 deg diagonal across landscape viewport
  const angle = flipDiag ? 0.48 : -0.48;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const nx = -dy;
  const ny = dx;

  let anchorX = centerX;
  let anchorY = centerY;

  if (avoidance) {
    if (avoidance.targetX !== undefined && avoidance.targetY !== undefined) {
      const rawPerp = (avoidance.targetX - centerX) * nx + (avoidance.targetY - centerY) * ny;
      const clampedPerp = Math.max(-280, Math.min(280, rawPerp));
      anchorX += nx * clampedPerp;
      anchorY += ny * clampedPerp;
    }

    const minClear = Math.max(0, avoidance.minClearance ?? GHOST_CORRIDOR_MIN_PLAYER_CLEARANCE);
    const signedDist = (anchorX - avoidance.avoidX) * nx + (anchorY - avoidance.avoidY) * ny;
    if (Math.abs(signedDist) < minClear) {
      const side =
        Math.abs(signedDist) > 1 ? (signedDist >= 0 ? 1 : -1) : passIndex % 2 === 0 ? -1 : 1;
      const shift = side * minClear - signedDist;
      anchorX += nx * shift;
      anchorY += ny * shift;
    }
  }

  return {
    startX: anchorX - dx * half,
    startY: anchorY - dy * half,
    endX: anchorX + dx * half,
    endY: anchorY + dy * half,
    angle,
    nx,
    ny,
  };
}

/**
 * Zero-allocation point-to-segment squared distance used for lingering contrail collision.
 */
export function computePointToSegmentDistSq(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lenSq = vx * vx + vy * vy;
  if (lenSq <= 0.0001) {
    const dx = px - x1;
    const dy = py - y1;
    return dx * dx + dy * dy;
  }
  let t = ((px - x1) * vx + (py - y1) * vy) / lenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const cx = x1 + vx * t;
  const cy = y1 + vy * t;
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy;
}

export function isPointInContrailCorridor(
  px: number,
  py: number,
  contrail: Pick<GhostContrailRibbon, "x1" | "y1" | "x2" | "y2" | "halfWidth" | "life">,
): boolean {
  if (contrail.life <= 0) return false;
  const hw = contrail.halfWidth;
  return (
    computePointToSegmentDistSq(px, py, contrail.x1, contrail.y1, contrail.x2, contrail.y2) <=
    hw * hw
  );
}

export function isGhostTridentDropEligibleEnemy(kind: Kind): boolean {
  return (
    kind === "general" ||
    kind === "turtle" ||
    kind === "mtlb" ||
    kind === "bukhanka" ||
    kind === "bear"
  );
}

/**
 * Rare floor pickup (Concept D) drop gate for glowing Winged Trident pickups
 * from smashed roadside supply caches or downed elite vehicles/commanders.
 */
export function shouldDropGhostTrident(
  source: "crate" | "elite",
  cooldownRemaining: number,
  activeFieldCount: number,
  enemyKind?: Kind,
  rng: () => number = Math.random,
): boolean {
  if (cooldownRemaining > 0 || activeFieldCount >= 1) return false;
  if (source === "crate") {
    return rng() < GHOST_TRIDENT_CRATE_CHANCE;
  }
  if (!enemyKind || !isGhostTridentDropEligibleEnemy(enemyKind)) return false;
  return rng() < GHOST_TRIDENT_ELITE_CHANCE;
}

/**
 * Computes formation offsets (local along-track & perpendicular) for 1, 2, or 3 spectral MiG-29s.
 */
export function getGhostFormationOffsets(
  jetCount: 1 | 2 | 3,
): readonly { along: number; perp: number; scale: number }[] {
  if (jetCount === 3) {
    return [
      { along: 0, perp: 0, scale: 1.08 },
      { along: -78, perp: -64, scale: 0.9 },
      { along: -78, perp: 64, scale: 0.9 },
    ];
  }
  if (jetCount === 2) {
    return [
      { along: 10, perp: -38, scale: 1.0 },
      { along: -52, perp: 38, scale: 0.94 },
    ];
  }
  return [{ along: 0, perp: 0, scale: 1.04 }];
}
