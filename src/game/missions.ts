import { getLocale, pick, type Locale } from "./i18n";
import { HUD_CUE_LABELS, HUD_OBJECTIVE_CUE_LABELS, MISSION_COPY } from "./i18n/missions";

export type MissionId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type MissionObjectiveKind =
  | "generals"
  | "s400"
  | "prigozhin"
  | "volokov"
  | "mech"
  | "babayaga"
  | "catherine"
  | "kadyrov"
  | "balloon_tank"
  | "historian_vlad"
  | "vladimir"
  | "seagal";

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
  | "turtle"
  | "sapling"
  | "cossack"
  | "matryoshka"
  | "bodyguard"
  | "kunoichi";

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
  "sapling",
  "cossack",
  "matryoshka",
  "bodyguard",
  "kunoichi",
];

export type SectorId =
  | "crossroads"
  | "radar_scrapyard"
  | "bakhmut_line"
  | "siverskyi_ford"
  | "sunflower_ridge"
  | "birchwood_hollow"
  | "imperial_city"
  | "tiktok_suburb"
  | "parade_ground"
  | "media_tower"
  | "golden_hall"
  | "ural_bunker";

export type SquadRushKind =
  | "dog_pack"
  | "kamikaze_swarm"
  | "cart_motorcade"
  | "riot_phalanx"
  | "bear_cavalry"
  | "turtle_squadron"
  | "general_assault"
  | "shock_column"
  | "mtlb_column"
  | "sapling_ambush"
  | "cossack_matryoshka_charge"
  | "bodyguard_detail"
  | "kunoichi_ambush";

export type EndlessBossKind =
  | "boss"
  | "prigozhin"
  | "volokov"
  | "mech"
  | "babayaga"
  | "catherine"
  | "kadyrov"
  | "historian_vlad"
  | "vladimir"
  | "seagal";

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

export const ACT_ONE_MISSION_COUNT = 4;
export const ACT_TWO_PUBLIC_MISSION_COUNT = 11;

export const MISSION1_GENERAL_INTERVAL_SEC = 60;
export const MISSION1_GENERAL_COUNT = 3;
export const MISSION3_PRIGOZHIN_SPAWN_SEC = 210;
export const MISSION4_BALLOON_TANK_SPAWN_SEC = 40;
export const MISSION5_VOLOKOV_SPAWN_SEC = 210;
export const MISSION6_MECH_SPAWN_SEC = 240;
export const MISSION7_BABA_YAGA_SPAWN_SEC = 240;
export const MISSION8_CATHERINE_SPAWN_SEC = 180;
export const MISSION9_KADYROV_SPAWN_SEC = 180;
export const MISSION10_HISTORIAN_SPAWN_SEC = 180;
export const MISSION11_VLADIMIR_SPAWN_SEC = 180;
export const MISSION12_SEAGAL_SPAWN_SEC = 180;

