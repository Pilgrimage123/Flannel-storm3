export type MissionId = 1 | 2 | 3 | 4 | 5;

export type MissionObjectiveKind = "generals" | "s400" | "prigozhin" | "volokov" | "mech";

export type RegularHostileKind =
  | "conscript"
  | "tiktok"
  | "scooter"
  | "cart"
  | "bukhanka"
  | "riot"
  | "dog"
  | "ninja"
  | "kamikaze"
  | "bear"
  | "general"
  | "mtlb"
  | "turtle";

export const ALL_REGULAR_HOSTILES: readonly RegularHostileKind[] = [
  "conscript",
  "tiktok",
  "scooter",
  "cart",
  "bukhanka",
  "riot",
  "dog",
  "ninja",
  "kamikaze",
  "bear",
  "general",
  "mtlb",
  "turtle",
];

export type SectorId =
  "crossroads" | "radar_scrapyard" | "bakhmut_line" | "siverskyi_ford" | "sunflower_ridge";

export type SquadRushKind =
  | "dog_pack"
  | "kamikaze_swarm"
  | "cart_motorcade"
  | "riot_phalanx"
  | "bear_cavalry"
  | "turtle_squadron"
  | "general_assault"
  | "shock_column"
  | "mtlb_column";

export type EndlessBossKind = "boss" | "prigozhin" | "volokov" | "mech";

export interface VanguardSquadUnit {
  kind: RegularHostileKind;
  count: number;
  hpMul?: number;
}

export interface VanguardSquadSpec {
  timeSec: number;
  name: string;
  banner: string;
  bannerColor: string;
  units: readonly VanguardSquadUnit[];
}

export interface MissionTerrainPreset {
  sectorId: SectorId;
  sectorName: string;
  seed: number;
  spawnX: number;
  spawnY: number;
  atmosphereTint: number;
  atmosphereAlpha: number;
  extraMudCount: number;
  extraTrenchCount: number;
  extraSunflowerCount: number;
  extraCoverCount: number;
  extraCrateKind?: "munitions" | "pilsner_cache" | "washer_cache";
  extraCrateCount: number;
}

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
  threatTier: string;
  tacticalTwist: string;
  unitRoster: readonly RegularHostileKind[];
  newlyDeployedUnits: readonly string[];
  openingUnits: readonly { kind: RegularHostileKind; count: number }[];
  waveWeights: Partial<Record<RegularHostileKind, number>>;
  preferredRushes: readonly SquadRushKind[];
  vanguardSquads: readonly VanguardSquadSpec[];
  pressureMul: number;
  spawnRateMul: number;
  xpMul: number;
  terrain: MissionTerrainPreset;
}

export const MISSION1_GENERAL_INTERVAL_SEC = 60;
export const MISSION1_GENERAL_COUNT = 3;
export const MISSION3_PRIGOZHIN_SPAWN_SEC = 210;
export const MISSION4_VOLOKOV_SPAWN_SEC = 210;
export const MISSION5_MECH_SPAWN_SEC = 240;

