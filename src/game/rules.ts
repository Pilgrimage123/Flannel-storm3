import {
  offerFor,
  PASSIVE_MAX_RANK,
  PASSIVES,
  VETERAN_REQUISITIONS,
  WEAPON_MAX_RANK,
  WEAPONS,
} from "./catalog";
import { getLocale, pick, type Locale } from "./i18n";
import { RANK_TITLES } from "./i18n/catalog";
import type {
  Kind,
  OverflowUpgradeId,
  PassiveId,
  UpgradeId,
  UpgradeOffer,
  WeaponId,
} from "./types";
import {
  ARTICLE5_MAX_STACKS,
  getSunflowerBloomKillStep,
  LUMBERJACK_DR_PER_RANK,
  OPTICS_CRIT_CHANCE_PER_RANK,
  OPTICS_CRIT_DMG_PER_RANK,
  PILSNER_KILL_REFUND_RATIO_PER_RANK,
  SANDALS_HAZARD_RESIST_PER_RANK,
  SANDALS_SPEED_PER_RANK,
  SUNFLOWER_CAPTURE_RATE_PER_RANK,
  SUNFLOWER_PATCH_RADIUS_PER_RANK,
  SUNFLOWER_TEMPO_BONUS_PER_RANK,
  VERA_DECOY_RADIUS_PER_RANK,
  VERA_MARKED_DMG_PER_RANK,
  VERA_STAGGER_EXTEND_PER_RANK,
} from "./upgradeBalance";

export { ARTICLE5_MAX_STACKS };

export const HARDCORE_BASE_HP = 135;
export const HARDCORE_BASE_BATTERY = 4.8;
export const HARDCORE_BASE_RECHARGE = 1.05;
export const STEALTH_COOLDOWN_SEC = 0.65;
export const STEALTH_MIN_BATTERY = 0.3;
export const POST_HIT_INVULN_SEC = 1.05;
export const POST_AMBUSH_GRACE_SEC = 0.55;
export const AMBUSH_DURATION_SEC = 3.6;
export const COMBO_DECAY_SEC = 4.5;
export const PILSNER_RAGE_SEC = 5.5;
export const KILL_BATTERY_REFUND_SEC = 0.08;
export const BEER_RAGE_DAMAGE_TAKEN_MUL = 0.65;
export const S400_PUNCTURE_RATIO = 0.35;
export const AMBUSH_STACK_DMG_BONUS = 0.38;
export const COVERT_BREN_BASE_INTERVAL_SEC = 0.95;
export const COVERT_BREN_DAMAGE_MUL = 2.0;
export const COVERT_BREN_CRIT_CHANCE = 0.35;
export const COVERT_TARGET_MAX_RANGE = 520;

export function nextXpNeed(level: number): number {
  const safeLevel = Math.max(1, level);
  const base = 12 + safeLevel * 11 + Math.floor(safeLevel * safeLevel * 0.9);
  if (safeLevel <= 15) return Math.round(base);
  const extra = safeLevel - 15;
  return Math.round(base + Math.floor(extra * extra * 2.2));
}

export function computeWave(timeSurvived: number): number {
  return 1 + Math.floor(Math.max(0, timeSurvived) / 30);
}

/**
 * Punchy non-linear pressure curve: crisp opening waves, steady mid-game escalation,
 * and a high-intensity 5-minute finale (~5.17x at 300s) without turning enemies into bullet sponges.
 */
export function computePressure(timeSurvived: number): number {
  const t = Math.max(0, timeSurvived);
  return 1 + t / 110 + (t / 250) * (t / 250);
}

/**
 * Gradual enemy speed escalation across the 5-minute run (+0% at 0s -> +22% at 300s).
 */
export function computeEnemySpeedScale(timeSurvived: number): number {
  const t = Math.max(0, timeSurvived);
  return 1 + Math.min(0.22, (t / 300) * 0.22);
}

/**
 * Controlled enemy offensive damage scaling across the 5-minute run (+0% at 0s -> +95% at 300s)
 * so late-game threats punish mistakes without unfairly one-shotting Pavel.
 */
export function computeEnemyDamageScale(timeSurvived: number): number {
  const t = Math.max(0, timeSurvived);
  return 1 + Math.min(0.95, (t / 300) * 0.95);
}

export function canEnterStealth(battery: number, stealthCd: number, dashT: number): boolean {
  return battery >= STEALTH_MIN_BATTERY && stealthCd <= 0 && dashT <= 0;
}

/**
 * Covert Weapons can continue firing precision pick-off attacks during Flannel Stealth
 * without breaking camouflage or pulling regular enemy aggro off the Washing Machine Decoy.
 */
export function isCovertWeapon(id: WeaponId): boolean {
  return id === "bren" || id === "drone" || id === "knife" || id === "spy" || id === "cz75";
}

/**
 * Covert Weapons prioritize anti-stealth threats first (K-9 Recon Hounds & North Korean Ninjas),
 * then Enemy Generals, then Mission Target bosses, then nearest regular invaders.
 */
