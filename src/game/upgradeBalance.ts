import type { WeaponId } from "./types";

export const ARTICLE5_MAX_STACKS = 8;

export const OPTICS_CRIT_CHANCE_PER_RANK = 0.05;
export const OPTICS_CRIT_DMG_PER_RANK = 0.1;
export const LOGISTICS_RATE_PER_RANK = 0.07;
export const LUMBERJACK_HP_RATIO_PER_RANK = 0.25;
export const LUMBERJACK_DR_PER_RANK = 0.05;
export const PILSNER_BATTERY_PER_RANK = 1.0;
export const PILSNER_RECHARGE_RATIO_PER_RANK = 0.2;
export const PILSNER_KILL_REFUND_RATIO_PER_RANK = 0.25;

export const VET_MUNITIONS_DMG_PER_PICK = 0.06;
export const VET_LOADER_RATE_PER_PICK = 0.05;
export const VET_LOADER_MAX_PICKS = 10;
export const VET_VEST_HP_GAIN = 18;
export const VET_RATIONS_HEAL_RATIO = 0.4;
export const VET_RATIONS_RAGE_SEC = 4.0;

export interface NafoBrickProfile {
  rank: number;
  intervalSec: number;
  damage: number;
  pierce: number;
  aoe: number;
}

const NAFO_BRICK_PROFILES: readonly NafoBrickProfile[] = [
  { rank: 1, intervalSec: 1.05, damage: 18, pierce: 1, aoe: 0 },
  { rank: 2, intervalSec: 0.86, damage: 27, pierce: 1, aoe: 22 },
  { rank: 3, intervalSec: 0.73, damage: 36, pierce: 2, aoe: 34 },
  { rank: 4, intervalSec: 0.63, damage: 45, pierce: 2, aoe: 44 },
  { rank: 5, intervalSec: 0.56, damage: 54, pierce: 3, aoe: 56 },
];

export function getNafoBrickProfile(rank: number): NafoBrickProfile {
  const idx = Math.max(0, Math.min(4, Math.floor(rank) - 1));
  return NAFO_BRICK_PROFILES[idx]!;
}

export interface GhostRankBalance {
  rank: number;
  cooldownSec: number;
  jetCount: 1 | 2 | 3;
  bossDamageRatio: number;
  contrailDpsBase: number;
  safetyGraceSec: number;
  moraleMaxBonus: number;
}

export const GHOST_RANK_PROFILES: readonly GhostRankBalance[] = [
  // Rank 0 = Winged Trident floor pickup without passive equipped
  {
    rank: 0,
    cooldownSec: 56,
    jetCount: 1,
    bossDamageRatio: 0.14,
    contrailDpsBase: 26,
    safetyGraceSec: 0.8,
    moraleMaxBonus: 0.25,
  },
  {
    rank: 1,
    cooldownSec: 56,
    jetCount: 1,
    bossDamageRatio: 0.1,
    contrailDpsBase: 22,
    safetyGraceSec: 0.75,
    moraleMaxBonus: 0.2,
  },
  {
    rank: 2,
    cooldownSec: 50,
    jetCount: 1,
    bossDamageRatio: 0.13,
    contrailDpsBase: 28,
    safetyGraceSec: 0.85,
    moraleMaxBonus: 0.25,
  },
  {
    rank: 3,
    cooldownSec: 44,
    jetCount: 2,
    bossDamageRatio: 0.16,
    contrailDpsBase: 35,
    safetyGraceSec: 0.95,
    moraleMaxBonus: 0.3,
  },
  {
    rank: 4,
    cooldownSec: 39,
    jetCount: 2,
    bossDamageRatio: 0.19,
    contrailDpsBase: 42,
    safetyGraceSec: 1.08,
    moraleMaxBonus: 0.35,
  },
  {
    rank: 5,
    cooldownSec: 34,
    jetCount: 3,
    bossDamageRatio: 0.22,
    contrailDpsBase: 50,
    safetyGraceSec: 1.2,
    moraleMaxBonus: 0.4,
  },
];

