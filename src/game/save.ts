import { sanitizeLocale } from "./i18n/core";
import {
  areHiddenMissionsUnlocked,
  computeUnlockedMission,
  computeUnlockedMissionAfterRun,
  MISSIONS,
} from "./missions";
import type { RunResult, SaveData } from "./types";
import { computeFirstClearUnlocks, type PostMissionUnlocks } from "./unlocks";
import {
  createDefaultVanityProfile,
  resolvePostMissionVanity,
  sanitizeVanityProfile,
  type PostMissionVanityResult,
} from "./vanityProgression";

const KEY = "flannel-storm-v1";

const empty = (): SaveData => ({
  version: 4,
  bestTime: 0,
  totalKills: 0,
  bestLevel: 0,
  bestWave: 0,
  bestCombo: 0,
  runs: 0,
  muted: false,
  shake: true,
  unlockedMission: 1,
  completedMissions: [],
  eliteCompletedMissions: [],
  vanity: createDefaultVanityProfile(),
});

function sanitizeNum(n: unknown, fallback: number): number {
  return typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : fallback;
}

function sanitizeCompletedMissions(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  const validIds = new Set<number>(MISSIONS.map((m) => m.id));
  const out = new Set<number>();
  for (const item of raw) {
    if (typeof item === "number" && validIds.has(item)) {
      out.add(item);
    }
  }
  return Array.from(out).sort((a, b) => a - b);
}

const V1_TO_V2_MISSION_MAP: Record<number, number> = {
  1: 1,
  2: 3,
  3: 2,
  4: 5,
  5: 4,
};

const V2_TO_V3_MISSION_MAP: Record<number, number> = {
  1: 1,
  2: 2,
  3: 3,
  4: 5,
  5: 6,
  6: 7,
  7: 8,
  8: 9,
  9: 4,
};

const V3_TO_V4_MISSION_MAP: Record<number, number> = {
  1: 1,
  2: 2,
  3: 3,
  4: 4,
  5: 5,
  6: 6,
  7: 7,
  8: 8,
  9: 9,
  10: 11,
};

export function migrateV1CompletedMissions(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  const validIds = new Set<number>(MISSIONS.map((m) => m.id));
  const out = new Set<number>();
  for (const item of raw) {
    if (typeof item === "number" && Number.isInteger(item)) {
      const mapped = V1_TO_V2_MISSION_MAP[item];
      if (mapped !== undefined && validIds.has(mapped)) {
        out.add(mapped);
      }
    }
  }
  return Array.from(out).sort((a, b) => a - b);
}

export function migrateV2CompletedMissions(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  const validIds = new Set<number>(MISSIONS.map((m) => m.id));
  const out = new Set<number>();
  for (const item of raw) {
    if (typeof item === "number" && Number.isInteger(item)) {
      const mapped = V2_TO_V3_MISSION_MAP[item];
      if (mapped !== undefined && validIds.has(mapped)) {
        out.add(mapped);
      }
    }
  }
  return Array.from(out).sort((a, b) => a - b);
}

export function migrateV3CompletedMissions(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  const validIds = new Set<number>(MISSIONS.map((m) => m.id));
  const out = new Set<number>();
  for (const item of raw) {
    if (typeof item === "number" && Number.isInteger(item)) {
      const mapped = V3_TO_V4_MISSION_MAP[item];
      if (mapped !== undefined && validIds.has(mapped)) {
        out.add(mapped);
      }
    }
  }
  return Array.from(out).sort((a, b) => a - b);
}

export function loadSave(): SaveData {
  if (typeof localStorage === "undefined") return empty();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as Partial<Omit<SaveData, "version">> & { version?: number };
    if (
      parsed.version !== 1 &&
      parsed.version !== 2 &&
      parsed.version !== 3 &&
      parsed.version !== 4
    )
      return empty();
    const migrateMissions = (rawList: unknown): number[] => {
      if (parsed.version === 1) {
        return migrateV3CompletedMissions(
          migrateV2CompletedMissions(migrateV1CompletedMissions(rawList)),
        );
      }
      if (parsed.version === 2) {
        return migrateV3CompletedMissions(migrateV2CompletedMissions(rawList));
      }
      if (parsed.version === 3) {
        return migrateV3CompletedMissions(rawList);
      }
      return sanitizeCompletedMissions(rawList);
    };
    const completedMissions = migrateMissions(parsed.completedMissions);
    const eliteCompletedMissions = migrateMissions(parsed.eliteCompletedMissions);
    const unlockedMission = computeUnlockedMission(completedMissions);
    const data: SaveData = {
      version: 4,
      bestTime: sanitizeNum(parsed.bestTime, 0),
      totalKills: sanitizeNum(parsed.totalKills, 0),
      bestLevel: sanitizeNum(parsed.bestLevel, 0),
      bestWave: sanitizeNum(parsed.bestWave, 0),
      bestCombo: sanitizeNum(parsed.bestCombo, 0),
      runs: sanitizeNum(parsed.runs, 0),
      muted: typeof parsed.muted === "boolean" ? parsed.muted : false,
      shake: typeof parsed.shake === "boolean" ? parsed.shake : true,
      locale: sanitizeLocale(parsed.locale),
      unlockedMission,
      completedMissions,
      eliteCompletedMissions,
      vanity: sanitizeVanityProfile(parsed.vanity),
    };
    if (parsed.version === 1 || parsed.version === 2 || parsed.version === 3) {
      writeSave(data);
    }
    return data;
  } catch {
    return empty();
  }
}