export function getCovertTargetPriority(kind: Kind): number {
  if (kind === "dog" || kind === "ninja" || kind === "kunoichi") return 1;
  if (kind === "general") return 2;
  if (
    kind === "boss" ||
    kind === "prigozhin" ||
    kind === "volokov" ||
    kind === "mech" ||
    kind === "babayaga" ||
    kind === "catherine" ||
    kind === "kadyrov" ||
    kind === "balloon_tank" ||
    kind === "historian_vlad" ||
    kind === "vladimir" ||
    kind === "seagal"
  ) {
    return 3;
  }
  return 4;
}

/**
 * Zero-allocation covert target selector: picks the highest-priority hostile within maxRange
 * (breaking ties by nearest distance), falling back to the nearest hostile overall if none are in range.
 */
export function findCovertPriorityTarget<T extends { x: number; y: number; active?: boolean }>(
  originX: number,
  originY: number,
  enemies: readonly T[],
  getKind: (enemy: T) => Kind | undefined,
  maxRange = COVERT_TARGET_MAX_RANGE,
): T | null {
  const maxRangeSq = maxRange * maxRange;
  let bestInRange: T | null = null;
  let bestTier = 99;
  let bestInRangeDistSq = Infinity;

  let nearestFallback: T | null = null;
  let nearestFallbackDistSq = Infinity;

  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i]!;
    if (e.active === false) continue;
    const kind = getKind(e);
    if (!kind) continue;
    const dx = e.x - originX;
    const dy = e.y - originY;
    const dSq = dx * dx + dy * dy;

    if (dSq < nearestFallbackDistSq) {
      nearestFallbackDistSq = dSq;
      nearestFallback = e;
    }

    if (dSq <= maxRangeSq) {
      const tier = getCovertTargetPriority(kind);
      if (tier < bestTier || (tier === bestTier && dSq < bestInRangeDistSq)) {
        bestTier = tier;
        bestInRangeDistSq = dSq;
        bestInRange = e;
      }
    }
  }

  return bestInRange ?? nearestFallback;
}

/**
 * Enemies and projectiles do not harm Pavel while in Flannel Stealth,
 * except anti-stealth hunters (K-9 Recon Hounds and North Korean Ninjas) that detect him.
 */
export function canEnemyHarmInStealth(kind: Kind): boolean {
  return kind === "dog" || kind === "ninja" || kind === "kunoichi";
}

export const GENERAL_BASE_HP = 186;
export const GENERAL_COMMAND_RADIUS = 235;
export const GENERAL_RALLY_RADIUS = GENERAL_COMMAND_RADIUS;
export const GENERAL_COMMAND_SPEED_MUL = 1.45;

/**
 * Computes scaled HP for standard Enemy Generals (tripled to 186 * pressure so commanders
 * survive initial ambush shockwaves and rally fleeing formations).
 */
export function computeGeneralHp(pressure: number): number {
  return Math.round(GENERAL_BASE_HP * Math.max(1, pressure));
}

/**
 * Enemy Generals, K-9 Recon Hounds, and North Korean Ninjas ignore General Pavel's washing-machine loot decoy.
 */
export function canEnemyChaseLoot(kind: Kind): boolean {
  return kind !== "dog" && kind !== "general" && kind !== "ninja" && kind !== "kunoichi";
}

/**
 * Soldiers and light assault units inside an Enemy General's command aura
 * are barked into charging much faster.
 */
export function canReceiveGeneralCommand(kind: Kind): boolean {
  return (
    kind === "conscript" ||
    kind === "tiktok" ||
    kind === "riot" ||
    kind === "scooter" ||
    kind === "dog" ||
    kind === "bear" ||
    kind === "sapling" ||
    kind === "cossack" ||
    kind === "matryoshka" ||
    kind === "matryoshka_mini"
  );
}

/**
 * Computes the movement speed multiplier for an enemy from nearby active Enemy Generals
 * using a zero-allocation radius check.
 */
export function computeGeneralCommandSpeedMultiplier(
  enemyKind: Kind,
  x: number,
  y: number,
  generals: readonly { x: number; y: number; active?: boolean }[],
  radius = GENERAL_COMMAND_RADIUS,
  speedMul = GENERAL_COMMAND_SPEED_MUL,
): number {
  if (!canReceiveGeneralCommand(enemyKind) || generals.length === 0) return 1;
  const rSq = radius * radius;
  for (let i = 0; i < generals.length; i++) {
    const g = generals[i]!;
    if (g.active === false) continue;
    const dx = x - g.x;
    const dy = y - g.y;
    if (dx * dx + dy * dy <= rSq) {
      return speedMul;
    }
  }
  return 1;
}

/**
 * Checks whether a fleeing panicked enemy is eligible to be rallied back into combat by a General.
 */
export function canGeneralRallyEnemy(kind: Kind, panicT: number): boolean {
  return panicT > 0 && canEnemyPanic(kind);
}

/**
 * Finds the nearest active Enemy General within rally radius that snaps a fleeing troop
 * out of Flannel Fear panic and back into formation (zero heap allocations).
 */
