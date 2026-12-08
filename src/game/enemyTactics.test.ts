import { describe, expect, it } from "vitest";
import {
  canAcquireAttackToken,
  canTriggerBearHoneyTrap,
  computeScooterFlankAngle,
  computeSquadFormationOffset,
  createCrowdAttackTokenPool,
  getActiveTokenTotal,
  getEnemyTacticalRole,
  getSquadFormationShape,
  isShelteredBehindTurtleTank,
  REGULAR_ENEMY_TACTICAL_ROLES,
  resetCrowdAttackTokenCounts,
  tryAcquireAttackToken,
} from "./enemyTactics";
import { ALL_REGULAR_HOSTILES } from "./missions";

describe("Crowd Attack Token Pool", () => {
  it("caps concurrent special telegraphs to 3 in early waves and 5 in late waves", () => {
    const earlyPool = createCrowdAttackTokenPool(1);
    expect(earlyPool.totalCap).toBe(3);
    expect(earlyPool.chargerCap).toBe(1);

    expect(tryAcquireAttackToken(earlyPool, "charger")).toBe(true);
    // Second concurrent charger blocked in early wave
    expect(tryAcquireAttackToken(earlyPool, "charger")).toBe(false);

    expect(tryAcquireAttackToken(earlyPool, "rangedSpecial")).toBe(true);
    expect(tryAcquireAttackToken(earlyPool, "carrierDrop")).toBe(true);
    expect(getActiveTokenTotal(earlyPool)).toBe(3);

    // Total cap of 3 reached
    expect(canAcquireAttackToken(earlyPool, "rangedSpecial")).toBe(false);

    // Resetting for Wave 8 expands cap to 5
    resetCrowdAttackTokenCounts(earlyPool, 8);
    expect(earlyPool.totalCap).toBe(5);
    expect(earlyPool.chargerCap).toBe(2);
    expect(getActiveTokenTotal(earlyPool)).toBe(0);
  });
});

describe("6 Tactical Enemy Roles across all 18 Regular Hostiles", () => {
  it("assigns every single regular hostile (including matryoshka_mini) to one of the 6 tactical roles", () => {
    expect(ALL_REGULAR_HOSTILES).toHaveLength(17);
    const seenRoles = new Set<string>();
    for (const kind of [...ALL_REGULAR_HOSTILES, "matryoshka_mini" as const]) {
      const role = getEnemyTacticalRole(kind);
      expect(role).toBe(REGULAR_ENEMY_TACTICAL_ROLES[kind]);
      expect(role).not.toBe("boss_command");
      seenRoles.add(role);
    }
    expect(seenRoles.size).toBe(6);
    expect(getEnemyTacticalRole("catherine")).toBe("boss_command");
  });

  it("computes oblique scooter flank angles, Tsar-Mangal rear bunker cover cones, and Bear Honey-Trap stuns", () => {
    expect(computeScooterFlankAngle(0, 220, 1)).toBeGreaterThan(0.5);
    expect(computeScooterFlankAngle(0, 220, -1)).toBeLessThan(-0.5);
    expect(computeScooterFlankAngle(0, 90, 1)).toBe(0);

    // Unit directly behind a right-facing (0 rad) Tsar-Mangal Barn Tank is sheltered
    expect(
      isShelteredBehindTurtleTank({
        turtleX: 500,
        turtleY: 500,
        turtleFacingAngleRad: 0,
        unitX: 420,
        unitY: 510,
        isTurtleArmorCracked: false,
      }),
    ).toBe(true);

    // Unit in front of the Barn Tank is NOT sheltered
    expect(
      isShelteredBehindTurtleTank({
        turtleX: 500,
        turtleY: 500,
        turtleFacingAngleRad: 0,
        unitX: 580,
        unitY: 500,
        isTurtleArmorCracked: false,
      }),
    ).toBe(false);

    // Article 5 Ambush cracks Barn Armor and disables rear shelter cone
    expect(
      isShelteredBehindTurtleTank({
        turtleX: 500,
        turtleY: 500,
        turtleFacingAngleRad: 0,
        unitX: 420,
        unitY: 510,
        isTurtleArmorCracked: true,
      }),
    ).toBe(false);

    // Charging Cossack Bear colliding with a Washing Machine Decoy triggers BEAR HONEY-TRAP!
    expect(
      canTriggerBearHoneyTrap({
        isBearCharging: true,
        staggerTimerSec: 0,
        distanceToDecoyPx: 42,
      }),
    ).toBe(true);

    expect(
      canTriggerBearHoneyTrap({
        isBearCharging: false,
        staggerTimerSec: 0,
        distanceToDecoyPx: 42,
      }),
    ).toBe(false);
  });
});

describe("Formation-Shaped Squad Rushes", () => {
  it("generates distinct non-overlapping geometric offsets for all 5 formation shapes", () => {
    const shapes = [
      getSquadFormationShape("bear_cavalry"), // v_wedge
      getSquadFormationShape("dog_pack"), // pincer_flank
      getSquadFormationShape("mtlb_column"), // armored_column
      getSquadFormationShape("riot_phalanx"), // shield_phalanx
      getSquadFormationShape("kamikaze_swarm"), // crescent_swarm
    ] as const;

    for (const shape of shapes) {
      const coords = new Set<string>();
      for (let i = 0; i < 6; i++) {
        const off = computeSquadFormationOffset(shape, i, 6, 0, 44);
        coords.add(`${Math.round(off.dx)},${Math.round(off.dy)}`);
      }
      expect(coords.size).toBe(6);
    }

    // V-Wedge places unit 0 at the spearhead front (+dx when inwardAngleRad === 0)
    const wedgeLead = computeSquadFormationOffset("v_wedge", 0, 5, 0, 44);
    const wedgeWing = computeSquadFormationOffset("v_wedge", 1, 5, 0, 44);
    expect(wedgeLead.dx).toBeGreaterThan(wedgeWing.dx);
    expect(Math.abs(wedgeWing.dy)).toBeGreaterThan(0);

    // Pincer Flank splits units onto wide opposite lateral wings (+/- dy when inwardAngleRad === 0)
    const leftProng = computeSquadFormationOffset("pincer_flank", 0, 6, 0, 44);
    const rightProng = computeSquadFormationOffset("pincer_flank", 3, 6, 0, 44);
    expect(leftProng.dy).toBeLessThan(-60);
    expect(rightProng.dy).toBeGreaterThan(60);
  });
});