export const MISSIONS: readonly MissionDef[] = [
  {
    id: 1,
    code: "M1",
    title: "DECAPITATION STRIKE",
    shortObjective: "DEFEAT THE ENEMY GENERALS",
    description:
      "Several distinct Enemy Generals deploy in staggered waves: Artillery Bürokrat Blyatov, Cope-Cage Kopemax, and Appliance Kleptocrat Washingov. Ambush them for PARADE DISGRACE! or bait Washingov into a Washing Machine Decoy for LAUNDRY DAY KO!",
    objectiveKind: "generals",
    objectiveLabel: "GENERALS",
    targetCount: MISSION1_GENERAL_COUNT,
    spawnIntervalSec: MISSION1_GENERAL_INTERVAL_SEC,
    spawnTimesSec: [60, 120, 180],
    targetNames: ["MAJ. GEN. BLYATOV (1/3)", "LT. GEN. KOPEMAX (2/3)", "COL. GEN. WASHINGOV (3/3)"],
    deployBanner: "MISSION 1: DEFEAT THE ENEMY GENERALS!",
    victoryTitle: "MISSION 1 COMPLETE!",
    victoryNote: "All 3 Enemy Generals neutralized! Ready for Mission 2: Balloon Buster.",
    threatTier: "TIER I",
    tacticalTwist: "SPECIALIST COMMAND TRIO",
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
    vanguardSquads: [
      {
        timeSec: 32,
        name: "CHECKPOINT PATROL",
        banner: "[!] VANGUARD SQUAD: CROSSROADS CHECKPOINT PATROL!",
        bannerColor: "#38bdf8",
        units: [
          { kind: "bukhanka", count: 1, hpMul: 1.2 },
          { kind: "riot", count: 2 },
          { kind: "scooter", count: 3 },
        ],
      },
    ],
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
      extraCoverCount: 8,
      extraCrateKind: "washer_cache",
      extraCrateCount: 2,
    },
  },
  {
    id: 2,
    code: "M2",
    title: "BALLOON BUSTER",
    shortObjective: "POP THE INFLATABLE S-400s",
    description:
      "Locate and puncture escalating Inflatable S-400 Batteries deploying in staggered waves. Break cyan Radar Lock Cones with Flannel Stealth, smash linked Air-Compressor Blowers, and detonate Article 5 Ambush for PSHHHHHT! AIR LEAK!",
    objectiveKind: "s400",
    objectiveLabel: "S-400s",
    targetCount: 3,
    spawnIntervalSec: null,
    spawnTimesSec: [55, 115, 175],
    targetNames: ["INFLATABLE S-400 #1", "INFLATABLE S-400 #2", "INFLATABLE S-400 #3"],
    deployBanner: "MISSION 2: POP THE INFLATABLE S-400 BATTERIES!",
    victoryTitle: "MISSION 2 COMPLETE!",
    victoryNote: "All 3 Inflatable S-400 batteries popped! Ready for Mission 3: Zombie Warlord.",
    threatTier: "TIER II",
    tacticalTwist: "RADAR LOCK & BLOWER HOSES",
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
    vanguardSquads: [
      {
        timeSec: 85,
        name: "RADAR JAMMER SCREEN",
        banner: "[!] VANGUARD SQUAD: RADAR BONEYARD JAMMER SCREEN!",
        bannerColor: "#38bdf8",
        units: [
          { kind: "riot", count: 3, hpMul: 1.2 },
          { kind: "dog", count: 3 },
          { kind: "kamikaze", count: 4 },
        ],
      },
    ],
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
      "Hold the trench line against Bear Cavalry and defeat the evolving Big Zombie Prigozhin Clone. Bait his Sledgehammer Slam into a Washing Machine Decoy or Article 5 Ambush for SHOI-GUUU! HAMMER JAMMED! and smash Stolen Shell Crates for Ammo Boosts!",
    objectiveKind: "prigozhin",
    objectiveLabel: "WARLORD",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION3_PRIGOZHIN_SPAWN_SEC],
    targetNames: ["BIG ZOMBIE PRIGOZHIN CLONE"],
    deployBanner: "MISSION 3: HOLD THE TRENCHES & DEFEAT ZOMBIE PRIGOZHIN!",
    victoryTitle: "MISSION 3 COMPLETE!",
    victoryNote:
      "Big Zombie Prigozhin defeated! Brace yourself for Mission 4: TSAR-TANK APOCALYPSE — the Kremlin's ultimate finale!",
    threatTier: "TIER III",
    tacticalTwist: "ESCALATING SLEDGEHAMMER MUTINY",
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
      {
        timeSec: 155,
        name: "MUTINY BREACH TEAM",
        banner: "[!] VANGUARD SQUAD: ROSTOV MUTINY BREACH TEAM!",
        bannerColor: "#facc15",
        units: [
          { kind: "general", count: 1, hpMul: 1.65 },
          { kind: "bear", count: 3, hpMul: 1.2 },
          { kind: "ninja", count: 3 },
          { kind: "kamikaze", count: 4 },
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
    title: "TSAR-TANK APOCALYPSE",
    shortObjective: "SURVIVE THE SUPREME TSAR-TANK",
    description:
      "CRITICAL OMEGA RED ALERT! Kremlin Propaganda Command claims the 'Supreme Leader' himself is rolling onto Red Square Parade Field inside an invincible Super-Heavy Armata Tsar-Tank to end the war! Brace for the ultimate apocalyptic final battle!",
    objectiveKind: "balloon_tank",
    objectiveLabel: "TSAR-TANK",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION4_BALLOON_TANK_SPAWN_SEC],
    targetNames: ["SUPREME TSAR-TANK MK-9000"],
    deployBanner:
      "MISSION 4: [OMEGA FINALE] SUPREME TSAR-TANK MK-9000 APPROACHES — BRACE FOR THE FINAL BATTLE!",
    victoryTitle: "MISSION 4 COMPLETE! (PRANKED!)",
    victoryNote:
      "The 'invincible 200-ton Tsar-Tank' was a giant AliExpress inflatable balloon piloted by Putin Body Double #7! Wait... intercepted radio chatter confirms 6 MORE real Kremlin bosses just launched behind him!",
    threatTier: "OMEGA FINALE",
    tacticalTwist: "SUPREME MORALE SUPER-WEAPON",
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
    newlyDeployedUnits: ["TSAR-TANK MK-9000", "MORALE GUARD", "CLASSIFIED"],
    openingUnits: [
      { kind: "conscript", count: 5 },
      { kind: "tiktok", count: 3 },
      { kind: "scooter", count: 1 },
    ],
    waveWeights: {
      conscript: 4.2,
      tiktok: 3.2,
      scooter: 0.9,
      cart: 0.35,
      bukhanka: 0.25,
      riot: 0.3,
      dog: 0.12,
      ninja: 0.08,
      kamikaze: 0.2,
      bear: 0.12,
      general: 0.12,
    },
    preferredRushes: ["shock_column", "cart_motorcade"],
    vanguardSquads: [
      {
        timeSec: 18,
        name: "PARADE CHEER SQUAD",
        banner: "[!] PARADE MORALE SQUAD: CHEERING FOR THE 'INVINCIBLE' TSAR-TANK!",
        bannerColor: "#ffd60a",
        units: [
          { kind: "conscript", count: 5, hpMul: 0.7 },
          { kind: "tiktok", count: 4, hpMul: 0.75 },
        ],
      },
    ],
    pressureMul: 0.78,
    spawnRateMul: 0.78,
    xpMul: 1.35,
    terrain: {
      sectorId: "parade_ground",
      sectorName: "RED SQUARE PARADE FIELD",
      seed: 202699,
      spawnX: 1800,
      spawnY: 1800,
      atmosphereTint: 0x991b1b,
      atmosphereAlpha: 0.08,
      extraMudCount: 0,
      extraTrenchCount: 0,
      extraSunflowerCount: 6,
      extraCoverCount: 8,
      extraCrateKind: "pilsner_cache",
      extraCrateCount: 4,
    },
  },
  {
    id: 5,
    code: "M5",
    title: "NU, POGODI! KATYUSHA",
    shortObjective: "DEFEAT GEN. VOLOKOV & KATYUSHA",
    description:
      "Ну, погоди! (Jen počkej, zajíci!) Survive the mechanized river blitz and defeat Wolf General Volokov riding his heavy multi-axle Katyusha rocket truck.",
    objectiveKind: "volokov",
    objectiveLabel: "VOLOKOV",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION5_VOLOKOV_SPAWN_SEC],
    targetNames: ["GEN. VOLOKOV & KATYUSHA (НУ, ПОГОДИ!)"],
    deployBanner: "MISSION 5: НУ, ПОГОДИ! DEFEAT GEN. VOLOKOV & HIS KATYUSHA TRUCK!",
    victoryTitle: "MISSION 5 COMPLETE!",
    victoryNote:
      "General Volokov's Katyusha rocket launcher is toast and his cigarette is out! Ready for Mission 6: Iron Kremlin.",
    threatTier: "TIER V",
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
      {
        timeSec: 155,
        name: "PONTOON BRIDGE ASSAULT",
        banner: "[!] VANGUARD SQUAD: SIVERSKYI PONTOON ASSAULT!",
        bannerColor: "#fb923c",
        units: [
          { kind: "mtlb", count: 3, hpMul: 1.25 },
          { kind: "bear", count: 2 },
          { kind: "cart", count: 4 },
        ],
      },
    ],
    pressureMul: 1.24,
    spawnRateMul: 1.18,
    xpMul: 1.15,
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
    id: 6,
    code: "M6",
    title: "IRON KREMLIN",
    shortObjective: "SCRAP PUTIN DOUBLE MECH",
    description:
      "Real Putin is too cowardly to leave his Russian bunker, so he sent a Body Double welded inside Mecha-Vlad MK-Z! Survive combined arms until the mech drops, jam his Bunker Wi-Fi uplink with Article 5 Ambush, trip his sweeping Table Stomp on a Decoy, and smash Relay Pylons!",
    objectiveKind: "mech",
    objectiveLabel: "MECH",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION6_MECH_SPAWN_SEC],
    targetNames: ["MECHA-VLAD MK-Z (PUTIN DOUBLE #4)"],
    deployBanner: "MISSION 6: REAL PUTIN HID IN HIS BUNKER — SCRAP HIS BODY DOUBLE'S MECH!",
    victoryTitle: "MISSION 6 COMPLETE!",
    victoryNote:
      "Mecha-Vlad MK-Z scrapped and Body Double #4 exposed! Real Putin is still hiding under a Russian bunker. Ready for Mission 7: Baba Yaga's Labyrinth.",
    threatTier: "TIER VI",
    tacticalTwist: "BUNKER WI-FI EMP & COMBINED ARMS",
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
      "turtle",
    ],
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
  {
    id: 7,
    code: "M7",
    title: "BABA YAGA'S LABYRINTH",
    shortObjective: "DEFEAT BABA YAGA (MULTI-STAGE)",
    description:
      "Survive the Haunted Birch Forest against Walking Tree Saplings, blast out of Z-tattooed Baba Yaga's Living Tree Maze, and scrap her Flying Mortar & Chicken-Legged Hut Mech!",
    objectiveKind: "babayaga",
    objectiveLabel: "BABA YAGA",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION7_BABA_YAGA_SPAWN_SEC],
    targetNames: ["BABA YAGA (FLYING MORTAR → IZBUSHKA MK-Z)"],
    deployBanner: "MISSION 7: SURVIVE THE HAUNTED BIRCH FOREST & DEFEAT BABA YAGA!",
    victoryTitle: "MISSION 7 COMPLETE!",
    victoryNote:
      "Baba Yaga's Flying Mortar and Chicken-Legged Izbushka MK-Z are firewood! Ready for Mission 8: Imperial Petrograd.",
    threatTier: "TIER VII",
    tacticalTwist: "LIVING TREE LABYRINTH",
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
      "turtle",
      "sapling",
    ],
    newlyDeployedUnits: ["WALKING SAPLING", "LIVING TREE MAZE"],
    openingUnits: [
      { kind: "sapling", count: 4 },
      { kind: "conscript", count: 3 },
      { kind: "dog", count: 2 },
      { kind: "ninja", count: 1 },
      { kind: "bear", count: 1 },
    ],
    waveWeights: {
      sapling: 1.85,
      dog: 1.25,
      ninja: 1.35,
      bear: 1.2,
      general: 1.15,
      turtle: 1.15,
    },
    preferredRushes: [
      "sapling_ambush",
      "dog_pack",
      "bear_cavalry",
      "general_assault",
      "turtle_squadron",
      "kamikaze_swarm",
    ],
    vanguardSquads: [
      {
        timeSec: 95,
        name: "ENCHANTED SAPWOOD COVEN",
        banner: "[!] VANGUARD SQUAD: ENCHANTED SAPWOOD COVEN!",
        bannerColor: "#4ade80",
        units: [
          { kind: "general", count: 1, hpMul: 1.5 },
          { kind: "sapling", count: 6, hpMul: 1.2 },
          { kind: "dog", count: 3 },
        ],
      },
      {
        timeSec: 170,
        name: "TWILIGHT WITCH-GUARD PHALANX",
        banner: "[!] VANGUARD SQUAD: TWILIGHT WITCH-GUARD PHALANX!",
        bannerColor: "#c084fc",
        units: [
          { kind: "turtle", count: 1, hpMul: 1.25 },
          { kind: "sapling", count: 5, hpMul: 1.25 },
          { kind: "ninja", count: 3 },
        ],
      },
    ],
    pressureMul: 1.34,
    spawnRateMul: 1.26,
    xpMul: 1.25,
    terrain: {
      sectorId: "birchwood_hollow",
      sectorName: "HAUNTED BIRCHWOOD HOLLOW",
      seed: 202666,
      spawnX: 1800,
      spawnY: 1020,
      atmosphereTint: 0x115e59,
      atmosphereAlpha: 0.14,
      extraMudCount: 2,
      extraTrenchCount: 0,
      extraSunflowerCount: 10,
      extraCoverCount: 14,
      extraCrateKind: "pilsner_cache",
      extraCrateCount: 4,
    },
  },
  {
    id: 8,
    code: "M8",
    title: "IMPERIAL PETROGRAD",
    shortObjective: "DEFEAT KATEŘINA II. (CARS-BOT 3000)",
    description:
      "Storm the ruined Russian imperial boulevard ringed with sunflowers! Collect sunflower seeds to charge your Resistance Shield, sabotage CARS-BOT 3000's exposed gears for a crippling stun, and ride the Allied Cyber-Tractor slow through her escalating phases!",
    objectiveKind: "catherine",
    objectiveLabel: "CARS-BOT 3000",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION8_CATHERINE_SPAWN_SEC],
    targetNames: ["KATEŘINA II. VELIKÁ (CARS-BOT 3000)"],
    deployBanner: "MISSION 8: RUINED RUSSIAN CITY! COLLECT SUNFLOWER SEEDS & SCRAP CARS-BOT 3000!",
    victoryTitle: "MISSION 8 COMPLETE!",
    victoryNote:
      "Kateřina II. Veliká (CARS-BOT 3000) collapsed in a shower of Fabergé scrap! Ready for the true final boss — Mission 9: TikTok Suburb.",
    threatTier: "TIER VIII",
    tacticalTwist: "MULTI-PHASE BULLET HELL",
    unitRoster: ALL_REGULAR_HOSTILES,
    newlyDeployedUnits: ["PARNÍ KOZÁK", "MATRJOŠKA", "CARS-BOT 3000"],
    openingUnits: [
      { kind: "cossack", count: 3 },
      { kind: "matryoshka", count: 2 },
      { kind: "conscript", count: 3 },
      { kind: "riot", count: 1 },
    ],
    waveWeights: {
      cossack: 1.95,
      matryoshka: 1.85,
      riot: 1.2,
      mtlb: 1.15,
      turtle: 1.15,
      general: 1.1,
    },
    preferredRushes: [
      "cossack_matryoshka_charge",
      "riot_phalanx",
      "turtle_squadron",
      "general_assault",
      "kamikaze_swarm",
      "mtlb_column",
    ],
    vanguardSquads: [
      {
        timeSec: 85,
        name: "IMPERIAL STEAM GUARD",
        banner: "[!] VANGUARD SQUAD: PARNÍ KOZÁCI & MATRJOŠKY!",
        bannerColor: "#f59e0b",
        units: [
          { kind: "general", count: 1, hpMul: 1.55 },
          { kind: "cossack", count: 5, hpMul: 1.2 },
          { kind: "matryoshka", count: 4, hpMul: 1.2 },
        ],
      },
    ],
    pressureMul: 1.38,
    spawnRateMul: 1.28,
    xpMul: 1.35,
    terrain: {
      sectorId: "imperial_city",
      sectorName: "IMPERIAL PETROGRAD RUINS",
      seed: 202677,
      spawnX: 1800,
      spawnY: 1800,
      atmosphereTint: 0x7f1d1d,
      atmosphereAlpha: 0.11,
      extraMudCount: 0,
      extraTrenchCount: 0,
      extraSunflowerCount: 16,
      extraCoverCount: 14,
      extraCrateKind: "pilsner_cache",
      extraCrateCount: 5,
    },
  },
  {
    id: 9,
    code: "M9",
    title: "TIKTOK SUBURB",
    shortObjective: "DEFEAT GENPLK. 'DON' KADYROV",
    description:
      "Storm the abandoned panelák suburb of decorative traffic lights and Rosněfť gas stations! Outlast the garrison to confront Genplk. Ramzan 'Don' Kadyrov: dodge DON! brain-rot waves & selfie flashes, exploit his Remotely Disabled Cybertruck, lure his Prada boots across curbs and mud, and expose him behind the Green-Screen Hologram!",
    objectiveKind: "kadyrov",
    objectiveLabel: "DON KADYROV",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION9_KADYROV_SPAWN_SEC],
    targetNames: ["GENPLK. RAMZAN 'DON' KADYROV · NIČITEL SEMAFORŮ"],
    deployBanner: "MISSION 9: OPUŠTĚNÉ PŘEDMĚSTÍ! PORAŽ GENPLK. RAMZANA 'DON' KADYROVA!",
    victoryTitle: "MISSION 9 COMPLETE!",
    victoryNote:
      "Ramzan 'Don' Kadyrov slipped on his Prada boots outside Rosněfť and his Cybertruck is remotely bricked! Only the Golden Marble Hall remains — brace for Mission 10: Vladimír, Pán Dlouhého Stolu!",
    threatTier: "TIER IX",
    tacticalTwist: "CYBERTRUCK & GREEN-SCREEN",
    unitRoster: ALL_REGULAR_HOSTILES,
    newlyDeployedUnits: ["TIKTOK PRAPOR", "CYBERTRUCK MG", "ROSNĚFŤ HOLOGRAM"],
    openingUnits: [
      { kind: "tiktok", count: 4 },
      { kind: "conscript", count: 3 },
      { kind: "scooter", count: 2 },
      { kind: "riot", count: 1 },
    ],
    waveWeights: {
      tiktok: 2.2,
      scooter: 1.35,
      cart: 1.3,
      riot: 1.25,
      kamikaze: 1.2,
      general: 1.15,
    },
    preferredRushes: [
      "cart_motorcade",
      "riot_phalanx",
      "kamikaze_swarm",
      "general_assault",
      "mtlb_column",
      "cossack_matryoshka_charge",
    ],
    vanguardSquads: [
      {
        timeSec: 85,
        name: "TIKTOK RING-LIGHT BATTALION",
        banner: "[!] VANGUARD SQUAD: TIKTOK PRAPOR & SELFIE KOMANDO!",
        bannerColor: "#38bdf8",
        units: [
          { kind: "general", count: 1, hpMul: 1.55 },
          { kind: "tiktok", count: 7, hpMul: 1.3 },
          { kind: "riot", count: 3 },
        ],
      },
    ],
    pressureMul: 1.44,
    spawnRateMul: 1.32,
    xpMul: 1.5,
    terrain: {
      sectorId: "tiktok_suburb",
      sectorName: "OPUŠTĚNÉ PŘEDMĚSTÍ · SEMAFORY & ROSNĚFŤ",
      seed: 202688,
      spawnX: 1800,
      spawnY: 1800,
      atmosphereTint: 0x334155,
      atmosphereAlpha: 0.1,
      extraMudCount: 6,
      extraTrenchCount: 0,
      extraSunflowerCount: 8,
      extraCoverCount: 16,
      extraCrateKind: "washer_cache",
      extraCrateCount: 4,
    },
  },
  {
    id: 10,
    code: "M10",
    title: "TALK SHOW DIPLOMACY",
    shortObjective: "CRASH THE SUMMIT & LIVE INTERVIEW",
    description:
      "Storm the Kremlin Media Tower from the top-floor Penthouse down! Intercept Macron's Marathon Hotline with a Washing Machine Decoy for WHIRLPOOL SUMMIT! or cut the line with Article 5 Ambush, survive collapsing floors through the Rurik history interview and Moscow supermarket aisles, and dodge FSO Bodyguards!",
    objectiveKind: "historian_vlad",
    objectiveLabel: "HISTORIAN VLAD",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION10_HISTORIAN_SPAWN_SEC],
    targetNames: ['BODY DOUBLE #8 ("HISTORIAN VLAD")'],
    deployBanner: "MISSION 10: KREMLIN MEDIA TOWER! CRASH THE MARATHON CALL & LIVE INTERVIEW!",
    victoryTitle: "BROADCAST OFF THE AIR!",
    victoryNote:
      "Historian Vlad fled behind the curtain! Ready for Mission 11: Lord of the Long Table.",
    threatTier: "TIER X",
    tacticalTwist: "COLLAPSING TOWER & MARATHON CALL",
    unitRoster: ALL_REGULAR_HOSTILES,
    newlyDeployedUnits: ["FSO BODYGUARD", "MARATHON HOTLINE", "COLLAPSING FLOORS"],
    openingUnits: [
      { kind: "bodyguard", count: 2 },
      { kind: "tiktok", count: 3 },
      { kind: "riot", count: 3 },
      { kind: "conscript", count: 4 },
    ],
    waveWeights: {
      bodyguard: 1.45,
      tiktok: 1.35,
      riot: 1.3,
      cossack: 1.25,
      matryoshka: 1.2,
      mtlb: 1.2,
      general: 1.2,
      ninja: 1.15,
    },
    preferredRushes: [
      "bodyguard_detail",
      "general_assault",
      "riot_phalanx",
      "cossack_matryoshka_charge",
      "mtlb_column",
    ],
    vanguardSquads: [
      {
        timeSec: 65,
        name: "VIP PRESS ESCORT",
        banner: "[!] VANGUARD SQUAD: FSO BODYGUARD & PRESS ESCORT!",
        bannerColor: "#38bdf8",
        units: [
          { kind: "bodyguard", count: 3, hpMul: 1.35 },
          { kind: "tiktok", count: 4 },
          { kind: "riot", count: 3 },
        ],
      },
      {
        timeSec: 125,
        name: "ARCHIVE SECURITY DETAIL",
        banner: "[!] VANGUARD SQUAD: IMPERIAL ARCHIVE SECURITY DETAIL!",
        bannerColor: "#f59e0b",
        units: [
          { kind: "bodyguard", count: 4, hpMul: 1.4 },
          { kind: "general", count: 1, hpMul: 1.5 },
          { kind: "ninja", count: 3 },
        ],
      },
    ],
    pressureMul: 1.46,
    spawnRateMul: 1.32,
    xpMul: 1.52,
    terrain: {
      sectorId: "media_tower",
      sectorName: "KREMLIN MEDIA TOWER · PENTHOUSE",
      seed: 202700,
      spawnX: 1800,
      spawnY: 1920,
      atmosphereTint: 0x1e293b,
      atmosphereAlpha: 0.12,
      extraMudCount: 0,
      extraTrenchCount: 0,
      extraSunflowerCount: 8,
      extraCoverCount: 14,
      extraCrateKind: "washer_cache",
      extraCrateCount: 4,
    },
  },
  {
    id: 11,
    code: "M11",
    title: "PÁN DLOUHÉHO STOLU",
    shortObjective: "DEFEAT VLADIMÍR IN THE GOLDEN HALL",
    description:
      "Breach the Kremlin's Golden Marble Hall for the true multi-phase final showdown! Orbit Vladimír's rotating Endless Table, shatter his orbiting Washing Machine shields, and laugh off shifting Red Lines & FAKE bubbles. Survive the looping Special Operation countdown and bait Mecha-Bear into the friendly Blue-Yellow Tractor for a heavy stun! Resist Open Windows and hunt down the real panicking Vladimír hiding among his decoy body doubles!",
    objectiveKind: "vladimir",
    objectiveLabel: "VLADIMÍR",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION11_VLADIMIR_SPAWN_SEC],
    targetNames: ["VLADIMÍR, PÁN DLOUHÉHO STOLU"],
    deployBanner: "MISSION 11: ZLATÝ MRAMOROVÝ SÁL! FINÁLNÍ BOSS VLADIMÍR, PÁN DLOUHÉHO STOLU!",
    victoryTitle: "GRAND CAMPAIGN VICTORY!",
    victoryNote:
      "Úspěšný přesun na výhodnější pozice! Vladimír rocketed straight through the Kremlin roof and dropped a Golden Chest containing the Red Button (No Batteries) — ALL LIBERATION SECTORS ARE FREE!",
    threatTier: "FINAL TIER XI",
    tacticalTwist: "MULTI-PHASE GOLDEN HALL FINALE",
    unitRoster: ALL_REGULAR_HOSTILES,
    newlyDeployedUnits: ["DLOUHÝ STŮL", "MECHA-MEDVĚD", "DVOJNÍCI & OKNA"],
    openingUnits: [
      { kind: "riot", count: 3 },
      { kind: "conscript", count: 4 },
      { kind: "cossack", count: 2 },
      { kind: "bear", count: 1 },
      { kind: "mtlb", count: 1 },
    ],
    waveWeights: {
      riot: 1.45,
      bear: 1.4,
      cossack: 1.35,
      matryoshka: 1.3,
      mtlb: 1.25,
      turtle: 1.25,
      general: 1.25,
      ninja: 1.2,
    },
    preferredRushes: [
      "general_assault",
      "turtle_squadron",
      "bear_cavalry",
      "riot_phalanx",
      "cossack_matryoshka_charge",
      "mtlb_column",
    ],
    vanguardSquads: [
      {
        timeSec: 65,
        name: "KREMLIN PRAETORIAN GUARD",
        banner: "[!] VANGUARD SQUAD: KREMLIN GOLDEN HALL PRAETORIAN GUARD!",
        bannerColor: "#ffd60a",
        units: [
          { kind: "general", count: 1, hpMul: 1.6 },
          { kind: "riot", count: 4, hpMul: 1.25 },
          { kind: "bear", count: 3 },
        ],
      },
      {
        timeSec: 125,
        name: "BUNKER DOUBLE ESCORT",
        banner: "[!] VANGUARD SQUAD: BUNKER DOUBLE ARMORED ESCORT!",
        bannerColor: "#f59e0b",
        units: [
          { kind: "turtle", count: 2, hpMul: 1.2 },
          { kind: "cossack", count: 4 },
          { kind: "ninja", count: 3 },
        ],
      },
    ],
    pressureMul: 1.52,
    spawnRateMul: 1.36,
    xpMul: 1.6,
    terrain: {
      sectorId: "golden_hall",
      sectorName: "ZLATÝ MRAMOROVÝ SÁL · KREML",
      seed: 202610,
      spawnX: 1800,
      spawnY: 1990,
      atmosphereTint: 0xd97706,
      atmosphereAlpha: 0.08,
      extraMudCount: 0,
      extraTrenchCount: 0,
      extraSunflowerCount: 10,
      extraCoverCount: 12,
      extraCrateKind: "pilsner_cache",
      extraCrateCount: 5,
    },
  },
  {
    id: 12,
    code: "M12",
    title: "UNDER SIEGE: BUNKER FINALE",
    shortObjective: "DEFEAT GRANDMASTER STEVEN SEAGAL",
    description:
      "Infiltrate the deep Ural Presidential Bunker solo where the real Putin cowers behind reinforced observation glass! Dodge agile North Korean Kunoichi flankers and confront his final protector: Grandmaster Steven Seagal in his rolling executive chair. Bait his Chair-Fu Glide Charge into a Washing Machine Decoy for BULLSHIDO SELF-THROW, and detonate Article 5 Ambush to interrupt his Carrot Crunch, clear bunker security lasers, and shatter his Russian Passport shields!",
    objectiveKind: "seagal",
    objectiveLabel: "SEAGAL",
    targetCount: 1,
    spawnIntervalSec: null,
    spawnTimesSec: [MISSION12_SEAGAL_SPAWN_SEC],
    targetNames: ["GRANDMASTER STEVEN SEAGAL"],
    deployBanner:
      "MISSION 12: URAL PRESIDENTIAL BUNKER! REAL FINAL BOSS GRANDMASTER STEVEN SEAGAL!",
    victoryTitle: "TRUE CAMPAIGN VICTORY!",
    victoryNote:
      "Grandmaster Steven Seagal's back finally gave out and Putin panicked into Tactical Bathroom Redeployment! Pavel claimed Seagal's Signed Russian Passport & Half-Eaten Carrot — THE BUNKER HAS FALLEN!",
    threatTier: "TRUE FINALE XII",
    tacticalTwist: "CHAIR-FU BUNKER SHOWDOWN",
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
      "turtle",
      "sapling",
      "cossack",
      "matryoshka",
      "bodyguard",
      "kunoichi",
    ],
    newlyDeployedUnits: ["NK KUNOICHI", "BUNKER LASERS", "GRANDMASTER SEAGAL"],
    openingUnits: [
      { kind: "kunoichi", count: 3 },
      { kind: "bodyguard", count: 2 },
      { kind: "riot", count: 3 },
      { kind: "conscript", count: 4 },
    ],
    waveWeights: {
      kunoichi: 2.2,
      bodyguard: 1.7,
      ninja: 1.35,
      riot: 1.25,
      general: 1.2,
      cossack: 1.15,
      matryoshka: 1.1,
    },
    preferredRushes: [
      "kunoichi_ambush",
      "bodyguard_detail",
      "general_assault",
      "cossack_matryoshka_charge",
      "riot_phalanx",
    ],
    vanguardSquads: [
      {
        timeSec: 70,
        name: "BUNKER KUNOICHI DETAIL",
        banner: "[!] VANGUARD SQUAD: NORTH KOREAN KUNOICHI DETAIL!",
        bannerColor: "#f43f5e",
        units: [
          { kind: "kunoichi", count: 5, hpMul: 1.15 },
          { kind: "ninja", count: 3 },
          { kind: "bodyguard", count: 2 },
        ],
      },
      {
        timeSec: 130,
        name: "VAULT FSO PRAETORIANS",
        banner: "[!] VANGUARD SQUAD: BUNKER VAULT FSO PRAETORIANS!",
        bannerColor: "#f59e0b",
        units: [
          { kind: "general", count: 1, hpMul: 1.75 },
          { kind: "bodyguard", count: 4, hpMul: 1.2 },
          { kind: "kunoichi", count: 4, hpMul: 1.15 },
          { kind: "riot", count: 4 },
        ],
      },
    ],
    pressureMul: 1.62,
    spawnRateMul: 1.4,
    xpMul: 1.7,
    terrain: {
      sectorId: "ural_bunker",
      sectorName: "URAL PRESIDENTIAL BUNKER",
      seed: 202612,
      spawnX: 1800,
      spawnY: 2080,
      atmosphereTint: 0xef4444,
      atmosphereAlpha: 0.07,
      extraMudCount: 0,
      extraTrenchCount: 0,
      extraSunflowerCount: 8,
      extraCoverCount: 14,
      extraCrateKind: "pilsner_cache",
      extraCrateCount: 6,
    },
  },
];

