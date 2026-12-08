import type { Kind } from "./types";
import { ARTICLE5_MAX_STACKS } from "./upgradeBalance";

export type TacticalPickupKind = "flannel_shirt" | "pickle_jar" | "tractor_keys" | "elysee_hotline";
export type JackpotPickupKind = "piggy_bank" | "bonk_squad" | "klid_megaphone";
export type ArenaPickupKind = TacticalPickupKind | JackpotPickupKind;

export const TACTICAL_PICKUP_KINDS: readonly TacticalPickupKind[] = [
  "flannel_shirt",
  "pickle_jar",
  "tractor_keys",
  "elysee_hotline",
] as const;

export const JACKPOT_PICKUP_KINDS: readonly JackpotPickupKind[] = [
  "piggy_bank",
  "bonk_squad",
  "klid_megaphone",
] as const;

export const ARENA_PICKUP_KINDS: readonly ArenaPickupKind[] = [
  ...TACTICAL_PICKUP_KINDS,
  ...JACKPOT_PICKUP_KINDS,
] as const;

export const FLANNEL_SHIRT_DISPLAY_H = 38;
export const PICKLE_JAR_DISPLAY_H = 34;
export const TRACTOR_KEYS_DISPLAY_H = 36;
export const ELYSEE_HOTLINE_DISPLAY_H = 38;
export const PIGGY_BANK_DISPLAY_H = 44;
export const BONK_SQUAD_DISPLAY_H = 44;
export const KLID_MEGAPHONE_DISPLAY_H = 44;
export const ALLIED_TRACTOR_DISPLAY_H = 124;

export const ARENA_PICKUP_LIFETIME_SEC = 30;
export const ARENA_PICKUP_MAX_ACTIVE = 2;
export const ARENA_PICKUP_DROP_COOLDOWN_SEC = 20;
export const ARENA_PICKUP_MAGNET_RADIUS = 128;
export const ARENA_PICKUP_COLLECT_RADIUS = 42;
export const ARENA_PICKUP_CRATE_CHANCE = 0.22;
export const ARENA_PICKUP_ELITE_CHANCE = 0.1;

export const JACKPOT_PICKUP_DROP_COOLDOWN_SEC = 48;
export const JACKPOT_PICKUP_MAX_ACTIVE = 1;
export const JACKPOT_PICKUP_CRATE_CHANCE = 0.06;
export const JACKPOT_PICKUP_ELITE_CHANCE = 0.035;
export const JACKPOT_PICKUP_FLAG_CHANCE = 0.25;

export const PIGGY_BARRAGE_DURATION_SEC = 6.0;
export const PIGGY_BARRAGE_SHELL_COUNT = 10;
export const PIGGY_SHELL_RADIUS = 130;
export const PIGGY_SHELL_DMG = 135;
export const PIGGY_MIN_PLAYER_CLEARANCE = 160;

export const BONK_SQUAD_DURATION_SEC = 7.5;
export const BONK_SQUAD_COUNT = 5;
export const BONK_SQUAD_DMG = 95;
export const BONK_SQUASH_SEC = 0.4;
export const BONK_BOSS_STAGGER_EXTEND_SEC = 1.0;

export const KLID_MEGAPHONE_DURATION_SEC = 7.0;
export const KLID_WAVE_INTERVAL_SEC = 1.5;
export const KLID_WAVE_RADIUS = 460;
export const KLID_SALUTE_STUN_SEC = 1.5;
export const KLID_FLAG_LIBERATION_BOOST = 0.18;

export interface EliteDifficultyModifiers {
  hostileHpMul: number;
  hostileSpeedMul: number;
  hostileDmgMul: number;
  waveDensityMul: number;
  bossHpMul: number;
  bossAttackCdMul: number;
}

export const ELITE_MODE_MODIFIERS: EliteDifficultyModifiers = {
  hostileHpMul: 1.35,
  hostileSpeedMul: 1.15,
  hostileDmgMul: 1.25,
  waveDensityMul: 1.2,
  bossHpMul: 1.25,
  bossAttackCdMul: 0.85,
};

const NORMAL_MODE_MODIFIERS: EliteDifficultyModifiers = {
  hostileHpMul: 1,
  hostileSpeedMul: 1,
  hostileDmgMul: 1,
  waveDensityMul: 1,
  bossHpMul: 1,
  bossAttackCdMul: 1,
};

export function getEliteDifficultyModifiers(eliteMode: boolean): EliteDifficultyModifiers {
  return eliteMode ? ELITE_MODE_MODIFIERS : NORMAL_MODE_MODIFIERS;
}

export function isJackpotPickupKind(kind: ArenaPickupKind): kind is JackpotPickupKind {
  return kind === "piggy_bank" || kind === "bonk_squad" || kind === "klid_megaphone";
}

export const FLANNEL_BOOST_DECOY_RADIUS_MUL = 1.35;
export const FLANNEL_STEALTH_FEAR_RADIUS = 260;
export const FLANNEL_STEALTH_FEAR_DURATION_SEC = 2.8;
export const FLANNEL_STEALTH_FEAR_LOOT_CHANCE = 0.25;

