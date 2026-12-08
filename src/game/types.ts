import type * as Phaser from "phaser";
import type { BabaYagaAttackKind, BabaYagaPhase, BabaYagaStage } from "./babaYagaBoss";
import type { BalloonTankAttackKind, BalloonTankStage } from "./balloonTankBoss";
import type {
  GeneralAttackKind,
  GeneralStaggerKind,
  GeneralTargetIndex,
  PrigozhinAttackKind,
  PrigozhinPhase,
  S400StaggerKind,
  S400VariantIndex,
} from "./campaignBosses";
import type { CatherineAttackKind, CatherinePhase } from "./catherineBoss";
import type { KadyrovAttackKind, KadyrovPhase } from "./kadyrovBoss";
import type { MechAttackKind, MechPhase, MechStaggerKind } from "./mechBoss";
import type { Locale } from "./i18n/types";
import type { MissionId } from "./missions";
import type { VanityProfile } from "./vanityProgression";
import type { HistorianAttackKind, HistorianFloor } from "./historianBoss";
import type { VladimirAttackKind, VladimirPhase } from "./vladimirBoss";
import type { SeagalAttackKind, SeagalPhase } from "./seagalBoss";
import type { GhostStrikePhase } from "./ghostOfKyiv";
import type { VolokovAttackKind, VolokovPhase, VolokovStage } from "./volokovBoss";

export type WeaponId =
  | "bren"
  | "artillery"
  | "drone"
  | "moto"
  | "mlrs"
  | "knife"
  | "spy"
  | "flagpole"
  | "cz75"
  | "viktor"
  | "lasereyes"
  | "vortex"
  | "kegs";
export type PassiveId =
  | "lumberjack"
  | "pilsner"
  | "nafo"
  | "ghost"
  | "optics"
  | "logistics"
  | "vera"
  | "sunflower"
  | "sandals";
export type OverflowUpgradeId = "vet_rations" | "vet_munitions" | "vet_loader" | "vet_vest";
export type UpgradeId = WeaponId | PassiveId | OverflowUpgradeId;

export type UpgradeRarity = "tactical" | "elite" | "legendary";

export type UpgradeOffer = {
  id: UpgradeId;
  kind: "weapon" | "passive" | "overflow";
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
  kind:
    | "boss"
    | "prigozhin"
    | "general"
    | "mech"
    | "volokov"
    | "babayaga"
    | "catherine"
    | "kadyrov"
    | "balloon_tank"
    | "historian_vlad"
    | "vladimir"
    | "seagal";
  hp: number;
  maxHp: number;
  isFinale: boolean;
  extraCount?: number;
  staggered?: boolean;
  staggerLabel?: string;
  targetIdx?: number;
  prigozhinPhase?: PrigozhinPhase;
  mechPhase?: MechPhase;
  s400BlowersActive?: number;
  stage?: VolokovStage;
  babaStage?: BabaYagaStage;
  catherinePhase?: CatherinePhase;
  catherinePhaseLabel?: string;
  catherineGearsExposed?: boolean;
  catherineTractorSlowed?: boolean;
  kadyrovPhase?: KadyrovPhase;
  kadyrovPhaseLabel?: string;
  kadyrovEgoShield?: number;
  kadyrovBonusMedals?: number;
  kadyrovCybertruckActive?: boolean;
  kadyrovCybertruckTrapped?: boolean;
  kadyrovPradaSlip?: boolean;
  kadyrovStrategicRetreat?: boolean;
  kadyrovHologramActive?: boolean;
  balloonTankStage?: BalloonTankStage;
  balloonTankCrest?: string;
  balloonTankPhaseLabel?: string;
  balloonTankHitsTaken?: number;
  balloonTankSurrendering?: boolean;
  vladimirPhase?: VladimirPhase;
  vladimirPhaseLabel?: string;
  vladimirWashersActive?: number;
  vladimirThreeDayLabel?: string;
  vladimirThreeDayPct?: number;
  vladimirTractorIncoming?: boolean;
  vladimirClonesAlive?: number;
  vladimirEscaping?: boolean;
  historianFloor?: HistorianFloor;
  historianFloorLabel?: string;
  historianHotlineActive?: boolean;
  historianCallDurationSec?: number;
  historianWhirlpoolActive?: boolean;
  historianSpotlightActive?: boolean;
  historianCollapsing?: boolean;
  seagalPhase?: SeagalPhase;
  seagalPhaseLabel?: string;
  seagalStanding?: boolean;
  seagalPassportOrbs?: number;
  seagalChannelingCarrot?: boolean;
  seagalDefeated?: boolean;
};

