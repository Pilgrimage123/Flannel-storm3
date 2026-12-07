export type BabaYagaPhase = "normal" | "overdrive" | "critical";

import { getLocale, pick, type Locale } from "./i18n";
import { BABA_YAGA_QUOTES_I18N } from "./i18n/bossesExtended";

export type BabaYagaStage = "mortar" | "hut_mech";

export type BabaYagaAttackKind =
  | "tree_maze_prison"
  | "mortar_swoop"
  | "pestle_hex"
  | "hut_maze_crush"
  | "chicken_stomp"
  | "chimney_barrage"
  | "sapling_summon";

export interface LivingTreeSlotSpec {
  x: number;
  y: number;
  radius: number;
  hp: number;
  delay: number;
  ring: number;
}

export interface LivingMazeTree {
  id: number;
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  elapsed: number;
  maxLife: number;
  emergeDelay: number;
  emerged: boolean;
  hitFlashT: number;
}

export interface ChimneyEmberTargetSpec {
  x: number;
  y: number;
  radius: number;
  delay: number;
}

export interface ChimneyEmberZone {
  id: number;
  x: number;
  y: number;
  radius: number;
  elapsed: number;
  duration: number;
  launchX: number;
  launchY: number;
}

export interface ChickenStompZone {
  id: number;
  x: number;
  y: number;
  innerRadius: number;
  outerRadius: number;
  elapsed: number;
  duration: number;
}

/** Stage 1 (Flying Mortar): agile, compact high-speed aerial silhouette */
export const BABA_MORTAR_DISPLAY_HEIGHT = 178;
export const BABA_MORTAR_HITBOX_RATIO = 0.46;

/** Stage 2 (Chicken-Legged Hut Mech - IZBUSHKA MK-Z): towering timber-and-steel mech */
export const BABA_HUT_DISPLAY_HEIGHT = 258;
export const BABA_HUT_HITBOX_RATIO = 0.44;

/** Transition threshold: Baba Yaga summons her Chicken-Legged Hut Mech at <= 45% HP */
export const BABA_STAGE2_HP_RATIO = 0.45;

/** Living Tree Maze configuration */
export const LIVING_TREE_POOL_MAX = 26;
export const LIVING_TREE_RADIUS = 30;
export const LIVING_TREE_BASE_HP = 135;
export const LIVING_TREE_EMERGE_DELAY_SEC = 0.88;
export const LIVING_TREE_MAX_LIFE_SEC = 16.5;
export const LIVING_TREE_MIN_PLAYER_CLEARANCE = 104;

/** Mortar Spin-Out Stagger counterplay (baiting mortar_swoop into Washing Machine Decoy or Ambush) */
export const BABA_STAGGER_DURATION_SEC = 2.6;
export const BABA_STAGGER_COOLDOWN_SEC = 7.5;
export const BABA_STAGGER_DAMAGE_MUL = 1.6;
export const BABA_STAGGER_BATTERY_REFUND = 0.45;

/** Stage 2 Chicken-Leg Stomp & Chimney Ember Barrage tuning */
export const CHICKEN_STOMP_INNER_RADIUS = 108;
export const CHICKEN_STOMP_OUTER_RADIUS = 204;
export const CHIMNEY_EMBER_RADIUS = 86;
export const CHIMNEY_EMBER_MIN_DELAY = 1.0;

