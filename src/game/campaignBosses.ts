import { getLocale, interpolate, pick, type Locale } from "./i18n";
import {
  GENERAL_BAR_TAGS,
  GENERAL_COPY,
  PRIGOZHIN_COPY,
  S400_BAR_TAGS,
  S400_COPY,
} from "./i18n/bosses";

// Pure, deterministic boss logic for Campaign Operations M1 (3 Target Generals),
// M2 (3 Escalating Inflatable S-400 Batteries), and M3 (Big Zombie Prigozhin Clone 2-Phase).
// Decoupled from Phaser/DOM so all state transitions, telegraphs, and Flannel Stealth /
// Article 5 Ambush counterplay hooks are unit-tested and allocation-free.

// ============================================================================
// OPERATION 01: DECAPITATION STRIKE — 3 DISTINCT TARGET GENERALS
// ============================================================================

export type GeneralTargetIndex = 1 | 2 | 3;
export type TargetGeneralIndex = GeneralTargetIndex;

export type GeneralAttackKind =
  | "red_tape_grid" // General #1: Maj. Gen. Blyatov — 3 staggered mortar danger rings
  | "parade_sidearm_fan" // General #2: Lt. Gen. Kopemax — wide sidearm fan + Cope-Cage escort summon
  | "looter_sprint_charge"; // General #3: Col. Gen. Washingov — telegraphed appliance-looter bull rush

export type GeneralStaggerKind = "none" | "parade_disgrace" | "laundry_day_ko";

export interface RedTapeMortarZone {
  x: number;
  y: number;
  radius: number;
  dx?: number;
  dy?: number;
  delaySec?: number;
  radiusPx?: number;
}

export interface GeneralArchetypeSpec {
  targetIndex: GeneralTargetIndex;
  codeName: string;
  callsign: string;
  titleTag: string;
  subtitle: string;
  bossBarTitle: string; // Strictly <= 38 chars for Press Start 2P
  primaryAttack: GeneralAttackKind;
  specialKind: GeneralAttackKind;
  windupDurationSec: number;
  cooldownSec: number;
  specialCooldownSec: number;
  baseSpeed: number;
  signatureQuote: string;
  summonEscortCount: number;
  chasesDecoy: boolean;
}

export const GENERAL_ARCHETYPES: Record<GeneralTargetIndex, GeneralArchetypeSpec> = {
  1: {
    targetIndex: 1,
    codeName: "MAJ. GEN. BLYATOV",
    callsign: "MAJ. GEN. BLYATOV",
    titleTag: "ARTILLERY BUROKRAT",
    subtitle: "ARTILLERY BUROKRAT",
    bossBarTitle: "GEN. BLYATOV [1/3] · BUROKRAT",
    primaryAttack: "red_tape_grid",
    specialKind: "red_tape_grid",
    windupDurationSec: 0.85,
    cooldownSec: 4.2,
    specialCooldownSec: 4.2,
    baseSpeed: 54,
    signatureQuote: "STAMP FORM 27-B FOR MORTAR GRID!",
    summonEscortCount: 0,
    chasesDecoy: false,
  },
  2: {
    targetIndex: 2,
    codeName: "LT. GEN. KOPEMAX",
    callsign: "LT. GEN. KOPEMAX",
    titleTag: "COPE-ARMOR COMMANDER",
    subtitle: "COPE-ARMOR COMMANDER",
    bossBarTitle: "GEN. KOPEMAX [2/3] · COPE-CAGE",
    primaryAttack: "parade_sidearm_fan",
    specialKind: "parade_sidearm_fan",
    windupDurationSec: 0.75,
    cooldownSec: 3.8,
    specialCooldownSec: 3.8,
    baseSpeed: 56,
    signatureQuote: "DEPLOY COPE-CAGE ESCORT WALL!",
    summonEscortCount: 2,
    chasesDecoy: false,
  },
  3: {
    targetIndex: 3,
    codeName: "COL. GEN. WASHINGOV",
    callsign: "COL. GEN. WASHINGOV",
    titleTag: "APPLIANCE KLEPTOCRAT",
    subtitle: "APPLIANCE KLEPTOCRAT",
    bossBarTitle: "GEN. WASHINGOV [3/3] · LOOTER",
    primaryAttack: "looter_sprint_charge",
    specialKind: "looter_sprint_charge",
    windupDurationSec: 0.7,
    cooldownSec: 3.5,
    specialCooldownSec: 3.5,
    baseSpeed: 62,
    signatureQuote: "IS THAT A SAMSUNG SPIN-CYCLE?!",
    summonEscortCount: 0,
    chasesDecoy: true,
  },
};

