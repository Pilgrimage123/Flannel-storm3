import { describe, expect, it } from "vitest";
import {
  ALL_REGULAR_HOSTILES,
  canRollRandomGeneral,
  canSpawnPrigozhin,
  canSpawnPutinMech,
  canSpawnVolokov,
  computeMissionGeneralHp,
  computeSafeBossSpawnPoint,
  computeUnlockedMissionAfterRun,
  ENDLESS_BOSS_ROTATION,
  getCompletedMissionCount,
  getDueVanguardSquad,
  getMissionDef,
  getMissionHudCue,
  getNextMissionCountdown,
  getNextMissionSpawnTime,
  isCampaignComplete,
  isHostileAllowed,
  isMissionComplete,
  MISSION1_GENERAL_COUNT,
  MISSION1_GENERAL_INTERVAL_SEC,
  MISSION3_PRIGOZHIN_SPAWN_SEC,
  MISSION4_VOLOKOV_SPAWN_SEC,
  MISSION5_MECH_SPAWN_SEC,
  MISSIONS,
  pickEndlessBossKind,
  pickMissionSquadRush,
  resolveDefaultSelectedMission,
  rollHostileKind,
  separateEdgeIndicator,
  shouldSpawnNextMissionTarget,
  shouldTriggerIncomingWarning,
  SQUAD_RUSH_REQUIREMENTS,
} from "./missions";

