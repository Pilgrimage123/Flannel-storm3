import * as Phaser from "phaser";
import { synth } from "./audio";
import { WEAPON_MAX_RANK } from "./catalog";
import { bus, type DeployPayload } from "./eventBus";
import { computeParachuteArrivalState } from "./demoMovie";
import { buildParachuteCanopyCanvas } from "./graphics/demoMovieRenderer";
import {
  computeStrideDelta,
  computeWeaponRigTransform,
  resolveHeroAnimation,
  stepAngleTowards,
  type HeroAnimMode,
} from "./graphics/heroAnim";
import { installUpgradedGraphics } from "./graphics/SpriteFactory";
import { selectExplosionStyleForProjectile, type ExplosionStyle } from "./fx/explosionProfiles";
import type { MechAttackKind, MechStaggerKind } from "./mechBoss";
import type { PrigozhinAttackKind, S400VariantIndex, TargetGeneralIndex } from "./campaignBosses";
import type { VolokovAttackKind } from "./volokovBoss";
import type { BabaYagaAttackKind, BabaYagaPhase, BabaYagaStage } from "./babaYagaBoss";
import {
  applySunflowerSeedPickup,
  consumeResistanceShield,
  RESISTANCE_SHIELD_MAX_CHARGES,
  SUNFLOWER_SEEDS_PER_SHIELD,
  type CatherineAttackKind,
  type CatherinePhase,
  type SunflowerSeedPickup,
} from "./catherineBoss";
import { applyBrainRotMovementVector, type KadyrovAttackKind } from "./kadyrovBoss";
import type { BalloonTankAttackKind } from "./balloonTankBoss";
import {
  computeGhostBossStrikeDamage,
  computeGhostFlightCorridor,
  computeGhostMoraleBuff,
  getGhostFlavorQuote,
  getGhostFormationOffsets,
  getGhostRankProfile,
  GHOST_AMBUSH_COOLDOWN_TRIM_SEC,
  GHOST_CONTRAIL_DURATION_SEC,
  GHOST_CONTRAIL_HALF_WIDTH,
  GHOST_CONTRAIL_SLOW_MUL,
  GHOST_CONTRAIL_TICK_SEC,
  GHOST_CORRIDOR_MIN_PLAYER_CLEARANCE,
  GHOST_EMERGENCY_COOLDOWN_SEC,
  GHOST_FLYBY_SEC,
  GHOST_SCREEN_CLEAR_RADIUS,
  GHOST_TELEGRAPH_SEC,
  GHOST_TRIDENT_DROP_COOLDOWN_SEC,
  GHOST_TRIDENT_HEAL_RATIO,
  isGhostEliteLockKind,
  isGhostProtectedBossKind,
  isPointInContrailCorridor,
  shouldDropGhostTrident,
  shouldTriggerGhostEmergency,
  type GhostContrailRibbon,
  type GhostFlightCorridor,
  type GhostStrikePhase,
  type GhostStrikeSource,
} from "./ghostOfKyiv";
import {
  ALLIED_TRACTOR_DISPLAY_H,
  ARENA_PICKUP_COLLECT_RADIUS,
  ARENA_PICKUP_DROP_COOLDOWN_SEC,
  ARENA_PICKUP_LIFETIME_SEC,
  ARENA_PICKUP_MAGNET_RADIUS,
  BONK_SQUAD_COUNT,
  BONK_SQUAD_DURATION_SEC,
  ELYSEE_HOTLINE_DURATION_SEC,
  computeBrineSlickSlowMul,
  computeFlannelShirtEffect,
  computeTractorSweepCorridor,
  FLANNEL_BOOST_DECOY_RADIUS_MUL,
  FLANNEL_STEALTH_FEAR_DURATION_SEC,
  FLANNEL_STEALTH_FEAR_LOOT_CHANCE,
  FLANNEL_STEALTH_FEAR_RADIUS,
  getArenaPickupDisplayHeight,
  isJackpotPickupKind,
  JACKPOT_PICKUP_DROP_COOLDOWN_SEC,
  KLID_FLAG_LIBERATION_BOOST,
  KLID_MEGAPHONE_DURATION_SEC,
  KLID_SALUTE_STUN_SEC,
  KLID_WAVE_INTERVAL_SEC,
  KLID_WAVE_RADIUS,
  PICKLE_BRINE_DURATION_SEC,
  PICKLE_BRINE_MAX_ACTIVE,
  PICKLE_BRINE_RADIUS,
  PICKLE_JAR_BULLET_CLEAR_RADIUS,
  PICKLE_JAR_HUNTER_STUN_RADIUS,
  PICKLE_JAR_HUNTER_STUN_SEC,
  PIGGY_BARRAGE_DURATION_SEC,
  PIGGY_BARRAGE_SHELL_COUNT,
  PIGGY_SHELL_DMG,
  PIGGY_SHELL_RADIUS,
  shouldDropArenaPickup,
  shouldDropJackpotPickup,
  TRACTOR_SWEEP_DOG_TAG_INTERVAL_SEC,
  TRACTOR_SWEEP_HALF_WIDTH,
  type ArenaPickupKind,
  type BrineSlickSpec,
} from "./arenaPickups";
import {
  AMBUSH_DURATION_SEC,
  AMBUSH_STACK_DMG_BONUS,
  applyAmbushToRallyFlag,
  applyKillToRallyFlag,
  canEnterStealth,
  canPlaceKillBloom,
  COMBO_DECAY_SEC,
  computeAmbushLureBonus,
  computeDamageMultipliers,
  computeFlannelFearProfile,
  computeIncomingPlayerDamage,
  computeKillBatteryRefund,
  computeRallyBuffMultipliers,
  computeRankTitle,
  computeSandalsMoveSpeedMul,
  computeSunflowerCaptureRateMul,
  computeSunflowerCoverMultipliers,
  computeSunflowerDiplomacyBonus,
  computeSunflowerPatchRadiusMul,
  computeVeraDecoyRadiusMul,
  computeWave,
  HARDCORE_BASE_BATTERY,
  HARDCORE_BASE_HP,
  HARDCORE_BASE_RECHARGE,
  isInsideSunflowerCover,
  POST_AMBUSH_GRACE_SEC,
  POST_HIT_INVULN_SEC,
  resolveOverlapPartner,
  shouldTriggerKillBloom,
  STEALTH_COOLDOWN_SEC,
  stepRallyFlagCapture,
  SUNFLOWER_COVER_RADIUS,
  SUNFLOWER_MAX_DYNAMIC_BLOOMS,
  SUNFLOWER_MIN_BLOOM_SPACING,
  type RallyFlagState,
  type SunflowerPatchSpec,
} from "./rules";
import {
  ARTICLE5_MAX_STACKS,
  getSandalsProfile,
  LOGISTICS_RATE_PER_RANK,
  SANDALS_CHARGE_DIST_PX,
  SUNFLOWER_LINGER_SEC,
} from "./upgradeBalance";
import { EnemySystem } from "./systems/EnemySystem";
import { FxSystem } from "./systems/FxSystem";
import { LootSystem } from "./systems/LootSystem";
import {
  distToPolyline,
  generateTerrainBlueprint,
  installTerrainTextures,
  isInsideMudBog,
  isOnSuburbCurbOrMud,
  renderAnimatedTerrainOverlays,
  renderStaticTerrainArt,
  resolveActiveZone,
  type DestructibleCratePlacement,
  type TerrainBlueprint,
} from "./systems/TerrainSystem";
import { WeaponSystem } from "./systems/WeaponSystem";
import { getLocale, interpolate, pick, setLocale, type Locale } from "./i18n";
import { RALLY_FLAG_NAMES, SCENE_COPY, TERRAIN_ZONE_COPY } from "./i18n/gameplay";
import {
  getMissionDef,
  separateEdgeIndicator,
  type MissionId,
  type RegularHostileKind,
} from "./missions";
import type { BData, Kind, PassiveId, Stats, UpgradeId, WeaponId } from "./types";
import {
  computeUnlockedPickups,
  computeUnlockedRegularHostiles,
  computeUnlockedUpgrades,
  getAllPickupIdsSet,
  getAllUpgradeIdsSet,
} from "./unlocks";
import {
  getHistorianTrophyItem,
  HISTORIAN_FLOOR_COLLAPSE_SEC,
  type HistorianAttackKind,
} from "./historianBoss";
import { getVladimirChestItem } from "./vladimirBoss";
import { getSeagalChestItem } from "./seagalBoss";

const WORLD = 3600;
const HERO_DISPLAY_H = 96;
const AFTERIMAGE_POOL_SIZE = 10;

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

interface AfterimageSlot {
  sprite: Phaser.GameObjects.Sprite;
  life: number;
  maxLife: number;
}

export class GameScene extends Phaser.Scene {
  player!: Phaser.Physics.Arcade.Sprite;
  heroGun!: Phaser.GameObjects.Sprite;
  heroMuzzle!: Phaser.GameObjects.Sprite;
  private afterimages: AfterimageSlot[] = [];
  private afterimageCursor = 0;
  enemies!: Phaser.Physics.Arcade.Group;
  bullets!: Phaser.Physics.Arcade.Group;
  hostile!: Phaser.Physics.Arcade.Group;
  gems!: Phaser.Physics.Arcade.Group;
  fx!: Phaser.GameObjects.Group;
  loots!: Phaser.GameObjects.Group;
  shields!: Phaser.GameObjects.Group;
  supplyCrates!: Phaser.Physics.Arcade.StaticGroup;
  solidBlocks!: Phaser.Physics.Arcade.StaticGroup;
  decoy!: Phaser.Physics.Arcade.Sprite;
  beacon!: Phaser.GameObjects.Sprite;
  dog!: Phaser.GameObjects.Sprite;
  bg!: Phaser.GameObjects.TileSprite;
  terrainGfx!: Phaser.GameObjects.Graphics;
  waterGfx!: Phaser.GameObjects.Graphics;
  shadowGfx!: Phaser.GameObjects.Graphics;
  hudOverlayGfx!: Phaser.GameObjects.Graphics;
  stealthHudText!: Phaser.GameObjects.Text;
  compassLabelText!: Phaser.GameObjects.Text;
  targetLabelText!: Phaser.GameObjects.Text;
  private lastCompassLabel = "";
  private lastTargetLabel = "";
  blocks: Phaser.Physics.Arcade.Image[] = [];
  swayProps: Phaser.GameObjects.Image[] = [];
  sunflowerPatches: SunflowerPatchSpec[] = [];
  dynamicSunflowerCount = 0;
  private inSunflowerCover = false;
  private sunflowerTempoT = 0;
  private sandalsWalkAcc = 0;
  private sandalsLastX = 0;
  private sandalsLastY = 0;
  private sandalsPopCd = 0;
  private weaponOverlayGfx!: Phaser.GameObjects.Graphics;
  private petalRustleAcc = 0;
  rallyFlags: RallyFlagState[] = [];
  private flagSprites: Array<{ flag: RallyFlagState; sprite: Phaser.GameObjects.Image }> = [];
  inRallyAura = false;
  liberatedFlagCount = 0;
  capturingFlagName: string | null = null;
  capturingFlagPct = 0;
  private flagWaveTimer = 0;
  private flagWaveFrame: 0 | 1 = 0;
  private rallySparkAcc = 0;
  terrainBlueprint!: TerrainBlueprint;
  currentZoneId = "crossroads";
  private zoneCheckAcc = 0;

