import { describe, expect, it } from "vitest";
import {
  canTriggerGeneralAmbushDisgrace,
  canTriggerPrigozhinHammerJam,
  canTriggerWashingovDecoyKo,
  clampGeneralTargetIndex,
  clampS400VariantIndex,
  computeRedTapeMortarGrid,
  computeS400BlowerHealAmount,
  formatGeneralBossTitle,
  formatPrigozhinBossTitle,
  formatS400BossTitle,
  GENERAL_LAUNDRY_KO_VULN_MULT,
  GENERAL_PARADE_DISGRACE_VULN_MULT,
  getGeneralArchetype,
  getGeneralDamageTakenMultiplier,
  getPrigozhinAttackCooldownSec,
  getPrigozhinAttackWindupSec,
  getPrigozhinDamageTakenMultiplier,
  getPrigozhinPhase,
  getS400DamageTakenMultiplier,
  getS400VariantSpec,
  isTargetInsideS400RadarCone,
  PRIGOZHIN_HAMMER_JAM_VULN_MULT,
  S400_BLOWER_SEVER_VULN_MULT,
  S400_PUNCTURE_VULN_MULT,
  selectNextPrigozhinAttack,
} from "./campaignBosses";

describe("Operation 01: Target General Trio (Blyatov, Kopemax, Washingov)", () => {
  it("maps target indices 1, 2, 3 to distinct General archetypes and <=38 char HUD titles", () => {
    const g1 = getGeneralArchetype(1);
    const g2 = getGeneralArchetype(2);
    const g3 = getGeneralArchetype(3);

    expect(g1.codeName).toContain("BLYATOV");
    expect(g1.primaryAttack).toBe("red_tape_grid");
    expect(g1.chasesDecoy).toBe(false);

    expect(g2.codeName).toContain("KOPEMAX");
    expect(g2.primaryAttack).toBe("parade_sidearm_fan");
    expect(g2.summonEscortCount).toBe(2);

    expect(g3.codeName).toContain("WASHINGOV");
    expect(g3.primaryAttack).toBe("looter_sprint_charge");
    expect(g3.chasesDecoy).toBe(true);

    for (const idx of [1, 2, 3] as const) {
      expect(formatGeneralBossTitle(idx, "none").length).toBeLessThanOrEqual(38);
      expect(formatGeneralBossTitle(idx, "parade_disgrace").length).toBeLessThanOrEqual(38);
      expect(formatGeneralBossTitle(idx, "laundry_day_ko").length).toBeLessThanOrEqual(38);
    }
    expect(clampGeneralTargetIndex(99)).toBe(1);
  });

  it("triggers PARADE DISGRACE! on Article 5 Ambush and LAUNDRY DAY KO! when Washingov hits a Decoy", () => {
    expect(
      canTriggerGeneralAmbushDisgrace({
        isMissionTarget: true,
        staggerTimerSec: 0,
        distancePx: 180,
        ambushRadiusPx: 220,
      }),
    ).toBe(true);

    expect(
      canTriggerGeneralAmbushDisgrace({
        isMissionTarget: true,
        staggerTimerSec: 1.2,
        distancePx: 100,
        ambushRadiusPx: 220,
      }),
    ).toBe(false);

    expect(
      canTriggerWashingovDecoyKo({
        targetIndex: 3,
        isCharging: true,
        staggerTimerSec: 0,
        distanceToDecoyPx: 48,
      }),
    ).toBe(true);

    expect(
      canTriggerWashingovDecoyKo({
        targetIndex: 1,
        isCharging: true,
        staggerTimerSec: 0,
        distanceToDecoyPx: 20,
      }),
    ).toBe(false);

    expect(getGeneralDamageTakenMultiplier("none")).toBe(1.0);
    expect(getGeneralDamageTakenMultiplier("parade_disgrace")).toBe(
      GENERAL_PARADE_DISGRACE_VULN_MULT,
    );
    expect(getGeneralDamageTakenMultiplier("laundry_day_ko")).toBe(GENERAL_LAUNDRY_KO_VULN_MULT);
  });

  it("computes 3 staggered Red-Tape Mortar Grid target rings", () => {
    const grid = computeRedTapeMortarGrid(0, 120);
    expect(grid).toHaveLength(3);
    expect(grid[0].delaySec).toBeLessThan(grid[1].delaySec);
    expect(grid[1].delaySec).toBeLessThan(grid[2].delaySec);
    expect(grid[1].dy).toBeGreaterThan(0);
    expect(grid[2].dy).toBeLessThan(0);
  });
});