export const PICKLE_JAR_BULLET_CLEAR_RADIUS = 320;
export const PICKLE_JAR_HUNTER_STUN_RADIUS = 340;
export const PICKLE_JAR_HUNTER_STUN_SEC = 3.2;
export const PICKLE_BRINE_RADIUS = 135;
export const PICKLE_BRINE_DURATION_SEC = 3.5;
export const PICKLE_BRINE_SLOW_MUL = 0.52;
export const PICKLE_BRINE_MAX_ACTIVE = 4;

export const TRACTOR_SWEEP_SPEED = 470;
export const TRACTOR_SWEEP_HALF_WIDTH = 68;
export const TRACTOR_SWEEP_MIN_PLAYER_CLEARANCE = 150;
export const TRACTOR_SWEEP_ARMOR_DMG = 140;
export const TRACTOR_SWEEP_INFANTRY_DMG = 65;
export const TRACTOR_SWEEP_BOSS_TUG_SEC = 3.0;
export const TRACTOR_SWEEP_BOSS_TUG_SLOW_MUL = 0.65;
export const TRACTOR_SWEEP_DOG_TAG_INTERVAL_SEC = 0.26;

export const ELYSEE_HOTLINE_DURATION_SEC = 5.5;
export const ELYSEE_HOTLINE_SLOW_MUL = 0.45;
export const ELYSEE_HOTLINE_AMBUSHCUT_STUN_SEC = 2.6;
export const ELYSEE_HOTLINE_AMBUSHCUT_DMG_MUL = 1.5;

export interface BrineSlickSpec {
  x: number;
  y: number;
  radius: number;
  life: number;
}

export interface TractorSweepCorridor {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  vx: number;
  vy: number;
  angle: number;
  faceX: -1 | 1;
  durationSec: number;
}

export function getArenaPickupDisplayHeight(kind: ArenaPickupKind): number {
  switch (kind) {
    case "flannel_shirt":
      return FLANNEL_SHIRT_DISPLAY_H;
    case "pickle_jar":
      return PICKLE_JAR_DISPLAY_H;
    case "tractor_keys":
      return TRACTOR_KEYS_DISPLAY_H;
    case "elysee_hotline":
      return ELYSEE_HOTLINE_DISPLAY_H;
    case "piggy_bank":
      return PIGGY_BANK_DISPLAY_H;
    case "bonk_squad":
      return BONK_SQUAD_DISPLAY_H;
    case "klid_megaphone":
      return KLID_MEGAPHONE_DISPLAY_H;
  }
}

export function isPickleJarHunterKind(kind: Kind): boolean {
  return kind === "kamikaze" || kind === "dog" || kind === "ninja";
}

export function isArmoredTractorTarget(kind: Kind): boolean {
  return (
    kind === "mtlb" ||
    kind === "turtle" ||
    kind === "bukhanka" ||
    kind === "cart" ||
    kind === "riot" ||
    kind === "bear"
  );
}

function isElitePickupDropKind(kind: Kind | undefined): boolean {
  return (
    kind === "general" ||
    kind === "turtle" ||
    kind === "mtlb" ||
    kind === "bukhanka" ||
    kind === "bear" ||
    kind === "riot" ||
    kind === "kamikaze" ||
    kind === "dog" ||
    kind === "ninja"
  );
}

/**
 * Pure drop-gating rule for the 3 Tactical Arena Pickups.
 * Rally Flag liberation ignores the drop cooldown and allows +1 active cap.
 */
export function shouldDropArenaPickup(params: {
  source: "crate" | "elite" | "flag";
  cooldownSec: number;
  activeCount: number;
  enemyKind?: Kind;
  unlockedPickups?: ReadonlySet<ArenaPickupKind>;
  rng?: () => number;
}): TacticalPickupKind | null {
  const pool = params.unlockedPickups
    ? TACTICAL_PICKUP_KINDS.filter((k) => params.unlockedPickups!.has(k))
    : TACTICAL_PICKUP_KINDS;
  if (pool.length === 0) return null;

  const rnd = params.rng ?? Math.random;
  if (params.source === "flag") {
    if (params.activeCount >= ARENA_PICKUP_MAX_ACTIVE + 1) return null;
    const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(rnd() * pool.length)));
    return pool[idx]!;
  }

  if (params.cooldownSec > 0 || params.activeCount >= ARENA_PICKUP_MAX_ACTIVE) {
    return null;
  }

  if (params.source === "crate") {
    if (rnd() >= ARENA_PICKUP_CRATE_CHANCE) return null;
  } else {
    if (!isElitePickupDropKind(params.enemyKind)) return null;
    if (rnd() >= ARENA_PICKUP_ELITE_CHANCE) return null;
  }

  const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(rnd() * pool.length)));
  return pool[idx]!;
}

