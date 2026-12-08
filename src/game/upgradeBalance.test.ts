import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { PASSIVES, WEAPONS } from "./catalog";
import { getGhostRankProfile } from "./ghostOfKyiv";
import {
  canRerollUpgradeOffers,
  computeCritProfile,
  computeDamageMultipliers,
  computeIncomingPlayerDamage,
  computeSandalsHazardResist,
  computeSandalsMoveSpeedMul,
  computeSunflowerCaptureRateMul,
  computeSunflowerDiplomacyBonus,
  computeSunflowerPatchRadiusMul,
  computeVeraDecoyRadiusMul,
  computeVeraStaggerDurationMul,
  computeVeraTargetDamageMul,
  isCovertWeapon,
  rollUpgradeOffers,
} from "./rules";
import {
  ARTICLE5_MAX_STACKS,
  evaluateWeaponRankMetrics,
  getNafoBrickProfile,
  getSandalsProfile,
  getSunflowerBloomKillStep,
  VET_LOADER_MAX_PICKS,
} from "./upgradeBalance";

describe("In-arena upgrade balance invariants", () => {
  it("scales every weapon monotonically across Ranks 1..5 without dead ranks or single-rank cliffs", () => {
    for (const w of WEAPONS) {
      const scores: number[] = [];
      for (let r = 1; r <= 5; r++) {
        scores.push(evaluateWeaponRankMetrics(w.id, r).effectiveScore);
      }
      for (let i = 1; i < scores.length; i++) {
        const prev = scores[i - 1]!;
        const curr = scores[i]!;
        const ratio = curr / prev;
        assert.ok(
          curr > prev,
          `${w.id} Rank ${i + 1} (${curr.toFixed(1)}) must exceed Rank ${i} (${prev.toFixed(1)})`,
        );
        assert.ok(
          ratio <= 1.85,
          `${w.id} Rank ${i + 1} jump (${ratio.toFixed(2)}x) exceeds 1.85x cliff cap`,
        );
      }
      // Total Rank 1 -> Rank 5 growth should be substantial (at least 3.5x)
      const totalGrowth = scores[4]! / scores[0]!;
      assert.ok(
        totalGrowth >= 3.5,
        `${w.id} Rank 1->5 growth (${totalGrowth.toFixed(2)}x) is too flat`,
      );
    }
  });

  it("keeps all weapons within a balanced horizontal role envelope at Ranks 1, 3, and 5", () => {
    for (const rank of [1, 3, 5] as const) {
      const scores = WEAPONS.map((w) => ({
        id: w.id,
        score: evaluateWeaponRankMetrics(w.id, rank).effectiveScore,
      }));
      const min = Math.min(...scores.map((s) => s.score));
      const max = Math.max(...scores.map((s) => s.score));
      assert.ok(
        max / min <= 3.2,
        `Rank ${rank} spread too wide: max=${max.toFixed(1)}, min=${min.toFixed(1)} (${scores.map((s) => `${s.id}:${s.score.toFixed(0)}`).join(", ")})`,
      );
    }
  });

  it("gives Ghost of Kyiv and NAFO Fella strictly monotonic 5-rank progression with zero dead ranks", () => {
    for (let r = 1; r < 5; r++) {
      const gCurr = getGhostRankProfile(r);
      const gNext = getGhostRankProfile(r + 1);
      assert.ok(gNext.cooldownSec < gCurr.cooldownSec, `Ghost R${r + 1} cooldown should drop`);
      assert.ok(
        gNext.bossDamageRatio > gCurr.bossDamageRatio,
        `Ghost R${r + 1} boss ratio should increase`,
      );
      assert.ok(
        gNext.contrailDpsBase > gCurr.contrailDpsBase,
        `Ghost R${r + 1} contrail DPS should increase`,
      );
      assert.ok(
        gNext.moraleMaxBonus > gCurr.moraleMaxBonus,
        `Ghost R${r + 1} morale cap should increase`,
      );

      const nCurr = getNafoBrickProfile(r);
      const nNext = getNafoBrickProfile(r + 1);
      assert.ok(nNext.intervalSec < nCurr.intervalSec, `NAFO R${r + 1} interval should drop`);
      assert.ok(nNext.damage > nCurr.damage, `NAFO R${r + 1} brick damage should increase`);
      assert.ok(nNext.aoe > nCurr.aoe, `NAFO R${r + 1} brick AoE should increase`);
    }
    assert.equal(getGhostRankProfile(5).jetCount, 3);
    assert.equal(getNafoBrickProfile(5).pierce, 3);
  });

  it("caps Article 5 Overcharge stacks at 8 and applies Lumberjack DR multiplicatively with Pilsner Rage", () => {
    const atCap = computeDamageMultipliers(true, ARTICLE5_MAX_STACKS, 0, 0);
    const overCap = computeDamageMultipliers(true, 30, 0, 0);
    assert.equal(overCap.dmgMul, atCap.dmgMul);
    assert.equal(overCap.rateMul, atCap.rateMul);
    assert.equal(overCap.areaMul, atCap.areaMul);

    // 100 raw dmg -> R5 Lumberjack (-25%) = 75 -> + Pilsner Rage (*0.65) = 48.75
    assert.equal(computeIncomingPlayerDamage(100, 0, 5), 75);
    assert.ok(Math.abs(computeIncomingPlayerDamage(100, 4, 5) - 48.75) < 1e-6);
  });

  it("scales Czech Optics at +5% crit chance and +10% crit damage per rank", () => {
    const r0 = computeCritProfile(false, false, 0);
    const r5 = computeCritProfile(false, false, 5);
    assert.ok(Math.abs(r5.chance - (r0.chance + 0.25)) < 1e-6);
    assert.ok(Math.abs(r5.multiplier - (r0.multiplier + 0.5)) < 1e-6);
  });

  it("excludes Overclocked Loader from Veteran Requisition offers once capped", () => {
    const maxWeapons = Object.fromEntries(WEAPONS.map((w) => [w.id, 5]));
    const maxPassives = Object.fromEntries(PASSIVES.map((p) => [p.id, 5])) as Record<
      (typeof PASSIVES)[number]["id"],
      number
    >;
    const excluded = new Set<"vet_loader">(["vet_loader"]);

    assert.equal(VET_LOADER_MAX_PICKS, 10);
    assert.equal(canRerollUpgradeOffers(maxWeapons, maxPassives, 3, undefined, excluded), false);
    const offers = rollUpgradeOffers(
      maxWeapons,
      maxPassives,
      () => 0.42,
      "en",
      undefined,
      undefined,
      excluded,
    );
    assert.equal(offers.length, 3);
    assert.ok(offers.every((o) => o.id !== "vet_loader"));
  });

  it("scales VERA-NG Passive Radar and Sunflower Diplomacy across Ranks 1..5", () => {
    assert.equal(isCovertWeapon("cz75"), true);
    assert.equal(isCovertWeapon("viktor"), false);

    assert.ok(Math.abs(computeVeraDecoyRadiusMul(5) - 1.4) < 1e-6);
    assert.ok(Math.abs(computeVeraStaggerDurationMul(5) - 1.25) < 1e-6);
    assert.ok(Math.abs(computeVeraTargetDamageMul("dog", false, 5) - 1.3) < 1e-6);
    assert.ok(Math.abs(computeVeraTargetDamageMul("boss", true, 5) - 1.3) < 1e-6);
    assert.equal(computeVeraTargetDamageMul("conscript", false, 5), 1);

    assert.equal(getSunflowerBloomKillStep(0), 4);
    assert.equal(getSunflowerBloomKillStep(3), 3);
    assert.equal(getSunflowerBloomKillStep(5), 2);
    assert.ok(Math.abs(computeSunflowerCaptureRateMul(5) - 1.75) < 1e-6);
    assert.ok(Math.abs(computeSunflowerPatchRadiusMul(5) - 1.4) < 1e-6);

    const activeTempo = computeSunflowerDiplomacyBonus(true, 5);
    assert.ok(Math.abs(activeTempo.dmgMul - 1.2) < 1e-6);
    assert.ok(Math.abs(activeTempo.moveSpeedMul - 1.2) < 1e-6);
    assert.deepEqual(computeSunflowerDiplomacyBonus(false, 5), { dmgMul: 1, moveSpeedMul: 1 });

    assert.equal(isCovertWeapon("lasereyes"), false);
    assert.equal(isCovertWeapon("vortex"), false);
    assert.equal(isCovertWeapon("kegs"), false);
    assert.ok(Math.abs(computeSandalsMoveSpeedMul(5) - 1.2) < 1e-6);
    assert.ok(Math.abs(computeSandalsHazardResist(5) - 1.0) < 1e-6);
    assert.equal(getSandalsProfile(1).targets, 2);
    assert.equal(getSandalsProfile(5).targets, 6);
    assert.ok(getSandalsProfile(5).damage > getSandalsProfile(1).damage);
  });
});