export const GENERAL_PARADE_DISGRACE_SEC = 2.2;
export const GENERAL_AMBUSH_STAGGER_SEC = GENERAL_PARADE_DISGRACE_SEC;
export const GENERAL_PARADE_DISGRACE_VULN_MULT = 1.5; // +50% damage taken
export const GENERAL_AURA_SUPPRESS_SEC = 2.5;
export const GENERAL_STAGGER_COOLDOWN_SEC = 4.0;
export const GENERAL_T3_CHARGE_DURATION_SEC = 0.85;
export const GENERAL_T3_CHARGE_SPEED = 240;

export const GENERAL_LAUNDRY_KO_SEC = 2.8;
export const GENERAL_DECOY_KO_STAGGER_SEC = GENERAL_LAUNDRY_KO_SEC;
export const GENERAL_LAUNDRY_KO_VULN_MULT = 1.6; // +60% damage taken
export const GENERAL_LAUNDRY_KO_BATTERY_REFUND = 0.4;
export const GENERAL_DECOY_KO_BATTERY_REFUND = GENERAL_LAUNDRY_KO_BATTERY_REFUND;

export const GENERAL_QUOTES_BY_TARGET: Record<GeneralTargetIndex, readonly string[]> = {
  1: [
    "STAMP FORM 27-B FOR MORTAR GRID!",
    "BUREAUCRATIC BARRAGE APPROVED!",
    "FIVE-YEAR PLAN DEMANDS MORE SHELLS!",
  ],
  2: [
    "DEPLOY COPE-CAGE ESCORT WALL!",
    "MY PARADE MEDALS ARE BULLETPROOF!",
    "HOLD THE LINE FOR MY DACHA FUND!",
  ],
  3: [
    "IS THAT A SAMSUNG SPIN-CYCLE?!",
    "DIBS ON THAT WASHING MACHINE!",
    "LOAD THE APPLIANCE INTO MY UAZ!",
  ],
};

export function clampGeneralTargetIndex(idx?: number): GeneralTargetIndex {
  if (idx === 2) return 2;
  if (idx === 3) return 3;
  return 1;
}

export function getGeneralArchetype(
  idx?: number,
  locale: Locale = getLocale(),
): GeneralArchetypeSpec {
  const safeIdx = clampGeneralTargetIndex(idx);
  const base = GENERAL_ARCHETYPES[safeIdx];
  const copy = pick(GENERAL_COPY[safeIdx], locale);
  return {
    ...base,
    codeName: copy.codeName,
    callsign: copy.codeName,
    titleTag: copy.titleTag,
    subtitle: copy.titleTag,
    bossBarTitle: copy.bossBarTitle,
    signatureQuote: copy.signatureQuote,
  };
}

export const getGeneralArchetypeSpec = getGeneralArchetype;

export function getGeneralQuotes(
  idx: GeneralTargetIndex,
  locale: Locale = getLocale(),
): readonly string[] {
  return pick(GENERAL_COPY[idx], locale).quotes;
}

