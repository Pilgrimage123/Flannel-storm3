import * as Phaser from "phaser";
import { synth } from "./audio";
import { WEAPON_MAX_RANK } from "./catalog";
import { bus } from "./eventBus";
import {
  computeStrideDelta,
  computeWeaponRigTransform,
  resolveHeroAnimation,
  stepAngleTowards,
  type HeroAnimMode,
} from "./graphics/heroAnim";
import { installUpgradedGraphics } from "./graphics/SpriteFactory";
import { selectExplosionStyleForProjectile, type ExplosionStyle } from "./fx/explosionProfiles";
import type { MechAttackKind } from "./mechBoss";
import type { VolokovAttackKind } from "./volokovBoss";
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
  computeSunflowerCoverMultipliers,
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
import { EnemySystem } from "./systems/EnemySystem";
import { FxSystem } from "./systems/FxSystem";
import { LootSystem } from "./systems/LootSystem";
import {
  distToPolyline,
  generateTerrainBlueprint,
  installTerrainTextures,
  isInsideMudBog,
  renderAnimatedTerrainOverlays,
  renderStaticTerrainArt,
  resolveActiveZone,
  type DestructibleCratePlacement,
  type TerrainBlueprint,
} from "./systems/TerrainSystem";
import { WeaponSystem } from "./systems/WeaponSystem";
import { getMissionDef, separateEdgeIndicator, type MissionId } from "./missions";
import type { BData, Kind, Stats, UpgradeId } from "./types";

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
  inSunflowerCover = false;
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
  private reportedKills = 0;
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

  fxSystem!: FxSystem;
  weaponSystem!: WeaponSystem;
  lootSystem!: LootSystem;
  enemySystem!: EnemySystem;

  private unsubs: Array<() => void> = [];

  constructor() {
    super("game");
  }

  init(data?: { started?: boolean; missionId?: MissionId }) {
    this.missionId = data?.missionId ?? this.missionId ?? 1;
    this.started = data?.started ?? false;
    this.alive = true;
    this.victoryPending = false;
    this.reportedKills = 0;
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
    this.blocks = [];
    this.swayProps = [];
    this.sunflowerPatches = [];
    this.dynamicSunflowerCount = 0;
    this.inSunflowerCover = false;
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
    this.hudOverlayGfx = this.add.graphics().setDepth(3400);
    this.stealthHudText = this.add
      .text(WORLD / 2, WORLD / 2 - 64, "", {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "9px",
        color: "#00f5d4",
        stroke: "#071014",
        strokeThickness: 4,
      })
      .setOrigin(0.5, 1)
      .setDepth(3450)
      .setVisible(false);
    this.compassLabelText = this.add
      .text(0, 0, "", {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "8px",
        color: "#ffd60a",
        stroke: "#071014",
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0)
      .setDepth(3460)
      .setVisible(false);
    this.targetLabelText = this.add
      .text(0, 0, "", {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "8px",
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
        isEnemyBogged: (x, y) => isInsideMudBog(x, y, this.terrainBlueprint.mudHazards),
        exitStealthFromBossPuncture: (bossX, bossY) =>
          this.exitStealthFromBossPuncture(bossX, bossY),
        onVolokovDecoyCrash: (_vx, _vy, batteryRefundRatio) => {
          this.battery = Math.min(
            this.maxBattery,
            this.battery + Math.round(this.maxBattery * batteryRefundRatio),
          );
          this.iFrame = Math.max(this.iFrame, 0.55);
          if (this.stealth) {
            this.exitStealth();
          }
        },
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
                kind === "volokov";
              this.fxSystem.floater(
                entry.flag.x,
                entry.flag.y - 68,
                isHighVal ? "+20% FLAG!" : "+8% FLAG!",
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
              "* RAMPAGE! (10 KILLS)",
              "#ff9e00",
            );
            synth.combo(1);
            this.shakeCam(120, 0.007);
          } else if (this.combo === 25) {
            this.fxSystem.comic(
              this.player.x,
              this.player.y - 75,
              "! UNSTOPPABLE! (25 KILLS)",
              "#ff0054",
            );
            synth.combo(2);
            this.shakeCam(150, 0.009);
          } else if (this.combo === 50) {
            this.fxSystem.comic(
              this.player.x,
              this.player.y - 75,
              "* HOLY FLANNEL! (50 KILLS)",
              "#00f5d4",
            );
            synth.combo(3);
            this.shakeCam(180, 0.011);
          } else if (this.combo === 100) {
            this.fxSystem.comic(
              this.player.x,
              this.player.y - 75,
              "[!!] NUCLEAR AMBUSH! (100 KILLS)",
              "#ffd60a",
            );
            synth.combo(4);
            this.shakeCam(220, 0.014);
          } else if (this.combo % 50 === 0 && this.combo > 100) {
            this.fxSystem.comic(
              this.player.x,
              this.player.y - 75,
              `** GODLIKE PAVEL! (${this.combo} KILLS) **`,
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
        return list.length ? list[Math.floor(Math.random() * list.length)]! : null;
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
        wlevel: (id) => this.weaponSystem.wlevel(id),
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
      this.fxSystem.banner(this.player.x, this.player.y, mission.deployBanner, "#ffd60a");
    }
    bus.emit("engine-ready", null);
  }

  update(_time: number, deltaMs: number) {
    if (!this.started) return;
    const rawDt = Math.min(0.05, deltaMs / 1000);
    if (this.victoryPending) {
      this.fxSystem.tickFx(rawDt);
      this.fxSystem.tickFloaters(rawDt);
      this.renderBattlefieldOverlays();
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
    this.tickBullets(dt, this.bullets);
    this.tickBullets(dt, this.hostile);
    this.weaponSystem.tickProjectiles(dt);
    this.lootSystem.tickGems(dt);
    this.fxSystem.tickFx(dt);
    this.fxSystem.tickFloaters(dt);
    this.lootSystem.tickDog(dt);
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
    const onDeploy = (missionId: MissionId | null) => {
      if (this.scene.isPaused()) this.scene.resume();
      this.scene.restart({ started: true, missionId: missionId ?? this.missionId });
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
      this.alive = true;
      if (this.scene.isPaused()) this.scene.resume();
      this.physics.resume();
      this.enemySystem.startEndlessMode();
      this.fxSystem.banner(
        this.player.x,
        this.player.y,
        ">> ENDLESS SURVIVAL MODE ENGAGED! <<",
        "#ffd60a",
      );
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
      spawnPrigozhin: () => {
        this.timeSurvived = Math.max(this.timeSurvived, 300);
        this.enemySystem.prigozhinSpawned = true;
        this.enemySystem.spawnPrigozhin();
        this.pushStats();
      },
      spawnMech: () => {
        this.timeSurvived = Math.max(this.timeSurvived, 180);
        this.enemySystem.mechSpawned = true;
        this.enemySystem.spawnMech();
        this.pushStats();
      },
      triggerMechAttack: (kind: MechAttackKind) => {
        const ok = this.enemySystem.triggerMechAttack(kind);
        this.pushStats();
        return ok;
      },
      spawnVolokov: () => {
        this.timeSurvived = Math.max(this.timeSurvived, 180);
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
      advanceTime: (seconds: number) => {
        this.timeSurvived = Math.max(0, seconds);
        this.enemySystem.tickSpawns(0.016);
        this.pushStats();
      },
      damageBoss: (amount: number) => {
        const primary = this.enemySystem.getPrimaryTargetSprite();
        if (primary?.active) {
          this.enemySystem.damageEnemy(primary, amount);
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
              e.kind === "volokov"
            ) {
              this.enemySystem.damageEnemy(s, amount);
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
              hasLootIcon: !!(lootIcon?.active && lootIcon.texture.key === "loot"),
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
        const hitW = p.kind === "bunker" || p.kind === "tractor" ? 0.48 : 0.34;
        const hitH = p.kind === "bunker" || p.kind === "tractor" ? 0.32 : 0.28;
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
      this.fxSystem.comic(cx, cy - 30, "[!] MUNITIONS CACHE DETONATED!", "#ff9e00");
      this.aoe(cx, cy, 165, 95 * this.dmgMul(), 250);
      this.lootSystem.spawnGem(cx - 14, cy, 6, false);
      this.lootSystem.spawnGem(cx + 14, cy, 6, false);
      this.lootSystem.spawnGem(cx, cy - 12, 6, false);
    } else if (kind === "pilsner_cache") {
      this.fxSystem.explode(cx, cy, 1.45, "firework");
      synth.explodeSound("firework", 1.2);
      this.fxSystem.comic(cx, cy - 30, "+ PILSNER BREWERY CACHE OPENED!", "#ffd60a");
      this.lootSystem.spawnGem(cx, cy, 0, true);
      this.lootSystem.spawnGem(cx + 16, cy + 8, 6, false);
    } else {
      this.fxSystem.explode(cx, cy, 1.9, "ambush");
      synth.explodeSound("ambush", 1.6);
      this.fxSystem.comic(cx, cy - 30, "* WASHER CACHE! TAG MAGNET SURGE!", "#00f5d4");
      this.aoe(cx, cy, 175, 105 * this.dmgMul(), 280);
      this.lootSystem.spawnGem(cx - 14, cy, 7, false);
      this.lootSystem.spawnGem(cx + 14, cy, 7, false);
      this.lootSystem.triggerVacuum(3.5);
    }
  }

  private trySproutSunflower(x: number, y: number, deadKind: Kind, force = false): boolean {
    if (!force && !shouldTriggerKillBloom(deadKind, this.kills, this.ambushT > 0, this.stealth)) {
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
      r: SUNFLOWER_COVER_RADIUS,
      dynamic: true,
    });
    this.dynamicSunflowerCount += 1;

    this.fxSystem.rustlingPetals(x, y, 8, 125);
    synth.bloom();
    if (this.dynamicSunflowerCount === 1) {
      this.fxSystem.comic(x, y - 34, "POCKET SEEDS BLOOMED! (+STEALTH COVER)", "#facc15");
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
    synth.fanfare();
    this.shakeCam(210, 0.013);
    this.fxSystem.comic(flag.x, flag.y - 58, `SECTOR LIBERATED! (+5% DMG)`, "#ffd60a");
    this.fxSystem.banner(
      this.player.x,
      this.player.y,
      `UA STRONGHOLD LIBERATED: ${flag.name} (${libCount}/${this.rallyFlags.length})`,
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

      const res = stepRallyFlagCapture(flag, this.player.x, this.player.y, dt, ambush);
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
      body.setVelocity(mx * speed, my * speed);
    }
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
    const baseScale = HERO_DISPLAY_H / Math.max(1, this.player.frame.height);
    const popMul = this.swapPopT > 0 ? 1 + (this.swapPopT / 0.14) * 0.16 : 1;
    this.player.setScale(baseScale * anim.scaleXMul * popMul, baseScale * anim.scaleYMul * popMul);

    this.player.setFlipX(visualFaceX < 0);
    this.player.setRotation(anim.bodyLeanRad);
    this.player.setDepth(this.player.y);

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
      .setPosition(rig.gunX, rig.gunY)
      .setRotation(rig.rotation)
      .setFlipY(rig.flipY)
      .setScale(baseScale * 1.05 * popMul)
      .setAlpha(this.player.alpha)
      .setDepth(this.player.y + 4)
      .setVisible(this.alive);

    if (this.muzzleFlashT > 0 && !this.stealth && this.alive) {
      const mScale = baseScale * (1.15 + (this.muzzleFlashT / 0.085) * 0.42);
      this.heroMuzzle
        .setPosition(rig.muzzleX, rig.muzzleY)
        .setRotation(this.aimAngle)
        .setScale(mScale)
        .setAlpha(Math.min(1, this.muzzleFlashT / 0.04))
        .setDepth(this.player.y + 8)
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
    this.shadowGfx.fillStyle(0x090c07, 0.44);
    this.shadowGfx.fillEllipse(px, footY, 44, 16);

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
      const maxPips = Math.min(8, Math.max(4, Math.floor(this.maxBattery / 0.5)));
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
        const cy = Math.max(viewTop + 92, Math.min(viewTop + viewH - 46, midY + sin * edgeDist));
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
        let tyPos = Math.max(viewTop + 94, Math.min(viewTop + viewH - 48, midY + sin * edgeDist));

        if (showCompassLabel) {
          const sep = separateEdgeIndicator(
            txPos,
            tyPos,
            compassScreenX,
            compassScreenY,
            viewLeft + 44,
            viewLeft + viewW - 44,
            viewTop + 94,
            viewTop + viewH - 48,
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
        const tk = this.enemySystem.ed(targetSprite).kind;
        const prefix =
          tk === "general"
            ? "GEN"
            : tk === "prigozhin"
              ? "BOSS"
              : tk === "mech"
                ? "MECH"
                : tk === "volokov"
                  ? "VOLOKOV"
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
  }

  toggleStealth() {
    if (this.stealth) this.exitStealth();
    else this.enterStealth();
  }

  private enterStealth() {
    if (!canEnterStealth(this.battery, this.stealthCd, this.dashT)) {
      if (this.stealthCd > 0 && this.rearmNoticeCd <= 0) {
        this.rearmNoticeCd = 0.45;
        this.fxSystem.floater(this.player.x, this.player.y - 30, "REARMING!", "#ffb703", 0.9);
      }
      return;
    }
    this.stealth = true;
    this.stacks = 0;
    this.overAcc = 0;
    this.swapPopT = 0.14;
    const golden =
      this.lootSystem.level >= 6 || this.weaponSystem.weapons.some((w) => w.level >= 3);
    this.decoy.enableBody(true, this.player.x, this.player.y, true, true);
    this.dress(this.decoy, golden ? "toilet" : "washer", 74, 0.42);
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
      this.inSunflowerCover ? "FLANNEL CAMO IN SUNFLOWERS (-30% DRAIN)" : "FLANNEL STEALTH ENGAGED",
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

    // Decoy Lure Jackpot: reward packing invaders tightly around the washing machine!
    const baitedCount = this.enemySystem.countNear(x, y, 185 * area);
    const lureBonus = computeAmbushLureBonus(baitedCount);
    const mul = baseMul * lureBonus.damageMul;
    if (lureBonus.jackpot) {
      this.battery = Math.min(this.maxBattery, this.battery + lureBonus.batteryRefund);
      this.combo += lureBonus.comboBonus;
      this.comboTimer = COMBO_DECAY_SEC;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      this.fxSystem.comic(x, y - 48, `[!] LURE JACKPOT! ${baitedCount} BAITED!`, "#00f5d4");
    }

    // Dramatic camera zoom punch and shockwave
    this.cameras.main.zoomTo(1.18, 90, "Quad.easeOut", true, (_cam, progress) => {
      if (progress === 1 && this.cameras?.main) {
        this.cameras.main.zoomTo(this.scale.height < 460 ? 0.92 : 1.08, 200, "Quad.easeIn");
      }
    });

    this.fxSystem.flannelSwapBurst(this.player.x, this.player.y, false);
    this.fxSystem.explode(x, y, 1.85 + Math.min(0.8, stacks * 0.14), "ambush");
    this.aoe(x, y, 140 * area, 72 * mul, 290);
    // Disperse General Volokov's cigarette smoke clouds & stagger him if caught in drift/pounce windup!
    this.enemySystem.onArticle5Ambush(x, y, 140 * area);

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
      this.fxSystem.comic(x, y - 46, `[!] FLANNEL FEAR! ${routedNow} ROUTED!`, "#ffd60a");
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
    this.weaponSystem.resetTimers();
    if (this.weaponSystem.has("artillery")) this.weaponSystem.barrage(x, y, area, mul);
    if (this.weaponSystem.has("drone")) this.weaponSystem.swarm(x, y, mul);
    if (this.weaponSystem.has("mlrs")) this.weaponSystem.blanket(x, y, area, mul);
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
        ? `ARTICLE 5 JACKPOT! x${mul.toFixed(1)} (${baitedCount} BAITED!)`
        : `ARTICLE 5 AMBUSH! x${mul.toFixed(1)}`,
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
        this.stacks += 1;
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
    return base * computeRallyBuffMultipliers(this.inRallyAura, this.liberatedFlagCount).dmgMul;
  }
  rateMul() {
    const base = computeDamageMultipliers(
      this.ambushT > 0,
      this.ambushStacks,
      this.combo,
      this.beerRage,
    ).rateMul;
    return base * computeRallyBuffMultipliers(this.inRallyAura, this.liberatedFlagCount).rateMul;
  }
  areaMul() {
    return computeDamageMultipliers(this.ambushT > 0, this.ambushStacks, this.combo, this.beerRage)
      .areaMul;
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
    } finally {
      buf.length = 0;
      this.aoeDepth--;
    }
  }

  hurtPlayer(amount: number, throughStealth = false, honorIFrame = true) {
    if (!this.alive || this.dashT > 0) return;
    if (this.stealth && !throughStealth) return;
    if (honorIFrame && this.iFrame > 0) return;
    const finalAmt = Math.max(1, Math.round(computeIncomingPlayerDamage(amount, this.beerRage)));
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
    const endlessContinuation = this.runRecorded;
    this.reportedKills = this.kills;
    this.runRecorded = true;

    this.pushStats();
    bus.emit("game-over", {
      time: this.timeSurvived,
      kills: this.kills,
      killsDelta,
      endlessContinuation,
      level: this.lootSystem.level,
      wave,
      maxCombo: this.maxCombo,
      rankTitle,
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
    this.held.clear();
    this.spaceWas = false;
    this.spaceQueued = false;
    if (this.lootSystem.choosing) {
      this.lootSystem.choosing = false;
      bus.emit("level-clear", null);
    }
    if (this.scene.isPaused()) this.scene.resume();
    this.physics.pause();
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

    // Glorious multi-color victory fireworks & confetti!
    for (let i = 0; i < 9; i++) {
      this.time.delayedCall(i * 170, () => {
        if (!this.victoryPending) return;
        const ox = (Math.random() - 0.5) * 320;
        const oy = (Math.random() - 0.5) * 320;
        this.fxSystem.explode(this.player.x + ox, this.player.y + oy, 1.9, "firework");
        synth.explodeSound("firework", 1.5);
        this.fxSystem.comic(
          this.player.x + ox,
          this.player.y + oy - 45,
          "* SECTOR CLEARED! *",
          "#00f5d4",
        );
      });
    }

    this.time.delayedCall(1600, () => {
      if (!this.victoryPending) return;
      this.victoryPending = false;
      const wave = computeWave(this.timeSurvived);
      const killsDelta = Math.max(0, this.kills - this.reportedKills);
      const endlessContinuation = this.runRecorded;
      this.reportedKills = this.kills;
      this.runRecorded = true;
      this.pushStats();
      bus.emit("game-over", {
        time: this.timeSurvived,
        kills: this.kills,
        killsDelta,
        endlessContinuation,
        level: this.lootSystem.level,
        wave,
        maxCombo: this.maxCombo,
        rankTitle: computeRankTitle(this.kills, true),
        victory: true,
        missionId: this.missionId,
        missionTitle: mission.title,
        missionObjectiveLabel: mission.objectiveLabel,
        missionProgress: mission.targetCount,
        missionTarget: mission.targetCount,
      });
      this.physics.pause();
      this.scene.pause();
    });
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
      ambush: Math.max(0, this.ambushT),
      weapons: this.weaponSystem.weapons.map((w) => w.id),
      weaponRanks,
      passiveRanks: { ...this.lootSystem.ranks },
      combo: this.combo,
      maxCombo: this.maxCombo,
      beerRage: Math.max(0, this.beerRage),
      rerolls: this.lootSystem.rerolls,
      panickedCount: this.enemySystem.panickedActiveCount(),
      inSunflower: this.inSunflowerCover,
      sunflowerCount: this.sunflowerPatches.length,
      liberatedFlags: this.liberatedFlagCount,
      totalFlags: this.rallyFlags.length,
      inRallyAura: this.inRallyAura,
      capturingFlagName: this.capturingFlagName,
      capturingFlagPct: this.capturingFlagPct,
      smokeBlind: this.enemySystem.getSmokeBlindIntensity(),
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
      triggerExplosion: (style: ExplosionStyle, dx?: number, dy?: number, scale?: number) => void;
      spawnEnemy: (kind: Kind, dx?: number, dy?: number) => void;
      spawnPrigozhin: () => void;
      spawnMech: () => void;
      triggerMechAttack: (kind: MechAttackKind) => boolean;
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
      advanceTime: (seconds: number) => void;
      damageBoss: (amount: number) => void;
      fireHostileAtPlayer: (dmg?: number, key?: string, aoe?: number) => void;
      triggerBeerRage: (seconds?: number) => void;
      triggerFearWave: (radius?: number, durationSec?: number) => number;
      sproutSunflower: (dx?: number, dy?: number) => number;
      teleportToNearestFlag: () => { id: string; name: string; progress: number } | null;
      liberateNearestFlag: () => string | null;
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
      };
    };
  }
}
