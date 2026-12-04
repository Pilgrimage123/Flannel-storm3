import * as Phaser from "phaser";
import { synth } from "../audio";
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
  computeStampedeImpact,
  findCovertPriorityTarget,
  findRallyingGeneral,
  GENERAL_COMMAND_RADIUS,
  isRiotFrontBlock,
} from "../rules";
import {
  canSpawnPrigozhin,
  canSpawnPutinMech,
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
  type MissionDef,
  type MissionHudCue,
  type MissionId,
  type VanguardSquadSpec,
} from "../missions";
import { SpatialGrid } from "../spatial/SpatialGrid";
import {
  computeMiniNukeDamage,
  computeMiniNukeTargets,
  computeRedlineNovaAngles,
  getMechAttackQuote,
  getMechAttackTuning,
  isPointInMiniNukeBlast,
  MECH_DISPLAY_HEIGHT,
  MECH_HITBOX_RATIO,
  MINI_NUKE_FALLOUT_RADIUS,
  resolveMechPhase,
  selectNextMechAttack,
  TABLE_SLAM_INNER_RADIUS,
  TABLE_SLAM_OUTER_RADIUS,
  type MechAttackKind,
  type MiniNukeZone,
} from "../mechBoss";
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
  isEnemyBogged?(x: number, y: number): boolean;
  exitStealthFromBossPuncture?(bossX: number, bossY: number): void;
  onVolokovDecoyCrash?(volokovX: number, volokovY: number, batteryRefundRatio: number): void;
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
  prigozhin: "prigozhin",
  mech: "mech",
  volokov: "volokov",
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
  private prigozhinSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private mechSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private volokovSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private currentBossSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private miniNukes: MiniNukeZone[] = [];
  private katyushaZones: KatyushaStrikeZone[] = [];
  private smokeClouds: SmokeCloudZone[] = [];
  private volokovWreck: VolokovTruckWreck | null = null;
  private smokeBlindLingerT = 0;
  private volokovZoneId = 1;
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
    this.prigozhinSprite = null;
    this.mechSprite = null;
    this.volokovSprite = null;
    this.currentBossSprite = null;
    this.miniNukes.length = 0;
    this.katyushaZones.length = 0;
    this.smokeClouds.length = 0;
    this.volokovWreck = null;
    this.smokeBlindLingerT = 0;
    this.volokovZoneId = 1;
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

  getActiveBoss(): BossInfo | null {
    if (this.volokovSprite?.active) {
      const e = this.ed(this.volokovSprite);
      const phase = e.volokovPhase ?? resolveVolokovPhase(e.hp, e.max);
      const stage = e.volokovStage ?? resolveVolokovStage(e.hp, e.max);
      const staggered = (e.volokovStaggerT ?? 0) > 0;
      return {
        name: staggered
          ? "[STAGGERED +50% DMG!] GEN. VOLOKOV"
          : phase === "dismounted"
            ? "[ON FOOT] GEN. VOLOKOV (НУ, ПОГОДИ! WOLF CHASE)"
            : phase === "overdrive"
              ? "[!] GEN. VOLOKOV & KATYUSHA (CHAIN-SMOKING)"
              : "GEN. VOLOKOV & KATYUSHA (НУ, ПОГОДИ!)",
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
      return {
        name:
          phase === "critical"
            ? "[NUKE] MECHA-VLAD MK-Z (REACTOR MELTDOWN)"
            : phase === "overdrive"
              ? "[!] MECHA-VLAD MK-Z (NUCLEAR OVERDRIVE)"
              : "MECHA-VLAD MK-Z (PUTIN BATTLE MECH)",
        kind: "mech",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: true,
      };
    }

    if (this.prigozhinSprite?.active) {
      const e = this.ed(this.prigozhinSprite);
      return {
        name: e.enraged
          ? "[!] BIG ZOMBIE PRIGOZHIN CLONE (ENRAGED)"
          : "BIG ZOMBIE PRIGOZHIN CLONE (WARLORD)",
        kind: "prigozhin",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: true,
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
      return {
        name: e.missionTargetName || (isGen ? "ENEMY GENERAL" : "INFLATABLE S-400 DECOY BATTERY"),
        kind: isGen ? "general" : "boss",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: false,
        extraCount: targetCount > 1 ? targetCount - 1 : 0,
      };
    }

    if (this.currentBossSprite?.active) {
      const e = this.ed(this.currentBossSprite);
      return {
        name: "INFLATABLE S-400 DECOY BATTERY",
        kind: "boss",
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: Math.max(1, Math.round(e.max)),
        isFinale: false,
      };
    }
    for (const s of this.activeEnemies) {
      if (s.active) {
        const e = this.ed(s);
        if (e.kind === "boss") {
          this.currentBossSprite = s;
          return {
            name: "INFLATABLE S-400 DECOY BATTERY",
            kind: "boss",
            hp: Math.max(0, Math.round(e.hp)),
            maxHp: Math.max(1, Math.round(e.max)),
            isFinale: false,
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

  nearest(x: number, y: number, bossOk: boolean) {
    let best: Phaser.Physics.Arcade.Sprite | null = null;
    let bestD = Infinity;
    const living = this.activeEnemies;
    const len = living.length;
    if (len === 0) return null;

    for (let i = 0; i < len; i++) {
      const s = living[i]!;
      const ek = this.ed(s).kind;
      if (
        !bossOk &&
        (ek === "boss" || ek === "prigozhin" || ek === "mech" || ek === "volokov") &&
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
      if (e.hp > hp) {
        hp = e.hp;
        best = s;
      }
    }
    return best;
  }

  covertTarget(x: number, y: number): Phaser.Physics.Arcade.Sprite | null {
    return findCovertPriorityTarget(x, y, this.activeEnemies, (s) => this.ed(s).kind);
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
    return computeEnemyDamageScale(this.ctx.getTimeSurvived());
  }

  rollKind(): Kind {
    const mission = getMissionDef(this.ctx.getMissionId());
    return rollHostileKind(mission, this.ctx.getTimeSurvived(), this.endlessMode);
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

  spawnMissionGeneral(zeroBasedIdx: number, mission: MissionDef) {
    this.ensureFreeSlots(14);
    const cam = this.ctx.cam;
    const dist = (Math.max(cam.width, cam.height) * 0.56) / cam.zoom;
    const ang = Math.random() * Math.PI * 2;
    const { x, y } = computeSafeBossSpawnPoint(
      this.ctx.player.x,
      this.ctx.player.y,
      dist,
      ang,
      3600,
      180,
      290,
    );

    const s = this.birth("general", x, y);
    const targetName =
      mission.targetNames[zeroBasedIdx] ??
      `ENEMY GENERAL (${zeroBasedIdx + 1}/${mission.targetCount})`;
    if (s) {
      const genHp = computeMissionGeneralHp(zeroBasedIdx, this.pressure());
      const baseTex = KIND_TEX.general;
      const initTex = s.scene.textures.exists(`${baseTex}_r_0`) ? `${baseTex}_r_0` : baseTex;
      this.ctx.dress(s, initTex, 122, 0.42);
      const e = this.ed(s);
      e.hp = genHp;
      e.max = genHp;
      e.speed = 54 + zeroBasedIdx * 4;
      e.shoot = 2.4;
      e.enraged = false;
      e.missionTarget = true;
      e.missionTargetIdx = zeroBasedIdx + 1;
      e.missionTargetName = targetName;
    }

    // Escort guard formation around the Enemy General
    const escortCount = 3 + zeroBasedIdx;
    for (let i = 0; i < escortCount; i++) {
      const escortAng = (i / escortCount) * Math.PI * 2;
      this.birth(
        i % 2 === 0 ? "riot" : "conscript",
        clamp(x + Math.cos(escortAng) * 84, 120, 3600 - 120),
        clamp(y + Math.sin(escortAng) * 84, 120, 3600 - 120),
      );
    }
    if (zeroBasedIdx >= 1) {
      this.birth("bukhanka", clamp(x + 95, 120, 3480), clamp(y - 60, 120, 3480));
    }

    synth.siren();
    this.ctx.shakeCam(280, 0.015);
    this.ctx.floater(
      this.ctx.player.x,
      this.ctx.player.y - 72,
      `[!] TARGET ${zeroBasedIdx + 1}/${mission.targetCount}: ${targetName}!`,
      "#facc15",
    );
    if (this.ctx.banner) {
      this.ctx.banner(`TARGET GENERAL DEPLOYED: ${targetName}`, "#facc15");
    }
  }

  spawnBoss(targetName?: string, asMissionTarget = false, targetIdx = 1) {
    this.ensureFreeSlots(18);
    const cam = this.ctx.cam;
    const dist = (Math.max(cam.width, cam.height) * 0.58) / cam.zoom;
    const ang = Math.random() * Math.PI * 2;
    const { x, y } = computeSafeBossSpawnPoint(
      this.ctx.player.x,
      this.ctx.player.y,
      dist,
      ang,
      3600,
      160,
      290,
    );

    const s = this.birth("boss", x, y);
    if (s) {
      this.currentBossSprite = s;
      if (asMissionTarget) {
        const e = this.ed(s);
        e.missionTarget = true;
        e.missionTargetIdx = targetIdx;
        e.missionTargetName = targetName ?? "INFLATABLE S-400 DECOY BATTERY";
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
      `[!] WARNING: ${targetName ?? "INFLATABLE S-400"} DEPLOYED!`,
      "#ff3333",
    );
    if (this.ctx.banner)
      this.ctx.banner("INFLATABLE S-400 DETECTED - FLANNEL RAM PUNCTURES ARMOR!", "#ff3333");
  }

  spawnPrigozhin() {
    this.ensureFreeSlots(25);
    const cam = this.ctx.cam;
    const dist = (Math.max(cam.width, cam.height) * 0.52) / cam.zoom;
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
      this.ctx.banner("[!] TARGET SPOTTED: BIG ZOMBIE PRIGOZHIN CLONE!", "#ff0054");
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
      delete e.mechLastAttack;
      e.summonCd = 11.5;
      e.phraseCd = 3.2;
      e.enraged = false;
      const missionId = this.ctx.getMissionId();
      if (!this.endlessMode && canSpawnPutinMech(missionId)) {
        const mission = getMissionDef(missionId);
        e.missionTarget = true;
        e.missionTargetIdx = 1;
        e.missionTargetName = mission.targetNames[0] ?? "MECHA-VLAD MK-Z (BATTLE MECH)";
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
      "[!!] COLOSSAL MECHA-VLAD MK-Z DEPLOYED!",
      "#ff2e42",
    );
    if (this.ctx.comic)
      this.ctx.comic(
        this.ctx.player.x,
        this.ctx.player.y - 130,
        "MINI-NUKES, TABLE STOMP & VULCANS ARMED!",
        "#bef264",
      );
    if (this.ctx.banner)
      this.ctx.banner(
        "[NUKE] COLOSSAL PUTIN BATTLE MECH INCOMING: EVADE MINI-NUKES, STOMPS & VULCANS!",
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
      this.ctx.floater(s.x, s.y - 114, "[★ КАТЮША] ROLLING CARPET!", "#ff4d4d");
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
      this.ctx.floater(s.x, s.y - 114, "[SMOKE] BELOMORKANAL FOG WALL!", "#cbd5e1");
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
      this.ctx.floater(s.x, s.y - 114, ">> BEEP BEEP! KATYUSHA DRIFT!", "#ffd60a");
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
      this.ctx.floater(s.x, s.y - 114, "[!!] НУ, ПОГОДИ! HURRICANE!", "#ff0054");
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
      this.ctx.floater(s.x, s.y - 92, "[CIGAR] BELOMORKANAL TOSS!", "#fb923c");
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
      this.ctx.floater(s.x, s.y - 92, "[★] SHOULDER KATYUSHA TUBE!", "#ff4d4d");
      e.volokovTubeAim = Math.atan2(ty - (s.y - 16), tx - s.x);
    } else if (attack === "wolf_pounce") {
      synth.wolfGrowl();
      this.ctx.floater(s.x, s.y - 92, ">> НУ, ПОГОДИ! WOLF POUNCE!", "#ffd60a");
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
    e.volokovStaggerT = VOLOKOV_STAGGER_DURATION_SEC;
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
   * 1) Disperses cigarette smoke clouds within blast radius & instantly wipes lingering haze.
   * 2) Staggers Volokov if he is winding up a Drift Charge or Wolf Pounce within blast range.
   */
  onArticle5Ambush(
    blastX: number,
    blastY: number,
    blastRadius: number,
  ): { clearedSmoke: number; staggeredVolokov: boolean } {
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
    return { clearedSmoke, staggeredVolokov };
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
    const hp =
      kind === "volokov"
        ? Math.round(3500 * pressure)
        : kind === "mech"
          ? Math.round(3600 * pressure)
          : kind === "prigozhin"
            ? Math.round(2200 * pressure)
            : kind === "boss"
              ? Math.round((460 + this.bossCount * 260) * pressure)
              : kind === "general"
                ? computeGeneralHp(pressure)
                : kind === "turtle"
                  ? 48 * pressure
                  : kind === "mtlb"
                    ? 42 * pressure
                    : kind === "riot"
                      ? 34 * pressure
                      : kind === "bear"
                        ? 36 * pressure
                        : kind === "bukhanka"
                          ? 32 * pressure
                          : kind === "cart"
                            ? 21 * pressure
                            : kind === "scooter"
                              ? 17 * pressure
                              : kind === "kamikaze"
                                ? 13 * pressure
                                : kind === "dog"
                                  ? 18 * pressure
                                  : kind === "ninja"
                                    ? 16 * pressure
                                    : kind === "tiktok"
                                      ? 19 * pressure
                                      : 14 * pressure;
    const height =
      kind === "volokov"
        ? VOLOKOV_DISPLAY_HEIGHT
        : kind === "mech"
          ? MECH_DISPLAY_HEIGHT
          : kind === "prigozhin"
            ? 165
            : kind === "boss"
              ? 134
              : kind === "general"
                ? 102
                : kind === "mtlb"
                  ? 92
                  : kind === "turtle"
                    ? 88
                    : kind === "bear"
                      ? 86
                      : kind === "bukhanka"
                        ? 82
                        : kind === "cart"
                          ? 78
                          : kind === "riot"
                            ? 78
                            : kind === "scooter"
                              ? 72
                              : kind === "kamikaze"
                                ? 58
                                : kind === "dog"
                                  ? 66
                                  : kind === "ninja"
                                    ? 64
                                    : kind === "tiktok"
                                      ? 70
                                      : 68;
    const baseTex = KIND_TEX[kind];
    const initDir = kind === "boss" ? "l" : "r";
    const initTex = s.scene.textures.exists(`${baseTex}_${initDir}_0`)
      ? `${baseTex}_${initDir}_0`
      : baseTex;
    this.ctx.dress(
      s,
      initTex,
      height,
      kind === "volokov"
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
                  : 0.36,
    );
    const e = this.ed(s);
    e.kind = kind;
    e.hp = hp;
    e.max = hp;
    e.speed =
      kind === "volokov"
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
                      : kind === "bukhanka"
                        ? 88
                        : kind === "bear"
                          ? 118
                          : kind === "cart"
                            ? 140
                            : kind === "scooter"
                              ? 146
                              : kind === "kamikaze"
                                ? 158
                                : kind === "dog"
                                  ? 126
                                  : kind === "ninja"
                                    ? 148
                                    : kind === "tiktok"
                                      ? 68
                                      : 78;
    const touchBase =
      kind === "volokov"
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
    e.touch = touchBase * dmgScale;
    e.id = this.eid++;
    e.axis = Math.random() < 0.5 ? "h" : "v";
    e.face = Math.random() < 0.5 ? -1 : 1;
    e.shoot = kind === "ninja" ? 1.1 + Math.random() * 0.8 : 0.45 + Math.random() * 0.6;
    e.hitCd = 0;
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
    if (kind === "volokov") {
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
    shield.setScale(76 / Math.max(1, shield.height));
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
        }
      }
    }

    this.spawnAcc += dt;
    const rateMul = this.endlessMode ? 1.2 : mission.spawnRateMul;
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

    // Specialized Squad Rushes (strictly filtered to the mission's Unit Roster)
    this.swarmAcc -= dt;
    if (this.swarmAcc <= 0) {
      this.swarmAcc = clamp((13.0 - timeSurvived * 0.02) / rateMul, 6.5, 13.0);
      const rushKind = pickMissionSquadRush(
        mission,
        timeSurvived,
        this.rushTickIdx++,
        this.endlessMode,
      );
      if (rushKind === "dog_pack") {
        this.spawnBatch("dog", 4, cap);
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          ">> K9 RECON PACK INBOUND!",
          "#ffd6a0",
        );
      } else if (rushKind === "kamikaze_swarm") {
        this.spawnBatch("kamikaze", 6, cap);
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          "[!] KAMIKAZE SWARM DIVE!",
          "#ff4d4d",
        );
      } else if (rushKind === "cart_motorcade") {
        this.spawnBatch("cart", 5, cap);
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          ">> GOLF CART MOTORCADE!",
          "#ffd60a",
        );
      } else if (rushKind === "riot_phalanx") {
        this.spawnBatch("riot", 4, cap);
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          "[#] RIOT SHIELD PHALANX!",
          "#64dfdf",
        );
      } else if (rushKind === "bear_cavalry") {
        this.spawnBatch("bear", 4, cap);
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          ">> COSSACK BEAR CAVALRY CHARGE!",
          "#fb923c",
        );
      } else if (rushKind === "turtle_squadron") {
        this.spawnBatch("turtle", 3, cap);
        this.spawnBatch("kamikaze", 4, cap);
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          "[!] TURTLE TANK SQUADRON!",
          "#72efdd",
        );
      } else if (rushKind === "general_assault") {
        this.spawnBatch("general", 1, cap);
        this.spawnBatch("bear", 2, cap);
        this.spawnBatch("conscript", 4, cap);
        this.spawnBatch("riot", 2, cap);
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          "* FAT GENERAL COMMANDING ASSAULT!",
          "#facc15",
        );
      } else if (rushKind === "mtlb_column") {
        this.spawnBatch("mtlb", 2, cap);
        this.spawnBatch("bukhanka", 2, cap);
        this.spawnBatch("conscript", 3, cap);
        this.ctx.floater(
          this.ctx.player.x,
          this.ctx.player.y - 45,
          ">> MT-LB MECHANIZED COLUMN!",
          "#38bdf8",
        );
      } else {
        this.spawnBatch("bukhanka", 2, cap);
        this.spawnBatch("riot", 2, cap);
        this.spawnBatch("conscript", 4, cap);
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
              this.ctx.floater(px, py - 48, "[NUKE] ATOMIC BLAST!", "#bef264");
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
            this.ctx.floater(px, py - 38, "[NUKE] FALLOUT!", "#a3e635");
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
            this.ctx.floater(px, py - 42, "*COUGH* BLINDING SMOKE!", "#cbd5e1");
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

  tickEnemies(dt: number) {
    this.tickMiniNukes(dt);
    this.tickKatyushaAndSmoke(dt);
    const lure = this.ctx.decoy.active;
    const isStealth = this.ctx.isStealth();
    const timeSurvived = this.ctx.getTimeSurvived();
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
      if (s.active && this.ed(s).kind === "general") {
        this.activeGenerals.push(s);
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
        e.kind !== "volokov"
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
              ce.kind === "volokov"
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
              this.ctx.floater(victim.x, victim.y - 26, "STAMPEDE!", "#ff9e00");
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
        // BIG ZOMBIE PRIGOŽIN CLONE AI & HARDCORE TELEGRAPHED ATTACKS
        const desired = Math.atan2(dy, dx);
        e.aim = this.turnToward(e.aim, desired, 2.1 * dt);
        const currentSpeed =
          (e.enraged ? e.speed * 1.4 : e.speed) * speedScale * (lure ? 1.25 : 1.0);
        vx = Math.cos(e.aim) * currentSpeed;
        vy = Math.sin(e.aim) * currentSpeed;
        e.face = vx < 0 ? -1 : 1;

        // Check for Enrage Phase (<= 60% HP on Hardcore)
        if (!e.enraged && e.hp <= e.max * 0.6) {
          e.enraged = true;
          synth.prigozhinRoar();
          this.ctx.shakeCam(340, 0.022);
          this.ctx.floater(s.x, s.y - 80, "[!] ZOMBIE PRIGOZHIN ENRAGED!", "#ff0054");
          if (this.ctx.comic) {
            this.ctx.comic(
              s.x,
              s.y - 110,
              "SHOIGU! GERASIMOV! WHERE IS THE AMMUNITION?!",
              "#ff3333",
            );
          }
        }

        // Shouting Iconic Floaters
        if (e.phraseCd !== undefined) {
          e.phraseCd -= dt;
          if (e.phraseCd <= 0) {
            e.phraseCd = 4.2 + Math.random() * 2.8;
            const quotes = [
              "WHERE IS THE AMMUNITION?!",
              "SHOIGU! GERASIMOV!",
              "I NEED SHELLS, NOT FLANNEL!",
              "WAGNER ZOMBIE MARCH!",
              "MY SLEDGEHAMMER CRAVES STEEL!",
              "THE WASHING MACHINE IS MINE!",
            ];
            const q = quotes[Math.floor(Math.random() * quotes.length)]!;
            this.ctx.floater(s.x, s.y - 80, `"${q}"`, e.enraged ? "#ff1a1a" : "#39ff14");
          }
        }

        // Attack 1: Telegraphed Sledgehammer Ground Slam
        if (e.slamWindup !== undefined && e.slamWindup > 0) {
          e.slamWindup -= dt;
          vx *= 0.25;
          vy *= 0.25;
          if (e.slamWindup <= 0) {
            const sx = e.slamTargetX ?? s.x;
            const sy = e.slamTargetY ?? s.y;
            delete e.slamWindup;
            delete e.slamTargetX;
            delete e.slamTargetY;
            synth.explodeSound("finale", 1.9);
            this.ctx.shakeCam(290, 0.019);
            this.ctx.floater(sx, sy - 58, "[!] SLEDGEHAMMER SLAM!", "#ff3333");
            this.ctx.explode(sx, sy, 1.95, "finale");
            this.ctx.shockwave?.(sx, sy, 2.8, "ring_toxic");
            // Shockwave hits Pavel if inside the crimson danger ring (blocked by Flannel Stealth)
            const pdx = px - sx;
            const pdy = py - sy;
            if (pdx * pdx + pdy * pdy <= 175 * 175) {
              this.ctx.hurtPlayer(26 * this.damageScale(), false, true);
            }
          }
        } else if (e.slamCd !== undefined) {
          e.slamCd -= dt;
          if (e.slamCd <= 0) {
            e.slamCd = e.enraged ? 2.6 : 3.5;
            e.slamWindup = 0.85;
            e.slamTargetX = tx;
            e.slamTargetY = ty;
            this.ctx.floater(tx, ty - 52, "[!] SLAM INCOMING! DODGE!", "#ff3333");
          }
        }

        // Attack 2: 3-Crate Explosive Spread Throw
        e.shoot -= dt;
        if (e.shoot <= 0) {
          e.shoot = e.enraged ? 1.7 : 2.3;
          const ang = Math.atan2(ty - s.y, tx - s.x);
          for (let c = -1; c <= 1; c++) {
            const spread = ang + c * 0.24;
            const crate = this.ctx.shoot(
              s.x,
              s.y,
              spread,
              215,
              17 * this.damageScale(),
              1,
              false,
              "ammocrate",
              2.2,
              72,
              false,
            );
            crate?.setTint(e.enraged ? 0xff4422 : 0x88ff66);
          }
        }

        // Attack 3: Wagner Shock-Squad Summons
        if (e.summonCd !== undefined) {
          e.summonCd -= dt;
          if (e.summonCd <= 0) {
            e.summonCd = e.enraged ? 7.8 : 9.5;
            this.ctx.floater(s.x, s.y - 60, "[!] WAGNER CHARGE!", "#00f5d4");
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

        // Phase transitions: Overdrive (<=55% HP) and Reactor Meltdown Critical (<=25% HP)
        if (prevPhase === "normal" && (phase === "overdrive" || phase === "critical")) {
          e.enraged = true;
          synth.mechRoar();
          this.ctx.shockwave?.(s.x, s.y, 2.8, "ring_fire");
          this.ctx.shakeCam(380, 0.025);
          this.ctx.floater(s.x, s.y - 126, "[!] MECHA-VLAD NUCLEAR OVERDRIVE!", "#ff2e42");
          if (this.ctx.comic) {
            this.ctx.comic(s.x, s.y - 160, "RED-LINE NOVA & FASTER MINI-NUKES!", "#facc15");
          }
        }
        if (prevPhase !== "critical" && phase === "critical") {
          e.enraged = true;
          synth.nukeAlarm();
          this.ctx.shockwave?.(s.x, s.y, 3.2, "ring_nuke");
          this.ctx.shakeCam(420, 0.028);
          this.ctx.floater(s.x, s.y - 128, "[NUKE] CHERNOBYL REACTOR MELTDOWN!", "#bef264");
          if (this.ctx.comic) {
            this.ctx.comic(s.x, s.y - 162, "5x MINI-NUKES & MAXIMUM TANTRUM!", "#ff2e42");
          }
        }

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
            phase === "critical" ? [0x84cc16, 0xbef264, 0xff2e42] : [0xff9e00, 0xff2e42, 0xfacc15],
          );
        }

        if (e.phraseCd !== undefined) {
          e.phraseCd -= dt;
          if (e.phraseCd <= 0) {
            e.phraseCd = 4.6 + Math.random() * 2.4;
            const quotes = [
              "BEHOLD KREMLIN NUCLEAR ROBOTICS!",
              "THIS IS MY FINAL RED LINE #47!",
              "WASHING-MACHINE CHIPS AT 110%!",
              "STAY 20 METERS FROM MY TABLE!",
              "POCKET ATOMIC DIPLOMACY ENGAGED!",
            ];
            const q = quotes[Math.floor(Math.random() * quotes.length)]!;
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
              this.ctx.floater(px, py - 46, "[!] 20M TABLE SHOCKWAVE!", "#facc15");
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
            this.ctx.floater(s.x, s.y - 98, "[!] SARMAT BARRAGE!", "#ff4d4d");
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
              e.vulcanShotCd = phase === "critical" ? 0.055 : phase === "overdrive" ? 0.068 : 0.082;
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
            this.ctx.floater(s.x, s.y - 108, "[NUKE] RED-LINE NOVA!", "#ff2e42");
          }
        } else {
          // Cooldown between attacks -> pick next attack cleanly
          e.mechAttackCd = (e.mechAttackCd ?? 1.5) - dt;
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

        // Escort Reinforcements: Cossack Bear Rider + Kamikaze + OMON Riot Trooper
        if (e.summonCd !== undefined) {
          e.summonCd -= dt;
          if (e.summonCd <= 0) {
            e.summonCd = phase === "critical" ? 8.5 : phase === "overdrive" ? 10.0 : 12.0;
            this.ctx.floater(s.x, s.y - 96, "[!] KREMLIN GUARD DEPLOYED!", "#00f5d4");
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
          this.ctx.floater(s.x, s.y - 98, "[!!] KATYUSHA WRECKED! WOLF ON FOOT!", "#ff0054");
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
          this.ctx.floater(s.x, s.y - 118, "[!!] CHAIN-SMOKING KATYUSHA OVERDRIVE!", "#ffd60a");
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
            this.ctx.floater(s.x, s.y - 96, "[!] WOLF PACK ESCORT DEPLOYED!", "#ffd60a");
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
      } else if (e.kind === "cart" && !lure) {
        vx = e.vx * speedScale;
        vy = e.vy * speedScale;
        e.face = vx < 0 ? -1 : 1;
      } else if (e.kind === "scooter") {
        const weave = Math.sin(timeSurvived * 7.5 + e.id) * 0.32;
        const ang = Math.atan2(dy, dx) + weave;
        const pace = (lure ? 1.35 : 1) * speedScale;
        vx = Math.cos(ang) * e.speed * pace;
        vy = Math.sin(ang) * e.speed * pace;
        e.aim = ang;
        e.face = vx < 0 ? -1 : 1;
      } else if (e.kind === "bukhanka") {
        const desired = Math.atan2(dy, dx);
        e.aim = this.turnToward(e.aim, desired, 1.55 * dt);
        const pace = (lure ? 1.25 : 1) * speedScale;
        vx = Math.cos(e.aim) * e.speed * pace;
        vy = Math.sin(e.aim) * e.speed * pace;
        e.face = vx < 0 ? -1 : 1;
      } else if (e.kind === "mtlb") {
        const desired = Math.atan2(dy, dx);
        e.aim = this.turnToward(e.aim, desired, 1.05 * dt);
        vx = Math.cos(e.aim) * e.speed * bonus;
        vy = Math.sin(e.aim) * e.speed * bonus;
        e.face = vx < 0 ? -1 : 1;
        e.shoot -= dt;
        if (e.shoot <= 0) {
          e.shoot = 2.0 + Math.random() * 0.6;
          const fireAng = Math.atan2(ty - s.y, tx - s.x);
          for (const offset of [-0.1, 0.1]) {
            const shot = this.ctx.shoot(
              s.x + e.face * 18,
              s.y - 18,
              fireAng + offset,
              220,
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
      } else if (e.kind === "turtle") {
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
        e.shoot -= dt;
        if (e.shoot > 0.42) {
          const len = Math.sqrt(distSq) || 1;
          vx = (dx / len) * e.speed * speedScale;
          vy = (dy / len) * e.speed * speedScale;
          e.face = vx < 0 ? -1 : 1;
        } else if (e.shoot <= 0) {
          const ang = Math.atan2(ty - s.y, tx - s.x) + (Math.random() - 0.5) * 0.35;
          const shot = this.ctx.shoot(
            s.x,
            s.y,
            ang,
            200,
            10 * this.damageScale(),
            1,
            false,
            "bullet",
            1.45,
            0,
            false,
          );
          shot?.setTint(0xff5a36);
          e.shoot = 1.25 + Math.random() * 0.8;
        }
      } else if (e.kind === "riot") {
        const desired = Math.atan2(dy, dx);
        e.aim = this.turnToward(e.aim, desired, 0.85 * dt);
        const pace = (lure ? 1.15 : 1) * speedScale;
        vx = Math.cos(e.aim) * e.speed * pace;
        vy = Math.sin(e.aim) * e.speed * pace;
        e.face = vx < 0 ? -1 : 1;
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
        // Cossack Bear Cavalry Rider: rhythmic bounding gallop surge toward target (or honey-sweet washing machine decoy!)
        const desired = Math.atan2(dy, dx);
        e.aim = this.turnToward(e.aim, desired, 2.35 * dt);
        const gallopSurge = 1 + 0.22 * Math.max(0, Math.sin(timeSurvived * 7.2 + e.id));
        const pace = (lure ? 1.32 : 1) * speedScale * gallopSurge;
        vx = Math.cos(e.aim) * e.speed * pace;
        vy = Math.sin(e.aim) * e.speed * pace;
        e.face = vx < 0 ? -1 : 1;
      } else if (e.kind === "kamikaze") {
        const wob = Math.sin(timeSurvived * 10 + e.id) * 0.22;
        const ang = Math.atan2(dy, dx) + wob;
        const pace = (lure ? 1.3 : 1) * speedScale;
        vx = Math.cos(ang) * e.speed * pace;
        vy = Math.sin(ang) * e.speed * pace;
        e.aim = ang;
        e.face = vx < 0 ? -1 : 1;
      } else if (e.kind === "general") {
        // Fat Enemy Generals ignore the washing-machine loot lure, waddle steadily toward Pavel,
        // and bark orders to rally nearby soldiers forward faster!
        const pDx = px - s.x;
        const pDy = py - s.y;
        const desired = Math.atan2(pDy, pDx);
        e.aim = this.turnToward(e.aim, desired, 1.4 * dt);

        if (e.missionTarget && !e.enraged && e.hp > 0 && e.hp <= e.max * 0.5) {
          e.enraged = true;
          this.ctx.floater(s.x, s.y - 76, "GUARDS! PROTECT MY MEDALS!", "#ff6b6b");
        }

        const rallySurge = e.missionTarget && e.enraged ? 1.12 : 1;
        const genSpd = e.speed * rallySurge * speedScale * (isStealth ? 0.68 : 1);
        vx = Math.cos(e.aim) * genSpd;
        vy = Math.sin(e.aim) * genSpd;
        e.face = vx < 0 ? -1 : 1;

        e.cmdShoutCd = (e.cmdShoutCd ?? 3.5) - dt;
        if (e.cmdShoutCd <= 0) {
          e.cmdShoutCd = 4.5 + Math.random() * 2.5;
          const shout = lure
            ? ">> IGNORE THE WASHER! CHARGE!"
            : e.id % 3 === 0
              ? ">> FORWARD! FASTER!"
              : e.id % 3 === 1
                ? ">> NO RETREAT! ATTACK!"
                : ">> MOVE THOSE BOOTS!";
          this.ctx.floater(s.x, s.y - 62, shout, "#facc15");
        }

        // Mission Target Generals fire escalating parade-sidearm tracer bursts
        if (e.missionTarget) {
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

      if (e.kind === "boss") {
        e.shoot -= dt;
        if (e.shoot <= 0) {
          e.shoot = Math.max(1.5, 2.1 - this.bossCount * 0.15);
          const ang = Math.atan2(ty - s.y, tx - s.x);
          const rocketDmg = 16 * this.damageScale();
          // 3-Missile Fan Salvo (center homing SAM + 2 fast flanking rockets)
          const center = this.ctx.shoot(
            s.x,
            s.y,
            ang,
            170,
            rocketDmg,
            1,
            true,
            "rocket",
            2.8,
            0,
            false,
          );
          center?.setTint(0xff3333);
          for (const side of [-0.32, 0.32]) {
            const flank = this.ctx.shoot(
              s.x,
              s.y,
              ang + side,
              200,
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

      if (!s.active) continue;
      if (e.hitCd > 0) e.hitCd -= dt;
      // Rasputitsa mud bogs slow down grounded enemy infantry & vehicles by 45%!
      const bogged = e.kind !== "kamikaze" && !!this.ctx.isEnemyBogged?.(s.x, s.y);
      if (bogged) {
        vx *= 0.55;
        vy *= 0.55;
        if (Math.random() < 0.06) {
          this.ctx.puff?.(s.x, s.y + 18, "tire", 0.32, s.y - 2);
        }
      }
      const body = s.body as Phaser.Physics.Arcade.Body | null;
      if (!body) continue;
      body.setVelocity(vx, vy);

      // 2-Frame directional walk / tread / rotor animation + <50% HP battle-damage state switching
      // Directional sprites (_r_0 / _l_0) have upright stencils baked in, so setFlipX stays false!
      const baseTex = KIND_TEX[e.kind];
      const frameTex =
        e.kind === "volokov" && e.volokovStage === "dismounted"
          ? `volokov_foot_${e.face < 0 ? "l" : "r"}_${Math.floor(timeSurvived * 8 + e.id) % 2}`
          : getEnemyTextureKey(baseTex, e.kind, e.hp, e.max, timeSurvived, e.id, e.face);
      if (s.texture.key !== frameTex && s.scene.textures.exists(frameTex)) {
        s.setTexture(frameTex);
      }

      s.setFlipX(false);
      if (e.kind === "volokov" && (e.volokovStaggerT ?? 0) > 0) {
        // Cartoon dizzy wobble during Decoy Drift Crash stagger!
        s.setRotation(Math.sin(timeSurvived * 18) * 0.14);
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
        const gaitAmp = e.kind === "dog" ? 0.06 : isVeh ? 0.02 : 0.04;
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
      const showSniff = !showPanic && (e.kind === "dog" || e.kind === "ninja") && isStealth;
      if (showPanic || showLoot || showSniff) {
        const key = showPanic ? "panic" : showSniff ? "sniff" : "loot";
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

    // Panicked enemies are too busy fleeing in terror to attack General Pavel on contact!
    if ((e.panicT ?? 0) > 0) {
      return;
    }

    if ((e.kind === "mech" || e.kind === "volokov") && isStealth) {
      if (e.hitCd <= 0) {
        e.hitCd = 1.1;
        this.ctx.floater(enemy.x, enemy.y - 54, "* FLANNEL SABOTAGE! *", "#ffd60a");
        this.damageEnemy(enemy, 155 * this.pressure());
        if (this.ctx.shockwave) this.ctx.shockwave(enemy.x, enemy.y, 2.5);
        this.ctx.shakeCam(210, 0.016);
      }
      return;
    }

    if (e.kind === "prigozhin" && isStealth) {
      if (e.hitCd <= 0) {
        e.hitCd = 1.1;
        this.ctx.floater(enemy.x, enemy.y - 45, "* FLANNEL STRIKE! *", "#ffd60a");
        this.damageEnemy(enemy, 160 * this.pressure());
        if (this.ctx.shockwave) this.ctx.shockwave(enemy.x, enemy.y, 2.2);
        this.ctx.shakeCam(200, 0.015);
      }
      return;
    }

    if (e.kind === "boss" && isStealth) {
      if (e.hitCd > 0) return;
      e.hitCd = 0.9;
      const res = computeBossPunctureResult(e.hp, e.max);
      if (res.popped) {
        this.popBoss(enemy);
      } else {
        this.ctx.floater(enemy.x, enemy.y - 46, "S-400 PUNCTURED! (-35%)", "#00f5d4");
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

    if (e.kind === "dog" || e.kind === "ninja") {
      if (dashT > 0) return;
      if (isStealth && !canEnemyHarmInStealth(e.kind)) return;
      e.hitCd = 0.85;
      const hunterDmg = isStealth ? Math.max(1, e.touch * 0.75) : e.touch;
      this.ctx.hurtPlayer(hunterDmg, true, true);
      this.ctx.floater(
        this.ctx.player.x,
        this.ctx.player.y - 30,
        e.kind === "ninja" ? "SLASH!" : "CHOMP",
        e.kind === "ninja" ? "#ff4d6d" : "#ffd6a0",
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
    if (e.kind !== "cart" && e.kind !== "kamikaze") return;
    this.killEnemy(enemy, false);
  }

  damageEnemy(
    enemy: Phaser.Physics.Arcade.Sprite,
    amount: number,
    kx = 0,
    ky = 0,
    covertCrit = false,
  ) {
    if (!enemy.active) return;
    const e = this.ed(enemy);
    const isPanicked = (e.panicT ?? 0) > 0;
    const isVolokovStaggered = e.kind === "volokov" && (e.volokovStaggerT ?? 0) > 0;
    const vulnMul =
      computePanickedDamageMultiplier(isPanicked) *
      (isVolokovStaggered ? VOLOKOV_STAGGER_DAMAGE_MUL : 1);

    // Critical Hit tuning: 15% base, 35% on suppressed Covert BREN shots, surging to 38% during Ambush or Moto Dash!
    const crit = computeCritProfile(
      this.ctx.isAmbushActive() || this.ctx.getDashT() > 0,
      covertCrit,
    );
    const isCrit = Math.random() < crit.chance;
    const finalDmg = (isCrit ? amount * crit.multiplier : amount) * vulnMul;

    const prevHp = e.hp;
    e.hp -= finalDmg;
    const isVeh =
      e.kind === "turtle" || e.kind === "mtlb" || e.kind === "bukhanka" || e.kind === "cart";
    if (isVeh && prevHp >= e.max * 0.5 && e.hp > 0 && e.hp < e.max * 0.5) {
      this.ctx.floater(enemy.x, enemy.y - 34, "[!] COPE CAGE BREACHED!", "#ff5400");
      this.ctx.puff?.(enemy.x, enemy.y - 12, "smoke", 0.55, enemy.y + 2);
    } else if (e.kind === "general" && prevHp >= e.max * 0.5 && e.hp > 0 && e.hp < e.max * 0.5) {
      this.ctx.floater(enemy.x, enemy.y - 44, "* MEDALS SCATTERED!", "#facc15");
    } else if (e.kind === "bear" && prevHp >= e.max * 0.5 && e.hp > 0 && e.hp < e.max * 0.5) {
      this.ctx.floater(enemy.x, enemy.y - 38, "HOLD ON, MISHA!", "#fb923c");
    }
    const body = enemy.body as Phaser.Physics.Arcade.Body | null;
    const len = Math.hypot(kx, ky);
    if (
      len > 0.01 &&
      e.kind !== "boss" &&
      e.kind !== "prigozhin" &&
      e.kind !== "mech" &&
      e.kind !== "volokov" &&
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
        if ((e.kind === "prigozhin" || e.kind === "mech" || e.kind === "volokov") && e.enraged) {
          enemy.setTint(0xff5533);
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

    if (kind === "volokov") {
      this.volokovSprite = null;
    } else if (kind === "mech") {
      this.mechSprite = null;
    } else if (kind === "prigozhin") {
      this.prigozhinSprite = null;
    } else if (kind === "boss") {
      this.currentBossSprite = null;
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
    const isBoss = kind === "boss" || isPrigozhin || isMech || isVolokov;
    const isArmor = kind === "turtle" || kind === "mtlb";
    const isVeh = kind === "bukhanka" || kind === "cart" || kind === "scooter";
    const expStyle = selectExplosionStyleForEnemy(kind, popped);
    const expScale =
      isMech || isVolokov
        ? 3.5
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

    if (isVolokov) {
      this.ctx.shakeCam(640, 0.042);
      synth.katyushaBarrage();
      synth.explodeSound("artillery", 1.5);
      this.ctx.explode(x, y - 16, 1.85, "artillery");
      this.ctx.floater(x, y - 108, "* НУ, ПОГОДИ! GEN. VOLOKOV & KATYUSHA SCRAPPED! *", "#ffd60a");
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
      this.ctx.floater(x, y - 108, "* MECHA-VLAD MK-Z SCRAPPED! *", "#ffd60a");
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
      this.ctx.floater(x, y - 70, "* BIG ZOMBIE PRIGOZHIN DEFEATED! *", "#ffd60a");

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
      this.ctx.floater(x, y - 55, "* S-400 OBLITERATED! *", "#ffd60a");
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
      // Destroyed Bukhanka loaf van spills 2 panicked Mobiks from its rear doors!
      this.ctx.aoe(x, y, 80, 26, 100);
      this.ctx.shakeCam(110, 0.008);
      this.ctx.floater(x, y - 34, "BUKHANKA UNLOADED!", "#fbbf24");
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
        if (ik !== "boss" && ik !== "prigozhin" && ik !== "mech" && ik !== "volokov") {
          if (retreatFloaters < 10) {
            this.ctx.floater(inv.x, inv.y - 20, "RETREAT!", "#ffffff");
            retreatFloaters++;
          }
          this.killEnemy(inv, false, true);
        }
      }
    }

    // Commander / Heavy Armor Morale Collapse: destroying a General, tank, Bukhanka, or S-400 panics nearby infantry!
    if (!isPrigozhin && !isMech && !isVolokov && !triggeredMissionComplete) {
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
    this.ctx.floater(x, y - 40, "POP! ARTICLE 5 COMBO!", "#7af0ff");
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
      if (fromBehind) dmg *= 2.2;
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
    if (b.hit.length >= b.pierce) this.ctx.recycle(bullet);
  }
}
