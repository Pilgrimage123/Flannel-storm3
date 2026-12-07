import { getLocale, pick, type Locale } from "./i18n";
import { CATHERINE_COPY } from "./i18n/bossesExtended";

export type CatherinePhase = "phase1" | "phase2" | "phase3";

export type CatherineAttackKind =
  | "royal_fan"
  | "faberge_bombs"
  | "governor_laser"
  | "imperial_artillery"
  | "crinoline_saw_rush"
  | "potemkin_drop"
  | "absolute_autocracy";

export interface FabergeBombZone {
  id: number;
  x: number;
  y: number;
  radius: number;
  elapsed: number;
  duration: number;
  launchX: number;
  launchY: number;
  spiralOffset: number;
}

export interface ImperialArtilleryZone {
  id: number;
  x: number;
  y: number;
  radius: number;
  elapsed: number;
  duration: number;
}

export interface ScorchedTreadZone {
  id: number;
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  tick: number;
}

export interface PotemkinBarricade {
  id: number;
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  elapsed: number;
  emergeDelay: number;
  emerged: boolean;
  maxLife: number;
  hitFlashT: number;
  rewardKind: "medkit" | "matryoshka";
}

export interface MechanicalMonument {
  id: number;
  x: number;
  y: number;
  radius: number;
  elapsed: number;
  impactDelay: number;
  impacted: boolean;
  maxLife: number;
}

export interface CyberTractorState {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  elapsed: number;
  duration: number;
  hooked: boolean;
  hookLeft: number;
}

export interface SunflowerSeedPickup {
  id: number;
  x: number;
  y: number;
  life: number;
  bobPhase: number;
}

/** Catherine II (CARS-BOT 3000) scale & proportions — colossal imposing Rococo war-automaton */
export const CATHERINE_DISPLAY_HEIGHT = 336;
export const CATHERINE_HITBOX_RATIO = 0.42;
export const CATHERINE_BOSS_NAME = "KATEŘINA II. VELIKÁ (CARS-BOT 3000)";

/** Phase HP ratio thresholds: Phase 1 (100-66%), Phase 2 (66-33%), Phase 3 (<33%) */
export const CATHERINE_PHASE2_HP_RATIO = 0.66;
export const CATHERINE_PHASE3_HP_RATIO = 0.33;

/** Phase 1 rotating gear shield damage reduction on non-weakspot body hits */
export const CATHERINE_GEAR_SHIELD_DMG_MUL = 0.72;

/** Weak-spot Gear Sabotage counterplay */
export const CATHERINE_GEAR_EXPOSE_INTERVAL_SEC = 7.2;
export const CATHERINE_GEAR_EXPOSE_DURATION_SEC = 4.4;
export const CATHERINE_GEAR_CRIT_MUL = 1.85;
export const CATHERINE_GEAR_STUN_THRESHOLD_RATIO = 0.055; // ~5.5% of max HP on exposed gears triggers 3s stun
export const CATHERINE_STUN_DURATION_SEC = 3.0;
export const CATHERINE_STUN_COOLDOWN_SEC = 5.5;
export const CATHERINE_STUN_DAMAGE_MUL = 1.45;
export const CATHERINE_STUN_XP_DROPS = 8;

/** Passive 1: Nové Rusko scorched tread trail */
export const CATHERINE_TREAD_FIRE_SPACING = 52;
export const CATHERINE_TREAD_FIRE_RADIUS = 42;
export const CATHERINE_TREAD_FIRE_LIFE_SEC = 4.8;
export const CATHERINE_TREAD_FIRE_POOL_MAX = 26;

/** Passive 2: Industriální rusifikace minion cadence */
export const CATHERINE_MINION_INTERVAL_SEC = 8.2;
export const MATRYOSHKA_SPLIT_COUNT = 3;

/** Counterplay: Sunflower Seed -> Resistance Shield (Odporový štít) */
export const RESISTANCE_SHIELD_MAX_CHARGES = 2;
export const SUNFLOWER_SEEDS_PER_SHIELD = 3;
export const SUNFLOWER_SEED_XP_VALUE = 12;

