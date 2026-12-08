import * as Phaser from "phaser";
import { synth } from "../audio";
import { PASSIVE_MAX_RANK, WEAPONS } from "../catalog";
import { bus } from "../eventBus";
import { getLocale, pick } from "../i18n";
import { LOOT_COPY } from "../i18n/gameplay";
import {
  areAllUpgradesMaxed,
  canRerollUpgradeOffers,
  HARDCORE_BASE_HP,
  HARDCORE_BASE_RECHARGE,
  nextXpNeed,
  PILSNER_RAGE_SEC,
  rollUpgradeOffers,
} from "../rules";
import type { OverflowUpgradeId, PassiveId, UpgradeId, UpgradeOffer, WeaponId } from "../types";
import {
  getNafoBrickProfile,
  LUMBERJACK_HP_RATIO_PER_RANK,
  PILSNER_BATTERY_PER_RANK,
  PILSNER_RECHARGE_RATIO_PER_RANK,
  VET_LOADER_MAX_PICKS,
  VET_LOADER_RATE_PER_PICK,
  VET_MUNITIONS_DMG_PER_PICK,
  VET_RATIONS_HEAL_RATIO,
  VET_RATIONS_RAGE_SEC,
  VET_VEST_HP_GAIN,
} from "../upgradeBalance";

export interface LootContext {
  player: Phaser.Physics.Arcade.Sprite;
  getFaceX(): number;
  isStealth(): boolean;
  getHp(): number;
  getMaxHp(): number;
  getBattery(): number;
  getMaxBattery(): number;
  getRecharge(): number;
  isAlive(): boolean;
  dmgMul(): number;
  setHp(hp: number): void;
  setMaxHp(maxHp: number): void;
  setBattery(battery: number): void;
  setMaxBattery(maxBattery: number): void;
  setRecharge(recharge: number): void;
  triggerBeerRage(seconds: number): void;
  banner(text: string, color: string): void;
  floater(
    x: number,
    y: number,
    text: string,
    color: string,
    scale?: number,
    isCrit?: boolean,
  ): void;
  sparks?(
    x: number,
    y: number,
    count: number,
    colors: readonly number[],
    minSpeed?: number,
    maxSpeed?: number,
  ): void;
  dress(sprite: Phaser.Physics.Arcade.Sprite, key: string, height: number, hit: number): void;
  pauseGame(): void;
  resumeGame(): void;
  pushStats(): void;
  wlevel(id: WeaponId): number;
  upgradeWeapon(id: WeaponId): void;
  getUnlockedUpgrades?: () => ReadonlySet<WeaponId | PassiveId> | undefined;
  findNearestEnemy(x: number, y: number, bossOk: boolean): Phaser.Physics.Arcade.Sprite | null;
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
  onGhostPassiveUpgraded?(rank: number): void;
}

export class LootSystem {
  private ctx: LootContext;
  private gems: Phaser.Physics.Arcade.Group;
  private dog: Phaser.GameObjects.Sprite;

  level = 1;
  xp = 0;
  xpNeed = nextXpNeed(1);
  dogTags = 0;
  choosing = false;
  rerolls = 2;
  ranks: Record<PassiveId, number> = {
    lumberjack: 0,
    pilsner: 0,
    nafo: 0,
    ghost: 0,
    optics: 0,
    logistics: 0,
    vera: 0,
    sunflower: 0,
    sandals: 0,
  };
  vetMunitionsCount = 0;
  vetLoaderCount = 0;
  vetVestCount = 0;
  private lastOfferIds: UpgradeId[] = [];
  private readonly excludedOverflow = new Set<OverflowUpgradeId>();
  private brickT = 0;
  private vacuumT = 0;
  private vacuumPulseCd = 0;
  private vacuumSoundCd = 0;
  private readonly vacuumSparkColors = [0xffd60a, 0x38bdf8, 0xffffff] as const;

  constructor(ctx: LootContext, gems: Phaser.Physics.Arcade.Group, dog: Phaser.GameObjects.Sprite) {
    this.ctx = ctx;
    this.gems = gems;
    this.dog = dog;
  }