export type Stats = {
  hp: number;
  maxHp: number;
  xp: number;
  xpNeed: number;
  level: number;
  kills: number;
  dogTags?: number;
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
  eliteMode?: boolean;
  ambush: number;
  weapons: WeaponId[];
  weaponRanks: Partial<Record<WeaponId, number>>;
  passiveRanks: Record<PassiveId, number>;
  combo: number;
  maxCombo: number;
  beerRage: number;
  rerolls: number;
  canReroll?: boolean;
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
  /** Number of active Living Maze Trees conjured by Baba Yaga */
  activeMazeTrees?: number;
  /** Resistance Shield (Odporový štít) charges (0..2) charged by Sunflower Seeds */
  resistanceShield?: number;
  resistanceShieldMax?: number;
  sunflowerSeeds?: number;
  sunflowerSeedsNeed?: number;
  /** Whether the allied Cyber-Tractor is currently towing Catherine II */
  cyberTractorActive?: boolean;
  /** Remaining seconds of Ztráta mozkových buněk (reversed movement controls) from Kadyrov's DON! shout */
  brainRotT?: number;
  /** Number of active Open Windows pulling Pavel in M11 Phase 3 */
  vladimirOpenWindows?: number;
  /** Active Historian Vlad tower floor (5..1) and floor-collapse transition timer */
  historianFloor?: HistorianFloor;
  historianFloorCollapseT?: number;
  /** Remaining duration of unlocked Élysée Hotline tactical pickup */
  elyseeHotlineActiveT?: number;
  /** Ghost of Kyiv active strike phase, sortie countdown, emergency status & Kyiv Morale buff */
  ghostPhase?: GhostStrikePhase;
  ghostCooldown?: number;
  ghostMaxCooldown?: number;
  ghostEmergencyReady?: boolean;
  ghostMoraleT?: number;
  ghostMoralePct?: number;
};

export type RunResult = {
  time: number;
  kills: number;
  killsDelta?: number;
  dogTags?: number;
  dogTagsDelta?: number;
  endlessContinuation?: boolean;
  level: number;
  wave: number;
  maxCombo: number;
  rankTitle: string;
  victory?: boolean;
  eliteMode?: boolean;
  missionId?: MissionId;
  missionTitle?: string;
  missionObjectiveLabel?: string;
  missionProgress?: number;
  missionTarget?: number;
  goldenChestItem?: { name: string; effect: string } | null;
};