export function writeSave(data: SaveData) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage quota or private browsing restriction
  }
}

export function recordRunWithVanity(result: RunResult): {
  save: SaveData;
  vanityResult: PostMissionVanityResult;
  unlockedActTwoNow: boolean;
  unlocks: PostMissionUnlocks;
} {
  const data = loadSave();
  const previousCompleted = [...(data.completedMissions ?? [])];
  const previousEliteCompleted = [...(data.eliteCompletedMissions ?? [])];
  const wasActTwoUnlocked = areHiddenMissionsUnlocked(previousCompleted);
  if (!result.endlessContinuation) {
    data.runs += 1;
  }
  const killsToAdd = Math.max(0, (result.killsDelta ?? result.kills) || 0);
  data.totalKills += killsToAdd;
  data.bestTime = Math.max(data.bestTime, Math.max(0, result.time || 0));
  data.bestLevel = Math.max(data.bestLevel, Math.max(0, result.level || 0));
  data.bestWave = Math.max(data.bestWave, Math.max(0, result.wave || 0));
  data.bestCombo = Math.max(data.bestCombo, Math.max(0, result.maxCombo || 0));
  const missionId = result.missionId ?? 1;
  if (result.victory) {
    const completed = new Set<number>(previousCompleted);
    completed.add(missionId);
    data.completedMissions = Array.from(completed).sort((a, b) => a - b);
    if (result.eliteMode) {
      const eliteCompleted = new Set<number>(previousEliteCompleted);
      eliteCompleted.add(missionId);
      data.eliteCompletedMissions = Array.from(eliteCompleted).sort((a, b) => a - b);
    }
  }
  data.unlockedMission = computeUnlockedMissionAfterRun(
    data.unlockedMission ?? 1,
    missionId,
    !!result.victory,
    previousCompleted,
  );
  const dogTagsEarned = Math.max(0, Math.floor((result.dogTagsDelta ?? result.dogTags) || 0));
  const prevVanity = sanitizeVanityProfile(data.vanity);
  const vanityResult = resolvePostMissionVanity(prevVanity, {
    dogTags: dogTagsEarned,
    victory: !!result.victory,
  });
  const unlocks = computeFirstClearUnlocks(
    missionId,
    previousCompleted,
    !!result.victory,
    data.locale,
    {
      eliteMode: !!result.eliteMode,
      previouslyEliteCompleted: previousEliteCompleted,
    },
  );
  if (
    unlocks.isFirstClear &&
    (unlocks.arsenal.length > 0 || unlocks.pickups.length > 0 || unlocks.hostiles.length > 0)
  ) {
    vanityResult.shouldShowCeremony = true;
  }
  data.vanity = vanityResult.next;
  writeSave(data);
  const unlockedActTwoNow = !wasActTwoUnlocked && areHiddenMissionsUnlocked(data.completedMissions);
  return { save: data, vanityResult, unlockedActTwoNow, unlocks };
}

export function recordRun(result: RunResult): SaveData {
  return recordRunWithVanity(result).save;
}

export function patchSettings(partial: Partial<Pick<SaveData, "muted" | "shake" | "locale">>) {
  const data = loadSave();
  if (typeof partial.muted === "boolean") data.muted = partial.muted;
  if (typeof partial.shake === "boolean") data.shake = partial.shake;
  if (partial.locale !== undefined) {
    const clean = sanitizeLocale(partial.locale);
    if (clean) data.locale = clean;
  }
  writeSave(data);
  return data;
}

export function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m.toString().padStart(2, "0")}:${r.toString().padStart(2, "0")}`;
}