export const MISSIONS: readonly MissionDef[] = [
  {
    id: 1,
    code: "M1",
    title: "DECAPITATION STRIKE",
    shortObjective: "DEFEAT 3 ENEMY GENERALS",
    description:
      "3 Enemy Generals deploy one after another every 60 seconds. Hunt down and eliminate all 3.",
    objectiveKind: "generals",
    objectiveLabel: "GENERALS",
    targetCount: MISSION1_GENERAL_COUNT,
    spawnIntervalSec: MISSION1_GENERAL_INTERVAL_SEC,
    spawnTimesSec: [60, 120, 180],
    targetNames: ["MAJ. GEN. BLYATOV (1/3)", "LT. GEN. KOPEMAX (2/3)", "COL. GEN. WASHINGOV (3/3)"],
    deployBanner: "MISSION 1: DEFEAT 3 ENEMY GENERALS (SPAWN EVERY 60s)",
    victoryTitle: "MISSION 1 COMPLETE!",
    victoryNote: "All 3 Enemy Generals neutralized! Ready for Mission 2: Balloon Buster.",
    threatTier: "TIER I",
    tacticalTwist: "LIGHT PATROLS",
    unitRoster: ["conscript", "tiktok", "scooter", "cart", "bukhanka", "riot"],
    newlyDeployedUnits: ["INFANTRY", "SCOOTERS", "RIOT SHIELDS"],
    openingUnits: [
      { kind: "conscript", count: 6 },
      { kind: "tiktok", count: 2 },
      { kind: "scooter", count: 1 },
      { kind: "bukhanka", count: 1 },
    ],
    waveWeights: { conscript: 1.15, scooter: 1.2, cart: 1.15 },
    preferredRushes: ["cart_motorcade", "riot_phalanx", "shock_column"],
    vanguardSquads: [],
    pressureMul: 1.0,
    spawnRateMul: 1.0,
    xpMul: 1.0,
    terrain: {
      sectorId: "crossroads",
      sectorName: "PAVEL'S FLANNEL CROSSROADS",
      seed: 202611,
      spawnX: 1800,
      spawnY: 1800,
      atmosphereTint: 0x000000,
      atmosphereAlpha: 0,
      extraMudCount: 0,
      extraTrenchCount: 0,
      extraSunflowerCount: 0,
      extraCoverCount: 0,
      extraCrateCount: 0,
    },
  },
  {
    id: 2,
    code: "M2",
    title: "BALLOON BUSTER",
    shortObjective: "POP 3 INFLATABLE S-400s",
    description:
      "Locate and puncture 3 Inflatable S-400 Batteries deploying across the radar boneyard at 55s, 115s, and 175s.",
    objectiveKind: "s400",
    objectiveLabel: "S-400s",
    targetCount: 3,
    spawnIntervalSec: null,
    spawnTimesSec: [55, 115, 175],
    targetNames: ["INFLATABLE S-400 #1", "INFLATABLE S-400 #2", "INFLATABLE S-400 #3"],
    deployBanner: "MISSION 2: POP 3 INFLATABLE S-400 BATTERIES!",
    victoryTitle: "MISSION 2 COMPLETE!",
    victoryNote: "All 3 Inflatable S-400 batteries popped! Ready for Mission 3: Zombie Warlord.",
    threatTier: "TIER II",
    tacticalTwist: "DRONE & RADAR SCREEN",
    unitRoster: ["conscript", "tiktok", "scooter", "cart", "bukhanka", "riot", "dog", "kamikaze"],
    newlyDeployedUnits: ["K-9 HOUND", "KAMIKAZE DRONE"],
    openingUnits: [
      { kind: "conscript", count: 4 },
      { kind: "scooter", count: 2 },
      { kind: "dog", count: 2 },
      { kind: "kamikaze", count: 2 },
    ],
    waveWeights: { dog: 1.45, kamikaze: 1.5, scooter: 1.15 },
    preferredRushes: ["dog_pack", "kamikaze_swarm", "riot_phalanx", "cart_motorcade"],
    vanguardSquads: [],
    pressureMul: 1.08,
    spawnRateMul: 1.06,
    xpMul: 1.0,
    terrain: {
      sectorId: "radar_scrapyard",
      sectorName: "COPE-CAGE & RADAR BONEYARD",
      seed: 202622,
      spawnX: 2740,
      spawnY: 2760,
      atmosphereTint: 0x38bdf8,
      atmosphereAlpha: 0.07,
      extraMudCount: 0,
      extraTrenchCount: 0,
      extraSunflowerCount: 0,
      extraCoverCount: 16,
      extraCrateKind: "munitions",
      extraCrateCount: 4,
    },
  },
  {
    id: 3,
    code: "M3",
    title: "ZOMBIE WARLORD",
    shortObjective: "DEFEAT ZOMBIE PRIGOZHIN",
    description:
      "Hold the trench line against Bear Cavalry and defeat Big Zombie Prigozhin Clone when he spawns at 03:30.",
    objectiveKind: "prigozhin",
    objectiveLabel: "WARLORD",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION3_PRIGOZHIN_SPAWN_SEC],
    targetNames: ["BIG ZOMBIE PRIGOZHIN CLONE"],
    deployBanner: "MISSION 3: HOLD THE TRENCHES & DEFEAT ZOMBIE PRIGOZHIN AT 03:30!",
    victoryTitle: "MISSION 3 COMPLETE!",
    victoryNote: "Big Zombie Prigozhin defeated! Ready for Mission 4: Nu, Pogodi! Katyusha.",
    threatTier: "TIER III",
    tacticalTwist: "MEAT-WAVE ONSLAUGHT",
    unitRoster: [
      "conscript",
      "tiktok",
      "scooter",
      "cart",
      "bukhanka",
      "riot",
      "dog",
      "ninja",
      "kamikaze",
      "bear",
      "general",
    ],
    newlyDeployedUnits: ["BEAR CAVALRY", "FIELD GENERALS", "NK NINJA"],
    openingUnits: [
      { kind: "conscript", count: 5 },
      { kind: "riot", count: 2 },
      { kind: "bear", count: 2 },
      { kind: "bukhanka", count: 1 },
    ],
    waveWeights: { conscript: 1.3, bear: 1.45, riot: 1.3, general: 1.25, ninja: 1.15 },
    preferredRushes: ["bear_cavalry", "riot_phalanx", "general_assault", "dog_pack"],
    vanguardSquads: [
      {
        timeSec: 105,
        name: "WAGNER SHOCK VANGUARD",
        banner: "[!] VANGUARD SQUAD: WAGNER SHOCK COLUMN!",
        bannerColor: "#fb923c",
        units: [
          { kind: "general", count: 1, hpMul: 1.5 },
          { kind: "bear", count: 3 },
          { kind: "riot", count: 4 },
        ],
      },
    ],
    pressureMul: 1.15,
    spawnRateMul: 1.14,
    xpMul: 1.05,
    terrain: {
      sectorId: "bakhmut_line",
      sectorName: "FORTIFIED TRENCH & BUNKER LINE",
      seed: 202633,
      spawnX: 880,
      spawnY: 2820,
      atmosphereTint: 0x64748b,
      atmosphereAlpha: 0.1,
      extraMudCount: 4,
      extraTrenchCount: 3,
      extraSunflowerCount: 0,
      extraCoverCount: 6,
      extraCrateKind: "pilsner_cache",
      extraCrateCount: 4,
    },
  },
  {
    id: 4,
    code: "M4",
    title: "NU, POGODI! KATYUSHA",
    shortObjective: "DEFEAT GEN. VOLOKOV & KATYUSHA",
    description:
      "Ну, погоди! (Jen počkej, zajíci!) Survive the mechanized river blitz to 03:30 and defeat Wolf General Volokov riding his 6x6 Katyusha rocket truck.",
    objectiveKind: "volokov",
    objectiveLabel: "VOLOKOV",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION4_VOLOKOV_SPAWN_SEC],
    targetNames: ["GEN. VOLOKOV & KATYUSHA (НУ, ПОГОДИ!)"],
    deployBanner: "MISSION 4: НУ, ПОГОДИ! DEFEAT GEN. VOLOKOV & HIS KATYUSHA TRUCK AT 03:30!",
    victoryTitle: "MISSION 4 COMPLETE!",
    victoryNote:
      "General Volokov's Katyusha rocket launcher is toast and his cigarette is out! Ready for Mission 5: Iron Kremlin.",
    threatTier: "TIER IV",
    tacticalTwist: "MECHANIZED RIVER BLITZ",
    unitRoster: [
      "conscript",
      "tiktok",
      "scooter",
      "cart",
      "bukhanka",
      "riot",
      "dog",
      "ninja",
      "kamikaze",
      "bear",
      "general",
      "mtlb",
    ],
    newlyDeployedUnits: ["MT-LB FRANKEN-TANK"],
    openingUnits: [
      { kind: "conscript", count: 3 },
      { kind: "cart", count: 2 },
      { kind: "bukhanka", count: 2 },
      { kind: "scooter", count: 2 },
      { kind: "mtlb", count: 1 },
    ],
    waveWeights: { mtlb: 1.55, bukhanka: 1.35, cart: 1.35, scooter: 1.2, ninja: 1.1 },
    preferredRushes: [
      "mtlb_column",
      "cart_motorcade",
      "bear_cavalry",
      "kamikaze_swarm",
      "general_assault",
    ],
    vanguardSquads: [
      {
        timeSec: 105,
        name: "MOTORIZED CONVOY AMBUSH",
        banner: "[!] VANGUARD SQUAD: MOTORIZED MT-LB CONVOY!",
        bannerColor: "#ffd60a",
        units: [
          { kind: "general", count: 1, hpMul: 1.5 },
          { kind: "mtlb", count: 2 },
          { kind: "bukhanka", count: 3 },
        ],
      },
    ],
    pressureMul: 1.22,
    spawnRateMul: 1.18,
    xpMul: 1.1,
    terrain: {
      sectorId: "siverskyi_ford",
      sectorName: "SIVERSKYI RIVER PONTOON FORD",
      seed: 202644,
      spawnX: 2360,
      spawnY: 1080,
      atmosphereTint: 0xf59e0b,
      atmosphereAlpha: 0.09,
      extraMudCount: 3,
      extraTrenchCount: 0,
      extraSunflowerCount: 8,
      extraCoverCount: 4,
      extraCrateKind: "munitions",
      extraCrateCount: 3,
    },
  },
  {
    id: 5,
    code: "M5",
    title: "IRON KREMLIN",
    shortObjective: "DESTROY PUTIN BATTLE MECH",
    description:
      "Survive full combined arms to 04:00 and scrap the colossal Mecha-Vlad MK-Z armed with mini-nukes, 20m table stomps, SARMAT rockets, and rotary Vulcans.",
    objectiveKind: "mech",
    objectiveLabel: "MECH",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION5_MECH_SPAWN_SEC],
    targetNames: ["MECHA-VLAD MK-Z (BATTLE MECH)"],
    deployBanner: "MISSION 5: DESTROY THE COLOSSAL PUTIN BATTLE MECH AT 04:00!",
    victoryTitle: "CAMPAIGN VICTORY!",
    victoryNote:
      "Mecha-Vlad MK-Z scrapped into washing machine parts! General Pavel liberates the entire front.",
    threatTier: "TIER V",
    tacticalTwist: "TOTAL COMBINED ARMS",
    unitRoster: ALL_REGULAR_HOSTILES,
    newlyDeployedUnits: ["TURTLE TANK", "COMBINED ARMS"],
    openingUnits: [
      { kind: "conscript", count: 3 },
      { kind: "riot", count: 2 },
      { kind: "dog", count: 2 },
      { kind: "bear", count: 1 },
      { kind: "mtlb", count: 1 },
      { kind: "turtle", count: 1 },
    ],
    waveWeights: { turtle: 1.4, mtlb: 1.3, kamikaze: 1.2, general: 1.15, ninja: 1.2 },
    preferredRushes: [
      "turtle_squadron",
      "mtlb_column",
      "general_assault",
      "kamikaze_swarm",
      "dog_pack",
      "bear_cavalry",
      "riot_phalanx",
    ],
    vanguardSquads: [
      {
        timeSec: 95,
        name: "ARMORED PHALANX",
        banner: "[!] VANGUARD SQUAD: ARMORED TURTLE PHALANX!",
        bannerColor: "#72efdd",
        units: [
          { kind: "turtle", count: 1, hpMul: 1.25 },
          { kind: "mtlb", count: 2 },
          { kind: "kamikaze", count: 4 },
        ],
      },
      {
        timeSec: 170,
        name: "KREMLIN GUARD COMMAND",
        banner: "[!] VANGUARD SQUAD: KREMLIN GUARD COMMAND!",
        bannerColor: "#ff2e42",
        units: [
          { kind: "general", count: 1, hpMul: 1.6 },
          { kind: "turtle", count: 2 },
          { kind: "dog", count: 4 },
        ],
      },
    ],
    pressureMul: 1.3,
    spawnRateMul: 1.24,
    xpMul: 1.2,
    terrain: {
      sectorId: "sunflower_ridge",
      sectorName: "GOLDEN SUNFLOWER COLLECTIVE",
      seed: 202655,
      spawnX: 720,
      spawnY: 1040,
      atmosphereTint: 0xdc2626,
      atmosphereAlpha: 0.09,
      extraMudCount: 0,
      extraTrenchCount: 0,
      extraSunflowerCount: 12,
      extraCoverCount: 10,
      extraCrateKind: "pilsner_cache",
      extraCrateCount: 4,
    },
  },
];