export function findRallyingGeneral<T extends { x: number; y: number; active?: boolean }>(
  enemyKind: Kind,
  panicT: number,
  x: number,
  y: number,
  generals: readonly T[],
  radius = GENERAL_RALLY_RADIUS,
): T | null {
  if (!canGeneralRallyEnemy(enemyKind, panicT) || generals.length === 0) return null;
  const rSq = radius * radius;
  let best: T | null = null;
  let bestDistSq = rSq;
  for (let i = 0; i < generals.length; i++) {
    const g = generals[i]!;
    if (g.active === false) continue;
    const dx = x - g.x;
    const dy = y - g.y;
    const dSq = dx * dx + dy * dy;
    if (dSq <= bestDistSq) {
      bestDistSq = dSq;
      best = g;
    }
  }
  return best;
}

/**
 * Pilsner Rage grants 35% incoming damage reduction alongside offensive firepower;
 * Lumberjack Physique stacks -5% incoming damage reduction per rank multiplicatively.
 */
export function computeIncomingPlayerDamage(
  rawAmount: number,
  beerRage: number,
  lumberjackRank = 0,
): number {
  const safe = Math.max(0, rawAmount);
  if (safe === 0) return 0;
  const rageMul = beerRage > 0 ? BEER_RAGE_DAMAGE_TAKEN_MUL : 1;
  const lumberMul = Math.max(0.5, 1 - Math.max(0, lumberjackRank) * LUMBERJACK_DR_PER_RANK);
  return Math.max(1, safe * rageMul * lumberMul);
}

/**
 * Aggressive loud kills refund stealth battery, accelerated further by Pilsner Hydration.
 */
export function computeKillBatteryRefund(isStealth: boolean, pilsnerRank: number): number {
  if (isStealth) return 0;
  const rank = Math.max(0, pilsnerRank);
  return KILL_BATTERY_REFUND_SEC * (1 + rank * PILSNER_KILL_REFUND_RATIO_PER_RANK);
}

/**
 * Critical hit profile: crisp 15% base crits, 35% on suppressed Covert BREN shots,
 * surging to 38% during Article 5 Ambush Overdrive or Moto Dash.
 */
export function computeCritProfile(
  ambushOrDash: boolean,
  covertCrit = false,
  opticsRank = 0,
): { chance: number; multiplier: number } {
  const r = Math.max(0, opticsRank);
  const chanceBonus = r * OPTICS_CRIT_CHANCE_PER_RANK;
  const dmgBonus = r * OPTICS_CRIT_DMG_PER_RANK;
  if (ambushOrDash)
    return { chance: Math.min(0.85, 0.38 + chanceBonus), multiplier: 1.9 + dmgBonus };
  if (covertCrit) {
    return {
      chance: Math.min(0.85, COVERT_BREN_CRIT_CHANCE + chanceBonus),
      multiplier: 1.9 + dmgBonus,
    };
  }
  return { chance: Math.min(0.85, 0.15 + chanceBonus), multiplier: 1.85 + dmgBonus };
}

/**
 * Rewards baiting enemies tightly onto the washing machine decoy before detonating Article 5.
 */
export function computeAmbushLureBonus(baitedEnemies: number): {
  jackpot: boolean;
  damageMul: number;
  batteryRefund: number;
  comboBonus: number;
} {
  const count = Math.max(0, Math.floor(baitedEnemies));
  if (count < 4) {
    return { jackpot: false, damageMul: 1, batteryRefund: 0, comboBonus: 0 };
  }
  const capped = Math.min(20, count);
  return {
    jackpot: true,
    damageMul: 1 + Math.min(0.75, (capped - 3) * 0.045),
    batteryRefund: Math.min(1.6, 0.35 + (capped - 4) * 0.08),
    comboBonus: Math.min(10, Math.floor(capped / 2)),
  };
}

/**
 * Stealth-ramming an Inflatable S-400 punctures 35% of its max HP per strike,
 * and pops it explosively once punctured at or below the 35% threshold.
 */
export function computeBossPunctureResult(
  currentHp: number,
  maxHp: number,
): { popped: boolean; damage: number; remainingHp: number } {
  const safeMax = Math.max(1, maxHp);
  const safeHp = Math.max(0, currentHp);
  const punctureDmg = Math.ceil(safeMax * S400_PUNCTURE_RATIO);
  if (safeHp <= punctureDmg) {
    return { popped: true, damage: safeHp, remainingHp: 0 };
  }
  return {
    popped: false,
    damage: punctureDmg,
    remainingHp: safeHp - punctureDmg,
  };
}

export function computeDamageMultipliers(
  ambushActive: boolean,
  ambushStacks: number,
  combo: number,
  beerRage: number,
): { dmgMul: number; rateMul: number; areaMul: number } {
  const stacks = Math.min(ARTICLE5_MAX_STACKS, Math.max(0, ambushStacks));
  const safeCombo = Math.max(0, combo);
  const hasRage = beerRage > 0;

  const ambushDmg = ambushActive ? 1 + stacks * AMBUSH_STACK_DMG_BONUS : 1;
  const comboDmg = 1 + Math.min(1.0, safeCombo * 0.012);
  const rageDmg = hasRage ? 1.45 : 1;

  const ambushRate = ambushActive ? 1 + stacks * 0.24 : 1;
  const rageRate = hasRage ? 1.65 : 1;
  const comboRate = 1 + Math.min(0.45, safeCombo * 0.005);

  return {
    dmgMul: ambushDmg * comboDmg * rageDmg,
    rateMul: ambushRate * rageRate * comboRate,
    areaMul: ambushActive ? 1 + stacks * 0.22 : 1,
  };
}

