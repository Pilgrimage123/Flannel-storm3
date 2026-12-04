import type * as Phaser from "phaser";
import type { MechAttackKind, MechPhase } from "./mechBoss";
import type { MissionId } from "./missions";
import type { VolokovAttackKind, VolokovPhase, VolokovStage } from "./volokovBoss";

export type WeaponId = "bren" | "artillery" | "drone" | "moto" | "mlrs";
export type PassiveId = "lumberjack" | "pilsner" | "nafo";
export type UpgradeId = WeaponId | PassiveId;

export type UpgradeRarity = "tactical" | "elite" | "legendary";

export type UpgradeOffer = {
  id: UpgradeId;
  kind: "weapon" | "passive";
  name: string;
  blurb: string;
  detail: string;
  rank: number;
  maxRank: number;
  rarity?: UpgradeRarity;
  covert?: boolean;
  stealth?: string;
};

export type BossInfo = {
  name: string;
  kind: "boss" | "prigozhin" | "general" | "mech" | "volokov";
  hp: number;
  maxHp: number;
  isFinale: boolean;
  extraCount?: number;
  staggered?: boolean;
  stage?: VolokovStage;
};

export type Stats = {
  hp: number;
  maxHp: number;
  xp: number;
  xpNeed: number;
  level: number;
  kills: number;
  time: number;
  battery: number;
  maxBattery: number;
  stealth: boolean;
  stealthCd: number;
  stealthMaxCd: number;
  overcharge: number;
  multiplier: number;
  wave: number;
  nextBoss: number | null;
  nextBossLabel?: string;
  activeBoss?: BossInfo | null;
  missionId: MissionId;
  missionTitle: string;
  missionObjectiveLabel: string;
  missionProgress: number;
  missionTarget: number;
  missionSpawned: number;
  endless?: boolean;
  ambush: number;
  weapons: WeaponId[];
  weaponRanks: Partial<Record<WeaponId, number>>;
  passiveRanks: Record<PassiveId, number>;
  combo: number;
  maxCombo: number;
  beerRage: number;
  rerolls: number;
  panickedCount?: number;
  inSunflower?: boolean;
  sunflowerCount?: number;
  liberatedFlags?: number;
  totalFlags?: number;
  inRallyAura?: boolean;
  capturingFlagName?: string | null;
  capturingFlagPct?: number;
  /** Normalized [0..1] blinding cigarette smoke intensity from General Volokov */
  smokeBlind?: number;
};

export type RunResult = {
  time: number;
  kills: number;
  killsDelta?: number;
  endlessContinuation?: boolean;
  level: number;
  wave: number;
  maxCombo: number;
  rankTitle: string;
  victory?: boolean;
  missionId?: MissionId;
  missionTitle?: string;
  missionObjectiveLabel?: string;
  missionProgress?: number;
  missionTarget?: number;
};

export type SaveData = {
  version: 2;
  bestTime: number;
  totalKills: number;
  bestLevel: number;
  bestWave: number;
  bestCombo: number;
  runs: number;
  muted: boolean;
  shake: boolean;
  unlockedMission?: number;
  completedMissions?: number[];
};

export type Kind =
  | "conscript"
  | "tiktok"
  | "cart"
  | "turtle"
  | "bukhanka"
  | "mtlb"
  | "scooter"
  | "boss"
  | "riot"
  | "kamikaze"
  | "dog"
  | "ninja"
  | "bear"
  | "general"
  | "prigozhin"
  | "mech"
  | "volokov";

export type EData = {
  kind: Kind;
  hp: number;
  max: number;
  speed: number;
  touch: number;
  id: number;
  axis: "h" | "v";
  face: number;
  shoot: number;
  vx: number;
  vy: number;
  aim: number;
  hitCd: number;
  slamCd?: number;
  slamWindup?: number;
  slamTargetX?: number;
  slamTargetY?: number;
  rocketCd?: number;
  rocketWindup?: number;
  rocketTargetX?: number;
  rocketTargetY?: number;
  vulcanCd?: number;
  vulcanWindup?: number;
  vulcanBurstLeft?: number;
  vulcanShotCd?: number;
  vulcanAim?: number;
  mechPhase?: MechPhase;
  mechAttackCd?: number;
  mechAttackIdx?: number;
  mechLastAttack?: MechAttackKind;
  mechActiveAttack?: MechAttackKind | null;
  nukeWindup?: number;
  nukeWindupMax?: number;
  tableSlamWindup?: number;
  tableSlamWindupMax?: number;
  tableSlamX?: number;
  tableSlamY?: number;
  novaWindup?: number;
  novaWindupMax?: number;
  volokovPhase?: VolokovPhase;
  volokovStage?: VolokovStage;
  volokovAttackCd?: number;
  volokovAttackIdx?: number;
  volokovLastAttack?: VolokovAttackKind;
  volokovActiveAttack?: VolokovAttackKind | null;
  volokovWindup?: number;
  volokovWindupMax?: number;
  volokovDashLeft?: number;
  volokovDashShotCd?: number;
  volokovDashVx?: number;
  volokovDashVy?: number;
  volokovDashAng?: number;
  volokovTubeAim?: number;
  volokovStaggerT?: number;
  volokovStaggerCd?: number;
  summonCd?: number;
  phraseCd?: number;
  enraged?: boolean;
  panicT?: number;
  panicSourceX?: number;
  panicSourceY?: number;
  panicStampedeCd?: number;
  panicLootDropped?: boolean;
  cmdBoosted?: boolean;
  cmdShoutCd?: number;
  rallyFxCd?: number;
  rallyFloaterCount?: number;
  rallyPulseT?: number;
  missionTarget?: boolean;
  missionTargetName?: string;
  missionTargetIdx?: number;
  ninjaDashCd?: number;
  ninjaDashT?: number;
  ninjaDashVx?: number;
  ninjaDashVy?: number;
  ninjaVanishT?: number;
};

export type BData = {
  dmg: number;
  life: number;
  pierce: number;
  homing: boolean;
  speed: number;
  vx: number;
  vy: number;
  friendly: boolean;
  hit: number[];
  aoe: number;
  tick: number;
  bypassRiotShield?: boolean;
  covertCrit?: boolean;
  stealthPiercing?: boolean;
};

export type WState = { id: WeaponId; level: number; timer: number };

export type Shell = {
  sprite: Phaser.GameObjects.Sprite;
  life: number;
  x: number;
  y: number;
  r: number;
  dmg: number;
};

export type Flame = {
  sprite: Phaser.GameObjects.Sprite;
  life: number;
  x: number;
  y: number;
  r: number;
  dps: number;
  tick: number;
};
