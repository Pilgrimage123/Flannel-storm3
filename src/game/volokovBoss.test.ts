import { describe, expect, it } from "vitest";
import {
  computeBlindingSmokeClouds,
  computeKatyushaBarrageTargets,
  computeKatyushaBlastDamage,
  computeKatyushaDirectFanAngles,
  computeSmokeCloudBlindIntensity,
  computeSmokeTickDamage,
  getVolokovAttackQuote,
  getVolokovAttackTuning,
  isPointInSmokeCloud,
  KATYUSHA_STRIKE_RADIUS,
  resolveVolokovPhase,
  selectNextVolokovAttack,
  type SmokeCloudZone,
} from "./volokovBoss";

describe("General Volokov & Katyusha boss logic (Mission 5)", () => {
  it("transitions into overdrive at <=55% HP and critical at <=25% HP", () => {
    expect(resolveVolokovPhase(4000, 6200)).toBe("normal");
    expect(resolveVolokovPhase(3420, 6200)).toBe("normal");
    expect(resolveVolokovPhase(3410, 6200)).toBe("overdrive");
    expect(resolveVolokovPhase(1550, 6200)).toBe("critical");
    expect(resolveVolokovPhase(900, 6200)).toBe("critical");
  });

  it("cycles through signature Katyusha and blinding smoke attacks without repeating", () => {
    const a0 = selectNextVolokovAttack(0, null, "overdrive", 300);
    const a1 = selectNextVolokovAttack(1, a0, "overdrive", 300);
    const a2 = selectNextVolokovAttack(2, a1, "overdrive", 300);
    const a3 = selectNextVolokovAttack(3, a2, "overdrive", 300);

    expect(a0).toBe("katyusha_barrage");
    expect(a1).toBe("blinding_smoke");
    expect(a2).toBe("wolf_dash_salvo");
    expect(a3).toBe("nu_pogodi_hurricane");

    // Distant target at cycle 2 triggers wolf_dash_salvo
    expect(selectNextVolokovAttack(2, "blinding_smoke", "normal", 420)).toBe("wolf_dash_salvo");
  });

  it("provides faster windups and shorter cooldowns during overdrive and critical phases", () => {
    const normalBarrage = getVolokovAttackTuning("katyusha_barrage", "normal");
    const overdriveBarrage = getVolokovAttackTuning("katyusha_barrage", "overdrive");
    const criticalBarrage = getVolokovAttackTuning("katyusha_barrage", "critical");
    expect(overdriveBarrage.windupSec).toBeLessThan(normalBarrage.windupSec);
    expect(criticalBarrage.windupSec).toBeLessThan(overdriveBarrage.windupSec);
    expect(overdriveBarrage.cooldownSec).toBeLessThan(normalBarrage.cooldownSec);

    const quote = getVolokovAttackQuote("blinding_smoke", 0);
    expect(quote).toContain("SMOKE");
  });

  it("generates clamped Katyusha rocket barrage target zones across the battlefield", () => {
    const normalTargets = computeKatyushaBarrageTargets(
      1800,
      1800,
      0,
      0,
      2100,
      1800,
      "normal",
      0.5,
    );
    const overdriveTargets = computeKatyushaBarrageTargets(
      1800,
      1800,
      0,
      0,
      2100,
      1800,
      "overdrive",
      0.5,
    );
    const criticalTargets = computeKatyushaBarrageTargets(
      180,
      180,
      -50,
      -50,
      400,
      400,
      "critical",
      1.2,
    );

    expect(normalTargets).toHaveLength(4);
    expect(overdriveTargets).toHaveLength(6);
    expect(criticalTargets).toHaveLength(8);

    for (const t of criticalTargets) {
      expect(t.x).toBeGreaterThanOrEqual(150);
      expect(t.x).toBeLessThanOrEqual(3450);
      expect(t.y).toBeGreaterThanOrEqual(150);
      expect(t.y).toBeLessThanOrEqual(3450);
      expect(t.radius).toBe(KATYUSHA_STRIKE_RADIUS);
      expect(t.delay).toBeGreaterThanOrEqual(1.05);
    }
  });

  it("computes direct Katyusha rocket fan angles centered on aim angle", () => {
    const normalAngles = computeKatyushaDirectFanAngles(0, "normal");
    const overdriveAngles = computeKatyushaDirectFanAngles(Math.PI / 2, "overdrive");
    const criticalAngles = computeKatyushaDirectFanAngles(0, "critical");

    expect(normalAngles).toHaveLength(5);
    expect(overdriveAngles).toHaveLength(7);
    expect(criticalAngles).toHaveLength(9);
    expect(normalAngles[2]).toBeCloseTo(0, 5);
    expect(overdriveAngles[3]).toBeCloseTo(Math.PI / 2, 5);
  });

  it("spawns drifting blinding cigarette smoke clouds towards the player", () => {
    const normalClouds = computeBlindingSmokeClouds(1500, 1500, 1900, 1500, "normal");
    const overdriveClouds = computeBlindingSmokeClouds(1500, 1500, 1900, 1500, "overdrive");
    const criticalClouds = computeBlindingSmokeClouds(1500, 1500, 1900, 1500, "critical");

    expect(normalClouds).toHaveLength(3);
    expect(overdriveClouds).toHaveLength(4);
    expect(criticalClouds).toHaveLength(5);

    for (const c of normalClouds) {
      expect(c.radius).toBeGreaterThanOrEqual(100);
      expect(c.duration).toBeGreaterThan(5);
      expect(c.vx).toBeGreaterThan(0);
    }
  });

  it("detects when General Pavel is inside a cigarette smoke cloud and calculates blinding intensity", () => {
    expect(isPointInSmokeCloud(1000, 1000, 1050, 1040, 120)).toBe(true);
    expect(isPointInSmokeCloud(1000, 1000, 1300, 1300, 120)).toBe(false);

    const clouds: SmokeCloudZone[] = [
      {
        id: 1,
        x: 1000,
        y: 1000,
        vx: 10,
        vy: 0,
        radius: 130,
        elapsed: 1.0,
        duration: 6.5,
        tickTimer: 0.4,
      },
    ];

    const insideBlind = computeSmokeCloudBlindIntensity(1010, 1005, clouds, 1.8);
    expect(insideBlind).toBeGreaterThan(0.75);
    expect(insideBlind).toBeLessThanOrEqual(1.0);

    const lingeringBlind = computeSmokeCloudBlindIntensity(2500, 2500, clouds, 0.9);
    expect(lingeringBlind).toBeGreaterThan(0.2);
    expect(lingeringBlind).toBeLessThan(0.6);

    const clearBlind = computeSmokeCloudBlindIntensity(2500, 2500, clouds, 0);
    expect(clearBlind).toBe(0);
  });

  it("computes smoke tick damage and Katyusha blast damage with distance falloff", () => {
    const normalSmokeDmg = computeSmokeTickDamage(1.0, "normal");
    const overdriveSmokeDmg = computeSmokeTickDamage(1.0, "overdrive");
    const criticalSmokeDmg = computeSmokeTickDamage(1.0, "critical");
    expect(normalSmokeDmg).toBeGreaterThanOrEqual(4);
    expect(overdriveSmokeDmg).toBeGreaterThan(normalSmokeDmg);
    expect(criticalSmokeDmg).toBeGreaterThan(overdriveSmokeDmg);

    const directHit = computeKatyushaBlastDamage(0, 92, 1.0, "normal");
    const edgeHit = computeKatyushaBlastDamage(85, 92, 1.0, "normal");
    const missHit = computeKatyushaBlastDamage(105, 92, 1.0, "normal");

    expect(directHit).toBeGreaterThan(edgeHit);
    expect(edgeHit).toBeGreaterThan(0);
    expect(missHit).toBe(0);
  });
});