export function formatGeneralBossTitle(
  idx: number | undefined,
  staggerKindOrFlag: GeneralStaggerKind | boolean = "none",
  staggerKindArg: GeneralStaggerKind = "parade_disgrace",
  locale: Locale = getLocale(),
): string {
  const spec = getGeneralArchetype(idx, locale);
  const staggerKind: GeneralStaggerKind =
    typeof staggerKindOrFlag === "boolean"
      ? staggerKindOrFlag
        ? staggerKindArg
        : "none"
      : staggerKindOrFlag;
  if (staggerKind === "laundry_day_ko") {
    return interpolate(pick(GENERAL_BAR_TAGS.laundryKo, locale), { idx: spec.targetIndex });
  }
  if (staggerKind === "parade_disgrace") {
    return interpolate(pick(GENERAL_BAR_TAGS.paradeDisgrace, locale), { idx: spec.targetIndex });
  }
  return spec.bossBarTitle;
}

export interface GeneralAmbushDisgraceCheck {
  isMissionTarget: boolean;
  staggerTimerSec: number;
  distancePx: number;
  ambushRadiusPx: number;
}

/**
 * Returns true if an Article 5 Ambush blast catches a Target General (or Field General)
 * inside its radius and triggers `PARADE DISGRACE!` (2.2s stagger + 1.5x damage + 2.5s aura suppression).
 */
export function canTriggerGeneralAmbushDisgrace(
  optsOrAlreadyStaggered: GeneralAmbushDisgraceCheck | boolean,
  onCooldown = false,
  inRange = true,
): boolean {
  if (typeof optsOrAlreadyStaggered === "object" && optsOrAlreadyStaggered !== null) {
    if (optsOrAlreadyStaggered.staggerTimerSec > 0) return false;
    return optsOrAlreadyStaggered.distancePx <= optsOrAlreadyStaggered.ambushRadiusPx;
  }
  if (optsOrAlreadyStaggered || onCooldown) return false;
  return inRange;
}

export interface WashingovDecoyKoCheck {
  targetIndex: GeneralTargetIndex;
  isCharging: boolean;
  staggerTimerSec: number;
  distanceToDecoyPx: number;
  impactRadiusPx?: number;
}

/**
 * Col. Gen. Washingov (Target #3) charges the Washing Machine Decoy on sight;
 * colliding with the appliance triggers `LAUNDRY DAY KO!` (2.8s stun + 1.6x damage + 40% battery refund).
 */
export function canTriggerWashingovDecoyKo(opts: WashingovDecoyKoCheck): boolean {
  if (opts.targetIndex !== 3) return false;
  if (!opts.isCharging || opts.staggerTimerSec > 0) return false;
  const hitRadius = opts.impactRadiusPx ?? 72;
  return opts.distanceToDecoyPx <= hitRadius;
}

export function getGeneralDamageTakenMultiplier(
  staggerKind: GeneralStaggerKind | null | undefined,
): number {
  if (staggerKind === "laundry_day_ko") return GENERAL_LAUNDRY_KO_VULN_MULT;
  if (staggerKind === "parade_disgrace") return GENERAL_PARADE_DISGRACE_VULN_MULT;
  return 1.0;
}

export interface MortarGridRingOffset extends RedTapeMortarZone {
  dx: number;
  dy: number;
  delaySec: number;
  radiusPx: number;
}

/**
 * Computes 3 staggered Red-Tape Mortar Grid target rings around the player's vector.
 * Supports either `(aimAngleRad, spreadDistPx?)` or `(centerX, centerY, aimAngleRad)`.
 */
