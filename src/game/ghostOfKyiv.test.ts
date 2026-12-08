import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  computeGhostBossStrikeDamage,
  computeGhostFlightCorridor,
  computeGhostMoraleBuff,
  computePointToSegmentDistSq,
  GHOST_CONTRAIL_HALF_WIDTH,
  GHOST_CORRIDOR_MIN_PLAYER_CLEARANCE,
  GHOST_EMERGENCY_CROWD_THRESHOLD,
  GHOST_MORALE_DURATION_SEC,
  getGhostFlavorQuote,
  getGhostFormationOffsets,
  getGhostRankProfile,
  isGhostEliteLockKind,
  isGhostProtectedBossKind,
  isPointInContrailCorridor,
  shouldDropGhostTrident,
  shouldTriggerGhostEmergency,
} from "./ghostOfKyiv";

describe("Ghost of Kyiv rules", () => {
  it("scales sortie cooldown, jet formation count, and boss damage cleanly by passive rank", () => {
    const r0 = getGhostRankProfile(0);
    const r1 = getGhostRankProfile(1);
    const r2 = getGhostRankProfile(2);
    const r3 = getGhostRankProfile(3);
    const r4 = getGhostRankProfile(4);
    const r5 = getGhostRankProfile(5);

    assert.equal(r1.jetCount, 1);
    assert.equal(r2.jetCount, 1);
    assert.equal(r3.jetCount, 2);
    assert.equal(r4.jetCount, 2);
    assert.equal(r5.jetCount, 3);
    assert.ok(
      r5.cooldownSec < r4.cooldownSec &&
        r4.cooldownSec < r3.cooldownSec &&
        r3.cooldownSec < r2.cooldownSec &&
        r2.cooldownSec < r1.cooldownSec,
    );
    assert.ok(
      r5.bossDamageRatio > r4.bossDamageRatio &&
        r4.bossDamageRatio > r3.bossDamageRatio &&
        r3.bossDamageRatio > r2.bossDamageRatio &&
        r2.bossDamageRatio > r1.bossDamageRatio,
    );
    assert.equal(r0.jetCount, 1);

    assert.equal(getGhostFormationOffsets(1).length, 1);
    assert.equal(getGhostFormationOffsets(2).length, 2);
    assert.equal(getGhostFormationOffsets(3).length, 3);
  });

  it("triggers Last Stand emergency scramble only when passive equipped, off cooldown, and <=25% HP or swarmed", () => {
    assert.deepEqual(
      shouldTriggerGhostEmergency({
        passiveRank: 0,
        hp: 10,
        maxHp: 135,
        onScreenEnemies: 60,
        emergencyCd: 0,
        activeStrike: false,
      }),
      { trigger: false, reason: null },
    );

    assert.deepEqual(
      shouldTriggerGhostEmergency({
        passiveRank: 1,
        hp: 30,
        maxHp: 135,
        onScreenEnemies: 10,
        emergencyCd: 0,
        activeStrike: false,
      }),
      { trigger: true, reason: "low_hp" },
    );

    assert.deepEqual(
      shouldTriggerGhostEmergency({
        passiveRank: 1,
        hp: 120,
        maxHp: 135,
        onScreenEnemies: GHOST_EMERGENCY_CROWD_THRESHOLD,
        emergencyCd: 0,
        activeStrike: false,
      }),
      { trigger: true, reason: "swarm" },
    );

    assert.deepEqual(
      shouldTriggerGhostEmergency({
        passiveRank: 2,
        hp: 15,
        maxHp: 135,
        onScreenEnemies: 80,
        emergencyCd: 12,
        activeStrike: false,
      }),
      { trigger: false, reason: null },
    );

    assert.deepEqual(
      shouldTriggerGhostEmergency({
        passiveRank: 2,
        hp: 15,
        maxHp: 135,
        onScreenEnemies: 80,
        emergencyCd: 0,
        activeStrike: true,
      }),
      { trigger: false, reason: null },
    );
  });

  it("computes Folklore Scaling Morale buffs monotonically and caps them by rank", () => {
    const small = computeGhostMoraleBuff(0, 1);
    const mid = computeGhostMoraleBuff(20, 1);
    const hugeR1 = computeGhostMoraleBuff(200, 1);
    const hugeR5 = computeGhostMoraleBuff(200, 5);

    assert.equal(small.durationSec, GHOST_MORALE_DURATION_SEC);
    assert.equal(small.pctLabel, 5);
    assert.ok(mid.moveSpeedBonus > small.moveSpeedBonus);
    assert.equal(mid.moveSpeedMul, 1 + mid.moveSpeedBonus);
    assert.equal(mid.attackSpeedMul, 1 + mid.attackSpeedBonus);
    assert.equal(hugeR1.pctLabel, 20);
    assert.equal(hugeR5.pctLabel, 40);
  });

  it("protects bosses and mission targets from instant deletion and respects Balloon Tank prank hits", () => {
    assert.equal(isGhostProtectedBossKind("conscript"), false);
    assert.equal(isGhostProtectedBossKind("turtle"), false);
    assert.equal(isGhostProtectedBossKind("general", false), false);
    assert.equal(isGhostProtectedBossKind("general", true), true);
    assert.equal(isGhostProtectedBossKind("mech"), true);
    assert.equal(isGhostProtectedBossKind("vladimir"), true);
    assert.equal(isGhostProtectedBossKind("balloon_tank"), true);

    assert.equal(isGhostEliteLockKind("conscript"), false);
    assert.equal(isGhostEliteLockKind("turtle"), true);
    assert.equal(isGhostEliteLockKind("general"), true);
    assert.equal(isGhostEliteLockKind("catherine"), true);

    assert.equal(computeGhostBossStrikeDamage("balloon_tank", 999999, 5), 1);
    assert.equal(computeGhostBossStrikeDamage("mech", 10000, 1), 1000);
    assert.equal(computeGhostBossStrikeDamage("mech", 10000, 5), 2200);
  });

  it("computes diagonal flight corridors and exact contrail segment corridor membership", () => {
    const c0 = computeGhostFlightCorridor(1000, 1000, 1000, 0);
    const c1 = computeGhostFlightCorridor(1000, 1000, 1000, 1);
    assert.ok(c0.endX > c0.startX);
    assert.ok(c0.endY < c0.startY);
    assert.ok(c1.endY > c1.startY);

    assert.equal(computePointToSegmentDistSq(50, 10, 0, 0, 100, 0), 100);
    assert.equal(computePointToSegmentDistSq(-20, 0, 0, 0, 100, 0), 400);

    const contrail = {
      x1: 0,
      y1: 0,
      x2: 400,
      y2: 0,
      halfWidth: GHOST_CONTRAIL_HALF_WIDTH,
      life: 3.0,
    };
    assert.equal(isPointInContrailCorridor(200, 40, contrail), true);
    assert.equal(isPointInContrailCorridor(200, 95, contrail), false);
    assert.equal(isPointInContrailCorridor(200, 10, { ...contrail, life: 0 }), false);
  });

  it("offsets flight corridors away from Pavel while routing toward off-center targets", () => {
    const cNoTarget = computeGhostFlightCorridor(1000, 1000, 1120, 0, {
      avoidX: 1000,
      avoidY: 1000,
    });
    const distNoTarget = Math.sqrt(
      computePointToSegmentDistSq(
        1000,
        1000,
        cNoTarget.startX,
        cNoTarget.startY,
        cNoTarget.endX,
        cNoTarget.endY,
      ),
    );
    assert.ok(distNoTarget >= GHOST_CORRIDOR_MIN_PLAYER_CLEARANCE - 0.5);

    const cSameTarget = computeGhostFlightCorridor(1000, 1000, 1120, 1, {
      avoidX: 1000,
      avoidY: 1000,
      targetX: 1000,
      targetY: 1000,
    });
    const distSameTarget = Math.sqrt(
      computePointToSegmentDistSq(
        1000,
        1000,
        cSameTarget.startX,
        cSameTarget.startY,
        cSameTarget.endX,
        cSameTarget.endY,
      ),
    );
    assert.ok(distSameTarget >= GHOST_CORRIDOR_MIN_PLAYER_CLEARANCE - 0.5);

    // Off-center boss that already clears Pavel by >160px should be intersected by the corridor
    const bossX = 1000;
    const bossY = 1240;
    const cBoss = computeGhostFlightCorridor(1000, 1000, 1120, 0, {
      avoidX: 1000,
      avoidY: 1000,
      targetX: bossX,
      targetY: bossY,
    });
    const distToPavel = Math.sqrt(
      computePointToSegmentDistSq(1000, 1000, cBoss.startX, cBoss.startY, cBoss.endX, cBoss.endY),
    );
    const distToBoss = Math.sqrt(
      computePointToSegmentDistSq(bossX, bossY, cBoss.startX, cBoss.startY, cBoss.endX, cBoss.endY),
    );
    assert.ok(distToPavel >= GHOST_CORRIDOR_MIN_PLAYER_CLEARANCE - 0.5);
    assert.ok(distToBoss < 1);
  });

  it("gates rare Winged Trident floor drops by cooldown, field cap, and source", () => {
    assert.equal(
      shouldDropGhostTrident("crate", 0, 0, undefined, () => 0.05),
      true,
    );
    assert.equal(
      shouldDropGhostTrident("crate", 0, 0, undefined, () => 0.5),
      false,
    );
    assert.equal(
      shouldDropGhostTrident("crate", 10, 0, undefined, () => 0.01),
      false,
    );
    assert.equal(
      shouldDropGhostTrident("crate", 0, 1, undefined, () => 0.01),
      false,
    );

    assert.equal(
      shouldDropGhostTrident("elite", 0, 0, "turtle", () => 0.02),
      true,
    );
    assert.equal(
      shouldDropGhostTrident("elite", 0, 0, "conscript", () => 0.01),
      false,
    );

    assert.ok(getGhostFlavorQuote(0).includes("empty sky"));
    assert.ok(getGhostFlavorQuote(1).includes("contrails"));
    assert.ok(getGhostFlavorQuote(2).includes("faster than sound"));
  });
});
