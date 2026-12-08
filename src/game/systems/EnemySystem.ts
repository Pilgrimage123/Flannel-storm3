import * as Phaser from "phaser";
import { synth } from "../audio";
import {
  applyBossBurstDampening,
  BOSS_ENTRANCE_GRACE_SEC,
  BOSS_PHASE_GATE_INVULN_SEC,
  BOSS_VIEWPORT_MARGIN_PX,
  clampDamageToPhaseGate,
  getBossDpsCapPerSec,
  getBossPhaseThresholds,
  isBossOnScreen,
  isMissionBossKind,
  isMultiTargetBossKind,
  isPrankBossKind,
} from "../bossDurability";
import { getLocale, interpolate, pick, plural } from "../i18n";
import { VLADIMIR_COPY } from "../i18n/bossesExtended";
import { ENEMY_COPY } from "../i18n/gameplay";
import {
  selectExplosionStyleForEnemy,
  selectExplosionStyleForProjectile,
  type ExplosionStyle,
  type ShockwaveVariant,
} from "../fx/explosionProfiles";
import { getEnemyTextureKey, getEnemyVisualSpec } from "../graphics/parodyPalettes";
import {
  canEnemyChaseLoot,
  canEnemyHarmInStealth,
  canEnemyPanic,
  computeBossPunctureResult,
  computeCommanderKillFear,
  computeCritProfile,
  computeEnemyDamageScale,
  computeEnemySpeedScale,
  computeGeneralCommandSpeedMultiplier,
  computeGeneralHp,
  computePanickedDamageMultiplier,
  computePressure,
  computeSandalsHazardResist,
  computeStampedeImpact,
  computeVeraStaggerDurationMul,
  computeVeraTargetDamageMul,
  findCovertPriorityTarget,
  findRallyingGeneral,
  GENERAL_COMMAND_RADIUS,
  isRiotFrontBlock,
} from "../rules";
import {
  canSpawnBabaYaga,
  canSpawnBalloonTank,
  canSpawnCatherine,
  canSpawnHistorianVlad,
  canSpawnKadyrov,
  canSpawnPrigozhin,
  canSpawnPutinMech,
  canSpawnSeagal,
  canSpawnVladimir,
  canSpawnVolokov,
  computeMissionGeneralHp,
  computeSafeBossSpawnPoint,
  getDueVanguardSquad,
  getMissionDef,
  getMissionHudCue,
  getNextMissionSpawnTime,
  isHostileAllowed,
  isMissionComplete,
  pickEndlessBossKind,
  pickMissionSquadRush,
  rollHostileKind,
  shouldSpawnNextMissionTarget,
  shouldTriggerIncomingWarning,
  type MissionHudCue,
  type MissionId,
  type RegularHostileKind,
  type VanguardSquadSpec,
} from "../missions";
import { SpatialGrid } from "../spatial/SpatialGrid";
import {
  BONK_BOSS_STAGGER_EXTEND_SEC,
  BONK_SQUAD_DMG,
  BONK_SQUASH_SEC,
  getEliteDifficultyModifiers,
  isArmoredTractorTarget,
  isPickleJarHunterKind,
  PIGGY_MIN_PLAYER_CLEARANCE,
  TRACTOR_SWEEP_ARMOR_DMG,
  TRACTOR_SWEEP_BOSS_TUG_SEC,
  TRACTOR_SWEEP_BOSS_TUG_SLOW_MUL,
  TRACTOR_SWEEP_INFANTRY_DMG,
} from "../arenaPickups";
import {
  computeHistorianMaxHp,
  getHistorianBossTitle,
  getHistorianDefeatBanner,
  getHistorianFloor,
  getHistorianFloorCollapseBanner,
  getHistorianFloorLabel,
  getHistorianIncomingDamageMul,
  getHistorianMoveSpeed,
  HISTORIAN_BATTERY_REFUND,
  HISTORIAN_CALL_DROPPED_STUN_SEC,
  HISTORIAN_DISPLAY_HEIGHT,
  HISTORIAN_HOTLINE_DURATION_SEC,
  HISTORIAN_HOTLINE_REDIAL_SEC,
  HISTORIAN_SPOTLIGHT_RADIUS,
  HISTORIAN_SPOTLIGHT_SLOW_MUL,
  HISTORIAN_TIMELINE_YEARS,
  HISTORIAN_WHIRLPOOL_STUN_SEC,
  selectHistorianAttack,
  type HistorianAttackKind,
  type HistorianFloor,
} from "../historianBoss";
import { HISTORIAN_COPY } from "../i18n/bossesExtended";
import {
  advanceRedLineBluff,
  computeLongTableSweepHit,
  computeOpenWindowPull,
  computePhase3RealBehavior,
  computeTractorHitOutcome,
  computeVladimirDamageMultiplier,
  computeVladimirMaxHp,
  computeWasherOrbitPos,
  getRedLineBluffLabel,
  getVladimirBossTitle,
  getVladimirMoveSpeed,
  getVladimirPhase,
  getVladimirPhaseLabel,
  getVladimirPhaseTransitionBanner,
  getVladimirQuote,
  stepThreeDayCountdown,
  VLADIMIR_BEAR_DASH_DURATION_SEC,
  VLADIMIR_BEAR_DASH_SPEED,
  VLADIMIR_BEAR_DASH_WINDUP_SEC,
  VLADIMIR_BEAR_DISPLAY_HEIGHT,
  VLADIMIR_BEAR_SMOKE_INTERVAL_SEC,
  VLADIMIR_BEAR_SMOKE_LIFE_SEC,
  VLADIMIR_BUNKER_DISPLAY_HEIGHT,
  VLADIMIR_CHEST_AUTO_COLLECT_SEC,
  VLADIMIR_CLONE_COUNT,
  VLADIMIR_CLONE_HITS_TO_KILL,
  VLADIMIR_CLONE_RESPAWN_SEC,
  VLADIMIR_LONG_TABLE_DAMAGE,
  VLADIMIR_LONG_TABLE_HALF_WIDTH,
  VLADIMIR_LONG_TABLE_LENGTH,
  VLADIMIR_LONG_TABLE_ROT_SPEED,
  VLADIMIR_OPEN_WINDOW_COOLDOWN_SEC,
  VLADIMIR_OPEN_WINDOW_DURATION_SEC,
  VLADIMIR_OPEN_WINDOW_PULL_RADIUS,
  VLADIMIR_OPEN_WINDOW_SILL_RADIUS,
  VLADIMIR_PHASE2_HP_RATIO,
  VLADIMIR_PHASE3_HP_RATIO,
  VLADIMIR_REDLINE_LENGTH,
  VLADIMIR_REDLINE_STEP_SEC,
  VLADIMIR_REDLINE_WIDTH,
  VLADIMIR_ROCKET_ESCAPE_SEC,
  VLADIMIR_THREE_DAY_CYCLE_SEC,
  VLADIMIR_THRONE_DISPLAY_HEIGHT,
  VLADIMIR_TRACTOR_INTERVAL_SEC,
  VLADIMIR_TRACTOR_SPEED,
  VLADIMIR_TRACTOR_WARN_SEC,
  VLADIMIR_WASHER_COUNT,
  VLADIMIR_WASHER_HIT_RADIUS,
  VLADIMIR_WASHER_HP,
  VLADIMIR_WASHER_ORBIT_RADIUS,
  VLADIMIR_WASHER_ORBIT_SPEED,
  VLADIMIR_WASHER_RESPAWN_SEC,
  getVladimirChestItem,
  type VladimirPhase,
} from "../vladimirBoss";
import {
  computePassportOrbPos,
  computeSeagalDamageMultiplier,
  computeSeagalMaxHp,
  getSeagalBossTitle,
  getSeagalChestItem,
  getSeagalDefeatBanner,
  getSeagalMoveSpeed,
  getSeagalPhase,
  getSeagalPhaseLabel,
  getSeagalPhaseTransitionBanner,
  getSeagalQuote,
  getSeagalStaggerBanner,
  pickSeagalAttack,
  resolveSeagalAmbushCounterplay,
  SEAGAL_CARROT_CHANNEL_SEC,
  SEAGAL_CARROT_HEAL_RATIO,
  SEAGAL_CHAIR_DISPLAY_HEIGHT,
  SEAGAL_CHARGE_DURATION_SEC,
  SEAGAL_CHARGE_SPEED,
  SEAGAL_CHARGE_WINDUP_SEC,
  SEAGAL_CHEST_AUTO_COLLECT_SEC,
  SEAGAL_DEFEAT_SEQUENCE_SEC,
  SEAGAL_PALM_LUNGE_SPEED,
  SEAGAL_PASSPORT_ORB_COUNT,
  SEAGAL_PASSPORT_ORBIT_RADIUS,
  SEAGAL_PASSPORT_ORBIT_SPEED,
  SEAGAL_PHASE2_HP_RATIO,
  SEAGAL_PHASE3_HP_RATIO,
  SEAGAL_STAGGER_BATTERY_REFUND,
  SEAGAL_STAGGER_SEC,
  SEAGAL_STANDING_DISPLAY_HEIGHT,
  shouldTriggerBullshidoSelfThrow,
  type SeagalAttackKind,
  type SeagalPhase,
} from "../seagalBoss";
import {
  canTriggerMechEmpJam,
  canTriggerMechTableTrip,
  computeMiniNukeDamage,
  computeMiniNukeTargets,
  computeRedlineNovaAngles,
  computeRelayPylonPositions,
  getMechAttackQuote,
  getMechAttackTuning,
  getMechBossTitle,
  getMechDamageTakenMultiplier,
  getMechDoubleExposeCallout,
  getMechIdleTaunt,
  isFalloutClearedByAmbush,
  isPointInMiniNukeBlast,
  MECH_DISPLAY_HEIGHT,
  MECH_EMP_JAM_DURATION_SEC,
  MECH_HITBOX_RATIO,
  MECH_STAGGER_COOLDOWN_SEC,
  MECH_TABLE_TRIP_BATTERY_REFUND,
  MECH_TABLE_TRIP_DURATION_SEC,
  MINI_NUKE_FALLOUT_RADIUS,
  RELAY_PYLON_RADIUS,
  resolveMechPhase,
  selectNextMechAttack,
  TABLE_SLAM_INNER_RADIUS,
  TABLE_SLAM_OUTER_RADIUS,
  type MechAttackKind,
  type MechStaggerKind,
  type MiniNukeZone,
} from "../mechBoss";
import {
  canTriggerGeneralAmbushDisgrace,
  canTriggerPrigozhinHammerJam,
  computeRedTapeMortarGrid,
  computeS400BlowerHealAmount,
  formatGeneralBossTitle,
  formatPrigozhinBossTitle,
  formatS400BossTitle,
  GENERAL_AMBUSH_STAGGER_SEC,
  GENERAL_AURA_SUPPRESS_SEC,
  GENERAL_DECOY_KO_BATTERY_REFUND,
  GENERAL_DECOY_KO_STAGGER_SEC,
  GENERAL_STAGGER_COOLDOWN_SEC,
  GENERAL_T3_CHARGE_DURATION_SEC,
  GENERAL_T3_CHARGE_SPEED,
  getGeneralArchetypeSpec,
  getGeneralDamageTakenMultiplier,
  getPrigozhinAttackQuote,
  getPrigozhinDamageTakenMultiplier,
  getPrigozhinPhase,
  getS400DamageTakenMultiplier,
  getS400VariantSpec,
  isTargetInsideS400RadarCone,
  PRIGOZHIN_HAMMER_JAM_BATTERY_REFUND,
  PRIGOZHIN_HAMMER_JAM_COOLDOWN_SEC,
  PRIGOZHIN_HAMMER_JAM_DURATION_SEC,
  PRIGOZHIN_LEAP_SLAM_RADIUS,
  PRIGOZHIN_LEAP_SLAM_WINDUP_SEC,
  S400_BLOWER_HOSE_VULN_SEC,
  S400_PUNCTURE_STAGGER_SEC,
  S400_RADAR_CONE_HALF_ARC_RAD,
  S400_RADAR_CONE_RANGE,
  selectNextPrigozhinAttack,
  type GeneralTargetIndex,
  type PrigozhinAttackKind,
  type RedTapeMortarZone,
  type S400BlowerNode,
  type S400VariantIndex,
} from "../campaignBosses";
import {
  BEAR_CHARGE_CD_SEC,
  BEAR_CHARGE_DURATION_SEC,
  BEAR_CHARGE_SPEED_MULT,
  BEAR_CHARGE_WINDUP_SEC,
  BEAR_HONEY_TRAP_STUN_SEC,
  BEAR_HONEY_TRAP_VULN_MULT,
  BUKHANKA_UNLOAD_RANGE,
  BUKHANKA_UNLOAD_WINDUP_SEC,
  canTriggerBearHoneyTrap,
  computeScooterFlankAngle,
  computeSquadFormationOffset,
  COSSACK_LUNGE_CD_SEC,
  COSSACK_LUNGE_DURATION_SEC,
  COSSACK_LUNGE_SPEED_MULT,
  COSSACK_LUNGE_WINDUP_SEC,
  createCrowdAttackTokenPool,
  getSquadFormationShape,
  KAMIKAZE_LOCK_WINDUP_SEC,
  MTLB_SIGHTLINE_WINDUP_SEC,
  resetCrowdAttackTokenCounts,
  SAPLING_HOP_CD_SEC,
  SAPLING_HOP_DURATION_SEC,
  SAPLING_HOP_SPEED_MULT,
  SAPLING_HOP_WINDUP_SEC,
  TIKTOK_RINGLIGHT_WINDUP_SEC,
  tryAcquireAttackToken,
  TURTLE_AMBUSH_CRACK_SEC,
  TURTLE_AMBUSH_CRACK_VULN_MULT,
  type CrowdAttackTokenPool,
} from "../enemyTactics";
import {
  canTriggerVolokovStagger,
  computeBlindingSmokeClouds,
  computeCigarTossTargets,
  computeKatyushaBarrageTargets,
  computeKatyushaBlastDamage,
  computeKatyushaDirectFanAngles,
  computeShoulderTubeAngles,
  computeSmokeCloudBlindIntensity,
  computeSmokeTickDamage,
  getVolokovAttackQuote,
  getVolokovAttackTuning,
  isPointInSmokeCloud,
  isSmokeCloudInAmbushBlast,
  resolveVolokovPhase,
  resolveVolokovStage,
  selectNextVolokovAttack,
  SMOKE_AMBUSH_CLEAR_RADIUS,
  SMOKE_BLIND_LINGER_SEC,
  SMOKE_CLOUD_DURATION,
  SMOKE_CLOUD_RADIUS,
  SMOKE_TICK_INTERVAL_SEC,
  VOLOKOV_DISMOUNT_DISPLAY_HEIGHT,
  VOLOKOV_DISMOUNT_HITBOX_RATIO,
  VOLOKOV_DISPLAY_HEIGHT,
  VOLOKOV_HITBOX_RATIO,
  VOLOKOV_STAGGER_BATTERY_REFUND,
  VOLOKOV_STAGGER_COOLDOWN_SEC,
  VOLOKOV_STAGGER_DAMAGE_MUL,
  VOLOKOV_STAGGER_DURATION_SEC,
  VOLOKOV_WRECK_DURATION_SEC,
  type KatyushaStrikeZone,
  type SmokeCloudZone,
  type VolokovAttackKind,
  type VolokovTruckWreck,
} from "../volokovBoss";
import {
  BABA_HUT_DISPLAY_HEIGHT,
  BABA_HUT_HITBOX_RATIO,
  BABA_MORTAR_DISPLAY_HEIGHT,
  BABA_MORTAR_HITBOX_RATIO,
  BABA_STAGGER_BATTERY_REFUND,
  BABA_STAGGER_COOLDOWN_SEC,
  BABA_STAGGER_DAMAGE_MUL,
  BABA_STAGGER_DURATION_SEC,
  CHICKEN_STOMP_INNER_RADIUS,
  CHICKEN_STOMP_OUTER_RADIUS,
  LIVING_TREE_MAX_LIFE_SEC,
  canTriggerBabaStagger,
  computeChickenStompDamage,
  computeChimneyBarrageTargets,
  computeChimneyEmberDamage,
  computeLivingTreeMazeLayout,
  computeLumberjackTreeDamage,
  computePestleHexAngles,
  getBabaYagaAttackQuote,
  getBabaYagaAttackTuning,
  isTreeInAmbushBreach,
  resolveBabaYagaPhase,
  resolveBabaYagaStage,
  selectNextBabaYagaAttack,
  type BabaYagaAttackKind,
  type BabaYagaPhase,
  type BabaYagaStage,
  type ChickenStompZone,
  type ChimneyEmberZone,
  type LivingMazeTree,
} from "../babaYagaBoss";
import {
  CATHERINE_BOSS_NAME,
  CATHERINE_DECOY_JAM_BATTERY_REFUND,
  CATHERINE_DISPLAY_HEIGHT,
  CATHERINE_GEAR_EXPOSE_DURATION_SEC,
  CATHERINE_GEAR_EXPOSE_INTERVAL_SEC,
  CATHERINE_HITBOX_RATIO,
  CATHERINE_MINION_INTERVAL_SEC,
  CATHERINE_SAW_LANE_HALF_WIDTH,
  CATHERINE_SAW_LANE_LENGTH,
  CATHERINE_STUN_COOLDOWN_SEC,
  CATHERINE_STUN_DURATION_SEC,
  CATHERINE_STUN_XP_DROPS,
  CATHERINE_TRACTOR_FIRST_DELAY_SEC,
  CATHERINE_TRACTOR_GEAR_EXPOSE_SEC,
  CATHERINE_TRACTOR_MAX_INTERVAL_SEC,
  CATHERINE_TRACTOR_MIN_INTERVAL_SEC,
  CATHERINE_TRACTOR_SLOW_DURATION_SEC,
  CATHERINE_TREAD_FIRE_LIFE_SEC,
  CATHERINE_TREAD_FIRE_POOL_MAX,
  CATHERINE_TREAD_FIRE_RADIUS,
  CATHERINE_TREAD_FIRE_SPACING,
  CATHERINE_VENT_GEAR_EXPOSE_SEC,
  GOVERNOR_LASER_HALF_WIDTH,
  GOVERNOR_LASER_RANGE,
  MATRYOSHKA_SPLIT_COUNT,
  MONUMENT_MAX_LIFE_SEC,
  MONUMENT_POOL_MAX,
  MONUMENT_RADIUS,
  POTEMKIN_BARRICADE_BASE_HP,
  POTEMKIN_BARRICADE_MAX_LIFE_SEC,
  POTEMKIN_BARRICADE_POOL_MAX,
  POTEMKIN_BARRICADE_RADIUS,
  canTriggerCatherineDecoyJam,
  computeAbsoluteAutocracyRingAngles,
  computeFabergeBombTargets,
  computeFabergeSpiralAngles,
  computeGovernorLaserAngle,
  computeImperialArtilleryTargets,
  computeMechanicalMonumentDrops,
  computePotemkinVillageDrops,
  computeRoyalFanProjectiles,
  evaluateCatherineHit,
  getCatherineAttackQuote,
  getCatherineAttackTuning,
  getCatherineMoveSpeed,
  getCatherinePhaseLabel,
  hasRoyalFanSecondWave,
  isPointHitByGovernorLaser,
  isTreadFireClearedByAmbush,
  resolveCatherinePhase,
  selectNextCatherineAttack,
  type CatherineAttackKind,
  type CatherinePhase,
  type CyberTractorState,
  type FabergeBombZone,
  type ImperialArtilleryZone,
  type MechanicalMonument,
  type PotemkinBarricade,
  type ScorchedTreadZone,
} from "../catherineBoss";
import {
  KADYROV_BASE_HP,
  KADYROV_BASE_SPEED,
  KADYROV_BRAIN_ROT_DURATION_SEC,
  KADYROV_CYBERTRUCK_DECOY_BATTERY_REFUND,
  KADYROV_CYBERTRUCK_DISPLAY_HEIGHT,
  KADYROV_CYBERTRUCK_RIDE_DURATION_SEC,
  KADYROV_CYBERTRUCK_SPEED,
  KADYROV_CYBERTRUCK_TRAPPED_DURATION_SEC,
  KADYROV_DISPLAY_HEIGHT,
  KADYROV_DON_SHOUT_DAMAGE,
  KADYROV_DON_SHOUT_INTERVAL_SEC,
  KADYROV_DON_WAVE_DURATION_SEC,
  KADYROV_DON_WAVE_MAX_RADIUS,
  KADYROV_DRONE_DANGER_RADIUS,
  KADYROV_GAS_STATION_REVEAL_RADIUS,
  KADYROV_HITBOX_RATIO,
  KADYROV_HOLOGRAM_SALVO_INTERVAL_SEC,
  KADYROV_MAX_EGO_SHIELD_LAYERS,
  KADYROV_PRADA_SLIP_COOLDOWN_SEC,
  KADYROV_PUSHUPS_LAYERS_GAINED,
  KADYROV_REAL_DANGER_RADIUS,
  KADYROV_SELF_MEDAL_COUNT,
  KADYROV_STRATEGIC_RETREAT_COOLDOWN_SEC,
  KADYROV_STRATEGIC_RETREAT_DURATION_SEC,
  KADYROV_STRATEGIC_RETREAT_SPEED_MULT,
  computeEmptyBarrageRicochets,
  computeGoldenPanicProjectiles,
  computeHologramPropagandaAngles,
  computeKadyrovMedalModifiers,
  computeSaluteRingAngles,
  computeTikTokBattalionFormation,
  evaluateKadyrovHit,
  evaluateStrategicRetreat,
  formatKadyrovBossTitle,
  getKadyrovAttackQuote,
  getKadyrovAttackTuning,
  getKadyrovPhaseLabel,
  isKadyrovGasStationRevealed,
  resolveKadyrovPhase,
  rollPradaBootSlip,
  selectFurthestRosneftCorner,
  selectNextKadyrovAttack,
  shouldTriggerSelfMedaling,
  type KadyrovAttackKind,
  type KadyrovDonWaveZone,
  type KadyrovFallingSemaforZone,
  type KadyrovPhase,
} from "../kadyrovBoss";
import {
  BALLOON_TANK_AMBUSH_BATTERY_REFUND,
  BALLOON_TANK_AMBUSH_OR_STEALTH_HIT_DMG,
  BALLOON_TANK_BASE_HP,
  BALLOON_TANK_BASE_SPEED,
  BALLOON_TANK_DISPLAY_HEIGHT,
  BALLOON_TANK_FOAM_SHOT_DMG,
  BALLOON_TANK_FOAM_SHOT_SPEED,
  BALLOON_TANK_MORALE_RADIUS,
  BALLOON_TANK_SURRENDER_DISPLAY_HEIGHT,
  BALLOON_TANK_SURRENDER_DURATION_SEC,
  BALLOON_TANK_TOUCH_DMG,
  computeBalloonTankScale,
  evaluateBalloonTankHit,
  formatBalloonTankBossTitle,
  getBalloonTankAttackTuning,
  getBalloonTankCrest,
  getBalloonTankPhaseLabel,
  getBalloonTankQuote,
  getDueBalloonTankHypeAlert,
  resolveBalloonTankStage,
  selectNextBalloonTankAttack,
  type BalloonTankAttackKind,
  type BalloonTankStage,
} from "../balloonTankBoss";
import type { BData, BossInfo, EData, Kind } from "../types";

export interface EnemyContext {
  player: Phaser.Physics.Arcade.Sprite;
  decoy: Phaser.Physics.Arcade.Sprite;
  isStealth(): boolean;
  isAmbushActive(): boolean;
  getDashT(): number;
  isAlive(): boolean;
  getTimeSurvived(): number;
  getMissionId(): MissionId;
  getUnlockedHostiles?: () => readonly RegularHostileKind[] | undefined;
  isEnemyBogged?(x: number, y: number): boolean;
  isOnSuburbCurbOrMud?(x: number, y: number): boolean;
  hasDroneNear?(x: number, y: number, radius: number): { x: number; y: number } | null;
  applyBrainRot?(sec: number): void;
  triggerSelfieFlash?(sec: number): void;
  exitStealthFromBossPuncture?(bossX: number, bossY: number): void;
  onVolokovDecoyCrash?(volokovX: number, volokovY: number, batteryRefundRatio: number): void;
  onBabaDecoySpinOut?(babaX: number, babaY: number, batteryRefundRatio: number): void;
  onCatherineDecoyJam?(cx: number, cy: number, batteryRefundRatio: number): void;
  onBossCounterplayRefund?(bossX: number, bossY: number, batteryRefundRatio: number): void;
  spawnSunflowerSeedAt?(worldX: number, worldY: number): void;
  clearHostileBulletsInRadius?(x: number, y: number, radius: number): number;
  getLumberjackRank?(): number;
  getOpticsRank?(): number;
  getVeraRank?(): number;
  getSandalsRank?(): number;
  onIgniteFlame?(x: number, y: number): void;
  cam: Phaser.Cameras.Scene2D.Camera;
  shakeCam(duration: number, intensity: number): void;
  hurtPlayer(amount: number, throughStealth?: boolean, honorIFrame?: boolean): void;
  aoe(x: number, y: number, radius: number, damage: number, knock: number): void;
  shoot(
    x: number,
    y: number,
    ang: number,
    speed: number,
    dmg: number,
    pierce: number,
    homing: boolean,
    key: string,
    life: number,
    aoe: number,
    friendly?: boolean,
  ): Phaser.Physics.Arcade.Sprite | null;
  dress(sprite: Phaser.Physics.Arcade.Sprite, key: string, height: number, hit: number): void;
  floater(x: number, y: number, text: string, color: string): void;
  critFloater?(x: number, y: number, damage: number): void;
  comic?(x: number, y: number, text: string, color: string): void;
  banner?(text: string, color: string): void;
  shockwave?(x: number, y: number, scale: number, variant?: ShockwaveVariant): void;
  sparks?(
    x: number,
    y: number,
    count?: number,
    colors?: readonly number[],
    speedMin?: number,
    speedMax?: number,
  ): void;
  puff?(x: number, y: number, key: string, life: number, depth: number): void;
  explode(x: number, y: number, scale: number, style?: ExplosionStyle): void;
  recycle(sprite: Phaser.Physics.Arcade.Sprite): void;
  spawnGem(x: number, y: number, value: number, keg?: boolean): void;
  onKilled(x: number, y: number, kind: Kind): void;
  onFinaleVictory?(): void;
  onMediaTowerFloorCollapse?(floor: HistorianFloor): void;
  getGhostContrailSlowMul?(x: number, y: number): number;
  getBrineSlickSlowMul?(x: number, y: number): number;
  isEliteMode?(): boolean;
  delayedCall(delay: number, callback: () => void): void;
}

const KIND_TEX: Record<Kind, string> = {
  conscript: "conscript",
  tiktok: "tiktok",
  scooter: "scooter",
  cart: "cart",
  bukhanka: "bukhanka",
  mtlb: "mtlb",
  turtle: "turtle",
  boss: "boss",
  riot: "riot",
  kamikaze: "kamikaze",
  dog: "k9",
  ninja: "ninja",
  bear: "bear",
  general: "general",
  sapling: "sapling",
  prigozhin: "prigozhin",
  mech: "mech",
  volokov: "volokov",
  babayaga: "babayaga",
  cossack: "cossack",
  matryoshka: "matryoshka",
  matryoshka_mini: "matryoshka_mini",
  catherine: "catherine",
  kadyrov: "kadyrov",
  balloon_tank: "balloon_tank",
  bodyguard: "bodyguard",
  historian_vlad: "historian_vlad",
  vladimir: "vladimir",
  kunoichi: "kunoichi",
  seagal: "seagal",
};

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

export class EnemySystem {
  private ctx: EnemyContext;
  enemies: Phaser.Physics.Arcade.Group;
  private shields: Phaser.GameObjects.Group;
  private loots: Phaser.GameObjects.Group;
  spatialGrid: SpatialGrid;

  // Active enemies cache for O(1) length and allocation-free queries
  private activeEnemies: Phaser.Physics.Arcade.Sprite[] = [];
  private activeGenerals: Phaser.Physics.Arcade.Sprite[] = [];
  private tickSnapshot: Phaser.Physics.Arcade.Sprite[] = [];
  private fearScratch: Phaser.Physics.Arcade.Sprite[] = [];
  private _activeCount = 0;
  totalPanicked = 0;
  totalRallied = 0;

  private spawnAcc = 0;
  private swarmAcc = 15;
  private squadAcc = 20;
  nextBoss = 70;
  bossCount = 0;
  missionSpawned = 0;
  missionDefeated = 0;
  private missionWarned = 0;
  private vanguardTriggered = 0;
  private rushTickIdx = 0;
  private endlessBossIdx = 0;
  private eid = 1;
  private initialSpawned = false;

  prigozhinSpawned = false;
  mechSpawned = false;
  volokovSpawned = false;
  babaSpawned = false;
  catherineSpawned = false;
  kadyrovSpawned = false;
  balloonTankSpawned = false;
  historianSpawned = false;
  vladimirSpawned = false;
  seagalSpawned = false;
  private prigozhinSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private mechSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private volokovSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private babaSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private catherineSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private kadyrovSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private balloonTankSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private historianSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private vladimirSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private seagalSprite: Phaser.Physics.Arcade.Sprite | null = null;
  seagalChestCollected = false;
  private seagalChest: {
    active: boolean;
    opened: boolean;
    x: number;
    y: number;
    timer: number;
    finishT: number;
    sprite: Phaser.GameObjects.Image | null;
    labelObj: Phaser.GameObjects.Text | null;
  } = {
    active: false,
    opened: false,
    x: 0,
    y: 0,
    timer: 0,
    finishT: 0,
    sprite: null,
    labelObj: null,
  };
  private seagalLasers: Array<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    windup: number;
    life: number;
    hitCd: number;
  }> = [];
  private kunoichiSmokes: Array<{ x: number; y: number; radius: number; life: number }> = [];
  private balloonTankHypeTriggered = 0;
  private currentBossSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private vladimirWashers: {
    active: boolean;
    hp: number;
    maxHp: number;
    x: number;
    y: number;
    hitFlashT: number;
    sprite: Phaser.GameObjects.Image | null;
  }[] = [];
  private vladimirRedLine: {
    active: boolean;
    x: number;
    y: number;
    angle: number;
    step: number;
    timer: number;
    label: string;
    textObj: Phaser.GameObjects.Text | null;
  } = {
    active: false,
    x: 0,
    y: 0,
    angle: 0,
    step: 0,
    timer: 0,
    label: "",
    textObj: null,
  };
  private vladimirTractor: {
    active: boolean;
    warningT: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    laneY: number;
    dir: 1 | -1;
    hitBossThisPass: boolean;
    sprite: Phaser.GameObjects.Image | null;
  } = {
    active: false,
    warningT: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    laneY: 1800,
    dir: 1,
    hitBossThisPass: false,
    sprite: null,
  };
  private vladimirWindows: {
    active: boolean;
    x: number;
    y: number;
    timer: number;
    side: "north" | "south" | "west" | "east";
  }[] = [];
  private vladimirClones: Phaser.Physics.Arcade.Sprite[] = [];
  private vladimirBearSmoke: {
    x: number;
    y: number;
    life: number;
    maxLife: number;
    radius: number;
  }[] = [];
  private vladimirChest: {
    active: boolean;
    opened: boolean;
    x: number;
    y: number;
    timer: number;
    finishT: number;
    sprite: Phaser.GameObjects.Image | null;
    labelObj: Phaser.GameObjects.Text | null;
  } = {
    active: false,
    opened: false,
    x: 0,
    y: 0,
    timer: 0,
    finishT: 0,
    sprite: null,
    labelObj: null,
  };
  private vladimirPlayerPull = { vx: 0, vy: 0, onSill: false };
  private vladimirWindowSillHitCd = 0;
  private vladimirTableHitCd = 0;
  vladimirChestCollected = false;
  private miniNukes: MiniNukeZone[] = [];
  private katyushaZones: KatyushaStrikeZone[] = [];
  private smokeClouds: SmokeCloudZone[] = [];
  private volokovWreck: VolokovTruckWreck | null = null;
  private smokeBlindLingerT = 0;
  private selfieFlashLingerT = 0;
  private volokovZoneId = 1;
  private babaZoneId = 1;
  private catherineZoneId = 1;
  private kadyrovZoneId = 1;
  private donWaveZones: KadyrovDonWaveZone[] = [];
  private fallingSemaforZones: KadyrovFallingSemaforZone[] = [];
  private emptyBarrageTracers: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    life: number;
    maxLife: number;
  }[] = [];
  private mazeTrees: (LivingMazeTree & { sprite: Phaser.GameObjects.Image | null })[] = [];
  private mazeTreePool: Phaser.GameObjects.Image[] = [];
  private chimneyZones: ChimneyEmberZone[] = [];
  private stompZones: ChickenStompZone[] = [];
  private fabergeZones: FabergeBombZone[] = [];
  private imperialArtilleryZones: ImperialArtilleryZone[] = [];
  private treadFireZones: ScorchedTreadZone[] = [];
  private potemkinBarricades: (PotemkinBarricade & { sprite: Phaser.GameObjects.Image | null })[] =
    [];
  private potemkinPool: Phaser.GameObjects.Image[] = [];
  private monuments: (MechanicalMonument & { sprite: Phaser.GameObjects.Image | null })[] = [];
  private monumentPool: Phaser.GameObjects.Image[] = [];
  private cyberTractor: CyberTractorState = {
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    elapsed: 0,
    duration: 7.5,
    hooked: false,
    hookLeft: 0,
  };
  private cyberTractorSprite: Phaser.GameObjects.Image | null = null;
  private tractorNextTimer = CATHERINE_TRACTOR_FIRST_DELAY_SEC;
  private tokenPool: CrowdAttackTokenPool = createCrowdAttackTokenPool(1);
  private redTapeZones: (RedTapeMortarZone & {
    id: number;
    elapsed: number;
    duration: number;
  })[] = [];
  private s400Blowers: S400BlowerNode[] = [];
  private s400PopMines: {
    id: number;
    x: number;
    y: number;
    radius: number;
    elapsed: number;
    duration: number;
  }[] = [];
  private prigozhinCrates: {
    id: number;
    x: number;
    y: number;
    radius: number;
    hp: number;
  }[] = [];
  private prigozhinMortarZones: {
    id: number;
    x: number;
    y: number;
    radius: number;
    elapsed: number;
    duration: number;
  }[] = [];
  private mechRelayPylons: {
    id: number;
    x: number;
    y: number;
    radius: number;
    hp: number;
    maxHp: number;
  }[] = [];
  private campaignZoneId = 1;
  private finaleVictoryTriggered = false;
  private endlessMode = false;
  private gridDirty = false;
  private killsSinceKeg = 0;

  constructor(
    ctx: EnemyContext,
    enemies: Phaser.Physics.Arcade.Group,
    shields: Phaser.GameObjects.Group,
    loots: Phaser.GameObjects.Group,
  ) {
    this.ctx = ctx;
    this.enemies = enemies;
    this.shields = shields;
    this.loots = loots;
    // Spatial grid with 64px cell size and up to 1024 capacity
    this.spatialGrid = new SpatialGrid(3600, 64, 1024);
  }

  reset() {
    this.spawnAcc = 0;
    this.swarmAcc = 15;
    this.squadAcc = 20;
    const mission = getMissionDef(this.ctx.getMissionId());
    this.nextBoss = mission.spawnTimesSec[0] ?? 70;
    this.bossCount = 0;
    this.missionSpawned = 0;
    this.missionDefeated = 0;
    this.missionWarned = 0;
    this.vanguardTriggered = 0;
    this.rushTickIdx = 0;
    this.endlessBossIdx = 0;
    this.eid = 1;
    this.initialSpawned = false;
    this.prigozhinSpawned = false;
    this.mechSpawned = false;
    this.volokovSpawned = false;
    this.babaSpawned = false;
    this.catherineSpawned = false;
    this.kadyrovSpawned = false;
    this.balloonTankSpawned = false;
    this.historianSpawned = false;
    this.vladimirSpawned = false;
    this.seagalSpawned = false;
    this.prigozhinSprite = null;
    this.mechSprite = null;
    this.volokovSprite = null;
    this.babaSprite = null;
    this.catherineSprite = null;
    this.kadyrovSprite = null;
    this.balloonTankSprite = null;
    this.historianSprite = null;
    this.vladimirSprite = null;
    this.seagalSprite = null;
    this.seagalChestCollected = false;
    this.seagalChest.active = false;
    this.seagalChest.opened = false;
    if (this.seagalChest.sprite) {
      this.seagalChest.sprite.destroy();
      this.seagalChest.sprite = null;
    }
    if (this.seagalChest.labelObj) {
      this.seagalChest.labelObj.destroy();
      this.seagalChest.labelObj = null;
    }
    this.seagalLasers.length = 0;
    this.kunoichiSmokes.length = 0;
    this.balloonTankHypeTriggered = 0;
    this.currentBossSprite = null;
    this.vladimirChestCollected = false;
    this.vladimirWindowSillHitCd = 0;
    this.vladimirTableHitCd = 0;
    this.vladimirPlayerPull.vx = 0;
    this.vladimirPlayerPull.vy = 0;
    this.vladimirPlayerPull.onSill = false;
    this.miniNukes.length = 0;
    this.katyushaZones.length = 0;
    this.smokeClouds.length = 0;
    this.volokovWreck = null;
    this.smokeBlindLingerT = 0;
    this.selfieFlashLingerT = 0;
    this.volokovZoneId = 1;
    this.babaZoneId = 1;
    this.catherineZoneId = 1;
    this.kadyrovZoneId = 1;
    this.campaignZoneId = 1;
    this.donWaveZones.length = 0;
    this.fallingSemaforZones.length = 0;
    this.emptyBarrageTracers.length = 0;
    this.redTapeZones.length = 0;
    this.s400Blowers.length = 0;
    this.s400PopMines.length = 0;
    this.prigozhinCrates.length = 0;
    this.prigozhinMortarZones.length = 0;
    this.mechRelayPylons.length = 0;
    resetCrowdAttackTokenCounts(this.tokenPool, 1);
    this.clearAllMazeTrees(false);
    this.chimneyZones.length = 0;
    this.stompZones.length = 0;
    this.clearAllCatherineHazards(false);
    this.clearAllKadyrovHazards();
    this.clearAllVladimirHazards();
    this.finaleVictoryTriggered = false;
    this.endlessMode = false;
    this.gridDirty = false;
    this.killsSinceKeg = 0;
    this.totalPanicked = 0;
    this.totalRallied = 0;
    this.activeEnemies = [];
    this.activeGenerals.length = 0;
    this.tickSnapshot.length = 0;
    this.fearScratch.length = 0;
    this._activeCount = 0;
    this.spatialGrid.clear();
  }

  queryRadius(x: number, y: number, radius: number): Phaser.Physics.Arcade.Sprite[] {
    if (this.gridDirty) {
      this.spatialGrid.rebuild(this.activeEnemies);
      this.gridDirty = false;
    }
    return this.spatialGrid.queryRadius(x, y, radius, this.activeEnemies);
  }

  startEndlessMode() {
    this.endlessMode = true;
    this.finaleVictoryTriggered = true;
    this.nextBoss = this.ctx.getTimeSurvived() + 45;
  }

  isEndlessMode(): boolean {
    return this.endlessMode;
  }

  getNextBossCue(timeSurvived: number): MissionHudCue {
    const mission = getMissionDef(this.ctx.getMissionId());
    return getMissionHudCue(
      mission,
      this.missionSpawned,
      timeSurvived,
      this.endlessMode,
      this.nextBoss,
    );
  }

  getNextBossCountdown(timeSurvived: number): number | null {
    return this.getNextBossCue(timeSurvived).countdown;
  }

  getPrimaryTargetSprite(): Phaser.Physics.Arcade.Sprite | null {
    if (this.seagalSprite?.active) return this.seagalSprite;
    if (this.vladimirSprite?.active) return this.vladimirSprite;
    if (this.balloonTankSprite?.active) return this.balloonTankSprite;
    if (this.kadyrovSprite?.active) return this.kadyrovSprite;
    if (this.catherineSprite?.active) return this.catherineSprite;
    if (this.babaSprite?.active) return this.babaSprite;
    if (this.volokovSprite?.active) return this.volokovSprite;
    if (this.mechSprite?.active) return this.mechSprite;
    if (this.prigozhinSprite?.active) return this.prigozhinSprite;
    let bestTarget: Phaser.Physics.Arcade.Sprite | null = null;
    let bestDistSq = Infinity;
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (!s.active) continue;
      const e = this.ed(s);
      if (e.missionTarget) {
        const dx = s.x - px;
        const dy = s.y - py;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestTarget = s;
        }
      }
    }
    if (bestTarget) return bestTarget;
    if (this.currentBossSprite?.active) return this.currentBossSprite;
    return null;
  }

  getActiveMiniNukeCount(): number {
    return this.miniNukes.length;
  }

  getActiveKatyushaCount(): number {
    return this.katyushaZones.length;
  }

  getActiveSmokeCloudCount(): number {
    return this.smokeClouds.length;
  }

  getSmokeBlindIntensity(): number {
    if (!this.ctx.isAlive()) return 0;
    return computeSmokeCloudBlindIntensity(
      this.ctx.player.x,
      this.ctx.player.y,
      this.smokeClouds,
      this.smokeBlindLingerT,
    );
  }

  /**
   * Deterministic test/debug helper to place a blinding smoke cloud directly at (x, y).
   */
  spawnSmokeCloudAt(x: number, y: number, radius = 120, duration = 7.2): number {
    this.smokeClouds.push({
      id: this.volokovZoneId++,
      x,
      y,
      vx: 0,
      vy: 0,
      radius,
      elapsed: 0,
      duration,
      tickTimer: 0.05,
    });
    if (isPointInSmokeCloud(this.ctx.player.x, this.ctx.player.y, x, y, radius)) {
      this.smokeBlindLingerT = SMOKE_BLIND_LINGER_SEC;
    }
    return this.smokeClouds.length;
  }

  getActiveMazeTreeCount(): number {
    return this.mazeTrees.length;
  }

  isCyberTractorActive(): boolean {
    return this.cyberTractor.active;
  }

  onLocaleChange() {
    const loc = getLocale();
    if (this.vladimirRedLine.active && this.vladimirRedLine.textObj) {
      const lbl = getRedLineBluffLabel(this.vladimirRedLine.step, loc);
      this.vladimirRedLine.label = lbl;
      this.vladimirRedLine.textObj.setText(lbl);
    }
    if (this.vladimirChest.active && this.vladimirChest.labelObj) {
      if (this.vladimirChest.opened) {
        const chest = getVladimirChestItem(loc);
        this.vladimirChest.labelObj.setText(`${chest.name}\n${chest.effect}`);
      } else {
        this.vladimirChest.labelObj.setText(pick(ENEMY_COPY.vladimirGoldenChestLabel, loc));
      }
    }
    const fakeKey = `fake_bubble_${loc}`;
    if (this.ctx.player.scene.textures.exists(fakeKey)) {
      const displayList = this.ctx.player.scene.children.list;
      for (let i = 0; i < displayList.length; i++) {
        const obj = displayList[i];
        if (
          obj instanceof Phaser.GameObjects.Sprite &&
          obj.active &&
          obj.texture.key.startsWith("fake_bubble")
        ) {
          obj.setTexture(fakeKey);
        }
      }
    }
  }

  getActiveBoss(): BossInfo | null {
    const loc = getLocale();
    if (this.seagalSprite?.active) {
      const e = this.ed(this.seagalSprite);
      const phase: SeagalPhase = e.seagalPhase ?? getSeagalPhase(e.hp, e.max);
      const defeated = Boolean(e.seagalDefeated);
      const staggered = (e.seagalStaggerT ?? 0) > 0;
      return {
        name: getSeagalBossTitle(phase, defeated, loc),
        kind: "seagal",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: true,
        staggered: staggered || defeated,
        staggerLabel: defeated
          ? getSeagalDefeatBanner(loc)
          : staggered
            ? (e.seagalStaggerLabel ?? getSeagalStaggerBanner("decoy", loc))
            : undefined,
        seagalPhase: phase,
        seagalPhaseLabel: getSeagalPhaseLabel(phase, loc),
        seagalStanding: phase === 3,
        seagalPassportOrbs: e.seagalPassportOrbs ?? 0,
        seagalChannelingCarrot: (e.seagalCarrotT ?? 0) > 0,
        seagalDefeated: defeated,
      };
    }
    if (this.historianSprite?.active) {
      const e = this.ed(this.historianSprite);
      const floor = e.historianFloor ?? getHistorianFloor(e.hp / Math.max(1, e.max));
      const staggered = (e.historianStaggerT ?? 0) > 0;
      const whirlpoolActive = (e.historianWhirlpoolT ?? 0) > 0;
      const hotlineActive = Boolean(e.historianHotlineActive);
      return {
        name: getHistorianBossTitle({
          floor,
          staggered,
          whirlpoolStagger: whirlpoolActive,
          hotlineActive,
          locale: loc,
        }),
        kind: "historian_vlad",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: false,
        staggered,
        staggerLabel: e.historianStaggerLabel,
        historianFloor: floor,
        historianFloorLabel: getHistorianFloorLabel(floor, loc),
        historianHotlineActive: hotlineActive,
        historianCallDurationSec: Math.round(e.historianCallTimer ?? 0),
        historianWhirlpoolActive: whirlpoolActive,
        historianSpotlightActive: (e.historianSpotlightT ?? 0) > 0,
        historianCollapsing: (e.historianCollapseT ?? 0) > 0,
      };
    }
    if (this.vladimirSprite?.active) {
      const e = this.ed(this.vladimirSprite);
      const phase: VladimirPhase = e.vladimirPhase ?? getVladimirPhase(e.hp, e.max);
      const escaping = Boolean(e.vladimirEscaping);
      const stunned = (e.vladimirStunT ?? 0) > 0;
      let washersAlive = 0;
      for (let i = 0; i < this.vladimirWashers.length; i++) {
        if (this.vladimirWashers[i]!.active) washersAlive++;
      }
      let clonesAlive = 0;
      for (let i = 0; i < this.vladimirClones.length; i++) {
        if (this.vladimirClones[i]!.active) clonesAlive++;
      }
      const threeDayRem = Math.max(0, e.vladimirThreeDayT ?? VLADIMIR_THREE_DAY_CYCLE_SEC);
      const daysDisplay = Math.max(
        1,
        Math.min(3, Math.ceil((threeDayRem / VLADIMIR_THREE_DAY_CYCLE_SEC) * 3)),
      );
      const prefix = pick(VLADIMIR_COPY.countdownPrefix, loc);
      const dayUnit = plural(loc, daysDisplay, pick(VLADIMIR_COPY.dayForms, loc));
      const threeDayLabel = `${prefix} ${daysDisplay} ${dayUnit}`;
      return {
        name: getVladimirBossTitle(phase, escaping, loc),
        kind: "vladimir",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: true,
        staggered: stunned || escaping,
        staggerLabel: escaping
          ? pick(VLADIMIR_COPY.defeatBanner, loc)
          : stunned
            ? interpolate(pick(ENEMY_COPY.vladimirStunnedBar, loc), {
                sec: (e.vladimirStunT ?? 0).toFixed(1),
              })
            : undefined,
        vladimirPhase: phase,
        vladimirPhaseLabel: getVladimirPhaseLabel(phase, loc),
        vladimirWashersActive: washersAlive,
        vladimirThreeDayLabel: phase === 2 ? threeDayLabel : undefined,
        vladimirThreeDayPct:
          phase === 2
            ? Math.max(0, Math.min(1, threeDayRem / VLADIMIR_THREE_DAY_CYCLE_SEC))
            : undefined,
        vladimirTractorIncoming:
          phase === 2 && (this.vladimirTractor.active || this.vladimirTractor.warningT > 0),
        vladimirClonesAlive: phase === 3 ? clonesAlive : undefined,
        vladimirEscaping: escaping,
      };
    }
    if (this.balloonTankSprite?.active) {
      const e = this.ed(this.balloonTankSprite);
      const surrendering = Boolean(e.balloonTankSurrendering);
      const hitsTaken = e.balloonTankHitsTaken ?? 0;
      const stage =
        e.balloonTankStage ??
        resolveBalloonTankStage({
          hp: e.hp,
          maxHp: e.max,
          hitsTaken,
          surrendering,
        });
      return {
        name: formatBalloonTankBossTitle(stage, loc),
        kind: "balloon_tank",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: true,
        staggered: surrendering,
        staggerLabel: surrendering
          ? pick(ENEMY_COPY.balloonSurrenderBar, loc)
          : stage === "sagging"
            ? pick(ENEMY_COPY.balloonSaggingBar, loc)
            : undefined,
        balloonTankStage: stage,
        balloonTankCrest: getBalloonTankCrest(stage, loc),
        balloonTankPhaseLabel: getBalloonTankPhaseLabel(stage, loc),
        balloonTankHitsTaken: hitsTaken,
        balloonTankSurrendering: surrendering,
      };
    }
    if (this.kadyrovSprite?.active) {
      const e = this.ed(this.kadyrovSprite);
      const phase = e.kadyrovPhase ?? resolveKadyrovPhase(e.hp, e.max);
      const cybertruckTrapped = (e.kadyrovCybertruckTrappedT ?? 0) > 0;
      const cybertruckActive = Boolean(e.kadyrovCybertruckActive);
      const pradaSlip = (e.kadyrovPradaSlipT ?? 0) > 0;
      const strategicRetreat = (e.kadyrovRetreatT ?? 0) > 0;
      const hologramActive = Boolean(e.kadyrovHologramActive && !e.kadyrovHologramRevealed);
      const staggered = cybertruckTrapped || pradaSlip;
      return {
        name: formatKadyrovBossTitle(
          {
            phase,
            cybertruckActive,
            cybertruckTrapped,
            pradaSlipStunned: pradaSlip,
            strategicRetreat,
            hologramActive,
          },
          loc,
        ),
        kind: "kadyrov",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: true,
        staggered,
        staggerLabel: cybertruckTrapped
          ? pick(ENEMY_COPY.kadyrovCybertruckBar, loc)
          : pradaSlip
            ? pick(ENEMY_COPY.kadyrovPradaBar, loc)
            : strategicRetreat
              ? pick(ENEMY_COPY.kadyrovRetreatBar, loc)
              : undefined,
        kadyrovPhase: phase,
        kadyrovPhaseLabel: getKadyrovPhaseLabel(phase, loc),
        kadyrovEgoShield: e.kadyrovEgoShield ?? 0,
        kadyrovBonusMedals: e.kadyrovBonusMedals ?? 0,
        kadyrovCybertruckActive: cybertruckActive,
        kadyrovCybertruckTrapped: cybertruckTrapped,
        kadyrovPradaSlip: pradaSlip,
        kadyrovStrategicRetreat: strategicRetreat,
        kadyrovHologramActive: hologramActive,
      };
    }
    if (this.catherineSprite?.active) {
      const e = this.ed(this.catherineSprite);
      const phase = e.catherinePhase ?? resolveCatherinePhase(e.hp, e.max);
      const staggered = (e.catherineStunT ?? 0) > 0;
      const tractorSlowed = (e.catherineTractorSlowT ?? 0) > 0;
      const gearsExposed = (e.catherineGearExposeT ?? 0) > 0 && !staggered;
      return {
        name: pick(
          {
            en: "CATHERINE II THE GREAT (CARS-BOT 3000)",
            cs: "KATEŘINA II. VELIKÁ (CARS-BOT 3000)",
            uk: "КАТЕРИНА II ВЕЛИКА (CARS-BOT 3000)",
          },
          loc,
        ),
        kind: "catherine",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: true,
        staggered,
        catherinePhase: phase,
        catherinePhaseLabel: getCatherinePhaseLabel(phase, loc),
        catherineGearsExposed: gearsExposed,
        catherineTractorSlowed: tractorSlowed,
      };
    }
    if (this.babaSprite?.active) {
      const e = this.ed(this.babaSprite);
      const phase = e.babaPhase ?? resolveBabaYagaPhase(e.hp, e.max);
      const stage = e.babaStage ?? resolveBabaYagaStage(e.hp, e.max);
      const staggered = (e.babaStaggerT ?? 0) > 0;
      return {
        name: staggered
          ? pick(ENEMY_COPY.babaStaggeredBar, loc)
          : stage === "hut_mech"
            ? phase === "critical"
              ? pick(ENEMY_COPY.babaS2CritBar, loc)
              : pick(ENEMY_COPY.babaS2Bar, loc)
            : phase === "overdrive"
              ? pick(ENEMY_COPY.babaS1OverBar, loc)
              : pick(ENEMY_COPY.babaS1Bar, loc),
        kind: "babayaga",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: true,
        staggered,
        babaStage: stage,
      };
    }

    if (this.volokovSprite?.active) {
      const e = this.ed(this.volokovSprite);
      const phase = e.volokovPhase ?? resolveVolokovPhase(e.hp, e.max);
      const stage = e.volokovStage ?? resolveVolokovStage(e.hp, e.max);
      const staggered = (e.volokovStaggerT ?? 0) > 0;
      return {
        name: staggered
          ? pick(ENEMY_COPY.volokovStaggeredBar, loc)
          : phase === "dismounted"
            ? pick(ENEMY_COPY.volokovDismountBar, loc)
            : phase === "overdrive"
              ? pick(ENEMY_COPY.volokovOverdriveBar, loc)
              : pick(ENEMY_COPY.volokovNormalBar, loc),
        kind: "volokov",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: true,
        staggered,
        stage,
      };
    }

    if (this.mechSprite?.active) {
      const e = this.ed(this.mechSprite);
      const phase = e.mechPhase ?? resolveMechPhase(e.hp, e.max);
      const staggerKind: MechStaggerKind =
        (e.mechStaggerT ?? 0) > 0 ? (e.mechStaggerKind ?? "bunker_wifi_emp_jam") : "none";
      const staggered = staggerKind !== "none";
      return {
        name: getMechBossTitle(phase, staggerKind, loc),
        kind: "mech",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: true,
        staggered,
        mechPhase: phase,
        staggerLabel:
          staggerKind === "table_decoy_trip"
            ? pick(ENEMY_COPY.mechTableTripBar, loc)
            : staggered
              ? pick(ENEMY_COPY.mechWifiJamBar, loc)
              : undefined,
      };
    }

    if (this.prigozhinSprite?.active) {
      const e = this.ed(this.prigozhinSprite);
      const pPhase = e.prigozhinPhase ?? getPrigozhinPhase(e.hp / Math.max(1, e.max));
      const staggered = (e.prigozhinStaggerT ?? 0) > 0;
      return {
        name: formatPrigozhinBossTitle(pPhase, staggered, loc),
        kind: "prigozhin",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: true,
        staggered,
        prigozhinPhase: pPhase,
        staggerLabel: staggered ? pick(ENEMY_COPY.prigozhinHammerJamBar, loc) : undefined,
      };
    }

    let nearestTarget: Phaser.Physics.Arcade.Sprite | null = null;
    let nearestDistSq = Infinity;
    let targetCount = 0;
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (!s.active) continue;
      const e = this.ed(s);
      if (e.missionTarget) {
        targetCount++;
        const dx = s.x - px;
        const dy = s.y - py;
        const dSq = dx * dx + dy * dy;
        if (dSq < nearestDistSq) {
          nearestDistSq = dSq;
          nearestTarget = s;
        }
      }
    }

    if (nearestTarget) {
      const e = this.ed(nearestTarget);
      const isGen = e.kind === "general";
      if (isGen) {
        const tIdx = Math.max(
          1,
          Math.min(3, e.generalTargetIdx ?? e.missionTargetIdx ?? 1),
        ) as GeneralTargetIndex;
        const staggered = (e.generalStaggerT ?? 0) > 0;
        const sKind =
          e.generalStaggerKind === "laundry_day_ko" ? "laundry_day_ko" : "parade_disgrace";
        return {
          name: formatGeneralBossTitle(tIdx, staggered, sKind),
          kind: "general",
          hp: Math.max(0, Math.round(e.hp)),
          maxHp: Math.max(1, Math.round(e.max)),
          isFinale: false,
          staggered,
          targetIdx: tIdx,
          staggerLabel: staggered
            ? sKind === "laundry_day_ko"
              ? "LAUNDRY DAY KO +60% DMG"
              : "PARADE DISGRACE +50% DMG"
            : undefined,
          extraCount: targetCount > 1 ? targetCount - 1 : 0,
        };
      }
      const vIdx = Math.max(
        1,
        Math.min(3, e.s400VariantIdx ?? e.missionTargetIdx ?? 1),
      ) as S400VariantIndex;
      const staggered = (e.s400StaggerT ?? 0) > 0;
      const hoseSevered = (e.s400HoseSeveredT ?? 0) > 0;
      let activeBlowers = 0;
      for (let bi = 0; bi < this.s400Blowers.length; bi++) {
        if (this.s400Blowers[bi]!.active) activeBlowers++;
      }
      return {
        name: formatS400BossTitle(vIdx, staggered, hoseSevered),
        kind: "boss",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: false,
        staggered: staggered || hoseSevered,
        targetIdx: vIdx,
        s400BlowersActive: activeBlowers,
        staggerLabel: hoseSevered
          ? "BLOWER HOSE SEVERED +45% DMG"
          : staggered
            ? "PSHHHHHT! AIR LEAK +35% DMG"
            : undefined,
        extraCount: targetCount > 1 ? targetCount - 1 : 0,
      };
    }

    if (this.currentBossSprite?.active) {
      const e = this.ed(this.currentBossSprite);
      const vIdx = Math.max(1, Math.min(3, e.s400VariantIdx ?? 1)) as S400VariantIndex;
      const staggered = (e.s400StaggerT ?? 0) > 0;
      const hoseSevered = (e.s400HoseSeveredT ?? 0) > 0;
      return {
        name: formatS400BossTitle(vIdx, staggered, hoseSevered),
        kind: "boss",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: false,
        staggered: staggered || hoseSevered,
        targetIdx: vIdx,
      };
    }
    for (const s of this.activeEnemies) {
      if (s.active) {
        const e = this.ed(s);
        if (e.kind === "boss") {
          this.currentBossSprite = s;
          const vIdx = Math.max(1, Math.min(3, e.s400VariantIdx ?? 1)) as S400VariantIndex;
          return {
            name: formatS400BossTitle(
              vIdx,
              (e.s400StaggerT ?? 0) > 0,
              (e.s400HoseSeveredT ?? 0) > 0,
            ),
            kind: "boss",
            hp: Math.max(0, Math.round(e.hp)),
            maxHp: Math.max(1, Math.round(e.max)),
            isFinale: false,
            targetIdx: vIdx,
          };
        }
      }
    }
    return null;
  }

  ed(s: Phaser.Physics.Arcade.Sprite): EData {
    let d = s.getData("ed") as EData | undefined;
    if (!d) {
      d = {
        kind: "conscript",
        hp: 1,
        max: 1,
        speed: 40,
        touch: 6,
        id: 0,
        axis: "h",
        face: 1,
        shoot: 1,
        vx: 1,
        vy: 0,
        aim: 0,
        hitCd: 0,
      };
      s.setData("ed", d);
    }
    return d;
  }

  activeCount(): number {
    return this._activeCount;
  }

  living(): Phaser.Physics.Arcade.Sprite[] {
    return this.activeEnemies;
  }

  getEnemyCombatInfo(sprite: Phaser.Physics.Arcade.Sprite): {
    kind: Kind;
    stageOrPhase?: string | number;
    isBoss: boolean;
  } {
    const e = this.ed(sprite);
    let stageOrPhase: string | number | undefined;
    if (e.kind === "volokov") stageOrPhase = e.volokovStage ?? "truck";
    else if (e.kind === "babayaga") stageOrPhase = e.babaStage ?? "mortar";
    else if (e.kind === "kadyrov") {
      stageOrPhase = e.kadyrovCybertruckActive ? "cybertruck" : (e.kadyrovPhase ?? 1);
    } else if (e.kind === "historian_vlad") stageOrPhase = e.historianFloor ?? 5;
    else if (e.kind === "vladimir") stageOrPhase = e.vladimirPhase ?? 1;
    return {
      kind: e.kind,
      stageOrPhase,
      isBoss: this.isMissionBossSprite(e) || isPrankBossKind(e.kind),
    };
  }

  stunRegularEnemy(sprite: Phaser.Physics.Arcade.Sprite, sec: number) {
    if (!sprite.active) return;
    const e = this.ed(sprite);
    if (this.isMissionBossSprite(e) || isPrankBossKind(e.kind)) return;
    e.roleStunT = Math.max(e.roleStunT ?? 0, sec);
  }

  applyPickleJarEffect(x: number, y: number, stunRadius: number, stunSec: number): number {
    const r2 = stunRadius * stunRadius;
    let stunned = 0;
    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (!s.active) continue;
      const e = this.ed(s);
      if (!isPickleJarHunterKind(e.kind)) continue;
      const dx = s.x - x;
      const dy = s.y - y;
      if (dx * dx + dy * dy <= r2) {
        this.stunRegularEnemy(s, stunSec);
        this.ctx.sparks?.(s.x, s.y, 6, [0x2dd4bf, 0xffd60a, 0xffffff], 40, 120);
        stunned++;
      }
    }
    return stunned;
  }

  findBestTractorTargetCluster(playerX: number, playerY: number): { x: number; y: number } | null {
    let bestArmor: Phaser.Physics.Arcade.Sprite | null = null;
    let bestArmorScore = -Infinity;
    let fallbackBoss: Phaser.Physics.Arcade.Sprite | null = null;
    let fallbackRegular: Phaser.Physics.Arcade.Sprite | null = null;
    let bestRegDistSq = Infinity;

    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (!s.active || !this.isEnemyVisibleOnScreen(s, 80)) continue;
      const e = this.ed(s);
      const sepY = Math.abs(s.y - playerY);
      const distSq = (s.x - playerX) * (s.x - playerX) + (s.y - playerY) * (s.y - playerY);

      if (isArmoredTractorTarget(e.kind)) {
        const score = (sepY >= 120 ? 100000 : 0) - distSq * 0.01;
        if (score > bestArmorScore) {
          bestArmorScore = score;
          bestArmor = s;
        }
      } else if (this.isMissionBossSprite(e)) {
        if (!fallbackBoss) fallbackBoss = s;
      } else if (distSq < bestRegDistSq) {
        bestRegDistSq = distSq;
        fallbackRegular = s;
      }
    }

    const chosen = bestArmor ?? fallbackBoss ?? fallbackRegular;
    return chosen ? { x: chosen.x, y: chosen.y } : null;
  }

  applyTractorSweepHit(
    tx: number,
    ty: number,
    halfWidth: number,
    hitIds: Int32Array,
    hitCount: number,
    dmgMul: number,
  ): { hitCount: number; armoredHit: number; bossTugged: boolean } {
    let nextCount = hitCount;
    let armoredHit = 0;
    let bossTugged = false;
    const hwSq = halfWidth * halfWidth;

    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (!s.active) continue;
      const dx = s.x - tx;
      const dy = s.y - ty;
      if (dx * dx + dy * dy > hwSq) continue;

      const e = this.ed(s);
      let seen = false;
      for (let h = 0; h < nextCount; h++) {
        if (hitIds[h] === e.id) {
          seen = true;
          break;
        }
      }
      if (seen) continue;
      if (nextCount < hitIds.length) {
        hitIds[nextCount] = e.id;
        nextCount++;
      }

      if (this.isMissionBossSprite(e)) {
        if (!isPrankBossKind(e.kind) && this.isEnemyVisibleOnScreen(s)) {
          e.tractorTugT = Math.max(e.tractorTugT ?? 0, TRACTOR_SWEEP_BOSS_TUG_SEC);
          this.ctx.sparks?.(s.x, s.y, 10, [0x0284c7, 0xfacc15, 0xffffff], 50, 150);
          bossTugged = true;
        }
        continue;
      }

      const armored = isArmoredTractorTarget(e.kind);
      const baseDmg = armored ? TRACTOR_SWEEP_ARMOR_DMG : TRACTOR_SWEEP_INFANTRY_DMG;
      if (armored) armoredHit++;
      const pushY = s.y >= ty ? 240 : -240;
      this.damageEnemy(s, baseDmg * dmgMul, 220, pushY, armored);
    }

    return { hitCount: nextCount, armoredHit, bossTugged };
  }

  applyBonkSquadHit(
    x: number,
    y: number,
    radius: number,
    dmgMul: number,
    bonkedBossIds: Int32Array,
    bonkedBossCount: number,
  ): {
    hit: boolean;
    isBoss: boolean;
    bonkedBossCount: number;
    hx: number;
    hy: number;
  } {
    const r2 = radius * radius;
    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (!s.active) continue;
      const dx = s.x - x;
      const dy = s.y - y;
      if (dx * dx + dy * dy > r2) continue;

      const e = this.ed(s);
      if (this.isMissionBossSprite(e)) {
        if (!this.isEnemyVisibleOnScreen(s)) continue;
        let seen = false;
        for (let b = 0; b < bonkedBossCount; b++) {
          if (bonkedBossIds[b] === e.id) {
            seen = true;
            break;
          }
        }
        if (seen) continue;
        let nextBossCount = bonkedBossCount;
        if (nextBossCount < bonkedBossIds.length) {
          bonkedBossIds[nextBossCount] = e.id;
          nextBossCount++;
        }
        this.ctx.clearHostileBulletsInRadius?.(s.x, s.y, 240);
        if ((e.vladimirStunT ?? 0) > 0) e.vladimirStunT! += BONK_BOSS_STAGGER_EXTEND_SEC;
        if ((e.catherineStunT ?? 0) > 0) e.catherineStunT! += BONK_BOSS_STAGGER_EXTEND_SEC;
        if ((e.babaStaggerT ?? 0) > 0) e.babaStaggerT! += BONK_BOSS_STAGGER_EXTEND_SEC;
        if ((e.volokovStaggerT ?? 0) > 0) e.volokovStaggerT! += BONK_BOSS_STAGGER_EXTEND_SEC;
        if ((e.mechStaggerT ?? 0) > 0) e.mechStaggerT! += BONK_BOSS_STAGGER_EXTEND_SEC;
        if ((e.prigozhinStaggerT ?? 0) > 0) e.prigozhinStaggerT! += BONK_BOSS_STAGGER_EXTEND_SEC;
        if ((e.s400StaggerT ?? 0) > 0) e.s400StaggerT! += BONK_BOSS_STAGGER_EXTEND_SEC;
        this.ctx.sparks?.(s.x, s.y, 10, [0xffd60a, 0xf97316, 0xffffff], 50, 160);
        return { hit: true, isBoss: true, bonkedBossCount: nextBossCount, hx: s.x, hy: s.y };
      }

      e.squashT = BONK_SQUASH_SEC;
      if (e.kind === "riot") {
        e.panicT = Math.max(e.panicT ?? 0, 2.2);
      }
      this.damageEnemy(s, BONK_SQUAD_DMG * dmgMul, 160, -140, false);
      this.ctx.sparks?.(s.x, s.y, 8, [0xffd60a, 0xf97316, 0xffffff], 45, 140);
      return { hit: true, isBoss: false, bonkedBossCount, hx: s.x, hy: s.y };
    }
    return { hit: false, isBoss: false, bonkedBossCount, hx: x, hy: y };
  }

  applyKlidMegaphoneWave(x: number, y: number, radius: number, stunSec: number): number {
    const r2 = radius * radius;
    let saluting = 0;
    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (!s.active) continue;
      const e = this.ed(s);
      if (this.isMissionBossSprite(e) || isPrankBossKind(e.kind)) continue;
      const dx = s.x - x;
      const dy = s.y - y;
      if (dx * dx + dy * dy <= r2) {
        e.saluteStunT = Math.max(e.saluteStunT ?? 0, stunSec);
        this.ctx.sparks?.(s.x, s.y - 12, 4, [0x38bdf8, 0xffd60a, 0xffffff], 30, 90);
        saluting++;
      }
    }
    return saluting;
  }

  findPiggyBarrageTarget(
    decoyActive: boolean,
    decoyX: number,
    decoyY: number,
    playerX: number,
    playerY: number,
  ): { x: number; y: number } {
    if (
      decoyActive &&
      Math.hypot(decoyX - playerX, decoyY - playerY) >= PIGGY_MIN_PLAYER_CLEARANCE
    ) {
      return { x: decoyX, y: decoyY };
    }
    let best: Phaser.Physics.Arcade.Sprite | null = null;
    let bestScore = -Infinity;
    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (!s.active || !this.isEnemyVisibleOnScreen(s, 60)) continue;
      const d = Math.hypot(s.x - playerX, s.y - playerY);
      if (d < PIGGY_MIN_PLAYER_CLEARANCE) continue;
      const e = this.ed(s);
      const score = (this.isMissionBossSprite(e) ? 200 : 50) - d * 0.1;
      if (score > bestScore) {
        bestScore = score;
        best = s;
      }
    }
    if (best) return { x: best.x, y: best.y };
    const ang = Math.random() * Math.PI * 2;
    return {
      x: Math.max(120, Math.min(3480, playerX + Math.cos(ang) * 240)),
      y: Math.max(120, Math.min(3480, playerY + Math.sin(ang) * 240)),
    };
  }

  pullNonBossToward(
    sprite: Phaser.Physics.Arcade.Sprite,
    tx: number,
    ty: number,
    strength: number,
    dt: number,
  ) {
    if (!sprite.active) return;
    const e = this.ed(sprite);
    if (this.isMissionBossSprite(e) || isPrankBossKind(e.kind)) return;
    const dx = tx - sprite.x;
    const dy = ty - sprite.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= 6) return;
    const step = Math.min(dist - 4, strength * dt);
    sprite.x = Math.max(36, Math.min(3600 - 36, sprite.x + (dx / dist) * step));
    sprite.y = Math.max(36, Math.min(3600 - 36, sprite.y + (dy / dist) * step));
  }

  isMissionBossSprite(e: EData): boolean {
    if (isPrankBossKind(e.kind)) return false;
    if (e.kind === "vladimir" && e.vladimirClone) return false;
    return isMissionBossKind(e.kind, Boolean(e.missionTarget));
  }

  isEnemyVisibleOnScreen(
    sprite: Phaser.Physics.Arcade.Sprite,
    margin = BOSS_VIEWPORT_MARGIN_PX,
  ): boolean {
    const cam = this.ctx.cam;
    if (!cam) return true;
    const wv = cam.worldView;
    const zoom = cam.zoom || 1;
    const hasView = wv && wv.width > 0 && wv.height > 0;
    const viewLeft = hasView ? wv.left : cam.scrollX;
    const viewRight = hasView ? wv.right : cam.scrollX + cam.width / zoom;
    const viewTop = hasView ? wv.top : cam.scrollY;
    const viewBottom = hasView ? wv.bottom : cam.scrollY + cam.height / zoom;
    return isBossOnScreen({
      x: sprite.x,
      y: sprite.y,
      viewLeft,
      viewRight,
      viewTop,
      viewBottom,
      margin,
    });
  }

  nearest(x: number, y: number, bossOk: boolean) {
    let best: Phaser.Physics.Arcade.Sprite | null = null;
    let bestD = Infinity;
    const living = this.activeEnemies;
    const len = living.length;
    if (len === 0) return null;

    for (let i = 0; i < len; i++) {
      const s = living[i]!;
      const e = this.ed(s);
      const ek = e.kind;
      if (this.isMissionBossSprite(e) && !this.isEnemyVisibleOnScreen(s)) {
        continue;
      }
      if (
        !bossOk &&
        (ek === "boss" ||
          ek === "prigozhin" ||
          ek === "mech" ||
          ek === "volokov" ||
          ek === "babayaga" ||
          ek === "catherine" ||
          ek === "kadyrov" ||
          ek === "balloon_tank") &&
        len > 1
      ) {
        continue;
      }
      const dx = s.x - x;
      const dy = s.y - y;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = s;
        if (bestD < 900) return best;
      }
    }
    return best;
  }

  toughest() {
    let best: Phaser.Physics.Arcade.Sprite | null = null;
    let hp = -1;
    const living = this.activeEnemies;
    for (let i = 0; i < living.length; i++) {
      const s = living[i]!;
      const e = this.ed(s);
      if (this.isMissionBossSprite(e) && !this.isEnemyVisibleOnScreen(s)) {
        continue;
      }
      if (e.hp > hp) {
        hp = e.hp;
        best = s;
      }
    }
    return best;
  }

  covertTarget(x: number, y: number): Phaser.Physics.Arcade.Sprite | null {
    return findCovertPriorityTarget(x, y, this.activeEnemies, (s) => {
      const e = this.ed(s);
      if (this.isMissionBossSprite(e) && !this.isEnemyVisibleOnScreen(s)) {
        return "conscript";
      }
      return e.kind;
    });
  }

  /**
   * Finds the enemy surrounded by the densest nearby cluster inside camera range
   * so Czech 155mm artillery shells slam into juicy formations instead of lone stragglers.
   */
  findClusterTarget(px: number, py: number, maxRange = 540): { x: number; y: number } | null {
    const living = this.activeEnemies;
    const len = living.length;
    if (len === 0) return null;
    const maxRangeSq = maxRange * maxRange;
    let bestX = 0;
    let bestY = 0;
    let bestScore = -1;
    const stride = len > 40 ? 2 : 1;

    for (let i = 0; i < len; i += stride) {
      const cand = living[i]!;
      if (!cand.active) continue;
      const candE = this.ed(cand);
      if (this.isMissionBossSprite(candE) && !this.isEnemyVisibleOnScreen(cand)) {
        continue;
      }
      const cdx = cand.x - px;
      const cdy = cand.y - py;
      if (cdx * cdx + cdy * cdy > maxRangeSq) continue;
      let score = 1;
      for (let j = 0; j < len; j += stride) {
        if (i === j) continue;
        const other = living[j]!;
        const dx = other.x - cand.x;
        const dy = other.y - cand.y;
        if (dx * dx + dy * dy <= 115 * 115) score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        bestX = cand.x;
        bestY = cand.y;
      }
    }
    if (bestScore < 0) {
      const fallback = this.nearest(px, py, true);
      return fallback ? { x: fallback.x, y: fallback.y } : null;
    }
    return { x: bestX, y: bestY };
  }

  countNear(x: number, y: number, radius: number): number {
    const rSq = radius * radius;
    const living = this.activeEnemies;
    let count = 0;
    for (let i = 0; i < living.length; i++) {
      const s = living[i]!;
      if (!s.active) continue;
      const dx = s.x - x;
      const dy = s.y - y;
      if (dx * dx + dy * dy <= rSq) count += 1;
    }
    return count;
  }

  pressure() {
    const mission = getMissionDef(this.ctx.getMissionId());
    const mul = this.endlessMode ? 1.25 : mission.pressureMul;
    return computePressure(this.ctx.getTimeSurvived()) * mul;
  }

  damageScale() {
    const eliteMods = getEliteDifficultyModifiers(Boolean(this.ctx.isEliteMode?.()));
    return computeEnemyDamageScale(this.ctx.getTimeSurvived()) * eliteMods.hostileDmgMul;
  }

  rollKind(): Kind {
    const mission = getMissionDef(this.ctx.getMissionId());
    return rollHostileKind(
      mission,
      this.ctx.getTimeSurvived(),
      this.endlessMode,
      Math.random,
      this.ctx.getUnlockedHostiles?.(),
    );
  }

  // Ensure free pool slots for vital spawns (like bosses) by recycling distant grunts
  private ensureFreeSlots(needed: number) {
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    while (
      (this._activeCount + needed >= 650 || this.enemies.countActive(true) + needed >= 685) &&
      this._activeCount > 0 &&
      needed > 0
    ) {
      // Find furthest basic conscript or tiktok
      let furthest: Phaser.Physics.Arcade.Sprite | null = null;
      let maxD = 0;
      for (const s of this.activeEnemies) {
        if (!s.active) continue;
        const ed = this.ed(s);
        if (
          ed.kind === "boss" ||
          ed.kind === "prigozhin" ||
          ed.kind === "mech" ||
          ed.kind === "volokov" ||
          ed.kind === "babayaga" ||
          ed.missionTarget
        )
          continue;
        const d = (s.x - px) * (s.x - px) + (s.y - py) * (s.y - py);
        if (d > maxD) {
          maxD = d;
          furthest = s;
        }
      }
      if (furthest) {
        this.killEnemy(furthest, false);
        needed--;
      } else {
        break;
      }
    }
  }

  spawnEnemy(kind: Kind) {
    const cam = this.ctx.cam;
    const dist = (Math.max(cam.width, cam.height) * 0.62) / cam.zoom;
    const ang = Math.random() * Math.PI * 2;
    let x = this.ctx.player.x + Math.cos(ang) * dist;
    let y = this.ctx.player.y + Math.sin(ang) * dist;
    x = clamp(x, 120, 3600 - 120);
    y = clamp(y, 120, 3600 - 120);
    if (Math.hypot(x - this.ctx.player.x, y - this.ctx.player.y) < 140) {
      x = clamp(this.ctx.player.x + (Math.random() < 0.5 ? -1 : 1) * 260, 120, 3600 - 120);
      y = clamp(this.ctx.player.y + (Math.random() < 0.5 ? -1 : 1) * 260, 120, 3600 - 120);
    }
    this.birth(kind, x, y);
  }

  spawnBatch(kind: Kind, count: number, cap: number) {
    const cam = this.ctx.cam;
    const baseDist = (Math.max(cam.width, cam.height) * 0.6) / cam.zoom;
    const baseAng = Math.random() * Math.PI * 2;

    for (let i = 0; i < count && this._activeCount < cap; i++) {
      const spreadAng = baseAng + (i - (count - 1) / 2) * 0.16 + (Math.random() - 0.5) * 0.08;
      const dist = baseDist + (Math.random() - 0.5) * 60;
      let x = this.ctx.player.x + Math.cos(spreadAng) * dist;
      let y = this.ctx.player.y + Math.sin(spreadAng) * dist;
      x = clamp(x, 120, 3600 - 120);
      y = clamp(y, 120, 3600 - 120);
      this.birth(kind, x, y);
    }
  }

  spawnMissionGeneral(zeroBasedIdx = 0, mission = getMissionDef(this.ctx.getMissionId())) {
    this.ensureFreeSlots(14);
    const cam = this.ctx.cam;
    const dist = Math.min(420, (Math.min(cam.width, cam.height) * 0.46) / (cam.zoom || 1));
    const ang = Math.random() * Math.PI * 2;
    const { x, y } = computeSafeBossSpawnPoint(
      this.ctx.player.x,
      this.ctx.player.y,
      dist,
      ang,
      3600,
      180,
      300,
    );

    const targetIdx = Math.max(1, Math.min(3, zeroBasedIdx + 1)) as GeneralTargetIndex;
    const spec = getGeneralArchetypeSpec(targetIdx);
    const s = this.birth("general", x, y);
    const targetName = mission.targetNames[zeroBasedIdx] ?? `${spec.callsign} (${spec.subtitle})`;
    if (s) {
      const genHp = computeMissionGeneralHp(zeroBasedIdx, this.pressure());
      const baseTex = KIND_TEX.general;
      const initTex = s.scene.textures.exists(`${baseTex}_r_0`) ? `${baseTex}_r_0` : baseTex;
      this.ctx.dress(s, initTex, 132, 0.42);
      const e = this.ed(s);
      e.hp = genHp;
      e.max = genHp;
      e.speed = spec.baseSpeed;
      e.shoot = 2.2;
      e.enraged = false;
      e.missionTarget = true;
      e.missionTargetIdx = targetIdx;
      e.missionTargetName = targetName;
      e.entranceGraceT = BOSS_ENTRANCE_GRACE_SEC;
      e.phaseGateInvulnT = 0;
      e.phaseGatesCrossed = 0;
      e.rollingDmg1s = 0;
      e.generalTargetIdx = targetIdx;
      e.generalSpecialCd = spec.specialCooldownSec * 0.65;
      e.generalStaggerT = 0;
      e.generalStaggerCd = 0;
      e.generalAuraSuppressedT = 0;
      e.generalStaggerKind = "none";
    }

    // Archetype-specific Escort Guard Formation around the Enemy General
    const escortCount = 3 + zeroBasedIdx;
    for (let i = 0; i < escortCount; i++) {
      const escortAng = (i / escortCount) * Math.PI * 2;
      this.birth(
        i % 2 === 0 ? "riot" : "conscript",
        clamp(x + Math.cos(escortAng) * 84, 120, 3600 - 120),
        clamp(y + Math.sin(escortAng) * 84, 120, 3600 - 120),
      );
    }
    if (targetIdx === 2) {
      this.birth("turtle", clamp(x - 104, 120, 3480), clamp(y + 42, 120, 3480));
      this.birth("bukhanka", clamp(x + 95, 120, 3480), clamp(y - 60, 120, 3480));
    } else if (targetIdx === 3) {
      this.birth("bear", clamp(x - 96, 120, 3480), clamp(y - 54, 120, 3480));
      this.birth("bear", clamp(x + 96, 120, 3480), clamp(y + 54, 120, 3480));
    }

    synth.siren();
    this.ctx.shakeCam(280, 0.015);
    this.ctx.floater(
      this.ctx.player.x,
      this.ctx.player.y - 72,
      `[!] TARGET ${targetIdx}/${mission.targetCount}: ${spec.callsign}!`,
      "#facc15",
    );
    if (this.ctx.banner) {
      this.ctx.banner(
        `TARGET ${targetIdx}/${mission.targetCount}: ${spec.callsign} (${spec.subtitle}) — ${
          targetIdx === 3
            ? "BAIT LOOTER SPRINT INTO DECOY FOR LAUNDRY DAY KO!"
            : "HIT WITH ARTICLE 5 AMBUSH FOR PARADE DISGRACE!"
        }`,
        "#facc15",
      );
    }
  }

  spawnBoss(targetName?: string, asMissionTarget = false, targetIdx = 1) {
    this.ensureFreeSlots(18);
    const cam = this.ctx.cam;
    const dist = Math.min(420, (Math.min(cam.width, cam.height) * 0.46) / (cam.zoom || 1));
    const ang = Math.random() * Math.PI * 2;
    const { x, y } = computeSafeBossSpawnPoint(
      this.ctx.player.x,
      this.ctx.player.y,
      dist,
      ang,
      3600,
      160,
      300,
    );

    const vIdx = Math.max(1, Math.min(3, targetIdx)) as S400VariantIndex;
    const vSpec = getS400VariantSpec(vIdx);
    const s = this.birth("boss", x, y);
    if (s) {
      this.currentBossSprite = s;
      const e = this.ed(s);
      e.hp = Math.round(e.hp * vSpec.hpMultiplier);
      e.max = e.hp;
      e.speed = vSpec.moveSpeed;
      e.s400VariantIdx = vIdx;
      e.s400RadarAngle = Math.atan2(this.ctx.player.y - y, this.ctx.player.x - x);
      e.s400RadarLockedT = 0;
      e.s400StaggerT = 0;
      e.s400HoseSeveredT = 0;
      e.s400MineDropCd = vSpec.dropsPopMines ? 4.5 : 999;
      if (asMissionTarget) {
        e.missionTarget = true;
        e.missionTargetIdx = vIdx;
        e.missionTargetName = targetName ?? vSpec.name;
      }
    }

    // Spawn 2 linked Air-Compressor Blower sub-targets for S-400 #2 & #3
    this.s400Blowers.length = 0;
    if (vSpec.hasBlowerSubTargets) {
      const blowerHp = Math.round(115 * this.pressure());
      for (const side of [-1, 1]) {
        this.s400Blowers.push({
          id: this.campaignZoneId++,
          x: clamp(x + side * 102, 140, 3460),
          y: clamp(y + 34, 140, 3460),
          hp: blowerHp,
          maxHp: blowerHp,
          active: true,
        });
      }
    }

    // Escort convoy: spawn riot shields and carts guarding the boss
    for (let i = 0; i < 3; i++) {
      const escortAng = (i / 3) * Math.PI * 2;
      this.birth(
        "riot",
        clamp(x + Math.cos(escortAng) * 90, 120, 3600 - 120),
        clamp(y + Math.sin(escortAng) * 90, 120, 3600 - 120),
      );
      this.birth(
        "cart",
        clamp(x + Math.cos(escortAng) * 135, 120, 3600 - 120),
        clamp(y + Math.sin(escortAng) * 135, 120, 3600 - 120),
      );
    }

    synth.siren();
    this.ctx.shakeCam(320, 0.015);
    this.ctx.floater(
      this.ctx.player.x,
      this.ctx.player.y - 70,
      `[!] WARNING: ${targetName ?? vSpec.name} DEPLOYED!`,
      "#ff3333",
    );
    if (this.ctx.banner)
      this.ctx.banner(
        `${vSpec.name} DETECTED — ${
          vSpec.hasBlowerSubTargets
            ? "SEVER AIR-COMPRESSOR BLOWERS & PUNCTURE WITH FLANNEL RAM!"
            : "BREAK RADAR LOCK WITH STEALTH & PUNCTURE WITH FLANNEL RAM!"
        }`,
        "#ff3333",
      );
  }

  spawnPrigozhin() {
    this.ensureFreeSlots(25);
    const cam = this.ctx.cam;
    const dist = Math.min(420, (Math.min(cam.width, cam.height) * 0.46) / (cam.zoom || 1));
    const ang = Math.random() * Math.PI * 2;
    const { x, y } = computeSafeBossSpawnPoint(
      this.ctx.player.x,
      this.ctx.player.y,
      dist,
      ang,
      3600,
      200,
      300,
    );

    const s = this.birth("prigozhin", x, y);
    if (s) {
      this.prigozhinSprite = s;
      const e = this.ed(s);
      e.prigozhinPhase = 1;
      e.prigozhinAttackIdx = 0;
      e.prigozhinActiveAttack = null;
      delete e.prigozhinLastAttack;
      e.prigozhinAttackCd = 1.45;
      e.prigozhinStaggerT = 0;
      e.prigozhinStaggerCd = 0;
      e.slamCd = 3.6;
      e.shoot = 2.6;
      e.summonCd = 9.5;
      e.phraseCd = 3.0;
      e.enraged = false;
      const missionId = this.ctx.getMissionId();
      if (!this.endlessMode && canSpawnPrigozhin(missionId)) {
        const mission = getMissionDef(missionId);
        e.missionTarget = true;
        e.missionTargetIdx = 1;
        e.missionTargetName = mission.targetNames[0] ?? "BIG ZOMBIE PRIGOZHIN CLONE";
      }
    }

    // Heavy Wagner Shockguard Honor Convoy
    for (let i = 0; i < 4; i++) {
      const escortAng = (i / 4) * Math.PI * 2;
      this.birth(
        "riot",
        clamp(x + Math.cos(escortAng) * 110, 140, 3460),
        clamp(y + Math.sin(escortAng) * 110, 140, 3460),
      );
      this.birth(
        "kamikaze",
        clamp(x + Math.cos(escortAng) * 150, 140, 3460),
        clamp(y + Math.sin(escortAng) * 150, 140, 3460),
      );
    }

    synth.siren();
    synth.prigozhinRoar();
    this.ctx.shakeCam(450, 0.025);
    this.ctx.floater(
      this.ctx.player.x,
      this.ctx.player.y - 85,
      "[!!] WARLORD: BIG ZOMBIE PRIGOZHIN CLONE!",
      "#ff0054",
    );
    if (this.ctx.comic)
      this.ctx.comic(
        this.ctx.player.x,
        this.ctx.player.y - 120,
        "SHOIGU! GERASIMOV! WHERE IS THE AMMUNITION?!",
        "#ff3333",
      );
    if (this.ctx.banner)
      this.ctx.banner(
        "[!] BIG ZOMBIE PRIGOZHIN CLONE — BAIT SLEDGEHAMMER SLAM INTO DECOY FOR HAMMER JAM!",
        "#ff0054",
      );
  }

  spawnMech() {
    this.ensureFreeSlots(26);
    const cam = this.ctx.cam;
    const dist = Math.min(410, (Math.min(cam.width, cam.height) * 0.46) / cam.zoom);
    const side = Math.random() < 0.5 ? 0 : Math.PI;
    const ang = side + (Math.random() - 0.5) * 0.65;
    const { x, y } = computeSafeBossSpawnPoint(
      this.ctx.player.x,
      this.ctx.player.y,
      dist,
      ang,
      3600,
      210,
      300,
    );

    const s = this.birth("mech", x, y);
    if (s) {
      this.mechSprite = s;
      const e = this.ed(s);
      e.mechPhase = "normal";
      e.mechAttackCd = 1.45;
      e.mechAttackIdx = 0;
      e.mechActiveAttack = null;
      e.mechStaggerT = 0;
      e.mechStaggerCd = 0;
      e.mechStaggerKind = "none";
      e.mechRelaySpawned = false;
      delete e.mechLastAttack;
      e.summonCd = 11.5;
      e.phraseCd = 3.2;
      e.enraged = false;
      const missionId = this.ctx.getMissionId();
      if (!this.endlessMode && canSpawnPutinMech(missionId)) {
        const mission = getMissionDef(missionId);
        e.missionTarget = true;
        e.missionTargetIdx = 1;
        e.missionTargetName = mission.targetNames[0] ?? "MECHA-VLAD MK-Z (PUTIN DOUBLE #4)";
      }
    }

    // Mechanized Armored Escort Guard spaced clear of the colossal mech silhouette
    for (let i = 0; i < 2; i++) {
      const a = (i / 2) * Math.PI * 2 + 0.5;
      this.birth(
        "mtlb",
        clamp(x + Math.cos(a) * 190, 140, 3460),
        clamp(y + Math.sin(a) * 190, 140, 3460),
      );
      this.birth(
        "riot",
        clamp(x + Math.cos(a + 0.9) * 165, 140, 3460),
        clamp(y + Math.sin(a + 0.9) * 165, 140, 3460),
      );
    }

    synth.siren();
    synth.mechRoar();
    this.ctx.shakeCam(520, 0.03);
    this.ctx.floater(
      this.ctx.player.x,
      this.ctx.player.y - 96,
      "[!!] MECHA-VLAD MK-Z (PUTIN DOUBLE #4) DEPLOYED!",
      "#ff2e42",
    );
    if (this.ctx.comic)
      this.ctx.comic(
        this.ctx.player.x,
        this.ctx.player.y - 130,
        "REAL PUTIN HID IN HIS BUNKER — SENT DOUBLE #4 WITH MINI-NUKES!",
        "#bef264",
      );
    if (this.ctx.banner)
      this.ctx.banner(
        "[NUKE] PUTIN DOUBLE #4 DEPLOYED (REAL BOSS HIDING IN RUSSIAN BUNKER) — EVADE MINI-NUKES!",
        "#ff2e42",
      );
  }

  /**
   * Starts a specific mech boss attack immediately (shared by live AI and verification hooks).
   */
  private beginMechAttack(
    s: Phaser.Physics.Arcade.Sprite,
    e: EData,
    attack: MechAttackKind,
    tx: number,
    ty: number,
  ) {
    const phase = e.mechPhase ?? resolveMechPhase(e.hp, e.max);
    const tuning = getMechAttackTuning(attack, phase);
    e.mechActiveAttack = attack;
    e.mechLastAttack = attack;
    e.mechAttackIdx = (e.mechAttackIdx ?? 0) + 1;
    e.mechAttackCd = tuning.cooldownSec;

    // Clear stale windups from any previous interrupted state
    delete e.nukeWindup;
    delete e.nukeWindupMax;
    delete e.tableSlamWindup;
    delete e.tableSlamWindupMax;
    delete e.tableSlamX;
    delete e.tableSlamY;
    delete e.rocketWindup;
    delete e.rocketTargetX;
    delete e.rocketTargetY;
    delete e.vulcanWindup;
    delete e.vulcanBurstLeft;
    delete e.tractorTugT;
    delete e.roleStunT;
    delete e.squashT;
    delete e.saluteStunT;
    delete e.vulcanShotCd;
    delete e.novaWindup;
    delete e.novaWindupMax;

    const quote = getMechAttackQuote(attack, e.mechAttackIdx + e.id);
    this.ctx.floater(s.x, s.y - 118, tuning.floaterText, tuning.color);
    if (this.ctx.comic) {
      this.ctx.comic(s.x, s.y - 150, `"${quote}"`, tuning.color);
    }

    if (attack === "mini_nuke") {
      e.nukeWindup = tuning.windupSec;
      e.nukeWindupMax = tuning.windupSec;
      synth.nukeAlarm();
      this.ctx.banner?.(tuning.bannerText, "#bef264");
    } else if (attack === "table_slam") {
      e.tableSlamWindup = tuning.windupSec;
      e.tableSlamWindupMax = tuning.windupSec;
      e.tableSlamX = s.x;
      e.tableSlamY = s.y + 30;
      synth.mechRoar();
    } else if (attack === "rocket_salvo") {
      e.rocketWindup = tuning.windupSec;
      e.rocketTargetX = tx;
      e.rocketTargetY = ty;
    } else if (attack === "vulcan_sweep") {
      e.vulcanWindup = tuning.windupSec;
      e.vulcanAim = Math.atan2(ty - (s.y - 6), tx - (s.x + e.face * 68));
    } else if (attack === "redline_nova") {
      e.novaWindup = tuning.windupSec;
      e.novaWindupMax = tuning.windupSec;
      synth.nukeAlarm();
      this.ctx.banner?.(tuning.bannerText, "#ff2e42");
    }
  }

  /**
   * Deterministic hook for Playwright verification to trigger any Putin Mech attack on demand.
   */
  triggerMechAttack(kind: MechAttackKind): boolean {
    if (!this.mechSprite?.active) return false;
    const s = this.mechSprite;
    const e = this.ed(s);
    const tx = this.ctx.player.x;
    const ty = this.ctx.player.y;
    this.beginMechAttack(s, e, kind, tx, ty);
    return true;
  }

  /**
   * Triggers Mecha-Vlad MK-Z stagger ("BUNKER WI-FI EMP JAM!" or "20M TABLE TRIP!")
   * opening a +50% damage vulnerability window and interrupting active windups.
   */
  triggerMechStagger(kind: MechStaggerKind = "bunker_wifi_emp_jam"): boolean {
    if (!this.mechSprite?.active) return false;
    const s = this.mechSprite;
    const e = this.ed(s);
    if ((e.mechStaggerT ?? 0) > 0 || (e.mechStaggerCd ?? 0) > 0) return false;
    const isTable = kind === "table_decoy_trip" || kind === "table_trip";
    const dur =
      (isTable ? MECH_TABLE_TRIP_DURATION_SEC : MECH_EMP_JAM_DURATION_SEC) *
      computeVeraStaggerDurationMul(this.ctx.getVeraRank?.() ?? 0);
    e.mechStaggerT = dur;
    e.mechStaggerCd = MECH_STAGGER_COOLDOWN_SEC;
    e.mechStaggerKind = isTable ? "table_decoy_trip" : "bunker_wifi_emp_jam";
    e.mechActiveAttack = null;
    e.mechAttackCd = 1.15;
    delete e.nukeWindup;
    delete e.nukeWindupMax;
    delete e.tableSlamWindup;
    delete e.tableSlamWindupMax;
    delete e.tableSlamX;
    delete e.tableSlamY;
    delete e.rocketWindup;
    delete e.rocketTargetX;
    delete e.rocketTargetY;
    delete e.vulcanWindup;
    delete e.vulcanBurstLeft;
    delete e.tractorTugT;
    delete e.roleStunT;
    delete e.squashT;
    delete e.saluteStunT;
    delete e.vulcanShotCd;
    delete e.novaWindup;
    delete e.novaWindupMax;

    synth.mechStomp();
    this.ctx.shakeCam(330, 0.024);
    this.ctx.shockwave?.(s.x, s.y, 2.7, "ring_flannel");
    this.ctx.sparks?.(s.x, s.y - 28, 22, [0x00f5d4, 0xfacc15, 0x84cc16, 0xffffff], 85, 280);
    this.ctx.onBossCounterplayRefund?.(s.x, s.y, MECH_TABLE_TRIP_BATTERY_REFUND);
    if (isTable) {
      this.ctx.floater(
        s.x,
        s.y - 118,
        pick(ENEMY_COPY.mechTableTripFloater, getLocale()),
        "#00f5d4",
      );
      this.ctx.comic?.(s.x, s.y - 152, "MY 20M TABLE TRIPPED ON A WASHING MACHINE!!", "#00f5d4");
      this.ctx.banner?.(
        "[20M TABLE TRIP!] MECHA-VLAD STAGGERED FOR 2.5s — +50% WEAKPOINT DAMAGE!",
        "#00f5d4",
      );
    } else {
      this.ctx.floater(s.x, s.y - 118, pick(ENEMY_COPY.mechWifiJamFloater, getLocale()), "#00f5d4");
      this.ctx.comic?.(s.x, s.y - 152, "BUNKER WI-FI JAMMED! DOUBLE #4 LOST SIGNAL!", "#00f5d4");
      this.ctx.banner?.(
        "[BUNKER WI-FI EMP JAM!] MECHA-VLAD SIGNAL INTERRUPTED FOR 2.5s — +50% DAMAGE!",
        "#00f5d4",
      );
    }
    return true;
  }

  getMechState(): {
    active: boolean;
    phase: string | null;
    staggered: boolean;
    staggerKind: MechStaggerKind;
    staggerLeft: number;
    activeAttack: MechAttackKind | null;
    relayPylonsActive: number;
  } {
    if (!this.mechSprite?.active) {
      return {
        active: false,
        phase: null,
        staggered: false,
        staggerKind: "none",
        staggerLeft: 0,
        activeAttack: null,
        relayPylonsActive: 0,
      };
    }
    const e = this.ed(this.mechSprite);
    const staggered = (e.mechStaggerT ?? 0) > 0;
    return {
      active: true,
      phase: e.mechPhase ?? resolveMechPhase(e.hp, e.max),
      staggered,
      staggerKind: staggered ? (e.mechStaggerKind ?? "bunker_wifi_emp_jam") : "none",
      staggerLeft: Number((e.mechStaggerT ?? 0).toFixed(2)),
      activeAttack: e.mechActiveAttack ?? null,
      relayPylonsActive: this.mechRelayPylons.length,
    };
  }

  private findActiveTargetGeneral(): Phaser.Physics.Arcade.Sprite | null {
    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (!s.active) continue;
      const e = this.ed(s);
      if (e.kind === "general" && e.missionTarget) return s;
    }
    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (s.active && this.ed(s).kind === "general") return s;
    }
    return null;
  }

  triggerGeneralAttack(
    kind?: "red_tape_grid" | "parade_sidearm_fan" | "looter_sprint_charge",
  ): boolean {
    const s = this.findActiveTargetGeneral();
    if (!s) return false;
    const e = this.ed(s);
    const tIdx = Math.max(
      1,
      Math.min(3, e.generalTargetIdx ?? e.missionTargetIdx ?? 1),
    ) as GeneralTargetIndex;
    const spec = getGeneralArchetypeSpec(tIdx);
    const attack = kind ?? spec.specialKind;
    const tx = this.ctx.decoy.active && tIdx === 3 ? this.ctx.decoy.x : this.ctx.player.x;
    const ty = this.ctx.decoy.active && tIdx === 3 ? this.ctx.decoy.y : this.ctx.player.y;
    e.generalSpecialCd = spec.specialCooldownSec;
    if (attack === "red_tape_grid") {
      const zones = computeRedTapeMortarGrid(
        tx,
        ty,
        (e.id + Math.floor(this.ctx.getTimeSurvived())) % 2 === 0 ? 0.35 : -0.35,
      );
      for (let i = 0; i < zones.length; i++) {
        const z = zones[i]!;
        this.redTapeZones.push({
          id: this.campaignZoneId++,
          x: clamp(z.x, 140, 3460),
          y: clamp(z.y, 140, 3460),
          radius: z.radius,
          elapsed: 0,
          duration: 1.35,
        });
      }
      this.ctx.floater(s.x, s.y - 72, pick(ENEMY_COPY.genMortarGrid, getLocale()), "#ff4d4d");
      this.ctx.comic?.(s.x, s.y - 102, `"${spec.signatureQuote}"`, "#facc15");
    } else if (attack === "parade_sidearm_fan") {
      const fireAng = Math.atan2(ty - s.y, tx - s.x);
      for (let p = -2; p <= 2; p++) {
        const shot = this.ctx.shoot(
          s.x + e.face * 18,
          s.y - 12,
          fireAng + p * 0.16,
          225,
          12 * this.damageScale(),
          1,
          false,
          "bullet",
          1.85,
          0,
          false,
        );
        shot?.setTint(0xfacc15);
      }
      this.ctx.floater(s.x, s.y - 72, pick(ENEMY_COPY.genSidearmFan, getLocale()), "#facc15");
      this.ctx.comic?.(s.x, s.y - 102, `"${spec.signatureQuote}"`, "#facc15");
    } else {
      const ang = Math.atan2(ty - s.y, tx - s.x);
      e.generalChargeWindup = 0.65;
      e.generalChargeAng = ang;
      e.generalChargeVx = Math.cos(ang) * 235;
      e.generalChargeVy = Math.sin(ang) * 235;
      this.ctx.floater(s.x, s.y - 72, pick(ENEMY_COPY.genLooterCharge, getLocale()), "#00f5d4");
      this.ctx.comic?.(s.x, s.y - 102, `"${spec.signatureQuote}"`, "#00f5d4");
    }
    return true;
  }

  triggerGeneralStagger(fromDecoyKo = false): boolean {
    const s = this.findActiveTargetGeneral();
    if (!s) return false;
    const e = this.ed(s);
    if ((e.generalStaggerT ?? 0) > 0 || (e.generalStaggerCd ?? 0) > 0) return false;
    e.generalStaggerT =
      (fromDecoyKo ? GENERAL_DECOY_KO_STAGGER_SEC : GENERAL_AMBUSH_STAGGER_SEC) *
      computeVeraStaggerDurationMul(this.ctx.getVeraRank?.() ?? 0);
    e.generalStaggerCd = GENERAL_STAGGER_COOLDOWN_SEC;
    e.generalAuraSuppressedT = Math.max(e.generalAuraSuppressedT ?? 0, GENERAL_AURA_SUPPRESS_SEC);
    e.generalStaggerKind = fromDecoyKo ? "laundry_day_ko" : "parade_disgrace";
    delete e.generalChargeWindup;
    delete e.generalChargeLeft;
    delete e.generalChargeVx;
    delete e.generalChargeVy;

    this.ctx.shakeCam(260, 0.018);
    this.ctx.shockwave?.(s.x, s.y, 2.1, "ring_flannel");
    this.ctx.sparks?.(s.x, s.y - 18, 14, [0xfacc15, 0x00f5d4, 0xffffff], 65, 210);
    if (fromDecoyKo) {
      this.ctx.onBossCounterplayRefund?.(s.x, s.y, GENERAL_DECOY_KO_BATTERY_REFUND);
      this.ctx.floater(s.x, s.y - 78, pick(ENEMY_COPY.genLaundryKo, getLocale()), "#00f5d4");
      this.ctx.comic?.(s.x, s.y - 108, "THE SPIN CYCLE GOT ME!! *DIZZY*", "#00f5d4");
      this.ctx.banner?.(
        "[LAUNDRY DAY KO!] COL. GEN. WASHINGOV STAGGERED FOR 2.8s — +60% WEAKPOINT DAMAGE!",
        "#00f5d4",
      );
    } else {
      this.ctx.floater(s.x, s.y - 78, pick(ENEMY_COPY.genParadeDisgrace, getLocale()), "#00f5d4");
      this.ctx.comic?.(s.x, s.y - 108, "MY PARADE CAP! MY MEDALS!!", "#00f5d4");
      this.ctx.banner?.(
        "[PARADE DISGRACE!] ENEMY GENERAL STAGGERED & COMMAND AURA SUPPRESSED!",
        "#00f5d4",
      );
    }
    return true;
  }

  getGeneralState(): {
    active: boolean;
    targetIdx: number | null;
    staggered: boolean;
    staggerKind: string;
    staggerLeft: number;
    auraSuppressed: boolean;
    redTapeZonesActive: number;
  } {
    const s = this.findActiveTargetGeneral();
    if (!s) {
      return {
        active: false,
        targetIdx: null,
        staggered: false,
        staggerKind: "none",
        staggerLeft: 0,
        auraSuppressed: false,
        redTapeZonesActive: this.redTapeZones.length,
      };
    }
    const e = this.ed(s);
    const staggered = (e.generalStaggerT ?? 0) > 0;
    return {
      active: true,
      targetIdx: e.generalTargetIdx ?? e.missionTargetIdx ?? 1,
      staggered,
      staggerKind: staggered ? (e.generalStaggerKind ?? "parade_disgrace") : "none",
      staggerLeft: Number((e.generalStaggerT ?? 0).toFixed(2)),
      auraSuppressed: (e.generalAuraSuppressedT ?? 0) > 0 || staggered,
      redTapeZonesActive: this.redTapeZones.length,
    };
  }

  triggerS400Attack(
    kind: "sam_fan" | "pop_mines" | "radar_salvo" | "pop_mine_drop" = "sam_fan",
  ): boolean {
    if (!this.currentBossSprite?.active) return false;
    const s = this.currentBossSprite;
    const e = this.ed(s);
    const vIdx = Math.max(1, Math.min(3, e.s400VariantIdx ?? 1)) as S400VariantIndex;
    const vSpec = getS400VariantSpec(vIdx);
    const tx = this.ctx.decoy.active ? this.ctx.decoy.x : this.ctx.player.x;
    const ty = this.ctx.decoy.active ? this.ctx.decoy.y : this.ctx.player.y;
    if (kind === "pop_mines" || kind === "pop_mine_drop") {
      for (let m = 0; m < 3; m++) {
        const ang = (m / 3) * Math.PI * 2 + 0.3;
        this.s400PopMines.push({
          id: this.campaignZoneId++,
          x: clamp(s.x + Math.cos(ang) * 115, 140, 3460),
          y: clamp(s.y + Math.sin(ang) * 115, 140, 3460),
          radius: 56,
          elapsed: 0,
          duration: 1.6,
        });
      }
      this.ctx.floater(s.x, s.y - 68, pick(ENEMY_COPY.s400PopMines, getLocale()), "#ff9e00");
    } else {
      const baseAng = Math.atan2(ty - s.y, tx - s.x);
      const count = vSpec.samCount;
      const half = (count - 1) * 0.5;
      const rocketDmg = 15 * this.damageScale();
      for (let i = 0; i < count; i++) {
        const off = (i - half) * 0.22;
        const isCenter = Math.abs(i - half) <= 0.6;
        const proj = this.ctx.shoot(
          s.x,
          s.y,
          baseAng + off,
          isCenter ? 185 : 210,
          isCenter ? rocketDmg : rocketDmg * 0.85,
          1,
          isCenter,
          "rocket",
          2.6,
          0,
          false,
        );
        proj?.setTint(isCenter ? 0xff3333 : 0xff8800);
      }
      this.ctx.floater(
        s.x,
        s.y - 68,
        interpolate(pick(ENEMY_COPY.s400SamSalvo, getLocale()), { count }),
        "#ff3333",
      );
    }
    return true;
  }

  triggerS400Stagger(severHose = false): boolean {
    if (!this.currentBossSprite?.active) return false;
    const s = this.currentBossSprite;
    const e = this.ed(s);
    if (severHose) {
      for (let i = 0; i < this.s400Blowers.length; i++) {
        this.s400Blowers[i]!.active = false;
        this.s400Blowers[i]!.hp = 0;
      }
      e.s400HoseSeveredT = S400_BLOWER_HOSE_VULN_SEC;
      e.s400StaggerT = Math.max(
        e.s400StaggerT ?? 0,
        S400_PUNCTURE_STAGGER_SEC * computeVeraStaggerDurationMul(this.ctx.getVeraRank?.() ?? 0),
      );
      synth.pop();
      this.ctx.shakeCam(260, 0.018);
      this.ctx.shockwave?.(s.x, s.y, 2.3, "ring_flannel");
      this.ctx.floater(s.x, s.y - 72, pick(ENEMY_COPY.s400HoseSevered, getLocale()), "#00f5d4");
      this.ctx.banner?.(
        "[BLOWER HOSE SEVERED!] S-400 AIR COMPRESSORS DESTROYED — +45% WEAKPOINT DAMAGE!",
        "#00f5d4",
      );
      return true;
    }
    e.s400StaggerT =
      S400_PUNCTURE_STAGGER_SEC * computeVeraStaggerDurationMul(this.ctx.getVeraRank?.() ?? 0);
    synth.pop();
    this.ctx.shakeCam(220, 0.016);
    this.ctx.shockwave?.(s.x, s.y, 2.1, "ring_flannel");
    this.ctx.floater(s.x, s.y - 72, pick(ENEMY_COPY.s400AirLeak, getLocale()), "#00f5d4");
    return true;
  }

  getS400State(): {
    active: boolean;
    variantIdx: S400VariantIndex | null;
    staggered: boolean;
    hoseSevered: boolean;
    blowersActive: number;
    radarLocked: boolean;
    popMinesActive: number;
  } {
    if (!this.currentBossSprite?.active) {
      return {
        active: false,
        variantIdx: null,
        staggered: false,
        hoseSevered: false,
        blowersActive: 0,
        radarLocked: false,
        popMinesActive: this.s400PopMines.length,
      };
    }
    const e = this.ed(this.currentBossSprite);
    let blowersActive = 0;
    for (let i = 0; i < this.s400Blowers.length; i++) {
      if (this.s400Blowers[i]!.active) blowersActive++;
    }
    return {
      active: true,
      variantIdx: (e.s400VariantIdx ?? 1) as S400VariantIndex,
      staggered: (e.s400StaggerT ?? 0) > 0,
      hoseSevered: (e.s400HoseSeveredT ?? 0) > 0,
      blowersActive,
      radarLocked: (e.s400RadarLockedT ?? 0) > 0,
      popMinesActive: this.s400PopMines.length,
    };
  }

  private beginPrigozhinAttack(
    s: Phaser.Physics.Arcade.Sprite,
    e: EData,
    attack: PrigozhinAttackKind,
    tx: number,
    ty: number,
  ) {
    const phase = e.prigozhinPhase ?? getPrigozhinPhase(e.hp / Math.max(1, e.max));
    e.prigozhinActiveAttack = attack;
    e.prigozhinLastAttack = attack;
    e.prigozhinAttackIdx = (e.prigozhinAttackIdx ?? 0) + 1;
    e.prigozhinAttackCd = phase === 2 ? 1.85 : 2.35;
    delete e.slamWindup;
    delete e.slamTargetX;
    delete e.slamTargetY;
    delete e.prigozhinWindup;
    delete e.prigozhinWindupMax;
    delete e.prigozhinLeapTargetX;
    delete e.prigozhinLeapTargetY;

    const quote = getPrigozhinAttackQuote(attack);
    this.ctx.comic?.(s.x, s.y - 118, `"${quote}"`, phase === 2 ? "#ff0054" : "#ff3333");

    if (attack === "sledgehammer_slam") {
      e.slamWindup = 0.85;
      e.prigozhinWindup = 0.85;
      e.prigozhinWindupMax = 0.85;
      e.slamTargetX = tx;
      e.slamTargetY = ty;
      this.ctx.floater(tx, ty - 52, pick(ENEMY_COPY.prigSledgeWindup, getLocale()), "#ff3333");
    } else if (attack === "leap_slam") {
      e.prigozhinWindup = 0.9;
      e.prigozhinWindupMax = 0.9;
      e.prigozhinLeapTargetX = clamp(tx, 160, 3440);
      e.prigozhinLeapTargetY = clamp(ty, 160, 3440);
      this.ctx.floater(s.x, s.y - 84, pick(ENEMY_COPY.prigLeapInbound, getLocale()), "#ff0054");
      this.ctx.banner?.(
        "[!!] PRIGOZHIN LEAP SLAM! BAIT INTO WASHING MACHINE DECOY FOR HAMMER JAM!",
        "#ff0054",
      );
    } else if (attack === "ammo_crate_volley") {
      e.prigozhinWindup = 0.45;
      e.prigozhinWindupMax = 0.45;
      this.ctx.floater(s.x, s.y - 78, pick(ENEMY_COPY.prigCrateVolley, getLocale()), "#a3e635");
    } else if (attack === "wagner_shock_summon") {
      e.prigozhinWindup = 0.4;
      e.prigozhinWindupMax = 0.4;
      this.ctx.floater(s.x, s.y - 78, pick(ENEMY_COPY.prigShockGuard, getLocale()), "#00f5d4");
    } else if (attack === "mutiny_mortar_barrage") {
      e.prigozhinWindup = 0.55;
      e.prigozhinWindupMax = 0.55;
      for (let m = 0; m < 4; m++) {
        const ang = (m / 4) * Math.PI * 2 + (e.prigozhinAttackIdx ?? 0) * 0.4;
        const r = 75 + (m % 2) * 55;
        this.prigozhinMortarZones.push({
          id: this.campaignZoneId++,
          x: clamp(tx + Math.cos(ang) * r, 150, 3450),
          y: clamp(ty + Math.sin(ang) * r, 150, 3450),
          radius: 78,
          elapsed: 0,
          duration: 1.35,
        });
      }
      this.ctx.floater(s.x, s.y - 84, pick(ENEMY_COPY.prigMutinyMortar, getLocale()), "#ff2e42");
    }
  }

  triggerPrigozhinAttack(kind: PrigozhinAttackKind): boolean {
    if (!this.prigozhinSprite?.active) return false;
    const s = this.prigozhinSprite;
    const e = this.ed(s);
    const tx = this.ctx.decoy.active ? this.ctx.decoy.x : this.ctx.player.x;
    const ty = this.ctx.decoy.active ? this.ctx.decoy.y : this.ctx.player.y;
    this.beginPrigozhinAttack(s, e, kind, tx, ty);
    return true;
  }

  triggerPrigozhinStagger(fromDecoy = false): boolean {
    if (!this.prigozhinSprite?.active) return false;
    const s = this.prigozhinSprite;
    const e = this.ed(s);
    if ((e.prigozhinStaggerT ?? 0) > 0 || (e.prigozhinStaggerCd ?? 0) > 0) return false;
    e.prigozhinStaggerT =
      PRIGOZHIN_HAMMER_JAM_DURATION_SEC *
      computeVeraStaggerDurationMul(this.ctx.getVeraRank?.() ?? 0);
    e.prigozhinStaggerCd = PRIGOZHIN_HAMMER_JAM_COOLDOWN_SEC;
    e.prigozhinActiveAttack = null;
    e.prigozhinAttackCd = 1.2;
    delete e.slamWindup;
    delete e.slamTargetX;
    delete e.slamTargetY;
    delete e.prigozhinWindup;
    delete e.prigozhinWindupMax;
    delete e.prigozhinLeapTargetX;
    delete e.prigozhinLeapTargetY;

    synth.prigozhinRoar();
    this.ctx.shakeCam(310, 0.022);
    this.ctx.shockwave?.(s.x, s.y, 2.4, "ring_flannel");
    this.ctx.sparks?.(s.x, s.y - 20, 18, [0x00f5d4, 0xfacc15, 0xff0054, 0xffffff], 75, 250);
    if (fromDecoy) {
      this.ctx.onBossCounterplayRefund?.(s.x, s.y, PRIGOZHIN_HAMMER_JAM_BATTERY_REFUND);
    }
    this.ctx.floater(s.x, s.y - 88, pick(ENEMY_COPY.prigHammerJammed, getLocale()), "#00f5d4");
    this.ctx.comic?.(
      s.x,
      s.y - 122,
      "SHOI-GUUU!! MY SLEDGEHAMMER IS STUCK IN THE SPIN CYCLE!",
      "#00f5d4",
    );
    this.ctx.banner?.(
      "[SHOI-GUUU! HAMMER JAMMED!] PRIGOZHIN STAGGERED FOR 2.6s — +55% WEAKPOINT DAMAGE!",
      "#00f5d4",
    );
    return true;
  }

  getPrigozhinState(): {
    active: boolean;
    phase: 1 | 2 | null;
    staggered: boolean;
    staggerLeft: number;
    activeAttack: PrigozhinAttackKind | null;
    shellCratesActive: number;
  } {
    if (!this.prigozhinSprite?.active) {
      return {
        active: false,
        phase: null,
        staggered: false,
        staggerLeft: 0,
        activeAttack: null,
        shellCratesActive: this.prigozhinCrates.length,
      };
    }
    const e = this.ed(this.prigozhinSprite);
    const phase = e.prigozhinPhase ?? getPrigozhinPhase(e.hp / Math.max(1, e.max));
    const atk = e.prigozhinActiveAttack === "none" ? null : (e.prigozhinActiveAttack ?? null);
    return {
      active: true,
      phase,
      staggered: (e.prigozhinStaggerT ?? 0) > 0,
      staggerLeft: Number((e.prigozhinStaggerT ?? 0).toFixed(2)),
      activeAttack: atk,
      shellCratesActive: this.prigozhinCrates.length,
    };
  }

  getTokenPoolState(): CrowdAttackTokenPool {
    return {
      ...this.tokenPool,
      byRole: { ...this.tokenPool.byRole },
    };
  }

  spawnVolokov() {
    this.ensureFreeSlots(26);
    const cam = this.ctx.cam;
    const dist = Math.min(400, (Math.min(cam.width, cam.height) * 0.45) / cam.zoom);
    const side = Math.random() < 0.5 ? 0 : Math.PI;
    const ang = side + (Math.random() - 0.5) * 0.65;
    const { x, y } = computeSafeBossSpawnPoint(
      this.ctx.player.x,
      this.ctx.player.y,
      dist,
      ang,
      3600,
      210,
      300,
    );

    const s = this.birth("volokov", x, y);
    if (s) {
      this.volokovSprite = s;
      const e = this.ed(s);
      e.volokovPhase = "normal";
      e.volokovStage = "truck";
      e.volokovStaggerT = 0;
      e.volokovStaggerCd = 0;
      e.volokovAttackCd = 1.25;
      e.volokovAttackIdx = 0;
      e.volokovActiveAttack = null;
      delete e.volokovLastAttack;
      e.summonCd = 10.5;
      e.phraseCd = 3.0;
      e.enraged = false;
      const missionId = this.ctx.getMissionId();
      if (!this.endlessMode && canSpawnVolokov(missionId)) {
        const mission = getMissionDef(missionId);
        e.missionTarget = true;
        e.missionTargetIdx = 1;
        e.missionTargetName = mission.targetNames[0] ?? "GEN. VOLOKOV & KATYUSHA (НУ, ПОГОДИ!)";
      }
    }

    // Fast Wolf Pack Escort (Storm-Scooters & Cossack Bear Riders)
    for (let i = 0; i < 2; i++) {
      const a = (i / 2) * Math.PI * 2 + 0.4;
      this.birth(
        "scooter",
        clamp(x + Math.cos(a) * 175, 140, 3460),
        clamp(y + Math.sin(a) * 175, 140, 3460),
      );
      this.birth(
        "bear",
        clamp(x + Math.cos(a + 1.1) * 165, 140, 3460),
        clamp(y + Math.sin(a + 1.1) * 165, 140, 3460),
      );
    }

    synth.siren();
    synth.katyushaBarrage();
    this.ctx.shakeCam(500, 0.028);
    this.ctx.floater(
      this.ctx.player.x,
      this.ctx.player.y - 96,
      "[!!] НУ, ПОГОДИ! GEN. VOLOKOV & KATYUSHA!",
      "#ff2e42",
    );
    if (this.ctx.comic)
      this.ctx.comic(
        this.ctx.player.x,
        this.ctx.player.y - 130,
        "НУ, ПОГОДИ! JEN POČKEJ, ZAJÍCI! КАТЮША, ОГОНЬ!",
        "#ffd60a",
      );
    if (this.ctx.banner)
      this.ctx.banner(
        "[КАТЮША] GEN. VOLOKOV DEPLOYED: DODGE ROCKET BARRAGES & BLINDING CIGARETTE SMOKE!",
        "#ff2e42",
      );
  }

  /**
   * Starts a specific General Volokov boss attack immediately (shared by live AI and Playwright hooks).
   */
  private beginVolokovAttack(
    s: Phaser.Physics.Arcade.Sprite,
    e: EData,
    attack: VolokovAttackKind,
    tx: number,
    ty: number,
  ) {
    const phase = e.volokovPhase ?? resolveVolokovPhase(e.hp, e.max);
    const tuning = getVolokovAttackTuning(attack, phase);
    e.volokovActiveAttack = attack;
    e.volokovLastAttack = attack;
    e.volokovAttackIdx = (e.volokovAttackIdx ?? 0) + 1;
    e.volokovAttackCd = tuning.cooldownSec;
    e.volokovWindup = tuning.windupSec;
    e.volokovWindupMax = tuning.windupSec;
    delete e.volokovDashLeft;
    delete e.volokovDashShotCd;
    delete e.volokovDashVx;
    delete e.volokovDashVy;
    delete e.volokovDashAng;
    delete e.volokovTubeAim;

    const quote = getVolokovAttackQuote(attack, e.volokovAttackIdx + e.id);
    if (this.ctx.comic) {
      this.ctx.comic(s.x, s.y - 142, `"${quote}"`, "#ffd60a");
    }

    const pBody = this.ctx.player.body as Phaser.Physics.Arcade.Body | null;
    const pvx = pBody?.velocity.x ?? 0;
    const pvy = pBody?.velocity.y ?? 0;

    if (attack === "katyusha_barrage") {
      synth.katyushaBarrage();
      this.ctx.floater(s.x, s.y - 114, pick(ENEMY_COPY.volokovCarpet, getLocale()), "#ff4d4d");
      this.ctx.banner?.(
        "[★ КАТЮША] VOLOKOV LAUNCHES ROLLING KATYUSHA CARPET — DODGE LATERALLY!",
        "#ff4d4d",
      );
      const specs = computeKatyushaBarrageTargets(
        tx,
        ty,
        pvx,
        pvy,
        s.x,
        s.y,
        phase,
        (e.volokovAttackIdx ?? 0) * 13 + e.id,
      );
      for (let i = 0; i < specs.length; i++) {
        const sp = specs[i]!;
        this.katyushaZones.push({
          id: this.volokovZoneId++,
          x: sp.x,
          y: sp.y,
          radius: sp.radius,
          elapsed: 0,
          duration: sp.delay,
          launchX: s.x + e.face * 18,
          launchY: s.y - 36,
          kind: "rocket",
        });
      }
    } else if (attack === "blinding_smoke") {
      synth.smokePuff();
      this.ctx.floater(s.x, s.y - 114, pick(ENEMY_COPY.volokovSmoke, getLocale()), "#cbd5e1");
      this.ctx.banner?.(
        "[SMOKE] GEN. VOLOKOV EXHALES TOBACCO FOG — ARTICLE 5 AMBUSH CLEARS SMOKE!",
        "#cbd5e1",
      );
      const specs = computeBlindingSmokeClouds(
        s.x + e.face * 24,
        s.y - 42,
        tx,
        ty,
        phase,
        (e.volokovAttackIdx ?? 0) * 11 + e.id,
      );
      for (let i = 0; i < specs.length; i++) {
        const sp = specs[i]!;
        this.smokeClouds.push({
          id: this.volokovZoneId++,
          x: sp.x,
          y: sp.y,
          vx: sp.vx,
          vy: sp.vy,
          radius: sp.radius,
          elapsed: 0,
          duration: sp.duration,
          tickTimer: 0.1,
        });
      }
    } else if (attack === "wolf_dash_salvo") {
      synth.truckHorn();
      this.ctx.floater(s.x, s.y - 114, pick(ENEMY_COPY.volokovDrift, getLocale()), "#ffd60a");
      this.ctx.banner?.(
        "[!] KATYUSHA DRIFT CHARGE! BAIT INTO WASHING MACHINE DECOY TO STAGGER!",
        "#ffd60a",
      );
      const dashAng = Math.atan2(ty - s.y, tx - s.x);
      const dashSpd = phase === "overdrive" ? 225 : 200;
      e.volokovDashAng = dashAng;
      e.volokovDashVx = Math.cos(dashAng) * dashSpd;
      e.volokovDashVy = Math.sin(dashAng) * dashSpd;
    } else if (attack === "nu_pogodi_hurricane") {
      synth.katyushaBarrage();
      synth.smokePuff();
      this.ctx.floater(s.x, s.y - 114, pick(ENEMY_COPY.volokovHurricane, getLocale()), "#ff0054");
      this.ctx.banner?.(
        "[!!] НУ, ПОГОДИ! 360° KATYUSHA HURRICANE & TOBACCO SMOKE RING!",
        "#ff0054",
      );
      const specs = computeBlindingSmokeClouds(
        s.x,
        s.y - 20,
        tx,
        ty,
        "overdrive",
        (e.volokovAttackIdx ?? 0) * 19,
      );
      for (let i = 0; i < specs.length; i++) {
        const sp = specs[i]!;
        this.smokeClouds.push({
          id: this.volokovZoneId++,
          x: sp.x,
          y: sp.y,
          vx: sp.vx * 1.15,
          vy: sp.vy * 1.15,
          radius: sp.radius,
          elapsed: 0,
          duration: sp.duration,
          tickTimer: 0.1,
        });
      }
    } else if (attack === "cigar_toss") {
      synth.smokePuff();
      this.ctx.floater(s.x, s.y - 92, pick(ENEMY_COPY.volokovCigarToss, getLocale()), "#fb923c");
      const specs = computeCigarTossTargets(
        tx,
        ty,
        pvx,
        pvy,
        s.x,
        s.y,
        (e.volokovAttackIdx ?? 0) * 7 + e.id,
      );
      for (let i = 0; i < specs.length; i++) {
        const sp = specs[i]!;
        this.katyushaZones.push({
          id: this.volokovZoneId++,
          x: sp.x,
          y: sp.y,
          radius: sp.radius,
          elapsed: 0,
          duration: sp.delay,
          launchX: s.x + e.face * 16,
          launchY: s.y - 24,
          kind: "cigar",
        });
      }
    } else if (attack === "shoulder_tube") {
      synth.katyushaBarrage();
      this.ctx.floater(s.x, s.y - 92, pick(ENEMY_COPY.volokovShoulderTube, getLocale()), "#ff4d4d");
      e.volokovTubeAim = Math.atan2(ty - (s.y - 16), tx - s.x);
    } else if (attack === "wolf_pounce") {
      synth.wolfGrowl();
      this.ctx.floater(s.x, s.y - 92, pick(ENEMY_COPY.volokovWolfPounce, getLocale()), "#ffd60a");
      const dashAng = Math.atan2(ty - s.y, tx - s.x);
      const dashSpd = 285;
      e.volokovDashAng = dashAng;
      e.volokovDashVx = Math.cos(dashAng) * dashSpd;
      e.volokovDashVy = Math.sin(dashAng) * dashSpd;
    }
  }

  /**
   * Triggers General Volokov's Decoy Drift Crash dizzy stagger (+50% damage window for 2.5s).
   */
  triggerVolokovStagger(fromDecoyCrash = false): boolean {
    if (!this.volokovSprite?.active) return false;
    const s = this.volokovSprite;
    const e = this.ed(s);
    if ((e.volokovStaggerT ?? 0) > 0 || (e.volokovStaggerCd ?? 0) > 0) return false;
    e.volokovStaggerT =
      VOLOKOV_STAGGER_DURATION_SEC * computeVeraStaggerDurationMul(this.ctx.getVeraRank?.() ?? 0);
    e.volokovStaggerCd = VOLOKOV_STAGGER_COOLDOWN_SEC;
    e.volokovActiveAttack = null;
    delete e.volokovWindup;
    delete e.volokovWindupMax;
    delete e.volokovDashLeft;
    delete e.volokovDashShotCd;
    delete e.volokovDashVx;
    delete e.volokovDashVy;
    delete e.volokovDashAng;
    delete e.volokovTubeAim;
    e.volokovAttackCd = 1.1;

    synth.volokovCrash();
    this.ctx.shakeCam(320, 0.022);
    this.ctx.shockwave?.(s.x, s.y, 2.4, "ring_flannel");
    this.ctx.sparks?.(s.x, s.y - 24, 18, [0xfacc15, 0x00f5d4, 0xff5400, 0xffffff], 80, 260);
    this.ctx.floater(
      s.x,
      s.y - 110,
      fromDecoyCrash ? "[★ DECOY DRIFT CRASH!] +50% DMG!" : "[★ AMBUSH STAGGER!] +50% DMG!",
      "#00f5d4",
    );
    this.ctx.comic?.(s.x, s.y - 144, "ОЙ! MY HEAD! *DIZZY STARS*", "#00f5d4");
    this.ctx.banner?.(
      "[★ DECOY DRIFT CRASH] VOLOKOV STAGGERED FOR 2.5s — +50% WEAKPOINT DAMAGE!",
      "#00f5d4",
    );
    return true;
  }

  /**
   * Called by GameScene on Article 5 Ambush detonation:
   * Triggers universal boss staggers, clears hazard zones, and cracks heavy armor across M1-M7!
   */
  onArticle5Ambush(
    blastX: number,
    blastY: number,
    blastRadius: number,
  ): {
    clearedSmoke: number;
    staggeredVolokov: boolean;
    breachedTrees: number;
    staggeredBaba: boolean;
    clearedTreadFires: number;
    smashedPotemkin: number;
    jammedCatherine: boolean;
    staggeredGeneral: boolean;
    staggeredS400: boolean;
    staggeredPrigozhin: boolean;
    staggeredMech: boolean;
    counteredKadyrov: boolean;
    clearedFallout: number;
    puncturedBalloonTank: boolean;
    counteredHistorian: boolean;
    counteredVladimir: boolean;
  } {
    // 1. M1 Target Generals & Field Generals ("PARADE DISGRACE!" + 2.5s Command Aura suppression)
    let staggeredGeneral = false;
    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (!s.active) continue;
      const e = this.ed(s);
      const dist = Math.hypot(s.x - blastX, s.y - blastY);
      if (e.kind === "general" && dist <= blastRadius + 95) {
        e.generalAuraSuppressedT = GENERAL_AURA_SUPPRESS_SEC;
        if (
          e.missionTarget &&
          canTriggerGeneralAmbushDisgrace(
            (e.generalStaggerT ?? 0) > 0,
            (e.generalStaggerCd ?? 0) > 0,
            true,
          )
        ) {
          staggeredGeneral = this.triggerGeneralStagger(false) || staggeredGeneral;
        } else {
          this.ctx.floater(s.x, s.y - 64, pick(ENEMY_COPY.auraSuppressed, getLocale()), "#38bdf8");
        }
      } else if (e.kind === "turtle" && dist <= blastRadius + 75) {
        e.turtleArmorCrackedT = TURTLE_AMBUSH_CRACK_SEC;
        this.ctx.floater(s.x, s.y - 38, pick(ENEMY_COPY.barnArmorCracked, getLocale()), "#00f5d4");
      } else if (e.kind === "bodyguard" && dist <= blastRadius + 85) {
        e.bodyguardChargeWindup = 0;
        e.bodyguardChargeLeft = 0;
        e.roleStunT = Math.max(e.roleStunT ?? 0, 2.2);
        this.ctx.floater(s.x, s.y - 46, "VIP DOWN!", "#38bdf8");
      }
    }
    for (let i = this.redTapeZones.length - 1; i >= 0; i--) {
      const z = this.redTapeZones[i]!;
      if (Math.hypot(z.x - blastX, z.y - blastY) <= blastRadius + z.radius) {
        this.redTapeZones.splice(i, 1);
      }
    }

    // 2. M2 Inflatable S-400 Air-Compressor Blowers, Puncture Stagger & Rubber Pop-Mines
    let staggeredS400 = false;
    let severedAnyBlower = false;
    for (let i = 0; i < this.s400Blowers.length; i++) {
      const b = this.s400Blowers[i]!;
      if (b.active && Math.hypot(b.x - blastX, b.y - blastY) <= blastRadius + 65) {
        b.active = false;
        b.hp = 0;
        severedAnyBlower = true;
        this.ctx.explode(b.x, b.y, 1.15, "shrapnel");
      }
    }
    if (this.currentBossSprite?.active) {
      const bs = this.currentBossSprite;
      const dist = Math.hypot(bs.x - blastX, bs.y - blastY);
      if (severedAnyBlower) {
        staggeredS400 = this.triggerS400Stagger(true);
      } else if (dist <= blastRadius + 110) {
        staggeredS400 = this.triggerS400Stagger(false);
      }
    }
    for (let i = this.s400PopMines.length - 1; i >= 0; i--) {
      const m = this.s400PopMines[i]!;
      if (Math.hypot(m.x - blastX, m.y - blastY) <= blastRadius + m.radius) {
        this.ctx.puff?.(m.x, m.y, "smoke", 0.35, m.y + 2);
        this.s400PopMines.splice(i, 1);
      }
    }

    // 3. M3 Big Zombie Prigozhin Clone ("SHOI-GUUU! HAMMER JAMMED!") & Stolen Shell Crates
    let staggeredPrigozhin = false;
    if (this.prigozhinSprite?.active) {
      const ps = this.prigozhinSprite;
      const pe = this.ed(ps);
      const dist = Math.hypot(ps.x - blastX, ps.y - blastY);
      if (
        dist <= blastRadius + 115 &&
        canTriggerPrigozhinHammerJam(
          pe.prigozhinActiveAttack ?? null,
          (pe.prigozhinStaggerT ?? 0) > 0,
          (pe.prigozhinStaggerCd ?? 0) > 0,
        )
      ) {
        staggeredPrigozhin = this.triggerPrigozhinStagger(false);
      }
    }
    for (let i = this.prigozhinCrates.length - 1; i >= 0; i--) {
      const c = this.prigozhinCrates[i]!;
      if (Math.hypot(c.x - blastX, c.y - blastY) <= blastRadius + c.radius + 25) {
        this.ctx.explode(c.x, c.y, 0.95, "shrapnel");
        this.ctx.spawnGem(c.x, c.y, 12);
        this.ctx.floater(c.x, c.y - 28, pick(ENEMY_COPY.shellCrateLooted, getLocale()), "#a3e635");
        this.prigozhinCrates.splice(i, 1);
      }
    }

    // 4. M5 Mecha-Vlad MK-Z ("BUNKER WI-FI EMP JAM!"), Mini-Nuke Fallout & Bunker Relay Pylons
    let clearedFallout = 0;
    for (let i = this.miniNukes.length - 1; i >= 0; i--) {
      const z = this.miniNukes[i]!;
      if (
        z.detonated &&
        isFalloutClearedByAmbush(z.x, z.y, MINI_NUKE_FALLOUT_RADIUS, blastX, blastY, blastRadius)
      ) {
        this.ctx.puff?.(z.x, z.y, "smoke", 0.4, z.y + 2);
        this.miniNukes.splice(i, 1);
        clearedFallout++;
      }
    }
    if (clearedFallout > 0) {
      this.ctx.floater(
        blastX,
        blastY - 72,
        `[FALLOUT CLEARED!] ${clearedFallout} ZONE${clearedFallout > 1 ? "S" : ""}!`,
        "#a3e635",
      );
    }
    for (let i = this.mechRelayPylons.length - 1; i >= 0; i--) {
      const p = this.mechRelayPylons[i]!;
      if (Math.hypot(p.x - blastX, p.y - blastY) <= blastRadius + p.radius + 25) {
        this.ctx.explode(p.x, p.y, 1.25, "shrapnel");
        this.ctx.floater(
          p.x,
          p.y - 36,
          pick(ENEMY_COPY.bunkerRelaySmashed, getLocale()),
          "#00f5d4",
        );
        this.mechRelayPylons.splice(i, 1);
      }
    }
    let staggeredMech = false;
    if (this.mechSprite?.active) {
      const ms = this.mechSprite;
      const me = this.ed(ms);
      const dist = Math.hypot(ms.x - blastX, ms.y - blastY);
      const alreadyStaggered = (me.mechStaggerT ?? 0) > 0;
      const onCd = (me.mechStaggerCd ?? 0) > 0;
      if (dist <= blastRadius + 135) {
        if (canTriggerMechEmpJam(me.mechActiveAttack ?? null, alreadyStaggered, onCd)) {
          staggeredMech = this.triggerMechStagger("bunker_wifi_emp_jam");
        } else if (me.mechActiveAttack === "table_slam" && !alreadyStaggered && !onCd) {
          staggeredMech = this.triggerMechStagger("table_decoy_trip");
        }
      }
    }

    // 5. M4 Cigarette Smoke Clouds & Volokov Stagger
    const clearR = Math.max(SMOKE_AMBUSH_CLEAR_RADIUS, blastRadius * 1.25);
    const clouds = this.smokeClouds;
    let clearedSmoke = 0;
    for (let i = clouds.length - 1; i >= 0; i--) {
      const c = clouds[i]!;
      if (isSmokeCloudInAmbushBlast(c.x, c.y, c.radius, blastX, blastY, clearR)) {
        this.ctx.puff?.(c.x, c.y, "smoke", 0.35, c.y + 4);
        const last = clouds.pop()!;
        if (i < clouds.length) clouds[i] = last;
        clearedSmoke++;
      }
    }
    const hadLinger = this.smokeBlindLingerT > 0;
    if (clearedSmoke > 0 || hadLinger) {
      this.smokeBlindLingerT = 0;
      synth.smokeClear();
      if (clearedSmoke > 0) {
        this.ctx.floater(
          blastX,
          blastY - 64,
          `[WIND] ${clearedSmoke} SMOKE CLOUD${clearedSmoke > 1 ? "S" : ""} CLEARED!`,
          "#38bdf8",
        );
      }
    }

    let staggeredVolokov = false;
    if (this.volokovSprite?.active) {
      const s = this.volokovSprite;
      const e = this.ed(s);
      const dist = Math.hypot(s.x - blastX, s.y - blastY);
      if (
        dist <= blastRadius + 95 &&
        canTriggerVolokovStagger(
          e.volokovActiveAttack,
          e.volokovStaggerT ?? 0,
          e.volokovStaggerCd ?? 0,
        )
      ) {
        staggeredVolokov = this.triggerVolokovStagger(false);
      }
    }

    // 6. M6 Living Maze Trees, Stage 2 Chimney Embers & Baba Yaga Stagger
    let breachedTrees = 0;
    for (let i = this.mazeTrees.length - 1; i >= 0; i--) {
      const tree = this.mazeTrees[i]!;
      if (isTreeInAmbushBreach(tree.x, tree.y, tree.radius, blastX, blastY, blastRadius)) {
        this.destroyMazeTreeAtIndex(i, true);
        breachedTrees++;
      }
    }
    if (breachedTrees > 0) {
      synth.timberBreak();
      this.ctx.shakeCam(210, 0.015);
      this.ctx.floater(
        blastX,
        blastY - 76,
        `[TIMBER BREACH!] ${breachedTrees} LIVING TREE${breachedTrees > 1 ? "S" : ""} SHATTERED!`,
        "#00f5d4",
      );
      this.ctx.comic?.(blastX, blastY - 108, "TIMBER BREACH!!", "#00f5d4");
    }
    let clearedEmbers = 0;
    for (let i = this.chimneyZones.length - 1; i >= 0; i--) {
      const z = this.chimneyZones[i]!;
      if (Math.hypot(z.x - blastX, z.y - blastY) <= blastRadius + z.radius) {
        this.chimneyZones.splice(i, 1);
        clearedEmbers++;
      }
    }
    if (clearedEmbers > 0) {
      this.ctx.floater(
        blastX,
        blastY - 58,
        interpolate(pick(ENEMY_COPY.embersCleared, getLocale()), { count: clearedEmbers }),
        "#38bdf8",
      );
    }

    let staggeredBaba = false;
    if (this.babaSprite?.active) {
      const bs = this.babaSprite;
      const be = this.ed(bs);
      const stage = be.babaStage ?? resolveBabaYagaStage(be.hp, be.max);
      const dist = Math.hypot(bs.x - blastX, bs.y - blastY);
      const swooping =
        (be.babaSwoopLeft ?? 0) > 0 ||
        (be.babaActiveAttack === "mortar_swoop" && (be.babaWindup ?? 0) > 0);
      if (
        dist <= blastRadius + 115 &&
        canTriggerBabaStagger(stage, swooping ? 1 : 0, be.babaStaggerT ?? 0, be.babaStaggerCd ?? 0)
      ) {
        staggeredBaba = this.triggerBabaStagger(false);
      }
    }

    // 7. M7 Catherine II Tread Fires, Potemkin Villages & Buzzsaw Lunge Jam
    let clearedTreadFires = 0;
    for (let i = this.treadFireZones.length - 1; i >= 0; i--) {
      const f = this.treadFireZones[i]!;
      if (isTreadFireClearedByAmbush(f.x, f.y, f.radius, blastX, blastY, blastRadius)) {
        this.treadFireZones.splice(i, 1);
        clearedTreadFires++;
      }
    }
    if (clearedTreadFires > 0) {
      this.ctx.floater(
        blastX,
        blastY - 62,
        `[OHEN UHAŠEN!] ${clearedTreadFires} FIRE ZONE${clearedTreadFires > 1 ? "S" : ""} CLEARED!`,
        "#38bdf8",
      );
    }

    const smashedPotemkin = this.damagePotemkinInRadius(
      blastX,
      blastY,
      blastRadius + 40,
      POTEMKIN_BARRICADE_BASE_HP * 4 * this.pressure(),
    );
    if (smashedPotemkin > 0) {
      this.ctx.floater(
        blastX,
        blastY - 88,
        `[POTĚMKIN ZBOŘEN!] ${smashedPotemkin} BARRICADE${smashedPotemkin > 1 ? "S" : ""} SMASHED!`,
        "#4ade80",
      );
    }

    let jammedCatherine = false;
    if (this.catherineSprite?.active) {
      const cs = this.catherineSprite;
      const ce = this.ed(cs);
      const dist = Math.hypot(cs.x - blastX, cs.y - blastY);
      if (
        dist <= blastRadius + 135 &&
        canTriggerCatherineDecoyJam(
          ce.catherineActiveAttack,
          ce.catherineSawLeft ?? 0,
          ce.catherineStunT ?? 0,
          ce.catherineStunCd ?? 0,
        )
      ) {
        jammedCatherine = this.triggerCatherineStun(true);
      }
    }

    let counteredKadyrov = false;
    if (this.kadyrovSprite?.active) {
      const ks = this.kadyrovSprite;
      const ke = this.ed(ks);
      const dist = Math.hypot(ks.x - blastX, ks.y - blastY);
      if (ke.kadyrovHologramActive && !ke.kadyrovHologramRevealed && dist <= blastRadius + 165) {
        counteredKadyrov = this.revealKadyrovGasStation();
      } else if (ke.kadyrovCybertruckActive && dist <= blastRadius + 145) {
        counteredKadyrov = this.brickKadyrovCybertruck(true);
      } else if (dist <= KADYROV_REAL_DANGER_RADIUS + blastRadius * 0.5) {
        counteredKadyrov = this.triggerKadyrovStrategicRetreat(blastX, blastY, false);
      }
    }

    let puncturedBalloonTank = false;
    if (this.balloonTankSprite?.active) {
      const bs = this.balloonTankSprite;
      const be = this.ed(bs);
      const dist = Math.hypot(bs.x - blastX, bs.y - blastY);
      if (!be.balloonTankSurrendering && dist <= blastRadius + 175) {
        this.applyBalloonTankHit(bs, BALLOON_TANK_AMBUSH_OR_STEALTH_HIT_DMG, true);
        this.ctx.onBossCounterplayRefund?.(bs.x, bs.y, BALLOON_TANK_AMBUSH_BATTERY_REFUND);
        this.ctx.floater(
          bs.x,
          bs.y - 114,
          pick(ENEMY_COPY.leafBlowerUnplugged, getLocale()),
          "#00f5d4",
        );
        puncturedBalloonTank = true;
      }
    }

    let counteredHistorian = false;
    if (this.historianSprite?.active) {
      const hs = this.historianSprite;
      const dist = Math.hypot(hs.x - blastX, hs.y - blastY);
      if (dist <= blastRadius + 220) {
        counteredHistorian = this.triggerHistorianCallDrop();
      }
    }

    if (this.kunoichiSmokes.length > 0) {
      for (let ki = this.kunoichiSmokes.length - 1; ki >= 0; ki--) {
        const sm = this.kunoichiSmokes[ki]!;
        if (Math.hypot(sm.x - blastX, sm.y - blastY) <= blastRadius + sm.radius + 90) {
          this.kunoichiSmokes.splice(ki, 1);
        }
      }
    }

    if (this.seagalSprite?.active) {
      const ss = this.seagalSprite;
      const se = this.ed(ss);
      const dist = Math.hypot(ss.x - blastX, ss.y - blastY);
      const res = resolveSeagalAmbushCounterplay({
        distance: dist,
        ambushRadius: blastRadius,
        channelingCarrot: (se.seagalCarrotT ?? 0) > 0,
        passportOrbsActive: se.seagalPassportOrbs ?? 0,
        activeLasers: this.seagalLasers.length,
      });
      if (res.triggered) {
        if (res.interruptedCarrot) se.seagalCarrotT = 0;
        if (res.shatteredPassports > 0) se.seagalPassportOrbs = 0;
        if (res.clearedLasers > 0) this.seagalLasers.length = 0;
        if (res.staggerSec > 0) {
          se.seagalStaggerT = Math.max(se.seagalStaggerT ?? 0, res.staggerSec);
          se.seagalStaggerLabel = getSeagalStaggerBanner("ambush", getLocale());
          this.ctx.banner?.(se.seagalStaggerLabel, "#38bdf8");
          this.ctx.floater(ss.x, ss.y - 96, "CUT! SCENE OVER!", "#38bdf8");
        }
        if (res.batteryRefund > 0) {
          this.ctx.onBossCounterplayRefund?.(ss.x, ss.y, res.batteryRefund);
        }
      }
    }

    let counteredVladimir = false;
    if (this.vladimirSprite?.active) {
      const vs = this.vladimirSprite;
      const ve = this.ed(vs);
      const vPhase = ve.vladimirPhase ?? 1;
      if (vPhase === 1) {
        let hitWasher = false;
        for (let wi = 0; wi < this.vladimirWashers.length; wi++) {
          const w = this.vladimirWashers[wi]!;
          if (!w.active) continue;
          if (Math.hypot(w.x - blastX, w.y - blastY) <= blastRadius + 95) {
            this.damageVladimirWasher(wi, 280);
            hitWasher = true;
          }
        }
        if (hitWasher) {
          counteredVladimir = true;
          this.ctx.floater(
            vs.x,
            vs.y - 102,
            pick(ENEMY_COPY.washersDamaged, getLocale()),
            "#38bdf8",
          );
        }
      } else if (vPhase === 3) {
        let slammed = 0;
        for (let wi = 0; wi < this.vladimirWindows.length; wi++) {
          const win = this.vladimirWindows[wi]!;
          if (!win.active) continue;
          if (Math.hypot(win.x - blastX, win.y - blastY) <= blastRadius + 180) {
            win.active = false;
            win.timer = 0;
            slammed++;
            this.ctx.floater(
              win.x,
              win.y - 24,
              pick(ENEMY_COPY.windowSlammed, getLocale()),
              "#00f5d4",
            );
          }
        }
        if (slammed > 0) {
          counteredVladimir = true;
          this.ctx.onBossCounterplayRefund?.(blastX, blastY, 0.25);
        }
      }
    }

    return {
      clearedSmoke,
      staggeredVolokov,
      breachedTrees,
      staggeredBaba,
      clearedTreadFires,
      smashedPotemkin,
      jammedCatherine,
      counteredKadyrov,
      staggeredGeneral,
      staggeredS400,
      staggeredPrigozhin,
      staggeredMech,
      clearedFallout,
      puncturedBalloonTank,
      counteredHistorian,
      counteredVladimir,
    };
  }

  getVolokovState(): {
    active: boolean;
    stage: "truck" | "dismounted" | null;
    phase: string | null;
    staggered: boolean;
    staggerLeft: number;
    activeAttack: VolokovAttackKind | null;
  } {
    if (!this.volokovSprite?.active) {
      return {
        active: false,
        stage: null,
        phase: null,
        staggered: false,
        staggerLeft: 0,
        activeAttack: null,
      };
    }
    const e = this.ed(this.volokovSprite);
    return {
      active: true,
      stage: e.volokovStage ?? resolveVolokovStage(e.hp, e.max),
      phase: e.volokovPhase ?? resolveVolokovPhase(e.hp, e.max),
      staggered: (e.volokovStaggerT ?? 0) > 0,
      staggerLeft: Number((e.volokovStaggerT ?? 0).toFixed(2)),
      activeAttack: e.volokovActiveAttack ?? null,
    };
  }

  /**
   * Deterministic hook for Playwright verification to trigger any General Volokov attack on demand.
   */
  triggerVolokovAttack(kind: VolokovAttackKind): boolean {
    if (!this.volokovSprite?.active) return false;
    const s = this.volokovSprite;
    const e = this.ed(s);
    const tx = this.ctx.player.x;
    const ty = this.ctx.player.y;
    this.beginVolokovAttack(s, e, kind, tx, ty);
    return true;
  }

  private acquireMazeTreeSprite(x: number, y: number): Phaser.GameObjects.Image {
    const scene = this.ctx.player.scene;
    let img = this.mazeTreePool.pop() ?? null;
    if (!img || !img.scene) {
      img = scene.add.image(x, y, "maze_tree");
      img.setOrigin(0.5, 0.72);
    } else {
      img.setTexture("maze_tree");
      img.setPosition(x, y);
    }
    const texH = img.texture.getSourceImage().height || 88;
    const sc = 120 / texH;
    img.setScale(sc);
    img.setAlpha(0.35);
    img.clearTint();
    img.setDepth(y);
    img.setActive(true).setVisible(true);
    return img;
  }

  private releaseMazeTreeSprite(sprite: Phaser.GameObjects.Image | null) {
    if (!sprite) return;
    sprite.setActive(false).setVisible(false);
    sprite.clearTint();
    this.mazeTreePool.push(sprite);
  }

  private destroyMazeTreeAtIndex(idx: number, withSparks = true) {
    const tree = this.mazeTrees[idx];
    if (!tree) return;
    if (withSparks) {
      this.ctx.sparks?.(tree.x, tree.y - 16, 10, [0xe2e8f0, 0x22c55e, 0x854d0e, 0x4ade80], 70, 220);
      this.ctx.puff?.(tree.x, tree.y - 8, "smoke", 0.35, tree.y + 4);
    }
    this.releaseMazeTreeSprite(tree.sprite);
    const last = this.mazeTrees.pop()!;
    if (idx < this.mazeTrees.length) {
      this.mazeTrees[idx] = last;
    }
  }

  clearAllMazeTrees(withBurst = false) {
    for (let i = this.mazeTrees.length - 1; i >= 0; i--) {
      this.destroyMazeTreeAtIndex(i, withBurst);
    }
    this.mazeTrees.length = 0;
  }

  spawnLivingMazeAt(
    centerX: number,
    centerY: number,
    stage: BabaYagaStage = "mortar",
    phase: BabaYagaPhase = "normal",
    cycleSeed = 0,
  ): number {
    // Gracefully wither old maze trees so the arena stays crisp & capped under LIVING_TREE_POOL_MAX
    if (this.mazeTrees.length > 0) {
      this.clearAllMazeTrees(true);
    }
    const slots = computeLivingTreeMazeLayout(
      centerX,
      centerY,
      stage,
      phase,
      cycleSeed,
      this.pressure(),
      3600,
    );
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i]!;
      const sprite = this.acquireMazeTreeSprite(slot.x, slot.y);
      sprite.setVisible(false);
      this.mazeTrees.push({
        id: this.babaZoneId++,
        x: slot.x,
        y: slot.y,
        radius: slot.radius,
        hp: slot.hp,
        maxHp: slot.hp,
        elapsed: 0,
        maxLife: LIVING_TREE_MAX_LIFE_SEC,
        emergeDelay: slot.delay,
        emerged: false,
        hitFlashT: 0,
        sprite,
      });
    }
    synth.rootErupt();
    this.ctx.shakeCam(220, 0.013);
    return this.mazeTrees.length;
  }

  private damageMazeTreeAtIndex(idx: number, rawDamage: number, instantBreach = false): boolean {
    const tree = this.mazeTrees[idx];
    if (!tree) return false;
    if (instantBreach) {
      this.destroyMazeTreeAtIndex(idx, true);
      return true;
    }
    const lumberjackRank = this.ctx.getLumberjackRank?.() ?? 0;
    const dmg = computeLumberjackTreeDamage(rawDamage, lumberjackRank);
    tree.hp -= dmg;
    tree.hitFlashT = 0.12;
    if (tree.sprite) {
      tree.sprite.setTint(0xffffff);
      if (
        tree.hp > 0 &&
        tree.hp < tree.maxHp * 0.55 &&
        tree.sprite.texture.key !== "maze_tree_dmg"
      ) {
        tree.sprite.setTexture("maze_tree_dmg");
      }
    }
    if (tree.hp <= 0) {
      synth.timberBreak();
      this.destroyMazeTreeAtIndex(idx, true);
      return true;
    }
    return false;
  }

  damageMazeTreesInRadius(
    x: number,
    y: number,
    radius: number,
    damage: number,
    instantBreach = false,
  ): number {
    let shattered = 0;
    for (let i = this.mazeTrees.length - 1; i >= 0; i--) {
      const tree = this.mazeTrees[i]!;
      if (!tree.emerged && !instantBreach) continue;
      const reach = radius + tree.radius;
      const dx = tree.x - x;
      const dy = tree.y - y;
      if (dx * dx + dy * dy <= reach * reach) {
        if (this.damageMazeTreeAtIndex(i, damage, instantBreach)) {
          shattered++;
        }
      }
    }
    return shattered;
  }

  checkBulletHitsMazeTree(bullet: Phaser.Physics.Arcade.Sprite): boolean {
    if (!bullet.active || this.mazeTrees.length === 0) return false;
    const b = bullet.getData("bd") as BData | undefined;
    if (!b || !b.friendly) return false;
    const bx = bullet.x;
    const by = bullet.y;
    for (let i = this.mazeTrees.length - 1; i >= 0; i--) {
      const tree = this.mazeTrees[i]!;
      if (!tree.emerged) continue;
      const hitKey = -100000 - tree.id;
      if (b.hit.includes(hitKey)) continue;
      const dx = bx - tree.x;
      const dy = by - tree.y;
      const r = tree.radius + 10;
      if (dx * dx + dy * dy <= r * r) {
        b.hit.push(hitKey);
        this.damageMazeTreeAtIndex(i, b.dmg, false);
        if (b.aoe > 0) {
          const pStyle = selectExplosionStyleForProjectile(bullet.texture.key);
          this.ctx.explode(bx, by, Math.max(0.75, b.aoe / 46), pStyle);
          synth.explodeSound(pStyle, 0.8);
          this.ctx.aoe(bx, by, b.aoe, b.dmg * 0.55, 30);
        } else {
          this.ctx.sparks?.(bx, by, 4, [0xe2e8f0, 0x4ade80, 0x854d0e], 40, 120);
        }
        if (b.hit.length >= b.pierce) {
          this.ctx.recycle(bullet);
          return true;
        }
      }
    }
    return false;
  }

  resolvePlayerMazeTreeCollision(player: Phaser.Physics.Arcade.Sprite) {
    if (this.mazeTrees.length === 0) return;
    const isDashing = this.ctx.getDashT() > 0;
    const playerRadius = 17;
    for (let i = this.mazeTrees.length - 1; i >= 0; i--) {
      const tree = this.mazeTrees[i]!;
      if (!tree.emerged) continue;
      const dx = player.x - tree.x;
      const dy = player.y - tree.y;
      const minDist = tree.radius + playerRadius;
      const distSq = dx * dx + dy * dy;
      if (distSq < minDist * minDist) {
        if (isDashing) {
          // BMW GS Moto Charge slams hard through living birch walls!
          this.damageMazeTreeAtIndex(i, 120, false);
          if (!this.mazeTrees[i] || this.mazeTrees[i]!.id !== tree.id) {
            continue;
          }
        }
        const dist = Math.sqrt(distSq) || 0.001;
        const nx = dx / dist;
        const ny = dy / dist;
        const pushX = clamp(tree.x + nx * minDist, 32, 3568);
        const pushY = clamp(tree.y + ny * minDist, 32, 3568);
        player.setPosition(pushX, pushY);
        const body = player.body as Phaser.Physics.Arcade.Body | null;
        if (body) {
          body.position.set(
            pushX -
              body.halfWidth -
              body.offset.x +
              player.displayOriginX * player.scaleX -
              player.displayOriginX * player.scaleX,
            pushY - body.halfHeight,
          );
          body.updateFromGameObject();
        }
      }
    }
  }

  spawnBabaYaga() {
    this.ensureFreeSlots(26);
    const cam = this.ctx.cam;
    const dist = Math.min(395, (Math.min(cam.width, cam.height) * 0.48) / cam.zoom);
    const side = Math.random() < 0.5 ? 0 : Math.PI;
    const ang = side + (Math.random() - 0.5) * 0.7;
    const { x, y } = computeSafeBossSpawnPoint(
      this.ctx.player.x,
      this.ctx.player.y,
      dist,
      ang,
      3600,
      210,
      300,
    );

    const s = this.birth("babayaga", x, y);
    if (s) {
      this.babaSprite = s;
      const e = this.ed(s);
      e.babaPhase = "normal";
      e.babaStage = "mortar";
      e.babaAttackCd = 1.25;
      e.babaAttackIdx = 0;
      e.babaActiveAttack = null;
      e.babaOrbitDir = Math.random() < 0.5 ? 1 : -1;
      e.babaStaggerT = 0;
      e.babaStaggerCd = 0;
      delete e.babaLastAttack;
      e.summonCd = 10.5;
      e.phraseCd = 3.2;
      e.enraged = false;
      const missionId = this.ctx.getMissionId();
      if (!this.endlessMode && canSpawnBabaYaga(missionId)) {
        const mission = getMissionDef(missionId);
        e.missionTarget = true;
        e.missionTargetIdx = 1;
        e.missionTargetName = mission.targetNames[0] ?? "BABA YAGA (FLYING MORTAR / IZBUSHKA MK-Z)";
      }
    }

    // Haunted birchwood witch-guard escort
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      this.birth(
        "sapling",
        clamp(x + Math.cos(a) * 145, 140, 3460),
        clamp(y + Math.sin(a) * 145, 140, 3460),
      );
    }

    synth.siren();
    synth.witchCackle();
    this.ctx.shakeCam(500, 0.028);
    this.ctx.floater(
      this.ctx.player.x,
      this.ctx.player.y - 96,
      "[!!] BABA YAGA DESCENDS IN HER FLYING MORTAR!",
      "#4ade80",
    );
    this.ctx.comic?.(
      this.ctx.player.x,
      this.ctx.player.y - 130,
      "Z-WITCH INBOUND! BLAST LIVING TREES WITH AMBUSH!",
      "#4ade80",
    );
    this.ctx.banner?.(
      "[WITCH] BABA YAGA INBOUND! DODGE MORTAR BLITZ & BLAST LIVING TREE WALLS WITH AMBUSH!",
      "#4ade80",
    );
  }

  private beginBabaYagaAttack(
    s: Phaser.Physics.Arcade.Sprite,
    e: EData,
    attack: BabaYagaAttackKind,
    tx: number,
    ty: number,
  ) {
    const phase = e.babaPhase ?? resolveBabaYagaPhase(e.hp, e.max);
    const stage = e.babaStage ?? resolveBabaYagaStage(e.hp, e.max);
    const tuning = getBabaYagaAttackTuning(attack, phase);

    e.babaActiveAttack = attack;
    e.babaLastAttack = attack;
    e.babaAttackIdx = (e.babaAttackIdx ?? 0) + 1;
    e.babaAttackCd = tuning.cooldownSec;
    e.babaWindup = tuning.windupSec;
    e.babaWindupMax = tuning.windupSec;
    delete e.babaSwoopLeft;
    delete e.babaSwoopVx;
    delete e.babaSwoopVy;
    delete e.babaSwoopAng;
    delete e.babaStompTargetX;
    delete e.babaStompTargetY;

    const quote = getBabaYagaAttackQuote(attack, e.babaAttackIdx + e.id);
    this.ctx.comic?.(s.x, s.y - (stage === "hut_mech" ? 156 : 124), `"${quote}"`, "#4ade80");

    const pBody = this.ctx.player.body as Phaser.Physics.Arcade.Body | null;
    const pvx = pBody?.velocity.x ?? 0;
    const pvy = pBody?.velocity.y ?? 0;

    if (attack === "tree_maze_prison" || attack === "hut_maze_crush") {
      synth.witchCackle();
      this.ctx.floater(
        s.x,
        s.y - (stage === "hut_mech" ? 128 : 96),
        attack === "hut_maze_crush" ? "[!] IZBUSHKA LABYRINTH LOCKDOWN!" : "[!] LIVING TREE MAZE!",
        "#4ade80",
      );
      this.ctx.banner?.(
        attack === "hut_maze_crush"
          ? "[MAZE] IZBUSHKA MK-Z SEALS THE FOREST! USE ARTICLE 5 AMBUSH FOR TIMBER BREACH!"
          : "[MAZE] BABA YAGA RAISES A LIVING BIRCH LABYRINTH! SHOOT OR AMBUSH TO BREACH!",
        "#4ade80",
      );
      this.spawnLivingMazeAt(tx, ty, stage, phase, (e.babaAttackIdx ?? 1) + e.id);
    } else if (attack === "mortar_swoop") {
      synth.mortarSwoop();
      const ang = Math.atan2(ty - s.y, tx - s.x);
      const swoopSpd = phase === "overdrive" ? 395 : 350;
      e.babaSwoopAng = ang;
      e.babaSwoopVx = Math.cos(ang) * swoopSpd;
      e.babaSwoopVy = Math.sin(ang) * swoopSpd;
      this.ctx.floater(s.x, s.y - 96, pick(ENEMY_COPY.babaMortarSwoop, getLocale()), "#facc15");
      this.ctx.banner?.(
        "[!] MORTAR BLITZ! BAIT BABA YAGA INTO WASHING MACHINE DECOY FOR SPIN-OUT STAGGER!",
        "#facc15",
      );
    } else if (attack === "pestle_hex") {
      synth.witchCackle();
      this.ctx.floater(s.x, s.y - 96, pick(ENEMY_COPY.babaPestleHex, getLocale()), "#a855f7");
    } else if (attack === "chicken_stomp") {
      synth.hutStomp();
      const stompX = clamp(s.x + (tx - s.x) * 0.25, 160, 3440);
      const stompY = clamp(s.y + 34 + (ty - s.y) * 0.25, 160, 3440);
      e.babaStompTargetX = stompX;
      e.babaStompTargetY = stompY;
      this.stompZones.push({
        id: this.babaZoneId++,
        x: stompX,
        y: stompY,
        innerRadius: CHICKEN_STOMP_INNER_RADIUS,
        outerRadius: CHICKEN_STOMP_OUTER_RADIUS,
        elapsed: 0,
        duration: tuning.windupSec,
      });
      this.ctx.floater(s.x, s.y - 128, pick(ENEMY_COPY.babaChickenStomp, getLocale()), "#ff2e42");
    } else if (attack === "chimney_barrage") {
      synth.witchCackle();
      this.ctx.floater(s.x, s.y - 128, pick(ENEMY_COPY.babaChimneyEmbers, getLocale()), "#ff5400");
      const targets = computeChimneyBarrageTargets(
        tx,
        ty,
        pvx,
        pvy,
        s.x,
        s.y,
        phase,
        (e.babaAttackIdx ?? 0) * 11 + e.id,
        3600,
      );
      for (let i = 0; i < targets.length; i++) {
        const sp = targets[i]!;
        this.chimneyZones.push({
          id: this.babaZoneId++,
          x: sp.x,
          y: sp.y,
          radius: sp.radius,
          elapsed: 0,
          duration: sp.delay,
          launchX: s.x + e.face * 24,
          launchY: s.y - 96,
        });
      }
    } else if (attack === "sapling_summon") {
      synth.rootErupt();
      this.ctx.floater(
        s.x,
        s.y - 128,
        pick(ENEMY_COPY.babaSaplingsUprooted, getLocale()),
        "#22c55e",
      );
    }
  }

  triggerBabaStagger(fromDecoySpinOut = false): boolean {
    if (!this.babaSprite?.active) return false;
    const s = this.babaSprite;
    const e = this.ed(s);
    if ((e.babaStaggerT ?? 0) > 0 || (e.babaStaggerCd ?? 0) > 0) return false;
    e.babaStaggerT =
      BABA_STAGGER_DURATION_SEC * computeVeraStaggerDurationMul(this.ctx.getVeraRank?.() ?? 0);
    e.babaStaggerCd = BABA_STAGGER_COOLDOWN_SEC;
    e.babaActiveAttack = null;
    delete e.babaWindup;
    delete e.babaWindupMax;
    delete e.babaSwoopLeft;
    delete e.babaSwoopVx;
    delete e.babaSwoopVy;
    delete e.babaSwoopAng;
    e.babaAttackCd = 1.1;

    synth.volokovCrash();
    this.ctx.shakeCam(320, 0.022);
    this.ctx.shockwave?.(s.x, s.y, 2.5, "ring_flannel");
    this.ctx.sparks?.(s.x, s.y - 20, 18, [0x4ade80, 0xfacc15, 0x00f5d4, 0xffffff], 80, 260);
    this.ctx.floater(
      s.x,
      s.y - 110,
      fromDecoySpinOut ? "[★ MORTAR SPIN-OUT!] +60% DMG!" : "[★ AMBUSH SPIN-OUT!] +60% DMG!",
      "#00f5d4",
    );
    this.ctx.comic?.(s.x, s.y - 144, "MY BROOM!! MY MORTAR!! *DIZZY*", "#00f5d4");
    this.ctx.banner?.(
      "[★ MORTAR SPIN-OUT] BABA YAGA STAGGERED FOR 2.6s — +60% WEAKPOINT DAMAGE!",
      "#00f5d4",
    );
    return true;
  }

  getBabaYagaState(): {
    active: boolean;
    stage: BabaYagaStage | null;
    phase: BabaYagaPhase | null;
    staggered: boolean;
    staggerLeft: number;
    activeAttack: BabaYagaAttackKind | null;
    activeMazeTrees: number;
  } {
    if (!this.babaSprite?.active) {
      return {
        active: false,
        stage: null,
        phase: null,
        staggered: false,
        staggerLeft: 0,
        activeAttack: null,
        activeMazeTrees: this.mazeTrees.length,
      };
    }
    const e = this.ed(this.babaSprite);
    return {
      active: true,
      stage: e.babaStage ?? resolveBabaYagaStage(e.hp, e.max),
      phase: e.babaPhase ?? resolveBabaYagaPhase(e.hp, e.max),
      staggered: (e.babaStaggerT ?? 0) > 0,
      staggerLeft: Number((e.babaStaggerT ?? 0).toFixed(2)),
      activeAttack: e.babaActiveAttack ?? null,
      activeMazeTrees: this.mazeTrees.length,
    };
  }

  triggerBabaYagaAttack(kind: BabaYagaAttackKind): boolean {
    if (!this.babaSprite?.active) return false;
    const s = this.babaSprite;
    const e = this.ed(s);
    this.beginBabaYagaAttack(s, e, kind, this.ctx.player.x, this.ctx.player.y);
    return true;
  }

  private clearAllCatherineHazards(withExplosionFx: boolean) {
    this.fabergeZones.length = 0;
    this.imperialArtilleryZones.length = 0;
    this.treadFireZones.length = 0;
    for (let i = 0; i < this.potemkinBarricades.length; i++) {
      const b = this.potemkinBarricades[i]!;
      if (withExplosionFx) {
        this.ctx.explode(b.x, b.y, 0.9, "vehicle");
      }
      if (b.sprite) {
        b.sprite.setActive(false).setVisible(false);
        this.potemkinPool.push(b.sprite);
      }
    }
    this.potemkinBarricades.length = 0;
    for (let i = 0; i < this.monuments.length; i++) {
      const m = this.monuments[i]!;
      if (withExplosionFx) {
        this.ctx.explode(m.x, m.y, 1.1, "armor");
      }
      if (m.sprite) {
        m.sprite.setActive(false).setVisible(false);
        this.monumentPool.push(m.sprite);
      }
    }
    this.monuments.length = 0;
    this.cyberTractor.active = false;
    this.cyberTractor.hooked = false;
    this.cyberTractor.hookLeft = 0;
    if (this.cyberTractorSprite) {
      this.cyberTractorSprite.setActive(false).setVisible(false);
    }
    this.tractorNextTimer = CATHERINE_TRACTOR_FIRST_DELAY_SEC;
  }

  private acquirePotemkinSprite(x: number, y: number): Phaser.GameObjects.Image | null {
    const scene = this.ctx.player.scene;
    if (!scene?.textures?.exists("potemkin_barricade")) return null;
    let img = this.potemkinPool.pop() ?? null;
    if (!img || !img.scene) {
      img = scene.add.image(x, y, "potemkin_barricade");
    } else {
      img.setTexture("potemkin_barricade").setPosition(x, y);
    }
    const scale = 92 / Math.max(1, img.height);
    img
      .setOrigin(0.5, 0.72)
      .setScale(scale)
      .setAlpha(1)
      .setDepth(y + 10)
      .setActive(true)
      .setVisible(true);
    return img;
  }

  private acquireMonumentSprite(x: number, y: number): Phaser.GameObjects.Image | null {
    const scene = this.ctx.player.scene;
    if (!scene?.textures?.exists("mech_monument")) return null;
    let img = this.monumentPool.pop() ?? null;
    if (!img || !img.scene) {
      img = scene.add.image(x, y, "mech_monument");
    } else {
      img.setTexture("mech_monument").setPosition(x, y);
    }
    const scale = 124 / Math.max(1, img.height);
    img
      .setOrigin(0.5, 0.76)
      .setScale(scale)
      .setAlpha(1)
      .setDepth(y + 14)
      .setActive(true)
      .setVisible(true);
    return img;
  }

  private destroyPotemkinBarricadeAt(index: number, dropReward: boolean) {
    const b = this.potemkinBarricades[index];
    if (!b) return;
    const bx = b.x;
    const by = b.y;
    const reward = b.rewardKind;
    if (b.sprite) {
      b.sprite.setActive(false).setVisible(false);
      this.potemkinPool.push(b.sprite);
    }
    this.potemkinBarricades.splice(index, 1);
    if (!dropReward) return;
    this.ctx.explode(bx, by, 1.0, "vehicle");
    synth.timberBreak();
    this.ctx.shakeCam(130, 0.008);
    if (reward === "medkit") {
      this.ctx.spawnGem(bx, by, 0, true);
      this.ctx.floater(bx, by - 36, pick(ENEMY_COPY.potemkinMedkitSeed, getLocale()), "#4ade80");
    } else {
      this.ctx.floater(bx, by - 36, pick(ENEMY_COPY.potemkinTrap, getLocale()), "#facc15");
      for (let m = -1; m <= 1; m += 2) {
        this.birth("matryoshka", clamp(bx + m * 24, 150, 3450), clamp(by + 12, 150, 3450));
      }
    }
    // Every smashed Potemkin facade rewards a gleaming Sunflower Seed toward Pavel's Resistance Shield!
    this.ctx.spawnSunflowerSeedAt?.(bx + 18, by - 14);
  }

  damagePotemkinInRadius(x: number, y: number, radius: number, damage: number): number {
    let broken = 0;
    for (let i = this.potemkinBarricades.length - 1; i >= 0; i--) {
      const b = this.potemkinBarricades[i]!;
      if (!b.emerged) continue;
      if (Math.hypot(b.x - x, b.y - y) <= radius + b.radius) {
        b.hp -= damage;
        b.hitFlashT = 0.1;
        if (b.hp <= 0) {
          this.destroyPotemkinBarricadeAt(i, true);
          broken += 1;
        } else if (b.sprite && b.hp < b.maxHp * 0.5) {
          if (b.sprite.scene.textures.exists("potemkin_barricade_dmg")) {
            b.sprite.setTexture("potemkin_barricade_dmg");
          }
        }
      }
    }
    return broken;
  }

  checkBulletHitsPotemkin(bullet: Phaser.Physics.Arcade.Sprite): boolean {
    if (this.potemkinBarricades.length === 0) return false;
    const bd = bullet.getData("bd") as BData | undefined;
    if (!bd || !bd.friendly) return false;
    for (let i = this.potemkinBarricades.length - 1; i >= 0; i--) {
      const b = this.potemkinBarricades[i]!;
      if (!b.emerged) continue;
      const dx = bullet.x - b.x;
      const dy = bullet.y - b.y;
      if (dx * dx + dy * dy <= (b.radius + 10) * (b.radius + 10)) {
        const hitKey = -(20000 + b.id);
        if (bd.hit.includes(hitKey)) return false;
        bd.hit.push(hitKey);
        b.hp -= bd.dmg;
        b.hitFlashT = 0.09;
        this.ctx.sparks?.(b.x, b.y - 12, 4, [0xfacc15, 0x0d9488], 40, 120);
        if (b.hp <= 0) {
          this.destroyPotemkinBarricadeAt(i, true);
        } else if (b.sprite && b.hp < b.maxHp * 0.5) {
          if (b.sprite.scene.textures.exists("potemkin_barricade_dmg")) {
            b.sprite.setTexture("potemkin_barricade_dmg");
          }
        }
        if (bd.hit.length >= bd.pierce) {
          this.ctx.recycle(bullet);
          return true;
        }
        return false;
      }
    }
    return false;
  }

  resolvePlayerCatherineObstacles(player: Phaser.Physics.Arcade.Sprite) {
    const pRad = 22;
    for (let i = 0; i < this.potemkinBarricades.length; i++) {
      const b = this.potemkinBarricades[i]!;
      if (!b.emerged) continue;
      const dx = player.x - b.x;
      const dy = player.y - b.y;
      const dist = Math.hypot(dx, dy);
      const minDist = b.radius + pRad;
      if (dist > 0.01 && dist < minDist) {
        const push = minDist - dist;
        player.x = clamp(player.x + (dx / dist) * push, 64, 3536);
        player.y = clamp(player.y + (dy / dist) * push, 64, 3536);
      }
    }
    for (let i = 0; i < this.monuments.length; i++) {
      const m = this.monuments[i]!;
      if (!m.impacted) continue;
      const dx = player.x - m.x;
      const dy = player.y - m.y;
      const dist = Math.hypot(dx, dy);
      const minDist = m.radius + pRad;
      if (dist > 0.01 && dist < minDist) {
        const push = minDist - dist;
        player.x = clamp(player.x + (dx / dist) * push, 64, 3536);
        player.y = clamp(player.y + (dy / dist) * push, 64, 3536);
      }
    }
  }

  spawnCatherine() {
    if (this.catherineSprite?.active) return;
    if (!this.endlessMode && !canSpawnCatherine(this.ctx.getMissionId())) return;
    this.ensureFreeSlots(14);
    const { x, y } = computeSafeBossSpawnPoint(
      this.ctx.player.x,
      this.ctx.player.y,
      360,
      Math.random() * Math.PI * 2,
      3600,
      200,
      300,
    );
    const s = this.birth("catherine", x, y);
    if (s) {
      const e = this.ed(s);
      e.missionTarget = !this.endlessMode;
      e.missionTargetName = CATHERINE_BOSS_NAME;
      e.catherinePhase = "phase1";
      e.catherineAttackCd = 1.3;
      e.catherineAttackIdx = 0;
      e.catherineActiveAttack = null;
      e.catherineGearExposeT = 0;
      e.catherineGearCycleCd = CATHERINE_GEAR_EXPOSE_INTERVAL_SEC * 0.65;
      e.catherineGearDmgAccum = 0;
      e.catherineStunT = 0;
      e.catherineStunCd = 0;
      e.catherineTractorSlowT = 0;
      e.catherineTreadDist = 0;
      e.catherineLastX = x;
      e.catherineLastY = y;
      e.catherineMinionCd = 5.5;
      this.catherineSprite = s;
    }
    this.tractorNextTimer = CATHERINE_TRACTOR_FIRST_DELAY_SEC;

    synth.siren();
    synth.catherineIntro();
    this.ctx.shakeCam(560, 0.036);
    this.ctx.shockwave?.(x, y, 4.2, "ring_fire");
    this.ctx.banner?.("KATEŘINA II. VELIKÁ (CARS-BOT 3000) DEPLOYED! SABOTUJ OZUBENÍ!", "#eab308");
    this.ctx.floater(x, y - 178, pick(ENEMY_COPY.catherineIntroFloater, getLocale()), "#facc15");
    this.ctx.comic?.(x, y - 216, '"NOVÉ RUSKO SE ROZJÍŽDÍ NA PÁSECH!"', "#ef4444");

    // Imperial escort: Steam Cossacks + Suicide Matryoshkas
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      this.birth(
        "cossack",
        clamp(x + Math.cos(a) * 140, 150, 3450),
        clamp(y + Math.sin(a) * 140, 150, 3450),
      );
    }
    for (let i = 0; i < 2; i++) {
      const a = 0.6 + i * Math.PI;
      this.birth(
        "matryoshka",
        clamp(x + Math.cos(a) * 155, 150, 3450),
        clamp(y + Math.sin(a) * 155, 150, 3450),
      );
    }
  }

  private beginCatherineAttack(
    s: Phaser.Physics.Arcade.Sprite,
    e: EData,
    kind: CatherineAttackKind,
    px: number,
    py: number,
  ) {
    const phase = e.catherinePhase ?? resolveCatherinePhase(e.hp, e.max);
    const tuning = getCatherineAttackTuning(kind, phase);
    const idx = (e.catherineAttackIdx ?? 0) + 1;
    e.catherineAttackIdx = idx;
    e.catherineLastAttack = kind;
    e.catherineActiveAttack = kind;
    e.catherineWindup = tuning.windupSec;
    e.catherineWindupMax = tuning.windupSec;
    e.catherineAttackCd = tuning.cooldownSec;

    const aimAng = Math.atan2(py - s.y, px - s.x);
    e.aim = aimAng;
    const quote = getCatherineAttackQuote(kind, idx);

    if (kind === "royal_fan") {
      this.ctx.floater(s.x, s.y - 172, pick(ENEMY_COPY.catherineRoyalFan, getLocale()), "#facc15");
      this.ctx.comic?.(s.x, s.y - 210, quote, "#facc15");
    } else if (kind === "faberge_bombs") {
      this.ctx.floater(s.x, s.y - 172, pick(ENEMY_COPY.catherineFaberge, getLocale()), "#ef4444");
      this.ctx.comic?.(s.x, s.y - 210, quote, "#fb923c");
    } else if (kind === "governor_laser") {
      e.catherineLaserBaseAim = aimAng;
      e.catherineLaserSweepDir = idx % 2 === 0 ? 1 : -1;
      e.catherineLaserSweepLeft = 0;
      e.catherineLaserHitCd = 0;
      synth.laserCharge();
      this.ctx.floater(s.x, s.y - 172, pick(ENEMY_COPY.catherineLaser, getLocale()), "#ff2e42");
      this.ctx.comic?.(s.x, s.y - 210, quote, "#ff2e42");
    } else if (kind === "imperial_artillery") {
      this.ctx.floater(s.x, s.y - 172, pick(ENEMY_COPY.catherineArtillery, getLocale()), "#fb923c");
      this.ctx.comic?.(s.x, s.y - 210, quote, "#facc15");
    } else if (kind === "crinoline_saw_rush") {
      e.catherineSawAng = aimAng;
      e.catherineSawLeft = 0;
      synth.phaseShift();
      this.ctx.floater(s.x, s.y - 172, pick(ENEMY_COPY.catherineBuzzsaw, getLocale()), "#ff5400");
      this.ctx.comic?.(s.x, s.y - 210, quote, "#ff5400");
    } else if (kind === "potemkin_drop") {
      this.ctx.floater(s.x, s.y - 172, pick(ENEMY_COPY.catherinePotemkin, getLocale()), "#00f5d4");
      this.ctx.comic?.(s.x, s.y - 210, quote, "#2dd4bf");
    } else if (kind === "absolute_autocracy") {
      e.catherineAutocracyLeft = 0;
      e.catherineAutocracyWave = 0;
      synth.phaseShift();
      this.ctx.floater(s.x, s.y - 176, pick(ENEMY_COPY.catherineAutocracy, getLocale()), "#ffd60a");
      this.ctx.comic?.(s.x, s.y - 214, quote, "#ffd60a");
    }
  }

  private executeCatherineAttack(
    s: Phaser.Physics.Arcade.Sprite,
    e: EData,
    kind: CatherineAttackKind,
    px: number,
    py: number,
  ) {
    const phase = e.catherinePhase ?? resolveCatherinePhase(e.hp, e.max);
    const dmgScale = this.damageScale();
    const aimAng = Math.atan2(py - s.y, px - s.x);
    const pBody = this.ctx.player.body as Phaser.Physics.Arcade.Body | null;
    const pvx = pBody?.velocity.x ?? 0;
    const pvy = pBody?.velocity.y ?? 0;

    if (kind === "royal_fan") {
      const fireWave = (waveIdx: number) => {
        if (!s.active) return;
        const ce = this.ed(s);
        if ((ce.catherineStunT ?? 0) > 0) return;
        const fan = computeRoyalFanProjectiles(aimAng, phase, waveIdx);
        const colors = [0xff2e42, 0xfacc15, 0x38bdf8];
        const spd = phase === "phase3" ? 265 : phase === "phase2" ? 238 : 210;
        const dmg = 14 * dmgScale;
        for (let i = 0; i < fan.length; i++) {
          const p = fan[i]!;
          const shot = this.ctx.shoot(
            s.x + Math.cos(p.angle) * 56,
            s.y - 12 + Math.sin(p.angle) * 56,
            p.angle,
            spd,
            dmg,
            1,
            false,
            "imperial_orb",
            2.6,
            0,
            false,
          );
          shot?.setTint(colors[p.colorTier]!);
        }
        synth.fabergePop();
      };
      const baseWave = e.catherineAttackIdx ?? 0;
      fireWave(baseWave);
      if (hasRoyalFanSecondWave(phase)) {
        this.ctx.delayedCall(270, () => fireWave(baseWave + 1));
      }
      this.ctx.shakeCam(130, 0.008);
      e.catherineActiveAttack = null;
    } else if (kind === "faberge_bombs") {
      const targets = computeFabergeBombTargets(
        px,
        py,
        pvx,
        pvy,
        phase,
        (e.catherineAttackIdx ?? 1) * 1.37,
      );
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i]!;
        this.fabergeZones.push({
          id: this.catherineZoneId++,
          x: t.x,
          y: t.y,
          radius: t.radius,
          elapsed: 0,
          duration: t.delay,
          launchX: s.x - 42 * (e.face < 0 ? -1 : 1),
          launchY: s.y - 44,
          spiralOffset: t.spiralOffset,
        });
      }
      synth.katyushaBarrage();
      e.catherineActiveAttack = null;
    } else if (kind === "governor_laser") {
      e.catherineLaserSweepLeft = phase === "phase3" ? 1.55 : 1.75;
      e.catherineLaserHitCd = 0;
      synth.laserSweep();
      this.ctx.shakeCam(260, 0.016);
    } else if (kind === "imperial_artillery") {
      const targets = computeImperialArtilleryTargets(
        px,
        py,
        pvx,
        pvy,
        (e.catherineAttackIdx ?? 1) * 1.13,
      );
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i]!;
        this.imperialArtilleryZones.push({
          id: this.catherineZoneId++,
          x: t.x,
          y: t.y,
          radius: t.radius,
          elapsed: 0,
          duration: t.delay,
        });
      }
      synth.boom(false);
      e.catherineActiveAttack = null;
    } else if (kind === "crinoline_saw_rush") {
      e.catherineSawAng = aimAng;
      e.catherineSawLeft = 1.25;
      this.ctx.shakeCam(220, 0.015);
      this.ctx.shockwave?.(s.x, s.y, 2.2, "ring_fire");
    } else if (kind === "potemkin_drop") {
      const drops = computePotemkinVillageDrops(px, py, (e.catherineAttackIdx ?? 1) * 1.7);
      const hp = Math.round(POTEMKIN_BARRICADE_BASE_HP * this.pressure());
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i]!;
        while (this.potemkinBarricades.length >= POTEMKIN_BARRICADE_POOL_MAX) {
          this.destroyPotemkinBarricadeAt(0, false);
        }
        this.potemkinBarricades.push({
          id: this.catherineZoneId++,
          x: d.x,
          y: d.y,
          radius: POTEMKIN_BARRICADE_RADIUS,
          hp,
          maxHp: hp,
          elapsed: 0,
          emergeDelay: d.delay,
          emerged: false,
          maxLife: POTEMKIN_BARRICADE_MAX_LIFE_SEC,
          hitFlashT: 0,
          rewardKind: d.rewardKind,
          sprite: null,
        });
      }
      synth.rootErupt();
      e.catherineActiveAttack = null;
    } else if (kind === "absolute_autocracy") {
      // Drop 3 warning-marked Mechanical Monuments + initiate 3 concentric golden projectile rings!
      const drops = computeMechanicalMonumentDrops(
        px,
        py,
        s.x,
        s.y,
        (e.catherineAttackIdx ?? 1) * 1.25,
      );
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i]!;
        while (this.monuments.length >= MONUMENT_POOL_MAX) {
          const old = this.monuments.shift()!;
          if (old.sprite) {
            old.sprite.setActive(false).setVisible(false);
            this.monumentPool.push(old.sprite);
          }
        }
        this.monuments.push({
          id: this.catherineZoneId++,
          x: d.x,
          y: d.y,
          radius: MONUMENT_RADIUS,
          elapsed: 0,
          impactDelay: d.delay,
          impacted: false,
          maxLife: MONUMENT_MAX_LIFE_SEC,
          sprite: null,
        });
      }
      e.catherineAutocracyLeft = 1.65;
      e.catherineAutocracyWave = 0;
      this.ctx.shakeCam(360, 0.024);
      this.ctx.shockwave?.(s.x, s.y, 3.4, "ring_fire");
    }
  }

  spawnCyberTractor(): boolean {
    if (!this.catherineSprite?.active) return false;
    const bs = this.catherineSprite;
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const spawnSide = Math.random() < 0.5 ? -1 : 1;
    const startX = clamp(px + spawnSide * 520, 140, 3460);
    const startY = clamp(py - 280, 160, 3440);
    const vx = -spawnSide * 195;
    const vy = 62;
    this.cyberTractor = {
      active: true,
      x: startX,
      y: startY,
      vx,
      vy,
      elapsed: 0,
      duration: 7.4,
      hooked: true,
      hookLeft: CATHERINE_TRACTOR_SLOW_DURATION_SEC,
    };

    const be = this.ed(bs);
    be.catherineTractorSlowT = Math.max(
      be.catherineTractorSlowT ?? 0,
      CATHERINE_TRACTOR_SLOW_DURATION_SEC,
    );
    // Cyber-Tractor yanks Catherine's skirt armor open, creating a coordinated CRIT DPS window!
    if ((be.catherineStunT ?? 0) <= 0) {
      be.catherineGearExposeT = Math.max(
        be.catherineGearExposeT ?? 0,
        CATHERINE_TRACTOR_GEAR_EXPOSE_SEC,
      );
    }

    const scene = this.ctx.player.scene;
    if (scene?.textures?.exists("cyber_tractor")) {
      if (!this.cyberTractorSprite || !this.cyberTractorSprite.scene) {
        this.cyberTractorSprite = scene.add.image(startX, startY, "cyber_tractor");
      }
      const scale = 124 / Math.max(1, this.cyberTractorSprite.height);
      this.cyberTractorSprite
        .setPosition(startX, startY)
        .setScale(scale)
        .setFlipX(vx < 0)
        .setDepth(startY + 20)
        .setActive(true)
        .setVisible(true);
    }

    synth.tractorHook();
    this.ctx.shakeCam(210, 0.014);
    this.ctx.sparks?.(bs.x, bs.y + 116, 14, [0x00f5d4, 0xfacc15, 0xffffff], 70, 210);
    this.ctx.banner?.(
      "KYBER-TRAKTOR ZAHÁKL KATEŘINU! (-60% SPEED + ODKRYTÉ OZUBENÍ — PALTE!)",
      "#38bdf8",
    );
    this.ctx.floater(bs.x, bs.y - 178, pick(ENEMY_COPY.cyberTractorHook, getLocale()), "#00f5d4");
    return true;
  }

  exposeCatherineGears(exposed = true, durationSec = CATHERINE_GEAR_EXPOSE_DURATION_SEC): boolean {
    if (!this.catherineSprite?.active) return false;
    const e = this.ed(this.catherineSprite);
    if (!exposed) {
      e.catherineGearExposeT = 0;
      return true;
    }
    e.catherineGearExposeT = Math.max(e.catherineGearExposeT ?? 0, durationSec);
    e.catherineGearCycleCd = CATHERINE_GEAR_EXPOSE_INTERVAL_SEC;
    this.ctx.floater(
      this.catherineSprite.x,
      this.catherineSprite.y + 94,
      "★ OZUBENÍ ODHALENO! CRIT SLABINA! ★",
      "#00f5d4",
    );
    return true;
  }

  triggerCatherineStun(fromDecoyJam = false): boolean {
    if (!this.catherineSprite?.active) return false;
    const s = this.catherineSprite;
    const e = this.ed(s);
    e.catherineStunT =
      CATHERINE_STUN_DURATION_SEC * computeVeraStaggerDurationMul(this.ctx.getVeraRank?.() ?? 0);
    e.catherineStunCd = CATHERINE_STUN_COOLDOWN_SEC;
    e.catherineGearExposeT = 0;
    e.catherineGearDmgAccum = 0;
    e.catherineActiveAttack = null;
    e.catherineWindup = 0;
    e.catherineLaserSweepLeft = 0;
    e.catherineSawLeft = 0;
    e.catherineAutocracyLeft = 0;
    synth.gearSabotageStun();
    this.ctx.shakeCam(360, 0.025);
    this.ctx.shockwave?.(s.x, s.y + 62, 3.4, "ring_flannel");
    this.ctx.sparks?.(s.x, s.y + 78, 26, [0x00f5d4, 0xfacc15, 0xffffff], 85, 250);
    if (fromDecoyJam) {
      this.ctx.banner?.(
        "★ PRAČKA V OZUBENÍ! KATEŘINA ZASEKNUTÁ NA 3s (+45% DMG + SEMÍNKA)!",
        "#00f5d4",
      );
      this.ctx.floater(s.x, s.y - 178, "★ PRAČKA V OZUBENÍ! 3s STUN! ★", "#00f5d4");
      this.ctx.comic?.(s.x, s.y - 216, '"PROKLETÁ ČESKÁ PRAČKA V MÉM OZUBENÍ!!"', "#00f5d4");
      // Drop 2 gleaming Sunflower Seeds right onto the boulevard for Pavel's Resistance Shield!
      this.ctx.spawnSunflowerSeedAt?.(s.x - 105, s.y + 70);
      this.ctx.spawnSunflowerSeedAt?.(s.x + 105, s.y + 70);
    } else {
      this.ctx.banner?.("SABOTÁŽ OZUBENÍ! KATEŘINA OMRÁČENA NA 3s (+45% DMG + XP)!", "#00f5d4");
      this.ctx.floater(s.x, s.y - 178, "★ STUNNED! 3s! +XP SHOWER! ★", "#00f5d4");
    }
    for (let i = 0; i < CATHERINE_STUN_XP_DROPS; i++) {
      const a = (i / CATHERINE_STUN_XP_DROPS) * Math.PI * 2;
      this.ctx.spawnGem(s.x + Math.cos(a) * 106, s.y + 52 + Math.sin(a) * 68, 12);
    }
    return true;
  }

  triggerCatherineAttack(kind: CatherineAttackKind): boolean {
    if (!this.catherineSprite?.active) return false;
    const s = this.catherineSprite;
    const e = this.ed(s);
    this.beginCatherineAttack(s, e, kind, this.ctx.player.x, this.ctx.player.y);
    return true;
  }

  getCatherineState() {
    if (!this.catherineSprite?.active) {
      return {
        active: false,
        phase: null as CatherinePhase | null,
        gearsExposed: false,
        stunned: false,
        stunLeft: 0,
        tractorSlowed: false,
        tractorActive: this.cyberTractor.active,
        activeAttack: null as CatherineAttackKind | null,
        barricades: this.potemkinBarricades.length,
        monuments: this.monuments.length,
        treadFires: this.treadFireZones.length,
      };
    }
    const e = this.ed(this.catherineSprite);
    return {
      active: true,
      phase: e.catherinePhase ?? resolveCatherinePhase(e.hp, e.max),
      gearsExposed: (e.catherineGearExposeT ?? 0) > 0,
      stunned: (e.catherineStunT ?? 0) > 0,
      stunLeft: Number((e.catherineStunT ?? 0).toFixed(2)),
      tractorSlowed: (e.catherineTractorSlowT ?? 0) > 0,
      tractorActive: this.cyberTractor.active,
      activeAttack: e.catherineActiveAttack ?? null,
      barricades: this.potemkinBarricades.length,
      monuments: this.monuments.length,
      treadFires: this.treadFireZones.length,
    };
  }

  private tickCatherineZones(dt: number) {
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const dmgScale = this.damageScale();
    const phase = this.catherineSprite?.active
      ? (this.ed(this.catherineSprite).catherinePhase ?? "phase1")
      : "phase1";

    // 1. Fabergé Cluster Bombs -> detonate into circular spiral of glowing projectiles
    for (let i = this.fabergeZones.length - 1; i >= 0; i--) {
      const z = this.fabergeZones[i]!;
      z.elapsed += dt;
      if (z.elapsed >= z.duration) {
        this.fabergeZones.splice(i, 1);
        this.ctx.explode(z.x, z.y, 1.35, "firework");
        synth.fabergePop();
        this.ctx.shakeCam(160, 0.011);
        const dist = Math.hypot(px - z.x, py - z.y);
        if (dist <= z.radius && this.ctx.isAlive()) {
          this.ctx.hurtPlayer(16 * dmgScale, false, true);
        }
        const spiral = computeFabergeSpiralAngles(phase, z.spiralOffset);
        const spd = phase === "phase3" ? 230 : 195;
        for (let k = 0; k < spiral.length; k++) {
          const shot = this.ctx.shoot(
            z.x,
            z.y,
            spiral[k]!,
            spd,
            12 * dmgScale,
            1,
            false,
            "imperial_orb",
            2.3,
            0,
            false,
          );
          shot?.setTint(k % 2 === 0 ? 0xfacc15 : 0xef4444);
        }
      }
    }

    // 2. Phase 1 Imperial Artillery Salvos
    for (let i = this.imperialArtilleryZones.length - 1; i >= 0; i--) {
      const z = this.imperialArtilleryZones[i]!;
      z.elapsed += dt;
      if (z.elapsed >= z.duration) {
        this.imperialArtilleryZones.splice(i, 1);
        this.ctx.explode(z.x, z.y, 1.5, "artillery");
        synth.explodeSound("artillery", 1.1);
        this.ctx.shakeCam(180, 0.012);
        if (Math.hypot(px - z.x, py - z.y) <= z.radius && this.ctx.isAlive()) {
          this.ctx.hurtPlayer(18 * dmgScale, false, true);
        }
      }
    }

    // 3. Nové Rusko — Burning Tank Tread Scorched Fire Zones
    for (let i = this.treadFireZones.length - 1; i >= 0; i--) {
      const f = this.treadFireZones[i]!;
      f.life -= dt;
      if (f.life <= 0) {
        this.treadFireZones.splice(i, 1);
        continue;
      }
      f.tick -= dt;
      if (f.tick <= 0) {
        f.tick = 0.42;
        if (this.ctx.isAlive() && Math.hypot(px - f.x, py - f.y) <= f.radius) {
          this.ctx.hurtPlayer(8 * dmgScale, false, true);
        }
      }
    }

    // 4. Potemkin Village Destructible Barricades
    for (let i = this.potemkinBarricades.length - 1; i >= 0; i--) {
      const b = this.potemkinBarricades[i]!;
      b.elapsed += dt;
      if (b.hitFlashT > 0) b.hitFlashT = Math.max(0, b.hitFlashT - dt);
      if (!b.emerged && b.elapsed >= b.emergeDelay) {
        b.emerged = true;
        b.sprite = this.acquirePotemkinSprite(b.x, b.y);
        this.ctx.explode(b.x, b.y, 0.85, "vehicle");
        this.ctx.shakeCam(120, 0.008);
        if (Math.hypot(px - b.x, py - b.y) <= b.radius + 14 && this.ctx.isAlive()) {
          this.ctx.hurtPlayer(12 * dmgScale, false, true);
        }
      } else if (b.emerged) {
        if (b.sprite) {
          b.sprite.setTint(b.hitFlashT > 0 ? 0xffffff : 0xffffff);
          if (b.hitFlashT <= 0) b.sprite.clearTint();
          else b.sprite.setTintFill(0xffffff);
        }
        if (b.elapsed >= b.emergeDelay + b.maxLife) {
          this.destroyPotemkinBarricadeAt(i, false);
        }
      }
    }

    // 5. Phase 3 Falling Mechanical Monuments (Temporary Solid Obstacles)
    for (let i = this.monuments.length - 1; i >= 0; i--) {
      const m = this.monuments[i]!;
      m.elapsed += dt;
      if (!m.impacted && m.elapsed >= m.impactDelay) {
        m.impacted = true;
        m.sprite = this.acquireMonumentSprite(m.x, m.y);
        this.ctx.explode(m.x, m.y, 1.5, "armor");
        synth.mechStomp();
        this.ctx.shakeCam(240, 0.017);
        this.ctx.shockwave?.(m.x, m.y, 2.1, "ring_fire");
        if (Math.hypot(px - m.x, py - m.y) <= m.radius + 22 && this.ctx.isAlive()) {
          this.ctx.hurtPlayer(22 * dmgScale, false, true);
        }
      } else if (m.impacted && m.elapsed >= m.impactDelay + m.maxLife) {
        if (m.sprite) {
          m.sprite.setActive(false).setVisible(false);
          this.monumentPool.push(m.sprite);
        }
        this.monuments.splice(i, 1);
      }
    }

    // 6. Allied Ukrainian Cyber-Tractor Schedule & Towing Pass
    if (this.catherineSprite?.active) {
      if (!this.cyberTractor.active) {
        this.tractorNextTimer -= dt;
        if (this.tractorNextTimer <= 0) {
          this.tractorNextTimer =
            CATHERINE_TRACTOR_MIN_INTERVAL_SEC +
            Math.random() *
              (CATHERINE_TRACTOR_MAX_INTERVAL_SEC - CATHERINE_TRACTOR_MIN_INTERVAL_SEC);
          this.spawnCyberTractor();
        }
      } else {
        this.cyberTractor.elapsed += dt;
        this.cyberTractor.x = clamp(this.cyberTractor.x + this.cyberTractor.vx * dt, 90, 3510);
        this.cyberTractor.y = clamp(this.cyberTractor.y + this.cyberTractor.vy * dt, 90, 3510);
        if (this.cyberTractor.hookLeft > 0) {
          this.cyberTractor.hookLeft = Math.max(0, this.cyberTractor.hookLeft - dt);
          if (this.cyberTractor.hookLeft <= 0) {
            this.cyberTractor.hooked = false;
          }
        }
        if (this.cyberTractorSprite) {
          this.cyberTractorSprite
            .setPosition(
              this.cyberTractor.x,
              this.cyberTractor.y + Math.sin(this.cyberTractor.elapsed * 18) * 2.5,
            )
            .setDepth(this.cyberTractor.y + 20);
        }
        if (this.cyberTractor.elapsed >= this.cyberTractor.duration) {
          this.cyberTractor.active = false;
          this.cyberTractor.hooked = false;
          if (this.cyberTractorSprite) {
            this.cyberTractorSprite.setActive(false).setVisible(false);
          }
        }
      }
    } else if (this.cyberTractor.active) {
      this.cyberTractor.active = false;
      this.cyberTractor.hooked = false;
      if (this.cyberTractorSprite) {
        this.cyberTractorSprite.setActive(false).setVisible(false);
      }
    }
  }

  // ============================================================================
  // MISSION 8 BOSS: GENERÁLPLUKOVNÍK RAMZAN „DON“ KADYROV, NIČITEL SEMAFORŮ
  // ============================================================================

  private clearAllKadyrovHazards() {
    this.donWaveZones.length = 0;
    this.fallingSemaforZones.length = 0;
    this.emptyBarrageTracers.length = 0;
    this.selfieFlashLingerT = 0;
  }

  private applyKadyrovHitboxAndSprite(s: Phaser.Physics.Arcade.Sprite, e: EData) {
    const inTruck = Boolean(e.kadyrovCybertruckActive || (e.kadyrovCybertruckTrappedT ?? 0) > 0);
    const mods = computeKadyrovMedalModifiers(e.kadyrovBonusMedals ?? 0);
    const height = inTruck
      ? KADYROV_CYBERTRUCK_DISPLAY_HEIGHT
      : Math.round(KADYROV_DISPLAY_HEIGHT * (1 + (mods.hitboxMultiplier - 1) * 0.45));
    const hitRatio = inTruck ? 0.48 : Math.min(0.68, KADYROV_HITBOX_RATIO * mods.hitboxMultiplier);
    const baseTex = inTruck ? "kadyrov_cybertruck" : "kadyrov";
    const dir = e.face < 0 ? "l" : "r";
    const initTex = s.scene.textures.exists(`${baseTex}_${dir}_0`)
      ? `${baseTex}_${dir}_0`
      : baseTex;
    this.ctx.dress(s, initTex, height, hitRatio);
  }

  spawnKadyrov(force = false) {
    if (this.kadyrovSprite?.active) return;
    if (!force && !this.endlessMode && !canSpawnKadyrov(this.ctx.getMissionId())) return;
    const ang = Math.random() * Math.PI * 2;
    const { x, y } = computeSafeBossSpawnPoint(
      this.ctx.player.x,
      this.ctx.player.y,
      460,
      ang,
      3600,
      260,
      320,
    );
    const s = this.birth("kadyrov", x, y);
    if (!s) return;
    const e = this.ed(s);
    e.missionTarget = !this.endlessMode && this.ctx.getMissionId() === 8;
    this.kadyrovSprite = s;
    this.kadyrovSpawned = true;
    synth.donShout();
    synth.medalClink();
    this.ctx.shakeCam(460, 0.028);
    this.ctx.shockwave?.(x, y, 3.6, "ring_fire");
    this.ctx.banner?.("BOSS: GENPLK. RAMZAN 'DON' KADYROV · NIČITEL SEMAFORŮ! (3 FÁZE)", "#ffd60a");
    this.ctx.comic?.(
      x,
      y - 120,
      '"DON! NASTAVTE KRUHOVÁ SVĚTLA, JDEME ZNIČIT TY SEMAFORY, DON!"',
      "#ffd60a",
    );
    // Escort a pair of posing TikTokers on entry
    for (let i = 0; i < 2; i++) {
      const ex = clamp(x + (i === 0 ? -95 : 95), 160, 3440);
      const ey = clamp(y + 52, 160, 3440);
      this.birth("tiktok", ex, ey);
    }
  }

  private emitDonShoutWave(originX: number, originY: number, fromHologram = false) {
    synth.donShout();
    this.donWaveZones.push({
      id: this.kadyrovZoneId++,
      x: originX,
      y: originY,
      radius: 28,
      maxRadius: KADYROV_DON_WAVE_MAX_RADIUS,
      elapsed: 0,
      duration: KADYROV_DON_WAVE_DURATION_SEC,
      hitPlayer: false,
    });
    this.ctx.floater(
      originX,
      originY - 82,
      fromHologram ? pick(ENEMY_COPY.kadyrovHologramDon, getLocale()) : "DON!!",
      "#f43f5e",
    );
    this.ctx.shockwave?.(originX, originY, 2.4, "ring_fire");
  }

  private beginKadyrovAttack(
    s: Phaser.Physics.Arcade.Sprite,
    e: EData,
    attack: KadyrovAttackKind,
    px: number,
    py: number,
  ) {
    const phase = e.kadyrovPhase ?? resolveKadyrovPhase(e.hp, e.max);
    const tuning = getKadyrovAttackTuning(attack, phase);
    e.kadyrovActiveAttack = attack;
    e.kadyrovLastAttack = attack;
    e.kadyrovWindup = tuning.windupSec;
    e.kadyrovWindupMax = tuning.windupSec;
    e.kadyrovAttackCd = tuning.cooldownSec;
    e.kadyrovAttackIdx = (e.kadyrovAttackIdx ?? 0) + 1;

    const originX =
      e.kadyrovHologramActive && !e.kadyrovHologramRevealed ? (e.kadyrovHologramX ?? s.x) : s.x;
    const originY =
      e.kadyrovHologramActive && !e.kadyrovHologramRevealed ? (e.kadyrovHologramY ?? s.y) : s.y;
    this.ctx.floater(originX, originY - 96, tuning.floaterText, tuning.color);
    if (
      attack === "cybertruck_charge" ||
      attack === "frontline_hologram" ||
      attack === "golden_panic" ||
      attack === "tactical_pushups"
    ) {
      this.ctx.banner?.(tuning.bannerText, tuning.color);
    }
    this.ctx.comic?.(
      originX,
      originY - 134,
      `"${getKadyrovAttackQuote(attack, e.kadyrovAttackIdx)}"`,
      tuning.color,
    );
    if (attack === "cybertruck_charge") {
      e.aim = Math.atan2(py - s.y, px - s.x);
    }
  }

  private executeKadyrovAttack(
    s: Phaser.Physics.Arcade.Sprite,
    e: EData,
    attack: KadyrovAttackKind,
    px: number,
    py: number,
  ) {
    const dmgScale = this.damageScale();
    const isHologramOrigin = Boolean(e.kadyrovHologramActive && !e.kadyrovHologramRevealed);
    const ox = isHologramOrigin ? (e.kadyrovHologramX ?? s.x) : s.x;
    const oy = isHologramOrigin ? (e.kadyrovHologramY ?? s.y) : s.y;

    if (attack === "empty_barrage") {
      const ricochets = computeEmptyBarrageRicochets({
        bossX: ox,
        bossY: oy,
        playerX: px,
        playerY: py,
        seed: (e.kadyrovAttackIdx ?? 0) * 13 + e.id,
      });
      synth.vulcanBurst();
      this.ctx.shakeCam(190, 0.011);
      for (let i = 0; i < ricochets.length; i++) {
        const r = ricochets[i]!;
        this.emptyBarrageTracers.push({
          x1: ox,
          y1: oy - 14,
          x2: r.targetX,
          y2: r.targetY,
          life: 0.52,
          maxLife: 0.52,
        });
        this.ctx.sparks?.(r.targetX, r.targetY, 6, [0xffd60a, 0xef4444, 0x22c55e], 70, 175);
        for (let bi = 0; bi < r.ricochetAngles.length; bi++) {
          const ang = r.ricochetAngles[bi]!;
          const spd = 235 + (bi % 3) * 35;
          const b = this.ctx.shoot(
            r.targetX,
            r.targetY,
            ang,
            spd,
            11 * dmgScale,
            1,
            false,
            "bullet",
            2.35,
            0,
            false,
          );
          b?.setTint(0xffd60a);
        }
        this.fallingSemaforZones.push({
          id: this.kadyrovZoneId++,
          x: r.debrisX,
          y: r.debrisY,
          radius: r.debrisRadius,
          elapsed: 0,
          duration: 1.2 + i * 0.14,
          launchX: r.targetX,
          launchY: r.targetY,
        });
      }
    } else if (attack === "don_shout") {
      this.emitDonShoutWave(ox, oy, isHologramOrigin);
      e.kadyrovDonShoutCd = KADYROV_DON_SHOUT_INTERVAL_SEC;
    } else if (attack === "tiktok_summon") {
      const pts = computeTikTokBattalionFormation({
        bossX: ox,
        bossY: oy,
        playerX: px,
        playerY: py,
        count: 6,
      });
      synth.medalClink();
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i]!;
        const ally = this.birth(
          "tiktok",
          clamp(ox + (pt.x - ox) * 0.45, 140, 3460),
          clamp(oy + (pt.y - oy) * 0.45, 140, 3460),
        );
        if (ally) {
          const ae = this.ed(ally);
          ae.tiktokPoserOnly = true;
          ae.tiktokPoseX = pt.x;
          ae.tiktokPoseY = pt.y;
          ae.tiktokFlashCd = 0.55 + i * 0.28;
          ae.tiktokFlashVisT = 0;
          ae.tiktokBumpCd = 0;
        }
      }
    } else if (attack === "cybertruck_charge") {
      e.kadyrovCybertruckActive = true;
      e.kadyrovCybertruckRideT = KADYROV_CYBERTRUCK_RIDE_DURATION_SEC;
      e.kadyrovCybertruckTrappedT = 0;
      e.kadyrovCybertruckTurnCd = 1.35;
      e.kadyrovCybertruckMgCd = 0.24;
      e.kadyrovCybertruckExhaustCd = 0.12;
      const chargeAng = Math.atan2(py - s.y, px - s.x);
      e.aim = chargeAng;
      e.kadyrovCybertruckVx = Math.cos(chargeAng) * KADYROV_CYBERTRUCK_SPEED;
      e.kadyrovCybertruckVy = Math.sin(chargeAng) * KADYROV_CYBERTRUCK_SPEED;
      this.applyKadyrovHitboxAndSprite(s, e);
      this.ctx.shakeCam(260, 0.016);
      this.ctx.shockwave?.(s.x, s.y, 2.4, "ring_fire");
      this.ctx.floater(s.x, s.y - 98, pick(ENEMY_COPY.kadyrovCybertruckMg, getLocale()), "#e2e8f0");
    } else if (attack === "tactical_pushups") {
      e.kadyrovPushupT = 1.8;
      e.kadyrovPushupPulseCd = 0.55;
      const before = e.kadyrovEgoShield ?? 0;
      e.kadyrovEgoShield = Math.min(
        KADYROV_MAX_EGO_SHIELD_LAYERS,
        before + KADYROV_PUSHUPS_LAYERS_GAINED,
      );
      synth.medalClink();
      this.ctx.floater(
        s.x,
        s.y - 92,
        interpolate(pick(ENEMY_COPY.kadyrovEgoShield, getLocale()), {
          layers: e.kadyrovEgoShield,
        }),
        "#c084fc",
      );
    } else if (attack === "frontline_hologram") {
      this.activateKadyrovFrontlineHologram(s, e, px, py);
    } else if (attack === "golden_panic") {
      e.kadyrovGoldenPanicLeft = 3;
      e.kadyrovGoldenPanicCd = 0.05;
      e.kadyrovGoldenPanicWave = (e.kadyrovGoldenPanicWave ?? 0) + 1;
    }
  }

  private activateKadyrovFrontlineHologram(
    s: Phaser.Physics.Arcade.Sprite,
    e: EData,
    px: number,
    py: number,
  ) {
    // Disengage Cybertruck if he was still riding when Phase 3 hit
    if (e.kadyrovCybertruckActive || (e.kadyrovCybertruckTrappedT ?? 0) > 0) {
      e.kadyrovCybertruckActive = false;
      e.kadyrovCybertruckRideT = 0;
      e.kadyrovCybertruckTrappedT = 0;
      this.applyKadyrovHitboxAndSprite(s, e);
    }
    const holoX = clamp(s.x, 420, 3180);
    const holoY = clamp(s.y, 420, 3180);
    e.kadyrovHologramActive = true;
    e.kadyrovHologramRevealed = false;
    e.kadyrovHologramX = holoX;
    e.kadyrovHologramY = holoY;
    e.kadyrovHologramSalvoCd = 1.1;
    e.kadyrovHologramSalvoIdx = 0;

    const corner = selectFurthestRosneftCorner(px, py);
    e.kadyrovGasStationLabel = corner.label;
    s.setPosition(corner.x, corner.y);
    e.kadyrovLastStepX = corner.x;
    e.kadyrovLastStepY = corner.y;

    synth.phaseShift();
    this.ctx.shakeCam(360, 0.024);
    this.ctx.shockwave?.(holoX, holoY, 3.0, "ring_flannel");
    this.ctx.banner?.(
      `[ZELENÉ PLÁTNO!] HOLOGRAM JE FALEŠNÝ — NAJDI KADYROVA U ${corner.label}!`,
      "#22c55e",
    );
    this.ctx.comic?.(
      holoX,
      holoY - 125,
      '"DO TŘÍ DNŮ DOBUDEME BERLÍN A VARŠAVU, DON! (JSME URČITĚ V PRVNÍ LINII!)"',
      "#22c55e",
    );
  }

  revealKadyrovGasStation(): boolean {
    if (!this.kadyrovSprite?.active) return false;
    const s = this.kadyrovSprite;
    const e = this.ed(s);
    if (!e.kadyrovHologramActive || e.kadyrovHologramRevealed) return false;
    e.kadyrovHologramRevealed = true;
    e.kadyrovHologramActive = false;
    e.kadyrovAttackCd = 0.35;
    e.kadyrovGoldenPanicLeft = 3;
    e.kadyrovGoldenPanicCd = 0.1;
    e.kadyrovGoldenPanicWave = (e.kadyrovGoldenPanicWave ?? 0) + 1;
    synth.donShout();
    synth.medalClink();
    this.ctx.shakeCam(320, 0.022);
    this.ctx.shockwave?.(s.x, s.y, 2.8, "ring_fire");
    this.ctx.banner?.(
      "KADYROV ODHALEN U BENZÍNKY ROSNĚFŤ! ZLATÁ PANIKA — ROLEXKY, IPHONY & ZLATÉ PISTOLE!",
      "#ffd60a",
    );
    this.ctx.comic?.(
      s.x,
      s.y - 122,
      '"JAK JSTE MĚ NAŠLI U ROSNĚFTI, DON?! TADY MÁTE ROLEXKY A IPHONY!"',
      "#ffd60a",
    );
    return true;
  }

  brickKadyrovCybertruck(fromDecoy = false): boolean {
    if (!this.kadyrovSprite?.active) return false;
    const s = this.kadyrovSprite;
    const e = this.ed(s);
    if (!e.kadyrovCybertruckActive && (e.kadyrovCybertruckTrappedT ?? 0) <= 0) {
      // Allow debug probe to put him directly into the bricked Cybertruck trap state
      e.kadyrovCybertruckActive = true;
      this.applyKadyrovHitboxAndSprite(s, e);
    }
    e.kadyrovCybertruckActive = false;
    e.kadyrovCybertruckRideT = 0;
    e.kadyrovCybertruckTrappedT = KADYROV_CYBERTRUCK_TRAPPED_DURATION_SEC;
    e.kadyrovEgoShield = 0;
    e.kadyrovActiveAttack = null;
    e.kadyrovWindup = 0;
    this.applyKadyrovHitboxAndSprite(s, e);
    synth.cybertruckBrick();
    this.ctx.shakeCam(310, 0.022);
    this.ctx.sparks?.(s.x, s.y - 18, 16, [0x38bdf8, 0xfacc15, 0xff2e42], 90, 230);
    this.ctx.floater(
      s.x,
      s.y - 102,
      pick(ENEMY_COPY.kadyrovRemotelyDisabled, getLocale()),
      "#38bdf8",
    );
    this.ctx.banner?.(
      "CYBERTRUCK: VZDÁLENĚ DEAKTIVOVÁNO VÝROBCEM! 5s OKNO PRO MAX DPS (+65%)!",
      "#38bdf8",
    );
    this.ctx.comic?.(
      s.x,
      s.y - 134,
      '"ELONE! OTEVŘI MI DVEŘE, DON! TO SKLO NEJDE ROZBÍT!!"',
      "#38bdf8",
    );
    if (fromDecoy) {
      this.ctx.onBossCounterplayRefund?.(s.x, s.y, KADYROV_CYBERTRUCK_DECOY_BATTERY_REFUND);
    }
    return true;
  }

  triggerKadyrovPradaSlip(force = false): boolean {
    if (!this.kadyrovSprite?.active) return false;
    const s = this.kadyrovSprite;
    const e = this.ed(s);
    const res = rollPradaBootSlip({
      onMudOrCurb: true,
      roll01: force ? 0.05 : Math.random(),
      maxHp: e.max,
      slipCooldownLeft: force ? 0 : (e.kadyrovPradaSlipCd ?? 0),
      cybertruckActive: force
        ? false
        : Boolean(e.kadyrovCybertruckActive || (e.kadyrovCybertruckTrappedT ?? 0) > 0),
      hologramHidden: force
        ? false
        : Boolean(e.kadyrovHologramActive && !e.kadyrovHologramRevealed),
    });
    if (!res.slipped) return false;

    if (force && (e.kadyrovCybertruckActive || (e.kadyrovCybertruckTrappedT ?? 0) > 0)) {
      e.kadyrovCybertruckActive = false;
      e.kadyrovCybertruckRideT = 0;
      e.kadyrovCybertruckTrappedT = 0;
      this.applyKadyrovHitboxAndSprite(s, e);
    }

    e.kadyrovPradaSlipT = res.stunSec;
    e.kadyrovPradaSlipCd = KADYROV_PRADA_SLIP_COOLDOWN_SEC;
    e.kadyrovActiveAttack = null;
    e.kadyrovWindup = 0;
    e.kadyrovPushupT = 0;
    // Deal 5% max HP self-damage (floored at 1 HP so Pavel lands the finishing blow!)
    const appliedSelfDmg = Math.min(Math.max(0, e.hp - 1), res.selfDamage);
    e.hp = Math.max(1, e.hp - appliedSelfDmg);
    synth.pradaSlip();
    this.ctx.shakeCam(240, 0.018);
    this.ctx.sparks?.(s.x, s.y + 42, 12, [0xef4444, 0xfacc15, 0x78350f], 70, 180);
    this.ctx.floater(
      s.x,
      s.y - 94,
      `PRADA UKLOUZNUTÍ! -${Math.round(appliedSelfDmg)} HP (-5%)!`,
      "#ff2e42",
    );
    this.ctx.comic?.(
      s.x,
      s.y - 130,
      '"MÉ PRADA BOTY! TEN OBRUBNÍK JE NATO SABOTÁŽ, DON!!"',
      "#ff2e42",
    );
    return true;
  }

  triggerKadyrovStrategicRetreat(hazardX?: number, hazardY?: number, force = false): boolean {
    if (!this.kadyrovSprite?.active) return false;
    const s = this.kadyrovSprite;
    const e = this.ed(s);
    const hx = hazardX ?? this.ctx.player.x;
    const hy = hazardY ?? this.ctx.player.y;
    const res = evaluateStrategicRetreat({
      bossX: s.x,
      bossY: s.y,
      hazardX: hx,
      hazardY: hy,
      dangerRadius: force ? 99999 : KADYROV_REAL_DANGER_RADIUS,
      retreatCooldownLeft: force ? 0 : (e.kadyrovRetreatCd ?? 0),
      cybertruckTrapped: force ? false : (e.kadyrovCybertruckTrappedT ?? 0) > 0,
      pradaSlipStunned: force ? false : (e.kadyrovPradaSlipT ?? 0) > 0,
    });
    if (!res.triggered) return false;

    // Immediately abort any active windup / pushups / Cybertruck ride and sprint to nearest edge!
    if (e.kadyrovCybertruckActive) {
      e.kadyrovCybertruckActive = false;
      e.kadyrovCybertruckRideT = 0;
      this.applyKadyrovHitboxAndSprite(s, e);
    }
    e.kadyrovActiveAttack = null;
    e.kadyrovWindup = 0;
    e.kadyrovPushupT = 0;
    e.kadyrovRetreatT = KADYROV_STRATEGIC_RETREAT_DURATION_SEC;
    e.kadyrovRetreatCd = KADYROV_STRATEGIC_RETREAT_COOLDOWN_SEC;
    e.kadyrovRetreatAng = res.fleeAngle;
    e.kadyrovRetreatShotCd = 0.32;
    synth.donShout();
    synth.medalClink();
    this.ctx.floater(s.x, s.y - 96, pick(ENEMY_COPY.kadyrovRetreatFloater, getLocale()), "#fb923c");
    this.ctx.comic?.(
      s.x,
      s.y - 132,
      '"POZOR, TO BYLA OPRAVDOVÁ VÝBUŠNINA! STRATEGICKÝ ÚSTUP, DON!!"',
      "#fb923c",
    );
    return true;
  }

  notifyRealExplosionNearKadyrov(x: number, y: number): boolean {
    if (!this.kadyrovSprite?.active) return false;
    const e = this.ed(this.kadyrovSprite);
    if (e.kadyrovHologramActive && !e.kadyrovHologramRevealed) return false;
    return this.triggerKadyrovStrategicRetreat(x, y, false);
  }

  triggerKadyrovAttack(attack: KadyrovAttackKind): boolean {
    if (!this.kadyrovSprite?.active) return false;
    const s = this.kadyrovSprite;
    const e = this.ed(s);
    e.kadyrovPradaSlipT = 0;
    e.kadyrovRetreatT = 0;
    if (attack === "frontline_hologram") {
      e.kadyrovPhase = "phase3";
      this.activateKadyrovFrontlineHologram(s, e, this.ctx.player.x, this.ctx.player.y);
      return true;
    }
    if (attack === "golden_panic") {
      e.kadyrovPhase = "phase3";
      e.kadyrovHologramActive = false;
      e.kadyrovHologramRevealed = true;
    }
    this.beginKadyrovAttack(s, e, attack, this.ctx.player.x, this.ctx.player.y);
    // Execute right away if probe wants instant visual feedback after tiny windup
    this.executeKadyrovAttack(s, e, attack, this.ctx.player.x, this.ctx.player.y);
    e.kadyrovWindup = 0;
    e.kadyrovActiveAttack = null;
    return true;
  }

  getKadyrovState(): {
    active: boolean;
    hp: number;
    maxHp: number;
    x: number;
    y: number;
    phase: KadyrovPhase | null;
    egoShield: number;
    bonusMedals: number;
    cybertruckActive: boolean;
    cybertruckTrapped: boolean;
    pradaSlip: boolean;
    strategicRetreat: boolean;
    hologramActive: boolean;
    hologramRevealed: boolean;
    hologramX: number;
    hologramY: number;
    gasStationLabel: string | null;
    donWaveCount: number;
    semaforZoneCount: number;
    poserCount: number;
  } {
    let poserCount = 0;
    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (s.active && this.ed(s).tiktokPoserOnly) poserCount++;
    }
    if (!this.kadyrovSprite?.active) {
      return {
        active: false,
        hp: 0,
        maxHp: 0,
        x: 0,
        y: 0,
        phase: null,
        egoShield: 0,
        bonusMedals: 0,
        cybertruckActive: false,
        cybertruckTrapped: false,
        pradaSlip: false,
        strategicRetreat: false,
        hologramActive: false,
        hologramRevealed: false,
        hologramX: 0,
        hologramY: 0,
        gasStationLabel: null,
        donWaveCount: this.donWaveZones.length,
        semaforZoneCount: this.fallingSemaforZones.length,
        poserCount,
      };
    }
    const s = this.kadyrovSprite;
    const e = this.ed(s);
    return {
      active: true,
      hp: Math.round(e.hp),
      maxHp: Math.round(e.max),
      x: Math.round(s.x),
      y: Math.round(s.y),
      phase: e.kadyrovPhase ?? resolveKadyrovPhase(e.hp, e.max),
      egoShield: e.kadyrovEgoShield ?? 0,
      bonusMedals: e.kadyrovBonusMedals ?? 0,
      cybertruckActive: Boolean(e.kadyrovCybertruckActive),
      cybertruckTrapped: (e.kadyrovCybertruckTrappedT ?? 0) > 0,
      pradaSlip: (e.kadyrovPradaSlipT ?? 0) > 0,
      strategicRetreat: (e.kadyrovRetreatT ?? 0) > 0,
      hologramActive: Boolean(e.kadyrovHologramActive && !e.kadyrovHologramRevealed),
      hologramRevealed: Boolean(e.kadyrovHologramRevealed),
      hologramX: Math.round(e.kadyrovHologramX ?? 0),
      hologramY: Math.round(e.kadyrovHologramY ?? 0),
      gasStationLabel: e.kadyrovGasStationLabel ?? null,
      donWaveCount: this.donWaveZones.length,
      semaforZoneCount: this.fallingSemaforZones.length,
      poserCount,
    };
  }

  private tickKadyrovHazards(dt: number) {
    if (this.selfieFlashLingerT > 0) {
      this.selfieFlashLingerT = Math.max(0, this.selfieFlashLingerT - dt);
    }

    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const alive = this.ctx.isAlive();
    const isStealth = this.ctx.isStealth();
    const dashT = this.ctx.getDashT();
    const dmgScale = this.damageScale();

    // 1. Check FPV Drone proximity for Efekt reálného nebezpečí -> Strategic Retreat!
    if (this.kadyrovSprite?.active) {
      const ks = this.kadyrovSprite;
      const ke = this.ed(ks);
      if (
        !(ke.kadyrovHologramActive && !ke.kadyrovHologramRevealed) &&
        (ke.kadyrovRetreatCd ?? 0) <= 0
      ) {
        const dronePos = this.ctx.hasDroneNear?.(ks.x, ks.y, KADYROV_DRONE_DANGER_RADIUS);
        if (dronePos) {
          this.triggerKadyrovStrategicRetreat(dronePos.x, dronePos.y, false);
        }
      }
    }

    // 2. Golden MG empty-barrage tracer lines decay
    for (let i = this.emptyBarrageTracers.length - 1; i >= 0; i--) {
      const tr = this.emptyBarrageTracers[i]!;
      tr.life -= dt;
      if (tr.life <= 0) this.emptyBarrageTracers.splice(i, 1);
    }

    // 3. Expanding "DON!" soundwaves -> minimal damage + 2.0s Brain-Cell Loss (reversed controls!)
    for (let i = this.donWaveZones.length - 1; i >= 0; i--) {
      const z = this.donWaveZones[i]!;
      z.elapsed += dt;
      const prog = clamp(z.elapsed / z.duration, 0, 1);
      z.radius = 28 + (z.maxRadius - 28) * prog;
      if (alive && !isStealth && dashT <= 0 && !z.hitPlayer) {
        const dist = Math.hypot(px - z.x, py - z.y);
        if (Math.abs(dist - z.radius) <= 36) {
          z.hitPlayer = true;
          this.ctx.hurtPlayer(
            Math.max(2, Math.round(KADYROV_DON_SHOUT_DAMAGE * dmgScale)),
            false,
            true,
          );
          this.ctx.applyBrainRot?.(KADYROV_BRAIN_ROT_DURATION_SEC);
          this.ctx.floater(px, py - 46, pick(ENEMY_COPY.kadyrovBrainRot, getLocale()), "#f43f5e");
        }
      }
      if (z.elapsed >= z.duration) {
        this.donWaveZones.splice(i, 1);
      }
    }

    // 4. Falling smashed Traffic Light debris zones -> impact burst + 4 colored glass shrapnel bolts!
    for (let i = this.fallingSemaforZones.length - 1; i >= 0; i--) {
      const z = this.fallingSemaforZones[i]!;
      z.elapsed += dt;
      if (z.elapsed >= z.duration) {
        this.ctx.explode(z.x, z.y, 1.35, "shrapnel");
        synth.explodeSound("shrapnel", 1.0);
        this.ctx.sparks?.(z.x, z.y, 12, [0xef4444, 0xfacc15, 0x22c55e], 90, 210);
        if (alive && !isStealth && dashT <= 0 && Math.hypot(px - z.x, py - z.y) <= z.radius) {
          this.ctx.hurtPlayer(Math.round(14 * dmgScale), false, true);
          this.ctx.floater(
            px,
            py - 44,
            pick(ENEMY_COPY.kadyrovTrafficLightFall, getLocale()),
            "#facc15",
          );
        }
        // Burst 4 red/yellow/green traffic-light glass shards outward
        const shardColors = [0xef4444, 0xfacc15, 0x22c55e, 0xfacc15];
        for (let si = 0; si < 4; si++) {
          const ang = (si / 4) * Math.PI * 2 + Math.PI * 0.25;
          const b = this.ctx.shoot(
            z.x,
            z.y,
            ang,
            220,
            10 * dmgScale,
            1,
            false,
            "bullet",
            1.75,
            0,
            false,
          );
          b?.setTint(shardColors[si]!);
        }
        this.fallingSemaforZones.splice(i, 1);
      }
    }
  }

  // ============================================================================
  // MISSION 4: SUPREME TSAR-TANK MK-9000 (PUTIN BODY DOUBLE #7 INFLATABLE TANK)
  // ============================================================================

  spawnBalloonTank(force = false) {
    if (!force && !this.endlessMode && !canSpawnBalloonTank(this.ctx.getMissionId())) return;
    if (this.balloonTankSprite?.active) return;
    this.ensureFreeSlots(8);
    const ang = Math.PI * 0.15;
    const pt = computeSafeBossSpawnPoint(
      this.ctx.player.x,
      this.ctx.player.y,
      360,
      ang,
      3600,
      260,
      260,
    );
    const s = this.birth("balloon_tank", pt.x, pt.y);
    if (!s) return;
    const e = this.ed(s);
    e.missionTarget = true;
    e.missionTargetName = "SUPREME TSAR-TANK MK-9000";
    this.balloonTankSprite = s;
    this.balloonTankSpawned = true;

    // Over-the-top apocalyptic boss arrival to sell the prank!
    synth.mechRoar();
    synth.siren();
    this.ctx.shakeCam(560, 0.036);
    this.ctx.shockwave?.(pt.x, pt.y, 4.2, "ring_fire");
    this.ctx.banner?.(
      "[OMEGA BOSS ARRIVED!] SUPREME TSAR-TANK MK-9000 — SURVIVE IF YOU CAN!",
      "#ff2e42",
    );
    this.ctx.comic?.(pt.x, pt.y - 120, `"${getBalloonTankQuote("inflated", 0)}"`, "#ffd60a");
    this.beginBalloonTankAttack(s, e, "morale_speech", this.ctx.player.x, this.ctx.player.y);
  }

  private beginBalloonTankAttack(
    s: Phaser.Physics.Arcade.Sprite,
    e: EData,
    attack: BalloonTankAttackKind,
    px: number,
    py: number,
  ) {
    const tuning = getBalloonTankAttackTuning(attack);
    e.balloonTankActiveAttack = attack;
    e.balloonTankLastAttack = attack;
    e.balloonTankWindup = tuning.windupSec;
    e.balloonTankWindupMax = tuning.windupSec;
    e.balloonTankAttackCd = tuning.cooldownSec;
    e.balloonTankAttackIdx = (e.balloonTankAttackIdx ?? 0) + 1;
    if (attack === "foam_cannon") {
      e.balloonTankFoamTargetX = px;
      e.balloonTankFoamTargetY = py;
      synth.laserCharge();
    } else if (attack === "morale_speech") {
      e.balloonTankMoralePulseT = 1.4;
      synth.truckHorn();
    } else {
      synth.balloonSqueak();
    }
    this.ctx.floater(s.x, s.y - 104, tuning.floaterText, tuning.color);
    this.ctx.banner?.(tuning.bannerText, tuning.color);
  }

  private executeBalloonTankAttack(
    s: Phaser.Physics.Arcade.Sprite,
    e: EData,
    attack: BalloonTankAttackKind,
    px: number,
    py: number,
  ) {
    if (e.balloonTankSurrendering) return;
    if (attack === "morale_speech") {
      e.balloonTankMoralePulseT = 1.35;
      this.ctx.shockwave?.(s.x, s.y, 2.8, "ring_fire");
      const r2 = BALLOON_TANK_MORALE_RADIUS * BALLOON_TANK_MORALE_RADIUS;
      let cheered = 0;
      for (let i = 0; i < this.activeEnemies.length; i++) {
        const ally = this.activeEnemies[i]!;
        if (!ally.active || ally === s) continue;
        const dx = ally.x - s.x;
        const dy = ally.y - s.y;
        if (dx * dx + dy * dy <= r2) {
          const ae = this.ed(ally);
          ae.cmdBoosted = true;
          if (cheered < 3) {
            this.ctx.floater(
              ally.x,
              ally.y - 34,
              pick(ENEMY_COPY.balloonHurrah, getLocale()),
              "#ffd60a",
            );
            cheered++;
          }
        }
      }
      this.ctx.comic?.(
        s.x,
        s.y - 118,
        `"${getBalloonTankQuote(e.balloonTankStage ?? "inflated", e.balloonTankAttackIdx ?? 0)}"`,
        "#ffd60a",
      );
    } else if (attack === "foam_cannon") {
      const tx = e.balloonTankFoamTargetX ?? px;
      const ty = e.balloonTankFoamTargetY ?? py;
      const ang = Math.atan2(ty - s.y, tx - s.x);
      synth.foamPop();
      this.ctx.sparks?.(
        s.x + Math.cos(ang) * 72,
        s.y - 14,
        6,
        [0xf97316, 0xfef08a, 0x38bdf8],
        40,
        110,
      );
      const b = this.ctx.shoot(
        s.x + Math.cos(ang) * 68,
        s.y - 12,
        ang,
        BALLOON_TANK_FOAM_SHOT_SPEED,
        BALLOON_TANK_FOAM_SHOT_DMG,
        1,
        false,
        "bullet",
        2.6,
        0,
        false,
      );
      if (b) {
        b.setTint(0xff6b2b);
        b.setScale(b.scaleX * 1.45, b.scaleY * 1.45);
      }
      this.ctx.floater(s.x, s.y - 98, pick(ENEMY_COPY.balloonFoamShot, getLocale()), "#ff9e00");
    } else if (attack === "bouncy_parade") {
      e.balloonTankBounceT = 1.05;
      synth.balloonSqueak();
      this.ctx.sparks?.(s.x, s.y + 42, 8, [0x38bdf8, 0xffffff, 0xfacc15], 40, 120);
      this.ctx.floater(s.x, s.y - 98, pick(ENEMY_COPY.balloonBoing, getLocale()), "#38bdf8");
    }
  }

  private applyBalloonTankHit(
    enemy: Phaser.Physics.Arcade.Sprite,
    rawAmount: number,
    isAmbushOrStealthRam: boolean,
  ) {
    const e = this.ed(enemy);
    const res = evaluateBalloonTankHit({
      currentHp: e.hp,
      maxHp: e.max,
      rawDamage: rawAmount,
      hitsTakenSoFar: e.balloonTankHitsTaken ?? 0,
      isAmbushOrStealthRam,
      alreadySurrendering: Boolean(e.balloonTankSurrendering),
    });

    if (res.appliedDamage <= 0) {
      if ((e.hitCd ?? 0) <= 0) {
        e.hitCd = 0.55;
        this.ctx.floater(enemy.x, enemy.y - 96, res.floaterText, "#ffffff");
      }
      return;
    }

    e.hp = res.nextHp;
    e.balloonTankHitsTaken = res.nextHitsTaken;
    e.balloonTankStage = res.nextStage;

    // Visual rubber flash + cyan air-leak puffs
    enemy.setTint(res.triggeredSurrender ? 0xffffff : 0x7dd3fc);
    this.ctx.delayedCall(90, () => {
      if (enemy.active) enemy.clearTint();
    });
    this.ctx.sparks?.(enemy.x, enemy.y - 16, 12, [0x38bdf8, 0xe0f2fe, 0xfacc15], 70, 190);
    this.ctx.floater(
      enemy.x,
      enemy.y - 92,
      res.floaterText,
      res.triggeredSurrender ? "#ffffff" : "#38bdf8",
    );
    if (res.bannerText) {
      this.ctx.banner?.(res.bannerText, res.triggeredSurrender ? "#ffffff" : "#38bdf8");
    }

    if (res.triggeredSurrender) {
      // Enter hilarious 2.4s deflated White Flag Surrender sequence!
      e.balloonTankSurrendering = true;
      e.balloonTankSurrenderT = BALLOON_TANK_SURRENDER_DURATION_SEC;
      e.balloonTankSurrenderElapsed = 0;
      e.balloonTankActiveAttack = null;
      e.balloonTankWindup = 0;
      e.touch = 0;
      e.hp = 0;
      synth.balloonDeflate();
      synth.whiteFlagSurrender();
      this.ctx.shakeCam(260, 0.014);
      this.ctx.shockwave?.(enemy.x, enemy.y, 3.2, "ring_flannel");
      this.ctx.clearHostileBulletsInRadius?.(enemy.x, enemy.y, 640);
      this.ctx.comic?.(
        enemy.x,
        enemy.y - 126,
        `"${getBalloonTankQuote("surrendering", 0)}"`,
        "#ffffff",
      );

      // Morale instantly shatters across all nearby troops!
      const panicked = this.triggerFearWave(enemy.x, enemy.y, 580, 4.5, 0.55, false);
      if (panicked > 0) {
        this.ctx.floater(
          enemy.x,
          enemy.y - 62,
          pick(ENEMY_COPY.balloonRun, getLocale()),
          "#ffd60a",
        );
      }

      // Immediately swap to crisp White Flag Surrender sprite!
      const dir = e.face < 0 ? "l" : "r";
      const surrTex = `balloon_tank_surrender_${dir}_0`;
      if (enemy.scene.textures.exists(surrTex)) {
        enemy.setTexture(surrTex);
        const baseScale = BALLOON_TANK_SURRENDER_DISPLAY_HEIGHT / Math.max(1, enemy.frame.height);
        enemy.setScale(baseScale);
      }
    } else {
      synth.balloonSqueak();
      this.ctx.shakeCam(95, 0.006);
      this.ctx.puff?.(enemy.x + (e.face < 0 ? 36 : -36), enemy.y - 10, "smoke", 0.45, enemy.y + 4);
    }
  }

  triggerBalloonTankAttack(kind: BalloonTankAttackKind): boolean {
    if (!this.balloonTankSprite?.active) return false;
    const s = this.balloonTankSprite;
    const e = this.ed(s);
    if (e.balloonTankSurrendering) return false;
    this.beginBalloonTankAttack(s, e, kind, this.ctx.player.x, this.ctx.player.y);
    return true;
  }

  hitBalloonTank(isAmbushOrStealth = false): boolean {
    if (!this.balloonTankSprite?.active) return false;
    const s = this.balloonTankSprite;
    const dmg = isAmbushOrStealth ? BALLOON_TANK_AMBUSH_OR_STEALTH_HIT_DMG : 55;
    this.applyBalloonTankHit(s, dmg, isAmbushOrStealth);
    return true;
  }

  getBalloonTankState(): {
    active: boolean;
    hp: number;
    maxHp: number;
    stage: BalloonTankStage | null;
    hitsTaken: number;
    surrendering: boolean;
    surrenderT: number;
    activeAttack: BalloonTankAttackKind | null;
    x: number;
    y: number;
  } {
    if (!this.balloonTankSprite?.active) {
      return {
        active: false,
        hp: 0,
        maxHp: 0,
        stage: null,
        hitsTaken: 0,
        surrendering: false,
        surrenderT: 0,
        activeAttack: null,
        x: 0,
        y: 0,
      };
    }
    const s = this.balloonTankSprite;
    const e = this.ed(s);
    return {
      active: true,
      hp: Math.max(0, Math.round(e.hp)),
      maxHp: Math.max(1, Math.round(e.max)),
      stage:
        e.balloonTankStage ??
        resolveBalloonTankStage({
          hp: e.hp,
          maxHp: e.max,
          hitsTaken: e.balloonTankHitsTaken ?? 0,
          surrendering: Boolean(e.balloonTankSurrendering),
        }),
      hitsTaken: e.balloonTankHitsTaken ?? 0,
      surrendering: Boolean(e.balloonTankSurrendering),
      surrenderT: Number((e.balloonTankSurrenderT ?? 0).toFixed(2)),
      activeAttack: e.balloonTankActiveAttack ?? null,
      x: Math.round(s.x),
      y: Math.round(s.y),
    };
  }

  // ============================================================================
  // MISSION 10 FINAL BOSS: VLADIMÍR, PÁN DLOUHÉHO STOLU (3-PHASE ENCOUNTER)
  // ============================================================================

  private clearAllVladimirHazards() {
    for (let i = 0; i < this.vladimirWashers.length; i++) {
      const w = this.vladimirWashers[i]!;
      w.active = false;
      if (w.sprite) {
        w.sprite.destroy();
        w.sprite = null;
      }
    }
    this.vladimirWashers.length = 0;

    this.vladimirRedLine.active = false;
    this.vladimirRedLine.timer = 0;
    if (this.vladimirRedLine.textObj) {
      this.vladimirRedLine.textObj.destroy();
      this.vladimirRedLine.textObj = null;
    }

    this.vladimirTractor.active = false;
    this.vladimirTractor.warningT = 0;
    if (this.vladimirTractor.sprite) {
      this.vladimirTractor.sprite.destroy();
      this.vladimirTractor.sprite = null;
    }

    this.vladimirWindows.length = 0;
    this.vladimirBearSmoke.length = 0;
    this.vladimirPlayerPull.vx = 0;
    this.vladimirPlayerPull.vy = 0;
    this.vladimirPlayerPull.onSill = false;

    for (let i = 0; i < this.vladimirClones.length; i++) {
      const c = this.vladimirClones[i]!;
      if (c.active) {
        this.killEnemy(c, false, true);
      }
    }
    this.vladimirClones.length = 0;

    this.vladimirChest.active = false;
    this.vladimirChest.opened = false;
    this.vladimirChest.timer = 0;
    this.vladimirChest.finishT = 0;
    if (this.vladimirChest.sprite) {
      this.vladimirChest.sprite.destroy();
      this.vladimirChest.sprite = null;
    }
    if (this.vladimirChest.labelObj) {
      this.vladimirChest.labelObj.destroy();
      this.vladimirChest.labelObj = null;
    }
  }

  private initVladimirWashers(bossX: number, bossY: number) {
    for (let i = 0; i < this.vladimirWashers.length; i++) {
      if (this.vladimirWashers[i]!.sprite) {
        this.vladimirWashers[i]!.sprite!.destroy();
      }
    }
    this.vladimirWashers.length = 0;
    const wHp = Math.round(VLADIMIR_WASHER_HP * Math.max(1, this.pressure() * 0.65));
    for (let i = 0; i < VLADIMIR_WASHER_COUNT; i++) {
      const pos = computeWasherOrbitPos(bossX, bossY, 0, i);
      const sp = this.ctx.player.scene.add
        .image(pos.x, pos.y, "washer")
        .setDepth(pos.y)
        .setOrigin(0.5, 0.5);
      const sc = 54 / Math.max(1, sp.frame.height);
      sp.setScale(sc);
      this.vladimirWashers.push({
        active: true,
        hp: wHp,
        maxHp: wHp,
        x: pos.x,
        y: pos.y,
        hitFlashT: 0,
        sprite: sp,
      });
    }
  }

  private damageVladimirWasher(idx: number, dmg: number) {
    const w = this.vladimirWashers[idx];
    if (!w || !w.active) return;
    w.hp -= dmg;
    w.hitFlashT = 0.1;
    if (w.sprite) w.sprite.setTint(0x7dd3fc);
    this.ctx.sparks?.(w.x, w.y, 4, [0xffffff, 0x38bdf8, 0xfacc15], 50, 140);
    if (w.hp <= 0) {
      w.active = false;
      if (w.sprite) {
        w.sprite.setVisible(false);
      }
      this.ctx.explode(w.x, w.y, 1.15, "vehicle");
      synth.explodeSound("vehicle", 0.9);
      this.ctx.floater(
        w.x,
        w.y - 26,
        pick(ENEMY_COPY.vladimirWasherDestroyed, getLocale()),
        "#38bdf8",
      );
      this.ctx.spawnGem(w.x, w.y, 12);

      let remaining = 0;
      for (let i = 0; i < this.vladimirWashers.length; i++) {
        if (this.vladimirWashers[i]!.active) remaining++;
      }
      if (remaining === 0 && this.vladimirSprite?.active) {
        const ve = this.ed(this.vladimirSprite);
        ve.vladimirStunT = 2.2 * computeVeraStaggerDurationMul(this.ctx.getVeraRank?.() ?? 0);
        ve.vladimirWasherRespawnCd = VLADIMIR_WASHER_RESPAWN_SEC;
        this.ctx.banner?.("VŠECHNY PRAČKY ZNIČENY! VLADIMÍR OMRÁČEN (+55% DMG)!", "#00f5d4");
        this.ctx.onBossCounterplayRefund?.(this.vladimirSprite.x, this.vladimirSprite.y, 0.3);
        this.ctx.shakeCam(260, 0.016);
      }
    }
  }

  checkVladimirWasherBullets(bullets: Phaser.Physics.Arcade.Group) {
    if (!this.vladimirSprite?.active) return;
    const ve = this.ed(this.vladimirSprite);
    if ((ve.vladimirPhase ?? 1) !== 1 || ve.vladimirEscaping) return;
    let anyAlive = false;
    for (let i = 0; i < this.vladimirWashers.length; i++) {
      if (this.vladimirWashers[i]!.active) {
        anyAlive = true;
        break;
      }
    }
    if (!anyAlive) return;
    const hitR2 = (VLADIMIR_WASHER_HIT_RADIUS + 14) * (VLADIMIR_WASHER_HIT_RADIUS + 14);
    const children = bullets.getChildren();
    for (let bi = 0; bi < children.length; bi++) {
      const bullet = children[bi] as Phaser.Physics.Arcade.Sprite;
      if (!bullet.active) continue;
      const bd = bullet.getData("bd") as BData | undefined;
      if (!bd) continue;
      for (let wi = 0; wi < this.vladimirWashers.length; wi++) {
        const w = this.vladimirWashers[wi]!;
        if (!w.active) continue;
        const dx = bullet.x - w.x;
        const dy = bullet.y - w.y;
        if (dx * dx + dy * dy <= hitR2) {
          const washerKeyId = -(9100 + wi);
          if (bd.hit.includes(washerKeyId)) continue;
          bd.hit.push(washerKeyId);
          this.damageVladimirWasher(wi, bd.dmg);
          if (bd.pierce < 10) {
            this.ctx.recycle(bullet);
          }
          break;
        }
      }
    }
  }

  spawnVladimir(force = false): Phaser.Physics.Arcade.Sprite | null {
    if (!force && !this.endlessMode && !canSpawnVladimir(this.ctx.getMissionId())) {
      return null;
    }
    if (this.vladimirSprite?.active) return this.vladimirSprite;

    this.clearAllVladimirHazards();
    this.vladimirChestCollected = false;

    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const distToCenter = Math.hypot(px - 1800, py - 1800);
    let sx = 1800;
    let sy = 1800;
    if (distToCenter < 240) {
      sx = clamp(px + (px < 1800 ? 320 : -320), 1160, 2440);
      sy = clamp(py, 1340, 2260);
    } else if (distToCenter > 760) {
      const pt = computeSafeBossSpawnPoint(px, py, 440, 120, 3480);
      sx = clamp(pt.x, 1140, 2460);
      sy = clamp(pt.y, 1320, 2280);
    }

    const s = this.birth("vladimir", sx, sy);
    if (!s) return null;
    const e = this.ed(s);
    e.missionTarget = !this.endlessMode;
    e.vladimirPhase = 1;
    e.vladimirClone = false;
    e.vladimirTableAngle = Math.atan2(py - sy, px - sx) + 1.1;
    e.vladimirWasherAngle = 0;
    e.vladimirWasherRespawnCd = 0;
    e.vladimirRedLineCd = 3.2;
    e.vladimirBubbleCd = 2.0;
    e.vladimirThreeDayT = VLADIMIR_THREE_DAY_CYCLE_SEC;
    e.vladimirTractorCd = 5.0;
    e.vladimirBearDashCd = 2.6;
    e.vladimirBearDashWindup = 0;
    e.vladimirBearDashLeft = 0;
    e.vladimirBearSmokeCd = 0.25;
    e.vladimirSpiralCd = 1.4;
    e.vladimirSpiralAngle = 0;
    e.vladimirWindowCd = 2.4;
    e.vladimirCloneRespawnCd = 0;
    e.vladimirStunT = 0;
    e.vladimirPanicking = false;
    e.vladimirEscaping = false;
    e.vladimirEscapeT = 0;
    e.vladimirQuoteIdx = 0;
    e.vladimirQuoteCd = 7.0;

    this.vladimirSprite = s;
    this.vladimirSpawned = true;
    this.initVladimirWashers(sx, sy);

    synth.siren();
    this.ctx.shakeCam(420, 0.028);
    this.ctx.banner?.(
      "★ FINÁLNÍ BOSS: VLADIMÍR, PÁN DLOUHÉHO STOLU! FÁZE I: NEKONEČNÝ STŮL!",
      "#ffd60a",
    );
    this.ctx.comic?.(sx, sy - 138, `"${getVladimirQuote(1, 0)}"`, "#ffd60a");
    return s;
  }

  private enterVladimirPhase2(s: Phaser.Physics.Arcade.Sprite, e: EData) {
    if (e.vladimirPhase === 2) return;
    e.vladimirPhase = 2;
    e.vladimirStunT = 0;
    e.vladimirThreeDayT = VLADIMIR_THREE_DAY_CYCLE_SEC;
    e.vladimirTractorCd = 4.5;
    e.vladimirBearDashCd = 2.2;
    e.vladimirBearDashWindup = 0;
    e.vladimirBearDashLeft = 0;
    e.vladimirBearSmokeCd = 0.2;

    // Clear Phase 1 washers & Red Line
    for (let i = 0; i < this.vladimirWashers.length; i++) {
      const w = this.vladimirWashers[i]!;
      w.active = false;
      if (w.sprite) w.sprite.setVisible(false);
    }
    this.vladimirRedLine.active = false;
    if (this.vladimirRedLine.textObj) {
      this.vladimirRedLine.textObj.setVisible(false);
    }

    this.ctx.clearHostileBulletsInRadius?.(s.x, s.y, 900);
    const dir = e.face < 0 ? "l" : "r";
    const bearTex = `vladimir_bear_${dir}_0`;
    if (s.scene.textures.exists(bearTex)) {
      this.ctx.dress(s, bearTex, VLADIMIR_BEAR_DISPLAY_HEIGHT, 0.48);
    }
    synth.siren();
    this.ctx.shakeCam(460, 0.032);
    this.ctx.shockwave?.(s.x, s.y, 3.4, "ring_fire");
    this.ctx.banner?.(getVladimirPhaseTransitionBanner(2), "#ff9e00");
    this.ctx.comic?.(s.x, s.y - 146, `"${getVladimirQuote(2, 0)}"`, "#ff9e00");
  }

  private spawnVladimirClones(realX: number, realY: number) {
    for (let i = 0; i < this.vladimirClones.length; i++) {
      const old = this.vladimirClones[i]!;
      if (old.active) this.killEnemy(old, false, true);
    }
    this.vladimirClones.length = 0;

    const ringR = 235;
    const baseAng = Math.random() * Math.PI * 2;
    for (let i = 0; i < VLADIMIR_CLONE_COUNT; i++) {
      const ang = baseAng + ((i + 1) / (VLADIMIR_CLONE_COUNT + 1)) * Math.PI * 2;
      const cx = clamp(realX + Math.cos(ang) * ringR, 1120, 2480);
      const cy = clamp(realY + Math.sin(ang) * ringR, 1300, 2300);
      const c = this.birth("vladimir", cx, cy);
      if (!c) continue;
      const ce = this.ed(c);
      ce.vladimirPhase = 3;
      ce.vladimirClone = true;
      ce.vladimirCloneIdx = i + 1;
      ce.vladimirCloneHitsLeft = VLADIMIR_CLONE_HITS_TO_KILL;
      ce.missionTarget = false;
      ce.hp = 400;
      ce.max = 400;
      ce.vladimirSpiralCd = 1.6 + i * 0.35;
      ce.vladimirSpiralAngle = ang;
      const bTex = `vladimir_bunker_${ce.face < 0 ? "l" : "r"}_0`;
      if (c.scene.textures.exists(bTex)) {
        this.ctx.dress(c, bTex, VLADIMIR_BUNKER_DISPLAY_HEIGHT, 0.44);
      }
      this.vladimirClones.push(c);
    }
  }

  private enterVladimirPhase3(s: Phaser.Physics.Arcade.Sprite, e: EData) {
    if (e.vladimirPhase === 3) return;
    e.vladimirPhase = 3;
    e.vladimirStunT = 0;
    e.vladimirBearDashWindup = 0;
    e.vladimirBearDashLeft = 0;
    e.vladimirSpiralCd = 1.4;
    e.vladimirSpiralAngle = 0;
    e.vladimirWindowCd = 2.0;
    e.vladimirCloneRespawnCd = 0;

    // Clear Phase 2 tractor & smoke
    this.vladimirTractor.active = false;
    this.vladimirTractor.warningT = 0;
    if (this.vladimirTractor.sprite) this.vladimirTractor.sprite.setVisible(false);
    this.vladimirBearSmoke.length = 0;

    this.ctx.clearHostileBulletsInRadius?.(s.x, s.y, 960);
    const dir = e.face < 0 ? "l" : "r";
    const bunkerTex = `vladimir_bunker_${dir}_0`;
    if (s.scene.textures.exists(bunkerTex)) {
      this.ctx.dress(s, bunkerTex, VLADIMIR_BUNKER_DISPLAY_HEIGHT, 0.44);
    }

    this.spawnVladimirClones(s.x, s.y);
    this.openVladimirWindows(2);

    synth.siren();
    this.ctx.shakeCam(460, 0.032);
    this.ctx.shockwave?.(s.x, s.y, 3.4, "ring_emp");
    this.ctx.banner?.(getVladimirPhaseTransitionBanner(3), "#00f5d4");
    this.ctx.comic?.(s.x, s.y - 98, `"${getVladimirQuote(3, 0)}"`, "#00f5d4");
  }

  triggerVladimirRedLine(): boolean {
    if (!this.vladimirSprite?.active) return false;
    const s = this.vladimirSprite;
    const ang = Math.atan2(this.ctx.player.y - s.y, this.ctx.player.x - s.x);
    this.vladimirRedLine.active = true;
    this.vladimirRedLine.x = s.x + Math.cos(ang) * 95;
    this.vladimirRedLine.y = s.y + Math.sin(ang) * 95;
    this.vladimirRedLine.angle = ang;
    this.vladimirRedLine.step = 0;
    this.vladimirRedLine.timer = VLADIMIR_REDLINE_STEP_SEC;
    this.vladimirRedLine.label = getRedLineBluffLabel(0);
    if (!this.vladimirRedLine.textObj) {
      this.vladimirRedLine.textObj = this.ctx.player.scene.add
        .text(this.vladimirRedLine.x, this.vladimirRedLine.y, this.vladimirRedLine.label, {
          fontFamily: '"Pixelify Sans", monospace',
          fontSize: "18px",
          color: "#ffe66d",
          backgroundColor: "#991b1bcc",
          padding: { x: 8, y: 4 },
        })
        .setOrigin(0.5)
        .setDepth(4200);
    } else {
      this.vladimirRedLine.textObj.setText(this.vladimirRedLine.label).setVisible(true);
    }
    synth.redLineBluff();
    this.ctx.floater(
      s.x,
      s.y - 122,
      pick(ENEMY_COPY.vladimirRedLineFloater, getLocale()),
      "#ff3b5c",
    );
    return true;
  }

  triggerVladimirTractor(alignToBoss = false): boolean {
    if (!this.vladimirSprite?.active) return false;
    const s = this.vladimirSprite;
    const tr = this.vladimirTractor;
    tr.dir = Math.random() < 0.5 ? 1 : -1;
    tr.laneY = alignToBoss
      ? clamp(s.y, 1260, 2340)
      : clamp(s.y + (Math.random() - 0.5) * 90, 1260, 2340);
    tr.x = tr.dir > 0 ? 960 : 2640;
    tr.y = tr.laneY;
    tr.vx = tr.dir * VLADIMIR_TRACTOR_SPEED;
    tr.vy = 0;
    tr.hitBossThisPass = false;
    tr.warningT = alignToBoss ? 0.25 : VLADIMIR_TRACTOR_WARN_SEC;
    tr.active = false;
    if (!tr.sprite) {
      tr.sprite = this.ctx.player.scene.add
        .image(tr.x, tr.y, "cyber_tractor")
        .setDepth(3500)
        .setOrigin(0.5)
        .setVisible(false);
      const sc = 124 / Math.max(1, tr.sprite.frame.height);
      tr.sprite.setScale(sc);
    }
    this.ctx.banner?.(pick(ENEMY_COPY.vladimirTractorOnWay, getLocale()), "#ffd60a");
    return true;
  }

  openVladimirWindows(count = 2): number {
    const candidates: { x: number; y: number; side: "north" | "south" | "west" | "east" }[] = [
      { x: 1800, y: 1175, side: "north" },
      { x: 1800, y: 2425, side: "south" },
      { x: 975, y: 1800, side: "west" },
      { x: 2625, y: 1800, side: "east" },
    ];
    this.vladimirWindows.length = 0;
    const startIdx = Math.floor(Math.random() * candidates.length);
    const n = Math.min(candidates.length, Math.max(1, count));
    for (let i = 0; i < n; i++) {
      const c = candidates[(startIdx + i * 2) % candidates.length]!;
      this.vladimirWindows.push({
        active: true,
        x: c.x,
        y: c.y,
        timer: VLADIMIR_OPEN_WINDOW_DURATION_SEC,
        side: c.side,
      });
    }
    this.ctx.floater(
      this.ctx.player.x,
      this.ctx.player.y - 68,
      pick(ENEMY_COPY.vladimirOpenWindowsWarn, getLocale()),
      "#38bdf8",
    );
    return this.vladimirWindows.length;
  }

  private startVladimirEscape(s: Phaser.Physics.Arcade.Sprite, e: EData) {
    if (e.vladimirEscaping) return;
    e.hp = 0;
    e.vladimirEscaping = true;
    e.vladimirEscapeT = VLADIMIR_ROCKET_ESCAPE_SEC;
    e.vladimirStunT = 0;
    e.touch = 0;

    // Clear all active hazards, clones & bullets immediately
    for (let i = 0; i < this.vladimirWashers.length; i++) {
      const w = this.vladimirWashers[i]!;
      w.active = false;
      if (w.sprite) w.sprite.setVisible(false);
    }
    this.vladimirRedLine.active = false;
    if (this.vladimirRedLine.textObj) this.vladimirRedLine.textObj.setVisible(false);
    this.vladimirTractor.active = false;
    this.vladimirTractor.warningT = 0;
    if (this.vladimirTractor.sprite) this.vladimirTractor.sprite.setVisible(false);
    this.vladimirWindows.length = 0;
    this.vladimirBearSmoke.length = 0;
    this.vladimirPlayerPull.vx = 0;
    this.vladimirPlayerPull.vy = 0;
    this.vladimirPlayerPull.onSill = false;

    for (let i = 0; i < this.vladimirClones.length; i++) {
      const c = this.vladimirClones[i]!;
      if (c.active) this.killEnemy(c, false, true);
    }
    this.vladimirClones.length = 0;
    this.ctx.clearHostileBulletsInRadius?.(s.x, s.y, 1600);

    // Drop the Golden Chest at Vladimír's departure position!
    const chestX = clamp(s.x, 1140, 2460);
    const chestY = clamp(s.y, 1300, 2300);
    this.vladimirChest.active = true;
    this.vladimirChest.opened = false;
    this.vladimirChest.x = chestX;
    this.vladimirChest.y = chestY;
    this.vladimirChest.timer = VLADIMIR_CHEST_AUTO_COLLECT_SEC;
    this.vladimirChest.finishT = 0;
    if (this.vladimirChest.sprite) this.vladimirChest.sprite.destroy();
    this.vladimirChest.sprite = this.ctx.player.scene.add
      .image(chestX, chestY, "golden_chest")
      .setDepth(chestY + 10)
      .setOrigin(0.5);
    const cScale = 76 / Math.max(1, this.vladimirChest.sprite.frame.height);
    this.vladimirChest.sprite.setScale(cScale);
    const loc = getLocale();
    if (this.vladimirChest.labelObj) this.vladimirChest.labelObj.destroy();
    this.vladimirChest.labelObj = this.ctx.player.scene.add
      .text(chestX, chestY - 58, pick(ENEMY_COPY.vladimirGoldenChestLabel, loc), {
        fontFamily: '"Pixelify Sans", monospace',
        fontSize: "16px",
        color: "#ffd60a",
        backgroundColor: "#141008cc",
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(4300);

    synth.vladimirRocketEscape();
    this.ctx.shakeCam(380, 0.022);
    const defeatBanner = pick(VLADIMIR_COPY.defeatBanner, loc);
    this.ctx.banner?.(defeatBanner, "#ffd60a");
    this.ctx.comic?.(s.x, s.y - 96, `"${defeatBanner}"`, "#ffd60a");
  }

  private openVladimirChest() {
    const ch = this.vladimirChest;
    if (!ch.active || ch.opened) return;
    ch.opened = true;
    ch.finishT = 1.25;
    this.vladimirChestCollected = true;
    if (ch.sprite && this.ctx.player.scene.textures.exists("golden_chest_open")) {
      ch.sprite.setTexture("golden_chest_open");
    }
    const loc = getLocale();
    const chest = getVladimirChestItem(loc);
    if (ch.labelObj) {
      ch.labelObj.setText(`${chest.name}\n${chest.effect}`);
    }
    synth.goldenChestOpen();
    this.ctx.sparks?.(ch.x, ch.y - 12, 26, [0xffd60a, 0xffffff, 0xff2e42, 0x38bdf8], 90, 260);
    this.ctx.banner?.(
      interpolate(pick(ENEMY_COPY.vladimirGoldenChestBanner, loc), {
        name: chest.name,
        effect: chest.effect,
      }),
      "#ffd60a",
    );
    for (let i = 0; i < 24; i++) {
      this.ctx.spawnGem(ch.x + (Math.random() - 0.5) * 180, ch.y + (Math.random() - 0.5) * 180, 18);
    }
    for (let i = 0; i < 3; i++) {
      this.ctx.spawnGem(
        ch.x + (Math.random() - 0.5) * 90,
        ch.y + (Math.random() - 0.5) * 90,
        0,
        true,
      );
    }
  }

  private tickVladimirHazards(dt: number) {
    this.vladimirPlayerPull.vx = 0;
    this.vladimirPlayerPull.vy = 0;
    this.vladimirPlayerPull.onSill = false;
    if (this.vladimirWindowSillHitCd > 0) {
      this.vladimirWindowSillHitCd = Math.max(0, this.vladimirWindowSillHitCd - dt);
    }
    if (this.vladimirTableHitCd > 0) {
      this.vladimirTableHitCd = Math.max(0, this.vladimirTableHitCd - dt);
    }

    // Tick Golden Chest drop & comical reward reveal!
    if (this.vladimirChest.active) {
      const ch = this.vladimirChest;
      if (!ch.opened) {
        ch.timer = Math.max(0, ch.timer - dt);
        const distToChest = Math.hypot(this.ctx.player.x - ch.x, this.ctx.player.y - ch.y);
        if (distToChest <= 92 || ch.timer <= 0) {
          this.openVladimirChest();
        }
      } else {
        ch.finishT = Math.max(0, ch.finishT - dt);
        if (ch.finishT <= 0) {
          ch.active = false;
          if (this.vladimirSprite?.active) {
            const s = this.vladimirSprite;
            this.vladimirSprite = null;
            this.killEnemy(s, false, true);
          }
          if (!this.endlessMode && !this.finaleVictoryTriggered) {
            this.missionDefeated += 1;
            this.finaleVictoryTriggered = true;
            this.ctx.onFinaleVictory?.();
          }
        }
      }
    }

    // Tick black diesel exhaust smoke puffs
    for (let i = this.vladimirBearSmoke.length - 1; i >= 0; i--) {
      const sm = this.vladimirBearSmoke[i]!;
      sm.life -= dt;
      sm.radius += 16 * dt;
      if (sm.life <= 0) {
        this.vladimirBearSmoke.splice(i, 1);
      }
    }

    if (!this.vladimirSprite?.active) return;
    const vs = this.vladimirSprite;
    const ve = this.ed(vs);
    if (ve.vladimirEscaping) return;

    const phase = ve.vladimirPhase ?? 1;
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const isStealth = this.ctx.isStealth();
    const dashT = this.ctx.getDashT();

    // Tick washer hit flashes
    for (let i = 0; i < this.vladimirWashers.length; i++) {
      const w = this.vladimirWashers[i]!;
      if (w.hitFlashT > 0) {
        w.hitFlashT = Math.max(0, w.hitFlashT - dt);
        if (w.hitFlashT <= 0 && w.sprite) w.sprite.clearTint();
      }
    }

    // Phase 1: Red Line Bluff comical shifting state machine
    if (phase === 1 && this.vladimirRedLine.active) {
      const rl = this.vladimirRedLine;
      rl.timer -= dt;
      const midX = rl.x + Math.cos(rl.angle) * (VLADIMIR_REDLINE_LENGTH * 0.45);
      const midY = rl.y + Math.sin(rl.angle) * (VLADIMIR_REDLINE_LENGTH * 0.45);
      if (rl.textObj) {
        rl.textObj.setPosition(midX, midY - 26).setVisible(true);
      }
      if (rl.timer <= 0) {
        const next = advanceRedLineBluff(rl.step);
        if (next.finished) {
          rl.active = false;
          if (rl.textObj) rl.textObj.setVisible(false);
          this.ctx.floater(
            midX,
            midY,
            pick(ENEMY_COPY.vladimirNothingHappened, getLocale()),
            "#94a3b8",
          );
        } else {
          rl.step = next.nextStep;
          rl.label = next.label;
          rl.timer = VLADIMIR_REDLINE_STEP_SEC;
          // Shift line comically further away perpendicular to player!
          const perpX = -Math.sin(rl.angle);
          const perpY = Math.cos(rl.angle);
          rl.x += perpX * next.shiftDist;
          rl.y += perpY * next.shiftDist;
          if (rl.textObj) rl.textObj.setText(rl.label);
          synth.redLineBluff();
          this.ctx.floater(midX, midY - 46, rl.label, "#ffd60a");
        }
      }
    }

    // Phase 2: Friendly Blue-and-Yellow Tractor crossing every 12s!
    if (phase === 2) {
      const tr = this.vladimirTractor;
      if (tr.warningT > 0) {
        tr.warningT = Math.max(0, tr.warningT - dt);
        if (tr.warningT <= 0) {
          tr.active = true;
          if (tr.sprite) {
            tr.sprite
              .setPosition(tr.x, tr.y)
              .setFlipX(tr.dir < 0)
              .setVisible(true);
          }
          synth.tractorHook();
        }
      } else if (tr.active) {
        tr.x += tr.vx * dt;
        tr.y += tr.vy * dt;
        if (tr.sprite) {
          tr.sprite.setPosition(tr.x, tr.y).setDepth(tr.y + 8);
        }
        if (!tr.hitBossThisPass && Math.hypot(tr.x - vs.x, tr.y - vs.y) <= 138) {
          tr.hitBossThisPass = true;
          const outcome = computeTractorHitOutcome({
            maxHp: ve.max,
            alreadyStunned: (ve.vladimirStunT ?? 0) > 0,
          });
          ve.vladimirStunT =
            outcome.stunSec * computeVeraStaggerDurationMul(this.ctx.getVeraRank?.() ?? 0);
          ve.vladimirBearDashWindup = 0;
          ve.vladimirBearDashLeft = 0;
          synth.tractorHonkSmash();
          this.ctx.shakeCam(380, 0.028);
          this.ctx.explode(vs.x, vs.y, 1.9, "vehicle");
          this.ctx.onBossCounterplayRefund?.(vs.x, vs.y, outcome.batteryRefund);
          this.ctx.banner?.(outcome.banner, "#ffd60a");
          if (this.ctx.critFloater) {
            this.ctx.critFloater(vs.x, vs.y - 36, outcome.damage);
          } else {
            this.ctx.floater(
              vs.x,
              vs.y - 54,
              interpolate(pick(ENEMY_COPY.vladimirTractorCrit, getLocale()), {
                dmg: outcome.damage,
              }),
              "#ffd60a",
            );
          }
          this.damageEnemy(vs, outcome.damage, tr.vx * 0.1, 0, true);
        }
        if ((tr.dir > 0 && tr.x > 2720) || (tr.dir < 0 && tr.x < 880)) {
          tr.active = false;
          if (tr.sprite) tr.sprite.setVisible(false);
        }
      }
    }

    // Phase 3: Open Windows perimeter pull
    if (phase === 3) {
      let totalVx = 0;
      let totalVy = 0;
      let onSill = false;
      for (let i = 0; i < this.vladimirWindows.length; i++) {
        const win = this.vladimirWindows[i]!;
        if (!win.active) continue;
        win.timer -= dt;
        if (win.timer <= 0) {
          win.active = false;
          continue;
        }
        const pull = computeOpenWindowPull({
          playerX: px,
          playerY: py,
          windowX: win.x,
          windowY: win.y,
        });
        if (pull.pulling) {
          totalVx += pull.pullVx;
          totalVy += pull.pullVy;
        }
        if (pull.onSill) onSill = true;
      }
      const hazardMul = 1 - computeSandalsHazardResist(this.ctx.getSandalsRank?.() ?? 0);
      this.vladimirPlayerPull.vx = totalVx * hazardMul;
      this.vladimirPlayerPull.vy = totalVy * hazardMul;
      this.vladimirPlayerPull.onSill = onSill;

      if (
        onSill &&
        !isStealth &&
        dashT <= 0 &&
        this.vladimirWindowSillHitCd <= 0 &&
        this.ctx.isAlive()
      ) {
        this.vladimirWindowSillHitCd = 0.85;
        this.ctx.hurtPlayer(Math.round(12 * this.damageScale()), false, true);
        this.ctx.floater(
          px,
          py - 48,
          pick(ENEMY_COPY.vladimirOpenWindowFloater, getLocale()),
          "#38bdf8",
        );
      }
    }
  }

  getVladimirPlayerPull(): { vx: number; vy: number; onSill: boolean } {
    return this.vladimirPlayerPull;
  }

  getActiveVladimirWindowCount(): number {
    let count = 0;
    for (let i = 0; i < this.vladimirWindows.length; i++) {
      if (this.vladimirWindows[i]!.active) count++;
    }
    return count;
  }

  setVladimirHpRatio(ratio: number): boolean {
    if (!this.vladimirSprite?.active) return false;
    const s = this.vladimirSprite;
    const e = this.ed(s);
    const clamped = Math.max(0, Math.min(1, ratio));
    e.hp = Math.round(e.max * clamped);
    if (e.hp <= 0) {
      this.startVladimirEscape(s, e);
      return true;
    }
    const targetPhase = getVladimirPhase(e.hp, e.max);
    if (targetPhase === 2 && (e.vladimirPhase ?? 1) < 2) {
      this.enterVladimirPhase2(s, e);
    } else if (targetPhase === 3 && (e.vladimirPhase ?? 1) < 3) {
      this.enterVladimirPhase3(s, e);
    }
    return true;
  }

  getVladimirState(): {
    active: boolean;
    hp: number;
    maxHp: number;
    phase: VladimirPhase | null;
    washersAlive: number;
    redLineActive: boolean;
    redLineLabel: string;
    threeDayRemaining: number;
    tractorActive: boolean;
    tractorWarning: number;
    clonesAlive: number;
    openWindows: number;
    panicking: boolean;
    stunned: boolean;
    escaping: boolean;
    chestActive: boolean;
    chestOpened: boolean;
    x: number;
    y: number;
  } {
    let washersAlive = 0;
    for (let i = 0; i < this.vladimirWashers.length; i++) {
      if (this.vladimirWashers[i]!.active) washersAlive++;
    }
    let clonesAlive = 0;
    for (let i = 0; i < this.vladimirClones.length; i++) {
      if (this.vladimirClones[i]!.active) clonesAlive++;
    }
    if (!this.vladimirSprite?.active) {
      return {
        active: false,
        hp: 0,
        maxHp: 0,
        phase: null,
        washersAlive,
        redLineActive: this.vladimirRedLine.active,
        redLineLabel: this.vladimirRedLine.label,
        threeDayRemaining: 0,
        tractorActive: this.vladimirTractor.active,
        tractorWarning: this.vladimirTractor.warningT,
        clonesAlive,
        openWindows: this.getActiveVladimirWindowCount(),
        panicking: false,
        stunned: false,
        escaping: false,
        chestActive: this.vladimirChest.active,
        chestOpened: this.vladimirChest.opened,
        x: 0,
        y: 0,
      };
    }
    const s = this.vladimirSprite;
    const e = this.ed(s);
    return {
      active: true,
      hp: Math.max(0, Math.round(e.hp)),
      maxHp: Math.max(1, Math.round(e.max)),
      phase: e.vladimirPhase ?? getVladimirPhase(e.hp, e.max),
      washersAlive,
      redLineActive: this.vladimirRedLine.active,
      redLineLabel: this.vladimirRedLine.label,
      threeDayRemaining: Number((e.vladimirThreeDayT ?? 0).toFixed(2)),
      tractorActive: this.vladimirTractor.active,
      tractorWarning: Number(this.vladimirTractor.warningT.toFixed(2)),
      clonesAlive,
      openWindows: this.getActiveVladimirWindowCount(),
      panicking: Boolean(e.vladimirPanicking),
      stunned: (e.vladimirStunT ?? 0) > 0,
      escaping: Boolean(e.vladimirEscaping),
      chestActive: this.vladimirChest.active,
      chestOpened: this.vladimirChest.opened,
      x: Math.round(s.x),
      y: Math.round(s.y),
    };
  }

  spawnHistorianVlad(force = false): Phaser.Physics.Arcade.Sprite | null {
    if (!force && !this.endlessMode && !canSpawnHistorianVlad(this.ctx.getMissionId())) {
      return null;
    }
    if (this.historianSprite?.active) return this.historianSprite;
    const angle = Math.random() * Math.PI * 2;
    const pt = computeSafeBossSpawnPoint(
      this.ctx.player.x,
      this.ctx.player.y,
      360,
      angle,
      3600,
      200,
      300,
    );
    const s = this.birth("historian_vlad", pt.x, pt.y);
    if (!s) return null;
    const e = this.ed(s);
    e.missionTarget = true;
    e.historianFloor = 5;
    e.historianAttackCd = 1.6;
    e.historianActiveAttack = null;
    e.historianWindup = 0;
    e.historianWindupMax = 0;
    e.historianAttackIndex = 0;
    e.historianLastAttack = null;
    e.historianHotlineActive = true;
    e.historianHotlineCd = HISTORIAN_HOTLINE_DURATION_SEC;
    e.historianCallTimer = 0;
    e.historianWhirlpoolT = 0;
    e.historianCollapseT = 0;
    e.historianStaggerT = 0;
    e.historianSpotlightT = 0;
    e.historianSpotlightAng = 0;
    e.historianQuoteIdx = 0;
    e.historianQuoteCd = 5.5;
    this.historianSprite = s;
    this.historianSpawned = true;
    this.ctx.banner?.(pick(HISTORIAN_COPY.floorLabels[5], getLocale()), "#38bdf8");
    synth.hotlineRing();
    return s;
  }

  setHistorianHpRatio(ratio: number): boolean {
    if (!this.historianSprite?.active) return false;
    const s = this.historianSprite;
    const e = this.ed(s);
    const clamped = Math.max(0.01, Math.min(1, ratio));
    const targetHp = Math.max(1, Math.round(e.max * clamped));
    const prevFloor = e.historianFloor ?? 5;
    e.hp = targetHp;
    const nextFloor = getHistorianFloor(e.hp / Math.max(1, e.max));
    if (nextFloor < prevFloor) {
      this.triggerHistorianFloorCollapse(s, e, nextFloor as 4 | 3 | 2 | 1);
    }
    return true;
  }

  private triggerHistorianFloorCollapse(
    s: Phaser.Physics.Arcade.Sprite,
    e: EData,
    nextFloor: 4 | 3 | 2 | 1,
  ) {
    e.historianFloor = nextFloor;
    e.historianCollapseT = 1.0;
    e.historianActiveAttack = null;
    e.historianWindup = 0;
    e.historianSpotlightT = 0;
    e.phaseGateInvulnT = Math.max(e.phaseGateInvulnT ?? 0, 1.0);
    this.ctx.clearHostileBulletsInRadius?.(s.x, s.y, 1200);
    this.ctx.onMediaTowerFloorCollapse?.(nextFloor);
    this.ctx.shakeCam(360, 0.022);
    synth.floorCollapse();
    this.ctx.banner?.(getHistorianFloorCollapseBanner(nextFloor, getLocale()), "#facc15");
    this.ctx.spawnGem(s.x - 56, s.y + 42, 18, true);
    this.ctx.spawnGem(s.x + 56, s.y + 42, 20, false);
    if (nextFloor === 3 || nextFloor === 2) {
      const tq = pick(HISTORIAN_COPY.tuckerQuotes, getLocale());
      this.ctx.comic?.(s.x + 70, s.y - 90, tq[nextFloor === 3 ? 0 : 2] ?? tq[0]!, "#facc15");
    }
    if (nextFloor === 4 || nextFloor === 1) {
      e.historianHotlineActive = true;
      e.historianHotlineCd = HISTORIAN_HOTLINE_DURATION_SEC;
      synth.hotlineRing();
    }
  }

  triggerHistorianWhirlpool(): boolean {
    if (!this.historianSprite?.active) return false;
    const s = this.historianSprite;
    const e = this.ed(s);
    e.historianHotlineActive = false;
    e.historianHotlineCd = HISTORIAN_HOTLINE_REDIAL_SEC;
    e.historianWhirlpoolT = HISTORIAN_WHIRLPOOL_STUN_SEC;
    e.historianStaggerT = HISTORIAN_WHIRLPOOL_STUN_SEC;
    e.historianStaggerLabel = "WHIRLPOOL SUMMIT!";
    e.historianActiveAttack = null;
    e.historianWindup = 0;
    synth.hotlineHangup();
    this.ctx.onBossCounterplayRefund?.(s.x, s.y, HISTORIAN_BATTERY_REFUND);
    this.ctx.banner?.(pick(HISTORIAN_COPY.whirlpoolBanner, getLocale()), "#00f5d4");
    this.ctx.floater(s.x, s.y - 96, "WHIRLPOOL SUMMIT!", "#00f5d4");
    return true;
  }

  triggerHistorianCallDrop(): boolean {
    if (!this.historianSprite?.active) return false;
    const s = this.historianSprite;
    const e = this.ed(s);
    e.historianHotlineActive = false;
    e.historianHotlineCd = HISTORIAN_HOTLINE_REDIAL_SEC;
    e.historianSpotlightT = 0;
    e.historianWhirlpoolT = 0;
    e.historianStaggerT = HISTORIAN_CALL_DROPPED_STUN_SEC;
    e.historianStaggerLabel = "CALL DROPPED!";
    e.historianActiveAttack = null;
    e.historianWindup = 0;
    synth.hotlineHangup();
    this.ctx.onBossCounterplayRefund?.(s.x, s.y, HISTORIAN_BATTERY_REFUND);
    this.ctx.banner?.(pick(HISTORIAN_COPY.callDroppedBanner, getLocale()), "#38bdf8");
    this.ctx.floater(s.x, s.y - 96, "CALL DROPPED!", "#38bdf8");
    return true;
  }

  triggerHistorianAttack(kind: HistorianAttackKind): boolean {
    if (!this.historianSprite?.active) return false;
    const s = this.historianSprite;
    const e = this.ed(s);
    this.executeHistorianAttack(s, e, kind, this.ctx.player.x, this.ctx.player.y);
    return true;
  }

  getHistorianState(): {
    active: boolean;
    hp: number;
    maxHp: number;
    floor: HistorianFloor | null;
    hotlineActive: boolean;
    callDurationSec: number;
    staggered: boolean;
    whirlpoolActive: boolean;
    spotlightActive: boolean;
    collapsing: boolean;
    x: number;
    y: number;
  } {
    if (!this.historianSprite?.active) {
      return {
        active: false,
        hp: 0,
        maxHp: 0,
        floor: null,
        hotlineActive: false,
        callDurationSec: 0,
        staggered: false,
        whirlpoolActive: false,
        spotlightActive: false,
        collapsing: false,
        x: 0,
        y: 0,
      };
    }
    const s = this.historianSprite;
    const e = this.ed(s);
    return {
      active: true,
      hp: Math.max(0, Math.round(e.hp)),
      maxHp: Math.max(1, Math.round(e.max)),
      floor: e.historianFloor ?? getHistorianFloor(e.hp / Math.max(1, e.max)),
      hotlineActive: Boolean(e.historianHotlineActive),
      callDurationSec: Math.round(e.historianCallTimer ?? 0),
      staggered: (e.historianStaggerT ?? 0) > 0,
      whirlpoolActive: (e.historianWhirlpoolT ?? 0) > 0,
      spotlightActive: (e.historianSpotlightT ?? 0) > 0,
      collapsing: (e.historianCollapseT ?? 0) > 0,
      x: Math.round(s.x),
      y: Math.round(s.y),
    };
  }

  getHistorianPlayerSlowMul(): number {
    if (!this.historianSprite?.active) return 1;
    const s = this.historianSprite;
    const e = this.ed(s);
    if ((e.historianSpotlightT ?? 0) <= 0) return 1;
    const ang = e.historianSpotlightAng ?? 0;
    const sx = s.x + Math.cos(ang) * 210;
    const sy = s.y + Math.sin(ang) * 210;
    const d = Math.hypot(this.ctx.player.x - sx, this.ctx.player.y - sy);
    return d <= HISTORIAN_SPOTLIGHT_RADIUS ? HISTORIAN_SPOTLIGHT_SLOW_MUL : 1;
  }

  spawnSeagal(force = false): Phaser.Physics.Arcade.Sprite | null {
    if (!force && !this.endlessMode && !canSpawnSeagal(this.ctx.getMissionId())) {
      return null;
    }
    if (this.seagalSprite?.active) return this.seagalSprite;
    this.seagalChestCollected = false;
    const pt = computeSafeBossSpawnPoint(
      this.ctx.player.x,
      this.ctx.player.y,
      360,
      -Math.PI / 2,
      3600,
      240,
      280,
    );
    const s = this.birth("seagal", pt.x, pt.y);
    if (!s) return null;
    const e = this.ed(s);
    e.missionTarget = true;
    e.missionTargetName = getSeagalBossTitle(1, false, getLocale());
    e.entranceGraceT = BOSS_ENTRANCE_GRACE_SEC;
    e.phaseGateInvulnT = 0;
    e.phaseGatesCrossed = 0;
    e.rollingDmg1s = 0;
    e.seagalPhase = 1;
    e.seagalAttackCd = 1.6;
    e.seagalActiveAttack = null;
    e.seagalWindup = 0;
    e.seagalWindupMax = 0;
    e.seagalAttackIndex = 0;
    e.seagalLastAttack = null;
    e.seagalChargeLeft = 0;
    e.seagalCarrotT = 0;
    e.seagalPassportOrbs = 0;
    e.seagalPassportAng = 0;
    e.seagalStaggerT = 0;
    e.seagalQuoteIdx = 0;
    e.seagalQuoteCd = 5.5;
    e.seagalDefeated = false;
    e.seagalDefeatT = 0;
    e.seagalChestDropped = false;
    this.seagalSprite = s;
    this.ctx.banner?.(
      `${getSeagalBossTitle(1, false, getLocale())} — ${getSeagalPhaseLabel(1, getLocale())}!`,
      "#facc15",
    );
    this.ctx.floater(s.x, s.y - 110, getSeagalQuote(1, 0, getLocale()), "#facc15");
    this.ctx.shakeCam(360, 0.02);
    synth.siren();
    return s;
  }

  private enterSeagalPhase2(s: Phaser.Physics.Arcade.Sprite, e: EData) {
    e.seagalPhase = 2;
    e.seagalActiveAttack = null;
    e.seagalWindup = 0;
    e.seagalChargeLeft = 0;
    e.seagalCarrotT = 0;
    e.seagalAttackIndex = 0;
    e.seagalAttackCd = 1.2;
    this.ctx.clearHostileBulletsInRadius?.(s.x, s.y, 900);
    this.ctx.shakeCam(420, 0.024);
    synth.siren();
    this.ctx.banner?.(getSeagalPhaseTransitionBanner(2, getLocale()), "#f97316");
    this.ctx.floater(s.x, s.y - 108, getSeagalQuote(2, 0, getLocale()), "#f97316");
  }

  private enterSeagalPhase3(s: Phaser.Physics.Arcade.Sprite, e: EData) {
    e.seagalPhase = 3;
    e.seagalActiveAttack = null;
    e.seagalWindup = 0;
    e.seagalChargeLeft = 0;
    e.seagalCarrotT = 0;
    e.seagalAttackIndex = 0;
    e.seagalAttackCd = 1.1;
    e.seagalPassportOrbs = SEAGAL_PASSPORT_ORB_COUNT;
    const standDir = e.face < 0 ? "l" : "r";
    const standTex = s.scene.textures.exists(`seagal_standing_${standDir}_0`)
      ? `seagal_standing_${standDir}_0`
      : "seagal_standing";
    this.ctx.dress(s, standTex, SEAGAL_STANDING_DISPLAY_HEIGHT, 0.44);
    this.ctx.clearHostileBulletsInRadius?.(s.x, s.y, 950);
    this.ctx.explode(s.x, s.y + 30, 1.35, "shrapnel");
    this.ctx.shakeCam(520, 0.03);
    synth.siren();
    this.ctx.banner?.(getSeagalPhaseTransitionBanner(3, getLocale()), "#ef4444");
    this.ctx.floater(s.x, s.y - 114, "HE ACTUALLY STOOD UP!!", "#ef4444");
  }

  triggerSeagalStagger(kind: "decoy" | "ambush" = "decoy"): boolean {
    if (!this.seagalSprite?.active) return false;
    const s = this.seagalSprite;
    const e = this.ed(s);
    if (e.seagalDefeated) return false;
    e.seagalStaggerT = SEAGAL_STAGGER_SEC;
    e.seagalStaggerLabel = getSeagalStaggerBanner(kind, getLocale());
    e.seagalChargeLeft = 0;
    e.seagalWindup = 0;
    e.seagalActiveAttack = null;
    e.seagalCarrotT = 0;
    this.ctx.banner?.(e.seagalStaggerLabel, "#38bdf8");
    this.ctx.floater(
      s.x,
      s.y - 104,
      kind === "decoy" ? "BULLSHIDO SELF-THROW!" : "CUT! SCENE OVER!",
      "#38bdf8",
    );
    this.ctx.onBossCounterplayRefund?.(s.x, s.y, SEAGAL_STAGGER_BATTERY_REFUND);
    this.ctx.shakeCam(260, 0.016);
    synth.pop();
    return true;
  }

  private executeSeagalAttack(
    s: Phaser.Physics.Arcade.Sprite,
    e: EData,
    kind: SeagalAttackKind,
    px: number,
    py: number,
  ) {
    e.seagalLastAttack = kind;
    e.seagalAttackIndex = (e.seagalAttackIndex ?? 0) + 1;
    const dmgScale = this.damageScale();
    const ang = Math.atan2(py - s.y, px - s.x);

    if (kind === "aikido_wave") {
      const count = (e.seagalPhase ?? 1) === 3 ? 16 : 12;
      for (let i = 0; i < count; i++) {
        const a = ang + (i / count) * Math.PI * 2;
        const b = this.ctx.shoot(
          s.x,
          s.y,
          a,
          240,
          14 * dmgScale,
          1,
          false,
          "bullet",
          3.2,
          0,
          false,
        );
        b?.setTint(0x38bdf8);
      }
      this.ctx.floater(s.x, s.y - 96, "NO-TOUCH AIKIDO WAVE!", "#38bdf8");
    } else if (kind === "chair_charge" || kind === "palm_lunge") {
      e.seagalActiveAttack = kind;
      e.seagalWindup = SEAGAL_CHARGE_WINDUP_SEC;
      e.seagalWindupMax = SEAGAL_CHARGE_WINDUP_SEC;
      const spd = kind === "palm_lunge" ? SEAGAL_PALM_LUNGE_SPEED : SEAGAL_CHARGE_SPEED;
      e.seagalChargeVx = Math.cos(ang) * spd;
      e.seagalChargeVy = Math.sin(ang) * spd;
      this.ctx.floater(
        s.x,
        s.y - 98,
        kind === "palm_lunge" ? "SLOW-MO PALM LUNGE!" : "CHAIR-FU GLIDE CHARGE!",
        "#facc15",
      );
    } else if (kind === "carrot_crunch") {
      e.seagalCarrotT = SEAGAL_CARROT_CHANNEL_SEC;
      this.ctx.floater(s.x, s.y - 98, "CARROT CRUNCH! (AMBUSH TO STOP!)", "#f97316");
    } else if (kind === "prop_fan") {
      const count = 9;
      for (let i = 0; i < count; i++) {
        const a = ang - 0.55 + (i / (count - 1)) * 1.1;
        const b = this.ctx.shoot(
          s.x,
          s.y,
          a,
          320,
          13 * dmgScale,
          1,
          false,
          "bullet",
          2.8,
          0,
          false,
        );
        b?.setTint(0xfacc15);
      }
      this.ctx.floater(s.x, s.y - 96, "PROP PISTOL FAN!", "#facc15");
    } else if (kind === "kunoichi_summon") {
      const n = 3;
      for (let i = 0; i < n; i++) {
        const a = ang + (i - 1) * 0.9;
        this.birth("kunoichi", s.x + Math.cos(a) * 120, s.y + Math.sin(a) * 120);
      }
      this.ctx.floater(s.x, s.y - 96, "KUNOICHI! MAKE ME LOOK COOL!", "#f43f5e");
    } else if (kind === "bunker_laser" || kind === "putin_lockdown") {
      const laserCount = kind === "putin_lockdown" ? 3 : 2;
      for (let i = 0; i < laserCount; i++) {
        const off = (i - (laserCount - 1) / 2) * 160;
        this.seagalLasers.push({
          x1: px - 420,
          y1: py + off,
          x2: px + 420,
          y2: py + off,
          windup: 1.05,
          life: 2.4,
          hitCd: 0,
        });
      }
      this.ctx.floater(
        s.x,
        s.y - 98,
        kind === "putin_lockdown" ? "PUTIN PANIC LOCKDOWN!" : "BUNKER SECURITY LASERS!",
        "#ef4444",
      );
    } else if (kind === "passport_orbs") {
      e.seagalPassportOrbs = SEAGAL_PASSPORT_ORB_COUNT;
      this.ctx.floater(s.x, s.y - 98, "DIPLOMATIC IMMUNITY! (AMBUSH TO SHATTER!)", "#ef4444");
    }
  }

  private startSeagalDefeat(s: Phaser.Physics.Arcade.Sprite, e: EData) {
    if (e.seagalDefeated) return;
    e.hp = 1;
    e.seagalDefeated = true;
    e.seagalDefeatT = SEAGAL_DEFEAT_SEQUENCE_SEC;
    e.seagalActiveAttack = null;
    e.seagalWindup = 0;
    e.seagalChargeLeft = 0;
    e.seagalCarrotT = 0;
    e.seagalPassportOrbs = 0;
    this.seagalLasers.length = 0;
    this.ctx.clearHostileBulletsInRadius?.(s.x, s.y, 1200);
    this.ctx.shakeCam(540, 0.032);
    synth.explodeSound("finale", 1.2);
    this.ctx.banner?.(getSeagalDefeatBanner(getLocale()), "#facc15");
    this.ctx.floater(s.x, s.y - 110, "MY BACK... CALL MY AGENT...", "#facc15");
    this.spawnSeagalGoldenChest(s.x, s.y);
  }

  private spawnSeagalGoldenChest(chestX: number, chestY: number) {
    this.seagalChest.active = true;
    this.seagalChest.opened = false;
    this.seagalChest.x = chestX;
    this.seagalChest.y = chestY;
    this.seagalChest.timer = SEAGAL_CHEST_AUTO_COLLECT_SEC;
    this.seagalChest.finishT = 0;
    if (this.seagalChest.sprite) this.seagalChest.sprite.destroy();
    if (this.seagalChest.labelObj) this.seagalChest.labelObj.destroy();
    const texKey = this.ctx.player.scene.textures.exists("golden_chest")
      ? "golden_chest"
      : "pilsner";
    this.seagalChest.sprite = this.ctx.player.scene.add
      .image(chestX, chestY, texKey)
      .setDepth(chestY + 12);
    const cScale = 76 / Math.max(1, this.seagalChest.sprite.frame.height);
    this.seagalChest.sprite.setScale(cScale);
    this.seagalChest.labelObj = this.ctx.player.scene.add
      .text(chestX, chestY - 56, "GOLDEN BUNKER CHEST", {
        fontFamily: "'Press Start 2P', monospace",
        fontSize: "10px",
        color: "#facc15",
        stroke: "#09090b",
        strokeThickness: 4,
        align: "center",
      })
      .setOrigin(0.5)
      .setDepth(chestY + 40);
  }

  private openSeagalChest() {
    if (!this.seagalChest.active || this.seagalChest.opened) return;
    this.seagalChest.opened = true;
    this.seagalChest.finishT = 2.0;
    this.seagalChestCollected = true;
    const item = getSeagalChestItem(getLocale());
    if (this.seagalChest.labelObj) {
      this.seagalChest.labelObj.setText(`${item.name}\n${item.effect}`);
    }
    this.ctx.banner?.(`${item.name} — ${item.effect}`, "#facc15");
    synth.level();
  }

  private tickSeagalHazards(dt: number) {
    if (this.seagalChest.active) {
      const ch = this.seagalChest;
      if (!ch.opened) {
        ch.timer = Math.max(0, ch.timer - dt);
        const d = Math.hypot(this.ctx.player.x - ch.x, this.ctx.player.y - ch.y);
        if (d <= 96 || ch.timer <= 0) {
          this.openSeagalChest();
        }
      } else {
        ch.finishT = Math.max(0, ch.finishT - dt);
        if (ch.finishT <= 0) {
          ch.active = false;
          if (this.seagalSprite?.active) {
            const s = this.seagalSprite;
            this.seagalSprite = null;
            this.killEnemy(s, false, true);
          }
          if (!this.endlessMode && !this.finaleVictoryTriggered) {
            this.missionDefeated += 1;
            this.finaleVictoryTriggered = true;
            this.ctx.onFinaleVictory?.();
          }
        }
      }
    }

    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    for (let i = this.seagalLasers.length - 1; i >= 0; i--) {
      const l = this.seagalLasers[i]!;
      if (l.windup > 0) {
        l.windup = Math.max(0, l.windup - dt);
        continue;
      }
      l.life -= dt;
      l.hitCd = Math.max(0, l.hitCd - dt);
      if (l.hitCd <= 0 && Math.abs(py - l.y1) <= 22 && px >= l.x1 && px <= l.x2) {
        l.hitCd = 0.45;
        this.ctx.hurtPlayer(14 * this.damageScale());
      }
      if (l.life <= 0) {
        this.seagalLasers.splice(i, 1);
      }
    }

    for (let i = this.kunoichiSmokes.length - 1; i >= 0; i--) {
      const sm = this.kunoichiSmokes[i]!;
      sm.life -= dt;
      sm.radius += 10 * dt;
      if (sm.life <= 0) {
        this.kunoichiSmokes.splice(i, 1);
      }
    }
  }

  setSeagalHpRatio(ratio: number): boolean {
    if (!this.seagalSprite?.active) return false;
    const s = this.seagalSprite;
    const e = this.ed(s);
    const clamped = Math.max(0, Math.min(1, ratio));
    e.hp = Math.round(e.max * clamped);
    if (e.hp <= 0) {
      this.startSeagalDefeat(s, e);
    } else if ((e.seagalPhase ?? 1) < 2 && clamped <= SEAGAL_PHASE2_HP_RATIO) {
      this.enterSeagalPhase2(s, e);
    } else if ((e.seagalPhase ?? 1) < 3 && clamped <= SEAGAL_PHASE3_HP_RATIO) {
      this.enterSeagalPhase3(s, e);
    }
    return true;
  }

  getSeagalState(): {
    active: boolean;
    hp: number;
    maxHp: number;
    phase: SeagalPhase | null;
    standing: boolean;
    staggered: boolean;
    passportOrbs: number;
    channelingCarrot: boolean;
    defeated: boolean;
    x: number;
    y: number;
  } {
    if (!this.seagalSprite?.active) {
      return {
        active: false,
        hp: 0,
        maxHp: 0,
        phase: null,
        standing: false,
        staggered: false,
        passportOrbs: 0,
        channelingCarrot: false,
        defeated: false,
        x: 0,
        y: 0,
      };
    }
    const s = this.seagalSprite;
    const e = this.ed(s);
    const phase = e.seagalPhase ?? getSeagalPhase(e.hp, e.max);
    return {
      active: true,
      hp: Math.max(0, Math.round(e.hp)),
      maxHp: Math.max(1, Math.round(e.max)),
      phase,
      standing: phase === 3,
      staggered: (e.seagalStaggerT ?? 0) > 0,
      passportOrbs: e.seagalPassportOrbs ?? 0,
      channelingCarrot: (e.seagalCarrotT ?? 0) > 0,
      defeated: Boolean(e.seagalDefeated),
      x: Math.round(s.x),
      y: Math.round(s.y),
    };
  }

  applyElyseeHotlinePickup(): boolean {
    let best: Phaser.Physics.Arcade.Sprite | null = null;
    let bestDist = Infinity;
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (!s.active || !this.isEnemyVisibleOnScreen(s)) continue;
      const e = this.ed(s);
      if (
        this.isMissionBossSprite(e) ||
        e.kind === "general" ||
        e.kind === "mtlb" ||
        e.kind === "turtle"
      ) {
        const d = Math.hypot(s.x - px, s.y - py);
        if (d < bestDist) {
          bestDist = d;
          best = s;
        }
      }
    }
    if (!best) return false;
    const be = this.ed(best);
    be.roleStunT = Math.max(be.roleStunT ?? 0, 2.2);
    synth.hotlineRing();
    this.ctx.floater(best.x, best.y - 68, "ALLO?! ELYSEE HOTLINE!", "#38bdf8");
    return true;
  }

  private executeHistorianAttack(
    s: Phaser.Physics.Arcade.Sprite,
    e: EData,
    kind: HistorianAttackKind,
    px: number,
    py: number,
  ) {
    e.historianLastAttack = kind;
    e.historianAttackIndex = (e.historianAttackIndex ?? 0) + 1;
    const dmgScale = this.damageScale();
    const baseAng = Math.atan2(py - s.y, px - s.x);

    if (kind === "hotline_rings") {
      synth.hotlineRing();
      this.ctx.shockwave?.(s.x, s.y, 1.8, "ring_flannel");
      for (let k = 0; k < 10; k++) {
        const a = baseAng + (k / 10) * Math.PI * 2;
        const b = this.ctx.shoot(
          s.x,
          s.y,
          a,
          210,
          12 * dmgScale,
          1,
          false,
          "bullet",
          2.8,
          0,
          false,
        );
        b?.setTint(k % 2 === 0 ? 0x38bdf8 : 0xfacc15);
      }
    } else if (kind === "binder_carts") {
      synth.rurikLectureChime();
      for (let k = -2; k <= 2; k++) {
        const b = this.ctx.shoot(
          s.x,
          s.y,
          baseAng + k * 0.22,
          245,
          14 * dmgScale,
          1,
          false,
          "ammocrate",
          2.6,
          0,
          false,
        );
        b?.setTint(0xd97706);
      }
      if (this._activeCount < 320) {
        const bg = this.birth("bodyguard", s.x + (Math.random() < 0.5 ? -90 : 90), s.y + 40);
        if (bg) this.ctx.puff?.(bg.x, bg.y, "smoke", 0.5, bg.y + 2);
      }
    } else if (kind === "rurik_timeline") {
      synth.rurikLectureChime();
      const yrIdx = (e.historianAttackIndex ?? 0) % HISTORIAN_TIMELINE_YEARS.length;
      const yr = HISTORIAN_TIMELINE_YEARS[yrIdx] ?? "862";
      this.ctx.floater(s.x, s.y - 96, `${yr} AD - RURIK!`, "#facc15");
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + yrIdx * 0.25;
        const b = this.ctx.shoot(
          s.x,
          s.y,
          a,
          225,
          13 * dmgScale,
          1,
          false,
          "bullet",
          3.1,
          0,
          false,
        );
        b?.setTint(0xfacc15);
      }
    } else if (kind === "squinty_spotlight") {
      e.historianSpotlightT = 4.2;
      e.historianSpotlightAng = baseAng;
      const tq = pick(HISTORIAN_COPY.tuckerQuotes, getLocale());
      this.ctx.comic?.(s.x + 60, s.y - 84, tq[0] ?? "WAIT... WHAT?!", "#facc15");
    } else if (kind === "grocery_stampede") {
      synth.groceryCartRattle();
      this.ctx.floater(s.x, s.y - 88, "COIN CART! BREAD!", "#4ade80");
      for (let lane = -1; lane <= 1; lane++) {
        const sy = py + lane * 110;
        const dir = lane % 2 === 0 ? 1 : -1;
        const sx = dir > 0 ? s.x - 420 : s.x + 420;
        const cart = this.ctx.shoot(
          sx,
          sy,
          dir > 0 ? 0 : Math.PI,
          360,
          16 * dmgScale,
          2,
          false,
          "ammocrate",
          2.6,
          0,
          false,
        );
        cart?.setTint(0x4ade80);
      }
    } else {
      // teleprompter_meltdown
      synth.rurikLectureChime();
      this.ctx.floater(s.x, s.y - 92, "READ PAGE 412!", "#f43f5e");
      for (let k = 0; k < 14; k++) {
        const a = baseAng + (k / 14) * Math.PI * 2;
        const b = this.ctx.shoot(
          s.x,
          s.y,
          a,
          260,
          14 * dmgScale,
          1,
          false,
          "bullet",
          3.0,
          0,
          false,
        );
        b?.setTint(k % 2 === 0 ? 0xf43f5e : 0x38bdf8);
      }
    }
  }

  birth(rawKind: Kind, x: number, y: number): Phaser.Physics.Arcade.Sprite | null {
    const kind: Kind =
      (rawKind as string) === "k9" ? "dog" : KIND_TEX[rawKind] ? rawKind : "conscript";
    let s = this.enemies.get(x, y, KIND_TEX[kind]) as Phaser.Physics.Arcade.Sprite | null;
    if (!s) {
      this.ensureFreeSlots(6);
      s = this.enemies.get(x, y, KIND_TEX[kind]) as Phaser.Physics.Arcade.Sprite | null;
      if (!s) return null;
    }
    s.enableBody(true, x, y, true, true);
    s.clearTint();
    const pressure = this.pressure();
    const dmgScale = this.damageScale();
    const eliteMods = getEliteDifficultyModifiers(Boolean(this.ctx.isEliteMode?.()));
    const rawHp =
      kind === "seagal"
        ? computeSeagalMaxHp(pressure)
        : kind === "vladimir"
          ? computeVladimirMaxHp(pressure)
          : kind === "historian_vlad"
            ? computeHistorianMaxHp(pressure)
            : kind === "balloon_tank"
              ? BALLOON_TANK_BASE_HP
              : kind === "kadyrov"
                ? Math.round(KADYROV_BASE_HP * pressure)
                : kind === "catherine"
                  ? Math.round(17600 * pressure)
                  : kind === "babayaga"
                    ? Math.round(20240 * pressure)
                    : kind === "volokov"
                      ? Math.round(22400 * pressure)
                      : kind === "mech"
                        ? Math.round(19440 * pressure)
                        : kind === "prigozhin"
                          ? Math.round(14960 * pressure)
                          : kind === "boss"
                            ? Math.round((460 + this.bossCount * 260) * 7.2 * pressure)
                            : kind === "general"
                              ? computeGeneralHp(pressure)
                              : kind === "turtle"
                                ? 48 * pressure
                                : kind === "mtlb"
                                  ? 42 * pressure
                                  : kind === "riot"
                                    ? 34 * pressure
                                    : kind === "bodyguard"
                                      ? 52 * pressure
                                      : kind === "bear"
                                        ? 36 * pressure
                                        : kind === "bukhanka"
                                          ? 32 * pressure
                                          : kind === "matryoshka"
                                            ? 28 * pressure
                                            : kind === "cossack"
                                              ? 24 * pressure
                                              : kind === "matryoshka_mini"
                                                ? 11 * pressure
                                                : kind === "sapling"
                                                  ? 24 * pressure
                                                  : kind === "cart"
                                                    ? 21 * pressure
                                                    : kind === "scooter"
                                                      ? 17 * pressure
                                                      : kind === "kamikaze"
                                                        ? 13 * pressure
                                                        : kind === "dog"
                                                          ? 18 * pressure
                                                          : kind === "kunoichi"
                                                            ? 22 * pressure
                                                            : kind === "ninja"
                                                              ? 16 * pressure
                                                              : kind === "tiktok"
                                                                ? 19 * pressure
                                                                : 14 * pressure;
    const hp =
      kind === "balloon_tank"
        ? rawHp
        : isMissionBossKind(kind, false) || kind === "boss"
          ? Math.round(rawHp * eliteMods.bossHpMul)
          : Math.round(rawHp * eliteMods.hostileHpMul);
    const height =
      kind === "seagal"
        ? SEAGAL_CHAIR_DISPLAY_HEIGHT
        : kind === "vladimir"
          ? VLADIMIR_THRONE_DISPLAY_HEIGHT
          : kind === "historian_vlad"
            ? HISTORIAN_DISPLAY_HEIGHT
            : kind === "balloon_tank"
              ? BALLOON_TANK_DISPLAY_HEIGHT
              : kind === "kadyrov"
                ? KADYROV_DISPLAY_HEIGHT
                : kind === "catherine"
                  ? CATHERINE_DISPLAY_HEIGHT
                  : kind === "babayaga"
                    ? BABA_MORTAR_DISPLAY_HEIGHT
                    : kind === "volokov"
                      ? VOLOKOV_DISPLAY_HEIGHT
                      : kind === "mech"
                        ? MECH_DISPLAY_HEIGHT
                        : kind === "prigozhin"
                          ? 172
                          : kind === "boss"
                            ? 168
                            : kind === "general"
                              ? 112
                              : kind === "mtlb"
                                ? 132
                                : kind === "turtle"
                                  ? 142
                                  : kind === "bear"
                                    ? 114
                                    : kind === "bukhanka"
                                      ? 116
                                      : kind === "cart"
                                        ? 104
                                        : kind === "riot"
                                          ? 88
                                          : kind === "bodyguard"
                                            ? 102
                                            : kind === "scooter"
                                              ? 84
                                              : kind === "cossack"
                                                ? 82
                                                : kind === "matryoshka"
                                                  ? 82
                                                  : kind === "matryoshka_mini"
                                                    ? 40
                                                    : kind === "sapling"
                                                      ? 58
                                                      : kind === "kamikaze"
                                                        ? 52
                                                        : kind === "dog"
                                                          ? 52
                                                          : kind === "kunoichi"
                                                            ? 82
                                                            : kind === "ninja"
                                                              ? 82
                                                              : kind === "tiktok"
                                                                ? 82
                                                                : 82;
    const baseTex = KIND_TEX[kind];
    const initDir = kind === "boss" ? "l" : "r";
    const initTex = s.scene.textures.exists(`${baseTex}_${initDir}_0`)
      ? `${baseTex}_${initDir}_0`
      : baseTex;
    this.ctx.dress(
      s,
      initTex,
      height,
      kind === "seagal"
        ? 0.45
        : kind === "vladimir"
          ? 0.46
          : kind === "historian_vlad"
            ? 0.45
            : kind === "balloon_tank"
              ? 0.48
              : kind === "kadyrov"
                ? KADYROV_HITBOX_RATIO
                : kind === "catherine"
                  ? CATHERINE_HITBOX_RATIO
                  : kind === "babayaga"
                    ? BABA_MORTAR_HITBOX_RATIO
                    : kind === "volokov"
                      ? VOLOKOV_HITBOX_RATIO
                      : kind === "mech"
                        ? MECH_HITBOX_RATIO
                        : kind === "prigozhin"
                          ? 0.46
                          : kind === "boss"
                            ? 0.42
                            : kind === "kamikaze"
                              ? 0.5
                              : kind === "general"
                                ? 0.4
                                : kind === "sapling"
                                  ? 0.38
                                  : kind === "mtlb" || kind === "turtle"
                                    ? 0.34
                                    : 0.36,
    );
    const e = this.ed(s);
    e.kind = kind;
    e.hp = hp;
    e.max = hp;
    e.speed =
      kind === "seagal"
        ? 108
        : kind === "vladimir"
          ? 24
          : kind === "historian_vlad"
            ? 78
            : kind === "balloon_tank"
              ? BALLOON_TANK_BASE_SPEED
              : kind === "kadyrov"
                ? KADYROV_BASE_SPEED
                : kind === "catherine"
                  ? 58
                  : kind === "babayaga"
                    ? 148
                    : kind === "volokov"
                      ? 68
                      : kind === "mech"
                        ? 56
                        : kind === "prigozhin"
                          ? 64
                          : kind === "boss"
                            ? 44
                            : kind === "general"
                              ? 50
                              : kind === "turtle"
                                ? 48
                                : kind === "mtlb"
                                  ? 52
                                  : kind === "riot"
                                    ? 42
                                    : kind === "bodyguard"
                                      ? 64
                                      : kind === "bukhanka"
                                        ? 88
                                        : kind === "bear"
                                          ? 118
                                          : kind === "cossack"
                                            ? 144
                                            : kind === "matryoshka"
                                              ? 96
                                              : kind === "matryoshka_mini"
                                                ? 156
                                                : kind === "sapling"
                                                  ? 116
                                                  : kind === "cart"
                                                    ? 140
                                                    : kind === "scooter"
                                                      ? 146
                                                      : kind === "kamikaze"
                                                        ? 158
                                                        : kind === "dog"
                                                          ? 126
                                                          : kind === "kunoichi"
                                                            ? 162
                                                            : kind === "ninja"
                                                              ? 148
                                                              : kind === "tiktok"
                                                                ? 68
                                                                : 78;
    const touchBase =
      kind === "seagal" || kind === "vladimir" || kind === "historian_vlad"
        ? 28
        : kind === "balloon_tank"
          ? BALLOON_TANK_TOUCH_DMG
          : kind === "kadyrov"
            ? 28
            : kind === "catherine"
              ? 28
              : kind === "babayaga"
                ? 26
                : kind === "volokov"
                  ? 30
                  : kind === "mech"
                    ? 32
                    : kind === "prigozhin"
                      ? 30
                      : kind === "boss"
                        ? 24
                        : kind === "general" || kind === "turtle" || kind === "mtlb"
                          ? 18
                          : kind === "bear"
                            ? 17
                            : kind === "bukhanka" || kind === "riot" || kind === "cart"
                              ? 15
                              : kind === "bodyguard"
                                ? 19
                                : kind === "cossack" || kind === "matryoshka" || kind === "sapling"
                                  ? 14
                                  : kind === "matryoshka_mini"
                                    ? 11
                                    : kind === "scooter"
                                      ? 13
                                      : kind === "kamikaze"
                                        ? 24
                                        : kind === "dog"
                                          ? 15
                                          : kind === "ninja"
                                            ? 14
                                            : kind === "tiktok"
                                              ? 10
                                              : 11;
    e.touch = kind === "balloon_tank" ? BALLOON_TANK_TOUCH_DMG : touchBase * dmgScale;
    e.id = this.eid++;
    e.axis = Math.random() < 0.5 ? "h" : "v";
    e.face = Math.random() < 0.5 ? -1 : 1;
    e.shoot = kind === "ninja" ? 1.1 + Math.random() * 0.8 : 0.45 + Math.random() * 0.6;
    e.hitCd = 0;
    const isBossBirth = !isPrankBossKind(kind) && isMissionBossKind(kind, false);
    e.entranceGraceT = isBossBirth ? BOSS_ENTRANCE_GRACE_SEC : 0;
    e.phaseGateInvulnT = 0;
    e.phaseGatesCrossed = 0;
    e.rollingDmg1s = 0;
    delete e.ninjaDashCd;
    delete e.ninjaDashT;
    delete e.ninjaDashVx;
    delete e.ninjaDashVy;
    delete e.ninjaVanishT;
    if (kind === "ninja") {
      e.ninjaDashCd = 1.6 + Math.random() * 1.2;
      e.ninjaDashT = 0;
      e.ninjaVanishT = 0;
    }
    delete e.slamCd;
    delete e.slamWindup;
    delete e.slamTargetX;
    delete e.slamTargetY;
    delete e.rocketCd;
    delete e.rocketWindup;
    delete e.rocketTargetX;
    delete e.rocketTargetY;
    delete e.vulcanCd;
    delete e.vulcanWindup;
    delete e.vulcanBurstLeft;
    delete e.tractorTugT;
    delete e.roleStunT;
    delete e.squashT;
    delete e.saluteStunT;
    delete e.vulcanShotCd;
    delete e.vulcanAim;
    delete e.mechPhase;
    delete e.mechAttackCd;
    delete e.mechAttackIdx;
    delete e.mechLastAttack;
    delete e.mechActiveAttack;
    delete e.nukeWindup;
    delete e.nukeWindupMax;
    delete e.tableSlamWindup;
    delete e.tableSlamWindupMax;
    delete e.tableSlamX;
    delete e.tableSlamY;
    delete e.novaWindup;
    delete e.novaWindupMax;
    delete e.volokovPhase;
    delete e.volokovStage;
    delete e.volokovAttackCd;
    delete e.volokovAttackIdx;
    delete e.volokovLastAttack;
    delete e.volokovActiveAttack;
    delete e.volokovWindup;
    delete e.volokovWindupMax;
    delete e.volokovDashLeft;
    delete e.volokovDashShotCd;
    delete e.volokovDashVx;
    delete e.volokovDashVy;
    delete e.volokovDashAng;
    delete e.volokovTubeAim;
    delete e.volokovStaggerT;
    delete e.volokovStaggerCd;
    delete e.babaPhase;
    delete e.babaStage;
    delete e.babaAttackCd;
    delete e.babaAttackIdx;
    delete e.babaLastAttack;
    delete e.babaActiveAttack;
    delete e.babaWindup;
    delete e.babaWindupMax;
    delete e.babaSwoopLeft;
    delete e.babaSwoopVx;
    delete e.babaSwoopVy;
    delete e.babaSwoopAng;
    delete e.babaOrbitDir;
    delete e.babaStaggerT;
    delete e.babaStaggerCd;
    delete e.babaStompTargetX;
    delete e.babaStompTargetY;
    delete e.catherinePhase;
    delete e.catherineAttackCd;
    delete e.catherineAttackIdx;
    delete e.catherineLastAttack;
    delete e.catherineActiveAttack;
    delete e.catherineWindup;
    delete e.catherineWindupMax;
    delete e.catherineLaserBaseAim;
    delete e.catherineLaserSweepDir;
    delete e.catherineLaserSweepLeft;
    delete e.catherineLaserHitCd;
    delete e.catherineSawLeft;
    delete e.catherineSawAng;
    delete e.catherineAutocracyLeft;
    delete e.catherineAutocracyWave;
    delete e.catherineGearExposeT;
    delete e.catherineGearCycleCd;
    delete e.catherineGearDmgAccum;
    delete e.catherineStunT;
    delete e.catherineStunCd;
    delete e.catherineTractorSlowT;
    delete e.catherineTreadDist;
    delete e.catherineLastX;
    delete e.catherineLastY;
    delete e.catherineMinionCd;
    delete e.summonCd;
    delete e.phraseCd;
    delete e.enraged;
    delete e.panicT;
    delete e.panicSourceX;
    delete e.panicSourceY;
    delete e.panicStampedeCd;
    delete e.panicLootDropped;
    delete e.cmdBoosted;
    delete e.cmdShoutCd;
    delete e.rallyFxCd;
    delete e.rallyFloaterCount;
    delete e.rallyPulseT;
    delete e.missionTarget;
    delete e.missionTargetName;
    delete e.missionTargetIdx;
    delete e.tiktokPoserOnly;
    delete e.tiktokPoseX;
    delete e.tiktokPoseY;
    delete e.tiktokFlashCd;
    delete e.tiktokFlashVisT;
    delete e.tiktokBumpCd;
    delete e.balloonTankStage;
    delete e.balloonTankHitsTaken;
    delete e.balloonTankAttackCd;
    delete e.balloonTankAttackIdx;
    delete e.balloonTankLastAttack;
    delete e.balloonTankActiveAttack;
    delete e.balloonTankWindup;
    delete e.balloonTankWindupMax;
    delete e.balloonTankFoamTargetX;
    delete e.balloonTankFoamTargetY;
    delete e.balloonTankBounceT;
    delete e.balloonTankMoralePulseT;
    delete e.balloonTankSurrendering;
    delete e.balloonTankSurrenderT;
    delete e.balloonTankSurrenderElapsed;
    delete e.balloonTankLeakFxCd;
    delete e.vladimirPhase;
    delete e.vladimirClone;
    delete e.vladimirCloneIdx;
    delete e.vladimirCloneHitsLeft;
    delete e.vladimirTableAngle;
    delete e.vladimirWasherAngle;
    delete e.vladimirWasherRespawnCd;
    delete e.vladimirRedLineCd;
    delete e.vladimirBubbleCd;
    delete e.vladimirThreeDayT;
    delete e.vladimirTractorCd;
    delete e.vladimirBearDashCd;
    delete e.vladimirBearDashWindup;
    delete e.vladimirBearDashLeft;
    delete e.vladimirBearDashVx;
    delete e.vladimirBearDashVy;
    delete e.vladimirBearDashAng;
    delete e.vladimirBearSmokeCd;
    delete e.vladimirSpiralCd;
    delete e.vladimirSpiralAngle;
    delete e.vladimirWindowCd;
    delete e.vladimirCloneRespawnCd;
    delete e.vladimirStunT;
    delete e.vladimirPanicking;
    delete e.vladimirEscaping;
    delete e.vladimirEscapeT;
    delete e.vladimirQuoteIdx;
    delete e.vladimirQuoteCd;
    if (kind === "balloon_tank") {
      e.balloonTankStage = "inflated";
      e.balloonTankHitsTaken = 0;
      e.balloonTankAttackCd = 1.6;
      e.balloonTankAttackIdx = 0;
      e.balloonTankActiveAttack = null;
      e.balloonTankWindup = 0;
      e.balloonTankWindupMax = 0;
      e.balloonTankBounceT = 0;
      e.balloonTankMoralePulseT = 0;
      e.balloonTankSurrendering = false;
      e.balloonTankSurrenderT = 0;
      e.balloonTankSurrenderElapsed = 0;
      e.balloonTankLeakFxCd = 0.25;
      e.enraged = false;
      this.balloonTankSprite = s;
    } else if (kind === "kadyrov") {
      e.kadyrovPhase = "phase1";
      e.kadyrovAttackCd = 1.15;
      e.kadyrovAttackIdx = 0;
      e.kadyrovActiveAttack = null;
      e.kadyrovWindup = 0;
      e.kadyrovWindupMax = 0;
      e.kadyrovDonShoutCd = KADYROV_DON_SHOUT_INTERVAL_SEC;
      e.kadyrovRingAngle = 0;
      e.kadyrovMedalStepDist = 0;
      e.kadyrovLastStepX = x;
      e.kadyrovLastStepY = y;
      e.kadyrovEgoShield = 0;
      e.kadyrovBonusMedals = 0;
      e.kadyrovSelfMedaled = false;
      e.kadyrovMedalPauseT = 0;
      e.kadyrovPushupT = 0;
      e.kadyrovPushupPulseCd = 0;
      e.kadyrovCybertruckActive = false;
      e.kadyrovCybertruckRideT = 0;
      e.kadyrovCybertruckTrappedT = 0;
      e.kadyrovCybertruckTurnCd = 0;
      e.kadyrovCybertruckMgCd = 0;
      e.kadyrovCybertruckExhaustCd = 0;
      e.kadyrovPradaSlipT = 0;
      e.kadyrovPradaSlipCd = 0;
      e.kadyrovPradaCheckCd = 1.2;
      e.kadyrovRetreatT = 0;
      e.kadyrovRetreatCd = 0;
      e.kadyrovRetreatAng = 0;
      e.kadyrovRetreatShotCd = 0;
      e.kadyrovHologramActive = false;
      e.kadyrovHologramX = x;
      e.kadyrovHologramY = y;
      e.kadyrovHologramRevealed = false;
      e.kadyrovHologramSalvoCd = 1.4;
      e.kadyrovHologramSalvoIdx = 0;
      e.kadyrovGoldenPanicWave = 0;
      e.kadyrovGoldenPanicCd = 0;
      e.kadyrovGoldenPanicLeft = 0;
      e.enraged = false;
      this.kadyrovSprite = s;
    } else if (kind === "catherine") {
      e.catherinePhase = "phase1";
      e.catherineAttackCd = 1.3;
      e.catherineAttackIdx = 0;
      e.catherineActiveAttack = null;
      e.catherineGearExposeT = 0;
      e.catherineGearCycleCd = CATHERINE_GEAR_EXPOSE_INTERVAL_SEC * 0.65;
      e.catherineGearDmgAccum = 0;
      e.catherineStunT = 0;
      e.catherineStunCd = 0;
      e.catherineTractorSlowT = 0;
      e.catherineTreadDist = 0;
      e.catherineLastX = x;
      e.catherineLastY = y;
      e.catherineMinionCd = 5.5;
      e.enraged = false;
      this.catherineSprite = s;
    } else if (kind === "babayaga") {
      e.babaPhase = "normal";
      e.babaStage = "mortar";
      e.babaStaggerT = 0;
      e.babaStaggerCd = 0;
      e.babaAttackCd = 1.25;
      e.babaAttackIdx = 0;
      e.babaActiveAttack = null;
      e.babaOrbitDir = 1;
      e.summonCd = 10.5;
      e.phraseCd = 3.2;
      e.enraged = false;
      this.babaSprite = s;
    } else if (kind === "volokov") {
      e.volokovPhase = "normal";
      e.volokovStage = "truck";
      e.volokovStaggerT = 0;
      e.volokovStaggerCd = 0;
      e.volokovAttackCd = 1.4;
      e.volokovAttackIdx = 0;
      e.volokovActiveAttack = null;
      e.summonCd = 10.5;
      e.phraseCd = 3.2;
      e.enraged = false;
      this.volokovSprite = s;
    } else if (kind === "mech") {
      e.mechPhase = "normal";
      e.mechAttackCd = 1.6;
      e.mechAttackIdx = 0;
      e.mechActiveAttack = null;
      e.summonCd = 11.5;
      e.phraseCd = 3.4;
      e.enraged = false;
      this.mechSprite = s;
    } else if (kind === "prigozhin") {
      e.slamCd = 3.6;
      e.shoot = 2.6;
      e.summonCd = 9.5;
      e.phraseCd = 3.0;
      e.enraged = false;
      this.prigozhinSprite = s;
    } else if (kind === "boss") {
      this.currentBossSprite = s;
    } else if (kind === "general") {
      e.cmdShoutCd = 1.6 + Math.random() * 1.4;
      e.cmdBoosted = false;
    }
    const dir = Math.atan2(this.ctx.player.y - y, this.ctx.player.x - x);
    e.aim = dir;
    e.vx = Math.cos(dir) * e.speed;
    e.vy = Math.sin(dir) * e.speed;
    s.setData("loot", null);
    s.setData("lastDepth", y);

    // Track in contiguous active array with O(1) swap-and-pop index
    s.setData("activeIdx", this.activeEnemies.length);
    this.activeEnemies.push(s);
    this._activeCount++;
    this.gridDirty = true;

    if (kind === "riot") this.attachShield(s);
    else this.dropShield(s);
    s.setDepth(y);
    s.setFlipX(false);
    s.setRotation(0);
    return s;
  }

  panickedActiveCount(): number {
    let count = 0;
    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (s.active && (this.ed(s).panicT ?? 0) > 0) {
        count++;
      }
    }
    return count;
  }

  generalActiveCount(): number {
    let count = 0;
    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (s.active && this.ed(s).kind === "general") {
        count++;
      }
    }
    return count;
  }

  commandedSoldiersCount(): number {
    let count = 0;
    for (let i = 0; i < this.activeEnemies.length; i++) {
      const s = this.activeEnemies[i]!;
      if (s.active && this.ed(s).cmdBoosted === true) {
        count++;
      }
    }
    return count;
  }

  /**
   * Inflicts "Flannel Fear" morale break on an eligible invader:
   * flips their heading away from the terror origin, lowers Riot Shields,
   * and rolls a one-time Panic Contraband Dog-Tag drop!
   */
  inflictPanic(
    enemy: Phaser.Physics.Arcade.Sprite,
    sourceX: number,
    sourceY: number,
    durationSec: number,
    lootDropChance = 0.35,
  ): boolean {
    if (!enemy?.active) return false;
    const e = this.ed(enemy);
    if (!canEnemyPanic(e.kind)) return false;

    const wasPanicked = (e.panicT ?? 0) > 0;
    e.panicT = Math.max(e.panicT ?? 0, durationSec);
    e.panicSourceX = sourceX;
    e.panicSourceY = sourceY;

    const dx = enemy.x - sourceX;
    const dy = enemy.y - sourceY;
    const fleeAng = dx === 0 && dy === 0 ? Math.random() * Math.PI * 2 : Math.atan2(dy, dx);
    e.aim = fleeAng;
    e.face = Math.cos(fleeAng) < 0 ? -1 : 1;
    const fleePace = e.kind === "cart" || e.kind === "scooter" ? 1.25 : 1.32;
    e.vx = Math.cos(fleeAng) * e.speed * fleePace;
    e.vy = Math.sin(fleeAng) * e.speed * fleePace;

    if (!wasPanicked) {
      this.totalPanicked += 1;
    }

    if (!e.panicLootDropped) {
      e.panicLootDropped = true;
      const dropChance = e.kind === "cart" ? 1.0 : lootDropChance;
      if (Math.random() < dropChance) {
        this.ctx.spawnGem(enemy.x, enemy.y, e.kind === "cart" ? 6 : 3, false);
      }
    }

    if (e.kind === "riot") {
      const shield = enemy.getData("shield") as Phaser.GameObjects.Sprite | null;
      shield?.setVisible(false);
    }

    return true;
  }

  /**
   * Emits a radial Flannel Fear terror shockwave around (x, y), routing all eligible
   * outer-ring survivors into a screaming stampede away from the epicenter.
   */
  triggerFearWave(
    x: number,
    y: number,
    radius: number,
    durationSec: number,
    lootDropChance = 0.35,
    silent = false,
  ): number {
    const rSq = radius * radius;
    const living = this.activeEnemies;
    const buf = this.fearScratch;
    buf.length = 0;

    for (let i = 0; i < living.length; i++) {
      const s = living[i]!;
      if (!s.active) continue;
      const dx = s.x - x;
      const dy = s.y - y;
      if (dx * dx + dy * dy <= rSq) {
        buf.push(s);
      }
    }

    let panicked = 0;
    let callouts = 0;
    const shouts = ["[!] FLANNEL FEAR!", ">> RUN AWAY!", "IT'S A TRAP!"];
    for (let i = 0; i < buf.length; i++) {
      const s = buf[i]!;
      if (this.inflictPanic(s, x, y, durationSec, lootDropChance)) {
        panicked++;
        if (!silent && callouts < 2) {
          this.ctx.floater(s.x, s.y - 34, shouts[callouts % shouts.length]!, "#ffd60a");
          callouts++;
        }
      }
    }

    buf.length = 0;
    if (panicked > 0 && !silent) {
      synth.panic();
    }
    return panicked;
  }

  /**
   * Snaps a fleeing panicked troop back into combat formation when inside an active
   * Enemy General's command aura, restoring Riot Shields and emitting a golden rally cue.
   */
  private rallyPanickedEnemy(
    s: Phaser.Physics.Arcade.Sprite,
    e: EData,
    gen: Phaser.Physics.Arcade.Sprite,
    tx: number,
    ty: number,
  ) {
    e.panicT = 0;
    delete e.panicSourceX;
    delete e.panicSourceY;
    delete e.panicStampedeCd;

    const ang = Math.atan2(ty - s.y, tx - s.x);
    e.aim = ang;
    e.vx = Math.cos(ang) * e.speed;
    e.vy = Math.sin(ang) * e.speed;
    e.face = e.vx < 0 ? -1 : 1;

    if (e.kind === "riot") {
      const shield = s.getData("shield") as Phaser.GameObjects.Sprite | null;
      shield?.setVisible(true);
    }

    const ge = this.ed(gen);
    let emittedLeaderShout = false;
    if ((ge.rallyFxCd ?? 0) <= 0) {
      ge.rallyFxCd = 1.4;
      ge.rallyFloaterCount = 0;
      ge.rallyPulseT = 0.45;
      emittedLeaderShout = true;
      this.ctx.shockwave?.(gen.x, gen.y, 1.9, "ring_fire");
      this.ctx.floater(gen.x, gen.y - 84, ">> HALT! RALLY ON ME!", "#ffd60a");
    }
    const shown = ge.rallyFloaterCount ?? 0;
    if (!emittedLeaderShout && shown < 2) {
      ge.rallyFloaterCount = shown + 1;
      this.ctx.floater(s.x, s.y - 42, "RALLIED!", "#fde047");
    }
    this.ctx.sparks?.(s.x, s.y - 8, 4, [0xfacc15, 0xfff3b0, 0xff6b00], 45, 110);
    this.totalRallied += 1;
  }

  private turnToward(current: number, desired: number, maxStep: number) {
    let diff = desired - current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return current + clamp(diff, -maxStep, maxStep);
  }

  private attachShield(enemy: Phaser.Physics.Arcade.Sprite) {
    let shield = enemy.getData("shield") as Phaser.GameObjects.Sprite | null;
    if (shield?.active) return;
    shield = this.shields.get(enemy.x, enemy.y, "shield") as Phaser.GameObjects.Sprite | null;
    if (!shield) return;
    shield.setTexture("shield");
    shield.setOrigin(0.5, 0.5);
    shield.setActive(true).setVisible(true);
    shield.setScale(86 / Math.max(1, shield.height));
    enemy.setData("shield", shield);
  }

  private dropShield(enemy: Phaser.Physics.Arcade.Sprite) {
    const shield = enemy.getData("shield") as Phaser.GameObjects.Sprite | null;
    if (!shield) return;
    shield.setActive(false).setVisible(false);
    enemy.setData("shield", null);
  }

  private placeShield(enemy: Phaser.Physics.Arcade.Sprite, data: EData) {
    if (data.kind !== "riot") return;
    let shield = enemy.getData("shield") as Phaser.GameObjects.Sprite | null;
    if (!shield?.active) {
      this.attachShield(enemy);
      shield = enemy.getData("shield") as Phaser.GameObjects.Sprite | null;
    }
    if (!shield?.active) return;
    if ((data.panicT ?? 0) > 0) {
      shield.setVisible(false);
      return;
    }
    shield.setVisible(true);
    shield.setPosition(enemy.x, enemy.y - 4);
    shield.setRotation(data.aim);
    shield.setDepth(enemy.depth + 2);
  }

  private spawnVanguardSquad(spec: VanguardSquadSpec, cap: number) {
    let totalUnits = 0;
    for (let i = 0; i < spec.units.length; i++) {
      totalUnits += spec.units[i]!.count;
    }
    this.ensureFreeSlots(totalUnits + 4);
    const baseAngle = Math.random() * Math.PI * 2;
    let slot = 0;
    for (let i = 0; i < spec.units.length; i++) {
      const u = spec.units[i]!;
      for (let c = 0; c < u.count; c++) {
        if (this._activeCount >= cap + 16) break;
        const ang = baseAngle + (slot / Math.max(1, totalUnits)) * Math.PI * 2;
        const dist = 360 + (slot % 3) * 36;
        const pt = computeSafeBossSpawnPoint(
          this.ctx.player.x,
          this.ctx.player.y,
          dist,
          ang,
          3600,
          160,
          280,
        );
        const s = this.birth(u.kind, pt.x, pt.y);
        if (s && u.hpMul && u.hpMul > 1) {
          const e = this.ed(s);
          e.hp = Math.round(e.hp * u.hpMul);
          e.max = Math.round(e.max * u.hpMul);
        }
        slot += 1;
      }
    }
    synth.siren();
    this.ctx.shakeCam(260, 0.014);
    this.ctx.banner?.(spec.banner, spec.bannerColor);
    this.ctx.floater(this.ctx.player.x, this.ctx.player.y - 64, spec.name, spec.bannerColor);
  }

  tickSpawns(dt: number) {
    const mission = getMissionDef(this.ctx.getMissionId());

    if (!this.initialSpawned) {
      this.initialSpawned = true;
      let totalOpening = 0;
      for (let i = 0; i < mission.openingUnits.length; i++) {
        totalOpening += mission.openingUnits[i]!.count;
      }
      let idx = 0;
      for (let i = 0; i < mission.openingUnits.length; i++) {
        const entry = mission.openingUnits[i]!;
        for (let c = 0; c < entry.count; c++) {
          const ang = (idx / Math.max(1, totalOpening)) * Math.PI * 2;
          const dist = 315 + (idx % 3) * 30;
          const x = clamp(this.ctx.player.x + Math.cos(ang) * dist, 140, 3460);
          const y = clamp(this.ctx.player.y + Math.sin(ang) * dist, 140, 3460);
          this.birth(entry.kind, x, y);
          idx += 1;
        }
      }
    }

    const timeSurvived = this.ctx.getTimeSurvived();

    // Mission-driven boss & target scheduling
    if (this.endlessMode) {
      if (timeSurvived >= this.nextBoss) {
        this.nextBoss = timeSurvived + 60;
        const bossKind = pickEndlessBossKind(this.endlessBossIdx++);
        if (bossKind === "prigozhin") this.spawnPrigozhin();
        else if (bossKind === "volokov") this.spawnVolokov();
        else if (bossKind === "mech") this.spawnMech();
        else if (bossKind === "babayaga") this.spawnBabaYaga();
        else if (bossKind === "catherine") this.spawnCatherine();
        else if (bossKind === "kadyrov") this.spawnKadyrov();
        else if (bossKind === "historian_vlad") this.spawnHistorianVlad();
        else if (bossKind === "vladimir") this.spawnVladimir();
        else if (bossKind === "seagal") this.spawnSeagal();
        else this.spawnBoss();
      }
    } else {
      if (
        shouldTriggerIncomingWarning(mission, this.missionSpawned, this.missionWarned, timeSurvived)
      ) {
        const idx = this.missionSpawned;
        const nextAt = getNextMissionSpawnTime(mission, idx);
        this.missionWarned = idx + 1;
        const targetLabel = mission.targetNames[idx] ?? `${mission.objectiveLabel} #${idx + 1}`;
        const secLeft = nextAt !== null ? Math.max(1, Math.ceil(nextAt - timeSurvived)) : 10;
        this.ctx.banner?.(`WARNING: ${targetLabel} INBOUND IN ${secLeft}s!`, "#ff9e00");
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 68,
          `INBOUND ${secLeft}s!`,
          "#ff9e00",
        );
      }

      // Mission 4 Fake-Out Hype Propaganda Broadcasts before the Inflatable Tsar-Tank arrives!
      if (mission.objectiveKind === "balloon_tank" && !this.balloonTankSpawned) {
        const hypeAlert = getDueBalloonTankHypeAlert(this.balloonTankHypeTriggered, timeSurvived);
        if (hypeAlert) {
          this.balloonTankHypeTriggered += 1;
          this.ctx.banner?.(hypeAlert.banner, hypeAlert.color);
          if (hypeAlert.playSiren) {
            synth.siren();
            this.ctx.shakeCam(240, 0.012);
          }
        }
      }

      if (shouldSpawnNextMissionTarget(mission, this.missionSpawned, timeSurvived)) {
        const idx = this.missionSpawned;
        this.missionSpawned += 1;
        this.missionWarned = Math.max(this.missionWarned, this.missionSpawned);
        if (mission.objectiveKind === "generals") {
          this.spawnMissionGeneral(idx, mission);
        } else if (mission.objectiveKind === "s400") {
          this.bossCount += 1;
          this.spawnBoss(mission.targetNames[idx], true, idx + 1);
        } else if (mission.objectiveKind === "prigozhin" && !this.prigozhinSpawned) {
          this.prigozhinSpawned = true;
          this.spawnPrigozhin();
        } else if (mission.objectiveKind === "volokov" && !this.volokovSpawned) {
          this.volokovSpawned = true;
          this.spawnVolokov();
        } else if (mission.objectiveKind === "mech" && !this.mechSpawned) {
          this.mechSpawned = true;
          this.spawnMech();
        } else if (mission.objectiveKind === "babayaga" && !this.babaSpawned) {
          this.babaSpawned = true;
          this.spawnBabaYaga();
        } else if (mission.objectiveKind === "catherine" && !this.catherineSpawned) {
          this.catherineSpawned = true;
          this.spawnCatherine();
        } else if (mission.objectiveKind === "kadyrov" && !this.kadyrovSpawned) {
          this.kadyrovSpawned = true;
          this.spawnKadyrov();
        } else if (mission.objectiveKind === "balloon_tank" && !this.balloonTankSpawned) {
          this.balloonTankSpawned = true;
          this.spawnBalloonTank();
        } else if (mission.objectiveKind === "historian_vlad" && !this.historianSpawned) {
          this.historianSpawned = true;
          this.spawnHistorianVlad();
        } else if (mission.objectiveKind === "vladimir" && !this.vladimirSpawned) {
          this.vladimirSpawned = true;
          this.spawnVladimir();
        } else if (mission.objectiveKind === "seagal" && !this.seagalSpawned) {
          this.seagalSpawned = true;
          this.spawnSeagal();
        }
      }
    }

    this.spawnAcc += dt;
    const eliteMods = getEliteDifficultyModifiers(Boolean(this.ctx.isEliteMode?.()));
    const rateMul = (this.endlessMode ? 1.2 : mission.spawnRateMul) * eliteMods.waveDensityMul;
    const baseInterval = clamp(0.72 - timeSurvived * 0.0019, 0.17, 0.72);
    const interval = clamp(baseInterval / rateMul, 0.15, 0.72);
    const cap = Math.min(440, Math.round(26 + timeSurvived * 1.35));

    if (!this.endlessMode) {
      const vanguard = getDueVanguardSquad(mission, this.vanguardTriggered, timeSurvived);
      if (vanguard) {
        this.vanguardTriggered += 1;
        this.spawnVanguardSquad(vanguard, cap);
      }
    }

    if (this.spawnAcc >= interval && this._activeCount < cap) {
      this.spawnAcc = 0;
      const batchSize = timeSurvived < 25 ? 2 : Math.random() < 0.45 ? 3 : 2;
      this.spawnBatch(this.rollKind(), batchSize, cap);

      if (timeSurvived > 55 && Math.random() < 0.4 && this._activeCount < cap) {
        this.spawnBatch(this.rollKind(), 2, cap);
      }
    }

    // Specialized Squad Rushes (strictly filtered to the mission's Unit Roster & spawned in tactical formations)
    this.swarmAcc -= dt;
    if (this.swarmAcc <= 0) {
      this.swarmAcc = clamp((13.0 - timeSurvived * 0.02) / rateMul, 6.5, 13.0);
      const rushKind = pickMissionSquadRush(
        mission,
        timeSurvived,
        this.rushTickIdx++,
        this.endlessMode,
        this.ctx.getUnlockedHostiles?.(),
      );
      if (rushKind === "dog_pack") {
        this.spawnFormationSquad(rushKind, [{ kind: "dog", count: 4 }], cap);
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          ">> K9 RECON PACK INBOUND!",
          "#ffd6a0",
        );
      } else if (rushKind === "kamikaze_swarm") {
        this.spawnFormationSquad(rushKind, [{ kind: "kamikaze", count: 6 }], cap);
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          "[!] KAMIKAZE SWARM DIVE!",
          "#ff4d4d",
        );
      } else if (rushKind === "cart_motorcade") {
        this.spawnFormationSquad(rushKind, [{ kind: "cart", count: 5 }], cap);
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          ">> GOLF CART MOTORCADE!",
          "#ffd60a",
        );
      } else if (rushKind === "riot_phalanx") {
        this.spawnFormationSquad(rushKind, [{ kind: "riot", count: 4 }], cap);
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          "[#] RIOT SHIELD PHALANX!",
          "#64dfdf",
        );
      } else if (rushKind === "bear_cavalry") {
        this.spawnFormationSquad(rushKind, [{ kind: "bear", count: 4 }], cap);
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          ">> COSSACK BEAR CAVALRY CHARGE!",
          "#fb923c",
        );
      } else if (rushKind === "turtle_squadron") {
        this.spawnFormationSquad(
          rushKind,
          [
            { kind: "turtle", count: 3 },
            { kind: "kamikaze", count: 4 },
          ],
          cap,
        );
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          "[!] TURTLE TANK SQUADRON!",
          "#72efdd",
        );
      } else if (rushKind === "general_assault") {
        this.spawnFormationSquad(
          rushKind,
          [
            { kind: "riot", count: 2 },
            { kind: "general", count: 1 },
            { kind: "bear", count: 2 },
            { kind: "conscript", count: 4 },
          ],
          cap,
        );
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          "* FAT GENERAL COMMANDING ASSAULT!",
          "#facc15",
        );
      } else if (rushKind === "mtlb_column") {
        this.spawnFormationSquad(
          rushKind,
          [
            { kind: "mtlb", count: 2 },
            { kind: "bukhanka", count: 2 },
            { kind: "conscript", count: 3 },
          ],
          cap,
        );
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          ">> MT-LB MECHANIZED COLUMN!",
          "#38bdf8",
        );
      } else if (rushKind === "sapling_ambush") {
        this.spawnFormationSquad(
          rushKind,
          [
            { kind: "sapling", count: 6 },
            { kind: "ninja", count: 2 },
          ],
          cap,
        );
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          ">> WALKING BIRCH SAPLING AMBUSH!",
          "#4ade80",
        );
      } else if (rushKind === "cossack_matryoshka_charge") {
        this.spawnFormationSquad(
          rushKind,
          [
            { kind: "cossack", count: 5 },
            { kind: "matryoshka", count: 4 },
          ],
          cap,
        );
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          ">> PARNÍ KOZÁCI & MATRJOŠKY ÚTOČÍ!",
          "#eab308",
        );
      } else {
        this.spawnFormationSquad(
          rushKind,
          [
            { kind: "riot", count: 2 },
            { kind: "bukhanka", count: 2 },
            { kind: "conscript", count: 4 },
          ],
          cap,
        );
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          ">> MECHANIZED SHOCK COLUMN!",
          "#ffd60a",
        );
      }
    }

    // Heavy Shield Wall / Officer / Armor columns (roster-safe)
    this.squadAcc -= dt;
    if (this.squadAcc <= 0) {
      this.squadAcc = clamp((15 - timeSurvived * 0.02) / rateMul, 7.0, 15);
      if (timeSurvived > 35) {
        const roll = Math.random();
        if (roll < 0.34 && isHostileAllowed(mission, "general", this.endlessMode)) {
          this.spawnBatch("general", 1, cap);
          this.spawnBatch("conscript", 4, cap);
        } else if (
          timeSurvived > 95 &&
          roll < 0.67 &&
          isHostileAllowed(mission, "turtle", this.endlessMode)
        ) {
          this.spawnBatch("turtle", 3, cap);
        } else if (
          timeSurvived > 75 &&
          roll < 0.67 &&
          isHostileAllowed(mission, "mtlb", this.endlessMode)
        ) {
          this.spawnBatch("mtlb", 2, cap);
          this.spawnBatch("bukhanka", 2, cap);
        } else {
          this.spawnBatch("riot", 3, cap);
        }
      }
    }
  }

  private tickMiniNukes(dt: number) {
    const zones = this.miniNukes;
    if (zones.length === 0) return;
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const alive = this.ctx.isAlive();
    const isStealth = this.ctx.isStealth();
    const dashT = this.ctx.getDashT();
    const mechPhase = this.mechSprite?.active
      ? (this.ed(this.mechSprite).mechPhase ?? "normal")
      : "normal";

    for (let i = zones.length - 1; i >= 0; i--) {
      const z = zones[i]!;
      if (!z.detonated) {
        z.delay -= dt;
        if (z.delay <= 0) {
          z.detonated = true;
          this.ctx.explode(z.x, z.y, 1.45, "nuke");
          synth.explodeSound("nuke", 1.35);
          this.ctx.shakeCam(260, 0.019);
          this.ctx.sparks?.(z.x, z.y, 14, [0x84cc16, 0xfacc15, 0xff5400, 0xffffff], 80, 260);
          if (
            alive &&
            !isStealth &&
            dashT <= 0 &&
            isPointInMiniNukeBlast(px, py, z.x, z.y, z.radius)
          ) {
            const dist = Math.hypot(px - z.x, py - z.y);
            const dmg = computeMiniNukeDamage(dist, z.radius, this.damageScale(), mechPhase);
            if (dmg > 0) {
              this.ctx.hurtPlayer(dmg, false, true);
              this.ctx.floater(
                px,
                py - 48,
                pick(ENEMY_COPY.nukeAtomicBlast, getLocale()),
                "#bef264",
              );
            }
          }
        }
      } else {
        z.falloutLife -= dt;
        if (Math.random() < 0.16) {
          const ang = Math.random() * Math.PI * 2;
          const r = Math.random() * MINI_NUKE_FALLOUT_RADIUS * 0.85;
          this.ctx.sparks?.(
            z.x + Math.cos(ang) * r,
            z.y + Math.sin(ang) * r,
            1,
            [0x84cc16, 0xbef264, 0xfacc15],
            25,
            75,
          );
        }
        z.tickCd -= dt;
        if (z.tickCd <= 0) {
          if (
            alive &&
            !isStealth &&
            dashT <= 0 &&
            isPointInMiniNukeBlast(px, py, z.x, z.y, MINI_NUKE_FALLOUT_RADIUS)
          ) {
            const tickDmg = Math.max(4, Math.round(6 * this.damageScale()));
            this.ctx.hurtPlayer(tickDmg, false, false);
            this.ctx.floater(px, py - 38, pick(ENEMY_COPY.nukeFallout, getLocale()), "#a3e635");
            z.tickCd = 0.65;
          } else {
            z.tickCd = 0.15;
          }
        }
        if (z.falloutLife <= 0) {
          const last = zones.pop()!;
          if (i < zones.length) {
            zones[i] = last;
          }
        }
      }
    }
  }

  private tickKatyushaAndSmoke(dt: number) {
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const alive = this.ctx.isAlive();
    const isStealth = this.ctx.isStealth();
    const dashT = this.ctx.getDashT();
    const volokovPhase = this.volokovSprite?.active
      ? (this.ed(this.volokovSprite).volokovPhase ?? "normal")
      : "normal";

    // 0. Step burning truck wreck visual debris (non-blocking 2.5s effect on Stage 1 -> Stage 2)
    if (this.volokovWreck) {
      this.volokovWreck.elapsed += dt;
      if (Math.random() < 0.35) {
        this.ctx.puff?.(
          this.volokovWreck.x + (Math.random() - 0.5) * 80,
          this.volokovWreck.y - 16 + (Math.random() - 0.5) * 32,
          "smoke",
          0.6,
          this.volokovWreck.y + 6,
        );
      }
      if (this.volokovWreck.elapsed >= this.volokovWreck.duration) {
        this.volokovWreck = null;
      }
    }

    // 1. Step descending Katyusha rocket & Stage 2 cigar target zones
    const kZones = this.katyushaZones;
    for (let i = kZones.length - 1; i >= 0; i--) {
      const z = kZones[i]!;
      z.elapsed += dt;
      if (z.elapsed >= z.duration) {
        const isCigar = z.kind === "cigar";
        this.ctx.explode(z.x, z.y, isCigar ? 0.95 : 1.38, isCigar ? "shrapnel" : "artillery");
        synth.explodeSound("shrapnel", isCigar ? 0.95 : 1.25);
        this.ctx.shakeCam(isCigar ? 120 : 210, isCigar ? 0.01 : 0.015);
        this.ctx.sparks?.(
          z.x,
          z.y,
          isCigar ? 8 : 12,
          isCigar ? [0xff5400, 0xfacc15, 0xcbd5e1] : [0xef4444, 0xfacc15, 0xff5400, 0xffffff],
          80,
          240,
        );
        if (isCigar) {
          // Belomorkanal Cigar Toss erupts into a drifting tobacco smoke cloud on landing!
          this.smokeClouds.push({
            id: this.volokovZoneId++,
            x: z.x,
            y: z.y,
            vx: (Math.random() - 0.5) * 36,
            vy: (Math.random() - 0.5) * 36,
            radius: Math.round(SMOKE_CLOUD_RADIUS * 0.85),
            elapsed: 0,
            duration: SMOKE_CLOUD_DURATION * 0.85,
            tickTimer: 0.15,
          });
        }
        if (alive && !isStealth && dashT <= 0) {
          const dist = Math.hypot(px - z.x, py - z.y);
          if (dist <= z.radius) {
            const dmg = computeKatyushaBlastDamage(
              dist,
              z.radius,
              this.damageScale(),
              volokovPhase,
              z.kind,
            );
            if (dmg > 0) {
              this.ctx.hurtPlayer(dmg, false, true);
              this.ctx.floater(
                px,
                py - 46,
                isCigar ? "[CIGAR] TOBACCO BLAST!" : "[★ КАТЮША] ROCKET BLAST!",
                isCigar ? "#fb923c" : "#ff4d4d",
              );
            }
          }
        }
        const last = kZones.pop()!;
        if (i < kZones.length) {
          kZones[i] = last;
        }
      }
    }

    // 2. Step drifting & blinding cigarette smoke clouds
    const clouds = this.smokeClouds;
    let insideAnySmoke = false;
    for (let i = clouds.length - 1; i >= 0; i--) {
      const c = clouds[i]!;
      c.elapsed += dt;
      c.x = clamp(c.x + c.vx * dt, 130, 3470);
      c.y = clamp(c.y + c.vy * dt, 130, 3470);
      const damp = Math.max(0, 1 - 0.22 * dt);
      c.vx *= damp;
      c.vy *= damp;

      if (Math.random() < 0.14) {
        const ang = Math.random() * Math.PI * 2;
        const r = Math.random() * c.radius * 0.75;
        this.ctx.puff?.(c.x + Math.cos(ang) * r, c.y + Math.sin(ang) * r, "smoke", 0.42, c.y + 4);
      }

      if (alive && isPointInSmokeCloud(px, py, c.x, c.y, c.radius)) {
        if (!isStealth && dashT <= 0) {
          insideAnySmoke = true;
          this.smokeBlindLingerT = SMOKE_BLIND_LINGER_SEC;
          c.tickTimer -= dt;
          if (c.tickTimer <= 0) {
            c.tickTimer = SMOKE_TICK_INTERVAL_SEC;
            const tickDmg = computeSmokeTickDamage(this.damageScale(), volokovPhase);
            this.ctx.hurtPlayer(tickDmg, false, false);
            this.ctx.floater(px, py - 42, pick(ENEMY_COPY.smokeCough, getLocale()), "#cbd5e1");
          }
        }
      }

      if (c.elapsed >= c.duration) {
        const last = clouds.pop()!;
        if (i < clouds.length) {
          clouds[i] = last;
        }
      }
    }

    if (!insideAnySmoke && this.smokeBlindLingerT > 0) {
      this.smokeBlindLingerT = Math.max(0, this.smokeBlindLingerT - dt * (isStealth ? 2.4 : 1.0));
    }
  }

  private tickBabaYagaZones(dt: number) {
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const alive = this.ctx.isAlive();
    const isStealth = this.ctx.isStealth();
    const dashT = this.ctx.getDashT();
    const babaPhase: BabaYagaPhase = this.babaSprite?.active
      ? (this.ed(this.babaSprite).babaPhase ?? "normal")
      : "normal";

    // 1. Step Living Tree Maze trunks (emerge after root telegraph, hit-flash decay, wither expiry)
    for (let i = this.mazeTrees.length - 1; i >= 0; i--) {
      const tree = this.mazeTrees[i]!;
      tree.elapsed += dt;
      if (tree.hitFlashT > 0) {
        tree.hitFlashT = Math.max(0, tree.hitFlashT - dt);
        if (tree.hitFlashT <= 0 && tree.sprite) {
          tree.sprite.clearTint();
        }
      }
      if (!tree.emerged && tree.elapsed >= tree.emergeDelay) {
        tree.emerged = true;
        if (tree.sprite) {
          tree.sprite.setVisible(true);
          tree.sprite.setAlpha(1);
          tree.sprite.setDepth(tree.y);
        }
        this.ctx.sparks?.(tree.x, tree.y - 6, 5, [0x4ade80, 0x22c55e, 0xe2e8f0], 35, 110);
      } else if (tree.emerged && tree.sprite) {
        // Fade gently during final 1.2s before withering back into the birchwood
        const rem = tree.maxLife - tree.elapsed;
        tree.sprite.setAlpha(rem < 1.2 ? Math.max(0.2, rem / 1.2) : 1);
      }
      if (tree.elapsed >= tree.maxLife) {
        this.destroyMazeTreeAtIndex(i, false);
      }
    }

    // 2. Step Stove-Chimney Ember Barrage zones (Stage 2 Izbushka MK-Z)
    for (let i = this.chimneyZones.length - 1; i >= 0; i--) {
      const z = this.chimneyZones[i]!;
      z.elapsed += dt;
      if (z.elapsed >= z.duration) {
        this.ctx.explode(z.x, z.y, 1.15, "artillery");
        synth.explodeSound("artillery", 0.95);
        this.ctx.shakeCam(150, 0.011);
        this.ctx.sparks?.(z.x, z.y, 10, [0xff5400, 0xfacc15, 0x4ade80, 0xffffff], 60, 210);
        this.ctx.onIgniteFlame?.(z.x, z.y);
        if (alive && !isStealth && dashT <= 0) {
          const dist = Math.hypot(px - z.x, py - z.y);
          if (dist <= z.radius) {
            const dmg = computeChimneyEmberDamage(dist, z.radius, this.damageScale(), babaPhase);
            if (dmg > 0) {
              this.ctx.hurtPlayer(dmg, false, true);
              this.ctx.floater(px, py - 44, pick(ENEMY_COPY.cauldronEmber, getLocale()), "#ff5400");
            }
          }
        }
        const last = this.chimneyZones.pop()!;
        if (i < this.chimneyZones.length) {
          this.chimneyZones[i] = last;
        }
      }
    }

    // 3. Step Chicken-Leg Talon Stomp shockwave zones (Stage 2 Izbushka MK-Z)
    for (let i = this.stompZones.length - 1; i >= 0; i--) {
      const z = this.stompZones[i]!;
      z.elapsed += dt;
      if (z.elapsed >= z.duration) {
        synth.hutStomp();
        this.ctx.shockwave?.(z.x, z.y, 3.0, "ring_fire");
        this.ctx.shakeCam(320, 0.022);
        this.ctx.sparks?.(z.x, z.y, 16, [0xfacc15, 0xff2e42, 0x4ade80, 0xffffff], 80, 260);
        if (alive && !isStealth && dashT <= 0) {
          const dist = Math.hypot(px - z.x, py - z.y);
          const dmg = computeChickenStompDamage(dist, this.damageScale(), babaPhase);
          if (dmg > 0) {
            this.ctx.hurtPlayer(dmg, false, true);
            this.ctx.floater(px, py - 46, "[STOMP] CHICKEN-LEG SLAM!", "#ff2e42");
          }
        }
        const last = this.stompZones.pop()!;
        if (i < this.stompZones.length) {
          this.stompZones[i] = last;
        }
      }
    }
  }

  private spawnFormationSquad(
    rushKind: Parameters<typeof getSquadFormationShape>[0],
    units: readonly { kind: Kind; count: number }[],
    cap: number,
  ) {
    let total = 0;
    for (let i = 0; i < units.length; i++) {
      total += units[i]!.count;
    }
    const cam = this.ctx.cam;
    const baseDist = (Math.max(cam.width, cam.height) * 0.58) / cam.zoom;
    const spawnAngle = Math.random() * Math.PI * 2;
    const centerX = this.ctx.player.x + Math.cos(spawnAngle) * baseDist;
    const centerY = this.ctx.player.y + Math.sin(spawnAngle) * baseDist;
    const approachAngle = spawnAngle + Math.PI;
    const shape = getSquadFormationShape(rushKind);

    let slot = 0;
    for (let i = 0; i < units.length; i++) {
      const entry = units[i]!;
      for (let c = 0; c < entry.count && this._activeCount < cap; c++) {
        const off = computeSquadFormationOffset(shape, slot, total, approachAngle, 44);
        const x = clamp(centerX + off.dx, 120, 3480);
        const y = clamp(centerY + off.dy, 120, 3480);
        this.birth(entry.kind, x, y);
        slot++;
      }
    }
  }

  private tickCampaignBossHazards(dt: number) {
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const alive = this.ctx.isAlive();
    const isStealth = this.ctx.isStealth();
    const dashT = this.ctx.getDashT();

    // 1. M1 Maj. Gen. Blyatov Red-Tape Mortar Grid zones
    for (let i = this.redTapeZones.length - 1; i >= 0; i--) {
      const z = this.redTapeZones[i]!;
      z.elapsed += dt;
      if (z.elapsed >= z.duration) {
        this.ctx.explode(z.x, z.y, 1.15, "artillery");
        synth.explodeSound("artillery", 0.95);
        this.ctx.shakeCam(150, 0.011);
        if (alive && !isStealth && dashT <= 0 && Math.hypot(px - z.x, py - z.y) <= z.radius) {
          this.ctx.hurtPlayer(Math.round(14 * this.damageScale()), false, true);
          this.ctx.floater(px, py - 42, pick(ENEMY_COPY.redTapeMortar, getLocale()), "#ff4d4d");
        }
        this.redTapeZones.splice(i, 1);
      }
    }

    // 2. M2 Inflatable S-400 #3 Rubber Pop-Mines
    for (let i = this.s400PopMines.length - 1; i >= 0; i--) {
      const m = this.s400PopMines[i]!;
      m.elapsed += dt;
      if (m.elapsed >= m.duration) {
        synth.pop();
        this.ctx.explode(m.x, m.y, 1.05, "shrapnel");
        this.ctx.shockwave?.(m.x, m.y, 1.6, "ring_fire");
        if (alive && !isStealth && dashT <= 0 && Math.hypot(px - m.x, py - m.y) <= m.radius) {
          this.ctx.hurtPlayer(Math.round(13 * this.damageScale()), false, true);
          this.ctx.floater(px, py - 42, pick(ENEMY_COPY.rubberPopMine, getLocale()), "#ff9e00");
        }
        this.s400PopMines.splice(i, 1);
      }
    }

    // 3. M3 Phase 2 Rostov Mutiny Mortar Barrage zones
    for (let i = this.prigozhinMortarZones.length - 1; i >= 0; i--) {
      const z = this.prigozhinMortarZones[i]!;
      z.elapsed += dt;
      if (z.elapsed >= z.duration) {
        this.ctx.explode(z.x, z.y, 1.25, "artillery");
        synth.explodeSound("artillery", 1.1);
        this.ctx.shakeCam(170, 0.013);
        if (alive && !isStealth && dashT <= 0 && Math.hypot(px - z.x, py - z.y) <= z.radius) {
          this.ctx.hurtPlayer(Math.round(16 * this.damageScale()), false, true);
          this.ctx.floater(px, py - 44, pick(ENEMY_COPY.mutinyMortar, getLocale()), "#ff0054");
        }
        this.prigozhinMortarZones.splice(i, 1);
      }
    }
  }

  tickEnemies(dt: number) {
    this.tickCampaignBossHazards(dt);
    this.tickMiniNukes(dt);
    this.tickKatyushaAndSmoke(dt);
    this.tickBabaYagaZones(dt);
    this.tickCatherineZones(dt);
    this.tickKadyrovHazards(dt);
    this.tickVladimirHazards(dt);
    this.tickSeagalHazards(dt);
    const lure = this.ctx.decoy.active;
    const isStealth = this.ctx.isStealth();
    const timeSurvived = this.ctx.getTimeSurvived();
    resetCrowdAttackTokenCounts(this.tokenPool, Math.max(1, Math.floor(timeSurvived / 30) + 1));
    const active = this.activeEnemies;
    const count = active.length;
    if (count === 0) return;

    // Copy active refs into pre-allocated scratch buffer so births/deaths inside the loop
    // (e.g., Prigozhin summons or slot recycling) can never cause undefined element reads.
    const snap = this.tickSnapshot;
    snap.length = count;
    this.activeGenerals.length = 0;
    for (let i = 0; i < count; i++) {
      const s = active[i]!;
      snap[i] = s;
      if (s.active) {
        const ge = this.ed(s);
        if (
          ge.kind === "general" &&
          (ge.generalAuraSuppressedT ?? 0) <= 0 &&
          (ge.generalStaggerT ?? 0) <= 0
        ) {
          this.activeGenerals.push(s);
        }
      }
    }

    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const decoyX = this.ctx.decoy.x;
    const decoyY = this.ctx.decoy.y;

    for (let i = 0; i < count; i++) {
      const s = snap[i];
      if (!s || !s.active) continue;

      const e = this.ed(s);
      const chasesLoot = lure && canEnemyChaseLoot(e.kind);
      const tx = chasesLoot ? decoyX : px;
      const ty = chasesLoot ? decoyY : py;

      // Distance to target
      const dx = tx - s.x;
      const dy = ty - s.y;
      const distSq = dx * dx + dy * dy;

      // Off-screen repositioning & wrapping:
      // If a regular enemy wandered more than 1150px away from the player,
      // teleport it to the perimeter of the screen so it rejoins the battle!
      const pDistSq = (s.x - px) * (s.x - px) + (s.y - py) * (s.y - py);
      if (
        pDistSq > 1150 * 1150 &&
        e.kind !== "boss" &&
        e.kind !== "prigozhin" &&
        e.kind !== "mech" &&
        e.kind !== "volokov" &&
        e.kind !== "babayaga" &&
        e.kind !== "catherine" &&
        e.kind !== "kadyrov"
      ) {
        const reAng = Math.random() * Math.PI * 2;
        const reDist = e.missionTarget ? 460 + Math.random() * 60 : 560 + Math.random() * 120;
        const { x: newX, y: newY } = computeSafeBossSpawnPoint(
          px,
          py,
          reDist,
          reAng,
          3600,
          140,
          e.missionTarget ? 290 : 180,
        );
        s.setPosition(newX, newY);
        const b = s.body as Phaser.Physics.Arcade.Body | null;
        b?.reset(newX, newY);
        continue;
      }

      if ((e.entranceGraceT ?? 0) > 0) {
        e.entranceGraceT = Math.max(0, e.entranceGraceT! - dt);
        s.setAlpha(e.entranceGraceT > 0 ? (Math.sin(timeSurvived * 22) > 0 ? 0.92 : 0.58) : 1);
      } else if ((e.phaseGateInvulnT ?? 0) > 0) {
        e.phaseGateInvulnT = Math.max(0, e.phaseGateInvulnT! - dt);
        s.setAlpha(e.phaseGateInvulnT > 0 ? (Math.sin(timeSurvived * 26) > 0 ? 0.95 : 0.65) : 1);
      } else if (s.alpha < 1 && e.kind !== "ninja") {
        s.setAlpha(1);
      }
      if ((e.rollingDmg1s ?? 0) > 0) {
        const capPerSec = getBossDpsCapPerSec({
          maxHp: e.max,
          isMultiTarget: isMultiTargetBossKind(e.kind),
          isCounterplayStaggered: false,
        });
        e.rollingDmg1s = Math.max(0, e.rollingDmg1s! - capPerSec * dt);
      }

      if (e.kind === "general") {
        if ((e.rallyFxCd ?? 0) > 0) e.rallyFxCd = Math.max(0, e.rallyFxCd! - dt);
        if ((e.rallyPulseT ?? 0) > 0) e.rallyPulseT = Math.max(0, e.rallyPulseT! - dt);
      }

      const speedScale = computeEnemySpeedScale(timeSurvived);
      let vx = 0;
      let vy = 0;
      const bonus = (chasesLoot ? (e.kind === "conscript" ? 1.5 : 1.35) : 1) * speedScale;
      let isPanicked = e.panicT !== undefined && e.panicT > 0;
      if (isPanicked) {
        const rallyGen = findRallyingGeneral(e.kind, e.panicT!, s.x, s.y, this.activeGenerals);
        if (rallyGen) {
          this.rallyPanickedEnemy(s, e, rallyGen, tx, ty);
          isPanicked = false;
        }
      }

      if (isPanicked) {
        e.panicT = Math.max(0, e.panicT! - dt);
        if (e.panicStampedeCd !== undefined && e.panicStampedeCd > 0) {
          e.panicStampedeCd = Math.max(0, e.panicStampedeCd - dt);
        }
        // Flee away from the panic origin (blending away from Pavel if he closes within 250px)
        const srcX = pDistSq < 250 * 250 ? px : (e.panicSourceX ?? px);
        const srcY = pDistSq < 250 * 250 ? py : (e.panicSourceY ?? py);
        const fdx = s.x - srcX;
        const fdy = s.y - srcY;
        const isLightVeh = e.kind === "cart" || e.kind === "scooter" || e.kind === "bear";
        const panicWeave =
          Math.sin(timeSurvived * (isLightVeh ? 15 : 11) + e.id * 1.7) * (isLightVeh ? 0.44 : 0.24);
        const fleeAng = (fdx === 0 && fdy === 0 ? e.aim : Math.atan2(fdy, fdx)) + panicWeave;
        const fleePace = (isLightVeh ? 1.25 : 1.32) * speedScale;
        vx = Math.cos(fleeAng) * e.speed * fleePace;
        vy = Math.sin(fleeAng) * e.speed * fleePace;
        e.aim = fleeAng;
        e.face = vx < 0 ? -1 : 1;

        // Bowling-pin stampede: panicked units crash into non-panicked enemies in their flee path!
        if ((e.panicStampedeCd ?? 0) <= 0) {
          const hitR = isLightVeh ? 46 : 36;
          const hitRSq = hitR * hitR;
          let victim: Phaser.Physics.Arcade.Sprite | null = null;
          for (let j = 0; j < count; j++) {
            const cand = snap[j];
            if (!cand || cand === s || !cand.active) continue;
            const ce = this.ed(cand);
            if (
              (ce.panicT ?? 0) > 0 ||
              ce.kind === "boss" ||
              ce.kind === "prigozhin" ||
              ce.kind === "mech" ||
              ce.kind === "volokov" ||
              ce.kind === "babayaga"
            )
              continue;
            const cdx = cand.x - s.x;
            const cdy = cand.y - s.y;
            if (cdx * cdx + cdy * cdy <= hitRSq) {
              // Ensure victim lies roughly ahead of the fleeing unit
              if (cdx * vx + cdy * vy >= -10) {
                victim = cand;
                break;
              }
            }
          }
          if (victim) {
            e.panicStampedeCd = 0.45;
            const ve = this.ed(victim);
            const impact = computeStampedeImpact(e.kind, ve.kind, this.pressure());
            if (impact.contagiousPanicSec > 0) {
              this.inflictPanic(victim, srcX, srcY, impact.contagiousPanicSec, 0.2);
              this.ctx.floater(
                victim.x,
                victim.y - 30,
                e.kind === "bear" ? "BEAR STAMPEDE!" : "CART STAMPEDE!",
                "#ffd60a",
              );
            } else {
              this.ctx.floater(
                victim.x,
                victim.y - 26,
                pick(ENEMY_COPY.stampede, getLocale()),
                "#ff9e00",
              );
            }
            this.damageEnemy(
              victim,
              impact.damage,
              Math.cos(fleeAng) * impact.knockback,
              Math.sin(fleeAng) * impact.knockback,
            );
          }
        }
      } else if (e.kind === "prigozhin") {
        // ============================================================================
        // BIG ZOMBIE PRIGOZHIN CLONE 2-PHASE AI & "SHOI-GUUU! HAMMER JAMMED!" COUNTERPLAY
        // Phase 1 (100%->55% HP): Sledgehammer Warlord | Phase 2 (<=55% HP): Rostov Mutiny Overdrive
        // ============================================================================
        const pPhase = getPrigozhinPhase(e.hp / Math.max(1, e.max));
        const prevPhase = e.prigozhinPhase ?? 1;
        e.prigozhinPhase = pPhase;
        if (pPhase === 2 && prevPhase === 1) {
          e.enraged = true;
          synth.prigozhinRoar();
          this.ctx.shockwave?.(s.x, s.y, 2.8, "ring_toxic");
          this.ctx.shakeCam(360, 0.024);
          this.ctx.floater(s.x, s.y - 84, pick(ENEMY_COPY.prigPhase2, getLocale()), "#ff0054");
          this.ctx.comic?.(
            s.x,
            s.y - 118,
            "SHOIGU! GERASIMOV! WE MARCH ON THE BUNKER!!",
            "#ff3333",
          );
          this.ctx.banner?.(
            "[PHASE 2] PRIGOZHIN MUTINY OVERDRIVE — LEAP SLAMS & MORTAR BARRAGES!",
            "#ff0054",
          );
        }

        if ((e.prigozhinStaggerCd ?? 0) > 0) {
          e.prigozhinStaggerCd = Math.max(0, (e.prigozhinStaggerCd ?? 0) - dt);
        }

        if ((e.prigozhinStaggerT ?? 0) > 0) {
          e.prigozhinStaggerT = Math.max(0, (e.prigozhinStaggerT ?? 0) - dt);
          vx = 0;
          vy = 0;
        } else {
          const desired = Math.atan2(dy, dx);
          e.aim = this.turnToward(e.aim, desired, 2.15 * dt);
          const currentSpeed =
            (pPhase === 2 ? e.speed * 1.38 : e.speed) * speedScale * (lure ? 1.25 : 1.0);
          vx = Math.cos(e.aim) * currentSpeed;
          vy = Math.sin(e.aim) * currentSpeed;
          e.face = vx < 0 ? -1 : 1;

          if (e.phraseCd !== undefined) {
            e.phraseCd -= dt;
            if (e.phraseCd <= 0) {
              e.phraseCd = 4.4 + Math.random() * 2.6;
              const q = getPrigozhinAttackQuote(
                e.prigozhinLastAttack ?? (pPhase === 2 ? "leap_slam" : "sledgehammer_slam"),
              );
              this.ctx.floater(s.x, s.y - 80, `"${q}"`, pPhase === 2 ? "#ff1a1a" : "#39ff14");
            }
          }

          if (e.prigozhinActiveAttack === "sledgehammer_slam" && e.slamWindup !== undefined) {
            e.slamWindup -= dt;
            e.prigozhinWindup = e.slamWindup;
            vx *= 0.24;
            vy *= 0.24;
            if (e.slamWindup <= 0) {
              const sx = e.slamTargetX ?? s.x;
              const sy = e.slamTargetY ?? s.y;
              delete e.slamWindup;
              delete e.prigozhinWindup;
              delete e.slamTargetX;
              delete e.slamTargetY;
              e.prigozhinActiveAttack = null;
              // Signature Counterplay: If Washing Machine Decoy is inside the slam ring, jam his sledgehammer!
              if (
                this.ctx.decoy.active &&
                Math.hypot(decoyX - sx, decoyY - sy) <= 175 &&
                canTriggerPrigozhinHammerJam(
                  "sledgehammer_slam",
                  (e.prigozhinStaggerT ?? 0) > 0,
                  (e.prigozhinStaggerCd ?? 0) > 0,
                )
              ) {
                this.triggerPrigozhinStagger(true);
              } else {
                synth.explodeSound("finale", 1.9);
                this.ctx.shakeCam(290, 0.019);
                this.ctx.floater(
                  sx,
                  sy - 58,
                  pick(ENEMY_COPY.prigSledgeSlam, getLocale()),
                  "#ff3333",
                );
                this.ctx.explode(sx, sy, 1.95, "finale");
                this.ctx.shockwave?.(sx, sy, 2.8, "ring_toxic");
                const pdx = px - sx;
                const pdy = py - sy;
                if (pdx * pdx + pdy * pdy <= 175 * 175) {
                  this.ctx.hurtPlayer(26 * this.damageScale(), false, true);
                }
              }
            }
          } else if (e.prigozhinActiveAttack === "leap_slam" && e.prigozhinWindup !== undefined) {
            e.prigozhinWindup -= dt;
            const lx = e.prigozhinLeapTargetX ?? tx;
            const ly = e.prigozhinLeapTargetY ?? ty;
            const lAng = Math.atan2(ly - s.y, lx - s.x);
            vx = Math.cos(lAng) * e.speed * 2.25 * speedScale;
            vy = Math.sin(lAng) * e.speed * 2.25 * speedScale;
            e.face = vx < 0 ? -1 : 1;
            if (e.prigozhinWindup <= 0) {
              delete e.prigozhinWindup;
              delete e.prigozhinLeapTargetX;
              delete e.prigozhinLeapTargetY;
              e.prigozhinActiveAttack = null;
              if (
                this.ctx.decoy.active &&
                Math.hypot(decoyX - s.x, decoyY - s.y) <= 185 &&
                canTriggerPrigozhinHammerJam(
                  "leap_slam",
                  (e.prigozhinStaggerT ?? 0) > 0,
                  (e.prigozhinStaggerCd ?? 0) > 0,
                )
              ) {
                this.triggerPrigozhinStagger(true);
              } else {
                synth.explodeSound("finale", 2.0);
                this.ctx.shakeCam(320, 0.022);
                this.ctx.floater(
                  s.x,
                  s.y - 68,
                  pick(ENEMY_COPY.prigLeapSlam, getLocale()),
                  "#ff0054",
                );
                this.ctx.explode(s.x, s.y, 2.05, "finale");
                this.ctx.shockwave?.(s.x, s.y, 3.0, "ring_toxic");
                if (Math.hypot(px - s.x, py - s.y) <= 180) {
                  this.ctx.hurtPlayer(28 * this.damageScale(), false, true);
                }
              }
            }
          } else if (
            e.prigozhinActiveAttack === "ammo_crate_volley" &&
            e.prigozhinWindup !== undefined
          ) {
            e.prigozhinWindup -= dt;
            vx *= 0.45;
            vy *= 0.45;
            if (e.prigozhinWindup <= 0) {
              delete e.prigozhinWindup;
              e.prigozhinActiveAttack = null;
              const ang = Math.atan2(ty - s.y, tx - s.x);
              const countCrates = pPhase === 2 ? 2 : 1;
              for (let c = -countCrates; c <= countCrates; c++) {
                const spread = ang + c * 0.22;
                const crate = this.ctx.shoot(
                  s.x,
                  s.y,
                  spread,
                  220,
                  17 * this.damageScale(),
                  1,
                  false,
                  "ammocrate",
                  2.2,
                  72,
                  false,
                );
                crate?.setTint(pPhase === 2 ? 0xff4422 : 0x88ff66);
              }
              if (this.prigozhinCrates.length < 6) {
                this.prigozhinCrates.push({
                  id: this.campaignZoneId++,
                  x: clamp(s.x + Math.cos(ang) * 95, 140, 3460),
                  y: clamp(s.y + Math.sin(ang) * 95, 140, 3460),
                  radius: 26,
                  hp: Math.round(45 * this.pressure()),
                });
              }
            }
          } else if (
            e.prigozhinActiveAttack === "wagner_shock_summon" &&
            e.prigozhinWindup !== undefined
          ) {
            e.prigozhinWindup -= dt;
            if (e.prigozhinWindup <= 0) {
              delete e.prigozhinWindup;
              e.prigozhinActiveAttack = null;
              for (let k = 0; k < 2; k++) {
                const sang = Math.random() * Math.PI * 2;
                this.birth(
                  "kamikaze",
                  clamp(s.x + Math.cos(sang) * 84, 140, 3460),
                  clamp(s.y + Math.sin(sang) * 84, 140, 3460),
                );
              }
              this.birth("dog", clamp(s.x, 140, 3460), clamp(s.y + 68, 140, 3460));
              this.birth("riot", clamp(s.x + 60, 140, 3460), clamp(s.y, 140, 3460));
            }
          } else if (
            e.prigozhinActiveAttack === "mutiny_mortar_barrage" &&
            e.prigozhinWindup !== undefined
          ) {
            e.prigozhinWindup -= dt;
            if (e.prigozhinWindup <= 0) {
              delete e.prigozhinWindup;
              e.prigozhinActiveAttack = null;
            }
          } else {
            e.prigozhinAttackCd = (e.prigozhinAttackCd ?? 1.5) - dt;
            if (e.prigozhinAttackCd <= 0) {
              const nextAtk = selectNextPrigozhinAttack(
                e.prigozhinAttackIdx ?? 0,
                e.prigozhinLastAttack ?? null,
                pPhase,
                Math.sqrt(distSq),
              );
              this.beginPrigozhinAttack(s, e, nextAtk, tx, ty);
            }
          }
        }
      } else if (e.kind === "mech") {
        // COLOSSAL PUTIN BATTLE ROBOT MECH AI:
        // 5-attack boss arsenal: Tactical Mini-Nukes (small atomic explosions + fallout),
        // 20m Kremlin Table Stomp, SARMAT Shoulder Rockets, Rotary Vulcan Laser Sweep, & Red-Line Nova!
        const desired = Math.atan2(dy, dx);
        e.aim = this.turnToward(e.aim, desired, 1.65 * dt);
        const phase = resolveMechPhase(e.hp, e.max);
        const prevPhase = e.mechPhase ?? "normal";
        e.mechPhase = phase;

        if ((e.mechStaggerCd ?? 0) > 0) {
          e.mechStaggerCd = Math.max(0, (e.mechStaggerCd ?? 0) - dt);
        }

        // Phase transitions: Overdrive (<=55% HP) and Reactor Meltdown Critical (<=25% HP)
        if (prevPhase === "normal" && (phase === "overdrive" || phase === "critical")) {
          e.enraged = true;
          synth.mechRoar();
          this.ctx.shockwave?.(s.x, s.y, 2.8, "ring_fire");
          this.ctx.shakeCam(380, 0.025);
          this.ctx.floater(s.x, s.y - 126, "[!] DOUBLE #4 PANICKING! OVERDRIVE!", "#ff2e42");
          if (this.ctx.comic) {
            this.ctx.comic(s.x, s.y - 160, "SILICONE MASK SLIPPING! RED-LINE NOVA!", "#facc15");
          }
          if (!e.mechRelaySpawned) {
            e.mechRelaySpawned = true;
            const pylons = computeRelayPylonPositions(s.x, s.y, 3600);
            const pHp = Math.round(130 * this.pressure());
            for (let pi = 0; pi < pylons.length; pi++) {
              this.mechRelayPylons.push({
                id: this.campaignZoneId++,
                x: pylons[pi]!.x,
                y: pylons[pi]!.y,
                radius: RELAY_PYLON_RADIUS,
                hp: pHp,
                maxHp: pHp,
              });
            }
            this.ctx.banner?.(
              "[OVERDRIVE] 2x BUNKER SIGNAL RELAY PYLONS DEPLOYED — SMASH WITH AMBUSH TO JAM WI-FI!",
              "#00f5d4",
            );
          }
        }
        if (prevPhase !== "critical" && phase === "critical") {
          e.enraged = true;
          synth.nukeAlarm();
          this.ctx.shockwave?.(s.x, s.y, 3.2, "ring_nuke");
          this.ctx.shakeCam(420, 0.028);
          this.ctx.floater(s.x, s.y - 128, "[NUKE] DOUBLE #4 REACTOR MELTDOWN!", "#bef264");
          if (this.ctx.comic) {
            this.ctx.comic(s.x, s.y - 162, "BUNKER PHONE DISCONNECTED! 5x MINI-NUKES!", "#ff2e42");
          }
        }

        if ((e.mechStaggerT ?? 0) > 0) {
          e.mechStaggerT = Math.max(0, (e.mechStaggerT ?? 0) - dt);
          if (e.mechStaggerT <= 0) {
            e.mechStaggerKind = "none";
          }
          vx = 0;
          vy = 0;
        } else {
          const speedMult = phase === "critical" ? 1.42 : phase === "overdrive" ? 1.26 : 1.0;
          const currentSpeed = e.speed * speedMult * speedScale * (lure ? 1.15 : 1.0);
          vx = Math.cos(e.aim) * currentSpeed;
          vy = Math.sin(e.aim) * currentSpeed;
          e.face = vx < 0 ? -1 : 1;

          if (phase !== "normal" && Math.random() < (phase === "critical" ? 0.28 : 0.16)) {
            this.ctx.sparks?.(
              s.x + (Math.random() - 0.5) * 68,
              s.y - 18 + (Math.random() - 0.5) * 44,
              2,
              phase === "critical"
                ? [0x84cc16, 0xbef264, 0xff2e42]
                : [0xff9e00, 0xff2e42, 0xfacc15],
            );
          }

          if (e.phraseCd !== undefined) {
            e.phraseCd -= dt;
            if (e.phraseCd <= 0) {
              e.phraseCd = 4.6 + Math.random() * 2.4;
              const q = getMechIdleTaunt(
                e.id + (e.mechAttackIdx ?? 0) + Math.floor(this.ctx.getTimeSurvived()),
              );
              this.ctx.floater(
                s.x,
                s.y - 120,
                `"${q}"`,
                phase === "critical" ? "#bef264" : phase === "overdrive" ? "#ff2e42" : "#facc15",
              );
            }
          }

          // Resolve active attack or schedule next attack from deterministic rotation
          if (e.mechActiveAttack === "mini_nuke" && e.nukeWindup !== undefined) {
            e.nukeWindup -= dt;
            vx *= 0.34;
            vy *= 0.34;
            if (Math.random() < 0.35) {
              this.ctx.sparks?.(
                s.x - e.face * 58,
                s.y + 4,
                2,
                [0x84cc16, 0xfacc15, 0xef4444],
                40,
                130,
              );
            }
            if (e.nukeWindup <= 0) {
              delete e.nukeWindup;
              delete e.nukeWindupMax;
              e.mechActiveAttack = null;
              const pBody = this.ctx.player.body as Phaser.Physics.Arcade.Body | null;
              const pvx = pBody?.velocity.x ?? 0;
              const pvy = pBody?.velocity.y ?? 0;
              const newZones = computeMiniNukeTargets(
                tx,
                ty,
                pvx,
                pvy,
                s.x,
                s.y,
                phase,
                (e.mechAttackIdx ?? 0) * 17 + e.id,
              );
              for (let zi = 0; zi < newZones.length; zi++) {
                this.miniNukes.push(newZones[zi]!);
              }
              this.ctx.puff?.(s.x - 42, s.y - 60, "smoke", 0.55, s.y + 4);
              this.ctx.shakeCam(160, 0.01);
              this.ctx.floater(
                s.x,
                s.y - 104,
                `[NUKE] ${newZones.length}x MINI-NUKES INBOUND!`,
                "#bef264",
              );
            }
          } else if (e.mechActiveAttack === "table_slam" && e.tableSlamWindup !== undefined) {
            e.tableSlamWindup -= dt;
            vx *= 0.22;
            vy *= 0.22;
            e.tableSlamX = s.x;
            e.tableSlamY = s.y + 30;
            if (e.tableSlamWindup <= 0) {
              const sx = e.tableSlamX ?? s.x;
              const sy = e.tableSlamY ?? s.y + 30;
              delete e.tableSlamWindup;
              delete e.tableSlamWindupMax;
              delete e.tableSlamX;
              delete e.tableSlamY;
              e.mechActiveAttack = null;
              if (
                canTriggerMechTableTrip(
                  "table_slam",
                  (e.mechStaggerT ?? 0) > 0,
                  (e.mechStaggerCd ?? 0) > 0,
                  this.ctx.decoy.active,
                  Math.hypot(decoyX - sx, decoyY - sy),
                )
              ) {
                this.triggerMechStagger("table_decoy_trip");
              } else {
                synth.mechStomp();
                this.ctx.explode(sx, sy, 1.9, "artillery");
                this.ctx.shockwave?.(sx, sy, 3.0, "ring_fire");
                this.ctx.shockwave?.(sx, sy, 3.8, "ring_dust");
                this.ctx.shakeCam(320, 0.024);
                this.ctx.sparks?.(sx, sy, 18, [0xfacc15, 0xff5400, 0xd4a373], 120, 320);
                const pDist = Math.hypot(px - sx, py - sy);
                if (
                  this.ctx.isAlive() &&
                  !isStealth &&
                  this.ctx.getDashT() <= 0 &&
                  pDist <= TABLE_SLAM_OUTER_RADIUS
                ) {
                  const dmg = (pDist <= TABLE_SLAM_INNER_RADIUS ? 26 : 15) * this.damageScale();
                  this.ctx.hurtPlayer(Math.round(dmg), false, true);
                  this.ctx.floater(
                    px,
                    py - 46,
                    pick(ENEMY_COPY.mechTableShockwave, getLocale()),
                    "#facc15",
                  );
                }
              }
            }
          } else if (e.mechActiveAttack === "rocket_salvo" && e.rocketWindup !== undefined) {
            e.rocketWindup -= dt;
            vx *= 0.35;
            vy *= 0.35;
            if (e.rocketWindup <= 0) {
              const rxTarget = e.rocketTargetX ?? tx;
              const ryTarget = e.rocketTargetY ?? ty;
              delete e.rocketWindup;
              delete e.rocketTargetX;
              delete e.rocketTargetY;
              e.mechActiveAttack = null;
              const baseAng = Math.atan2(ryTarget - (s.y - 54), rxTarget - s.x);
              const countRockets = phase === "critical" ? 10 : phase === "overdrive" ? 8 : 6;
              const half = (countRockets - 1) / 2;
              const rocketDmg = 17 * this.damageScale();
              for (let rIdx = 0; rIdx < countRockets; rIdx++) {
                const offset = (rIdx - half) * 0.16;
                const isHoming = Math.abs(rIdx - half) <= 0.6;
                const podX = s.x + (rIdx % 2 === 0 ? -44 : 44);
                const podY = s.y - 54;
                const rProj = this.ctx.shoot(
                  podX,
                  podY,
                  baseAng + offset,
                  isHoming ? 245 : 280,
                  rocketDmg,
                  1,
                  isHoming,
                  "rocket",
                  2.9,
                  50,
                  false,
                );
                rProj?.setTint(isHoming ? 0xff2e42 : 0xff7700);
              }
              synth.explodeSound("shrapnel", 1.3);
              this.ctx.shakeCam(190, 0.012);
              this.ctx.floater(
                s.x,
                s.y - 98,
                pick(ENEMY_COPY.mechSarmatBarrage, getLocale()),
                "#ff4d4d",
              );
            }
          } else if (e.mechActiveAttack === "vulcan_sweep") {
            const muzzleX = s.x + e.face * 68;
            const muzzleY = s.y - 6;
            if (e.vulcanWindup !== undefined && e.vulcanWindup > 0) {
              e.vulcanWindup -= dt;
              vx *= 0.48;
              vy *= 0.48;
              const liveAng = Math.atan2(ty - muzzleY, tx - muzzleX);
              e.vulcanAim = this.turnToward(e.vulcanAim ?? liveAng, liveAng, 2.3 * dt);
              if (e.vulcanWindup <= 0) {
                delete e.vulcanWindup;
                e.vulcanBurstLeft = phase === "critical" ? 18 : phase === "overdrive" ? 14 : 10;
                e.vulcanShotCd = 0;
              }
            } else if (e.vulcanBurstLeft !== undefined && e.vulcanBurstLeft > 0) {
              vx *= 0.54;
              vy *= 0.54;
              e.vulcanShotCd = (e.vulcanShotCd ?? 0) - dt;
              if (e.vulcanShotCd <= 0) {
                e.vulcanShotCd =
                  phase === "critical" ? 0.055 : phase === "overdrive" ? 0.068 : 0.082;
                const liveAng = Math.atan2(ty - muzzleY, tx - muzzleX);
                const aimBase = this.turnToward(e.vulcanAim ?? liveAng, liveAng, 0.14);
                e.vulcanAim = aimBase;
                const sweep = Math.sin(e.vulcanBurstLeft * 0.85) * 0.15;
                const shot = this.ctx.shoot(
                  muzzleX,
                  muzzleY,
                  aimBase + sweep,
                  385,
                  10.5 * this.damageScale(),
                  1,
                  false,
                  "bullet",
                  2.1,
                  0,
                  false,
                );
                shot?.setTint(0xff9e00);
                synth.vulcanBurst();
                e.vulcanBurstLeft -= 1;
                if (e.vulcanBurstLeft <= 0) {
                  delete e.vulcanBurstLeft;
                  delete e.tractorTugT;
                  delete e.roleStunT;
                  e.mechActiveAttack = null;
                }
              }
            } else {
              e.mechActiveAttack = null;
            }
          } else if (e.mechActiveAttack === "redline_nova" && e.novaWindup !== undefined) {
            e.novaWindup -= dt;
            vx *= 0.28;
            vy *= 0.28;
            if (Math.random() < 0.4) {
              this.ctx.sparks?.(s.x, s.y - 2, 2, [0x84cc16, 0xff2e42, 0xfacc15], 70, 170);
            }
            if (e.novaWindup <= 0) {
              delete e.novaWindup;
              delete e.novaWindupMax;
              e.mechActiveAttack = null;
              const angles = computeRedlineNovaAngles(phase, e.mechAttackIdx ?? 0);
              const novaDmg = 15 * this.damageScale();
              for (let ai = 0; ai < angles.length; ai++) {
                const ang = angles[ai]!;
                const proj = this.ctx.shoot(
                  s.x + Math.cos(ang) * 28,
                  s.y - 2 + Math.sin(ang) * 28,
                  ang,
                  255,
                  novaDmg,
                  1,
                  false,
                  "rocket",
                  2.8,
                  38,
                  false,
                );
                proj?.setTint(ai % 2 === 0 ? 0x84cc16 : 0xff2e42);
              }
              synth.explodeSound("shrapnel", 1.4);
              this.ctx.shockwave?.(s.x, s.y - 2, 3.0, "ring_nuke");
              this.ctx.shakeCam(260, 0.018);
              this.ctx.floater(
                s.x,
                s.y - 108,
                pick(ENEMY_COPY.mechRedlineNova, getLocale()),
                "#ff2e42",
              );
            }
          } else {
            // Cooldown between attacks (accelerated by active Bunker Signal Relay Pylons)
            const relayBoost = 1 + this.mechRelayPylons.length * 0.125;
            e.mechAttackCd = (e.mechAttackCd ?? 1.5) - dt * relayBoost;
            if (e.mechAttackCd <= 0) {
              const distToTarget = Math.sqrt(distSq);
              const nextAttack = selectNextMechAttack(
                e.mechAttackIdx ?? 0,
                e.mechLastAttack ?? null,
                phase,
                distToTarget,
              );
              this.beginMechAttack(s, e, nextAttack, tx, ty);
            }
          }
        }

        // Escort Reinforcements: Cossack Bear Rider + Kamikaze + OMON Riot Trooper
        if (e.summonCd !== undefined) {
          e.summonCd -= dt;
          if (e.summonCd <= 0) {
            e.summonCd = phase === "critical" ? 8.5 : phase === "overdrive" ? 10.0 : 12.0;
            this.ctx.floater(
              s.x,
              s.y - 96,
              pick(ENEMY_COPY.mechKremlinGuard, getLocale()),
              "#00f5d4",
            );
            const sAng = Math.random() * Math.PI * 2;
            this.birth(
              "bear",
              clamp(s.x + Math.cos(sAng) * 135, 140, 3460),
              clamp(s.y + Math.sin(sAng) * 135, 140, 3460),
            );
            this.birth(
              "kamikaze",
              clamp(s.x + Math.cos(sAng + 2.1) * 130, 140, 3460),
              clamp(s.y + Math.sin(sAng + 2.1) * 130, 140, 3460),
            );
            this.birth(
              "riot",
              clamp(s.x + Math.cos(sAng + 4.2) * 130, 140, 3460),
              clamp(s.y + Math.sin(sAng + 4.2) * 130, 140, 3460),
            );
          }
        }
      } else if (e.kind === "volokov") {
        // ============================================================================
        // GENERAL VOLOKOV & KATYUSHA BM-13 ("Ну, погоди!" / "Jen počkej, zajíci!") AI
        // Stage 1 (100%->35% HP): 6x6 Katyusha Truck | Stage 2 (35%->0% HP): Dismounted Wolf
        // ============================================================================
        const phase = resolveVolokovPhase(e.hp, e.max);
        const stage = resolveVolokovStage(e.hp, e.max);
        const prevPhase = e.volokovPhase ?? "normal";
        const prevStage = e.volokovStage ?? "truck";
        e.volokovPhase = phase;
        e.volokovStage = stage;
        e.enraged = phase !== "normal";

        if ((e.volokovStaggerCd ?? 0) > 0) {
          e.volokovStaggerCd = Math.max(0, (e.volokovStaggerCd ?? 0) - dt);
        }

        if (stage === "dismounted" && prevStage === "truck") {
          // Stage 1 -> Stage 2 cartoon Katyusha truck wreck explosion & dismount!
          this.volokovWreck = {
            x: s.x,
            y: s.y,
            face: e.face < 0 ? -1 : 1,
            elapsed: 0,
            duration: VOLOKOV_WRECK_DURATION_SEC,
          };
          this.ctx.explode(s.x, s.y, 2.2, "ambush");
          this.ctx.shockwave?.(s.x, s.y, 3.0, "ring_fire");
          this.ctx.sparks?.(s.x, s.y - 16, 26, [0xff5400, 0xfacc15, 0xef4444, 0xffffff], 90, 300);
          this.ctx.spawnGem(s.x, s.y, 0, true);
          synth.wolfGrowl();
          synth.explodeSound("shrapnel", 1.45);
          this.ctx.shakeCam(480, 0.03);
          this.ctx.dress(
            s,
            e.face < 0 ? "volokov_foot_l_0" : "volokov_foot_r_0",
            VOLOKOV_DISMOUNT_DISPLAY_HEIGHT,
            VOLOKOV_DISMOUNT_HITBOX_RATIO,
          );
          s.setTint(0xff5533);
          e.volokovActiveAttack = null;
          delete e.volokovWindup;
          delete e.volokovWindupMax;
          delete e.volokovDashLeft;
          delete e.volokovDashShotCd;
          delete e.volokovDashVx;
          delete e.volokovDashVy;
          delete e.volokovDashAng;
          delete e.volokovTubeAim;
          e.volokovAttackCd = 0.9;
          this.ctx.floater(s.x, s.y - 98, pick(ENEMY_COPY.volokovWrecked, getLocale()), "#ff0054");
          this.ctx.comic?.(
            s.x,
            s.y - 134,
            "MY KATYUSHA!! НУ, ПОГОДИ, ZAJÍCI — I'LL CATCH YOU ON FOOT!",
            "#ff0054",
          );
          this.ctx.banner?.(
            "[STAGE 2] KATYUSHA WRECKED! GEN. VOLOKOV DISMOUNTS FOR A FRANTIC WOLF CHASE!",
            "#ff0054",
          );
        } else if (phase !== prevPhase && phase === "overdrive") {
          s.setTint(0xff5533);
          synth.katyushaBarrage();
          synth.smokePuff();
          this.ctx.shakeCam(380, 0.025);
          this.ctx.floater(
            s.x,
            s.y - 118,
            pick(ENEMY_COPY.volokovOverdrive, getLocale()),
            "#ffd60a",
          );
          this.ctx.banner?.(
            "[!] GEN. VOLOKOV OVERDRIVE: CROSSING KATYUSHA CARPETS & THICKER SMOKE!",
            "#ffd60a",
          );
        }

        // Handle Decoy Drift Crash dizzy stagger (Volokov halts & takes +50% damage)
        if ((e.volokovStaggerT ?? 0) > 0) {
          e.volokovStaggerT = Math.max(0, (e.volokovStaggerT ?? 0) - dt);
          vx = 0;
          vy = 0;
          if (Math.random() < 0.25) {
            this.ctx.sparks?.(s.x, s.y - 54, 1, [0xfacc15, 0x00f5d4], 30, 90);
          }
        } else {
          const desired = Math.atan2(dy, dx);
          e.aim = this.turnToward(e.aim, desired, (stage === "dismounted" ? 3.2 : 2.0) * dt);
          const phaseSpdMul = stage === "dismounted" ? 1.52 : phase === "overdrive" ? 1.2 : 1.0;
          const baseMove = e.speed * phaseSpdMul * speedScale * (lure ? 1.15 : 1.0);
          vx = Math.cos(e.aim) * baseMove;
          vy = Math.sin(e.aim) * baseMove;
          e.face = vx < 0 ? -1 : 1;

          // Ambient cigarette smoke trail from Volokov's cigar/cigarette
          if (Math.random() < 0.25) {
            this.ctx.puff?.(
              s.x + e.face * (stage === "dismounted" ? 16 : 22),
              s.y - (stage === "dismounted" ? 34 : 54),
              "smoke",
              0.55,
              s.y + 4,
            );
          }

          if (e.phraseCd !== undefined) {
            e.phraseCd -= dt;
            if (e.phraseCd <= 0) {
              e.phraseCd = 5.2 + Math.random() * 2.8;
              const quote = getVolokovAttackQuote(
                e.volokovLastAttack ??
                  (stage === "dismounted" ? "wolf_pounce" : "katyusha_barrage"),
                (e.volokovAttackIdx ?? 0) + Math.floor(timeSurvived),
              );
              this.ctx.floater(s.x, s.y - (stage === "dismounted" ? 84 : 104), quote, "#ffd60a");
            }
          }

          if (e.volokovActiveAttack === "katyusha_barrage" && e.volokovWindup !== undefined) {
            e.volokovWindup -= dt;
            vx *= 0.25;
            vy *= 0.25;
            if (Math.random() < 0.45) {
              this.ctx.sparks?.(
                s.x - e.face * 22,
                s.y - 20,
                2,
                [0xff5400, 0xfacc15, 0xef4444],
                60,
                150,
              );
            }
            if (e.volokovWindup <= 0) {
              delete e.volokovWindup;
              delete e.volokovWindupMax;
              e.volokovActiveAttack = null;
              // Launch a direct multi-rail fan of screaming Katyusha rockets from the truck rack!
              const aimAng = Math.atan2(ty - (s.y - 28), tx - (s.x + e.face * 24));
              const fanAngles = computeKatyushaDirectFanAngles(
                aimAng,
                phase,
                e.volokovAttackIdx ?? 0,
              );
              const rDmg = 16 * this.damageScale();
              for (let fi = 0; fi < fanAngles.length; fi++) {
                const ang = fanAngles[fi]!;
                const isCenter = fi === Math.floor(fanAngles.length / 2);
                const proj = this.ctx.shoot(
                  s.x + e.face * 24,
                  s.y - 28,
                  ang,
                  255 + (fi % 2) * 20,
                  rDmg,
                  1,
                  isCenter,
                  "rocket",
                  2.5,
                  40,
                  false,
                );
                proj?.setTint(isCenter ? 0xff0054 : 0xff5400);
              }
              synth.explodeSound("shrapnel", 1.25);
              this.ctx.shakeCam(220, 0.016);
            }
          } else if (e.volokovActiveAttack === "blinding_smoke" && e.volokovWindup !== undefined) {
            // Pure area-denial tobacco fog wall (no sneaky rockets through the smoke)
            e.volokovWindup -= dt;
            vx *= 0.35;
            vy *= 0.35;
            if (Math.random() < 0.5) {
              this.ctx.puff?.(s.x + e.face * 26, s.y - 44, "smoke", 0.65, s.y + 6);
            }
            if (e.volokovWindup <= 0) {
              delete e.volokovWindup;
              delete e.volokovWindupMax;
              e.volokovActiveAttack = null;
            }
          } else if (
            e.volokovActiveAttack === "wolf_dash_salvo" ||
            e.volokovActiveAttack === "wolf_pounce"
          ) {
            const isPounce = e.volokovActiveAttack === "wolf_pounce";
            if (e.volokovWindup !== undefined && e.volokovWindup > 0) {
              e.volokovWindup -= dt;
              vx *= 0.16;
              vy *= 0.16;
              if (e.volokovDashAng !== undefined) {
                e.face = Math.cos(e.volokovDashAng) < 0 ? -1 : 1;
              }
              if (e.volokovWindup <= 0) {
                delete e.volokovWindup;
                delete e.volokovWindupMax;
                e.volokovDashLeft = isPounce ? 0.92 : phase === "overdrive" ? 1.2 : 1.05;
                e.volokovDashShotCd = 0.16;
                if (isPounce) {
                  synth.wolfGrowl();
                } else {
                  synth.katyushaBarrage();
                }
                this.ctx.shakeCam(180, 0.014);
              }
            } else if (e.volokovDashLeft !== undefined && e.volokovDashLeft > 0) {
              e.volokovDashLeft -= dt;
              vx = (e.volokovDashVx ?? vx) * speedScale;
              vy = (e.volokovDashVy ?? vy) * speedScale;
              e.face = vx < 0 ? -1 : 1;
              if (Math.random() < 0.45) {
                this.ctx.puff?.(s.x - e.face * 32, s.y + 22, "tire", 0.4, s.y - 2);
              }

              // Signature Counterplay: Decoy Drift Crash!
              // Slamming into Pavel's active Washing Machine Decoy auto-detonates & staggers Volokov!
              if (
                this.ctx.decoy.active &&
                canTriggerVolokovStagger(
                  e.volokovActiveAttack,
                  e.volokovStaggerT ?? 0,
                  e.volokovStaggerCd ?? 0,
                )
              ) {
                const crashR = isPounce ? 74 : 102;
                if (Math.hypot(s.x - decoyX, s.y - decoyY) <= crashR) {
                  this.triggerVolokovStagger(true);
                  this.ctx.onVolokovDecoyCrash?.(s.x, s.y, VOLOKOV_STAGGER_BATTERY_REFUND);
                  vx = 0;
                  vy = 0;
                }
              }

              if (!isPounce && (e.volokovStaggerT ?? 0) <= 0) {
                e.volokovDashShotCd = (e.volokovDashShotCd ?? 0.2) - dt;
                if (e.volokovDashShotCd <= 0) {
                  e.volokovDashShotCd = phase === "overdrive" ? 0.19 : 0.24;
                  const aimAng = Math.atan2(ty - (s.y - 26), tx - s.x);
                  const proj = this.ctx.shoot(
                    s.x + e.face * 18,
                    s.y - 26,
                    aimAng + (Math.random() - 0.5) * 0.22,
                    255,
                    15 * this.damageScale(),
                    1,
                    false,
                    "rocket",
                    2.3,
                    36,
                    false,
                  );
                  proj?.setTint(0xff2e42);
                }
              }
              if ((e.volokovDashLeft ?? 0) <= 0 && (e.volokovStaggerT ?? 0) <= 0) {
                delete e.volokovDashLeft;
                delete e.volokovDashShotCd;
                delete e.volokovDashAng;
                e.volokovActiveAttack = null;
              }
            } else {
              e.volokovActiveAttack = null;
            }
          } else if (
            e.volokovActiveAttack === "nu_pogodi_hurricane" &&
            e.volokovWindup !== undefined
          ) {
            e.volokovWindup -= dt;
            vx *= 0.25;
            vy *= 0.25;
            if (e.volokovWindup <= 0) {
              delete e.volokovWindup;
              delete e.volokovWindupMax;
              e.volokovActiveAttack = null;
              // 360-degree Katyusha hurricane!
              const countRockets = 12;
              const rDmg = 15 * this.damageScale();
              for (let ri = 0; ri < countRockets; ri++) {
                const ang = (ri / countRockets) * Math.PI * 2 + (e.volokovAttackIdx ?? 0) * 0.25;
                const proj = this.ctx.shoot(
                  s.x + Math.cos(ang) * 24,
                  s.y - 18 + Math.sin(ang) * 24,
                  ang,
                  250,
                  rDmg,
                  1,
                  false,
                  "rocket",
                  2.7,
                  38,
                  false,
                );
                proj?.setTint(ri % 2 === 0 ? 0xff2e42 : 0xfacc15);
              }
              synth.explodeSound("shrapnel", 1.35);
              this.ctx.shockwave?.(s.x, s.y - 10, 2.8, "ring_fire");
              this.ctx.shakeCam(260, 0.018);
            }
          } else if (e.volokovActiveAttack === "cigar_toss" && e.volokovWindup !== undefined) {
            e.volokovWindup -= dt;
            vx *= 0.45;
            vy *= 0.45;
            if (e.volokovWindup <= 0) {
              delete e.volokovWindup;
              delete e.volokovWindupMax;
              e.volokovActiveAttack = null;
            }
          } else if (e.volokovActiveAttack === "shoulder_tube" && e.volokovWindup !== undefined) {
            e.volokovWindup -= dt;
            vx *= 0.22;
            vy *= 0.22;
            if (e.volokovWindup <= 0) {
              const aimAng = e.volokovTubeAim ?? Math.atan2(ty - (s.y - 16), tx - s.x);
              delete e.volokovWindup;
              delete e.volokovWindupMax;
              delete e.volokovTubeAim;
              e.volokovActiveAttack = null;
              const angles = computeShoulderTubeAngles(aimAng);
              const rDmg = 16 * this.damageScale();
              for (let fi = 0; fi < angles.length; fi++) {
                const ang = angles[fi]!;
                const proj = this.ctx.shoot(
                  s.x + e.face * 18,
                  s.y - 18,
                  ang,
                  295,
                  rDmg,
                  1,
                  fi === 1,
                  "rocket",
                  2.3,
                  38,
                  false,
                );
                proj?.setTint(fi === 1 ? 0xff0054 : 0xff5400);
              }
              synth.explodeSound("shrapnel", 1.15);
              this.ctx.shakeCam(170, 0.014);
            }
          } else {
            e.volokovAttackCd = (e.volokovAttackCd ?? 1.3) - dt;
            if (e.volokovAttackCd <= 0) {
              const distToTarget = Math.sqrt(distSq);
              const nextAttack = selectNextVolokovAttack(
                e.volokovAttackIdx ?? 0,
                e.volokovLastAttack ?? null,
                phase,
                distToTarget,
              );
              this.beginVolokovAttack(s, e, nextAttack, tx, ty);
            }
          }
        }

        // Wolf Pack Escort Reinforcements
        if (e.summonCd !== undefined) {
          e.summonCd -= dt;
          if (e.summonCd <= 0) {
            e.summonCd = phase === "dismounted" ? 8.5 : phase === "overdrive" ? 9.5 : 11.5;
            this.ctx.floater(
              s.x,
              s.y - 96,
              pick(ENEMY_COPY.volokovWolfPack, getLocale()),
              "#ffd60a",
            );
            const sAng = Math.random() * Math.PI * 2;
            this.birth(
              "scooter",
              clamp(s.x + Math.cos(sAng) * 140, 140, 3460),
              clamp(s.y + Math.sin(sAng) * 140, 140, 3460),
            );
            this.birth(
              "bear",
              clamp(s.x + Math.cos(sAng + 2.1) * 140, 140, 3460),
              clamp(s.y + Math.sin(sAng + 2.1) * 140, 140, 3460),
            );
            this.birth(
              "dog",
              clamp(s.x + Math.cos(sAng + 4.2) * 130, 140, 3460),
              clamp(s.y + Math.sin(sAng + 4.2) * 130, 140, 3460),
            );
          }
        }
      } else if (e.kind === "babayaga") {
        // BABA YAGA (TWO-STAGE FINALE BOSS):
        // Stage 1 (100%–45% HP): High-speed Flying Mortar strafer that traps Pavel in a Living Tree Maze!
        // Stage 2 (<= 45% HP): IZBUSHKA MK-Z Chicken-Legged Hut Mech with heavy maze lockdown, stomps & chimney embers!
        const nextPhase = resolveBabaYagaPhase(e.hp, e.max);
        const nextStage = resolveBabaYagaStage(e.hp, e.max);
        const prevStage = e.babaStage ?? "mortar";

        if (prevStage === "mortar" && nextStage === "hut_mech") {
          e.babaStage = "hut_mech";
          e.babaPhase = nextPhase;
          e.enraged = true;
          e.speed = 78;
          e.babaActiveAttack = null;
          delete e.babaWindup;
          delete e.babaWindupMax;
          delete e.babaSwoopLeft;
          delete e.babaSwoopVx;
          delete e.babaSwoopVy;
          delete e.babaSwoopAng;
          e.babaStaggerT = 0;
          e.babaAttackCd = 0.9;

          const dirChar = e.face < 0 ? "l" : "r";
          const hutTex = s.scene.textures.exists(`babayaga_hut_${dirChar}_0`)
            ? `babayaga_hut_${dirChar}_0`
            : "babayaga_hut";
          this.ctx.dress(s, hutTex, BABA_HUT_DISPLAY_HEIGHT, BABA_HUT_HITBOX_RATIO);
          synth.witchCackle();
          synth.hutStomp();
          this.ctx.shakeCam(480, 0.032);
          this.ctx.shockwave?.(s.x, s.y, 3.2, "ring_fire");
          this.ctx.sparks?.(s.x, s.y - 20, 22, [0x4ade80, 0xfacc15, 0xff5400, 0xffffff], 90, 290);
          this.ctx.floater(
            s.x,
            s.y - 126,
            pick(ENEMY_COPY.babaStage2Rises, getLocale()),
            "#ff5400",
          );
          this.ctx.comic?.(
            s.x,
            s.y - 160,
            '"IZBUSHKA! TURN YOUR BACK TO THE WOODS! CRUSH PAVEL!"',
            "#ff5400",
          );
          this.ctx.banner?.(
            "[STAGE 2] BABA YAGA SUMMONS IZBUSHKA MK-Z (CHICKEN-LEGGED HUT MECH)!",
            "#ff5400",
          );
        } else if (nextPhase !== (e.babaPhase ?? "normal")) {
          e.babaPhase = nextPhase;
          if (nextPhase === "overdrive" || nextPhase === "critical") {
            e.enraged = true;
            synth.witchCackle();
            this.ctx.shakeCam(260, 0.018);
            this.ctx.floater(
              s.x,
              s.y - 110,
              nextPhase === "critical"
                ? "[!!] IZBUSHKA MK-Z CRITICAL OVERLOAD!"
                : "[!] BABA YAGA OVERDRIVE CACKLE!",
              "#4ade80",
            );
          }
        }

        const phase = e.babaPhase ?? nextPhase;
        const stage = e.babaStage ?? nextStage;

        if ((e.babaStaggerCd ?? 0) > 0) {
          e.babaStaggerCd = Math.max(0, e.babaStaggerCd! - dt);
        }

        const pDist = Math.sqrt(distSq) || 1;
        const toPlayerAng = Math.atan2(dy, dx);

        if ((e.babaStaggerT ?? 0) > 0) {
          // Dizzy Mortar Spin-Out stagger window (+60% damage taken!)
          e.babaStaggerT = Math.max(0, e.babaStaggerT! - dt);
          vx = 0;
          vy = 0;
          if (Math.random() < 0.22) {
            this.ctx.sparks?.(s.x, s.y - 36, 3, [0x00f5d4, 0xfacc15, 0x4ade80], 30, 95);
          }
        } else {
          // Movement profile:
          // - Stage 1 (Flying Mortar): FAST swooping aerial orbit around Pavel (keeps ~240–300px orbit, weaves briskly)
          // - Stage 2 (Izbushka MK-Z): stomping heavyweight hunter advancing toward Pavel
          if (stage === "mortar") {
            const orbitDir = e.babaOrbitDir ?? 1;
            const desiredDist = 255;
            const radialPush = clamp((pDist - desiredDist) / 140, -0.75, 0.9);
            const tangentAng = toPlayerAng + orbitDir * (Math.PI * 0.46);
            const moveX = Math.cos(tangentAng) * 0.88 + Math.cos(toPlayerAng) * radialPush;
            const moveY = Math.sin(tangentAng) * 0.88 + Math.sin(toPlayerAng) * radialPush;
            const mLen = Math.hypot(moveX, moveY) || 1;
            const flySpd = e.speed * (phase === "overdrive" ? 1.18 : 1.04) * speedScale;
            vx = (moveX / mLen) * flySpd;
            vy = (moveY / mLen) * flySpd;
            e.aim = Math.atan2(vy, vx);
            e.face = vx < 0 ? -1 : 1;
            if (Math.random() < 0.16) {
              this.ctx.puff?.(s.x - e.face * 26, s.y + 18, "smoke", 0.34, s.y - 2);
            }
          } else {
            e.aim = this.turnToward(e.aim, toPlayerAng, 1.55 * dt);
            const hutSpd = e.speed * (phase === "critical" ? 1.18 : 1.0) * speedScale;
            vx = Math.cos(e.aim) * hutSpd;
            vy = Math.sin(e.aim) * hutSpd;
            e.face = dx < 0 ? -1 : 1;
          }

          // Active attack execution state machine
          if (e.babaActiveAttack === "mortar_swoop") {
            if (e.babaWindup !== undefined && e.babaWindup > 0) {
              e.babaWindup -= dt;
              vx *= 0.25;
              vy *= 0.25;
              if (e.babaSwoopAng !== undefined) {
                e.face = Math.cos(e.babaSwoopAng) < 0 ? -1 : 1;
              }
              if (e.babaWindup <= 0) {
                delete e.babaWindup;
                delete e.babaWindupMax;
                const tuning = getBabaYagaAttackTuning("mortar_swoop", phase);
                e.babaSwoopLeft = tuning.activeSec;
                e.babaOrbitDir = e.babaOrbitDir === -1 ? 1 : -1;
                synth.mortarSwoop();
                this.ctx.shakeCam(150, 0.011);
              }
            } else if (e.babaSwoopLeft !== undefined && e.babaSwoopLeft > 0) {
              e.babaSwoopLeft -= dt;
              vx = (e.babaSwoopVx ?? vx) * speedScale;
              vy = (e.babaSwoopVy ?? vy) * speedScale;
              e.face = vx < 0 ? -1 : 1;
              if (Math.random() < 0.48) {
                this.ctx.sparks?.(s.x - e.face * 22, s.y + 12, 2, [0x4ade80, 0xfacc15], 25, 85);
              }

              // Signature Counterplay: baiting Mortar Swoop into active Washing Machine Decoy triggers MORTAR SPIN-OUT!
              if (
                this.ctx.decoy.active &&
                canTriggerBabaStagger(
                  stage,
                  e.babaSwoopLeft,
                  e.babaStaggerT ?? 0,
                  e.babaStaggerCd ?? 0,
                )
              ) {
                if (Math.hypot(s.x - decoyX, s.y - decoyY) <= 96) {
                  this.triggerBabaStagger(true);
                  this.ctx.onBabaDecoySpinOut?.(s.x, s.y, BABA_STAGGER_BATTERY_REFUND);
                  vx = 0;
                  vy = 0;
                }
              }

              if ((e.babaSwoopLeft ?? 0) <= 0 && (e.babaStaggerT ?? 0) <= 0) {
                delete e.babaSwoopLeft;
                delete e.babaSwoopVx;
                delete e.babaSwoopVy;
                delete e.babaSwoopAng;
                e.babaActiveAttack = null;
              }
            } else {
              e.babaActiveAttack = null;
            }
          } else if (e.babaActiveAttack === "pestle_hex" && e.babaWindup !== undefined) {
            e.babaWindup -= dt;
            vx *= 0.55;
            vy *= 0.55;
            e.face = dx < 0 ? -1 : 1;
            if (e.babaWindup <= 0) {
              delete e.babaWindup;
              delete e.babaWindupMax;
              e.babaActiveAttack = null;
              const angles = computePestleHexAngles(toPlayerAng, phase, e.babaAttackIdx ?? 0);
              const hexDmg = 14 * this.damageScale();
              for (let hi = 0; hi < angles.length; hi++) {
                const ang = angles[hi]!;
                this.ctx.shoot(
                  s.x + e.face * 22,
                  s.y - 14,
                  ang,
                  270,
                  hexDmg,
                  1,
                  false,
                  "hex_bolt",
                  2.4,
                  0,
                  false,
                );
              }
              this.ctx.sparks?.(
                s.x + e.face * 22,
                s.y - 14,
                8,
                [0x4ade80, 0xa855f7, 0xffffff],
                50,
                160,
              );
            }
          } else if (
            (e.babaActiveAttack === "tree_maze_prison" ||
              e.babaActiveAttack === "hut_maze_crush" ||
              e.babaActiveAttack === "chicken_stomp" ||
              e.babaActiveAttack === "chimney_barrage") &&
            e.babaWindup !== undefined
          ) {
            e.babaWindup -= dt;
            vx *= stage === "mortar" ? 0.65 : 0.28;
            vy *= stage === "mortar" ? 0.65 : 0.28;
            if (e.babaWindup <= 0) {
              delete e.babaWindup;
              delete e.babaWindupMax;
              e.babaActiveAttack = null;
            }
          } else if (e.babaActiveAttack === "sapling_summon" && e.babaWindup !== undefined) {
            e.babaWindup -= dt;
            vx *= 0.3;
            vy *= 0.3;
            if (e.babaWindup <= 0) {
              delete e.babaWindup;
              delete e.babaWindupMax;
              e.babaActiveAttack = null;
              const countSaplings = phase === "critical" ? 6 : 4;
              for (let si = 0; si < countSaplings; si++) {
                const a = (si / countSaplings) * Math.PI * 2 + (e.babaAttackIdx ?? 0) * 0.5;
                this.birth(
                  "sapling",
                  clamp(s.x + Math.cos(a) * 165, 140, 3460),
                  clamp(s.y + Math.sin(a) * 165, 140, 3460),
                );
              }
            }
          } else {
            e.babaAttackCd = (e.babaAttackCd ?? 1.2) - dt;
            if (e.babaAttackCd <= 0) {
              const nextAttack = selectNextBabaYagaAttack(
                e.babaAttackIdx ?? 0,
                e.babaLastAttack ?? null,
                phase,
                stage,
                pDist,
              );
              this.beginBabaYagaAttack(s, e, nextAttack, tx, ty);
            }
          }
        }

        // Periodic haunted birchwood coven reinforcements
        if (e.summonCd !== undefined) {
          e.summonCd -= dt;
          if (e.summonCd <= 0) {
            e.summonCd = stage === "hut_mech" ? 9.5 : 11.5;
            const sAng = Math.random() * Math.PI * 2;
            this.birth(
              "sapling",
              clamp(s.x + Math.cos(sAng) * 150, 140, 3460),
              clamp(s.y + Math.sin(sAng) * 150, 140, 3460),
            );
            this.birth(
              "sapling",
              clamp(s.x + Math.cos(sAng + 2.1) * 150, 140, 3460),
              clamp(s.y + Math.sin(sAng + 2.1) * 150, 140, 3460),
            );
            this.birth(
              "ninja",
              clamp(s.x + Math.cos(sAng + 4.2) * 150, 140, 3460),
              clamp(s.y + Math.sin(sAng + 4.2) * 150, 140, 3460),
            );
          }
        }
      } else if (e.kind === "catherine") {
        // KATEŘINA II. VELIKÁ (CARS-BOT 3000) — 3-Phase Rococo Bullet-Hell Boss AI!
        const prevPhase = e.catherinePhase ?? "phase1";
        const nextPhase = resolveCatherinePhase(e.hp, e.max);
        if (nextPhase !== prevPhase) {
          e.catherinePhase = nextPhase;
          e.enraged = nextPhase === "phase3";
          synth.phaseShift();
          this.ctx.shakeCam(
            nextPhase === "phase3" ? 560 : 420,
            nextPhase === "phase3" ? 0.036 : 0.025,
          );
          this.ctx.shockwave?.(s.x, s.y, 4.0, "ring_fire");
          this.ctx.banner?.(
            nextPhase === "phase2"
              ? "FÁZE II · POTĚMKINOVA MOBILIZACE! KRINOLÍNA & BARIKÁDY!"
              : "FÁZE III · PŘETÍŽENÍ A ANEXE! ABSOLUTNÍ SAMODĚRŽAVÍ!",
            nextPhase === "phase3" ? "#ff2e42" : "#facc15",
          );
          this.ctx.comic?.(
            s.x,
            s.y - 216,
            nextPhase === "phase2"
              ? '"POTĚMKINE, POSTAV VESNICE! CIRKULÁRKA ZAPNUTA!"'
              : '"RAKETY POD ŠATY! ABSOLUTNÍ SAMODĚRŽAVÍ!"',
            nextPhase === "phase3" ? "#ff2e42" : "#facc15",
          );
          // Clear leftover hostile bullets in a grand radial shockwave & reward 2 fresh Sunflower Seeds!
          this.ctx.clearHostileBulletsInRadius?.(s.x, s.y, 900);
          this.ctx.spawnSunflowerSeedAt?.(px + 185, py - 90);
          this.ctx.spawnSunflowerSeedAt?.(px - 185, py + 90);
          // Launch signature phase-transition attack immediately!
          this.beginCatherineAttack(
            s,
            e,
            nextPhase === "phase2" ? "potemkin_drop" : "absolute_autocracy",
            px,
            py,
          );
        }

        const phase = e.catherinePhase ?? nextPhase;
        if ((e.catherineStunCd ?? 0) > 0) e.catherineStunCd = Math.max(0, e.catherineStunCd! - dt);
        if ((e.catherineTractorSlowT ?? 0) > 0) {
          e.catherineTractorSlowT = Math.max(0, e.catherineTractorSlowT! - dt);
        }

        const isStunned = (e.catherineStunT ?? 0) > 0;
        if (isStunned) {
          e.catherineStunT = Math.max(0, e.catherineStunT! - dt);
          vx = 0;
          vy = 0;
        } else {
          // Periodic weak-spot gear exposure cycle under her skirt hem
          if ((e.catherineGearExposeT ?? 0) > 0) {
            e.catherineGearExposeT = Math.max(0, e.catherineGearExposeT! - dt);
          } else {
            e.catherineGearCycleCd =
              (e.catherineGearCycleCd ?? CATHERINE_GEAR_EXPOSE_INTERVAL_SEC) - dt;
            if (e.catherineGearCycleCd <= 0) {
              this.exposeCatherineGears(true);
            }
          }

          const isSawRush = (e.catherineSawLeft ?? 0) > 0;
          const isLaserSweep = (e.catherineLaserSweepLeft ?? 0) > 0;
          const isAutocracy = (e.catherineAutocracyLeft ?? 0) > 0;
          const tractorSlowed = (e.catherineTractorSlowT ?? 0) > 0;
          // Fixed argument order: getCatherineMoveSpeed(phase, tractorSlowed, stunned)
          const moveSpd = getCatherineMoveSpeed(phase, tractorSlowed, false) * speedScale;

          if (isSawRush) {
            e.catherineSawLeft = Math.max(0, e.catherineSawLeft! - dt);
            const sawAng = e.catherineSawAng ?? Math.atan2(py - s.y, px - s.x);
            const sawSpd = (phase === "phase3" ? 315 : 270) * (tractorSlowed ? 0.52 : 1);
            vx = Math.cos(sawAng) * sawSpd;
            vy = Math.sin(sawAng) * sawSpd;
            if (Math.random() < 0.45) {
              this.ctx.sparks?.(s.x, s.y + 82, 3, [0xfacc15, 0xff5400, 0xffffff], 85, 220);
            }

            // Signature Flannel Stealth Counterplay: "PRAČKA V OZUBENÍ!" (Whirlpool Gear Jam!)
            // Baiting Catherine's Crinoline Buzzsaw Lunge into Pavel's Washing Machine Decoy jams her gears!
            if (
              this.ctx.decoy.active &&
              canTriggerCatherineDecoyJam(
                e.catherineActiveAttack,
                e.catherineSawLeft,
                e.catherineStunT ?? 0,
                e.catherineStunCd ?? 0,
              ) &&
              Math.hypot(s.x - decoyX, s.y - decoyY) <= 122
            ) {
              this.triggerCatherineStun(true);
              this.ctx.onCatherineDecoyJam?.(s.x, s.y, CATHERINE_DECOY_JAM_BATTERY_REFUND);
              vx = 0;
              vy = 0;
            } else if (e.catherineSawLeft <= 0) {
              e.catherineActiveAttack = null;
              // Overheated skirt gears vent open right after a Buzzsaw Lunge — reward counter-fire!
              this.exposeCatherineGears(true, CATHERINE_VENT_GEAR_EXPOSE_SEC);
            }
          } else if (isLaserSweep) {
            e.catherineLaserSweepLeft = Math.max(0, e.catherineLaserSweepLeft! - dt);
            const totalDur = phase === "phase3" ? 1.55 : 1.75;
            const prog = 1 - e.catherineLaserSweepLeft / totalDur;
            const beamAng = computeGovernorLaserAngle(
              e.catherineLaserBaseAim ?? 0,
              prog,
              e.catherineLaserSweepDir ?? 1,
            );
            vx = 0;
            vy = 0;
            e.catherineLaserHitCd = Math.max(0, (e.catherineLaserHitCd ?? 0) - dt);
            const origX = s.x + (e.face < 0 ? -128 : 128);
            const origY = s.y - 121;
            if (
              e.catherineLaserHitCd <= 0 &&
              this.ctx.isAlive() &&
              isPointHitByGovernorLaser(
                px,
                py,
                origX,
                origY,
                beamAng,
                GOVERNOR_LASER_RANGE,
                GOVERNOR_LASER_HALF_WIDTH,
              )
            ) {
              e.catherineLaserHitCd = 0.28;
              this.ctx.hurtPlayer(16 * this.damageScale(), false, true);
            }
            if (e.catherineLaserSweepLeft <= 0) {
              e.catherineActiveAttack = null;
              // Scepter capacitor cooldown vents her lower gears open for a counter-attack window!
              this.exposeCatherineGears(true, CATHERINE_VENT_GEAR_EXPOSE_SEC);
            }
          } else if (isAutocracy) {
            e.catherineAutocracyLeft = Math.max(0, e.catherineAutocracyLeft! - dt);
            vx = Math.cos(Math.atan2(py - s.y, px - s.x)) * moveSpd * 0.45;
            vy = Math.sin(Math.atan2(py - s.y, px - s.x)) * moveSpd * 0.45;
            const totalDur = 1.65;
            const elapsed = totalDur - e.catherineAutocracyLeft;
            const targetWave = Math.min(3, Math.floor(elapsed / 0.48) + 1);
            if (targetWave > (e.catherineAutocracyWave ?? 0)) {
              e.catherineAutocracyWave = targetWave;
              const ringAngles = computeAbsoluteAutocracyRingAngles(targetWave);
              const dmg = 14 * this.damageScale();
              for (let ri = 0; ri < ringAngles.length; ri++) {
                const shot = this.ctx.shoot(
                  s.x,
                  s.y - 10,
                  ringAngles[ri]!,
                  210 + targetWave * 24,
                  dmg,
                  1,
                  false,
                  "imperial_orb",
                  2.8,
                  0,
                  false,
                );
                shot?.setTint(0xffd60a);
              }
              synth.fabergePop();
              this.ctx.shakeCam(150, 0.01);
            }
            if (e.catherineAutocracyLeft <= 0) {
              e.catherineActiveAttack = null;
            }
          } else {
            const pAng = Math.atan2(py - s.y, px - s.x);
            const pDist = Math.hypot(px - s.x, py - s.y);
            const orbitSign = (e.catherineAttackIdx ?? 0) % 2 === 0 ? 1 : -1;
            const moveAng = pDist > 290 ? pAng : pAng + orbitSign * 0.65;
            const windupSlow = (e.catherineWindup ?? 0) > 0 ? 0.35 : 1;
            vx = Math.cos(moveAng) * moveSpd * windupSlow;
            vy = Math.sin(moveAng) * moveSpd * windupSlow;

            // Cyber-Tractor visible tug-of-war pull + tread sparks!
            if (tractorSlowed && this.cyberTractor.active && this.cyberTractor.hooked) {
              const tugAng = Math.atan2(this.cyberTractor.y - s.y, this.cyberTractor.x - s.x);
              vx += Math.cos(tugAng) * 44;
              vy += Math.sin(tugAng) * 44;
              if (Math.random() < 0.25) {
                this.ctx.sparks?.(s.x, s.y + 118, 2, [0x00f5d4, 0xfacc15], 45, 130);
              }
            }

            if (e.catherineActiveAttack && (e.catherineWindup ?? 0) > 0) {
              e.catherineWindup = Math.max(0, e.catherineWindup! - dt);
              if (e.catherineWindup <= 0) {
                this.executeCatherineAttack(s, e, e.catherineActiveAttack, px, py);
              }
            } else {
              e.catherineAttackCd = (e.catherineAttackCd ?? 1.5) - dt;
              if (e.catherineAttackCd <= 0) {
                const nextAtk = selectNextCatherineAttack(
                  (e.catherineAttackIdx ?? 0) + 1,
                  e.catherineLastAttack ?? null,
                  phase,
                  pDist,
                );
                this.beginCatherineAttack(s, e, nextAtk, px, py);
              }
            }
          }

          // Passive 1: Nové Rusko — leave burning scorched fire trail directly beneath tank treads!
          const stepD = Math.hypot(
            s.x - (e.catherineLastX ?? s.x),
            s.y - (e.catherineLastY ?? s.y),
          );
          e.catherineLastX = s.x;
          e.catherineLastY = s.y;
          e.catherineTreadDist = (e.catherineTreadDist ?? 0) + stepD;
          if (e.catherineTreadDist >= CATHERINE_TREAD_FIRE_SPACING) {
            e.catherineTreadDist = 0;
            if (this.treadFireZones.length >= CATHERINE_TREAD_FIRE_POOL_MAX) {
              this.treadFireZones.shift();
            }
            this.treadFireZones.push({
              id: this.catherineZoneId++,
              x: s.x,
              y: s.y + 132,
              radius: CATHERINE_TREAD_FIRE_RADIUS,
              life: CATHERINE_TREAD_FIRE_LIFE_SEC,
              maxLife: CATHERINE_TREAD_FIRE_LIFE_SEC,
              tick: 0.25,
            });
          }

          // Passive 2: Industriální rusifikace — drop Steam Cossacks & Suicide Matryoshkas from dress hem!
          e.catherineMinionCd = (e.catherineMinionCd ?? CATHERINE_MINION_INTERVAL_SEC) - dt;
          if (e.catherineMinionCd <= 0) {
            e.catherineMinionCd =
              phase === "phase3"
                ? CATHERINE_MINION_INTERVAL_SEC * 0.78
                : CATHERINE_MINION_INTERVAL_SEC;
            this.birth("cossack", clamp(s.x - 74, 140, 3460), clamp(s.y + 108, 140, 3460));
            this.birth("matryoshka", clamp(s.x + 74, 140, 3460), clamp(s.y + 108, 140, 3460));
            if (phase === "phase3") {
              this.birth("cossack", clamp(s.x, 140, 3460), clamp(s.y + 124, 140, 3460));
            }
            this.ctx.sparks?.(s.x, s.y + 104, 10, [0xfacc15, 0xef4444], 60, 160);
            this.ctx.floater(
              s.x,
              s.y + 84,
              pick(ENEMY_COPY.catherineRusifikace, getLocale()),
              "#fb923c",
            );
          }
        }
        e.face = px < s.x ? -1 : 1;
      } else if (e.kind === "kadyrov") {
        // GENERÁLPLUKOVNÍK RAMZAN „DON“ KADYROV, NIČITEL SEMAFORŮ — 3-Phase Boss AI!
        const prevPhase = e.kadyrovPhase ?? "phase1";
        const nextPhase = resolveKadyrovPhase(e.hp, e.max);
        if (nextPhase !== prevPhase) {
          e.kadyrovPhase = nextPhase;
          e.enraged = nextPhase === "phase3";
          synth.phaseShift();
          this.ctx.shakeCam(
            nextPhase === "phase3" ? 520 : 380,
            nextPhase === "phase3" ? 0.032 : 0.022,
          );
          this.ctx.shockwave?.(s.x, s.y, 3.8, "ring_fire");
          this.ctx.banner?.(
            nextPhase === "phase2"
              ? "FÁZE II · TAKTICKÉ KLIKY & CYBERTRUCK S KULOMETEM!"
              : "FÁZE III · ZELENÉ PLÁTNO & ČERPACÍ STANICE ROSNĚFŤ!",
            nextPhase === "phase3" ? "#22c55e" : "#e2e8f0",
          );
          if (nextPhase === "phase2") {
            this.beginKadyrovAttack(s, e, "cybertruck_charge", px, py);
          } else {
            this.activateKadyrovFrontlineHologram(s, e, px, py);
          }
        }

        // One-time <50% HP Samovyznamenání ceremony: pins 3 extra bravery medals (+10% hitbox & -12% speed each)
        // AND fires a 12-shot golden celebratory salute ring!
        if (
          shouldTriggerSelfMedaling({
            hp: e.hp,
            maxHp: e.max,
            alreadyMedaled: Boolean(e.kadyrovSelfMedaled),
          })
        ) {
          e.kadyrovSelfMedaled = true;
          e.kadyrovBonusMedals = (e.kadyrovBonusMedals ?? 0) + KADYROV_SELF_MEDAL_COUNT;
          e.kadyrovMedalPauseT = 1.65;
          this.applyKadyrovHitboxAndSprite(s, e);
          synth.medalClink();
          synth.donShout();
          this.ctx.shakeCam(320, 0.02);
          this.ctx.shockwave?.(s.x, s.y, 3.0, "ring_fire");
          this.ctx.banner?.(
            "SAMOVYZNAMENÁNÍ! +3 ŘÁDY ZA DOBYTÍ PRÁZDNÉ KŘIŽOVATKY (+30% HITBOX, -36% RYCHLOST)!",
            "#ffd60a",
          );
          this.ctx.comic?.(
            s.x,
            s.y - 134,
            '"UDĚLUJI SI ŘÁD ZA HEROICKÉ DOBYTÍ PRÁZDNÉ KŘIŽOVATKY, DON!"',
            "#ffd60a",
          );
          const saluteAngles = computeSaluteRingAngles(12, 0.12);
          const dmgScale = this.damageScale();
          for (let si = 0; si < saluteAngles.length; si++) {
            const b = this.ctx.shoot(
              s.x,
              s.y - 10,
              saluteAngles[si]!,
              235,
              11 * dmgScale,
              1,
              false,
              "bullet",
              2.1,
              0,
              false,
            );
            b?.setTint(0xffd60a);
          }
        }

        const phase = e.kadyrovPhase ?? nextPhase;
        e.kadyrovRingAngle = ((e.kadyrovRingAngle ?? 0) + dt * 2.35) % (Math.PI * 2);
        if ((e.kadyrovPradaSlipCd ?? 0) > 0) {
          e.kadyrovPradaSlipCd = Math.max(0, e.kadyrovPradaSlipCd! - dt);
        }
        if ((e.kadyrovRetreatCd ?? 0) > 0) {
          e.kadyrovRetreatCd = Math.max(0, e.kadyrovRetreatCd! - dt);
        }

        const medalMods = computeKadyrovMedalModifiers(e.kadyrovBonusMedals ?? 0);
        const footSpeed = e.speed * speedScale * medalMods.speedMultiplier;
        const hologramHidden = Boolean(e.kadyrovHologramActive && !e.kadyrovHologramRevealed);

        // Passive 5.0s "DON!" shout cadence (active in Phase 1-3 whenever not trapped or flat on back)
        if (
          (e.kadyrovCybertruckTrappedT ?? 0) <= 0 &&
          (e.kadyrovPradaSlipT ?? 0) <= 0 &&
          (e.kadyrovMedalPauseT ?? 0) <= 0
        ) {
          e.kadyrovDonShoutCd = (e.kadyrovDonShoutCd ?? KADYROV_DON_SHOUT_INTERVAL_SEC) - dt;
          if (e.kadyrovDonShoutCd <= 0) {
            e.kadyrovDonShoutCd = KADYROV_DON_SHOUT_INTERVAL_SEC;
            const waveX = hologramHidden ? (e.kadyrovHologramX ?? s.x) : s.x;
            const waveY = hologramHidden ? (e.kadyrovHologramY ?? s.y) : s.y;
            this.emitDonShoutWave(waveX, waveY, hologramHidden);
          }
        }

        // Priority state machine for Kadyrov
        if (hologramHidden) {
          // Real Kadyrov hides quietly at the corner Rosněfť Gas Station until Pavel gets close!
          vx = 0;
          vy = 0;
          if (
            isKadyrovGasStationRevealed({
              playerX: px,
              playerY: py,
              bossX: s.x,
              bossY: s.y,
              revealRadius: KADYROV_GAS_STATION_REVEAL_RADIUS,
            })
          ) {
            this.revealKadyrovGasStation();
          } else {
            // Fake Green-Screen Hologram fires 5-shot propaganda scanline spreads from center arena
            e.kadyrovHologramSalvoCd =
              (e.kadyrovHologramSalvoCd ?? KADYROV_HOLOGRAM_SALVO_INTERVAL_SEC) - dt;
            if (e.kadyrovHologramSalvoCd <= 0) {
              e.kadyrovHologramSalvoCd = KADYROV_HOLOGRAM_SALVO_INTERVAL_SEC;
              const hx = e.kadyrovHologramX ?? s.x;
              const hy = e.kadyrovHologramY ?? s.y;
              const sIdx = (e.kadyrovHologramSalvoIdx ?? 0) + 1;
              e.kadyrovHologramSalvoIdx = sIdx;
              const angles = computeHologramPropagandaAngles(hx, hy, px, py, sIdx);
              const dmgScale = this.damageScale();
              for (let hi = 0; hi < angles.length; hi++) {
                const b = this.ctx.shoot(
                  hx,
                  hy - 12,
                  angles[hi]!,
                  245,
                  10 * dmgScale,
                  1,
                  false,
                  "bullet",
                  2.1,
                  0,
                  false,
                );
                b?.setTint(0x22c55e);
              }
            }
          }
        } else if ((e.kadyrovPradaSlipT ?? 0) > 0) {
          // Flat on his back from Prada Boot Slip!
          e.kadyrovPradaSlipT = Math.max(0, e.kadyrovPradaSlipT! - dt);
          vx = 0;
          vy = 0;
        } else if ((e.kadyrovCybertruckTrappedT ?? 0) > 0) {
          // Trapped inside Remotely Disabled Cybertruck for 5s (+65% weakspot DPS!)
          e.kadyrovCybertruckTrappedT = Math.max(0, e.kadyrovCybertruckTrappedT! - dt);
          vx = 0;
          vy = 0;
          if (Math.random() < dt * 3.5) {
            this.ctx.sparks?.(s.x, s.y - 22, 4, [0x38bdf8, 0xfacc15], 45, 115);
          }
          if (e.kadyrovCybertruckTrappedT <= 0) {
            e.kadyrovCybertruckActive = false;
            this.applyKadyrovHitboxAndSprite(s, e);
            this.ctx.floater(
              s.x,
              s.y - 92,
              pick(ENEMY_COPY.kadyrovExitedTruck, getLocale()),
              "#ffd60a",
            );
          }
        } else if ((e.kadyrovMedalPauseT ?? 0) > 0) {
          // Ceremonial Self-Medaling pause
          e.kadyrovMedalPauseT = Math.max(0, e.kadyrovMedalPauseT! - dt);
          vx = 0;
          vy = 0;
        } else if ((e.kadyrovRetreatT ?? 0) > 0) {
          // Efekt reálného nebezpečí -> Strategic Retreat at max speed to nearest map edge!
          e.kadyrovRetreatT = Math.max(0, e.kadyrovRetreatT! - dt);
          const fAng = e.kadyrovRetreatAng ?? Math.atan2(s.y - py, s.x - px);
          const fleeSpd = footSpeed * KADYROV_STRATEGIC_RETREAT_SPEED_MULT;
          vx = Math.cos(fAng) * fleeSpd;
          vy = Math.sin(fAng) * fleeSpd;
          // Fires wild panic shots over his shoulder as he flees
          e.kadyrovRetreatShotCd = (e.kadyrovRetreatShotCd ?? 0.35) - dt;
          if (e.kadyrovRetreatShotCd <= 0) {
            e.kadyrovRetreatShotCd = 0.34;
            const backAng = Math.atan2(py - s.y, px - s.x) + (Math.random() - 0.5) * 0.55;
            const b = this.ctx.shoot(
              s.x,
              s.y - 10,
              backAng,
              250,
              10 * this.damageScale(),
              1,
              false,
              "bullet",
              1.9,
              0,
              false,
            );
            b?.setTint(0xffd60a);
          }
          if (s.x < 185 || s.x > 3415 || s.y < 185 || s.y > 3415) {
            e.kadyrovRetreatT = 0;
          }
        } else if (e.kadyrovCybertruckActive) {
          // Phase 2: Cybertruck s kulometem (8.0s high-speed drift + bed MG bursts -> auto-bricks!)
          e.kadyrovCybertruckRideT = Math.max(0, (e.kadyrovCybertruckRideT ?? 0) - dt);
          e.kadyrovCybertruckTurnCd = (e.kadyrovCybertruckTurnCd ?? 1.35) - dt;
          if (e.kadyrovCybertruckTurnCd <= 0) {
            e.kadyrovCybertruckTurnCd = 1.35;
            const turnTarget = Math.atan2(ty - s.y, tx - s.x);
            e.aim = turnTarget;
            e.kadyrovCybertruckVx = Math.cos(turnTarget) * KADYROV_CYBERTRUCK_SPEED;
            e.kadyrovCybertruckVy = Math.sin(turnTarget) * KADYROV_CYBERTRUCK_SPEED;
          }
          // Bounce cleanly off arena borders during Cybertruck drift
          if (s.x < 210 && (e.kadyrovCybertruckVx ?? 0) < 0) {
            e.kadyrovCybertruckVx = Math.abs(e.kadyrovCybertruckVx ?? KADYROV_CYBERTRUCK_SPEED);
          } else if (s.x > 3390 && (e.kadyrovCybertruckVx ?? 0) > 0) {
            e.kadyrovCybertruckVx = -Math.abs(e.kadyrovCybertruckVx ?? KADYROV_CYBERTRUCK_SPEED);
          }
          if (s.y < 210 && (e.kadyrovCybertruckVy ?? 0) < 0) {
            e.kadyrovCybertruckVy = Math.abs(e.kadyrovCybertruckVy ?? KADYROV_CYBERTRUCK_SPEED);
          } else if (s.y > 3390 && (e.kadyrovCybertruckVy ?? 0) > 0) {
            e.kadyrovCybertruckVy = -Math.abs(e.kadyrovCybertruckVy ?? KADYROV_CYBERTRUCK_SPEED);
          }
          vx = e.kadyrovCybertruckVx ?? 0;
          vy = e.kadyrovCybertruckVy ?? 0;

          // Sweeping 3-bullet bed-mounted MG burst every 0.24s
          e.kadyrovCybertruckMgCd = (e.kadyrovCybertruckMgCd ?? 0.24) - dt;
          if (e.kadyrovCybertruckMgCd <= 0) {
            e.kadyrovCybertruckMgCd = 0.24;
            const mgAng = Math.atan2(py - s.y, px - s.x);
            const dmgScale = this.damageScale();
            for (const off of [-0.22, 0, 0.22]) {
              const b = this.ctx.shoot(
                s.x,
                s.y - 18,
                mgAng + off,
                275,
                11 * dmgScale,
                1,
                false,
                "bullet",
                1.85,
                0,
                false,
              );
              b?.setTint(0xfacc15);
            }
          }
          e.kadyrovCybertruckExhaustCd = (e.kadyrovCybertruckExhaustCd ?? 0.12) - dt;
          if (e.kadyrovCybertruckExhaustCd <= 0) {
            e.kadyrovCybertruckExhaustCd = 0.12;
            this.ctx.puff?.(s.x, s.y + 38, "tire", 0.35, s.y - 2);
          }
          if (e.kadyrovCybertruckRideT <= 0) {
            this.brickKadyrovCybertruck(false);
          }
        } else if ((e.kadyrovPushupT ?? 0) > 0) {
          // Taktické kliky (3cm shallow pushups + orbiting Ring-Light Drones firing 4 radial flash bolts!)
          e.kadyrovPushupT = Math.max(0, e.kadyrovPushupT! - dt);
          vx = 0;
          vy = 0;
          e.kadyrovPushupPulseCd = (e.kadyrovPushupPulseCd ?? 0.55) - dt;
          if (e.kadyrovPushupPulseCd <= 0) {
            e.kadyrovPushupPulseCd = 0.58;
            const baseR = e.kadyrovRingAngle ?? 0;
            const dmgScale = this.damageScale();
            for (let pi = 0; pi < 4; pi++) {
              const b = this.ctx.shoot(
                s.x,
                s.y - 12,
                baseR + (pi / 4) * Math.PI * 2,
                225,
                10 * dmgScale,
                1,
                false,
                "bullet",
                1.9,
                0,
                false,
              );
              b?.setTint(0xc084fc);
            }
          }
        } else {
          // Active foot combat (Phase 1, Phase 2 between skills, or Phase 3 Zlatá panika!)
          if ((e.kadyrovGoldenPanicLeft ?? 0) > 0) {
            e.kadyrovGoldenPanicCd = (e.kadyrovGoldenPanicCd ?? 0.3) - dt;
            if (e.kadyrovGoldenPanicCd <= 0) {
              e.kadyrovGoldenPanicCd = 0.48;
              e.kadyrovGoldenPanicLeft = Math.max(0, e.kadyrovGoldenPanicLeft! - 1);
              e.kadyrovGoldenPanicWave = (e.kadyrovGoldenPanicWave ?? 0) + 1;
              const items = computeGoldenPanicProjectiles({
                bossX: s.x,
                bossY: s.y,
                playerX: px,
                playerY: py,
                waveIdx: e.kadyrovGoldenPanicWave,
              });
              const dmgScale = this.damageScale();
              synth.medalClink();
              for (let gi = 0; gi < items.length; gi++) {
                const it = items[gi]!;
                const tex =
                  it.itemKind === "rolex"
                    ? "luxury_rolex"
                    : it.itemKind === "gold_pistol"
                      ? "luxury_pistol"
                      : "luxury_iphone";
                this.ctx.shoot(
                  s.x,
                  s.y - 14,
                  it.angle,
                  it.speed,
                  12 * dmgScale,
                  1,
                  false,
                  tex,
                  2.5,
                  0,
                  false,
                );
              }
            }
          }

          const distToPlayer = Math.hypot(px - s.x, py - s.y) || 1;
          const desiredDist = phase === "phase3" ? 210 : 255;
          if ((e.kadyrovWindup ?? 0) > 0 && e.kadyrovActiveAttack) {
            e.kadyrovWindup = Math.max(0, e.kadyrovWindup! - dt);
            vx = ((px - s.x) / distToPlayer) * footSpeed * 0.25;
            vy = ((py - s.y) / distToPlayer) * footSpeed * 0.25;
            if (e.kadyrovWindup <= 0) {
              const atk = e.kadyrovActiveAttack;
              e.kadyrovActiveAttack = null;
              this.executeKadyrovAttack(s, e, atk, px, py);
            }
          } else {
            // Strafe & march toward ideal filming distance
            const toAng = Math.atan2(py - s.y, px - s.x);
            const strafeAng = toAng + Math.PI * 0.5;
            const radial =
              distToPlayer > desiredDist + 45
                ? 0.85
                : distToPlayer < desiredDist - 55
                  ? -0.45
                  : 0.1;
            vx = (Math.cos(toAng) * radial + Math.cos(strafeAng) * 0.65) * footSpeed;
            vy = (Math.sin(toAng) * radial + Math.sin(strafeAng) * 0.65) * footSpeed;

            e.kadyrovAttackCd = (e.kadyrovAttackCd ?? 1.5) - dt;
            if (e.kadyrovAttackCd <= 0) {
              const nextAtk = selectNextKadyrovAttack({
                attackIdx: e.kadyrovAttackIdx ?? 0,
                lastAttack: e.kadyrovLastAttack ?? null,
                phase,
                hologramActive: hologramHidden,
                egoShieldLayers: e.kadyrovEgoShield ?? 0,
              });
              this.beginKadyrovAttack(s, e, nextAtk, px, py);
            }
          }

          // Forge-clinking medals on every ~72px of walking!
          const stepD = Math.hypot(
            s.x - (e.kadyrovLastStepX ?? s.x),
            s.y - (e.kadyrovLastStepY ?? s.y),
          );
          e.kadyrovLastStepX = s.x;
          e.kadyrovLastStepY = s.y;
          e.kadyrovMedalStepDist = (e.kadyrovMedalStepDist ?? 0) + stepD;
          if (e.kadyrovMedalStepDist >= 72) {
            e.kadyrovMedalStepDist = 0;
            synth.medalClink();
          }

          // Terénní postih (Prada Boot Slip check every 1.2s when crossing curb or stepping in mud)
          e.kadyrovPradaCheckCd = (e.kadyrovPradaCheckCd ?? 1.2) - dt;
          if (e.kadyrovPradaCheckCd <= 0) {
            e.kadyrovPradaCheckCd = 1.2;
            if (this.ctx.isOnSuburbCurbOrMud?.(s.x, s.y)) {
              this.triggerKadyrovPradaSlip(false);
            }
          }
        }

        e.face = vx < -12 ? -1 : vx > 12 ? 1 : px < s.x ? -1 : 1;
      } else if (e.kind === "balloon_tank") {
        // MISSION 4: SUPREME TSAR-TANK MK-9000 (Putin Body Double #7 Inflatable Morale Tank!)
        if ((e.balloonTankMoralePulseT ?? 0) > 0) {
          e.balloonTankMoralePulseT = Math.max(0, e.balloonTankMoralePulseT! - dt);
        }
        if ((e.balloonTankBounceT ?? 0) > 0) {
          e.balloonTankBounceT = Math.max(0, e.balloonTankBounceT! - dt);
        }
        if (e.balloonTankSurrendering) {
          vx = 0;
          vy = 0;
          e.balloonTankSurrenderElapsed = (e.balloonTankSurrenderElapsed ?? 0) + dt;
          e.balloonTankSurrenderT = Math.max(0, (e.balloonTankSurrenderT ?? 0) - dt);
          e.balloonTankLeakFxCd = (e.balloonTankLeakFxCd ?? 0.25) - dt;
          if (e.balloonTankLeakFxCd <= 0) {
            e.balloonTankLeakFxCd = 0.35;
            this.ctx.sparks?.(s.x, s.y - 26, 4, [0xffffff, 0x38bdf8, 0xfef08a], 35, 95);
          }
          if (e.balloonTankSurrenderT <= 0) {
            this.killEnemy(s, true);
            continue;
          }
        } else {
          // Slow inflatable drift toward Pavel (or bouncy hop wobble)
          const ang = Math.atan2(py - s.y, px - s.x);
          const bounceSpeedMul = (e.balloonTankBounceT ?? 0) > 0 ? 1.45 : 1;
          vx = Math.cos(ang) * e.speed * bounceSpeedMul;
          vy = Math.sin(ang) * e.speed * bounceSpeedMul;

          // Whistling air-leak puffs once poked!
          if (e.balloonTankStage === "leaking" || e.balloonTankStage === "sagging") {
            e.balloonTankLeakFxCd = (e.balloonTankLeakFxCd ?? 0.25) - dt;
            if (e.balloonTankLeakFxCd <= 0) {
              e.balloonTankLeakFxCd = e.balloonTankStage === "sagging" ? 0.18 : 0.34;
              this.ctx.sparks?.(
                s.x + (e.face < 0 ? 28 : -28),
                s.y - 8,
                3,
                [0x38bdf8, 0xe0f2fe],
                45,
                115,
              );
            }
          }

          if ((e.balloonTankWindup ?? 0) > 0 && e.balloonTankActiveAttack) {
            e.balloonTankWindup = Math.max(0, e.balloonTankWindup! - dt);
            vx *= 0.35;
            vy *= 0.35;
            if (e.balloonTankWindup <= 0) {
              const atk = e.balloonTankActiveAttack;
              e.balloonTankActiveAttack = null;
              this.executeBalloonTankAttack(s, e, atk, px, py);
            }
          } else {
            e.balloonTankAttackCd = (e.balloonTankAttackCd ?? 1.6) - dt;
            if (e.balloonTankAttackCd <= 0) {
              const nextAtk = selectNextBalloonTankAttack({
                attackIdx: e.balloonTankAttackIdx ?? 0,
                lastAttack: e.balloonTankLastAttack ?? null,
              });
              this.beginBalloonTankAttack(s, e, nextAtk, px, py);
            }
          }
          e.face = px < s.x ? -1 : 1;
        }
      } else if (e.kind === "historian_vlad") {
        // MISSION 10 BOSS: BODY DOUBLE #8 ("HISTORIAN VLAD") — 5-Floor Collapsing Skyscraper
        if ((e.historianCollapseT ?? 0) > 0) {
          e.historianCollapseT = Math.max(0, (e.historianCollapseT ?? 0) - dt);
          vx = 0;
          vy = 0;
        } else if ((e.historianStaggerT ?? 0) > 0) {
          e.historianStaggerT = Math.max(0, (e.historianStaggerT ?? 0) - dt);
          e.historianWhirlpoolT = Math.max(0, (e.historianWhirlpoolT ?? 0) - dt);
          vx = 0;
          vy = 0;
        } else {
          const floor = e.historianFloor ?? getHistorianFloor(e.hp / Math.max(1, e.max));
          e.historianFloor = floor;
          if (e.historianHotlineActive) {
            e.historianCallTimer = (e.historianCallTimer ?? 0) + dt;
            e.historianHotlineCd = Math.max(0, (e.historianHotlineCd ?? 0) - dt);
            // Check Washing Machine Decoy intercept ("WHIRLPOOL SUMMIT!")
            const decoy = this.ctx.decoy.active
              ? { x: this.ctx.decoy.x, y: this.ctx.decoy.y }
              : null;
            if (decoy && Math.hypot(decoy.x - s.x, decoy.y - s.y) <= 260) {
              this.triggerHistorianWhirlpool();
            } else if (e.historianHotlineCd <= 0) {
              e.historianHotlineActive = false;
              e.historianHotlineCd = HISTORIAN_HOTLINE_REDIAL_SEC;
            }
          } else {
            e.historianHotlineCd = Math.max(0, (e.historianHotlineCd ?? 0) - dt);
            if (e.historianHotlineCd <= 0 && (floor === 5 || floor === 4 || floor === 1)) {
              e.historianHotlineActive = true;
              e.historianHotlineCd = HISTORIAN_HOTLINE_DURATION_SEC;
              synth.hotlineRing();
              const mq = pick(HISTORIAN_COPY.macronQuotes, getLocale());
              this.ctx.floater(s.x, s.y - 102, mq[0] ?? "ALLO?!", "#38bdf8");
            }
          }
          if ((e.historianSpotlightT ?? 0) > 0) {
            e.historianSpotlightT = Math.max(0, (e.historianSpotlightT ?? 0) - dt);
            e.historianSpotlightAng = (e.historianSpotlightAng ?? 0) + dt * 1.15;
          }
          const spd = getHistorianMoveSpeed({
            floor,
            hotlineActive: Boolean(e.historianHotlineActive),
            staggered: false,
          });
          const ang = Math.atan2(py - s.y, px - s.x);
          vx = Math.cos(ang) * spd;
          vy = Math.sin(ang) * spd;
          e.historianAttackCd = (e.historianAttackCd ?? 1.8) - dt;
          if (e.historianAttackCd <= 0) {
            e.historianAttackCd = Math.max(1.8, 3.0 - (5 - floor) * 0.25);
            const nextAtk = selectHistorianAttack({
              floor,
              attackIndex: e.historianAttackIndex ?? 0,
              lastAttack: e.historianLastAttack ?? null,
            });
            this.executeHistorianAttack(s, e, nextAtk, px, py);
          }
        }
        e.face = px < s.x ? -1 : 1;
      } else if (e.kind === "seagal") {
        // MISSION 12 TRUE FINALE BOSS: GRANDMASTER STEVEN SEAGAL (3-Phase Chair-Fu -> Direct-to-DVD -> Standing)
        const phase: SeagalPhase = e.seagalPhase ?? getSeagalPhase(e.hp, e.max);
        if (e.seagalDefeated) {
          e.seagalDefeatT = Math.max(0, (e.seagalDefeatT ?? 0) - dt);
          vx = 0;
          vy = 0;
          s.setAlpha(Math.max(0.25, (e.seagalDefeatT ?? 0) / SEAGAL_DEFEAT_SEQUENCE_SEC));
        } else {
          if ((e.seagalPassportOrbs ?? 0) > 0) {
            e.seagalPassportAng = (e.seagalPassportAng ?? 0) + SEAGAL_PASSPORT_ORBIT_SPEED * dt;
          }
          e.seagalQuoteCd = (e.seagalQuoteCd ?? 5.5) - dt;
          if (e.seagalQuoteCd <= 0) {
            e.seagalQuoteCd = 7.0;
            const qIdx = (e.seagalQuoteIdx ?? 0) + 1;
            e.seagalQuoteIdx = qIdx;
            this.ctx.floater(s.x, s.y - 108, getSeagalQuote(phase, qIdx, getLocale()), "#facc15");
          }

          if ((e.seagalStaggerT ?? 0) > 0) {
            e.seagalStaggerT = Math.max(0, (e.seagalStaggerT ?? 0) - dt);
            vx = 0;
            vy = 0;
          } else if ((e.seagalCarrotT ?? 0) > 0) {
            e.seagalCarrotT = Math.max(0, (e.seagalCarrotT ?? 0) - dt);
            vx = 0;
            vy = 0;
            if (e.seagalCarrotT <= 0) {
              const healAmt = Math.round(e.max * SEAGAL_CARROT_HEAL_RATIO);
              e.hp = Math.min(e.max, e.hp + healAmt);
              this.ctx.floater(s.x, s.y - 102, `+${healAmt} CARROT HEAL!`, "#22c55e");
            }
          } else if ((e.seagalWindup ?? 0) > 0) {
            e.seagalWindup = Math.max(0, (e.seagalWindup ?? 0) - dt);
            vx = 0;
            vy = 0;
            if (e.seagalWindup <= 0) {
              e.seagalChargeLeft = SEAGAL_CHARGE_DURATION_SEC;
            }
          } else if ((e.seagalChargeLeft ?? 0) > 0) {
            e.seagalChargeLeft = Math.max(0, (e.seagalChargeLeft ?? 0) - dt);
            vx = e.seagalChargeVx ?? 0;
            vy = e.seagalChargeVy ?? 0;
            const decoy = this.ctx.decoy;
            if (
              shouldTriggerBullshidoSelfThrow({
                charging: true,
                bossX: s.x,
                bossY: s.y,
                decoyX: decoy?.x ?? 0,
                decoyY: decoy?.y ?? 0,
                decoyActive: Boolean(decoy?.active),
              })
            ) {
              this.triggerSeagalStagger("decoy");
              vx = 0;
              vy = 0;
            }
          } else {
            const spd = getSeagalMoveSpeed({
              phase,
              stunned: false,
              charging: false,
              channelingCarrot: false,
            });
            const ang = Math.atan2(py - s.y, px - s.x);
            vx = Math.cos(ang) * spd;
            vy = Math.sin(ang) * spd;
            e.seagalAttackCd = (e.seagalAttackCd ?? 1.8) - dt;
            if (e.seagalAttackCd <= 0) {
              e.seagalAttackCd = phase === 3 ? 2.1 : phase === 2 ? 2.4 : 2.7;
              const nextAtk = pickSeagalAttack({
                phase,
                attackIndex: e.seagalAttackIndex ?? 0,
                lastAttack: e.seagalLastAttack ?? null,
                hpRatio: e.hp / Math.max(1, e.max),
                passportOrbsActive: e.seagalPassportOrbs ?? 0,
              });
              this.executeSeagalAttack(s, e, nextAtk, px, py);
            }
          }
        }
        e.face = px < s.x ? -1 : 1;
      } else if (e.kind === "vladimir") {
        // MISSION 10 FINAL BOSS: VLADIMÍR, PÁN DLOUHÉHO STOLU (3-Phase Encounter + Clones + Rocket Escape)
        if (e.vladimirEscaping) {
          // Comical rocket launch straight up off the top of the screen!
          e.vladimirEscapeT = Math.max(0, (e.vladimirEscapeT ?? 0) - dt);
          vx = 0;
          vy = -960;
          if (Math.random() < 0.75) {
            this.ctx.sparks?.(s.x, s.y + 42, 4, [0xffd60a, 0xff6b00, 0xffffff], 60, 180);
          }
          if (e.vladimirEscapeT <= 0) {
            s.setVisible(false);
            vy = 0;
          }
        } else if (e.vladimirClone) {
          // Phase 3 Body-Double Clone: strides confidently toward Pavel & fires spiral bullets (does NOT panic!)
          const ang = Math.atan2(py - s.y, px - s.x);
          const orbitAng = ang + ((e.vladimirCloneIdx ?? 1) % 2 === 0 ? 0.55 : -0.55);
          const dP = Math.hypot(px - s.x, py - s.y);
          const moveAng = dP > 240 ? ang : orbitAng;
          vx = Math.cos(moveAng) * 116;
          vy = Math.sin(moveAng) * 116;
          e.vladimirSpiralCd = (e.vladimirSpiralCd ?? 1.8) - dt;
          if (e.vladimirSpiralCd <= 0) {
            e.vladimirSpiralCd = 2.2;
            const sa = (e.vladimirSpiralAngle ?? 0) + 0.55;
            e.vladimirSpiralAngle = sa;
            for (let k = 0; k < 4; k++) {
              const bAng = sa + (k * Math.PI) / 2;
              this.ctx.shoot(
                s.x,
                s.y,
                bAng,
                215,
                Math.round(11 * this.damageScale()),
                1,
                false,
                `fake_bubble_${getLocale()}`,
                4.2,
                0,
                false,
              );
            }
          }
          e.face = px < s.x ? -1 : 1;
        } else {
          // Real Vladimír! Check phase transitions
          const targetPhase = getVladimirPhase(e.hp, e.max);
          if (targetPhase === 2 && (e.vladimirPhase ?? 1) < 2) {
            this.enterVladimirPhase2(s, e);
          } else if (targetPhase === 3 && (e.vladimirPhase ?? 1) < 3) {
            this.enterVladimirPhase3(s, e);
          }

          const phase: VladimirPhase = e.vladimirPhase ?? 1;
          if ((e.vladimirStunT ?? 0) > 0) {
            e.vladimirStunT = Math.max(0, e.vladimirStunT! - dt);
          }
          const stunned = (e.vladimirStunT ?? 0) > 0;

          // Periodic Czech parody taunt
          e.vladimirQuoteCd = (e.vladimirQuoteCd ?? 7.5) - dt;
          if (e.vladimirQuoteCd <= 0 && !stunned) {
            e.vladimirQuoteCd = 8.2;
            const qi = (e.vladimirQuoteIdx ?? 0) + 1;
            e.vladimirQuoteIdx = qi;
            this.ctx.comic?.(s.x, s.y - 120, `"${getVladimirQuote(phase, qi)}"`, "#ffd60a");
          }

          if (phase === 1) {
            // PHASE 1: Gilded throne + welded rotating long white table + 3 orbiting washing machines + Red Line bluff + FAKE bubbles
            const spd = getVladimirMoveSpeed({
              phase: 1,
              stunned,
              dashing: false,
              panicking: false,
            });
            const toCenterAng = Math.atan2(1800 - s.y, 1800 - s.x);
            const distCenter = Math.hypot(1800 - s.x, 1800 - s.y);
            if (distCenter > 40) {
              vx = Math.cos(toCenterAng) * spd;
              vy = Math.sin(toCenterAng) * spd;
            } else {
              const toP = Math.atan2(py - s.y, px - s.x);
              vx = Math.cos(toP) * spd * 0.45;
              vy = Math.sin(toP) * spd * 0.45;
            }

            if (!stunned) {
              e.vladimirTableAngle =
                (e.vladimirTableAngle ?? 0) + VLADIMIR_LONG_TABLE_ROT_SPEED * dt;
              e.vladimirWasherAngle =
                (e.vladimirWasherAngle ?? 0) + VLADIMIR_WASHER_ORBIT_SPEED * dt;
            }

            // Update orbiting washing machines & respawn if all 3 destroyed
            let aliveWashers = 0;
            for (let wi = 0; wi < this.vladimirWashers.length; wi++) {
              const w = this.vladimirWashers[wi]!;
              if (!w.active) continue;
              aliveWashers++;
              const pos = computeWasherOrbitPos(s.x, s.y, e.vladimirWasherAngle ?? 0, wi);
              w.x = pos.x;
              w.y = pos.y;
              if (w.sprite) {
                w.sprite.setPosition(pos.x, pos.y).setDepth(pos.y).setVisible(true);
              }
            }
            if (aliveWashers === 0) {
              e.vladimirWasherRespawnCd =
                (e.vladimirWasherRespawnCd ?? VLADIMIR_WASHER_RESPAWN_SEC) - dt;
              if (e.vladimirWasherRespawnCd <= 0) {
                this.initVladimirWashers(s.x, s.y);
                this.ctx.floater(
                  s.x,
                  s.y - 115,
                  pick(ENEMY_COPY.vladimirNewWashers, getLocale()),
                  "#38bdf8",
                );
              }
            }

            // Long White Table sweep collision against Pavel
            if (
              !stunned &&
              !isStealth &&
              this.ctx.getDashT() <= 0 &&
              this.vladimirTableHitCd <= 0 &&
              this.ctx.isAlive()
            ) {
              const sweep = computeLongTableSweepHit({
                bossX: s.x,
                bossY: s.y,
                tableAngle: e.vladimirTableAngle ?? 0,
                targetX: px,
                targetY: py,
                targetRadius: 22,
              });
              if (sweep.hit) {
                this.vladimirTableHitCd = 0.75;
                this.ctx.hurtPlayer(
                  Math.round(VLADIMIR_LONG_TABLE_DAMAGE * this.damageScale()),
                  false,
                  true,
                );
                const pBody = this.ctx.player.body as Phaser.Physics.Arcade.Body | null;
                if (pBody) {
                  pBody.setVelocity(sweep.pushX * 360, sweep.pushY * 360);
                }
                this.ctx.floater(
                  px,
                  py - 46,
                  pick(ENEMY_COPY.vladimirLongTableHit, getLocale()),
                  "#ffe66d",
                );
              }
            }

            // Red Line Bluff trigger
            if (!stunned && !this.vladimirRedLine.active) {
              e.vladimirRedLineCd = (e.vladimirRedLineCd ?? 5.5) - dt;
              if (e.vladimirRedLineCd <= 0) {
                e.vladimirRedLineCd = 7.4;
                this.triggerVladimirRedLine();
              }
            }

            // Slow translucent "FAKE" bubble projectiles
            if (!stunned) {
              e.vladimirBubbleCd = (e.vladimirBubbleCd ?? 2.4) - dt;
              if (e.vladimirBubbleCd <= 0) {
                e.vladimirBubbleCd = 2.4;
                const aim = Math.atan2(py - s.y, px - s.x);
                for (let k = -1; k <= 1; k++) {
                  this.ctx.shoot(
                    s.x,
                    s.y - 18,
                    aim + k * 0.28,
                    175,
                    Math.round(14 * this.damageScale()),
                    1,
                    false,
                    `fake_bubble_${getLocale()}`,
                    5.4,
                    0,
                    false,
                  );
                }
              }
            }
          } else if (phase === 2) {
            // PHASE 2: Třídenní operace countdown + Mecha-Medvěd dashes + Black diesel smoke + 12s Blue-Yellow Tractor!
            const td = stepThreeDayCountdown(
              e.vladimirThreeDayT ?? VLADIMIR_THREE_DAY_CYCLE_SEC,
              dt,
            );
            e.vladimirThreeDayT = td.nextRemainingSec;
            if (td.resetTriggered) {
              synth.threeDayReset();
              this.ctx.banner?.("ZBÝVÁ: 3 DNY! RESET — POSILY NA CESTĚ!", "#ff9e00");
              for (let r = 0; r < 4; r++) {
                const ang = (r / 4) * Math.PI * 2 + 0.3;
                this.birth(
                  "conscript",
                  clamp(1800 + Math.cos(ang) * 560, 1020, 2580),
                  clamp(1800 + Math.sin(ang) * 420, 1240, 2360),
                );
              }
              for (let r = 0; r < 2; r++) {
                const ang = r * Math.PI + 0.9;
                this.birth(
                  "scooter",
                  clamp(1800 + Math.cos(ang) * 540, 1020, 2580),
                  clamp(1800 + Math.sin(ang) * 400, 1240, 2360),
                );
              }
            }

            // Friendly Blue-Yellow Tractor every 12 seconds!
            if (!this.vladimirTractor.active && this.vladimirTractor.warningT <= 0) {
              e.vladimirTractorCd = (e.vladimirTractorCd ?? VLADIMIR_TRACTOR_INTERVAL_SEC) - dt;
              if (e.vladimirTractorCd <= 0) {
                e.vladimirTractorCd = VLADIMIR_TRACTOR_INTERVAL_SEC;
                this.triggerVladimirTractor(false);
              }
            }

            // Black diesel exhaust smoke trail
            e.vladimirBearSmokeCd =
              (e.vladimirBearSmokeCd ?? VLADIMIR_BEAR_SMOKE_INTERVAL_SEC) - dt;
            if (e.vladimirBearSmokeCd <= 0) {
              e.vladimirBearSmokeCd = VLADIMIR_BEAR_SMOKE_INTERVAL_SEC;
              if (this.vladimirBearSmoke.length < 28) {
                this.vladimirBearSmoke.push({
                  x: s.x - e.face * 34 + (Math.random() - 0.5) * 18,
                  y: s.y + 18 + (Math.random() - 0.5) * 12,
                  life: VLADIMIR_BEAR_SMOKE_LIFE_SEC,
                  maxLife: VLADIMIR_BEAR_SMOKE_LIFE_SEC,
                  radius: 24,
                });
              }
            }

            if (stunned) {
              vx = 0;
              vy = 0;
            } else if ((e.vladimirBearDashLeft ?? 0) > 0) {
              e.vladimirBearDashLeft = Math.max(0, e.vladimirBearDashLeft! - dt);
              vx = e.vladimirBearDashVx ?? 0;
              vy = e.vladimirBearDashVy ?? 0;
              // Baiting Mecha-Bear dash into Pavel's Washing Machine Decoy triggers PRAČKOVÁ PAST stun!
              if (lure && Math.hypot(s.x - this.ctx.decoy.x, s.y - this.ctx.decoy.y) <= 92) {
                e.vladimirBearDashLeft = 0;
                e.vladimirStunT =
                  2.2 * computeVeraStaggerDurationMul(this.ctx.getVeraRank?.() ?? 0);
                this.ctx.explode(this.ctx.decoy.x, this.ctx.decoy.y, 1.4, "vehicle");
                this.ctx.banner?.("PRAČKOVÁ PAST! MECHA-MEDVĚD OMRÁČEN!", "#00f5d4");
                this.ctx.onBossCounterplayRefund?.(s.x, s.y, 0.35);
              }
            } else if ((e.vladimirBearDashWindup ?? 0) > 0) {
              e.vladimirBearDashWindup = Math.max(0, e.vladimirBearDashWindup! - dt);
              vx = 0;
              vy = 0;
              if (e.vladimirBearDashWindup <= 0) {
                const ang = e.vladimirBearDashAng ?? Math.atan2(py - s.y, px - s.x);
                e.vladimirBearDashVx = Math.cos(ang) * VLADIMIR_BEAR_DASH_SPEED;
                e.vladimirBearDashVy = Math.sin(ang) * VLADIMIR_BEAR_DASH_SPEED;
                e.vladimirBearDashLeft = VLADIMIR_BEAR_DASH_DURATION_SEC;
                e.vladimirBearDashCd = 3.6;
                synth.siren();
                this.ctx.floater(
                  s.x,
                  s.y - 118,
                  pick(ENEMY_COPY.vladimirBearAttacks, getLocale()),
                  "#ff5400",
                );
              }
            } else {
              const spd = getVladimirMoveSpeed({
                phase: 2,
                stunned: false,
                dashing: false,
                panicking: false,
              });
              const ang = Math.atan2(py - s.y, px - s.x);
              vx = Math.cos(ang) * spd;
              vy = Math.sin(ang) * spd;
              e.vladimirBearDashCd = (e.vladimirBearDashCd ?? 3.2) - dt;
              if (e.vladimirBearDashCd <= 0) {
                e.vladimirBearDashWindup = VLADIMIR_BEAR_DASH_WINDUP_SEC;
                e.vladimirBearDashAng = ang;
              }
            }
          } else {
            // PHASE 3: Bunkr a 5 dvojníků! Real Vladimír panics and backs away when Pavel approaches!
            const realBeh = computePhase3RealBehavior({
              bossX: s.x,
              bossY: s.y,
              playerX: px,
              playerY: py,
            });
            e.vladimirPanicking = realBeh.panicking;
            const spd = getVladimirMoveSpeed({
              phase: 3,
              stunned,
              dashing: false,
              panicking: realBeh.panicking,
            });
            if (realBeh.panicking) {
              vx = realBeh.vxDir * spd;
              vy = realBeh.vyDir * spd;
              if (Math.random() < 0.03) {
                this.ctx.floater(
                  s.x,
                  s.y - 64,
                  pick(ENEMY_COPY.vladimirBackingAway, getLocale()),
                  "#38bdf8",
                );
              }
            } else {
              const orbitAng = Math.atan2(1800 - s.y, 1800 - s.x) + 0.9;
              vx = Math.cos(orbitAng) * spd * 0.72;
              vy = Math.sin(orbitAng) * spd * 0.72;
            }

            // Keep inside Golden Marble Hall walls
            if (s.x < 1060 && vx < 0) vx = Math.abs(vx);
            if (s.x > 2540 && vx > 0) vx = -Math.abs(vx);
            if (s.y < 1260 && vy < 0) vy = Math.abs(vy);
            if (s.y > 2340 && vy > 0) vy = -Math.abs(vy);

            // Bullet-hell spiral
            if (!stunned) {
              e.vladimirSpiralCd = (e.vladimirSpiralCd ?? 1.5) - dt;
              if (e.vladimirSpiralCd <= 0) {
                e.vladimirSpiralCd = 1.65;
                const sa = (e.vladimirSpiralAngle ?? 0) + 0.42;
                e.vladimirSpiralAngle = sa;
                for (let k = 0; k < 6; k++) {
                  const bAng = sa + (k * Math.PI) / 3;
                  this.ctx.shoot(
                    s.x,
                    s.y,
                    bAng,
                    225,
                    Math.round(12 * this.damageScale()),
                    1,
                    false,
                    `fake_bubble_${getLocale()}`,
                    4.4,
                    0,
                    false,
                  );
                }
              }
            }

            // Periodically reopen perimeter Open Windows
            if (this.getActiveVladimirWindowCount() === 0) {
              e.vladimirWindowCd = (e.vladimirWindowCd ?? VLADIMIR_OPEN_WINDOW_COOLDOWN_SEC) - dt;
              if (e.vladimirWindowCd <= 0) {
                e.vladimirWindowCd = VLADIMIR_OPEN_WINDOW_COOLDOWN_SEC;
                this.openVladimirWindows(2);
              }
            }

            // Respawn body-double clones if all 4 were eliminated
            let clonesAlive = 0;
            for (let ci = 0; ci < this.vladimirClones.length; ci++) {
              if (this.vladimirClones[ci]!.active) clonesAlive++;
            }
            if (clonesAlive === 0) {
              e.vladimirCloneRespawnCd =
                (e.vladimirCloneRespawnCd ?? VLADIMIR_CLONE_RESPAWN_SEC) - dt;
              if (e.vladimirCloneRespawnCd <= 0) {
                e.vladimirCloneRespawnCd = VLADIMIR_CLONE_RESPAWN_SEC;
                this.spawnVladimirClones(s.x, s.y);
                this.ctx.banner?.("NOVÍ DVOJNÍCI Z BUNKRU!", "#00f5d4");
              }
            }
          }

          e.face = px < s.x ? -1 : 1;
        }
      } else if (e.kind === "cossack") {
        // Flanker & Skirmisher: fast steampunk Cossack with telegraphed saber lunge
        e.roleCd = Math.max(0, (e.roleCd ?? 0) - dt);
        const pace = (lure ? 1.28 : 1) * speedScale;
        if ((e.roleDashT ?? 0) > 0) {
          e.roleDashT = Math.max(0, e.roleDashT! - dt);
          vx = Math.cos(e.aim) * e.speed * pace * COSSACK_LUNGE_SPEED_MULT;
          vy = Math.sin(e.aim) * e.speed * pace * COSSACK_LUNGE_SPEED_MULT;
        } else if ((e.roleWindupT ?? 0) > 0) {
          e.roleWindupT = Math.max(0, e.roleWindupT! - dt);
          e.aim = Math.atan2(dy, dx);
          vx = Math.cos(e.aim) * e.speed * pace * 0.35;
          vy = Math.sin(e.aim) * e.speed * pace * 0.35;
          if (e.roleWindupT <= 0) {
            e.roleDashT = COSSACK_LUNGE_DURATION_SEC;
            e.roleCd = COSSACK_LUNGE_CD_SEC;
            this.ctx.sparks?.(s.x, s.y - 8, 4, [0xfacc15, 0xfb923c], 35, 95);
          }
        } else {
          if (
            distSq < 185 * 185 &&
            (e.roleCd ?? 0) <= 0 &&
            tryAcquireAttackToken(this.tokenPool, "flanker_skirmisher")
          ) {
            e.roleWindupT = COSSACK_LUNGE_WINDUP_SEC;
            e.aim = Math.atan2(dy, dx);
          }
          const ang = Math.atan2(dy, dx) + Math.sin(timeSurvived * 8 + e.id) * 0.2;
          vx = Math.cos(ang) * e.speed * pace;
          vy = Math.sin(ang) * e.speed * pace;
          e.aim = ang;
        }
        e.face = vx < 0 ? -1 : 1;
      } else if (e.kind === "matryoshka" || e.kind === "matryoshka_mini") {
        // Bouncing suicide Matryoshka dolls charging straight toward target
        const wobble =
          Math.sin(timeSurvived * (e.kind === "matryoshka_mini" ? 11 : 7) + e.id) * 0.28;
        const ang = Math.atan2(dy, dx) + wobble;
        const pace = (lure ? 1.3 : 1) * speedScale;
        vx = Math.cos(ang) * e.speed * pace;
        vy = Math.sin(ang) * e.speed * pace;
        e.aim = ang;
        e.face = vx < 0 ? -1 : 1;
      } else if (e.kind === "sapling") {
        // Walking Tree Sapling: agile uprooted birch skirmisher with root-hop burst
        e.roleCd = Math.max(0, (e.roleCd ?? 0) - dt);
        const pace = (lure ? 1.32 : 1) * speedScale;
        if ((e.roleDashT ?? 0) > 0) {
          e.roleDashT = Math.max(0, e.roleDashT! - dt);
          vx = Math.cos(e.aim) * e.speed * pace * SAPLING_HOP_SPEED_MULT;
          vy = Math.sin(e.aim) * e.speed * pace * SAPLING_HOP_SPEED_MULT;
        } else if ((e.roleWindupT ?? 0) > 0) {
          e.roleWindupT = Math.max(0, e.roleWindupT! - dt);
          e.aim = Math.atan2(dy, dx);
          vx = Math.cos(e.aim) * e.speed * pace * 0.3;
          vy = Math.sin(e.aim) * e.speed * pace * 0.3;
          if (e.roleWindupT <= 0) {
            e.roleDashT = SAPLING_HOP_DURATION_SEC;
            e.roleCd = SAPLING_HOP_CD_SEC;
          }
        } else {
          if (
            distSq < 210 * 210 &&
            (e.roleCd ?? 0) <= 0 &&
            tryAcquireAttackToken(this.tokenPool, "flanker_skirmisher")
          ) {
            e.roleWindupT = SAPLING_HOP_WINDUP_SEC;
            e.aim = Math.atan2(dy, dx);
          }
          const weave = Math.sin(timeSurvived * 6.5 + e.id * 1.3) * 0.42;
          const ang = Math.atan2(dy, dx) + weave;
          vx = Math.cos(ang) * e.speed * pace;
          vy = Math.sin(ang) * e.speed * pace;
          e.aim = ang;
        }
        e.face = vx < 0 ? -1 : 1;
      } else if (e.kind === "cart" && !lure) {
        vx = e.vx * speedScale;
        vy = e.vy * speedScale;
        e.face = vx < 0 ? -1 : 1;
      } else if (e.kind === "scooter") {
        const weave = Math.sin(timeSurvived * 7.5 + e.id) * 0.32;
        const baseAng = Math.atan2(dy, dx);
        const ang =
          distSq > 135 * 135
            ? computeScooterFlankAngle(baseAng, e.id) + weave * 0.5
            : baseAng + weave;
        const pace = (lure ? 1.35 : 1) * speedScale;
        vx = Math.cos(ang) * e.speed * pace;
        vy = Math.sin(ang) * e.speed * pace;
        e.aim = ang;
        e.face = vx < 0 ? -1 : 1;
      } else if (e.kind === "bukhanka") {
        const desired = Math.atan2(dy, dx);
        e.aim = this.turnToward(e.aim, desired, 1.55 * dt);
        const pace = (lure ? 1.25 : 1) * speedScale;
        if ((e.roleWindupT ?? 0) > 0) {
          e.roleWindupT = Math.max(0, e.roleWindupT! - dt);
          vx = Math.cos(e.aim) * e.speed * pace * 0.22;
          vy = Math.sin(e.aim) * e.speed * pace * 0.22;
          if (e.roleWindupT <= 0 && !e.roleFlaged) {
            e.roleFlaged = true;
            this.birth("conscript", clamp(s.x - 24, 140, 3460), clamp(s.y + 18, 140, 3460));
            this.birth("conscript", clamp(s.x + 24, 140, 3460), clamp(s.y + 18, 140, 3460));
            this.birth("riot", clamp(s.x, 140, 3460), clamp(s.y + 24, 140, 3460));
            this.ctx.floater(
              s.x,
              s.y - 36,
              pick(ENEMY_COPY.bukhankaDeployed, getLocale()),
              "#fbbf24",
            );
          }
        } else {
          if (
            !e.roleFlaged &&
            !lure &&
            distSq < BUKHANKA_UNLOAD_RANGE * BUKHANKA_UNLOAD_RANGE &&
            tryAcquireAttackToken(this.tokenPool, "swarm_rusher")
          ) {
            e.roleWindupT = BUKHANKA_UNLOAD_WINDUP_SEC;
          }
          vx = Math.cos(e.aim) * e.speed * pace;
          vy = Math.sin(e.aim) * e.speed * pace;
        }
        e.face = vx < 0 ? -1 : 1;
      } else if (e.kind === "mtlb") {
        const desired = Math.atan2(dy, dx);
        e.aim = this.turnToward(e.aim, desired, 1.05 * dt);
        vx = Math.cos(e.aim) * e.speed * bonus;
        vy = Math.sin(e.aim) * e.speed * bonus;
        e.face = vx < 0 ? -1 : 1;
        if ((e.roleWindupT ?? 0) > 0) {
          e.roleWindupT = Math.max(0, e.roleWindupT! - dt);
          vx *= 0.45;
          vy *= 0.45;
          if (e.roleWindupT <= 0) {
            const fireAng = e.roleDirX ?? Math.atan2(ty - s.y, tx - s.x);
            for (const offset of [-0.11, 0, 0.11]) {
              const shot = this.ctx.shoot(
                s.x + e.face * 18,
                s.y - 18,
                fireAng + offset,
                225,
                11 * this.damageScale(),
                1,
                false,
                "bullet",
                1.6,
                0,
                false,
              );
              shot?.setTint(0xffaa00);
            }
          }
        } else {
          e.shoot -= dt;
          if (e.shoot <= 0 && tryAcquireAttackToken(this.tokenPool, "ranged_suppression")) {
            e.shoot = 2.0 + Math.random() * 0.6;
            e.roleWindupT = MTLB_SIGHTLINE_WINDUP_SEC;
            e.roleDirX = Math.atan2(ty - s.y, tx - s.x);
          }
        }
      } else if (e.kind === "turtle") {
        e.turtleArmorCrackedT = Math.max(0, (e.turtleArmorCrackedT ?? 0) - dt);
        if (Math.abs(dx) > Math.abs(dy)) {
          e.axis = "h";
          e.face = dx < 0 ? -1 : 1;
          vx = e.face * e.speed * bonus;
          vy = 0;
        } else {
          e.axis = "v";
          e.face = dy === 0 ? e.face : 1;
          vx = 0;
          vy = Math.sign(dy || 1) * e.speed * bonus;
        }
      } else if (e.kind === "tiktok" && !lure) {
        if (e.tiktokPoserOnly) {
          // Kadyrov's TikTok Prapor summon: NEVER shoots Pavel! Lines up center-screen, poses with RPGs,
          // blinds Pavel with selfie camera flashes, and physically blocks/shoves his movement lane!
          const poseX = e.tiktokPoseX ?? px;
          const poseY = e.tiktokPoseY ?? py;
          const pdx = poseX - s.x;
          const pdy = poseY - s.y;
          const pDist = Math.hypot(pdx, pdy);
          if (pDist > 16) {
            const poseSpd = e.speed * 1.45 * speedScale;
            vx = (pdx / pDist) * poseSpd;
            vy = (pdy / pDist) * poseSpd;
            e.face = vx < 0 ? -1 : 1;
          } else {
            vx = 0;
            vy = 0;
            e.face = px < s.x ? -1 : 1;
          }

          if ((e.tiktokFlashVisT ?? 0) > 0) {
            e.tiktokFlashVisT = Math.max(0, e.tiktokFlashVisT! - dt);
          }
          e.tiktokFlashCd = (e.tiktokFlashCd ?? 1.6) - dt;
          if (e.tiktokFlashCd <= 0) {
            e.tiktokFlashCd = 1.7 + Math.random() * 0.6;
            e.tiktokFlashVisT = 0.45;
            const dPlayer = Math.hypot(px - s.x, py - s.y);
            if (dPlayer <= 175 && !isStealth) {
              this.selfieFlashLingerT = Math.max(this.selfieFlashLingerT, 0.55);
              this.ctx.triggerSelfieFlash?.(0.55);
              this.ctx.floater(s.x, s.y - 36, pick(ENEMY_COPY.selfieFlash, getLocale()), "#ffffff");
            }
          }

          e.tiktokBumpCd = Math.max(0, (e.tiktokBumpCd ?? 0) - dt);
          const bumpDist = Math.hypot(px - s.x, py - s.y);
          if (bumpDist < 44 && bumpDist > 1 && e.tiktokBumpCd <= 0 && !isStealth) {
            e.tiktokBumpCd = 0.45;
            const pushAng = Math.atan2(py - s.y, px - s.x);
            const pBody = this.ctx.player.body as Phaser.Physics.Arcade.Body | null;
            if (pBody) {
              pBody.setVelocity(Math.cos(pushAng) * 240, Math.sin(pushAng) * 240);
            }
            this.ctx.floater(
              s.x,
              s.y - 32,
              pick(ENEMY_COPY.selfiePoseDodge, getLocale()),
              "#38bdf8",
            );
          }
        } else if ((e.roleWindupT ?? 0) > 0) {
          e.roleWindupT = Math.max(0, e.roleWindupT! - dt);
          vx = 0;
          vy = 0;
          if (e.roleWindupT <= 0) {
            const baseAng = e.roleDirX ?? Math.atan2(ty - s.y, tx - s.x);
            for (const off of [-0.08, 0.08]) {
              const shot = this.ctx.shoot(
                s.x,
                s.y,
                baseAng + off,
                210,
                10 * this.damageScale(),
                1,
                false,
                "bullet",
                1.45,
                0,
                false,
              );
              shot?.setTint(0xff5a36);
            }
          }
        } else {
          e.shoot -= dt;
          if (e.shoot > 0.42) {
            const len = Math.sqrt(distSq) || 1;
            vx = (dx / len) * e.speed * speedScale;
            vy = (dy / len) * e.speed * speedScale;
            e.face = vx < 0 ? -1 : 1;
          } else if (e.shoot <= 0 && tryAcquireAttackToken(this.tokenPool, "ranged_suppression")) {
            e.roleWindupT = TIKTOK_RINGLIGHT_WINDUP_SEC;
            e.roleDirX = Math.atan2(ty - s.y, tx - s.x);
            e.shoot = 1.35 + Math.random() * 0.8;
          }
        }
      } else if (e.kind === "riot") {
        const desired = Math.atan2(dy, dx);
        e.aim = this.turnToward(e.aim, desired, 0.85 * dt);
        const pace = (lure ? 1.15 : 1) * speedScale;
        vx = Math.cos(e.aim) * e.speed * pace;
        vy = Math.sin(e.aim) * e.speed * pace;
        e.face = vx < 0 ? -1 : 1;
      } else if (e.kind === "bodyguard") {
        // FSO Bodyguard: steps toward VIPs or Pavel, charges in a telegraphed Briefcase Shoulder-Check
        if ((e.bodyguardChargeLeft ?? 0) > 0) {
          e.bodyguardChargeLeft = Math.max(0, (e.bodyguardChargeLeft ?? 0) - dt);
          vx = e.bodyguardChargeVx ?? 0;
          vy = e.bodyguardChargeVy ?? 0;
        } else if ((e.bodyguardChargeWindup ?? 0) > 0) {
          e.bodyguardChargeWindup = Math.max(0, (e.bodyguardChargeWindup ?? 0) - dt);
          vx = 0;
          vy = 0;
          if (e.bodyguardChargeWindup <= 0) {
            const cAng = Math.atan2(dy, dx);
            e.bodyguardChargeVx = Math.cos(cAng) * 280;
            e.bodyguardChargeVy = Math.sin(cAng) * 280;
            e.bodyguardChargeLeft = 0.55;
            synth.bodyguardThud();
          }
        } else {
          const desired = Math.atan2(dy, dx);
          e.aim = this.turnToward(e.aim, desired, 1.25 * dt);
          vx = Math.cos(e.aim) * e.speed * speedScale;
          vy = Math.sin(e.aim) * e.speed * speedScale;
          e.roleCd = Math.max(0, (e.roleCd ?? 2.8) - dt);
          if (
            e.roleCd <= 0 &&
            distSq < 340 * 340 &&
            tryAcquireAttackToken(this.tokenPool, "armored_brawler")
          ) {
            e.bodyguardChargeWindup = 0.65;
            e.roleCd = 4.2;
          }
        }
        e.face = vx < -8 ? -1 : vx > 8 ? 1 : dx < 0 ? -1 : 1;
      } else if (e.kind === "dog") {
        const pDx = px - s.x;
        const pDy = py - s.y;
        const desired = Math.atan2(pDy, pDx);
        const turn = isStealth ? 1.3 : 2.8;
        e.aim = this.turnToward(e.aim, desired, turn * dt);
        const spd = e.speed * speedScale * (isStealth ? 0.72 : 1);
        vx = Math.cos(e.aim) * spd;
        vy = Math.sin(e.aim) * spd;
        e.face = vx < 0 ? -1 : 1;
      } else if (e.kind === "kunoichi") {
        // North Korean Kunoichi: beautiful, fast & dodgy crimson anti-stealth flanker with evasive backflips,
        // 3-kunai fan spreads, and crimson smoke-bomb puffs cleared by Article 5 Ambush!
        const pDx = px - s.x;
        const pDy = py - s.y;
        const pDist = Math.hypot(pDx, pDy) || 1;
        const desired = Math.atan2(pDy, pDx);
        e.kunoichiDodgeCd = Math.max(0, (e.kunoichiDodgeCd ?? 1.6) - dt);

        if ((e.kunoichiDodgeT ?? 0) > 0) {
          e.kunoichiDodgeT = Math.max(0, (e.kunoichiDodgeT ?? 0) - dt);
          vx = e.kunoichiDodgeVx ?? 0;
          vy = e.kunoichiDodgeVy ?? 0;
          s.setAlpha(0.55);
        } else {
          if (s.alpha < 1) s.setAlpha(1);
          if (e.kunoichiDodgeCd <= 0 && pDist < 260) {
            const side = (e.id & 1) === 0 ? 1 : -1;
            const evadeAng = desired + Math.PI * 0.72 * side;
            const evadeSpd = e.speed * speedScale * 2.25;
            e.kunoichiDodgeVx = Math.cos(evadeAng) * evadeSpd;
            e.kunoichiDodgeVy = Math.sin(evadeAng) * evadeSpd;
            e.kunoichiDodgeT = 0.24;
            e.kunoichiDodgeCd = 2.1 + Math.random() * 0.9;
            if (this.kunoichiSmokes.length < 18) {
              this.kunoichiSmokes.push({ x: s.x, y: s.y, radius: 52, life: 4.0 });
            }
            this.ctx.puff?.(s.x, s.y, "smoke", 0.36, s.y - 2);
            vx = e.kunoichiDodgeVx;
            vy = e.kunoichiDodgeVy;
            s.setAlpha(0.55);
          } else {
            const flankDir = (e.id & 1) === 0 ? 1 : -1;
            const weave = Math.sin(timeSurvived * 7.8 + e.id) * 0.45 + flankDir * 0.28;
            const moveAng = desired + weave;
            const spd = e.speed * speedScale * (isStealth ? 0.84 : 1);
            vx = Math.cos(moveAng) * spd;
            vy = Math.sin(moveAng) * spd;
          }
        }
        e.aim = desired;
        e.face = pDx < 0 ? -1 : 1;

        e.shoot -= dt;
        if (e.shoot <= 0 && pDist < 440 && pDist > 60) {
          const kunaiDmg = 10 * this.damageScale();
          const fan = [-0.22, 0, 0.22];
          for (let ki = 0; ki < fan.length; ki++) {
            const sh = this.ctx.shoot(
              s.x,
              s.y,
              desired + fan[ki]!,
              355,
              kunaiDmg,
              1,
              false,
              "shuriken",
              1.65,
              0,
              false,
            );
            if (sh) {
              sh.setTint(0xf43f5e);
              const sbd = sh.getData("bd") as BData | undefined;
              if (sbd) sbd.stealthPiercing = true;
            }
          }
          e.shoot = 2.0 + Math.random() * 0.75;
        }
      } else if (e.kind === "ninja") {
        // North Korean Ninja: agile anti-stealth assassin that ignores the Washing Machine Decoy,
        // shadow-dashes toward Pavel, and hurls stealth-piercing glowing crimson shurikens!
        const pDx = px - s.x;
        const pDy = py - s.y;
        const pDist = Math.hypot(pDx, pDy) || 1;
        const desired = Math.atan2(pDy, pDx);
        e.ninjaDashCd = Math.max(0, (e.ninjaDashCd ?? 1.8) - dt);
        e.ninjaVanishT = Math.max(0, (e.ninjaVanishT ?? 0) - dt);

        if ((e.ninjaDashT ?? 0) > 0) {
          e.ninjaDashT = Math.max(0, (e.ninjaDashT ?? 0) - dt);
          vx = e.ninjaDashVx ?? 0;
          vy = e.ninjaDashVy ?? 0;
          s.setAlpha(0.45);
        } else {
          if (s.alpha < 1 && (e.ninjaVanishT ?? 0) <= 0) s.setAlpha(1);
          if (e.ninjaDashCd <= 0 && pDist < 380 && pDist > 72) {
            const dashAng = desired + (Math.random() - 0.5) * 0.28;
            const dashSpd = e.speed * speedScale * (isStealth ? 1.85 : 2.3);
            e.ninjaDashVx = Math.cos(dashAng) * dashSpd;
            e.ninjaDashVy = Math.sin(dashAng) * dashSpd;
            e.ninjaDashT = 0.25;
            e.ninjaVanishT = 0.3;
            e.ninjaDashCd = 2.4 + Math.random() * 1.1;
            this.ctx.puff?.(s.x, s.y, "tire", 0.32, s.y - 2);
            vx = e.ninjaDashVx;
            vy = e.ninjaDashVy;
            s.setAlpha(0.45);
          } else {
            // Nimble weaving approach toward Pavel
            const weave = Math.sin(timeSurvived * 6.5 + e.id) * 0.32;
            const moveAng = desired + weave;
            const spd = e.speed * speedScale * (isStealth ? 0.78 : 1);
            vx = Math.cos(moveAng) * spd;
            vy = Math.sin(moveAng) * spd;
          }
        }
        e.aim = desired;
        e.face = pDx < 0 ? -1 : 1;

        e.shoot -= dt;
        if (e.shoot <= 0 && pDist < 420 && pDist > 64) {
          const shurikenDmg = 10 * this.damageScale();
          const spread = pDist < 250 ? [-0.14, 0.14] : [0];
          for (let si = 0; si < spread.length; si++) {
            const sh = this.ctx.shoot(
              s.x,
              s.y,
              desired + spread[si]!,
              335,
              shurikenDmg,
              1,
              false,
              "shuriken",
              1.6,
              0,
              false,
            );
            if (sh) {
              const sbd = sh.getData("bd") as BData | undefined;
              if (sbd) sbd.stealthPiercing = true;
            }
          }
          e.shoot = 2.1 + Math.random() * 0.85;
        }
      } else if (e.kind === "bear") {
        // Cossack Bear Cavalry Rider: telegraphed Bear Maul Charge & Honey-Trap Decoy counterplay!
        e.roleCd = Math.max(0, (e.roleCd ?? 0) - dt);
        const desired = Math.atan2(dy, dx);
        if ((e.roleStunT ?? 0) > 0) {
          e.roleStunT = Math.max(0, e.roleStunT! - dt);
          vx = 0;
          vy = 0;
        } else if ((e.roleDashT ?? 0) > 0) {
          e.roleDashT = Math.max(0, e.roleDashT! - dt);
          vx = Math.cos(e.aim) * e.speed * speedScale * BEAR_CHARGE_SPEED_MULT;
          vy = Math.sin(e.aim) * e.speed * speedScale * BEAR_CHARGE_SPEED_MULT;
          if (
            canTriggerBearHoneyTrap(true, false, this.ctx.decoy.active) &&
            Math.hypot(s.x - decoyX, s.y - decoyY) <= 58
          ) {
            e.roleDashT = 0;
            e.roleStunT = BEAR_HONEY_TRAP_STUN_SEC;
            e.roleCd = BEAR_CHARGE_CD_SEC;
            this.ctx.floater(s.x, s.y - 42, pick(ENEMY_COPY.bearHoneyTrap, getLocale()), "#00f5d4");
            this.ctx.sparks?.(s.x, s.y - 12, 6, [0x00f5d4, 0xfacc15], 40, 110);
          }
        } else if ((e.roleWindupT ?? 0) > 0) {
          e.roleWindupT = Math.max(0, e.roleWindupT! - dt);
          e.aim = this.turnToward(e.aim, desired, 3.0 * dt);
          vx = Math.cos(e.aim) * e.speed * speedScale * 0.35;
          vy = Math.sin(e.aim) * e.speed * speedScale * 0.35;
          if (e.roleWindupT <= 0) {
            e.roleDashT = BEAR_CHARGE_DURATION_SEC;
            e.roleCd = BEAR_CHARGE_CD_SEC;
          }
        } else {
          if (
            distSq < 255 * 255 &&
            (e.roleCd ?? 0) <= 0 &&
            tryAcquireAttackToken(this.tokenPool, "armored_brawler")
          ) {
            e.roleWindupT = BEAR_CHARGE_WINDUP_SEC;
          }
          e.aim = this.turnToward(e.aim, desired, 2.35 * dt);
          const gallopSurge = 1 + 0.22 * Math.max(0, Math.sin(timeSurvived * 7.2 + e.id));
          const pace = (lure ? 1.32 : 1) * speedScale * gallopSurge;
          vx = Math.cos(e.aim) * e.speed * pace;
          vy = Math.sin(e.aim) * e.speed * pace;
        }
        e.face = vx < 0 ? -1 : 1;
      } else if (e.kind === "kamikaze") {
        if ((e.roleWindupT ?? 0) > 0) {
          e.roleWindupT = Math.max(0, e.roleWindupT! - dt);
          if (e.roleWindupT <= 0) {
            e.roleDashT = 1.2;
          }
        } else if (
          !e.roleFlaged &&
          distSq < 185 * 185 &&
          tryAcquireAttackToken(this.tokenPool, "demolition_kamikaze")
        ) {
          e.roleFlaged = true;
          e.roleWindupT = KAMIKAZE_LOCK_WINDUP_SEC;
        }
        if ((e.roleDashT ?? 0) > 0) {
          e.roleDashT = Math.max(0, e.roleDashT! - dt);
        }
        const wob = Math.sin(timeSurvived * 10 + e.id) * 0.22;
        const ang = Math.atan2(dy, dx) + wob;
        const diveMult = (e.roleDashT ?? 0) > 0 ? 1.55 : (e.roleWindupT ?? 0) > 0 ? 0.65 : 1;
        const pace = (lure ? 1.3 : 1) * speedScale * diveMult;
        vx = Math.cos(ang) * e.speed * pace;
        vy = Math.sin(ang) * e.speed * pace;
        e.aim = ang;
        e.face = vx < 0 ? -1 : 1;
      } else if (e.kind === "general") {
        // Enemy Generals & M1 Named Target Generals (1: БЮРОКРАТОВ, 2: ОТКАТОВ, 3: ВАШИНГОВ)
        e.generalStaggerCd = Math.max(0, (e.generalStaggerCd ?? 0) - dt);
        e.generalAuraSuppressedT = Math.max(0, (e.generalAuraSuppressedT ?? 0) - dt);
        if ((e.generalStaggerT ?? 0) > 0) {
          e.generalStaggerT = Math.max(0, e.generalStaggerT! - dt);
          if (e.generalStaggerT <= 0) {
            e.generalStaggerKind = null;
          }
          vx = 0;
          vy = 0;
        } else {
          const isT3WasherObsessed =
            e.missionTarget && e.generalTargetIdx === 3 && this.ctx.decoy.active;
          const pDx = (isT3WasherObsessed ? decoyX : px) - s.x;
          const pDy = (isT3WasherObsessed ? decoyY : py) - s.y;
          const desired = Math.atan2(pDy, pDx);
          e.aim = this.turnToward(e.aim, desired, 1.4 * dt);

          if (e.missionTarget && !e.enraged && e.hp > 0 && e.hp <= e.max * 0.5) {
            e.enraged = true;
            this.ctx.floater(
              s.x,
              s.y - 76,
              pick(ENEMY_COPY.generalProtectMedals, getLocale()),
              "#ff6b6b",
            );
          }

          if ((e.generalChargeWindup ?? 0) > 0) {
            e.generalChargeWindup = Math.max(0, e.generalChargeWindup! - dt);
            vx = Math.cos(e.aim) * e.speed * 0.25;
            vy = Math.sin(e.aim) * e.speed * 0.25;
            if (e.generalChargeWindup <= 0) {
              e.generalChargeLeft = GENERAL_T3_CHARGE_DURATION_SEC;
              this.ctx.floater(
                s.x,
                s.y - 74,
                pick(ENEMY_COPY.generalMyAppliance, getLocale()),
                "#00f5d4",
              );
            }
          } else if ((e.generalChargeLeft ?? 0) > 0) {
            e.generalChargeLeft = Math.max(0, e.generalChargeLeft! - dt);
            const cAng = e.generalChargeAng ?? e.aim;
            vx = Math.cos(cAng) * GENERAL_T3_CHARGE_SPEED * speedScale;
            vy = Math.sin(cAng) * GENERAL_T3_CHARGE_SPEED * speedScale;
            if (this.ctx.decoy.active && Math.hypot(s.x - decoyX, s.y - decoyY) <= 72) {
              this.triggerGeneralStagger(true);
            }
          } else {
            const rallySurge = e.missionTarget && e.enraged ? 1.12 : 1;
            const genSpd = e.speed * rallySurge * speedScale * (isStealth ? 0.68 : 1);
            vx = Math.cos(e.aim) * genSpd;
            vy = Math.sin(e.aim) * genSpd;
          }
          e.face = vx < 0 ? -1 : 1;

          e.cmdShoutCd = (e.cmdShoutCd ?? 3.5) - dt;
          if (e.cmdShoutCd <= 0) {
            e.cmdShoutCd = 4.5 + Math.random() * 2.5;
            const shout =
              e.missionTarget && e.generalTargetIdx === 3 && lure
                ? ">> THAT WASHER IS MINE!"
                : lure
                  ? ">> IGNORE THE WASHER! CHARGE!"
                  : e.id % 3 === 0
                    ? ">> FORWARD! FASTER!"
                    : e.id % 3 === 1
                      ? ">> NO RETREAT! ATTACK!"
                      : ">> MOVE THOSE BOOTS!";
            this.ctx.floater(s.x, s.y - 62, shout, "#facc15");
          }

          if (e.missionTarget) {
            e.generalSpecialCd = (e.generalSpecialCd ?? 4.2) - dt;
            if (e.generalSpecialCd <= 0) {
              e.generalSpecialCd = e.enraged ? 4.4 : 5.6;
              this.triggerGeneralAttack();
            }

            e.shoot -= dt;
            if (e.shoot <= 0) {
              const rank = Math.max(1, Math.min(3, e.missionTargetIdx ?? 1));
              e.shoot = rank >= 3 ? 2.4 : rank === 2 ? 2.9 : 3.4;
              const aimX = isStealth && this.ctx.decoy.active ? decoyX : px;
              const aimY = isStealth && this.ctx.decoy.active ? decoyY : py;
              const fireAng = Math.atan2(aimY - s.y, aimX - s.x);
              const pellets = rank;
              const spreadStep = 0.17;
              for (let p = 0; p < pellets; p++) {
                const offset = (p - (pellets - 1) * 0.5) * spreadStep;
                const shot = this.ctx.shoot(
                  s.x + e.face * 18,
                  s.y - 12,
                  fireAng + offset,
                  210,
                  11 * this.damageScale(),
                  1,
                  false,
                  "bullet",
                  1.75,
                  0,
                  false,
                );
                shot?.setTint(0xfacc15);
              }
            }
          }
        }
      } else {
        // Conscript horde
        const len = Math.sqrt(distSq) || 1;
        vx = (dx / len) * e.speed * bonus;
        vy = (dy / len) * e.speed * bonus;
        e.face = vx < 0 ? -1 : 1;
        e.aim = Math.atan2(vy, vx);
      }

      // Enemy General command speed aura: nearby soldiers charge noticeably faster!
      if (!isPanicked) {
        const cmdMul = computeGeneralCommandSpeedMultiplier(e.kind, s.x, s.y, this.activeGenerals);
        e.cmdBoosted = cmdMul > 1;
        if (cmdMul > 1) {
          vx *= cmdMul;
          vy *= cmdMul;
          if (Math.random() < 0.04) {
            this.ctx.puff?.(s.x, s.y + 18, "tire", 0.2, s.y - 2);
          }
        }
      } else {
        e.cmdBoosted = false;
      }

      // Ghost of Kyiv lingering supersonic contrails slow newly arriving & crossing enemies
      const contrailSlow = this.ctx.getGhostContrailSlowMul?.(s.x, s.y) ?? 1;
      if (contrailSlow < 1) {
        vx *= contrailSlow;
        vy *= contrailSlow;
      }

      // Pickle Jar brine slicks slow non-boss invaders crossing the spill
      if (!this.isMissionBossSprite(e)) {
        const brineSlow = this.ctx.getBrineSlickSlowMul?.(s.x, s.y) ?? 1;
        if (brineSlow < 1) {
          vx *= brineSlow;
          vy *= brineSlow;
        }
      }

      if (e.kind === "boss") {
        // M2 Escalating Inflatable S-400 Triumph Decoy (Variants #1, #2, #3)
        const vIdx = (e.s400VariantIdx ?? 1) as S400VariantIndex;
        const vSpec = getS400VariantSpec(vIdx);
        e.s400HoseSeveredT = Math.max(0, (e.s400HoseSeveredT ?? 0) - dt);
        if ((e.s400StaggerT ?? 0) > 0) {
          e.s400StaggerT = Math.max(0, e.s400StaggerT! - dt);
          if (e.s400StaggerT <= 0) {
            e.s400StaggerKind = null;
          }
          vx = 0;
          vy = 0;
        } else {
          e.s400RadarAngle = (e.s400RadarAngle ?? 0) + vSpec.radarSweepSpeedRad * dt;
          const locked = isTargetInsideS400RadarCone(
            s.x,
            s.y,
            e.s400RadarAngle,
            px,
            py,
            S400_RADAR_CONE_RANGE,
            S400_RADAR_CONE_HALF_ARC_RAD,
            isStealth,
            lure,
          );
          if (locked) {
            e.s400RadarLockedT = 0.5;
          } else {
            e.s400RadarLockedT = Math.max(0, (e.s400RadarLockedT ?? 0) - dt);
          }

          // Active Air-Compressor Blowers re-inflate damaged S-400 #2 & #3 unless severed!
          let activeBlowers = 0;
          for (let bi = 0; bi < this.s400Blowers.length; bi++) {
            const bl = this.s400Blowers[bi]!;
            if (bl.bossId === e.id && bl.hp > 0) activeBlowers++;
          }
          if ((e.s400HoseSeveredT ?? 0) <= 0 && activeBlowers > 0 && e.hp > 0 && e.hp < e.max) {
            e.hp = Math.min(
              e.max,
              e.hp + computeS400BlowerHealAmount(e.hp, e.max, activeBlowers, dt),
            );
          }

          if (vSpec.dropsPopMines) {
            e.s400MineDropCd = (e.s400MineDropCd ?? 4.0) - dt;
            if (e.s400MineDropCd <= 0) {
              e.s400MineDropCd = 4.6;
              this.triggerS400Attack("pop_mine_drop");
            }
          }

          e.shoot -= dt * ((e.s400RadarLockedT ?? 0) > 0 ? 1.65 : 1);
          if (e.shoot <= 0) {
            e.shoot = Math.max(1.25, vSpec.salvoCooldownSec);
            const ang = Math.atan2(ty - s.y, tx - s.x);
            const rocketDmg = 16 * this.damageScale();
            const center = this.ctx.shoot(
              s.x,
              s.y,
              ang,
              175,
              rocketDmg,
              1,
              true,
              "rocket",
              2.8,
              0,
              false,
            );
            center?.setTint(0xff3333);
            const flankCount = Math.max(2, vSpec.salvoMissiles - 1);
            for (let fi = 0; fi < flankCount; fi++) {
              const side = (fi - (flankCount - 1) * 0.5) * 0.28;
              if (Math.abs(side) < 0.05) continue;
              const flank = this.ctx.shoot(
                s.x,
                s.y,
                ang + side,
                205,
                rocketDmg * 0.85,
                1,
                false,
                "rocket",
                2.1,
                0,
                false,
              );
              flank?.setTint(0xff8800);
            }
          }
        }
      }

      if (!s.active) continue;
      if (e.hitCd > 0) e.hitCd -= dt;
      // Rasputitsa mud bogs slow down grounded enemy infantry & vehicles by 45%!
      // Airborne drones, Stage 1 Flying Mortar Baba Yaga, and rooted Birch Saplings bypass mud bogs.
      const bogged =
        e.kind !== "kamikaze" &&
        e.kind !== "sapling" &&
        !(e.kind === "babayaga" && e.babaStage !== "hut_mech") &&
        !!this.ctx.isEnemyBogged?.(s.x, s.y);
      if (bogged) {
        vx *= 0.55;
        vy *= 0.55;
        if (Math.random() < 0.06) {
          this.ctx.puff?.(s.x, s.y + 18, "tire", 0.32, s.y - 2);
        }
      }
      if (e.kind !== "bear" && !this.isMissionBossSprite(e) && (e.roleStunT ?? 0) > 0) {
        e.roleStunT = Math.max(0, e.roleStunT! - dt);
        vx = 0;
        vy = 0;
      }
      if (!this.isMissionBossSprite(e) && (e.saluteStunT ?? 0) > 0) {
        e.saluteStunT = Math.max(0, e.saluteStunT! - dt);
        vx = 0;
        vy = 0;
      }
      if (!this.isMissionBossSprite(e) && !isPrankBossKind(e.kind)) {
        const eliteMods = getEliteDifficultyModifiers(Boolean(this.ctx.isEliteMode?.()));
        vx *= eliteMods.hostileSpeedMul;
        vy *= eliteMods.hostileSpeedMul;
      }
      if ((e.tractorTugT ?? 0) > 0) {
        e.tractorTugT = Math.max(0, e.tractorTugT! - dt);
        vx *= TRACTOR_SWEEP_BOSS_TUG_SLOW_MUL;
        vy *= TRACTOR_SWEEP_BOSS_TUG_SLOW_MUL;
      }
      const body = s.body as Phaser.Physics.Arcade.Body | null;
      if (!body) continue;
      body.setVelocity(vx, vy);

      // 2-Frame directional walk / tread / rotor animation + <50% HP battle-damage state switching
      // Directional sprites (_r_0 / _l_0) have upright stencils baked in, so setFlipX stays false!
      const baseTex =
        e.kind === "vladimir"
          ? (e.vladimirPhase ?? 1) === 2
            ? "vladimir_bear"
            : (e.vladimirPhase ?? 1) === 3 || e.vladimirClone
              ? "vladimir_bunker"
              : "vladimir"
          : e.kind === "kadyrov" &&
              (e.kadyrovCybertruckActive || (e.kadyrovCybertruckTrappedT ?? 0) > 0)
            ? "kadyrov_cybertruck"
            : e.kind === "babayaga" && e.babaStage === "hut_mech"
              ? "babayaga_hut"
              : KIND_TEX[e.kind];
      const frameTex =
        e.kind === "balloon_tank" && e.balloonTankSurrendering
          ? `balloon_tank_surrender_${e.face < 0 ? "l" : "r"}_${Math.floor(timeSurvived * 6 + e.id) % 2}`
          : e.kind === "volokov" && e.volokovStage === "dismounted"
            ? `volokov_foot_${e.face < 0 ? "l" : "r"}_${Math.floor(timeSurvived * 8 + e.id) % 2}`
            : getEnemyTextureKey(baseTex, e.kind, e.hp, e.max, timeSurvived, e.id, e.face);
      if (s.texture.key !== frameTex && s.scene.textures.exists(frameTex)) {
        s.setTexture(frameTex);
      }

      if (e.kind === "balloon_tank") {
        const displayH = e.balloonTankSurrendering
          ? BALLOON_TANK_SURRENDER_DISPLAY_HEIGHT
          : BALLOON_TANK_DISPLAY_HEIGHT;
        const baseScale = displayH / Math.max(1, s.frame.height);
        const squash = computeBalloonTankScale({
          hp: e.hp,
          maxHp: e.max,
          surrendering: Boolean(e.balloonTankSurrendering),
          surrenderElapsed: e.balloonTankSurrenderElapsed ?? 0,
          simTime: timeSurvived,
        });
        const bounceBoost =
          (e.balloonTankBounceT ?? 0) > 0 ? Math.abs(Math.sin(timeSurvived * 14)) * 0.14 : 0;
        s.setScale(baseScale * squash.scaleX, baseScale * (squash.scaleY + bounceBoost));
      } else if ((e.squashT ?? 0) > 0) {
        e.squashT = Math.max(0, e.squashT! - dt);
        const normScale = s.scaleX;
        s.setScale(normScale, e.squashT > 0 ? normScale * 0.45 : normScale);
      }

      s.setFlipX(false);
      if (e.kind === "seagal" && e.seagalDefeated) {
        return;
      }
      if (e.kind === "vladimir" && e.vladimirEscaping) {
        s.setRotation(Math.sin(timeSurvived * 30) * 0.22);
      } else if (e.kind === "vladimir" && (e.vladimirStunT ?? 0) > 0) {
        s.setRotation(Math.sin(timeSurvived * 20) * 0.16);
      } else if (e.kind === "vladimir" && e.vladimirPanicking) {
        s.setRotation(Math.sin(timeSurvived * 26) * 0.12);
      } else if (e.kind === "balloon_tank" && e.balloonTankSurrendering) {
        s.setRotation(Math.sin(timeSurvived * 9) * 0.04);
      } else if (e.kind === "balloon_tank" && (e.balloonTankBounceT ?? 0) > 0) {
        s.setRotation(Math.sin(timeSurvived * 14) * 0.14);
      } else if (e.kind === "kadyrov" && (e.kadyrovPradaSlipT ?? 0) > 0) {
        // Flat on his back with Prada boots in the air!
        s.setRotation(Math.PI * 0.46 * (e.face < 0 ? -1 : 1));
      } else if (e.kind === "kadyrov" && (e.kadyrovCybertruckTrappedT ?? 0) > 0) {
        // Furiously banging against the unbreakable Cybertruck glass!
        s.setRotation(Math.sin(timeSurvived * 36) * 0.08);
      } else if (e.kind === "kadyrov" && (e.kadyrovPushupT ?? 0) > 0) {
        // Shallow 3cm tactical pushups bob!
        s.setRotation(Math.PI * 0.42 + Math.sin(timeSurvived * 22) * 0.05);
      } else if (e.kind === "kadyrov" && (e.kadyrovRetreatT ?? 0) > 0) {
        // Panicked high-speed Strategic Retreat wobble!
        s.setRotation(Math.sin(timeSurvived * 28) * 0.14);
      } else if (
        (e.kind === "volokov" && (e.volokovStaggerT ?? 0) > 0) ||
        (e.kind === "babayaga" && (e.babaStaggerT ?? 0) > 0) ||
        (e.kind === "catherine" && (e.catherineStunT ?? 0) > 0) ||
        (e.kind === "general" && (e.generalStaggerT ?? 0) > 0) ||
        (e.kind === "boss" && (e.s400StaggerT ?? 0) > 0) ||
        (e.kind === "prigozhin" && (e.prigozhinStaggerT ?? 0) > 0) ||
        (e.kind === "mech" && (e.mechStaggerT ?? 0) > 0) ||
        (e.kind === "bear" && (e.roleStunT ?? 0) > 0)
      ) {
        // Cartoon dizzy wobble during counterplay staggers!
        s.setRotation(Math.sin(timeSurvived * 18) * 0.16);
      } else if (e.kind === "catherine" && (e.catherineSawLeft ?? 0) > 0) {
        // Spinning crinoline buzzsaw vibration!
        s.setRotation(Math.sin(timeSurvived * 48) * 0.14);
      } else if (e.kind === "babayaga" && e.babaStage !== "hut_mech") {
        // High-speed aerial banking tilt for Baba Yaga's Flying Mortar
        s.setRotation(clamp(vx * 0.00095, -0.2, 0.2));
      } else if (e.kind === "kamikaze") {
        // Keep 3/4 drone upright with subtle banking tilt instead of spinning upside-down
        s.setRotation(clamp(vx * 0.0014, -0.22, 0.22));
      } else if ((e.panicT ?? 0) > 0) {
        // Frantic cartoon panic wobble while sprinting away in Flannel Fear
        s.setRotation(Math.sin(timeSurvived * 26 + e.id) * 0.13);
        if (Math.random() < 0.08) {
          this.ctx.puff?.(s.x, s.y + 16, "tire", 0.25, s.y - 2);
        }
      } else {
        const isVeh =
          e.kind === "turtle" || e.kind === "cart" || e.kind === "bukhanka" || e.kind === "mtlb";
        const gaitAmp = e.kind === "dog" || e.kind === "sapling" ? 0.06 : isVeh ? 0.02 : 0.04;
        s.setRotation(Math.sin(timeSurvived * 12 + e.id) * gaitAmp);
      }

      // Vehicle diesel exhaust / burning smoke puffs anchored to spec tailpipe/chimney coordinates
      const spec = getEnemyVisualSpec(e.kind);
      const isDamaged = e.max > 0 && e.hp / e.max < 0.5;
      const baseSmokeProb = e.kind === "turtle" || e.kind === "mtlb" ? 0.14 : 0.09;
      if (spec.exhaustPuffs && Math.random() < baseSmokeProb * (isDamaged ? 2.5 : 1)) {
        const dirSign = e.face < 0 ? -1 : 1;
        const exhaustX = s.x + spec.exhaustOffsetX * dirSign;
        const exhaustY = s.y + spec.exhaustOffsetY;
        this.ctx.puff?.(exhaustX, exhaustY, "smoke", isDamaged ? 0.62 : 0.45, s.y - 1);
      }

      // Re-depth check
      const lastDepth = (s.getData("lastDepth") as number) || 0;
      if (Math.abs(s.y - lastDepth) > 14) {
        s.setDepth(s.y);
        s.setData("lastDepth", s.y);
      }

      if (e.kind === "riot") {
        this.placeShield(s, e);
      }

      // Panic / Loot / Sniff overhead icon lifecycle (must always clean up when state ends)
      const loot = s.getData("loot") as Phaser.GameObjects.Sprite | undefined;
      const showPanic = (e.panicT ?? 0) > 0;
      const showLoot = !showPanic && lure && canEnemyChaseLoot(e.kind);
      const showSniff =
        !showPanic &&
        (e.kind === "dog" || e.kind === "ninja" || e.kind === "kunoichi") &&
        isStealth;
      if (showPanic || showLoot || showSniff) {
        const baseKey = showPanic ? "panic" : showSniff ? "sniff" : "loot";
        const key = `${baseKey}_${getLocale()}`;
        let icon = loot;
        if (!icon || !icon.active || icon.texture.key !== key) {
          if (icon?.active) icon.setActive(false).setVisible(false);
          icon =
            (this.loots.get(s.x, s.y - 36, key) as Phaser.GameObjects.Sprite | null) ?? undefined;
          if (icon) {
            icon.setTexture(key);
            icon.setActive(true).setVisible(true).setDepth(3600);
            s.setData("loot", icon);
          }
        }
        const panicHop = showPanic ? Math.abs(Math.sin(timeSurvived * 18 + e.id)) * 5 : 0;
        icon?.setPosition(s.x, s.y - s.displayHeight * 0.55 - panicHop);
      } else if (loot) {
        if (loot.active) loot.setActive(false).setVisible(false);
        s.setData("loot", null);
      }
    }

    // High performance Spatial Hash Grid separation
    const limit = lure ? 10 : 12;
    this.spatialGrid.resolveSeparation(active, limit, 14, px, py);
    this.gridDirty = false;
  }

  renderOverlays(shadowGfx: Phaser.GameObjects.Graphics, hudGfx: Phaser.GameObjects.Graphics) {
    const active = this.activeEnemies;
    const cam = this.ctx.cam;
    const minX = cam.scrollX - 120;
    const maxX = cam.scrollX + cam.width / cam.zoom + 120;
    const minY = cam.scrollY - 120;
    const maxY = cam.scrollY + cam.height / cam.zoom + 120;

    shadowGfx.fillStyle(0x090c07, 0.38);

    for (let i = 0; i < active.length; i++) {
      const s = active[i]!;
      if (!s.active) continue;
      if (s.x < minX || s.x > maxX || s.y < minY || s.y > maxY) continue;

      const e = this.ed(s);
      const spec = getEnemyVisualSpec(e.kind);
      const footY = s.y + s.displayHeight * spec.shadowOffsetY;

      // Enemy General tactical Command Aura ring on the steppe
      if (e.kind === "general") {
        const t = this.ctx.getTimeSurvived();
        const pulse = 0.5 + 0.5 * Math.sin(t * 6 + e.id);
        const cy = s.y + 10;
        shadowGfx.fillStyle(0xef4444, 0.045 + pulse * 0.025);
        shadowGfx.fillCircle(s.x, cy, GENERAL_COMMAND_RADIUS);
        shadowGfx.lineStyle(2.5, 0xfacc15, 0.62 + pulse * 0.28);
        shadowGfx.strokeCircle(s.x, cy, GENERAL_COMMAND_RADIUS);
        shadowGfx.lineStyle(1.5, 0xef4444, 0.4);
        shadowGfx.strokeCircle(s.x, cy, GENERAL_COMMAND_RADIUS - 8);
        // Rotating gold command ticks around the perimeter for instant silhouette clarity
        shadowGfx.lineStyle(3, 0xfacc15, 0.85);
        for (let k = 0; k < 4; k++) {
          const ang = t * 1.1 + (k * Math.PI) / 2;
          const ox = Math.cos(ang);
          const oy = Math.sin(ang);
          shadowGfx.lineBetween(
            s.x + ox * (GENERAL_COMMAND_RADIUS - 10),
            cy + oy * (GENERAL_COMMAND_RADIUS - 10),
            s.x + ox * (GENERAL_COMMAND_RADIUS + 4),
            cy + oy * (GENERAL_COMMAND_RADIUS + 4),
          );
        }
        // Expanding golden rally wave ripple when snapping fleeing troops back into formation
        if ((e.rallyPulseT ?? 0) > 0) {
          const prog = 1 - Math.max(0, Math.min(1, e.rallyPulseT! / 0.45));
          const waveR = 44 + (GENERAL_COMMAND_RADIUS - 44) * prog;
          shadowGfx.lineStyle(4 * (1 - prog * 0.55), 0xfde047, 0.92 * (1 - prog));
          shadowGfx.strokeCircle(s.x, cy, waveR);
        }
      } else if (e.cmdBoosted && (e.panicT ?? 0) <= 0) {
        // Golden speed-order ring & motion chevron under soldiers buffed by an Enemy General
        shadowGfx.lineStyle(2.5, 0xfacc15, 0.88);
        shadowGfx.strokeEllipse(s.x, footY, spec.shadowWidth + 12, spec.shadowHeight + 5);
      }

      shadowGfx.fillStyle(0x090c07, 0.38);
      shadowGfx.fillEllipse(s.x, footY, spec.shadowWidth, spec.shadowHeight);

      // Ground-plane Crimson & Gold HVT Reticle underneath Mission Target Generals
      if (e.kind === "general" && e.missionTarget === true) {
        const pulse = 0.5 + 0.5 * Math.sin(this.ctx.getTimeSurvived() * 7 + e.id);
        shadowGfx.lineStyle(2.6, 0xff2e42, 0.72 + pulse * 0.25);
        shadowGfx.strokeEllipse(
          s.x,
          footY,
          spec.shadowWidth + 32 + pulse * 6,
          spec.shadowHeight + 14 + pulse * 3,
        );
        shadowGfx.lineStyle(1.6, 0xfacc15, 0.85);
        shadowGfx.strokeEllipse(s.x, footY, spec.shadowWidth + 18, spec.shadowHeight + 8);
      }

      // Telegraphed crimson ground danger ring for Prigozhin's Sledgehammer Slam
      if (e.kind === "prigozhin" && e.slamWindup !== undefined && e.slamWindup > 0) {
        const sx = e.slamTargetX ?? s.x;
        const sy = e.slamTargetY ?? s.y;
        const progress = Math.max(0, Math.min(1, 1 - e.slamWindup / 0.85));
        shadowGfx.lineStyle(3.5, 0xff1e42, 0.9);
        shadowGfx.strokeCircle(sx, sy, 175);
        shadowGfx.fillStyle(0xff0044, 0.14 + progress * 0.28);
        shadowGfx.fillCircle(sx, sy, 175 * progress);
      }

      // Telegraphed attacks for colossal Mecha-Vlad MK-Z
      if (e.kind === "mech") {
        const t = this.ctx.getTimeSurvived();
        const pulse = 0.5 + 0.5 * Math.sin(t * 16);

        // 1. Mini-Nuke Red Button Launch Windup halo around Cheget Briefcase arm & left nuke silo
        if (e.nukeWindup !== undefined && e.nukeWindup > 0) {
          const prog = Math.max(0, Math.min(1, 1 - e.nukeWindup / (e.nukeWindupMax ?? 1.15)));
          const armX = s.x - e.face * 58;
          const armY = s.y + 4;
          shadowGfx.fillStyle(0x84cc16, 0.16 + prog * 0.25);
          shadowGfx.fillCircle(armX, armY, 24 + prog * 28);
          shadowGfx.lineStyle(3, 0xfacc15, 0.9);
          shadowGfx.strokeCircle(armX, armY, 22 + pulse * 10);
          shadowGfx.lineStyle(2.5, 0x84cc16, 0.85);
          shadowGfx.strokeCircle(s.x - 42, s.y - 54, 18 + prog * 18);
        }

        // 2. 20-Meter Kremlin Table Stomp concentric seismic warning rings
        if (e.tableSlamWindup !== undefined && e.tableSlamWindup > 0) {
          const sx = e.tableSlamX ?? s.x;
          const sy = e.tableSlamY ?? s.y + 30;
          const prog = Math.max(
            0,
            Math.min(1, 1 - e.tableSlamWindup / (e.tableSlamWindupMax ?? 0.92)),
          );
          shadowGfx.fillStyle(0xff2e42, 0.1 + prog * 0.22);
          shadowGfx.fillCircle(sx, sy, TABLE_SLAM_OUTER_RADIUS * prog);
          shadowGfx.lineStyle(3.5, 0xfacc15, 0.9);
          shadowGfx.strokeCircle(sx, sy, TABLE_SLAM_OUTER_RADIUS);
          shadowGfx.lineStyle(3, 0xff2e42, 0.95);
          shadowGfx.strokeCircle(sx, sy, TABLE_SLAM_INNER_RADIUS);
          shadowGfx.fillStyle(0xff0033, 0.16 + prog * 0.24);
          shadowGfx.fillCircle(sx, sy, TABLE_SLAM_INNER_RADIUS * prog);
        }

        // 3. Red-Line Reactor Tantrum Nova charging halo & radial spokes
        if (e.novaWindup !== undefined && e.novaWindup > 0) {
          const prog = Math.max(0, Math.min(1, 1 - e.novaWindup / (e.novaWindupMax ?? 0.82)));
          const rx = s.x;
          const ry = s.y - 2;
          shadowGfx.fillStyle(0xff2e42, 0.14 + prog * 0.26);
          shadowGfx.fillCircle(rx, ry, 58 + prog * 56);
          shadowGfx.lineStyle(3.2, 0x84cc16, 0.92);
          shadowGfx.strokeCircle(rx, ry, 62 + pulse * 14);
          shadowGfx.lineStyle(2, 0xfacc15, 0.72);
          for (let k = 0; k < 8; k++) {
            const ang = t * 2.5 + (k * Math.PI) / 4;
            shadowGfx.lineBetween(
              rx + Math.cos(ang) * 28,
              ry + Math.sin(ang) * 28,
              rx + Math.cos(ang) * (76 + prog * 45),
              ry + Math.sin(ang) * (76 + prog * 45),
            );
          }
        }

        // 4. SARMAT Shoulder Rocket Salvo target lock
        if (e.rocketWindup !== undefined && e.rocketWindup > 0) {
          const rx = e.rocketTargetX ?? this.ctx.player.x;
          const ry = e.rocketTargetY ?? this.ctx.player.y;
          const prog = Math.max(0, Math.min(1, 1 - e.rocketWindup / 0.72));
          shadowGfx.lineStyle(1.6, 0xff4d4d, 0.48);
          shadowGfx.lineBetween(s.x - 44, s.y - 54, rx, ry);
          shadowGfx.lineBetween(s.x + 44, s.y - 54, rx, ry);
          shadowGfx.lineStyle(2.8, 0xff3b3b, 0.88);
          shadowGfx.strokeCircle(rx, ry, 82);
          shadowGfx.lineStyle(2, 0xfacc15, 0.88);
          shadowGfx.lineBetween(rx - 16, ry, rx + 16, ry);
          shadowGfx.lineBetween(rx, ry - 16, rx, ry + 16);
          shadowGfx.fillStyle(0xff3b3b, 0.12 + prog * 0.22);
          shadowGfx.fillCircle(rx, ry, 82 * prog);
        }

        // 5. Rotary 6-Barrel Vulcan Laser Sight
        if (e.vulcanWindup !== undefined && e.vulcanWindup > 0 && e.vulcanAim !== undefined) {
          const muzzleX = s.x + e.face * 68;
          const muzzleY = s.y - 6;
          const beamLen = 560;
          const bx = muzzleX + Math.cos(e.vulcanAim) * beamLen;
          const by = muzzleY + Math.sin(e.vulcanAim) * beamLen;
          shadowGfx.lineStyle(2.6, 0xfacc15, 0.85);
          shadowGfx.lineBetween(muzzleX, muzzleY, bx, by);
          shadowGfx.lineStyle(7, 0xff7700, 0.24);
          shadowGfx.lineBetween(muzzleX, muzzleY, bx, by);
        } else if (
          e.vulcanBurstLeft !== undefined &&
          e.vulcanBurstLeft > 0 &&
          e.vulcanAim !== undefined
        ) {
          const muzzleX = s.x + e.face * 68;
          const muzzleY = s.y - 6;
          const bx = muzzleX + Math.cos(e.vulcanAim) * 500;
          const by = muzzleY + Math.sin(e.vulcanAim) * 500;
          shadowGfx.lineStyle(2.2, 0xff9e00, 0.38);
          shadowGfx.lineBetween(muzzleX, muzzleY, bx, by);
        }
      }

      // Telegraphed windup aura for General Volokov & Katyusha
      if (e.kind === "volokov" && e.volokovWindup !== undefined && e.volokovWindup > 0) {
        const t = this.ctx.getTimeSurvived();
        const pulse = 0.5 + 0.5 * Math.sin(t * 18);
        const prog = Math.max(
          0,
          Math.min(1, 1 - e.volokovWindup / Math.max(0.1, e.volokovWindupMax ?? 0.8)),
        );
        const rackX = s.x + e.face * 18;
        const rackY = s.y - 26;
        shadowGfx.fillStyle(0xff2e42, 0.14 + prog * 0.24);
        shadowGfx.fillCircle(rackX, rackY, 34 + prog * 36);
        shadowGfx.lineStyle(3, 0xfacc15, 0.9);
        shadowGfx.strokeCircle(rackX, rackY, 36 + pulse * 12);
      }

      // Pulsing proximity fuse warning ring around closing Kamikaze drones
      if (e.kind === "kamikaze") {
        const kdx = s.x - this.ctx.player.x;
        const kdy = s.y - this.ctx.player.y;
        if (kdx * kdx + kdy * kdy < 190 * 190) {
          const pulse = 0.5 + 0.5 * Math.sin(this.ctx.getTimeSurvived() * 22 + e.id);
          shadowGfx.lineStyle(2, 0xff2e42, 0.45 + pulse * 0.45);
          shadowGfx.strokeCircle(s.x, s.y, 24 + pulse * 8);
        }
      }

      // Regular Enemy Tactical Role Telegraphs (MT-LB Sightline, TikTok Ring-Light, Bear Charge, Cracked Turtle)
      if (e.kind === "mtlb" && (e.roleWindupT ?? 0) > 0) {
        const ang = e.roleDirX ?? e.aim;
        shadowGfx.lineStyle(2.5, 0xfacc15, 0.88);
        shadowGfx.lineBetween(
          s.x + e.face * 16,
          s.y - 16,
          s.x + Math.cos(ang) * 260,
          s.y - 16 + Math.sin(ang) * 260,
        );
      } else if (e.kind === "tiktok" && (e.roleWindupT ?? 0) > 0) {
        shadowGfx.lineStyle(2.5, 0x00f5d4, 0.9);
        shadowGfx.strokeCircle(s.x, s.y - 8, 22);
      } else if (e.kind === "bear" && ((e.roleWindupT ?? 0) > 0 || (e.roleDashT ?? 0) > 0)) {
        shadowGfx.lineStyle(2.5, 0xf97316, 0.85);
        shadowGfx.strokeCircle(s.x, s.y + 6, 30);
      } else if (e.kind === "turtle" && (e.turtleArmorCrackedT ?? 0) > 0) {
        shadowGfx.lineStyle(2.5, 0x00f5d4, 0.88);
        shadowGfx.strokeCircle(s.x, s.y, 36);
      }

      // M2 Inflatable S-400 Sweeping Radar Lock Cone & Puncture Stagger Halo
      if (e.kind === "boss") {
        const rAng = e.s400RadarAngle ?? 0;
        const locked = (e.s400RadarLockedT ?? 0) > 0;
        const coneCol = locked ? 0xff2e42 : 0x00f5d4;
        shadowGfx.fillStyle(coneCol, locked ? 0.16 : 0.08);
        shadowGfx.beginPath();
        shadowGfx.moveTo(s.x, s.y);
        shadowGfx.arc(
          s.x,
          s.y,
          S400_RADAR_CONE_RANGE,
          rAng - S400_RADAR_CONE_HALF_ARC_RAD,
          rAng + S400_RADAR_CONE_HALF_ARC_RAD,
          false,
        );
        shadowGfx.closePath();
        shadowGfx.fillPath();
        shadowGfx.lineStyle(2, coneCol, locked ? 0.85 : 0.48);
        shadowGfx.strokePath();
      }

      // M3 Prigozhin Phase 2 Leap Slam danger ring
      if (e.kind === "prigozhin" && (e.prigozhinLeapWindup ?? 0) > 0) {
        const lx = e.prigozhinLeapTargetX ?? s.x;
        const ly = e.prigozhinLeapTargetY ?? s.y;
        const prog = Math.max(
          0,
          Math.min(1, 1 - e.prigozhinLeapWindup! / PRIGOZHIN_LEAP_SLAM_WINDUP_SEC),
        );
        shadowGfx.lineStyle(3.5, 0xfacc15, 0.92);
        shadowGfx.strokeCircle(lx, ly, PRIGOZHIN_LEAP_SLAM_RADIUS);
        shadowGfx.fillStyle(0xff2e42, 0.15 + prog * 0.28);
        shadowGfx.fillCircle(lx, ly, PRIGOZHIN_LEAP_SLAM_RADIUS * prog);
      }

      // Dizzy stars over staggered M1 Generals, M2 S-400, M3 Prigozhin, M5 Mecha-Vlad, or Honey-Trapped Bears
      if (
        (e.kind === "general" && (e.generalStaggerT ?? 0) > 0) ||
        (e.kind === "boss" && (e.s400StaggerT ?? 0) > 0) ||
        (e.kind === "prigozhin" && (e.prigozhinStaggerT ?? 0) > 0) ||
        (e.kind === "mech" && (e.mechStaggerT ?? 0) > 0) ||
        (e.kind === "bear" && (e.roleStunT ?? 0) > 0)
      ) {
        const t = this.ctx.getTimeSurvived();
        const starY = s.y - s.displayHeight * 0.56 - 10;
        for (let si = 0; si < 4; si++) {
          const a = t * 6.8 + (si * Math.PI) / 2;
          const sx = s.x + Math.cos(a) * 28;
          const sy = starY + Math.sin(a) * 9;
          hudGfx.fillStyle(0x10140d, 0.9);
          hudGfx.fillCircle(sx, sy, 6);
          hudGfx.fillStyle(si % 2 === 0 ? 0xfacc15 : 0x00f5d4, 1);
          hudGfx.fillCircle(sx, sy, 4);
        }
      }

      // Crisp world-space health bar for damaged armored/vehicle/general units (always visible for Mission Target Generals!)
      const isHvtGeneral = e.kind === "general" && e.missionTarget === true;
      if (
        (isHvtGeneral && e.hp > 0) ||
        (spec.showHealthBar &&
          e.kind !== "boss" &&
          e.kind !== "prigozhin" &&
          e.kind !== "mech" &&
          e.kind !== "volokov" &&
          e.hp < e.max &&
          e.hp > 0)
      ) {
        const bw = isHvtGeneral
          ? 64
          : e.kind === "turtle" || e.kind === "mtlb" || e.kind === "general"
            ? 48
            : 40;
        const bh = isHvtGeneral ? 7 : 5;
        const bx = Math.round(s.x - bw / 2);
        const by = Math.round(s.y - s.displayHeight * (isHvtGeneral ? 0.58 : 0.54));
        const ratio = Math.max(0, Math.min(1, e.hp / Math.max(1, e.max)));
        hudGfx.fillStyle(0x0b0f0a, 0.94);
        hudGfx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
        if (isHvtGeneral) {
          hudGfx.lineStyle(1, 0xfacc15, 0.92);
          hudGfx.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);
        }
        hudGfx.fillStyle(isHvtGeneral ? 0xff2e42 : ratio > 0.45 ? 0xffb703 : 0xe63946, 1);
        hudGfx.fillRect(bx, by, Math.round(bw * ratio), bh);
      }
    }

    // Render M1 Red-Tape Artillery Barrage Zones, M2 S-400 Blowers & Pop-Mines, M3 Shell Crates & Mortar Zones, M5 Relay Pylons
    for (let i = 0; i < this.redTapeZones.length; i++) {
      const z = this.redTapeZones[i]!;
      const prog = Math.max(0, Math.min(1, z.elapsed / Math.max(0.05, z.duration)));
      shadowGfx.lineStyle(3, 0xff2e42, 0.92);
      shadowGfx.strokeCircle(z.x, z.y, z.radius);
      shadowGfx.fillStyle(0xdc2626, 0.14 + prog * 0.26);
      shadowGfx.fillCircle(z.x, z.y, z.radius * prog);
    }
    for (let i = 0; i < this.s400Blowers.length; i++) {
      const b = this.s400Blowers[i]!;
      if (this.currentBossSprite?.active) {
        shadowGfx.lineStyle(4, 0x00f5d4, 0.78);
        shadowGfx.lineBetween(b.x, b.y, this.currentBossSprite.x, this.currentBossSprite.y + 18);
      }
      hudGfx.fillStyle(0x0f172a, 0.95);
      hudGfx.fillCircle(b.x, b.y, 18);
      hudGfx.lineStyle(2.5, 0x00f5d4, 0.95);
      hudGfx.strokeCircle(b.x, b.y, 18);
    }
    for (let i = 0; i < this.s400PopMines.length; i++) {
      const m = this.s400PopMines[i]!;
      shadowGfx.fillStyle(0xf97316, 0.25);
      shadowGfx.fillCircle(m.x, m.y, m.radius * 0.65);
      hudGfx.fillStyle(0xef4444, 0.95);
      hudGfx.fillCircle(m.x, m.y, 11);
      hudGfx.lineStyle(2, 0xfacc15, 0.95);
      hudGfx.strokeCircle(m.x, m.y, 11);
    }
    for (let i = 0; i < this.prigozhinCrates.length; i++) {
      const c = this.prigozhinCrates[i]!;
      hudGfx.fillStyle(0x78350f, 0.96);
      hudGfx.fillRect(c.x - 16, c.y - 12, 32, 24);
      hudGfx.lineStyle(2, 0xfacc15, 0.95);
      hudGfx.strokeRect(c.x - 16, c.y - 12, 32, 24);
    }
    for (let i = 0; i < this.prigozhinMortarZones.length; i++) {
      const z = this.prigozhinMortarZones[i]!;
      const prog = Math.max(0, Math.min(1, z.elapsed / Math.max(0.05, z.duration)));
      shadowGfx.lineStyle(3, 0xf97316, 0.92);
      shadowGfx.strokeCircle(z.x, z.y, z.radius);
      shadowGfx.fillStyle(0xef4444, 0.14 + prog * 0.26);
      shadowGfx.fillCircle(z.x, z.y, z.radius * prog);
    }
    for (let i = 0; i < this.mechRelayPylons.length; i++) {
      const p = this.mechRelayPylons[i]!;
      if (this.mechSprite?.active) {
        shadowGfx.lineStyle(3.5, 0x00f5d4, 0.85);
        shadowGfx.lineBetween(p.x, p.y, this.mechSprite.x, this.mechSprite.y - 24);
      }
      hudGfx.fillStyle(0x0f172a, 0.95);
      hudGfx.fillCircle(p.x, p.y, 20);
      hudGfx.lineStyle(3, 0x00f5d4, 0.95);
      hudGfx.strokeCircle(p.x, p.y, 20);
    }

    // Render Volokov's burning Katyusha truck wreck debris (non-blocking 2.5s Stage 1 -> Stage 2 effect)
    if (this.volokovWreck) {
      const w = this.volokovWreck;
      const t = this.ctx.getTimeSurvived();
      const fade = Math.max(0, 1 - w.elapsed / Math.max(0.1, w.duration));
      shadowGfx.fillStyle(0x18181b, 0.55 * fade);
      shadowGfx.fillEllipse(w.x, w.y + 18, 128, 42);
      shadowGfx.lineStyle(3, 0xff5400, 0.8 * fade);
      shadowGfx.strokeEllipse(w.x, w.y + 18, 128, 42);
      // Flickering cartoon wreck fire
      for (let f = 0; f < 4; f++) {
        const fx = w.x + (f - 1.5) * 24;
        const fy = w.y + Math.sin(t * 20 + f) * 5;
        hudGfx.fillStyle(f % 2 === 0 ? 0xff5400 : 0xfacc15, 0.85 * fade);
        hudGfx.fillCircle(fx, fy, 12 + Math.sin(t * 24 + f) * 4);
      }
    }

    // Render Volokov's Drift Charge / Wolf Pounce warning lanes, Shoulder Tube aim preview & Dizzy Stars!
    if (this.volokovSprite?.active) {
      const vs = this.volokovSprite;
      const ve = this.ed(vs);
      const t = this.ctx.getTimeSurvived();
      const pulse = 0.5 + 0.5 * Math.sin(t * 28);

      // 1. Bright warning lane for Katyusha Drift Charge & Stage 2 Wolf Pounce
      if (
        (ve.volokovActiveAttack === "wolf_dash_salvo" ||
          ve.volokovActiveAttack === "wolf_pounce") &&
        ve.volokovWindup !== undefined &&
        ve.volokovWindup > 0 &&
        ve.volokovDashAng !== undefined
      ) {
        const isPounce = ve.volokovActiveAttack === "wolf_pounce";
        const ang = ve.volokovDashAng;
        const laneLen = isPounce ? 290 : 340;
        const halfW = isPounce ? 34 : 52;
        const cosA = Math.cos(ang);
        const sinA = Math.sin(ang);
        const px = -sinA * halfW;
        const py = cosA * halfW;
        const ex = vs.x + cosA * laneLen;
        const ey = vs.y + sinA * laneLen;

        shadowGfx.fillStyle(0xff2e42, 0.16 + pulse * 0.14);
        shadowGfx.beginPath();
        shadowGfx.moveTo(vs.x + px, vs.y + py);
        shadowGfx.lineTo(ex + px, ey + py);
        shadowGfx.lineTo(ex - px, ey - py);
        shadowGfx.lineTo(vs.x - px, vs.y - py);
        shadowGfx.closePath();
        shadowGfx.fillPath();

        shadowGfx.lineStyle(3, 0xfacc15, 0.78 + pulse * 0.22);
        shadowGfx.lineBetween(vs.x + px, vs.y + py, ex + px, ey + py);
        shadowGfx.lineBetween(vs.x - px, vs.y - py, ex - px, ey - py);
        shadowGfx.lineStyle(2.5, 0xff2e42, 0.95);
        shadowGfx.lineBetween(vs.x, vs.y, ex, ey);
      }

      // 2. Shoulder-Fired Katyusha Tube 3-line aim preview
      if (
        ve.volokovActiveAttack === "shoulder_tube" &&
        ve.volokovWindup !== undefined &&
        ve.volokovWindup > 0 &&
        ve.volokovTubeAim !== undefined
      ) {
        const angles = computeShoulderTubeAngles(ve.volokovTubeAim);
        for (let ai = 0; ai < angles.length; ai++) {
          const ang = angles[ai]!;
          shadowGfx.lineStyle(
            ai === 1 ? 3 : 2,
            ai === 1 ? 0xff0054 : 0xff5400,
            0.72 + pulse * 0.25,
          );
          shadowGfx.lineBetween(
            vs.x,
            vs.y - 14,
            vs.x + Math.cos(ang) * 320,
            vs.y - 14 + Math.sin(ang) * 320,
          );
        }
      }

      // 3. Cartoon spinning dizzy stars above Volokov during Decoy Drift Crash stagger!
      if ((ve.volokovStaggerT ?? 0) > 0) {
        const starY = vs.y - (ve.volokovStage === "dismounted" ? 68 : 102);
        for (let si = 0; si < 4; si++) {
          const a = t * 6.5 + (si * Math.PI) / 2;
          const sx = vs.x + Math.cos(a) * 34;
          const sy = starY + Math.sin(a) * 11;
          hudGfx.fillStyle(0x10140d, 0.9);
          hudGfx.fillCircle(sx, sy, 6.5);
          hudGfx.fillStyle(si % 2 === 0 ? 0xfacc15 : 0x00f5d4, 1);
          hudGfx.fillCircle(sx, sy, 4.5);
        }
      }
    }

    // Render General Volokov's Rolling Katyusha Carpet & Belomorkanal Cigar Toss Target Zones!
    if (this.katyushaZones.length > 0) {
      const t = this.ctx.getTimeSurvived();
      for (let i = 0; i < this.katyushaZones.length; i++) {
        const z = this.katyushaZones[i]!;
        if (z.x < minX - 120 || z.x > maxX + 120 || z.y < minY - 120 || z.y > maxY + 120) continue;
        const prog = Math.max(0, Math.min(1, z.elapsed / Math.max(0.05, z.duration)));
        const pulse = 0.5 + 0.5 * Math.sin(t * 26 + i);
        const isCigar = z.kind === "cigar";

        // Outer dark border + vivid crimson/orange target reticle
        shadowGfx.lineStyle(5, 0x10140d, 0.72);
        shadowGfx.strokeCircle(z.x, z.y, z.radius);
        shadowGfx.lineStyle(3, isCigar ? 0xfb923c : 0xff2e42, 0.95);
        shadowGfx.strokeCircle(z.x, z.y, z.radius);
        shadowGfx.fillStyle(
          isCigar ? 0xf97316 : prog > 0.75 ? 0xff5400 : 0xdc2626,
          0.14 + prog * 0.28,
        );
        shadowGfx.fillCircle(z.x, z.y, z.radius * prog);

        // Inner crosshair ticks
        shadowGfx.lineStyle(2, 0xfacc15, 0.8 + pulse * 0.2);
        shadowGfx.strokeCircle(z.x, z.y, Math.max(12, z.radius * (1 - prog * 0.7)));
        shadowGfx.lineBetween(z.x - 18, z.y, z.x + 18, z.y);
        shadowGfx.lineBetween(z.x, z.y - 18, z.x, z.y + 18);

        if (isCigar) {
          // Tumbling oversized Belomorkanal cigar arcing down onto the target zone!
          const arcY = z.y - Math.sin(prog * Math.PI) * 140 - (1 - prog) * 40;
          const arcX = z.launchX + (z.x - z.launchX) * prog;
          hudGfx.fillStyle(0xf1f5f9, 1);
          hudGfx.fillEllipse(arcX, arcY, 16, 7);
          hudGfx.fillStyle(0xff5400, 1);
          hudGfx.fillCircle(arcX + 7, arcY, 4.5);
          hudGfx.fillStyle(0xfacc15, 1);
          hudGfx.fillCircle(arcX + 7, arcY, 2.2);
        } else {
          // Screaming Red-Tipped Katyusha Rocket descending from the sky onto the target zone!
          const dropY = z.y - (1 - prog) * 310;
          const dropX = z.x - (1 - prog) * 48;
          hudGfx.lineStyle(4, 0xfef08a, 0.85);
          hudGfx.lineBetween(dropX - 10, dropY - 34, dropX, dropY);
          hudGfx.lineStyle(2, 0xff5400, 0.95);
          hudGfx.lineBetween(dropX - 16, dropY - 48, dropX - 4, dropY - 12);
          // Olive rocket body + red nose warhead
          hudGfx.fillStyle(0x6f773d, 1);
          hudGfx.fillEllipse(dropX - 2, dropY - 7, 8, 16);
          hudGfx.fillStyle(0xdc2626, 1);
          hudGfx.fillCircle(dropX, dropY, 6);
          hudGfx.fillStyle(0xfacc15, 1);
          hudGfx.fillCircle(dropX - 2, dropY - 8, 2.5);
        }
      }
    }

    // Render General Volokov's Billowing Damaging & Blinding Cigarette Smoke Clouds!
    if (this.smokeClouds.length > 0) {
      const t = this.ctx.getTimeSurvived();
      for (let i = 0; i < this.smokeClouds.length; i++) {
        const c = this.smokeClouds[i]!;
        if (c.x < minX - 150 || c.x > maxX + 150 || c.y < minY - 150 || c.y > maxY + 150) continue;
        const remain = Math.max(0, c.duration - c.elapsed);
        const fade = remain < 1.0 ? remain : Math.min(1, c.elapsed / 0.25);
        const pulse = 0.5 + 0.5 * Math.sin(t * 7 + c.id);

        // Ground shadow & warning perimeter ring
        shadowGfx.fillStyle(0x1e293b, 0.28 * fade);
        shadowGfx.fillCircle(c.x, c.y, c.radius);
        shadowGfx.lineStyle(2.5, 0xef4444, (0.55 + pulse * 0.3) * fade);
        shadowGfx.strokeCircle(c.x, c.y, c.radius);

        // Billowing multi-layered cartoon tobacco smoke puffs on hudGfx (obscures battlefield inside cloud!)
        hudGfx.fillStyle(0x475569, 0.52 * fade);
        hudGfx.fillCircle(c.x, c.y, c.radius * 0.92);
        for (let p = 0; p < 6; p++) {
          const ang = t * 0.85 + (p * Math.PI) / 3 + c.id;
          const dist = c.radius * (0.36 + 0.14 * Math.sin(t * 2.2 + p));
          const px = c.x + Math.cos(ang) * dist;
          const py = c.y + Math.sin(ang) * dist;
          const puffR = c.radius * (0.44 + (p % 2) * 0.08);
          hudGfx.fillStyle(p % 2 === 0 ? 0x94a3b8 : 0x64748b, 0.48 * fade);
          hudGfx.fillCircle(px, py, puffR);
        }
        hudGfx.fillStyle(0xcbd5e1, 0.38 * fade);
        hudGfx.fillCircle(c.x, c.y - 6, c.radius * 0.52);

        // Glowing orange cigarette ash embers swirling inside the smoke cloud
        for (let eIdx = 0; eIdx < 4; eIdx++) {
          const eAng = -t * 1.9 + eIdx * 1.57 + c.id;
          const eDist = c.radius * 0.48;
          hudGfx.fillStyle(eIdx % 2 === 0 ? 0xff5400 : 0xfacc15, 0.85 * fade);
          hudGfx.fillCircle(c.x + Math.cos(eAng) * eDist, c.y + Math.sin(eAng) * eDist, 3);
        }
      }
    }

    // Render Tactical Mini-Nuke drop zones (radioactive trefoil reticles + falling warhead)
    // and lingering Chernobyl-green radioactive fallout pools!
    if (this.miniNukes.length > 0) {
      const t = this.ctx.getTimeSurvived();
      for (let i = 0; i < this.miniNukes.length; i++) {
        const z = this.miniNukes[i]!;
        if (z.x < minX - 120 || z.x > maxX + 120 || z.y < minY - 120 || z.y > maxY + 120) continue;

        if (!z.detonated) {
          const prog = Math.max(0, Math.min(1, 1 - z.delay / Math.max(0.05, z.maxDelay)));
          const pulse = 0.5 + 0.5 * Math.sin(t * 24 + i);
          // Outer contrast black border + vivid radioactive yellow drop ring
          shadowGfx.lineStyle(6, 0x10140d, 0.72);
          shadowGfx.strokeCircle(z.x, z.y, z.radius);
          shadowGfx.lineStyle(3.2, 0xfacc15, 0.95);
          shadowGfx.strokeCircle(z.x, z.y, z.radius);
          // Growing atomic blast fill
          shadowGfx.fillStyle(prog > 0.75 ? 0xff5400 : 0x84cc16, 0.14 + prog * 0.28);
          shadowGfx.fillCircle(z.x, z.y, z.radius * prog);
          // Inner pulsing danger ring
          shadowGfx.lineStyle(2, 0xbef264, 0.65 + pulse * 0.35);
          shadowGfx.strokeCircle(z.x, z.y, Math.max(12, z.radius * (1 - prog * 0.72)));

          // Crisp 3-blade radioactive trefoil symbol centered in drop zone
          const trefR = 28;
          shadowGfx.fillStyle(0x10140d, 0.65);
          shadowGfx.fillCircle(z.x, z.y, trefR + 4);
          for (let b = 0; b < 3; b++) {
            const a0 = -Math.PI / 2 + (b * Math.PI * 2) / 3 - 0.42;
            const a1 = a0 + 0.84;
            shadowGfx.fillStyle(0xfacc15, 0.85 + pulse * 0.15);
            shadowGfx.beginPath();
            shadowGfx.slice(z.x, z.y, trefR, a0, a1, false);
            shadowGfx.closePath();
            shadowGfx.fillPath();
          }
          shadowGfx.fillStyle(0x10140d, 0.95);
          shadowGfx.fillCircle(z.x, z.y, 9);
          shadowGfx.fillStyle(0xfacc15, 0.98);
          shadowGfx.fillCircle(z.x, z.y, 4.5);

          // Falling whistling mini-nuke warhead streak descending from sky!
          const dropY = z.y - (1 - prog) * 320;
          hudGfx.lineStyle(3, 0xfacc15, 0.75);
          hudGfx.lineBetween(z.x, dropY - 26, z.x, dropY);
          hudGfx.fillStyle(0x18181b, 1);
          hudGfx.fillEllipse(z.x, dropY, 12, 18);
          hudGfx.fillStyle(0xfacc15, 1);
          hudGfx.fillEllipse(z.x, dropY + 2, 8, 12);
          hudGfx.fillStyle(0x84cc16, 1);
          hudGfx.fillCircle(z.x, dropY + 6, 3.5);
        } else {
          // Lingering glowing green radioactive fallout pool
          const fade = Math.max(0, Math.min(1, z.falloutLife / Math.max(0.1, z.maxFalloutLife)));
          const pulse = 0.5 + 0.5 * Math.sin(t * 9 + i * 1.7);
          shadowGfx.fillStyle(0x4d7c0f, (0.2 + pulse * 0.08) * fade);
          shadowGfx.fillCircle(z.x, z.y, MINI_NUKE_FALLOUT_RADIUS);
          shadowGfx.fillStyle(0x84cc16, (0.14 + pulse * 0.08) * fade);
          shadowGfx.fillCircle(z.x, z.y, MINI_NUKE_FALLOUT_RADIUS * 0.65);
          shadowGfx.lineStyle(2.4, 0xbef264, (0.55 + pulse * 0.35) * fade);
          shadowGfx.strokeCircle(z.x, z.y, MINI_NUKE_FALLOUT_RADIUS);
          // Rotating radiation perimeter ticks
          shadowGfx.lineStyle(2.5, 0xfacc15, 0.75 * fade);
          for (let k = 0; k < 6; k++) {
            const ang = t * 1.4 + (k * Math.PI) / 3;
            shadowGfx.lineBetween(
              z.x + Math.cos(ang) * (MINI_NUKE_FALLOUT_RADIUS - 7),
              z.y + Math.sin(ang) * (MINI_NUKE_FALLOUT_RADIUS - 7),
              z.x + Math.cos(ang) * (MINI_NUKE_FALLOUT_RADIUS + 4),
              z.y + Math.sin(ang) * (MINI_NUKE_FALLOUT_RADIUS + 4),
            );
          }
        }
      }
    }

    // Render Baba Yaga's Living Tree Maze root telegraphs & damaged trunk HP bars!
    if (this.mazeTrees.length > 0) {
      const t = this.ctx.getTimeSurvived();
      for (let i = 0; i < this.mazeTrees.length; i++) {
        const tree = this.mazeTrees[i]!;
        if (tree.x < minX - 80 || tree.x > maxX + 80 || tree.y < minY - 80 || tree.y > maxY + 80) {
          continue;
        }
        if (!tree.emerged) {
          const prog = Math.max(0, Math.min(1, tree.elapsed / Math.max(0.05, tree.emergeDelay)));
          const pulse = 0.5 + 0.5 * Math.sin(t * 24 + tree.id);
          shadowGfx.fillStyle(0x14532d, 0.26 + prog * 0.3);
          shadowGfx.fillCircle(tree.x, tree.y, tree.radius * (0.4 + prog * 0.6));
          // Radial root-eruption cracks spreading from center
          shadowGfx.lineStyle(2, 0x4ade80, 0.65 + pulse * 0.3);
          for (let r = 0; r < 5; r++) {
            const rAng = (r * Math.PI * 2) / 5 + (tree.id % 3) * 0.4;
            const rLen = tree.radius * (0.45 + prog * 0.55);
            shadowGfx.lineBetween(
              tree.x,
              tree.y,
              tree.x + Math.cos(rAng) * rLen,
              tree.y + Math.sin(rAng) * rLen,
            );
          }
          shadowGfx.lineStyle(3, 0x4ade80, 0.75 + pulse * 0.25);
          shadowGfx.strokeCircle(tree.x, tree.y, tree.radius);
          shadowGfx.lineStyle(2, 0xfacc15, 0.85);
          shadowGfx.strokeCircle(tree.x, tree.y, Math.max(6, tree.radius * (1 - prog * 0.7)));
        } else {
          shadowGfx.fillStyle(0x090c07, 0.38);
          shadowGfx.fillEllipse(tree.x, tree.y + 12, tree.radius * 2.1, tree.radius * 0.85);
          shadowGfx.lineStyle(2, 0x22c55e, 0.52);
          shadowGfx.strokeCircle(tree.x, tree.y + 4, tree.radius);
          // Show compact timber HP bar once chopped/damaged
          if (tree.hp < tree.maxHp) {
            const ratio = Math.max(0, Math.min(1, tree.hp / Math.max(1, tree.maxHp)));
            const bw = 38;
            const bx = tree.x - bw * 0.5;
            const by = tree.y - 54;
            hudGfx.fillStyle(0x10140d, 0.88);
            hudGfx.fillRect(bx - 1, by - 1, bw + 2, 6);
            hudGfx.fillStyle(ratio > 0.45 ? 0x4ade80 : 0xfacc15, 1);
            hudGfx.fillRect(bx, by, bw * ratio, 4);
          }
        }
      }
    }

    // Render Baba Yaga's Mortar Blitz swoop lane, hover rune halo & Mortar Spin-Out dizzy stars!
    if (this.babaSprite?.active) {
      const bs = this.babaSprite;
      const be = this.ed(bs);
      const t = this.ctx.getTimeSurvived();
      const pulse = 0.5 + 0.5 * Math.sin(t * 28);

      // Rotating witch-rune aura under Baba Yaga
      const auraR = be.babaStage === "hut_mech" ? 58 : 42;
      shadowGfx.lineStyle(2, be.babaStage === "hut_mech" ? 0xff5400 : 0x4ade80, 0.38 + pulse * 0.2);
      shadowGfx.strokeCircle(bs.x, bs.y + 14, auraR);

      if (
        be.babaActiveAttack === "mortar_swoop" &&
        be.babaWindup !== undefined &&
        be.babaWindup > 0 &&
        be.babaSwoopAng !== undefined
      ) {
        const ang = be.babaSwoopAng;
        const laneLen = 400;
        const halfW = 38;
        const cosA = Math.cos(ang);
        const sinA = Math.sin(ang);
        const pxOff = -sinA * halfW;
        const pyOff = cosA * halfW;
        const ex = bs.x + cosA * laneLen;
        const ey = bs.y + sinA * laneLen;
        shadowGfx.fillStyle(0x4ade80, 0.16 + pulse * 0.14);
        shadowGfx.beginPath();
        shadowGfx.moveTo(bs.x + pxOff, bs.y + pyOff);
        shadowGfx.lineTo(ex + pxOff, ey + pyOff);
        shadowGfx.lineTo(ex - pxOff, ey - pyOff);
        shadowGfx.lineTo(bs.x - pxOff, bs.y - pyOff);
        shadowGfx.closePath();
        shadowGfx.fillPath();
        shadowGfx.lineStyle(3, 0xfacc15, 0.8 + pulse * 0.2);
        shadowGfx.lineBetween(bs.x + pxOff, bs.y + pyOff, ex + pxOff, ey + pyOff);
        shadowGfx.lineBetween(bs.x - pxOff, bs.y - pyOff, ex - pxOff, ey - pyOff);
        shadowGfx.lineStyle(2.5, 0x4ade80, 0.95);
        shadowGfx.lineBetween(bs.x, bs.y, ex, ey);
      }

      if ((be.babaStaggerT ?? 0) > 0) {
        const starY = bs.y - 88;
        for (let si = 0; si < 4; si++) {
          const a = t * 7 + (si * Math.PI) / 2;
          const sx = bs.x + Math.cos(a) * 36;
          const sy = starY + Math.sin(a) * 12;
          hudGfx.fillStyle(0x10140d, 0.9);
          hudGfx.fillCircle(sx, sy, 6.5);
          hudGfx.fillStyle(si % 2 === 0 ? 0x4ade80 : 0x00f5d4, 1);
          hudGfx.fillCircle(sx, sy, 4.5);
        }
      }
    }

    // Render Stage 2 Izbushka MK-Z Chicken-Leg Talon Stomp shockwave telegraphs with 3-talon footprint sigil
    if (this.stompZones.length > 0) {
      for (let i = 0; i < this.stompZones.length; i++) {
        const z = this.stompZones[i]!;
        const prog = Math.max(0, Math.min(1, z.elapsed / Math.max(0.05, z.duration)));
        shadowGfx.fillStyle(0xff2e42, 0.12 + prog * 0.22);
        shadowGfx.fillCircle(z.x, z.y, z.outerRadius * prog);
        shadowGfx.lineStyle(3.5, 0xfacc15, 0.92);
        shadowGfx.strokeCircle(z.x, z.y, z.outerRadius);
        shadowGfx.lineStyle(3, 0xff2e42, 0.95);
        shadowGfx.strokeCircle(z.x, z.y, z.innerRadius);
        shadowGfx.fillStyle(0xff0033, 0.16 + prog * 0.24);
        shadowGfx.fillCircle(z.x, z.y, z.innerRadius * prog);
        // Three giant avian talon claw-print lines inside inner stomp zone
        shadowGfx.lineStyle(4, 0xfacc15, 0.85);
        for (const tAng of [-0.55, 0, 0.55]) {
          shadowGfx.lineBetween(
            z.x,
            z.y + 10,
            z.x + Math.sin(tAng) * (z.innerRadius * 0.68),
            z.y - Math.cos(tAng) * (z.innerRadius * 0.68),
          );
        }
      }
    }

    // Render Stage 2 Stove-Chimney Ember Barrage targets & arcing witch-fire orbs
    if (this.chimneyZones.length > 0) {
      const t = this.ctx.getTimeSurvived();
      for (let i = 0; i < this.chimneyZones.length; i++) {
        const z = this.chimneyZones[i]!;
        if (z.x < minX - 120 || z.x > maxX + 120 || z.y < minY - 120 || z.y > maxY + 120) continue;
        const prog = Math.max(0, Math.min(1, z.elapsed / Math.max(0.05, z.duration)));
        const pulse = 0.5 + 0.5 * Math.sin(t * 24 + i);
        shadowGfx.lineStyle(5, 0x10140d, 0.72);
        shadowGfx.strokeCircle(z.x, z.y, z.radius);
        shadowGfx.lineStyle(3, 0xff5400, 0.95);
        shadowGfx.strokeCircle(z.x, z.y, z.radius);
        shadowGfx.fillStyle(prog > 0.72 ? 0xff5400 : 0x22c55e, 0.14 + prog * 0.26);
        shadowGfx.fillCircle(z.x, z.y, z.radius * prog);
        shadowGfx.lineStyle(2, 0xfacc15, 0.75 + pulse * 0.25);
        shadowGfx.strokeCircle(z.x, z.y, Math.max(12, z.radius * (1 - prog * 0.7)));

        // Arcing glowing cauldron ember descending from the brick chimney with green smoke trail
        const arcX = z.launchX + (z.x - z.launchX) * prog;
        const arcY = z.launchY + (z.y - z.launchY) * prog - Math.sin(prog * Math.PI) * 165;
        const prevProg = Math.max(0, prog - 0.08);
        const tailX = z.launchX + (z.x - z.launchX) * prevProg;
        const tailY = z.launchY + (z.y - z.launchY) * prevProg - Math.sin(prevProg * Math.PI) * 165;
        hudGfx.lineStyle(4, 0x4ade80, 0.7);
        hudGfx.lineBetween(tailX, tailY, arcX, arcY);
        hudGfx.fillStyle(0xff5400, 1);
        hudGfx.fillCircle(arcX, arcY, 9.5);
        hudGfx.fillStyle(0xfacc15, 1);
        hudGfx.fillCircle(arcX, arcY, 5.5);
        hudGfx.fillStyle(0x4ade80, 0.95);
        hudGfx.fillCircle(arcX - 2, arcY - 2, 2.5);
      }
    }

    // === KATEŘINA II. VELIKÁ (CARS-BOT 3000) OVERLAYS & TELEGRAPHS ===
    const tNow = this.ctx.getTimeSurvived();

    // 1. Nové Rusko — Burning Scorched Tank Tread Fire Zones
    for (let i = 0; i < this.treadFireZones.length; i++) {
      const f = this.treadFireZones[i]!;
      if (f.x < minX - 80 || f.x > maxX + 80 || f.y < minY - 80 || f.y > maxY + 80) continue;
      const alpha = Math.min(1, f.life / 1.2);
      const flick = 0.78 + 0.22 * Math.sin(tNow * 16 + f.id);
      shadowGfx.fillStyle(0x18181b, 0.52 * alpha);
      shadowGfx.fillEllipse(f.x, f.y, f.radius * 2.1, f.radius * 1.25);
      shadowGfx.fillStyle(0xdc2626, 0.34 * alpha * flick);
      shadowGfx.fillCircle(f.x, f.y, f.radius * 0.95);
      shadowGfx.fillStyle(0xff5400, 0.56 * alpha * flick);
      shadowGfx.fillCircle(f.x + Math.sin(tNow * 10 + f.id) * 4, f.y - 3, f.radius * 0.62);
      shadowGfx.fillStyle(0xfef08a, 0.65 * alpha * flick);
      shadowGfx.fillCircle(f.x, f.y - 5, f.radius * 0.28);
      shadowGfx.lineStyle(2, 0xfacc15, 0.55 * alpha);
      shadowGfx.strokeCircle(f.x, f.y, f.radius);
    }

    // 2. Fabergé Cluster Bomb Warning Rings & Parabolic Arcing Eggs
    for (let i = 0; i < this.fabergeZones.length; i++) {
      const z = this.fabergeZones[i]!;
      const prog = Math.max(0, Math.min(1, z.elapsed / Math.max(0.05, z.duration)));
      shadowGfx.lineStyle(4, 0x10140d, 0.7);
      shadowGfx.strokeCircle(z.x, z.y, z.radius);
      shadowGfx.lineStyle(3, 0xfacc15, 0.95);
      shadowGfx.strokeCircle(z.x, z.y, z.radius);
      shadowGfx.fillStyle(0xef4444, 0.14 + prog * 0.28);
      shadowGfx.fillCircle(z.x, z.y, z.radius * prog);
      shadowGfx.lineStyle(2, 0xffffff, 0.8);
      shadowGfx.strokeCircle(z.x, z.y, Math.max(10, z.radius * (1 - prog * 0.75)));

      const arcX = z.launchX + (z.x - z.launchX) * prog;
      const arcY = z.launchY + (z.y - z.launchY) * prog - Math.sin(prog * Math.PI) * 185;
      hudGfx.fillStyle(0xb91c1c, 1);
      hudGfx.fillEllipse(arcX, arcY, 16, 20);
      hudGfx.lineStyle(2, 0xfacc15, 1);
      hudGfx.strokeEllipse(arcX, arcY, 16, 20);
      hudGfx.fillStyle(0xfef08a, 1);
      hudGfx.fillCircle(arcX, arcY - 2, 3.5);
    }

    // 3. Phase 1 Imperial Artillery Impact Zones
    for (let i = 0; i < this.imperialArtilleryZones.length; i++) {
      const z = this.imperialArtilleryZones[i]!;
      const prog = Math.max(0, Math.min(1, z.elapsed / Math.max(0.05, z.duration)));
      shadowGfx.lineStyle(3.5, 0xff5400, 0.92);
      shadowGfx.strokeCircle(z.x, z.y, z.radius);
      shadowGfx.fillStyle(0xff2e42, 0.14 + prog * 0.28);
      shadowGfx.fillCircle(z.x, z.y, z.radius * prog);
      shadowGfx.lineStyle(2, 0xfacc15, 0.85);
      shadowGfx.lineBetween(z.x - 12, z.y, z.x + 12, z.y);
      shadowGfx.lineBetween(z.x, z.y - 12, z.x, z.y + 12);
    }

    // 4. Potemkin Barricade Drop Telegraphs & HP Bars
    for (let i = 0; i < this.potemkinBarricades.length; i++) {
      const b = this.potemkinBarricades[i]!;
      if (!b.emerged) {
        const prog = Math.max(0, Math.min(1, b.elapsed / Math.max(0.05, b.emergeDelay)));
        shadowGfx.fillStyle(0x0d9488, 0.2 + prog * 0.24);
        shadowGfx.fillCircle(b.x, b.y, b.radius);
        shadowGfx.lineStyle(3, 0x2dd4bf, 0.95);
        shadowGfx.strokeCircle(b.x, b.y, b.radius);
        shadowGfx.lineStyle(2, 0xfacc15, 0.9);
        shadowGfx.strokeCircle(b.x, b.y, Math.max(8, b.radius * (1 - prog * 0.72)));
      } else if (b.hp < b.maxHp) {
        const ratio = Math.max(0, Math.min(1, b.hp / Math.max(1, b.maxHp)));
        const bw = 44;
        const bx = b.x - bw * 0.5;
        const by = b.y - 58;
        hudGfx.fillStyle(0x10140d, 0.88);
        hudGfx.fillRect(bx - 1, by - 1, bw + 2, 6);
        hudGfx.fillStyle(b.rewardKind === "medkit" ? 0x4ade80 : 0x2dd4bf, 1);
        hudGfx.fillRect(bx, by, bw * ratio, 4);
      }
    }

    // 5. Phase 3 Falling Mechanical Monument Telegraphs
    for (let i = 0; i < this.monuments.length; i++) {
      const m = this.monuments[i]!;
      if (!m.impacted) {
        const prog = Math.max(0, Math.min(1, m.elapsed / Math.max(0.05, m.impactDelay)));
        shadowGfx.fillStyle(0xff2e42, 0.16 + prog * 0.3);
        shadowGfx.fillCircle(m.x, m.y, m.radius * prog);
        shadowGfx.lineStyle(4, 0xfacc15, 0.95);
        shadowGfx.strokeCircle(m.x, m.y, m.radius);
        // Falling giant bronze monument shadow silhouette descending from above!
        const dropY = m.y - (1 - prog) * 320;
        hudGfx.fillStyle(0x78350f, 0.92);
        hudGfx.fillRect(m.x - 22, dropY - 56, 44, 56);
        hudGfx.lineStyle(3, 0xfacc15, 0.95);
        hudGfx.strokeRect(m.x - 22, dropY - 56, 44, 56);
      } else {
        shadowGfx.lineStyle(2.5, 0xeab308, 0.45);
        shadowGfx.strokeCircle(m.x, m.y + 4, m.radius);
      }
    }

    // 6. Catherine II Boss Visuals: Phase 1 Rotating Gear Shield, Exposed Weak Spot, Laser Beam, Saw Blades & Phase 3 Rockets/Flames
    if (this.catherineSprite?.active) {
      const cs = this.catherineSprite;
      const ce = this.ed(cs);
      const phase = ce.catherinePhase ?? "phase1";
      const pulse = 0.5 + 0.5 * Math.sin(tNow * 22);
      const dir = ce.face < 0 ? -1 : 1;

      // Phase 1 Defensive Imperial Rampart: rotating brass gear shield orbs around her monumental crinoline
      if (
        phase === "phase1" &&
        (ce.catherineGearExposeT ?? 0) <= 0 &&
        (ce.catherineStunT ?? 0) <= 0
      ) {
        shadowGfx.lineStyle(3, 0xeab308, 0.58);
        shadowGfx.strokeEllipse(cs.x, cs.y + 58, 272, 114);
        for (let g = 0; g < 6; g++) {
          const a = tNow * 2.1 + (g / 6) * Math.PI * 2;
          const gx = cs.x + Math.cos(a) * 136;
          const gy = cs.y + 56 + Math.sin(a) * 56;
          hudGfx.fillStyle(0x10140d, 0.92);
          hudGfx.fillCircle(gx, gy, 11.5);
          hudGfx.fillStyle(0xeab308, 1);
          hudGfx.fillCircle(gx, gy, 8.5);
          hudGfx.fillStyle(0x475569, 1);
          hudGfx.fillCircle(gx, gy, 3.5);
        }
      }

      // Exposed Weak-Spot Rotating Gears indicator under skirt hem (flashing cyan-gold!)
      if ((ce.catherineGearExposeT ?? 0) > 0 && (ce.catherineStunT ?? 0) <= 0) {
        const wy = cs.y + 92;
        hudGfx.lineStyle(4, pulse > 0.5 ? 0x00f5d4 : 0xfacc15, 0.95);
        hudGfx.strokeEllipse(cs.x, wy, 146 + pulse * 12, 42 + pulse * 5);
        hudGfx.fillStyle(0x00f5d4, 0.24 + pulse * 0.2);
        hudGfx.fillEllipse(cs.x, wy, 134, 34);
        for (let gi = -2; gi <= 2; gi++) {
          hudGfx.fillStyle(0xfef08a, 0.95);
          hudGfx.fillCircle(cs.x + gi * 26, wy, 6.5 + pulse * 2);
        }
      }

      // Phase 2/3 Crinoline Buzzsaw Charge Corridor Telegraph (readable lane for dodging OR Decoy Jam bait!)
      if (
        ce.catherineActiveAttack === "crinoline_saw_rush" &&
        (ce.catherineWindup ?? 0) > 0 &&
        (ce.catherineStunT ?? 0) <= 0
      ) {
        const ang = ce.catherineSawAng ?? ce.aim ?? 0;
        const cos = Math.cos(ang);
        const sin = Math.sin(ang);
        const perpX = -sin * CATHERINE_SAW_LANE_HALF_WIDTH;
        const perpY = cos * CATHERINE_SAW_LANE_HALF_WIDTH;
        const ex = cs.x + cos * CATHERINE_SAW_LANE_LENGTH;
        const ey = cs.y + 42 + sin * CATHERINE_SAW_LANE_LENGTH;
        const sy0 = cs.y + 42;
        shadowGfx.fillStyle(0xff5400, 0.14 + pulse * 0.12);
        shadowGfx.beginPath();
        shadowGfx.moveTo(cs.x + perpX, sy0 + perpY);
        shadowGfx.lineTo(ex + perpX, ey + perpY);
        shadowGfx.lineTo(ex - perpX, ey - perpY);
        shadowGfx.lineTo(cs.x - perpX, sy0 - perpY);
        shadowGfx.closePath();
        shadowGfx.fillPath();
        shadowGfx.lineStyle(3, 0xff5400, 0.72 + pulse * 0.25);
        shadowGfx.lineBetween(cs.x + perpX, sy0 + perpY, ex + perpX, ey + perpY);
        shadowGfx.lineBetween(cs.x - perpX, sy0 - perpY, ex - perpX, ey - perpY);
        // Animated chevron arrows sweeping forward along the buzzsaw charge lane
        for (let ci = 0; ci < 4; ci++) {
          const d = ((tNow * 240 + ci * 105) % CATHERINE_SAW_LANE_LENGTH) + 28;
          const cx0 = cs.x + cos * d;
          const cy0 = sy0 + sin * d;
          hudGfx.lineStyle(3, 0xfef08a, 0.85);
          hudGfx.lineBetween(
            cx0 - cos * 16 + perpX * 0.35,
            cy0 - sin * 16 + perpY * 0.35,
            cx0,
            cy0,
          );
          hudGfx.lineBetween(
            cx0 - cos * 16 - perpX * 0.35,
            cy0 - sin * 16 - perpY * 0.35,
            cx0,
            cy0,
          );
        }
      }

      // Phase 2 Crinoline Buzzsaw Spinning Blades
      if ((ce.catherineSawLeft ?? 0) > 0) {
        hudGfx.lineStyle(6, 0xff5400, 0.95);
        hudGfx.strokeEllipse(cs.x, cs.y + 46, 304, 126);
        hudGfx.lineStyle(3.5, 0xfef08a, 0.95);
        for (let k = 0; k < 10; k++) {
          const a = tNow * 16 + (k / 10) * Math.PI * 2;
          hudGfx.lineBetween(
            cs.x + Math.cos(a) * 128,
            cs.y + 46 + Math.sin(a) * 52,
            cs.x + Math.cos(a) * 166,
            cs.y + 46 + Math.sin(a) * 70,
          );
        }
      }

      // Phase 3 Overdrive: Blazing Wig Chimney Flames + Under-Skirt Rocket Thrusters!
      if (phase === "phase3") {
        for (const cxOff of [-43, 43]) {
          const fx = cs.x + cxOff;
          const fy = cs.y - 148;
          hudGfx.fillStyle(0xff5400, 0.92);
          hudGfx.fillTriangle(
            fx - 13,
            fy,
            fx + 13,
            fy,
            fx + Math.sin(tNow * 24 + cxOff) * 6,
            fy - 36 - pulse * 12,
          );
          hudGfx.fillStyle(0xfef08a, 0.95);
          hudGfx.fillTriangle(fx - 7, fy, fx + 7, fy, fx, fy - 22 - pulse * 7);
        }
        // Twin rocket thruster flames roaring beneath her colossal crinoline!
        for (const rxOff of [-68, 68]) {
          const rx = cs.x + rxOff;
          const ry = cs.y + 106;
          hudGfx.fillStyle(0x38bdf8, 0.85);
          hudGfx.fillTriangle(rx - 13, ry, rx + 13, ry, rx, ry + 36 + pulse * 14);
          hudGfx.fillStyle(0xffffff, 0.95);
          hudGfx.fillTriangle(rx - 6, ry, rx + 6, ry, rx, ry + 20 + pulse * 7);
        }
      }

      // Gubernátorský hněv (Governor's Wrath) Laser Sight-Line Telegraph & Active Sweeping Beam
      const origX = cs.x + dir * 128;
      const origY = cs.y - 121;
      if (ce.catherineActiveAttack === "governor_laser" && (ce.catherineWindup ?? 0) > 0) {
        const startAng = computeGovernorLaserAngle(
          ce.catherineLaserBaseAim ?? 0,
          0,
          ce.catherineLaserSweepDir ?? 1,
        );
        const ex = origX + Math.cos(startAng) * GOVERNOR_LASER_RANGE;
        const ey = origY + Math.sin(startAng) * GOVERNOR_LASER_RANGE;
        hudGfx.lineStyle(4, 0xff2e42, 0.45 + pulse * 0.5);
        hudGfx.lineBetween(origX, origY, ex, ey);
        hudGfx.lineStyle(2, 0xfef08a, 0.85);
        hudGfx.lineBetween(origX, origY, ex, ey);
        hudGfx.fillStyle(0xff2e42, 0.85);
        hudGfx.fillCircle(origX, origY, 14 + pulse * 9);
      } else if ((ce.catherineLaserSweepLeft ?? 0) > 0) {
        const totalDur = phase === "phase3" ? 1.55 : 1.75;
        const prog = 1 - ce.catherineLaserSweepLeft! / totalDur;
        const beamAng = computeGovernorLaserAngle(
          ce.catherineLaserBaseAim ?? 0,
          prog,
          ce.catherineLaserSweepDir ?? 1,
        );
        const ex = origX + Math.cos(beamAng) * GOVERNOR_LASER_RANGE;
        const ey = origY + Math.sin(beamAng) * GOVERNOR_LASER_RANGE;
        hudGfx.lineStyle(36, 0xdc2626, 0.35);
        hudGfx.lineBetween(origX, origY, ex, ey);
        hudGfx.lineStyle(20, 0xff2e42, 0.88);
        hudGfx.lineBetween(origX, origY, ex, ey);
        hudGfx.lineStyle(8, 0xfef08a, 1);
        hudGfx.lineBetween(origX, origY, ex, ey);
        hudGfx.fillStyle(0xffffff, 1);
        hudGfx.fillCircle(origX, origY, 18);
      }

      // Stunned Dizzy Stars Halo high above her Imperial Crown
      if ((ce.catherineStunT ?? 0) > 0) {
        const starY = cs.y - 166;
        for (let si = 0; si < 5; si++) {
          const a = tNow * 7.5 + (si / 5) * Math.PI * 2;
          const sx = cs.x + Math.cos(a) * 62;
          const sy = starY + Math.sin(a) * 18;
          hudGfx.fillStyle(0x10140d, 0.92);
          hudGfx.fillCircle(sx, sy, 8);
          hudGfx.fillStyle(si % 2 === 0 ? 0x00f5d4 : 0xfacc15, 1);
          hudGfx.fillCircle(sx, sy, 5.5);
        }
      }

      // 7. Allied Cyber-Tractor Taut Tow-Cable & Hook Latch!
      if (this.cyberTractor.active && this.cyberTractor.hooked) {
        const tx = this.cyberTractor.x;
        const ty = this.cyberTractor.y + 6;
        const bx = cs.x;
        const by = cs.y + 116;
        hudGfx.lineStyle(8, 0x10140d, 0.85);
        hudGfx.lineBetween(tx, ty, bx, by);
        hudGfx.lineStyle(4, 0x00f5d4, 0.95);
        hudGfx.lineBetween(tx, ty, bx, by);
        hudGfx.lineStyle(2, 0xfacc15, 0.95);
        hudGfx.lineBetween(tx, ty, bx, by);
        // Glowing electromagnetic hook anchor clamped onto Catherine's colossal tank treads
        hudGfx.fillStyle(0x00f5d4, 1);
        hudGfx.fillCircle(bx, by, 12 + pulse * 3);
        hudGfx.fillStyle(0xfef08a, 1);
        hudGfx.fillCircle(bx, by, 6);
      }
    }

    // ========================================================================
    // M8 KADYROV BOSS VISUAL OVERLAYS: RING-LIGHT DRONES, DON! WAVES,
    // PALBA DO PRÁZDNA TRACERS, FALLING TRAFFIC LIGHTS, EGO SHIELD,
    // CYBERTRUCK LOCKOUT, TIKTOK SELFIE FLASHES & GREEN-SCREEN HOLOGRAM
    // ========================================================================
    const ktNow = this.ctx.getTimeSurvived();
    const kPulse = 0.5 + 0.5 * Math.sin(ktNow * 8);

    // 1. TikTok Prapor selfie flash bursts on posing allies
    for (let i = 0; i < active.length; i++) {
      const s = active[i]!;
      if (!s.active) continue;
      const e = this.ed(s);
      if (e.tiktokPoserOnly && (e.tiktokFlashVisT ?? 0) > 0) {
        const prog = 1 - e.tiktokFlashVisT! / 0.45;
        const flashR = 26 + prog * 145;
        hudGfx.fillStyle(0xffffff, 0.28 * (1 - prog));
        hudGfx.fillCircle(s.x, s.y - 16, flashR * 0.55);
        hudGfx.lineStyle(3.5, 0x38bdf8, 0.9 * (1 - prog));
        hudGfx.strokeCircle(s.x, s.y - 16, flashR);
      }
    }

    // 2. Palba do prázdna golden MG tracers firing AWAY from Pavel at perimeter traffic lights
    for (let i = 0; i < this.emptyBarrageTracers.length; i++) {
      const tr = this.emptyBarrageTracers[i]!;
      const alpha = clamp(tr.life / tr.maxLife, 0, 1);
      hudGfx.lineStyle(5, 0xffd60a, alpha * 0.85);
      hudGfx.lineBetween(tr.x1, tr.y1, tr.x2, tr.y2);
      hudGfx.lineStyle(2, 0xffffff, alpha);
      hudGfx.lineBetween(tr.x1, tr.y1, tr.x2, tr.y2);
      hudGfx.fillStyle(0xffd60a, alpha);
      hudGfx.fillCircle(tr.x2, tr.y2, 10 + (1 - alpha) * 14);
    }

    // 3. Falling smashed traffic-light impact zones (red/yellow/green warning ring + falling silhouette)
    for (let i = 0; i < this.fallingSemaforZones.length; i++) {
      const z = this.fallingSemaforZones[i]!;
      const prog = clamp(z.elapsed / z.duration, 0, 1);
      shadowGfx.fillStyle(0xef4444, 0.12 + prog * 0.2);
      shadowGfx.fillCircle(z.x, z.y, z.radius);
      shadowGfx.lineStyle(3, 0xfacc15, 0.9);
      shadowGfx.strokeCircle(z.x, z.y, z.radius);
      shadowGfx.lineStyle(2.5, 0x22c55e, 0.85);
      shadowGfx.strokeCircle(z.x, z.y, z.radius * (1 - prog * 0.85));
      // Falling black traffic light casing dropping from the sky
      const dropY = z.y - (1 - prog) * 165;
      hudGfx.fillStyle(0x111827, 0.95);
      hudGfx.fillRect(z.x - 8, dropY - 18, 16, 36);
      hudGfx.fillStyle(0xef4444, 1);
      hudGfx.fillCircle(z.x, dropY - 10, 3.5);
      hudGfx.fillStyle(0xfacc15, 1);
      hudGfx.fillCircle(z.x, dropY, 3.5);
      hudGfx.fillStyle(0x22c55e, 1);
      hudGfx.fillCircle(z.x, dropY + 10, 3.5);
    }

    // 4. Expanding "DON!" soundwave rings (crimson/gold notched sonic wave!)
    for (let i = 0; i < this.donWaveZones.length; i++) {
      const z = this.donWaveZones[i]!;
      const prog = clamp(z.elapsed / z.duration, 0, 1);
      const alpha = (1 - prog) * 0.92;
      hudGfx.lineStyle(8 * (1 - prog * 0.45), 0xf43f5e, alpha);
      hudGfx.strokeCircle(z.x, z.y, z.radius);
      hudGfx.lineStyle(3, 0xffd60a, alpha);
      hudGfx.strokeCircle(z.x, z.y, Math.max(12, z.radius - 10));
      // Stylized "D-O-N" sonic crest notches around the expanding perimeter
      for (let ti = 0; ti < 12; ti++) {
        const a = (ti / 12) * Math.PI * 2 + prog * 1.4;
        const rIn = Math.max(8, z.radius - 14);
        const rOut = z.radius + 10;
        hudGfx.lineStyle(3, ti % 2 === 0 ? 0xf43f5e : 0xffd60a, alpha);
        hudGfx.lineBetween(
          z.x + Math.cos(a) * rIn,
          z.y + Math.sin(a) * rIn,
          z.x + Math.cos(a) * rOut,
          z.y + Math.sin(a) * rOut,
        );
      }
    }

    if (this.kadyrovSprite?.active) {
      const ks = this.kadyrovSprite;
      const ke = this.ed(ks);
      const hologramHidden = Boolean(ke.kadyrovHologramActive && !ke.kadyrovHologramRevealed);
      const filmCenterX = hologramHidden ? (ke.kadyrovHologramX ?? ks.x) : ks.x;
      const filmCenterY = hologramHidden ? (ke.kadyrovHologramY ?? ks.y) : ks.y;

      // 5. Two Orbiting Ring-Light Drones filming Kadyrov (or his center hologram) for TikTok!
      const baseOrbit = ke.kadyrovRingAngle ?? ktNow * 2.35;
      for (let di = 0; di < 2; di++) {
        const a = baseOrbit + di * Math.PI;
        const dx = filmCenterX + Math.cos(a) * 94;
        const dy = filmCenterY - 34 + Math.sin(a) * 52;
        // Soft filming spotlight cone pointed back at Kadyrov
        hudGfx.fillStyle(0xe0f2fe, 0.12 + kPulse * 0.06);
        hudGfx.fillTriangle(
          dx,
          dy,
          filmCenterX - 24,
          filmCenterY - 20,
          filmCenterX + 24,
          filmCenterY + 20,
        );
        // Drone body + bright circular ring light
        hudGfx.fillStyle(0x0f172a, 0.95);
        hudGfx.fillCircle(dx, dy, 13);
        hudGfx.lineStyle(4, 0xffffff, 0.98);
        hudGfx.strokeCircle(dx, dy, 11);
        hudGfx.lineStyle(2, 0x38bdf8, 0.92);
        hudGfx.strokeCircle(dx, dy, 14);
        // Red "REC" camera LED
        hudGfx.fillStyle(kPulse > 0.5 ? 0xff2e42 : 0x7f1d1d, 1);
        hudGfx.fillCircle(dx, dy, 3.5);
      }

      // 6. Ego Shield shimmering violet/gold rings (1 ring per layer from Taktické kliky!)
      const egoLayers = ke.kadyrovEgoShield ?? 0;
      if (egoLayers > 0 && !hologramHidden) {
        for (let li = 0; li < egoLayers; li++) {
          const r = 64 + li * 9 + kPulse * 3;
          hudGfx.lineStyle(3.2, li % 2 === 0 ? 0xc084fc : 0xffd60a, 0.82);
          hudGfx.strokeCircle(ks.x, ks.y - 6, r);
        }
      }

      // 7. Remotely Disabled Cybertruck electric cyan lockout cage!
      if ((ke.kadyrovCybertruckTrappedT ?? 0) > 0) {
        hudGfx.lineStyle(4, 0x38bdf8, 0.95);
        hudGfx.strokeRect(ks.x - 86, ks.y - 64, 172, 128);
        hudGfx.lineStyle(2, 0xff2e42, 0.55 + kPulse * 0.45);
        hudGfx.strokeRect(ks.x - 94, ks.y - 72, 188, 144);
        hudGfx.fillStyle(0x38bdf8, 0.14 + kPulse * 0.12);
        hudGfx.fillRect(ks.x - 84, ks.y - 62, 168, 124);
      }

      // 8. Prada Boot Slip dizzy stars while flat on his back!
      if ((ke.kadyrovPradaSlipT ?? 0) > 0) {
        for (let si = 0; si < 4; si++) {
          const a = ktNow * 8.5 + (si / 4) * Math.PI * 2;
          const sx = ks.x + Math.cos(a) * 54;
          const sy = ks.y - 46 + Math.sin(a) * 18;
          hudGfx.fillStyle(0xff2e42, 1);
          hudGfx.fillCircle(sx, sy, 6.5);
          hudGfx.fillStyle(0xffd60a, 1);
          hudGfx.fillCircle(sx, sy, 3.5);
        }
      }

      // 9. Phase 3 Green-Screen Frontline Hologram + Rosněfť Corner Beacon!
      if (hologramHidden) {
        const hx = ke.kadyrovHologramX ?? ks.x;
        const hy = ke.kadyrovHologramY ?? ks.y;
        // Chroma-key green-screen backdrop frame
        shadowGfx.fillStyle(0x16a34a, 0.24 + kPulse * 0.1);
        shadowGfx.fillRect(hx - 82, hy - 102, 164, 176);
        shadowGfx.lineStyle(4, 0x4ade80, 0.92);
        shadowGfx.strokeRect(hx - 82, hy - 102, 164, 176);
        // Pixelated green-screen hologram silhouette with flickering horizontal scanlines
        hudGfx.fillStyle(0x22c55e, 0.36 + kPulse * 0.16);
        hudGfx.fillRect(hx - 34, hy - 68, 68, 118);
        hudGfx.fillStyle(0x86efac, 0.72);
        hudGfx.fillCircle(hx, hy - 74, 22);
        for (let sl = -80; sl <= 54; sl += 10) {
          const jitter = Math.sin(ktNow * 24 + sl) * 8;
          hudGfx.lineStyle(2, 0x4ade80, 0.75);
          hudGfx.lineBetween(hx - 46 + jitter, hy + sl, hx + 46 + jitter, hy + sl);
        }

        // Pulsing Rosněfť corner discovery ring around the real Kadyrov + guiding arrow from Pavel!
        shadowGfx.lineStyle(4, 0xffd60a, 0.65 + kPulse * 0.35);
        shadowGfx.strokeCircle(ks.x, ks.y, KADYROV_GAS_STATION_REVEAL_RADIUS);
        const toRealAng = Math.atan2(ks.y - this.ctx.player.y, ks.x - this.ctx.player.x);
        const ptrX = this.ctx.player.x + Math.cos(toRealAng) * 96;
        const ptrY = this.ctx.player.y + Math.sin(toRealAng) * 96;
        hudGfx.lineStyle(4, 0xffd60a, 0.95);
        hudGfx.lineBetween(
          this.ctx.player.x + Math.cos(toRealAng) * 62,
          this.ctx.player.y + Math.sin(toRealAng) * 62,
          ptrX,
          ptrY,
        );
        hudGfx.fillStyle(0xffd60a, 1);
        hudGfx.fillCircle(ptrX, ptrY, 7);
      }
    }

    // Mission 4: Inflatable Tsar-Tank (Putin Body Double #7) telegraphs & surrender spotlight
    if (this.balloonTankSprite?.active) {
      const bs = this.balloonTankSprite;
      const be = this.ed(bs);
      const btNow = this.ctx.getTimeSurvived();
      const bPulse = 0.5 + 0.5 * Math.sin(btNow * 10);

      if (be.balloonTankSurrendering) {
        // Comical bright white-gold surrender spotlight around deflated pancake tank!
        shadowGfx.fillStyle(0xffffff, 0.16 + bPulse * 0.1);
        shadowGfx.fillCircle(bs.x, bs.y + 8, 138);
        shadowGfx.lineStyle(4, 0xffffff, 0.92);
        shadowGfx.strokeCircle(bs.x, bs.y + 8, 138);
        shadowGfx.lineStyle(3, 0xffd60a, 0.72);
        shadowGfx.strokeCircle(bs.x, bs.y + 8, 152 + bPulse * 8);
      } else {
        // Megaphone Morale Pep-Talk golden aura ring
        if (
          (be.balloonTankMoralePulseT ?? 0) > 0 ||
          be.balloonTankActiveAttack === "morale_speech"
        ) {
          const rProg = 1 - Math.min(1, (be.balloonTankMoralePulseT ?? 0.5) / 1.4);
          const ringR = 95 + rProg * (BALLOON_TANK_MORALE_RADIUS - 95);
          shadowGfx.lineStyle(4, 0xffd60a, 0.72);
          shadowGfx.strokeCircle(bs.x, bs.y, ringR);
          shadowGfx.fillStyle(0xffd60a, 0.08);
          shadowGfx.fillCircle(bs.x, bs.y, BALLOON_TANK_MORALE_RADIUS);
        }

        // Over-the-top crimson "OMEGA LASER" sightline telegraph for the tiny foam ball!
        if (be.balloonTankActiveAttack === "foam_cannon" && (be.balloonTankWindup ?? 0) > 0) {
          const tx = be.balloonTankFoamTargetX ?? this.ctx.player.x;
          const ty = be.balloonTankFoamTargetY ?? this.ctx.player.y;
          const ang = Math.atan2(ty - bs.y, tx - bs.x);
          const endX = bs.x + Math.cos(ang) * 440;
          const endY = bs.y + Math.sin(ang) * 440;
          shadowGfx.lineStyle(18, 0xff2e42, 0.18 + bPulse * 0.16);
          shadowGfx.lineBetween(bs.x, bs.y - 12, endX, endY);
          hudGfx.lineStyle(4, 0xff2e42, 0.85 + bPulse * 0.15);
          hudGfx.lineBetween(bs.x, bs.y - 12, endX, endY);
          hudGfx.lineStyle(3, 0xffd60a, 0.9);
          hudGfx.strokeCircle(tx, ty, 32 + bPulse * 8);
        }

        // Cyan hissing air-leak jets when punctured
        if (be.balloonTankStage === "leaking" || be.balloonTankStage === "sagging") {
          const leakDir = be.face < 0 ? 1 : -1;
          const jetLen = 28 + bPulse * 24;
          hudGfx.lineStyle(3, 0x38bdf8, 0.85);
          hudGfx.lineBetween(
            bs.x + leakDir * 30,
            bs.y - 12,
            bs.x + leakDir * (30 + jetLen),
            bs.y - 24,
          );
          hudGfx.lineStyle(2, 0xe0f2fe, 0.8);
          hudGfx.lineBetween(
            bs.x + leakDir * 24,
            bs.y + 4,
            bs.x + leakDir * (24 + jetLen * 0.8),
            bs.y + 14,
          );
        }
      }
    }

    // Mission 10 Final Boss: Vladimír, Pán Dlouhého Stolu — Long Table, Red Line, Bear Smoke/Dash/Tractor, Open Windows & Golden Chest
    const vNow = this.ctx.getTimeSurvived();
    const vPulse = 0.5 + 0.5 * Math.sin(vNow * 10);

    // Phase 2 billowing black diesel exhaust clouds
    for (let i = 0; i < this.vladimirBearSmoke.length; i++) {
      const sm = this.vladimirBearSmoke[i]!;
      const alpha = Math.max(0, Math.min(0.62, (sm.life / Math.max(0.1, sm.maxLife)) * 0.62));
      shadowGfx.fillStyle(0x111318, alpha);
      shadowGfx.fillCircle(sm.x, sm.y, sm.radius);
      shadowGfx.lineStyle(2, 0x2a2f3a, alpha * 0.65);
      shadowGfx.strokeCircle(sm.x, sm.y, sm.radius);
    }

    // Golden Chest aura glow + rotating sunburst rays
    if (this.vladimirChest.active) {
      const ch = this.vladimirChest;
      shadowGfx.fillStyle(0xffd60a, 0.22 + vPulse * 0.14);
      shadowGfx.fillCircle(ch.x, ch.y + 6, 82 + vPulse * 12);
      for (let ray = 0; ray < 8; ray++) {
        const rAng = vNow * 1.35 + (ray * Math.PI) / 4;
        const rLen = ray % 2 === 0 ? 104 + vPulse * 14 : 74 + vPulse * 10;
        hudGfx.lineStyle(ray % 2 === 0 ? 4 : 2, ray % 2 === 0 ? 0xffd60a : 0xfef08a, 0.72);
        hudGfx.lineBetween(
          ch.x + Math.cos(rAng) * 28,
          ch.y + 4 + Math.sin(rAng) * 28,
          ch.x + Math.cos(rAng) * rLen,
          ch.y + 4 + Math.sin(rAng) * rLen,
        );
      }
      hudGfx.lineStyle(4, 0xffd60a, 0.94);
      hudGfx.strokeCircle(ch.x, ch.y + 6, 70 + vPulse * 8);
    }

    if (this.historianSprite?.active) {
      const hs = this.historianSprite;
      const he = this.ed(hs);
      // Friendly tricolor Marathon Hotline tether (ADR-0013) from north Élysée booth to Vlad or Decoy
      if (he.historianHotlineActive || (he.historianWhirlpoolT ?? 0) > 0) {
        const decoy =
          (he.historianWhirlpoolT ?? 0) > 0 && this.ctx.decoy.active
            ? { x: this.ctx.decoy.x, y: this.ctx.decoy.y }
            : null;
        const endX = decoy ? decoy.x : hs.x;
        const endY = decoy ? decoy.y : hs.y - 12;
        const boothX = 1800;
        const boothY = Math.max(180, hs.y - 360);
        hudGfx.lineStyle(5, 0x2563eb, 0.85);
        hudGfx.lineBetween(boothX - 3, boothY, endX - 3, endY);
        hudGfx.lineStyle(3, 0xf8fafc, 0.9);
        hudGfx.lineBetween(boothX, boothY, endX, endY);
        hudGfx.lineStyle(3, 0xdc2626, 0.85);
        hudGfx.lineBetween(boothX + 3, boothY, endX + 3, endY);
        hudGfx.fillStyle(0xfacc15, 0.95);
        hudGfx.fillCircle(endX, endY, 8 + vPulse * 4);
      }
      // Tucker's sweeping yellow Squinty-Confused Spotlight cone
      if ((he.historianSpotlightT ?? 0) > 0) {
        const ang = he.historianSpotlightAng ?? 0;
        const sx = hs.x + Math.cos(ang) * 210;
        const sy = hs.y + Math.sin(ang) * 210;
        shadowGfx.fillStyle(0xfacc15, 0.22 + vPulse * 0.08);
        shadowGfx.fillCircle(sx, sy, HISTORIAN_SPOTLIGHT_RADIUS);
        hudGfx.lineStyle(3, 0xfef08a, 0.85);
        hudGfx.strokeCircle(sx, sy, HISTORIAN_SPOTLIGHT_RADIUS);
      }
    }
    if (this.kunoichiSmokes.length > 0) {
      for (let i = 0; i < this.kunoichiSmokes.length; i++) {
        const sm = this.kunoichiSmokes[i]!;
        const a = Math.min(0.45, sm.life * 0.14);
        shadowGfx.fillStyle(0xbe123c, a);
        shadowGfx.fillCircle(sm.x, sm.y, sm.radius);
        hudGfx.lineStyle(2, 0xfb7185, a * 0.9);
        hudGfx.strokeCircle(sm.x, sm.y, sm.radius);
      }
    }
    if (this.seagalLasers.length > 0) {
      for (let i = 0; i < this.seagalLasers.length; i++) {
        const l = this.seagalLasers[i]!;
        if (l.windup > 0) {
          hudGfx.lineStyle(4, 0xfef08a, 0.65);
          hudGfx.lineBetween(l.x1, l.y1, l.x2, l.y2);
        } else {
          hudGfx.lineStyle(18, 0xef4444, 0.38);
          hudGfx.lineBetween(l.x1, l.y1, l.x2, l.y2);
          hudGfx.lineStyle(6, 0xffffff, 0.92);
          hudGfx.lineBetween(l.x1, l.y1, l.x2, l.y2);
        }
      }
    }
    if (this.seagalSprite?.active) {
      const ss = this.seagalSprite;
      const se = this.ed(ss);
      if ((se.seagalWindup ?? 0) > 0) {
        const ang = Math.atan2(se.seagalChargeVy ?? 0, se.seagalChargeVx ?? 1);
        hudGfx.lineStyle(6, 0xfacc15, 0.78);
        hudGfx.lineBetween(ss.x, ss.y, ss.x + Math.cos(ang) * 340, ss.y + Math.sin(ang) * 340);
      }
      if ((se.seagalCarrotT ?? 0) > 0) {
        hudGfx.lineStyle(4, 0x22c55e, 0.85);
        hudGfx.strokeCircle(ss.x, ss.y, 92 + Math.sin(vNow * 14) * 8);
      }
      const orbCount = se.seagalPassportOrbs ?? 0;
      if (orbCount > 0) {
        for (let oi = 0; oi < orbCount; oi++) {
          const p = computePassportOrbPos(
            ss.x,
            ss.y,
            se.seagalPassportAng ?? 0,
            oi,
            orbCount,
            SEAGAL_PASSPORT_ORBIT_RADIUS,
          );
          hudGfx.fillStyle(0xdc2626, 0.92);
          hudGfx.fillRect(p.x - 11, p.y - 14, 22, 28);
          hudGfx.lineStyle(2, 0xfacc15, 0.95);
          hudGfx.strokeRect(p.x - 11, p.y - 14, 22, 28);
        }
      }
    }
    if (this.vladimirSprite?.active) {
      const vs = this.vladimirSprite;
      const ve = this.ed(vs);
      if (ve.vladimirEscaping) {
        // Comical vertical rocket booster flame jet & expanding exhaust smoke rings beneath Vladimír!
        if (vs.visible) {
          const flameLen = 88 + Math.sin(vNow * 48) * 24;
          const nozzleY = vs.y + 44;
          // Trailing expanding smoke rings
          for (let r = 0; r < 3; r++) {
            const ry = nozzleY + 26 + r * 36 + ((vNow * 220 + r * 28) % 34);
            const rxOff = Math.sin(vNow * 16 + r * 2.1) * 7;
            const rad = 18 + r * 11;
            const rAlpha = Math.max(0.18, 0.65 - r * 0.17);
            shadowGfx.fillStyle(0xe2e8f0, rAlpha);
            shadowGfx.fillCircle(vs.x + rxOff, ry, rad);
            hudGfx.lineStyle(2, 0xf8fafc, rAlpha * 0.8);
            hudGfx.strokeCircle(vs.x + rxOff, ry, rad);
          }
          // Outer crimson-orange rocket exhaust cone
          hudGfx.fillStyle(0xff4500, 0.94);
          hudGfx.fillTriangle(vs.x - 22, nozzleY, vs.x + 22, nozzleY, vs.x, nozzleY + flameLen);
          // Mid golden-amber flame
          hudGfx.fillStyle(0xffd60a, 0.96);
          hudGfx.fillTriangle(
            vs.x - 14,
            nozzleY,
            vs.x + 14,
            nozzleY,
            vs.x,
            nozzleY + flameLen * 0.72,
          );
          // White-hot booster core
          hudGfx.fillStyle(0xffffff, 0.98);
          hudGfx.fillTriangle(
            vs.x - 7,
            nozzleY,
            vs.x + 7,
            nozzleY,
            vs.x,
            nozzleY + flameLen * 0.42,
          );
        }
      } else {
        const vPhase = ve.vladimirPhase ?? 1;
        if (vPhase === 1) {
          // Draw welded rotating Long White Banquet Table extending from Vladimír's throne!
          const ang = ve.vladimirTableAngle ?? 0;
          const cos = Math.cos(ang);
          const sin = Math.sin(ang);
          const perpX = -sin;
          const perpY = cos;
          const startDist = 42;
          const endDist = VLADIMIR_LONG_TABLE_LENGTH;
          const hw = VLADIMIR_LONG_TABLE_HALF_WIDTH;
          const innerHw = Math.max(8, hw - 7);

          const x1 = vs.x + cos * startDist + perpX * hw;
          const y1 = vs.y + sin * startDist + perpY * hw;
          const x2 = vs.x + cos * endDist + perpX * hw;
          const y2 = vs.y + sin * endDist + perpY * hw;
          const x3 = vs.x + cos * endDist - perpX * hw;
          const y3 = vs.y + sin * endDist - perpY * hw;
          const x4 = vs.x + cos * startDist - perpX * hw;
          const y4 = vs.y + sin * startDist - perpY * hw;

          // Table drop shadow
          shadowGfx.fillStyle(0x000000, 0.34);
          shadowGfx.beginPath();
          shadowGfx.moveTo(x1 + 8, y1 + 12);
          shadowGfx.lineTo(x2 + 8, y2 + 12);
          shadowGfx.lineTo(x3 + 8, y3 + 12);
          shadowGfx.lineTo(x4 + 8, y4 + 12);
          shadowGfx.closePath();
          shadowGfx.fillPath();

          // Gleaming ivory-white baroque tabletop with gold inlay border
          hudGfx.fillStyle(0xf8fafc, 0.98);
          hudGfx.beginPath();
          hudGfx.moveTo(x1, y1);
          hudGfx.lineTo(x2, y2);
          hudGfx.lineTo(x3, y3);
          hudGfx.lineTo(x4, y4);
          hudGfx.closePath();
          hudGfx.fillPath();

          hudGfx.lineStyle(4, 0xd4a428, 1);
          hudGfx.strokePath();

          // Recessed inner cream molding & fine gold trim line
          hudGfx.fillStyle(0xfffbeb, 0.92);
          hudGfx.beginPath();
          hudGfx.moveTo(
            vs.x + cos * (startDist + 10) + perpX * innerHw,
            vs.y + sin * (startDist + 10) + perpY * innerHw,
          );
          hudGfx.lineTo(
            vs.x + cos * (endDist - 10) + perpX * innerHw,
            vs.y + sin * (endDist - 10) + perpY * innerHw,
          );
          hudGfx.lineTo(
            vs.x + cos * (endDist - 10) - perpX * innerHw,
            vs.y + sin * (endDist - 10) - perpY * innerHw,
          );
          hudGfx.lineTo(
            vs.x + cos * (startDist + 10) - perpX * innerHw,
            vs.y + sin * (startDist + 10) - perpY * innerHw,
          );
          hudGfx.closePath();
          hudGfx.fillPath();
          hudGfx.lineStyle(1.5, 0xeab308, 0.72);
          hudGfx.strokePath();

          // Ornate golden candelabra, floral centerpieces & tiny teacups along the absurdly long table!
          for (let d = 105; d < endDist - 35; d += 92) {
            const tx = vs.x + cos * d;
            const ty = vs.y + sin * d;
            hudGfx.fillStyle(0xd4a428, 0.98);
            hudGfx.fillCircle(tx, ty, 6);
            hudGfx.fillStyle(0xfef08a, 0.95);
            hudGfx.fillCircle(tx - perpX * 6, ty - perpY * 6, 3);
            hudGfx.fillCircle(tx + perpX * 6, ty + perpY * 6, 3);
            hudGfx.fillStyle(0xffffff, 1);
            hudGfx.fillCircle(tx + perpX * 12, ty + perpY * 12, 3.2);
          }

          // Comically tiny lonely empty guest chair perched at the far end of the 420px table!
          const chairX = vs.x + cos * (endDist + 18);
          const chairY = vs.y + sin * (endDist + 18);
          hudGfx.fillStyle(0x7c2d12, 0.96);
          hudGfx.fillCircle(chairX, chairY, 9);
          hudGfx.lineStyle(2, 0xfbbf24, 0.95);
          hudGfx.strokeCircle(chairX, chairY, 9);
          hudGfx.fillStyle(0xb91c1c, 0.96);
          hudGfx.fillCircle(chairX - cos * 2, chairY - sin * 2, 5.5);

          // Orbiting washing machine protective shield ring hint
          let washersAlive = 0;
          for (let wi = 0; wi < this.vladimirWashers.length; wi++) {
            const w = this.vladimirWashers[wi]!;
            if (!w.active) continue;
            washersAlive++;
            hudGfx.lineStyle(2, 0x38bdf8, 0.72);
            hudGfx.strokeCircle(w.x, w.y, VLADIMIR_WASHER_HIT_RADIUS);
          }
          if (washersAlive > 0) {
            shadowGfx.lineStyle(2, 0x38bdf8, 0.25);
            shadowGfx.strokeCircle(vs.x, vs.y, VLADIMIR_WASHER_ORBIT_RADIUS);
          }

          // "Červená linie" comical crimson bluff stripe
          if (this.vladimirRedLine.active) {
            const rl = this.vladimirRedLine;
            const rCos = Math.cos(rl.angle);
            const rSin = Math.sin(rl.angle);
            const rPx = -rSin * (VLADIMIR_REDLINE_WIDTH * 0.5);
            const rPy = rCos * (VLADIMIR_REDLINE_WIDTH * 0.5);
            const ex = rl.x + rCos * VLADIMIR_REDLINE_LENGTH;
            const ey = rl.y + rSin * VLADIMIR_REDLINE_LENGTH;
            shadowGfx.fillStyle(0xdc2626, 0.22 + vPulse * 0.16);
            shadowGfx.beginPath();
            shadowGfx.moveTo(rl.x + rPx, rl.y + rPy);
            shadowGfx.lineTo(ex + rPx, ey + rPy);
            shadowGfx.lineTo(ex - rPx, ey - rPy);
            shadowGfx.lineTo(rl.x - rPx, rl.y - rPy);
            shadowGfx.closePath();
            shadowGfx.fillPath();
            hudGfx.lineStyle(4, 0xff2e42, 0.88 + vPulse * 0.12);
            hudGfx.lineBetween(rl.x, rl.y, ex, ey);
          }
        } else if (vPhase === 2) {
          // Mecha-Bear Dash crimson telegraph
          if ((ve.vladimirBearDashWindup ?? 0) > 0) {
            const dAng = ve.vladimirBearDashAng ?? 0;
            const endX = vs.x + Math.cos(dAng) * 520;
            const endY = vs.y + Math.sin(dAng) * 520;
            shadowGfx.lineStyle(32, 0xff2e42, 0.2 + vPulse * 0.16);
            shadowGfx.lineBetween(vs.x, vs.y, endX, endY);
            hudGfx.lineStyle(4, 0xff5400, 0.92);
            hudGfx.lineBetween(vs.x, vs.y, endX, endY);
          }

          // Friendly Blue-and-Yellow Tractor crossing lane telegraph with animated directional chevrons!
          const tr = this.vladimirTractor;
          if (tr.warningT > 0 || tr.active) {
            shadowGfx.fillStyle(0x0057b7, 0.18 + vPulse * 0.1);
            shadowGfx.fillRect(960, tr.laneY - 46, 1680, 46);
            shadowGfx.fillStyle(0xffd700, 0.18 + vPulse * 0.1);
            shadowGfx.fillRect(960, tr.laneY, 1680, 46);
            hudGfx.lineStyle(3, 0xffd700, 0.9);
            hudGfx.lineBetween(960, tr.laneY - 46, 2640, tr.laneY - 46);
            hudGfx.lineStyle(3, 0x38bdf8, 0.9);
            hudGfx.lineBetween(960, tr.laneY + 46, 2640, tr.laneY + 46);
            // Scrolling directional chevrons showing tractor travel direction
            const chevDir = tr.dir >= 0 ? 1 : -1;
            const scroll = ((vNow * 240) % 120) * chevDir;
            hudGfx.lineStyle(4, 0xfef08a, 0.82);
            for (let cx = 1020; cx <= 2580; cx += 120) {
              const x = cx + scroll;
              if (x < 980 || x > 2620) continue;
              hudGfx.lineBetween(x - 16 * chevDir, tr.laneY - 22, x + 8 * chevDir, tr.laneY);
              hudGfx.lineBetween(x - 16 * chevDir, tr.laneY + 22, x + 8 * chevDir, tr.laneY);
            }
          }
        } else if (vPhase === 3) {
          // Phase 3 Open Windows with gentle suction breeze rings & streamlines
          for (let wi = 0; wi < this.vladimirWindows.length; wi++) {
            const win = this.vladimirWindows[wi]!;
            if (!win.active) continue;
            shadowGfx.fillStyle(0x38bdf8, 0.12 + vPulse * 0.08);
            shadowGfx.fillCircle(win.x, win.y, VLADIMIR_OPEN_WINDOW_PULL_RADIUS);
            shadowGfx.lineStyle(3, 0x38bdf8, 0.55 + vPulse * 0.25);
            shadowGfx.strokeCircle(win.x, win.y, VLADIMIR_OPEN_WINDOW_PULL_RADIUS);
            // Dangerous open sill
            hudGfx.fillStyle(0x0ea5e9, 0.45 + vPulse * 0.2);
            hudGfx.fillCircle(win.x, win.y, VLADIMIR_OPEN_WINDOW_SILL_RADIUS);
            hudGfx.lineStyle(4, 0xffd60a, 0.95);
            hudGfx.strokeCircle(win.x, win.y, VLADIMIR_OPEN_WINDOW_SILL_RADIUS);
            // Inward wind streamlines
            for (let k = 0; k < 6; k++) {
              const sAng = (k / 6) * Math.PI * 2 + vNow * 1.4;
              const rOuter = 110 + ((vNow * 140 + k * 37) % 180);
              const rInner = Math.max(46, rOuter - 52);
              hudGfx.lineStyle(2, 0xe0f2fe, 0.72);
              hudGfx.lineBetween(
                win.x + Math.cos(sAng) * rOuter,
                win.y + Math.sin(sAng) * rOuter,
                win.x + Math.cos(sAng) * rInner,
                win.y + Math.sin(sAng) * rInner,
              );
            }
          }
        }
      }
    }
  }

  touchEnemy(enemy: Phaser.Physics.Arcade.Sprite) {
    if (
      !enemy?.active ||
      enemy === this.ctx.player ||
      enemy === this.ctx.decoy ||
      !this.ctx.isAlive()
    )
      return;
    const e = this.ed(enemy);
    const isStealth = this.ctx.isStealth();
    const dashT = this.ctx.getDashT();

    // Panicked enemies, TikTok posers, surrendering Balloon Tank, or escaping Vladimír never hurt Pavel!
    if (
      (e.panicT ?? 0) > 0 ||
      e.tiktokPoserOnly ||
      e.balloonTankSurrendering ||
      e.vladimirEscaping
    ) {
      return;
    }

    if (e.kind === "balloon_tank" && isStealth) {
      if (e.hitCd <= 0) {
        e.hitCd = 0.75;
        this.applyBalloonTankHit(enemy, BALLOON_TANK_AMBUSH_OR_STEALTH_HIT_DMG, true);
        this.ctx.onBossCounterplayRefund?.(enemy.x, enemy.y, BALLOON_TANK_AMBUSH_BATTERY_REFUND);
        this.ctx.shockwave?.(enemy.x, enemy.y, 2.2, "ring_flannel");
      }
      return;
    }

    if (
      (e.kind === "mech" ||
        e.kind === "volokov" ||
        e.kind === "babayaga" ||
        e.kind === "catherine" ||
        e.kind === "kadyrov" ||
        e.kind === "vladimir") &&
      isStealth
    ) {
      if (e.hitCd <= 0) {
        e.hitCd = 1.1;
        this.ctx.floater(
          enemy.x,
          enemy.y - 54,
          pick(ENEMY_COPY.flannelSabotage, getLocale()),
          "#ffd60a",
        );
        this.damageEnemy(enemy, 155 * this.pressure());
        if (this.ctx.shockwave) this.ctx.shockwave(enemy.x, enemy.y, 2.5);
        this.ctx.shakeCam(210, 0.016);
      }
      return;
    }

    if (e.kind === "prigozhin" && isStealth) {
      if (e.hitCd <= 0) {
        e.hitCd = 1.1;
        this.ctx.floater(
          enemy.x,
          enemy.y - 45,
          pick(ENEMY_COPY.flannelStrike, getLocale()),
          "#ffd60a",
        );
        this.damageEnemy(enemy, 160 * this.pressure());
        if (this.ctx.shockwave) this.ctx.shockwave(enemy.x, enemy.y, 2.2);
        this.ctx.shakeCam(200, 0.015);
      }
      return;
    }

    if (e.kind === "boss" && isStealth) {
      if (e.hitCd > 0) return;
      if ((e.entranceGraceT ?? 0) > 0 || (e.phaseGateInvulnT ?? 0) > 0) return;
      e.hitCd = 0.9;
      const res = computeBossPunctureResult(e.hp, e.max);
      if (res.popped) {
        this.popBoss(enemy);
      } else {
        this.ctx.floater(
          enemy.x,
          enemy.y - 46,
          pick(ENEMY_COPY.s400Punctured, getLocale()),
          "#00f5d4",
        );
        synth.pop();
        this.ctx.puff?.(enemy.x, enemy.y - 16, "smoke", 0.65, enemy.y + 4);
        if (this.ctx.shockwave) this.ctx.shockwave(enemy.x, enemy.y, 2.2, "ring_flannel");
        this.ctx.shakeCam(210, 0.015);
        e.hp = res.remainingHp;
        enemy.setTint(0x00f5d4);
        this.ctx.delayedCall(120, () => {
          if (enemy.active) enemy.clearTint();
        });
        // Puncturing an S-400 also sends its escort guards into Flannel Fear!
        this.triggerFearWave(enemy.x, enemy.y, 220, 2.4, 0.35);
        this.ctx.exitStealthFromBossPuncture?.(enemy.x, enemy.y);
      }
      return;
    }

    if (e.kind === "kamikaze") {
      if (isStealth || dashT > 0) return;
      const dmg = e.touch;
      const x = enemy.x;
      const y = enemy.y;
      this.killEnemy(enemy, false);
      const pdx = this.ctx.player.x - x;
      const pdy = this.ctx.player.y - y;
      if (pdx * pdx + pdy * pdy < 62 * 62) {
        this.ctx.hurtPlayer(dmg, false, true);
      }
      return;
    }

    if (e.hitCd > 0) return;
    if ((e.entranceGraceT ?? 0) > 0 || (e.phaseGateInvulnT ?? 0) > 0) return;

    if (e.kind === "dog" || e.kind === "ninja" || e.kind === "kunoichi") {
      if (dashT > 0) return;
      if (isStealth && !canEnemyHarmInStealth(e.kind)) return;
      e.hitCd = 0.85;
      const hunterDmg = isStealth ? Math.max(1, e.touch * 0.75) : e.touch;
      this.ctx.hurtPlayer(hunterDmg, true, true);
      this.ctx.floater(
        this.ctx.player.x,
        this.ctx.player.y - 30,
        e.kind === "kunoichi" ? "KUNAI!" : e.kind === "ninja" ? "SLASH!" : "CHOMP",
        e.kind === "kunoichi" || e.kind === "ninja" ? "#ff4d6d" : "#ffd6a0",
      );
      return;
    }

    if (isStealth || dashT > 0) return;
    e.hitCd = 0.65;
    this.ctx.hurtPlayer(e.touch);
  }

  touchDecoy(enemy: Phaser.Physics.Arcade.Sprite) {
    if (
      !this.ctx.decoy.active ||
      !enemy?.active ||
      enemy === this.ctx.decoy ||
      enemy === this.ctx.player
    )
      return;
    const e = this.ed(enemy);
    if (e.kind === "kadyrov" && e.kadyrovCybertruckActive) {
      this.brickKadyrovCybertruck(true);
      return;
    }
    if (e.kind === "general" && e.missionTarget && e.generalTargetIdx === 3) {
      this.triggerGeneralStagger(true);
      return;
    }
    if (e.kind === "bear" && (e.roleStunT ?? 0) <= 0) {
      e.roleDashT = 0;
      e.roleStunT = BEAR_HONEY_TRAP_STUN_SEC;
      e.roleCd = BEAR_CHARGE_CD_SEC;
      this.ctx.floater(enemy.x, enemy.y - 42, "BEAR HONEY-TRAP!", "#00f5d4");
      return;
    }
    if (
      e.kind === "bodyguard" &&
      ((e.bodyguardChargeLeft ?? 0) > 0 || (e.bodyguardChargeWindup ?? 0) > 0)
    ) {
      e.bodyguardChargeLeft = 0;
      e.bodyguardChargeWindup = 0;
      e.roleStunT = 2.4;
      this.ctx.floater(enemy.x, enemy.y - 48, "BRIEFCASE JAM!", "#00f5d4");
      return;
    }
    if (e.kind !== "cart" && e.kind !== "kamikaze") return;
    this.killEnemy(enemy, false);
  }

  damageEnemy(
    enemy: Phaser.Physics.Arcade.Sprite,
    amount: number,
    kx = 0,
    ky = 0,
    covertCrit = false,
    options?: { bypassGates?: boolean },
  ) {
    if (!enemy.active) return;
    const e = this.ed(enemy);
    const isGatedBoss = this.isMissionBossSprite(e) && !options?.bypassGates;
    if (isGatedBoss) {
      if ((e.entranceGraceT ?? 0) > 0 || (e.phaseGateInvulnT ?? 0) > 0) {
        return;
      }
      if (!this.isEnemyVisibleOnScreen(enemy)) {
        return;
      }
    }
    if (e.kind === "balloon_tank") {
      this.applyBalloonTankHit(enemy, amount, false);
      return;
    }
    if (e.kind === "seagal" && e.seagalDefeated) {
      return;
    }
    if (e.kind === "vladimir" && e.vladimirEscaping) {
      return;
    }
    if (e.kind === "vladimir" && e.vladimirClone) {
      e.vladimirCloneHitsLeft = Math.max(
        0,
        (e.vladimirCloneHitsLeft ?? VLADIMIR_CLONE_HITS_TO_KILL) - 1,
      );
      enemy.setTint(0x38bdf8);
      this.ctx.delayedCall(70, () => {
        if (enemy.active) enemy.clearTint();
      });
      if (e.vladimirCloneHitsLeft <= 0) {
        this.ctx.floater(
          enemy.x,
          enemy.y - 46,
          `DVOJNÍK #${e.vladimirCloneIdx ?? 1} ODHALEN!`,
          "#38bdf8",
        );
        this.ctx.spawnGem(enemy.x, enemy.y, 12);
        this.ctx.explode(enemy.x, enemy.y, 1.0, "inflatable");
        synth.pop();
        this.killEnemy(enemy, true, true);
      } else {
        this.ctx.floater(
          enemy.x,
          enemy.y - 34,
          interpolate(pick(ENEMY_COPY.vladimirCloneHits, getLocale()), {
            hits: e.vladimirCloneHitsLeft ?? 0,
          }),
          "#94a3b8",
        );
      }
      return;
    }
    const isPanicked = (e.panicT ?? 0) > 0;
    const isVolokovStaggered = e.kind === "volokov" && (e.volokovStaggerT ?? 0) > 0;
    const isBabaStaggered = e.kind === "babayaga" && (e.babaStaggerT ?? 0) > 0;
    const generalMul =
      e.kind === "general" ? getGeneralDamageTakenMultiplier(e.generalStaggerKind ?? null) : 1;
    const s400Mul =
      e.kind === "boss"
        ? getS400DamageTakenMultiplier(e.s400StaggerKind ?? null, (e.s400HoseSeveredT ?? 0) > 0)
        : 1;
    const prigMul =
      e.kind === "prigozhin"
        ? getPrigozhinDamageTakenMultiplier(e.prigozhinStaggerKind ?? null)
        : 1;
    let activePylons = 0;
    if (e.kind === "mech") {
      for (let pi = 0; pi < this.mechRelayPylons.length; pi++) {
        if (this.mechRelayPylons[pi]!.hp > 0) activePylons++;
      }
    }
    const mechMul =
      e.kind === "mech" ? getMechDamageTakenMultiplier(e.mechStaggerKind ?? null, activePylons) : 1;
    let vladimirMul = 1;
    if (e.kind === "vladimir") {
      let washersRemaining = 0;
      for (let wi = 0; wi < this.vladimirWashers.length; wi++) {
        if (this.vladimirWashers[wi]!.active) washersRemaining++;
      }
      vladimirMul = computeVladimirDamageMultiplier({
        stunned: (e.vladimirStunT ?? 0) > 0,
        phase: e.vladimirPhase ?? 1,
        washersRemaining,
      });
    }
    const turtleMul =
      e.kind === "turtle" && (e.turtleArmorCrackedT ?? 0) > 0 ? TURTLE_AMBUSH_CRACK_VULN_MULT : 1;
    const bearMul = e.kind === "bear" && (e.roleStunT ?? 0) > 0 ? BEAR_HONEY_TRAP_VULN_MULT : 1;
    const historianMul =
      e.kind === "historian_vlad"
        ? getHistorianIncomingDamageMul({
            hotlineActive: Boolean(e.historianHotlineActive),
            staggered: (e.historianStaggerT ?? 0) > 0,
          })
        : 1;
    const vulnMul =
      computePanickedDamageMultiplier(isPanicked) *
      (isVolokovStaggered ? VOLOKOV_STAGGER_DAMAGE_MUL : 1) *
      (isBabaStaggered ? BABA_STAGGER_DAMAGE_MUL : 1) *
      generalMul *
      s400Mul *
      prigMul *
      mechMul *
      vladimirMul *
      historianMul *
      turtleMul *
      bearMul;

    // Critical Hit tuning: 15% base, 35% on suppressed Covert BREN shots, surging to 38% during Ambush or Moto Dash!
    const crit = computeCritProfile(
      this.ctx.isAmbushActive() || this.ctx.getDashT() > 0,
      covertCrit,
      this.ctx.getOpticsRank?.() ?? 0,
    );
    let isCrit = Math.random() < crit.chance;
    const isStaggeredOrWeakspot =
      (e.generalStaggerT ?? 0) > 0 ||
      (e.s400StaggerT ?? 0) > 0 ||
      (e.s400HoseSeveredT ?? 0) > 0 ||
      (e.prigozhinStaggerT ?? 0) > 0 ||
      (e.mechStaggerT ?? 0) > 0 ||
      (e.volokovStaggerT ?? 0) > 0 ||
      (e.babaStaggerT ?? 0) > 0 ||
      (e.catherineStunT ?? 0) > 0 ||
      (e.catherineGearExposeT ?? 0) > 0 ||
      (e.kadyrovCybertruckTrappedT ?? 0) > 0 ||
      (e.kadyrovPradaSlipT ?? 0) > 0 ||
      (e.vladimirStunT ?? 0) > 0;
    const veraMul = computeVeraTargetDamageMul(
      e.kind,
      isStaggeredOrWeakspot,
      this.ctx.getVeraRank?.() ?? 0,
    );
    let finalDmg = (isCrit ? amount * crit.multiplier : amount) * vulnMul * veraMul;

    if (e.kind === "kadyrov") {
      const kEval = evaluateKadyrovHit({
        rawDamage: amount,
        egoShieldLayers: e.kadyrovEgoShield ?? 0,
        cybertruckTrapped: (e.kadyrovCybertruckTrappedT ?? 0) > 0,
        pradaSlipStunned: (e.kadyrovPradaSlipT ?? 0) > 0,
        hologramActiveAndUnrevealed: Boolean(e.kadyrovHologramActive && !e.kadyrovHologramRevealed),
      });
      if (kEval.blockedByHologram) {
        this.ctx.floater(
          enemy.x,
          enemy.y - 62,
          pick(ENEMY_COPY.kadyrovHologramFound, getLocale()),
          "#22c55e",
        );
        return;
      }
      if (kEval.poppedEgoShield) {
        e.kadyrovEgoShield = kEval.nextEgoShieldLayers;
        synth.egoShieldPop();
        this.ctx.sparks?.(enemy.x, enemy.y - 10, 8, [0xc084fc, 0xffd60a], 60, 160);
        this.ctx.floater(
          enemy.x,
          enemy.y - 68,
          `EGO ŠTÍT PRASKL! (${kEval.nextEgoShieldLayers})`,
          "#c084fc",
        );
        return;
      }
      finalDmg = kEval.finalDamage * (isCrit && !kEval.isWeakspotHit ? 1.25 : 1);
      if (kEval.isWeakspotHit) {
        isCrit = true;
      }
    } else if (e.kind === "seagal") {
      const sMul = computeSeagalDamageMultiplier({
        stunned: (e.seagalStaggerT ?? 0) > 0,
        passportOrbsActive: e.seagalPassportOrbs ?? 0,
      });
      finalDmg *= sMul;
      if ((e.seagalStaggerT ?? 0) > 0) {
        isCrit = true;
      }
    } else if (e.kind === "catherine") {
      const cPhase = e.catherinePhase ?? resolveCatherinePhase(e.hp, e.max);
      const gearsExposed = (e.catherineGearExposeT ?? 0) > 0;
      const cStunned = (e.catherineStunT ?? 0) > 0;
      const evalHit = evaluateCatherineHit({
        rawDamage: amount,
        phase: cPhase,
        gearsExposed,
        stunned: cStunned,
        isGearWeakspotHit: gearsExposed,
        gearDamageAccum: e.catherineGearDmgAccum ?? 0,
        maxHp: e.max,
        stunCd: e.catherineStunCd ?? 0,
      });
      finalDmg = evalHit.finalDamage * (isCrit && !evalHit.isGearCrit ? 1.25 : 1);
      if (evalHit.isGearCrit) {
        isCrit = true;
      }
      e.catherineGearDmgAccum = evalHit.nextGearDamageAccum;
      if (evalHit.triggeredStun) {
        this.triggerCatherineStun();
      }
    }

    if (isGatedBoss) {
      const isCounterplayStaggered =
        (e.generalStaggerT ?? 0) > 0 ||
        (e.s400StaggerT ?? 0) > 0 ||
        (e.s400HoseSeveredT ?? 0) > 0 ||
        (e.prigozhinStaggerT ?? 0) > 0 ||
        (e.mechStaggerT ?? 0) > 0 ||
        (e.volokovStaggerT ?? 0) > 0 ||
        (e.babaStaggerT ?? 0) > 0 ||
        (e.catherineStunT ?? 0) > 0 ||
        (e.catherineGearExposeT ?? 0) > 0 ||
        (e.kadyrovCybertruckTrappedT ?? 0) > 0 ||
        (e.kadyrovPradaSlipT ?? 0) > 0 ||
        (e.vladimirStunT ?? 0) > 0 ||
        (e.seagalStaggerT ?? 0) > 0;
      finalDmg = applyBossBurstDampening({
        rawDamage: finalDmg,
        maxHp: e.max,
        rollingDamage1s: e.rollingDmg1s ?? 0,
        isMultiTarget: isMultiTargetBossKind(e.kind),
        isCounterplayStaggered,
      });
      const thresholds = getBossPhaseThresholds(e.kind);
      const gateResult = clampDamageToPhaseGate({
        currentHp: e.hp,
        damage: finalDmg,
        maxHp: e.max,
        thresholds,
        crossedCount: e.phaseGatesCrossed ?? 0,
      });
      finalDmg = gateResult.appliedDamage;
      e.rollingDmg1s = (e.rollingDmg1s ?? 0) + finalDmg;
      if (gateResult.triggeredGate) {
        e.phaseGatesCrossed = gateResult.nextCrossedCount;
        e.phaseGateInvulnT = BOSS_PHASE_GATE_INVULN_SEC;
        this.ctx.clearHostileBulletsInRadius?.(enemy.x, enemy.y, 900);
        this.ctx.shakeCam(220, 0.012);
      }
    }

    const prevHp = e.hp;
    e.hp -= finalDmg;
    const isVeh =
      e.kind === "turtle" || e.kind === "mtlb" || e.kind === "bukhanka" || e.kind === "cart";
    if (isVeh && prevHp >= e.max * 0.5 && e.hp > 0 && e.hp < e.max * 0.5) {
      this.ctx.floater(
        enemy.x,
        enemy.y - 34,
        pick(ENEMY_COPY.copeCageBreached, getLocale()),
        "#ff5400",
      );
      this.ctx.puff?.(enemy.x, enemy.y - 12, "smoke", 0.55, enemy.y + 2);
    } else if (e.kind === "general" && prevHp >= e.max * 0.5 && e.hp > 0 && e.hp < e.max * 0.5) {
      this.ctx.floater(
        enemy.x,
        enemy.y - 44,
        pick(ENEMY_COPY.medalsScattered, getLocale()),
        "#facc15",
      );
    } else if (e.kind === "bear" && prevHp >= e.max * 0.5 && e.hp > 0 && e.hp < e.max * 0.5) {
      this.ctx.floater(enemy.x, enemy.y - 38, pick(ENEMY_COPY.holdOnMisha, getLocale()), "#fb923c");
    }
    const body = enemy.body as Phaser.Physics.Arcade.Body | null;
    const len = Math.hypot(kx, ky);
    if (
      len > 0.01 &&
      e.kind !== "boss" &&
      e.kind !== "prigozhin" &&
      e.kind !== "mech" &&
      e.kind !== "volokov" &&
      e.kind !== "babayaga" &&
      e.kind !== "catherine" &&
      e.kind !== "kadyrov" &&
      e.kind !== "vladimir" &&
      e.kind !== "seagal" &&
      body
    ) {
      const push =
        (e.kind === "turtle" || e.kind === "mtlb" ? 35 : e.kind === "general" ? 42 : 75) *
        (isCrit ? 1.4 : 1);
      body.setVelocity(body.velocity.x + (kx / len) * push, body.velocity.y + (ky / len) * push);
    }

    enemy.setTint(isCrit ? 0xffcc00 : 0xffffff);
    this.ctx.delayedCall(80, () => {
      if (enemy.active) {
        if (
          (e.kind === "prigozhin" ||
            e.kind === "mech" ||
            e.kind === "volokov" ||
            e.kind === "babayaga" ||
            e.kind === "catherine" ||
            e.kind === "kadyrov") &&
          e.enraged
        ) {
          enemy.setTint(
            e.kind === "babayaga" ? 0x86efac : e.kind === "kadyrov" ? 0xffd60a : 0xff5533,
          );
        } else {
          enemy.clearTint();
        }
      }
    });

    if (isCrit) {
      synth.crit();
      if (this.ctx.critFloater) {
        this.ctx.critFloater(enemy.x, enemy.y, finalDmg);
      } else {
        this.ctx.floater(enemy.x, enemy.y - 24, `CRIT ${Math.round(finalDmg)}!`, "#ff9e00");
      }
    } else if (finalDmg >= 16) {
      this.ctx.floater(
        enemy.x,
        enemy.y - 20,
        `${Math.round(finalDmg)}`,
        isPanicked ? "#ff70a6" : "#ffe66d",
      );
    }

    if (e.kind === "seagal") {
      if (e.hp <= 0) {
        this.startSeagalDefeat(enemy, e);
        return;
      }
      if ((e.seagalPhase ?? 1) === 1 && e.hp <= e.max * SEAGAL_PHASE2_HP_RATIO) {
        this.enterSeagalPhase2(enemy, e);
      } else if ((e.seagalPhase ?? 1) === 2 && e.hp <= e.max * SEAGAL_PHASE3_HP_RATIO) {
        this.enterSeagalPhase3(enemy, e);
      }
      return;
    }

    if (e.kind === "vladimir" && !e.vladimirClone) {
      if (e.hp <= 0) {
        this.startVladimirEscape(enemy, e);
        return;
      }
      if ((e.vladimirPhase ?? 1) === 1 && e.hp <= e.max * VLADIMIR_PHASE2_HP_RATIO) {
        this.enterVladimirPhase2(enemy, e);
      } else if ((e.vladimirPhase ?? 1) === 2 && e.hp <= e.max * VLADIMIR_PHASE3_HP_RATIO) {
        this.enterVladimirPhase3(enemy, e);
      }
      return;
    }

    if (e.kind === "historian_vlad" && e.hp > 0) {
      const prevFloor = e.historianFloor ?? 5;
      const nextFloor = getHistorianFloor(e.hp / Math.max(1, e.max));
      if (nextFloor < prevFloor) {
        this.triggerHistorianFloorCollapse(enemy, e, nextFloor as 4 | 3 | 2 | 1);
      }
    }

    if (e.hp <= 0) this.killEnemy(enemy, false);
  }

  killEnemy(enemy: Phaser.Physics.Arcade.Sprite, popped: boolean, retreatSilent = false) {
    if (!enemy.active) return;
    const e = this.ed(enemy);
    const x = enemy.x;
    const y = enemy.y;
    const kind = e.kind;
    const loot = enemy.getData("loot") as Phaser.GameObjects.Sprite | null;
    if (loot?.active) loot.setActive(false).setVisible(false);
    enemy.setData("loot", null);
    this.dropShield(enemy);

    // O(1) swap-and-pop removal from activeEnemies
    const idx = enemy.getData("activeIdx") as number | undefined;
    if (idx !== undefined && idx >= 0 && idx < this.activeEnemies.length) {
      const last = this.activeEnemies.pop()!;
      if (idx < this.activeEnemies.length) {
        this.activeEnemies[idx] = last;
        last.setData("activeIdx", idx);
      }
      this._activeCount = Math.max(0, this._activeCount - 1);
      this.gridDirty = true;
    }

    if (kind === "vladimir" && !e.vladimirClone) {
      this.vladimirSprite = null;
    } else if (kind === "historian_vlad") {
      this.historianSprite = null;
      this.ctx.banner?.(getHistorianDefeatBanner(getLocale()), "#facc15");
    } else if (kind === "balloon_tank") {
      this.balloonTankSprite = null;
    } else if (kind === "kadyrov") {
      this.kadyrovSprite = null;
    } else if (kind === "catherine") {
      this.catherineSprite = null;
    } else if (kind === "babayaga") {
      this.babaSprite = null;
    } else if (kind === "volokov") {
      this.volokovSprite = null;
    } else if (kind === "mech") {
      this.mechSprite = null;
      this.mechRelayPylons.length = 0;
    } else if (kind === "prigozhin") {
      this.prigozhinSprite = null;
      this.prigozhinCrates.length = 0;
      this.prigozhinMortarZones.length = 0;
    } else if (kind === "boss") {
      this.currentBossSprite = null;
      this.s400Blowers.length = 0;
      this.s400PopMines.length = 0;
    }

    this.ctx.recycle(enemy);

    if (retreatSilent) {
      this.ctx.puff?.(x, y, "smoke", 0.45, y + 2);
      return;
    }

    const isMissionTarget = e.missionTarget === true;
    const isPrigozhin = kind === "prigozhin";
    const isMech = kind === "mech";
    const isVolokov = kind === "volokov";
    const isBabaYaga = kind === "babayaga";
    const isCatherine = kind === "catherine";
    const isKadyrov = kind === "kadyrov";
    const isBalloonTank = kind === "balloon_tank";
    const isHistorian = kind === "historian_vlad";
    const isVladimir = kind === "vladimir" && !e.vladimirClone;
    const isBoss =
      kind === "boss" ||
      isPrigozhin ||
      isMech ||
      isVolokov ||
      isBabaYaga ||
      isCatherine ||
      isKadyrov ||
      isBalloonTank ||
      isHistorian ||
      isVladimir;
    const isArmor = kind === "turtle" || kind === "mtlb";
    const isVeh = kind === "bukhanka" || kind === "cart" || kind === "scooter";
    const expStyle = selectExplosionStyleForEnemy(kind, popped);
    const expScale =
      isMech || isVolokov || isBabaYaga || isCatherine || isKadyrov
        ? 3.6
        : isPrigozhin
          ? 3.2
          : isBoss
            ? 2.4
            : isArmor
              ? 1.5
              : kind === "general"
                ? isMissionTarget
                  ? 2.0
                  : 1.45
                : isVeh
                  ? 1.3
                  : kind === "kamikaze"
                    ? 1.2
                    : 1.0;
    this.ctx.explode(x, y, expScale, expStyle);
    synth.explodeSound(expStyle, expScale);
    this.ctx.onKilled(x, y, kind);

    let triggeredMissionComplete = false;
    if (!this.endlessMode && isMissionTarget) {
      const mission = getMissionDef(this.ctx.getMissionId());
      this.missionDefeated += 1;
      if (isMissionComplete(mission, this.missionDefeated) && !this.finaleVictoryTriggered) {
        triggeredMissionComplete = true;
        this.finaleVictoryTriggered = true;
        this.ctx.onFinaleVictory?.();
      } else {
        this.ctx.banner?.(
          `${mission.objectiveLabel} ${this.missionDefeated}/${mission.targetCount} DEFEATED!`,
          "#ffd60a",
        );
      }
    }

    if (isBalloonTank) {
      this.ctx.shakeCam(240, 0.014);
      synth.explodeSound("inflatable", 1.8);
      this.ctx.floater(x, y - 108, pick(ENEMY_COPY.balloonDefeated, getLocale()), "#ffffff");
      this.ctx.comic?.(
        x,
        y - 142,
        '"OKAY! IT WAS A POOL TOY! TAKE MY LEAF BLOWER AND LET ME GO HOME!"',
        "#ffd60a",
      );
      if (!this.finaleVictoryTriggered && !this.endlessMode) {
        triggeredMissionComplete = true;
        this.finaleVictoryTriggered = true;
        this.ctx.onFinaleVictory?.();
      }
      for (let i = 0; i < 20; i++) {
        this.ctx.spawnGem(x + (Math.random() - 0.5) * 150, y + (Math.random() - 0.5) * 150, 14);
      }
      for (let i = 0; i < 2; i++) {
        this.ctx.spawnGem(x + (Math.random() - 0.5) * 80, y + (Math.random() - 0.5) * 80, 0, true);
      }
    } else if (isKadyrov) {
      this.ctx.shakeCam(700, 0.044);
      synth.donShout();
      synth.medalClink();
      synth.explodeSound("finale", 1.6);
      this.ctx.explode(x, y - 16, 2.0, "finale");
      this.ctx.floater(x, y - 118, pick(ENEMY_COPY.kadyrovDefeated, getLocale()), "#ffd60a");
      this.ctx.comic?.(
        x,
        y - 154,
        '"MÉ PRADA BOTY! MŮJ CYBERTRUCK! SEMAFORY VYHRÁLY, DON!!"',
        "#ffd60a",
      );
      this.clearAllKadyrovHazards();

      const chainOffsets = [
        { delay: 140, dx: -56, dy: -22, sc: 1.4 },
        { delay: 300, dx: 58, dy: 16, sc: 1.5 },
        { delay: 480, dx: 0, dy: -36, sc: 1.85 },
      ];
      for (const c of chainOffsets) {
        this.ctx.delayedCall(c.delay, () => {
          this.ctx.explode(x + c.dx, y + c.dy, c.sc, "finale");
          synth.explodeSound("finale", c.sc);
          this.ctx.shakeCam(250, 0.022);
        });
      }

      if (!this.finaleVictoryTriggered && !this.endlessMode) {
        triggeredMissionComplete = true;
        this.finaleVictoryTriggered = true;
        this.ctx.onFinaleVictory?.();
      }

      for (let i = 0; i < 24; i++) {
        this.ctx.spawnGem(x + (Math.random() - 0.5) * 160, y + (Math.random() - 0.5) * 160, 15);
      }
      for (let i = 0; i < 3; i++) {
        this.ctx.spawnGem(x + (Math.random() - 0.5) * 90, y + (Math.random() - 0.5) * 90, 0, true);
      }
    } else if (isCatherine) {
      this.ctx.shakeCam(700, 0.044);
      synth.catherineIntro();
      synth.explodeSound("finale", 1.6);
      this.ctx.explode(x, y - 16, 2.0, "finale");
      this.ctx.floater(x, y - 118, pick(ENEMY_COPY.catherineDefeated, getLocale()), "#facc15");
      this.ctx.comic?.(x, y - 154, '"MÉ OZUBENÍ! MÁ KRINOLÍNA! SAMODĚRŽAVÍ PADÁ!"', "#facc15");
      this.clearAllCatherineHazards(true);

      const chainOffsets = [
        { delay: 140, dx: -56, dy: -22, sc: 1.4 },
        { delay: 300, dx: 58, dy: 16, sc: 1.5 },
        { delay: 480, dx: 0, dy: -36, sc: 1.85 },
      ];
      for (const c of chainOffsets) {
        this.ctx.delayedCall(c.delay, () => {
          this.ctx.explode(x + c.dx, y + c.dy, c.sc, "finale");
          synth.explodeSound("finale", c.sc);
          this.ctx.shakeCam(250, 0.022);
        });
      }

      if (!this.finaleVictoryTriggered && !this.endlessMode) {
        triggeredMissionComplete = true;
        this.finaleVictoryTriggered = true;
        this.ctx.onFinaleVictory?.();
      }

      for (let i = 0; i < 22; i++) {
        this.ctx.spawnGem(x + (Math.random() - 0.5) * 155, y + (Math.random() - 0.5) * 155, 15);
      }
      for (let i = 0; i < 3; i++) {
        this.ctx.spawnGem(x + (Math.random() - 0.5) * 90, y + (Math.random() - 0.5) * 90, 0, true);
      }
    } else if (isBabaYaga) {
      this.ctx.shakeCam(660, 0.042);
      synth.witchCackle();
      synth.timberBreak();
      synth.explodeSound("finale", 1.5);
      this.ctx.explode(x, y - 16, 1.9, "finale");
      this.ctx.floater(x, y - 110, pick(ENEMY_COPY.babaDefeated, getLocale()), "#4ade80");
      this.ctx.comic?.(x, y - 146, '"MY MORTAR! MY CHICKEN LEGS! CURSE THAT FLANNEL!"', "#4ade80");
      // Shatter all remaining Living Maze Trees & clear witch hazards!
      this.clearAllMazeTrees(true);
      this.chimneyZones.length = 0;
      this.stompZones.length = 0;

      const chainOffsets = [
        { delay: 140, dx: -52, dy: -20, sc: 1.35 },
        { delay: 300, dx: 56, dy: 14, sc: 1.45 },
        { delay: 470, dx: 0, dy: -36, sc: 1.75 },
      ];
      for (const c of chainOffsets) {
        this.ctx.delayedCall(c.delay, () => {
          this.ctx.explode(x + c.dx, y + c.dy, c.sc, "finale");
          synth.explodeSound("finale", c.sc);
          this.ctx.shakeCam(240, 0.02);
        });
      }

      if (!this.finaleVictoryTriggered && !this.endlessMode) {
        triggeredMissionComplete = true;
        this.finaleVictoryTriggered = true;
        this.ctx.onFinaleVictory?.();
      }

      for (let i = 0; i < 20; i++) {
        this.ctx.spawnGem(x + (Math.random() - 0.5) * 145, y + (Math.random() - 0.5) * 145, 15);
      }
      for (let i = 0; i < 3; i++) {
        this.ctx.spawnGem(x + (Math.random() - 0.5) * 90, y + (Math.random() - 0.5) * 90, 0, true);
      }
    } else if (isVolokov) {
      this.ctx.shakeCam(640, 0.042);
      synth.katyushaBarrage();
      synth.explodeSound("artillery", 1.5);
      this.ctx.explode(x, y - 16, 1.85, "artillery");
      this.ctx.floater(x, y - 108, pick(ENEMY_COPY.volokovDefeated, getLocale()), "#ffd60a");
      if (this.ctx.comic) {
        this.ctx.comic(x, y - 142, '"НУ, ЗАЯЦ, ПОГОДИИИ...!"', "#ff2e42");
      }
      // Clear lingering smoke clouds & Katyusha zones on boss defeat!
      this.katyushaZones.length = 0;
      this.smokeClouds.length = 0;
      this.smokeBlindLingerT = 0;

      const chainOffsets = [
        { delay: 140, dx: -52, dy: -22, sc: 1.35 },
        { delay: 300, dx: 56, dy: 16, sc: 1.45 },
        { delay: 470, dx: 0, dy: -36, sc: 1.75 },
      ];
      for (const c of chainOffsets) {
        this.ctx.delayedCall(c.delay, () => {
          this.ctx.explode(x + c.dx, y + c.dy, c.sc, "artillery");
          synth.explodeSound("artillery", c.sc);
          this.ctx.shakeCam(240, 0.02);
        });
      }

      if (!this.finaleVictoryTriggered && !this.endlessMode) {
        triggeredMissionComplete = true;
        this.finaleVictoryTriggered = true;
        this.ctx.onFinaleVictory?.();
      }

      for (let i = 0; i < 18; i++) {
        this.ctx.spawnGem(x + (Math.random() - 0.5) * 140, y + (Math.random() - 0.5) * 140, 15);
      }
      for (let i = 0; i < 3; i++) {
        this.ctx.spawnGem(x + (Math.random() - 0.5) * 90, y + (Math.random() - 0.5) * 90, 0, true);
      }
    } else if (isMech) {
      this.ctx.shakeCam(640, 0.042);
      synth.mechRoar();
      synth.explodeSound("nuke", 1.5);
      this.ctx.explode(x, y - 16, 1.85, "nuke");
      this.ctx.floater(x, y - 108, pick(ENEMY_COPY.mechDefeated, getLocale()), "#ffd60a");
      if (this.ctx.comic) {
        this.ctx.comic(x, y - 144, getMechDoubleExposeCallout(e.id), "#bef264");
      }
      this.ctx.banner?.(
        "PUTIN BODY DOUBLE #4 EXPOSED — REAL BOSS STILL COWARDING IN RUSSIAN BUNKER!",
        "#ffd60a",
      );
      // Staggered atomic scrap-pile mushroom cloud chain finale!
      const chainOffsets = [
        { delay: 150, dx: -54, dy: -20, sc: 1.35 },
        { delay: 320, dx: 58, dy: 14, sc: 1.45 },
        { delay: 500, dx: 0, dy: -34, sc: 1.75 },
      ];
      for (const c of chainOffsets) {
        this.ctx.delayedCall(c.delay, () => {
          this.ctx.explode(x + c.dx, y + c.dy, c.sc, "nuke");
          synth.explodeSound("nuke", c.sc);
          this.ctx.shakeCam(240, 0.02);
        });
      }

      if (!this.finaleVictoryTriggered && !this.endlessMode) {
        triggeredMissionComplete = true;
        this.finaleVictoryTriggered = true;
        this.ctx.onFinaleVictory?.();
      }

      for (let i = 0; i < 18; i++) {
        this.ctx.spawnGem(x + (Math.random() - 0.5) * 140, y + (Math.random() - 0.5) * 140, 15);
      }
      for (let i = 0; i < 3; i++) {
        this.ctx.spawnGem(x + (Math.random() - 0.5) * 90, y + (Math.random() - 0.5) * 90, 0, true);
      }
    } else if (isPrigozhin) {
      this.ctx.shakeCam(500, 0.035);
      synth.prigozhinRoar();
      this.ctx.floater(x, y - 70, pick(ENEMY_COPY.prigDefeated, getLocale()), "#ffd60a");

      // Trigger Victory first so level-up modals cannot pause/freeze the finale timer
      if (!this.finaleVictoryTriggered && !this.endlessMode) {
        triggeredMissionComplete = true;
        this.finaleVictoryTriggered = true;
        this.ctx.onFinaleVictory?.();
      }

      // Celebratory loot shower for endless mode pickup
      for (let i = 0; i < 16; i++) {
        this.ctx.spawnGem(x + (Math.random() - 0.5) * 120, y + (Math.random() - 0.5) * 120, 15);
      }
      for (let i = 0; i < 3; i++) {
        this.ctx.spawnGem(x + (Math.random() - 0.5) * 80, y + (Math.random() - 0.5) * 80, 0, true);
      }
    } else if (isBoss) {
      this.ctx.shakeCam(320, 0.018);
      this.ctx.floater(x, y - 55, pick(ENEMY_COPY.s400Defeated, getLocale()), "#ffd60a");
      for (let i = 0; i < 12; i++) {
        this.ctx.spawnGem(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 60, 10);
      }
      this.ctx.spawnGem(x, y, 0, true);
      if (popped) synth.pop();
    } else if (kind === "general") {
      this.ctx.shakeCam(isMissionTarget ? 260 : 150, isMissionTarget ? 0.018 : 0.011);
      this.ctx.floater(
        x,
        y - 68,
        isMissionTarget ? "* ENEMY GENERAL ELIMINATED! *" : "* GENERAL DOWN! MORALE COLLAPSE!",
        "#facc15",
      );
      if (isMissionTarget) {
        for (let i = 0; i < 8; i++) {
          this.ctx.spawnGem(x + (Math.random() - 0.5) * 70, y + (Math.random() - 0.5) * 70, 10);
        }
        this.ctx.spawnGem(x, y, 0, true);
      }
    } else if (kind === "cart") {
      this.ctx.aoe(x, y, 85, 30, 110);
      this.ctx.shakeCam(100, 0.007);
    } else if (kind === "bukhanka") {
      // Destroyed Bukhanka loaf van spills 2 panicked Mobiks from its rear doors (or Piñata bonus if intercepted early!)
      this.ctx.aoe(x, y, 80, 26, 100);
      this.ctx.shakeCam(110, 0.008);
      if (!e.roleFlaged) {
        this.ctx.floater(x, y - 34, pick(ENEMY_COPY.bukhankaPinata, getLocale()), "#00f5d4");
        this.ctx.spawnGem(x, y, 10);
      } else {
        this.ctx.floater(x, y - 34, pick(ENEMY_COPY.bukhankaUnloaded, getLocale()), "#fbbf24");
      }
      for (let m = -1; m <= 1; m += 2) {
        const mobik = this.birth(
          "conscript",
          clamp(x + m * 24, 140, 3460),
          clamp(y + 12, 140, 3460),
        );
        if (mobik) {
          this.inflictPanic(mobik, x, y, 2.5, 0.45);
        }
      }
    } else if (kind === "turtle" || kind === "mtlb") {
      this.ctx.aoe(x, y, 95, 34, 140);
      this.ctx.shakeCam(150, 0.011);
    } else if (kind === "matryoshka") {
      // Sebevražedná matrjoška splits into 3 smaller, faster Mini Matryoshkas!
      this.ctx.floater(x, y - 28, pick(ENEMY_COPY.matryoshkaSplit, getLocale()), "#facc15");
      for (let m = 0; m < MATRYOSHKA_SPLIT_COUNT; m++) {
        const ang = (m / MATRYOSHKA_SPLIT_COUNT) * Math.PI * 2 + 0.4;
        this.birth(
          "matryoshka_mini",
          clamp(x + Math.cos(ang) * 26, 140, 3460),
          clamp(y + Math.sin(ang) * 26, 140, 3460),
        );
      }
    } else if (kind === "kamikaze") {
      this.ctx.aoe(x, y, 95, 26, 130);
      this.ctx.shakeCam(100, 0.008);
    }

    if (triggeredMissionComplete) {
      // Cleanly rout all remaining regular enemy invaders when mission completes
      const living = [...this.activeEnemies];
      let retreatFloaters = 0;
      for (const inv of living) {
        if (!inv.active) continue;
        const ik = this.ed(inv).kind;
        if (
          ik !== "boss" &&
          ik !== "prigozhin" &&
          ik !== "mech" &&
          ik !== "volokov" &&
          ik !== "babayaga" &&
          ik !== "catherine" &&
          ik !== "kadyrov" &&
          ik !== "balloon_tank" &&
          ik !== "vladimir"
        ) {
          if (retreatFloaters < 10) {
            this.ctx.floater(
              inv.x,
              inv.y - 20,
              pick(ENEMY_COPY.retreatFloater, getLocale()),
              "#ffffff",
            );
            retreatFloaters++;
          }
          this.killEnemy(inv, false, true);
        }
      }
    }

    // Commander / Heavy Armor Morale Collapse: destroying a General, tank, Bukhanka, or S-400 panics nearby infantry!
    if (
      !isPrigozhin &&
      !isMech &&
      !isVolokov &&
      !isBabaYaga &&
      !isCatherine &&
      !isKadyrov &&
      !isBalloonTank &&
      !isVladimir &&
      !triggeredMissionComplete
    ) {
      const cmdFear = computeCommanderKillFear(kind);
      if (cmdFear.triggersFear) {
        this.triggerFearWave(x, y, cmdFear.radius, cmdFear.durationSec, 0.3, false);
      }
    }

    if (!isBoss && !(kind === "general" && isMissionTarget)) {
      const highValue =
        kind === "general" ||
        kind === "turtle" ||
        kind === "mtlb" ||
        kind === "bukhanka" ||
        kind === "bear" ||
        kind === "riot";
      const baseXp = kind === "general" ? 10 : highValue ? 8 : 4;
      const xpMul = this.endlessMode ? 1 : getMissionDef(this.ctx.getMissionId()).xpMul;
      this.ctx.spawnGem(x, y, Math.round(baseXp * xpMul));
      this.killsSinceKeg += 1;
      const kegRoll = Math.random() < (kind === "general" ? 0.24 : highValue ? 0.11 : 0.032);
      if (kegRoll || this.killsSinceKeg >= 42) {
        this.killsSinceKeg = 0;
        this.ctx.spawnGem(x, y, 0, true);
      }
    }
  }

  popBoss(enemy: Phaser.Physics.Arcade.Sprite) {
    const x = enemy.x;
    const y = enemy.y;
    this.ctx.floater(x, y - 40, pick(ENEMY_COPY.popArticle5Combo, getLocale()), "#7af0ff");
    this.killEnemy(enemy, true);
    this.ctx.aoe(x, y, 160, 45, 220);
    this.ctx.shakeCam(260, 0.015);
  }

  onFriendlyHit(bullet: Phaser.Physics.Arcade.Sprite, enemy: Phaser.Physics.Arcade.Sprite) {
    if (!bullet.active || !enemy.active) return;
    const b = bullet.getData("bd") as BData;
    const e = this.ed(enemy);
    if (b.hit.includes(e.id)) return;
    b.hit.push(e.id);
    let dmg = b.dmg;
    if (e.kind === "turtle") {
      const fromBehind = (bullet.x - enemy.x) * e.face < 0;
      if (fromBehind || (e.turtleArmorCrackedT ?? 0) > 0) dmg *= 2.2;
      else dmg *= 0.6;
    }
    if (e.kind === "riot") {
      const isPanicked = (e.panicT ?? 0) > 0;
      if (!isPanicked && !b.bypassRiotShield && isRiotFrontBlock(b.vx, b.vy, e.aim)) {
        this.ctx.floater(
          enemy.x + Math.cos(e.aim) * 18,
          enemy.y + Math.sin(e.aim) * 18,
          "BLOCK",
          "#9ad7ff",
        );
        if (b.pierce < 10) {
          this.ctx.recycle(bullet);
        }
        return;
      }
      dmg *= 2.15;
    }
    this.damageEnemy(enemy, dmg, b.vx, b.vy, Boolean(b.covertCrit));
    if (b.aoe > 0) {
      const pStyle = selectExplosionStyleForProjectile(bullet.texture.key);
      this.ctx.explode(enemy.x, enemy.y, Math.max(0.85, b.aoe / 42), pStyle);
      synth.explodeSound(pStyle, 0.9);
      this.ctx.aoe(enemy.x, enemy.y, b.aoe, b.dmg * 0.55, 34);
      if (bullet.getData("igniteFlame") === true) {
        this.ctx.onIgniteFlame?.(enemy.x, enemy.y);
      }
    }
    if ((b.ricochetLeft ?? 0) > 0) {
      b.ricochetLeft = (b.ricochetLeft ?? 0) - 1;
      b.dmg *= 1 + (b.ricochetDmgStep ?? 0.08);
      const bounceRange = b.ricochetRange ?? 240;
      const bounceRangeSq = bounceRange * bounceRange;
      const nearby = this.queryRadius(enemy.x, enemy.y, bounceRange);
      let nextTarget: Phaser.Physics.Arcade.Sprite | null = null;
      let bestDistSq = Infinity;
      for (let i = 0; i < nearby.length; i++) {
        const cand = nearby[i]!;
        if (!cand.active) continue;
        const ce = this.ed(cand);
        if (b.hit.includes(ce.id)) continue;
        if (this.isMissionBossSprite(ce) && !this.isEnemyVisibleOnScreen(cand)) continue;
        const dx = cand.x - enemy.x;
        const dy = cand.y - enemy.y;
        const dSq = dx * dx + dy * dy;
        if (dSq <= bounceRangeSq && dSq < bestDistSq) {
          bestDistSq = dSq;
          nextTarget = cand;
        }
      }
      if (nextTarget) {
        const ang = Math.atan2(nextTarget.y - enemy.y, nextTarget.x - enemy.x);
        b.vx = Math.cos(ang) * b.speed;
        b.vy = Math.sin(ang) * b.speed;
        b.life = Math.max(b.life, 0.55);
        this.ctx.sparks?.(enemy.x, enemy.y, 4, [0x38bdf8, 0xffffff]);
        return;
      }
      this.ctx.recycle(bullet);
      return;
    }
    if (b.hit.length >= b.pierce) this.ctx.recycle(bullet);
  }
}
