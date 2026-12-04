import { describe, expect, it } from "vitest";
import {
  canRollRandomGeneral,
  canSpawnPrigozhin,
  canSpawnPutinMech,
  canSpawnVolokov,
  computeMissionGeneralHp,
  computeSafeBossSpawnPoint,
  computeUnlockedMissionAfterRun,
  getCompletedMissionCount,
  getMissionDef,
  getMissionHudCue,
  getNextMissionCountdown,
  getNextMissionSpawnTime,
  isCampaignComplete,
  isMissionComplete,
  MISSION1_GENERAL_COUNT,
  MISSION1_GENERAL_INTERVAL_SEC,
  MISSION2_PRIGOZHIN_SPAWN_SEC,
  MISSION4_MECH_SPAWN_SEC,
  MISSION5_VOLOKOV_SPAWN_SEC,
  MISSIONS,
  resolveDefaultSelectedMission,
  separateEdgeIndicator,
  shouldSpawnNextMissionTarget,
  shouldTriggerIncomingWarning,
} from "./missions";

describe("campaign missions", () => {
  it("defines Mission 1 as 3 enemy generals spawning every 70 seconds", () => {
    const m1 = getMissionDef(1);
    expect(m1.id).toBe(1);
    expect(m1.objectiveKind).toBe("generals");
    expect(m1.targetCount).toBe(MISSION1_GENERAL_COUNT);
    expect(m1.targetCount).toBe(3);
    expect(m1.spawnIntervalSec).toBe(MISSION1_GENERAL_INTERVAL_SEC);
    expect(m1.spawnIntervalSec).toBe(70);
    expect(m1.spawnTimesSec).toEqual([70, 140, 210]);
    expect(m1.targetNames).toHaveLength(3);
    expect(MISSIONS).toHaveLength(5);
  });

  it("defines Mission 2 as defeating Zombie Prigozhin spawning after 5 minutes (300s)", () => {
    const m2 = getMissionDef(2);
    expect(m2.id).toBe(2);
    expect(m2.objectiveKind).toBe("prigozhin");
    expect(m2.targetCount).toBe(1);
    expect(MISSION2_PRIGOZHIN_SPAWN_SEC).toBe(300);
    expect(m2.spawnTimesSec).toEqual([300]);
    expect(shouldSpawnNextMissionTarget(m2, 0, 299.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m2, 0, 300)).toBe(true);
    expect(shouldSpawnNextMissionTarget(m2, 1, 350)).toBe(false);
  });

  it("restricts Zombie Prigozhin to Mission 2, Putin Battle Mech to Mission 4, and General Volokov to Mission 5", () => {
    expect(canSpawnPrigozhin(1)).toBe(false);
    expect(canSpawnPrigozhin(2)).toBe(true);
    expect(canSpawnPrigozhin(3)).toBe(false);
    expect(canSpawnPrigozhin(4)).toBe(false);
    expect(canSpawnPrigozhin(5)).toBe(false);

    expect(canSpawnPutinMech(1)).toBe(false);
    expect(canSpawnPutinMech(2)).toBe(false);
    expect(canSpawnPutinMech(3)).toBe(false);
    expect(canSpawnPutinMech(4)).toBe(true);
    expect(canSpawnPutinMech(5)).toBe(false);

    expect(canSpawnVolokov(1)).toBe(false);
    expect(canSpawnVolokov(2)).toBe(false);
    expect(canSpawnVolokov(3)).toBe(false);
    expect(canSpawnVolokov(4)).toBe(false);
    expect(canSpawnVolokov(5)).toBe(true);
  });

  it("defines Mission 3 as Balloon Buster, Mission 4 as Iron Kremlin, and Mission 5 as Nu, Pogodi! Katyusha", () => {
    const m3 = getMissionDef(3);
    expect(m3.id).toBe(3);
    expect(m3.objectiveKind).toBe("s400");
    expect(m3.targetCount).toBe(3);
    expect(m3.spawnTimesSec).toEqual([60, 135, 210]);

    const m4 = getMissionDef(4);
    expect(m4.id).toBe(4);
    expect(m4.title).toBe("IRON KREMLIN");
    expect(m4.objectiveKind).toBe("mech");
    expect(m4.objectiveLabel).toBe("MECH");
    expect(m4.targetCount).toBe(1);
    expect(MISSION4_MECH_SPAWN_SEC).toBe(180);
    expect(m4.spawnTimesSec).toEqual([180]);
    expect(shouldSpawnNextMissionTarget(m4, 0, 179.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m4, 0, 180)).toBe(true);
    expect(shouldSpawnNextMissionTarget(m4, 1, 240)).toBe(false);

    const m5 = getMissionDef(5);
    expect(m5.id).toBe(5);
    expect(m5.code).toBe("M5");
    expect(m5.title).toBe("NU, POGODI! KATYUSHA");
    expect(m5.objectiveKind).toBe("volokov");
    expect(m5.objectiveLabel).toBe("VOLOKOV");
    expect(m5.targetCount).toBe(1);
    expect(MISSION5_VOLOKOV_SPAWN_SEC).toBe(180);
    expect(m5.spawnTimesSec).toEqual([180]);
    expect(shouldSpawnNextMissionTarget(m5, 0, 179.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m5, 0, 180)).toBe(true);
    expect(shouldSpawnNextMissionTarget(m5, 1, 240)).toBe(false);
  });

  it("schedules generals one after another every 70 seconds in Mission 1", () => {
    const m1 = getMissionDef(1);

    expect(getNextMissionSpawnTime(m1, 0)).toBe(70);
    expect(shouldSpawnNextMissionTarget(m1, 0, 69.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m1, 0, 70)).toBe(true);
    expect(getNextMissionCountdown(m1, 0, 25)).toBe(45);

    expect(getNextMissionSpawnTime(m1, 1)).toBe(140);
    expect(shouldSpawnNextMissionTarget(m1, 1, 139.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m1, 1, 140)).toBe(true);
    expect(getNextMissionCountdown(m1, 1, 100)).toBe(40);

    expect(getNextMissionSpawnTime(m1, 2)).toBe(210);
    expect(shouldSpawnNextMissionTarget(m1, 2, 209.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m1, 2, 210)).toBe(true);
    expect(getNextMissionCountdown(m1, 2, 180)).toBe(30);

    expect(getNextMissionSpawnTime(m1, 3)).toBeNull();
    expect(shouldSpawnNextMissionTarget(m1, 3, 500)).toBe(false);
    expect(getNextMissionCountdown(m1, 3, 215)).toBeNull();
  });

  it("uses endless countdown when endless mode is active", () => {
    const m1 = getMissionDef(1);
    expect(getNextMissionCountdown(m1, 3, 220, true, 270)).toBe(50);
    expect(getNextMissionCountdown(m1, 3, 280, true, 270)).toBe(0);
  });

  it("computes accurate HUD cue labels for Missions 1..5 and endless", () => {
    const m1 = getMissionDef(1);
    expect(getMissionHudCue(m1, 0, 20, false, 0)).toEqual({ countdown: 50, label: "NEXT GEN" });
    expect(getMissionHudCue(m1, 3, 215, false, 0)).toEqual({
      countdown: null,
      label: "FINAL TARGET OUT",
    });

    const m2 = getMissionDef(2);
    expect(getMissionHudCue(m2, 0, 0, false, 0)).toEqual({
      countdown: 300,
      label: "PRIGOZHIN",
    });
    expect(getMissionHudCue(m2, 0, 120, false, 0)).toEqual({
      countdown: 180,
      label: "PRIGOZHIN",
    });
    expect(getMissionHudCue(m2, 1, 305, false, 0)).toEqual({
      countdown: null,
      label: "FINAL TARGET OUT",
    });

    const m3 = getMissionDef(3);
    expect(getMissionHudCue(m3, 0, 15, false, 0)).toEqual({ countdown: 45, label: "NEXT S-400" });

    const m4 = getMissionDef(4);
    expect(getMissionHudCue(m4, 0, 30, false, 0)).toEqual({
      countdown: 150,
      label: "PUTIN MECH",
    });
    expect(getMissionHudCue(m4, 1, 185, false, 0)).toEqual({
      countdown: null,
      label: "FINAL TARGET OUT",
    });

    const m5 = getMissionDef(5);
    expect(getMissionHudCue(m5, 0, 40, false, 0)).toEqual({
      countdown: 140,
      label: "VOLOKOV",
    });
    expect(getMissionHudCue(m5, 1, 185, false, 0)).toEqual({
      countdown: null,
      label: "FINAL TARGET OUT",
    });

    expect(getMissionHudCue(m1, 3, 220, true, 260)).toEqual({
      countdown: 40,
      label: "NEXT BOSS",
    });
  });

  it("prevents random background generals from spawning in Mission 1", () => {
    expect(canRollRandomGeneral(1)).toBe(false);
    expect(canRollRandomGeneral(2)).toBe(true);
    expect(canRollRandomGeneral(3)).toBe(true);
    expect(canRollRandomGeneral(4)).toBe(true);
    expect(canRollRandomGeneral(5)).toBe(true);
  });

  it("scales Mission 1 general HP progressively (3x baseline) without dipping below baseline", () => {
    const g1 = computeMissionGeneralHp(0, 1);
    const g2 = computeMissionGeneralHp(1, 1.3);
    const g3 = computeMissionGeneralHp(2, 1.8);
    expect(g1).toBe(900);
    expect(g2).toBeGreaterThan(g1);
    expect(g3).toBeGreaterThan(g2);
    expect(computeMissionGeneralHp(-1, 0.2)).toBe(900);
  });

  it("completes mission only after all targets are defeated", () => {
    const m1 = getMissionDef(1);
    expect(isMissionComplete(m1, 0)).toBe(false);
    expect(isMissionComplete(m1, 2)).toBe(false);
    expect(isMissionComplete(m1, 3)).toBe(true);
    expect(isMissionComplete(m1, 4)).toBe(true);

    const m2 = getMissionDef(2);
    expect(isMissionComplete(m2, 0)).toBe(false);
    expect(isMissionComplete(m2, 1)).toBe(true);
  });

  it("keeps all campaign missions unlocked from the start and picks default selection cleanly", () => {
    expect(computeUnlockedMissionAfterRun(1, 1, false)).toBe(5);
    expect(computeUnlockedMissionAfterRun(1, 1, true)).toBe(5);
    expect(computeUnlockedMissionAfterRun(5, 1, false)).toBe(5);
    expect(computeUnlockedMissionAfterRun(5, 2, true)).toBe(5);
    expect(computeUnlockedMissionAfterRun(5, 5, true)).toBe(5);

    expect(resolveDefaultSelectedMission(5, [])).toBe(1);
    expect(resolveDefaultSelectedMission(5, [1])).toBe(2);
    expect(resolveDefaultSelectedMission(5, [1, 2])).toBe(3);
    expect(resolveDefaultSelectedMission(5, [1, 2, 3])).toBe(4);
    expect(resolveDefaultSelectedMission(5, [1, 2, 3, 4])).toBe(5);
    expect(resolveDefaultSelectedMission(5, [1, 2, 3, 4, 5])).toBe(5);
  });

  it("triggers incoming warning within 10s before each scheduled target once per target", () => {
    const m1 = getMissionDef(1);
    expect(shouldTriggerIncomingWarning(m1, 0, 0, 58)).toBe(false);
    expect(shouldTriggerIncomingWarning(m1, 0, 0, 60)).toBe(true);
    expect(shouldTriggerIncomingWarning(m1, 0, 1, 65)).toBe(false);
    expect(shouldTriggerIncomingWarning(m1, 1, 1, 130)).toBe(true);
    expect(shouldTriggerIncomingWarning(m1, 3, 3, 250)).toBe(false);

    const m2 = getMissionDef(2);
    expect(shouldTriggerIncomingWarning(m2, 0, 0, 289)).toBe(false);
    expect(shouldTriggerIncomingWarning(m2, 0, 0, 290)).toBe(true);
    expect(shouldTriggerIncomingWarning(m2, 0, 1, 295)).toBe(false);
  });

  it("maintains minimum boss/general spawn standoff even when player is pinned in a map corner", () => {
    const cornerSpawn = computeSafeBossSpawnPoint(180, 180, 380, -Math.PI * 0.75, 3600, 180, 290);
    expect(cornerSpawn.x).toBeGreaterThanOrEqual(180);
    expect(cornerSpawn.y).toBeGreaterThanOrEqual(180);
    expect(Math.hypot(cornerSpawn.x - 180, cornerSpawn.y - 180)).toBeGreaterThanOrEqual(290);

    const openSpawn = computeSafeBossSpawnPoint(1800, 1800, 380, 0, 3600, 180, 290);
    expect(Math.round(openSpawn.x)).toBe(2180);
    expect(Math.round(openSpawn.y)).toBe(1800);
  });

  it("separates overlapping off-screen compass indicators while respecting viewport bounds", () => {
    const separated = separateEdgeIndicator(500, 120, 500, 120, 50, 950, 90, 650, 66);
    expect(Math.hypot(separated.x - 500, separated.y - 120)).toBeGreaterThanOrEqual(60);
    expect(separated.x).toBeGreaterThanOrEqual(50);
    expect(separated.x).toBeLessThanOrEqual(950);
    expect(separated.y).toBeGreaterThanOrEqual(90);
    expect(separated.y).toBeLessThanOrEqual(650);

    const alreadyFar = separateEdgeIndicator(120, 120, 400, 400, 50, 950, 90, 650, 66);
    expect(alreadyFar).toEqual({ x: 120, y: 120 });
  });

  it("tracks completed mission counts defensively and detects full campaign completion", () => {
    expect(getCompletedMissionCount(undefined)).toBe(0);
    expect(getCompletedMissionCount([])).toBe(0);
    expect(getCompletedMissionCount([1, 1, 99, -2])).toBe(1);
    expect(isCampaignComplete([1, 2, 3, 4])).toBe(false);
    expect(isCampaignComplete([1, 2, 3, 4, 5])).toBe(true);
    expect(getCompletedMissionCount([1, 2, 3, 4, 5, 5])).toBe(5);
  });
});
