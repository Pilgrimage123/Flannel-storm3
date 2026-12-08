import * as Phaser from "phaser";
import { synth } from "../audio";
import { isArmoredOrVehicleHostile } from "../bossDurability";
import type { ExplosionStyle } from "../fx/explosionProfiles";
import { isCovertWeapon } from "../rules";
import {
  getArtillerySpec,
  getBrenSpec,
  getCz75Spec,
  getDroneSpec,
  getFlagpoleSpec,
  getKegsSpec,
  getKnifeSpec,
  getLaserEyesSpec,
  getMlrsSpec,
  getMotoSpec,
  getSpySpec,
  getViktorSpec,
  getVortexSpec,
  WEAPON_BALANCE,
} from "../upgradeBalance";
import type { BData, Flame, Kind, Shell, WeaponId, WState } from "../types";

export interface WeaponContext {
  player: Phaser.Physics.Arcade.Sprite;
  getFaceX(): number;
  getDashX(): number;
  getDashY(): number;
  isStealth(): boolean;
  getDashT(): number;
  isAlive(): boolean;
  isAmbushActive(): boolean;
  fxGroup: Phaser.GameObjects.Group;
  dmgMul(): number;
  rateMul(): number;
  areaMul(): number;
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
  aoe(x: number, y: number, radius: number, damage: number, knock: number): void;
  explode(x: number, y: number, scale: number, style?: ExplosionStyle): void;
  sparks?(x: number, y: number, count?: number, colors?: readonly number[]): void;
  shakeCam(duration: number, intensity: number): void;
  findNearestEnemy(x: number, y: number, bossOk: boolean): Phaser.Physics.Arcade.Sprite | null;
  findCovertTarget?(x: number, y: number): Phaser.Physics.Arcade.Sprite | null;
  findClusterTarget?(): { x: number; y: number } | null;
  getRandomLivingEnemy(): Phaser.Physics.Arcade.Sprite | null;
  getLivingEnemies?(): readonly Phaser.Physics.Arcade.Sprite[];
  getEnemyCombatInfo?(enemy: Phaser.Physics.Arcade.Sprite): {
    kind: Kind;
    stageOrPhase?: string | number;
    isBoss: boolean;
  };
  damageEnemy?(
    enemy: Phaser.Physics.Arcade.Sprite,
    dmg: number,
    kx: number,
    ky: number,
    covertCrit?: boolean,
  ): void;
  stunEnemy?(enemy: Phaser.Physics.Arcade.Sprite, sec: number): void;
  floater?(x: number, y: number, text: string, color: string, scale?: number): void;
  drawMeleeArc?(
    x: number,
    y: number,
    angle: number,
    arcRad: number,
    radius: number,
    color: number,
    isStab?: boolean,
  ): void;
  delayedCall(delay: number, callback: () => void): void;
  weaponOverlayGfx?: Phaser.GameObjects.Graphics;
  triggerBeerRage?(sec: number): void;
  triggerFearAt?(x: number, y: number, radius: number, durationSec: number): void;
  pullEnemyToward?(
    enemy: Phaser.Physics.Arcade.Sprite,
    tx: number,
    ty: number,
    strength: number,
    dt: number,
  ): void;
  clearHostileBullets?(x: number, y: number, radius: number): number;
  findHostileBulletCluster?(
    originX: number,
    originY: number,
    maxRange: number,
  ): { x: number; y: number } | null;
  onBrenFire?(
    aimAngle: number,
    isAmbush: boolean,
    isCovert?: boolean,
  ): { muzzleX: number; muzzleY: number } | void;
}

export class WeaponSystem {
  private ctx: WeaponContext;
  weapons: WState[] = [{ id: "bren", level: 1, timer: 0.15 }];
  shells: Shell[] = [];
  flames: Flame[] = [];
  private brenVolleyCount = 0;
  private flagpoleSwingCount = 0;
  private flameAnimAcc = 0;
  private readonly meleeScratch: Phaser.Physics.Arcade.Sprite[] = [];
  private activeLaser = {
    active: false,
    life: 0,
    maxLife: 1,
    baseAng: 0,
    arcRad: 1.2,
    range: 280,
    tickDmg: 26,
    tickCd: 0,
    isLighthouse: false,
    mkv: false,
  };
  private readonly vortices: Array<{
    x: number;
    y: number;
    life: number;
    maxLife: number;
    radius: number;
    pullStrength: number;
    tickDmg: number;
    tickCd: number;
    rot: number;
  }> = [];
  private kegAngle = 0;
  private kegExpandT = 0;
  private kegBonkCount = 0;
  private readonly kegHitCds = new Map<number, number>();
  private readonly lightningArcs: Array<{ points: number[]; life: number }> = [];

  constructor(ctx: WeaponContext) {
    this.ctx = ctx;
  }

  reset() {
    this.weapons = [{ id: "bren", level: 1, timer: 0.15 }];
    this.shells = [];
    this.flames = [];
    this.brenVolleyCount = 0;
    this.flagpoleSwingCount = 0;
    this.flameAnimAcc = 0;
    this.meleeScratch.length = 0;
    this.activeLaser.active = false;
    this.activeLaser.life = 0;
    this.vortices.length = 0;
    this.kegAngle = 0;
    this.kegExpandT = 0;
    this.kegBonkCount = 0;
    this.kegHitCds.clear();
    this.lightningArcs.length = 0;
  }

  has(id: WeaponId) {
    return this.weapons.some((w) => w.id === id);
  }

  wlevel(id: WeaponId) {
    return this.weapons.find((w) => w.id === id)?.level ?? 0;
  }

  resetTimers() {
    for (const w of this.weapons) w.timer = 0;
  }