/** Counterplay: Allied Cyber-Tractor tow-hook slow */
export const CATHERINE_TRACTOR_FIRST_DELAY_SEC = 15;
export const CATHERINE_TRACTOR_MIN_INTERVAL_SEC = 25;
export const CATHERINE_TRACTOR_MAX_INTERVAL_SEC = 30;
export const CATHERINE_TRACTOR_SLOW_DURATION_SEC = 5.0;
export const CATHERINE_TRACTOR_SLOW_MUL = 0.4;
export const CATHERINE_TRACTOR_GEAR_EXPOSE_SEC = 2.8;
export const CATHERINE_VENT_GEAR_EXPOSE_SEC = 3.0;
export const CATHERINE_DECOY_JAM_BATTERY_REFUND = 0.45;
export const CATHERINE_SAW_LANE_LENGTH = 430;
export const CATHERINE_SAW_LANE_HALF_WIDTH = 56;

/** Attack geometry constants */
export const FABERGE_BOMB_RADIUS = 76;
export const FABERGE_BOMB_DELAY_SEC = 1.15;
export const IMPERIAL_ARTILLERY_RADIUS = 84;
export const GOVERNOR_LASER_RANGE = 660;
export const GOVERNOR_LASER_HALF_WIDTH = 26;
export const POTEMKIN_BARRICADE_RADIUS = 38;
export const POTEMKIN_BARRICADE_BASE_HP = 120;
export const POTEMKIN_BARRICADE_MAX_LIFE_SEC = 18;
export const POTEMKIN_BARRICADE_POOL_MAX = 10;
export const MONUMENT_RADIUS = 48;
export const MONUMENT_IMPACT_DELAY_SEC = 1.15;
export const MONUMENT_MAX_LIFE_SEC = 14;
export const MONUMENT_POOL_MAX = 8;

const CATHERINE_QUOTES: Record<CatherineAttackKind, readonly string[]> = {
  royal_fan: [
    "KRÁLOVSKÝ VĚJÍŘ! POKLEKNI PŘED CARS-BOTEM 3000!",
    "IMPERIAL ROCOCO SALVO! DANCE BETWEEN THE PEARLS!",
    "ROYAL COURT BULLET FAN! NO PEASANT ESCAPES!",
  ],
  faberge_bombs: [
    "FABERGÉHO KLASTROVÁ VEJCE! DRAHOKAMY SMRTI!",
    "GILDED FABERGÉ CLUSTER BOMBS! CATCH MY JEWELS!",
    "IMPERIAL EGG BARRAGE! WATCH THE SPIRAL BLOOM!",
  ],
  governor_laser: [
    "GUBERNÁTORSKÝ HNĚV! LASEROVÉ ŽEZLO PÁLÍ!",
    "SCEPTER BEAM LOCKED! FEEL IMPERIAL ABSOLUTISM!",
    "CRIMSON AUTOCRACY RAY! NOWHERE TO HIDE!",
  ],
  imperial_artillery: [
    "IMPERIÁLNÍ DĚLOSTŘELECTVO! SALVA NA PETROHRAD!",
    "CARS-BOT MORTAR BATTERY! CLEAR THE BOULEVARD!",
    "BAROQUE BARRAGE! RAIN IRON ON THE PAVEMENT!",
  ],
  crinoline_saw_rush: [
    "KRINOLÍNOVÁ CIRKULÁRKA! ROZDRTÍM TĚ NA PRACH!",
    "ROCOCO BUZZSAW CHARGE! OUT OF THE BALLROOM!",
    "SPINNING STEEL SKIRT! CHOP THE REBELS!",
  ],
  potemkin_drop: [
    "POTĚMKINOVY VESNICE Z NEBE! FALEŠNÉ PALÁCE VPŘED!",
    "POTEMKIN MOBILIZATION! BEHOLD MY CARDBOARD FORTRESSES!",
    "DROP THE FAKE VILLAGES! BOX HIM IN!",
  ],
  absolute_autocracy: [
    "ABSOLUTNÍ SAMODĚRŽAVÍ! PŘETÍŽENÍ A ANEXE!",
    "OVERDRIVE AUTOCRACY! GOLDEN RINGS & MONUMENTS!",
    "CARS-BOT 3000 MAXIMUM ANNEXATION! WITNESS MY STATUES!",
  ],
};