describe("campaign missions", () => {
  it("defines Mission 1 as 3 enemy generals spawning every 60 seconds", () => {
    const m1 = getMissionDef(1);
    expect(m1.id).toBe(1);
    expect(m1.objectiveKind).toBe("generals");
    expect(m1.targetCount).toBe(MISSION1_GENERAL_COUNT);
    expect(m1.targetCount).toBe(3);
    expect(m1.spawnIntervalSec).toBe(MISSION1_GENERAL_INTERVAL_SEC);
    expect(m1.spawnIntervalSec).toBe(60);
    expect(m1.spawnTimesSec).toEqual([60, 120, 180]);
    expect(m1.targetNames).toHaveLength(3);
    expect(MISSIONS).toHaveLength(5);
  });

  it("defines Mission 2 as Balloon Buster, Mission 3 as Zombie Warlord, Mission 4 as Nu, Pogodi! Katyusha, and Mission 5 as Iron Kremlin", () => {
    const m2 = getMissionDef(2);
    expect(m2.id).toBe(2);
    expect(m2.title).toBe("BALLOON BUSTER");
    expect(m2.objectiveKind).toBe("s400");
    expect(m2.targetCount).toBe(3);
    expect(m2.spawnTimesSec).toEqual([55, 115, 175]);

    const m3 = getMissionDef(3);
    expect(m3.id).toBe(3);
    expect(m3.title).toBe("ZOMBIE WARLORD");
    expect(m3.objectiveKind).toBe("prigozhin");
    expect(m3.targetCount).toBe(1);
    expect(MISSION3_PRIGOZHIN_SPAWN_SEC).toBe(210);
    expect(m3.spawnTimesSec).toEqual([210]);
    expect(shouldSpawnNextMissionTarget(m3, 0, 209.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m3, 0, 210)).toBe(true);
    expect(shouldSpawnNextMissionTarget(m3, 1, 250)).toBe(false);

    const m4 = getMissionDef(4);
    expect(m4.id).toBe(4);
    expect(m4.code).toBe("M4");
    expect(m4.title).toBe("NU, POGODI! KATYUSHA");
    expect(m4.objectiveKind).toBe("volokov");
    expect(m4.objectiveLabel).toBe("VOLOKOV");
    expect(m4.targetCount).toBe(1);
    expect(MISSION4_VOLOKOV_SPAWN_SEC).toBe(210);
    expect(m4.spawnTimesSec).toEqual([210]);
    expect(shouldSpawnNextMissionTarget(m4, 0, 209.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m4, 0, 210)).toBe(true);
    expect(shouldSpawnNextMissionTarget(m4, 1, 250)).toBe(false);

    const m5 = getMissionDef(5);
    expect(m5.id).toBe(5);
    expect(m5.code).toBe("M5");
    expect(m5.title).toBe("IRON KREMLIN");
    expect(m5.objectiveKind).toBe("mech");
    expect(m5.objectiveLabel).toBe("MECH");
    expect(m5.targetCount).toBe(1);
    expect(MISSION5_MECH_SPAWN_SEC).toBe(240);
    expect(m5.spawnTimesSec).toEqual([240]);
    expect(shouldSpawnNextMissionTarget(m5, 0, 239.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m5, 0, 240)).toBe(true);
    expect(shouldSpawnNextMissionTarget(m5, 1, 280)).toBe(false);
  });

  it("restricts Zombie Prigozhin to Mission 3, General Volokov to Mission 4, and Putin Battle Mech to Mission 5", () => {
    expect(canSpawnPrigozhin(1)).toBe(false);
    expect(canSpawnPrigozhin(2)).toBe(false);
    expect(canSpawnPrigozhin(3)).toBe(true);
    expect(canSpawnPrigozhin(4)).toBe(false);
    expect(canSpawnPrigozhin(5)).toBe(false);

    expect(canSpawnVolokov(1)).toBe(false);
    expect(canSpawnVolokov(2)).toBe(false);
    expect(canSpawnVolokov(3)).toBe(false);
    expect(canSpawnVolokov(4)).toBe(true);
    expect(canSpawnVolokov(5)).toBe(false);

    expect(canSpawnPutinMech(1)).toBe(false);
    expect(canSpawnPutinMech(2)).toBe(false);
    expect(canSpawnPutinMech(3)).toBe(false);
    expect(canSpawnPutinMech(4)).toBe(false);
    expect(canSpawnPutinMech(5)).toBe(true);
  });

  it("gradually expands Unit Rosters monotonically from M1 to M5 and unlocks all 12 in Endless Patrol", () => {
    for (let i = 0; i < MISSIONS.length - 1; i++) {
      const curr = MISSIONS[i]!;
      const next = MISSIONS[i + 1]!;
      for (const unit of curr.unitRoster) {
        expect(next.unitRoster).toContain(unit);
      }
      expect(next.unitRoster.length).toBeGreaterThan(curr.unitRoster.length);
    }
    expect(getMissionDef(5).unitRoster).toEqual(ALL_REGULAR_HOSTILES);

    expect(isHostileAllowed(getMissionDef(1), "dog", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(1), "turtle", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(1), "turtle", true)).toBe(true);
    expect(isHostileAllowed(getMissionDef(2), "dog", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(2), "bear", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(3), "mtlb", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(4), "mtlb", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(4), "turtle", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(5), "turtle", false)).toBe(true);
  });

  it("never rolls out-of-roster hostiles across all missions and time brackets, and emits all 12 in Endless Patrol", () => {
    const timeBrackets = [0, 30, 75, 140, 220];
    for (const m of MISSIONS) {
      for (const t of timeBrackets) {
        for (let step = 0; step < 50; step++) {
          const picked = rollHostileKind(m, t, false, () => (step + 0.37) / 50);
          expect(m.unitRoster).toContain(picked);
        }
      }
    }

    const seenEndless = new Set<string>();
    const m1 = getMissionDef(1);
    for (let step = 0; step < 400; step++) {
      seenEndless.add(rollHostileKind(m1, 200, true, () => (step + 0.13) / 400));
    }
    expect(seenEndless.size).toBe(ALL_REGULAR_HOSTILES.length);
  });

  it("selects only roster-safe Specialized Squad Rushes", () => {
    for (const m of MISSIONS) {
      for (const t of [5, 25, 90, 180]) {
        for (let idx = 0; idx < 12; idx++) {
          const rush = pickMissionSquadRush(m, t, idx, false);
          for (const req of SQUAD_RUSH_REQUIREMENTS[rush]) {
            expect(m.unitRoster).toContain(req);
          }
        }
      }
    }
  });

  it("fires scripted Vanguard Squads at exact timestamps in M3, M4, and M5", () => {
    expect(getDueVanguardSquad(getMissionDef(1), 0, 150)).toBeNull();
    expect(getDueVanguardSquad(getMissionDef(2), 0, 150)).toBeNull();

    const m3 = getMissionDef(3);
    expect(getDueVanguardSquad(m3, 0, 104.9)).toBeNull();
    expect(getDueVanguardSquad(m3, 0, 105)?.name).toBe("WAGNER SHOCK VANGUARD");
    expect(getDueVanguardSquad(m3, 1, 200)).toBeNull();

    const m4 = getMissionDef(4);
    expect(getDueVanguardSquad(m4, 0, 104.9)).toBeNull();
    expect(getDueVanguardSquad(m4, 0, 105)?.name).toBe("MOTORIZED CONVOY AMBUSH");

    const m5 = getMissionDef(5);
    expect(getDueVanguardSquad(m5, 0, 94.9)).toBeNull();
    expect(getDueVanguardSquad(m5, 0, 95)?.name).toBe("ARMORED PHALANX");
    expect(getDueVanguardSquad(m5, 1, 169.9)).toBeNull();
    expect(getDueVanguardSquad(m5, 1, 170)?.name).toBe("KREMLIN GUARD COMMAND");
    expect(getDueVanguardSquad(m5, 2, 230)).toBeNull();
  });

  it("rotates Endless Patrol across all 4 major bosses", () => {
    expect(ENDLESS_BOSS_ROTATION).toEqual(["boss", "prigozhin", "volokov", "mech"]);
    expect(pickEndlessBossKind(0)).toBe("boss");
    expect(pickEndlessBossKind(1)).toBe("prigozhin");
    expect(pickEndlessBossKind(2)).toBe("volokov");
    expect(pickEndlessBossKind(3)).toBe("mech");
    expect(pickEndlessBossKind(4)).toBe("boss");
  });

  it("schedules generals one after another every 60 seconds in Mission 1", () => {
    const m1 = getMissionDef(1);

    expect(getNextMissionSpawnTime(m1, 0)).toBe(60);
    expect(shouldSpawnNextMissionTarget(m1, 0, 59.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m1, 0, 60)).toBe(true);
    expect(getNextMissionCountdown(m1, 0, 25)).toBe(35);

    expect(getNextMissionSpawnTime(m1, 1)).toBe(120);
    expect(shouldSpawnNextMissionTarget(m1, 1, 119.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m1, 1, 120)).toBe(true);
    expect(getNextMissionCountdown(m1, 1, 100)).toBe(20);

    expect(getNextMissionSpawnTime(m1, 2)).toBe(180);
    expect(shouldSpawnNextMissionTarget(m1, 2, 179.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m1, 2, 180)).toBe(true);
    expect(getNextMissionCountdown(m1, 2, 160)).toBe(20);

    expect(getNextMissionSpawnTime(m1, 3)).toBeNull();
    expect(shouldSpawnNextMissionTarget(m1, 3, 500)).toBe(false);
    expect(getNextMissionCountdown(m1, 3, 185)).toBeNull();
  });

  it("uses endless countdown when endless mode is active", () => {
    const m1 = getMissionDef(1);
    expect(getNextMissionCountdown(m1, 3, 220, true, 270)).toBe(50);
    expect(getNextMissionCountdown(m1, 3, 280, true, 270)).toBe(0);
  });

  it("computes accurate HUD cue labels for Missions 1..5 and endless", () => {
    const m1 = getMissionDef(1);
    expect(getMissionHudCue(m1, 0, 20, false, 0)).toEqual({ countdown: 40, label: "NEXT GEN" });
    expect(getMissionHudCue(m1, 3, 185, false, 0)).toEqual({
      countdown: null,
      label: "FINAL TARGET OUT",
    });

    const m2 = getMissionDef(2);
    expect(getMissionHudCue(m2, 0, 15, false, 0)).toEqual({ countdown: 40, label: "NEXT S-400" });

    const m3 = getMissionDef(3);
    expect(getMissionHudCue(m3, 0, 0, false, 0)).toEqual({
      countdown: 210,
      label: "PRIGOZHIN",
    });
    expect(getMissionHudCue(m3, 1, 215, false, 0)).toEqual({
      countdown: null,
      label: "FINAL TARGET OUT",
    });

    const m4 = getMissionDef(4);
    expect(getMissionHudCue(m4, 0, 40, false, 0)).toEqual({
      countdown: 170,
      label: "VOLOKOV",
    });
    expect(getMissionHudCue(m4, 1, 215, false, 0)).toEqual({
      countdown: null,
      label: "FINAL TARGET OUT",
    });

    const m5 = getMissionDef(5);
    expect(getMissionHudCue(m5, 0, 30, false, 0)).toEqual({
      countdown: 210,
      label: "PUTIN MECH",
    });
    expect(getMissionHudCue(m5, 1, 245, false, 0)).toEqual({
      countdown: null,
      label: "FINAL TARGET OUT",
    });

    expect(getMissionHudCue(m1, 3, 220, true, 260)).toEqual({
      countdown: 40,
      label: "NEXT BOSS",
    });
  });

  it("prevents random background generals from spawning in Mission 1 and Mission 2", () => {
    expect(canRollRandomGeneral(1)).toBe(false);
    expect(canRollRandomGeneral(2)).toBe(false);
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

    const m3 = getMissionDef(3);
    expect(isMissionComplete(m3, 0)).toBe(false);
    expect(isMissionComplete(m3, 1)).toBe(true);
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
    expect(shouldTriggerIncomingWarning(m1, 0, 0, 48)).toBe(false);
    expect(shouldTriggerIncomingWarning(m1, 0, 0, 50)).toBe(true);
    expect(shouldTriggerIncomingWarning(m1, 0, 1, 55)).toBe(false);
    expect(shouldTriggerIncomingWarning(m1, 1, 1, 110)).toBe(true);
    expect(shouldTriggerIncomingWarning(m1, 3, 3, 250)).toBe(false);

    const m3 = getMissionDef(3);
    expect(shouldTriggerIncomingWarning(m3, 0, 0, 199)).toBe(false);
    expect(shouldTriggerIncomingWarning(m3, 0, 0, 200)).toBe(true);
    expect(shouldTriggerIncomingWarning(m3, 0, 1, 205)).toBe(false);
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

  it("deploys North Korean Ninjas in M3, M4, M5, and Endless Patrol while keeping M1 and M2 clear", () => {
    expect(isHostileAllowed(getMissionDef(1), "ninja", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(2), "ninja", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(3), "ninja", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(4), "ninja", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(5), "ninja", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(1), "ninja", true)).toBe(true);
  });
});