// Pre-allocated base wave weights indexed by ALL_REGULAR_HOSTILES order:
// [conscript, tiktok, scooter, cart, bukhanka, riot, dog, ninja, kamikaze, bear, general, mtlb, turtle]
const WAVE_WEIGHTS_0_25: readonly number[] = [
  0.46, 0.21, 0.15, 0.1, 0.06, 0.04, 0.05, 0.03, 0.05, 0.04, 0.0, 0.04, 0.04,
];
const WAVE_WEIGHTS_25_60: readonly number[] = [
  0.24, 0.1, 0.16, 0.12, 0.14, 0.08, 0.07, 0.06, 0.06, 0.07, 0.04, 0.05, 0.04,
];
const WAVE_WEIGHTS_60_120: readonly number[] = [
  0.17, 0.04, 0.12, 0.05, 0.14, 0.11, 0.08, 0.08, 0.1, 0.09, 0.07, 0.12, 0.06,
];
const WAVE_WEIGHTS_120_180: readonly number[] = [
  0.08, 0.02, 0.11, 0.04, 0.15, 0.13, 0.07, 0.08, 0.12, 0.1, 0.08, 0.15, 0.16,
];
const WAVE_WEIGHTS_180_PLUS: readonly number[] = [
  0.06, 0.02, 0.09, 0.08, 0.13, 0.1, 0.06, 0.08, 0.12, 0.1, 0.08, 0.14, 0.16,
];