export function computeRedTapeMortarGrid(
  arg1: number,
  arg2 = 115,
  arg3?: number,
): readonly [MortarGridRingOffset, MortarGridRingOffset, MortarGridRingOffset] {
  const hasCenter = arg3 !== undefined;
  const cx = hasCenter ? arg1 : 0;
  const cy = hasCenter ? arg2 : 0;
  const aimAngleRad = hasCenter ? arg3! : arg1;
  const spreadDistPx = hasCenter ? 115 : arg2;

  const cos = Math.cos(aimAngleRad);
  const sin = Math.sin(aimAngleRad);
  const perpX = -sin;
  const perpY = cos;
  const dx0 = cos * (spreadDistPx * 0.45);
  const dy0 = sin * (spreadDistPx * 0.45);
  const dx1 = cos * spreadDistPx + perpX * 64;
  const dy1 = sin * spreadDistPx + perpY * 64;
  const dx2 = cos * spreadDistPx - perpX * 64;
  const dy2 = sin * spreadDistPx - perpY * 64;
  return [
    {
      x: cx + dx0,
      y: cy + dy0,
      radius: 66,
      dx: dx0,
      dy: dy0,
      delaySec: 0.75,
      radiusPx: 66,
    },
    {
      x: cx + dx1,
      y: cy + dy1,
      radius: 68,
      dx: dx1,
      dy: dy1,
      delaySec: 0.95,
      radiusPx: 68,
    },
    {
      x: cx + dx2,
      y: cy + dy2,
      radius: 68,
      dx: dx2,
      dy: dy2,
      delaySec: 1.15,
      radiusPx: 68,
    },
  ];
}

// ============================================================================
// OPERATION 02: BALLOON BUSTER — 3 ESCALATING INFLATABLE S-400 BATTERIES
// ============================================================================

export type S400VariantIndex = 1 | 2 | 3;

export type S400StaggerKind = "none" | "air_leak_puncture" | "blower_hose_severed";

export interface S400BlowerNode {
  id: number;
  bossId?: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  active: boolean;
}

export interface S400VariantSpec {
  variantIndex: S400VariantIndex;
  codeName: string;
  name: string;
  bossBarTitle: string; // Strictly <= 38 chars
  hpMultiplier: number;
  moveSpeed: number;
  hasRadarSweepCone: boolean;
  radarSweepSpeedRad: number;
  hasBlowerSubTargets: boolean;
  blowerCount: number;
  blowerHealFractionPerSec: number;
  dropsRubberPopMines: boolean;
  dropsPopMines: boolean;
  rocketFanCount: number;
  samCount: number;
  salvoMissiles: number;
  salvoCooldownSec: number;
}

export const S400_VARIANTS: Record<S400VariantIndex, S400VariantSpec> = {
  1: {
    variantIndex: 1,
    codeName: "INFLATABLE S-400 #1",
    name: "INFLATABLE S-400 #1",
    bossBarTitle: "S-400 DECOY [1/3] · RADAR LOCK",
    hpMultiplier: 1.0,
    moveSpeed: 30,
    hasRadarSweepCone: true,
    radarSweepSpeedRad: 0.85,
    hasBlowerSubTargets: false,
    blowerCount: 0,
    blowerHealFractionPerSec: 0,
    dropsRubberPopMines: false,
    dropsPopMines: false,
    rocketFanCount: 3,
    samCount: 3,
    salvoMissiles: 3,
    salvoCooldownSec: 2.2,
  },
  2: {
    variantIndex: 2,
    codeName: "INFLATABLE S-400 #2",
    name: "INFLATABLE S-400 #2",
    bossBarTitle: "S-400 DECOY [2/3] · TWIN BLOWERS",
    hpMultiplier: 1.25,
    moveSpeed: 32,
    hasRadarSweepCone: true,
    radarSweepSpeedRad: 1.05,
    hasBlowerSubTargets: true,
    blowerCount: 2,
    blowerHealFractionPerSec: 0.025, // +2.5% max HP/sec while blowers remain linked
    dropsRubberPopMines: false,
    dropsPopMines: false,
    rocketFanCount: 4,
    samCount: 4,
    salvoMissiles: 4,
    salvoCooldownSec: 1.95,
  },
  3: {
    variantIndex: 3,
    codeName: "TSAR-BALLOON S-400 #3",
    name: "TSAR-BALLOON S-400 #3",
    bossBarTitle: "TSAR-BALLOON [3/3] · OVERINFLATED",
    hpMultiplier: 1.5,
    moveSpeed: 34,
    hasRadarSweepCone: true,
    radarSweepSpeedRad: 1.25,
    hasBlowerSubTargets: true,
    blowerCount: 2,
    blowerHealFractionPerSec: 0.025,
    dropsRubberPopMines: true,
    dropsPopMines: true,
    rocketFanCount: 5,
    samCount: 5,
    salvoMissiles: 5,
    salvoCooldownSec: 1.75,
  },
};