// Pre-allocated base wave weights indexed by ALL_REGULAR_HOSTILES order:
// [conscript, tiktok, scooter, cart, bukhanka, riot, dog, ninja, kamikaze, bear, general, mtlb, turtle, sapling, cossack, matryoshka, bodyguard, kunoichi]
const WAVE_WEIGHTS_0_25: readonly number[] = [
  0.46, 0.21, 0.15, 0.1, 0.06, 0.04, 0.05, 0.03, 0.05, 0.04, 0.0, 0.04, 0.04, 0.22, 0.22, 0.18,
  0.16, 0.2,
];
const WAVE_WEIGHTS_25_60: readonly number[] = [
  0.24, 0.1, 0.16, 0.12, 0.14, 0.08, 0.07, 0.06, 0.06, 0.07, 0.04, 0.05, 0.04, 0.18, 0.2, 0.17,
  0.16, 0.22,
];
const WAVE_WEIGHTS_60_120: readonly number[] = [
  0.17, 0.04, 0.12, 0.05, 0.14, 0.11, 0.08, 0.08, 0.1, 0.09, 0.07, 0.12, 0.06, 0.16, 0.18, 0.16,
  0.16, 0.2,
];
const WAVE_WEIGHTS_120_180: readonly number[] = [
  0.08, 0.02, 0.11, 0.04, 0.15, 0.13, 0.07, 0.08, 0.12, 0.1, 0.08, 0.15, 0.16, 0.15, 0.17, 0.16,
  0.16, 0.18,
];
const WAVE_WEIGHTS_180_PLUS: readonly number[] = [
  0.06, 0.02, 0.09, 0.08, 0.13, 0.1, 0.06, 0.08, 0.12, 0.1, 0.08, 0.14, 0.16, 0.15, 0.16, 0.15,
  0.16, 0.18,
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
  sapling: 13,
  cossack: 14,
  matryoshka: 15,
  bodyguard: 16,
  kunoichi: 17,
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
  sapling_ambush: ["sapling"],
  cossack_matryoshka_charge: ["cossack", "matryoshka"],
  bodyguard_detail: ["bodyguard", "tiktok"],
  kunoichi_ambush: ["kunoichi"],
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
  "sapling_ambush",
  "cossack_matryoshka_charge",
  "bodyguard_detail",
  "kunoichi_ambush",
];