const KIND_INDEX: Record<RegularHostileKind, number> = {
  conscript: 0,
  tiktok: 1,
  scooter: 2,
  cart: 3,
  bukhanka: 4,
  riot: 5,
  dog: 6,
  ninja: 7,
  kamikaze: 8,
  bear: 9,
  general: 10,
  mtlb: 11,
  turtle: 12,
};

export const SQUAD_RUSH_REQUIREMENTS: Record<SquadRushKind, readonly RegularHostileKind[]> = {
  dog_pack: ["dog"],
  kamikaze_swarm: ["kamikaze"],
  cart_motorcade: ["cart"],
  riot_phalanx: ["riot"],
  bear_cavalry: ["bear"],
  turtle_squadron: ["turtle", "kamikaze"],
  general_assault: ["general", "bear", "conscript", "riot"],
  shock_column: ["bukhanka", "riot", "conscript"],
  mtlb_column: ["mtlb", "bukhanka", "conscript"],
};

const ALL_RUSHES: readonly SquadRushKind[] = [
  "dog_pack",
  "kamikaze_swarm",
  "cart_motorcade",
  "riot_phalanx",
  "bear_cavalry",
  "turtle_squadron",
  "general_assault",
  "mtlb_column",
  "shock_column",
];

export const ENDLESS_BOSS_ROTATION: readonly EndlessBossKind[] = [
  "boss",
  "prigozhin",
  "volokov",
  "mech",
];

