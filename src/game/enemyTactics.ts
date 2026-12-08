// Pure, deterministic Enemy Tactical Role AI, Crowd Attack Token Pool,
// Elite Flannel Stealth / Article 5 Ambush counterplay math, and
// Formation-Shaped Squad Rush coordinate generators.
// Zero per-frame allocations; strictly driven by simulation delta time (dt).

import type { RegularHostileKind, SquadRushKind } from "./missions";
import type { Kind } from "./types";

// ============================================================================
// 1. CROWD ATTACK TOKEN POOL (PREVENTS TELEGRAPH & PROJECTILE SOUP)
// ============================================================================

export type AttackTokenCategory =
  | "charger"
  | "rangedSpecial"
  | "carrierDrop"
  | "flanker_skirmisher"
  | "swarm_rusher"
  | "ranged_suppression"
  | "armored_brawler"
  | "demolition_kamikaze";

export interface CrowdAttackTokenPool {
  chargerActive: number;
  rangedSpecialActive: number;
  carrierDropActive: number;
  chargerCap: number;
  rangedSpecialCap: number;
  carrierDropCap: number;
  totalCap: number;
  budget: number;
  used: number;
  remaining: number;
  byRole?: Record<string, number>;
}

function normalizeTokenCategory(
  category: AttackTokenCategory,
): "charger" | "rangedSpecial" | "carrierDrop" {
  switch (category) {
    case "charger":
    case "flanker_skirmisher":
    case "armored_brawler":
    case "demolition_kamikaze":
      return "charger";
    case "rangedSpecial":
    case "ranged_suppression":
      return "rangedSpecial";
    case "carrierDrop":
    case "swarm_rusher":
      return "carrierDrop";
  }
}

/**
 * Computes wave-scaled concurrent enemy special telegraph limits:
 * Early waves allow up to 3 concurrent special telegraphs across the screen;
 * late waves / high pressure scale up to 5 concurrent special telegraphs.
 */
export function createCrowdAttackTokenPool(wave = 1): CrowdAttackTokenPool {
  const totalCap = wave >= 7 ? 5 : wave >= 4 ? 4 : 3;
  return {
    chargerActive: 0,
    rangedSpecialActive: 0,
    carrierDropActive: 0,
    chargerCap: wave >= 6 ? 2 : 1,
    rangedSpecialCap: wave >= 5 ? 3 : 2,
    carrierDropCap: 1,
    totalCap,
    budget: totalCap,
    used: 0,
    remaining: totalCap,
  };
}

export function resetCrowdAttackTokenCounts(pool: CrowdAttackTokenPool, wave: number): void {
  const totalCap = wave >= 7 ? 5 : wave >= 4 ? 4 : 3;
  pool.chargerActive = 0;
  pool.rangedSpecialActive = 0;
  pool.carrierDropActive = 0;
  pool.totalCap = totalCap;
  pool.chargerCap = wave >= 6 ? 2 : 1;
  pool.rangedSpecialCap = wave >= 5 ? 3 : 2;
  pool.carrierDropCap = 1;
  pool.budget = totalCap;
  pool.used = 0;
  pool.remaining = totalCap;
}

export function getActiveTokenTotal(pool: CrowdAttackTokenPool): number {
  return pool.chargerActive + pool.rangedSpecialActive + pool.carrierDropActive;
}

export function canAcquireAttackToken(
  pool: CrowdAttackTokenPool,
  category: AttackTokenCategory,
): boolean {
  if (getActiveTokenTotal(pool) >= pool.totalCap) return false;
  const norm = normalizeTokenCategory(category);
  switch (norm) {
    case "charger":
      return pool.chargerActive < pool.chargerCap;
    case "rangedSpecial":
      return pool.rangedSpecialActive < pool.rangedSpecialCap;
    case "carrierDrop":
      return pool.carrierDropActive < pool.carrierDropCap;
  }
}

export function tryAcquireAttackToken(
  pool: CrowdAttackTokenPool,
  category: AttackTokenCategory,
): boolean {
  if (!canAcquireAttackToken(pool, category)) return false;
  const norm = normalizeTokenCategory(category);
  switch (norm) {
    case "charger":
      pool.chargerActive++;
      break;
    case "rangedSpecial":
      pool.rangedSpecialActive++;
      break;
    case "carrierDrop":
      pool.carrierDropActive++;
      break;
  }
  pool.used = getActiveTokenTotal(pool);
  pool.remaining = Math.max(0, pool.totalCap - pool.used);
  return true;
}

