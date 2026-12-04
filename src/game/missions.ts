export type MissionId = 1 | 2 | 3 | 4 | 5;

export type MissionObjectiveKind = "generals" | "s400" | "prigozhin" | "mech" | "volokov";

export interface MissionDef {
  id: MissionId;
  code: string;
  title: string;
  shortObjective: string;
  description: string;
  objectiveKind: MissionObjectiveKind;
  objectiveLabel: string;
  targetCount: number;
  spawnIntervalSec: number | null;
  spawnTimesSec: readonly number[];
  targetNames: readonly string[];
  deployBanner: string;
  victoryTitle: string;
  victoryNote: string;
}

export const MISSION1_GENERAL_INTERVAL_SEC = 70;
export const MISSION1_GENERAL_COUNT = 3;
export const MISSION2_PRIGOZHIN_SPAWN_SEC = 300;
export const MISSION4_MECH_SPAWN_SEC = 180;
export const MISSION5_VOLOKOV_SPAWN_SEC = 180;

export const MISSIONS: readonly MissionDef[] = [
  {
    id: 1,
    code: "M1",
    title: "DECAPITATION STRIKE",
    shortObjective: "DEFEAT 3 ENEMY GENERALS",
    description:
      "3 Enemy Generals deploy one after another every 70 seconds. Hunt down and eliminate all 3.",
    objectiveKind: "generals",
    objectiveLabel: "GENERALS",
    targetCount: MISSION1_GENERAL_COUNT,
    spawnIntervalSec: MISSION1_GENERAL_INTERVAL_SEC,
    spawnTimesSec: [70, 140, 210],
    targetNames: ["MAJ. GEN. BLYATOV (1/3)", "LT. GEN. KOPEMAX (2/3)", "COL. GEN. WASHINGOV (3/3)"],
    deployBanner: "MISSION 1: DEFEAT 3 ENEMY GENERALS (SPAWN EVERY 70s)",
    victoryTitle: "MISSION 1 COMPLETE!",
    victoryNote: "All 3 Enemy Generals neutralized! Ready for Mission 2.",
  },
  {
    id: 2,
    code: "M2",
    title: "ZOMBIE WARLORD",
    shortObjective: "DEFEAT ZOMBIE PRIGOZHIN",
    description:
      "Survive the 5-minute onslaught and defeat Big Zombie Prigozhin Clone when he spawns at 05:00.",
    objectiveKind: "prigozhin",
    objectiveLabel: "WARLORD",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION2_PRIGOZHIN_SPAWN_SEC],
    targetNames: ["BIG ZOMBIE PRIGOZHIN CLONE"],
    deployBanner: "MISSION 2: SURVIVE 5 MIN & DEFEAT ZOMBIE PRIGOZHIN!",
    victoryTitle: "MISSION 2 COMPLETE!",
    victoryNote: "Big Zombie Prigozhin defeated! Ready for Mission 3.",
  },
  {
    id: 3,
    code: "M3",
    title: "BALLOON BUSTER",
    shortObjective: "POP 3 INFLATABLE S-400s",
    description:
      "Locate and puncture 3 Inflatable S-400 Batteries deploying across the front at 60s, 135s, and 210s.",
    objectiveKind: "s400",
    objectiveLabel: "S-400s",
    targetCount: 3,
    spawnIntervalSec: null,
    spawnTimesSec: [60, 135, 210],
    targetNames: ["INFLATABLE S-400 #1", "INFLATABLE S-400 #2", "INFLATABLE S-400 #3"],
    deployBanner: "MISSION 3: POP 3 INFLATABLE S-400 BATTERIES!",
    victoryTitle: "MISSION 3 COMPLETE!",
    victoryNote: "All 3 Inflatable S-400 batteries popped! Ready for Mission 4.",
  },
  {
    id: 4,
    code: "M4",
    title: "IRON KREMLIN",
    shortObjective: "DESTROY PUTIN BATTLE MECH",
    description:
      "Survive to 03:00 and scrap the colossal Putin Battle Robot Mech armed with tactical mini-nukes, 20m table stomps, SARMAT rockets, and rotary Vulcan cannons.",
    objectiveKind: "mech",
    objectiveLabel: "MECH",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION4_MECH_SPAWN_SEC],
    targetNames: ["MECHA-VLAD MK-Z (BATTLE MECH)"],
    deployBanner: "MISSION 4: DESTROY THE COLOSSAL PUTIN BATTLE MECH AT 03:00!",
    victoryTitle: "MISSION 4 COMPLETE!",
    victoryNote:
      "Mecha-Vlad MK-Z scrapped into washing machine parts! Ready for Mission 5: Nu, Pogodi! Katyusha.",
  },
  {
    id: 5,
    code: "M5",
    title: "NU, POGODI! KATYUSHA",
    shortObjective: "DEFEAT GEN. VOLOKOV & KATYUSHA",
    description:
      "Ну, погоди! (Jen počkej, zajíci!) Survive to 03:00 and defeat Wolf General Volokov riding his 6x6 Katyusha rocket truck — dodge screaming rocket barrages and escape his damaging, blinding cigarette smoke clouds!",
    objectiveKind: "volokov",
    objectiveLabel: "VOLOKOV",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION5_VOLOKOV_SPAWN_SEC],
    targetNames: ["GEN. VOLOKOV & KATYUSHA (НУ, ПОГОДИ!)"],
    deployBanner: "MISSION 5: НУ, ПОГОДИ! DEFEAT GEN. VOLOKOV & HIS KATYUSHA TRUCK AT 03:00!",
    victoryTitle: "CAMPAIGN VICTORY!",
    victoryNote:
      "Ну, погоди! General Volokov's Katyusha rocket launcher is toast and his cigarette is out! General Pavel liberates the entire front.",
  },
];