export function getMissionDef(id: number | undefined | null): MissionDef {
  return MISSIONS.find((m) => m.id === id) ?? MISSIONS[0]!;
}

export function getAllowedHostiles(
  mission: MissionDef,
  endlessMode: boolean,
): readonly RegularHostileKind[] {
  return endlessMode ? ALL_REGULAR_HOSTILES : mission.unitRoster;
}

export function isHostileAllowed(
  mission: MissionDef,
  kind: RegularHostileKind,
  endlessMode: boolean,
): boolean {
  if (endlessMode) return true;
  return mission.unitRoster.includes(kind);
}

/**
 * Zero-allocation weighted hostile picker restricted to the mission's Unit Roster
 * (or all 12 regular hostiles when Endless Patrol is active).
 */
export function rollHostileKind(
  mission: MissionDef,
  timeSurvived: number,
  endlessMode: boolean,
  rng: () => number = Math.random,
): RegularHostileKind {
  const allowed = getAllowedHostiles(mission, endlessMode);
  const baseTable =
    timeSurvived < 25
      ? WAVE_WEIGHTS_0_25
      : timeSurvived < 60
        ? WAVE_WEIGHTS_25_60
        : timeSurvived < 120
          ? WAVE_WEIGHTS_60_120
          : timeSurvived < 180
            ? WAVE_WEIGHTS_120_180
            : WAVE_WEIGHTS_180_PLUS;

  let totalWeight = 0;
  for (let i = 0; i < allowed.length; i++) {
    const kind = allowed[i]!;
    const base = baseTable[KIND_INDEX[kind]] ?? 0;
    const mul = endlessMode ? 1 : (mission.waveWeights[kind] ?? 1);
    totalWeight += base * mul;
  }

  if (totalWeight <= 0) {
    return allowed[0] ?? "conscript";
  }

  let roll = rng() * totalWeight;
  for (let i = 0; i < allowed.length; i++) {
    const kind = allowed[i]!;
    const base = baseTable[KIND_INDEX[kind]] ?? 0;
    const mul = endlessMode ? 1 : (mission.waveWeights[kind] ?? 1);
    roll -= base * mul;
    if (roll <= 0) {
      return kind;
    }
  }
  return allowed[allowed.length - 1] ?? "conscript";
}