const BABA_QUOTES: Record<BabaYagaAttackKind, readonly string[]> = {
  tree_maze_prison: [
    "Z-LES OŽÍVÁ! NEUTEČEŠ Z BLUDIŠTĚ, PAVLE!",
    "MY LIVING BIRCH MAZE WILL SWALLOW YOUR FLANNEL!",
    "RISE, CURSED ROOTS! NO EXIT FOR GENERAL PAVEL!",
  ],
  mortar_swoop: [
    "HMOŽDÍŘ NA PLNÝ PLYN! CATCH ME IF YOU CAN!",
    "SUPERSONIC MORTAR BLITZ! EAT BIRCH DUST!",
    "FLYING Z-WITCH COMING THROUGH! *CACKLE*",
  ],
  pestle_hex: [
    "TASTE MY PESTLE HEX BOLTS, LUMBERJACK!",
    "CURSED TAIGA MAGIC! DODGE THIS VOLLEY!",
    "Z-RUNE HEXES! YOUR FLANNEL CANNOT SAVE YOU!",
  ],
  hut_maze_crush: [
    "IZBUSHKA MK-Z! SEAL THE LABYRINTH AROUND HIM!",
    "CHICKEN LEGS STOMP! LIVING WALLS CLOSE IN!",
    "CRUSH THE LUMBERJACK INSIDE MY ENCHANTED GROVE!",
  ],
  chicken_stomp: [
    "CHICKEN-LEG SHOCKWAVE! FEEL THE TALONS OF MK-Z!",
    "IZBUSHKA STOMP! TURN YOUR BACK TO THE WOODS!",
    "KVOČNA SLAM! FLAT AS A PANCAKE, PAVLE!",
  ],
  chimney_barrage: [
    "STOVE CHIMNEY MORTARS! ROAST HIM ALIVE!",
    "CURSED CAULDRON EMBERS FROM THE ROOFTOP!",
    "FIRE THE BRICK STOVE! BURN THE CLEARINGS!",
  ],
  sapling_summon: [
    "WAKE UP, MY LITTLE Z-SAPLINGS! HUNT HIM DOWN!",
    "UPROOT AND CHARGE! TEAR HIS FLANNEL TO SHREDS!",
    "MARCH, ENCHANTED BIRCHWOOD! SWARM THE GENERAL!",
  ],
};

export function resolveBabaYagaPhase(hp: number, maxHp: number): BabaYagaPhase {
  const safeMax = Math.max(1, maxHp);
  const ratio = Math.max(0, hp) / safeMax;
  if (ratio <= 0.25) return "critical";
  if (ratio <= 0.55) return "overdrive";
  return "normal";
}

export function resolveBabaYagaStage(hp: number, maxHp: number): BabaYagaStage {
  const safeMax = Math.max(1, maxHp);
  const ratio = Math.max(0, hp) / safeMax;
  return ratio <= BABA_STAGE2_HP_RATIO ? "hut_mech" : "mortar";
}

/**
 * Deterministic attack selector for Baba Yaga across both stages:
 * - Stage 1 ("mortar"): Opens with Living Tree Maze Prison, then Mortar Swoop and Pestle Hexes.
 * - Stage 2 ("hut_mech"): Opens with Chicken-Leg Stomp, then Hut Maze Crush, Chimney Barrage, and Sapling Summon.
 */
export function selectNextBabaYagaAttack(
  cycleCount: number,
  lastAttack: BabaYagaAttackKind | null,
  phase: BabaYagaPhase,
  stage: BabaYagaStage,
  distToTarget: number,
): BabaYagaAttackKind {
  if (stage === "mortar") {
    if (cycleCount === 0) return "tree_maze_prison";
    if (cycleCount === 1 && lastAttack !== "mortar_swoop") return "mortar_swoop";

    const order: BabaYagaAttackKind[] =
      phase === "overdrive"
        ? ["tree_maze_prison", "mortar_swoop", "pestle_hex", "mortar_swoop", "tree_maze_prison"]
        : ["tree_maze_prison", "mortar_swoop", "pestle_hex", "tree_maze_prison"];

    if (distToTarget > 400 && lastAttack !== "mortar_swoop" && cycleCount % 2 === 1) {
      return "mortar_swoop";
    }

    let candidate = order[Math.abs(Math.floor(cycleCount)) % order.length]!;
    if (candidate === lastAttack) {
      candidate = order[(Math.abs(Math.floor(cycleCount)) + 1) % order.length]!;
    }
    return candidate;
  }

  // Stage 2: Chicken-Legged Hut Mech (IZBUSHKA MK-Z)
  if (
    lastAttack !== "chicken_stomp" &&
    lastAttack !== "hut_maze_crush" &&
    lastAttack !== "chimney_barrage" &&
    lastAttack !== "sapling_summon"
  ) {
    return "chicken_stomp";
  }

  const order: BabaYagaAttackKind[] =
    phase === "critical"
      ? [
          "hut_maze_crush",
          "chicken_stomp",
          "chimney_barrage",
          "sapling_summon",
          "chicken_stomp",
          "chimney_barrage",
        ]
      : ["hut_maze_crush", "chicken_stomp", "chimney_barrage", "sapling_summon"];

  let candidate = order[Math.abs(Math.floor(cycleCount)) % order.length]!;
  if (candidate === lastAttack) {
    candidate = order[(Math.abs(Math.floor(cycleCount)) + 1) % order.length]!;
  }
  return candidate;
}

