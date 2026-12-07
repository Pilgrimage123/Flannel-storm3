import { describe, expect, it } from "vitest";
import {
  applySunflowerSeedPickup,
  canTriggerCatherineDecoyJam,
  CATHERINE_BOSS_NAME,
  CATHERINE_GEAR_CRIT_MUL,
  CATHERINE_GEAR_SHIELD_DMG_MUL,
  CATHERINE_STUN_DAMAGE_MUL,
  CATHERINE_TRACTOR_SLOW_MUL,
  computeAbsoluteAutocracyRingAngles,
  computeFabergeBombTargets,
  computeFabergeSpiralAngles,
  computeGovernorLaserAngle,
  computeImperialArtilleryTargets,
  computeMechanicalMonumentDrops,
  computePotemkinVillageDrops,
  computeRoyalFanProjectiles,
  consumeResistanceShield,
  evaluateCatherineHit,
  getCatherineAttackQuote,
  getCatherineAttackTuning,
  getCatherineMoveSpeed,
  getCatherinePhaseLabel,
  hasRoyalFanSecondWave,
  isPointHitByGovernorLaser,
  isTreadFireClearedByAmbush,
  RESISTANCE_SHIELD_MAX_CHARGES,
  resolveCatherinePhase,
  selectNextCatherineAttack,
  SUNFLOWER_SEEDS_PER_SHIELD,
  type CatherineAttackKind,
} from "./catherineBoss";