export function computeRankTitle(
  kills: number,
  victory = false,
  locale: Locale = getLocale(),
): string {
  if (victory) return pick(RANK_TITLES[0]!, locale);
  if (kills >= 300) return pick(RANK_TITLES[1]!, locale);
  if (kills >= 180) return pick(RANK_TITLES[2]!, locale);
  if (kills >= 90) return pick(RANK_TITLES[3]!, locale);
  if (kills >= 35) return pick(RANK_TITLES[4]!, locale);
  return pick(RANK_TITLES[5]!, locale);
}

export function isRiotFrontBlock(bulletVx: number, bulletVy: number, riotAim: number): boolean {
  const dot = bulletVx * Math.cos(riotAim) + bulletVy * Math.sin(riotAim);
  return dot <= 0;
}

export function areAllUpgradesMaxed(
  weaponLevels: Partial<Record<WeaponId, number>>,
  passiveRanks: Record<PassiveId, number>,
  unlockedUpgrades?: ReadonlySet<WeaponId | PassiveId>,
): boolean {
  return (
    !WEAPONS.some((w) => {
      const owned = weaponLevels[w.id] ?? 0;
      if (unlockedUpgrades && owned === 0 && !unlockedUpgrades.has(w.id)) return false;
      return owned < WEAPON_MAX_RANK;
    }) &&
    !PASSIVES.some((p) => {
      const owned = passiveRanks[p.id] ?? 0;
      if (unlockedUpgrades && owned === 0 && !unlockedUpgrades.has(p.id)) return false;
      return owned < PASSIVE_MAX_RANK;
    })
  );
}

export function canRerollUpgradeOffers(
  weaponLevels: Partial<Record<WeaponId, number>>,
  passiveRanks: Record<PassiveId, number>,
  currentOfferCount: number,
  unlockedUpgrades?: ReadonlySet<WeaponId | PassiveId>,
  excludeOverflowIds?: ReadonlySet<OverflowUpgradeId>,
): boolean {
  if (currentOfferCount <= 0) return false;
  let coreEligible = 0;
  for (const w of WEAPONS) {
    const owned = weaponLevels[w.id] ?? 0;
    if (unlockedUpgrades && owned === 0 && !unlockedUpgrades.has(w.id)) continue;
    if (owned < WEAPON_MAX_RANK) coreEligible++;
  }
  for (const p of PASSIVES) {
    const owned = passiveRanks[p.id] ?? 0;
    if (unlockedUpgrades && owned === 0 && !unlockedUpgrades.has(p.id)) continue;
    if (owned < PASSIVE_MAX_RANK) coreEligible++;
  }
  if (coreEligible === 0) {
    let overflowEligible = 0;
    for (const id of VETERAN_REQUISITIONS) {
      if (!excludeOverflowIds?.has(id)) overflowEligible++;
    }
    return overflowEligible > currentOfferCount;
  }
  return coreEligible > currentOfferCount;
}