export function resolveCatherinePhase(hp: number, maxHp: number): CatherinePhase {
  const safeMax = Math.max(1, maxHp);
  const ratio = Math.max(0, hp) / safeMax;
  if (ratio <= CATHERINE_PHASE3_HP_RATIO) return "phase3";
  if (ratio <= CATHERINE_PHASE2_HP_RATIO) return "phase2";
  return "phase1";
}

export function getCatherineBossName(locale: Locale = getLocale()): string {
  return pick(CATHERINE_COPY.bossName, locale);
}

export function getCatherinePhaseLabel(
  phase: CatherinePhase,
  locale: Locale = getLocale(),
): string {
  return pick(CATHERINE_COPY.phaseLabels[phase], locale);
}

export function getCatherineMoveSpeed(
  phase: CatherinePhase,
  tractorSlowed: boolean,
  stunned: boolean,
): number {
  if (stunned) return 0;
  const base = phase === "phase3" ? 132 : phase === "phase2" ? 86 : 58;
  return tractorSlowed ? Math.round(base * CATHERINE_TRACTOR_SLOW_MUL) : base;
}

/**
 * Deterministic attack cycle per phase:
 * - Phase 1 (100-66%): Royal Fan, Faberge Cluster Bombs, Governor Laser, Imperial Artillery
 * - Phase 2 (66-33%): Opens with Potemkin Drop / Crinoline Saw Rush + bullet-hell mix
 * - Phase 3 (<33%): Opens with Absolute Autocracy + hyper-aggressive mix
 */
export function selectNextCatherineAttack(
  cycleCount: number,
  lastAttack: CatherineAttackKind | null,
  phase: CatherinePhase,
  distToTarget: number,
): CatherineAttackKind {
  const safeCycle = Math.abs(Math.floor(cycleCount));

  if (phase === "phase1") {
    const order: CatherineAttackKind[] = [
      "royal_fan",
      "faberge_bombs",
      "imperial_artillery",
      "governor_laser",
      "royal_fan",
      "faberge_bombs",
    ];
    let pick = order[safeCycle % order.length]!;
    if (pick === lastAttack) {
      pick = order[(safeCycle + 1) % order.length]!;
    }
    return pick;
  }

  if (phase === "phase2") {
    // Immediately showcase Phase 2 signature attacks when entering phase 2
    if (
      lastAttack !== "potemkin_drop" &&
      lastAttack !== "crinoline_saw_rush" &&
      safeCycle % 2 === 0
    ) {
      return "potemkin_drop";
    }
    if (distToTarget > 240 && lastAttack !== "crinoline_saw_rush" && safeCycle % 3 === 1) {
      return "crinoline_saw_rush";
    }
    const order: CatherineAttackKind[] = [
      "potemkin_drop",
      "crinoline_saw_rush",
      "royal_fan",
      "faberge_bombs",
      "governor_laser",
      "crinoline_saw_rush",
    ];
    let pick = order[safeCycle % order.length]!;
    if (pick === lastAttack) {
      pick = order[(safeCycle + 1) % order.length]!;
    }
    return pick;
  }

  // Phase 3: Overheat & Annexation
  if (lastAttack !== "absolute_autocracy" && safeCycle % 3 === 0) {
    return "absolute_autocracy";
  }
  const order: CatherineAttackKind[] = [
    "absolute_autocracy",
    "crinoline_saw_rush",
    "governor_laser",
    "faberge_bombs",
    "royal_fan",
    "absolute_autocracy",
  ];
  let pick = order[safeCycle % order.length]!;
  if (pick === lastAttack) {
    pick = order[(safeCycle + 1) % order.length]!;
  }
  return pick;
}