type RankTuple<T> = readonly [T, T, T, T, T];

export const WEAPON_BALANCE = {
  bren: {
    interval: [0.24, 0.215, 0.194, 0.176, 0.162] as RankTuple<number>,
    damage: [15, 17, 19, 25, 28] as RankTuple<number>,
    followUpMul: [0, 0.3, 0.38, 0.45, 0.55] as RankTuple<number>,
    ambushL1FollowUpMul: 0.45,
    sidePairs: [0, 0, 1, 1, 2] as RankTuple<0 | 1 | 2>,
    sideMul: 0.68,
    pierce: [1, 2, 2, 3, 3] as RankTuple<number>,
    ambushPierce: 16,
    mkvTracerEvery: 3,
    mkvTracerMul: 1.45,
    mkvTracerAoe: 54,
    covertInterval: [0.9, 0.8, 0.72, 0.65, 0.58] as RankTuple<number>,
    covertMul: 2.0,
    covertPierce: [1, 1, 1, 2, 2] as RankTuple<number>,
  },
  artillery: {
    interval: [1.95, 1.74, 1.56, 1.4, 1.28] as RankTuple<number>,
    damage: [62, 88, 90, 118, 134] as RankTuple<number>,
    shells: [1, 1, 2, 2, 3] as RankTuple<1 | 2 | 3>,
    radius: [84, 92, 100, 108, 116] as RankTuple<number>,
    secondShellDmgMul: 0.55,
    secondShellRadiusMul: 0.92,
    thirdShellDmgMul: 0.7,
  },
  drone: {
    interval: [1.18, 1.06, 1.0, 0.92, 0.86] as RankTuple<number>,
    damage: [21, 28, 29, 39, 45] as RankTuple<number>,
    count: [2, 2, 3, 3, 4] as RankTuple<number>,
    aoe: [44, 50, 56, 64, 74] as RankTuple<number>,
    turboDmgMul: 1.35,
  },
  moto: {
    interval: [3.4, 3.0, 2.7, 2.45, 2.24] as RankTuple<number>,
    damage: [85, 115, 125, 155, 185] as RankTuple<number>,
    bikes: [1, 1, 2, 2, 3] as RankTuple<1 | 2 | 3>,
    pierce: 28,
    aoe: [40, 44, 46, 50, 54] as RankTuple<number>,
  },
  mlrs: {
    interval: [2.45, 2.2, 1.98, 1.8, 1.65] as RankTuple<number>,
    damage: [28, 34, 40, 47, 56] as RankTuple<number>,
    rockets: [6, 8, 10, 12, 15] as RankTuple<number>,
    pierce: 5,
    aoe: 44,
    mkvIgniteEvery: 3,
  },
  knife: {
    interval: [0.72, 0.65, 0.59, 0.54, 0.49] as RankTuple<number>,
    damage: [34, 38, 47, 54, 65] as RankTuple<number>,
    blades: [1, 2, 3, 4, 5] as RankTuple<number>,
    spreadRad: 0.11,
    pierce: [1, 1, 1, 2, 3] as RankTuple<number>,
    stealthMul: 1.85,
  },
  spy: {
    interval: [1.15, 1.04, 0.94, 0.85, 0.78] as RankTuple<number>,
    damage: [88, 120, 140, 175, 215] as RankTuple<number>,
    maxTargets: [1, 1, 2, 2, 3] as RankTuple<number>,
    range: [95, 103, 110, 118, 126] as RankTuple<number>,
    stealthMul: 2.5,
  },
  flagpole: {
    interval: [1.0, 0.9, 0.82, 0.74, 0.68] as RankTuple<number>,
    stabDamage: [58, 72, 86, 102, 125] as RankTuple<number>,
    swipeDamage: [46, 58, 70, 84, 102] as RankTuple<number>,
    whirlwindDamage: [66, 82, 98, 118, 150] as RankTuple<number>,
    reach: [155, 171, 187, 203, 219] as RankTuple<number>,
  },
} as const;

