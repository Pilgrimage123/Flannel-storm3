import assert from "node:assert/strict";
import { describe, it } from "vitest";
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
  SEAGAL_BASE_HP,
  SEAGAL_PASSPORT_DAMAGE_MUL,
  SEAGAL_STAGGER_DAMAGE_MUL,
  shouldTriggerBullshidoSelfThrow,
} from "./seagalBoss";

describe("seagalBoss (Mission 12 True Finale: Grandmaster Steven Seagal)", () => {
  it("scales imposing HP pool and resolves all 3 phases at 65% and 30% thresholds", () => {
    const base = computeSeagalMaxHp(1.0);
    const late = computeSeagalMaxHp(3.0);
    assert.ok(base >= SEAGAL_BASE_HP);
    assert.ok(late > base);

    assert.equal(getSeagalPhase(100, 100), 1);
    assert.equal(getSeagalPhase(66, 100), 1);
    assert.equal(getSeagalPhase(65, 100), 2);
    assert.equal(getSeagalPhase(31, 100), 2);
    assert.equal(getSeagalPhase(30, 100), 3);
    assert.equal(getSeagalPhase(1, 100), 3);

    for (const locale of ["en", "cs", "uk"] as const) {
      for (const phase of [1, 2, 3] as const) {
        assert.ok(
          getSeagalBossTitle(phase, false, locale).length <= 38,
          `title too long for ${locale} p${phase}`,
        );
        assert.ok(getSeagalPhaseLabel(phase, locale).length > 8);
        assert.ok(getSeagalQuote(phase, 0, locale).length > 4);
      }
      assert.ok(getSeagalBossTitle(3, true, locale).length <= 38);
      assert.ok(getSeagalDefeatBanner(locale).length > 10);
      assert.ok(getSeagalStaggerBanner("decoy", locale).length > 10);
      assert.ok(getSeagalStaggerBanner("ambush", locale).length > 10);
      const item = getSeagalChestItem(locale);
      assert.ok(item.name.length > 8);
      assert.ok(item.effect.includes("0"));
    }

    assert.ok(getSeagalPhaseTransitionBanner(2, "en").includes("KUNOICHI"));
    assert.ok(getSeagalPhaseTransitionBanner(3, "en").includes("STOOD UP"));
  });

  it("picks deterministic signature openers and avoids back-to-back repeats", () => {
    assert.equal(
      pickSeagalAttack({
        phase: 1,
        attackIndex: 0,
        lastAttack: null,
        hpRatio: 1,
        passportOrbsActive: 0,
      }),
      "aikido_wave",
    );
    assert.equal(
      pickSeagalAttack({
        phase: 2,
        attackIndex: 0,
        lastAttack: null,
        hpRatio: 0.6,
        passportOrbsActive: 0,
      }),
      "prop_fan",
    );
    assert.equal(
      pickSeagalAttack({
        phase: 3,
        attackIndex: 0,
        lastAttack: null,
        hpRatio: 0.25,
        passportOrbsActive: 0,
      }),
      "passport_orbs",
    );

    for (const phase of [1, 2, 3] as const) {
      let prev = pickSeagalAttack({
        phase,
        attackIndex: 0,
        lastAttack: null,
        hpRatio: 0.5,
        passportOrbsActive: 0,
      });
      for (let i = 1; i <= 8; i++) {
        const next = pickSeagalAttack({
          phase,
          attackIndex: i,
          lastAttack: prev,
          hpRatio: 0.5,
          passportOrbsActive: phase === 3 ? 2 : 0,
        });
        assert.notEqual(next, prev);
        prev = next;
      }
    }
  });

  it("handles speed, damage multipliers, and passport orb geometry", () => {
    assert.equal(
      getSeagalMoveSpeed({ phase: 1, stunned: true, charging: false, channelingCarrot: false }),
      0,
    );
    assert.equal(
      getSeagalMoveSpeed({ phase: 1, stunned: false, charging: false, channelingCarrot: true }),
      0,
    );
    assert.ok(
      getSeagalMoveSpeed({ phase: 1, stunned: false, charging: true, channelingCarrot: false }) >
        getSeagalMoveSpeed({ phase: 3, stunned: false, charging: true, channelingCarrot: false }),
    );
    assert.ok(
      getSeagalMoveSpeed({ phase: 3, stunned: false, charging: false, channelingCarrot: false }) <
        getSeagalMoveSpeed({ phase: 1, stunned: false, charging: false, channelingCarrot: false }),
    );

    assert.equal(
      computeSeagalDamageMultiplier({ stunned: true, passportOrbsActive: 4 }),
      SEAGAL_STAGGER_DAMAGE_MUL,
    );
    assert.equal(
      computeSeagalDamageMultiplier({ stunned: false, passportOrbsActive: 4 }),
      SEAGAL_PASSPORT_DAMAGE_MUL,
    );
    assert.equal(computeSeagalDamageMultiplier({ stunned: false, passportOrbsActive: 0 }), 1.0);

    const o0 = computePassportOrbPos(500, 500, 0, 0, 4, 120);
    const o1 = computePassportOrbPos(500, 500, 0, 1, 4, 120);
    assert.ok(Math.abs(o0.x - 620) < 1e-6);
    assert.ok(Math.abs(o1.y - 620) < 1e-6);
  });

  it("resolves Bullshido Self-Throw decoy bait and Cut! Scene Over! ambush counterplay", () => {
    assert.equal(
      shouldTriggerBullshidoSelfThrow({
        charging: true,
        bossX: 100,
        bossY: 100,
        decoyX: 140,
        decoyY: 120,
        decoyActive: true,
      }),
      true,
    );
    assert.equal(
      shouldTriggerBullshidoSelfThrow({
        charging: false,
        bossX: 100,
        bossY: 100,
        decoyX: 110,
        decoyY: 100,
        decoyActive: true,
      }),
      false,
    );
    assert.equal(
      shouldTriggerBullshidoSelfThrow({
        charging: true,
        bossX: 100,
        bossY: 100,
        decoyX: 400,
        decoyY: 400,
        decoyActive: true,
      }),
      false,
    );

    const res = resolveSeagalAmbushCounterplay({
      distance: 150,
      ambushRadius: 220,
      channelingCarrot: true,
      passportOrbsActive: 3,
      activeLasers: 2,
    });
    assert.equal(res.triggered, true);
    assert.equal(res.interruptedCarrot, true);
    assert.equal(res.shatteredPassports, 3);
    assert.equal(res.clearedLasers, 2);
    assert.ok(res.staggerSec > 0);
    assert.ok(res.batteryRefund > 0);
  });
});