describe("Kateřina II. Veliká (CARS-BOT 3000) pure boss logic", () => {
  it("resolves all 3 combat phases accurately at 100-66%, 66-33%, and <33% HP", () => {
    expect(CATHERINE_BOSS_NAME).toBe("KATEŘINA II. VELIKÁ (CARS-BOT 3000)");
    expect(resolveCatherinePhase(1000, 1000)).toBe("phase1");
    expect(resolveCatherinePhase(670, 1000)).toBe("phase1");
    expect(resolveCatherinePhase(660, 1000)).toBe("phase2");
    expect(resolveCatherinePhase(340, 1000)).toBe("phase2");
    expect(resolveCatherinePhase(330, 1000)).toBe("phase3");
    expect(resolveCatherinePhase(1, 1000)).toBe("phase3");
    expect(resolveCatherinePhase(0, 1000)).toBe("phase3");

    expect(getCatherinePhaseLabel("phase1", "en")).toContain("PHASE I");
    expect(getCatherinePhaseLabel("phase2", "en")).toContain("PHASE II");
    expect(getCatherinePhaseLabel("phase3", "en")).toContain("PHASE III");
    expect(getCatherinePhaseLabel("phase1", "cs")).toContain("FÁZE I");
    expect(getCatherinePhaseLabel("phase2", "cs")).toContain("FÁZE II");
    expect(getCatherinePhaseLabel("phase3", "cs")).toContain("FÁZE III");
    expect(getCatherinePhaseLabel("phase1", "uk")).toContain("ФАЗА I");
  });

  it("scales movement speed across phases and applies Cyber-Tractor slow and Stun lock", () => {
    const p1 = getCatherineMoveSpeed("phase1", false, false);
    const p2 = getCatherineMoveSpeed("phase2", false, false);
    const p3 = getCatherineMoveSpeed("phase3", false, false);
    expect(p3).toBeGreaterThan(p2);
    expect(p2).toBeGreaterThan(p1);

    expect(getCatherineMoveSpeed("phase3", true, false)).toBe(
      Math.round(p3 * CATHERINE_TRACTOR_SLOW_MUL),
    );
    expect(getCatherineMoveSpeed("phase3", false, true)).toBe(0);
    expect(getCatherineMoveSpeed("phase2", true, true)).toBe(0);
  });

  it("cycles phase-appropriate attacks without repeating back-to-back and accelerates timings in later phases", () => {
    const p1Attacks = new Set<CatherineAttackKind>();
    let prev: CatherineAttackKind | null = null;
    for (let i = 0; i < 6; i++) {
      const next = selectNextCatherineAttack(i, prev, "phase1", 260);
      expect(next).not.toBe(prev);
      p1Attacks.add(next);
      prev = next;
    }
    expect(p1Attacks.has("royal_fan")).toBe(true);
    expect(p1Attacks.has("faberge_bombs")).toBe(true);
    expect(p1Attacks.has("imperial_artillery")).toBe(true);
    expect(p1Attacks.has("governor_laser")).toBe(true);
    expect(p1Attacks.has("absolute_autocracy")).toBe(false);

    expect(selectNextCatherineAttack(0, "royal_fan", "phase2", 200)).toBe("potemkin_drop");
    expect(selectNextCatherineAttack(1, "royal_fan", "phase2", 320)).toBe("crinoline_saw_rush");
    expect(selectNextCatherineAttack(0, "royal_fan", "phase3", 250)).toBe("absolute_autocracy");

    const t1 = getCatherineAttackTuning("governor_laser", "phase1");
    const t3 = getCatherineAttackTuning("governor_laser", "phase3");
    expect(t3.windupSec).toBeLessThan(t1.windupSec);
    expect(t3.cooldownSec).toBeLessThan(t1.cooldownSec);
    expect(getCatherineAttackQuote("absolute_autocracy", 0).length).toBeGreaterThan(8);
  });

  it("computes 180-degree Royal Fan spreads with two readable dodging gaps", () => {
    const fanP1 = computeRoyalFanProjectiles(0, "phase1", 0);
    const fanP3 = computeRoyalFanProjectiles(0, "phase3", 1);
    expect(fanP1).toHaveLength(9); // 11 slots - 2 gaps
    expect(fanP3).toHaveLength(13); // 15 slots - 2 gaps
    for (const p of fanP1) {
      expect(p.angle).toBeGreaterThanOrEqual(-Math.PI / 2 - 0.01);
      expect(p.angle).toBeLessThanOrEqual(Math.PI / 2 + 0.01);
    }
  });

  it("computes bounded Fabergé Cluster Bombs, spiral angles, and Imperial Artillery zones", () => {
    const bombsP1 = computeFabergeBombTargets(1800, 1800, 100, 0, "phase1", 2, 3600);
    const bombsP3 = computeFabergeBombTargets(60, 60, -100, -100, "phase3", 3, 3600);
    expect(bombsP1).toHaveLength(3);
    expect(bombsP3).toHaveLength(5);
    for (const b of bombsP3) {
      expect(b.x).toBeGreaterThanOrEqual(150);
      expect(b.y).toBeGreaterThanOrEqual(150);
    }
    expect(computeFabergeSpiralAngles("phase1", 0)).toHaveLength(8);
    expect(computeFabergeSpiralAngles("phase2", 0.3)).toHaveLength(10);
    expect(computeFabergeSpiralAngles("phase3", 0.5)).toHaveLength(12);

    const art = computeImperialArtilleryTargets(1800, 1800, 0, 0, 1, 3600);
    expect(art).toHaveLength(5);
  });

  it("sweeps Governor Laser smoothly and detects beam hits accurately", () => {
    const start = computeGovernorLaserAngle(0, 0, 1);
    const mid = computeGovernorLaserAngle(0, 0.5, 1);
    const end = computeGovernorLaserAngle(0, 1, 1);
    expect(start).toBeLessThan(0);
    expect(mid).toBeCloseTo(0, 4);
    expect(end).toBeGreaterThan(0);

    expect(isPointHitByGovernorLaser(250, 0, 0, 0, 0)).toBe(true);
    expect(isPointHitByGovernorLaser(250, 18, 0, 0, 0)).toBe(true);
    expect(isPointHitByGovernorLaser(250, 65, 0, 0, 0)).toBe(false);
    expect(isPointHitByGovernorLaser(-100, 0, 0, 0, 0)).toBe(false);
    expect(isPointHitByGovernorLaser(900, 0, 0, 0, 0)).toBe(false);
  });

  it("computes Potemkin Village drops (1 guaranteed medkit + 3 matryoshkas) and Phase 3 Absolute Autocracy rings + Monuments", () => {
    const drops = computePotemkinVillageDrops(1800, 1800, 2, 3600);
    expect(drops).toHaveLength(4);
    expect(drops.filter((d) => d.rewardKind === "medkit")).toHaveLength(1);
    expect(drops.filter((d) => d.rewardKind === "matryoshka")).toHaveLength(3);

    const ring0 = computeAbsoluteAutocracyRingAngles(0);
    const ring1 = computeAbsoluteAutocracyRingAngles(1);
    expect(ring0).toHaveLength(16);
    expect(ring1).toHaveLength(16);
    expect(ring1[0]).not.toBe(ring0[0]);

    const monuments = computeMechanicalMonumentDrops(1800, 1800, 1500, 1800, 1, 3600);
    expect(monuments).toHaveLength(3);
  });

  it("accumulates Sunflower Seeds into Resistance Shield charges (max 2) and absorbs hits", () => {
    let seeds = 0;
    let charges = 0;
    for (let i = 1; i <= SUNFLOWER_SEEDS_PER_SHIELD; i++) {
      const res = applySunflowerSeedPickup(seeds, charges);
      seeds = res.seeds;
      charges = res.charges;
      if (i < SUNFLOWER_SEEDS_PER_SHIELD) {
        expect(res.gainedCharge).toBe(false);
      } else {
        expect(res.gainedCharge).toBe(true);
        expect(charges).toBe(1);
        expect(seeds).toBe(0);
      }
    }

    // Max cap at RESISTANCE_SHIELD_MAX_CHARGES (2) still awards bonus XP
    const capped = applySunflowerSeedPickup(0, RESISTANCE_SHIELD_MAX_CHARGES);
    expect(capped.charges).toBe(RESISTANCE_SHIELD_MAX_CHARGES);
    expect(capped.gainedCharge).toBe(false);
    expect(capped.xpBonus).toBeGreaterThan(12);

    const hit1 = consumeResistanceShield(2);
    expect(hit1).toEqual({ absorbed: true, remainingCharges: 1 });
    const hit2 = consumeResistanceShield(1);
    expect(hit2).toEqual({ absorbed: true, remainingCharges: 0 });
    const hit3 = consumeResistanceShield(0);
    expect(hit3).toEqual({ absorbed: false, remainingCharges: 0 });
  });

  it("evaluates Phase 1 Gear Shield reduction, exposed gear CRIT sabotage, and 3s Stun threshold", () => {
    // Phase 1 closed gears -> damped by gear shield
    const shielded = evaluateCatherineHit({
      rawDamage: 100,
      phase: "phase1",
      gearsExposed: false,
      stunned: false,
      isGearWeakspotHit: false,
      gearDamageAccum: 0,
      maxHp: 4000,
      stunCd: 0,
    });
    expect(shielded.isShieldedBodyHit).toBe(true);
    expect(shielded.finalDamage).toBe(Math.round(100 * CATHERINE_GEAR_SHIELD_DMG_MUL));

    // Exposed gear weakspot hit -> CRIT! and accumulates toward stun threshold
    const gearHit1 = evaluateCatherineHit({
      rawDamage: 100,
      phase: "phase1",
      gearsExposed: true,
      stunned: false,
      isGearWeakspotHit: true,
      gearDamageAccum: 0,
      maxHp: 4000,
      stunCd: 0,
    });
    expect(gearHit1.isGearCrit).toBe(true);
    expect(gearHit1.finalDamage).toBe(Math.round(100 * CATHERINE_GEAR_CRIT_MUL));
    expect(gearHit1.triggeredStun).toBe(false);

    // Second hit crosses threshold -> triggers Stun!
    const gearHit2 = evaluateCatherineHit({
      rawDamage: 100,
      phase: "phase1",
      gearsExposed: true,
      stunned: false,
      isGearWeakspotHit: true,
      gearDamageAccum: gearHit1.nextGearDamageAccum,
      maxHp: 4000,
      stunCd: 0,
    });
    expect(gearHit2.isGearCrit).toBe(true);
    expect(gearHit2.triggeredStun).toBe(true);
    expect(gearHit2.nextGearDamageAccum).toBe(0);

    // While stunned -> +45% bonus damage
    const stunHit = evaluateCatherineHit({
      rawDamage: 100,
      phase: "phase2",
      gearsExposed: false,
      stunned: true,
      isGearWeakspotHit: false,
      gearDamageAccum: 0,
      maxHp: 4000,
      stunCd: 0,
    });
    expect(stunHit.finalDamage).toBe(Math.round(100 * CATHERINE_STUN_DAMAGE_MUL));
  });

  it("supports Whirlpool Gear Jam decoy stagger, Ambush tread-fire cleanse, and Phase 2/3 Royal Fan follow-up", () => {
    expect(canTriggerCatherineDecoyJam("crinoline_saw_rush", 0.8, 0, 0)).toBe(true);
    expect(canTriggerCatherineDecoyJam("crinoline_saw_rush", 0, 0, 0)).toBe(true);
    expect(canTriggerCatherineDecoyJam("royal_fan", 0, 0, 0)).toBe(false);
    expect(canTriggerCatherineDecoyJam("crinoline_saw_rush", 0.8, 1.2, 0)).toBe(false);
    expect(canTriggerCatherineDecoyJam("crinoline_saw_rush", 0.8, 0, 2.5)).toBe(false);

    expect(isTreadFireClearedByAmbush(100, 100, 42, 180, 100, 140)).toBe(true);
    expect(isTreadFireClearedByAmbush(500, 500, 42, 100, 100, 140)).toBe(false);

    expect(hasRoyalFanSecondWave("phase1")).toBe(false);
    expect(hasRoyalFanSecondWave("phase2")).toBe(true);
    expect(hasRoyalFanSecondWave("phase3")).toBe(true);
  });
});