export function getBabaYagaAttackTuning(
  attack: BabaYagaAttackKind,
  phase: BabaYagaPhase,
): { windupSec: number; activeSec: number; cooldownSec: number } {
  const speedMul = phase === "critical" ? 0.74 : phase === "overdrive" ? 0.86 : 1.0;

  switch (attack) {
    case "tree_maze_prison":
      return {
        windupSec: Number((0.72 * speedMul).toFixed(2)),
        activeSec: Number((0.95 * speedMul).toFixed(2)),
        cooldownSec: Number((2.25 * speedMul).toFixed(2)),
      };
    case "mortar_swoop":
      return {
        windupSec: Number((0.64 * speedMul).toFixed(2)),
        activeSec: Number((1.15 * speedMul).toFixed(2)),
        cooldownSec: Number((1.85 * speedMul).toFixed(2)),
      };
    case "pestle_hex":
      return {
        windupSec: Number((0.55 * speedMul).toFixed(2)),
        activeSec: Number((0.85 * speedMul).toFixed(2)),
        cooldownSec: Number((1.75 * speedMul).toFixed(2)),
      };
    case "hut_maze_crush":
      return {
        windupSec: Number((0.78 * speedMul).toFixed(2)),
        activeSec: Number((1.05 * speedMul).toFixed(2)),
        cooldownSec: Number((2.35 * speedMul).toFixed(2)),
      };
    case "chicken_stomp":
      return {
        windupSec: Number((0.82 * speedMul).toFixed(2)),
        activeSec: Number((0.9 * speedMul).toFixed(2)),
        cooldownSec: Number((2.05 * speedMul).toFixed(2)),
      };
    case "chimney_barrage":
      return {
        windupSec: Number((0.72 * speedMul).toFixed(2)),
        activeSec: Number((1.15 * speedMul).toFixed(2)),
        cooldownSec: Number((2.0 * speedMul).toFixed(2)),
      };
    case "sapling_summon":
      return {
        windupSec: Number((0.68 * speedMul).toFixed(2)),
        activeSec: Number((0.85 * speedMul).toFixed(2)),
        cooldownSec: Number((2.2 * speedMul).toFixed(2)),
      };
  }
}

export function getBabaYagaAttackQuote(
  attack: BabaYagaAttackKind,
  index: number,
  locale: Locale = getLocale(),
): string {
  const list = pick(BABA_YAGA_QUOTES_I18N[attack], locale);
  return list[Math.abs(Math.floor(index)) % list.length]!;
}

/**
 * Computes a deterministic, navigable Living Tree Maze around Pavel:
 * - Inner ring (radius ~148px) forms a tight segmented birch cage with 1 narrow escape gap
 * - Outer ring (radius ~258px) staggers offset corridor walls (rotated opposite the inner gap)
 *   so escaping the inner ring leads into a curved woodland labyrinth unless Pavel blasts through!
 * - Guarantees every spawned tree stays outside LIVING_TREE_MIN_PLAYER_CLEARANCE from Pavel
 *   and clamped inside world boundaries so Pavel can never be soft-locked inside a trunk.
 */