// ============================================================================
// 2. SIX TACTICAL ROLES FOR ALL REGULAR WAVE HOSTILES
// ============================================================================

export type EnemyTacticalRole =
  | "swarm_skirmisher"
  | "carrier_mobile_cover"
  | "frontline_bruiser"
  | "ranged_disruptor"
  | "velocity_flanker"
  | "anti_stealth_hunter";

export const REGULAR_ENEMY_TACTICAL_ROLES: Record<
  RegularHostileKind | "matryoshka_mini",
  EnemyTacticalRole
> = {
  conscript: "swarm_skirmisher",
  scooter: "swarm_skirmisher",
  sapling: "swarm_skirmisher",
  cossack: "swarm_skirmisher",
  bukhanka: "carrier_mobile_cover",
  turtle: "carrier_mobile_cover",
  riot: "frontline_bruiser",
  bear: "frontline_bruiser",
  bodyguard: "frontline_bruiser",
  tiktok: "ranged_disruptor",
  mtlb: "ranged_disruptor",
  general: "ranged_disruptor",
  cart: "velocity_flanker",
  kamikaze: "velocity_flanker",
  matryoshka: "velocity_flanker",
  matryoshka_mini: "velocity_flanker",
  dog: "anti_stealth_hunter",
  ninja: "anti_stealth_hunter",
  kunoichi: "anti_stealth_hunter",
};

export function getEnemyTacticalRole(kind: Kind): EnemyTacticalRole | "boss_command" {
  if (kind in REGULAR_ENEMY_TACTICAL_ROLES) {
    return REGULAR_ENEMY_TACTICAL_ROLES[kind as RegularHostileKind | "matryoshka_mini"];
  }
  return "boss_command";
}

// --- Role 1: Swarm & Skirmishers (scooter, sapling, cossack) ---

export const SCOOTER_FRAG_WINDUP_SEC = 0.65;
export const SCOOTER_FRAG_RADIUS_PX = 52;
export const SAPLING_HOP_WINDUP_SEC = 0.4;
export const SAPLING_HOP_DURATION_SEC = 0.35;
export const SAPLING_HOP_COOLDOWN_SEC = 2.6;
export const SAPLING_HOP_CD_SEC = SAPLING_HOP_COOLDOWN_SEC;
export const SAPLING_HOP_SPEED_MULT = 2.15;
export const COSSACK_LUNGE_WINDUP_SEC = 0.5;
export const COSSACK_LUNGE_DURATION_SEC = 0.42;
export const COSSACK_LUNGE_CD_SEC = 2.4;
export const COSSACK_LUNGE_SPEED_MULT = 2.4;

/**
 * Computes an oblique flanking velocity vector for `scooter` riders at medium range (160-280px)
 * so they arc around Pavel's flanks instead of walking straight into frontal fire.
 * Supports either `(angleToTargetRad, distPx, flankSign)` or `(angleToTargetRad, enemyId)`.
 */
export function computeScooterFlankAngle(
  angleToTargetRad: number,
  distOrId: number,
  flankSign?: 1 | -1,
): number {
  if (flankSign === undefined) {
    const sign: 1 | -1 = distOrId % 2 === 0 ? 1 : -1;
    return angleToTargetRad + sign * 0.58;
  }
  if (distOrId < 150 || distOrId > 310) return angleToTargetRad;
  return angleToTargetRad + flankSign * 0.58; // ~33 degree oblique flank
}

// --- Role 2: Troop Carriers & Mobile Cover (bukhanka, turtle) ---

export const BUKHANKA_UNLOAD_WINDUP_SEC = 0.8;
export const BUKHANKA_UNLOAD_MIN_DIST_PX = 165;
export const BUKHANKA_UNLOAD_MAX_DIST_PX = 310;
export const BUKHANKA_UNLOAD_RANGE = BUKHANKA_UNLOAD_MAX_DIST_PX;
export const TURTLE_REAR_SHIELD_DAMAGE_MULT = 0.6; // -40% frontal damage to troops sheltered behind Barn Tank
export const TURTLE_REAR_COVER_DAMAGE_MULT = TURTLE_REAR_SHIELD_DAMAGE_MULT;
export const TURTLE_AMBUSH_CRACK_DURATION_SEC = 4.0;
export const TURTLE_AMBUSH_CRACK_SEC = TURTLE_AMBUSH_CRACK_DURATION_SEC;
export const TURTLE_AMBUSH_CRACK_VULN_MULT = 1.4; // +40% damage taken after Article 5 Ambush cracks Barn Armor