export function rollUpgradeOffers(
  weaponLevels: Partial<Record<WeaponId, number>>,
  passiveRanks: Record<PassiveId, number>,
  rng: () => number = Math.random,
  locale: Locale = getLocale(),
  previousIds?: readonly UpgradeId[],
  unlockedUpgrades?: ReadonlySet<WeaponId | PassiveId>,
  excludeOverflowIds?: ReadonlySet<OverflowUpgradeId>,
): UpgradeOffer[] {
  const newWeapons: UpgradeOffer[] = [];
  const otherPool: UpgradeOffer[] = [];
  let ownedWeaponCount = 0;

  for (const w of WEAPONS) {
    const owned = weaponLevels[w.id] ?? 0;
    if (owned > 0) ownedWeaponCount++;
    if (unlockedUpgrades && owned === 0 && !unlockedUpgrades.has(w.id)) continue;
    if (owned === 0) newWeapons.push(offerFor(w.id, 1, locale));
    else if (owned < WEAPON_MAX_RANK) otherPool.push(offerFor(w.id, owned + 1, locale));
  }
  for (const p of PASSIVES) {
    const owned = passiveRanks[p.id] ?? 0;
    if (unlockedUpgrades && owned === 0 && !unlockedUpgrades.has(p.id)) continue;
    if (owned < PASSIVE_MAX_RANK) otherPool.push(offerFor(p.id, owned + 1, locale));
  }

  const shuffle = <T>(arr: T[]) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i]!;
      arr[i] = arr[j]!;
      arr[j] = tmp;
    }
  };

  const isSameSet = (picks: UpgradeOffer[]) => {
    if (!previousIds || previousIds.length !== picks.length) return false;
    for (let i = 0; i < picks.length; i++) {
      if (!previousIds.includes(picks[i]!.id)) return false;
    }
    return true;
  };

  // Early-build protection: while Pavel has fewer than 3 weapons, guarantee at least 1 new weapon choice!
  if (ownedWeaponCount < 3 && newWeapons.length > 0) {
    const totalEligible = newWeapons.length + otherPool.length;
    for (let attempt = 0; attempt < 4; attempt++) {
      const nw = [...newWeapons];
      const op = [...otherPool];
      shuffle(nw);
      const guaranteed = nw.pop()!;
      const rest = [...nw, ...op];
      shuffle(rest);
      const picks = [guaranteed, ...rest.slice(0, 2)];
      if (totalEligible <= 3 || !isSameSet(picks) || attempt === 3) return picks;
    }
  }

  const pool = [...newWeapons, ...otherPool];
  if (pool.length > 0) {
    for (let attempt = 0; attempt < 4; attempt++) {
      shuffle(pool);
      const picks = pool.length >= 3 ? pool.slice(0, 3) : pool;
      if (pool.length <= 3 || !isSameSet(picks) || attempt === 3) return picks;
    }
  }

  // All core upgrades maxed: roll up to 3 distinct cards from Veteran Requisition overflow pool
  const overflowPool = VETERAN_REQUISITIONS.filter((id) => !excludeOverflowIds?.has(id)).map((id) =>
    offerFor(id, 1, locale),
  );
  for (let attempt = 0; attempt < 4; attempt++) {
    shuffle(overflowPool);
    const picks = overflowPool.slice(0, 3);
    if (overflowPool.length <= 3 || !isSameSet(picks) || attempt === 3) return picks;
  }
  return overflowPool.slice(0, 3);
}

/**
 * Safely identifies the non-target object in a Phaser Arcade Physics overlap/collider callback,
 * guarding against Phaser's internal (group, sprite) -> (sprite, groupChild) argument swap.
 */
export function resolveOverlapPartner<T>(self: T, a: T, b: T): T | null {
  if (a === self && b !== self) return b;
  if (b === self && a !== self) return a;
  return null;
}

export const FLANNEL_FEAR_BASE_RADIUS = 235;
export const FLANNEL_FEAR_BASE_SEC = 2.4;
export const FLANNEL_FEAR_MAX_SEC = 4.2;
export const PANICKED_DAMAGE_VULN_MUL = 1.35;

/**
 * Infantry, light motorized units (Golf Carts, Storm-Scooters), Riot Troopers, and K-9s
 * can suffer a morale break ("Flannel Fear") and rout in panic.
 * Heavy enclosed armor (Turtle Tanks, MT-LBs, Bukhankas), Kamikaze drones, and Bosses cannot panic.
 */
export function canEnemyPanic(kind: Kind): boolean {
  return (
    kind === "conscript" ||
    kind === "tiktok" ||
    kind === "scooter" ||
    kind === "cart" ||
    kind === "riot" ||
    kind === "dog" ||
    kind === "bear" ||
    kind === "sapling" ||
    kind === "cossack"
  );
}

/**
 * Computes the Flannel Fear terror shockwave emitted when General Pavel detonates an Article 5 Ambush.
 * The fear radius extends well beyond the lethal core blast so outer-ring survivors rout in wide-eyed terror.
 */
export function computeFlannelFearProfile(
  ambushStacks: number,
  lumberjackRank: number,
  baitedEnemies: number,
): {
  radius: number;
  durationSec: number;
  fleeSpeedMul: number;
  lootDropChance: number;
} {
  const stacks = Math.max(0, Math.floor(ambushStacks));
  const lumber = Math.max(0, Math.floor(lumberjackRank));
  const baited = Math.max(0, Math.floor(baitedEnemies));
  const radius = FLANNEL_FEAR_BASE_RADIUS + stacks * 26 + lumber * 30 + Math.min(60, baited * 4);
  const rawSec = FLANNEL_FEAR_BASE_SEC + stacks * 0.24 + lumber * 0.22 + (baited >= 4 ? 0.35 : 0);
  const durationSec = Math.min(FLANNEL_FEAR_MAX_SEC, Number(rawSec.toFixed(2)));
  return {
    radius,
    durationSec,
    fleeSpeedMul: 1.32,
    lootDropChance: Math.min(0.65, 0.3 + stacks * 0.05),
  };
}

/**
 * Destroying a heavy vehicle or boss triggers a localized Morale Collapse shockwave
 * that panics nearby infantry and light escorts.
 */