  reset() {
    this.level = 1;
    this.xp = 0;
    this.xpNeed = nextXpNeed(1);
    this.dogTags = 0;
    this.choosing = false;
    this.rerolls = 2;
    this.ranks = {
      lumberjack: 0,
      pilsner: 0,
      nafo: 0,
      ghost: 0,
      optics: 0,
      logistics: 0,
      vera: 0,
      sunflower: 0,
      sandals: 0,
    };
    this.vetMunitionsCount = 0;
    this.vetLoaderCount = 0;
    this.vetVestCount = 0;
    this.lastOfferIds = [];
    this.brickT = 0;
    this.vacuumT = 0;
    this.vacuumPulseCd = 0;
    this.vacuumSoundCd = 0;
    if (this.dog?.scene) {
      this.dog.setVisible(false);
    }
  }

  triggerVacuum(seconds = 3.0) {
    this.vacuumT = Math.max(this.vacuumT, seconds);
  }

  grantDogTags(n: number) {
    const add = Math.max(0, Math.floor(n));
    if (add <= 0) return;
    this.dogTags += add;
    this.ctx.pushStats();
  }

  sweepFieldDogTags(): number {
    const kids = this.gems.getChildren() as Phaser.Physics.Arcade.Sprite[];
    let swept = 0;
    for (let i = 0; i < kids.length; i++) {
      const s = kids[i];
      if (!s || !s.active || s.getData("keg")) continue;
      const count = Math.max(1, (s.getData("c") as number) || 1);
      swept += count;
      s.disableBody(true, true);
    }
    this.dogTags += swept;
    return swept;
  }