function isRushEligible(
  rush: SquadRushKind,
  mission: MissionDef,
  timeSurvived: number,
  endlessMode: boolean,
): boolean {
  if (rush === "dog_pack" && timeSurvived < 15) return false;
  if (rush === "turtle_squadron" && timeSurvived < 60 && !endlessMode) return false;
  const reqs = SQUAD_RUSH_REQUIREMENTS[rush];
  for (let i = 0; i < reqs.length; i++) {
    if (!isHostileAllowed(mission, reqs[i]!, endlessMode)) {
      return false;
    }
  }
  return true;
}

/**
 * Selects a roster-safe Specialized Squad Rush without allocating temporary arrays.
 */
export function pickMissionSquadRush(
  mission: MissionDef,
  timeSurvived: number,
  rushIndex: number,
  endlessMode: boolean,
): SquadRushKind {
  const pool = endlessMode ? ALL_RUSHES : mission.preferredRushes;
  let eligibleCount = 0;
  for (let i = 0; i < pool.length; i++) {
    if (isRushEligible(pool[i]!, mission, timeSurvived, endlessMode)) {
      eligibleCount += 1;
    }
  }
  if (eligibleCount === 0) {
    return "shock_column";
  }
  const targetSlot = Math.abs(Math.floor(rushIndex)) % eligibleCount;
  let seen = 0;
  for (let i = 0; i < pool.length; i++) {
    const rush = pool[i]!;
    if (isRushEligible(rush, mission, timeSurvived, endlessMode)) {
      if (seen === targetSlot) return rush;
      seen += 1;
    }
  }
  return "shock_column";
}

export function getDueVanguardSquad(
  mission: MissionDef,
  triggeredCount: number,
  timeSurvived: number,
): VanguardSquadSpec | null {
  if (triggeredCount < 0 || triggeredCount >= mission.vanguardSquads.length) {
    return null;
  }
  const spec = mission.vanguardSquads[triggeredCount];
  if (!spec || timeSurvived < spec.timeSec) {
    return null;
  }
  return spec;
}

export function pickEndlessBossKind(bossIndex: number): EndlessBossKind {
  const idx = Math.abs(Math.floor(bossIndex)) % ENDLESS_BOSS_ROTATION.length;
  return ENDLESS_BOSS_ROTATION[idx] ?? "boss";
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
 * Returns the accurate HUD countdown and label for the next major mission target.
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
 * Whether random background Enemy Generals may roll in waves for this mission.
 */
export function canRollRandomGeneral(missionId: MissionId): boolean {
  return getMissionDef(missionId).unitRoster.includes("general");
}

/**
 * Zombie Prigozhin is exclusive to Mission 3 ("Zombie Warlord") during campaign missions.
 */
export function canSpawnPrigozhin(missionId: MissionId): boolean {
  return getMissionDef(missionId).objectiveKind === "prigozhin";
}

/**
 * Wolf General Volokov & his Katyusha rocket truck ("Ну, погоди!") is exclusive to Mission 4.
 */
export function canSpawnVolokov(missionId: MissionId): boolean {
  return getMissionDef(missionId).objectiveKind === "volokov";
}

/**
 * The colossal Putin Battle Robot Mech is exclusive to Mission 5 ("Iron Kremlin") during campaign missions.
 */
export function canSpawnPutinMech(missionId: MissionId): boolean {
  return getMissionDef(missionId).objectiveKind === "mech";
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