  tickWeapons(dt: number) {
    const stealth = this.ctx.isStealth();
    const dashing = this.ctx.getDashT() > 0;
    const rate = this.ctx.rateMul();
    for (const w of this.weapons) {
      // Only Covert Weapons (CZ BREN 2, FPV Drone Swarm) fire during Flannel Stealth.
      if (stealth && !isCovertWeapon(w.id)) continue;
      // Allow heavy support weapons (artillery, drones, MLRS) to keep firing during the flaming Moto Ambush Charge!
      if (dashing && (w.id === "bren" || w.id === "moto")) continue;
      w.timer -= dt * rate;
      if (w.timer > 0) continue;
      if (w.id === "bren") {
        const spec = getBrenSpec(w.level);
        if (stealth) {
          // Deliberate silenced marksman cadence in Flannel Stealth
          w.timer = spec.covertInterval;
          this.fireCovertBren(w.level);
        } else {
          // Snappy rapid-fire cadence for instant engagement
          w.timer = spec.interval;
          this.fireBren(w.level);
        }
      } else if (w.id === "artillery") {
        // Fast, thunderous cluster-seeking artillery support
        w.timer = getArtillerySpec(w.level).interval;
        this.dropShellOnCluster(w.level);
      } else if (w.id === "drone") {
        const spec = getDroneSpec(w.level);
        w.timer = spec.interval;
        for (let i = 0; i < spec.count; i++) this.launchDrone(w.level, false, stealth);
      } else if (w.id === "moto") {
        w.timer = getMotoSpec(w.level).interval;
        this.ghostBike(w.level);
      } else if (w.id === "mlrs") {
        w.timer = getMlrsSpec(w.level).interval;
        this.salvo(w.level);
      } else if (w.id === "knife") {
        w.timer = getKnifeSpec(w.level).interval;
        this.throwKnives(w.level, stealth);
      } else if (w.id === "spy") {
        const snapped = this.performSpySpecial(w.level, stealth);
        w.timer = snapped ? getSpySpec(w.level).interval : 0.16;
      } else if (w.id === "flagpole") {
        w.timer = getFlagpoleSpec(w.level).interval;
        this.swingFlagpole(w.level);
      } else if (w.id === "cz75") {
        w.timer = getCz75Spec(w.level).interval;
        this.fireCz75(w.level, stealth);
      } else if (w.id === "viktor") {
        w.timer = getViktorSpec(w.level).interval;
        this.fireViktorFlak(w.level);
      } else if (w.id === "lasereyes") {
        w.timer = getLaserEyesSpec(w.level).interval;
        this.startLaserSweep(w.level);
      } else if (w.id === "vortex") {
        w.timer = getVortexSpec(w.level).interval;
        this.spawnVortexSalvo(w.level);
      }
    }
  }

  tickProjectiles(dt: number) {
    // Tick falling artillery shells
    for (let i = this.shells.length - 1; i >= 0; i--) {
      const sh = this.shells[i]!;
      sh.life -= dt;
      const p = 1 - Math.max(0, sh.life) / 0.42;
      sh.sprite.setPosition(sh.x, sh.y - (1 - p) * 110);
      if (sh.life <= 0) {
        const expScale = sh.r > 92 ? 1.85 : 1.45;
        this.ctx.explode(sh.x, sh.y, expScale, "artillery");
        this.ctx.aoe(sh.x, sh.y, sh.r, sh.dmg, 135);
        this.ctx.shakeCam(sh.r > 92 ? 185 : 130, sh.r > 92 ? 0.012 : 0.0085);
        synth.explodeSound("artillery", expScale);
        sh.sprite.setActive(false).setVisible(false);
        this.shells.splice(i, 1);
      }
    }

    // Tick thermobaric flame patches with crisp 3-frame pixel flicker & rising embers
    this.flameAnimAcc += dt;
    const flameFrame = Math.floor(this.flameAnimAcc * 12) % 3;
    for (let i = this.flames.length - 1; i >= 0; i--) {
      const f = this.flames[i]!;
      f.life -= dt;
      f.tick -= dt;
      const texKey = `flame_${(flameFrame + i) % 3}`;
      if (f.sprite.texture.key !== texKey && f.sprite.scene.textures.exists(texKey)) {
        f.sprite.setTexture(texKey);
      }
      f.sprite.setAlpha(Math.max(0, Math.min(1, f.life)));
      if (f.tick <= 0) {
        f.tick = 0.2;
        this.ctx.aoe(f.x, f.y, f.r, f.dps * 0.2, 18);
        if (Math.random() < 0.38) {
          this.ctx.sparks?.(f.x, f.y - 6, 2, [0xffd60a, 0xff5400, 0xfff3b0]);
        }
      }
      if (f.life <= 0) {
        f.sprite.setActive(false).setVisible(false);
        this.flames.splice(i, 1);
      }
    }

    // Tick & draw Laser-Eyed Pavel, Spin-Cycle Singularity, Chained Pilsner Kegs, and Static Lightning
    const gfx = this.ctx.weaponOverlayGfx;
    gfx?.clear();
    this.tickLaserEyes(dt, gfx);
    this.tickVortices(dt, gfx);
    this.tickKegs(dt, gfx);
    this.tickLightningArcs(dt, gfx);
  }

  private fireCovertBren(level: number) {
    const target =
      this.ctx.findCovertTarget?.(this.ctx.player.x, this.ctx.player.y) ??
      this.ctx.findNearestEnemy(this.ctx.player.x, this.ctx.player.y, true);
    if (!target) return;

    const spec = getBrenSpec(level);
    const baseAng = Math.atan2(target.y - this.ctx.player.y, target.x - this.ctx.player.x);
    const dmg = spec.damage * this.ctx.dmgMul() * spec.covertMul;
    const pierce = spec.covertPierce;
    const fired = this.ctx.onBrenFire?.(baseAng, false, true);
    const sx = fired ? fired.muzzleX : this.ctx.player.x;
    const sy = fired ? fired.muzzleY : this.ctx.player.y;

    const shot = this.ctx.shoot(sx, sy, baseAng, 760, dmg, pierce, false, "bullet", 0.88, 0);
    if (shot) {
      shot.setTint(0x5ce1e6);
      const bd = shot.getData("bd") as BData | undefined;
      if (bd) {
        bd.bypassRiotShield = true;
        bd.covertCrit = true;
      }
    }
    synth.suppressedShoot();
  }

