import { computeUnlockedMissionAfterRun, MISSIONS } from "./missions";
import type { RunResult, SaveData } from "./types";

const KEY = "flannel-storm-v1";

const empty = (): SaveData => ({
  version: 2,
  bestTime: 0,
  totalKills: 0,
  bestLevel: 0,
  bestWave: 0,
  bestCombo: 0,
  runs: 0,
  muted: false,
  shake: true,
  unlockedMission: MISSIONS.length,
  completedMissions: [],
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

export function loadSave(): SaveData {
  if (typeof localStorage === "undefined") return empty();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as Partial<Omit<SaveData, "version">> & { version?: number };
    if (parsed.version !== 1 && parsed.version !== 2) return empty();
    const unlockedMission = MISSIONS.length;
    const completedMissions =
      parsed.version === 1
        ? migrateV1CompletedMissions(parsed.completedMissions)
        : sanitizeCompletedMissions(parsed.completedMissions);
    const data: SaveData = {
      version: 2,
      bestTime: sanitizeNum(parsed.bestTime, 0),
      totalKills: sanitizeNum(parsed.totalKills, 0),
      bestLevel: sanitizeNum(parsed.bestLevel, 0),
      bestWave: sanitizeNum(parsed.bestWave, 0),
      bestCombo: sanitizeNum(parsed.bestCombo, 0),
      runs: sanitizeNum(parsed.runs, 0),
      muted: typeof parsed.muted === "boolean" ? parsed.muted : false,
      shake: typeof parsed.shake === "boolean" ? parsed.shake : true,
      unlockedMission,
      completedMissions,
    };
    if (parsed.version === 1) {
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

export function recordRun(result: RunResult): SaveData {
  const data = loadSave();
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
  data.unlockedMission = computeUnlockedMissionAfterRun(
    data.unlockedMission ?? MISSIONS.length,
    missionId,
    !!result.victory,
  );
  if (result.victory) {
    const completed = new Set<number>(data.completedMissions ?? []);
    completed.add(missionId);
    data.completedMissions = Array.from(completed).sort((a, b) => a - b);
  }
  writeSave(data);
  return data;
}

export function patchSettings(partial: Partial<Pick<SaveData, "muted" | "shake">>) {
  const data = loadSave();
  if (typeof partial.muted === "boolean") data.muted = partial.muted;
  if (typeof partial.shake === "boolean") data.shake = partial.shake;
  writeSave(data);
  return data;
}

export function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m.toString().padStart(2, "0")}:${r.toString().padStart(2, "0")}`;
}