function clampRankIndex(rank: number): 0 | 1 | 2 | 3 | 4 {
  return Math.max(0, Math.min(4, Math.floor(rank) - 1)) as 0 | 1 | 2 | 3 | 4;
}

export function getBrenSpec(rank: number) {
  const i = clampRankIndex(rank);
  const b = WEAPON_BALANCE.bren;
  return {
    interval: b.interval[i],
    damage: b.damage[i],
    followUpMul: b.followUpMul[i],
    ambushL1FollowUpMul: b.ambushL1FollowUpMul,
    sidePairs: b.sidePairs[i],
    sideMul: b.sideMul,
    pierce: b.pierce[i],
    ambushPierce: b.ambushPierce,
    mkvTracerEvery: b.mkvTracerEvery,
    mkvTracerMul: b.mkvTracerMul,
    mkvTracerAoe: b.mkvTracerAoe,
    covertInterval: b.covertInterval[i],
    covertMul: b.covertMul,
    covertPierce: b.covertPierce[i],
  };
}

export function getArtillerySpec(rank: number) {
  const i = clampRankIndex(rank);
  const a = WEAPON_BALANCE.artillery;
  return {
    interval: a.interval[i],
    damage: a.damage[i],
    shells: a.shells[i],
    radius: a.radius[i],
    secondShellDmgMul: a.secondShellDmgMul,
    secondShellRadiusMul: a.secondShellRadiusMul,
    thirdShellDmgMul: a.thirdShellDmgMul,
  };
}

export function getDroneSpec(rank: number) {
  const i = clampRankIndex(rank);
  const d = WEAPON_BALANCE.drone;
  return {
    interval: d.interval[i],
    damage: d.damage[i],
    count: d.count[i],
    aoe: d.aoe[i],
    turboDmgMul: d.turboDmgMul,
  };
}

export function getMotoSpec(rank: number) {
  const i = clampRankIndex(rank);
  const m = WEAPON_BALANCE.moto;
  return {
    interval: m.interval[i],
    damage: m.damage[i],
    bikes: m.bikes[i],
    pierce: m.pierce,
    aoe: m.aoe[i],
  };
}

export function getMlrsSpec(rank: number) {
  const i = clampRankIndex(rank);
  const m = WEAPON_BALANCE.mlrs;
  return {
    interval: m.interval[i],
    damage: m.damage[i],
    rockets: m.rockets[i],
    pierce: m.pierce,
    aoe: m.aoe,
    mkvIgniteEvery: m.mkvIgniteEvery,
  };
}

export function getKnifeSpec(rank: number) {
  const i = clampRankIndex(rank);
  const k = WEAPON_BALANCE.knife;
  return {
    interval: k.interval[i],
    damage: k.damage[i],
    blades: k.blades[i],
    spreadRad: k.spreadRad,
    pierce: k.pierce[i],
    stealthMul: k.stealthMul,
  };
}

export function getSpySpec(rank: number) {
  const i = clampRankIndex(rank);
  const s = WEAPON_BALANCE.spy;
  return {
    interval: s.interval[i],
    damage: s.damage[i],
    maxTargets: s.maxTargets[i],
    range: s.range[i],
    stealthMul: s.stealthMul,
  };
}

export function getFlagpoleSpec(rank: number) {
  const i = clampRankIndex(rank);
  const f = WEAPON_BALANCE.flagpole;
  return {
    interval: f.interval[i],
    stabDamage: f.stabDamage[i],
    swipeDamage: f.swipeDamage[i],
    whirlwindDamage: f.whirlwindDamage[i],
    reach: f.reach[i],
  };
}

export interface WeaponBenchmarkMetrics {
  loudSingleTargetDps: number;
  loudCrowdDps: number;
  stealthSingleTargetDps: number;
  effectiveScore: number;
}

/**
 * Evaluates a weapon at a given rank across the 3 canonical combat benchmarks
 * (single-target skirmish/boss, 6-target swarm, and covert stealth uptime).
 */