export function getMissionDef(id: number | undefined | null): MissionDef {
  return MISSIONS.find((m) => m.id === id) ?? MISSIONS[0]!;
}

export function getNextMissionSpawnTime(mission: MissionDef, spawnedCount: number): number | null {
  if (spawnedCount < 0 || spawnedCount >= mission.spawnTimesSec.length) {
    return null;
  }
  return mission.spawnTimesSec[spawnedCount] ?? null;
}

export function shouldSpawnNextMissionTarget(
  mission: MissionDef,
  spawnedCount: number,
  timeSurvived: number,
): boolean {
  const nextAt = getNextMissionSpawnTime(mission, spawnedCount);
  return nextAt !== null && timeSurvived >= nextAt;
}

export function getNextMissionCountdown(
  mission: MissionDef,
  spawnedCount: number,
  timeSurvived: number,
  endlessMode = false,
  endlessNextBossTime = 0,
): number | null {
  if (endlessMode) {
    return Math.max(0, endlessNextBossTime - timeSurvived);
  }
  const nextAt = getNextMissionSpawnTime(mission, spawnedCount);
  if (nextAt === null) return null;
  return Math.max(0, nextAt - timeSurvived);
}

export interface MissionHudCue {
  countdown: number | null;
  label: string;
}

/**
 * Returns the accurate HUD countdown and label for the next major mission target
 * (including Mission 2's 5-minute Zombie Prigozhin timer, Mission 4's Putin Battle Mech,
 * and Mission 5's General Volokov & Katyusha).
 */
export function getMissionHudCue(
  mission: MissionDef,
  spawnedCount: number,
  timeSurvived: number,
  endlessMode = false,
  endlessNextBossTime = 0,
): MissionHudCue {
  if (endlessMode) {
    return {
      countdown: Math.max(0, endlessNextBossTime - timeSurvived),
      label: "NEXT BOSS",
    };
  }
  const countdown = getNextMissionCountdown(mission, spawnedCount, timeSurvived, false, 0);
  if (countdown === null) {
    return { countdown: null, label: "FINAL TARGET OUT" };
  }
  const label =
    mission.objectiveKind === "generals"
      ? "NEXT GEN"
      : mission.objectiveKind === "prigozhin"
        ? "PRIGOZHIN"
        : mission.objectiveKind === "mech"
          ? "PUTIN MECH"
          : mission.objectiveKind === "volokov"
            ? "VOLOKOV"
            : "NEXT S-400";
  return {
    countdown,
    label,
  };
}

/**
 * Computes scaled HP for Mission 1 target Enemy Generals (tripled baseline to match
 * battlefield Generals so each commander endures sustained fire while rallying troops).
 */
export function computeMissionGeneralHp(zeroBasedIndex: number, pressure: number): number {
  const idx = Math.max(0, Math.floor(zeroBasedIndex));
  const safePressure = Math.max(1, pressure);
  return Math.round((900 + idx * 210) * safePressure);
}

/**
 * In Mission 1 ("Defeat 3 Enemy Generals"), random background waves must NOT spawn extra
 * generals—only the 3 mission generals spawn one after another every 70 seconds.
 */
export function canRollRandomGeneral(missionId: MissionId): boolean {
  return missionId !== 1;
}

/**
 * Zombie Prigozhin is exclusive to Mission 2 and must never spawn in other missions.
 */
export function canSpawnPrigozhin(missionId: MissionId): boolean {
  return missionId === 2;
}

/**
 * The colossal Putin Battle Robot Mech is exclusive to Mission 4 during campaign missions.
 */
export function canSpawnPutinMech(missionId: MissionId): boolean {
  return missionId === 4;
}

/**
 * Wolf General Volokov & his Katyusha rocket truck ("Ну, погоди!") is exclusive to Mission 5 during campaign missions.
 */
export function canSpawnVolokov(missionId: MissionId): boolean {
  return missionId === 5;
}

export function isMissionComplete(mission: MissionDef, defeatedCount: number): boolean {
  return defeatedCount >= mission.targetCount;
}