export function computeCommanderKillFear(deadKind: Kind): {
  triggersFear: boolean;
  radius: number;
  durationSec: number;
} {
  if (
    deadKind === "boss" ||
    deadKind === "prigozhin" ||
    deadKind === "mech" ||
    deadKind === "volokov" ||
    deadKind === "babayaga" ||
    deadKind === "catherine" ||
    deadKind === "kadyrov" ||
    deadKind === "balloon_tank" ||
    deadKind === "vladimir"
  ) {
    return {
      triggersFear: true,
      radius:
        deadKind === "mech" ||
        deadKind === "volokov" ||
        deadKind === "babayaga" ||
        deadKind === "catherine" ||
        deadKind === "kadyrov" ||
        deadKind === "balloon_tank" ||
        deadKind === "vladimir"
          ? 440
          : 330,
      durationSec: deadKind === "balloon_tank" ? 4.5 : 3.5,
    };
  }
  if (deadKind === "turtle" || deadKind === "mtlb") {
    return { triggersFear: true, radius: 215, durationSec: 2.6 };
  }
  if (deadKind === "general") {
    return { triggersFear: true, radius: 245, durationSec: 2.8 };
  }
  if (deadKind === "bukhanka") {
    return { triggersFear: true, radius: 175, durationSec: 2.3 };
  }
  return { triggersFear: false, radius: 0, durationSec: 0 };
}

/**
 * Panicked invaders take +35% bonus rout damage ("Back-in-the-Fight" reward),
 * and panicked Riot Shield troopers drop their frontal guard while fleeing!
 */
export function computePanickedDamageMultiplier(isPanicked: boolean): number {
  return isPanicked ? PANICKED_DAMAGE_VULN_MUL : 1;
}

/**
 * Computes bowling-pin stampede collision damage, knockback, and contagious panic transfer
 * when a fleeing panicked unit slams into another enemy formation.
 */
export function computeStampedeImpact(
  fleeingKind: Kind,
  victimKind: Kind,
  pressure: number,
): {
  damage: number;
  knockback: number;
  contagiousPanicSec: number;
} {
  const safePressure = Math.max(1, pressure);
  const isHeavyStampede =
    fleeingKind === "cart" || fleeingKind === "scooter" || fleeingKind === "bear";
  const baseDmg = isHeavyStampede ? 26 : 12;
  const knockback = isHeavyStampede ? 210 : 135;
  const canSpread =
    isHeavyStampede &&
    canEnemyPanic(victimKind) &&
    victimKind !== "cart" &&
    victimKind !== "scooter" &&
    victimKind !== "bear";
  return {
    damage: Math.round(baseDmg * safePressure),
    knockback,
    contagiousPanicSec: canSpread ? 1.4 : 0,
  };
}

export const SUNFLOWER_COVER_RADIUS = 64;
export const SUNFLOWER_MIN_BLOOM_SPACING = 66;
export const SUNFLOWER_MAX_DYNAMIC_BLOOMS = 64;
export const SUNFLOWER_STEALTH_DRAIN_MUL = 0.7;
export const SUNFLOWER_LOUD_RECHARGE_MUL = 1.35;
export const SUNFLOWER_STACK_SPEED_MUL = 1.25;

export interface SunflowerPatchSpec {
  x: number;
  y: number;
  r: number;
  dynamic?: boolean;
}

/**
 * Checks whether (x, y) lies within any sunflower patch's camouflage radius (zero heap allocations).
 */
export function isInsideSunflowerCover(
  x: number,
  y: number,
  patches: readonly SunflowerPatchSpec[],
): boolean {
  for (let i = 0; i < patches.length; i++) {
    const p = patches[i]!;
    const dx = x - p.x;
    const dy = y - p.y;
    if (dx * dx + dy * dy <= p.r * p.r) {
      return true;
    }
  }
  return false;
}

/**
 * Standing inside Living Sunflowers grants tactical camouflage:
 * -30% Flannel Stealth battery drain, +35% loud battery recharge, and +25% faster Article 5 stacking.
 */
export function computeSunflowerCoverMultipliers(inSunflower: boolean): {
  drainMul: number;
  rechargeMul: number;
  stackRateMul: number;
} {
  if (!inSunflower) {
    return { drainMul: 1, rechargeMul: 1, stackRateMul: 1 };
  }
  return {
    drainMul: SUNFLOWER_STEALTH_DRAIN_MUL,
    rechargeMul: SUNFLOWER_LOUD_RECHARGE_MUL,
    stackRateMul: SUNFLOWER_STACK_SPEED_MUL,
  };
}

/**
 * Pocket Seeds ("Kill-Bloom"): Article 5 Ambush kills and heavy armor / boss kills
 * always sprout fresh sunflowers where invaders fell; loud skirmish kills sprout every 4th kill.
 * During Flannel Stealth, only heavy/commander/boss kills bloom sunflowers.
 */
export function shouldTriggerKillBloom(
  deadKind: Kind,
  totalKills: number,
  isAmbushActive: boolean,
  isStealth = false,
  sunflowerRank = 0,
): boolean {
  if (isAmbushActive) return true;
  if (
    deadKind === "turtle" ||
    deadKind === "mtlb" ||
    deadKind === "bukhanka" ||
    deadKind === "bear" ||
    deadKind === "general" ||
    deadKind === "boss" ||
    deadKind === "prigozhin" ||
    deadKind === "mech" ||
    deadKind === "volokov" ||
    deadKind === "babayaga" ||
    deadKind === "catherine" ||
    deadKind === "kadyrov" ||
    deadKind === "balloon_tank" ||
    deadKind === "vladimir"
  ) {
    return true;
  }
  if (isStealth) return false;
  const step = getSunflowerBloomKillStep(sunflowerRank);
  return totalKills > 0 && totalKills % step === 0;
}

