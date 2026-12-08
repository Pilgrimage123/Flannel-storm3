import { describe, expect, it } from "vitest";
import {
  ARENA_PICKUP_MAX_ACTIVE,
  BONK_SQUAD_DISPLAY_H,
  computeBrineSlickSlowMul,
  computeFlannelShirtEffect,
  computeTractorSweepCorridor,
  ELYSEE_HOTLINE_DISPLAY_H,
  FLANNEL_BOOST_DECOY_RADIUS_MUL,
  FLANNEL_SHIRT_DISPLAY_H,
  getArenaPickupDisplayHeight,
  getEliteDifficultyModifiers,
  isArmoredTractorTarget,
  isPickleJarHunterKind,
  KLID_MEGAPHONE_DISPLAY_H,
  PICKLE_BRINE_SLOW_MUL,
  PICKLE_JAR_DISPLAY_H,
  PIGGY_BANK_DISPLAY_H,
  shouldDropArenaPickup,
  shouldDropJackpotPickup,
  TRACTOR_KEYS_DISPLAY_H,
  TRACTOR_SWEEP_MIN_PLAYER_CLEARANCE,
} from "./arenaPickups";
import { generateTerrainBlueprint } from "./systems/TerrainSystem";
import { ARTICLE5_MAX_STACKS } from "./upgradeBalance";

describe("arenaPickups", () => {
  it("keeps pickup display heights in the ADR-0006 pickup tier", () => {
    expect(getArenaPickupDisplayHeight("flannel_shirt")).toBe(FLANNEL_SHIRT_DISPLAY_H);
    expect(getArenaPickupDisplayHeight("pickle_jar")).toBe(PICKLE_JAR_DISPLAY_H);
    expect(getArenaPickupDisplayHeight("tractor_keys")).toBe(TRACTOR_KEYS_DISPLAY_H);
    expect(getArenaPickupDisplayHeight("elysee_hotline")).toBe(ELYSEE_HOTLINE_DISPLAY_H);
    expect(getArenaPickupDisplayHeight("piggy_bank")).toBe(PIGGY_BANK_DISPLAY_H);
    expect(getArenaPickupDisplayHeight("bonk_squad")).toBe(BONK_SQUAD_DISPLAY_H);
    expect(getArenaPickupDisplayHeight("klid_megaphone")).toBe(KLID_MEGAPHONE_DISPLAY_H);
  });

  it("gates crate and elite drops by cooldown, active cap, and elite kind, while Rally Flags bypass cooldown", () => {
    expect(
      shouldDropArenaPickup({
        source: "crate",
        cooldownSec: 5,
        activeCount: 0,
        rng: () => 0.01,
      }),
    ).toBeNull();

    expect(
      shouldDropArenaPickup({
        source: "crate",
        cooldownSec: 0,
        activeCount: ARENA_PICKUP_MAX_ACTIVE,
        rng: () => 0.01,
      }),
    ).toBeNull();

    expect(
      shouldDropArenaPickup({
        source: "elite",
        cooldownSec: 0,
        activeCount: 0,
        enemyKind: "conscript",
        rng: () => 0.01,
      }),
    ).toBeNull();

    expect(
      shouldDropArenaPickup({
        source: "elite",
        cooldownSec: 0,
        activeCount: 0,
        enemyKind: "mtlb",
        rng: () => 0.02,
      }),
    ).toBe("flannel_shirt");

    expect(
      shouldDropArenaPickup({
        source: "flag",
        cooldownSec: 18,
        activeCount: ARENA_PICKUP_MAX_ACTIVE,
        rng: () => 0.5,
      }),
    ).toBe("tractor_keys");
  });

  it("computes Freshly Pressed Flannel effects for loud and stealth collection", () => {
    const loud = computeFlannelShirtEffect({ inStealth: false, maxBattery: 8.5 });
    expect(loud.nextBattery).toBe(8.5);
    expect(loud.nextStacks).toBe(ARTICLE5_MAX_STACKS);
    expect(loud.clearStealthCooldown).toBe(true);
    expect(loud.decoyRadiusMul).toBe(FLANNEL_BOOST_DECOY_RADIUS_MUL);
    expect(loud.triggerStealthFearPulse).toBe(false);

    const stealth = computeFlannelShirtEffect({ inStealth: true, maxBattery: 10 });
    expect(stealth.triggerStealthFearPulse).toBe(true);
  });

  it("classifies Pickle Jar anti-stealth hunters and applies brine slick slow", () => {
    expect(isPickleJarHunterKind("kamikaze")).toBe(true);
    expect(isPickleJarHunterKind("dog")).toBe(true);
    expect(isPickleJarHunterKind("ninja")).toBe(true);
    expect(isPickleJarHunterKind("conscript")).toBe(false);

    const slicks = [
      { x: 400, y: 400, radius: 135, life: 2.0 },
      { x: 800, y: 800, radius: 135, life: 0 },
    ];
    expect(computeBrineSlickSlowMul(440, 420, slicks)).toBe(PICKLE_BRINE_SLOW_MUL);
    expect(computeBrineSlickSlowMul(800, 800, slicks)).toBe(1);
    expect(computeBrineSlickSlowMul(100, 100, slicks)).toBe(1);
  });

  it("classifies armored tractor targets and enforces player clearance on tractor corridor", () => {
    expect(isArmoredTractorTarget("mtlb")).toBe(true);
    expect(isArmoredTractorTarget("turtle")).toBe(true);
    expect(isArmoredTractorTarget("bukhanka")).toBe(true);
    expect(isArmoredTractorTarget("conscript")).toBe(false);

    const corridor = computeTractorSweepCorridor({
      playerX: 1800,
      playerY: 1800,
      targetX: 1850,
      targetY: 1810,
      viewWidth: 1280,
      viewHeight: 720,
      worldSize: 3600,
    });
    expect(Math.abs(corridor.startY - 1800)).toBeGreaterThanOrEqual(
      TRACTOR_SWEEP_MIN_PLAYER_CLEARANCE,
    );
    expect(corridor.durationSec).toBeGreaterThan(0);
  });

  it("generates terrain blueprints with zero parked tractor props", () => {
    const bp = generateTerrainBlueprint(3600, 202611);
    const parkedTractors = bp.props.filter((p) => (p.kind as string) === "tractor");
    expect(parkedTractors).toHaveLength(0);
  });

  it("gates Jackpot pickups by cooldown, cap, and unlocked set, and returns Elite modifiers", () => {
    expect(
      shouldDropJackpotPickup({
        source: "crate",
        cooldownSec: 12,
        activeCount: 0,
        rng: () => 0.01,
      }),
    ).toBeNull();

    expect(
      shouldDropJackpotPickup({
        source: "crate",
        cooldownSec: 0,
        activeCount: 1,
        rng: () => 0.01,
      }),
    ).toBeNull();

    expect(
      shouldDropJackpotPickup({
        source: "flag",
        cooldownSec: 0,
        activeCount: 0,
        unlockedPickups: new Set(["flannel_shirt", "bonk_squad"]),
        rng: () => 0.1,
      }),
    ).toBe("bonk_squad");

    const normal = getEliteDifficultyModifiers(false);
    expect(normal.hostileHpMul).toBe(1);
    const elite = getEliteDifficultyModifiers(true);
    expect(elite.hostileHpMul).toBeGreaterThan(1);
    expect(elite.bossHpMul).toBeGreaterThan(1);
  });
});