export function getCatherineAttackTuning(
  attack: CatherineAttackKind,
  phase: CatherinePhase,
): { windupSec: number; activeSec: number; cooldownSec: number } {
  const speedMul = phase === "phase3" ? 0.72 : phase === "phase2" ? 0.86 : 1.0;

  switch (attack) {
    case "royal_fan":
      return {
        windupSec: Number((0.55 * speedMul).toFixed(2)),
        activeSec: Number((0.65 * speedMul).toFixed(2)),
        cooldownSec: Number((1.75 * speedMul).toFixed(2)),
      };
    case "faberge_bombs":
      return {
        windupSec: Number((0.65 * speedMul).toFixed(2)),
        activeSec: Number((0.9 * speedMul).toFixed(2)),
        cooldownSec: Number((2.05 * speedMul).toFixed(2)),
      };
    case "governor_laser":
      return {
        windupSec: Number((0.88 * speedMul).toFixed(2)),
        activeSec: Number((1.45 * speedMul).toFixed(2)),
        cooldownSec: Number((2.2 * speedMul).toFixed(2)),
      };
    case "imperial_artillery":
      return {
        windupSec: Number((0.62 * speedMul).toFixed(2)),
        activeSec: Number((0.95 * speedMul).toFixed(2)),
        cooldownSec: Number((1.95 * speedMul).toFixed(2)),
      };
    case "crinoline_saw_rush":
      return {
        windupSec: Number((0.72 * speedMul).toFixed(2)),
        activeSec: Number((1.25 * speedMul).toFixed(2)),
        cooldownSec: Number((2.1 * speedMul).toFixed(2)),
      };
    case "potemkin_drop":
      return {
        windupSec: Number((0.68 * speedMul).toFixed(2)),
        activeSec: Number((0.85 * speedMul).toFixed(2)),
        cooldownSec: Number((2.35 * speedMul).toFixed(2)),
      };
    case "absolute_autocracy":
      return {
        windupSec: Number((0.82 * speedMul).toFixed(2)),
        activeSec: Number((1.65 * speedMul).toFixed(2)),
        cooldownSec: Number((2.4 * speedMul).toFixed(2)),
      };
  }
}

export function getCatherineAttackQuote(
  attack: CatherineAttackKind,
  index: number,
  locale: Locale = getLocale(),
): string {
  const list = pick(CATHERINE_COPY.quotes[attack], locale);
  return list[Math.abs(Math.floor(index)) % list.length]!;
}

/**
 * Computes a 180-degree Royal Fan bullet-hell spread with intentional dodging gaps!
 * Returns angles and color indices for vibrant gold/crimson/royal-blue pellets.
 */
export function computeRoyalFanProjectiles(
  aimAngle: number,
  phase: CatherinePhase,
  waveIndex = 0,
): Array<{ angle: number; colorTier: 0 | 1 | 2 }> {
  const totalSlots = phase === "phase3" ? 15 : phase === "phase2" ? 13 : 11;
  const arc = Math.PI; // full 180 degrees
  const step = arc / (totalSlots - 1);
  const start = aimAngle - arc * 0.5;
  // Carve 2 readable weave-through gaps that shift cleanly on alternating waves
  const gapA = (3 + (waveIndex % 2)) % totalSlots;
  const gapB = totalSlots - 1 - gapA;
  const out: Array<{ angle: number; colorTier: 0 | 1 | 2 }> = [];
  for (let i = 0; i < totalSlots; i++) {
    if (i === gapA || i === gapB) continue;
    out.push({
      angle: Number((start + i * step).toFixed(4)),
      colorTier: (i % 3) as 0 | 1 | 2,
    });
  }
  return out;
}

/**
 * Computes decorated Fabergé Cluster Bomb drop targets around the player.
 */
export function computeFabergeBombTargets(
  targetX: number,
  targetY: number,
  targetVx: number,
  targetVy: number,
  phase: CatherinePhase,
  seed = 0,
  worldSize = 3600,
): Array<{ x: number; y: number; radius: number; delay: number; spiralOffset: number }> {
  const count = phase === "phase3" ? 5 : phase === "phase2" ? 4 : 3;
  const margin = 150;
  const clampCoord = (v: number) => Math.max(margin, Math.min(worldSize - margin, Math.round(v)));
  const targets: Array<{
    x: number;
    y: number;
    radius: number;
    delay: number;
    spiralOffset: number;
  }> = [];

  // Lead egg targeting player's predicted movement
  targets.push({
    x: clampCoord(targetX + targetVx * 0.4),
    y: clampCoord(targetY + targetVy * 0.4),
    radius: FABERGE_BOMB_RADIUS,
    delay: FABERGE_BOMB_DELAY_SEC,
    spiralOffset: Number(((seed * 0.41) % (Math.PI * 2)).toFixed(3)),
  });

  for (let i = 1; i < count; i++) {
    const ang = (i / (count - 1)) * Math.PI * 2 + seed * 0.67;
    const dist = 135 + (i % 2) * 55;
    targets.push({
      x: clampCoord(targetX + Math.cos(ang) * dist),
      y: clampCoord(targetY + Math.sin(ang) * dist),
      radius: FABERGE_BOMB_RADIUS,
      delay: Number((FABERGE_BOMB_DELAY_SEC + i * 0.16).toFixed(2)),
      spiralOffset: Number((((seed + i) * 0.55) % (Math.PI * 2)).toFixed(3)),
    });
  }
  return targets;
}