export function evaluateWeaponRankMetrics(id: WeaponId, rank: number): WeaponBenchmarkMetrics {
  const r = Math.max(1, Math.min(5, Math.floor(rank)));
  let loudSingleTargetDps = 0;
  let loudCrowdDps = 0;
  let stealthSingleTargetDps = 0;

  if (id === "bren") {
    const s = getBrenSpec(r);
    const tracerBonus = r >= 5 ? (s.damage * (s.mkvTracerMul - 1)) / s.mkvTracerEvery : 0;
    const centerBurst = s.damage * (1 + s.followUpMul) + tracerBonus;
    loudSingleTargetDps = centerBurst / s.interval;
    const totalFanDmg =
      centerBurst * Math.min(4, 1 + (s.pierce - 1) * 0.65) +
      s.sidePairs * 2 * s.damage * s.sideMul * Math.min(3, 1 + (s.pierce - 1) * 0.5) +
      (r >= 5 ? (s.damage * s.mkvTracerMul * 3) / s.mkvTracerEvery : 0);
    loudCrowdDps = totalFanDmg / s.interval;
    stealthSingleTargetDps = (s.damage * s.covertMul) / s.covertInterval;
  } else if (id === "artillery") {
    const s = getArtillerySpec(r);
    const volleyMul =
      s.shells === 1
        ? 1
        : s.shells === 2
          ? 1 + s.secondShellDmgMul
          : 1 + s.secondShellDmgMul + s.thirdShellDmgMul;
    loudSingleTargetDps = (s.damage * volleyMul) / s.interval;
    loudCrowdDps = loudSingleTargetDps * 4.5;
  } else if (id === "drone") {
    const s = getDroneSpec(r);
    loudSingleTargetDps = (s.damage * s.count) / s.interval;
    loudCrowdDps = (s.damage * s.count * 3.0) / s.interval;
    stealthSingleTargetDps = loudSingleTargetDps;
  } else if (id === "moto") {
    const s = getMotoSpec(r);
    const stBikeFactor = s.bikes === 1 ? 1 : s.bikes === 2 ? 1.35 : 1.7;
    const crowdBikeFactor = s.bikes === 1 ? 1 : s.bikes === 2 ? 1.65 : 2.3;
    loudSingleTargetDps = (s.damage * stBikeFactor) / s.interval;
    loudCrowdDps = (s.damage * crowdBikeFactor * 5.0) / s.interval;
  } else if (id === "mlrs") {
    const s = getMlrsSpec(r);
    const stHits = Math.min(3.5, s.rockets * 0.25);
    loudSingleTargetDps = (s.damage * stHits) / s.interval;
    loudCrowdDps = (s.damage * Math.min(s.rockets, 10) * 2.2) / s.interval;
  } else if (id === "knife") {
    const s = getKnifeSpec(r);
    const stBlades = 1 + (s.blades - 1) * 0.35;
    loudSingleTargetDps = (s.damage * stBlades) / s.interval;
    loudCrowdDps = (s.damage * s.blades * Math.min(2.2, 1 + (s.pierce - 1) * 0.6)) / s.interval;
    stealthSingleTargetDps = loudSingleTargetDps * s.stealthMul;
  } else if (id === "spy") {
    const s = getSpySpec(r);
    loudSingleTargetDps = s.damage / s.interval;
    loudCrowdDps = (s.damage * s.maxTargets) / s.interval;
    stealthSingleTargetDps = loudSingleTargetDps * s.stealthMul;
  } else if (id === "flagpole") {
    const s = getFlagpoleSpec(r);
    const avgHit =
      r >= 5
        ? (s.stabDamage + s.swipeDamage + s.whirlwindDamage) / 3
        : (s.stabDamage + s.swipeDamage) / 2;
    loudSingleTargetDps = avgHit / s.interval;
    loudCrowdDps = (avgHit * 4.2) / s.interval;
  }

  const effectiveScore =
    loudSingleTargetDps * 0.5 + (loudCrowdDps / 3.5) * 0.5 + stealthSingleTargetDps * 0.12;

  return {
    loudSingleTargetDps,
    loudCrowdDps,
    stealthSingleTargetDps,
    effectiveScore,
  };
}
