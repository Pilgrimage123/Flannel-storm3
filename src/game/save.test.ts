import { describe, expect, it, beforeEach } from "vitest";
import { formatTime, loadSave, patchSettings, recordRun, writeSave } from "./save";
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

  it("returns default save data when localStorage is empty", () => {
    const save = loadSave();
    expect(save.version).toBe(2);
    expect(save.bestTime).toBe(0);
    expect(save.totalKills).toBe(0);
    expect(save.bestLevel).toBe(0);
    expect(save.runs).toBe(0);
    expect(save.muted).toBe(false);
    expect(save.shake).toBe(true);
  });

  it("persists and reloads save data accurately", () => {
    const customSave: SaveData = {
      version: 2,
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
        version: 2,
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

  it("unlocks all 5 missions from the start and tracks completed missions on victory", () => {
    const initial = loadSave();
    expect(initial.unlockedMission).toBe(5);
    expect(initial.completedMissions).toEqual([]);

    const lossM1 = recordRun({
      time: 90,
      kills: 40,
      level: 4,
      wave: 3,
      maxCombo: 8,
      rankTitle: "FRONT-LINE WARRIOR",
      victory: false,
      missionId: 1,
    });
    expect(lossM1.unlockedMission).toBe(5);
    expect(lossM1.completedMissions).toEqual([]);

    const winM1 = recordRun({
      time: 225,
      kills: 150,
      level: 10,
      wave: 6,
      maxCombo: 20,
      rankTitle: "GENERAL OF FLANNEL",
      victory: true,
      missionId: 1,
    });
    expect(winM1.unlockedMission).toBe(5);
    expect(winM1.completedMissions).toEqual([1]);

    const winM2 = recordRun({
      time: 230,
      kills: 200,
      level: 12,
      wave: 7,
      maxCombo: 30,
      rankTitle: "HERO OF UKRAINE",
      victory: true,
      missionId: 2,
    });
    expect(winM2.unlockedMission).toBe(5);
    expect(winM2.completedMissions).toEqual([1, 2]);

    const winM3 = recordRun({
      time: 225,
      kills: 240,
      level: 14,
      wave: 8,
      maxCombo: 35,
      rankTitle: "HERO OF UKRAINE",
      victory: true,
      missionId: 3,
    });
    expect(winM3.unlockedMission).toBe(5);
    expect(winM3.completedMissions).toEqual([1, 2, 3]);
  });

  it("sanitizes corrupted campaign mission fields in storage", () => {
    localStorage.setItem(
      "flannel-storm-v1",
      JSON.stringify({
        version: 2,
        bestTime: 10,
        totalKills: 10,
        bestLevel: 2,
        runs: 1,
        muted: false,
        shake: true,
        unlockedMission: 99,
        completedMissions: [1, -4, "bad", 2, 2, 99],
      }),
    );
    const loaded = loadSave();
    expect(loaded.unlockedMission).toBe(5);
    expect(loaded.completedMissions).toEqual([1, 2]);
  });

  it("migrates version 1 saves to version 2 and remaps reordered completed missions", () => {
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
    expect(migrated.version).toBe(2);
    expect(migrated.bestTime).toBe(312);
    expect(migrated.totalKills).toBe(640);
    expect(migrated.muted).toBe(true);
    expect(migrated.shake).toBe(false);
    // Old M2 (Prigozhin) -> M3, old M4 (Mech) -> M5
    expect(migrated.completedMissions).toEqual([1, 3, 5]);

    const persisted = JSON.parse(localStorage.getItem("flannel-storm-v1")!) as SaveData;
    expect(persisted.version).toBe(2);
    expect(persisted.completedMissions).toEqual([1, 3, 5]);

    localStorage.setItem(
      "flannel-storm-v1",
      JSON.stringify({
        version: 1,
        completedMissions: [3, 5],
      }),
    );
    const migratedPair = loadSave();
    // Old M3 (S-400) -> M2, old M5 (Volokov) -> M4
    expect(migratedPair.completedMissions).toEqual([2, 4]);
  });

  it("does not double-count runs or prior kills when continuing into endless patrol", () => {
    const victorySave = recordRun({
      time: 215,
      kills: 150,
      killsDelta: 150,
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

    const endlessDeathSave = recordRun({
      time: 310,
      kills: 215,
      killsDelta: 65,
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
    expect(endlessDeathSave.unlockedMission).toBe(5);
    expect(endlessDeathSave.completedMissions).toEqual([1]);
  });
});
