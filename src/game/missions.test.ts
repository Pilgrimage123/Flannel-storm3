import { describe, expect, it } from "vitest";
import {
  ACT_ONE_MISSION_COUNT,
  ALL_REGULAR_HOSTILES,
  areHiddenMissionsUnlocked,
  canRollRandomGeneral,
  canSpawnBabaYaga,
  canSpawnBalloonTank,
  canSpawnCatherine,
  canSpawnHistorianVlad,
  canSpawnKadyrov,
  canSpawnPrigozhin,
  canSpawnPutinMech,
  canSpawnVladimir,
  canSpawnVolokov,
  clampVisibleMissionId,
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
  getVisibleCampaignSummary,
  getVisibleMissions,
  isCampaignComplete,
  isHostileAllowed,
  isMissionComplete,
  MISSION1_GENERAL_COUNT,
  MISSION1_GENERAL_INTERVAL_SEC,
  MISSION3_PRIGOZHIN_SPAWN_SEC,
  MISSION4_BALLOON_TANK_SPAWN_SEC,
  MISSION5_VOLOKOV_SPAWN_SEC,
  MISSION6_MECH_SPAWN_SEC,
  MISSION7_BABA_YAGA_SPAWN_SEC,
  MISSION8_CATHERINE_SPAWN_SEC,
  MISSION9_KADYROV_SPAWN_SEC,
  MISSION10_HISTORIAN_SPAWN_SEC,
  MISSION11_VLADIMIR_SPAWN_SEC,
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
    expect(MISSIONS).toHaveLength(12);
  });

  it("defines Act I (M1-M4 ending with Tsar-Tank Apocalypse prank) and Act II (M5-M11 ending with Vladimír)", () => {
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
    expect(m4.title).toBe("TSAR-TANK APOCALYPSE");
    expect(m4.objectiveKind).toBe("balloon_tank");
    expect(m4.objectiveLabel).toBe("TSAR-TANK");
    expect(m4.targetCount).toBe(1);
    expect(MISSION4_BALLOON_TANK_SPAWN_SEC).toBe(40);
    expect(m4.spawnTimesSec).toEqual([40]);
    expect(m4.terrain.sectorId).toBe("parade_ground");
    expect(shouldSpawnNextMissionTarget(m4, 0, 39.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m4, 0, 40)).toBe(true);
    expect(shouldSpawnNextMissionTarget(m4, 1, 60)).toBe(false);

    const m5 = getMissionDef(5);
    expect(m5.id).toBe(5);
    expect(m5.code).toBe("M5");
    expect(m5.title).toBe("NU, POGODI! KATYUSHA");
    expect(m5.objectiveKind).toBe("volokov");
    expect(m5.objectiveLabel).toBe("VOLOKOV");
    expect(m5.targetCount).toBe(1);
    expect(MISSION5_VOLOKOV_SPAWN_SEC).toBe(210);
    expect(m5.spawnTimesSec).toEqual([210]);
    expect(shouldSpawnNextMissionTarget(m5, 0, 209.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m5, 0, 210)).toBe(true);
    expect(shouldSpawnNextMissionTarget(m5, 1, 250)).toBe(false);

    const m6 = getMissionDef(6);
    expect(m6.id).toBe(6);
    expect(m6.code).toBe("M6");
    expect(m6.title).toBe("IRON KREMLIN");
    expect(m6.objectiveKind).toBe("mech");
    expect(m6.objectiveLabel).toBe("MECH");
    expect(m6.targetCount).toBe(1);
    expect(MISSION6_MECH_SPAWN_SEC).toBe(240);
    expect(m6.spawnTimesSec).toEqual([240]);
    expect(shouldSpawnNextMissionTarget(m6, 0, 239.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m6, 0, 240)).toBe(true);
    expect(shouldSpawnNextMissionTarget(m6, 1, 280)).toBe(false);

    const m7 = getMissionDef(7);
    expect(m7.id).toBe(7);
    expect(m7.code).toBe("M7");
    expect(m7.title).toBe("BABA YAGA'S LABYRINTH");
    expect(m7.objectiveKind).toBe("babayaga");
    expect(m7.objectiveLabel).toBe("BABA YAGA");
    expect(m7.targetCount).toBe(1);
    expect(MISSION7_BABA_YAGA_SPAWN_SEC).toBe(240);
    expect(m7.spawnTimesSec).toEqual([240]);
    expect(m7.terrain.sectorId).toBe("birchwood_hollow");
    expect(shouldSpawnNextMissionTarget(m7, 0, 239.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m7, 0, 240)).toBe(true);
    expect(shouldSpawnNextMissionTarget(m7, 1, 280)).toBe(false);

    const m8 = getMissionDef(8);
    expect(m8.id).toBe(8);
    expect(m8.code).toBe("M8");
    expect(m8.title).toBe("IMPERIAL PETROGRAD");
    expect(m8.objectiveKind).toBe("catherine");
    expect(m8.objectiveLabel).toBe("CARS-BOT 3000");
    expect(m8.targetCount).toBe(1);
    expect(MISSION8_CATHERINE_SPAWN_SEC).toBe(180);
    expect(m8.spawnTimesSec).toEqual([180]);
    expect(m8.terrain.sectorId).toBe("imperial_city");
    expect(shouldSpawnNextMissionTarget(m8, 0, 179.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m8, 0, 180)).toBe(true);
    expect(shouldSpawnNextMissionTarget(m8, 1, 220)).toBe(false);

    const m9 = getMissionDef(9);
    expect(m9.id).toBe(9);
    expect(m9.code).toBe("M9");
    expect(m9.title).toBe("TIKTOK SUBURB");
    expect(m9.objectiveKind).toBe("kadyrov");
    expect(m9.objectiveLabel).toBe("DON KADYROV");
    expect(m9.targetCount).toBe(1);
    expect(MISSION9_KADYROV_SPAWN_SEC).toBe(180);
    expect(m9.spawnTimesSec).toEqual([180]);
    expect(m9.terrain.sectorId).toBe("tiktok_suburb");
    expect(shouldSpawnNextMissionTarget(m9, 0, 179.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m9, 0, 180)).toBe(true);
    expect(shouldSpawnNextMissionTarget(m9, 1, 220)).toBe(false);

    const m10 = getMissionDef(10);
    expect(m10.id).toBe(10);
    expect(m10.code).toBe("M10");
    expect(m10.title).toBe("TALK SHOW DIPLOMACY");
    expect(m10.objectiveKind).toBe("historian_vlad");
    expect(m10.objectiveLabel).toBe("HISTORIAN VLAD");
    expect(getMissionDef(10, "cs").title).toBe("TALKSHOW DIPLOMACIE");
    expect(getMissionDef(10, "uk").title).toBe("ТОК-ШОУ ДИПЛОМАТІЯ");
    expect(m10.targetCount).toBe(1);
    expect(MISSION10_HISTORIAN_SPAWN_SEC).toBe(180);
    expect(m10.spawnTimesSec).toEqual([180]);
    expect(m10.terrain.sectorId).toBe("media_tower");
    expect(shouldSpawnNextMissionTarget(m10, 0, 179.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m10, 0, 180)).toBe(true);
    expect(shouldSpawnNextMissionTarget(m10, 1, 220)).toBe(false);

    const m11 = getMissionDef(11);
    expect(m11.id).toBe(11);
    expect(m11.code).toBe("M11");
    expect(m11.title).toBe("LORD OF THE LONG TABLE");
    expect(m11.objectiveKind).toBe("vladimir");
    expect(m11.objectiveLabel).toBe("VLADIMIR");
    expect(getMissionDef(11, "cs").title).toBe("PÁN DLOUHÉHO STOLU");
    expect(getMissionDef(11, "cs").objectiveLabel).toBe("VLADIMÍR");
    expect(getMissionDef(11, "uk").title).toBe("ВОЛОДАР ДОВГОГО СТОЛУ");
    expect(getMissionDef(11, "uk").objectiveLabel).toBe("ВОЛОДИМИР");
    expect(m11.targetCount).toBe(1);
    expect(MISSION11_VLADIMIR_SPAWN_SEC).toBe(180);
    expect(m11.spawnTimesSec).toEqual([180]);
    expect(m11.terrain.sectorId).toBe("golden_hall");
    expect(shouldSpawnNextMissionTarget(m11, 0, 179.9)).toBe(false);
    expect(shouldSpawnNextMissionTarget(m11, 0, 180)).toBe(true);
    expect(shouldSpawnNextMissionTarget(m11, 1, 220)).toBe(false);
  });

  it("restricts each campaign boss exclusively to its home mission", () => {
    expect(canSpawnPrigozhin(1)).toBe(false);
    expect(canSpawnPrigozhin(2)).toBe(false);
    expect(canSpawnPrigozhin(3)).toBe(true);
    expect(canSpawnPrigozhin(4)).toBe(false);
    expect(canSpawnPrigozhin(5)).toBe(false);

    expect(canSpawnBalloonTank(1)).toBe(false);
    expect(canSpawnBalloonTank(3)).toBe(false);
    expect(canSpawnBalloonTank(4)).toBe(true);
    expect(canSpawnBalloonTank(5)).toBe(false);
    expect(canSpawnBalloonTank(9)).toBe(false);

    expect(canSpawnVolokov(1)).toBe(false);
    expect(canSpawnVolokov(4)).toBe(false);
    expect(canSpawnVolokov(5)).toBe(true);
    expect(canSpawnVolokov(6)).toBe(false);

    expect(canSpawnPutinMech(1)).toBe(false);
    expect(canSpawnPutinMech(5)).toBe(false);
    expect(canSpawnPutinMech(6)).toBe(true);
    expect(canSpawnPutinMech(7)).toBe(false);

    expect(canSpawnBabaYaga(1)).toBe(false);
    expect(canSpawnBabaYaga(6)).toBe(false);
    expect(canSpawnBabaYaga(7)).toBe(true);
    expect(canSpawnBabaYaga(8)).toBe(false);

    expect(canSpawnCatherine(1)).toBe(false);
    expect(canSpawnCatherine(7)).toBe(false);
    expect(canSpawnCatherine(8)).toBe(true);
    expect(canSpawnCatherine(9)).toBe(false);

    expect(canSpawnKadyrov(1)).toBe(false);
    expect(canSpawnKadyrov(8)).toBe(false);
    expect(canSpawnKadyrov(9)).toBe(true);
    expect(canSpawnKadyrov(10)).toBe(false);

    expect(canSpawnHistorianVlad(1)).toBe(false);
    expect(canSpawnHistorianVlad(9)).toBe(false);
    expect(canSpawnHistorianVlad(10)).toBe(true);
    expect(canSpawnHistorianVlad(11)).toBe(false);

    expect(canSpawnVladimir(1)).toBe(false);
    expect(canSpawnVladimir(4)).toBe(false);
    expect(canSpawnVladimir(9)).toBe(false);
    expect(canSpawnVladimir(10)).toBe(false);
    expect(canSpawnVladimir(11)).toBe(true);
  });

  it("gradually expands Unit Rosters monotonically from M1 to M9 and unlocks all regular hostiles in Endless Patrol", () => {
    for (let i = 0; i < MISSIONS.length - 1; i++) {
      const curr = MISSIONS[i]!;
      const next = MISSIONS[i + 1]!;
      for (const unit of curr.unitRoster) {
        expect(next.unitRoster).toContain(unit);
      }
      expect(next.unitRoster.length).toBeGreaterThanOrEqual(curr.unitRoster.length);
    }
    expect(getMissionDef(8).unitRoster).toEqual(ALL_REGULAR_HOSTILES);
    expect(getMissionDef(9).unitRoster).toEqual(ALL_REGULAR_HOSTILES);

    expect(isHostileAllowed(getMissionDef(1), "dog", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(1), "turtle", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(1), "turtle", true)).toBe(true);
    expect(isHostileAllowed(getMissionDef(2), "dog", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(2), "bear", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(3), "mtlb", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(4), "mtlb", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(5), "mtlb", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(5), "turtle", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(6), "turtle", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(6), "sapling", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(7), "sapling", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(7), "cossack", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(8), "cossack", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(8), "matryoshka", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(1), "cossack", true)).toBe(true);
  });

  it("never rolls out-of-roster hostiles across all missions and time brackets, and emits all 16 in Endless Patrol", () => {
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

  it("fires scripted Vanguard Squads at exact timestamps across M1..M9", () => {
    const m1 = getMissionDef(1);
    expect(getDueVanguardSquad(m1, 0, 31.9)).toBeNull();
    expect(getDueVanguardSquad(m1, 0, 32)?.name).toBe("CHECKPOINT PATROL");
    expect(getDueVanguardSquad(m1, 1, 150)).toBeNull();
    expect(m1.terrain.extraCrateKind).toBe("washer_cache");
    expect(m1.terrain.extraCrateCount).toBe(2);

    const m2 = getMissionDef(2);
    expect(getDueVanguardSquad(m2, 0, 84.9)).toBeNull();
    expect(getDueVanguardSquad(m2, 0, 85)?.name).toBe("RADAR JAMMER SCREEN");
    expect(getDueVanguardSquad(m2, 1, 150)).toBeNull();

    const m3 = getMissionDef(3);
    expect(getDueVanguardSquad(m3, 0, 104.9)).toBeNull();
    expect(getDueVanguardSquad(m3, 0, 105)?.name).toBe("WAGNER SHOCK VANGUARD");
    expect(getDueVanguardSquad(m3, 1, 154.9)).toBeNull();
    expect(getDueVanguardSquad(m3, 1, 155)?.name).toBe("MUTINY BREACH TEAM");
    expect(getDueVanguardSquad(m3, 2, 200)).toBeNull();

    const m4 = getMissionDef(4);
    expect(getDueVanguardSquad(m4, 0, 17.9)).toBeNull();
    expect(getDueVanguardSquad(m4, 0, 18)?.name).toBe("PARADE CHEER SQUAD");
    expect(getDueVanguardSquad(m4, 1, 40)).toBeNull();

    const m5 = getMissionDef(5);
    expect(getDueVanguardSquad(m5, 0, 104.9)).toBeNull();
    expect(getDueVanguardSquad(m5, 0, 105)?.name).toBe("MOTORIZED CONVOY AMBUSH");
    expect(getDueVanguardSquad(m5, 1, 154.9)).toBeNull();
    expect(getDueVanguardSquad(m5, 1, 155)?.name).toBe("PONTOON BRIDGE ASSAULT");
    expect(getDueVanguardSquad(m5, 2, 200)).toBeNull();

    const m6 = getMissionDef(6);
    expect(getDueVanguardSquad(m6, 0, 94.9)).toBeNull();
    expect(getDueVanguardSquad(m6, 0, 95)?.name).toBe("ARMORED PHALANX");
    expect(getDueVanguardSquad(m6, 1, 169.9)).toBeNull();
    expect(getDueVanguardSquad(m6, 1, 170)?.name).toBe("KREMLIN GUARD COMMAND");
    expect(getDueVanguardSquad(m6, 2, 230)).toBeNull();

    const m7 = getMissionDef(7);
    expect(getDueVanguardSquad(m7, 0, 94.9)).toBeNull();
    expect(getDueVanguardSquad(m7, 0, 95)?.name).toBe("ENCHANTED SAPWOOD COVEN");
    expect(getDueVanguardSquad(m7, 1, 169.9)).toBeNull();
    expect(getDueVanguardSquad(m7, 1, 170)?.name).toBe("TWILIGHT WITCH-GUARD PHALANX");
    expect(getDueVanguardSquad(m7, 2, 230)).toBeNull();
  });

  it("rotates Endless Patrol across all 10 major bosses", () => {
    expect(ENDLESS_BOSS_ROTATION).toEqual([
      "boss",
      "prigozhin",
      "volokov",
      "mech",
      "babayaga",
      "catherine",
      "kadyrov",
      "historian_vlad",
      "vladimir",
      "seagal",
    ]);
    expect(pickEndlessBossKind(0)).toBe("boss");
    expect(pickEndlessBossKind(1)).toBe("prigozhin");
    expect(pickEndlessBossKind(2)).toBe("volokov");
    expect(pickEndlessBossKind(3)).toBe("mech");
    expect(pickEndlessBossKind(4)).toBe("babayaga");
    expect(pickEndlessBossKind(5)).toBe("catherine");
    expect(pickEndlessBossKind(6)).toBe("kadyrov");
    expect(pickEndlessBossKind(7)).toBe("historian_vlad");
    expect(pickEndlessBossKind(8)).toBe("vladimir");
    expect(pickEndlessBossKind(9)).toBe("seagal");
    expect(pickEndlessBossKind(10)).toBe("boss");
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

  it("computes accurate HUD cue labels for Missions 1..9 and endless", () => {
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
    expect(getMissionHudCue(m4, 0, 10, false, 0)).toEqual({
      countdown: 30,
      label: "TSAR-TANK",
    });
    expect(getMissionHudCue(m4, 1, 45, false, 0)).toEqual({
      countdown: null,
      label: "FINAL TARGET OUT",
    });

    const m5 = getMissionDef(5);
    expect(getMissionHudCue(m5, 0, 40, false, 0)).toEqual({
      countdown: 170,
      label: "VOLOKOV",
    });
    expect(getMissionHudCue(m5, 1, 215, false, 0)).toEqual({
      countdown: null,
      label: "FINAL TARGET OUT",
    });

    const m6 = getMissionDef(6);
    expect(getMissionHudCue(m6, 0, 30, false, 0)).toEqual({
      countdown: 210,
      label: "PUTIN MECH",
    });
    expect(getMissionHudCue(m6, 1, 245, false, 0)).toEqual({
      countdown: null,
      label: "FINAL TARGET OUT",
    });

    const m7 = getMissionDef(7);
    expect(getMissionHudCue(m7, 0, 30, false, 0)).toEqual({
      countdown: 210,
      label: "BABA YAGA",
    });
    expect(getMissionHudCue(m7, 1, 245, false, 0)).toEqual({
      countdown: null,
      label: "FINAL TARGET OUT",
    });

    const m8 = getMissionDef(8);
    expect(getMissionHudCue(m8, 0, 30, false, 0)).toEqual({
      countdown: 150,
      label: "CARS-BOT",
    });
    expect(getMissionHudCue(m8, 1, 185, false, 0)).toEqual({
      countdown: null,
      label: "FINAL TARGET OUT",
    });

    const m9 = getMissionDef(9);
    expect(getMissionHudCue(m9, 0, 30, false, 0)).toEqual({
      countdown: 150,
      label: "DON KADYROV",
    });
    expect(getMissionHudCue(m9, 1, 185, false, 0)).toEqual({
      countdown: null,
      label: "FINAL TARGET OUT",
    });

    const m11 = getMissionDef(11);
    expect(getMissionHudCue(m11, 0, 30, false, 0)).toEqual({
      countdown: 150,
      label: "VLADIMIR",
    });
    expect(getMissionHudCue(getMissionDef(11, "cs"), 0, 30, false, 0, "cs")).toEqual({
      countdown: 150,
      label: "VLADIMÍR",
    });
    expect(getMissionHudCue(m11, 1, 185, false, 0)).toEqual({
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
    expect(canRollRandomGeneral(6)).toBe(true);
  });

  it("scales Mission 1 general HP progressively (3x baseline) without dipping below baseline", () => {
    const g1 = computeMissionGeneralHp(0, 1);
    const g2 = computeMissionGeneralHp(1, 1.3);
    const g3 = computeMissionGeneralHp(2, 1.8);
    expect(g1).toBe(7920);
    expect(g2).toBeGreaterThan(g1);
    expect(g3).toBeGreaterThan(g2);
    expect(computeMissionGeneralHp(-1, 0.2)).toBe(7920);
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

  it("hides M5-M11 completely until M4 is beaten and flips visibility summary cleanly", () => {
    expect(ACT_ONE_MISSION_COUNT).toBe(4);
    expect(areHiddenMissionsUnlocked(undefined)).toBe(false);
    expect(areHiddenMissionsUnlocked([])).toBe(false);
    expect(areHiddenMissionsUnlocked([1, 2, 3])).toBe(false);
    expect(areHiddenMissionsUnlocked([4])).toBe(true);
    expect(areHiddenMissionsUnlocked([5])).toBe(true);

    expect(getVisibleMissions([])).toHaveLength(4);
    expect(getVisibleMissions([1, 2, 3]).map((m) => m.id)).toEqual([1, 2, 3, 4]);
    expect(getVisibleMissions([4]).map((m) => m.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);

    expect(getVisibleCampaignSummary([])).toEqual({
      visibleCompleted: 0,
      visibleTotal: 4,
      hiddenUnlocked: false,
      bunkerUnlocked: false,
      campaignCleared: false,
    });
    expect(getVisibleCampaignSummary([1, 2, 3, 1])).toEqual({
      visibleCompleted: 3,
      visibleTotal: 4,
      hiddenUnlocked: false,
      bunkerUnlocked: false,
      campaignCleared: false,
    });
    expect(getVisibleCampaignSummary([4])).toEqual({
      visibleCompleted: 1,
      visibleTotal: 11,
      hiddenUnlocked: true,
      bunkerUnlocked: false,
      campaignCleared: false,
    });
    expect(getVisibleCampaignSummary([1, 2, 3, 4])).toEqual({
      visibleCompleted: 4,
      visibleTotal: 11,
      hiddenUnlocked: true,
      bunkerUnlocked: false,
      campaignCleared: false,
    });
    expect(getVisibleCampaignSummary([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])).toEqual({
      visibleCompleted: 11,
      visibleTotal: 12,
      hiddenUnlocked: true,
      bunkerUnlocked: true,
      campaignCleared: false,
    });
    expect(getVisibleCampaignSummary([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).toEqual({
      visibleCompleted: 12,
      visibleTotal: 12,
      hiddenUnlocked: true,
      bunkerUnlocked: true,
      campaignCleared: true,
    });

    expect(clampVisibleMissionId(12, [])).toBe(4);
    expect(clampVisibleMissionId(12, [4])).toBe(11);
    expect(clampVisibleMissionId(12, [4, 11])).toBe(12);
    expect(clampVisibleMissionId(5, [1, 2, 3])).toBe(4);
    expect(clampVisibleMissionId(2, [])).toBe(2);
    expect(clampVisibleMissionId(11, [4])).toBe(11);
  });

  it("unlocks M1-M4 sequentially, unlocks M5-M11 sequentially upon clearing M4, and picks default selection cleanly", () => {
    expect(computeUnlockedMissionAfterRun(1, 1, false, [])).toBe(1);
    expect(computeUnlockedMissionAfterRun(1, 1, true, [])).toBe(2);
    expect(computeUnlockedMissionAfterRun(2, 2, true, [1])).toBe(3);
    expect(computeUnlockedMissionAfterRun(3, 3, true, [1, 2])).toBe(4);
    expect(computeUnlockedMissionAfterRun(4, 4, true, [1, 2, 3])).toBe(5);
    expect(computeUnlockedMissionAfterRun(5, 4, false, [4])).toBe(5);
    expect(computeUnlockedMissionAfterRun(11, 11, true, [4, 11])).toBe(12);
    expect(computeUnlockedMissionAfterRun(12, 12, true, [4, 11, 12])).toBe(12);

    // Endless Patrol respects unlockedHostiles when provided
    const m1 = getMissionDef(1);
    const m1Only = rollHostileKind(m1, 180, true, () => 0.5, ["conscript", "scooter"]);
    expect(["conscript", "scooter"]).toContain(m1Only);

    expect(resolveDefaultSelectedMission(4, [])).toBe(1);
    expect(resolveDefaultSelectedMission(4, [1])).toBe(2);
    expect(resolveDefaultSelectedMission(4, [1, 2])).toBe(3);
    expect(resolveDefaultSelectedMission(4, [1, 2, 3])).toBe(4);
    expect(resolveDefaultSelectedMission(11, [1, 2, 3, 4])).toBe(5);
    expect(resolveDefaultSelectedMission(11, [1, 2, 3, 4, 5])).toBe(6);
    expect(resolveDefaultSelectedMission(11, [1, 2, 3, 4, 5, 6])).toBe(7);
    expect(resolveDefaultSelectedMission(11, [1, 2, 3, 4, 5, 6, 7])).toBe(8);
    expect(resolveDefaultSelectedMission(11, [1, 2, 3, 4, 5, 6, 7, 8])).toBe(9);
    expect(resolveDefaultSelectedMission(11, [1, 2, 3, 4, 5, 6, 7, 8, 9])).toBe(10);
    expect(resolveDefaultSelectedMission(11, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])).toBe(11);
    expect(resolveDefaultSelectedMission(11, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])).toBe(11);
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
    expect(isCampaignComplete([1, 2, 3, 4, 5, 6, 7, 8, 9])).toBe(false);
    expect(isCampaignComplete([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])).toBe(false);
    expect(isCampaignComplete([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).toBe(true);
    expect(getCompletedMissionCount([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12])).toBe(12);
  });

  it("deploys North Korean Ninjas in M3..M10 and Endless Patrol while keeping M1 and M2 clear", () => {
    expect(isHostileAllowed(getMissionDef(1), "ninja", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(2), "ninja", false)).toBe(false);
    expect(isHostileAllowed(getMissionDef(3), "ninja", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(4), "ninja", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(5), "ninja", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(6), "ninja", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(7), "ninja", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(8), "ninja", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(9), "ninja", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(10), "ninja", false)).toBe(true);
    expect(isHostileAllowed(getMissionDef(1), "ninja", true)).toBe(true);
  });

  it("omits exact numbers, spawn timers, counts, and measurements from mission descriptions and briefing copy", () => {
    const stripProperDesignations = (text: string): string =>
      text
        .replace(/^MISSION \d+:/, "")
        .replace(/\bS-400s?\b/g, "")
        .replace(/\bK-9\b/g, "")
        .replace(/\bArticle 5\b/g, "")
        .replace(/\bCARS-BOT 3000\b/g, "")
        .replace(/\bMK-9000\b/g, "");

    for (const m of MISSIONS) {
      expect(stripProperDesignations(m.description)).not.toMatch(/\d/);
      expect(stripProperDesignations(m.shortObjective)).not.toMatch(/\d/);
      expect(stripProperDesignations(m.tacticalTwist)).not.toMatch(/\d/);
      expect(stripProperDesignations(m.deployBanner)).not.toMatch(/\d/);
      for (const chip of m.newlyDeployedUnits) {
        expect(stripProperDesignations(chip)).not.toMatch(/\d/);
      }
    }
  });
});
