import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  areAllUpgradesMaxed,
  canEnemyChaseLoot,
  canEnemyHarmInStealth,
  canEnterStealth,
  canGeneralRallyEnemy,
  canReceiveGeneralCommand,
  canRerollUpgradeOffers,
  computeAmbushLureBonus,
  computeBossPunctureResult,
  computeCritProfile,
  computeDamageMultipliers,
  computeEnemyDamageScale,
  computeEnemySpeedScale,
  computeGeneralCommandSpeedMultiplier,
  computeGeneralHp,
  computeIncomingPlayerDamage,
  computeKillBatteryRefund,
  computePressure,
  computeRankTitle,
  computeWave,
  findRallyingGeneral,
  GENERAL_BASE_HP,
  GENERAL_COMMAND_RADIUS,
  GENERAL_COMMAND_SPEED_MUL,
  GENERAL_RALLY_RADIUS,
  HARDCORE_BASE_BATTERY,
  HARDCORE_BASE_HP,
  HARDCORE_BASE_RECHARGE,
  isCovertWeapon,
  isRiotFrontBlock,
  nextXpNeed,
  POST_HIT_INVULN_SEC,
  resolveOverlapPartner,
  rollUpgradeOffers,
} from "./rules";
import { PASSIVE_MAX_RANK, PASSIVES, WEAPON_MAX_RANK, WEAPONS } from "./catalog";
import {
  ENEMY_VISUAL_SPECS,
  getEnemyAnimFrame,
  getEnemyTextureKey,
} from "./graphics/parodyPalettes";