export const ENDLESS_BOSS_ROTATION: readonly EndlessBossKind[] = [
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
];

export function localizeMissionDef(mission: MissionDef, locale: Locale = getLocale()): MissionDef {
  const copy = pick(MISSION_COPY[mission.id], locale);
  return {
    ...mission,
    title: copy.title,
    shortObjective: copy.shortObjective,
    description: copy.description,
    objectiveLabel: copy.objectiveLabel,
    targetNames: copy.targetNames,
    deployBanner: copy.deployBanner,
    victoryTitle: copy.victoryTitle,
    victoryNote: copy.victoryNote,
    threatTier: copy.threatTier,
    tacticalTwist: copy.tacticalTwist,
    newlyDeployedUnits: copy.newlyDeployedUnits,
    vanguardSquads: mission.vanguardSquads.map((sq, idx) => {
      const sqCopy = copy.vanguardSquads[idx];
      return sqCopy ? { ...sq, name: sqCopy.name, banner: sqCopy.banner } : sq;
    }),
    terrain: {
      ...mission.terrain,
      sectorName: copy.sectorName,
    },
  };
}

export function getMissionDef(
  id: number | undefined | null,
  locale: Locale = getLocale(),
): MissionDef {
  const raw = MISSIONS.find((m) => m.id === id) ?? MISSIONS[0]!;
  return localizeMissionDef(raw, locale);
}