export function getCompletedMissionCount(
  completedMissions: readonly number[] | undefined | null,
): number {
  if (!completedMissions || completedMissions.length === 0) return 0;
  const valid = new Set<number>();
  for (const id of completedMissions) {
    if (MISSIONS.some((m) => m.id === id)) {
      valid.add(id);
    }
  }
  return valid.size;
}

export function isCampaignComplete(
  completedMissions: readonly number[] | undefined | null,
): boolean {
  return getCompletedMissionCount(completedMissions) >= MISSIONS.length;
}

export function computeUnlockedMissionAfterRun(
  _currentUnlocked: number,
  _missionId: MissionId,
  _victory: boolean,
): number {
  return MISSIONS.length;
}

/**
 * Selects the best default campaign mission on menu load: prefers the earliest unlocked
 * mission that has not been completed yet, or the highest unlocked mission if all are cleared.
 */
export function resolveDefaultSelectedMission(
  unlockedMission: number,
  completedMissions: readonly number[] = [],
): MissionId {
  const safeUnlocked = Math.max(1, Math.min(MISSIONS.length, Math.floor(unlockedMission || 1)));
  const completed = new Set(completedMissions);
  for (const m of MISSIONS) {
    if (m.id <= safeUnlocked && !completed.has(m.id)) {
      return m.id;
    }
  }
  return safeUnlocked as MissionId;
}

export const INCOMING_TARGET_WARN_SEC = 10;

export function shouldTriggerIncomingWarning(
  mission: MissionDef,
  spawnedCount: number,
  warnedCount: number,
  timeSurvived: number,
): boolean {
  if (warnedCount > spawnedCount) return false;
  const nextAt = getNextMissionSpawnTime(mission, spawnedCount);
  if (nextAt === null) return false;
  const remaining = nextAt - timeSurvived;
  return remaining > 0.5 && remaining <= INCOMING_TARGET_WARN_SEC;
}

/**
 * Ensures major mission targets and bosses never clamp onto Pavel when he is standing near
 * world edges or corners; if clamped within `minStandoff`, reflects toward the open steppe interior.
 */
export function computeSafeBossSpawnPoint(
  playerX: number,
  playerY: number,
  dist: number,
  angle: number,
  worldSize = 3600,
  margin = 180,
  minStandoff = 280,
): { x: number; y: number } {
  const maxCoord = worldSize - margin;
  const clampCoord = (v: number) => Math.max(margin, Math.min(maxCoord, v));
  const x = clampCoord(playerX + Math.cos(angle) * dist);
  const y = clampCoord(playerY + Math.sin(angle) * dist);
  if (Math.hypot(x - playerX, y - playerY) >= minStandoff) {
    return { x, y };
  }
  const mid = worldSize * 0.5;
  let inX = mid - playerX;
  let inY = mid - playerY;
  const len = Math.hypot(inX, inY);
  if (len < 1) {
    inX = 1;
    inY = 0;
  } else {
    inX /= len;
    inY /= len;
  }
  const safeDist = Math.max(dist, minStandoff);
  return {
    x: clampCoord(playerX + inX * safeDist),
    y: clampCoord(playerY + inY * safeDist),
  };
}

/**
 * Prevents the red/gold off-screen Mission Target edge pointer from stacking directly on top
 * of the blue/gold Ukrainian Rally Flag compass when both lie along the same bearing.
 */
export function separateEdgeIndicator(
  tx: number,
  ty: number,
  cx: number,
  cy: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  minSeparation = 60,
): { x: number; y: number } {
  const dx = tx - cx;
  const dy = ty - cy;
  const dist = Math.hypot(dx, dy);
  if (dist >= minSeparation) {
    return {
      x: Math.max(minX, Math.min(maxX, tx)),
      y: Math.max(minY, Math.min(maxY, ty)),
    };
  }
  const midX = (minX + maxX) * 0.5;
  const midY = (minY + maxY) * 0.5;
  const radialX = tx - midX;
  const radialY = ty - midY;
  // Tangent vector along screen perimeter (rotate radial by 90 deg)
  let tanX = -radialY;
  let tanY = radialX;
  const tanLen = Math.hypot(tanX, tanY);
  if (tanLen < 1) {
    tanX = 1;
    tanY = 0;
  } else {
    tanX /= tanLen;
    tanY /= tanLen;
  }
  const shift = minSeparation + 6;
  const candA = {
    x: Math.max(minX, Math.min(maxX, cx + tanX * shift)),
    y: Math.max(minY, Math.min(maxY, cy + tanY * shift)),
  };
  const candB = {
    x: Math.max(minX, Math.min(maxX, cx - tanX * shift)),
    y: Math.max(minY, Math.min(maxY, cy - tanY * shift)),
  };
  const dA = Math.hypot(candA.x - cx, candA.y - cy);
  const dB = Math.hypot(candB.x - cx, candB.y - cy);
  return dA >= dB ? candA : candB;
}