export const S400_PUNCTURE_STAGGER_SEC = 2.4;
export const S400_PUNCTURE_VULN_MULT = 1.35;
export const S400_PUNCTURE_BATTERY_REFUND = 0.35;

export const S400_BLOWER_SEVER_VULN_SEC = 4.0;
export const S400_BLOWER_HOSE_VULN_SEC = S400_BLOWER_SEVER_VULN_SEC;
export const S400_BLOWER_SEVER_VULN_MULT = 1.45; // +45% weakpoint window when blower hoses sever
export const S400_RADAR_CONE_RANGE = 420;
export const S400_RADAR_CONE_HALF_ARC_RAD = 0.42;

export function clampS400VariantIndex(idx?: number): S400VariantIndex {
  if (idx === 2) return 2;
  if (idx === 3) return 3;
  return 1;
}

export function getS400VariantSpec(
  idx?: number,
  locale: Locale = getLocale(),
): S400VariantSpec {
  const safeIdx = clampS400VariantIndex(idx);
  const base = S400_VARIANTS[safeIdx];
  const copy = pick(S400_COPY[safeIdx], locale);
  return {
    ...base,
    codeName: copy.name,
    name: copy.name,
    bossBarTitle: copy.bossBarTitle,
  };
}

export function formatS400BossTitle(
  idx: number | undefined,
  staggerKindOrFlag: S400StaggerKind | boolean = "none",
  activeBlowersOrHoseSevered: number | boolean = 0,
  locale: Locale = getLocale(),
): string {
  const spec = getS400VariantSpec(idx, locale);
  let staggerKind: S400StaggerKind = "none";
  let activeBlowers = 0;

  if (typeof staggerKindOrFlag === "boolean") {
    const hoseSevered = Boolean(activeBlowersOrHoseSevered);
    if (hoseSevered) staggerKind = "blower_hose_severed";
    else if (staggerKindOrFlag) staggerKind = "air_leak_puncture";
  } else {
    staggerKind = staggerKindOrFlag;
    activeBlowers = typeof activeBlowersOrHoseSevered === "number" ? activeBlowersOrHoseSevered : 0;
  }

  if (staggerKind === "air_leak_puncture") {
    return interpolate(pick(S400_BAR_TAGS.leak, locale), { idx: spec.variantIndex });
  }
  if (staggerKind === "blower_hose_severed") {
    return interpolate(pick(S400_BAR_TAGS.hoseSevered, locale), { idx: spec.variantIndex });
  }
  if (activeBlowers > 0) {
    return interpolate(pick(S400_BAR_TAGS.blowers, locale), {
      idx: spec.variantIndex,
      count: activeBlowers,
    });
  }
  return spec.bossBarTitle;
}

export interface S400RadarLockCheck {
  bossX: number;
  bossY: number;
  targetX: number;
  targetY: number;
  radarAngleRad: number;
  coneHalfAngleRad?: number;
  maxRangePx?: number;
  isPlayerStealthed: boolean;
  hasActiveDecoy: boolean;
}

/**
 * Evaluates whether the S-400's sweeping cyan Radar Lock Cone has acquired the player.
 * Activating Flannel Stealth or deploying a Washing Machine Decoy immediately breaks radar lock.
 */