  spawnGem(x: number, y: number, value: number, keg = false) {
    if (keg) {
      const s = this.gems.get(x, y, "keg") as Phaser.Physics.Arcade.Sprite | null;
      if (!s) return;
      s.enableBody(true, x, y, true, true);
      this.ctx.dress(s, "keg", 40, 0.6);
      s.setData("v", 0);
      s.setData("c", 0);
      s.setData("keg", true);
      s.setData("idle", 0.25);
      s.setDepth(8);
      const body = s.body as Phaser.Physics.Arcade.Body;
      body.setVelocity((Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50);
      return;
    }

    // High performance gem consolidation: when field has many gems, merge nearby dogtags
    const kids = this.gems.getChildren() as Phaser.Physics.Arcade.Sprite[];
    let activeGemCount = 0;
    for (let i = 0; i < kids.length; i++) {
      if (kids[i]?.active && !kids[i]?.getData("keg")) activeGemCount++;
    }

    if (activeGemCount > 80) {
      // Find nearby existing dogtag to consolidate XP and dog-tag count into
      for (let i = 0; i < kids.length; i++) {
        const existing = kids[i];
        if (existing?.active && !existing.getData("keg")) {
          const edx = existing.x - x;
          const edy = existing.y - y;
          if (edx * edx + edy * edy < 80 * 80) {
            const curVal = (existing.getData("v") as number) || 4;
            const nextVal = curVal + value;
            existing.setData("v", nextVal);
            existing.setData("c", ((existing.getData("c") as number) || 1) + 1);
            if (nextVal >= 20) {
              existing.setTint(0xffd700);
              const fh = Math.max(1, existing.frame?.height ?? 28);
              existing.setScale(1.25 * (28 / fh));
            }
            return;
          }
        }
      }
    }

    const s = this.gems.get(x, y, "dogtag") as Phaser.Physics.Arcade.Sprite | null;
    if (!s) {
      // Direct XP & dog-tag absorption if gem pool is saturated (only while run is active)
      if (this.ctx.isAlive()) {
        this.dogTags += 1;
        this.addXp(value);
      }
      return;
    }
    s.enableBody(true, x, y, true, true);
    s.clearTint();
    this.ctx.dress(s, "dogtag", 28, 0.6);
    s.setData("v", value);
    s.setData("c", 1);
    s.setData("keg", false);
    s.setData("idle", 0.2);
    s.setDepth(8);
    const body = s.body as Phaser.Physics.Arcade.Body;
    body.setVelocity((Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50);
  }

  tickGems(dt: number) {
    if (this.vacuumT > 0) this.vacuumT = Math.max(0, this.vacuumT - dt);
    if (this.vacuumPulseCd > 0) this.vacuumPulseCd = Math.max(0, this.vacuumPulseCd - dt);
    if (this.vacuumSoundCd > 0) this.vacuumSoundCd = Math.max(0, this.vacuumSoundCd - dt);

    const magnet =
      128 +
      this.ranks.nafo * 34 +
      (this.ctx.isStealth() && this.ranks.nafo > 0 ? 155 + this.ranks.nafo * 48 : 0);
    const magnetSq = magnet * magnet;
    const kids = this.gems.getChildren() as Phaser.Physics.Arcade.Sprite[];
    const px = this.ctx.player.x;
    const py = this.ctx.player.y;
    const alive = this.ctx.isAlive();

    // Staggered in-place remote dog-tag collection (avoids projectile-like streaks toward Pavel)
    if (this.vacuumT > 0 && this.vacuumPulseCd <= 0) {
      this.vacuumPulseCd = 0.045;
      const remoteRadius = 960;
      const remoteSq = remoteRadius * remoteRadius;
      let collected = 0;
      for (let i = 0; i < kids.length && collected < 5; i++) {
        const s = kids[i]!;
        if (!s.active || s.getData("keg")) continue;
        const dx = px - s.x;
        const dy = py - s.y;
        if (
          Math.abs(dx) < remoteRadius &&
          Math.abs(dy) < remoteRadius &&
          dx * dx + dy * dy < remoteSq
        ) {
          const count = Math.max(1, (s.getData("c") as number) || 1);
          this.dogTags += count;
          this.ctx.sparks?.(s.x, s.y, 4, this.vacuumSparkColors, 35, 95);
          s.disableBody(true, true);
          if (this.vacuumSoundCd <= 0) {
            synth.pickup();
            this.vacuumSoundCd = 0.065;
          }
          if (alive) {
            this.addXp((s.getData("v") as number) || 4);
            if (this.choosing) break;
          }
          collected += 1;
        }
      }
    }

    for (let i = 0; i < kids.length; i++) {
      const s = kids[i]!;
      if (!s.active) continue;

      const keg = !!s.getData("keg");
      // During post-victory celebration fireworks, only collect dog tags
      if (!alive && keg) continue;

      const idle = (s.getData("idle") as number) - dt;
      s.setData("idle", idle);
      const dx = px - s.x;
      const dy = py - s.y;

      // Ultra-fast AABB bounding-box check before square distance
      if (Math.abs(dx) < magnet && Math.abs(dy) < magnet) {
        const dSq = dx * dx + dy * dy;
        if (idle <= 0 && dSq < magnetSq) {
          const d = Math.sqrt(dSq) || 1;
          const pull = 300 + (magnet - d) * 1.45;
          if (!alive) {
            // Physics is paused during victoryPending fireworks, so step position manually
            s.x += (dx / d) * pull * dt;
            s.y += (dy / d) * pull * dt;
          } else {
            const body = s.body as Phaser.Physics.Arcade.Body;
            body.setVelocity((dx / d) * pull, (dy / d) * pull);
          }
        }

        if (dSq < 34 * 34) {
          if (keg) {
            const maxHp = this.ctx.getMaxHp();
            const maxBat = this.ctx.getMaxBattery();
            this.ctx.setHp(Math.min(maxHp, this.ctx.getHp() + Math.round(maxHp * 0.25)));
            this.ctx.setBattery(Math.min(maxBat, this.ctx.getBattery() + maxBat * 0.6));
            this.ctx.triggerBeerRage(PILSNER_RAGE_SEC);
            this.ctx.floater(
              s.x,
              s.y,
              pick(LOOT_COPY.pilsnerPickup, getLocale()),
              "#ffd60a",
              1.35,
              true,
            );
            synth.beerRage();
          } else {
            const count = Math.max(1, (s.getData("c") as number) || 1);
            this.dogTags += count;
            if (alive) {
              this.addXp((s.getData("v") as number) || 4);
            }
            synth.pickup();
          }
          s.disableBody(true, true);
        }
      }
    }
  }

  addXp(n: number) {
    if (!this.ctx.isAlive()) return;
    this.xp += n;
    if (this.xp >= this.xpNeed && !this.choosing) this.openLevel();
  }

  getVetDamageMul(): number {
    return 1 + this.vetMunitionsCount * VET_MUNITIONS_DMG_PER_PICK;
  }

  getVetRateMul(): number {
    return 1 + Math.min(VET_LOADER_MAX_PICKS, this.vetLoaderCount) * VET_LOADER_RATE_PER_PICK;
  }

  private getExcludedOverflow(): ReadonlySet<OverflowUpgradeId> | undefined {
    this.excludedOverflow.clear();
    if (this.vetLoaderCount >= VET_LOADER_MAX_PICKS) {
      this.excludedOverflow.add("vet_loader");
    }
    return this.excludedOverflow.size > 0 ? this.excludedOverflow : undefined;
  }

  getCanReroll(): boolean {
    if (!this.choosing || this.rerolls <= 0) return false;
    return canRerollUpgradeOffers(
      this.weaponLevelMap(),
      this.ranks,
      this.lastOfferIds.length || 3,
      this.ctx.getUnlockedUpgrades?.(),
      this.getExcludedOverflow(),
    );
  }

  private openLevel() {
    if (!this.ctx.isAlive() || this.choosing) return;
    if (this.xp < this.xpNeed) return;
    this.xp -= this.xpNeed;
    this.level += 1;
    this.xpNeed = nextXpNeed(this.level);
    if (this.level % 4 === 0) this.rerolls += 1;
    this.ctx.setHp(Math.min(this.ctx.getMaxHp(), this.ctx.getHp() + 9));
    this.choosing = true;
    const offers = this.rollOffers();
    this.lastOfferIds = offers.map((o) => o.id);
    synth.level();
    bus.emit("trigger-level-up", offers);
    this.ctx.pushStats();
    this.ctx.pauseGame();
  }

  reroll(): UpgradeOffer[] | null {
    if (!this.getCanReroll()) return null;
    this.rerolls -= 1;
    synth.reroll();
    const offers = this.rollOffers(this.lastOfferIds);
    this.lastOfferIds = offers.map((o) => o.id);
    bus.emit("trigger-level-up", offers);
    this.ctx.pushStats();
    return offers;
  }

  private weaponLevelMap(): Partial<Record<WeaponId, number>> {
    const map: Partial<Record<WeaponId, number>> = {};
    for (const w of WEAPONS) {
      map[w.id] = this.ctx.wlevel(w.id);
    }
    return map;
  }

  rollOffers(previousIds?: readonly UpgradeId[]): UpgradeOffer[] {
    return rollUpgradeOffers(
      this.weaponLevelMap(),
      this.ranks,
      Math.random,
      getLocale(),
      previousIds,
      this.ctx.getUnlockedUpgrades?.(),
      this.getExcludedOverflow(),
    );
  }

  pickUpgrade(id: UpgradeId) {
    if (!this.choosing) return;
    const isAllMaxed = areAllUpgradesMaxed(
      this.weaponLevelMap(),
      this.ranks,
      this.ctx.getUnlockedUpgrades?.(),
    );
    if (isAllMaxed) {
      const ovId = id as OverflowUpgradeId;
      if (ovId === "vet_munitions") {
        this.vetMunitionsCount += 1;
        this.ctx.banner("NATO MUNITIONS (+6% DMG)", "#ffd60a");
      } else if (ovId === "vet_loader") {
        this.vetLoaderCount += 1;
        this.ctx.banner("OVERCLOCKED LOADER (+5% RATE)", "#ffd60a");
      } else if (ovId === "vet_vest") {
        this.vetVestCount += 1;
        this.ctx.setMaxHp(this.ctx.getMaxHp() + VET_VEST_HP_GAIN);
        this.ctx.setHp(Math.min(this.ctx.getMaxHp(), this.ctx.getHp() + VET_VEST_HP_GAIN));
        this.ctx.banner(`TACTICAL VEST (+${VET_VEST_HP_GAIN} MAX HP)`, "#ffd60a");
      } else {
        const healAmt = Math.max(40, Math.round(this.ctx.getMaxHp() * VET_RATIONS_HEAL_RATIO));
        this.ctx.setHp(Math.min(this.ctx.getMaxHp(), this.ctx.getHp() + healAmt));
        this.ctx.triggerBeerRage(VET_RATIONS_RAGE_SEC);
        this.ctx.banner(pick(LOOT_COPY.fieldRationsBanner, getLocale()), "#ffd60a");
      }
    } else {
      const weapon = WEAPONS.find((w) => w.id === id);
      if (weapon) {
        this.ctx.upgradeWeapon(weapon.id);
      } else if (
        id === "lumberjack" ||
        id === "pilsner" ||
        id === "nafo" ||
        id === "ghost" ||
        id === "optics" ||
        id === "logistics"
      ) {
        const pid = id as PassiveId;
        if (this.ranks[pid] < PASSIVE_MAX_RANK) {
          this.ranks[pid] += 1;
          if (pid === "lumberjack") {
            const gain = Math.round(HARDCORE_BASE_HP * LUMBERJACK_HP_RATIO_PER_RANK);
            this.ctx.setMaxHp(this.ctx.getMaxHp() + gain);
            this.ctx.setHp(Math.min(this.ctx.getMaxHp(), this.ctx.getHp() + gain));
          }
          if (pid === "pilsner") {
            const nextMax = this.ctx.getMaxBattery() + PILSNER_BATTERY_PER_RANK;
            this.ctx.setMaxBattery(nextMax);
            this.ctx.setRecharge(
              HARDCORE_BASE_RECHARGE * (1 + this.ranks.pilsner * PILSNER_RECHARGE_RATIO_PER_RANK),
            );
            this.ctx.setBattery(Math.min(nextMax, this.ctx.getBattery() + nextMax * 0.6));
          }
          if (pid === "nafo") this.dog.setVisible(true);
          if (pid === "ghost") this.ctx.onGhostPassiveUpgraded?.(this.ranks[pid]);
        }
      }
      this.ctx.banner(id.toUpperCase(), "#38b000");
    }
    if (this.xp >= this.xpNeed) {
      this.xp -= this.xpNeed;
      this.level += 1;
      this.xpNeed = nextXpNeed(this.level);
      if (this.level % 4 === 0) this.rerolls += 1;
      this.ctx.setHp(Math.min(this.ctx.getMaxHp(), this.ctx.getHp() + 7));
      const nextOffers = this.rollOffers();
      this.lastOfferIds = nextOffers.map((o) => o.id);
      this.ctx.pushStats();
      bus.emit("trigger-level-up", nextOffers);
      synth.level();
      return;
    }
    this.lastOfferIds = [];
    this.choosing = false;
    bus.emit("level-clear", null);
    this.ctx.resumeGame();
    this.ctx.pushStats();
  }

  tickDog(dt: number) {
    if (this.ranks.nafo <= 0) return;
    this.dog.setVisible(true);
    const faceX = this.ctx.getFaceX();
    const tx = this.ctx.player.x - faceX * 36;
    const ty = this.ctx.player.y + 18;
    this.dog.x += (tx - this.dog.x) * Math.min(1, dt * 6.5);
    this.dog.y += (ty - this.dog.y) * Math.min(1, dt * 6.5);
    this.dog.setDepth(this.dog.y);
    this.dog.setFlipX(faceX < 0);
    this.brickT -= dt;
    if (this.brickT <= 0) {
      const brick = getNafoBrickProfile(this.ranks.nafo);
      this.brickT = brick.intervalSec;
      const target = this.ctx.findNearestEnemy(this.dog.x, this.dog.y, true);
      if (target) {
        const ang = Math.atan2(target.y - this.dog.y, target.x - this.dog.x);
        const brickDmg = brick.damage * this.ctx.dmgMul();
        this.ctx.shoot(
          this.dog.x,
          this.dog.y,
          ang,
          310,
          brickDmg,
          brick.pierce,
          false,
          "brick",
          1.3,
          brick.aoe,
        );
      }
    }
  }
}
