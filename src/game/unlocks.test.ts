import { describe, expect, it } from "vitest";
import { ALL_REGULAR_HOSTILES } from "./missions";
import {
  buildEffectiveCompletedMissions,
  computeFirstClearUnlocks,
  computeUnlockedPickups,
  computeUnlockedRegularHostiles,
  computeUnlockedUpgrades,
  getPickupUnlockRequirement,
  getUpgradeUnlockMission,
  getUpgradeUnlockRequirement,
  STARTER_PASSIVES,
  STARTER_WEAPONS,
} from "./unlocks";

describe("progressive campaign unlocks", () => {
  it("starts Mission 1 with a 3-weapon, 3-passive starter kit", () => {
    const unlocked = computeUnlockedUpgrades([]);
    expect(STARTER_WEAPONS).toEqual(["bren", "artillery", "knife"]);
    expect(STARTER_PASSIVES).toEqual(["lumberjack", "pilsner", "nafo"]);
    expect(unlocked.size).toBe(6);
    for (const w of STARTER_WEAPONS) expect(unlocked.has(w)).toBe(true);
    for (const p of STARTER_PASSIVES) expect(unlocked.has(p)).toBe(true);
    expect(unlocked.has("drone")).toBe(false);
    expect(unlocked.has("mlrs")).toBe(false);
    expect(unlocked.has("ghost")).toBe(false);
    expect(unlocked.has("flagpole")).toBe(false);
  });

  it("unlocks remaining weapons, passives, and pickups across Normal and Elite clears", () => {
    expect(getUpgradeUnlockMission("bren")).toBeNull();
    expect(getUpgradeUnlockRequirement("drone")).toEqual({ missionId: 1, elite: false });
    expect(getUpgradeUnlockRequirement("optics")).toEqual({ missionId: 1, elite: true });
    expect(getUpgradeUnlockRequirement("moto")).toEqual({ missionId: 2, elite: false });
    expect(getUpgradeUnlockRequirement("kegs")).toEqual({ missionId: 2, elite: true });
    expect(getUpgradeUnlockRequirement("spy")).toEqual({ missionId: 3, elite: false });
    expect(getUpgradeUnlockRequirement("mlrs")).toEqual({ missionId: 4, elite: false });
    expect(getUpgradeUnlockRequirement("ghost")).toEqual({ missionId: 5, elite: false });
    expect(getUpgradeUnlockRequirement("vortex")).toEqual({ missionId: 5, elite: true });
    expect(getUpgradeUnlockRequirement("flagpole")).toEqual({ missionId: 6, elite: false });
    expect(getUpgradeUnlockRequirement("cz75")).toEqual({ missionId: 7, elite: false });
    expect(getUpgradeUnlockRequirement("sandals")).toEqual({ missionId: 7, elite: true });
    expect(getUpgradeUnlockRequirement("viktor")).toEqual({ missionId: 8, elite: false });
    expect(getUpgradeUnlockRequirement("logistics")).toEqual({ missionId: 8, elite: true });
    expect(getUpgradeUnlockRequirement("vera")).toEqual({ missionId: 9, elite: false });
    expect(getUpgradeUnlockRequirement("lasereyes")).toEqual({ missionId: 9, elite: true });
    expect(getUpgradeUnlockRequirement("sunflower")).toEqual({ missionId: 11, elite: false });

    expect(getPickupUnlockRequirement("flannel_shirt")).toEqual({ missionId: 1, elite: false });
    expect(getPickupUnlockRequirement("pickle_jar")).toEqual({ missionId: 3, elite: false });
    expect(getPickupUnlockRequirement("tractor_keys")).toEqual({ missionId: 5, elite: false });
    expect(getPickupUnlockRequirement("elysee_hotline")).toEqual({ missionId: 10, elite: false });
    expect(getPickupUnlockRequirement("bonk_squad")).toEqual({ missionId: 3, elite: true });
    expect(getPickupUnlockRequirement("piggy_bank")).toEqual({ missionId: 6, elite: true });
    expect(getPickupUnlockRequirement("klid_megaphone")).toEqual({ missionId: 11, elite: true });

    const afterM1Normal = computeUnlockedUpgrades([1]);
    expect(afterM1Normal.has("drone")).toBe(true);
    expect(afterM1Normal.has("optics")).toBe(false);

    const afterM1Elite = computeUnlockedUpgrades([1], [1]);
    expect(afterM1Elite.has("optics")).toBe(true);

    const allNormal = computeUnlockedUpgrades([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(allNormal.size).toBe(16);

    const allNormalAndElite = computeUnlockedUpgrades(
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    );
    expect(allNormalAndElite.size).toBe(22);

    expect(computeUnlockedPickups([]).size).toBe(0);
    const m1Pickups = computeUnlockedPickups([1]);
    expect(m1Pickups.has("flannel_shirt")).toBe(true);
    expect(m1Pickups.has("bonk_squad")).toBe(false);

    const allPickups = computeUnlockedPickups([1, 3, 5, 10], [3, 6, 11]);
    expect(allPickups.size).toBe(7);
  });

  it("enforces the M4 Plot-Twist Spoiler Guard on first-time M4 victory and keeps M4 Elite as an encore", () => {
    const m4Unlocks = computeFirstClearUnlocks(4, [1, 2, 3], true, "en");
    expect(m4Unlocks.isFirstClear).toBe(true);
    expect(m4Unlocks.isEliteClear).toBe(false);
    expect(m4Unlocks.hideNextHostilesForActTwoTwist).toBe(true);
    expect(m4Unlocks.unlockedNextMissionId).toBeNull();
    expect(m4Unlocks.arsenal.map((a) => a.id)).toEqual(["mlrs"]);
    expect(m4Unlocks.pickups).toEqual([]);
    expect(m4Unlocks.hostiles).toEqual([]);

    const m4Elite = computeFirstClearUnlocks(4, [1, 2, 3, 4], true, "en", {
      eliteMode: true,
      previouslyEliteCompleted: [],
    });
    expect(m4Elite.isFirstClear).toBe(true);
    expect(m4Elite.isEliteClear).toBe(true);
    expect(m4Elite.arsenal).toEqual([]);
    expect(m4Elite.pickups).toEqual([]);
  });

  it("returns empty Beat 3 unlocks on defeats or replays of already-cleared missions", () => {
    const defeat = computeFirstClearUnlocks(1, [], false, "en");
    expect(defeat.isFirstClear).toBe(false);
    expect(defeat.arsenal).toEqual([]);
    expect(defeat.hostiles).toEqual([]);

    const replay = computeFirstClearUnlocks(1, [1], true, "en");
    expect(replay.isFirstClear).toBe(false);
    expect(replay.arsenal).toEqual([]);
    expect(replay.hostiles).toEqual([]);
  });

  it("reveals next-mission hostile intel and pickups on first-time Normal and Elite victories", () => {
    const m1 = computeFirstClearUnlocks(1, [], true, "en");
    expect(m1.isFirstClear).toBe(true);
    expect(m1.isEliteClear).toBe(false);
    expect(m1.unlockedNextMissionId).toBe(2);
    expect(m1.arsenal.map((a) => a.id)).toEqual(["drone"]);
    expect(m1.pickups.map((p) => p.id)).toEqual(["flannel_shirt"]);
    expect(m1.hostiles.length).toBeGreaterThan(0);

    const m3Elite = computeFirstClearUnlocks(3, [1, 2, 3], true, "en", {
      eliteMode: true,
      previouslyEliteCompleted: [],
    });
    expect(m3Elite.isFirstClear).toBe(true);
    expect(m3Elite.isEliteClear).toBe(true);
    expect(m3Elite.pickups.map((p) => p.id)).toEqual(["bonk_squad"]);

    const m10 = computeFirstClearUnlocks(10, [1, 2, 3, 4, 5, 6, 7, 8, 9], true, "en");
    expect(m10.isFirstClear).toBe(true);
    expect(m10.unlockedNextMissionId).toBe(11);
    expect(m10.pickups.map((p) => p.id)).toEqual(["elysee_hotline"]);
    expect(m10.hostiles).toEqual(["LONG TABLE", "MECHA-BEAR", "DOUBLES & WINDOWS"]);

    const m11 = computeFirstClearUnlocks(11, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], true, "en");
    expect(m11.isFirstClear).toBe(true);
    expect(m11.unlockedNextMissionId).toBe(12);
    expect(m11.hostiles).toEqual(["NK KUNOICHI", "BUNKER LASERS", "GRANDMASTER SEAGAL"]);

    const m12 = computeFirstClearUnlocks(12, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], true, "en");
    expect(m12.isFirstClear).toBe(true);
    expect(m12.unlockedNextMissionId).toBeNull();
    expect(m12.hostiles).toEqual([]);
  });

  it("grows Endless Patrol regular hostiles monotonically and reaches all 16 by M8", () => {
    const fresh = computeUnlockedRegularHostiles([]);
    const afterM1 = computeUnlockedRegularHostiles([1]);
    const afterM2 = computeUnlockedRegularHostiles([1, 2]);
    const afterM7 = computeUnlockedRegularHostiles([1, 2, 3, 4, 5, 6, 7]);

    expect(fresh.length).toBeLessThan(afterM1.length);
    expect(afterM1.length).toBeLessThan(afterM2.length);
    expect(afterM2.length).toBeLessThan(afterM7.length);
    expect(afterM7).toEqual(ALL_REGULAR_HOSTILES);
  });

  it("synthesizes prior completed missions for ?mission=N URL overrides without mutating input", () => {
    const saved = [1];
    const effective = buildEffectiveCompletedMissions(saved, 6);
    expect(saved).toEqual([1]);
    expect(effective).toEqual([1, 2, 3, 4, 5]);
  });
});