/**
 * Computes circular spiral burst angles when a Fabergé Egg detonates on impact.
 */
export function computeFabergeSpiralAngles(phase: CatherinePhase, spiralOffset = 0): number[] {
  const count = phase === "phase3" ? 12 : phase === "phase2" ? 10 : 8;
  const angles: number[] = [];
  for (let i = 0; i < count; i++) {
    angles.push(Number((spiralOffset + (i / count) * Math.PI * 2).toFixed(4)));
  }
  return angles;
}

/**
 * Computes Phase 1 Imperial Artillery barrage ground impact zones.
 */
export function computeImperialArtilleryTargets(
  targetX: number,
  targetY: number,
  targetVx: number,
  targetVy: number,
  seed = 0,
  worldSize = 3600,
): Array<{ x: number; y: number; radius: number; delay: number }> {
  const margin = 150;
  const clampCoord = (v: number) => Math.max(margin, Math.min(worldSize - margin, Math.round(v)));
  const count = 5;
  const out: Array<{ x: number; y: number; radius: number; delay: number }> = [];
  for (let i = 0; i < count; i++) {
    const ang = seed * 0.77 + (i / count) * Math.PI * 2;
    const dist = i === 0 ? 35 : 130 + (i % 2) * 52;
    out.push({
      x: clampCoord(targetX + targetVx * 0.25 + Math.cos(ang) * dist),
      y: clampCoord(targetY + targetVy * 0.25 + Math.sin(ang) * dist),
      radius: IMPERIAL_ARTILLERY_RADIUS,
      delay: Number((0.95 + i * 0.15).toFixed(2)),
    });
  }
  return out;
}

/**
 * Computes the sweeping laser angle during Governor's Wrath (`governor_laser`).
 * Sweeps smoothly across a 74-degree arc centered on the initial target bearing.
 */
export function computeGovernorLaserAngle(
  baseAim: number,
  progress: number,
  sweepDir: 1 | -1,
): number {
  const clamped = Math.max(0, Math.min(1, progress));
  const halfSweep = 0.65; // ~37 degrees each side (~74 deg sweep)
  return baseAim + sweepDir * (-halfSweep + clamped * halfSweep * 2);
}

/**
 * Checks whether a point (px, py) intersects the active Governor's Wrath laser beam.
 */
export function isPointHitByGovernorLaser(
  px: number,
  py: number,
  originX: number,
  originY: number,
  beamAngle: number,
  range = GOVERNOR_LASER_RANGE,
  halfWidth = GOVERNOR_LASER_HALF_WIDTH,
): boolean {
  const dx = px - originX;
  const dy = py - originY;
  const cos = Math.cos(beamAngle);
  const sin = Math.sin(beamAngle);
  const along = dx * cos + dy * sin;
  if (along < 20 || along > range) return false;
  const perp = Math.abs(-dx * sin + dy * cos);
  return perp <= halfWidth;
}

/**
 * Computes Potemkin Village destructible barricade drop positions around the arena
 * while keeping safe clearance around the player so they are never pinned instantly.
 */