/**
 * Ensures Kill-Bloom patches respect world margins, total dynamic cap, and minimum spacing
 * so newly sprouted sunflowers blanket open ground evenly without overlapping clutter.
 */
export function canPlaceKillBloom(
  x: number,
  y: number,
  patches: readonly SunflowerPatchSpec[],
  existingDynamicCount: number,
  maxDynamicBlooms = SUNFLOWER_MAX_DYNAMIC_BLOOMS,
  minSpacing = SUNFLOWER_MIN_BLOOM_SPACING,
  worldSize = 3600,
): boolean {
  if (existingDynamicCount >= maxDynamicBlooms) return false;
  const margin = 80;
  if (x < margin || y < margin || x > worldSize - margin || y > worldSize - margin) {
    return false;
  }
  const minDistSq = minSpacing * minSpacing;
  for (let i = 0; i < patches.length; i++) {
    const p = patches[i]!;
    const dx = x - p.x;
    const dy = y - p.y;
    if (dx * dx + dy * dy < minDistSq) {
      return false;
    }
  }
  return true;
}

export const RALLY_FLAG_RADIUS = 165;
export const RALLY_CAPTURE_SEC = 3.5;
export const RALLY_AMBUSH_PROGRESS_BOOST = 0.55;
export const RALLY_DECAY_PER_SEC = 0.06;
export const RALLY_AURA_DMG_BONUS = 0.15;
export const RALLY_AURA_RATE_BONUS = 0.25;
export const RALLY_LIBERATION_GLOBAL_DMG_PER_FLAG = 0.05;

export interface RallyFlagState {
  id: string;
  zoneId: string;
  name: string;
  x: number;
  y: number;
  radius: number;
  liberated: boolean;
  progress: number;
}

/**
 * Steps a single occupied Rally Flag's liberation progress smoothly.
 * Standing inside raises the blue-and-gold banner (faster during Ambush Overdrive);
 * stepping outside decays uncaptured progress slowly so flanking/kiting stays viable.
 */
export function stepRallyFlagCapture(
  flag: RallyFlagState,
  playerX: number,
  playerY: number,
  dt: number,
  ambushActive: boolean,
  captureRateMul = 1,
): { justLiberated: boolean; inside: boolean } {
  const dx = playerX - flag.x;
  const dy = playerY - flag.y;
  const inside = dx * dx + dy * dy <= flag.radius * flag.radius;

  if (flag.liberated) {
    flag.progress = 1;
    return { justLiberated: false, inside };
  }

  if (inside) {
    const rate =
      (1 / RALLY_CAPTURE_SEC) * (ambushActive ? 1.45 : 1) * Math.max(0.1, captureRateMul);
    flag.progress = Math.min(1, flag.progress + rate * dt);
    if (flag.progress >= 1) {
      flag.liberated = true;
      flag.progress = 1;
      return { justLiberated: true, inside: true };
    }
    return { justLiberated: false, inside: true };
  }

  if (flag.progress > 0) {
    flag.progress = Math.max(0, flag.progress - RALLY_DECAY_PER_SEC * dt);
  }
  return { justLiberated: false, inside: false };
}

export const RALLY_FLAG_KILL_PROGRESS_BOOST = 0.08;

/**
 * Detonating an Article 5 Ambush inside an occupied flagpole's perimeter surges
 * liberation progress immediately (+55%), rewarding aggressive decoy plays!
 */
export function applyAmbushToRallyFlag(
  flag: RallyFlagState,
  originX: number,
  originY: number,
): boolean {
  if (flag.liberated) return false;
  const dx = originX - flag.x;
  const dy = originY - flag.y;
  const triggerR = flag.radius + 36;
  if (dx * dx + dy * dy > triggerR * triggerR) return false;

  flag.progress = Math.min(1, flag.progress + RALLY_AMBUSH_PROGRESS_BOOST);
  if (flag.progress >= 1) {
    flag.liberated = true;
    flag.progress = 1;
    return true;
  }
  return false;
}

/**
 * Eliminating an invader while fighting inside or near an occupied stronghold flagpole
 * surges liberation progress by +8% (+20% for Generals, heavy armor, or bosses).
 * Returns the flag that just reached 100% liberation (if any) and whether any flag gained progress.
 */