export function computeLivingTreeMazeLayout(
  centerX: number,
  centerY: number,
  stage: BabaYagaStage,
  phase: BabaYagaPhase,
  cycleSeed = 0,
  pressure = 1,
  worldSize = 3600,
): LivingTreeSlotSpec[] {
  const margin = 120;
  const clampCoord = (v: number) => Math.max(margin, Math.min(worldSize - margin, Math.round(v)));
  const safePressure = Math.max(1, pressure);
  const treeHp = Math.round(
    LIVING_TREE_BASE_HP *
      (stage === "hut_mech" ? 1.25 : 1.0) *
      (1 + Math.min(0.85, (safePressure - 1) * 0.28)),
  );

  const slots: LivingTreeSlotSpec[] = [];
  const baseAngle = (cycleSeed * 1.17) % (Math.PI * 2);

  // Inner labyrinth ring (9 slots around radius 150px, leaving 2 adjacent slots open for a twisty gap)
  const innerCount = 9;
  const innerRadius = Math.max(LIVING_TREE_MIN_PLAYER_CLEARANCE + 44, 152);
  const innerGapStart = Math.abs(Math.floor(cycleSeed)) % innerCount;

  for (let i = 0; i < innerCount; i++) {
    // Leave 2 contiguous slots open so there's a real corridor entrance (~80deg wide)
    const rel = (i - innerGapStart + innerCount) % innerCount;
    if (rel === 0 || rel === 1) continue;
    const ang = baseAngle + (i / innerCount) * Math.PI * 2;
    const tx = clampCoord(centerX + Math.cos(ang) * innerRadius);
    const ty = clampCoord(centerY + Math.sin(ang) * innerRadius);
    if (Math.hypot(tx - centerX, ty - centerY) < LIVING_TREE_MIN_PLAYER_CLEARANCE) continue;
    slots.push({
      x: tx,
      y: ty,
      radius: LIVING_TREE_RADIUS,
      hp: treeHp,
      delay: Number((LIVING_TREE_EMERGE_DELAY_SEC + (i % 3) * 0.08).toFixed(2)),
      ring: 1,
    });
  }

  // Outer staggered labyrinth ring (12 slots around radius 258px, rotated so outer walls baffle the inner exit)
  const outerCount = stage === "hut_mech" || phase === "critical" ? 13 : 11;
  const outerRadius = 262;
  // Place outer exit opposite the inner gap (~180deg away) to form a true S-curve maze!
  const outerGapIndex =
    (Math.floor(outerCount * 0.5) + Math.abs(Math.floor(cycleSeed))) % outerCount;

  for (let i = 0; i < outerCount; i++) {
    const rel = (i - outerGapIndex + outerCount) % outerCount;
    if (rel === 0 || rel === 1) continue;
    // Also open one secondary breather gap in Stage 1 normal so early players learn the rhythm
    if (stage === "mortar" && phase === "normal" && rel === Math.floor(outerCount / 2)) continue;
    const ang = baseAngle + ((i + 0.45) / outerCount) * Math.PI * 2;
    const tx = clampCoord(centerX + Math.cos(ang) * outerRadius);
    const ty = clampCoord(centerY + Math.sin(ang) * outerRadius);
    if (Math.hypot(tx - centerX, ty - centerY) < LIVING_TREE_MIN_PLAYER_CLEARANCE) continue;
    // Avoid stacking on top of an already-placed tree near world edges
    let tooClose = false;
    for (let j = 0; j < slots.length; j++) {
      const s = slots[j]!;
      if (Math.hypot(tx - s.x, ty - s.y) < LIVING_TREE_RADIUS * 1.75) {
        tooClose = true;
        break;
      }
    }
    if (tooClose) continue;
    slots.push({
      x: tx,
      y: ty,
      radius: LIVING_TREE_RADIUS,
      hp: treeHp,
      delay: Number((LIVING_TREE_EMERGE_DELAY_SEC + 0.14 + (i % 3) * 0.08).toFixed(2)),
      ring: 2,
    });
  }

  return slots.slice(0, LIVING_TREE_POOL_MAX);
}

/**
 * Lumberjack Physique grants Pavel bonus timber-chopping damage against Baba Yaga's Living Maze Trees!
 */
export function computeLumberjackTreeDamage(baseDamage: number, lumberjackRank: number): number {
  const safeDmg = Math.max(1, baseDamage);
  const rank = Math.max(0, Math.floor(lumberjackRank));
  return Math.round(safeDmg * (1 + rank * 0.35));
}

/**
 * Checks whether an Article 5 Ambush blast reaches a Living Maze Tree for an instant TIMBER BREACH!
 */
export function isTreeInAmbushBreach(
  treeX: number,
  treeY: number,
  treeRadius: number,
  originX: number,
  originY: number,
  ambushRadius: number,
): boolean {
  const reach = Math.max(0, ambushRadius) + Math.max(0, treeRadius) + 24;
  return Math.hypot(treeX - originX, treeY - originY) <= reach;
}

