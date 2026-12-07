import assert from "node:assert/strict";
import { describe, it } from "vitest";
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
  VLADIMIR_BASE_HP,
  VLADIMIR_CHEST_ITEM_EFFECT,
  VLADIMIR_CHEST_ITEM_NAME,
  VLADIMIR_DEFEAT_BANNER,
  VLADIMIR_THREE_DAY_CYCLE_SEC,
  VLADIMIR_TRACTOR_DAMAGE_RATIO,
  VLADIMIR_TRACTOR_STUN_SEC,
} from "./vladimirBoss";

describe("vladimirBoss (Mission 10 Final Boss: Vladimír, Pán Dlouhého Stolu)", () => {
  it("scales imposing HP pool and resolves all 3 phases at 60% and 30% thresholds", () => {
    const base = computeVladimirMaxHp(1.0);
    const late = computeVladimirMaxHp(3.0);
    assert.ok(base >= VLADIMIR_BASE_HP);
    assert.ok(late > base);

    assert.equal(getVladimirPhase(100, 100), 1);
    assert.equal(getVladimirPhase(61, 100), 1);
    assert.equal(getVladimirPhase(60, 100), 2);
    assert.equal(getVladimirPhase(31, 100), 2);
    assert.equal(getVladimirPhase(30, 100), 3);
    assert.equal(getVladimirPhase(1, 100), 3);

    // Boss bar titles fit single-line budget (<= 38 chars)
    for (const phase of [1, 2, 3] as const) {
      assert.ok(getVladimirBossTitle(phase).length <= 38);
      assert.ok(getVladimirPhaseLabel(phase).length > 8);
      assert.ok(getVladimirQuote(phase, 0).length > 4);
    }
    assert.ok(getVladimirBossTitle(3, true).length <= 38);
    assert.ok(getVladimirPhaseTransitionBanner(2, "cs").includes("MECHA-MEDVĚDA"));
    assert.ok(getVladimirPhaseTransitionBanner(3, "cs").includes("COUVÁ"));
    assert.ok(getVladimirPhaseTransitionBanner(2, "en").includes("MECHA-BEAR"));
    assert.ok(getVladimirPhaseTransitionBanner(3, "uk").includes("ВІДСТУПАЄ"));
  });

  it("detects rotating long white table sweep collisions and computes 3 orbiting washer positions", () => {
    // Table pointing East (+X) from (1000, 1000)
    const directHit = computeLongTableSweepHit({
      bossX: 1000,
      bossY: 1000,
      tableAngle: 0,
      targetX: 1240,
      targetY: 1012,
      targetRadius: 18,
    });
    assert.equal(directHit.hit, true);
    assert.ok(Math.abs(directHit.pushY) > 0.5);

    // Behind the throne (-X) should not hit
    const behind = computeLongTableSweepHit({
      bossX: 1000,
      bossY: 1000,
      tableAngle: 0,
      targetX: 800,
      targetY: 1000,
      targetRadius: 18,
    });
    assert.equal(behind.hit, false);

    // Beyond table tip should not hit
    const far = computeLongTableSweepHit({
      bossX: 1000,
      bossY: 1000,
      tableAngle: 0,
      targetX: 1600,
      targetY: 1000,
      targetRadius: 18,
    });
    assert.equal(far.hit, false);

    // 3 orbiting washing machines spaced 120 degrees apart
    const w0 = computeWasherOrbitPos(1000, 1000, 0, 0, 3, 150);
    const w1 = computeWasherOrbitPos(1000, 1000, 0, 1, 3, 150);
    const w2 = computeWasherOrbitPos(1000, 1000, 0, 2, 3, 150);
    assert.ok(Math.abs(w0.x - 1150) < 1e-6);
    assert.ok(Math.hypot(w0.x - w1.x, w0.y - w1.y) > 250);
    assert.ok(Math.hypot(w1.x - w2.x, w1.y - w2.y) > 250);
  });

  it("shifts the Red Line bluff comically from POSLEDNÍ VAROVÁNÍ! to TEĎ UŽ OPRAVDU POSLEDNÍ! without firing", () => {
    assert.equal(getRedLineBluffLabel(0, "en"), "FINAL WARNING!");
    assert.equal(getRedLineBluffLabel(0, "cs"), "POSLEDNÍ VAROVÁNÍ!");
    const s1 = advanceRedLineBluff(0, "cs");
    assert.equal(s1.finished, false);
    assert.equal(s1.label, "TEĎ UŽ OPRAVDU POSLEDNÍ!");
    assert.ok(s1.shiftDist > 80);

    const s2 = advanceRedLineBluff(s1.nextStep, "cs");
    assert.equal(s2.finished, false);
    assert.ok(s2.shiftDist > 80);

    const s3 = advanceRedLineBluff(s2.nextStep, "cs");
    assert.equal(s3.finished, true);
    assert.equal(s3.shiftDist, 0);
  });

  it("ticks and resets Phase 2's 3-day countdown and applies heavy Tractor stun damage", () => {
    const midEn = stepThreeDayCountdown(VLADIMIR_THREE_DAY_CYCLE_SEC, 4.0, "en");
    assert.equal(midEn.label, "LEFT: 2 DAYS");

    const mid = stepThreeDayCountdown(VLADIMIR_THREE_DAY_CYCLE_SEC, 4.0, "cs");
    assert.equal(mid.resetTriggered, false);
    assert.equal(mid.daysDisplay, 2);
    assert.equal(mid.label, "ZBÝVÁ: 2 DNY");

    const oneDay = stepThreeDayCountdown(2.0, 0.5, "cs");
    assert.equal(oneDay.daysDisplay, 1);
    assert.equal(oneDay.label, "ZBÝVÁ: 1 DEN");

    const reset = stepThreeDayCountdown(0.2, 0.5, "cs");
    assert.equal(reset.resetTriggered, true);
    assert.equal(reset.daysDisplay, 3);
    assert.equal(reset.nextRemainingSec, VLADIMIR_THREE_DAY_CYCLE_SEC);

    const tractor = computeTractorHitOutcome({ maxHp: 20000, alreadyStunned: false }, "cs");
    assert.equal(tractor.damage, Math.round(20000 * VLADIMIR_TRACTOR_DAMAGE_RATIO));
    assert.equal(tractor.stunSec, VLADIMIR_TRACTOR_STUN_SEC);
    assert.ok(tractor.banner.includes("TRAKTOR"));
  });

  it("makes real Phase 3 Vladimír panic-retreat when approached and pulls Pavel toward Open Windows", () => {
    const close = computePhase3RealBehavior({
      bossX: 1200,
      bossY: 1200,
      playerX: 1050,
      playerY: 1200,
    });
    assert.equal(close.panicking, true);
    assert.ok(close.vxDir > 0.9); // retreats away (+X) from player

    const far = computePhase3RealBehavior({
      bossX: 1800,
      bossY: 1200,
      playerX: 1050,
      playerY: 1200,
    });
    assert.equal(far.panicking, false);

    // Open window pulling right (+X) toward window at (1400, 1200)
    const pull = computeOpenWindowPull({
      playerX: 1200,
      playerY: 1200,
      windowX: 1400,
      windowY: 1200,
    });
    assert.equal(pull.pulling, true);
    assert.ok(pull.pullVx > 40);
    assert.equal(pull.onSill, false);

    const onSill = computeOpenWindowPull({
      playerX: 1380,
      playerY: 1200,
      windowX: 1400,
      windowY: 1200,
    });
    assert.equal(onSill.onSill, true);
  });

  it("exposes damage/speed modifiers and comical Golden Chest ending copy", () => {
    assert.equal(
      getVladimirMoveSpeed({ phase: 2, stunned: true, dashing: true, panicking: false }),
      0,
    );
    assert.ok(
      getVladimirMoveSpeed({ phase: 2, stunned: false, dashing: true, panicking: false }) > 500,
    );
    assert.ok(
      computeVladimirDamageMultiplier({ stunned: true, phase: 2, washersRemaining: 0 }) > 1.4,
    );
    assert.ok(
      computeVladimirDamageMultiplier({ stunned: false, phase: 1, washersRemaining: 3 }) < 1.0,
    );

    assert.equal(VLADIMIR_DEFEAT_BANNER, "ÚSPĚŠNÝ PŘESUN NA VÝHODNĚJŠÍ POZICE!");
    assert.ok(VLADIMIR_CHEST_ITEM_NAME.includes("ČERVENÉ TLAČÍTKO"));
    assert.ok(VLADIMIR_CHEST_ITEM_EFFECT.includes("+50 %"));
  });
});