  cursors!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    UP: Phaser.Input.Keyboard.Key;
    DOWN: Phaser.Input.Keyboard.Key;
    LEFT: Phaser.Input.Keyboard.Key;
    RIGHT: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
  };

  private injected = new Set<string>();
  private held = new Set<string>();
  private joy = { x: 0, y: 0 };
  private spaceWas = false;
  private spaceQueued = false;

  missionId: MissionId = 1;
  started = false;
  alive = true;
  private victoryPending = false;
  private victoryElapsed = 0;
  private victoryNextFirework = 0;
  private reportedKills = 0;
  private reportedDogTags = 0;
  private runRecorded = false;
  private aoeDepth = 0;
  private aoeScratch: Phaser.Physics.Arcade.Sprite[][] = [[], [], [], [], []];
  timeSurvived = 0;
  kills = 0;
  hp = HARDCORE_BASE_HP;
  maxHp = HARDCORE_BASE_HP;
  battery = HARDCORE_BASE_BATTERY;
  maxBattery = HARDCORE_BASE_BATTERY;
  recharge = HARDCORE_BASE_RECHARGE;
  stealth = false;
  stealthCd = 0;
  private stacks = 0;
  private overAcc = 0;
  private ambushT = 0;
  private ambushStacks = 0;
  private swapPopT = 0;
  private hitFlashT = 0;
  private rearmNoticeCd = 0;
  dashT = 0;
  private dashTick = 0;
  dashX = 1;
  dashY = 0;
  faceX = 1;
  private iFrame = 0;
  private statsAcc = 0;
  shakeOn = true;
  combo = 0;
  maxCombo = 0;
  comboTimer = 0;
  beerRage = 0;
  brainRotT = 0;
  selfieFlashT = 0;
  elyseeHotlineActiveT = 0;
  historianFloorCollapseT = 0;
  private hitstopT = 0;
  private hitstopCd = 0;
  private stridePhase = 0;
  private lastStrideStep = -1;
  private aimAngle = 0;
  private weaponRecoilT = 0;
  private muzzleFlashT = 0;
  private covertAimHoldT = 0;
  private muzzleFrame: 0 | 1 = 0;
  private afterimageAcc = 0;
  private stealthMoteAcc = 0;
  private lastHeroMode: HeroAnimMode = "idle";
  private lastBodyBobPx = 0;
  private resistanceShield = 0;
  private sunflowerSeeds = 0;
  private fieldSeeds: Array<SunflowerSeedPickup & { sprite: Phaser.GameObjects.Image | null }> = [];
  private seedPool: Phaser.GameObjects.Image[] = [];
  private seedSpawnAcc = 2.0;
  private seedId = 1;
  private companionDroneSprite: Phaser.GameObjects.Image | null = null;
  private companionDroneAngle = 0;
  private companionDroneFireCd = 0.85;
  private parachuteDropPending = false;
  private parachuteDropT = 0;
  private readonly parachuteDropDur = 1.35;
  private parachuteDetachT = 0;
  private parachuteSprite: Phaser.GameObjects.Sprite | null = null;
  private ghostPhase: GhostStrikePhase = "idle";
  private ghostPhaseT = 0;
  private ghostSource: GhostStrikeSource = "passive";
  private ghostStrikeRank = 0;
  private ghostCooldown = 0;
  private ghostEmergencyCd = 0;
  private ghostMoraleT = 0;
  private ghostMoraleBonus = 0;
  private ghostMoralePct = 0;
  private ghostStrikeCount = 0;
  private ghostLastCleared = 0;
  private ghostBoomDone = false;
  private ghostCorridor: GhostFlightCorridor | null = null;
  private ghostJetSprites: Phaser.GameObjects.Image[] = [];
  private ghostContrails: GhostContrailRibbon[] = [];
  private ghostClearScratch: Phaser.Physics.Arcade.Sprite[] = [];
  private fieldGhostTridents: Array<{
    id: number;
    x: number;
    y: number;
    life: number;
    sprite: Phaser.GameObjects.Image | null;
  }> = [];
  private ghostTridentPool: Phaser.GameObjects.Image[] = [];
  private ghostTridentDropCd = 0;
  private ghostTridentId = 1;
  private fieldArenaPickups: Array<{
    id: number;
    kind: ArenaPickupKind;
    x: number;
    y: number;
    life: number;
    sprite: Phaser.GameObjects.Image | null;
  }> = [];
  private arenaPickupPool: Phaser.GameObjects.Image[] = [];
  private arenaPickupDropCd = 0;
  private jackpotDropCd = 0;
  private arenaPickupId = 1;
  private flannelDecoyBoosted = false;
  private brineSlicks: BrineSlickSpec[] = [];
  private piggyBarrageT = 0;
  private piggyShellCd = 0;
  private piggyShellsLeft = 0;
  private bonkSquadT = 0;
  private bonkSquadHitCd = 0;
  private bonkedBossCount = 0;
  private bonkedBossIds = new Int32Array(16);
  private bonkSquadAgents: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    sprite: Phaser.GameObjects.Image | null;
  }> = [];
  private klidMegaphoneT = 0;
  private klidWaveCd = 0;
  private klidWaveStep = 0;
  private summonedTractor: {
    active: boolean;
    x: number;
    y: number;
    startX: number;
    endX: number;
    vx: number;
    vy: number;
    faceX: -1 | 1;
    life: number;
    tagCd: number;
    hitCount: number;
    hitIds: Int32Array;
    sprite: Phaser.GameObjects.Image | null;
  } = {
    active: false,
    x: 0,
    y: 0,
    startX: 0,
    endX: 0,
    vx: 0,
    vy: 0,
    faceX: 1,
    life: 0,
    tagCd: 0,
    hitCount: 0,
    hitIds: new Int32Array(128),
    sprite: null,
  };

  fxSystem!: FxSystem;
  weaponSystem!: WeaponSystem;
  lootSystem!: LootSystem;
  enemySystem!: EnemySystem;

  private eliteMode = false;
  private unlockedUpgrades: Set<WeaponId | PassiveId> = getAllUpgradeIdsSet();
  private unlockedPickups: Set<ArenaPickupKind> = getAllPickupIdsSet();
  private unlockedHostiles: readonly RegularHostileKind[] | undefined = undefined;
  private unsubs: Array<() => void> = [];

  constructor() {
    super("game");
  }

  init(data?: {
    started?: boolean;
    missionId?: MissionId;
    parachuteDrop?: boolean;
    completedMissions?: number[];
    eliteCompletedMissions?: number[];
    eliteMode?: boolean;
  }) {
    this.missionId = data?.missionId ?? this.missionId ?? 1;
    this.started = data?.started ?? false;
    this.eliteMode = Boolean(data?.eliteMode);
    if (data?.completedMissions) {
      this.unlockedUpgrades = computeUnlockedUpgrades(
        data.completedMissions,
        data.eliteCompletedMissions,
      );
      this.unlockedPickups = computeUnlockedPickups(
        data.completedMissions,
        data.eliteCompletedMissions,
      );
      this.unlockedHostiles = computeUnlockedRegularHostiles(data.completedMissions);
    } else {
      this.unlockedUpgrades = getAllUpgradeIdsSet();
      this.unlockedPickups = getAllPickupIdsSet();
      this.unlockedHostiles = undefined;
    }
    this.parachuteDropPending = !!data?.parachuteDrop;
    this.parachuteDropT = this.parachuteDropPending ? this.parachuteDropDur : 0;
    this.parachuteDetachT = 0;
    this.parachuteSprite = null;
    this.alive = true;
    this.victoryPending = false;
    this.victoryElapsed = 0;
    this.victoryNextFirework = 0;
    this.reportedKills = 0;
    this.reportedDogTags = 0;
    this.runRecorded = false;
    this.aoeDepth = 0;
    this.timeSurvived = 0;
    this.kills = 0;
    this.hp = HARDCORE_BASE_HP;
    this.maxHp = HARDCORE_BASE_HP;
    this.battery = HARDCORE_BASE_BATTERY;
    this.maxBattery = HARDCORE_BASE_BATTERY;
    this.recharge = HARDCORE_BASE_RECHARGE;
    this.stealth = false;
    this.stealthCd = 0;
    this.stacks = 0;
    this.overAcc = 0;
    this.ambushT = 0;
    this.ambushStacks = 0;
    this.swapPopT = 0;
    this.hitFlashT = 0;
    this.rearmNoticeCd = 0;
    this.dashT = 0;
    this.dashTick = 0;
    this.dashX = 1;
    this.dashY = 0;
    this.faceX = 1;
    this.iFrame = 0;
    this.statsAcc = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;
    this.beerRage = 0;
    this.brainRotT = 0;
    this.selfieFlashT = 0;
    this.elyseeHotlineActiveT = 0;
    this.historianFloorCollapseT = 0;
    this.selfieFlashT = 0;
    this.hitstopT = 0;
    this.hitstopCd = 0;
    this.stridePhase = 0;
    this.lastStrideStep = -1;
    this.aimAngle = 0;
    this.weaponRecoilT = 0;
    this.muzzleFlashT = 0;
    this.covertAimHoldT = 0;
    this.muzzleFrame = 0;
    this.afterimageAcc = 0;
    this.afterimageCursor = 0;
    this.afterimages = [];
    this.stealthMoteAcc = 0;
    this.lastHeroMode = "idle";
    this.lastBodyBobPx = 0;
    this.resistanceShield = 0;
    this.sunflowerSeeds = 0;
    this.fieldSeeds = [];
    this.seedPool = [];
    this.seedSpawnAcc = 2.0;
    this.seedId = 1;
    this.companionDroneSprite = null;
    this.companionDroneAngle = 0;
    this.companionDroneFireCd = 0.85;
    this.ghostPhase = "idle";
    this.ghostPhaseT = 0;
    this.ghostSource = "passive";
    this.ghostStrikeRank = 0;
    this.ghostCooldown = 0;
    this.ghostEmergencyCd = 0;
    this.ghostMoraleT = 0;
    this.ghostMoraleBonus = 0;
    this.ghostMoralePct = 0;
    this.ghostStrikeCount = 0;
    this.ghostLastCleared = 0;
    this.ghostBoomDone = false;
    this.ghostCorridor = null;
    this.ghostJetSprites = [];
    this.ghostContrails = [];
    this.ghostClearScratch.length = 0;
    this.fieldGhostTridents = [];
    this.ghostTridentPool = [];
    this.ghostTridentDropCd = 0;
    this.ghostTridentId = 1;
    this.fieldArenaPickups = [];
    this.arenaPickupPool = [];
    this.arenaPickupDropCd = 0;
    this.jackpotDropCd = 0;
    this.arenaPickupId = 1;
    this.flannelDecoyBoosted = false;
    this.brineSlicks = [];
    this.piggyBarrageT = 0;
    this.piggyShellCd = 0;
    this.piggyShellsLeft = 0;
    this.bonkSquadT = 0;
    this.bonkSquadHitCd = 0;
    this.bonkedBossCount = 0;
    this.bonkSquadAgents = [];
    this.klidMegaphoneT = 0;
    this.klidWaveCd = 0;
    this.klidWaveStep = 0;
    this.summonedTractor.active = false;
    this.summonedTractor.life = 0;
    this.summonedTractor.hitCount = 0;
    this.summonedTractor.sprite = null;
    this.blocks = [];
    this.swayProps = [];
    this.sunflowerPatches = [];
    this.dynamicSunflowerCount = 0;
    this.inSunflowerCover = false;
    this.sunflowerTempoT = 0;
    this.sandalsWalkAcc = 0;
    this.sandalsLastX = WORLD / 2;
    this.sandalsLastY = WORLD / 2;
    this.sandalsPopCd = 0;
    this.petalRustleAcc = 0;
    this.rallyFlags = [];
    this.flagSprites = [];
    this.inRallyAura = false;
    this.liberatedFlagCount = 0;
    this.capturingFlagName = null;
    this.capturingFlagPct = 0;
    this.flagWaveTimer = 0;
    this.flagWaveFrame = 0;
    this.rallySparkAcc = 0;
    this.lastCompassLabel = "";
    this.lastTargetLabel = "";
    this.currentZoneId = "crossroads";
    this.zoneCheckAcc = 0;
    this.joy = { x: 0, y: 0 };
    this.spaceWas = false;
    this.spaceQueued = false;
    this.injected = new Set();
    this.held.clear();

    this.weaponSystem?.reset();
    this.lootSystem?.reset();
    this.enemySystem?.reset();
  }

  preload() {
    const files = [
      "pavel-loud",
      "pavel-stealth",
      "conscript",
      "tiktok",
      "cart",
      "turtle",
      "boss",
      "general",
      "prigozhin",
      "ammocrate",
      "washer",
      "toilet",
      "dogtag",
      "keg",
      "boom0",
      "boom1",
      "boom2",
      "boom3",
      "drone",
      "bullet",
      "shell",
      "rocket",
      "church",
      "ruin",
      "tree",
      "flowers",
      "shiba",
      "moto",
      "riot",
      "kamikaze",
      "k9",
    ];
    for (const key of files) this.load.image(key, `/sprites/${key}.png`);
    this.load.image("ground", "/sprites/ground.jpg");
  }

  create() {
    installUpgradedGraphics(this);
    installTerrainTextures(this.textures);
    if (!this.textures.exists("pavel-parachute")) {
      this.textures.addCanvas("pavel-parachute", buildParachuteCanopyCanvas());
    }

    this.physics.world.setBounds(0, 0, WORLD, WORLD);
    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD, WORLD);
    cam.setZoom(this.scale.height < 460 ? 0.92 : 1.08);
    this.scale.on("resize", this.onResize, this);

    this.bg = this.add
      .tileSprite(WORLD / 2, WORLD / 2, WORLD + 1200, WORLD + 1200, "ground")
      .setOrigin(0.5, 0.5)
      .setDepth(-50);

    this.terrainGfx = this.add.graphics().setDepth(-30);
    this.waterGfx = this.add.graphics().setDepth(-20);
    this.shadowGfx = this.add.graphics().setDepth(5);
    this.weaponOverlayGfx = this.add.graphics().setDepth(3200);
    this.hudOverlayGfx = this.add.graphics().setDepth(3400);
    this.stealthHudText = this.add
      .text(WORLD / 2, WORLD / 2 - 64, "", {
        fontFamily: '"Pixelify Sans", monospace',
        fontSize: "15px",
        color: "#00f5d4",
        stroke: "#071014",
        strokeThickness: 4,
      })
      .setOrigin(0.5, 1)
      .setDepth(3450)
      .setVisible(false);
    this.compassLabelText = this.add
      .text(0, 0, "", {
        fontFamily: '"Pixelify Sans", monospace',
        fontSize: "14px",
        color: "#ffd60a",
        stroke: "#071014",
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0)
      .setDepth(3460)
      .setVisible(false);
    this.targetLabelText = this.add
      .text(0, 0, "", {
        fontFamily: '"Pixelify Sans", monospace',
        fontSize: "14px",
        color: "#ff6b6b",
        stroke: "#071014",
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0)
      .setDepth(3465)
      .setVisible(false);

    this.supplyCrates = this.physics.add.staticGroup();
    this.solidBlocks = this.physics.add.staticGroup();
    this.scatterProps();

    this.enemies = this.physics.add.group({ maxSize: 700, runChildUpdate: false });
    this.bullets = this.physics.add.group({ maxSize: 500, runChildUpdate: false });
    this.hostile = this.physics.add.group({ maxSize: 350, runChildUpdate: false });
    this.gems = this.physics.add.group({ maxSize: 500, runChildUpdate: false });
    this.fx = this.add.group({ maxSize: 240, classType: Phaser.GameObjects.Sprite });
    this.loots = this.add.group({ maxSize: 150, classType: Phaser.GameObjects.Sprite });
    this.shields = this.add.group({ maxSize: 250, classType: Phaser.GameObjects.Sprite });

    this.player = this.physics.add.sprite(
      this.terrainBlueprint.spawnX,
      this.terrainBlueprint.spawnY,
      "pavel-loud_idle_0",
    );
    this.dress(this.player, "pavel-loud_idle_0", HERO_DISPLAY_H, 0.32);
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(10);

    // Pre-allocated zero-GC stealth & dash afterimage trail pool
    this.afterimages = [];
    this.afterimageCursor = 0;
    for (let i = 0; i < AFTERIMAGE_POOL_SIZE; i++) {
      const ghost = this.add
        .sprite(-1000, -1000, "pavel-stealth_idle_0")
        .setActive(false)
        .setVisible(false)
        .setDepth(9);
      this.afterimages.push({ sprite: ghost, life: 0, maxLife: 0.24 });
    }

    // Articulated aiming CZ Bren 2 rifle + barrel-tip pixel muzzle flash
    const heroBaseScale = HERO_DISPLAY_H / Math.max(1, this.player.frame.height);
    this.heroGun = this.add
      .sprite(this.player.x, this.player.y + 6, "pavel-gun-loud")
      .setOrigin(0.28, 0.52)
      .setScale(heroBaseScale * 1.05)
      .setDepth(14);
    this.heroMuzzle = this.add
      .sprite(this.player.x, this.player.y, "pavel-muzzle_0")
      .setOrigin(0.1, 0.5)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(16)
      .setVisible(false);
    this.parachuteSprite = this.add
      .sprite(this.player.x, this.player.y - 240, "pavel-parachute")
      .setOrigin(0.5, 0.85)
      .setScale(0.95)
      .setDepth(3500)
      .setVisible(false);

    cam.startFollow(this.player, true, 0.14, 0.14);

    // Initialize modular subsystems (creates canvas textures like "ring" and "shield" first!)
    this.fxSystem = new FxSystem(this, this.fx, (hitstopSec) => this.requestHitstop(hitstopSec));
    this.fxSystem.init();

    this.decoy = this.physics.add.sprite(-400, -400, "washer");
    this.decoy.setActive(false).setVisible(false);
    (this.decoy.body as Phaser.Physics.Arcade.Body).enable = false;
    this.beacon = this.add.sprite(-400, -400, "ring").setVisible(false).setDepth(4);

    this.dog = this.add.sprite(this.player.x, this.player.y, "shiba").setVisible(false).setDepth(9);
    this.dressImage(this.dog, "shiba", 48);

    this.enemySystem = new EnemySystem(
      {
        player: this.player,
        decoy: this.decoy,
        isStealth: () => this.stealth,
        isAmbushActive: () => this.ambushT > 0,
        getDashT: () => this.dashT,
        isAlive: () => this.alive,
        getTimeSurvived: () => this.timeSurvived,
        getMissionId: () => this.missionId,
        getUnlockedHostiles: () => this.unlockedHostiles,
        isEnemyBogged: (x, y) => isInsideMudBog(x, y, this.terrainBlueprint.mudHazards),
        isOnSuburbCurbOrMud: (x, y) => isOnSuburbCurbOrMud(x, y, this.terrainBlueprint),
        getGhostContrailSlowMul: (x, y) => this.getGhostContrailSlowMul(x, y),
        hasDroneNear: (x, y, radius) => {
          const r2 = radius * radius;
          if (this.companionDroneSprite?.active && this.companionDroneSprite.visible) {
            const dx = this.companionDroneSprite.x - x;
            const dy = this.companionDroneSprite.y - y;
            if (dx * dx + dy * dy <= r2) {
              return { x: this.companionDroneSprite.x, y: this.companionDroneSprite.y };
            }
          }
          for (const child of this.bullets.getChildren()) {
            const b = child as Phaser.Physics.Arcade.Sprite;
            if (!b.active) continue;
            const bd = b.getData("bd") as BData | undefined;
            if (bd?.friendly && b.texture.key === "drone") {
              const dx = b.x - x;
              const dy = b.y - y;
              if (dx * dx + dy * dy <= r2) {
                return { x: b.x, y: b.y };
              }
            }
          }
          return null;
        },
        applyBrainRot: (sec) => {
          this.brainRotT = Math.max(this.brainRotT, sec);
          this.pushStats();
        },
        triggerSelfieFlash: (sec) => {
          this.selfieFlashT = Math.max(this.selfieFlashT, sec);
        },
        exitStealthFromBossPuncture: (bossX, bossY) =>
          this.exitStealthFromBossPuncture(bossX, bossY),
        onVolokovDecoyCrash: (_vx, _vy, batteryRefundRatio) => {
          const ratio =
            batteryRefundRatio > 1 ? batteryRefundRatio / 100 : Math.max(0, batteryRefundRatio);
          this.battery = Math.min(this.maxBattery, this.battery + this.maxBattery * ratio);
          this.iFrame = Math.max(this.iFrame, 0.55);
          if (this.stealth) {
            this.exitStealth();
          }
        },
        onBabaDecoySpinOut: (_bx, _by, batteryRefundRatio) => {
          const ratio =
            batteryRefundRatio > 1 ? batteryRefundRatio / 100 : Math.max(0, batteryRefundRatio);
          this.battery = Math.min(this.maxBattery, this.battery + this.maxBattery * ratio);
          this.iFrame = Math.max(this.iFrame, 0.55);
          if (this.stealth) {
            this.exitStealth();
          }
        },
        onCatherineDecoyJam: (_cx, _cy, batteryRefundRatio) => {
          const ratio =
            batteryRefundRatio > 1 ? batteryRefundRatio / 100 : Math.max(0, batteryRefundRatio);
          this.battery = Math.min(this.maxBattery, this.battery + this.maxBattery * ratio);
          this.iFrame = Math.max(this.iFrame, 0.6);
          if (this.stealth) {
            this.exitStealth();
          }
        },
        onBossCounterplayRefund: (_bx, _by, batteryRefundRatio) => {
          const ratio =
            batteryRefundRatio > 1 ? batteryRefundRatio / 100 : Math.max(0, batteryRefundRatio);
          this.battery = Math.min(this.maxBattery, this.battery + this.maxBattery * ratio);
          this.iFrame = Math.max(this.iFrame, 0.55);
          if (this.stealth) {
            this.exitStealth();
          }
        },
        spawnSunflowerSeedAt: (worldX, worldY) => {
          this.spawnSunflowerSeed(worldX - this.player.x, worldY - this.player.y);
        },
        clearHostileBulletsInRadius: (x, y, radius) =>
          this.clearHostileBulletsInRadius(x, y, radius),
        getLumberjackRank: () => this.lootSystem.ranks.lumberjack,
        getOpticsRank: () => this.lootSystem.ranks.optics,
        getVeraRank: () => this.lootSystem.ranks.vera,
        getSandalsRank: () => this.lootSystem.ranks.sandals,
        getBrineSlickSlowMul: (x, y) => computeBrineSlickSlowMul(x, y, this.brineSlicks),
        isEliteMode: () => this.eliteMode,
        onIgniteFlame: (x, y) => {
          const mlrsLv = Math.max(1, this.weaponSystem.wlevel("mlrs"));
          this.weaponSystem.spawnFlamePatch(x, y, 48, (26 + mlrsLv * 6) * this.dmgMul(), 2.2, 1.05);
        },
        cam,
        shakeCam: (dur, int) => this.shakeCam(dur, int),
        hurtPlayer: (amt, ts, hif) => this.hurtPlayer(amt, ts, hif),
        aoe: (x, y, r, dmg, knk) => this.aoe(x, y, r, dmg, knk),
        shoot: (...args) => this.shoot(...args),
        dress: (s, k, h, hit) => this.dress(s, k, h, hit),
        floater: (x, y, txt, col) => this.fxSystem.floater(x, y, txt, col),
        critFloater: (x, y, dmg) => this.fxSystem.critFloater(x, y, dmg),
        comic: (x, y, txt, col) => this.fxSystem.comic(x, y, txt, col),
        banner: (txt, col) => this.fxSystem.banner(this.player.x, this.player.y, txt, col),
        shockwave: (x, y, sc, variant) => this.fxSystem.shockwave(x, y, sc, variant),
        sparks: (x, y, cnt, cols, minS, maxS) => this.fxSystem.sparks(x, y, cnt, cols, minS, maxS),
        puff: (x, y, key, life, depth) => this.fxSystem.puff(x, y, key, life, depth),
        explode: (x, y, sc, style) => this.fxSystem.explode(x, y, sc, style),
        recycle: (s) => this.recycle(s),
        spawnGem: (x, y, val, keg) => this.lootSystem.spawnGem(x, y, val, keg),
        onFinaleVictory: () => this.triggerVictory(),
        onMediaTowerFloorCollapse: (floor) => {
          this.terrainBlueprint.mediaTowerFloor = floor;
          renderStaticTerrainArt(this.terrainGfx, this.waterGfx, this.terrainBlueprint);
          this.historianFloorCollapseT = HISTORIAN_FLOOR_COLLAPSE_SEC;
        },
        onKilled: (x, y, kind) => {
          this.kills += 1;
          this.combo += 1;
          this.comboTimer = COMBO_DECAY_SEC;
          if (this.combo > this.maxCombo) this.maxCombo = this.combo;

          // Loud kills actively recharge Flannel Stealth battery for an aggressive rhythm loop!
          const refund = computeKillBatteryRefund(this.stealth, this.lootSystem.ranks.pilsner);
          if (refund > 0) {
            this.battery = Math.min(this.maxBattery, this.battery + refund);
          }

          // Living Sunflowers (Pocket Seeds Kill-Bloom): Ambush, heavy vehicle, and milestone kills sprout sunflowers!
          this.trySproutSunflower(x, y, kind);

          // Rare Winged Trident drop from downed commanders and armored vehicles
          if (
            this.ghostPhase === "idle" &&
            shouldDropGhostTrident(
              "elite",
              this.ghostTridentDropCd,
              this.fieldGhostTridents.length,
              kind,
            )
          ) {
            this.spawnGhostTrident(x - this.player.x, y - this.player.y);
          }

          const eliteArenaDrop = shouldDropArenaPickup({
            source: "elite",
            cooldownSec: this.arenaPickupDropCd,
            activeCount: this.countActiveTacticalPickups(),
            enemyKind: kind,
            unlockedPickups: this.unlockedPickups,
          });
          if (eliteArenaDrop) {
            this.spawnArenaPickup(eliteArenaDrop, x - this.player.x, y - this.player.y);
          } else {
            const eliteJackpotDrop = shouldDropJackpotPickup({
              source: "elite",
              cooldownSec: this.jackpotDropCd,
              activeCount: this.countActiveJackpotPickups(),
              enemyKind: kind,
              unlockedPickups: this.unlockedPickups,
            });
            if (eliteJackpotDrop) {
              this.spawnArenaPickup(eliteJackpotDrop, x - this.player.x, y - this.player.y);
            }
          }

          // Combat Kill-Capture Surge: eliminating invaders near an occupied flagpole accelerates liberation!
          for (let i = 0; i < this.flagSprites.length; i++) {
            const entry = this.flagSprites[i]!;
            const res = applyKillToRallyFlag(entry.flag, x, y, this.player.x, this.player.y, kind);
            if (res.justLiberated) {
              this.onFlagLiberated(entry.flag, entry.sprite);
            } else if (res.progressed) {
              const isHighVal =
                kind === "general" ||
                kind === "turtle" ||
                kind === "mtlb" ||
                kind === "bukhanka" ||
                kind === "bear" ||
                kind === "boss" ||
                kind === "prigozhin" ||
                kind === "mech" ||
                kind === "volokov" ||
                kind === "babayaga" ||
                kind === "catherine" ||
                kind === "kadyrov" ||
                kind === "balloon_tank" ||
                kind === "historian_vlad" ||
                kind === "vladimir";
              this.fxSystem.floater(
                entry.flag.x,
                entry.flag.y - 68,
                interpolate(pick(SCENE_COPY.flagProgress, getLocale()), {
                  pct: isHighVal ? 20 : 8,
                }),
                "#38bdf8",
                0.95,
              );
              this.fxSystem.sparks(
                entry.flag.x,
                entry.flag.y - 26,
                4,
                [0x0057b7, 0xffd60a],
                40,
                105,
              );
            }
          }

          if (this.combo === 10) {
            this.fxSystem.comic(
              this.player.x,
              this.player.y - 75,
              pick(SCENE_COPY.combo10, getLocale()),
              "#ff9e00",
            );
            synth.combo(1);
            this.shakeCam(120, 0.007);
          } else if (this.combo === 25) {
            this.fxSystem.comic(
              this.player.x,
              this.player.y - 75,
              pick(SCENE_COPY.combo25, getLocale()),
              "#ff0054",
            );
            synth.combo(2);
            this.shakeCam(150, 0.009);
          } else if (this.combo === 50) {
            this.fxSystem.comic(
              this.player.x,
              this.player.y - 75,
              pick(SCENE_COPY.combo50, getLocale()),
              "#00f5d4",
            );
            synth.combo(3);
            this.shakeCam(180, 0.011);
          } else if (this.combo === 100) {
            this.fxSystem.comic(
              this.player.x,
              this.player.y - 75,
              pick(SCENE_COPY.combo100, getLocale()),
              "#ffd60a",
            );
            synth.combo(4);
            this.shakeCam(220, 0.014);
          } else if (this.combo % 50 === 0 && this.combo > 100) {
            this.fxSystem.comic(
              this.player.x,
              this.player.y - 75,
              interpolate(pick(SCENE_COPY.comboGodlike, getLocale()), { combo: this.combo }),
              "#ffffff",
            );
            synth.combo(5);
            this.shakeCam(240, 0.015);
          }
        },
        delayedCall: (delay, cb) => {
          this.time.delayedCall(delay, cb);
        },
      },
      this.enemies,
      this.shields,
      this.loots,
    );

    this.weaponSystem = new WeaponSystem({
      player: this.player,
      getFaceX: () => this.faceX,
      getDashX: () => this.dashX,
      getDashY: () => this.dashY,
      isStealth: () => this.stealth,
      getDashT: () => this.dashT,
      isAlive: () => this.alive,
      isAmbushActive: () => this.ambushT > 0,
      fxGroup: this.fx,
      dmgMul: () => this.dmgMul(),
      rateMul: () => this.rateMul(),
      areaMul: () => this.areaMul(),
      shoot: (...args) => this.shoot(...args),
      aoe: (x, y, r, dmg, knk) => this.aoe(x, y, r, dmg, knk),
      explode: (x, y, sc, style) => this.fxSystem.explode(x, y, sc, style),
      sparks: (x, y, cnt, cols) => this.fxSystem.sparks(x, y, cnt, cols),
      shakeCam: (dur, int) => this.shakeCam(dur, int),
      findNearestEnemy: (x, y, bossOk) => this.enemySystem.nearest(x, y, bossOk),
      findCovertTarget: (x, y) => this.enemySystem.covertTarget(x, y),
      findClusterTarget: () => this.enemySystem.findClusterTarget(this.player.x, this.player.y),
      getRandomLivingEnemy: () => {
        const list = this.enemySystem.living();
        if (!list.length) return null;
        for (let tries = 0; tries < 6; tries++) {
          const cand = list[Math.floor(Math.random() * list.length)]!;
          const e = this.enemySystem.ed(cand);
          if (
            !this.enemySystem.isMissionBossSprite(e) ||
            this.enemySystem.isEnemyVisibleOnScreen(cand)
          ) {
            return cand;
          }
        }
        return null;
      },
      getLivingEnemies: () => this.enemySystem.living(),
      getEnemyCombatInfo: (enemy) => this.enemySystem.getEnemyCombatInfo(enemy),
      damageEnemy: (enemy, dmg, kx, ky, covertCrit) =>
        this.enemySystem.damageEnemy(enemy, dmg, kx, ky, covertCrit),
      stunEnemy: (enemy, sec) => this.enemySystem.stunRegularEnemy(enemy, sec),
      floater: (x, y, text, color, scale) => this.fxSystem.floater(x, y, text, color, scale),
      drawMeleeArc: (x, y, angle, arcRad, radius, color, isStab) =>
        this.drawMeleeArcFx(x, y, angle, arcRad, radius, color, isStab),
      weaponOverlayGfx: this.weaponOverlayGfx,
      triggerBeerRage: (sec) => this.triggerBeerRage(sec),
      triggerFearAt: (x, y, radius, durationSec) =>
        this.enemySystem.triggerFearWave(x, y, radius, durationSec, 0.25),
      pullEnemyToward: (enemy, tx, ty, strength, dt) =>
        this.enemySystem.pullNonBossToward(enemy, tx, ty, strength, dt),
      clearHostileBullets: (x, y, radius) => {
        let cleared = 0;
        const r2 = radius * radius;
        for (const child of this.hostile.getChildren()) {
          const b = child as Phaser.Physics.Arcade.Sprite;
          if (!b.active) continue;
          const dx = b.x - x;
          const dy = b.y - y;
          if (dx * dx + dy * dy <= r2) {
            this.recycle(b);
            cleared++;
          }
        }
        return cleared;
      },
      findHostileBulletCluster: (originX, originY, maxRange) => {
        const kids = this.hostile.getChildren() as Phaser.Physics.Arcade.Sprite[];
        const maxR2 = maxRange * maxRange;
        let bestX = 0;
        let bestY = 0;
        let bestScore = 0;
        for (let i = 0; i < kids.length; i++) {
          const a = kids[i]!;
          if (!a.active) continue;
          const dx = a.x - originX;
          const dy = a.y - originY;
          if (dx * dx + dy * dy > maxR2) continue;
          let count = 1;
          for (let j = 0; j < kids.length; j++) {
            if (i === j) continue;
            const b = kids[j]!;
            if (!b.active) continue;
            const bx = b.x - a.x;
            const by = b.y - a.y;
            if (bx * bx + by * by <= 95 * 95) count++;
          }
          if (count > bestScore) {
            bestScore = count;
            bestX = a.x;
            bestY = a.y;
          }
        }
        return bestScore > 0 ? { x: bestX, y: bestY } : null;
      },
      delayedCall: (delay, cb) => {
        this.time.delayedCall(delay, cb);
      },
      onBrenFire: (aimAngle, isAmbush, isCovert) =>
        this.onHeroBrenFire(aimAngle, isAmbush, isCovert),
    });

    this.lootSystem = new LootSystem(
      {
        player: this.player,
        getFaceX: () => this.faceX,
        isStealth: () => this.stealth,
        getHp: () => this.hp,
        getMaxHp: () => this.maxHp,
        getBattery: () => this.battery,
        getMaxBattery: () => this.maxBattery,
        getRecharge: () => this.recharge,
        isAlive: () => this.alive,
        dmgMul: () => this.dmgMul(),
        setHp: (v) => {
          this.hp = v;
        },
        setMaxHp: (v) => {
          this.maxHp = v;
        },
        setBattery: (v) => {
          this.battery = v;
        },
        setMaxBattery: (v) => {
          this.maxBattery = v;
        },
        setRecharge: (v) => {
          this.recharge = v;
        },
        triggerBeerRage: (sec) => {
          this.triggerBeerRage(sec);
        },
        banner: (text, color) => this.fxSystem.banner(this.player.x, this.player.y, text, color),
        floater: (x, y, text, color, scale, isCrit) =>
          this.fxSystem.floater(x, y, text, color, scale, isCrit),
        sparks: (x, y, count, colors, minSpeed, maxSpeed) =>
          this.fxSystem.sparks(x, y, count, colors, minSpeed, maxSpeed),
        dress: (s, k, h, hit) => this.dress(s, k, h, hit),
        pauseGame: () => {
          this.held.clear();
          this.spaceWas = false;
          this.spaceQueued = false;
          this.physics.pause();
          if (!this.scene.isPaused()) this.scene.pause();
        },
        resumeGame: () => {
          if (this.scene.isPaused()) this.scene.resume();
          this.physics.resume();
        },
        pushStats: () => this.pushStats(),
        onGhostPassiveUpgraded: (rank) => this.onGhostPassiveUpgraded(rank),
        wlevel: (id) => this.weaponSystem.wlevel(id),
        getUnlockedUpgrades: () => this.unlockedUpgrades,
        upgradeWeapon: (id) => {
          const existing = this.weaponSystem.weapons.find((w) => w.id === id);
          if (existing) existing.level = Math.min(WEAPON_MAX_RANK, existing.level + 1);
          else this.weaponSystem.weapons.push({ id, level: 1, timer: 0.2 });
        },
        findNearestEnemy: (x, y, bossOk) => this.enemySystem.nearest(x, y, bossOk),
        shoot: (...args) => this.shoot(...args),
      },
      this.gems,
      this.dog,
    );

    const isCatherineMission = getMissionDef(this.missionId).objectiveKind === "catherine";
    if (isCatherineMission && !this.weaponSystem.has("drone")) {
      this.weaponSystem.weapons.push({ id: "drone", level: 1, timer: 0.45 });
    }
    this.companionDroneSprite = this.add
      .image(this.player.x + 48, this.player.y - 10, "drone")
      .setScale(34 / 52)
      .setDepth(3200)
      .setVisible(isCatherineMission || this.weaponSystem.has("drone"));

    if (isCatherineMission) {
      for (let i = 0; i < 3; i++) {
        const ang = i * ((Math.PI * 2) / 3) + 0.45;
        this.spawnSunflowerSeed(Math.cos(ang) * 200, Math.sin(ang) * 165);
      }
    }

    this.ghostJetSprites = [];
    for (let i = 0; i < 3; i++) {
      const jet = this.add
        .image(-600, -600, "ghost_jet")
        .setOrigin(0.5, 0.5)
        .setDepth(3550 + i)
        .setAlpha(0.9)
        .setVisible(false);
      this.ghostJetSprites.push(jet);
    }

    const keys = this.input.keyboard!.addKeys(
      "W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE",
    ) as GameScene["cursors"];
    this.cursors = keys;
    this.input.keyboard?.addCapture([
      Phaser.Input.Keyboard.KeyCodes.SPACE,
      Phaser.Input.Keyboard.KeyCodes.UP,
      Phaser.Input.Keyboard.KeyCodes.DOWN,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
    ]);
    window.addEventListener("keydown", this.onWinKeyDown, true);
    window.addEventListener("keyup", this.onWinKeyUp, true);
    window.addEventListener("blur", this.onWinBlur);

    this.physics.add.overlap(this.bullets, this.enemies, (a, b) => {
      this.enemySystem.onFriendlyHit(
        a as Phaser.Physics.Arcade.Sprite,
        b as Phaser.Physics.Arcade.Sprite,
      );
    });
    this.physics.add.overlap(this.bullets, this.supplyCrates, (a, b) => {
      const aObj = a as Phaser.GameObjects.GameObject;
      const bObj = b as Phaser.GameObjects.GameObject;
      const isACrate = aObj.getData("isSupplyCrate") === true;
      const crate = (isACrate ? aObj : bObj) as Phaser.Physics.Arcade.Image;
      const bullet = (isACrate ? bObj : aObj) as Phaser.Physics.Arcade.Sprite;
      if (!crate?.active || !bullet?.active) return;
      this.onBulletHitStaticTarget(bullet, crate, true);
    });
    this.physics.add.overlap(this.bullets, this.solidBlocks, (a, b) => {
      const aObj = a as Phaser.GameObjects.GameObject;
      const bObj = b as Phaser.GameObjects.GameObject;
      const isABlock = aObj.getData("isSolidBlock") === true;
      const block = (isABlock ? aObj : bObj) as Phaser.Physics.Arcade.Image;
      const bullet = (isABlock ? bObj : aObj) as Phaser.Physics.Arcade.Sprite;
      if (!block?.active || !bullet?.active || !block.getData("destructible")) return;
      this.onBulletHitStaticTarget(bullet, block, false);
    });
    this.physics.add.overlap(this.player, this.hostile, (a, b) => {
      const shot = resolveOverlapPartner(
        this.player,
        a as Phaser.Physics.Arcade.Sprite,
        b as Phaser.Physics.Arcade.Sprite,
      );
      if (!shot || !shot.active) return;
      const bd = shot.getData("bd") as BData | undefined;
      if ((this.stealth && !bd?.stealthPiercing) || this.dashT > 0 || this.iFrame > 0) return;
      this.hurtPlayer(bd?.dmg ?? 8);
      if (bd && bd.aoe > 0) {
        const pStyle = selectExplosionStyleForProjectile(shot.texture.key);
        this.fxSystem.explode(shot.x, shot.y, Math.max(0.85, bd.aoe / 44), pStyle);
        synth.explodeSound(pStyle, 0.9);
      }
      this.recycle(shot);
    });
    this.physics.add.overlap(this.decoy, this.hostile, (a, b) => {
      if (!this.decoy.active) return;
      const shot = resolveOverlapPartner(
        this.decoy,
        a as Phaser.Physics.Arcade.Sprite,
        b as Phaser.Physics.Arcade.Sprite,
      );
      if (!shot || !shot.active) return;
      const bd = shot.getData("bd") as BData | undefined;
      if (bd && bd.aoe > 0) {
        const pStyle = selectExplosionStyleForProjectile(shot.texture.key);
        this.fxSystem.explode(shot.x, shot.y, Math.max(0.75, bd.aoe / 48), pStyle);
      } else {
        this.fxSystem.sparks(shot.x, shot.y, 4);
      }
      this.recycle(shot);
    });
    this.physics.add.overlap(this.player, this.enemies, (a, b) => {
      const enemy = resolveOverlapPartner(
        this.player,
        a as Phaser.Physics.Arcade.Sprite,
        b as Phaser.Physics.Arcade.Sprite,
      );
      if (enemy) this.enemySystem.touchEnemy(enemy);
    });
    this.physics.add.overlap(this.decoy, this.enemies, (a, b) => {
      const enemy = resolveOverlapPartner(
        this.decoy,
        a as Phaser.Physics.Arcade.Sprite,
        b as Phaser.Physics.Arcade.Sprite,
      );
      if (enemy) this.enemySystem.touchDecoy(enemy);
    });
    this.physics.add.collider(this.player, this.solidBlocks);

    this.bindBus();
    this.exposeProbe();
    this.events.once("shutdown", () => this.teardown());

    if (!this.started) {
      this.physics.pause();
    } else {
      this.physics.resume();
      this.tickSunflowerCover(0);
      this.tickRallyFlags(0);
      this.pushStats();
      const mission = getMissionDef(this.missionId);
      if (this.parachuteDropPending) {
        this.parachuteDropPending = false;
        this.iFrame = Math.max(this.iFrame, 1.85);
        synth.movieChuteSnap();
        this.fxSystem.banner(
          this.player.x,
          this.player.y,
          pick(SCENE_COPY.airborneInsertion, getLocale()),
          "#00f5d4",
        );
      } else {
        this.fxSystem.banner(this.player.x, this.player.y, mission.deployBanner, "#ffd60a");
      }
    }
    bus.emit("engine-ready", null);
  }

  update(_time: number, deltaMs: number) {
    if (!this.started) return;
    const rawDt = Math.min(0.05, deltaMs / 1000);
    if (this.victoryPending) {
      this.victoryElapsed += rawDt;
      while (
        this.victoryNextFirework < 9 &&
        this.victoryElapsed >= this.victoryNextFirework * 0.17
      ) {
        this.victoryNextFirework += 1;
        this.spawnVictoryFirework();
      }
      this.lootSystem.tickGems(rawDt);
      this.fxSystem.tickFx(rawDt);
      this.fxSystem.tickFloaters(rawDt);
      this.renderBattlefieldOverlays();
      if (this.victoryElapsed >= 1.6) {
        this.finishVictory();
      }
      return;
    }
    if (!this.alive) return;
    if (this.hitstopCd > 0) this.hitstopCd = Math.max(0, this.hitstopCd - rawDt);

    // Brief sim-level hitstop freeze on major explosions while FX & camera keep ticking live
    if (this.hitstopT > 0) {
      this.hitstopT -= rawDt;
      this.fxSystem.tickFx(rawDt);
      this.fxSystem.tickFloaters(rawDt);
      this.renderBattlefieldOverlays();
      return;
    }

    const dt = rawDt;
    this.timeSurvived += dt;

    this.readMove(dt);
    this.tickSunflowerCover(dt);
    this.tickRallyFlags(dt);
    this.tickStealth(dt);
    this.weaponSystem.tickWeapons(dt);
    this.enemySystem.tickSpawns(dt);
    this.enemySystem.tickEnemies(dt);
    this.enemySystem.resolvePlayerMazeTreeCollision(this.player);
    this.enemySystem.resolvePlayerCatherineObstacles(this.player);
    this.tickSunflowerSeeds(dt);
    this.tickGhostTridents(dt);
    this.tickArenaPickups(dt);
    this.tickBrineSlicks(dt);
    this.tickSummonedTractor(dt);
    this.tickPiggyBarrage(dt);
    this.tickBonkSquad(dt);
    this.tickKlidMegaphone(dt);
    this.tickGhostOfKyiv(dt);
    this.tickCompanionDrone(dt);
    this.tickBullets(dt, this.bullets);
    this.enemySystem.checkVladimirWasherBullets(this.bullets);
    this.tickBullets(dt, this.hostile);
    this.weaponSystem.tickProjectiles(dt);
    this.lootSystem.tickGems(dt);
    this.fxSystem.tickFx(dt);
    this.fxSystem.tickFloaters(dt);
    this.lootSystem.tickDog(dt);
    if (this.parachuteDropT > 0) {
      this.parachuteDropT = Math.max(0, this.parachuteDropT - dt);
      if (this.parachuteDropT === 0) {
        this.parachuteDetachT = 0.72;
        this.player.setOrigin(0.5, 0.5);
        this.fxSystem.shockwave(this.player.x, this.player.y, 2.0, "ring_flannel");
        this.fxSystem.footstepDust(this.player.x, this.player.y, this.faceX, this.stealth);
        this.fxSystem.sparks(
          this.player.x,
          this.player.y + 8,
          12,
          [0x0057b7, 0xffd60a, 0xffffff],
          85,
          200,
        );
        this.fxSystem.comic(
          this.player.x,
          this.player.y - 54,
          pick(SCENE_COPY.touchdown, getLocale()),
          "#00f5d4",
        );
        this.shakeCam(170, 0.011);
        synth.movieTouchdown();
      }
    } else if (this.parachuteDetachT > 0) {
      this.parachuteDetachT = Math.max(0, this.parachuteDetachT - dt);
    }
    this.tickPlayerLook(dt);
    this.tickTerrainAmbience(dt);
    this.renderBattlefieldOverlays();

    // Pause combo decay while stacking Article 5 in Flannel Stealth so stealth feeds streaks!
    if (this.comboTimer > 0 && !this.stealth) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 0;
      }
    }

    if (this.beerRage > 0) {
      this.beerRage -= dt;
      if (Math.random() < 0.35) {
        this.fxSystem.sparks(this.player.x, this.player.y + 12, 2);
      }
    }

    if (this.brainRotT > 0) {
      this.brainRotT = Math.max(0, this.brainRotT - dt);
      this.elyseeHotlineActiveT = Math.max(0, this.elyseeHotlineActiveT - dt);
      this.historianFloorCollapseT = Math.max(0, this.historianFloorCollapseT - dt);
    }
    if (this.selfieFlashT > 0) {
      this.selfieFlashT = Math.max(0, this.selfieFlashT - dt);
    }

    this.statsAcc += dt;
    if (this.statsAcc >= 0.2) {
      this.statsAcc = 0;
      this.pushStats();
    }
  }

  triggerBeerRage(seconds: number) {
    this.beerRage = Math.max(this.beerRage, seconds);
    this.fxSystem.shockwave(this.player.x, this.player.y, 2.5, "ring_fire");
    this.shakeCam(150, 0.01);
  }

  requestHitstop(sec: number) {
    if (!this.shakeOn || this.hitstopCd > 0) return;
    this.hitstopT = Math.min(0.055, Math.max(this.hitstopT, sec));
    this.hitstopCd = 0.24;
  }

  private bindBus() {
    const onToggle = () => {
      if (!this.lootSystem.choosing && this.alive) this.toggleStealth();
    };
    const onJoy = (v: { x: number; y: number }) => {
      this.joy.x = v.x;
      this.joy.y = v.y;
    };
    const onUp = (id: UpgradeId) => this.lootSystem.pickUpgrade(id);
    const onMute = (m: boolean) => {
      synth.setMuted(m);
    };
    const onShake = (s: boolean) => {
      this.shakeOn = s;
    };
    const onPause = () => {
      if (!this.started || this.lootSystem.choosing || !this.alive) return;
      this.held.clear();
      this.spaceWas = false;
      this.spaceQueued = false;
      if (!this.scene.isPaused()) this.scene.pause();
      this.physics.pause();
    };
    const onResume = () => {
      if (!this.started || this.lootSystem.choosing || !this.alive) return;
      if (this.scene.isPaused()) this.scene.resume();
      this.physics.resume();
    };
    const onReroll = () => {
      if (this.lootSystem.choosing && this.alive) {
        this.lootSystem.reroll();
      }
    };
    const onDeploy = (payload: DeployPayload) => {
      const missionId =
        typeof payload === "object" && payload !== null ? payload.missionId : payload;
      const parachuteDrop =
        typeof payload === "object" && payload !== null ? !!payload.parachuteDrop : false;
      const completedMissions =
        typeof payload === "object" && payload !== null ? payload.completedMissions : undefined;
      const eliteCompletedMissions =
        typeof payload === "object" && payload !== null
          ? payload.eliteCompletedMissions
          : undefined;
      const eliteMode =
        typeof payload === "object" && payload !== null ? Boolean(payload.eliteMode) : false;
      if (this.scene.isPaused()) this.scene.resume();
      this.scene.restart({
        started: true,
        missionId: missionId ?? this.missionId,
        parachuteDrop,
        completedMissions,
        eliteCompletedMissions,
        eliteMode,
      });
    };
    const onQuit = () => {
      this.started = false;
      this.held.clear();
      this.spaceWas = false;
      this.spaceQueued = false;
      synth.stop();
      if (!this.scene.isPaused()) this.scene.pause();
      this.physics.pause();
    };
    const onEndless = () => {
      this.victoryPending = false;
      this.victoryElapsed = 0;
      this.victoryNextFirework = 0;
      this.alive = true;
      if (this.scene.isPaused()) this.scene.resume();
      this.physics.resume();
      this.enemySystem.startEndlessMode();
      this.fxSystem.banner(
        this.player.x,
        this.player.y,
        pick(SCENE_COPY.endlessEngaged, getLocale()),
        "#ffd60a",
      );
      this.pushStats();
    };
    const onLocale = (locale: Locale) => {
      setLocale(locale);
      const loc = getLocale();
      for (let i = 0; i < this.rallyFlags.length; i++) {
        const f = this.rallyFlags[i]!;
        const entry = RALLY_FLAG_NAMES[f.id];
        if (entry) f.name = pick(entry, loc);
      }
      if (this.terrainBlueprint) {
        for (let i = 0; i < this.terrainBlueprint.zones.length; i++) {
          const z = this.terrainBlueprint.zones[i]!;
          const entry = TERRAIN_ZONE_COPY[z.id];
          if (entry) {
            const copy = pick(entry, loc);
            z.name = copy.name;
            z.subtitle = copy.subtitle;
          }
        }
      }
      this.enemySystem?.onLocaleChange?.();
      this.pushStats();
    };
    this.unsubs = [
      bus.on("toggle-stealth", onToggle),
      bus.on("joystick-move", onJoy),
      bus.on("select-upgrade", onUp),
      bus.on("set-muted", onMute),
      bus.on("set-shake", onShake),
      bus.on("pause-game", onPause),
      bus.on("resume-game", onResume),
      bus.on("reroll-upgrade", onReroll),
      bus.on("deploy", onDeploy),
      bus.on("quit", onQuit),
      bus.on("continue-endless", onEndless),
      bus.on("set-locale", onLocale),
    ];
  }

  private onResize = () => {
    if (!this.cameras?.main) return;
    this.cameras.main.setZoom(this.scale.height < 460 ? 0.92 : 1.08);
    this.fxSystem?.onResize();
  };

  private teardown() {
    this.scale.off("resize", this.onResize, this);
    for (const off of this.unsubs) off();
    this.unsubs = [];
    if (typeof window !== "undefined") {
      window.removeEventListener("keydown", this.onWinKeyDown, true);
      window.removeEventListener("keyup", this.onWinKeyUp, true);
      window.removeEventListener("blur", this.onWinBlur);
      delete window.__controlsTest;
      delete window.__flannel;
    }
  }

  private onWinKeyDown = (event: KeyboardEvent) => {
    this.held.add(event.code);
    if (
      event.code === "Space" &&
      !event.repeat &&
      this.started &&
      this.alive &&
      !this.lootSystem?.choosing &&
      !this.scene.isPaused()
    ) {
      this.spaceQueued = true;
    }
  };

  private onWinKeyUp = (event: KeyboardEvent) => {
    this.held.delete(event.code);
  };

  private onWinBlur = () => {
    this.held.clear();
    this.spaceWas = false;
    this.spaceQueued = false;
  };

  private exposeProbe() {
    window.__controlsTest = {
      getYaw: () => Math.atan2(this.dashY, this.dashX),
      getSpeed: () => {
        const b = this.player.body as Phaser.Physics.Arcade.Body;
        return Math.hypot(b.velocity.x, b.velocity.y);
      },
      getX: () => this.player.x,
      getY: () => this.player.y,
      setKeys: (codes: string[]) => {
        this.injected = new Set(codes);
      },
      setSteer: () => {},
    };
    window.__flannel = {
      grantXp: (n: number) => this.lootSystem.addXp(n),
      grantDogTags: (n: number) => this.lootSystem.grantDogTags(n),
      triggerExplosion: (style: ExplosionStyle, dx = 0, dy = 0, scale = 1.5) => {
        const tx = this.player.x + dx;
        const ty = this.player.y + dy;
        this.fxSystem.explode(tx, ty, scale, style);
        synth.explodeSound(style, scale);
      },
      spawnEnemy: (kind: Kind, dx = 120, dy = 0) => {
        this.enemySystem.birth(
          kind,
          clamp(this.player.x + dx, 140, WORLD - 140),
          clamp(this.player.y + dy, 140, WORLD - 140),
        );
      },
      spawnMissionGeneral: (targetIdx: TargetGeneralIndex = 1) => {
        this.timeSurvived = Math.max(this.timeSurvived, targetIdx * 60);
        this.enemySystem.missionSpawned = Math.max(this.enemySystem.missionSpawned, targetIdx);
        this.enemySystem.spawnMissionGeneral(targetIdx - 1, getMissionDef(this.missionId));
        this.pushStats();
      },
      triggerGeneralAttack: () => {
        const ok = this.enemySystem.triggerGeneralAttack();
        this.pushStats();
        return ok;
      },
      triggerGeneralStagger: (fromDecoyKo = false) => {
        const ok = this.enemySystem.triggerGeneralStagger(fromDecoyKo);
        this.pushStats();
        return ok;
      },
      getGeneralState: () => this.enemySystem.getGeneralState(),
      spawnS400: (variantIdx: S400VariantIndex = 1) => {
        this.timeSurvived = Math.max(this.timeSurvived, variantIdx * 55);
        this.enemySystem.bossCount = Math.max(this.enemySystem.bossCount, variantIdx);
        this.enemySystem.missionSpawned = Math.max(this.enemySystem.missionSpawned, variantIdx);
        this.enemySystem.spawnBoss(undefined, true, variantIdx);
        this.pushStats();
      },
      triggerS400Attack: (kind?: "sam_fan" | "pop_mines" | "radar_salvo" | "pop_mine_drop") => {
        const ok = this.enemySystem.triggerS400Attack(kind);
        this.pushStats();
        return ok;
      },
      triggerS400Stagger: (severHoses = false) => {
        const ok = this.enemySystem.triggerS400Stagger(severHoses);
        this.pushStats();
        return ok;
      },
      getS400State: () => this.enemySystem.getS400State(),
      spawnPrigozhin: () => {
        this.timeSurvived = Math.max(this.timeSurvived, 210);
        this.enemySystem.prigozhinSpawned = true;
        this.enemySystem.spawnPrigozhin();
        this.pushStats();
      },
      triggerPrigozhinAttack: (kind: PrigozhinAttackKind) => {
        const ok = this.enemySystem.triggerPrigozhinAttack(kind);
        this.pushStats();
        return ok;
      },
      triggerPrigozhinStagger: () => {
        const ok = this.enemySystem.triggerPrigozhinStagger();
        this.pushStats();
        return ok;
      },
      getPrigozhinState: () => this.enemySystem.getPrigozhinState(),
      spawnMech: () => {
        this.timeSurvived = Math.max(this.timeSurvived, 240);
        this.enemySystem.mechSpawned = true;
        this.enemySystem.spawnMech();
        this.pushStats();
      },
      triggerMechAttack: (kind: MechAttackKind) => {
        const ok = this.enemySystem.triggerMechAttack(kind);
        this.pushStats();
        return ok;
      },
      triggerMechStagger: (kind: MechStaggerKind = "bunker_wifi_emp_jam") => {
        const ok = this.enemySystem.triggerMechStagger(kind);
        this.pushStats();
        return ok;
      },
      getMechState: () => this.enemySystem.getMechState(),
      getTokenPoolState: () => this.enemySystem.getTokenPoolState(),
      spawnVolokov: () => {
        this.timeSurvived = Math.max(this.timeSurvived, 210);
        this.enemySystem.volokovSpawned = true;
        this.enemySystem.spawnVolokov();
        this.pushStats();
      },
      triggerVolokovAttack: (kind: VolokovAttackKind) => {
        const ok = this.enemySystem.triggerVolokovAttack(kind);
        this.pushStats();
        return ok;
      },
      triggerVolokovStagger: (fromDecoyCrash = true) => {
        const ok = this.enemySystem.triggerVolokovStagger(fromDecoyCrash);
        this.pushStats();
        return ok;
      },
      getVolokovState: () => this.enemySystem.getVolokovState(),
      spawnSmokeCloudAt: (x: number, y: number, radius = 128) => {
        this.enemySystem.spawnSmokeCloudAt(x, y, radius);
        this.pushStats();
      },
      spawnBabaYaga: () => {
        this.timeSurvived = Math.max(this.timeSurvived, 240);
        this.enemySystem.babaSpawned = true;
        this.enemySystem.spawnBabaYaga();
        this.pushStats();
      },
      triggerBabaAttack: (kind: BabaYagaAttackKind) => {
        const ok = this.enemySystem.triggerBabaYagaAttack(kind);
        this.pushStats();
        return ok;
      },
      triggerBabaStagger: (fromDecoySpinOut = true) => {
        const ok = this.enemySystem.triggerBabaStagger(fromDecoySpinOut);
        this.pushStats();
        return ok;
      },
      getBabaYagaState: () => this.enemySystem.getBabaYagaState(),
      spawnLivingMazeAt: (x: number, y: number, stage: BabaYagaStage = "mortar") => {
        const count = this.enemySystem.spawnLivingMazeAt(x, y, stage, "normal", 0);
        this.pushStats();
        return count;
      },
      spawnCatherine: () => {
        this.timeSurvived = Math.max(this.timeSurvived, 180);
        this.enemySystem.catherineSpawned = true;
        this.enemySystem.spawnCatherine();
        this.pushStats();
      },
      triggerCatherineAttack: (kind: CatherineAttackKind) => {
        const ok = this.enemySystem.triggerCatherineAttack(kind);
        this.pushStats();
        return ok;
      },
      exposeCatherineGears: (force = true) => {
        const ok = this.enemySystem.exposeCatherineGears(force);
        this.pushStats();
        return ok;
      },
      triggerCatherineStun: (fromDecoyJam = false) => {
        const ok = this.enemySystem.triggerCatherineStun(fromDecoyJam);
        this.pushStats();
        return ok;
      },
      spawnCyberTractor: () => {
        const ok = this.enemySystem.spawnCyberTractor();
        this.pushStats();
        return ok;
      },
      spawnSunflowerSeed: (dx = 60, dy = 0) => {
        this.spawnSunflowerSeed(dx, dy);
        this.pushStats();
        return this.fieldSeeds.length;
      },
      getCatherineState: () => this.enemySystem.getCatherineState(),
      spawnKadyrov: () => {
        this.timeSurvived = Math.max(this.timeSurvived, 180);
        this.enemySystem.kadyrovSpawned = true;
        this.enemySystem.spawnKadyrov(true);
        this.pushStats();
      },
      triggerKadyrovAttack: (kind: KadyrovAttackKind) => {
        const ok = this.enemySystem.triggerKadyrovAttack(kind);
        this.pushStats();
        return ok;
      },
      brickKadyrovCybertruck: (fromDecoy = false) => {
        const ok = this.enemySystem.brickKadyrovCybertruck(fromDecoy);
        this.pushStats();
        return ok;
      },
      triggerKadyrovSlip: (force = true) => {
        const ok = this.enemySystem.triggerKadyrovPradaSlip(force);
        this.pushStats();
        return ok;
      },
      triggerKadyrovRetreat: (force = true) => {
        const ok = this.enemySystem.triggerKadyrovStrategicRetreat(
          this.player.x,
          this.player.y,
          force,
        );
        this.pushStats();
        return ok;
      },
      revealKadyrovGasStation: () => {
        const ok = this.enemySystem.revealKadyrovGasStation();
        this.pushStats();
        return ok;
      },
      getKadyrovState: () => this.enemySystem.getKadyrovState(),
      spawnBalloonTank: () => {
        this.timeSurvived = Math.max(this.timeSurvived, 40);
        this.enemySystem.balloonTankSpawned = true;
        this.enemySystem.spawnBalloonTank(true);
        this.pushStats();
      },
      triggerBalloonTankAttack: (kind: BalloonTankAttackKind) => {
        const ok = this.enemySystem.triggerBalloonTankAttack(kind);
        this.pushStats();
        return ok;
      },
      hitBalloonTank: (isAmbushOrStealth = false) => {
        const ok = this.enemySystem.hitBalloonTank(isAmbushOrStealth);
        this.pushStats();
        return ok;
      },
      getBalloonTankState: () => this.enemySystem.getBalloonTankState(),
      spawnHistorianVlad: () => {
        this.timeSurvived = Math.max(this.timeSurvived, 180);
        this.enemySystem.historianSpawned = true;
        this.enemySystem.spawnHistorianVlad(true);
        this.pushStats();
      },
      setHistorianHpRatio: (ratio: number) => {
        const ok = this.enemySystem.setHistorianHpRatio(ratio);
        this.pushStats();
        return ok;
      },
      triggerHistorianAttack: (kind: HistorianAttackKind) => {
        const ok = this.enemySystem.triggerHistorianAttack(kind);
        this.pushStats();
        return ok;
      },
      triggerHistorianWhirlpool: () => {
        const ok = this.enemySystem.triggerHistorianWhirlpool();
        this.pushStats();
        return ok;
      },
      triggerHistorianCallDrop: () => {
        const ok = this.enemySystem.triggerHistorianCallDrop();
        this.pushStats();
        return ok;
      },
      getHistorianState: () => this.enemySystem.getHistorianState(),
      spawnBodyguard: () => {
        const s = this.enemySystem.birth("bodyguard", this.player.x + 240, this.player.y);
        this.pushStats();
        return Boolean(s);
      },
      spawnKunoichi: () => {
        const s = this.enemySystem.birth("kunoichi", this.player.x + 240, this.player.y);
        this.pushStats();
        return Boolean(s);
      },
      spawnSeagal: () => {
        this.timeSurvived = Math.max(this.timeSurvived, 180);
        this.enemySystem.seagalSpawned = true;
        this.enemySystem.spawnSeagal(true);
        this.pushStats();
      },
      setSeagalHpRatio: (ratio: number) => {
        const ok = this.enemySystem.setSeagalHpRatio(ratio);
        this.pushStats();
        return ok;
      },
      triggerSeagalStagger: (kind: "decoy" | "ambush" = "decoy") => {
        const ok = this.enemySystem.triggerSeagalStagger(kind);
        this.pushStats();
        return ok;
      },
      getSeagalState: () => this.enemySystem.getSeagalState(),
      spawnVladimir: () => {
        this.timeSurvived = Math.max(this.timeSurvived, 180);
        this.enemySystem.vladimirSpawned = true;
        this.enemySystem.spawnVladimir(true);
        this.pushStats();
      },
      setVladimirHpRatio: (ratio: number) => {
        const ok = this.enemySystem.setVladimirHpRatio(ratio);
        this.pushStats();
        return ok;
      },
      triggerVladimirTractor: (alignToBoss = true) => {
        const ok = this.enemySystem.triggerVladimirTractor(alignToBoss);
        this.pushStats();
        return ok;
      },
      triggerVladimirRedLine: () => {
        const ok = this.enemySystem.triggerVladimirRedLine();
        this.pushStats();
        return ok;
      },
      openVladimirWindows: (count = 2) => {
        const n = this.enemySystem.openVladimirWindows(count);
        this.pushStats();
        return n;
      },
      getVladimirState: () => this.enemySystem.getVladimirState(),
      setPlayerPos: (x: number, y: number) => {
        this.player.setPosition(
          Phaser.Math.Clamp(x, 60, WORLD - 60),
          Phaser.Math.Clamp(y, 60, WORLD - 60),
        );
        this.cameras.main.centerOn(this.player.x, this.player.y);
      },
      getResistanceShield: () => ({
        charges: this.resistanceShield,
        maxCharges: RESISTANCE_SHIELD_MAX_CHARGES,
        seeds: this.sunflowerSeeds,
        seedsNeed: SUNFLOWER_SEEDS_PER_SHIELD,
      }),
      advanceTime: (seconds: number) => {
        this.timeSurvived = Math.max(0, seconds);
        this.enemySystem.tickSpawns(0.016);
        this.pushStats();
      },
      damageBoss: (amount: number) => {
        const primary = this.enemySystem.getPrimaryTargetSprite();
        if (primary?.active) {
          this.enemySystem.damageEnemy(primary, amount, 0, 0, false, { bypassGates: true });
        } else {
          const living = [...this.enemySystem.living()];
          for (const s of living) {
            if (!s.active) continue;
            const e = this.enemySystem.ed(s);
            if (
              e.missionTarget ||
              e.kind === "prigozhin" ||
              e.kind === "boss" ||
              e.kind === "mech" ||
              e.kind === "volokov" ||
              e.kind === "babayaga" ||
              e.kind === "catherine" ||
              e.kind === "kadyrov" ||
              e.kind === "balloon_tank" ||
              e.kind === "vladimir"
            ) {
              this.enemySystem.damageEnemy(s, amount, 0, 0, false, { bypassGates: true });
              break;
            }
          }
        }
        this.pushStats();
      },
      fireHostileAtPlayer: (dmg = 12, key = "bullet", aoe = 0) => {
        const sx = clamp(this.player.x + 70, 100, WORLD - 100);
        const sy = this.player.y;
        const ang = Math.atan2(this.player.y - sy, this.player.x - sx);
        this.shoot(sx, sy, ang, 240, dmg, 1, false, key, 2.0, aoe, false);
      },
      triggerBeerRage: (seconds = 4.5) => {
        this.triggerBeerRage(seconds);
      },
      triggerFearWave: (radius = 300, durationSec = 3.0) => {
        return this.enemySystem.triggerFearWave(
          this.player.x,
          this.player.y,
          radius,
          durationSec,
          0.5,
        );
      },
      sproutSunflower: (dx = 0, dy = 0) => {
        const sx = clamp(this.player.x + dx, 100, WORLD - 100);
        const sy = clamp(this.player.y + dy, 100, WORLD - 100);
        this.trySproutSunflower(sx, sy, "conscript", true);
        this.tickSunflowerCover(0.016);
        this.pushStats();
        return this.sunflowerPatches.length;
      },
      teleportToNearestFlag: () => {
        let nearest: RallyFlagState | null = null;
        let bestSq = Infinity;
        for (const f of this.rallyFlags) {
          if (f.liberated) continue;
          const dx = f.x - this.player.x;
          const dy = f.y - this.player.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < bestSq) {
            bestSq = dSq;
            nearest = f;
          }
        }
        if (!nearest) return null;
        this.player.setPosition(nearest.x + 28, nearest.y + 24);
        this.tickRallyFlags(0.016);
        this.pushStats();
        return {
          id: nearest.id,
          name: nearest.name,
          progress: Number(nearest.progress.toFixed(2)),
        };
      },
      liberateNearestFlag: () => {
        for (const entry of this.flagSprites) {
          if (entry.flag.liberated) continue;
          entry.flag.liberated = true;
          entry.flag.progress = 1;
          this.onFlagLiberated(entry.flag, entry.sprite);
          this.tickRallyFlags(0.016);
          this.pushStats();
          return entry.flag.id;
        }
        return null;
      },
      spawnGhostTrident: (dx = 96, dy = 0) => {
        this.spawnGhostTrident(dx, dy);
        this.pushStats();
        return this.fieldGhostTridents.length;
      },
      spawnArenaPickup: (kind: ArenaPickupKind, dx = 96, dy = 0) => {
        this.spawnArenaPickup(kind, dx, dy);
        this.pushStats();
        return this.fieldArenaPickups.length;
      },
      getArenaPickupState: () => ({
        active: this.fieldArenaPickups.map((p) => ({
          id: p.id,
          kind: p.kind,
          x: Math.round(p.x),
          y: Math.round(p.y),
        })),
        flannelDecoyBoosted: this.flannelDecoyBoosted,
        brineSlicks: this.brineSlicks.length,
        summonedTractorActive: this.summonedTractor.active,
        piggyBarrageActive: this.piggyBarrageT > 0,
        bonkSquadActive: this.bonkSquadT > 0,
        klidMegaphoneActive: this.klidMegaphoneT > 0,
        unlockedPickups: Array.from(this.unlockedPickups),
      }),
      setEliteMode: (on: boolean) => {
        this.eliteMode = Boolean(on);
        this.pushStats();
        return this.eliteMode;
      },
      getEliteMode: () => this.eliteMode,
      triggerGhostStrike: (source: GhostStrikeSource = "pickup") => {
        const ok = this.triggerGhostStrike(source);
        this.pushStats();
        return ok;
      },
      grantGhostPassive: (rank = 1) => {
        const clamped = Math.max(1, Math.min(3, Math.floor(rank)));
        this.lootSystem.ranks.ghost = clamped;
        this.onGhostPassiveUpgraded(clamped);
        this.pushStats();
        return this.lootSystem.ranks.ghost;
      },
      setPlayerHp: (hp: number) => {
        this.hp = clamp(hp, 1, this.maxHp);
        this.pushStats();
        return this.hp;
      },
      getGhostState: () => ({
        phase: this.ghostPhase,
        phaseT: Number(this.ghostPhaseT.toFixed(2)),
        source: this.ghostSource,
        cooldown: Number(this.ghostCooldown.toFixed(2)),
        emergencyCd: Number(this.ghostEmergencyCd.toFixed(2)),
        moraleT: Number(this.ghostMoraleT.toFixed(2)),
        moralePct: this.ghostMoralePct,
        passiveRank: this.lootSystem.ranks.ghost,
        contrailsActive: this.ghostContrails.length,
        tridentsActive: this.fieldGhostTridents.length,
        strikesTotal: this.ghostStrikeCount,
        lastCleared: this.ghostLastCleared,
      }),
      step: (frames = 30, keys: string[] = []) => {
        const keyMap: Record<string, string> = {
          w: "KeyW",
          a: "KeyA",
          s: "KeyS",
          d: "KeyD",
          up: "ArrowUp",
          down: "ArrowDown",
          left: "ArrowLeft",
          right: "ArrowRight",
          space: "Space",
        };
        const mapped = keys.map((k) => keyMap[k.toLowerCase()] ?? k);
        this.injected = new Set(mapped);
        const count = Math.max(1, Math.min(600, Math.round(frames)));
        const stepMs = 1000 / 60;
        for (let i = 0; i < count; i++) {
          this.update(this.timeSurvived * 1000, stepMs);
          this.physics.world.update(this.timeSurvived * 1000, stepMs);
        }
        this.injected.clear();
        return window.__flannel!.dump();
      },
      getEnemiesSummary: () => {
        const list = this.enemySystem?.living() ?? [];
        const decoyX = this.decoy.x;
        const decoyY = this.decoy.y;
        const decoyActive = this.decoy.active;
        return list
          .filter((s) => s.active)
          .map((s) => {
            const e = this.enemySystem.ed(s);
            const body = s.body as Phaser.Physics.Arcade.Body | null;
            const lootIcon = s.getData("loot") as Phaser.GameObjects.Sprite | null;
            return {
              id: e.id,
              kind: e.kind,
              x: Math.round(s.x),
              y: Math.round(s.y),
              vx: Math.round(body?.velocity.x ?? 0),
              vy: Math.round(body?.velocity.y ?? 0),
              speed: Math.round(Math.hypot(body?.velocity.x ?? 0, body?.velocity.y ?? 0)),
              hp: Math.round(e.hp),
              max: Math.round(e.max),
              isPanicked: (e.panicT ?? 0) > 0,
              cmdBoosted: !!e.cmdBoosted,
              hasLootIcon: !!(lootIcon?.active && lootIcon.texture.key.startsWith("loot")),
              distToDecoy: decoyActive ? Math.round(Math.hypot(s.x - decoyX, s.y - decoyY)) : null,
              distToPlayer: Math.round(Math.hypot(s.x - this.player.x, s.y - this.player.y)),
            };
          });
      },
      dump: () => {
        const body = this.player.body as Phaser.Physics.Arcade.Body | null;
        const activeBoss = this.enemySystem?.getActiveBoss() ?? null;
        return {
          started: this.started,
          x: this.player.x,
          y: this.player.y,
          hp: this.hp,
          maxHp: this.maxHp,
          level: this.lootSystem.level,
          kills: this.kills,
          dogTags: this.lootSystem.dogTags,
          stealth: this.stealth,
          stealthCd: Number(this.stealthCd.toFixed(2)),
          iFrame: Number(this.iFrame.toFixed(2)),
          stacks: this.stacks,
          battery: Number(this.battery.toFixed(2)),
          beerRage: Number(this.beerRage.toFixed(2)),
          textureKey: this.player.texture.key,
          animMode: this.lastHeroMode,
          gunTexture: this.heroGun?.texture.key ?? "",
          gunRotation: Number((this.heroGun?.rotation ?? 0).toFixed(2)),
          afterimagesActive: this.afterimages.filter((a) => a.life > 0).length,
          bossHp: activeBoss?.hp ?? null,
          bossMaxHp: activeBoss?.maxHp ?? null,
          miniNukeCount: this.enemySystem?.getActiveMiniNukeCount() ?? 0,
          katyushaZoneCount: this.enemySystem?.getActiveKatyushaCount() ?? 0,
          smokeCloudCount: this.enemySystem?.getActiveSmokeCloudCount() ?? 0,
          smokeBlind: this.enemySystem?.getSmokeBlindIntensity() ?? 0,
          playerActive: this.player.active,
          playerVisible: this.player.visible,
          bodyEnabled: !!body?.enable,
          hostileActive: this.hostile.countActive(true),
          activeZone: this.currentZoneId,
          propCount: this.terrainBlueprint?.props.length ?? 0,
          activeCrates: this.supplyCrates?.countActive(true) ?? 0,
          panickedActive: this.enemySystem?.panickedActiveCount() ?? 0,
          totalPanicked: this.enemySystem?.totalPanicked ?? 0,
          totalRallied: this.enemySystem?.totalRallied ?? 0,
          inSunflower: this.inSunflowerCover,
          sunflowerCount: this.sunflowerPatches.length,
          liberatedFlags: this.liberatedFlagCount,
          totalFlags: this.rallyFlags.length,
          inRallyAura: this.inRallyAura,
          capturingFlagPct: this.capturingFlagPct,
          generalCount: this.enemySystem?.generalActiveCount() ?? 0,
          commandedSoldiers: this.enemySystem?.commandedSoldiersCount() ?? 0,
          missionId: this.missionId,
          missionSpawned: this.enemySystem?.missionSpawned ?? 0,
          missionDefeated: this.enemySystem?.missionDefeated ?? 0,
          nextBoss: this.enemySystem?.getNextBossCountdown(this.timeSurvived) ?? null,
          timeSurvived: Number(this.timeSurvived.toFixed(2)),
          resistanceShield: this.resistanceShield,
          sunflowerSeeds: this.sunflowerSeeds,
          cyberTractorActive: this.enemySystem?.isCyberTractorActive() ?? false,
          parachuteDropActive: this.parachuteDropT > 0,
          ghostPhase: this.ghostPhase,
          ghostMoralePct: this.ghostMoralePct,
          ghostMoraleT: Number(this.ghostMoraleT.toFixed(2)),
          ghostTridentsActive: this.fieldGhostTridents.length,
          arenaPickupsActive: this.fieldArenaPickups.length,
        };
      },
    };
  }

  private scatterProps() {
    const mission = getMissionDef(this.missionId);
    this.terrainBlueprint = generateTerrainBlueprint(WORLD, mission.terrain.seed, mission.terrain);
    renderStaticTerrainArt(this.terrainGfx, this.waterGfx, this.terrainBlueprint);
    if (mission.terrain.atmosphereAlpha > 0) {
      this.add
        .rectangle(
          0,
          0,
          4096,
          4096,
          mission.terrain.atmosphereTint,
          mission.terrain.atmosphereAlpha,
        )
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(3150);
    }

    for (const p of this.terrainBlueprint.props) {
      if (p.solid) {
        const s = this.solidBlocks.create(p.x, p.y, p.kind) as Phaser.Physics.Arcade.Image;
        s.setScale(p.targetHeight / Math.max(1, s.height));
        s.setFlipX(p.flipX);
        s.setDepth(p.y);
        s.refreshBody();
        const body = s.body as Phaser.Physics.Arcade.StaticBody;
        const hitW = p.kind === "bunker" || p.kind === "panelak" ? 0.52 : 0.34;
        const hitH = p.kind === "bunker" || p.kind === "panelak" ? 0.34 : 0.28;
        body.setSize(s.displayWidth * hitW, s.displayHeight * hitH, false);
        body.setOffset(s.displayWidth * ((1 - hitW) / 2), s.displayHeight * 0.56);
        s.setData("isSolidBlock", true);
        s.setData("staticUid", -1000 - p.id);
        s.setData("propKind", p.kind);
        s.setData("destructible", p.destructible);
        s.setData("hp", p.hp);
        s.setData("maxHp", p.hp);
        this.blocks.push(s);
      } else {
        const s = this.add.image(p.x, p.y, p.kind);
        s.setScale(p.targetHeight / Math.max(1, s.height));
        s.setFlipX(p.flipX);
        s.setDepth(p.kind === "sunflower_patch" ? p.y - 26 : p.y);
        s.setData("swayPhase", (p.id * 1.37) % (Math.PI * 2));
        this.swayProps.push(s);
        if (p.kind === "sunflower_patch") {
          this.sunflowerPatches.push({
            x: p.x,
            y: p.y,
            r: SUNFLOWER_COVER_RADIUS,
          });
        }
      }
    }

    // Spawn interactive destructible supply & munitions caches across the sectors
    for (const c of this.terrainBlueprint.crates) {
      const texKey = `supply_crate_${c.kind}`;
      const crate = this.supplyCrates.create(c.x, c.y, texKey) as Phaser.Physics.Arcade.Image;
      crate.setScale(62 / Math.max(1, crate.height));
      crate.setDepth(c.y);
      crate.refreshBody();
      const body = crate.body as Phaser.Physics.Arcade.StaticBody;
      body.setSize(crate.displayWidth * 0.65, crate.displayHeight * 0.52, false);
      body.setOffset(crate.displayWidth * 0.175, crate.displayHeight * 0.38);
      crate.setData("isSupplyCrate", true);
      crate.setData("staticUid", -2000 - c.id);
      crate.setData("crateSpec", c);
      crate.setData("hp", c.hp);
    }

    // Spawn Ukrainian Rally Flagpoles & Occupied Invader Stronghold Pennants
    let initialLib = 0;
    for (const f of this.terrainBlueprint.rallyFlags) {
      const flag: RallyFlagState = { ...f };
      const tex = flag.liberated ? "flag_ua_0" : "flag_enemy_0";
      const spr = this.add.image(flag.x, flag.y, tex);
      spr.setOrigin(0.375, 0.894);
      spr.setScale(108 / Math.max(1, spr.height));
      spr.setDepth(flag.y);
      this.rallyFlags.push(flag);
      this.flagSprites.push({ flag, sprite: spr });
      if (flag.liberated) initialLib++;
    }
    this.liberatedFlagCount = initialLib;
  }

  private onBulletHitStaticTarget(
    bullet: Phaser.Physics.Arcade.Sprite,
    target: Phaser.Physics.Arcade.Image,
    isCrate: boolean,
  ) {
    const bd = bullet.getData("bd") as BData | undefined;
    const uid = (target.getData("staticUid") as number) ?? -9999;
    if (bd) {
      if (bd.hit.includes(uid)) return;
      bd.hit.push(uid);
    }

    const dmg = bd?.dmg ?? 14;
    if (isCrate) {
      this.damageSupplyCrate(target, dmg);
    } else {
      this.damageCoverBlock(target, dmg);
    }

    if (bd && bd.aoe > 0) {
      const pStyle = selectExplosionStyleForProjectile(bullet.texture.key);
      this.fxSystem.explode(bullet.x, bullet.y, Math.max(0.9, bd.aoe / 44), pStyle);
      synth.explodeSound(pStyle, 1.0);
      this.aoe(bullet.x, bullet.y, bd.aoe, dmg * 0.75, 110);
      this.recycle(bullet);
      return;
    }

    if (bd) {
      bd.pierce -= 1;
      if (bd.pierce <= 0) {
        this.recycle(bullet);
      }
    } else {
      this.recycle(bullet);
    }
  }

  private damageCoverBlock(blk: Phaser.Physics.Arcade.Image, amount: number) {
    if (!blk.active || !blk.getData("destructible")) return;
    const nextHp = ((blk.getData("hp") as number) ?? 45) - amount;
    blk.setData("hp", nextHp);
    blk.setTint(0xffaa00);
    this.time.delayedCall(80, () => {
      if (blk.active) blk.clearTint();
    });
    if (nextHp <= 0) {
      const pKind = blk.getData("propKind") as string;
      const bx = blk.x;
      const by = blk.y;
      blk.disableBody(true, true);
      this.fxSystem.explode(bx, by, 1.15, pKind === "hay_bales" ? "infantry" : "vehicle");
      this.lootSystem.spawnGem(bx, by, 1, false);
    }
  }

  private damageSupplyCrate(crate: Phaser.Physics.Arcade.Image, amount: number) {
    if (!crate.active || crate.getData("detonated")) return;
    const hp = ((crate.getData("hp") as number) ?? 25) - amount;
    crate.setData("hp", hp);
    crate.setTint(0xffaa00);
    this.time.delayedCall(75, () => {
      if (crate.active) crate.clearTint();
    });

    if (hp > 0) return;

    crate.setData("detonated", true);
    const spec = crate.getData("crateSpec") as DestructibleCratePlacement | undefined;
    const cx = crate.x;
    const cy = crate.y;
    const kind = spec?.kind ?? "munitions";
    crate.disableBody(true, true);

    if (kind === "munitions") {
      this.fxSystem.explode(cx, cy, 1.85, "artillery");
      synth.explodeSound("artillery", 1.5);
      this.fxSystem.comic(cx, cy - 30, pick(SCENE_COPY.munitionsCache, getLocale()), "#ff9e00");
      this.aoe(cx, cy, 165, 95 * this.dmgMul(), 250);
      this.lootSystem.spawnGem(cx - 14, cy, 6, false);
      this.lootSystem.spawnGem(cx + 14, cy, 6, false);
      this.lootSystem.spawnGem(cx, cy - 12, 6, false);
    } else if (kind === "pilsner_cache") {
      this.fxSystem.explode(cx, cy, 1.45, "firework");
      synth.explodeSound("firework", 1.2);
      this.fxSystem.comic(cx, cy - 30, pick(SCENE_COPY.pilsnerCache, getLocale()), "#ffd60a");
      this.lootSystem.spawnGem(cx, cy, 0, true);
      this.lootSystem.spawnGem(cx + 16, cy + 8, 6, false);
    } else {
      this.fxSystem.explode(cx, cy, 1.9, "ambush");
      synth.explodeSound("ambush", 1.6);
      this.fxSystem.comic(cx, cy - 30, pick(SCENE_COPY.washerCache, getLocale()), "#00f5d4");
      this.aoe(cx, cy, 175, 105 * this.dmgMul(), 280);
      this.lootSystem.spawnGem(cx - 14, cy, 7, false);
      this.lootSystem.spawnGem(cx + 14, cy, 7, false);
      this.lootSystem.triggerVacuum(3.5);
    }

    if (
      this.ghostPhase === "idle" &&
      shouldDropGhostTrident("crate", this.ghostTridentDropCd, this.fieldGhostTridents.length)
    ) {
      this.spawnGhostTrident(cx - this.player.x, cy - this.player.y);
    }

    const crateArenaDrop = shouldDropArenaPickup({
      source: "crate",
      cooldownSec: this.arenaPickupDropCd,
      activeCount: this.countActiveTacticalPickups(),
      unlockedPickups: this.unlockedPickups,
    });
    if (crateArenaDrop) {
      this.spawnArenaPickup(crateArenaDrop, cx - this.player.x, cy - this.player.y);
    } else {
      const crateJackpotDrop = shouldDropJackpotPickup({
        source: "crate",
        cooldownSec: this.jackpotDropCd,
        activeCount: this.countActiveJackpotPickups(),
        unlockedPickups: this.unlockedPickups,
      });
      if (crateJackpotDrop) {
        this.spawnArenaPickup(crateJackpotDrop, cx - this.player.x, cy - this.player.y);
      }
    }
  }

  private trySproutSunflower(x: number, y: number, deadKind: Kind, force = false): boolean {
    if (
      !force &&
      !shouldTriggerKillBloom(
        deadKind,
        this.kills,
        this.ambushT > 0,
        this.stealth,
        this.lootSystem.ranks.sunflower,
      )
    ) {
      return false;
    }
    if (
      !canPlaceKillBloom(
        x,
        y,
        this.sunflowerPatches,
        this.dynamicSunflowerCount,
        SUNFLOWER_MAX_DYNAMIC_BLOOMS,
        SUNFLOWER_MIN_BLOOM_SPACING,
        WORLD,
      )
    ) {
      return false;
    }
    // Keep Siverskyi River water channel clear of wildflowers/sunflowers
    if (this.terrainBlueprint && distToPolyline(x, y, this.terrainBlueprint.river) < 56) {
      return false;
    }

    const patchSprite = this.add.image(x, y, "sunflower_patch");
    const targetH = 82 + (this.dynamicSunflowerCount % 3) * 4;
    const targetScale = targetH / Math.max(1, patchSprite.height);
    patchSprite.setScale(targetScale * 0.14);
    patchSprite.setFlipX(this.dynamicSunflowerCount % 2 === 1);
    patchSprite.setDepth(y - 26);
    patchSprite.setData("swayPhase", (this.dynamicSunflowerCount * 1.73) % (Math.PI * 2));
    patchSprite.setData("bloomT", 0.34);
    patchSprite.setData("bloomDur", 0.34);
    patchSprite.setData("bloomTargetScale", targetScale);
    this.swayProps.push(patchSprite);

    this.sunflowerPatches.push({
      x,
      y,
      r: SUNFLOWER_COVER_RADIUS * computeSunflowerPatchRadiusMul(this.lootSystem.ranks.sunflower),
      dynamic: true,
    });
    this.dynamicSunflowerCount += 1;

    this.fxSystem.rustlingPetals(x, y, 8, 125);
    synth.bloom();
    if (this.dynamicSunflowerCount === 1) {
      this.fxSystem.comic(x, y - 34, pick(SCENE_COPY.pocketSeedsBloomed, getLocale()), "#facc15");
    }
    return true;
  }

  private tickSunflowerCover(dt: number) {
    const prev = this.inSunflowerCover;
    this.inSunflowerCover = isInsideSunflowerCover(
      this.player.x,
      this.player.y,
      this.sunflowerPatches,
    );
    if ((this.inSunflowerCover || this.inRallyAura) && this.lootSystem.ranks.sunflower > 0) {
      this.sunflowerTempoT = SUNFLOWER_LINGER_SEC;
    } else if (this.sunflowerTempoT > 0) {
      this.sunflowerTempoT = Math.max(0, this.sunflowerTempoT - dt);
    }

    if (this.inSunflowerCover && !prev) {
      this.fxSystem.rustlingPetals(this.player.x, this.player.y + 8, 6, 92);
      synth.bloom();
    } else if (this.inSunflowerCover) {
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      const moving = body.velocity.x * body.velocity.x + body.velocity.y * body.velocity.y > 400;
      if (moving || this.stealth) {
        this.petalRustleAcc += dt;
        if (this.petalRustleAcc >= 0.28) {
          this.petalRustleAcc = 0;
          this.fxSystem.rustlingPetals(this.player.x, this.player.y + 10, 3, 72);
        }
      }
    } else {
      this.petalRustleAcc = 0;
    }
  }

  private spawnSunflowerSeed(dx?: number, dy?: number) {
    let sx: number;
    let sy: number;
    if (dx !== undefined && dy !== undefined) {
      sx = clamp(this.player.x + dx, 140, WORLD - 140);
      sy = clamp(this.player.y + dy, 140, WORLD - 140);
    } else {
      const ang = Math.random() * Math.PI * 2;
      const dist = 230 + Math.random() * 290;
      sx = clamp(this.player.x + Math.cos(ang) * dist, 150, WORLD - 150);
      sy = clamp(this.player.y + Math.sin(ang) * dist, 150, WORLD - 150);
    }
    let sprite = this.seedPool.pop() ?? null;
    if (!sprite) {
      sprite = this.add.image(sx, sy, "sunflower_seed");
    } else {
      sprite.setTexture("sunflower_seed").setPosition(sx, sy).setActive(true).setVisible(true);
    }
    const baseScale = 30 / Math.max(1, sprite.height);
    sprite.setScale(baseScale).setDepth(sy - 16);
    this.fieldSeeds.push({
      id: this.seedId++,
      x: sx,
      y: sy,
      life: 28,
      bobPhase: Math.random() * Math.PI * 2,
      sprite,
    });
  }

  private tickSunflowerSeeds(dt: number) {
    const catherineActive = this.enemySystem.getCatherineState().active;
    const isCatherineMission = getMissionDef(this.missionId).objectiveKind === "catherine";
    const allowSeeds = isCatherineMission || catherineActive;
    if (allowSeeds) {
      this.seedSpawnAcc -= dt;
      if (this.seedSpawnAcc <= 0) {
        this.seedSpawnAcc = catherineActive ? 4.2 : 5.4;
        if (this.fieldSeeds.length < 6) {
          this.spawnSunflowerSeed();
        }
      }
    }

    const px = this.player.x;
    const py = this.player.y;
    for (let i = this.fieldSeeds.length - 1; i >= 0; i--) {
      const seed = this.fieldSeeds[i]!;
      seed.life -= dt;
      const dx = px - seed.x;
      const dy = py - seed.y;
      const distSq = dx * dx + dy * dy;

      if (distSq < 140 * 140 && distSq > 1) {
        const d = Math.sqrt(distSq);
        const pull = 360 * dt;
        seed.x += (dx / d) * pull;
        seed.y += (dy / d) * pull;
      }

      if (distSq < 38 * 38) {
        const res = applySunflowerSeedPickup(this.sunflowerSeeds, this.resistanceShield);
        this.sunflowerSeeds = res.seeds;
        this.resistanceShield = res.charges;
        this.lootSystem.addXp(res.xpBonus);
        synth.seedPickup();
        this.fxSystem.sparks(seed.x, seed.y, 10, [0xffd60a, 0x0057b7, 0x38bdf8], 60, 175);
        if (res.gainedCharge) {
          this.fxSystem.shockwave(px, py, 1.85, "ring_flannel");
          this.fxSystem.floater(
            px,
            py - 38,
            interpolate(pick(SCENE_COPY.resistanceShieldGain, getLocale()), {
              charges: res.charges,
              max: RESISTANCE_SHIELD_MAX_CHARGES,
            }),
            "#38bdf8",
            1.15,
          );
        } else {
          this.fxSystem.floater(
            seed.x,
            seed.y - 22,
            interpolate(pick(SCENE_COPY.sunflowerSeedGain, getLocale()), {
              seeds: res.seeds,
              need: SUNFLOWER_SEEDS_PER_SHIELD,
            }),
            "#ffd60a",
            0.95,
          );
        }
        if (seed.sprite) {
          seed.sprite.setActive(false).setVisible(false);
          this.seedPool.push(seed.sprite);
          seed.sprite = null;
        }
        this.fieldSeeds.splice(i, 1);
        this.pushStats();
        continue;
      }

      if (seed.life <= 0) {
        if (seed.sprite) {
          seed.sprite.setActive(false).setVisible(false);
          this.seedPool.push(seed.sprite);
          seed.sprite = null;
        }
        this.fieldSeeds.splice(i, 1);
        continue;
      }

      if (seed.sprite) {
        const bob = Math.sin(this.timeSurvived * 6.5 + seed.id) * 4;
        const baseScale = 30 / Math.max(1, seed.sprite.height);
        const pulse = 1 + 0.1 * Math.sin(this.timeSurvived * 8 + seed.id);
        seed.sprite.setPosition(seed.x, seed.y + bob);
        seed.sprite.setScale(baseScale * pulse);
        seed.sprite.setDepth(seed.y - 16);
        seed.sprite.setAlpha(seed.life < 4 ? 0.35 + 0.55 * Math.abs(Math.sin(seed.life * 10)) : 1);
      }
    }
  }

  private onGhostPassiveUpgraded(rank: number) {
    const profile = getGhostRankProfile(rank);
    if (rank === 1) {
      this.ghostCooldown = this.ghostCooldown > 0 ? Math.min(this.ghostCooldown, 12) : 12;
      this.ghostEmergencyCd = 0;
    } else {
      this.ghostCooldown = Math.min(this.ghostCooldown, profile.cooldownSec * 0.45);
    }
  }

  private spawnGhostTrident(dx?: number, dy?: number) {
    let sx: number;
    let sy: number;
    if (dx !== undefined || dy !== undefined) {
      sx = clamp(this.player.x + (dx ?? 0), 150, WORLD - 150);
      sy = clamp(this.player.y + (dy ?? 0), 150, WORLD - 150);
    } else {
      const ang = Math.random() * Math.PI * 2;
      const dist = 140 + Math.random() * 140;
      sx = clamp(this.player.x + Math.cos(ang) * dist, 150, WORLD - 150);
      sy = clamp(this.player.y + Math.sin(ang) * dist, 150, WORLD - 150);
    }
    let sprite = this.ghostTridentPool.pop() ?? null;
    if (!sprite) {
      sprite = this.add.image(sx, sy, "ghost_trident");
    } else {
      sprite.setTexture("ghost_trident").setPosition(sx, sy).setActive(true).setVisible(true);
    }
    const baseScale = 44 / Math.max(1, sprite.height);
    sprite.setScale(baseScale).setDepth(sy - 12);
    this.fieldGhostTridents.push({
      id: this.ghostTridentId++,
      x: sx,
      y: sy,
      life: 32,
      sprite,
    });
    this.ghostTridentDropCd = GHOST_TRIDENT_DROP_COOLDOWN_SEC;
    this.fxSystem.sparks(sx, sy, 14, [0x0057b7, 0x38bdf8, 0xffd60a, 0xffffff], 65, 190);
    this.fxSystem.floater(
      sx,
      sy - 28,
      pick(SCENE_COPY.wingedTridentFloater, getLocale()),
      "#38bdf8",
      1.1,
    );
  }

  private tickGhostTridents(dt: number) {
    if (this.ghostTridentDropCd > 0) {
      this.ghostTridentDropCd = Math.max(0, this.ghostTridentDropCd - dt);
    }
    const px = this.player.x;
    const py = this.player.y;
    for (let i = this.fieldGhostTridents.length - 1; i >= 0; i--) {
      const item = this.fieldGhostTridents[i]!;
      item.life -= dt;
      const dx = px - item.x;
      const dy = py - item.y;
      const distSq = dx * dx + dy * dy;

      if (distSq < 130 * 130 && distSq > 1) {
        const d = Math.sqrt(distSq);
        const pull = 310 * dt;
        item.x += (dx / d) * pull;
        item.y += (dy / d) * pull;
      }

      if (distSq < 44 * 44) {
        synth.ghostTridentPickup();
        const healAmt = Math.max(1, Math.round(this.maxHp * GHOST_TRIDENT_HEAL_RATIO));
        this.hp = Math.min(this.maxHp, this.hp + healAmt);
        this.fxSystem.sparks(item.x, item.y, 18, [0x0057b7, 0x38bdf8, 0xffd60a, 0xffffff], 85, 240);
        this.fxSystem.floater(
          px,
          py - 46,
          interpolate(pick(SCENE_COPY.scrambleHealFloater, getLocale()), { amt: healAmt }),
          "#ffd60a",
          1.15,
        );
        if (item.sprite) {
          item.sprite.setActive(false).setVisible(false);
          this.ghostTridentPool.push(item.sprite);
          item.sprite = null;
        }
        this.fieldGhostTridents.splice(i, 1);
        this.triggerGhostStrike("pickup");
        this.pushStats();
        continue;
      }

      if (item.life <= 0) {
        if (item.sprite) {
          item.sprite.setActive(false).setVisible(false);
          this.ghostTridentPool.push(item.sprite);
          item.sprite = null;
        }
        this.fieldGhostTridents.splice(i, 1);
        continue;
      }

      if (item.sprite) {
        const bob = Math.sin(this.timeSurvived * 6 + item.id) * 5;
        const baseScale = 44 / Math.max(1, item.sprite.height);
        const pulse = 1 + 0.1 * Math.sin(this.timeSurvived * 7.5 + item.id);
        item.sprite.setPosition(item.x, item.y + bob);
        item.sprite.setScale(baseScale * pulse);
        item.sprite.setDepth(item.y - 12);
        item.sprite.setAlpha(item.life < 5 ? 0.35 + 0.55 * Math.abs(Math.sin(item.life * 9)) : 1);
      }
    }
  }

  private countActiveTacticalPickups(): number {
    let n = 0;
    for (let i = 0; i < this.fieldArenaPickups.length; i++) {
      if (!isJackpotPickupKind(this.fieldArenaPickups[i]!.kind)) n++;
    }
    return n;
  }

  private countActiveJackpotPickups(): number {
    let n = 0;
    for (let i = 0; i < this.fieldArenaPickups.length; i++) {
      if (isJackpotPickupKind(this.fieldArenaPickups[i]!.kind)) n++;
    }
    return n;
  }

  private spawnArenaPickup(kind: ArenaPickupKind, dx?: number, dy?: number) {
    let sx: number;
    let sy: number;
    if (dx !== undefined || dy !== undefined) {
      sx = clamp(this.player.x + (dx ?? 0), 150, WORLD - 150);
      sy = clamp(this.player.y + (dy ?? 0), 150, WORLD - 150);
    } else {
      const ang = Math.random() * Math.PI * 2;
      const dist = 120 + Math.random() * 120;
      sx = clamp(this.player.x + Math.cos(ang) * dist, 150, WORLD - 150);
      sy = clamp(this.player.y + Math.sin(ang) * dist, 150, WORLD - 150);
    }
    let sprite = this.arenaPickupPool.pop() ?? null;
    if (!sprite) {
      sprite = this.add.image(sx, sy, kind);
    } else {
      sprite.setTexture(kind).setPosition(sx, sy).setActive(true).setVisible(true);
    }
    const targetH = getArenaPickupDisplayHeight(kind);
    sprite.setScale(targetH / Math.max(1, sprite.height)).setDepth(sy - 12);
    this.fieldArenaPickups.push({
      id: this.arenaPickupId++,
      kind,
      x: sx,
      y: sy,
      life: ARENA_PICKUP_LIFETIME_SEC,
      sprite,
    });
    if (isJackpotPickupKind(kind)) {
      this.jackpotDropCd = JACKPOT_PICKUP_DROP_COOLDOWN_SEC;
    } else {
      this.arenaPickupDropCd = ARENA_PICKUP_DROP_COOLDOWN_SEC;
    }

    const loc = getLocale();
    const label =
      kind === "flannel_shirt"
        ? pick(SCENE_COPY.flannelDropFloater, loc)
        : kind === "pickle_jar"
          ? pick(SCENE_COPY.pickleDropFloater, loc)
          : kind === "tractor_keys"
            ? pick(SCENE_COPY.tractorKeysDropFloater, loc)
            : kind === "elysee_hotline"
              ? pick(SCENE_COPY.elyseeHotlineDropFloater, loc)
              : kind === "piggy_bank"
                ? pick(SCENE_COPY.piggyDropFloater, loc)
                : kind === "bonk_squad"
                  ? pick(SCENE_COPY.bonkDropFloater, loc)
                  : pick(SCENE_COPY.klidDropFloater, loc);
    const color =
      kind === "flannel_shirt"
        ? "#00f5d4"
        : kind === "pickle_jar"
          ? "#2dd4bf"
          : kind === "tractor_keys" || kind === "elysee_hotline"
            ? "#38bdf8"
            : "#ffd60a";
    this.fxSystem.sparks(sx, sy, 12, [0x00f5d4, 0xffd60a, 0x38bdf8], 55, 175);
    this.fxSystem.floater(sx, sy - 26, label, color, isJackpotPickupKind(kind) ? 1.2 : 1.05);
  }

  private tickArenaPickups(dt: number) {
    if (this.arenaPickupDropCd > 0) {
      this.arenaPickupDropCd = Math.max(0, this.arenaPickupDropCd - dt);
    }
    if (this.jackpotDropCd > 0) {
      this.jackpotDropCd = Math.max(0, this.jackpotDropCd - dt);
    }
    const px = this.player.x;
    const py = this.player.y;
    for (let i = this.fieldArenaPickups.length - 1; i >= 0; i--) {
      const item = this.fieldArenaPickups[i]!;
      item.life -= dt;
      const dx = px - item.x;
      const dy = py - item.y;
      const distSq = dx * dx + dy * dy;

      if (distSq < ARENA_PICKUP_MAGNET_RADIUS * ARENA_PICKUP_MAGNET_RADIUS && distSq > 1) {
        const d = Math.sqrt(distSq);
        const pull = 300 * dt;
        item.x += (dx / d) * pull;
        item.y += (dy / d) * pull;
      }

      if (distSq < ARENA_PICKUP_COLLECT_RADIUS * ARENA_PICKUP_COLLECT_RADIUS) {
        const kind = item.kind;
        const cx = item.x;
        const cy = item.y;
        if (item.sprite) {
          item.sprite.setActive(false).setVisible(false);
          this.arenaPickupPool.push(item.sprite);
          item.sprite = null;
        }
        this.fieldArenaPickups.splice(i, 1);
        this.collectArenaPickup(kind, cx, cy);
        this.pushStats();
        continue;
      }

      if (item.life <= 0) {
        if (item.sprite) {
          item.sprite.setActive(false).setVisible(false);
          this.arenaPickupPool.push(item.sprite);
          item.sprite = null;
        }
        this.fieldArenaPickups.splice(i, 1);
        continue;
      }

      if (item.sprite) {
        const bob = Math.sin(this.timeSurvived * 6 + item.id) * 4;
        const targetH = getArenaPickupDisplayHeight(item.kind);
        const baseScale = targetH / Math.max(1, item.sprite.height);
        const pulse = 1 + 0.08 * Math.sin(this.timeSurvived * 7 + item.id);
        item.sprite.setPosition(item.x, item.y + bob);
        item.sprite.setScale(baseScale * pulse);
        item.sprite.setDepth(item.y - 12);
        item.sprite.setAlpha(item.life < 5 ? 0.35 + 0.55 * Math.abs(Math.sin(item.life * 9)) : 1);
      }
    }
  }

  private collectArenaPickup(kind: ArenaPickupKind, x: number, y: number) {
    const loc = getLocale();
    if (kind === "flannel_shirt") {
      const fx = computeFlannelShirtEffect({
        inStealth: this.stealth,
        maxBattery: this.maxBattery,
      });
      this.battery = fx.nextBattery;
      if (fx.clearStealthCooldown) this.stealthCd = 0;
      this.flannelDecoyBoosted = true;
      if (this.stealth) {
        this.stacks = fx.nextStacks;
        if (fx.triggerStealthFearPulse && this.decoy.active) {
          this.enemySystem.triggerFearWave(
            this.decoy.x,
            this.decoy.y,
            FLANNEL_STEALTH_FEAR_RADIUS,
            FLANNEL_STEALTH_FEAR_DURATION_SEC,
            FLANNEL_STEALTH_FEAR_LOOT_CHANCE,
          );
        }
      }
      synth.flannelPickup();
      this.fxSystem.sparks(x, y, 16, [0x00f5d4, 0xffd60a, 0xef4444], 70, 210);
      this.fxSystem.floater(
        this.player.x,
        this.player.y - 44,
        pick(SCENE_COPY.flannelPickupFloater, loc),
        "#00f5d4",
        1.15,
      );
      return;
    }

    if (kind === "pickle_jar") {
      this.clearHostileBulletsInRadius(x, y, PICKLE_JAR_BULLET_CLEAR_RADIUS);
      this.enemySystem.applyPickleJarEffect(
        x,
        y,
        PICKLE_JAR_HUNTER_STUN_RADIUS,
        PICKLE_JAR_HUNTER_STUN_SEC,
      );
      if (this.brineSlicks.length >= PICKLE_BRINE_MAX_ACTIVE) {
        this.brineSlicks.shift();
      }
      this.brineSlicks.push({
        x,
        y,
        radius: PICKLE_BRINE_RADIUS,
        life: PICKLE_BRINE_DURATION_SEC,
      });
      this.trySproutSunflower(x, y, "conscript", true);
      synth.pickleJarSplash();
      this.fxSystem.sparks(x, y, 18, [0x2dd4bf, 0xffd60a, 0xffffff], 85, 220);
      this.fxSystem.floater(
        this.player.x,
        this.player.y - 44,
        pick(SCENE_COPY.picklePickupFloater, loc),
        "#2dd4bf",
        1.15,
      );
      return;
    }

    if (kind === "tractor_keys") {
      this.startSummonedTractor();
      synth.tractorHorn();
      this.fxSystem.sparks(x, y, 16, [0x0284c7, 0xfacc15, 0xffffff], 75, 210);
      this.fxSystem.banner(
        this.player.x,
        this.player.y,
        pick(SCENE_COPY.tractorKeysPickupBanner, loc),
        "#38bdf8",
      );
      return;
    }

    if (kind === "elysee_hotline") {
      this.elyseeHotlineActiveT = ELYSEE_HOTLINE_DURATION_SEC;
      this.enemySystem.applyElyseeHotlinePickup();
      this.fxSystem.sparks(x, y, 16, [0x2563eb, 0xf8fafc, 0xdc2626], 75, 210);
      this.fxSystem.banner(
        this.player.x,
        this.player.y,
        pick(SCENE_COPY.elyseeHotlinePickupBanner, loc),
        "#38bdf8",
      );
      return;
    }

    if (kind === "piggy_bank") {
      this.piggyBarrageT = PIGGY_BARRAGE_DURATION_SEC;
      this.piggyShellsLeft = PIGGY_BARRAGE_SHELL_COUNT;
      this.piggyShellCd = 0.15;
      synth.piggyBankSmash();
      this.fxSystem.sparks(x, y, 22, [0xfacc15, 0x38bdf8, 0xffffff], 90, 260);
      this.fxSystem.comic(x, y - 36, pick(SCENE_COPY.piggyCrateStamp, loc), "#ffd60a");
      this.fxSystem.banner(
        this.player.x,
        this.player.y,
        pick(SCENE_COPY.piggyPickupBanner, loc),
        "#ffd60a",
      );
      return;
    }

    if (kind === "bonk_squad") {
      this.startBonkSquad();
      synth.bonkSquadHit();
      this.fxSystem.sparks(x, y, 20, [0xf59e0b, 0xffd60a, 0xffffff], 85, 240);
      this.fxSystem.banner(
        this.player.x,
        this.player.y,
        pick(SCENE_COPY.bonkPickupBanner, loc),
        "#fb923c",
      );
      return;
    }

    // Presidential "KLID A ŘÁD!" Megaphone
    this.klidMegaphoneT = KLID_MEGAPHONE_DURATION_SEC;
    this.klidWaveCd = 0.05;
    this.klidWaveStep = 0;
    synth.klidMegaphonePulse();
    this.fxSystem.sparks(x, y, 22, [0x38bdf8, 0xffd60a, 0xffffff], 90, 250);
    this.fxSystem.banner(
      this.player.x,
      this.player.y,
      pick(SCENE_COPY.klidPickupBanner, loc),
      "#38bdf8",
    );
  }

  private tickPiggyBarrage(dt: number) {
    if (this.piggyBarrageT <= 0) return;
    this.piggyBarrageT = Math.max(0, this.piggyBarrageT - dt);
    this.piggyShellCd -= dt;
    if (this.piggyShellCd <= 0 && this.piggyShellsLeft > 0) {
      this.piggyShellsLeft -= 1;
      this.piggyShellCd = PIGGY_BARRAGE_DURATION_SEC / PIGGY_BARRAGE_SHELL_COUNT;
      const target = this.enemySystem.findPiggyBarrageTarget(
        this.decoy.active,
        this.decoy.x,
        this.decoy.y,
        this.player.x,
        this.player.y,
      );
      const tx = clamp(target.x + (Math.random() - 0.5) * 90, 100, WORLD - 100);
      const ty = clamp(target.y + (Math.random() - 0.5) * 90, 100, WORLD - 100);
      this.fxSystem.explode(tx, ty, 1.85, "firework");
      synth.explodeSound("artillery", 1.2);
      this.aoe(tx, ty, PIGGY_SHELL_RADIUS, PIGGY_SHELL_DMG * this.dmgMul(), 240);
      this.lootSystem.spawnGem(tx + (Math.random() - 0.5) * 32, ty, 10, false);
    }
  }

  private startBonkSquad() {
    this.bonkSquadT = BONK_SQUAD_DURATION_SEC;
    this.bonkSquadHitCd = 0.08;
    this.bonkedBossCount = 0;
    for (let i = 0; i < BONK_SQUAD_COUNT; i++) {
      const ang = (i / BONK_SQUAD_COUNT) * Math.PI * 2;
      const sx = clamp(this.player.x + Math.cos(ang) * 95, 80, WORLD - 80);
      const sy = clamp(this.player.y + Math.sin(ang) * 95, 80, WORLD - 80);
      let entry = this.bonkSquadAgents[i];
      if (!entry) {
        const sprite = this.add.image(sx, sy, "shiba").setDepth(2600);
        entry = { x: sx, y: sy, vx: Math.cos(ang) * 380, vy: Math.sin(ang) * 380, sprite };
        this.bonkSquadAgents.push(entry);
      } else {
        entry.x = sx;
        entry.y = sy;
        entry.vx = Math.cos(ang) * 380;
        entry.vy = Math.sin(ang) * 380;
        if (entry.sprite) {
          entry.sprite.setPosition(sx, sy).setActive(true).setVisible(true);
        }
      }
      if (entry.sprite) {
        entry.sprite
          .setScale(48 / Math.max(1, entry.sprite.height))
          .setTint(0xffd60a)
          .setActive(true)
          .setVisible(true);
      }
    }
  }

  private tickBonkSquad(dt: number) {
    if (this.bonkSquadT <= 0) return;
    this.bonkSquadT = Math.max(0, this.bonkSquadT - dt);
    this.bonkSquadHitCd = Math.max(0, this.bonkSquadHitCd - dt);
    const canHit = this.bonkSquadHitCd <= 0;
    if (canHit) this.bonkSquadHitCd = 0.14;

    const loc = getLocale();
    for (let i = 0; i < this.bonkSquadAgents.length; i++) {
      const a = this.bonkSquadAgents[i]!;
      const nearest = this.enemySystem.nearest(a.x, a.y, true);
      if (nearest && nearest.active) {
        const dx = nearest.x - a.x;
        const dy = nearest.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        a.vx = (dx / d) * 440;
        a.vy = (dy / d) * 440;
      }
      a.x = clamp(a.x + a.vx * dt, 60, WORLD - 60);
      a.y = clamp(a.y + a.vy * dt, 60, WORLD - 60);

      if (canHit) {
        const res = this.enemySystem.applyBonkSquadHit(
          a.x,
          a.y,
          56,
          this.dmgMul(),
          this.bonkedBossIds,
          this.bonkedBossCount,
        );
        this.bonkedBossCount = res.bonkedBossCount;
        if (res.hit) {
          synth.bonkSquadHit();
          this.fxSystem.comic(res.hx, res.hy - 30, pick(SCENE_COPY.bonkHitFloater, loc), "#ffd60a");
          a.vx = -a.vx;
          a.vy = -a.vy;
        }
      }

      if (a.sprite) {
        if (this.bonkSquadT <= 0) {
          a.sprite.setActive(false).setVisible(false);
        } else {
          const hop = Math.abs(Math.sin(this.timeSurvived * 14 + i)) * 12;
          a.sprite
            .setPosition(a.x, a.y - hop)
            .setFlipX(a.vx < 0)
            .setDepth(a.y + 10);
        }
      }
    }
  }

  private tickKlidMegaphone(dt: number) {
    if (this.klidMegaphoneT <= 0) return;
    this.klidMegaphoneT = Math.max(0, this.klidMegaphoneT - dt);
    this.klidWaveCd -= dt;
    if (this.klidWaveCd <= 0) {
      this.klidWaveCd = KLID_WAVE_INTERVAL_SEC;
      const loc = getLocale();
      const waveText =
        this.klidWaveStep % 2 === 0
          ? pick(SCENE_COPY.klidWaveA, loc)
          : pick(SCENE_COPY.klidWaveB, loc);
      this.klidWaveStep += 1;

      this.clearHostileBulletsInRadius(this.player.x, this.player.y, KLID_WAVE_RADIUS);
      this.enemySystem.applyKlidMegaphoneWave(
        this.player.x,
        this.player.y,
        KLID_WAVE_RADIUS,
        KLID_SALUTE_STUN_SEC,
      );
      synth.klidMegaphonePulse();
      this.fxSystem.shockwave(this.player.x, this.player.y, 2.4, "ring_flannel");
      this.fxSystem.comic(
        this.player.x,
        this.player.y - 56,
        waveText,
        this.klidWaveStep % 2 === 1 ? "#38bdf8" : "#ffd60a",
      );

      for (let i = 0; i < this.flagSprites.length; i++) {
        const entry = this.flagSprites[i]!;
        if (entry.flag.liberated) continue;
        entry.flag.progress = Math.min(1, entry.flag.progress + KLID_FLAG_LIBERATION_BOOST);
        if (entry.flag.progress >= 1) {
          this.onFlagLiberated(entry.flag, entry.sprite);
        }
      }
    }
  }

  private clearHostileBulletsInRadius(x: number, y: number, radius: number): number {
    let cleared = 0;
    const r2 = radius * radius;
    for (const child of this.hostile.getChildren()) {
      const b = child as Phaser.Physics.Arcade.Sprite;
      if (!b.active) continue;
      const dx = b.x - x;
      const dy = b.y - y;
      if (dx * dx + dy * dy <= r2) {
        this.recycle(b);
        cleared++;
      }
    }
    return cleared;
  }

  private tickBrineSlicks(dt: number) {
    for (let i = this.brineSlicks.length - 1; i >= 0; i--) {
      const slick = this.brineSlicks[i]!;
      slick.life -= dt;
      if (slick.life <= 0) {
        this.brineSlicks.splice(i, 1);
      }
    }
  }

  private startSummonedTractor() {
    const target = this.enemySystem.findBestTractorTargetCluster(this.player.x, this.player.y);
    const corridor = computeTractorSweepCorridor({
      playerX: this.player.x,
      playerY: this.player.y,
      targetX: target?.x,
      targetY: target?.y,
      viewWidth: this.scale.width || 1280,
      viewHeight: this.scale.height || 720,
      worldSize: WORLD,
    });
    const st = this.summonedTractor;
    st.active = true;
    st.x = corridor.startX;
    st.y = corridor.startY;
    st.startX = corridor.startX;
    st.endX = corridor.endX;
    st.vx = corridor.vx;
    st.vy = corridor.vy;
    st.faceX = corridor.faceX;
    st.life = corridor.durationSec;
    st.tagCd = 0.12;
    st.hitCount = 0;

    if (!st.sprite) {
      st.sprite = this.add.image(st.x, st.y, "cyber_tractor");
    } else {
      st.sprite.setTexture("cyber_tractor").setPosition(st.x, st.y);
    }
    const scale = ALLIED_TRACTOR_DISPLAY_H / Math.max(1, st.sprite.height);
    st.sprite
      .setScale(scale)
      .setFlipX(st.faceX < 0)
      .setDepth(st.y + 8)
      .setActive(true)
      .setVisible(true);
  }

  private tickSummonedTractor(dt: number) {
    const st = this.summonedTractor;
    if (!st.active) return;

    st.life -= dt;
    st.x += st.vx * dt;
    st.y += st.vy * dt;
    st.tagCd -= dt;
    if (st.tagCd <= 0) {
      st.tagCd = TRACTOR_SWEEP_DOG_TAG_INTERVAL_SEC;
      this.lootSystem.spawnGem(st.x - st.faceX * 26, st.y + 18, 8, false);
      this.fxSystem.puff(st.x - st.faceX * 28, st.y + 20, "tire", 0.35, st.y - 2);
    }

    const res = this.enemySystem.applyTractorSweepHit(
      st.x,
      st.y,
      TRACTOR_SWEEP_HALF_WIDTH,
      st.hitIds,
      st.hitCount,
      this.dmgMul(),
    );
    st.hitCount = res.hitCount;
    if (res.bossTugged) {
      this.fxSystem.floater(
        st.x,
        st.y - 46,
        pick(SCENE_COPY.tractorBossTugFloater, getLocale()),
        "#38bdf8",
        1.1,
      );
    }

    if (st.sprite) {
      const rumble = Math.sin(this.timeSurvived * 34) * 1.8;
      st.sprite.setPosition(st.x, st.y + rumble).setDepth(st.y + 8);
    }

    if (st.life <= 0) {
      st.active = false;
      if (st.sprite) {
        st.sprite.setActive(false).setVisible(false);
      }
    }
  }

  private getGhostContrailSlowMul(x: number, y: number): number {
    for (let i = 0; i < this.ghostContrails.length; i++) {
      const c = this.ghostContrails[i]!;
      if (isPointInContrailCorridor(x, y, c)) {
        return GHOST_CONTRAIL_SLOW_MUL;
      }
    }
    return 1;
  }

  private triggerGhostStrike(
    source: GhostStrikeSource,
    emergencyReason?: "low_hp" | "swarm" | null,
  ): boolean {
    if (!this.alive || this.victoryPending) return false;
    // Allow pickup/emergency to override idle; avoid overlapping simultaneous flybys
    if (this.ghostPhase !== "idle") return false;

    const passiveRank = this.lootSystem.ranks.ghost;
    const effectiveRank = source === "pickup" ? Math.max(passiveRank, 1) : Math.max(1, passiveRank);
    const profile = getGhostRankProfile(effectiveRank);
    const cam = this.cameras.main;
    const viewW = cam.width / cam.zoom;
    const viewH = cam.height / cam.zoom;
    const cx = cam.scrollX + viewW * 0.5;
    const cy = cam.scrollY + viewH * 0.5;
    const span = Math.max(1160, Math.hypot(viewW, viewH) + 360);

    this.ghostPhase = "telegraph";
    this.ghostPhaseT = GHOST_TELEGRAPH_SEC;
    this.ghostSource = source;
    this.ghostStrikeRank = effectiveRank;
    this.ghostBoomDone = false;

    let targetX: number | undefined;
    let targetY: number | undefined;
    let bestBossDistSq = Infinity;
    let sumX = 0;
    let sumY = 0;
    let count = 0;
    const clearR2 = GHOST_SCREEN_CLEAR_RADIUS * GHOST_SCREEN_CLEAR_RADIUS;
    const living = this.enemySystem.living();
    for (let i = 0; i < living.length; i++) {
      const s = living[i]!;
      if (!s.active) continue;
      const dx = s.x - cx;
      const dy = s.y - cy;
      const dSq = dx * dx + dy * dy;
      if (dSq > clearR2) continue;
      const e = this.enemySystem.ed(s);
      if (isGhostProtectedBossKind(e.kind, e.missionTarget)) {
        if (dSq < bestBossDistSq) {
          bestBossDistSq = dSq;
          targetX = s.x;
          targetY = s.y;
        }
      } else {
        sumX += s.x;
        sumY += s.y;
        count += 1;
      }
    }
    if (targetX === undefined && count > 0) {
      targetX = sumX / count;
      targetY = sumY / count;
    }

    this.ghostCorridor = computeGhostFlightCorridor(cx, cy, span, this.ghostStrikeCount, {
      avoidX: this.player.x,
      avoidY: this.player.y,
      targetX,
      targetY,
      minClearance: GHOST_CORRIDOR_MIN_PLAYER_CLEARANCE,
    });
    this.ghostStrikeCount += 1;

    if (source === "passive") {
      this.ghostCooldown = profile.cooldownSec;
    } else if (source === "emergency") {
      this.ghostEmergencyCd = GHOST_EMERGENCY_COOLDOWN_SEC;
      this.ghostCooldown = Math.max(this.ghostCooldown, profile.cooldownSec * 0.5);
    }

    synth.ghostRadarLock();
    const loc = getLocale();
    const quote = getGhostFlavorQuote(this.ghostStrikeCount - 1, loc);
    const bannerPrefix =
      source === "emergency"
        ? emergencyReason === "swarm"
          ? pick(SCENE_COPY.ghostBannerSwarm, loc)
          : pick(SCENE_COPY.ghostBannerMayday, loc)
        : source === "pickup"
          ? pick(SCENE_COPY.ghostBannerPickup, loc)
          : pick(SCENE_COPY.ghostBannerStandard, loc);
    this.fxSystem.banner(this.player.x, this.player.y, `${bannerPrefix}`, "#38bdf8");
    this.fxSystem.floater(this.player.x, this.player.y - 96, quote, "#ffd60a", 0.9);
    this.pushStats();
    return true;
  }

  private clearHostileProjectilesForGhost(): number {
    let cleared = 0;
    const children = this.hostile.getChildren();
    for (let i = 0; i < children.length; i++) {
      const b = children[i] as Phaser.Physics.Arcade.Sprite;
      if (!b.active) continue;
      if (cleared < 14) {
        this.fxSystem.sparks(b.x, b.y, 4, [0x0057b7, 0x38bdf8, 0xffd60a], 45, 135);
      }
      this.recycle(b);
      cleared++;
    }
    return cleared;
  }

  private executeGhostBoardClear() {
    this.ghostBoomDone = true;
    const corridor = this.ghostCorridor;
    const profile = getGhostRankProfile(this.ghostStrikeRank);
    const cam = this.cameras.main;
    const cx = cam.scrollX + cam.width / (2 * cam.zoom);
    const cy = cam.scrollY + cam.height / (2 * cam.zoom);

    synth.ghostSonicBoom();
    this.shakeCam(110, 0.004);
    this.clearHostileProjectilesForGhost();

    // Snapshot active enemies inside screen-clear radius into scratch buffer before swap-and-pop kills
    const living = this.enemySystem.living();
    const scratch = this.ghostClearScratch;
    scratch.length = 0;
    const clearR2 = GHOST_SCREEN_CLEAR_RADIUS * GHOST_SCREEN_CLEAR_RADIUS;
    for (let i = 0; i < living.length; i++) {
      const s = living[i]!;
      if (!s.active) continue;
      const dx = s.x - cx;
      const dy = s.y - cy;
      if (dx * dx + dy * dy <= clearR2) {
        scratch.push(s);
      }
    }

    let clearedCount = 0;
    for (let i = 0; i < scratch.length; i++) {
      const s = scratch[i]!;
      if (!s.active) continue;
      const e = this.enemySystem.ed(s);
      if (isGhostProtectedBossKind(e.kind, e.missionTarget)) {
        if (
          this.enemySystem.isMissionBossSprite(e) &&
          (!this.enemySystem.isEnemyVisibleOnScreen(s) ||
            (e.entranceGraceT ?? 0) > 0 ||
            (e.phaseGateInvulnT ?? 0) > 0)
        ) {
          continue;
        }
        const bossDmg = computeGhostBossStrikeDamage(e.kind, e.max, this.ghostStrikeRank);
        this.enemySystem.damageEnemy(s, bossDmg, 0, 0, true);
        this.fxSystem.sparks(s.x, s.y, 16, [0x0057b7, 0x38bdf8, 0xffd60a, 0xffffff], 85, 240);
        this.fxSystem.floater(
          s.x,
          s.y - 44,
          interpolate(pick(SCENE_COPY.ghostBossStrike, getLocale()), { dmg: bossDmg }),
          "#ffd60a",
          1.25,
          true,
        );
      } else {
        const ex = s.x;
        const ey = s.y;
        this.enemySystem.killEnemy(s, false);
        clearedCount += 1;
        if (clearedCount <= 28) {
          this.fxSystem.sparks(ex, ey, 6, [0x0057b7, 0x38bdf8, 0xffd60a], 60, 200);
        }
        if (this.ghostSource === "pickup" && clearedCount % 3 === 0) {
          this.lootSystem.spawnGem(ex, ey, 5, false);
        }
      }
    }
    scratch.length = 0;
    this.ghostLastCleared = clearedCount;

    // Supersonic slipstream vacuums all loose XP dog tags directly toward Pavel
    this.lootSystem.triggerVacuum(3.2);

    // Grant brief post-strike safety grace
    this.iFrame = Math.max(this.iFrame, profile.safetyGraceSec);

    // Folklore Scaling: Kyiv Morale buff (+5% base + 1% per 2 foes cleared)
    const morale = computeGhostMoraleBuff(clearedCount, this.ghostStrikeRank);
    this.ghostMoraleT = morale.durationSec;
    this.ghostMoraleBonus = morale.moveSpeedBonus;
    this.ghostMoralePct = morale.pctLabel;
    this.fxSystem.comic(
      this.player.x,
      this.player.y - 54,
      interpolate(pick(SCENE_COPY.ghostMoraleSpeed, getLocale()), { pct: morale.pctLabel }),
      "#38bdf8",
    );

    // Leave glowing blue-gold contrails along the diagonal flight corridor
    if (corridor) {
      if (this.ghostContrails.length >= 2) {
        this.ghostContrails.shift();
      }
      this.ghostContrails.push({
        x1: corridor.startX,
        y1: corridor.startY,
        x2: corridor.endX,
        y2: corridor.endY,
        nx: corridor.nx,
        ny: corridor.ny,
        halfWidth: GHOST_CONTRAIL_HALF_WIDTH,
        life: GHOST_CONTRAIL_DURATION_SEC,
        maxLife: GHOST_CONTRAIL_DURATION_SEC,
        dps: profile.contrailDpsBase * this.dmgMul(),
        tickCd: 0.12,
      });
    }
    this.pushStats();
  }

  private tickGhostOfKyiv(dt: number) {
    if (this.ghostMoraleT > 0) {
      this.ghostMoraleT = Math.max(0, this.ghostMoraleT - dt);
      if (this.ghostMoraleT <= 0) {
        this.ghostMoraleBonus = 0;
        this.ghostMoralePct = 0;
      }
    }
    if (this.ghostEmergencyCd > 0) {
      this.ghostEmergencyCd = Math.max(0, this.ghostEmergencyCd - dt);
    }

    // Tick lingering supersonic contrails (slows via EnemySystem + periodic spectral burn)
    for (let i = this.ghostContrails.length - 1; i >= 0; i--) {
      const c = this.ghostContrails[i]!;
      c.life -= dt;
      if (c.life <= 0) {
        this.ghostContrails.splice(i, 1);
        continue;
      }
      c.tickCd -= dt;
      if (c.tickCd <= 0) {
        c.tickCd = GHOST_CONTRAIL_TICK_SEC;
        const tickDmg = Math.max(2, Math.round(c.dps * GHOST_CONTRAIL_TICK_SEC));
        const living = this.enemySystem.living();
        const scratch = this.ghostClearScratch;
        scratch.length = 0;
        for (let j = 0; j < living.length; j++) {
          const s = living[j]!;
          if (!s.active) continue;
          if (isPointInContrailCorridor(s.x, s.y, c)) {
            scratch.push(s);
          }
        }
        for (let j = 0; j < scratch.length; j++) {
          const s = scratch[j]!;
          if (!s.active) continue;
          this.enemySystem.damageEnemy(s, tickDmg, 0, 0, false);
          if (j < 8) {
            this.fxSystem.sparks(s.x, s.y, 2, [0x38bdf8, 0xffd60a], 30, 85);
          }
        }
        scratch.length = 0;
      }
    }

    const passiveRank = this.lootSystem.ranks.ghost;

    if (this.ghostPhase === "idle") {
      if (passiveRank > 0) {
        // Count on-screen hostiles for Last Stand emergency trigger
        const cam = this.cameras.main;
        const cx = cam.scrollX + cam.width / (2 * cam.zoom);
        const cy = cam.scrollY + cam.height / (2 * cam.zoom);
        const r2 = GHOST_SCREEN_CLEAR_RADIUS * GHOST_SCREEN_CLEAR_RADIUS;
        let onScreen = 0;
        const living = this.enemySystem.living();
        for (let i = 0; i < living.length; i++) {
          const s = living[i]!;
          if (!s.active) continue;
          const dx = s.x - cx;
          const dy = s.y - cy;
          if (dx * dx + dy * dy <= r2) onScreen++;
        }

        const emergency = shouldTriggerGhostEmergency({
          passiveRank,
          hp: this.hp,
          maxHp: this.maxHp,
          onScreenEnemies: onScreen,
          emergencyCd: this.ghostEmergencyCd,
          activeStrike: false,
        });
        if (emergency.trigger) {
          this.triggerGhostStrike("emergency", emergency.reason);
          return;
        }

        this.ghostCooldown -= dt;
        if (this.ghostCooldown <= 0) {
          this.triggerGhostStrike("passive");
        }
      }
      return;
    }

    if (this.ghostPhase === "telegraph") {
      this.ghostPhaseT -= dt;
      if (this.ghostPhaseT <= 0) {
        this.ghostPhase = "flyby";
        this.ghostPhaseT = GHOST_FLYBY_SEC;
        synth.ghostFlyby();
        const profile = getGhostRankProfile(this.ghostStrikeRank);
        for (let i = 0; i < this.ghostJetSprites.length; i++) {
          this.ghostJetSprites[i]!.setVisible(i < profile.jetCount);
        }
        this.pushStats();
      }
      return;
    }

    if (this.ghostPhase === "flyby") {
      this.ghostPhaseT -= dt;
      const p = clamp(1 - this.ghostPhaseT / GHOST_FLYBY_SEC, 0, 1);
      const corridor = this.ghostCorridor;
      if (corridor) {
        const profile = getGhostRankProfile(this.ghostStrikeRank);
        const offsets = getGhostFormationOffsets(profile.jetCount);
        const dx = corridor.endX - corridor.startX;
        const dy = corridor.endY - corridor.startY;
        const dirX = Math.cos(corridor.angle);
        const dirY = Math.sin(corridor.angle);
        const baseX = corridor.startX + dx * p;
        const baseY = corridor.startY + dy * p;

        for (let i = 0; i < this.ghostJetSprites.length; i++) {
          const jet = this.ghostJetSprites[i]!;
          if (i >= offsets.length) {
            jet.setVisible(false);
            continue;
          }
          const off = offsets[i]!;
          const jx = baseX + dirX * off.along + corridor.nx * off.perp;
          const jy = baseY + dirY * off.along + corridor.ny * off.perp;
          jet
            .setVisible(true)
            .setPosition(jx, jy)
            .setRotation(corridor.angle)
            .setScale(off.scale * 0.92)
            .setAlpha(0.92);
          if (Math.random() < 0.75) {
            this.fxSystem.sparks(
              jx - dirX * 52,
              jy - dirY * 52,
              2,
              [0x0057b7, 0x38bdf8, 0xffd60a, 0xffffff],
              40,
              140,
            );
          }
        }
      }

      // Sweep enemy projectiles continuously during supersonic pass
      this.clearHostileProjectilesForGhost();

      if (p >= 0.48 && !this.ghostBoomDone) {
        this.executeGhostBoardClear();
      }

      if (this.ghostPhaseT <= 0) {
        for (let i = 0; i < this.ghostJetSprites.length; i++) {
          this.ghostJetSprites[i]!.setVisible(false);
        }
        this.ghostPhase = "idle";
        this.ghostCorridor = null;
        this.pushStats();
      }
    }
  }

  private renderGhostOverlays() {
    const px = this.player.x;
    const py = this.player.y;

    // Pulsing blue-gold ground halo beneath Winged Trident floor pickups
    for (let i = 0; i < this.fieldGhostTridents.length; i++) {
      const item = this.fieldGhostTridents[i]!;
      const p = 0.5 + 0.5 * Math.sin(this.timeSurvived * 6.5 + item.id);
      this.shadowGfx.fillStyle(0x0057b7, 0.2 + p * 0.14);
      this.shadowGfx.fillCircle(item.x, item.y + 8, 26 + p * 5);
      this.shadowGfx.lineStyle(2, 0xffd60a, 0.65 + p * 0.3);
      this.shadowGfx.strokeCircle(item.x, item.y + 8, 22 + p * 4);
      this.shadowGfx.lineStyle(1.5, 0x38bdf8, 0.55 + p * 0.35);
      this.shadowGfx.strokeCircle(item.x, item.y + 8, 30 + p * 5);
    }

    // Lingering Ukrainian blue-and-gold contrails along flight path
    for (let i = 0; i < this.ghostContrails.length; i++) {
      const c = this.ghostContrails[i]!;
      const fade = clamp(c.life / Math.max(0.1, c.maxLife), 0, 1);
      const shimmer = 0.8 + 0.2 * Math.sin(this.timeSurvived * 12 + i * 2);
      const off = 22;

      // Wide spectral wake wash
      this.shadowGfx.lineStyle(c.halfWidth * 1.45, 0x0057b7, 0.12 * fade);
      this.shadowGfx.beginPath();
      this.shadowGfx.moveTo(c.x1, c.y1);
      this.shadowGfx.lineTo(c.x2, c.y2);
      this.shadowGfx.strokePath();

      // Twin wingtip Ukrainian blue & gold contrail ribbons
      this.shadowGfx.lineStyle(14, 0x38bdf8, 0.42 * fade * shimmer);
      this.shadowGfx.beginPath();
      this.shadowGfx.moveTo(c.x1 + c.nx * off, c.y1 + c.ny * off);
      this.shadowGfx.lineTo(c.x2 + c.nx * off, c.y2 + c.ny * off);
      this.shadowGfx.strokePath();

      this.shadowGfx.lineStyle(14, 0xffd60a, 0.4 * fade * shimmer);
      this.shadowGfx.beginPath();
      this.shadowGfx.moveTo(c.x1 - c.nx * off, c.y1 - c.ny * off);
      this.shadowGfx.lineTo(c.x2 - c.nx * off, c.y2 - c.ny * off);
      this.shadowGfx.strokePath();

      // Crisp bright white-cyan core filaments
      this.shadowGfx.lineStyle(3.5, 0xe0f2fe, 0.62 * fade);
      this.shadowGfx.beginPath();
      this.shadowGfx.moveTo(c.x1 + c.nx * off, c.y1 + c.ny * off);
      this.shadowGfx.lineTo(c.x2 + c.nx * off, c.y2 + c.ny * off);
      this.shadowGfx.strokePath();

      this.shadowGfx.lineStyle(3.5, 0xfff8dc, 0.6 * fade);
      this.shadowGfx.beginPath();
      this.shadowGfx.moveTo(c.x1 - c.nx * off, c.y1 - c.ny * off);
      this.shadowGfx.lineTo(c.x2 - c.nx * off, c.y2 - c.ny * off);
      this.shadowGfx.strokePath();
    }

    // Subtle Kyiv Morale blue-gold speed aura around Pavel while buff is active
    if (this.ghostMoraleT > 0) {
      const mPulse = 0.5 + 0.5 * Math.sin(this.timeSurvived * 14);
      this.shadowGfx.lineStyle(2.2, 0x38bdf8, 0.45 + mPulse * 0.35);
      this.shadowGfx.strokeCircle(px, py + 24, 34 + mPulse * 5);
      this.shadowGfx.lineStyle(1.6, 0xffd60a, 0.4 + mPulse * 0.3);
      this.shadowGfx.strokeCircle(px, py + 24, 41 + mPulse * 4);
    }

    // Pickle Jar teal-and-gold brine slicks
    for (let i = 0; i < this.brineSlicks.length; i++) {
      const slick = this.brineSlicks[i]!;
      const fade = clamp(slick.life / PICKLE_BRINE_DURATION_SEC, 0, 1);
      this.shadowGfx.fillStyle(0x2dd4bf, 0.16 * fade);
      this.shadowGfx.fillCircle(slick.x, slick.y, slick.radius);
      this.shadowGfx.lineStyle(2, 0xffd60a, 0.45 * fade);
      this.shadowGfx.strokeCircle(slick.x, slick.y, slick.radius * 0.88);
    }

    // Allied Tractor lane preview line (blue-and-gold, ADR-0013)
    if (this.summonedTractor.active) {
      const st = this.summonedTractor;
      this.hudOverlayGfx.lineStyle(3, 0x38bdf8, 0.5);
      this.hudOverlayGfx.beginPath();
      this.hudOverlayGfx.moveTo(st.x, st.y);
      this.hudOverlayGfx.lineTo(st.endX, st.y);
      this.hudOverlayGfx.strokePath();
    }

    // Presidential "KLID A ŘÁD!" Megaphone aura & pixel sunglasses on Pavel
    if (this.klidMegaphoneT > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(this.timeSurvived * 10);
      this.hudOverlayGfx.lineStyle(2.5, 0x38bdf8, 0.55 + pulse * 0.35);
      this.hudOverlayGfx.strokeCircle(px, py, 44 + pulse * 8);
      this.hudOverlayGfx.lineStyle(2, 0xffd60a, 0.5 + pulse * 0.3);
      this.hudOverlayGfx.strokeCircle(px, py, 54 + pulse * 10);
      // Deal-with-it pixel sunglasses
      this.hudOverlayGfx.fillStyle(0x0f172a, 0.95);
      this.hudOverlayGfx.fillRect(px - 10, py - 27, 9, 4);
      this.hudOverlayGfx.fillRect(px + 1, py - 27, 9, 4);
      this.hudOverlayGfx.fillStyle(0x38bdf8, 0.85);
      this.hudOverlayGfx.fillRect(px - 8, py - 26, 3, 2);
      this.hudOverlayGfx.fillRect(px + 3, py - 26, 3, 2);
    }

    // Stage 1 Telegraph: Diagonal AWACS corridor vector + radar lock reticles on bosses & elites
    if (this.ghostPhase === "telegraph" && this.ghostCorridor) {
      const c = this.ghostCorridor;
      const prog = clamp(1 - this.ghostPhaseT / GHOST_TELEGRAPH_SEC, 0, 1);
      const pulse = 0.55 + 0.45 * Math.sin(this.timeSurvived * 28);
      const off = 32;

      // Corridor warning bounds
      this.hudOverlayGfx.lineStyle(2.5, 0x38bdf8, 0.35 + pulse * 0.4);
      this.hudOverlayGfx.beginPath();
      this.hudOverlayGfx.moveTo(c.startX + c.nx * off, c.startY + c.ny * off);
      this.hudOverlayGfx.lineTo(c.endX + c.nx * off, c.endY + c.ny * off);
      this.hudOverlayGfx.strokePath();

      this.hudOverlayGfx.lineStyle(2.5, 0xffd60a, 0.35 + pulse * 0.4);
      this.hudOverlayGfx.beginPath();
      this.hudOverlayGfx.moveTo(c.startX - c.nx * off, c.startY - c.ny * off);
      this.hudOverlayGfx.lineTo(c.endX - c.nx * off, c.endY - c.ny * off);
      this.hudOverlayGfx.strokePath();

      // Sweeping AWACS radar chevron advancing down corridor
      const sweepX = c.startX + (c.endX - c.startX) * prog;
      const sweepY = c.startY + (c.endY - c.startY) * prog;
      const dirX = Math.cos(c.angle);
      const dirY = Math.sin(c.angle);
      this.hudOverlayGfx.lineStyle(3.5, 0xe0f2fe, 0.85);
      this.hudOverlayGfx.beginPath();
      this.hudOverlayGfx.moveTo(sweepX - dirX * 26 + c.nx * 36, sweepY - dirY * 26 + c.ny * 36);
      this.hudOverlayGfx.lineTo(sweepX + dirX * 18, sweepY + dirY * 18);
      this.hudOverlayGfx.lineTo(sweepX - dirX * 26 - c.nx * 36, sweepY - dirY * 26 - c.ny * 36);
      this.hudOverlayGfx.strokePath();

      // Golden-cyan radar lock-on reticles snapping onto bosses & high-priority elites
      const living = this.enemySystem.living();
      let lockCount = 0;
      const rot = this.timeSurvived * 6.5;
      for (let i = 0; i < living.length && lockCount < 14; i++) {
        const s = living[i]!;
        if (!s.active) continue;
        const e = this.enemySystem.ed(s);
        if (!isGhostEliteLockKind(e.kind, e.missionTarget)) continue;
        lockCount++;
        const isBoss = isGhostProtectedBossKind(e.kind, e.missionTarget);
        const r = (isBoss ? 44 : 26) * (1.35 - prog * 0.35);
        this.hudOverlayGfx.lineStyle(isBoss ? 3 : 2, isBoss ? 0xffd60a : 0x38bdf8, 0.92);
        this.hudOverlayGfx.strokeCircle(s.x, s.y, r);
        for (let k = 0; k < 4; k++) {
          const a = rot + (k * Math.PI) / 2;
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          this.hudOverlayGfx.beginPath();
          this.hudOverlayGfx.moveTo(s.x + ca * (r - 8), s.y + sa * (r - 8));
          this.hudOverlayGfx.lineTo(s.x + ca * (r + 7), s.y + sa * (r + 7));
          this.hudOverlayGfx.strokePath();
        }
      }
    }

    // Stage 2 Flyby: Luminous afterburner trails & Mach vapor cones behind spectral MiG-29s
    if (this.ghostPhase === "flyby" && this.ghostCorridor) {
      const c = this.ghostCorridor;
      const dirX = Math.cos(c.angle);
      const dirY = Math.sin(c.angle);
      for (let i = 0; i < this.ghostJetSprites.length; i++) {
        const jet = this.ghostJetSprites[i]!;
        if (!jet.visible) continue;
        const jx = jet.x;
        const jy = jet.y;
        const tailLen = 290;
        const tx = jx - dirX * tailLen;
        const ty = jy - dirY * tailLen;

        // Twin Ukrainian blue & gold supersonic ribbons trailing from wingtips
        this.hudOverlayGfx.lineStyle(12, 0x0057b7, 0.55);
        this.hudOverlayGfx.beginPath();
        this.hudOverlayGfx.moveTo(jx - dirX * 22 + c.nx * 24, jy - dirY * 22 + c.ny * 24);
        this.hudOverlayGfx.lineTo(tx + c.nx * 24, ty + c.ny * 24);
        this.hudOverlayGfx.strokePath();

        this.hudOverlayGfx.lineStyle(12, 0xffd60a, 0.55);
        this.hudOverlayGfx.beginPath();
        this.hudOverlayGfx.moveTo(jx - dirX * 22 - c.nx * 24, jy - dirY * 22 - c.ny * 24);
        this.hudOverlayGfx.lineTo(tx - c.nx * 24, ty - c.ny * 24);
        this.hudOverlayGfx.strokePath();

        // Twin bright white-cyan afterburner plumes
        this.hudOverlayGfx.lineStyle(6, 0xe0f2fe, 0.9);
        this.hudOverlayGfx.beginPath();
        this.hudOverlayGfx.moveTo(jx - dirX * 48, jy - dirY * 48);
        this.hudOverlayGfx.lineTo(jx - dirX * 155, jy - dirY * 155);
        this.hudOverlayGfx.strokePath();

        // Transonic Mach vapor cone chevron around jet wings
        this.hudOverlayGfx.lineStyle(2.5, 0xe0f2fe, 0.72);
        this.hudOverlayGfx.beginPath();
        this.hudOverlayGfx.moveTo(jx - dirX * 26 + c.nx * 46, jy - dirY * 26 + c.ny * 46);
        this.hudOverlayGfx.lineTo(jx + dirX * 32, jy + dirY * 32);
        this.hudOverlayGfx.lineTo(jx - dirX * 26 - c.nx * 46, jy - dirY * 26 - c.ny * 46);
        this.hudOverlayGfx.strokePath();
      }
    }
  }

  private tickCompanionDrone(dt: number) {
    if (!this.companionDroneSprite) return;
    const droneLv = this.weaponSystem.wlevel("drone");
    const isCatherineMission = getMissionDef(this.missionId).objectiveKind === "catherine";
    const active = isCatherineMission || droneLv > 0;
    this.companionDroneSprite.setVisible(active);
    if (!active) return;

    this.companionDroneAngle += dt * 2.85;
    const orbitR = 52;
    const ox = this.player.x + Math.cos(this.companionDroneAngle) * orbitR;
    const oy =
      this.player.y -
      12 +
      Math.sin(this.companionDroneAngle) * (orbitR * 0.72) +
      Math.sin(this.timeSurvived * 7.5) * 4;
    this.companionDroneSprite.setPosition(ox, oy);
    this.companionDroneSprite.setFlipX(Math.cos(this.companionDroneAngle) < 0);
    this.companionDroneSprite.setDepth(oy + 22);

    this.companionDroneFireCd -= dt * this.rateMul();
    if (this.companionDroneFireCd <= 0) {
      const target = this.enemySystem.nearest(ox, oy, true);
      if (target && Phaser.Math.Distance.Between(ox, oy, target.x, target.y) <= 460) {
        const ang = Math.atan2(target.y - oy, target.x - ox);
        const dmg = (11 + Math.max(1, droneLv) * 3.5) * this.dmgMul();
        const bolt = this.shoot(ox, oy, ang, 640, dmg, 1, false, "bullet", 0.85, 0, true);
        if (bolt) {
          bolt.setTint(0x38bdf8);
        }
        this.fxSystem.sparks(ox, oy, 3, [0x38bdf8, 0xffd60a], 45, 110);
        this.companionDroneFireCd = Math.max(0.32, 0.82 - Math.max(1, droneLv) * 0.09);
      } else {
        this.companionDroneFireCd = 0.22;
      }
    }
  }

  private onFlagLiberated(flag: RallyFlagState, sprite?: Phaser.GameObjects.Image) {
    if (sprite) {
      sprite.setTexture(this.flagWaveFrame === 0 ? "flag_ua_0" : "flag_ua_1");
      const baseScale = 108 / Math.max(1, sprite.height);
      sprite.setScale(baseScale * 1.24);
      sprite.setData("bloomT", 0.32);
      sprite.setData("bloomDur", 0.32);
      sprite.setData("bloomTargetScale", baseScale);
    }

    // Recount liberated strongholds immediately
    let libCount = 0;
    for (let i = 0; i < this.rallyFlags.length; i++) {
      if (this.rallyFlags[i]!.liberated) libCount++;
    }
    this.liberatedFlagCount = libCount;

    // Liberation payoff: heal + battery refill + keg + tags + 3 Living Sunflowers + Flannel Fear shockwave
    this.hp = Math.min(this.maxHp, this.hp + 18);
    this.battery = Math.min(this.maxBattery, this.battery + this.maxBattery * 0.45);
    this.lootSystem.spawnGem(flag.x + 22, flag.y + 12, 0, true);
    this.lootSystem.spawnGem(flag.x - 24, flag.y + 14, 7, false);
    this.lootSystem.spawnGem(flag.x + 14, flag.y - 16, 7, false);
    this.lootSystem.spawnGem(flag.x - 12, flag.y + 24, 7, false);

    for (let k = 0; k < 3; k++) {
      const ang = k * ((Math.PI * 2) / 3) + 0.4;
      this.trySproutSunflower(
        flag.x + Math.cos(ang) * 78,
        flag.y + Math.sin(ang) * 68,
        "boss",
        true,
      );
    }

    this.fxSystem.explode(flag.x, flag.y - 24, 1.55, "firework");
    this.fxSystem.shockwave(flag.x, flag.y, 2.9, "ring_flannel");
    this.fxSystem.rustlingPetals(flag.x, flag.y, 12, 150);
    this.fxSystem.sparks(flag.x, flag.y - 28, 16, [0x0057b7, 0xffd60a, 0xffffff], 110, 260);
    this.enemySystem.triggerFearWave(flag.x, flag.y, 260, 2.8, 0.45);
    const flagArenaDrop = shouldDropArenaPickup({
      source: "flag",
      cooldownSec: this.arenaPickupDropCd,
      activeCount: this.countActiveTacticalPickups(),
      unlockedPickups: this.unlockedPickups,
    });
    if (flagArenaDrop) {
      this.spawnArenaPickup(flagArenaDrop, flag.x - this.player.x, flag.y - this.player.y + 38);
    } else {
      const flagJackpotDrop = shouldDropJackpotPickup({
        source: "flag",
        cooldownSec: this.jackpotDropCd,
        activeCount: this.countActiveJackpotPickups(),
        unlockedPickups: this.unlockedPickups,
      });
      if (flagJackpotDrop) {
        this.spawnArenaPickup(flagJackpotDrop, flag.x - this.player.x, flag.y - this.player.y + 38);
      }
    }
    synth.fanfare();
    this.shakeCam(210, 0.013);
    const flagLoc = getLocale();
    this.fxSystem.comic(
      flag.x,
      flag.y - 58,
      pick(SCENE_COPY.sectorLiberatedFloater, flagLoc),
      "#ffd60a",
    );
    this.fxSystem.banner(
      this.player.x,
      this.player.y,
      interpolate(pick(SCENE_COPY.strongholdLiberatedBanner, flagLoc), {
        name: flag.name,
        count: libCount,
        total: this.rallyFlags.length,
      }),
      "#ffd60a",
    );
  }

  private tickRallyFlags(dt: number) {
    this.flagWaveTimer += dt;
    if (this.flagWaveTimer >= 0.24) {
      this.flagWaveTimer = 0;
      this.flagWaveFrame = this.flagWaveFrame === 0 ? 1 : 0;
      for (let i = 0; i < this.flagSprites.length; i++) {
        const entry = this.flagSprites[i]!;
        const tex = entry.flag.liberated
          ? this.flagWaveFrame === 0
            ? "flag_ua_0"
            : "flag_ua_1"
          : this.flagWaveFrame === 0
            ? "flag_enemy_0"
            : "flag_enemy_1";
        if (entry.sprite.texture.key !== tex) {
          entry.sprite.setTexture(tex);
        }
      }
    }

    let inLib = false;
    let libCount = 0;
    let capName: string | null = null;
    let capPct = 0;
    const ambush = this.ambushT > 0;

    for (let i = 0; i < this.flagSprites.length; i++) {
      const entry = this.flagSprites[i]!;
      const flag = entry.flag;
      const bloomT = (entry.sprite.getData("bloomT") as number) || 0;
      if (bloomT > 0) {
        const nextT = Math.max(0, bloomT - dt);
        const dur = (entry.sprite.getData("bloomDur") as number) || 0.32;
        const target = (entry.sprite.getData("bloomTargetScale") as number) || entry.sprite.scaleX;
        const p = 1 - nextT / dur;
        entry.sprite.setScale(target * (nextT <= 0 ? 1 : 1.24 - 0.24 * p));
        entry.sprite.setData("bloomT", nextT);
      }

      const res = stepRallyFlagCapture(
        flag,
        this.player.x,
        this.player.y,
        dt,
        ambush,
        computeSunflowerCaptureRateMul(this.lootSystem.ranks.sunflower),
      );
      if (res.justLiberated) {
        this.onFlagLiberated(flag, entry.sprite);
      }
      if (flag.liberated) {
        libCount++;
        if (res.inside) inLib = true;
      } else if (res.inside) {
        capName = flag.name;
        capPct = Math.round(flag.progress * 100);
      }
    }

    this.inRallyAura = inLib;
    this.liberatedFlagCount = libCount;
    this.capturingFlagName = capName;
    this.capturingFlagPct = capPct;

    if (inLib) {
      this.rallySparkAcc += dt;
      if (this.rallySparkAcc >= 0.36) {
        this.rallySparkAcc = 0;
        this.fxSystem.sparks(this.player.x, this.player.y + 8, 2, [0x0057b7, 0xffd60a], 45, 95);
      }
    } else {
      this.rallySparkAcc = 0;
    }
  }

  private tickTerrainAmbience(dt: number) {
    // 1. Gentle wind sway on trees, wildflowers, and golden sunflower patches in camera view
    // plus crisp Kill-Bloom sprout pop-in interpolation (zero heap allocations)
    const cam = this.cameras.main;
    const minX = cam.scrollX - 140;
    const maxX = cam.scrollX + cam.width / cam.zoom + 140;
    const minY = cam.scrollY - 140;
    const maxY = cam.scrollY + cam.height / cam.zoom + 140;
    const t = this.timeSurvived;

    for (let i = 0; i < this.swayProps.length; i++) {
      const s = this.swayProps[i]!;
      const bloomT = (s.getData("bloomT") as number) || 0;
      if (bloomT > 0) {
        const nextT = Math.max(0, bloomT - dt);
        const dur = (s.getData("bloomDur") as number) || 0.34;
        const target = (s.getData("bloomTargetScale") as number) || s.scaleX;
        const progress = 1 - nextT / dur;
        // Snappy 12% overshoot settle as sunflower shoots burst out of the steppe
        const ease =
          progress < 0.72 ? (progress / 0.72) * 1.12 : 1.12 - ((progress - 0.72) / 0.28) * 0.12;
        s.setScale(target * (nextT <= 0 ? 1 : 0.14 + 0.86 * ease));
        s.setData("bloomT", nextT);
      }

      if (s.x < minX || s.x > maxX || s.y < minY || s.y > maxY) continue;
      const phase = (s.getData("swayPhase") as number) || 0;
      s.setRotation(Math.sin(t * 2.2 + phase) * 0.035);
    }

    // 2. Check for named tactical sector transitions & announce biome discovery
    this.zoneCheckAcc += dt;
    if (this.zoneCheckAcc >= 0.45) {
      this.zoneCheckAcc = 0;
      const zone = resolveActiveZone(this.player.x, this.player.y, this.terrainBlueprint.zones);
      if (zone && zone.id !== this.currentZoneId) {
        this.currentZoneId = zone.id;
        this.fxSystem.banner(
          this.player.x,
          this.player.y,
          `>> ${zone.name} - ${zone.subtitle}`,
          zone.color,
        );
      }
    }
  }

  dress(sprite: Phaser.Physics.Arcade.Sprite, key: string, height: number, hit: number) {
    sprite.setTexture(key);
    const frame = sprite.frame;
    const fw = Math.max(1, frame?.width ?? height);
    const fh = Math.max(1, frame?.height ?? height);
    sprite.setScale(height / fh);
    const body = sprite.body as Phaser.Physics.Arcade.Body;
    const rw = fw * hit;
    const rh = fh * hit;
    body.setSize(rw, rh);
    body.setOffset((fw - rw) / 2, fh * (0.62 - hit * 0.3));
  }

  private dressImage(sprite: Phaser.GameObjects.Sprite, key: string, height: number) {
    sprite.setTexture(key);
    const fh = Math.max(1, sprite.frame?.height ?? height);
    sprite.setScale(height / fh);
  }

  private readMove(dt: number) {
    const down = (code: string, key?: Phaser.Input.Keyboard.Key) =>
      this.held.has(code) || this.injected.has(code) || !!key?.isDown;
    let kx = 0;
    let ky = 0;
    if (down("KeyA", this.cursors.A) || down("ArrowLeft", this.cursors.LEFT)) kx -= 1;
    if (down("KeyD", this.cursors.D) || down("ArrowRight", this.cursors.RIGHT)) kx += 1;
    if (down("KeyW", this.cursors.W) || down("ArrowUp", this.cursors.UP)) ky -= 1;
    if (down("KeyS", this.cursors.S) || down("ArrowDown", this.cursors.DOWN)) ky += 1;
    const klen = Math.hypot(kx, ky);
    if (klen > 0) {
      kx /= klen;
      ky /= klen;
    }
    const jlen = Math.hypot(this.joy.x, this.joy.y);
    const usingJoy = jlen > 0.14;
    let mx = usingJoy ? this.joy.x : kx;
    let my = usingJoy ? this.joy.y : ky;
    const mlen = Math.hypot(mx, my);
    if (mlen > 1) {
      mx /= mlen;
      my /= mlen;
    }
    const brainAdj = applyBrainRotMovementVector(mx, my, this.brainRotT);
    mx = brainAdj.mx;
    my = brainAdj.my;
    if (mlen > 0.05) {
      this.faceX = mx < 0 ? -1 : 1;
      this.dashX = mx;
      this.dashY = my;
    }

    const space = down("Space", this.cursors.SPACE);
    if (this.spaceQueued || (space && !this.spaceWas)) {
      this.spaceQueued = false;
      this.toggleStealth();
    }
    this.spaceWas = space;

    const speed =
      196 *
      (this.stealth ? 1.38 : 1) *
      (this.beerRage > 0 ? 1.32 : 1) *
      (this.ghostMoraleT > 0 ? 1 + this.ghostMoraleBonus : 1) *
      computeSunflowerDiplomacyBonus(this.sunflowerTempoT > 0, this.lootSystem.ranks.sunflower)
        .moveSpeedMul *
      computeSandalsMoveSpeedMul(this.lootSystem.ranks.sandals) *
      this.enemySystem.getHistorianPlayerSlowMul() *
      (1 + Math.min(0.32, this.combo * 0.0038));

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (this.dashT > 0) {
      this.dashT -= dt;
      this.dashTick -= dt;
      body.setVelocity(this.dashX * 580, this.dashY * 580);
      if (this.dashTick <= 0) {
        this.dashTick = 0.085;
        const motoLv = Math.max(1, this.weaponSystem.wlevel("moto"));
        const ramDmg = (34 + motoLv * 12) * this.dmgMul();
        this.aoe(this.player.x, this.player.y, 74, ramDmg, 110);
        this.fxSystem.puff(this.player.x, this.player.y + 20, "tire", 0.35, 28);
        this.weaponSystem.spawnFlamePatch(
          this.player.x,
          this.player.y + 14,
          44 + motoLv * 4,
          (22 + motoLv * 7) * this.dmgMul(),
          2.1,
          0.95 + motoLv * 0.06,
        );
      }
      if (this.dashT <= 0) body.setVelocity(0, 0);
    } else {
      const vPull = this.enemySystem.getVladimirPlayerPull();
      body.setVelocity(mx * speed + vPull.vx, my * speed + vPull.vy);
    }
    if (this.sandalsPopCd > 0) this.sandalsPopCd = Math.max(0, this.sandalsPopCd - dt);
    const sandalsRank = this.lootSystem.ranks.sandals;
    if (sandalsRank > 0 && this.alive) {
      const moved = Math.hypot(
        this.player.x - this.sandalsLastX,
        this.player.y - this.sandalsLastY,
      );
      if (moved > 0 && moved < 250) {
        this.sandalsWalkAcc += moved;
        if (this.sandalsWalkAcc >= SANDALS_CHARGE_DIST_PX) {
          this.sandalsWalkAcc -= SANDALS_CHARGE_DIST_PX;
          const profile = getSandalsProfile(sandalsRank);
          this.weaponSystem.triggerStaticShock(profile.targets, profile.damage * this.dmgMul());
          if (this.sandalsPopCd <= 0 && Math.random() < 0.28) {
            this.sandalsPopCd = 5.5;
            this.fxSystem.comic(
              this.player.x,
              this.player.y - 52,
              "DO TATER V SANDÁLECH!",
              "#38bdf8",
            );
          }
        }
      }
    }
    this.sandalsLastX = this.player.x;
    this.sandalsLastY = this.player.y;
    if (this.iFrame > 0) {
      this.iFrame = Math.max(0, this.iFrame - dt);
      this.player.setAlpha(Math.sin(this.timeSurvived * 30) > 0 ? 1 : 0.55);
    } else {
      this.player.setAlpha(1);
    }
  }

  private onHeroBrenFire(
    aimAngle: number,
    isAmbush: boolean,
    isCovert = false,
  ): { muzzleX: number; muzzleY: number } {
    this.aimAngle = aimAngle;
    this.weaponRecoilT = isCovert ? 0.09 : 0.11;
    this.muzzleFlashT = isCovert ? 0.065 : 0.085;
    if (isCovert) this.covertAimHoldT = 0.32;
    this.muzzleFrame = this.muzzleFrame === 0 ? 1 : 0;

    const baseScale = HERO_DISPLAY_H / Math.max(1, this.player.frame.height);
    const rig = computeWeaponRigTransform({
      playerX: this.player.x,
      playerY: this.player.y,
      aimAngle: this.aimAngle,
      recoilT: this.weaponRecoilT,
      stealth: this.stealth,
      bodyBobPx: this.lastBodyBobPx,
      baseScale,
    });

    if (this.heroGun) {
      this.heroGun.setPosition(rig.gunX, rig.gunY);
      this.heroGun.setRotation(rig.rotation);
      this.heroGun.setFlipY(rig.flipY);
    }

    if (this.heroMuzzle) {
      const mKey = `pavel-muzzle_${this.muzzleFrame}`;
      if (this.textures.exists(mKey)) this.heroMuzzle.setTexture(mKey);
      if (isCovert) this.heroMuzzle.setTint(0x5ce1e6);
      else this.heroMuzzle.clearTint();
      this.heroMuzzle
        .setPosition(rig.muzzleX, rig.muzzleY)
        .setRotation(this.aimAngle)
        .setScale(baseScale * (isCovert ? 0.58 : isAmbush ? 1.32 : 1.02))
        .setAlpha(isCovert ? 0.72 : 1)
        .setDepth(this.player.y + 8)
        .setVisible(true);
    }

    if (!isCovert) {
      this.fxSystem.ejectShellCasing(rig.ejectX, rig.ejectY, rig.ejectVx, rig.ejectVy);
    }
    return { muzzleX: rig.muzzleX, muzzleY: rig.muzzleY };
  }

  private spawnHeroAfterimage(tint: number, startAlpha: number, lifeSec: number) {
    if (this.afterimages.length === 0) return;
    const slot = this.afterimages[this.afterimageCursor]!;
    this.afterimageCursor = (this.afterimageCursor + 1) % this.afterimages.length;
    const g = slot.sprite;
    g.setTexture(this.player.texture.key);
    g.setPosition(this.player.x, this.player.y);
    g.setScale(this.player.scaleX, this.player.scaleY);
    g.setFlipX(this.player.flipX);
    g.setRotation(this.player.rotation);
    g.setTint(tint);
    g.setBlendMode(Phaser.BlendModes.ADD);
    g.setAlpha(startAlpha);
    g.setDepth(Math.max(4, this.player.y - 3));
    g.setActive(true).setVisible(true);
    slot.life = lifeSec;
    slot.maxLife = lifeSec;
  }

  private tickPlayerLook(dt: number) {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const speed = Math.hypot(body.velocity.x, body.velocity.y);

    if (this.weaponRecoilT > 0) this.weaponRecoilT = Math.max(0, this.weaponRecoilT - dt);
    if (this.muzzleFlashT > 0) this.muzzleFlashT = Math.max(0, this.muzzleFlashT - dt);
    if (this.covertAimHoldT > 0) this.covertAimHoldT = Math.max(0, this.covertAimHoldT - dt);

    // Advance distance-synced stride phase so legs match ground travel
    if (speed > 14 && this.dashT <= 0) {
      this.stridePhase = (this.stridePhase + computeStrideDelta(speed, dt)) % 1;
    } else if (speed <= 14) {
      this.stridePhase = 0;
      this.lastStrideStep = -1;
    }

    // Track nearest threat smoothly when loud; briefly hold aimed angle after covert shots, otherwise low-ready in stealth
    let targetAim = this.faceX < 0 ? Math.PI : 0;
    let hasAimTarget = false;
    if (!this.stealth && this.dashT <= 0) {
      const nearest = this.enemySystem?.nearest(this.player.x, this.player.y, false);
      if (nearest) {
        targetAim = Math.atan2(nearest.y - this.player.y, nearest.x - this.player.x);
        hasAimTarget = true;
      } else if (speed > 14) {
        targetAim = Math.atan2(body.velocity.y, body.velocity.x);
      }
    } else if (this.stealth && this.covertAimHoldT > 0) {
      targetAim = this.aimAngle;
      hasAimTarget = true;
    } else {
      // Tactical low-ready angle in stealth so Pavel's iconic red-and-black flannel chest stays prominently visible
      targetAim = this.faceX < 0 ? Math.PI - 0.34 : 0.34;
    }
    this.aimAngle = stepAngleTowards(this.aimAngle, targetAim, dt * 16);

    const aimCos = Math.cos(this.aimAngle);
    const visualFaceX =
      !this.stealth && this.dashT <= 0 && hasAimTarget && Math.abs(aimCos) > 0.12
        ? aimCos < 0
          ? -1
          : 1
        : this.faceX;

    const anim = resolveHeroAnimation({
      stealth: this.stealth,
      speed,
      dashT: this.dashT,
      fireRecoilT: this.weaponRecoilT,
      stridePhase: this.stridePhase,
      timeSurvived: this.timeSurvived,
      faceX: visualFaceX,
    });
    this.lastHeroMode = anim.mode;
    this.lastBodyBobPx = anim.bodyBobPx;

    const fallbackKey = this.stealth ? "pavel-stealth_0" : "pavel-loud_0";
    const key = this.textures.exists(anim.textureKey) ? anim.textureKey : fallbackKey;
    if (this.player.texture.key !== key) {
      const prevW = this.player.frame.width;
      const prevH = this.player.frame.height;
      this.player.setTexture(key);
      if (this.player.frame.width !== prevW || this.player.frame.height !== prevH) {
        this.dress(this.player, key, HERO_DISPLAY_H, 0.32);
      }
    }

    // Kick up crisp boot dust puffs on stride foot-strike frames (0 & 2)
    if (
      anim.mode === "run" &&
      (anim.frameIdx === 0 || anim.frameIdx === 2) &&
      this.lastStrideStep !== anim.frameIdx
    ) {
      this.lastStrideStep = anim.frameIdx;
      this.fxSystem.footstepDust(this.player.x, this.player.y, visualFaceX, this.stealth);
    }

    // Crisp 140ms scale pop on stance swap + athletic stride squash/stretch without changing hitbox
    const arrival = computeParachuteArrivalState(this.parachuteDropT, this.parachuteDropDur);
    const baseScale = HERO_DISPLAY_H / Math.max(1, this.player.frame.height);
    const popMul = this.swapPopT > 0 ? 1 + (this.swapPopT / 0.14) * 0.16 : 1;
    this.player.setScale(baseScale * anim.scaleXMul * popMul, baseScale * anim.scaleYMul * popMul);

    if (arrival.active) {
      this.player.setOrigin(0.5, 0.5 + arrival.liftPx / Math.max(1, HERO_DISPLAY_H));
    } else if (this.player.originY !== 0.5) {
      this.player.setOrigin(0.5, 0.5);
    }

    this.player.setFlipX(visualFaceX < 0);
    this.player.setRotation(anim.bodyLeanRad + (arrival.swayDeg * Math.PI) / 180);
    this.player.setDepth(this.player.y + (arrival.active ? 80 : 0));

    // Update detached articulated CZ Bren 2 rifle & barrel-tip muzzle flash
    const gunKey = this.stealth ? "pavel-gun-stealth" : "pavel-gun-loud";
    if (this.heroGun.texture.key !== gunKey && this.textures.exists(gunKey)) {
      this.heroGun.setTexture(gunKey);
    }
    const rig = computeWeaponRigTransform({
      playerX: this.player.x,
      playerY: this.player.y,
      aimAngle: this.aimAngle,
      recoilT: this.weaponRecoilT,
      stealth: this.stealth,
      bodyBobPx: anim.bodyBobPx,
      baseScale,
    });
    this.heroGun
      .setPosition(rig.gunX, rig.gunY - arrival.liftPx)
      .setRotation(rig.rotation)
      .setFlipY(rig.flipY)
      .setScale(baseScale * 1.05 * popMul)
      .setAlpha(this.player.alpha)
      .setDepth(this.player.y + (arrival.active ? 84 : 4))
      .setVisible(this.alive);

    if (this.muzzleFlashT > 0 && !this.stealth && this.alive) {
      const mScale = baseScale * (1.15 + (this.muzzleFlashT / 0.085) * 0.42);
      this.heroMuzzle
        .setPosition(rig.muzzleX, rig.muzzleY - arrival.liftPx)
        .setRotation(this.aimAngle)
        .setScale(mScale)
        .setAlpha(Math.min(1, this.muzzleFlashT / 0.04))
        .setDepth(this.player.y + (arrival.active ? 88 : 8))
        .setVisible(true);
    } else if (this.heroMuzzle.visible) {
      this.heroMuzzle.setVisible(false);
    }

    // Zero tint chaos: keep helmet camo and red flannel + cyan neon outline pristine
    if (this.hitFlashT > 0) {
      this.player.setTint(0xff5a5f);
      this.heroGun.setTint(0xff5a5f);
    } else {
      this.player.clearTint();
      this.heroGun.clearTint();
    }

    // Stealth sprint & Moto Dash glowing afterimage ghosts (zero GC)
    const shouldTrail = (this.stealth && speed > 45) || this.dashT > 0;
    if (shouldTrail) {
      this.afterimageAcc += dt;
      const interval = this.dashT > 0 ? 0.04 : 0.068;
      if (this.afterimageAcc >= interval) {
        this.afterimageAcc = 0;
        const tint = this.dashT > 0 ? 0xffd60a : this.stacks >= 4 ? 0x38bdf8 : 0x00f5d4;
        this.spawnHeroAfterimage(tint, this.dashT > 0 ? 0.56 : 0.44, this.dashT > 0 ? 0.22 : 0.26);
      }
    } else {
      this.afterimageAcc = 0;
    }

    for (let i = 0; i < this.afterimages.length; i++) {
      const slot = this.afterimages[i]!;
      if (slot.life <= 0) continue;
      slot.life -= dt;
      if (slot.life <= 0) {
        slot.life = 0;
        slot.sprite.setActive(false).setVisible(false);
      } else {
        const p = slot.life / slot.maxLife;
        slot.sprite.setAlpha(p * 0.48);
      }
    }

    // Rising Flannel Stealth energy motes that intensify with Article 5 stacks
    if (this.stealth) {
      this.stealthMoteAcc += dt;
      const moteRate = Math.max(0.06, 0.17 - this.stacks * 0.015);
      if (this.stealthMoteAcc >= moteRate) {
        this.stealthMoteAcc = 0;
        this.fxSystem.stealthAuraMote(this.player.x, this.player.y, this.stacks);
      }
    } else {
      this.stealthMoteAcc = 0;
    }
  }

  private renderBattlefieldOverlays() {
    this.shadowGfx.clear();
    this.hudOverlayGfx.clear();

    // Animated river ripples & Rasputitsa mud bog rings
    renderAnimatedTerrainOverlays(
      this.waterGfx,
      this.terrainBlueprint,
      this.timeSurvived,
      this.cameras.main,
    );

    const px = this.player.x;
    const py = this.player.y;
    const footY = py + 31;

    // Player shadow & rich layered stance / stealth / ambush ground aura
    if (this.stealth) {
      const pulse = 0.5 + 0.5 * Math.sin(this.timeSurvived * 9);
      const hot = this.stacks >= 4;
      const outerRx = 33 + pulse * 3;
      const outerRy = 13 + pulse * 1.4;

      // Soft luminous stealth field fill
      this.shadowGfx.fillStyle(0x00f5d4, 0.14 + pulse * 0.09);
      this.shadowGfx.fillEllipse(px, footY, outerRx * 2.1, outerRy * 2.1);

      // Rotating 8-segment tactical stealth perimeter ticks
      const rot = this.timeSurvived * 2.4;
      this.shadowGfx.lineStyle(2.5, hot ? 0xffd60a : 0x00f5d4, 0.9);
      for (let seg = 0; seg < 8; seg++) {
        const a0 = rot + (seg / 8) * Math.PI * 2;
        const a1 = a0 + 0.44;
        this.shadowGfx.beginPath();
        this.shadowGfx.moveTo(px + Math.cos(a0) * outerRx, footY + Math.sin(a0) * outerRy);
        this.shadowGfx.lineTo(px + Math.cos(a1) * outerRx, footY + Math.sin(a1) * outerRy);
        this.shadowGfx.strokePath();
      }

      // Crisp inner cyan energy ring
      this.shadowGfx.lineStyle(1.8, 0xa8fff4, 0.8);
      this.shadowGfx.strokeEllipse(px, footY, 46, 18);

      // Hot Article 5 overcharge outer golden pulse ring
      if (hot) {
        this.shadowGfx.lineStyle(2, 0xffd60a, 0.45 + pulse * 0.35);
        this.shadowGfx.strokeEllipse(px, footY, 74 + pulse * 6, 30 + pulse * 2);
      }

      // Tactical dashed cyan tether line to active washing machine decoy
      if (this.decoy.active) {
        const dx = this.decoy.x - px;
        const dy = this.decoy.y - py;
        const dist = Math.hypot(dx, dy);
        if (dist > 36 && dist < 540) {
          const steps = Math.min(14, Math.max(4, Math.floor(dist / 26)));
          this.shadowGfx.lineStyle(2, 0x00f5d4, 0.38);
          for (let i = 0; i < steps; i += 2) {
            const t0 = i / steps;
            const t1 = Math.min(1, (i + 1) / steps);
            this.shadowGfx.beginPath();
            this.shadowGfx.moveTo(px + dx * t0, py + 14 + dy * t0);
            this.shadowGfx.lineTo(px + dx * t1, py + 14 + dy * t1);
            this.shadowGfx.strokePath();
          }
        }
      }
    } else if (this.ambushT > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(this.timeSurvived * 16);
      this.shadowGfx.fillStyle(0xffd60a, 0.14 + pulse * 0.08);
      this.shadowGfx.fillEllipse(px, footY, 64 + pulse * 6, 26);
      this.shadowGfx.lineStyle(2.8, 0xffd60a, 0.88);
      this.shadowGfx.strokeEllipse(px, footY, 58 + pulse * 4, 23);
      this.shadowGfx.lineStyle(1.5, 0xff2e42, 0.72);
      this.shadowGfx.strokeEllipse(px, footY, 48, 19);
    } else if (this.beerRage > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(this.timeSurvived * 14);
      this.shadowGfx.fillStyle(0xff9e00, 0.16 + pulse * 0.1);
      this.shadowGfx.fillEllipse(px, footY, 58 + pulse * 6, 24);
      this.shadowGfx.lineStyle(3, 0xffd60a, 0.85);
      this.shadowGfx.strokeEllipse(px, footY, 54, 22);
    }
    if (this.inSunflowerCover) {
      const pulse = 0.5 + 0.5 * Math.sin(this.timeSurvived * 6.5);
      this.shadowGfx.fillStyle(0xfacc15, 0.1 + pulse * 0.06);
      this.shadowGfx.fillEllipse(px, footY, 64 + pulse * 4, 26 + pulse * 2);
      this.shadowGfx.lineStyle(2, 0xfacc15, 0.72 + pulse * 0.2);
      this.shadowGfx.strokeEllipse(px, footY, 62, 24);
      this.shadowGfx.lineStyle(1.4, 0x4ade80, 0.55);
      this.shadowGfx.strokeEllipse(px, footY, 70, 28);
    }
    if (this.iFrame > 0) {
      this.shadowGfx.lineStyle(2.5, 0xffffff, 0.55 + 0.35 * Math.sin(this.timeSurvived * 28));
      this.shadowGfx.strokeEllipse(px, footY, 52, 20);
    }
    if (this.resistanceShield > 0) {
      const shieldPulse = 0.5 + 0.5 * Math.sin(this.timeSurvived * 7.5);
      const rOuter = 38 + shieldPulse * 3;
      this.hudOverlayGfx.fillStyle(0x0057b7, 0.1 + shieldPulse * 0.06);
      this.hudOverlayGfx.fillCircle(px, py - 4, rOuter);
      this.hudOverlayGfx.lineStyle(2.4, 0x38bdf8, 0.75 + shieldPulse * 0.2);
      this.hudOverlayGfx.strokeCircle(px, py - 4, rOuter);
      const shieldAng = this.timeSurvived * 2.6;
      const orbCount = this.resistanceShield >= 2 ? 4 : 2;
      for (let i = 0; i < orbCount; i++) {
        const a = shieldAng + (i / orbCount) * Math.PI * 2;
        this.hudOverlayGfx.fillStyle(i % 2 === 0 ? 0xffd60a : 0x38bdf8, 0.95);
        this.hudOverlayGfx.fillCircle(
          px + Math.cos(a) * rOuter,
          py - 4 + Math.sin(a) * rOuter,
          3.6,
        );
      }
      if (this.resistanceShield >= 2) {
        this.hudOverlayGfx.lineStyle(1.8, 0xffd60a, 0.65 + shieldPulse * 0.25);
        this.hudOverlayGfx.strokeCircle(px, py - 4, rOuter + 5);
      }
    }
    for (let i = 0; i < this.fieldSeeds.length; i++) {
      const seed = this.fieldSeeds[i]!;
      const p = 0.5 + 0.5 * Math.sin(this.timeSurvived * 7 + seed.id);
      this.shadowGfx.fillStyle(0xffd60a, 0.14 + p * 0.12);
      this.shadowGfx.fillCircle(seed.x, seed.y + 4, 18 + p * 4);
      this.shadowGfx.lineStyle(1.5, 0x38bdf8, 0.55 + p * 0.35);
      this.shadowGfx.strokeCircle(seed.x, seed.y + 4, 15 + p * 3);
    }
    const arrival = computeParachuteArrivalState(this.parachuteDropT, this.parachuteDropDur);
    if (this.parachuteSprite) {
      if (arrival.active) {
        const swayRad = (arrival.swayDeg * Math.PI) / 180;
        const canopyX = px + Math.sin(swayRad) * 18;
        const canopyY = py - arrival.liftPx - 78;
        this.parachuteSprite
          .setPosition(canopyX, canopyY)
          .setRotation(swayRad)
          .setScale(0.95)
          .setAlpha(1)
          .setVisible(true);
        this.hudOverlayGfx.lineStyle(1.5, 0xf8fafc, 0.9);
        for (const ox of [-44, -22, 0, 22, 44]) {
          this.hudOverlayGfx.beginPath();
          this.hudOverlayGfx.moveTo(px, py - arrival.liftPx - 14);
          this.hudOverlayGfx.lineTo(canopyX + ox, canopyY - 8);
          this.hudOverlayGfx.strokePath();
        }
      } else if (this.parachuteDetachT > 0) {
        const detachProg = 1 - this.parachuteDetachT / 0.72;
        this.parachuteSprite
          .setPosition(px - detachProg * 110, py - 78 - detachProg * 68)
          .setRotation(-detachProg * 0.35)
          .setScale(0.95 - detachProg * 0.25)
          .setAlpha(Math.max(0, 1 - detachProg))
          .setVisible(true);
      } else if (this.parachuteSprite.visible) {
        this.parachuteSprite.setVisible(false);
      }
    }
    this.shadowGfx.fillStyle(0x090c07, arrival.active ? 0.34 : 0.44);
    this.shadowGfx.fillEllipse(px, footY, 44 * arrival.shadowScale, 16 * arrival.shadowScale);

    // Overhead world-space Flannel Stealth Stack Counter + Battery Micro-Bar (zero GC)
    if (this.stealth) {
      const mul = 1 + this.stacks * AMBUSH_STACK_DMG_BONUS;
      const label = `FLANNEL x${mul.toFixed(2)}`;
      const isHot = this.stacks >= 4;
      this.stealthHudText.setVisible(true);
      this.stealthHudText.setPosition(px, py - 58);
      if (this.stealthHudText.text !== label) this.stealthHudText.setText(label);
      this.stealthHudText.setColor(isHot ? "#ffd60a" : "#00f5d4");

      // Segmented Article 5 stack pips directly below label
      const maxPips = Math.min(ARTICLE5_MAX_STACKS, Math.max(4, Math.floor(this.maxBattery / 0.5)));
      const pipW = 6;
      const pipGap = 2;
      const totalPipW = maxPips * pipW + (maxPips - 1) * pipGap;
      const pipStartX = px - totalPipW / 2;
      const pipY = py - 55;
      for (let i = 0; i < maxPips; i++) {
        const lit = i < this.stacks;
        this.hudOverlayGfx.fillStyle(0x081012, 0.9);
        this.hudOverlayGfx.fillRect(pipStartX + i * (pipW + pipGap) - 1, pipY - 1, pipW + 2, 6);
        this.hudOverlayGfx.fillStyle(lit ? (i >= 4 ? 0xffd60a : 0x00f5d4) : 0x1d3538, 1);
        this.hudOverlayGfx.fillRect(pipStartX + i * (pipW + pipGap), pipY, pipW, 4);
      }

      // Live draining stealth battery bar underneath pips
      const barW = Math.max(54, totalPipW);
      const barX = px - barW / 2;
      const barY = py - 47;
      const batRatio = Math.max(0, Math.min(1, this.battery / Math.max(0.1, this.maxBattery)));
      this.hudOverlayGfx.fillStyle(0x071012, 0.92);
      this.hudOverlayGfx.fillRect(barX - 1, barY - 1, barW + 2, 6);
      this.hudOverlayGfx.fillStyle(batRatio < 0.25 ? 0xff4d4d : 0x00f5d4, 1);
      this.hudOverlayGfx.fillRect(barX, barY, Math.round(barW * batRatio), 4);
    } else if (this.stealthCd > 0) {
      const label = `REARM ${this.stealthCd.toFixed(1)}s`;
      this.stealthHudText.setVisible(true);
      this.stealthHudText.setPosition(px, py - 54);
      if (this.stealthHudText.text !== label) this.stealthHudText.setText(label);
      this.stealthHudText.setColor("#ffb703");

      const barW = 46;
      const barX = px - barW / 2;
      const barY = py - 51;
      const ratio = 1 - Math.max(0, Math.min(1, this.stealthCd / STEALTH_COOLDOWN_SEC));
      this.hudOverlayGfx.fillStyle(0x0b0f0a, 0.88);
      this.hudOverlayGfx.fillRect(barX - 1, barY - 1, barW + 2, 5);
      this.hudOverlayGfx.fillStyle(0xffb703, 0.95);
      this.hudOverlayGfx.fillRect(barX, barY, Math.round(barW * ratio), 3);
    } else if (this.stealthHudText.visible) {
      this.stealthHudText.setVisible(false);
    }

    // Decoy shadow
    if (this.decoy.active) {
      this.shadowGfx.fillEllipse(this.decoy.x, this.decoy.y + 28, 46, 18);
    }

    // Incoming 155mm Artillery Shell target danger rings on ground
    for (const sh of this.weaponSystem.shells) {
      const progress = 1 - Math.max(0, sh.life) / 0.42;
      this.shadowGfx.lineStyle(2.5, 0xff3333, 0.65);
      this.shadowGfx.strokeCircle(sh.x, sh.y, sh.r * 0.55);
      this.shadowGfx.fillStyle(0xff9e00, 0.18 + progress * 0.22);
      this.shadowGfx.fillCircle(sh.x, sh.y, sh.r * 0.55 * progress);
    }

    // Enemy unit ground shadows, boss danger telegraphs & armored vehicle health bars
    this.enemySystem.renderOverlays(this.shadowGfx, this.hudOverlayGfx);

    // Ukrainian Rally Flag perimeters, capture arcs, and edge-of-screen tactical compass chevron (zero GC)
    const cam = this.cameras.main;
    const minX = cam.scrollX - 180;
    const maxX = cam.scrollX + cam.width / cam.zoom + 180;
    const minY = cam.scrollY - 180;
    const maxY = cam.scrollY + cam.height / cam.zoom + 180;
    const pulse = 0.5 + 0.5 * Math.sin(this.timeSurvived * 5.2);

    let nearestOccupied: RallyFlagState | null = null;
    let nearestDistSq = Infinity;

    for (let i = 0; i < this.rallyFlags.length; i++) {
      const f = this.rallyFlags[i]!;
      if (!f.liberated) {
        const dx = f.x - px;
        const dy = f.y - py;
        const dSq = dx * dx + dy * dy;
        if (dSq < nearestDistSq) {
          nearestDistSq = dSq;
          nearestOccupied = f;
        }
      }

      if (
        f.x + f.radius < minX ||
        f.x - f.radius > maxX ||
        f.y + f.radius < minY ||
        f.y - f.radius > maxY
      ) {
        continue;
      }

      if (f.liberated) {
        const standingInside =
          (px - f.x) * (px - f.x) + (py - f.y) * (py - f.y) <= f.radius * f.radius;
        this.shadowGfx.fillStyle(0x0057b7, standingInside ? 0.1 + pulse * 0.05 : 0.05);
        this.shadowGfx.fillCircle(f.x, f.y, f.radius);
        // Segmented tactical UA outer ring + continuous golden inner border
        const segRot = this.timeSurvived * 0.65;
        this.shadowGfx.lineStyle(
          standingInside ? 2.8 : 1.8,
          0x38bdf8,
          standingInside ? 0.85 : 0.45,
        );
        for (let seg = 0; seg < 12; seg++) {
          const a0 = segRot + (seg / 12) * Math.PI * 2;
          this.shadowGfx.beginPath();
          this.shadowGfx.arc(f.x, f.y, f.radius, a0, a0 + 0.32, false);
          this.shadowGfx.strokePath();
        }
        this.shadowGfx.lineStyle(1.6, 0xffd60a, standingInside ? 0.85 : 0.36);
        this.shadowGfx.strokeCircle(f.x, f.y, f.radius - 6);
        if (standingInside) {
          this.shadowGfx.lineStyle(2.5, 0xffd60a, 0.9);
          for (let k = 0; k < 4; k++) {
            const ang = (k * Math.PI) / 2;
            const cx = f.x + Math.cos(ang) * f.radius;
            const cy = f.y + Math.sin(ang) * f.radius;
            this.shadowGfx.fillStyle(0xffd60a, 0.95);
            this.shadowGfx.fillRect(cx - 3, cy - 3, 6, 6);
          }
        }
      } else {
        this.shadowGfx.fillStyle(0xef4444, 0.055 + pulse * 0.035);
        this.shadowGfx.fillCircle(f.x, f.y, f.radius);
        // Segmented rotating capture zone ring (12 dashed tactical arcs)
        const rot = -this.timeSurvived * 0.8;
        this.shadowGfx.lineStyle(2.2, 0xffb703, 0.52 + pulse * 0.28);
        for (let seg = 0; seg < 12; seg++) {
          const a0 = rot + (seg / 12) * Math.PI * 2;
          this.shadowGfx.beginPath();
          this.shadowGfx.arc(f.x, f.y, f.radius, a0, a0 + 0.3, false);
          this.shadowGfx.strokePath();
        }
        this.shadowGfx.lineStyle(1.2, 0xef4444, 0.38);
        this.shadowGfx.strokeCircle(f.x, f.y, f.radius - 10);

        if (f.progress > 0) {
          const endAng = -Math.PI / 2 + f.progress * Math.PI * 2;
          this.shadowGfx.lineStyle(5, 0x0057b7, 0.94);
          this.shadowGfx.beginPath();
          this.shadowGfx.arc(f.x, f.y, f.radius - 4, -Math.PI / 2, endAng, false);
          this.shadowGfx.strokePath();

          this.shadowGfx.lineStyle(2.5, 0xffd60a, 0.98);
          this.shadowGfx.beginPath();
          this.shadowGfx.arc(f.x, f.y, f.radius - 8, -Math.PI / 2, endAng, false);
          this.shadowGfx.strokePath();

          // Micro capture progress bar above flagpole
          const barW = 58;
          const bx = Math.round(f.x - barW / 2);
          const by = Math.round(f.y - 106);
          this.hudOverlayGfx.fillStyle(0x091014, 0.94);
          this.hudOverlayGfx.fillRect(bx - 2, by - 2, barW + 4, 9);
          this.hudOverlayGfx.lineStyle(1, 0x38bdf8, 0.8);
          this.hudOverlayGfx.strokeRect(bx - 1, by - 1, barW + 2, 7);
          this.hudOverlayGfx.fillStyle(0x0057b7, 1);
          this.hudOverlayGfx.fillRect(bx, by, Math.round(barW * f.progress), 3);
          this.hudOverlayGfx.fillStyle(0xffd60a, 1);
          this.hudOverlayGfx.fillRect(bx, by + 3, Math.round(barW * f.progress), 2);
        }
      }
    }

    // Off-screen directional Ukrainian Rally Compass pointing to nearest occupied sector flagpole
    let showCompassLabel = false;
    let compassScreenX = 0;
    let compassScreenY = 0;
    if (nearestOccupied) {
      const viewLeft = cam.scrollX;
      const viewTop = cam.scrollY;
      const viewW = cam.width / cam.zoom;
      const viewH = cam.height / cam.zoom;
      const offScreen =
        nearestDistSq > nearestOccupied.radius * nearestOccupied.radius &&
        (nearestOccupied.x < viewLeft - 10 ||
          nearestOccupied.x > viewLeft + viewW + 10 ||
          nearestOccupied.y < viewTop + 36 ||
          nearestOccupied.y > viewTop + viewH + 10);

      if (offScreen) {
        const midX = viewLeft + viewW * 0.5;
        const midY = viewTop + viewH * 0.54;
        const ang = Math.atan2(nearestOccupied.y - midY, nearestOccupied.x - midX);
        const cos = Math.cos(ang);
        const sin = Math.sin(ang);
        const halfW = viewW * 0.5 - 48;
        const halfH = viewH * 0.44 - 48;
        const tX = Math.abs(cos) > 0.001 ? halfW / Math.abs(cos) : 99999;
        const tY = Math.abs(sin) > 0.001 ? halfH / Math.abs(sin) : 99999;
        const edgeDist = Math.min(tX, tY);
        const cx = midX + cos * edgeDist;
        const cy = Math.max(viewTop + 56, Math.min(viewTop + viewH - 76, midY + sin * edgeDist));
        compassScreenX = cx;
        compassScreenY = cy;

        // Pulsing occupied-outpost reticle + directional arrowhead + Russian tricolor badge
        const tipX = cx + cos * 24;
        const tipY = cy + sin * 24;
        const leftX = cx + cos * 11 + Math.cos(ang + Math.PI / 2) * 8;
        const leftY = cy + sin * 11 + Math.sin(ang + Math.PI / 2) * 8;
        const rightX = cx + cos * 11 + Math.cos(ang - Math.PI / 2) * 8;
        const rightY = cy + sin * 11 + Math.sin(ang - Math.PI / 2) * 8;

        this.hudOverlayGfx.lineStyle(2, 0xef4444, 0.4 + pulse * 0.45);
        this.hudOverlayGfx.strokeCircle(cx, cy, 18 + pulse * 3);
        this.hudOverlayGfx.fillStyle(0x16090b, 0.94);
        this.hudOverlayGfx.fillCircle(cx, cy, 15);
        this.hudOverlayGfx.lineStyle(2.2, 0xffb703, 0.95);
        this.hudOverlayGfx.strokeCircle(cx, cy, 15);

        // Directional external pointer chevron
        this.hudOverlayGfx.fillStyle(0xffb703, 0.98);
        this.hudOverlayGfx.fillTriangle(tipX, tipY, leftX, leftY, rightX, rightY);

        // Crisp Russian tricolor badge inside circle (unliberated target)
        this.hudOverlayGfx.fillStyle(0xf1f5f9, 1);
        this.hudOverlayGfx.fillRect(cx - 7, cy - 5, 14, 3);
        this.hudOverlayGfx.fillStyle(0x1d4ed8, 1);
        this.hudOverlayGfx.fillRect(cx - 7, cy - 2, 14, 3);
        this.hudOverlayGfx.fillStyle(0xdc2626, 1);
        this.hudOverlayGfx.fillRect(cx - 7, cy + 1, 14, 4);

        const distMeters = Math.max(50, Math.round(Math.sqrt(nearestDistSq) / 10) * 10);
        const label = `FLAG ${distMeters}m`;
        if (this.lastCompassLabel !== label) {
          this.lastCompassLabel = label;
          this.compassLabelText.setText(label);
        }
        this.compassLabelText.setPosition(cx, cy + 19).setVisible(true);
        showCompassLabel = true;
      }
    }
    if (!showCompassLabel && this.compassLabelText.visible) {
      this.compassLabelText.setVisible(false);
    }

    // Off-screen directional Mission Target pointer (Enemy General / S-400 / Prigozhin)
    let showTargetLabel = false;
    const targetSprite = this.enemySystem.getPrimaryTargetSprite();
    if (targetSprite?.active) {
      const viewLeft = cam.scrollX;
      const viewTop = cam.scrollY;
      const viewW = cam.width / cam.zoom;
      const viewH = cam.height / cam.zoom;
      const offScreen =
        targetSprite.x < viewLeft - 12 ||
        targetSprite.x > viewLeft + viewW + 12 ||
        targetSprite.y < viewTop + 36 ||
        targetSprite.y > viewTop + viewH + 12;

      if (offScreen) {
        const midX = viewLeft + viewW * 0.5;
        const midY = viewTop + viewH * 0.54;
        const ang = Math.atan2(targetSprite.y - midY, targetSprite.x - midX);
        const cos = Math.cos(ang);
        const sin = Math.sin(ang);
        const halfW = viewW * 0.5 - 50;
        const halfH = viewH * 0.44 - 50;
        const tX = Math.abs(cos) > 0.001 ? halfW / Math.abs(cos) : 99999;
        const tY = Math.abs(sin) > 0.001 ? halfH / Math.abs(sin) : 99999;
        const edgeDist = Math.min(tX, tY);
        let txPos = midX + cos * edgeDist;
        let tyPos = Math.max(viewTop + 58, Math.min(viewTop + viewH - 78, midY + sin * edgeDist));

        if (showCompassLabel) {
          const sep = separateEdgeIndicator(
            txPos,
            tyPos,
            compassScreenX,
            compassScreenY,
            viewLeft + 44,
            viewLeft + viewW - 44,
            viewTop + 58,
            viewTop + viewH - 78,
            66,
          );
          txPos = sep.x;
          tyPos = sep.y;
        }

        const ptrAng = Math.atan2(targetSprite.y - tyPos, targetSprite.x - txPos);
        const pCos = Math.cos(ptrAng);
        const pSin = Math.sin(ptrAng);
        const tipX = txPos + pCos * 24;
        const tipY = tyPos + pSin * 24;
        const leftX = txPos + pCos * 11 + Math.cos(ptrAng + Math.PI / 2) * 8;
        const leftY = tyPos + pSin * 11 + Math.sin(ptrAng + Math.PI / 2) * 8;
        const rightX = txPos + pCos * 11 + Math.cos(ptrAng - Math.PI / 2) * 8;
        const rightY = tyPos + pSin * 11 + Math.sin(ptrAng - Math.PI / 2) * 8;

        this.hudOverlayGfx.lineStyle(2, 0xff3b3b, 0.45 + pulse * 0.45);
        this.hudOverlayGfx.strokeCircle(txPos, tyPos, 18 + pulse * 3);
        this.hudOverlayGfx.fillStyle(0x1f0808, 0.94);
        this.hudOverlayGfx.fillCircle(txPos, tyPos, 15);
        this.hudOverlayGfx.lineStyle(2.2, 0xfacc15, 0.95);
        this.hudOverlayGfx.strokeCircle(txPos, tyPos, 15);

        this.hudOverlayGfx.fillStyle(0xff3b3b, 0.98);
        this.hudOverlayGfx.fillTriangle(tipX, tipY, leftX, leftY, rightX, rightY);
        this.hudOverlayGfx.fillStyle(0xfacc15, 1);
        this.hudOverlayGfx.fillCircle(txPos, tyPos, 5);

        const targetDistM = Math.max(
          20,
          Math.round(Math.hypot(targetSprite.x - px, targetSprite.y - py) / 10) * 10,
        );
        const td = this.enemySystem.ed(targetSprite);
        const tk = td.kind;
        const prefix =
          tk === "general"
            ? "GEN"
            : tk === "prigozhin"
              ? "BOSS"
              : tk === "mech"
                ? "MECH"
                : tk === "volokov"
                  ? "VOLOKOV"
                  : tk === "babayaga"
                    ? "YAGA"
                    : tk === "catherine"
                      ? "CARS-BOT"
                      : tk === "kadyrov"
                        ? td.kadyrovHologramActive && !td.kadyrovHologramRevealed
                          ? "ROSNĚFŤ"
                          : "DON"
                        : tk === "balloon_tank"
                          ? td.balloonTankSurrendering
                            ? "WHITE FLAG"
                            : "TSAR-TANK"
                          : tk === "historian_vlad"
                            ? "VLAD #8"
                            : tk === "vladimir"
                              ? "VLADIMÍR"
                              : "S400";
        const label = `${prefix} ${targetDistM}m`;
        if (this.lastTargetLabel !== label) {
          this.lastTargetLabel = label;
          this.targetLabelText.setText(label);
        }
        this.targetLabelText.setPosition(txPos, tyPos + 19).setVisible(true);
        showTargetLabel = true;
      }
    }
    if (!showTargetLabel && this.targetLabelText.visible) {
      this.targetLabelText.setVisible(false);
    }

    this.renderGhostOverlays();
  }

  toggleStealth() {
    if (this.stealth) this.exitStealth();
    else this.enterStealth();
  }

  private enterStealth() {
    if (!canEnterStealth(this.battery, this.stealthCd, this.dashT)) {
      if (this.stealthCd > 0 && this.rearmNoticeCd <= 0) {
        this.rearmNoticeCd = 0.45;
        this.fxSystem.floater(
          this.player.x,
          this.player.y - 30,
          pick(SCENE_COPY.rearmingFloater, getLocale()),
          "#ffb703",
          0.9,
        );
      }
      return;
    }
    this.stealth = true;
    this.stacks = this.flannelDecoyBoosted ? ARTICLE5_MAX_STACKS : 0;
    this.overAcc = 0;
    this.swapPopT = 0.14;
    const golden =
      this.lootSystem.level >= 6 || this.weaponSystem.weapons.some((w) => w.level >= 3);
    this.decoy.enableBody(true, this.player.x, this.player.y, true, true);
    this.dress(this.decoy, golden ? "toilet" : "washer", 56, 0.42);
    this.decoy.setActive(true).setVisible(true);
    const body = this.decoy.body as Phaser.Physics.Arcade.Body;
    body.setImmovable(true);
    body.setVelocity(0, 0);
    this.decoy.setDepth(this.decoy.y - 6);
    this.beacon.setVisible(true).setPosition(this.decoy.x, this.decoy.y);
    synth.stealth();
    this.fxSystem.flannelSwapBurst(this.player.x, this.player.y, true);
    if (this.inSunflowerCover) {
      this.fxSystem.rustlingPetals(this.player.x, this.player.y, 10, 130);
    }
    this.fxSystem.banner(
      this.player.x,
      this.player.y,
      this.inSunflowerCover
        ? pick(SCENE_COPY.stealthSunflower, getLocale())
        : pick(SCENE_COPY.stealthEngaged, getLocale()),
      this.inSunflowerCover ? "#facc15" : "#00f5d4",
    );
    this.pushStats();
  }

  private exitStealthFromBossPuncture(bossX: number, bossY: number) {
    if (!this.stealth) return;
    const ang = Math.atan2(this.player.y - bossY, this.player.x - bossX);
    this.player.setPosition(
      clamp(this.player.x + Math.cos(ang) * 72, 60, WORLD - 60),
      clamp(this.player.y + Math.sin(ang) * 72, 60, WORLD - 60),
    );
    this.iFrame = Math.max(this.iFrame, 0.45);
    this.exitStealth();
  }

  private exitStealth() {
    if (!this.stealth) return;
    this.stealth = false;
    this.stealthCd = STEALTH_COOLDOWN_SEC;
    this.swapPopT = 0.14;
    // Brief safety grace so ambushing out of a tight mob never slaps Pavel on frame 1
    this.iFrame = Math.max(this.iFrame, POST_AMBUSH_GRACE_SEC);
    const stacks = this.stacks;
    this.ambushStacks = stacks;
    this.ambushT = AMBUSH_DURATION_SEC;
    const x = this.decoy.active ? this.decoy.x : this.player.x;
    const y = this.decoy.active ? this.decoy.y : this.player.y;
    this.decoy.disableBody(true, true);
    this.beacon.setVisible(false);
    const baseMul = 1 + stacks * AMBUSH_STACK_DMG_BONUS;
    const area = 1 + stacks * 0.22;
    const veraDecoyMul =
      computeVeraDecoyRadiusMul(this.lootSystem.ranks.vera) *
      (this.flannelDecoyBoosted ? FLANNEL_BOOST_DECOY_RADIUS_MUL : 1);
    this.flannelDecoyBoosted = false;

    // Decoy Lure Jackpot: reward packing invaders tightly around the washing machine!
    const baitedCount = this.enemySystem.countNear(x, y, 185 * area * veraDecoyMul);
    const lureBonus = computeAmbushLureBonus(baitedCount);
    const mul = baseMul * lureBonus.damageMul;
    if (lureBonus.jackpot) {
      this.battery = Math.min(this.maxBattery, this.battery + lureBonus.batteryRefund);
      this.combo += lureBonus.comboBonus;
      this.comboTimer = COMBO_DECAY_SEC;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      this.fxSystem.comic(
        x,
        y - 48,
        interpolate(pick(SCENE_COPY.lureJackpotFloater, getLocale()), { count: baitedCount }),
        "#00f5d4",
      );
    }

    // Dramatic camera zoom punch and shockwave
    this.cameras.main.zoomTo(1.18, 90, "Quad.easeOut", true, (_cam, progress) => {
      if (progress === 1 && this.cameras?.main) {
        this.cameras.main.zoomTo(this.scale.height < 460 ? 0.92 : 1.08, 200, "Quad.easeIn");
      }
    });

    this.fxSystem.flannelSwapBurst(this.player.x, this.player.y, false);
    this.fxSystem.explode(x, y, 1.85 + Math.min(0.8, stacks * 0.14), "ambush");
    this.aoe(x, y, 140 * area * veraDecoyMul, 72 * mul, 290);
    // Disperse General Volokov's cigarette smoke clouds & stagger him if caught in drift/pounce windup!
    this.enemySystem.onArticle5Ambush(x, y, 140 * area * veraDecoyMul);

    // Flannel Fear Terror Wave: survivors on the outer ring of the washing machine blast
    // rout in wide-eyed panic, drop contraband tags, lower riot shields, and bowl into enemy lines!
    const fearProfile = computeFlannelFearProfile(
      stacks,
      this.lootSystem.ranks.lumberjack,
      baitedCount,
    );
    const routedNow = this.enemySystem.triggerFearWave(
      x,
      y,
      fearProfile.radius,
      fearProfile.durationSec,
      fearProfile.lootDropChance,
    );
    if (routedNow >= 3 && !lureBonus.jackpot) {
      this.fxSystem.comic(
        x,
        y - 46,
        interpolate(pick(SCENE_COPY.flannelFearFloater, getLocale()), { count: routedNow }),
        "#ffd60a",
      );
    }

    // Article 5 Ambush Surge inside any occupied stronghold raises liberation by +55%!
    for (let i = 0; i < this.flagSprites.length; i++) {
      const entry = this.flagSprites[i]!;
      if (applyAmbushToRallyFlag(entry.flag, x, y)) {
        this.onFlagLiberated(entry.flag, entry.sprite);
      }
    }

    if (this.lootSystem.ranks.lumberjack > 0) {
      this.aoe(
        this.player.x,
        this.player.y,
        130 + this.lootSystem.ranks.lumberjack * 24,
        24 * this.lootSystem.ranks.lumberjack * mul,
        340,
      );
      this.fxSystem.shockwave(this.player.x, this.player.y, 2.5, "ring_flannel");
    }
    if (this.lootSystem.ranks.ghost > 0 && this.ghostCooldown > 0) {
      this.ghostCooldown = Math.max(0, this.ghostCooldown - GHOST_AMBUSH_COOLDOWN_TRIM_SEC);
      this.fxSystem.floater(
        this.player.x,
        this.player.y - 72,
        pick(SCENE_COPY.ghostSortieTrim, getLocale()),
        "#38bdf8",
        0.92,
      );
    }
    this.weaponSystem.resetTimers();
    if (this.weaponSystem.has("artillery")) this.weaponSystem.barrage(x, y, area, mul);
    if (this.weaponSystem.has("drone")) this.weaponSystem.swarm(x, y, mul);
    if (this.weaponSystem.has("mlrs")) this.weaponSystem.blanket(x, y, area, mul);
    if (this.weaponSystem.has("knife")) this.weaponSystem.ambushKnives(x, y, mul);
    if (this.weaponSystem.has("spy")) this.weaponSystem.ambushSpy(x, y);
    if (this.weaponSystem.has("flagpole")) this.weaponSystem.ambushFlagpole(x, y, mul);
    if (this.weaponSystem.has("cz75")) this.weaponSystem.ambushCz75(x, y, mul);
    if (this.weaponSystem.has("viktor")) this.weaponSystem.ambushViktor(x, y, area, mul);
    if (this.weaponSystem.has("lasereyes")) this.weaponSystem.ambushLaserEyes(mul);
    if (this.weaponSystem.has("vortex")) this.weaponSystem.ambushVortex(x, y, area, mul);
    if (this.weaponSystem.has("kegs")) this.weaponSystem.ambushKegs();
    if (this.weaponSystem.has("moto")) {
      this.dashT = 1.35;
      this.dashTick = 0;
      if (Math.hypot(this.dashX, this.dashY) < 0.1) {
        this.dashX = this.faceX;
        this.dashY = 0;
      }
      synth.moto();
    }
    if (this.shakeOn) this.cameras.main.shake(300, 0.016 + stacks * 0.003);
    synth.ambush();
    this.fxSystem.banner(
      this.player.x,
      this.player.y,
      lureBonus.jackpot
        ? interpolate(pick(SCENE_COPY.ambushJackpotMul, getLocale()), {
            mul: mul.toFixed(1),
            count: baitedCount,
          })
        : interpolate(pick(SCENE_COPY.ambushMul, getLocale()), { mul: mul.toFixed(1) }),
      "#ffd60a",
    );
    this.tickRallyFlags(0);
    this.pushStats();
  }

  private tickStealth(dt: number) {
    if (this.swapPopT > 0) this.swapPopT = Math.max(0, this.swapPopT - dt);
    if (this.hitFlashT > 0) this.hitFlashT = Math.max(0, this.hitFlashT - dt);
    if (this.rearmNoticeCd > 0) this.rearmNoticeCd = Math.max(0, this.rearmNoticeCd - dt);

    const coverMul = computeSunflowerCoverMultipliers(this.inSunflowerCover);

    if (this.stealth) {
      this.battery -= dt * coverMul.drainMul;
      this.overAcc += dt * coverMul.stackRateMul;
      while (this.overAcc >= 0.5) {
        this.overAcc -= 0.5;
        this.stacks = Math.min(ARTICLE5_MAX_STACKS, this.stacks + 1);
      }
      this.beacon.setPosition(this.decoy.x, this.decoy.y);
      this.beacon.setScale(1 + Math.sin(this.timeSurvived * 8) * 0.12);
      this.beacon.setAlpha(0.55 + Math.sin(this.timeSurvived * 10) * 0.25);
      if (this.battery <= 0) {
        this.battery = 0;
        this.exitStealth();
      }
    } else {
      if (this.stealthCd > 0) this.stealthCd = Math.max(0, this.stealthCd - dt);
      this.battery = Math.min(
        this.maxBattery,
        this.battery + this.recharge * coverMul.rechargeMul * dt,
      );
      if (this.ambushT > 0) this.ambushT -= dt;
    }
  }

  dmgMul() {
    const base = computeDamageMultipliers(
      this.ambushT > 0,
      this.ambushStacks,
      this.combo,
      this.beerRage,
    ).dmgMul;
    return (
      base *
      computeRallyBuffMultipliers(this.inRallyAura, this.liberatedFlagCount).dmgMul *
      computeSunflowerDiplomacyBonus(this.sunflowerTempoT > 0, this.lootSystem.ranks.sunflower)
        .dmgMul *
      this.lootSystem.getVetDamageMul()
    );
  }
  rateMul() {
    const base = computeDamageMultipliers(
      this.ambushT > 0,
      this.ambushStacks,
      this.combo,
      this.beerRage,
    ).rateMul;
    return (
      base *
      computeRallyBuffMultipliers(this.inRallyAura, this.liberatedFlagCount).rateMul *
      (this.ghostMoraleT > 0 ? 1 + this.ghostMoraleBonus : 1) *
      (1 + this.lootSystem.ranks.logistics * LOGISTICS_RATE_PER_RANK) *
      this.lootSystem.getVetRateMul()
    );
  }
  areaMul() {
    return computeDamageMultipliers(this.ambushT > 0, this.ambushStacks, this.combo, this.beerRage)
      .areaMul;
  }

  private drawMeleeArcFx(
    x: number,
    y: number,
    angle: number,
    arcRad: number,
    radius: number,
    color: number,
    isStab = false,
  ) {
    const g = this.add.graphics().setDepth(y + 18);
    if (isStab) {
      const tipX = x + Math.cos(angle) * radius;
      const tipY = y + Math.sin(angle) * radius;
      g.lineStyle(7, color, 0.9);
      g.lineBetween(x, y, tipX, tipY);
      g.lineStyle(3, 0xffffff, 0.95);
      g.lineBetween(x, y, tipX, tipY);
    } else if (arcRad >= Math.PI * 1.95) {
      g.fillStyle(color, 0.16);
      g.fillCircle(x, y, radius);
      g.lineStyle(5, 0xfacc15, 0.9);
      g.strokeCircle(x, y, radius);
      g.lineStyle(3, 0x0057b7, 0.85);
      g.strokeCircle(x, y, radius * 0.78);
    } else {
      const start = angle - arcRad * 0.5;
      const end = angle + arcRad * 0.5;
      g.fillStyle(color, 0.22);
      g.slice(x, y, radius, start, end, false);
      g.fillPath();
      g.lineStyle(5, 0xfacc15, 0.95);
      g.beginPath();
      g.arc(x, y, radius, start, end, false);
      g.strokePath();
    }
    this.tweens.add({
      targets: g,
      alpha: 0,
      duration: 160,
      onComplete: () => g.destroy(),
    });
  }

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
    friendly = true,
  ): Phaser.Physics.Arcade.Sprite | null {
    const group = friendly ? this.bullets : this.hostile;
    const s = group.get(x, y, key) as Phaser.Physics.Arcade.Sprite | null;
    if (!s) return null;
    s.enableBody(true, x, y, true, true);
    s.clearTint();
    s.setAlpha(1);
    s.setTexture(key);
    const h =
      key === "moto"
        ? 54
        : key === "drone"
          ? 36
          : key === "rocket"
            ? 28
            : key === "ammocrate"
              ? 32
              : key === "shuriken"
                ? 22
                : key === "faberge_egg"
                  ? 26
                  : key === "imperial_orb"
                    ? 24
                    : 18;
    this.dress(s, key, h, key === "moto" ? 0.7 : key === "ammocrate" ? 0.75 : 0.55);
    s.setDepth(2500);
    s.setFlipX(false);
    s.setData("igniteFlame", false);
    const bd = this.bd(s);
    bd.dmg = dmg;
    bd.life = life;
    bd.pierce = pierce;
    bd.homing = homing;
    bd.speed = speed;
    bd.vx = Math.cos(ang) * speed;
    bd.vy = Math.sin(ang) * speed;
    bd.friendly = friendly;
    bd.hit = [];
    bd.aoe = aoe;
    bd.tick = 0;
    bd.bypassRiotShield = false;
    bd.covertCrit = false;
    bd.stealthPiercing = false;
    const body = s.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(bd.vx, bd.vy);
    body.setAllowGravity(false);
    s.rotation = ang;
    return s;
  }

  private bd(s: Phaser.Physics.Arcade.Sprite): BData {
    let d = s.getData("bd") as BData | undefined;
    if (!d) {
      d = {
        dmg: 0,
        life: 0,
        pierce: 1,
        homing: false,
        speed: 0,
        vx: 0,
        vy: 0,
        friendly: true,
        hit: [],
        aoe: 0,
        tick: 0,
      };
      s.setData("bd", d);
    }
    return d;
  }

  private tickBullets(dt: number, group: Phaser.Physics.Arcade.Group) {
    const kids = group.getChildren() as Phaser.Physics.Arcade.Sprite[];
    for (const s of kids) {
      if (!s.active) continue;
      const b = this.bd(s);
      b.life -= dt;
      if (b.life <= 0) {
        if (b.aoe > 0) {
          const pStyle = selectExplosionStyleForProjectile(s.texture.key);
          this.fxSystem.explode(s.x, s.y, Math.max(0.9, b.aoe / 44), pStyle);
          synth.explodeSound(pStyle, 0.9);
          if (b.friendly) this.aoe(s.x, s.y, b.aoe, b.dmg * 0.6, 40);
        }
        this.recycle(s);
        continue;
      }
      if (s.texture.key === "knife_proj") {
        s.rotation += dt * 16;
      }
      if (b.homing) {
        const target = b.friendly
          ? this.stealth
            ? (this.enemySystem.covertTarget(s.x, s.y) ?? this.enemySystem.toughest())
            : this.enemySystem.toughest()
          : this.stealth && this.decoy.active
            ? this.decoy
            : this.player;
        if (target) {
          const ang = Math.atan2(target.y - s.y, target.x - s.x);
          const cur = Math.atan2(b.vy, b.vx);
          let diff = ang - cur;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const turn = b.friendly ? 5.6 : 1.15;
          const next = cur + clamp(diff, -turn * dt, turn * dt);
          b.vx = Math.cos(next) * b.speed;
          b.vy = Math.sin(next) * b.speed;
        }
      }
      const body = s.body as Phaser.Physics.Arcade.Body;
      body.setVelocity(b.vx, b.vy);
      if (s.texture.key === "shuriken") {
        s.rotation += dt * 16;
      } else {
        s.rotation = Math.atan2(b.vy, b.vx);
      }
      if (b.friendly && this.enemySystem.checkBulletHitsMazeTree(s)) {
        continue;
      }
      if (b.friendly && this.enemySystem.checkBulletHitsPotemkin(s)) {
        continue;
      }
      if (s.x < -80 || s.y < -80 || s.x > WORLD + 80 || s.y > WORLD + 80) this.recycle(s);
    }
  }

  aoe(x: number, y: number, radius: number, damage: number, knock: number) {
    // Re-entrancy guard & per-depth scratch buffer prevent nested chain explosions
    // from overwriting SpatialGrid's shared queryResult mid-iteration.
    if (this.aoeDepth >= this.aoeScratch.length) return;
    const nearby = this.enemySystem
      ? this.enemySystem.queryRadius(x, y, radius)
      : (this.enemies.getChildren() as Phaser.Physics.Arcade.Sprite[]);

    const buf = this.aoeScratch[this.aoeDepth++]!;
    const nLen = nearby.length;
    buf.length = nLen;
    for (let i = 0; i < nLen; i++) {
      buf[i] = nearby[i]!;
    }

    const radiusSq = radius * radius;
    try {
      for (let i = 0; i < nLen; i++) {
        const s = buf[i];
        if (!s || !s.active) continue;
        const dx = s.x - x;
        const dy = s.y - y;
        const distSq = dx * dx + dy * dy;
        if (distSq > radiusSq) continue;
        const d = Math.sqrt(distSq) || 1;
        const nx = dx / d;
        const ny = dy / d;
        this.enemySystem.damageEnemy(s, damage, nx * knock, ny * knock);
      }

      // Efekt reálného nebezpečí: real explosions near Kadyrov trigger Strategic Retreat!
      if (radius >= 75) {
        this.enemySystem?.notifyRealExplosionNearKadyrov(x, y);
      }

      // Also detonate or damage nearby interactive supply caches & destructible cover props!
      if (this.supplyCrates) {
        const crates = this.supplyCrates.getChildren() as Phaser.Physics.Arcade.Image[];
        for (let i = 0; i < crates.length; i++) {
          const c = crates[i]!;
          if (!c.active) continue;
          const dx = c.x - x;
          const dy = c.y - y;
          if (dx * dx + dy * dy <= radiusSq) {
            this.damageSupplyCrate(c, damage);
          }
        }
      }

      for (let i = 0; i < this.blocks.length; i++) {
        const blk = this.blocks[i]!;
        if (!blk.active || !blk.getData("destructible")) continue;
        const dx = blk.x - x;
        const dy = blk.y - y;
        if (dx * dx + dy * dy <= radiusSq) {
          this.damageCoverBlock(blk, damage);
        }
      }

      // Splinter Baba Yaga's Living Maze Trees & Catherine's Potemkin Barricades inside weapon AoE blasts!
      this.enemySystem?.damageMazeTreesInRadius(x, y, radius, damage, false);
      this.enemySystem?.damagePotemkinInRadius(x, y, radius, damage);
    } finally {
      buf.length = 0;
      this.aoeDepth--;
    }
  }

  hurtPlayer(amount: number, throughStealth = false, honorIFrame = true) {
    if (!this.alive || this.dashT > 0) return;
    if (this.stealth && !throughStealth) return;
    if (honorIFrame && this.iFrame > 0) return;
    const shieldRes = consumeResistanceShield(this.resistanceShield);
    if (shieldRes.absorbed) {
      this.resistanceShield = shieldRes.remainingCharges;
      this.iFrame = Math.max(this.iFrame, 0.72);
      synth.shieldBlock();
      this.fxSystem.shockwave(this.player.x, this.player.y, 1.9, "ring_flannel");
      this.fxSystem.sparks(
        this.player.x,
        this.player.y,
        14,
        [0x0057b7, 0xffd60a, 0x38bdf8],
        75,
        195,
      );
      this.fxSystem.floater(
        this.player.x,
        this.player.y - 34,
        pick(SCENE_COPY.resistanceShieldAbsorb, getLocale()),
        "#38bdf8",
        1.15,
      );
      this.pushStats();
      return;
    }
    const finalAmt = Math.max(
      1,
      Math.round(
        computeIncomingPlayerDamage(amount, this.beerRage, this.lootSystem.ranks.lumberjack),
      ),
    );
    this.hp -= finalAmt;
    this.iFrame = POST_HIT_INVULN_SEC;
    this.hitFlashT = 0.11;
    this.fxSystem.floater(this.player.x, this.player.y - 24, `-${finalAmt}`, "#ff4d4d");
    synth.hurt();
    if (this.shakeOn) this.cameras.main.shake(100, 0.009);
    if (this.hp <= 0) {
      this.hp = 0;
      this.die();
    }
  }

  shakeCam(duration: number, intensity: number) {
    if (this.shakeOn) this.cameras.main.shake(duration, intensity);
  }

  recycle(s: Phaser.Physics.Arcade.Sprite) {
    if (!s || s === this.player) return;
    s.disableBody(true, true);
  }

  private die() {
    if (!this.alive) return;
    this.alive = false;
    this.held.clear();
    this.spaceWas = false;
    this.fxSystem.explode(this.player.x, this.player.y, 2.2, "armor");
    synth.explodeSound("armor", 2.2);
    const wave = computeWave(this.timeSurvived);
    const rankTitle = computeRankTitle(this.kills, false);
    const mission = getMissionDef(this.missionId);
    const killsDelta = Math.max(0, this.kills - this.reportedKills);
    const dogTags = this.lootSystem.dogTags;
    const dogTagsDelta = Math.max(0, dogTags - this.reportedDogTags);
    const endlessContinuation = this.runRecorded;
    this.reportedKills = this.kills;
    this.reportedDogTags = dogTags;
    this.runRecorded = true;

    this.pushStats();
    bus.emit("game-over", {
      time: this.timeSurvived,
      kills: this.kills,
      killsDelta,
      dogTags,
      dogTagsDelta,
      endlessContinuation,
      level: this.lootSystem.level,
      wave,
      maxCombo: this.maxCombo,
      rankTitle,
      eliteMode: this.eliteMode,
      missionId: this.missionId,
      missionTitle: mission.title,
      missionObjectiveLabel: mission.objectiveLabel,
      missionProgress: this.enemySystem.missionDefeated,
      missionTarget: mission.targetCount,
    });
    this.physics.pause();
    this.scene.pause();
  }

  triggerVictory() {
    if (!this.alive || this.victoryPending) return;
    this.alive = false;
    this.victoryPending = true;
    this.victoryElapsed = 0;
    this.victoryNextFirework = 1;
    this.held.clear();
    this.spaceWas = false;
    this.spaceQueued = false;
    if (this.lootSystem.choosing) {
      this.lootSystem.choosing = false;
      bus.emit("level-clear", null);
    }
    if (this.scene.isPaused()) this.scene.resume();
    this.physics.pause();
    this.lootSystem.triggerVacuum(2.2);
    const mission = getMissionDef(this.missionId);
    this.pushStats();
    this.fxSystem.banner(
      this.player.x,
      this.player.y,
      `*** ${mission.victoryTitle} ***`,
      "#ffd60a",
    );
    synth.victory();
    this.shakeCam(420, 0.025);
    this.spawnVictoryFirework();
  }

  private spawnVictoryFirework() {
    const ox = (Math.random() - 0.5) * 320;
    const oy = (Math.random() - 0.5) * 320;
    this.fxSystem.explode(this.player.x + ox, this.player.y + oy, 1.9, "firework");
    synth.explodeSound("firework", 1.5);
    this.fxSystem.comic(
      this.player.x + ox,
      this.player.y + oy - 45,
      pick(SCENE_COPY.sectorCleared, getLocale()),
      "#00f5d4",
    );
  }

  private finishVictory() {
    if (!this.victoryPending) return;
    this.victoryPending = false;
    this.victoryElapsed = 0;
    this.victoryNextFirework = 0;
    this.lootSystem.sweepFieldDogTags();
    const mission = getMissionDef(this.missionId);
    const wave = computeWave(this.timeSurvived);
    const killsDelta = Math.max(0, this.kills - this.reportedKills);
    const dogTags = this.lootSystem.dogTags;
    const dogTagsDelta = Math.max(0, dogTags - this.reportedDogTags);
    const endlessContinuation = this.runRecorded;
    this.reportedKills = this.kills;
    this.reportedDogTags = dogTags;
    this.runRecorded = true;
    this.pushStats();
    bus.emit("game-over", {
      time: this.timeSurvived,
      kills: this.kills,
      killsDelta,
      dogTags,
      dogTagsDelta,
      endlessContinuation,
      level: this.lootSystem.level,
      wave,
      maxCombo: this.maxCombo,
      rankTitle: computeRankTitle(this.kills, true),
      victory: true,
      eliteMode: this.eliteMode,
      missionId: this.missionId,
      missionTitle: mission.title,
      missionObjectiveLabel: mission.objectiveLabel,
      missionProgress: mission.targetCount,
      missionTarget: mission.targetCount,
      goldenChestItem:
        mission.objectiveKind === "seagal" || this.enemySystem.seagalChestCollected
          ? (() => {
              const chest = getSeagalChestItem();
              return { name: chest.name, effect: chest.effect };
            })()
          : mission.objectiveKind === "vladimir" || this.enemySystem.vladimirChestCollected
            ? (() => {
                const chest = getVladimirChestItem();
                return { name: chest.name, effect: chest.effect };
              })()
            : mission.objectiveKind === "historian_vlad"
              ? (() => {
                  const trophy = getHistorianTrophyItem();
                  return { name: trophy.name, effect: trophy.effect };
                })()
              : undefined,
    });
    this.physics.pause();
    this.scene.pause();
  }

  pushStats() {
    const wave = computeWave(this.timeSurvived);
    const mission = getMissionDef(this.missionId);
    const cue = this.enemySystem.getNextBossCue(this.timeSurvived);
    const weaponRanks: Stats["weaponRanks"] = {};
    for (const w of this.weaponSystem.weapons) {
      weaponRanks[w.id] = w.level;
    }
    const stats: Stats = {
      hp: Math.max(0, Math.round(this.hp)),
      maxHp: Math.round(this.maxHp),
      xp: Math.max(0, this.lootSystem.xp),
      xpNeed: this.lootSystem.xpNeed,
      level: this.lootSystem.level,
      kills: this.kills,
      dogTags: this.lootSystem.dogTags,
      time: this.timeSurvived,
      battery: Math.max(0, this.battery),
      maxBattery: this.maxBattery,
      stealth: this.stealth,
      stealthCd: Math.max(0, this.stealthCd),
      stealthMaxCd: STEALTH_COOLDOWN_SEC,
      overcharge: this.stealth ? this.stacks : this.ambushT > 0 ? this.ambushStacks : 0,
      multiplier: this.stealth
        ? 1 + this.stacks * AMBUSH_STACK_DMG_BONUS
        : this.ambushT > 0
          ? 1 + this.ambushStacks * AMBUSH_STACK_DMG_BONUS
          : 1,
      wave,
      nextBoss: cue.countdown,
      nextBossLabel: cue.label,
      activeBoss: this.enemySystem.getActiveBoss(),
      missionId: this.missionId,
      missionTitle: mission.title,
      missionObjectiveLabel: mission.objectiveLabel,
      missionProgress: this.enemySystem.missionDefeated,
      missionTarget: mission.targetCount,
      missionSpawned: this.enemySystem.missionSpawned,
      endless: this.enemySystem.isEndlessMode(),
      eliteMode: this.eliteMode,
      ambush: Math.max(0, this.ambushT),
      weapons: this.weaponSystem.weapons.map((w) => w.id),
      weaponRanks,
      passiveRanks: { ...this.lootSystem.ranks },
      combo: this.combo,
      maxCombo: this.maxCombo,
      beerRage: Math.max(0, this.beerRage),
      rerolls: this.lootSystem.rerolls,
      canReroll: this.lootSystem.getCanReroll(),
      panickedCount: this.enemySystem.panickedActiveCount(),
      inSunflower: this.inSunflowerCover,
      sunflowerCount: this.sunflowerPatches.length,
      liberatedFlags: this.liberatedFlagCount,
      totalFlags: this.rallyFlags.length,
      inRallyAura: this.inRallyAura,
      capturingFlagName: this.capturingFlagName,
      capturingFlagPct: this.capturingFlagPct,
      smokeBlind: Math.min(
        1,
        Math.max(this.enemySystem.getSmokeBlindIntensity(), this.selfieFlashT > 0 ? 0.42 : 0),
      ),
      brainRotT: Math.max(0, this.brainRotT),
      activeMazeTrees: this.enemySystem.getActiveMazeTreeCount(),
      resistanceShield: this.resistanceShield,
      resistanceShieldMax: RESISTANCE_SHIELD_MAX_CHARGES,
      sunflowerSeeds: this.sunflowerSeeds,
      sunflowerSeedsNeed: SUNFLOWER_SEEDS_PER_SHIELD,
      cyberTractorActive: this.enemySystem.isCyberTractorActive(),
      vladimirOpenWindows: this.enemySystem.getActiveVladimirWindowCount(),
      historianFloor: this.terrainBlueprint.isMediaTower
        ? this.terrainBlueprint.mediaTowerFloor
        : undefined,
      historianFloorCollapseT: Math.max(0, this.historianFloorCollapseT),
      elyseeHotlineActiveT: Math.max(0, this.elyseeHotlineActiveT),
      ghostPhase: this.ghostPhase,
      ghostCooldown: Math.max(0, this.ghostCooldown),
      ghostMaxCooldown:
        this.lootSystem.ranks.ghost > 0
          ? getGhostRankProfile(this.lootSystem.ranks.ghost).cooldownSec
          : 0,
      ghostEmergencyReady: this.lootSystem.ranks.ghost > 0 && this.ghostEmergencyCd <= 0,
      ghostMoraleT: Math.max(0, this.ghostMoraleT),
      ghostMoralePct: this.ghostMoralePct,
    };
    bus.emit("stats-update", stats);
  }
}