export function computePotemkinVillageDrops(
  playerX: number,
  playerY: number,
  seed = 0,
  worldSize = 3600,
): Array<{ x: number; y: number; delay: number; rewardKind: "medkit" | "matryoshka" }> {
  const margin = 170;
  const clampCoord = (v: number) => Math.max(margin, Math.min(worldSize - margin, Math.round(v)));
  const count = 4;
  const out: Array<{ x: number; y: number; delay: number; rewardKind: "medkit" | "matryoshka" }> =
    [];
  for (let i = 0; i < count; i++) {
    const ang = seed * 0.91 + (i / count) * Math.PI * 2 + 0.35;
    const dist = 165 + (i % 2) * 45;
    out.push({
      x: clampCoord(playerX + Math.cos(ang) * dist),
      y: clampCoord(playerY + Math.sin(ang) * dist),
      delay: Number((0.95 + i * 0.14).toFixed(2)),
      // 1 in 4 barricades guarantees a healing medkit, others pop out suicide Matryoshkas!
      rewardKind: i === Math.abs(Math.floor(seed)) % count ? "medkit" : "matryoshka",
    });
  }
  return out;
}

/**
 * Computes Phase 3 Absolute Autocracy concentric golden projectile ring angles.
 */
export function computeAbsoluteAutocracyRingAngles(ringIndex: number): number[] {
  const count = 16;
  const offset = (ringIndex % 2) * (Math.PI / count);
  const angles: number[] = [];
  for (let i = 0; i < count; i++) {
    angles.push(Number((offset + (i / count) * Math.PI * 2).toFixed(4)));
  }
  return angles;
}

/**
 * Computes Phase 3 Mechanical Monument falling obstacle positions with safe player clearance.
 */
export function computeMechanicalMonumentDrops(
  playerX: number,
  playerY: number,
  bossX: number,
  bossY: number,
  seed = 0,
  worldSize = 3600,
): Array<{ x: number; y: number; delay: number }> {
  const margin = 180;
  const clampCoord = (v: number) => Math.max(margin, Math.min(worldSize - margin, Math.round(v)));
  const baseAng = Math.atan2(playerY - bossY, playerX - bossX);
  const count = 3;
  const out: Array<{ x: number; y: number; delay: number }> = [];
  for (let i = 0; i < count; i++) {
    const ang = baseAng + (i - 1) * 1.15 + seed * 0.23;
    const dist = 175 + i * 28;
    out.push({
      x: clampCoord(playerX + Math.cos(ang) * dist),
      y: clampCoord(playerY + Math.sin(ang) * dist),
      delay: Number((MONUMENT_IMPACT_DELAY_SEC + i * 0.22).toFixed(2)),
    });
  }
  return out;
}

/**
 * Pure Sunflower Seed -> Resistance Shield (Odporový štít) accumulator.
 * Every 3 seeds grants +1 shield charge (up to 2 charges absorbing 1-2 hits).
 */
export function applySunflowerSeedPickup(
  currentSeeds: number,
  currentCharges: number,
): {
  seeds: number;
  charges: number;
  gainedCharge: boolean;
  xpBonus: number;
} {
  const safeCharges = Math.max(
    0,
    Math.min(RESISTANCE_SHIELD_MAX_CHARGES, Math.floor(currentCharges)),
  );
  const safeSeeds = Math.max(0, Math.floor(currentSeeds));
  if (safeCharges >= RESISTANCE_SHIELD_MAX_CHARGES) {
    return {
      seeds: 0,
      charges: RESISTANCE_SHIELD_MAX_CHARGES,
      gainedCharge: false,
      xpBonus: SUNFLOWER_SEED_XP_VALUE + 6,
    };
  }
  const nextSeeds = safeSeeds + 1;
  if (nextSeeds >= SUNFLOWER_SEEDS_PER_SHIELD) {
    return {
      seeds: 0,
      charges: Math.min(RESISTANCE_SHIELD_MAX_CHARGES, safeCharges + 1),
      gainedCharge: true,
      xpBonus: SUNFLOWER_SEED_XP_VALUE,
    };
  }
  return {
    seeds: nextSeeds,
    charges: safeCharges,
    gainedCharge: false,
    xpBonus: SUNFLOWER_SEED_XP_VALUE,
  };
}

/**
 * Pure Resistance Shield damage absorption check.
 * Absorbs a full incoming hit while charges > 0.
 */