export function isTargetInsideS400RadarCone(
  optsOrBossX: S400RadarLockCheck | number,
  bossY = 0,
  radarAngleRad = 0,
  targetX = 0,
  targetY = 0,
  maxRangePx = S400_RADAR_CONE_RANGE,
  coneHalfAngleRad = S400_RADAR_CONE_HALF_ARC_RAD,
  isPlayerStealthed = false,
  hasActiveDecoy = false,
): boolean {
  const opts: S400RadarLockCheck =
    typeof optsOrBossX === "object"
      ? optsOrBossX
      : {
          bossX: optsOrBossX,
          bossY,
          radarAngleRad,
          targetX,
          targetY,
          maxRangePx,
          coneHalfAngleRad,
          isPlayerStealthed,
          hasActiveDecoy,
        };

  if (opts.isPlayerStealthed || opts.hasActiveDecoy) return false;
  const dx = opts.targetX - opts.bossX;
  const dy = opts.targetY - opts.bossY;
  const distSq = dx * dx + dy * dy;
  const maxRange = opts.maxRangePx ?? S400_RADAR_CONE_RANGE;
  if (distSq > maxRange * maxRange || distSq < 1) return false;

  const angleToTarget = Math.atan2(dy, dx);
  let diff = angleToTarget - opts.radarAngleRad;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;

  const halfCone = opts.coneHalfAngleRad ?? S400_RADAR_CONE_HALF_ARC_RAD;
  return Math.abs(diff) <= halfCone;
}

export function computeS400BlowerHealAmount(
  maxHpOrCurHp: number,
  activeBlowersOrMaxHp: number,
  dtSecOrActiveBlowers: number,
  staggerTimerOrDtSec = 0,
): number {
  // Distinguish 4-arg test signature (maxHp, activeBlowers, dtSec, staggerTimerSec)
  // vs EnemySystem call (curHp, maxHp, activeBlowers, dtSec):
  const isCurAndMaxSignature = activeBlowersOrMaxHp > 10;
  const maxHp = isCurAndMaxSignature ? activeBlowersOrMaxHp : maxHpOrCurHp;
  const activeBlowers = isCurAndMaxSignature ? dtSecOrActiveBlowers : activeBlowersOrMaxHp;
  const dtSec = isCurAndMaxSignature ? staggerTimerOrDtSec : dtSecOrActiveBlowers;
  const staggerTimerSec = isCurAndMaxSignature ? 0 : staggerTimerOrDtSec;

  if (activeBlowers <= 0 || staggerTimerSec > 0 || dtSec <= 0) return 0;
  const perBlowerRate = 0.0125; // 2 blowers = 2.5% maxHp/sec
  return maxHp * (perBlowerRate * activeBlowers) * dtSec;
}

export function getS400DamageTakenMultiplier(
  staggerTimerOrKind: number | S400StaggerKind | null,
  blowerSeverVulnOrFlag: number | boolean = 0,
): number {
  let mult = 1.0;
  const isStaggered =
    typeof staggerTimerOrKind === "number"
      ? staggerTimerOrKind > 0
      : Boolean(staggerTimerOrKind && staggerTimerOrKind !== "none");
  const isHoseSevered =
    typeof blowerSeverVulnOrFlag === "number"
      ? blowerSeverVulnOrFlag > 0
      : Boolean(blowerSeverVulnOrFlag);
  if (isStaggered) mult = Math.max(mult, S400_PUNCTURE_VULN_MULT);
  if (isHoseSevered) mult = Math.max(mult, S400_BLOWER_SEVER_VULN_MULT);
  return mult;
}

// ============================================================================
// OPERATION 03: ZOMBIE WARLORD — BIG ZOMBIE PRIGOZHIN CLONE 2-PHASE OVERHAUL
// ============================================================================

export type PrigozhinPhase = 1 | 2;
export type PrigozhinStaggerKind = "none" | "hammer_jammed" | null;

export type PrigozhinAttackKind =
  | "sledgehammer_slam" // Heavy ground shockwave + red ring telegraph (jammable!)
  | "ammo_crate_volley" // Hurls 2-3 Stolen Shell Crates that act as destructible cover/hazards
  | "wagner_shock_summon" // Summons zombie conscript/riot squad rush
  | "leap_slam" // Phase 2: high-arcing leap slam onto target reticle (jammable!)
  | "mutiny_mortar_barrage"; // Phase 2: 4-ring mutiny artillery line

