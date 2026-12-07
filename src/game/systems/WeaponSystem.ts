import * as Phaser from "phaser";
import { synth } from "../audio";
import { isArmoredOrVehicleHostile } from "../bossDurability";
import type { ExplosionStyle } from "../fx/explosionProfiles";
import { COVERT_BREN_BASE_INTERVAL_SEC, COVERT_BREN_DAMAGE_MUL, isCovertWeapon } from "../rules";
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
        if (stealth) {
          // Deliberate silenced marksman cadence in Flannel Stealth
          w.timer = COVERT_BREN_BASE_INTERVAL_SEC / (1 + (w.level - 1) * 0.14);
          this.fireCovertBren(w.level);
        } else {
          // Snappy rapid-fire cadence for instant engagement
          w.timer = 0.21 / (1 + (w.level - 1) * 0.17);
          this.fireBren(w.level);
        }
      } else if (w.id === "artillery") {
        // Fast, thunderous cluster-seeking artillery support
        w.timer = 2.1 / (1 + (w.level - 1) * 0.16);
        this.dropShellOnCluster(w.level);
      } else if (w.id === "drone") {
        w.timer = 1.35 / (1 + (w.level - 1) * 0.15);
        const n = w.level >= 5 ? 4 : 1 + Math.floor(w.level / 2);
        for (let i = 0; i < n; i++) this.launchDrone(w.level, false, stealth);
      } else if (w.id === "moto") {
        w.timer = 4.6 / (1 + (w.level - 1) * 0.13);
        this.ghostBike(w.level);
      } else if (w.id === "mlrs") {
        w.timer = 2.7 / (1 + (w.level - 1) * 0.15);
        this.salvo(w.level);
      } else if (w.id === "knife") {
        w.timer = 0.85 / (1 + (w.level - 1) * 0.14);
        this.throwKnives(w.level, stealth);
      } else if (w.id === "spy") {
        const snapped = this.performSpySpecial(w.level, stealth);
        w.timer = snapped ? 1.15 / (1 + (w.level - 1) * 0.12) : 0.16;
      } else if (w.id === "flagpole") {
        w.timer = 1.05 / (1 + (w.level - 1) * 0.14);
        this.swingFlagpole(w.level);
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
  }

  private fireCovertBren(level: number) {
    const target =
      this.ctx.findCovertTarget?.(this.ctx.player.x, this.ctx.player.y) ??
      this.ctx.findNearestEnemy(this.ctx.player.x, this.ctx.player.y, true);
    if (!target) return;

    const baseAng = Math.atan2(target.y - this.ctx.player.y, target.x - this.ctx.player.x);
    const dmg = (16 + (level - 1) * 6.5) * this.ctx.dmgMul() * COVERT_BREN_DAMAGE_MUL;
    const pierce = level >= 4 ? 2 : 1;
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

    const mul = this.ctx.dmgMul();
    const isAmbush = this.ctx.isAmbushActive();
    const pierce = isAmbush ? 16 : level >= 4 ? 3 : level >= 2 ? 2 : 1;
    const baseDmg = (16 + (level - 1) * 6.5) * mul;
    const speed = isAmbush ? 720 : 650;
    this.brenVolleyCount += 1;

    const fired = this.ctx.onBrenFire?.(baseAng, isAmbush);
    const sx = fired ? fired.muzzleX : this.ctx.player.x;
    const sy = fired ? fired.muzzleY : this.ctx.player.y;

    // MK.V Overclocked explosive uranium tracer every 3rd burst!
    const isExplosiveTracer = level >= 5 && this.brenVolleyCount % 3 === 0;
    const centerAoe = isExplosiveTracer ? 54 * this.ctx.areaMul() : 0;
    const centerDmg = isExplosiveTracer ? baseDmg * 1.35 : baseDmg;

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

    if (level >= 2 || isAmbush) {
      this.ctx.delayedCall(45, () => {
        if (!this.ctx.isAlive() || this.ctx.isStealth()) return;
        const followAng = baseAng + (Math.random() - 0.5) * 0.07;
        const f2 = this.ctx.onBrenFire?.(followAng, isAmbush);
        this.ctx.shoot(
          f2 ? f2.muzzleX : this.ctx.player.x,
          f2 ? f2.muzzleY : this.ctx.player.y,
          followAng,
          speed,
          baseDmg * 0.92,
          pierce,
          false,
          "bullet",
          0.78,
          0,
        );
      });
    }

    if (level >= 3) {
      this.ctx.shoot(
        sx,
        sy,
        baseAng + 0.16,
        speed,
        baseDmg * 0.88,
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
        baseDmg * 0.88,
        pierce,
        false,
        "bullet",
        0.78,
        0,
      );
    }

    if (level >= 5) {
      // Overclocked MK.V 5-round uranium fan
      this.ctx.shoot(
        sx,
        sy,
        baseAng + 0.3,
        speed,
        baseDmg * 0.82,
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
        baseDmg * 0.82,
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
    const dmg = (42 + (level - 1) * 15) * this.ctx.dmgMul();
    const r = (72 + level * 7) * this.ctx.areaMul();
    this.queueShell(cluster.x, cluster.y, r, dmg);

    // Level 3+ drops a second shell on another active target!
    if (level >= 3) {
      this.ctx.delayedCall(150, () => {
        if (!this.ctx.isAlive()) return;
        const second = this.ctx.getRandomLivingEnemy();
        if (second) this.queueShell(second.x, second.y, r * 0.92, dmg * 0.9);
      });
    }

    // Level 5 MK.V drops a 3rd heavy cluster shell!
    if (level >= 5) {
      this.ctx.delayedCall(300, () => {
        if (!this.ctx.isAlive()) return;
        const third = this.ctx.findClusterTarget?.() ?? this.ctx.getRandomLivingEnemy();
        if (third)
          this.queueShell(
            third.x + (Math.random() - 0.5) * 44,
            third.y + (Math.random() - 0.5) * 44,
            r,
            dmg * 0.95,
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
    const dmg = (20 + (level - 1) * 7.0) * this.ctx.dmgMul() * (turbo ? 1.35 : 1);
    const aoe = (36 + level * 7) * this.ctx.areaMul();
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
    const dmg = (42 + level * 14) * this.ctx.dmgMul();
    const offsets = level >= 5 ? [-0.22, 0, 0.22] : level >= 3 ? [-0.14, 0.14] : [0];
    for (const off of offsets) {
      this.ctx.shoot(
        this.ctx.player.x,
        this.ctx.player.y,
        ang + off,
        480,
        dmg,
        28,
        false,
        "moto",
        1.8,
        36,
      );
    }
    synth.moto();
  }

  private salvo(level: number) {
    const n = level >= 5 ? 14 : 5 + level * 2;
    const dmg = (20 + level * 5.5) * this.ctx.dmgMul();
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
      const rocket = this.ctx.shoot(sx, sy, ang, 420, dmg, 5, false, "rocket", 1.65, 42);
      if (level >= 5 && rocket && i % 3 === 0) {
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
    const n = level >= 5 ? 5 : level;
    const pierce = 1 + Math.floor(level / 2);
    const stealthMul = stealth ? 2.0 : 1.0;
    const dmg = (24 + level * 7) * this.ctx.dmgMul() * stealthMul;
    for (let i = 0; i < n; i++) {
      const spread = (i - (n - 1) / 2) * 0.13;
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
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const range = rangeOverride ?? 95 + (level - 1) * 7.5;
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

    const maxTargets = maxOverride ?? (level >= 5 ? 3 : 1);
    const baseDmg = (95 + (level - 1) * 42) * this.ctx.dmgMul() * (stealth ? 3.0 : 1.0);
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
    const reach = 150 + (level - 1) * 16;
    this.flagpoleSwingCount += 1;

    if (level >= 5 && this.flagpoleSwingCount % 3 === 0) {
      this.executeFlagpoleWhirlwind(px, py, reach * 1.05, (48 + level * 14) * this.ctx.dmgMul());
      return;
    }

    const isStab = this.flagpoleSwingCount % 2 === 1;
    const dmg = (isStab ? 44 + level * 12 : 34 + level * 10) * this.ctx.dmgMul();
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
}