export function consumeResistanceShield(currentCharges: number): {
  absorbed: boolean;
  remainingCharges: number;
} {
  const safe = Math.max(0, Math.floor(currentCharges));
  if (safe > 0) {
    return { absorbed: true, remainingCharges: safe - 1 };
  }
  return { absorbed: false, remainingCharges: 0 };
}

/**
 * Evaluates whether a damage hit against Catherine II strikes her exposed rotating gears
 * weak spot (below her skirt hem or boosted during expose window), computes CRIT/shielded
 * damage, and checks whether accumulated gear damage triggers the 3-second STUN!
 */
export function evaluateCatherineHit(params: {
  rawDamage: number;
  phase: CatherinePhase;
  gearsExposed: boolean;
  stunned: boolean;
  isGearWeakspotHit: boolean;
  gearDamageAccum: number;
  maxHp: number;
  stunCd: number;
}): {
  finalDamage: number;
  isGearCrit: boolean;
  isShieldedBodyHit: boolean;
  nextGearDamageAccum: number;
  triggeredStun: boolean;
} {
  const safeDmg = Math.max(1, params.rawDamage);
  if (params.stunned) {
    return {
      finalDamage: Math.round(safeDmg * CATHERINE_STUN_DAMAGE_MUL),
      isGearCrit: false,
      isShieldedBodyHit: false,
      nextGearDamageAccum: 0,
      triggeredStun: false,
    };
  }

  if (params.gearsExposed && params.isGearWeakspotHit) {
    const critDmg = Math.round(safeDmg * CATHERINE_GEAR_CRIT_MUL);
    const threshold = Math.max(80, Math.round(params.maxHp * CATHERINE_GEAR_STUN_THRESHOLD_RATIO));
    const nextAccum = params.gearDamageAccum + critDmg;
    if (params.stunCd <= 0 && nextAccum >= threshold) {
      return {
        finalDamage: critDmg,
        isGearCrit: true,
        isShieldedBodyHit: false,
        nextGearDamageAccum: 0,
        triggeredStun: true,
      };
    }
    return {
      finalDamage: critDmg,
      isGearCrit: true,
      isShieldedBodyHit: false,
      nextGearDamageAccum: nextAccum,
      triggeredStun: false,
    };
  }

  // Phase 1 rotating gear shield partially dampens non-weakspot body hits
  if (params.phase === "phase1" && !params.gearsExposed) {
    return {
      finalDamage: Math.max(1, Math.round(safeDmg * CATHERINE_GEAR_SHIELD_DMG_MUL)),
      isGearCrit: false,
      isShieldedBodyHit: true,
      nextGearDamageAccum: params.gearDamageAccum,
      triggeredStun: false,
    };
  }

  return {
    finalDamage: Math.round(safeDmg),
    isGearCrit: false,
    isShieldedBodyHit: false,
    nextGearDamageAccum: params.gearDamageAccum,
    triggeredStun: false,
  };
}

/**
 * Signature Mission 7 Flannel Stealth Counterplay ("PRAČKA V OZUBENÍ!" / Whirlpool Gear Jam):
 * True when Catherine is charging or winding up her Crinoline Buzzsaw Lunge and can be
 * jammed by a Washing Machine Decoy or Article 5 Ambush blast.
 */
export function canTriggerCatherineDecoyJam(
  activeAttack: CatherineAttackKind | null | undefined,
  sawLeft: number,
  stunT: number,
  stunCd: number,
): boolean {
  if (stunT > 0 || stunCd > 0) return false;
  return sawLeft > 0 || activeAttack === "crinoline_saw_rush";
}

/**
 * Checks whether an Article 5 Ambush blast extinguishes a Nové Rusko burning tread patch.
 */
export function isTreadFireClearedByAmbush(
  fireX: number,
  fireY: number,
  fireRadius: number,
  blastX: number,
  blastY: number,
  blastRadius: number,
): boolean {
  return Math.hypot(fireX - blastX, fireY - blastY) <= blastRadius + fireRadius * 0.85;
}

/**
 * Computes whether Royal Fan fires a crisp staggered follow-up wave in Phase 2 & 3
 * with shifted dodge gaps for rhythmic bullet-heaven weaving.
 */
export function hasRoyalFanSecondWave(phase: CatherinePhase): boolean {
  return phase === "phase2" || phase === "phase3";
}