describe("Operation 02: Escalating Inflatable S-400 Decoys", () => {
  it("defines 3 escalating S-400 variants with concise <=38 char boss bar titles", () => {
    const s1 = getS400VariantSpec(1);
    const s2 = getS400VariantSpec(2);
    const s3 = getS400VariantSpec(3);

    expect(s1.blowerCount).toBe(0);
    expect(s2.blowerCount).toBe(2);
    expect(s3.dropsRubberPopMines).toBe(true);
    expect(s3.rocketFanCount).toBeGreaterThan(s1.rocketFanCount);
    expect(clampS400VariantIndex(0)).toBe(1);

    for (const idx of [1, 2, 3] as const) {
      expect(formatS400BossTitle(idx, "none", 0).length).toBeLessThanOrEqual(38);
      expect(formatS400BossTitle(idx, "none", 2).length).toBeLessThanOrEqual(38);
      expect(formatS400BossTitle(idx, "air_leak_puncture", 0).length).toBeLessThanOrEqual(38);
      expect(formatS400BossTitle(idx, "blower_hose_severed", 0).length).toBeLessThanOrEqual(38);
    }
  });

  it("acquires radar cone lock only when player is unstealthed, inside cone, and no decoy is active", () => {
    expect(
      isTargetInsideS400RadarCone({
        bossX: 0,
        bossY: 0,
        targetX: 250,
        targetY: 20,
        radarAngleRad: 0,
        isPlayerStealthed: false,
        hasActiveDecoy: false,
      }),
    ).toBe(true);

    // Flannel Stealth immediately breaks S-400 radar cone lock
    expect(
      isTargetInsideS400RadarCone({
        bossX: 0,
        bossY: 0,
        targetX: 250,
        targetY: 20,
        radarAngleRad: 0,
        isPlayerStealthed: true,
        hasActiveDecoy: false,
      }),
    ).toBe(false);

    // Washing Machine Decoy diverts S-400 radar cone lock
    expect(
      isTargetInsideS400RadarCone({
        bossX: 0,
        bossY: 0,
        targetX: 250,
        targetY: 20,
        radarAngleRad: 0,
        isPlayerStealthed: false,
        hasActiveDecoy: true,
      }),
    ).toBe(false);
  });

  it("heals via Air-Compressor Blowers while active and applies puncture/hose-sever vulnerability", () => {
    expect(computeS400BlowerHealAmount(1000, 2, 1.0, 0)).toBeCloseTo(25, 4);
    expect(computeS400BlowerHealAmount(1000, 2, 1.0, 1.5)).toBe(0);
    expect(computeS400BlowerHealAmount(1000, 0, 1.0, 0)).toBe(0);

    expect(getS400DamageTakenMultiplier(0, 0)).toBe(1.0);
    expect(getS400DamageTakenMultiplier(1.2, 0)).toBe(S400_PUNCTURE_VULN_MULT);
    expect(getS400DamageTakenMultiplier(1.2, 2.0)).toBe(S400_BLOWER_SEVER_VULN_MULT);
  });
});

describe("Operation 03: Big Zombie Prigozhin Clone 2-Phase Overhaul", () => {
  it("transitions to Phase 2 at <= 55% HP and keeps boss bar titles <= 38 chars", () => {
    expect(getPrigozhinPhase(0.8)).toBe(1);
    expect(getPrigozhinPhase(0.55)).toBe(2);
    expect(getPrigozhinPhase(0.2)).toBe(2);

    expect(formatPrigozhinBossTitle(1, false).length).toBeLessThanOrEqual(38);
    expect(formatPrigozhinBossTitle(2, false).length).toBeLessThanOrEqual(38);
    expect(formatPrigozhinBossTitle(2, true).length).toBeLessThanOrEqual(38);
  });

  it("guarantees sledgehammer_slam on Attack 0 and unlocks leap_slam + mutiny_mortar_barrage in Phase 2", () => {
    const first = selectNextPrigozhinAttack({
      phase: 1,
      attackIndex: 0,
      lastAttack: "none",
      activeShellCrates: 0,
    });
    expect(first).toBe("sledgehammer_slam");

    const p2Leap = selectNextPrigozhinAttack({
      phase: 2,
      attackIndex: 5,
      lastAttack: "wagner_shock_summon",
      activeShellCrates: 0,
    });
    expect(p2Leap).toBe("leap_slam");

    expect(getPrigozhinAttackWindupSec("sledgehammer_slam", 2)).toBeLessThan(
      getPrigozhinAttackWindupSec("sledgehammer_slam", 1),
    );
    expect(getPrigozhinAttackCooldownSec(2)).toBeLessThan(getPrigozhinAttackCooldownSec(1));
  });

  it("triggers SHOI-GUUU! HAMMER JAMMED! when sledgehammer_slam or leap_slam hits Decoy or Article 5 Ambush", () => {
    expect(
      canTriggerPrigozhinHammerJam({
        activeAttack: "sledgehammer_slam",
        staggerTimerSec: 0,
        hitWashingMachineDecoy: true,
        caughtInArticle5Ambush: false,
      }),
    ).toBe(true);

    expect(
      canTriggerPrigozhinHammerJam({
        activeAttack: "leap_slam",
        staggerTimerSec: 0,
        hitWashingMachineDecoy: false,
        caughtInArticle5Ambush: true,
      }),
    ).toBe(true);

    expect(
      canTriggerPrigozhinHammerJam({
        activeAttack: "ammo_crate_volley",
        staggerTimerSec: 0,
        hitWashingMachineDecoy: true,
        caughtInArticle5Ambush: true,
      }),
    ).toBe(false);

    expect(getPrigozhinDamageTakenMultiplier(0)).toBe(1.0);
    expect(getPrigozhinDamageTakenMultiplier(2.0)).toBe(PRIGOZHIN_HAMMER_JAM_VULN_MULT);
  });
});