export const PRIGOZHIN_PHASE2_HP_THRESHOLD = 0.55;
export const PRIGOZHIN_HAMMER_JAM_STAGGER_SEC = 2.6;
export const PRIGOZHIN_HAMMER_JAM_DURATION_SEC = PRIGOZHIN_HAMMER_JAM_STAGGER_SEC;
export const PRIGOZHIN_HAMMER_JAM_COOLDOWN_SEC = 4.0;
export const PRIGOZHIN_HAMMER_JAM_VULN_MULT = 1.55; // +55% damage taken during hammer jam
export const PRIGOZHIN_HAMMER_JAM_BATTERY_REFUND = 0.4;
export const PRIGOZHIN_LEAP_SLAM_WINDUP_SEC = 0.9;
export const PRIGOZHIN_LEAP_SLAM_RADIUS = 175;

export const PRIGOZHIN_QUOTES_PHASE1: readonly string[] = [
  "SHOIGU! GERASIMOV! WHERE IS THE AMMO?!",
  "WE ARE MARCHING ALL THE WAY TO MOSCOW!",
  "70% OF OUR SHELLS ARE MISSING!",
  "HOT DOG CART CONVOY, ADVANCE!",
  "WHO STOLE MY TACTICAL SLEDGEHAMMER?!",
];

export const PRIGOZHIN_QUOTES_PHASE2: readonly string[] = [
  "MARCH OF JUSTICE OVERDRIVE! NO BRAKES!",
  "SHOIGUUUU! GIVE ME MY SHELL CRATES!",
  "ROSTOV HQ IS OURS! LEAP SLAM!",
  "MY CATERING CONTRACT IS TERMINATED!",
];

export function getPrigozhinAttackQuote(
  attack: PrigozhinAttackKind | "none",
  phase: PrigozhinPhase = 1,
  seed = 0,
  locale: Locale = getLocale(),
): string {
  const list = pick(
    phase === 2 ? PRIGOZHIN_COPY.phase2Quotes : PRIGOZHIN_COPY.phase1Quotes,
    locale,
  );
  const idx = Math.abs(seed + (attack === "leap_slam" ? 2 : 0)) % list.length;
  return list[idx]!;
}

export function getPrigozhinPhase(hpFraction: number): PrigozhinPhase {
  return hpFraction <= PRIGOZHIN_PHASE2_HP_THRESHOLD ? 2 : 1;
}

export function formatPrigozhinBossTitle(
  phase: PrigozhinPhase,
  isHammerJammed = false,
  locale: Locale = getLocale(),
): string {
  if (isHammerJammed) {
    return pick(PRIGOZHIN_COPY.barJammed, locale);
  }
  if (phase === 2) {
    return pick(PRIGOZHIN_COPY.barP2, locale);
  }
  return pick(PRIGOZHIN_COPY.barP1, locale);
}

export interface PrigozhinAttackSelectionInput {
  phase: PrigozhinPhase;
  attackIndex: number;
  lastAttack: PrigozhinAttackKind | "none";
  activeShellCrates: number;
}

/**
 * Deterministic attack selector for Big Zombie Prigozhin Clone.
 * Attack 0 is guaranteed `sledgehammer_slam` so players immediately see the signature
 * red ring telegraph and can bait the `SHOI-GUUU! HAMMER JAMMED!` counterplay.
 */