  private fireBren(level: number) {
    const target = this.ctx.findNearestEnemy(this.ctx.player.x, this.ctx.player.y, false);
    const faceX = this.ctx.getFaceX();
    const baseAng = target
      ? Math.atan2(target.y - this.ctx.player.y, target.x - this.ctx.player.x)
      : faceX < 0
        ? Math.PI
        : 0;

    const spec = getBrenSpec(level);
    const mul = this.ctx.dmgMul();
    const isAmbush = this.ctx.isAmbushActive();
    const pierce = isAmbush ? spec.ambushPierce : spec.pierce;
    const baseDmg = spec.damage * mul;
    const speed = isAmbush ? 720 : 650;
    this.brenVolleyCount += 1;

    const fired = this.ctx.onBrenFire?.(baseAng, isAmbush);
    const sx = fired ? fired.muzzleX : this.ctx.player.x;
    const sy = fired ? fired.muzzleY : this.ctx.player.y;

    // MK.V Overclocked explosive uranium tracer every 3rd burst!
    const isExplosiveTracer = level >= 5 && this.brenVolleyCount % spec.mkvTracerEvery === 0;
    const centerAoe = isExplosiveTracer ? spec.mkvTracerAoe * this.ctx.areaMul() : 0;
    const centerDmg = isExplosiveTracer ? baseDmg * spec.mkvTracerMul : baseDmg;

    // Snappy double-tap or quad-barrage from live rifle muzzle
    const primary = this.ctx.shoot(
      sx,
      sy,
      baseAng,
      speed,
      centerDmg,
      pierce,
      false,
      "bullet",
      0.78,
      centerAoe,
    );
    if (isExplosiveTracer) primary?.setTint(0x00f5d4);

    const followUpMul = level >= 2 ? spec.followUpMul : isAmbush ? spec.ambushL1FollowUpMul : 0;
    if (followUpMul > 0) {
      this.ctx.delayedCall(45, () => {
        if (!this.ctx.isAlive() || this.ctx.isStealth()) return;
        const followAng = baseAng + (Math.random() - 0.5) * 0.07;
        const f2 = this.ctx.onBrenFire?.(followAng, isAmbush);
        this.ctx.shoot(
          f2 ? f2.muzzleX : this.ctx.player.x,
          f2 ? f2.muzzleY : this.ctx.player.y,
          followAng,
          speed,
          baseDmg * followUpMul,
          pierce,
          false,
          "bullet",
          0.78,
          0,
        );
      });
    }

    if (spec.sidePairs >= 1) {
      this.ctx.shoot(
        sx,
        sy,
        baseAng + 0.16,
        speed,
        baseDmg * spec.sideMul,
        pierce,
        false,
        "bullet",
        0.78,
        0,
      );
      this.ctx.shoot(
        sx,
        sy,
        baseAng - 0.16,
        speed,
        baseDmg * spec.sideMul,
        pierce,
        false,
        "bullet",
        0.78,
        0,
      );
    }

    if (spec.sidePairs >= 2) {
      // Overclocked MK.V 5-round uranium fan
      this.ctx.shoot(
        sx,
        sy,
        baseAng + 0.3,
        speed,
        baseDmg * spec.sideMul,
        pierce,
        false,
        "bullet",
        0.78,
        0,
      );
      this.ctx.shoot(
        sx,
        sy,
        baseAng - 0.3,
        speed,
        baseDmg * spec.sideMul,
        pierce,
        false,
        "bullet",
        0.78,
        0,
      );
    }

    if (isAmbush) synth.tracer();
    else synth.shoot();
  }

  private dropShellOnCluster(level: number) {
    const cluster = this.ctx.findClusterTarget?.() ?? this.ctx.getRandomLivingEnemy();
    if (!cluster) return;
    const spec = getArtillerySpec(level);
    const dmg = spec.damage * this.ctx.dmgMul();
    const r = spec.radius * this.ctx.areaMul();
    this.queueShell(cluster.x, cluster.y, r, dmg);

    // Level 3+ drops a second shell on another active target!
    if (spec.shells >= 2) {
      this.ctx.delayedCall(150, () => {
        if (!this.ctx.isAlive()) return;
        const second = this.ctx.getRandomLivingEnemy();
        if (second)
          this.queueShell(
            second.x,
            second.y,
            r * spec.secondShellRadiusMul,
            dmg * spec.secondShellDmgMul,
          );
      });
    }

    // Level 5 MK.V drops a 3rd heavy cluster shell!
    if (spec.shells >= 3) {
      this.ctx.delayedCall(300, () => {
        if (!this.ctx.isAlive()) return;
        const third = this.ctx.findClusterTarget?.() ?? this.ctx.getRandomLivingEnemy();
        if (third)
          this.queueShell(
            third.x + (Math.random() - 0.5) * 44,
            third.y + (Math.random() - 0.5) * 44,
            r,
            dmg * spec.thirdShellDmgMul,
          );
      });
    }
  }

  barrage(x: number, y: number, area: number, mul: number) {
    const level = this.wlevel("artillery");
    const dmg = (48 + level * 14) * mul;
    const r = (66 + level * 4) * area;
    const ringCount = level >= 5 ? 12 : 10;
    // Massive encirclement ring plus devastating center orbital strike
    for (let i = 0; i < ringCount; i++) {
      const a = (i / ringCount) * Math.PI * 2;
      this.queueShell(x + Math.cos(a) * 96, y + Math.sin(a) * 96, r, dmg);
    }
    this.ctx.delayedCall(190, () => {
      if (!this.ctx.isAlive()) return;
      this.queueShell(x, y, r * 1.55, dmg * 1.9);
    });
  }

  queueShell(x: number, y: number, r: number, dmg: number) {
    const sprite = this.ctx.fxGroup.get(x, y - 100, "shell") as Phaser.GameObjects.Sprite | null;
    if (!sprite) {
      this.ctx.delayedCall(380, () => {
        if (this.ctx.isAlive()) this.ctx.aoe(x, y, r, dmg, 130);
      });
      return;
    }
    sprite.setTexture("shell");
    sprite.clearTint();
    sprite.setRotation(0);
    sprite.setAlpha(1);
    sprite.setActive(true).setVisible(true).setDepth(3500);
    sprite.setScale(1.1);
    this.shells.push({ sprite, life: 0.42, x, y, r, dmg });
  }

  private launchDrone(level: number, turbo: boolean, covert = false) {
    let ang = Math.random() * Math.PI * 2;
    if (covert) {
      const target = this.ctx.findCovertTarget?.(this.ctx.player.x, this.ctx.player.y);
      if (target) {
        ang =
          Math.atan2(target.y - this.ctx.player.y, target.x - this.ctx.player.x) +
          (Math.random() - 0.5) * 0.55;
      }
    }
    const spec = getDroneSpec(level);
    const dmg = spec.damage * this.ctx.dmgMul() * (turbo ? spec.turboDmgMul : 1);
    const aoe = spec.aoe * this.ctx.areaMul();
    this.ctx.shoot(
      this.ctx.player.x,
      this.ctx.player.y,
      ang,
      turbo ? 370 : 285,
      dmg,
      1,
      true,
      "drone",
      turbo ? 3.5 : 4.0,
      aoe,
    );
  }

