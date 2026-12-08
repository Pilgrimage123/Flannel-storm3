import { describe, expect, it } from "vitest";
import { ALL_REGULAR_HOSTILES } from "./missions";
import {
  buildEffectiveCompletedMissions,
  computeFirstClearUnlocks,
  computeUnlockedRegularHostiles,
  computeUnlockedUpgrades,
  getUpgradeUnlockMission,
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

  it("unlocks remaining weapons and passives progressively across M1..M6 clears", () => {
    expect(getUpgradeUnlockMission("bren")).toBeNull();
    expect(getUpgradeUnlockMission("drone")).toBe(1);
    expect(getUpgradeUnlockMission("optics")).toBe(1);
    expect(getUpgradeUnlockMission("moto")).toBe(2);
    expect(getUpgradeUnlockMission("kegs")).toBe(2);
    expect(getUpgradeUnlockMission("spy")).toBe(3);
    expect(getUpgradeUnlockMission("logistics")).toBe(3);
    expect(getUpgradeUnlockMission("mlrs")).toBe(4);
    expect(getUpgradeUnlockMission("sandals")).toBe(4);
    expect(getUpgradeUnlockMission("ghost")).toBe(5);
    expect(getUpgradeUnlockMission("vortex")).toBe(5);
    expect(getUpgradeUnlockMission("flagpole")).toBe(6);
    expect(getUpgradeUnlockMission("lasereyes")).toBe(6);

    const afterM1 = computeUnlockedUpgrades([1]);
    expect(afterM1.has("drone")).toBe(true);
    expect(afterM1.has("optics")).toBe(true);
    expect(afterM1.has("moto")).toBe(false);

    const afterM6 = computeUnlockedUpgrades([1, 2, 3, 4, 5, 6]);
    expect(afterM6.size).toBe(18);

    expect(getUpgradeUnlockMission("cz75")).toBe(7);
    expect(getUpgradeUnlockMission("viktor")).toBe(8);
    expect(getUpgradeUnlockMission("vera")).toBe(9);
    expect(getUpgradeUnlockMission("sunflower")).toBe(10);

    const afterM10 = computeUnlockedUpgrades([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(afterM10.size).toBe(22);
    expect(afterM10.has("cz75")).toBe(true);
    expect(afterM10.has("viktor")).toBe(true);
    expect(afterM10.has("vera")).toBe(true);
    expect(afterM10.has("sunflower")).toBe(true);
  });

  it("enforces the M4 Plot-Twist Spoiler Guard on first-time M4 victory", () => {
    const m4Unlocks = computeFirstClearUnlocks(4, [1, 2, 3], true, "en");
    expect(m4Unlocks.isFirstClear).toBe(true);
    expect(m4Unlocks.hideNextHostilesForActTwoTwist).toBe(true);
    expect(m4Unlocks.unlockedNextMissionId).toBeNull();
    expect(m4Unlocks.arsenal.map((a) => a.id)).toEqual(["mlrs", "sandals"]);
    expect(m4Unlocks.hostiles).toEqual([]);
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

  it("reveals next-mission hostile intel on first-time M1..M3 and M5..M9 victories", () => {
    const m1 = computeFirstClearUnlocks(1, [], true, "en");
    expect(m1.isFirstClear).toBe(true);
    expect(m1.unlockedNextMissionId).toBe(2);
    expect(m1.arsenal.map((a) => a.id)).toEqual(["drone", "optics"]);
    expect(m1.hostiles.length).toBeGreaterThan(0);

    const m10 = computeFirstClearUnlocks(10, [1, 2, 3, 4, 5, 6, 7, 8, 9], true, "en");
    expect(m10.isFirstClear).toBe(true);
    expect(m10.unlockedNextMissionId).toBeNull();
    expect(m10.hostiles).toEqual([]);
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
