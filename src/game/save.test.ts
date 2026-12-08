import { describe, expect, it, beforeEach } from "vitest";
import {
  formatTime,
  loadSave,
  patchSettings,
  recordRun,
  recordRunWithVanity,
  writeSave,
} from "./save";
import type { RunResult, SaveData } from "./types";

describe("save system", () => {
  beforeEach(() => {
    if (typeof localStorage === "undefined") {
      let store: Record<string, string> = {};
      (globalThis as any).localStorage = {
        getItem: (k: string) => store[k] ?? null,
        setItem: (k: string, v: string) => {
          store[k] = String(v);
        },
        removeItem: (k: string) => {
          delete store[k];
        },
        clear: () => {
          store = {};
        },
      };
    } else {
      localStorage.clear();
    }
  });

  it("returns default v4 save data with M1 unlocked when localStorage is empty", () => {
    const save = loadSave();
    expect(save.version).toBe(4);
    expect(save.unlockedMission).toBe(1);
    expect(save.bestTime).toBe(0);
    expect(save.totalKills).toBe(0);
    expect(save.bestLevel).toBe(0);
    expect(save.runs).toBe(0);
    expect(save.muted).toBe(false);
    expect(save.shake).toBe(true);
  });

  it("persists and reloads save data accurately", () => {
    const customSave: SaveData = {
      version: 4,
      bestTime: 245.5,
      totalKills: 890,
      bestLevel: 14,
      bestWave: 8,
      bestCombo: 45,
      runs: 5,
      muted: true,
      shake: false,
    };
    writeSave(customSave);

    const loaded = loadSave();
    expect(loaded.bestTime).toBe(245.5);
    expect(loaded.totalKills).toBe(890);
    expect(loaded.bestLevel).toBe(14);
    expect(loaded.bestWave).toBe(8);
    expect(loaded.bestCombo).toBe(45);
    expect(loaded.runs).toBe(5);
    expect(loaded.muted).toBe(true);
    expect(loaded.shake).toBe(false);
  });

  it("sanitizes corrupted or negative numbers in storage", () => {
    localStorage.setItem(
      "flannel-storm-v1",
      JSON.stringify({
        version: 3,
        bestTime: -50,
        totalKills: "NaN",
        bestLevel: Infinity,
        runs: 3,
        muted: "invalid",
        shake: null,
      }),
    );
    const loaded = loadSave();
    expect(loaded.bestTime).toBe(0);
    expect(loaded.totalKills).toBe(0);
    expect(loaded.bestLevel).toBe(0);
    expect(loaded.runs).toBe(3);
    expect(loaded.muted).toBe(false);
    expect(loaded.shake).toBe(true);
  });

  it("updates bests and aggregates kills on recordRun", () => {
    const run1: RunResult = {
      time: 120,
      kills: 50,
      level: 5,
      wave: 4,
      maxCombo: 12,
      rankTitle: "FRONT-LINE BADASS",
      victory: false,
    };
    const saved1 = recordRun(run1);
    expect(saved1.runs).toBe(1);
    expect(saved1.bestTime).toBe(120);
    expect(saved1.totalKills).toBe(50);
    expect(saved1.bestLevel).toBe(5);
    expect(saved1.bestWave).toBe(4);
    expect(saved1.bestCombo).toBe(12);

    const run2: RunResult = {
      time: 80,
      kills: 30,
      level: 3,
      wave: 3,
      maxCombo: 25,
      rankTitle: "WASHING MACHINE TACTICIAN",
      victory: false,
    };
    const saved2 = recordRun(run2);
    expect(saved2.runs).toBe(2);
    expect(saved2.bestTime).toBe(120); // Kept higher
    expect(saved2.totalKills).toBe(80); // 50 + 30
    expect(saved2.bestCombo).toBe(25); // 25 > 12
  });

  it("allows patching audio and screen shake settings independently", () => {
    const initial = loadSave();
    expect(initial.muted).toBe(false);

    const patchedMute = patchSettings({ muted: true });
    expect(patchedMute.muted).toBe(true);
    expect(patchedMute.shake).toBe(true);

    const patchedShake = patchSettings({ shake: false });
    expect(patchedShake.muted).toBe(true);
    expect(patchedShake.shake).toBe(false);
  });

  it("formats seconds to mm:ss properly", () => {
    expect(formatTime(0)).toBe("00:00");
    expect(formatTime(9)).toBe("00:09");
    expect(formatTime(65)).toBe("01:05");
    expect(formatTime(3599)).toBe("59:59");
    expect(formatTime(-10)).toBe("00:00");
  });

  it("unlocks missions sequentially M1->M4, keeps M5-M10 hidden until M4 is beaten, then unlocks Act II sequentially", () => {
    const initial = loadSave();
    expect(initial.unlockedMission).toBe(1);
    expect(initial.completedMissions).toEqual([]);

    const lossM1 = recordRunWithVanity({
      time: 90,
      kills: 40,
      level: 4,
      wave: 3,
      maxCombo: 8,
      rankTitle: "FRONT-LINE WARRIOR",
      victory: false,
      missionId: 1,
    });
    expect(lossM1.save.unlockedMission).toBe(1);
    expect(lossM1.save.completedMissions).toEqual([]);
    expect(lossM1.unlockedActTwoNow).toBe(false);
    expect(lossM1.unlocks.isFirstClear).toBe(false);

    const winM1 = recordRunWithVanity({
      time: 225,
      kills: 150,
      level: 10,
      wave: 6,
      maxCombo: 20,
      rankTitle: "GENERAL OF FLANNEL",
      victory: true,
      missionId: 1,
    });
    expect(winM1.save.unlockedMission).toBe(2);
    expect(winM1.save.completedMissions).toEqual([1]);
    expect(winM1.unlockedActTwoNow).toBe(false);
    expect(winM1.unlocks.isFirstClear).toBe(true);
    expect(winM1.unlocks.arsenal.map((a) => a.id)).toEqual(["drone"]);
    expect(winM1.unlocks.pickups.map((p) => p.id)).toEqual(["flannel_shirt"]);

    const winM3 = recordRunWithVanity({
      time: 225,
      kills: 240,
      level: 14,
      wave: 8,
      maxCombo: 35,
      rankTitle: "HERO OF UKRAINE",
      victory: true,
      missionId: 3,
    });
    expect(winM3.save.unlockedMission).toBe(4);
    expect(winM3.save.completedMissions).toEqual([1, 3]);
    expect(winM3.unlockedActTwoNow).toBe(false);

    const winM4First = recordRunWithVanity({
      time: 52,
      kills: 45,
      level: 4,
      wave: 2,
      maxCombo: 12,
      rankTitle: "BALLOON POPPER",
      victory: true,
      missionId: 4,
    });
    expect(winM4First.save.unlockedMission).toBe(5);
    expect(winM4First.save.completedMissions).toEqual([1, 3, 4]);
    expect(winM4First.unlockedActTwoNow).toBe(true);
    expect(winM4First.unlocks.hideNextHostilesForActTwoTwist).toBe(true);

    // Replaying M4 after Act II is unlocked does not re-trigger first-time Act II reveal
    const winM4Replay = recordRunWithVanity({
      time: 48,
      kills: 50,
      level: 5,
      wave: 2,
      maxCombo: 14,
      rankTitle: "BALLOON POPPER",
      victory: true,
      missionId: 4,
    });
    expect(winM4Replay.save.unlockedMission).toBe(5);
    expect(winM4Replay.unlockedActTwoNow).toBe(false);
    expect(winM4Replay.unlocks.isFirstClear).toBe(false);
  });

  it("sanitizes corrupted campaign mission fields in storage", () => {
    localStorage.setItem(
      "flannel-storm-v1",
      JSON.stringify({
        version: 4,
        bestTime: 10,
        totalKills: 10,
        bestLevel: 2,
        runs: 1,
        muted: false,
        shake: true,
        unlockedMission: 99,
        completedMissions: [1, -4, "bad", 2, 2, 7, 9, 11, 99],
      }),
    );
    const loaded = loadSave();
    expect(loaded.unlockedMission).toBe(11);
    expect(loaded.completedMissions).toEqual([1, 2, 7, 9, 11]);
    expect(loaded.eliteCompletedMissions).toEqual([]);
  });

  it("persists eliteCompletedMissions and triggers Beat 3 unlocks on Elite victories", () => {
    recordRunWithVanity({
      time: 120,
      kills: 40,
      dogTags: 20,
      level: 4,
      wave: 2,
      maxCombo: 10,
      rankTitle: "TROOPER",
      victory: true,
      missionId: 3,
      eliteMode: false,
    });
    const eliteWin = recordRunWithVanity({
      time: 140,
      kills: 60,
      dogTags: 30,
      level: 5,
      wave: 3,
      maxCombo: 15,
      rankTitle: "ELITE",
      victory: true,
      missionId: 3,
      eliteMode: true,
    });
    expect(eliteWin.save.eliteCompletedMissions).toEqual([3]);
    expect(eliteWin.unlocks.isFirstClear).toBe(true);
    expect(eliteWin.unlocks.isEliteClear).toBe(true);
    expect(eliteWin.unlocks.pickups.map((p) => p.id)).toEqual(["bonk_squad"]);
    expect(eliteWin.vanityResult.shouldShowCeremony).toBe(true);
  });

  it("migrates version 2 saves to version 3 and remaps shifted M4-M9 missions", () => {
    localStorage.setItem(
      "flannel-storm-v1",
      JSON.stringify({
        version: 2,
        bestTime: 260,
        totalKills: 500,
        bestLevel: 12,
        runs: 3,
        muted: false,
        shake: true,
        unlockedMission: 9,
        completedMissions: [1, 4, 8, 9],
      }),
    );
    const migratedV2 = loadSave();
    expect(migratedV2.version).toBe(4);
    // Old v2 M4 (Volokov) -> v4 M5, old v2 M8 (Kadyrov) -> v4 M9, old v2 M9 (Balloon Tank) -> v4 M4
    expect(migratedV2.completedMissions).toEqual([1, 4, 5, 9]);
    expect(migratedV2.unlockedMission).toBe(10);

    const persistedV2 = JSON.parse(localStorage.getItem("flannel-storm-v1")!) as SaveData;
    expect(persistedV2.version).toBe(4);
    expect(persistedV2.completedMissions).toEqual([1, 4, 5, 9]);

    // Pre-M4 v2 save (only M1..M3 cleared) keeps Act II hidden upon v3 upgrade
    localStorage.setItem(
      "flannel-storm-v1",
      JSON.stringify({
        version: 2,
        completedMissions: [1, 2, 3],
      }),
    );
    const actOneOnly = loadSave();
    expect(actOneOnly.completedMissions).toEqual([1, 2, 3]);
    expect(actOneOnly.unlockedMission).toBe(4);
  });

  it("migrates version 1 saves through v2 and v3 to version 4 accurately", () => {
    localStorage.setItem(
      "flannel-storm-v1",
      JSON.stringify({
        version: 1,
        bestTime: 312,
        totalKills: 640,
        bestLevel: 11,
        bestWave: 7,
        bestCombo: 42,
        runs: 4,
        muted: true,
        shake: false,
        unlockedMission: 5,
        completedMissions: [1, 2, 4, 99, "bad"],
      }),
    );
    const migrated = loadSave();
    expect(migrated.version).toBe(4);
    expect(migrated.bestTime).toBe(312);
    expect(migrated.totalKills).toBe(640);
    expect(migrated.muted).toBe(true);
    expect(migrated.shake).toBe(false);
    // Old v1 M2 (Prigozhin) -> v3 M3, old v1 M4 (Mech) -> v3 M6
    expect(migrated.completedMissions).toEqual([1, 3, 6]);
    expect(migrated.unlockedMission).toBe(7);

    const persisted = JSON.parse(localStorage.getItem("flannel-storm-v1")!) as SaveData;
    expect(persisted.version).toBe(4);
    expect(persisted.completedMissions).toEqual([1, 3, 6]);
  });

  it("migrates version 3 saves to version 4 and remaps M10 (Vladimir) to M11", () => {
    localStorage.setItem(
      "flannel-storm-v1",
      JSON.stringify({
        version: 3,
        unlockedMission: 10,
        completedMissions: [1, 4, 9, 10],
        eliteCompletedMissions: [10],
      }),
    );
    const migrated = loadSave();
    expect(migrated.version).toBe(4);
    expect(migrated.completedMissions).toEqual([1, 4, 9, 11]);
    expect(migrated.eliteCompletedMissions).toEqual([11]);
    expect(migrated.unlockedMission).toBe(11);

    const persisted = JSON.parse(localStorage.getItem("flannel-storm-v1")!) as SaveData;
    expect(persisted.version).toBe(4);
    expect(persisted.completedMissions).toEqual([1, 4, 9, 11]);

    localStorage.setItem(
      "flannel-storm-v1",
      JSON.stringify({
        version: 1,
        completedMissions: [3, 5],
      }),
    );
    const migratedPair = loadSave();
    // Old v1 M3 (S-400) -> v3 M2, old v1 M5 (Volokov) -> v3 M5
    expect(migratedPair.completedMissions).toEqual([2, 5]);
    expect(migratedPair.unlockedMission).toBe(6);
  });

  it("does not double-count runs or prior kills when continuing into endless patrol", () => {
    const victorySave = recordRun({
      time: 215,
      kills: 150,
      killsDelta: 150,
      dogTags: 30,
      dogTagsDelta: 30,
      endlessContinuation: false,
      level: 10,
      wave: 6,
      maxCombo: 20,
      rankTitle: "GENERAL OF FLANNEL",
      victory: true,
      missionId: 1,
    });
    expect(victorySave.runs).toBe(1);
    expect(victorySave.totalKills).toBe(150);
    // 30 collected + 8 victory spoils = 38 awarded tags
    expect(victorySave.vanity?.totalDogTags).toBe(38);
    const levelAfterVictory = victorySave.vanity?.vanityLevel ?? 1;
    expect(levelAfterVictory).toBeGreaterThan(20);

    const endlessDeathSave = recordRun({
      time: 310,
      kills: 215,
      killsDelta: 65,
      dogTags: 42,
      dogTagsDelta: 12,
      endlessContinuation: true,
      level: 13,
      wave: 8,
      maxCombo: 35,
      rankTitle: "FRONT-LINE BADASS",
      victory: false,
      missionId: 1,
    });
    expect(endlessDeathSave.runs).toBe(1);
    expect(endlessDeathSave.totalKills).toBe(215);
    expect(endlessDeathSave.bestTime).toBe(310);
    expect(endlessDeathSave.bestCombo).toBe(35);
    expect(endlessDeathSave.unlockedMission).toBe(2);
    expect(endlessDeathSave.completedMissions).toEqual([1]);
    // 38 + 12 endless delta = 50 total tags (never double-counted 30!)
    expect(endlessDeathSave.vanity?.totalDogTags).toBe(50);
    expect(endlessDeathSave.vanity?.vanityLevel).toBeGreaterThan(levelAfterVictory);
    expect(endlessDeathSave.vanity?.fakeStats.instagramFollowers).toBeGreaterThan(10_000);
  });

  it("sanitizes corrupted vanity fields while preserving defaults", () => {
    localStorage.setItem(
      "flannel-storm-v1",
      JSON.stringify({
        version: 3,
        vanity: {
          vanityLevel: -99,
          vanityXp: "bad",
          totalDogTags: -5,
          fakeStats: {
            manlyCharm: "NaN",
            instagramFollowers: -100,
          },
        },
      }),
    );
    const loaded = loadSave();
    expect(loaded.vanity?.vanityLevel).toBe(1);
    expect(loaded.vanity?.vanityXp).toBe(0);
    expect(loaded.vanity?.totalDogTags).toBe(0);
    expect(loaded.vanity?.fakeStats.manlyCharm).toBe(100);
    expect(loaded.vanity?.fakeStats.instagramFollowers).toBe(420);
  });

  it("persists valid locale via patchSettings and sanitizes invalid/missing locale on v3 saves", () => {
    const updated = patchSettings({ locale: "uk" });
    expect(updated.locale).toBe("uk");
    expect(loadSave().locale).toBe("uk");

    localStorage.setItem(
      "flannel-storm-v1",
      JSON.stringify({ version: 3, bestTime: 42, locale: "fr" }),
    );
    const sanitized = loadSave();
    expect(sanitized.bestTime).toBe(42);
    expect(sanitized.locale).toBeUndefined();
  });
});
