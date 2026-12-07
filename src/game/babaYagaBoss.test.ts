import { describe, expect, it } from "vitest";
import {
  BABA_HUT_DISPLAY_HEIGHT,
  BABA_MORTAR_DISPLAY_HEIGHT,
  BABA_STAGE2_HP_RATIO,
  CHICKEN_STOMP_INNER_RADIUS,
  CHICKEN_STOMP_OUTER_RADIUS,
  CHIMNEY_EMBER_MIN_DELAY,
  CHIMNEY_EMBER_RADIUS,
  LIVING_TREE_MIN_PLAYER_CLEARANCE,
  LIVING_TREE_POOL_MAX,
  canTriggerBabaStagger,
  computeChickenStompDamage,
  computeChimneyBarrageTargets,
  computeChimneyEmberDamage,
  computeLivingTreeMazeLayout,
  computeLumberjackTreeDamage,
  computePestleHexAngles,
  getBabaYagaAttackQuote,
  getBabaYagaAttackTuning,
  isTreeInAmbushBreach,
  resolveBabaYagaPhase,
  resolveBabaYagaStage,
  selectNextBabaYagaAttack,
} from "./babaYagaBoss";

describe("Baba Yaga two-stage boss & Living Tree Maze rules", () => {
  it("transitions from Stage 1 (Flying Mortar) to Stage 2 (Izbushka MK-Z) at <= 45% HP and scales display silhouette", () => {
    expect(BABA_HUT_DISPLAY_HEIGHT).toBeGreaterThan(BABA_MORTAR_DISPLAY_HEIGHT);
    expect(resolveBabaYagaStage(1000, 1000)).toBe("mortar");
    expect(resolveBabaYagaStage(460, 1000)).toBe("mortar");
    expect(resolveBabaYagaStage(1000 * BABA_STAGE2_HP_RATIO, 1000)).toBe("hut_mech");
    expect(resolveBabaYagaStage(200, 1000)).toBe("hut_mech");

    expect(resolveBabaYagaPhase(900, 1000)).toBe("normal");
    expect(resolveBabaYagaPhase(500, 1000)).toBe("overdrive");
    expect(resolveBabaYagaPhase(200, 1000)).toBe("critical");
  });

  it("selects distinct stage-appropriate attacks and opens Stage 1 with Living Tree Maze Prison and Stage 2 with Chicken-Leg Stomp", () => {
    expect(selectNextBabaYagaAttack(0, null, "normal", "mortar", 260)).toBe("tree_maze_prison");
    expect(selectNextBabaYagaAttack(1, "tree_maze_prison", "normal", "mortar", 260)).toBe(
      "mortar_swoop",
    );

    const stage1Attacks = new Set(["tree_maze_prison", "mortar_swoop", "pestle_hex"]);
    for (let i = 0; i < 10; i++) {
      const next = selectNextBabaYagaAttack(i, null, "overdrive", "mortar", 280);
      expect(stage1Attacks.has(next)).toBe(true);
    }

    // First attack upon entering Stage 2 from Stage 1 must be chicken_stomp
    expect(selectNextBabaYagaAttack(4, "pestle_hex", "overdrive", "hut_mech", 240)).toBe(
      "chicken_stomp",
    );

    const stage2Attacks = new Set([
      "hut_maze_crush",
      "chicken_stomp",
      "chimney_barrage",
      "sapling_summon",
    ]);
    let prev: ReturnType<typeof selectNextBabaYagaAttack> | null = "chicken_stomp";
    for (let i = 0; i < 10; i++) {
      const next = selectNextBabaYagaAttack(i, prev, "critical", "hut_mech", 240);
      expect(stage2Attacks.has(next)).toBe(true);
      expect(next).not.toBe(prev);
      prev = next;
    }
  });

  it("constructs a navigable two-ring Living Tree Maze that preserves Pavel's inner clearance and stays within world & pool limits", () => {
    const centerMaze = computeLivingTreeMazeLayout(1800, 1800, "mortar", "normal", 0, 1, 3600);
    expect(centerMaze.length).toBeGreaterThanOrEqual(12);
    expect(centerMaze.length).toBeLessThanOrEqual(LIVING_TREE_POOL_MAX);

    let ring1Count = 0;
    let ring2Count = 0;
    for (const slot of centerMaze) {
      const dist = Math.hypot(slot.x - 1800, slot.y - 1800);
      expect(dist).toBeGreaterThanOrEqual(LIVING_TREE_MIN_PLAYER_CLEARANCE);
      expect(slot.x).toBeGreaterThanOrEqual(120);
      expect(slot.x).toBeLessThanOrEqual(3480);
      expect(slot.y).toBeGreaterThanOrEqual(120);
      expect(slot.y).toBeLessThanOrEqual(3480);
      if (slot.ring === 1) ring1Count++;
      if (slot.ring === 2) ring2Count++;
    }
    expect(ring1Count).toBeGreaterThanOrEqual(5);
    expect(ring2Count).toBeGreaterThanOrEqual(6);

    // Corner spawn safety: still never places a tree on top of Pavel
    const cornerMaze = computeLivingTreeMazeLayout(130, 130, "hut_mech", "critical", 3, 1.5, 3600);
    expect(cornerMaze.length).toBeLessThanOrEqual(LIVING_TREE_POOL_MAX);
    for (const slot of cornerMaze) {
      expect(Math.hypot(slot.x - 130, slot.y - 130)).toBeGreaterThanOrEqual(
        LIVING_TREE_MIN_PLAYER_CLEARANCE,
      );
      expect(slot.hp).toBeGreaterThan(centerMaze[0]!.hp);
    }
  });

  it("scales timber-chopping damage with Lumberjack Physique and checks Article 5 Ambush Timber Breach reach", () => {
    expect(computeLumberjackTreeDamage(40, 0)).toBe(40);
    expect(computeLumberjackTreeDamage(40, 1)).toBe(54);
    expect(computeLumberjackTreeDamage(40, 4)).toBe(96);

    expect(isTreeInAmbushBreach(1000, 1000, 30, 1180, 1000, 140)).toBe(true);
    expect(isTreeInAmbushBreach(1000, 1000, 30, 1300, 1000, 140)).toBe(false);
  });

  it("gates Mortar Spin-Out stagger strictly to active Stage 1 swoops off cooldown", () => {
    expect(canTriggerBabaStagger("mortar", 0.6, 0, 0)).toBe(true);
    expect(canTriggerBabaStagger("mortar", 0, 0, 0)).toBe(false);
    expect(canTriggerBabaStagger("mortar", 0.6, 1.0, 0)).toBe(false);
    expect(canTriggerBabaStagger("mortar", 0.6, 0, 2.0)).toBe(false);
    expect(canTriggerBabaStagger("hut_mech", 0.6, 0, 0)).toBe(false);
  });

  it("computes Pestle Hex spreads, Chimney Ember barrage targets, and Stomp/Ember damage falloffs", () => {
    expect(computePestleHexAngles(0, "normal", 0)).toHaveLength(5);
    expect(computePestleHexAngles(0, "overdrive", 1)).toHaveLength(7);
    expect(computePestleHexAngles(0, "critical", 0)).toHaveLength(9);

    const embersNormal = computeChimneyBarrageTargets(1800, 1800, 100, 0, 1500, 1800, "normal", 2);
    const embersCritical = computeChimneyBarrageTargets(
      1800,
      1800,
      100,
      0,
      1500,
      1800,
      "critical",
      2,
    );
    expect(embersNormal).toHaveLength(5);
    expect(embersCritical).toHaveLength(7);
    for (const e of embersCritical) {
      expect(e.delay).toBeGreaterThanOrEqual(CHIMNEY_EMBER_MIN_DELAY);
      expect(e.radius).toBe(CHIMNEY_EMBER_RADIUS);
    }

    const innerStomp = computeChickenStompDamage(CHICKEN_STOMP_INNER_RADIUS * 0.5, 1, "overdrive");
    const outerStomp = computeChickenStompDamage(CHICKEN_STOMP_OUTER_RADIUS - 10, 1, "overdrive");
    const missedStomp = computeChickenStompDamage(CHICKEN_STOMP_OUTER_RADIUS + 10, 1, "overdrive");
    expect(innerStomp).toBeGreaterThan(outerStomp);
    expect(outerStomp).toBeGreaterThan(0);
    expect(missedStomp).toBe(0);

    expect(computeChimneyEmberDamage(0, CHIMNEY_EMBER_RADIUS, 1, "critical")).toBeGreaterThan(
      computeChimneyEmberDamage(CHIMNEY_EMBER_RADIUS - 5, CHIMNEY_EMBER_RADIUS, 1, "critical"),
    );
    expect(
      computeChimneyEmberDamage(CHIMNEY_EMBER_RADIUS + 1, CHIMNEY_EMBER_RADIUS, 1, "normal"),
    ).toBe(0);

    const fastTuning = getBabaYagaAttackTuning("tree_maze_prison", "critical");
    const baseTuning = getBabaYagaAttackTuning("tree_maze_prison", "normal");
    expect(fastTuning.cooldownSec).toBeLessThan(baseTuning.cooldownSec);
    expect(getBabaYagaAttackQuote("tree_maze_prison", 0).length).toBeGreaterThan(5);
  });
});