export function selectNextPrigozhinAttack(
  inputOrIdx: PrigozhinAttackSelectionInput | number,
  lastAttackArg: PrigozhinAttackKind | "none" | null = "none",
  phaseArg: PrigozhinPhase = 1,
  _distOrCrates = 0,
): PrigozhinAttackKind {
  const input: PrigozhinAttackSelectionInput =
    typeof inputOrIdx === "object"
      ? inputOrIdx
      : {
          attackIndex: inputOrIdx,
          lastAttack: lastAttackArg ?? "none",
          phase: phaseArg,
          activeShellCrates: 0,
        };

  if (input.attackIndex === 0) {
    return "sledgehammer_slam";
  }

  const p1Cycle: readonly PrigozhinAttackKind[] = [
    "sledgehammer_slam",
    "ammo_crate_volley",
    "wagner_shock_summon",
  ];

  const p2Cycle: readonly PrigozhinAttackKind[] = [
    "leap_slam",
    "mutiny_mortar_barrage",
    "sledgehammer_slam",
    "ammo_crate_volley",
    "wagner_shock_summon",
  ];

  const cycle = input.phase === 2 ? p2Cycle : p1Cycle;
  let candidate = cycle[input.attackIndex % cycle.length]!;

  // Cap active shell crates at 4 so arena stays uncluttered
  if (candidate === "ammo_crate_volley" && input.activeShellCrates >= 4) {
    candidate = input.phase === 2 ? "leap_slam" : "sledgehammer_slam";
  }

  if (candidate === input.lastAttack) {
    candidate = cycle[(input.attackIndex + 1) % cycle.length]!;
  }

  return candidate;
}

export function getPrigozhinAttackWindupSec(
  attack: PrigozhinAttackKind,
  phase: PrigozhinPhase,
): number {
  const speedScale = phase === 2 ? 0.85 : 1.0;
  switch (attack) {
    case "sledgehammer_slam":
      return 0.85 * speedScale;
    case "leap_slam":
      return 0.95 * speedScale;
    case "ammo_crate_volley":
      return 0.7 * speedScale;
    case "mutiny_mortar_barrage":
      return 0.8 * speedScale;
    case "wagner_shock_summon":
      return 0.65 * speedScale;
  }
}

export function getPrigozhinAttackCooldownSec(phase: PrigozhinPhase): number {
  return phase === 2 ? 2.75 : 3.6;
}

export interface PrigozhinHammerJamCheck {
  activeAttack: PrigozhinAttackKind | "none";
  staggerTimerSec: number;
  hitWashingMachineDecoy: boolean;
  caughtInArticle5Ambush: boolean;
}

/**
 * Returns true if Prigozhin's `sledgehammer_slam` or `leap_slam` impacts an active
 * Washing Machine Decoy or is interrupted mid-windup by an Article 5 Ambush blast,
 * lodging his sledgehammer in the steel drum (`SHOI-GUUU! HAMMER JAMMED!`).
 */
export function canTriggerPrigozhinHammerJam(
  optsOrAttack: PrigozhinHammerJamCheck | PrigozhinAttackKind | "none" | null,
  alreadyStaggered = false,
  onCooldown = false,
): boolean {
  if (typeof optsOrAttack === "object" && optsOrAttack !== null) {
    if (optsOrAttack.staggerTimerSec > 0) return false;
    const isJammableAttack =
      optsOrAttack.activeAttack === "sledgehammer_slam" ||
      optsOrAttack.activeAttack === "leap_slam";
    if (!isJammableAttack) return false;
    return optsOrAttack.hitWashingMachineDecoy || optsOrAttack.caughtInArticle5Ambush;
  }
  if (alreadyStaggered || onCooldown || !optsOrAttack) return false;
  return optsOrAttack === "sledgehammer_slam" || optsOrAttack === "leap_slam";
}

export function getPrigozhinDamageTakenMultiplier(
  staggerTimerOrKind: number | PrigozhinStaggerKind,
): number {
  if (typeof staggerTimerOrKind === "number") {
    return staggerTimerOrKind > 0 ? PRIGOZHIN_HAMMER_JAM_VULN_MULT : 1.0;
  }
  return staggerTimerOrKind && staggerTimerOrKind !== "none" ? PRIGOZHIN_HAMMER_JAM_VULN_MULT : 1.0;
}