export interface TurtleRearCoverCheck {
  turtleX: number;
  turtleY: number;
  turtleFacingAngleRad: number;
  unitX: number;
  unitY: number;
  isTurtleArmorCracked: boolean;
}

/**
 * Returns true if a trailing infantry unit is sheltered inside an intact Tsar-Mangal
 * Barn Tank's rear bunker cone (within 135px behind the tank's facing direction).
 */
export function isShelteredBehindTurtleTank(opts: TurtleRearCoverCheck): boolean {
  if (opts.isTurtleArmorCracked) return false;
  const dx = opts.unitX - opts.turtleX;
  const dy = opts.unitY - opts.turtleY;
  const distSq = dx * dx + dy * dy;
  if (distSq < 16 || distSq > 135 * 135) return false;

  const dist = Math.sqrt(distSq);
  const rearDirX = -Math.cos(opts.turtleFacingAngleRad);
  const rearDirY = -Math.sin(opts.turtleFacingAngleRad);
  const dot = (dx / dist) * rearDirX + (dy / dist) * rearDirY;
  return dot >= 0.45; // Inside ~126-degree rear shelter cone
}

// --- Role 3: Frontline Bruisers & Shield Phalanxes (riot, bear) ---

export const BEAR_CHARGE_WINDUP_SEC = 0.6;
export const BEAR_CHARGE_DURATION_SEC = 0.72;
export const BEAR_CHARGE_CD_SEC = 3.2;
export const BEAR_CHARGE_SPEED_MULT = 2.55;
export const BEAR_HONEY_TRAP_STUN_SEC = 2.0;
export const BEAR_HONEY_TRAP_VULN_MULT = 1.45;

export interface BearHoneyTrapCheck {
  isBearCharging: boolean;
  staggerTimerSec: number;
  distanceToDecoyPx: number;
}

/**
 * Cossack Bear Cavalry bull-charges an active Washing Machine Decoy and gets its
 * paws wedged in the spin-cycle drum (`BEAR HONEY-TRAP!` 2.0s stun + 1.45x vulnerability).
 */
export function canTriggerBearHoneyTrap(
  optsOrCharging: BearHoneyTrapCheck | boolean,
  alreadyStunned = false,
  decoyActive = false,
): boolean {
  if (typeof optsOrCharging === "object" && optsOrCharging !== null) {
    if (!optsOrCharging.isBearCharging || optsOrCharging.staggerTimerSec > 0) return false;
    return optsOrCharging.distanceToDecoyPx <= 64;
  }
  return Boolean(optsOrCharging && !alreadyStunned && decoyActive);
}

// --- Role 4: Ranged Disruptors & Force Multipliers (tiktok, mtlb, general) ---

export const TIKTOK_RINGLIGHT_WINDUP_SEC = 0.7;
export const TIKTOK_HYPE_AURA_RADIUS_PX = 160;
export const TIKTOK_HYPE_AURA_RADIUS = TIKTOK_HYPE_AURA_RADIUS_PX;
export const TIKTOK_HYPE_SPEED_MULT = 1.2; // +20% speed to nearby mobiks on livestream
export const MTLB_SIGHTLINE_WINDUP_SEC = 0.55;
export const FIELD_GENERAL_AURA_SUPPRESS_SEC = 2.5;

// --- Role 5: Velocity Flankers & Explosive Threats (cart, kamikaze, matryoshka) ---

export const KAMIKAZE_LOCK_WINDUP_SEC = 0.55;
export const KAMIKAZE_DIVE_DURATION_SEC = 0.65;
export const KAMIKAZE_DIVE_SPEED_MULT = 2.35;
export const MATRYOSHKA_AMBUSH_MINI_STUN_SEC = 0.8;

// --- Role 6: Anti-Stealth Hunters (dog, ninja) ---

export const DOG_POUNCE_RANGE_PX = 120;
export const DOG_POUNCE_WINDUP_SEC = 0.35;
export const DOG_POUNCE_DURATION_SEC = 0.32;
export const DOG_POUNCE_SPEED_MULT = 2.3;

// ============================================================================
// 3. FORMATION-SHAPED SQUAD RUSHES (REPLACES UNIFORM CIRCLE SPAWNS)
// ============================================================================

export type SquadFormationShape =
  "v_wedge" | "pincer_flank" | "armored_column" | "shield_phalanx" | "crescent_swarm";

