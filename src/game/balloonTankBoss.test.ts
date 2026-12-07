import { describe, expect, it } from "vitest";
import {
  BALLOON_TANK_AMBUSH_OR_STEALTH_HIT_DMG,
  BALLOON_TANK_BASE_HP,
  BALLOON_TANK_HYPE_ALERTS,
  BALLOON_TANK_MAX_REGULAR_HIT_DMG,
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
} from "./balloonTankBoss";

describe("balloonTankBoss pure logic (Mission 4 Inflatable Tsar-Tank prank)", () => {
  it("fires escalating fake-out hype alerts at exact timestamps before 00:40", () => {
    expect(BALLOON_TANK_HYPE_ALERTS).toHaveLength(3);
    expect(getDueBalloonTankHypeAlert(0, 11.9)).toBeNull();
    expect(getDueBalloonTankHypeAlert(0, 12)?.banner).toContain("200-TON");
    expect(getDueBalloonTankHypeAlert(1, 23.9)).toBeNull();
    expect(getDueBalloonTankHypeAlert(1, 24)?.banner).toContain("LEAF BLOWER");
    expect(getDueBalloonTankHypeAlert(2, 31.9)).toBeNull();
    expect(getDueBalloonTankHypeAlert(2, 32)?.playSiren).toBe(true);
    expect(getDueBalloonTankHypeAlert(3, 39)).toBeNull();
  });

  it("caps regular hits so the tank deflates across 4 comical hits and raises the white flag", () => {
    let hp = BALLOON_TANK_BASE_HP; // 200
    let hits = 0;

    // Hit 1: massive raw weapon damage still caps at 55 so the prank plays out cleanly
    const h1 = evaluateBalloonTankHit({
      currentHp: hp,
      maxHp: BALLOON_TANK_BASE_HP,
      rawDamage: 999,
      hitsTakenSoFar: hits,
      isAmbushOrStealthRam: false,
      alreadySurrendering: false,
    });
    expect(h1.appliedDamage).toBe(BALLOON_TANK_MAX_REGULAR_HIT_DMG);
    expect(h1.nextHp).toBe(145);
    expect(h1.triggeredSurrender).toBe(false);
    expect(h1.nextStage).toBe("leaking");
    expect(h1.bannerText).toContain("INFLATABLE BALLOON");
    hp = h1.nextHp;
    hits = h1.nextHitsTaken;

    // Hit 2: transitions to sagging
    const h2 = evaluateBalloonTankHit({
      currentHp: hp,
      maxHp: BALLOON_TANK_BASE_HP,
      rawDamage: 200,
      hitsTakenSoFar: hits,
      isAmbushOrStealthRam: false,
      alreadySurrendering: false,
    });
    expect(h2.nextHp).toBe(90);
    expect(h2.nextStage).toBe("sagging");
    expect(h2.triggeredSurrender).toBe(false);
    hp = h2.nextHp;
    hits = h2.nextHitsTaken;

    // Hit 3: almost flat
    const h3 = evaluateBalloonTankHit({
      currentHp: hp,
      maxHp: BALLOON_TANK_BASE_HP,
      rawDamage: 200,
      hitsTakenSoFar: hits,
      isAmbushOrStealthRam: false,
      alreadySurrendering: false,
    });
    expect(h3.nextHp).toBe(35);
    expect(h3.nextStage).toBe("sagging");
    expect(h3.triggeredSurrender).toBe(false);
    hp = h3.nextHp;
    hits = h3.nextHitsTaken;

    // Hit 4: deflates completely and raises the white flag!
    const h4 = evaluateBalloonTankHit({
      currentHp: hp,
      maxHp: BALLOON_TANK_BASE_HP,
      rawDamage: 200,
      hitsTakenSoFar: hits,
      isAmbushOrStealthRam: false,
      alreadySurrendering: false,
    });
    expect(h4.nextHp).toBe(0);
    expect(h4.triggeredSurrender).toBe(true);
    expect(h4.nextStage).toBe("surrendering");
    expect(h4.bannerText).toContain("WHITE FLAG");

    // Shots while already surrendering deal 0 damage and beg for mercy
    const h5 = evaluateBalloonTankHit({
      currentHp: 0,
      maxHp: BALLOON_TANK_BASE_HP,
      rawDamage: 500,
      hitsTakenSoFar: 4,
      isAmbushOrStealthRam: true,
      alreadySurrendering: true,
    });
    expect(h5.appliedDamage).toBe(0);
    expect(h5.triggeredSurrender).toBe(false);
    expect(h5.floaterText).toContain("WHITE FLAG");
  });

  it("allows Article 5 Ambush or Flannel Stealth puncture to deflate the tank in 2 hits", () => {
    const a1 = evaluateBalloonTankHit({
      currentHp: BALLOON_TANK_BASE_HP,
      maxHp: BALLOON_TANK_BASE_HP,
      rawDamage: 400,
      hitsTakenSoFar: 0,
      isAmbushOrStealthRam: true,
      alreadySurrendering: false,
    });
    expect(a1.appliedDamage).toBe(BALLOON_TANK_AMBUSH_OR_STEALTH_HIT_DMG);
    expect(a1.nextHp).toBe(85);
    expect(a1.nextStage).toBe("sagging");

    const a2 = evaluateBalloonTankHit({
      currentHp: a1.nextHp,
      maxHp: BALLOON_TANK_BASE_HP,
      rawDamage: 400,
      hitsTakenSoFar: a1.nextHitsTaken,
      isAmbushOrStealthRam: true,
      alreadySurrendering: false,
    });
    expect(a2.nextHp).toBe(0);
    expect(a2.triggeredSurrender).toBe(true);
    expect(a2.nextStage).toBe("surrendering");
  });

  it("keeps all boss bar titles <= 38 chars and Press Start 2P glyph safe", () => {
    const stages = ["inflated", "leaking", "sagging", "surrendering"] as const;
    for (const st of stages) {
      const title = formatBalloonTankBossTitle(st);
      expect(title.length).toBeLessThanOrEqual(38);
      expect(getBalloonTankCrest(st).length).toBeGreaterThan(10);
      expect(getBalloonTankPhaseLabel(st).length).toBeGreaterThan(10);
      expect(getBalloonTankQuote(st, 0).length).toBeGreaterThan(10);
      expect(getBalloonTankQuote(st, 1).length).toBeGreaterThan(10);
    }
    expect(
      resolveBalloonTankStage({ hp: 200, maxHp: 200, hitsTaken: 0, surrendering: false }),
    ).toBe("inflated");
  });

  it("shrinks vertically as air leaks out and rotates comical attacks without back-to-back repeats", () => {
    const full = computeBalloonTankScale({
      hp: 200,
      maxHp: 200,
      surrendering: false,
      surrenderElapsed: 0,
      simTime: 0,
    });
    const low = computeBalloonTankScale({
      hp: 40,
      maxHp: 200,
      surrendering: false,
      surrenderElapsed: 0,
      simTime: 0,
    });
    expect(low.scaleY).toBeLessThan(full.scaleY);
    expect(low.scaleX).toBeGreaterThan(full.scaleX);

    const first = selectNextBalloonTankAttack({ attackIdx: 0, lastAttack: null });
    expect(first).toBe("morale_speech");
    let last = first;
    for (let i = 1; i <= 6; i++) {
      const next = selectNextBalloonTankAttack({ attackIdx: i, lastAttack: last });
      expect(next).not.toBe(last);
      expect(getBalloonTankAttackTuning(next).windupSec).toBeGreaterThan(0.5);
      last = next;
    }
  });
});