  swarm(x: number, y: number, mul: number) {
    const level = this.wlevel("drone");
    const count = 10 + level * 2;
    const aoe = 58 + level * 5;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      this.ctx.shoot(x, y, ang, 350, (23 + level * 6.5) * mul, 1, true, "drone", 4.0, aoe);
    }
  }

  private ghostBike(level: number) {
    const dx = this.ctx.getDashX();
    const dy = this.ctx.getDashY();
    const nearest = this.ctx.findNearestEnemy(this.ctx.player.x, this.ctx.player.y, true);
    const faceX = this.ctx.getFaceX();
    const ang = nearest
      ? Math.atan2(nearest.y - this.ctx.player.y, nearest.x - this.ctx.player.x)
      : Math.hypot(dx, dy) > 0.05
        ? Math.atan2(dy, dx)
        : faceX < 0
          ? Math.PI
          : 0;
    const spec = getMotoSpec(level);
    const dmg = spec.damage * this.ctx.dmgMul();
    const offsets = spec.bikes >= 3 ? [-0.22, 0, 0.22] : spec.bikes === 2 ? [-0.14, 0.14] : [0];
    for (const off of offsets) {
      this.ctx.shoot(
        this.ctx.player.x,
        this.ctx.player.y,
        ang + off,
        480,
        dmg,
        spec.pierce,
        false,
        "moto",
        1.8,
        spec.aoe,
      );
    }
    synth.moto();
  }

  private salvo(level: number) {
    const spec = getMlrsSpec(level);
    const n = spec.rockets;
    const dmg = spec.damage * this.ctx.dmgMul();
    const nearest = this.ctx.findNearestEnemy(this.ctx.player.x, this.ctx.player.y, true);
    const faceX = this.ctx.getFaceX();
    const baseAng = nearest
      ? Math.atan2(nearest.y - this.ctx.player.y, nearest.x - this.ctx.player.x)
      : faceX < 0
        ? Math.PI
        : 0;
    const perpX = -Math.sin(baseAng);
    const perpY = Math.cos(baseAng);

    for (let i = 0; i < n; i++) {
      const idx = i - (n - 1) / 2;
      const sx = this.ctx.player.x + perpX * idx * 14;
      const sy = this.ctx.player.y + perpY * idx * 14;
      const ang = baseAng + idx * 0.065;
      const rocket = this.ctx.shoot(
        sx,
        sy,
        ang,
        420,
        dmg,
        spec.pierce,
        false,
        "rocket",
        1.65,
        spec.aoe,
      );
      if (level >= 5 && rocket && i % spec.mkvIgniteEvery === 0) {
        // Mark MK.V saturation rockets to ignite burning craters on expiration/impact
        rocket.setData("igniteFlame", true);
        rocket.setTint(0xff9e00);
      }
    }
    synth.shoot();
  }

  spawnFlamePatch(x: number, y: number, r: number, dps: number, life = 2.6, scale = 1.15) {
    if (this.flames.length >= 28) return;
    const fx = this.ctx.fxGroup.get(x, y, "flame") as Phaser.GameObjects.Sprite | null;
    if (!fx) return;
    const flameKey = fx.scene.textures.exists("flame_0") ? "flame_0" : "flame";
    fx.setTexture(flameKey);
    fx.clearTint();
    fx.setRotation(0);
    fx.setAlpha(1);
    fx.setActive(true).setVisible(true).setPosition(x, y).setDepth(6);
    fx.setScale(scale);
    this.flames.push({
      sprite: fx,
      life,
      x,
      y,
      r,
      dps,
      tick: 0,
    });
  }

  blanket(x: number, y: number, area: number, mul: number) {
    const level = this.wlevel("mlrs");
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const dist = 32 + (i % 3) * 44;
      const px = x + Math.cos(a) * dist;
      const py = y + Math.sin(a) * dist;
      if (i % 2 === 0) {
        this.ctx.explode(px, py, 0.95 * area, "vehicle");
      }
      this.spawnFlamePatch(px, py, 56 * area, (34 + level * 8) * mul, 3.6, 1.25 * area);
    }
  }

  private throwKnives(level: number, stealth: boolean) {
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const target = stealth
      ? (this.ctx.findCovertTarget?.(px, py) ?? this.ctx.findNearestEnemy(px, py, true))
      : this.ctx.findNearestEnemy(px, py, true);
    const faceX = this.ctx.getFaceX();
    const baseAng = target ? Math.atan2(target.y - py, target.x - px) : faceX < 0 ? Math.PI : 0;
    const spec = getKnifeSpec(level);
    const n = spec.blades;
    const pierce = spec.pierce;
    const stealthMul = stealth ? spec.stealthMul : 1.0;
    const dmg = spec.damage * this.ctx.dmgMul() * stealthMul;
    for (let i = 0; i < n; i++) {
      const spread = (i - (n - 1) / 2) * spec.spreadRad;
      const k = this.ctx.shoot(
        px,
        py,
        baseAng + spread,
        780,
        dmg,
        pierce,
        false,
        "knife_proj",
        0.95,
        0,
      );
      if (k && stealth) {
        k.setTint(0x5ce1e6);
        const bd = k.getData("bd") as BData | undefined;
        if (bd) bd.covertCrit = true;
      }
    }
    synth.knifeThrow();
  }

  ambushKnives(x: number, y: number, mul: number) {
    const level = Math.max(1, this.wlevel("knife"));
    const count = level >= 5 ? 12 : 8 + level;
    const dmg = (28 + level * 8) * mul;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const k = this.ctx.shoot(x, y, ang, 820, dmg, 3, false, "knife_proj", 0.95, 0);
      if (k) {
        k.setTint(0xffd60a);
        const bd = k.getData("bd") as BData | undefined;
        if (bd) bd.covertCrit = true;
      }
    }
    synth.knifeThrow();
  }

  private performSpySpecial(
    level: number,
    stealth: boolean,
    rangeOverride?: number,
    maxOverride?: number,
  ): boolean {
    const living = this.ctx.getLivingEnemies?.();
    if (!living || living.length === 0 || !this.ctx.damageEnemy) return false;
    const spec = getSpySpec(level);
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const range = rangeOverride ?? spec.range;
    const rangeSq = range * range;

    this.meleeScratch.length = 0;
    for (let i = 0; i < living.length; i++) {
      const s = living[i]!;
      if (!s.active) continue;
      const dx = s.x - px;
      const dy = s.y - py;
      if (dx * dx + dy * dy <= rangeSq) {
        this.meleeScratch.push(s);
      }
    }
    if (this.meleeScratch.length === 0) return false;

    const maxTargets = maxOverride ?? spec.maxTargets;
    const baseDmg = spec.damage * this.ctx.dmgMul() * (stealth ? spec.stealthMul : 1.0);
    let snapped = 0;

    while (snapped < maxTargets && this.meleeScratch.length > 0) {
      let bestIdx = 0;
      let bestDistSq = Infinity;
      for (let i = 0; i < this.meleeScratch.length; i++) {
        const s = this.meleeScratch[i]!;
        const dx = s.x - px;
        const dy = s.y - py;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestIdx = i;
        }
      }
      const target = this.meleeScratch[bestIdx]!;
      this.meleeScratch[bestIdx] = this.meleeScratch[this.meleeScratch.length - 1]!;
      this.meleeScratch.pop();

      const info = this.ctx.getEnemyCombatInfo?.(target);
      const armoredMul =
        info && isArmoredOrVehicleHostile(info.kind, info.stageOrPhase) ? 0.5 : 1.0;
      const finalDmg = baseDmg * armoredMul;
      const dx = target.x - px;
      const dy = target.y - py;
      this.ctx.damageEnemy(target, finalDmg, dx * 0.15, dy * 0.15, stealth);
      this.ctx.stunEnemy?.(target, 0.45);
      this.ctx.sparks?.(target.x, target.y - 10, 6, [0x5ce1e6, 0xffffff, 0xffd60a]);
      this.ctx.floater?.(
        target.x,
        target.y - 28,
        armoredMul < 1 ? "CLANG!" : "CRACK!",
        armoredMul < 1 ? "#94a3b8" : stealth ? "#5ce1e6" : "#facc15",
        0.95,
      );
      snapped++;
    }
    if (snapped > 0) synth.neckSnap();
    return snapped > 0;
  }

  ambushSpy(x: number, y: number) {
    const level = Math.max(1, this.wlevel("spy"));
    this.performSpySpecial(level, true, 155, 4);
    this.ctx.sparks?.(x, y, 8, [0x5ce1e6, 0xffd60a]);
  }

  private swingFlagpole(level: number) {
    const living = this.ctx.getLivingEnemies?.();
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const nearest = this.ctx.findNearestEnemy(px, py, true);
    const faceX = this.ctx.getFaceX();
    const aimAng = nearest ? Math.atan2(nearest.y - py, nearest.x - px) : faceX < 0 ? Math.PI : 0;
    const spec = getFlagpoleSpec(level);
    const reach = spec.reach;
    this.flagpoleSwingCount += 1;

    if (level >= 5 && this.flagpoleSwingCount % 3 === 0) {
      this.executeFlagpoleWhirlwind(px, py, reach * 1.05, spec.whirlwindDamage * this.ctx.dmgMul());
      return;
    }

    const isStab = this.flagpoleSwingCount % 2 === 1;
    const dmg = (isStab ? spec.stabDamage : spec.swipeDamage) * this.ctx.dmgMul();
    const hitRadius = isStab ? reach : reach * 0.92;
    const arcHalf = isStab ? 0.34 : 1.44; // ~39° lance cone vs ~165° wide banner swipe

    this.ctx.drawMeleeArc?.(
      px,
      py,
      aimAng,
      arcHalf * 2,
      hitRadius,
      isStab ? 0xfacc15 : 0xef4444,
      isStab,
    );
    synth.flagSwipe();

    if (!living || !this.ctx.damageEnemy) return;
    const rSq = hitRadius * hitRadius;
    this.meleeScratch.length = 0;
    for (let i = 0; i < living.length; i++) {
      const s = living[i]!;
      if (!s.active) continue;
      const dx = s.x - px;
      const dy = s.y - py;
      if (dx * dx + dy * dy > rSq) continue;
      let diff = Math.atan2(dy, dx) - aimAng;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) <= arcHalf) {
        this.meleeScratch.push(s);
      }
    }
    const knockScale = isStab ? 180 : 320;
    for (let i = 0; i < this.meleeScratch.length; i++) {
      const s = this.meleeScratch[i]!;
      const dx = s.x - px;
      const dy = s.y - py;
      const d = Math.max(1, Math.hypot(dx, dy));
      this.ctx.damageEnemy(s, dmg, (dx / d) * knockScale, (dy / d) * knockScale, false);
    }
    if (!isStab && level >= 4 && this.meleeScratch.length >= 2) {
      this.ctx.floater?.(px, py - 58, "PRAVDA VÍTĚZÍ!", "#facc15", 0.9);
    }
  }

  private executeFlagpoleWhirlwind(px: number, py: number, radius: number, dmg: number) {
    this.ctx.drawMeleeArc?.(px, py, 0, Math.PI * 2, radius, 0xfacc15, false);
    this.ctx.floater?.(px, py - 62, "PRAVDA VÍTĚZÍ!", "#ffd60a", 1.05);
    synth.flagSwipe();
    const living = this.ctx.getLivingEnemies?.();
    if (!living || !this.ctx.damageEnemy) return;
    const rSq = radius * radius;
    this.meleeScratch.length = 0;
    for (let i = 0; i < living.length; i++) {
      const s = living[i]!;
      if (!s.active) continue;
      const dx = s.x - px;
      const dy = s.y - py;
      if (dx * dx + dy * dy <= rSq) {
        this.meleeScratch.push(s);
      }
    }
    for (let i = 0; i < this.meleeScratch.length; i++) {
      const s = this.meleeScratch[i]!;
      const dx = s.x - px;
      const dy = s.y - py;
      const d = Math.max(1, Math.hypot(dx, dy));
      this.ctx.damageEnemy(s, dmg, (dx / d) * 420, (dy / d) * 420, false);
    }
  }

  ambushFlagpole(x: number, y: number, mul: number) {
    const level = Math.max(1, this.wlevel("flagpole"));
    const reach = 165 + (level - 1) * 16;
    this.executeFlagpoleWhirlwind(x, y, reach, (52 + level * 15) * mul);
  }

  private fireCz75(level: number, stealth: boolean) {
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const target = stealth
      ? (this.ctx.findCovertTarget?.(px, py) ?? this.ctx.findNearestEnemy(px, py, true))
      : this.ctx.findNearestEnemy(px, py, true);
    const faceX = this.ctx.getFaceX();
    const ang = target ? Math.atan2(target.y - py, target.x - px) : faceX < 0 ? Math.PI : 0;
    const spec = getCz75Spec(level);
    const dmg = spec.damage * this.ctx.dmgMul() * (stealth ? spec.stealthMul : 1.0);
    const bounces = stealth ? Math.max(1, Math.floor(spec.bounces / 2)) : spec.bounces;
    const shot = this.ctx.shoot(px, py, ang, 740, dmg, 1 + bounces, false, "bullet", 1.05, 0);
    if (shot) {
      shot.setTint(stealth ? 0x38bdf8 : 0xe2e8f0);
      const bd = shot.getData("bd") as BData | undefined;
      if (bd) {
        bd.ricochetLeft = bounces;
        bd.ricochetRange = spec.bounceRange;
        bd.ricochetDmgStep = spec.bounceDmgStep;
        bd.covertCrit = stealth;
        bd.bypassRiotShield = stealth;
      }
    }
    if (stealth) synth.suppressedShoot();
    else synth.cz75Shot();
  }

  ambushCz75(x: number, y: number, mul: number) {
    const level = Math.max(1, this.wlevel("cz75"));
    const spec = getCz75Spec(level);
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const dx = x - px;
    const dy = y - py;
    const baseAng =
      dx * dx + dy * dy > 16 ? Math.atan2(dy, dx) : this.ctx.getFaceX() < 0 ? Math.PI : 0;
    const dmg = spec.damage * mul * 0.9;
    const bounces = spec.bounces + 2;
    for (let i = 0; i < 6; i++) {
      const spread = (i - 2.5) * 0.14;
      const shot = this.ctx.shoot(
        px,
        py,
        baseAng + spread,
        780,
        dmg,
        1 + bounces,
        false,
        "bullet",
        1.15,
        0,
      );
      if (shot) {
        shot.setTint(0xffd60a);
        const bd = shot.getData("bd") as BData | undefined;
        if (bd) {
          bd.ricochetLeft = bounces;
          bd.ricochetRange = spec.bounceRange;
          bd.ricochetDmgStep = spec.bounceDmgStep;
          bd.covertCrit = true;
        }
      }
    }
    synth.cz75Shot();
  }

  private triggerViktorAirburst(
    tx: number,
    ty: number,
    radius: number,
    dmg: number,
    stunSec: number,
  ) {
    this.ctx.clearHostileBullets?.(tx, ty, radius);
    this.ctx.aoe(tx, ty, radius, dmg, 95);
    this.ctx.explode(tx, ty, Math.max(0.75, radius / 85), "vehicle");
    this.ctx.sparks?.(tx, ty, 6, [0xfacc15, 0xf97316, 0xe2e8f0]);
    if (stunSec > 0 && this.ctx.stunEnemy && this.ctx.getLivingEnemies) {
      const living = this.ctx.getLivingEnemies();
      const rSq = radius * radius;
      for (let i = 0; i < living.length; i++) {
        const s = living[i]!;
        if (!s.active) continue;
        const dx = s.x - tx;
        const dy = s.y - ty;
        if (dx * dx + dy * dy > rSq) continue;
        const info = this.ctx.getEnemyCombatInfo?.(s);
        if (!info?.isBoss) {
          this.ctx.stunEnemy(s, stunSec);
        }
      }
    }
  }

  private fireViktorFlak(level: number) {
    const spec = getViktorSpec(level);
    const dmg = spec.damage * this.ctx.dmgMul();
    const radius = spec.radius * this.ctx.areaMul();
    const stunSec = level >= 5 ? spec.mkvStunSec : 0;

    for (let i = 0; i < spec.bursts; i++) {
      const delay = i * 80;
      const fireOne = () => {
        if (!this.ctx.isAlive() || this.ctx.isStealth()) return;
        const px = this.ctx.player.x;
        const py = this.ctx.player.y;
        let tx = px + (this.ctx.getFaceX() < 0 ? -170 : 170);
        let ty = py;
        if (i === 0) {
          const bCluster = this.ctx.findHostileBulletCluster?.(px, py, 340);
          if (bCluster) {
            tx = bCluster.x;
            ty = bCluster.y;
          } else {
            const nearest = this.ctx.findNearestEnemy(px, py, true);
            if (nearest && Math.hypot(nearest.x - px, nearest.y - py) <= 360) {
              tx = nearest.x;
              ty = nearest.y;
            }
          }
        } else {
          const target =
            i % 2 === 1 ? this.ctx.findNearestEnemy(px, py, true) : this.ctx.getRandomLivingEnemy();
          if (target && Math.hypot(target.x - px, target.y - py) <= 360) {
            tx = target.x + (Math.random() - 0.5) * 40;
            ty = target.y + (Math.random() - 0.5) * 40;
          }
        }
        this.triggerViktorAirburst(tx, ty, radius, dmg, stunSec);
        synth.viktorFlak();
      };
      if (delay === 0) fireOne();
      else this.ctx.delayedCall(delay, fireOne);
    }
  }

  ambushViktor(x: number, y: number, area: number, mul: number) {
    const level = Math.max(1, this.wlevel("viktor"));
    const spec = getViktorSpec(level);
    const radius = spec.radius * area;
    const dmg = spec.damage * mul * 1.15;
    const stunSec = level >= 5 ? spec.mkvStunSec : 0;

    const triggerRing = () => {
      if (!this.ctx.isAlive()) return;
      const px = this.ctx.player.x;
      const py = this.ctx.player.y;
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        this.triggerViktorAirburst(
          px + Math.cos(ang) * 105,
          py + Math.sin(ang) * 105,
          radius,
          dmg,
          stunSec,
        );
      }
      synth.viktorFlak();
    };

    triggerRing();
    this.triggerViktorAirburst(x, y, radius * 1.2, dmg * 1.3, stunSec);
    this.ctx.delayedCall(600, triggerRing);
    this.ctx.delayedCall(1200, triggerRing);
  }

  private startLaserSweep(level: number) {
    const spec = getLaserEyesSpec(level);
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const nearest = this.ctx.findNearestEnemy(px, py, true);
    const baseAng = nearest
      ? Math.atan2(nearest.y - py, nearest.x - px)
      : this.ctx.getFaceX() < 0
        ? Math.PI
        : 0;
    this.activeLaser.active = true;
    this.activeLaser.life = spec.duration;
    this.activeLaser.maxLife = spec.duration;
    this.activeLaser.baseAng = baseAng;
    this.activeLaser.arcRad = spec.arcRad;
    this.activeLaser.range = spec.range * this.ctx.areaMul();
    this.activeLaser.tickDmg = spec.tickDmg * this.ctx.dmgMul();
    this.activeLaser.tickCd = 0;
    this.activeLaser.isLighthouse = false;
    this.activeLaser.mkv = level >= 5;
    synth.pavelEyeLaser();
  }

  ambushLaserEyes(mul: number) {
    const level = Math.max(1, this.wlevel("lasereyes"));
    const spec = getLaserEyesSpec(level);
    this.activeLaser.active = true;
    this.activeLaser.life = 2.0;
    this.activeLaser.maxLife = 2.0;
    this.activeLaser.baseAng = this.ctx.getFaceX() < 0 ? Math.PI : 0;
    this.activeLaser.arcRad = Math.PI * 2;
    this.activeLaser.range = spec.range * 1.25;
    this.activeLaser.tickDmg = spec.tickDmg * mul * 1.2;
    this.activeLaser.tickCd = 0;
    this.activeLaser.isLighthouse = true;
    this.activeLaser.mkv = true;
    this.ctx.floater?.(this.ctx.player.x, this.ctx.player.y - 68, "KLID A ŘÁD!", "#00f5d4", 1.15);
    synth.pavelEyeLaser();
  }

  private tickLaserEyes(dt: number, gfx?: Phaser.GameObjects.Graphics) {
    const l = this.activeLaser;
    if (!l.active) return;
    if (this.ctx.isStealth() && !l.isLighthouse) {
      l.active = false;
      return;
    }
    l.life -= dt;
    if (l.life <= 0) {
      l.active = false;
      return;
    }
    const progress = 1 - l.life / Math.max(0.01, l.maxLife);
    const beamAng = l.isLighthouse
      ? l.baseAng + progress * Math.PI * 4.4
      : l.baseAng + (progress - 0.5) * l.arcRad;
    const px = this.ctx.player.x;
    const py = this.ctx.player.y - 16;
    const perpX = -Math.sin(beamAng);
    const perpY = Math.cos(beamAng);
    const ex = px + Math.cos(beamAng) * l.range;
    const ey = py + Math.sin(beamAng) * l.range;

    if (gfx) {
      for (const eyeOff of [-5, 5]) {
        const sx = px + perpX * eyeOff;
        const sy = py + perpY * eyeOff;
        const tx = ex + perpX * eyeOff;
        const ty = ey + perpY * eyeOff;
        gfx.lineStyle(10, 0x00f5d4, 0.32);
        gfx.lineBetween(sx, sy, tx, ty);
        gfx.lineStyle(5, 0xfacc15, 0.72);
        gfx.lineBetween(sx, sy, tx, ty);
        gfx.lineStyle(2, 0xffffff, 0.95);
        gfx.lineBetween(sx, sy, tx, ty);
      }
      if (l.mkv) {
        gfx.lineStyle(3, 0x38bdf8, 0.75);
        gfx.lineBetween(px, py - 4, ex, ey);
      }
    }

    l.tickCd -= dt;
    if (l.tickCd <= 0) {
      l.tickCd = WEAPON_BALANCE.lasereyes.tickSec;
      const living = this.ctx.getLivingEnemies?.();
      if (living && this.ctx.damageEnemy) {
        const dirX = Math.cos(beamAng);
        const dirY = Math.sin(beamAng);
        const hitHalfW = 28;
        this.meleeScratch.length = 0;
        for (let i = 0; i < living.length; i++) {
          const s = living[i]!;
          if (!s.active) continue;
          const dx = s.x - px;
          const dy = s.y - py;
          const proj = dx * dirX + dy * dirY;
          if (proj < -12 || proj > l.range) continue;
          const perp = Math.abs(dx * -dirY + dy * dirX);
          if (perp <= hitHalfW) {
            this.meleeScratch.push(s);
          }
        }
        for (let i = 0; i < this.meleeScratch.length; i++) {
          const s = this.meleeScratch[i]!;
          this.ctx.damageEnemy(s, l.tickDmg, dirX * 45, dirY * 45, l.isLighthouse);
        }
        if (l.mkv && this.meleeScratch.length > 0) {
          this.ctx.triggerFearAt?.(ex * 0.5 + px * 0.5, ey * 0.5 + py * 0.5, 110, 1.4);
        }
      }
      this.ctx.sparks?.(ex, ey, 2, [0x00f5d4, 0xfacc15]);
    }
  }

  private spawnVortexSalvo(level: number) {
    const spec = getVortexSpec(level);
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    for (let i = 0; i < spec.count; i++) {
      if (this.vortices.length >= 6) break;
      const target =
        i === 0
          ? (this.ctx.findClusterTarget?.() ?? this.ctx.findNearestEnemy(px, py, true))
          : this.ctx.getRandomLivingEnemy();
      const tx = target ? target.x : px + (this.ctx.getFaceX() < 0 ? -150 : 150);
      const ty = target ? target.y : py;
      this.vortices.push({
        x: tx,
        y: ty,
        life: spec.duration,
        maxLife: spec.duration,
        radius: spec.radius * this.ctx.areaMul(),
        pullStrength: spec.pullStrength,
        tickDmg: spec.tickDmg * this.ctx.dmgMul(),
        tickCd: 0.08,
        rot: 0,
      });
    }
    synth.vortexHum();
  }

  ambushVortex(x: number, y: number, area: number, mul: number) {
    const level = Math.max(1, this.wlevel("vortex"));
    const spec = getVortexSpec(level);
    this.vortices.push({
      x,
      y,
      life: 1.25,
      maxLife: 1.25,
      radius: spec.radius * area * 1.45,
      pullStrength: spec.pullStrength * 1.55,
      tickDmg: spec.tickDmg * mul * 1.45,
      tickCd: 0.05,
      rot: 0,
    });
    synth.vortexHum();
  }

  private tickVortices(dt: number, gfx?: Phaser.GameObjects.Graphics) {
    for (let i = this.vortices.length - 1; i >= 0; i--) {
      const v = this.vortices[i]!;
      v.life -= dt;
      v.rot += dt * 9.5;
      const living = this.ctx.getLivingEnemies?.();
      if (living && this.ctx.pullEnemyToward) {
        const rSq = v.radius * v.radius;
        for (let j = 0; j < living.length; j++) {
          const s = living[j]!;
          if (!s.active) continue;
          const dx = s.x - v.x;
          const dy = s.y - v.y;
          if (dx * dx + dy * dy <= rSq) {
            this.ctx.pullEnemyToward(s, v.x, v.y, v.pullStrength, dt);
          }
        }
      }
      if (gfx) {
        const fade = Math.min(1, v.life * 2);
        gfx.lineStyle(3, 0x38bdf8, 0.55 * fade);
        gfx.strokeCircle(v.x, v.y, v.radius);
        gfx.lineStyle(2, 0xe0f2fe, 0.72 * fade);
        gfx.strokeCircle(v.x, v.y, v.radius * 0.62);
        gfx.fillStyle(0x0284c7, 0.16 * fade);
        gfx.fillCircle(v.x, v.y, v.radius * 0.45);
        for (let k = 0; k < 5; k++) {
          const a = v.rot + (k / 5) * Math.PI * 2;
          const orbR = v.radius * (0.35 + (k % 3) * 0.22);
          gfx.fillStyle(k % 2 === 0 ? 0xffffff : 0xfacc15, 0.85 * fade);
          gfx.fillCircle(v.x + Math.cos(a) * orbR, v.y + Math.sin(a) * orbR, 4);
        }
      }
      v.tickCd -= dt;
      if (v.tickCd <= 0) {
        v.tickCd = WEAPON_BALANCE.vortex.tickSec;
        this.ctx.aoe(v.x, v.y, v.radius * 0.9, v.tickDmg, 0);
      }
      if (v.life <= 0) {
        this.ctx.explode(v.x, v.y, Math.max(1.0, v.radius / 95), "ambush");
        this.ctx.aoe(v.x, v.y, v.radius * 1.15, v.tickDmg * WEAPON_BALANCE.vortex.popMul, 260);
        this.ctx.sparks?.(v.x, v.y, 10, [0x38bdf8, 0xffffff, 0xfacc15]);
        this.vortices.splice(i, 1);
      }
    }
  }

  ambushKegs() {
    this.kegExpandT = 1.6;
    this.ctx.floater?.(this.ctx.player.x, this.ctx.player.y - 64, "LAST CALL!", "#facc15", 1.05);
    synth.kegBonk();
  }

  private tickKegs(dt: number, gfx?: Phaser.GameObjects.Graphics) {
    const level = this.wlevel("kegs");
    if (level <= 0 || this.ctx.isStealth()) return;
    if (this.kegExpandT > 0) this.kegExpandT = Math.max(0, this.kegExpandT - dt);
    for (const [id, cd] of this.kegHitCds) {
      if (cd - dt <= 0) this.kegHitCds.delete(id);
      else this.kegHitCds.set(id, cd - dt);
    }

    const spec = getKegsSpec(level);
    this.kegAngle += spec.angularSpeed * (this.kegExpandT > 0 ? 1.45 : 1) * dt;
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const expandMul =
      this.kegExpandT > 0 ? 1 + Math.sin((this.kegExpandT / 1.6) * Math.PI) * 1.25 : 1;
    const orbitR = spec.orbitRadius * this.ctx.areaMul() * expandMul;
    const dmg = spec.damage * this.ctx.dmgMul();
    const living = this.ctx.getLivingEnemies?.();
    const hitRSq = 28 * 28;

    for (let i = 0; i < spec.kegCount; i++) {
      const a = this.kegAngle + (i / spec.kegCount) * Math.PI * 2;
      const kx = px + Math.cos(a) * orbitR;
      const ky = py + Math.sin(a) * orbitR;
      if (gfx) {
        gfx.lineStyle(2.5, 0x94a3b8, 0.85);
        gfx.lineBetween(px, py, kx, ky);
        gfx.fillStyle(0xd97706, 1);
        gfx.fillRect(kx - 10, ky - 12, 20, 24);
        gfx.lineStyle(2, 0xfacc15, 1);
        gfx.strokeRect(kx - 10, ky - 12, 20, 24);
        gfx.fillStyle(0xfef3c7, 0.95);
        gfx.fillRect(kx - 8, ky - 10, 16, 4);
      }
      if (!living || !this.ctx.damageEnemy) continue;
      for (let j = 0; j < living.length; j++) {
        const s = living[j]!;
        if (!s.active) continue;
        const ed = s.getData("ed") as { id?: number } | undefined;
        const eid = ed?.id ?? j;
        if (this.kegHitCds.has(eid)) continue;
        const dx = s.x - kx;
        const dy = s.y - ky;
        if (dx * dx + dy * dy <= hitRSq) {
          this.kegHitCds.set(eid, spec.hitCooldown);
          const d = Math.max(1, Math.hypot(s.x - px, s.y - py));
          this.ctx.damageEnemy(s, dmg, ((s.x - px) / d) * 240, ((s.y - py) / d) * 240, false);
          this.ctx.stunEnemy?.(s, 0.22);
          this.ctx.sparks?.(kx, ky, 4, [0xfacc15, 0xfef3c7]);
          synth.kegBonk();
          this.kegBonkCount += 1;
          if (level >= 5 && this.kegBonkCount % 5 === 0) {
            this.ctx.triggerBeerRage?.(0.5);
            this.ctx.sparks?.(kx, ky, 8, [0xfacc15, 0xffffff]);
          }
        }
      }
    }
  }

  triggerStaticShock(targets: number, dmg: number) {
    const living = this.ctx.getLivingEnemies?.();
    if (!living || !this.ctx.damageEnemy || targets <= 0) return;
    let curX = this.ctx.player.x;
    let curY = this.ctx.player.y;
    const points: number[] = [curX, curY];
    const hitIds = new Set<number>();
    let hits = 0;

    for (let step = 0; step < targets; step++) {
      let best: Phaser.Physics.Arcade.Sprite | null = null;
      let bestDistSq = 280 * 280;
      let bestId = -1;
      for (let i = 0; i < living.length; i++) {
        const s = living[i]!;
        if (!s.active) continue;
        const ed = s.getData("ed") as { id?: number } | undefined;
        const eid = ed?.id ?? i;
        if (hitIds.has(eid)) continue;
        const info = this.ctx.getEnemyCombatInfo?.(s);
        if (info?.isBoss && Math.hypot(s.x - this.ctx.player.x, s.y - this.ctx.player.y) > 520) {
          continue;
        }
        const dx = s.x - curX;
        const dy = s.y - curY;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          best = s;
          bestId = eid;
        }
      }
      if (!best) break;
      hitIds.add(bestId);
      points.push(best.x, best.y);
      this.ctx.damageEnemy(best, dmg, 0, 0, false);
      this.ctx.sparks?.(best.x, best.y - 8, 5, [0x38bdf8, 0xffffff]);
      curX = best.x;
      curY = best.y;
      hits++;
    }
    if (hits > 0) {
      this.lightningArcs.push({ points, life: 0.22 });
      synth.staticZap();
    }
  }

  private tickLightningArcs(dt: number, gfx?: Phaser.GameObjects.Graphics) {
    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      const arc = this.lightningArcs[i]!;
      arc.life -= dt;
      if (gfx && arc.points.length >= 4) {
        const alpha = Math.max(0, Math.min(1, arc.life / 0.22));
        gfx.lineStyle(5, 0x38bdf8, 0.55 * alpha);
        for (let p = 0; p < arc.points.length - 2; p += 2) {
          gfx.lineBetween(
            arc.points[p]!,
            arc.points[p + 1]!,
            arc.points[p + 2]!,
            arc.points[p + 3]!,
          );
        }
        gfx.lineStyle(2, 0xffffff, 0.95 * alpha);
        for (let p = 0; p < arc.points.length - 2; p += 2) {
          gfx.lineBetween(
            arc.points[p]!,
            arc.points[p + 1]!,
            arc.points[p + 2]!,
            arc.points[p + 3]!,
          );
        }
      }
      if (arc.life <= 0) {
        this.lightningArcs.splice(i, 1);
      }
    }
  }
}