declare global {
  interface Window {
    __controlsTest?: {
      getYaw: () => number;
      getSpeed: () => number;
      getX: () => number;
      getY: () => number;
      setKeys: (codes: string[]) => void;
      setSteer?: (v: number) => void;
    };
    __flannel?: {
      grantXp: (n: number) => void;
      grantDogTags: (n: number) => void;
      triggerExplosion: (style: ExplosionStyle, dx?: number, dy?: number, scale?: number) => void;
      spawnEnemy: (kind: Kind, dx?: number, dy?: number) => void;
      spawnMissionGeneral: (targetIdx?: TargetGeneralIndex) => void;
      triggerGeneralAttack: () => boolean;
      triggerGeneralStagger: (fromDecoyKo?: boolean) => boolean;
      getGeneralState: () => ReturnType<EnemySystem["getGeneralState"]>;
      spawnS400: (variantIdx?: S400VariantIndex) => void;
      triggerS400Attack: (
        kind?: "sam_fan" | "pop_mines" | "radar_salvo" | "pop_mine_drop",
      ) => boolean;
      triggerS400Stagger: (severHoses?: boolean) => boolean;
      getS400State: () => ReturnType<EnemySystem["getS400State"]>;
      spawnPrigozhin: () => void;
      triggerPrigozhinAttack: (kind: PrigozhinAttackKind) => boolean;
      triggerPrigozhinStagger: () => boolean;
      getPrigozhinState: () => ReturnType<EnemySystem["getPrigozhinState"]>;
      spawnMech: () => void;
      triggerMechAttack: (kind: MechAttackKind) => boolean;
      triggerMechStagger: (kind?: MechStaggerKind) => boolean;
      getMechState: () => ReturnType<EnemySystem["getMechState"]>;
      getTokenPoolState: () => ReturnType<EnemySystem["getTokenPoolState"]>;
      spawnVolokov: () => void;
      triggerVolokovAttack: (kind: VolokovAttackKind) => boolean;
      triggerVolokovStagger: (fromDecoyCrash?: boolean) => boolean;
      getVolokovState: () => {
        active: boolean;
        stage: "truck" | "dismounted" | null;
        phase: string | null;
        staggered: boolean;
        staggerLeft: number;
        activeAttack: VolokovAttackKind | null;
      };
      spawnSmokeCloudAt: (x: number, y: number, radius?: number) => void;
      spawnBabaYaga: () => void;
      triggerBabaAttack: (kind: BabaYagaAttackKind) => boolean;
      triggerBabaStagger: (fromDecoySpinOut?: boolean) => boolean;
      getBabaYagaState: () => {
        active: boolean;
        stage: BabaYagaStage | null;
        phase: BabaYagaPhase | null;
        staggered: boolean;
        staggerLeft: number;
        activeAttack: BabaYagaAttackKind | null;
        activeMazeTrees: number;
      };
      spawnLivingMazeAt: (x: number, y: number, stage?: BabaYagaStage) => number;
      spawnCatherine: () => void;
      triggerCatherineAttack: (kind: CatherineAttackKind) => boolean;
      exposeCatherineGears: (force?: boolean) => boolean;
      triggerCatherineStun: (fromDecoyJam?: boolean) => boolean;
      spawnCyberTractor: () => boolean;
      spawnSunflowerSeed: (dx?: number, dy?: number) => number;
      getCatherineState: () => {
        active: boolean;
        phase: CatherinePhase | null;
        gearsExposed: boolean;
        stunned: boolean;
        stunLeft: number;
        tractorSlowed: boolean;
        tractorActive: boolean;
        activeAttack: CatherineAttackKind | null;
        barricades: number;
        monuments: number;
        treadFires: number;
      };
      spawnKadyrov: () => void;
      triggerKadyrovAttack: (kind: KadyrovAttackKind) => boolean;
      brickKadyrovCybertruck: (fromDecoy?: boolean) => boolean;
      triggerKadyrovSlip: (force?: boolean) => boolean;
      triggerKadyrovRetreat: (force?: boolean) => boolean;
      revealKadyrovGasStation: () => boolean;
      getKadyrovState: () => ReturnType<EnemySystem["getKadyrovState"]>;
      spawnBalloonTank: () => void;
      triggerBalloonTankAttack: (kind: BalloonTankAttackKind) => boolean;
      hitBalloonTank: (isAmbushOrStealth?: boolean) => boolean;
      getBalloonTankState: () => ReturnType<EnemySystem["getBalloonTankState"]>;
      spawnHistorianVlad: () => void;
      setHistorianHpRatio: (ratio: number) => boolean;
      triggerHistorianAttack: (kind: HistorianAttackKind) => boolean;
      triggerHistorianWhirlpool: () => boolean;
      triggerHistorianCallDrop: () => boolean;
      getHistorianState: () => ReturnType<EnemySystem["getHistorianState"]>;
      spawnBodyguard: () => boolean;
      spawnKunoichi: () => boolean;
      spawnSeagal: () => void;
      setSeagalHpRatio: (ratio: number) => boolean;
      triggerSeagalStagger: (kind?: "decoy" | "ambush") => boolean;
      getSeagalState: () => ReturnType<EnemySystem["getSeagalState"]>;
      spawnVladimir: () => void;
      setVladimirHpRatio: (ratio: number) => boolean;
      triggerVladimirTractor: (alignToBoss?: boolean) => boolean;
      triggerVladimirRedLine: () => boolean;
      openVladimirWindows: (count?: number) => number;
      getVladimirState: () => ReturnType<EnemySystem["getVladimirState"]>;
      setPlayerPos: (x: number, y: number) => void;
      getResistanceShield: () => {
        charges: number;
        maxCharges: number;
        seeds: number;
        seedsNeed: number;
      };
      advanceTime: (seconds: number) => void;
      damageBoss: (amount: number) => void;
      fireHostileAtPlayer: (dmg?: number, key?: string, aoe?: number) => void;
      triggerBeerRage: (seconds?: number) => void;
      triggerFearWave: (radius?: number, durationSec?: number) => number;
      sproutSunflower: (dx?: number, dy?: number) => number;
      teleportToNearestFlag: () => { id: string; name: string; progress: number } | null;
      liberateNearestFlag: () => string | null;
      spawnGhostTrident: (dx?: number, dy?: number) => number;
      spawnArenaPickup: (kind: ArenaPickupKind, dx?: number, dy?: number) => number;
      getArenaPickupState: () => {
        active: Array<{ id: number; kind: ArenaPickupKind; x: number; y: number }>;
        flannelDecoyBoosted: boolean;
        brineSlicks: number;
        summonedTractorActive: boolean;
        piggyBarrageActive: boolean;
        bonkSquadActive: boolean;
        klidMegaphoneActive: boolean;
        unlockedPickups: ArenaPickupKind[];
      };
      setEliteMode: (on: boolean) => boolean;
      getEliteMode: () => boolean;
      triggerGhostStrike: (source?: GhostStrikeSource) => boolean;
      grantGhostPassive: (rank?: number) => number;
      setPlayerHp: (hp: number) => number;
      getGhostState: () => {
        phase: GhostStrikePhase;
        phaseT: number;
        source: GhostStrikeSource;
        cooldown: number;
        emergencyCd: number;
        moraleT: number;
        moralePct: number;
        passiveRank: number;
        contrailsActive: number;
        tridentsActive: number;
        strikesTotal: number;
        lastCleared: number;
      };
      step: (
        frames?: number,
        keys?: string[],
      ) => ReturnType<NonNullable<Window["__flannel"]>["dump"]>;
      getEnemiesSummary: () => Array<{
        id: number;
        kind: Kind;
        x: number;
        y: number;
        vx: number;
        vy: number;
        speed: number;
        hp: number;
        max: number;
        isPanicked: boolean;
        cmdBoosted: boolean;
        hasLootIcon: boolean;
        distToDecoy: number | null;
        distToPlayer: number;
      }>;
      dump: () => {
        started: boolean;
        x: number;
        y: number;
        hp: number;
        maxHp: number;
        level: number;
        kills: number;
        dogTags: number;
        stealth: boolean;
        stealthCd: number;
        iFrame: number;
        stacks: number;
        battery: number;
        beerRage: number;
        textureKey: string;
        animMode: HeroAnimMode;
        gunTexture: string;
        gunRotation: number;
        afterimagesActive: number;
        bossHp: number | null;
        bossMaxHp: number | null;
        miniNukeCount: number;
        katyushaZoneCount: number;
        smokeCloudCount: number;
        smokeBlind: number;
        playerActive: boolean;
        playerVisible: boolean;
        bodyEnabled: boolean;
        hostileActive: number;
        activeZone: string;
        propCount: number;
        activeCrates: number;
        panickedActive: number;
        totalPanicked: number;
        totalRallied: number;
        inSunflower: boolean;
        sunflowerCount: number;
        liberatedFlags: number;
        totalFlags: number;
        inRallyAura: boolean;
        capturingFlagPct: number;
        generalCount: number;
        commandedSoldiers: number;
        missionId: MissionId;
        missionSpawned: number;
        missionDefeated: number;
        nextBoss: number | null;
        timeSurvived: number;
        resistanceShield: number;
        sunflowerSeeds: number;
        cyberTractorActive: boolean;
        parachuteDropActive?: boolean;
        ghostPhase: GhostStrikePhase;
        ghostMoralePct: number;
        ghostMoraleT: number;
        ghostTridentsActive: number;
        arenaPickupsActive: number;
      };
    };
  }
}