export function applyKillToRallyFlag(
  flag: RallyFlagState,
  killX: number,
  killY: number,
  playerX: number,
  playerY: number,
  deadKind: Kind,
): { progressed: boolean; justLiberated: boolean } {
  if (flag.liberated) return { progressed: false, justLiberated: false };
  const playerRange = flag.radius + 45;
  const killRange = flag.radius + 95;
  const pDx = playerX - flag.x;
  const pDy = playerY - flag.y;
  if (pDx * pDx + pDy * pDy > playerRange * playerRange) {
    return { progressed: false, justLiberated: false };
  }
  const kDx = killX - flag.x;
  const kDy = killY - flag.y;
  if (kDx * kDx + kDy * kDy > killRange * killRange) {
    return { progressed: false, justLiberated: false };
  }

  const isHighValue =
    deadKind === "general" ||
    deadKind === "turtle" ||
    deadKind === "mtlb" ||
    deadKind === "bukhanka" ||
    deadKind === "bear" ||
    deadKind === "boss" ||
    deadKind === "prigozhin" ||
    deadKind === "mech" ||
    deadKind === "volokov" ||
    deadKind === "babayaga" ||
    deadKind === "catherine" ||
    deadKind === "kadyrov" ||
    deadKind === "balloon_tank" ||
    deadKind === "vladimir";
  const boost = isHighValue ? 0.2 : RALLY_FLAG_KILL_PROGRESS_BOOST;
  flag.progress = Math.min(1, flag.progress + boost);
  if (flag.progress >= 1) {
    flag.liberated = true;
    flag.progress = 1;
    return { progressed: true, justLiberated: true };
  }
  return { progressed: true, justLiberated: false };
}

/**
 * Computes offensive multipliers granted by active Ukrainian Rally Flag cover and liberated strongholds:
 * - Standing inside any liberated flag aura gives +15% Damage and +25% Fire Rate
 * - Each liberated stronghold adds +5% permanent global damage across the entire map.
 */
export function computeRallyBuffMultipliers(
  inLiberatedAura: boolean,
  liberatedCount: number,
): { dmgMul: number; rateMul: number } {
  const flags = Math.max(0, liberatedCount);
  const globalDmg = 1 + flags * RALLY_LIBERATION_GLOBAL_DMG_PER_FLAG;
  const auraDmg = inLiberatedAura ? 1 + RALLY_AURA_DMG_BONUS : 1;
  const auraRate = inLiberatedAura ? 1 + RALLY_AURA_RATE_BONUS : 1;
  return {
    dmgMul: globalDmg * auraDmg,
    rateMul: auraRate,
  };
}

/**
 * Finds the nearest unliberated occupied stronghold flagpole to guide edge-of-screen compass chevrons.
 */
export function findNearestOccupiedFlag(
  playerX: number,
  playerY: number,
  flags: readonly RallyFlagState[],
): { flag: RallyFlagState; dist: number; angle: number } | null {
  let best: RallyFlagState | null = null;
  let bestDistSq = Infinity;
  for (let i = 0; i < flags.length; i++) {
    const f = flags[i]!;
    if (f.liberated) continue;
    const dx = f.x - playerX;
    const dy = f.y - playerY;
    const dSq = dx * dx + dy * dy;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      best = f;
    }
  }
  if (!best) return null;
  return {
    flag: best,
    dist: Math.sqrt(bestDistSq),
    angle: Math.atan2(best.y - playerY, best.x - playerX),
  };
}

export function computeVeraDecoyRadiusMul(rank: number): number {
  const r = Math.max(0, Math.min(5, Math.floor(rank)));
  return 1 + r * VERA_DECOY_RADIUS_PER_RANK;
}

export function computeVeraStaggerDurationMul(rank: number): number {
  const r = Math.max(0, Math.min(5, Math.floor(rank)));
  return 1 + r * VERA_STAGGER_EXTEND_PER_RANK;
}

export function computeVeraTargetDamageMul(
  kind: Kind,
  isStaggeredOrWeakspot: boolean,
  rank: number,
): number {
  const r = Math.max(0, Math.min(5, Math.floor(rank)));
  if (r <= 0) return 1;
  if (kind === "dog" || kind === "ninja" || kind === "kunoichi" || isStaggeredOrWeakspot) {
    return 1 + r * VERA_MARKED_DMG_PER_RANK;
  }
  return 1;
}

export function computeSunflowerDiplomacyBonus(
  active: boolean,
  rank: number,
): { dmgMul: number; moveSpeedMul: number } {
  const r = Math.max(0, Math.min(5, Math.floor(rank)));
  if (!active || r <= 0) return { dmgMul: 1, moveSpeedMul: 1 };
  const bonus = r * SUNFLOWER_TEMPO_BONUS_PER_RANK;
  return { dmgMul: 1 + bonus, moveSpeedMul: 1 + bonus };
}

export function computeSunflowerCaptureRateMul(rank: number): number {
  const r = Math.max(0, Math.min(5, Math.floor(rank)));
  return 1 + r * SUNFLOWER_CAPTURE_RATE_PER_RANK;
}

export function computeSunflowerPatchRadiusMul(rank: number): number {
  const r = Math.max(0, Math.min(5, Math.floor(rank)));
  return 1 + r * SUNFLOWER_PATCH_RADIUS_PER_RANK;
}

export function computeSandalsMoveSpeedMul(rank: number): number {
  const r = Math.max(0, Math.min(5, Math.floor(rank)));
  return 1 + r * SANDALS_SPEED_PER_RANK;
}

export function computeSandalsHazardResist(rank: number): number {
  const r = Math.max(0, Math.min(5, Math.floor(rank)));
  return Math.min(1, r * SANDALS_HAZARD_RESIST_PER_RANK);
}