describe("game rules", () => {
  it("computes balanced XP curve, wave, speed scale, enemy damage scale, and pressure", () => {
    assert.equal(HARDCORE_BASE_HP, 135);
    assert.equal(HARDCORE_BASE_BATTERY, 4.8);
    assert.equal(HARDCORE_BASE_RECHARGE, 1.05);

    assert.equal(nextXpNeed(1), 23);
    assert.equal(nextXpNeed(2), 37);
    assert.equal(nextXpNeed(5), 89);
    assert.ok(nextXpNeed(10) > nextXpNeed(5) * 2);

    assert.equal(computeWave(0), 1);
    assert.equal(computeWave(29.9), 1);
    assert.equal(computeWave(30), 2);
    assert.equal(computeWave(300), 11);

    assert.equal(computePressure(0), 1);
    assert.ok(computePressure(60) > 1.55 && computePressure(60) < 1.7);
    assert.ok(computePressure(180) > 3.05 && computePressure(180) < 3.3);
    assert.ok(computePressure(300) > 5.0 && computePressure(300) < 5.3);

    assert.equal(computeEnemySpeedScale(0), 1);
    assert.ok(Math.abs(computeEnemySpeedScale(150) - 1.11) < 1e-6);
    assert.ok(Math.abs(computeEnemySpeedScale(300) - 1.22) < 1e-6);
    assert.ok(Math.abs(computeEnemySpeedScale(600) - 1.22) < 1e-6);

    assert.equal(computeEnemyDamageScale(0), 1);
    assert.ok(Math.abs(computeEnemyDamageScale(150) - 1.475) < 1e-6);
    assert.ok(Math.abs(computeEnemyDamageScale(300) - 1.95) < 1e-6);
    assert.ok(Math.abs(computeEnemyDamageScale(600) - 1.95) < 1e-6);

    // Late-game boss slam (26 base) hits hard without unfairly one-shotting base HP
    const finaleSlam = 26 * computeEnemyDamageScale(300);
    assert.ok(finaleSlam >= 48 && finaleSlam < HARDCORE_BASE_HP * 0.5);
  });

  it("computes balanced ambush, combo, beer rage multipliers, crit profiles, kill refunds, and lure jackpots", () => {
    const idle = computeDamageMultipliers(false, 4, 0, 0);
    assert.equal(idle.dmgMul, 1);
    assert.equal(idle.rateMul, 1);
    assert.equal(idle.areaMul, 1);

    const comboOnly = computeDamageMultipliers(false, 4, 20, 0);
    assert.ok(comboOnly.dmgMul > 1.2);
    assert.equal(comboOnly.areaMul, 1);

    const ambush = computeDamageMultipliers(true, 4, 0, 5.5);
    assert.ok(Math.abs(ambush.dmgMul - 2.52 * 1.45) < 1e-6);
    assert.ok(Math.abs(ambush.rateMul - 1.96 * 1.65) < 1e-6);
    assert.ok(Math.abs(ambush.areaMul - 1.88) < 1e-6);

    const normalCrit = computeCritProfile(false);
    const ambushCrit = computeCritProfile(true);
    assert.equal(normalCrit.chance, 0.15);
    assert.equal(ambushCrit.chance, 0.38);
    assert.ok(ambushCrit.multiplier >= normalCrit.multiplier);

    assert.equal(computeKillBatteryRefund(true, 3), 0);
    assert.ok(computeKillBatteryRefund(false, 0) > 0);
    assert.ok(computeKillBatteryRefund(false, 2) > computeKillBatteryRefund(false, 0));

    const smallLure = computeAmbushLureBonus(2);
    assert.equal(smallLure.jackpot, false);
    assert.equal(smallLure.damageMul, 1);

    const bigLure = computeAmbushLureBonus(10);
    assert.equal(bigLure.jackpot, true);
    assert.ok(bigLure.damageMul > 1.25);
    assert.ok(bigLure.batteryRefund > 0.7);
    assert.ok(bigLure.comboBonus >= 5);
  });

  it("enforces stealth cooldown gating, 35% Beer Rage damage reduction, and 3-hit S-400 puncture thresholds", () => {
    assert.equal(canEnterStealth(2.0, 0, 0), true);
    assert.equal(canEnterStealth(0.2, 0, 0), false);
    assert.equal(canEnterStealth(4.0, 0.5, 0), false);
    assert.equal(canEnterStealth(4.0, 0, 0.4), false);

    assert.equal(computeIncomingPlayerDamage(20, 0), 20);
    assert.ok(Math.abs(computeIncomingPlayerDamage(20, 3.5) - 13) < 1e-6);
    assert.equal(computeIncomingPlayerDamage(0, 3.5), 0);

    const firstHit = computeBossPunctureResult(1000, 1000);
    assert.equal(firstHit.popped, false);
    assert.equal(firstHit.damage, 350);
    assert.equal(firstHit.remainingHp, 650);

    const secondHit = computeBossPunctureResult(firstHit.remainingHp, 1000);
    assert.equal(secondHit.popped, false);
    assert.equal(secondHit.damage, 350);
    assert.equal(secondHit.remainingHp, 300);

    const finishHit = computeBossPunctureResult(secondHit.remainingHp, 1000);
    assert.equal(finishHit.popped, true);
    assert.equal(finishHit.remainingHp, 0);

    assert.equal(canEnemyHarmInStealth("dog"), true);
    assert.equal(canEnemyHarmInStealth("conscript"), false);
    assert.equal(canEnemyHarmInStealth("kamikaze"), false);
    assert.equal(canEnemyHarmInStealth("prigozhin"), false);
    assert.equal(canEnemyHarmInStealth("mech"), false);
    assert.equal(canEnemyHarmInStealth("volokov"), false);
    assert.equal(canEnemyHarmInStealth("bear"), false);
    assert.equal(canEnemyHarmInStealth("boss"), false);
    assert.equal(canEnemyHarmInStealth("balloon_tank"), false);
    assert.equal(canEnemyHarmInStealth("tiktok"), false);
    assert.equal(POST_HIT_INVULN_SEC, 1.05);
  });

  it("assigns rank titles by kills and victory flag", () => {
    assert.equal(computeRankTitle(0, false), "APPRENTICE GENERAL");
    assert.equal(computeRankTitle(35, false), "WASHING MACHINE TACTICIAN");
    assert.equal(computeRankTitle(90, false), "FRONT-LINE BADASS");
    assert.equal(computeRankTitle(180, false), "ARTICLE 5 COMMANDER");
    assert.equal(computeRankTitle(300, false), "SUPREME FLANNEL WARLORD");
    assert.equal(computeRankTitle(5, true), "SUPREME ALLIED FIELD MARSHAL");
  });

  it("detects riot shield frontal blocks vs backstabs", () => {
    // Riot facing right (aim = 0), bullet traveling left (vx = -100, vy = 0) hits front -> blocked
    assert.equal(isRiotFrontBlock(-100, 0, 0), true);
    // Bullet traveling right (vx = 100, vy = 0) hits from behind -> not blocked
    assert.equal(isRiotFrontBlock(100, 0, 0), false);
    // Grazing perpendicular bullet (dot === 0) -> blocked
    assert.equal(isRiotFrontBlock(0, 100, 0), true);
  });

  it("guarantees a new weapon offer early on, rolls up to 3 unmaxed offers, and falls back to 3-card Veteran Requisition when maxed", () => {
    const zeroPassives = {
      lumberjack: 0,
      pilsner: 0,
      nafo: 0,
      ghost: 0,
      optics: 0,
      logistics: 0,
      vera: 0,
      sunflower: 0,
      sandals: 0,
    };
    const offers = rollUpgradeOffers({ bren: 1 }, zeroPassives, () => 0.99);
    assert.equal(offers.length, 3);
    assert.ok(
      offers.some((o) => o.kind === "weapon" && o.rank === 1),
      "Early build with <3 weapons must always include at least one brand-new weapon",
    );
    assert.equal(areAllUpgradesMaxed({ bren: 1 }, zeroPassives), false);

    const maxWeapons = Object.fromEntries(WEAPONS.map((w) => [w.id, WEAPON_MAX_RANK]));
    const maxPassives = Object.fromEntries(
      PASSIVES.map((p) => [p.id, PASSIVE_MAX_RANK]),
    ) as typeof zeroPassives;
    assert.equal(areAllUpgradesMaxed(maxWeapons, maxPassives), true);
    const maxedOffers = rollUpgradeOffers(maxWeapons, maxPassives);
    assert.equal(maxedOffers.length, 3);
    assert.ok(maxedOffers.every((o) => o.kind === "overflow"));
    assert.equal(new Set(maxedOffers.map((o) => o.id)).size, 3);
  });

  it("steepens XP curve gently after level 15 while keeping levels 1-15 unchanged", () => {
    // Levels 1-15 follow base formula: round(12 + L*11 + floor(L^2 * 0.9))
    assert.equal(nextXpNeed(1), 23);
    assert.equal(nextXpNeed(15), 12 + 15 * 11 + Math.floor(225 * 0.9));
    // Level 16+ adds gentle quadratic ramp
    assert.ok(nextXpNeed(20) > 12 + 20 * 11 + Math.floor(400 * 0.9));
    assert.ok(nextXpNeed(30) > nextXpNeed(20));
  });

  it("classifies new weapons covert status and gates rerolls when pool has no alternatives", () => {
    assert.equal(isCovertWeapon("knife"), true);
    assert.equal(isCovertWeapon("spy"), true);
    assert.equal(isCovertWeapon("flagpole"), false);
    assert.equal(isCovertWeapon("cz75"), true);
    assert.equal(isCovertWeapon("viktor"), false);

    const maxWeapons = Object.fromEntries(WEAPONS.map((w) => [w.id, WEAPON_MAX_RANK]));
    const maxPassives = Object.fromEntries(PASSIVES.map((p) => [p.id, PASSIVE_MAX_RANK])) as {
      lumberjack: number;
      pilsner: number;
      nafo: number;
      ghost: number;
      optics: number;
      logistics: number;
      vera: number;
      sunflower: number;
      sandals: number;
    };
    // 4 Veteran Requisition cards > 3 offered -> reroll allowed
    assert.equal(canRerollUpgradeOffers(maxWeapons, maxPassives, 3), true);

    // Only 2 core upgrades left -> 2 <= 2 -> reroll disabled
    const almostMaxWeapons = { ...maxWeapons, flagpole: WEAPON_MAX_RANK - 1 };
    const almostMaxPassives = { ...maxPassives, optics: PASSIVE_MAX_RANK - 1 };
    assert.equal(canRerollUpgradeOffers(almostMaxWeapons, almostMaxPassives, 2), false);

    // Anti-duplicate reroll in Veteran Requisition returns a different 3-card set
    const first = rollUpgradeOffers(maxWeapons, maxPassives, () => 0.1);
    const second = rollUpgradeOffers(
      maxWeapons,
      maxPassives,
      () => 0.85,
      "en",
      first.map((o) => o.id),
    );
    const firstKey = first
      .map((o) => o.id)
      .sort()
      .join(",");
    const secondKey = second
      .map((o) => o.id)
      .sort()
      .join(",");
    assert.notEqual(secondKey, firstKey);

    // Progressive unlock gating: only offers starter/unlocked upgrades plus already-owned items
    const starterOnly = new Set<"bren" | "artillery" | "knife" | "lumberjack" | "pilsner" | "nafo">(
      ["bren", "artillery", "knife", "lumberjack", "pilsner", "nafo"],
    );
    const zeroPassives = {
      lumberjack: 0,
      pilsner: 0,
      nafo: 0,
      ghost: 0,
      optics: 0,
      logistics: 0,
      vera: 0,
      sunflower: 0,
      sandals: 0,
    };
    const starterOffers = rollUpgradeOffers(
      { bren: 1 },
      zeroPassives,
      () => 0.42,
      "en",
      undefined,
      starterOnly,
    );
    for (const offer of starterOffers) {
      assert.equal(starterOnly.has(offer.id as never), true);
    }
    // Already-owned auto-equipped weapons (e.g. drone in M8) remain upgradable even if not in set
    const withOwnedDrone = rollUpgradeOffers(
      { bren: 5, artillery: 5, knife: 5, drone: 1 },
      { ...zeroPassives, lumberjack: 5, pilsner: 5, nafo: 5 },
      () => 0.1,
      "en",
      undefined,
      starterOnly,
    );
    assert.equal(
      withOwnedDrone.some((o) => o.id === "drone"),
      true,
    );
  });

  it("defines complete Russian army parody uniform and vehicle specs and alternates animation and <50% HP damage frames", () => {
    const kinds = Object.keys(ENEMY_VISUAL_SPECS) as Array<keyof typeof ENEMY_VISUAL_SPECS>;
    assert.equal(kinds.length, 30);
    for (const k of kinds) {
      const spec = ENEMY_VISUAL_SPECS[k];
      assert.ok(spec.uniformSummary.length > 20);
      assert.ok(spec.shadowWidth > 0 && spec.shadowHeight > 0);
      assert.ok(spec.animFps >= 5);
    }
    assert.equal(ENEMY_VISUAL_SPECS.cart.exhaustPuffs, true);
    assert.equal(ENEMY_VISUAL_SPECS.turtle.exhaustPuffs, true);
    assert.equal(ENEMY_VISUAL_SPECS.bukhanka.exhaustPuffs, true);
    assert.equal(ENEMY_VISUAL_SPECS.mtlb.exhaustPuffs, true);
    assert.equal(ENEMY_VISUAL_SPECS.volokov.exhaustPuffs, true);
    assert.equal(ENEMY_VISUAL_SPECS.bear.hasDamageState, true);
    assert.equal(ENEMY_VISUAL_SPECS.volokov.hasDamageState, true);
    assert.equal(ENEMY_VISUAL_SPECS.balloon_tank.hasDamageState, true);
    assert.equal(ENEMY_VISUAL_SPECS.vladimir.hasDamageState, true);
    assert.equal(getEnemyAnimFrame("turtle", 0, 0), 0);
    assert.equal(getEnemyAnimFrame("turtle", 0.1, 0), 1);

    // Healthy vs <50% HP Battle-Damaged directional texture key switching
    assert.equal(getEnemyTextureKey("bukhanka", "bukhanka", 80, 100, 0, 0, 1), "bukhanka_r_0");
    assert.equal(getEnemyTextureKey("bukhanka", "bukhanka", 80, 100, 0, 0, -1), "bukhanka_l_0");
    assert.equal(getEnemyTextureKey("bukhanka", "bukhanka", 49, 100, 0, 0, 1), "bukhanka_dmg_r_0");
    assert.equal(
      getEnemyTextureKey("bukhanka", "bukhanka", 49, 100, 0.1, 0, -1),
      "bukhanka_dmg_l_1",
    );
    assert.equal(getEnemyTextureKey("bear", "bear", 80, 100, 0, 0, 1), "bear_r_0");
    assert.equal(getEnemyTextureKey("bear", "bear", 40, 100, 0, 0, -1), "bear_dmg_l_0");
    assert.equal(getEnemyTextureKey("scooter", "scooter", 20, 100, 0, 0, -1), "scooter_l_0");
    assert.equal(getEnemyTextureKey("general", "general", 80, 100, 0, 0, 1), "general_r_0");
    assert.equal(getEnemyTextureKey("general", "general", 40, 100, 0.2, 0, -1), "general_dmg_l_1");
    assert.equal(getEnemyTextureKey("boss", "boss", 40, 100, 0, 0, 1), "boss_dmg_l_0");
    assert.equal(getEnemyTextureKey("volokov", "volokov", 80, 100, 0, 0, 1), "volokov_r_0");
    assert.equal(getEnemyTextureKey("volokov", "volokov", 40, 100, 0, 0, -1), "volokov_dmg_l_0");
    assert.equal(getEnemyTextureKey("babayaga", "babayaga", 80, 100, 0, 0, 1), "babayaga_r_0");
    assert.equal(getEnemyTextureKey("babayaga", "babayaga", 40, 100, 0, 0, -1), "babayaga_dmg_l_0");
    assert.equal(
      getEnemyTextureKey("balloon_tank", "balloon_tank", 180, 200, 0, 0, 1),
      "balloon_tank_r_0",
    );
    assert.equal(
      getEnemyTextureKey("balloon_tank", "balloon_tank", 80, 200, 0, 0, -1),
      "balloon_tank_dmg_l_0",
    );

    // Safe lookup for "k9" texture alias and unknown kind fallback
    assert.equal(getEnemyAnimFrame("k9", 0, 0), 0);
    assert.equal(getEnemyTextureKey("k9", "k9", 20, 20, 0, 0, 1), "k9_r_0");
    assert.equal(getEnemyAnimFrame("unknown_kind", 0, 0), 0);
  });

  it("resolves the non-self partner from physics overlap callbacks regardless of argument order", () => {
    const player = { id: "player" };
    const shot = { id: "shot" };
    const other = { id: "other" };

    assert.equal(resolveOverlapPartner(player, player, shot), shot);
    assert.equal(resolveOverlapPartner(player, shot, player), shot);
    assert.equal(resolveOverlapPartner(player, player, player), null);
    assert.equal(resolveOverlapPartner(player, shot, other), null);
  });

  it("generates a rich, deterministic multi-biome terrain blueprint with clear spawn and road lanes", async () => {
    const { distToPolyline, generateTerrainBlueprint, isInsideMudBog, resolveActiveZone } =
      await import("./systems/TerrainSystem");

    const bp = generateTerrainBlueprint(3600, 202611);
    assert.equal(bp.zones.length, 5);
    assert.ok(bp.props.length >= 65);
    assert.equal(bp.crates.length, 16);
    assert.equal(bp.bridges.length, 2);
    assert.ok(bp.trenches.length >= 6);
    assert.ok(bp.mudHazards.length >= 6);
    assert.equal(bp.rallyFlags.length, 5);
    assert.equal(bp.rallyFlags.filter((f) => f.liberated).length, 0);
    assert.equal(bp.rallyFlags.filter((f) => !f.liberated).length, 5);
    assert.equal(
      bp.rallyFlags.every((f) => f.progress === 0),
      true,
    );
    // Crossroads flagpole starts near spawn (visible) yet outside idle auto-capture perimeter
    const crossFlag = bp.rallyFlags[0]!;
    assert.ok(Math.hypot(crossFlag.x - 1800, crossFlag.y - 1800) > crossFlag.radius);

    // Spawn area around (1800, 1800) must be completely clear of solid props
    for (const p of bp.props) {
      assert.ok(Math.hypot(p.x - 1800, p.y - 1800) >= 285);
      // Props must not block the winding main roads
      assert.ok(distToPolyline(p.x, p.y, bp.ewRoad) >= 60);
      assert.ok(distToPolyline(p.x, p.y, bp.nsRoad) >= 60);
    }

    // Active zone detection
    const centerZone = resolveActiveZone(1800, 1800, bp.zones);
    assert.equal(centerZone?.id, "crossroads");
    const nwZone = resolveActiveZone(860, 860, bp.zones);
    assert.equal(nwZone?.id, "sunflower_ridge");

    // Rasputitsa mud bog detection
    const firstBog = bp.mudHazards[0]!;
    assert.equal(isInsideMudBog(firstBog.x, firstBog.y, bp.mudHazards), true);
    assert.equal(isInsideMudBog(1800, 1800, bp.mudHazards), false);
  });

  it("generates distinct, spawn-safe terrain blueprints for all 6 campaign Deployment Sectors", async () => {
    const { MISSIONS } = await import("./missions");
    const { distToPolyline, generateTerrainBlueprint, isInsideMudBog, resolveActiveZone } =
      await import("./systems/TerrainSystem");

    const seeds = new Set<number>();
    for (const m of MISSIONS) {
      seeds.add(m.terrain.seed);
      const bp = generateTerrainBlueprint(3600, m.terrain.seed, m.terrain);
      assert.equal(bp.spawnX, m.terrain.spawnX);
      assert.equal(bp.spawnY, m.terrain.spawnY);
      assert.equal(resolveActiveZone(bp.spawnX, bp.spawnY, bp.zones)?.id, m.terrain.sectorId);
      assert.equal(isInsideMudBog(bp.spawnX, bp.spawnY, bp.mudHazards), false);
      assert.ok(distToPolyline(bp.spawnX, bp.spawnY, bp.river) >= 120);
      for (const fl of bp.rallyFlags) {
        assert.ok(Math.hypot(bp.spawnX - fl.x, bp.spawnY - fl.y) > fl.radius);
      }
      for (const p of bp.props) {
        assert.ok(Math.hypot(p.x - bp.spawnX, p.y - bp.spawnY) >= 285);
      }
    }
    assert.equal(seeds.size, MISSIONS.length);
  });

  it("computes Flannel Fear panic susceptibility, ambush terror waves, commander kill morale shock, rout damage bonus, and stampede impacts", async () => {
    const {
      canEnemyPanic,
      computeCommanderKillFear,
      computeFlannelFearProfile,
      computePanickedDamageMultiplier,
      computeStampedeImpact,
      FLANNEL_FEAR_BASE_RADIUS,
      FLANNEL_FEAR_MAX_SEC,
      PANICKED_DAMAGE_VULN_MUL,
    } = await import("./rules");

    // Susceptibility: infantry, riot police, light scooters/carts, dogs, and bear riders panic; heavy armor/drones/bosses do not
    assert.equal(canEnemyPanic("conscript"), true);
    assert.equal(canEnemyPanic("tiktok"), true);
    assert.equal(canEnemyPanic("riot"), true);
    assert.equal(canEnemyPanic("cart"), true);
    assert.equal(canEnemyPanic("scooter"), true);
    assert.equal(canEnemyPanic("dog"), true);
    assert.equal(canEnemyPanic("bear"), true);
    assert.equal(canEnemyPanic("turtle"), false);
    assert.equal(canEnemyPanic("mtlb"), false);
    assert.equal(canEnemyPanic("bukhanka"), false);
    assert.equal(canEnemyPanic("kamikaze"), false);
    assert.equal(canEnemyPanic("boss"), false);
    assert.equal(canEnemyPanic("prigozhin"), false);
    assert.equal(canEnemyPanic("sapling"), true);
    assert.equal(canEnemyPanic("volokov"), false);
    assert.equal(canEnemyPanic("babayaga"), false);

    // Ambush Fear scaling with Article 5 stacks, Lumberjack physique, and baited crowd size
    const baseFear = computeFlannelFearProfile(0, 0, 0);
    assert.equal(baseFear.radius, FLANNEL_FEAR_BASE_RADIUS);
    assert.equal(baseFear.durationSec, 2.4);
    assert.ok(baseFear.fleeSpeedMul > 1.25);

    const chargedFear = computeFlannelFearProfile(5, 2, 8);
    assert.ok(chargedFear.radius > baseFear.radius + 150);
    assert.ok(
      chargedFear.durationSec > baseFear.durationSec &&
        chargedFear.durationSec <= FLANNEL_FEAR_MAX_SEC,
    );
    assert.ok(chargedFear.lootDropChance > baseFear.lootDropChance);

    // Commander / heavy vehicle destruction morale collapse
    const bossFear = computeCommanderKillFear("boss");
    assert.equal(bossFear.triggersFear, true);
    assert.ok(bossFear.radius >= 300);

    const mechFear = computeCommanderKillFear("mech");
    assert.equal(mechFear.triggersFear, true);
    assert.ok(mechFear.radius >= 300);

    const volokovFear = computeCommanderKillFear("volokov");
    assert.equal(volokovFear.triggersFear, true);
    assert.ok(volokovFear.radius >= 300);

    const armorFear = computeCommanderKillFear("turtle");
    assert.equal(armorFear.triggersFear, true);
    assert.ok(armorFear.radius >= 200);

    const gruntFear = computeCommanderKillFear("conscript");
    assert.equal(gruntFear.triggersFear, false);
    assert.equal(gruntFear.radius, 0);

    // Panicked vulnerability (+35% damage taken)
    assert.equal(computePanickedDamageMultiplier(false), 1);
    assert.equal(computePanickedDamageMultiplier(true), PANICKED_DAMAGE_VULN_MUL);

    // Bowling-pin stampede collision damage & contagious panic from runaway golf carts & bear cavalry
    const cartStampede = computeStampedeImpact("cart", "conscript", 2.0);
    const bearStampede = computeStampedeImpact("bear", "conscript", 2.0);
    const infantryStampede = computeStampedeImpact("conscript", "riot", 2.0);
    assert.ok(cartStampede.damage > infantryStampede.damage);
    assert.equal(bearStampede.damage, cartStampede.damage);
    assert.ok(cartStampede.knockback > infantryStampede.knockback);
    assert.ok(cartStampede.contagiousPanicSec > 0);
    assert.ok(bearStampede.contagiousPanicSec > 0);
    assert.equal(infantryStampede.contagiousPanicSec, 0);
  });

  it("computes Living Sunflowers camouflage multipliers, spatial cover, and Kill-Bloom placement rules", async () => {
    const {
      canPlaceKillBloom,
      computeSunflowerCoverMultipliers,
      isInsideSunflowerCover,
      shouldTriggerKillBloom,
      SUNFLOWER_COVER_RADIUS,
      SUNFLOWER_LOUD_RECHARGE_MUL,
      SUNFLOWER_MAX_DYNAMIC_BLOOMS,
      SUNFLOWER_MIN_BLOOM_SPACING,
      SUNFLOWER_STACK_SPEED_MUL,
      SUNFLOWER_STEALTH_DRAIN_MUL,
    } = await import("./rules");

    const patches = [
      { x: 1000, y: 1000, r: SUNFLOWER_COVER_RADIUS },
      { x: 1400, y: 1200, r: SUNFLOWER_COVER_RADIUS, dynamic: true },
    ];

    // Cover radius check
    assert.equal(isInsideSunflowerCover(1000, 1000, patches), true);
    assert.equal(isInsideSunflowerCover(1045, 1030, patches), true);
    assert.equal(isInsideSunflowerCover(1150, 1150, patches), false);

    // Multipliers
    const open = computeSunflowerCoverMultipliers(false);
    assert.equal(open.drainMul, 1);
    assert.equal(open.rechargeMul, 1);
    assert.equal(open.stackRateMul, 1);

    const cover = computeSunflowerCoverMultipliers(true);
    assert.equal(cover.drainMul, SUNFLOWER_STEALTH_DRAIN_MUL);
    assert.equal(cover.rechargeMul, SUNFLOWER_LOUD_RECHARGE_MUL);
    assert.equal(cover.stackRateMul, SUNFLOWER_STACK_SPEED_MUL);

    // Kill-Bloom triggers
    assert.equal(shouldTriggerKillBloom("conscript", 1, true), true);
    assert.equal(shouldTriggerKillBloom("turtle", 1, false), true);
    assert.equal(shouldTriggerKillBloom("conscript", 1, false), false);
    assert.equal(shouldTriggerKillBloom("conscript", 4, false), true);

    // Spacing, bounds, and cap enforcement
    assert.equal(
      canPlaceKillBloom(
        1010,
        1010,
        patches,
        0,
        SUNFLOWER_MAX_DYNAMIC_BLOOMS,
        SUNFLOWER_MIN_BLOOM_SPACING,
      ),
      false,
    );
    assert.equal(
      canPlaceKillBloom(
        20,
        1200,
        patches,
        0,
        SUNFLOWER_MAX_DYNAMIC_BLOOMS,
        SUNFLOWER_MIN_BLOOM_SPACING,
      ),
      false,
    );
    assert.equal(
      canPlaceKillBloom(
        1200,
        1200,
        patches,
        SUNFLOWER_MAX_DYNAMIC_BLOOMS,
        SUNFLOWER_MAX_DYNAMIC_BLOOMS,
      ),
      false,
    );
    assert.equal(
      canPlaceKillBloom(
        1200,
        1200,
        patches,
        5,
        SUNFLOWER_MAX_DYNAMIC_BLOOMS,
        SUNFLOWER_MIN_BLOOM_SPACING,
      ),
      true,
    );
  });

  it("handles Ukrainian Rally Flags liberation progress, Ambush surge, decay, aura multipliers, and nearest occupied lookup", async () => {
    const {
      applyAmbushToRallyFlag,
      applyKillToRallyFlag,
      computeRallyBuffMultipliers,
      findNearestOccupiedFlag,
      RALLY_AURA_DMG_BONUS,
      RALLY_AURA_RATE_BONUS,
      RALLY_CAPTURE_SEC,
      RALLY_FLAG_KILL_PROGRESS_BOOST,
      RALLY_FLAG_RADIUS,
      stepRallyFlagCapture,
    } = await import("./rules");

    const hq = {
      id: "flag_crossroads",
      zoneId: "crossroads",
      name: "CROSSROADS HQ",
      x: 1885,
      y: 1690,
      radius: RALLY_FLAG_RADIUS,
      liberated: true,
      progress: 1,
    };
    const outpost = {
      id: "flag_sunflower",
      zoneId: "sunflower_ridge",
      name: "SUNFLOWER COLLECTIVE",
      x: 940,
      y: 860,
      radius: RALLY_FLAG_RADIUS,
      liberated: false,
      progress: 0,
    };

    // Stepping inside advances capture; stepping away decays slowly
    const step1 = stepRallyFlagCapture(outpost, 950, 860, RALLY_CAPTURE_SEC * 0.6, false);
    assert.equal(step1.inside, true);
    assert.equal(step1.justLiberated, false);
    assert.ok(outpost.progress >= 0.59 && outpost.progress <= 0.61);

    const stepAway = stepRallyFlagCapture(outpost, 2000, 2000, 1.0, false);
    assert.equal(stepAway.inside, false);
    assert.ok(outpost.progress > 0.5 && outpost.progress < 0.6);

    // Article 5 Ambush inside outpost perimeter surges +55% and finishes capture!
    const surged = applyAmbushToRallyFlag(outpost, 940, 880);
    assert.equal(surged, true);
    assert.equal(outpost.liberated, true);
    assert.equal(outpost.progress, 1);

    // Combat Kill-Capture Surge: fighting near an occupied flagpole boosts progress (+8% grunt, +20% armor/general)
    const contested = {
      id: "flag_bakhmut",
      zoneId: "bakhmut_line",
      name: "TRENCH REDOUBT",
      x: 960,
      y: 2660,
      radius: RALLY_FLAG_RADIUS,
      liberated: false,
      progress: 0.7,
    };
    const farKill = applyKillToRallyFlag(contested, 2200, 2200, 2200, 2200, "conscript");
    assert.equal(farKill.progressed, false);
    assert.equal(farKill.justLiberated, false);

    // Stray enemy dying inside flag perimeter while Pavel stands far away must NOT raise capture progress
    const remoteKill = applyKillToRallyFlag(contested, 970, 2670, 1400, 2660, "conscript");
    assert.equal(remoteKill.progressed, false);

    const gruntKill = applyKillToRallyFlag(contested, 970, 2670, 950, 2660, "conscript");
    assert.equal(gruntKill.progressed, true);
    assert.equal(gruntKill.justLiberated, false);
    assert.ok(Math.abs(contested.progress - (0.7 + RALLY_FLAG_KILL_PROGRESS_BOOST)) < 1e-6);

    const generalKill = applyKillToRallyFlag(contested, 980, 2650, 950, 2660, "general");
    assert.equal(generalKill.progressed, true);
    assert.equal(generalKill.justLiberated, false);
    assert.ok(Math.abs(contested.progress - (0.7 + RALLY_FLAG_KILL_PROGRESS_BOOST + 0.2)) < 1e-6);

    const finishKill = applyKillToRallyFlag(contested, 960, 2660, 960, 2660, "conscript");
    assert.equal(finishKill.progressed, true);
    assert.equal(finishKill.justLiberated, true);
    assert.equal(contested.liberated, true);
    assert.equal(contested.progress, 1);

    // Multipliers (0 liberated = base 1.0x; each liberated flag adds +5% global DMG)
    const base = computeRallyBuffMultipliers(false, 0);
    assert.equal(base.dmgMul, 1);
    assert.equal(base.rateMul, 1);

    const firstCap = computeRallyBuffMultipliers(false, 1);
    assert.ok(Math.abs(firstCap.dmgMul - 1.05) < 1e-6);

    const standingInLib = computeRallyBuffMultipliers(true, 3);
    assert.ok(Math.abs(standingInLib.dmgMul - 1.15 * (1 + RALLY_AURA_DMG_BONUS)) < 1e-6);
    assert.ok(Math.abs(standingInLib.rateMul - (1 + RALLY_AURA_RATE_BONUS)) < 1e-6);

    // Compass pointer selects closest unliberated outpost and returns null when all liberated
    const outpost2 = {
      id: "flag_ford",
      zoneId: "siverskyi_ford",
      name: "SIVERSKYI FORD",
      x: 2610,
      y: 1020,
      radius: RALLY_FLAG_RADIUS,
      liberated: false,
      progress: 0,
    };
    const nearest = findNearestOccupiedFlag(1800, 1800, [hq, outpost, outpost2]);
    assert.equal(nearest?.flag.id, "flag_ford");
    assert.ok(nearest && nearest.dist > 500);

    outpost2.liberated = true;
    assert.equal(findNearestOccupiedFlag(1800, 1800, [hq, outpost, outpost2]), null);
  });

  it("enforces Enemy General loot immunity, soldier command aura speed boost, morale collapse, and kill-bloom", async () => {
    const { canEnemyPanic, computeCommanderKillFear, shouldTriggerKillBloom } =
      await import("./rules");

    // Generals and K9 dogs do NOT chase the washing machine loot decoy; regular troops do
    assert.equal(canEnemyChaseLoot("general"), false);
    assert.equal(canEnemyChaseLoot("dog"), false);
    assert.equal(canEnemyChaseLoot("conscript"), true);
    assert.equal(canEnemyChaseLoot("tiktok"), true);
    assert.equal(canEnemyChaseLoot("riot"), true);
    assert.equal(canEnemyChaseLoot("turtle"), true);

    // Command eligibility: soldiers, bear riders & light escorts get commanded; generals, tanks, drones, and bosses do not
    assert.equal(canReceiveGeneralCommand("conscript"), true);
    assert.equal(canReceiveGeneralCommand("tiktok"), true);
    assert.equal(canReceiveGeneralCommand("riot"), true);
    assert.equal(canReceiveGeneralCommand("scooter"), true);
    assert.equal(canReceiveGeneralCommand("dog"), true);
    assert.equal(canReceiveGeneralCommand("bear"), true);
    assert.equal(canReceiveGeneralCommand("general"), false);
    assert.equal(canReceiveGeneralCommand("turtle"), false);
    assert.equal(canReceiveGeneralCommand("kamikaze"), false);
    assert.equal(canReceiveGeneralCommand("boss"), false);
    assert.equal(canReceiveGeneralCommand("prigozhin"), false);

    // Speed multiplier applies strictly inside GENERAL_COMMAND_RADIUS
    const generals = [{ x: 1000, y: 1000 }];
    assert.equal(
      computeGeneralCommandSpeedMultiplier("conscript", 1100, 1000, generals),
      GENERAL_COMMAND_SPEED_MUL,
    );
    assert.equal(
      computeGeneralCommandSpeedMultiplier("riot", 1000, 1000 + GENERAL_COMMAND_RADIUS, generals),
      GENERAL_COMMAND_SPEED_MUL,
    );
    assert.equal(
      computeGeneralCommandSpeedMultiplier(
        "conscript",
        1000 + GENERAL_COMMAND_RADIUS + 10,
        1000,
        generals,
      ),
      1,
    );
    assert.equal(computeGeneralCommandSpeedMultiplier("general", 1000, 1000, generals), 1);
    assert.equal(computeGeneralCommandSpeedMultiplier("conscript", 1000, 1000, []), 1);

    // Generals have tripled base HP (186 * pressure) so they endure fire while commanding
    assert.equal(GENERAL_BASE_HP, 186);
    assert.equal(computeGeneralHp(1), 186);
    assert.equal(computeGeneralHp(2), 372);
    assert.equal(computeGeneralHp(0.5), 186);

    // Inactive generals do not grant command speed boosts
    assert.equal(
      computeGeneralCommandSpeedMultiplier("conscript", 1000, 1000, [
        { x: 1000, y: 1000, active: false },
      ]),
      1,
    );

    // Generals rally panicked fleeing troops inside GENERAL_RALLY_RADIUS back into battle
    const gA = { id: "gA", x: 1000, y: 1000, active: true };
    const gDead = { id: "gDead", x: 1010, y: 1000, active: false };
    assert.equal(canGeneralRallyEnemy("conscript", 2.0), true);
    assert.equal(canGeneralRallyEnemy("cart", 1.5), true);
    assert.equal(canGeneralRallyEnemy("conscript", 0), false);
    assert.equal(canGeneralRallyEnemy("general", 2.0), false);
    assert.equal(findRallyingGeneral("conscript", 2.0, 1120, 1000, [gDead, gA]), gA);
    assert.equal(findRallyingGeneral("riot", 1.5, 1000, 1000 + GENERAL_RALLY_RADIUS, [gA]), gA);
    assert.equal(
      findRallyingGeneral("conscript", 2.0, 1000 + GENERAL_RALLY_RADIUS + 5, 1000, [gA]),
      null,
    );
    assert.equal(findRallyingGeneral("conscript", 0, 1000, 1000, [gA]), null);
    assert.equal(findRallyingGeneral("conscript", 2.0, 1010, 1000, [gDead]), null);

    // Generals don't panic easily while shouting orders, but slaying one triggers Morale Collapse + Kill-Bloom
    assert.equal(canEnemyPanic("general"), false);
    const generalFear = computeCommanderKillFear("general");
    assert.equal(generalFear.triggersFear, true);
    assert.ok(generalFear.radius >= 230);
    assert.ok(generalFear.durationSec >= 2.5);
    assert.equal(shouldTriggerKillBloom("general", 1, false), true);
  });

  it("enforces Covert Weapon eligibility, stealth priority targeting, stealth kill-bloom, and North Korean Ninja rules", async () => {
    const {
      canEnemyChaseLoot,
      canEnemyHarmInStealth,
      canEnemyPanic,
      canReceiveGeneralCommand,
      computeCritProfile,
      COVERT_BREN_CRIT_CHANCE,
      findCovertPriorityTarget,
      getCovertTargetPriority,
      isCovertWeapon,
      shouldTriggerKillBloom,
    } = await import("./rules");

    // Only CZ BREN 2 and FPV Drone Swarm are Covert Weapons
    assert.equal(isCovertWeapon("bren"), true);
    assert.equal(isCovertWeapon("drone"), true);
    assert.equal(isCovertWeapon("artillery"), false);
    assert.equal(isCovertWeapon("moto"), false);
    assert.equal(isCovertWeapon("mlrs"), false);

    // Suppressed Covert BREN shots get elevated 35% crit chance
    const covertCrit = computeCritProfile(false, true);
    assert.equal(covertCrit.chance, COVERT_BREN_CRIT_CHANCE);
    assert.equal(covertCrit.multiplier, 1.9);

    // North Korean Ninja anti-stealth & lone-wolf assassin rules
    assert.equal(canEnemyHarmInStealth("ninja"), true);
    assert.equal(canEnemyHarmInStealth("dog"), true);
    assert.equal(canEnemyHarmInStealth("conscript"), false);
    assert.equal(canEnemyChaseLoot("ninja"), false);
    assert.equal(canEnemyPanic("ninja"), false);
    assert.equal(canReceiveGeneralCommand("ninja"), false);

    // Covert priority tiers: (dog | ninja) < general < bosses < regular hostiles
    assert.equal(getCovertTargetPriority("dog"), 1);
    assert.equal(getCovertTargetPriority("ninja"), 1);
    assert.equal(getCovertTargetPriority("general"), 2);
    assert.equal(getCovertTargetPriority("boss"), 3);
    assert.equal(getCovertTargetPriority("volokov"), 3);
    assert.equal(getCovertTargetPriority("conscript"), 4);

    // Priority target picker chooses nearest Tier 1 anti-stealth threat over closer conscripts/generals
    const conscript = { id: "c", kind: "conscript" as const, x: 40, y: 0, active: true };
    const general = { id: "g", kind: "general" as const, x: 120, y: 0, active: true };
    const farDog = { id: "d", kind: "dog" as const, x: 300, y: 0, active: true };
    const closerNinja = { id: "n", kind: "ninja" as const, x: 220, y: 0, active: true };
    const boss = { id: "b", kind: "mech" as const, x: 180, y: 0, active: true };

    assert.equal(
      findCovertPriorityTarget(
        0,
        0,
        [conscript, general, farDog, closerNinja, boss],
        (e) => e.kind,
      ),
      closerNinja,
    );
    assert.equal(
      findCovertPriorityTarget(0, 0, [conscript, general, boss], (e) => e.kind),
      general,
    );
    assert.equal(
      findCovertPriorityTarget(0, 0, [conscript, boss], (e) => e.kind),
      boss,
    );
    // Out-of-range fallback picks nearest overall
    const veryFarNinja = { id: "fn", kind: "ninja" as const, x: 900, y: 0, active: true };
    const veryFarConscript = { id: "fc", kind: "conscript" as const, x: 700, y: 0, active: true };
    assert.equal(
      findCovertPriorityTarget(0, 0, [veryFarNinja, veryFarConscript], (e) => e.kind, 520),
      veryFarConscript,
    );

    // Stealth kill-bloom: heavy/commander/boss kills still bloom, regular 4th kills do not bloom in stealth
    assert.equal(shouldTriggerKillBloom("conscript", 4, false, false), true);
    assert.equal(shouldTriggerKillBloom("conscript", 4, false, true), false);
    assert.equal(shouldTriggerKillBloom("ninja", 4, false, true), false);
    assert.equal(shouldTriggerKillBloom("general", 1, false, true), true);
    assert.equal(shouldTriggerKillBloom("turtle", 1, false, true), true);
  });
});