/**
 * Pure drop-gating rule for the 3 Ultra-Rare Jackpot Pickups.
 * Uses a separate rarity channel (48s cooldown, max 1 active) and rolls only
 * from the player's unlocked Jackpot Pickups.
 */
export function shouldDropJackpotPickup(params: {
  source: "crate" | "elite" | "flag";
  cooldownSec: number;
  activeCount: number;
  enemyKind?: Kind;
  unlockedPickups?: ReadonlySet<ArenaPickupKind>;
  rng?: () => number;
}): JackpotPickupKind | null {
  const pool = params.unlockedPickups
    ? JACKPOT_PICKUP_KINDS.filter((k) => params.unlockedPickups!.has(k))
    : JACKPOT_PICKUP_KINDS;
  if (pool.length === 0) return null;
  if (params.cooldownSec > 0 || params.activeCount >= JACKPOT_PICKUP_MAX_ACTIVE) {
    return null;
  }

  const rnd = params.rng ?? Math.random;
  if (params.source === "flag") {
    if (rnd() >= JACKPOT_PICKUP_FLAG_CHANCE) return null;
  } else if (params.source === "crate") {
    if (rnd() >= JACKPOT_PICKUP_CRATE_CHANCE) return null;
  } else {
    if (!isElitePickupDropKind(params.enemyKind)) return null;
    if (rnd() >= JACKPOT_PICKUP_ELITE_CHANCE) return null;
  }

  const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(rnd() * pool.length)));
  return pool[idx]!;
}

export function computeFlannelShirtEffect(params: { inStealth: boolean; maxBattery: number }): {
  nextBattery: number;
  nextStacks: number;
  clearStealthCooldown: boolean;
  decoyRadiusMul: number;
  triggerStealthFearPulse: boolean;
} {
  return {
    nextBattery: params.maxBattery,
    nextStacks: ARTICLE5_MAX_STACKS,
    clearStealthCooldown: true,
    decoyRadiusMul: FLANNEL_BOOST_DECOY_RADIUS_MUL,
    triggerStealthFearPulse: params.inStealth,
  };
}

export function computeBrineSlickSlowMul(
  x: number,
  y: number,
  slicks: readonly BrineSlickSpec[],
): number {
  for (let i = 0; i < slicks.length; i++) {
    const slick = slicks[i]!;
    if (slick.life <= 0) continue;
    const dx = x - slick.x;
    const dy = y - slick.y;
    if (dx * dx + dy * dy <= slick.radius * slick.radius) {
      return PICKLE_BRINE_SLOW_MUL;
    }
  }
  return 1;
}

/**
 * Routes the summoned Allied Tractor horizontally across the viewport around targetY,
 * enforcing a minimum perpendicular clearance from Pavel (ADR-0013).
 */
export function computeTractorSweepCorridor(params: {
  playerX: number;
  playerY: number;
  targetX?: number;
  targetY?: number;
  viewWidth: number;
  viewHeight: number;
  worldSize: number;
  minClearance?: number;
}): TractorSweepCorridor {
  const clearance = Math.max(80, params.minClearance ?? TRACTOR_SWEEP_MIN_PLAYER_CLEARANCE);
  const margin = 120;
  const halfW = Math.max(320, params.viewWidth * 0.5) + 160;
  const halfH = Math.max(240, params.viewHeight * 0.5);

  let laneY = params.targetY ?? params.playerY - clearance;
  if (Math.abs(laneY - params.playerY) < clearance) {
    const preferAbove = params.playerY - clearance >= margin + 60;
    const dir = laneY <= params.playerY ? (preferAbove ? -1 : 1) : 1;
    laneY = params.playerY + dir * clearance;
  }
  const minY = Math.max(margin, params.playerY - halfH + 40);
  const maxY = Math.min(params.worldSize - margin, params.playerY + halfH - 40);
  laneY = Math.max(minY, Math.min(maxY, laneY));
  if (Math.abs(laneY - params.playerY) < clearance) {
    const altY = laneY <= params.playerY ? params.playerY + clearance : params.playerY - clearance;
    laneY = Math.max(margin, Math.min(params.worldSize - margin, altY));
  }

  const fromLeft = (params.targetX ?? params.playerX) >= params.playerX;
  const startX = Math.max(
    40,
    Math.min(params.worldSize - 40, params.playerX + (fromLeft ? -halfW : halfW)),
  );
  const endX = Math.max(
    40,
    Math.min(params.worldSize - 40, params.playerX + (fromLeft ? halfW : -halfW)),
  );
  const faceX: -1 | 1 = endX >= startX ? 1 : -1;
  const dist = Math.max(200, Math.abs(endX - startX));
  const durationSec = dist / TRACTOR_SWEEP_SPEED;

  return {
    startX,
    startY: laneY,
    endX,
    endY: laneY,
    vx: faceX * TRACTOR_SWEEP_SPEED,
    vy: 0,
    angle: faceX === 1 ? 0 : Math.PI,
    faceX,
    durationSec,
  };
}