export function getAllowedHostiles(
  mission: MissionDef,
  endlessMode: boolean,
  unlockedHostiles?: readonly RegularHostileKind[],
): readonly RegularHostileKind[] {
  if (!endlessMode) return mission.unitRoster;
  return unlockedHostiles && unlockedHostiles.length > 0 ? unlockedHostiles : ALL_REGULAR_HOSTILES;
}

export function isHostileAllowed(
  mission: MissionDef,
  kind: RegularHostileKind,
  endlessMode: boolean,
  unlockedHostiles?: readonly RegularHostileKind[],
): boolean {
  if (endlessMode) {
    return unlockedHostiles && unlockedHostiles.length > 0 ? unlockedHostiles.includes(kind) : true;
  }
  return mission.unitRoster.includes(kind);
}

/**
 * Zero-allocation weighted hostile picker restricted to the mission's Unit Roster
 * (or unlocked regular hostiles when Endless Patrol is active).
 */
export function rollHostileKind(
  mission: MissionDef,
  timeSurvived: number,
  endlessMode: boolean,
  rng: () => number = Math.random,
  unlockedHostiles?: readonly RegularHostileKind[],
): RegularHostileKind {
  const allowed = getAllowedHostiles(mission, endlessMode, unlockedHostiles);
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
  unlockedHostiles?: readonly RegularHostileKind[],
): boolean {
  if (rush === "dog_pack" && timeSurvived < 15) return false;
  if (rush === "turtle_squadron" && timeSurvived < 60 && !endlessMode) return false;
  const reqs = SQUAD_RUSH_REQUIREMENTS[rush];
  for (let i = 0; i < reqs.length; i++) {
    if (!isHostileAllowed(mission, reqs[i]!, endlessMode, unlockedHostiles)) {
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
  unlockedHostiles?: readonly RegularHostileKind[],
): SquadRushKind {
  const pool = endlessMode ? ALL_RUSHES : mission.preferredRushes;
  let eligibleCount = 0;
  for (let i = 0; i < pool.length; i++) {
    if (isRushEligible(pool[i]!, mission, timeSurvived, endlessMode, unlockedHostiles)) {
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
    if (isRushEligible(rush, mission, timeSurvived, endlessMode, unlockedHostiles)) {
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
  locale: Locale = getLocale(),
): MissionHudCue {
  if (endlessMode) {
    return {
      countdown: Math.max(0, endlessNextBossTime - timeSurvived),
      label: pick(HUD_CUE_LABELS.nextBoss, locale),
    };
  }
  const countdown = getNextMissionCountdown(mission, spawnedCount, timeSurvived, false, 0);
  if (countdown === null) {
    return { countdown: null, label: pick(HUD_CUE_LABELS.finalTargetOut, locale) };
  }
  const label = pick(HUD_OBJECTIVE_CUE_LABELS[mission.objectiveKind], locale);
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
  return Math.round((900 + idx * 210) * 8.8 * safePressure);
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
 * Putin Body Double #7 in the Giant Inflatable Tsar-Tank is exclusive to Mission 4 ("Tsar-Tank Apocalypse").
 */
export function canSpawnBalloonTank(missionId: MissionId): boolean {
  return getMissionDef(missionId).objectiveKind === "balloon_tank";
}

/**
 * Wolf General Volokov & his Katyusha rocket truck ("Ну, погоди!") is exclusive to Mission 5.
 */
export function canSpawnVolokov(missionId: MissionId): boolean {
  return getMissionDef(missionId).objectiveKind === "volokov";
}

/**
 * The colossal Putin Battle Robot Mech is exclusive to Mission 6 ("Iron Kremlin") during campaign missions.
 */
export function canSpawnPutinMech(missionId: MissionId): boolean {
  return getMissionDef(missionId).objectiveKind === "mech";
}

/**
 * Z-tattooed Baba Yaga (Flying Mortar -> Izbushka MK-Z) is exclusive to Mission 7 ("Baba Yaga's Labyrinth").
 */
export function canSpawnBabaYaga(missionId: MissionId): boolean {
  return getMissionDef(missionId).objectiveKind === "babayaga";
}

/**
 * Kateřina II. Veliká (CARS-BOT 3000) is exclusive to Mission 8 ("Imperial Petrograd").
 */
export function canSpawnCatherine(missionId: MissionId): boolean {
  return getMissionDef(missionId).objectiveKind === "catherine";
}

/**
 * Generálplukovník Ramzan „Don“ Kadyrov, Ničitel semaforů is exclusive to Mission 9 ("TikTok Suburb").
 */
export function canSpawnKadyrov(missionId: MissionId): boolean {
  return getMissionDef(missionId).objectiveKind === "kadyrov";
}

/**
 * Putin Body Double #8 ("Historian Vlad") is exclusive to Mission 10 ("Talk Show Diplomacy", Kremlin Media Tower).
 */
export function canSpawnHistorianVlad(missionId: MissionId): boolean {
  return getMissionDef(missionId).objectiveKind === "historian_vlad";
}

/**
 * Vladimír, Pán Dlouhého Stolu is exclusive to Mission 11 ("Pán Dlouhého Stolu", Golden Marble Hall).
 */
export function canSpawnVladimir(missionId: MissionId): boolean {
  return getMissionDef(missionId).objectiveKind === "vladimir";
}

/**
 * Grandmaster Steven Seagal is exclusive to Mission 12 ("Under Siege: Bunker Finale", Ural Presidential Bunker).
 */
export function canSpawnSeagal(missionId: MissionId): boolean {
  return getMissionDef(missionId).objectiveKind === "seagal";
}

export function isMissionComplete(mission: MissionDef, defeatedCount: number): boolean {
  return defeatedCount >= mission.targetCount;
}

/**
 * Act II (Missions 5-11) stays completely hidden before the player clears Mission 4 (Tsar-Tank Apocalypse),
 * making M1-M4 look like the entire campaign until M4's plot-twist reveal.
 */
export function areHiddenMissionsUnlocked(
  completedMissions: readonly number[] | undefined | null,
): boolean {
  if (!completedMissions || completedMissions.length === 0) return false;
  for (const id of completedMissions) {
    if (
      typeof id === "number" &&
      Number.isInteger(id) &&
      id >= ACT_ONE_MISSION_COUNT &&
      id <= MISSIONS.length
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Mission 12 (Under Siege: Bunker Finale) stays hidden until Mission 11 is cleared,
 * triggering a second plot-twist reveal tracing Vladimír's rocket telemetry to the Ural Bunker.
 */
export function isBunkerFinaleUnlocked(
  completedMissions: readonly number[] | undefined | null,
): boolean {
  if (!completedMissions || completedMissions.length === 0) return false;
  for (const id of completedMissions) {
    if (
      typeof id === "number" &&
      Number.isInteger(id) &&
      id >= ACT_TWO_PUBLIC_MISSION_COUNT &&
      id <= MISSIONS.length
    ) {
      return true;
    }
  }
  return false;
}

export function getVisibleMissions(
  completedMissions: readonly number[] | undefined | null,
  locale: Locale = getLocale(),
): readonly MissionDef[] {
  const list = !areHiddenMissionsUnlocked(completedMissions)
    ? MISSIONS.slice(0, ACT_ONE_MISSION_COUNT)
    : !isBunkerFinaleUnlocked(completedMissions)
      ? MISSIONS.slice(0, ACT_TWO_PUBLIC_MISSION_COUNT)
      : MISSIONS;
  return list.map((m) => localizeMissionDef(m, locale));
}

export function getVisibleCampaignSummary(
  completedMissions: readonly number[] | undefined | null,
): {
  visibleCompleted: number;
  visibleTotal: number;
  hiddenUnlocked: boolean;
  bunkerUnlocked: boolean;
  campaignCleared: boolean;
} {
  const hiddenUnlocked = areHiddenMissionsUnlocked(completedMissions);
  if (!hiddenUnlocked) {
    let actOneCleared = 0;
    if (completedMissions) {
      const seen = new Set<number>();
      for (const id of completedMissions) {
        if (typeof id === "number" && id >= 1 && id < ACT_ONE_MISSION_COUNT && !seen.has(id)) {
          seen.add(id);
          actOneCleared += 1;
        }
      }
    }
    return {
      visibleCompleted: actOneCleared,
      visibleTotal: ACT_ONE_MISSION_COUNT,
      hiddenUnlocked: false,
      bunkerUnlocked: false,
      campaignCleared: false,
    };
  }
  const bunkerUnlocked = isBunkerFinaleUnlocked(completedMissions);
  const completedCount = getCompletedMissionCount(completedMissions);
  if (!bunkerUnlocked) {
    return {
      visibleCompleted: completedCount,
      visibleTotal: ACT_TWO_PUBLIC_MISSION_COUNT,
      hiddenUnlocked: true,
      bunkerUnlocked: false,
      campaignCleared: false,
    };
  }
  return {
    visibleCompleted: completedCount,
    visibleTotal: MISSIONS.length,
    hiddenUnlocked: true,
    bunkerUnlocked: true,
    campaignCleared: completedCount >= MISSIONS.length,
  };
}

export function clampVisibleMissionId(
  rawId: number | undefined | null,
  completedMissions: readonly number[] | undefined | null,
): MissionId {
  const maxAllowed = !areHiddenMissionsUnlocked(completedMissions)
    ? ACT_ONE_MISSION_COUNT
    : !isBunkerFinaleUnlocked(completedMissions)
      ? ACT_TWO_PUBLIC_MISSION_COUNT
      : MISSIONS.length;
  if (typeof rawId !== "number" || !Number.isInteger(rawId)) return 1;
  return Math.max(1, Math.min(maxAllowed, rawId)) as MissionId;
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

/**
 * Computes the highest sequentially unlocked MissionId purely from `completedMissions`:
 * - Act I (`M1`–`M4`) unlocks one mission at a time (`1` -> `2` -> `3` -> `4`).
 * - Once `M4` is cleared, Act II (`M5`–`M10`) also unlocks sequentially (`5` -> ... -> `10`).
 */
export function computeUnlockedMission(
  completedMissions: readonly number[] | undefined | null,
): number {
  if (!completedMissions || completedMissions.length === 0) {
    return 1;
  }
  if (areHiddenMissionsUnlocked(completedMissions)) {
    let maxCompleted = ACT_ONE_MISSION_COUNT;
    for (const id of completedMissions) {
      if (
        typeof id === "number" &&
        Number.isInteger(id) &&
        id > maxCompleted &&
        id <= MISSIONS.length
      ) {
        maxCompleted = id;
      }
    }
    return Math.min(MISSIONS.length, maxCompleted + 1);
  }
  let maxActOne = 0;
  for (const id of completedMissions) {
    if (typeof id === "number" && Number.isInteger(id) && id >= 1 && id < ACT_ONE_MISSION_COUNT) {
      if (id > maxActOne) maxActOne = id;
    }
  }
  return Math.min(ACT_ONE_MISSION_COUNT, maxActOne + 1);
}

export function computeUnlockedMissionAfterRun(
  _currentUnlocked: number,
  missionId: MissionId,
  victory: boolean,
  completedMissions: readonly number[] = [],
): number {
  if (!victory) {
    return computeUnlockedMission(completedMissions);
  }
  if (completedMissions.includes(missionId)) {
    return computeUnlockedMission(completedMissions);
  }
  return computeUnlockedMission([...completedMissions, missionId]);
}

/**
 * Selects the best default campaign mission on menu load: prefers the earliest unlocked
 * mission that has not been completed yet, or the highest visible mission if all are cleared.
 */
export function resolveDefaultSelectedMission(
  unlockedMission: number,
  completedMissions: readonly number[] = [],
): MissionId {
  const maxVisible = !areHiddenMissionsUnlocked(completedMissions)
    ? ACT_ONE_MISSION_COUNT
    : !isBunkerFinaleUnlocked(completedMissions)
      ? ACT_TWO_PUBLIC_MISSION_COUNT
      : MISSIONS.length;
  const safeUnlocked = Math.max(1, Math.min(maxVisible, Math.floor(unlockedMission || maxVisible)));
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