export type SaveData = {
  version: 2 | 3 | 4;
  bestTime: number;
  totalKills: number;
  bestLevel: number;
  bestWave: number;
  bestCombo: number;
  runs: number;
  muted: boolean;
  shake: boolean;
  locale?: Locale;
  unlockedMission?: number;
  completedMissions?: number[];
  eliteCompletedMissions?: number[];
  vanity?: VanityProfile;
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
  | "volokov"
  | "sapling"
  | "babayaga"
  | "cossack"
  | "matryoshka"
  | "matryoshka_mini"
  | "catherine"
  | "kadyrov"
  | "balloon_tank"
  | "bodyguard"
  | "historian_vlad"
  | "vladimir"
  | "kunoichi"
  | "seagal";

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
  // M1 Target General Trio state
  generalTargetIdx?: GeneralTargetIndex;
  generalActiveAttack?: GeneralAttackKind | null;
  generalWindup?: number;
  generalWindupMax?: number;
  generalAttackCd?: number;
  generalSpecialCd?: number;
  generalChargeWindup?: number;
  generalChargeAng?: number;
  generalChargeLeft?: number;
  generalChargeVx?: number;
  generalChargeVy?: number;
  generalStaggerT?: number;
  generalStaggerCd?: number;
  generalStaggerKind?: GeneralStaggerKind | null;
  generalAuraSuppressedT?: number;
  // M2 Inflatable S-400 Escalation state
  s400VariantIdx?: S400VariantIndex;
  s400RadarAngle?: number;
  s400RadarLocked?: boolean;
  s400RadarLockedT?: number;
  s400StaggerT?: number;
  s400StaggerKind?: S400StaggerKind | null;
  s400BlowerVulnT?: number;
  s400HoseSeveredT?: number;
  s400PopMineCd?: number;
  s400MineDropCd?: number;
  // M3 Big Zombie Prigozhin 2-Phase state
  prigozhinPhase?: PrigozhinPhase;
  prigozhinActiveAttack?: PrigozhinAttackKind | "none" | null;
  prigozhinLastAttack?: PrigozhinAttackKind | "none" | null;
  prigozhinAttackIdx?: number;
  prigozhinAttackCd?: number;
  prigozhinWindup?: number;
  prigozhinWindupMax?: number;
  prigozhinLeapWindup?: number;
  prigozhinLeapTargetX?: number;
  prigozhinLeapTargetY?: number;
  prigozhinStaggerT?: number;
  prigozhinStaggerCd?: number;
  prigozhinStaggerKind?: "none" | "hammer_jammed" | null;
  // M5 Mecha-Vlad MK-Z state
  mechPhase?: MechPhase;
  mechAttackCd?: number;
  mechAttackIdx?: number;
  mechLastAttack?: MechAttackKind;
  mechActiveAttack?: MechAttackKind | null;
  mechStaggerT?: number;
  mechStaggerCd?: number;
  mechStaggerKind?: MechStaggerKind | null;
  mechPylonsSpawned?: boolean;
  mechRelaySpawned?: boolean;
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
  babaPhase?: BabaYagaPhase;
  babaStage?: BabaYagaStage;
  babaAttackCd?: number;
  babaAttackIdx?: number;
  babaLastAttack?: BabaYagaAttackKind;
  babaActiveAttack?: BabaYagaAttackKind | null;
  babaWindup?: number;
  babaWindupMax?: number;
  babaSwoopLeft?: number;
  babaSwoopVx?: number;
  babaSwoopVy?: number;
  babaSwoopAng?: number;
  babaOrbitDir?: 1 | -1;
  babaStaggerT?: number;
  babaStaggerCd?: number;
  babaStompTargetX?: number;
  babaStompTargetY?: number;
  catherinePhase?: CatherinePhase;
  catherineAttackCd?: number;
  catherineAttackIdx?: number;
  catherineLastAttack?: CatherineAttackKind;
  catherineActiveAttack?: CatherineAttackKind | null;
  catherineWindup?: number;
  catherineWindupMax?: number;
  catherineActiveT?: number;
  catherineActiveMax?: number;
  catherineGearsExposed?: boolean;
  catherineGearExposeT?: number;
  catherineGearCycleCd?: number;
  catherineGearTimer?: number;
  catherineGearDamageAccum?: number;
  catherineGearDmgAccum?: number;
  catherineStunT?: number;
  catherineStunCd?: number;
  catherineTractorSlowT?: number;
  catherineLaserAim?: number;
  catherineLaserBaseAim?: number;
  catherineLaserSweepDir?: 1 | -1;
  catherineLaserSweepLeft?: number;
  catherineLaserTick?: number;
  catherineLaserHitCd?: number;
  catherineSawVx?: number;
  catherineSawVy?: number;
  catherineSawSpin?: number;
  catherineSawAng?: number;
  catherineSawLeft?: number;
  catherineAutocracyRingsLeft?: number;
  catherineAutocracyRingCd?: number;
  catherineAutocracyLeft?: number;
  catherineAutocracyWave?: number;
  catherineLastTreadX?: number;
  catherineLastTreadY?: number;
  catherineLastX?: number;
  catherineLastY?: number;
  catherineTreadDist?: number;
  catherineMinionCd?: number;
  // M8 Generálplukovník Ramzan „Don“ Kadyrov, Ničitel semaforů state
  kadyrovPhase?: KadyrovPhase;
  kadyrovAttackCd?: number;
  kadyrovAttackIdx?: number;
  kadyrovLastAttack?: KadyrovAttackKind;
  kadyrovActiveAttack?: KadyrovAttackKind | null;
  kadyrovWindup?: number;
  kadyrovWindupMax?: number;
  kadyrovDonShoutCd?: number;
  kadyrovRingAngle?: number;
  kadyrovMedalStepDist?: number;
  kadyrovLastStepX?: number;
  kadyrovLastStepY?: number;
  kadyrovEgoShield?: number;
  kadyrovBonusMedals?: number;
  kadyrovSelfMedaled?: boolean;
  kadyrovMedalPauseT?: number;
  kadyrovPushupT?: number;
  kadyrovPushupPulseCd?: number;
  kadyrovCybertruckActive?: boolean;
  kadyrovCybertruckRideT?: number;
  kadyrovCybertruckTrappedT?: number;
  kadyrovCybertruckTurnCd?: number;
  kadyrovCybertruckVx?: number;
  kadyrovCybertruckVy?: number;
  kadyrovCybertruckMgCd?: number;
  kadyrovCybertruckExhaustCd?: number;
  kadyrovPradaSlipT?: number;
  kadyrovPradaSlipCd?: number;
  kadyrovPradaCheckCd?: number;
  kadyrovRetreatT?: number;
  kadyrovRetreatCd?: number;
  kadyrovRetreatAng?: number;
  kadyrovRetreatShotCd?: number;
  kadyrovHologramActive?: boolean;
  kadyrovHologramX?: number;
  kadyrovHologramY?: number;
  kadyrovHologramRevealed?: boolean;
  kadyrovHologramSalvoCd?: number;
  kadyrovHologramSalvoIdx?: number;
  kadyrovGasStationLabel?: string;
  kadyrovGoldenPanicWave?: number;
  kadyrovGoldenPanicCd?: number;
  kadyrovGoldenPanicLeft?: number;
  // M4 Inflatable Tsar-Tank (Putin Body Double #7) prank boss state
  balloonTankStage?: BalloonTankStage;
  balloonTankHitsTaken?: number;
  balloonTankAttackCd?: number;
  balloonTankAttackIdx?: number;
  balloonTankLastAttack?: BalloonTankAttackKind;
  balloonTankActiveAttack?: BalloonTankAttackKind | null;
  balloonTankWindup?: number;
  balloonTankWindupMax?: number;
  balloonTankFoamTargetX?: number;
  balloonTankFoamTargetY?: number;
  balloonTankBounceT?: number;
  balloonTankMoralePulseT?: number;
  balloonTankSurrendering?: boolean;
  balloonTankSurrenderT?: number;
  balloonTankSurrenderElapsed?: number;
  balloonTankLeakFxCd?: number;
  // M10 Final Boss: Vladimír, Pán Dlouhého Stolu state
  vladimirPhase?: VladimirPhase;
  vladimirActiveAttack?: VladimirAttackKind | null;
  vladimirAttackCd?: number;
  vladimirTableAngle?: number;
  vladimirTableHitCd?: number;
  vladimirWasherAngle?: number;
  vladimirWasherRespawnCd?: number;
  vladimirRedLineCd?: number;
  vladimirBubbleCd?: number;
  vladimirThreeDayT?: number;
  vladimirTractorCd?: number;
  vladimirBearDashCd?: number;
  vladimirBearDashWindup?: number;
  vladimirBearDashLeft?: number;
  vladimirBearDashVx?: number;
  vladimirBearDashVy?: number;
  vladimirBearDashAng?: number;
  vladimirBearSmokeCd?: number;
  vladimirStunT?: number;
  vladimirSpiralCd?: number;
  vladimirSpiralAngle?: number;
  vladimirCloneRespawnCd?: number;
  vladimirWindowCd?: number;
  vladimirPanicking?: boolean;
  vladimirEscaping?: boolean;
  vladimirEscapeT?: number;
  vladimirChestDropped?: boolean;
  vladimirClone?: boolean;
  vladimirCloneIdx?: number;
  vladimirCloneHitsLeft?: number;
  vladimirQuoteIdx?: number;
  vladimirQuoteCd?: number;
  // M10 FSO Bodyguard & Historian Vlad (Putin Body Double #8) state
  bodyguardChargeWindup?: number;
  bodyguardChargeLeft?: number;
  bodyguardChargeVx?: number;
  bodyguardChargeVy?: number;
  historianFloor?: HistorianFloor;
  historianAttackCd?: number;
  historianActiveAttack?: HistorianAttackKind | null;
  historianWindup?: number;
  historianWindupMax?: number;
  historianAttackIndex?: number;
  historianLastAttack?: HistorianAttackKind | null;
  historianHotlineActive?: boolean;
  historianHotlineCd?: number;
  historianCallTimer?: number;
  historianWhirlpoolT?: number;
  historianCollapseT?: number;
  historianStaggerT?: number;
  historianStaggerLabel?: string;
  historianSpotlightT?: number;
  historianSpotlightAng?: number;
  historianQuoteIdx?: number;
  historianQuoteCd?: number;
  // M12 North Korean Kunoichi & Grandmaster Steven Seagal state
  kunoichiDodgeCd?: number;
  kunoichiDodgeT?: number;
  kunoichiDodgeVx?: number;
  kunoichiDodgeVy?: number;
  seagalPhase?: SeagalPhase;
  seagalAttackCd?: number;
  seagalActiveAttack?: SeagalAttackKind | null;
  seagalWindup?: number;
  seagalWindupMax?: number;
  seagalAttackIndex?: number;
  seagalLastAttack?: SeagalAttackKind | null;
  seagalChargeLeft?: number;
  seagalChargeVx?: number;
  seagalChargeVy?: number;
  seagalCarrotT?: number;
  seagalPassportOrbs?: number;
  seagalPassportAng?: number;
  seagalStaggerT?: number;
  seagalStaggerLabel?: string;
  seagalQuoteIdx?: number;
  seagalQuoteCd?: number;
  seagalDefeated?: boolean;
  seagalDefeatT?: number;
  seagalChestDropped?: boolean;
  // TikTok prapor summon poser flag (never attacks Pavel; blocks center & blinds with selfie flashes)
  tiktokPoserOnly?: boolean;
  tiktokPoseX?: number;
  tiktokPoseY?: number;
  tiktokFlashCd?: number;
  tiktokFlashVisT?: number;
  tiktokBumpCd?: number;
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
  entranceGraceT?: number;
  phaseGateInvulnT?: number;
  phaseGatesCrossed?: number;
  rollingDmg1s?: number;
  ninjaDashCd?: number;
  ninjaDashT?: number;
  ninjaDashVx?: number;
  ninjaDashVy?: number;
  ninjaVanishT?: number;
  // Regular enemy 6-tactical-role timers & flags
  roleWindupT?: number;
  roleActionT?: number;
  roleDashT?: number;
  roleCd?: number;
  roleDirX?: number;
  roleDirY?: number;
  roleTargetX?: number;
  roleTargetY?: number;
  roleFlaged?: boolean;
  roleStunT?: number;
  squashT?: number;
  saluteStunT?: number;
  tractorTugT?: number;
  turtleArmorCrackedT?: number;
  tiktokHypeBoosted?: boolean;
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
  ricochetLeft?: number;
  ricochetRange?: number;
  ricochetDmgStep?: number;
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