/**
 * Checks whether Baba Yaga's high-speed Mortar Blitz Swoop can be spun out / staggered
 * by crashing into Pavel's Washing Machine Decoy or Article 5 Ambush.
 */
export function canTriggerBabaStagger(
  stage: BabaYagaStage,
  swoopLeft: number,
  staggerT: number,
  staggerCd: number,
): boolean {
  return stage === "mortar" && swoopLeft > 0 && staggerT <= 0 && staggerCd <= 0;
}

/**
 * Computes rotating cursed Pestle Hex Bolt spread angles fired by Stage 1 Baba Yaga.
 */
export function computePestleHexAngles(
  aimAngle: number,
  phase: BabaYagaPhase,
  volleyIndex = 0,
): number[] {
  const count = phase === "critical" ? 9 : phase === "overdrive" ? 7 : 5;
  const totalSpread = phase === "critical" ? 1.24 : phase === "overdrive" ? 1.0 : 0.78;
  const step = count > 1 ? totalSpread / (count - 1) : 0;
  const start = aimAngle - totalSpread * 0.5 + (volleyIndex % 2 === 0 ? 0 : step * 0.25);
  const angles: number[] = [];
  for (let i = 0; i < count; i++) {
    angles.push(Number((start + i * step).toFixed(4)));
  }
  return angles;
}

/**
 * Computes lobbed Stove-Chimney Ember targets for Stage 2 Izbushka MK-Z.
 */
export function computeChimneyBarrageTargets(
  targetX: number,
  targetY: number,
  targetVx: number,
  targetVy: number,
  bossX: number,
  bossY: number,
  phase: BabaYagaPhase,
  cycleSeed = 0,
  worldSize = 3600,
): ChimneyEmberTargetSpec[] {
  const count = phase === "critical" ? 7 : 5;
  const margin = 140;
  const clampCoord = (v: number) => Math.max(margin, Math.min(worldSize - margin, Math.round(v)));
  const baseAngle = Math.atan2(targetY - bossY, targetX - bossX);
  const targets: ChimneyEmberTargetSpec[] = [];

  // Lead ember aimed ahead of Pavel
  targets.push({
    x: clampCoord(targetX + targetVx * 0.48),
    y: clampCoord(targetY + targetVy * 0.48),
    radius: CHIMNEY_EMBER_RADIUS,
    delay: CHIMNEY_EMBER_MIN_DELAY,
  });

  // Ring embers flushing maze corridors
  for (let i = 1; i < count; i++) {
    const ang = baseAngle + i * ((Math.PI * 2) / (count - 1)) + cycleSeed * 0.53;
    const dist = 108 + (i % 3) * 48;
    targets.push({
      x: clampCoord(targetX + Math.cos(ang) * dist + targetVx * 0.2),
      y: clampCoord(targetY + Math.sin(ang) * dist + targetVy * 0.2),
      radius: CHIMNEY_EMBER_RADIUS,
      delay: Number((CHIMNEY_EMBER_MIN_DELAY + i * 0.18).toFixed(2)),
    });
  }
  return targets;
}

export function computeChickenStompDamage(
  distFromCenter: number,
  damageScale: number,
  phase: BabaYagaPhase,
): number {
  if (distFromCenter > CHICKEN_STOMP_OUTER_RADIUS) return 0;
  const scale = Math.max(1, damageScale);
  const innerBase = phase === "critical" ? 32 : 27;
  const outerBase = phase === "critical" ? 18 : 15;
  if (distFromCenter <= CHICKEN_STOMP_INNER_RADIUS) {
    return Math.round(innerBase * scale);
  }
  return Math.round(outerBase * scale);
}

export function computeChimneyEmberDamage(
  distFromCenter: number,
  radius: number,
  damageScale: number,
  phase: BabaYagaPhase,
): number {
  if (distFromCenter > radius) return 0;
  const base = phase === "critical" ? 26 : 21;
  const falloff = 1 - (distFromCenter / Math.max(1, radius)) * 0.35;
  return Math.max(9, Math.round(base * falloff * Math.max(1, damageScale)));
}