export const SQUAD_RUSH_FORMATIONS: Record<SquadRushKind, SquadFormationShape> = {
  bear_cavalry: "v_wedge",
  cossack_matryoshka_charge: "v_wedge",
  dog_pack: "pincer_flank",
  sapling_ambush: "pincer_flank",
  kunoichi_ambush: "pincer_flank",
  shock_column: "armored_column",
  mtlb_column: "armored_column",
  turtle_squadron: "armored_column",
  riot_phalanx: "shield_phalanx",
  general_assault: "shield_phalanx",
  bodyguard_detail: "shield_phalanx",
  cart_motorcade: "crescent_swarm",
  kamikaze_swarm: "crescent_swarm",
};

export interface FormationOffset {
  dx: number;
  dy: number;
}

/**
 * Computes formation-shaped world coordinate offsets relative to the squad center `(cx, cy)`
 * oriented along `inwardAngleRad` (the vector from squad spawn center toward Pavel).
 */
export function computeSquadFormationOffset(
  shape: SquadFormationShape,
  unitIndex: number,
  totalUnits: number,
  inwardAngleRad: number,
  spacingPx = 44,
): FormationOffset {
  const fwdX = Math.cos(inwardAngleRad);
  const fwdY = Math.sin(inwardAngleRad);
  const rightX = -fwdY;
  const rightY = fwdX;

  let localFwd = 0;
  let localRight = 0;

  switch (shape) {
    case "v_wedge": {
      // Spearhead leader at front (0,0), wings fanning back symmetrically
      if (unitIndex === 0) {
        localFwd = spacingPx * 0.6;
        localRight = 0;
      } else {
        const rank = Math.ceil(unitIndex / 2);
        const side = unitIndex % 2 === 1 ? 1 : -1;
        localFwd = spacingPx * 0.6 - rank * (spacingPx * 0.82);
        localRight = side * rank * (spacingPx * 0.92);
      }
      break;
    }
    case "pincer_flank": {
      // Split into two wide flanking prongs left & right
      const half = Math.max(1, Math.ceil(totalUnits / 2));
      const side = unitIndex < half ? -1 : 1;
      const slot = unitIndex < half ? unitIndex : unitIndex - half;
      localFwd = (slot - (half - 1) * 0.5) * (spacingPx * 0.85);
      localRight = side * (spacingPx * 1.85 + (slot % 2) * (spacingPx * 0.45));
      break;
    }
    case "armored_column": {
      // Lead armored vehicle in front, infantry/support trailing in double-file behind
      if (unitIndex === 0) {
        localFwd = spacingPx * 1.1;
        localRight = 0;
      } else {
        const row = Math.ceil(unitIndex / 2);
        const colSide = unitIndex % 2 === 1 ? -1 : 1;
        localFwd = spacingPx * 1.1 - row * (spacingPx * 1.05);
        localRight = colSide * (spacingPx * 0.65);
      }
      break;
    }
    case "shield_phalanx": {
      // Concave front shield wall perpendicular to inward vector, supports in 2nd rank
      const frontRankCount = Math.max(2, Math.ceil(totalUnits * 0.65));
      if (unitIndex < frontRankCount) {
        const centered = unitIndex - (frontRankCount - 1) * 0.5;
        localRight = centered * (spacingPx * 0.88);
        localFwd = spacingPx * 0.5 - Math.abs(centered) * (spacingPx * 0.16);
      } else {
        const backIdx = unitIndex - frontRankCount;
        const backCount = Math.max(1, totalUnits - frontRankCount);
        const centered = backIdx - (backCount - 1) * 0.5;
        localRight = centered * (spacingPx * 1.05);
        localFwd = -spacingPx * 0.85;
      }
      break;
    }
    case "crescent_swarm": {
      // Wide 140-degree crescent arc facing Pavel
      const denom = Math.max(1, totalUnits - 1);
      const t = totalUnits <= 1 ? 0 : (unitIndex / denom) * 2 - 1; // [-1, 1]
      const arcAngle = t * 1.22; // +/- 70 degrees
      const radius = spacingPx * 1.75;
      localFwd = Math.cos(arcAngle) * radius - radius * 0.5;
      localRight = Math.sin(arcAngle) * radius;
      break;
    }
  }

  return {
    dx: fwdX * localFwd + rightX * localRight,
    dy: fwdY * localFwd + rightY * localRight,
  };
}

export function getSquadFormationShape(kind: SquadRushKind): SquadFormationShape {
  return SQUAD_RUSH_FORMATIONS[kind] ?? "v_wedge";
}
