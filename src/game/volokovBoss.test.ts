import { describe, expect, it } from "vitest";
import {
  canTriggerVolokovStagger,
  CIGAR_TOSS_RADIUS,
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
  isVolokovChargeAttack,
  KATYUSHA_STRIKE_RADIUS,
  resolveVolokovPhase,
  resolveVolokovStage,
  selectNextVolokovAttack,
  SMOKE_AMBUSH_CLEAR_RADIUS,
  SMOKE_BLIND_LINGER_SEC,
  SMOKE_MAX_BLIND_INTENSITY,
  type SmokeCloudZone,
} from "./volokovBoss";

describe("General Volokov & Katyusha boss logic (Mission 4)", () => {
  it("transitions from truck normal (>65%) to overdrive (<=65%) and dismounted wolf stage (<=35%)", () => {
    expect(resolveVolokovPhase(5000, 6200)).toBe("normal");
    expect(resolveVolokovStage(5000, 6200)).toBe("truck");

    expect(resolveVolokovPhase(4030, 6200)).toBe("overdrive");
    expect(resolveVolokovStage(4030, 6200)).toBe("truck");

    expect(resolveVolokovPhase(2170, 6200)).toBe("dismounted");
    expect(resolveVolokovStage(2170, 6200)).toBe("dismounted");
    expect(resolveVolokovPhase(900, 6200)).toBe("dismounted");
  });

  it("cycles Stage 1 truck attacks and switches to Stage 2 dismounted moves without repeats", () => {
    const a0 = selectNextVolokovAttack(0, null, "overdrive", 300);
    const a1 = selectNextVolokovAttack(1, a0, "overdrive", 300);
    const a2 = selectNextVolokovAttack(2, a1, "overdrive", 300);
    const a3 = selectNextVolokovAttack(3, a2, "overdrive", 300);

    expect(a0).toBe("katyusha_barrage");
    expect(a1).toBe("blinding_smoke");
    expect(a2).toBe("wolf_dash_salvo");
    expect(a3).toBe("nu_pogodi_hurricane");

    // Distant target at cycle 2 triggers wolf_dash_salvo in Stage 1
    expect(selectNextVolokovAttack(2, "blinding_smoke", "normal", 420)).toBe("wolf_dash_salvo");

    // Stage 2 dismounted cycles distinct wolf-chase attacks
    const d0 = selectNextVolokovAttack(0, null, "dismounted", 250);
    const d1 = selectNextVolokovAttack(1, d0, "dismounted", 250);
    const d2 = selectNextVolokovAttack(2, d1, "dismounted", 250);
    expect(d0).toBe("wolf_pounce");
    expect(d1).toBe("cigar_toss");
    expect(d2).toBe("shoulder_tube");

    // Distant target at cycle 2 triggers wolf_pounce in Stage 2
    expect(selectNextVolokovAttack(2, "cigar_toss", "dismounted", 380)).toBe("wolf_pounce");
  });

  it("governs Decoy Drift Crash stagger eligibility for charge attacks with cooldown", () => {
    expect(isVolokovChargeAttack("wolf_dash_salvo")).toBe(true);
    expect(isVolokovChargeAttack("wolf_pounce")).toBe(true);
    expect(isVolokovChargeAttack("katyusha_barrage")).toBe(false);
    expect(isVolokovChargeAttack("blinding_smoke")).toBe(false);

    expect(canTriggerVolokovStagger("wolf_dash_salvo", 0, 0)).toBe(true);
    expect(canTriggerVolokovStagger("wolf_pounce", 0, 0)).toBe(true);
    expect(canTriggerVolokovStagger("katyusha_barrage", 0, 0)).toBe(false);
    expect(canTriggerVolokovStagger("wolf_dash_salvo", 1.2, 0)).toBe(false);
    expect(canTriggerVolokovStagger("wolf_dash_salvo", 0, 5.0)).toBe(false);
  });

  it("provides faster windups and shorter cooldowns during overdrive and dismounted phases", () => {
    const normalBarrage = getVolokovAttackTuning("katyusha_barrage", "normal");
    const overdriveBarrage = getVolokovAttackTuning("katyusha_barrage", "overdrive");
    expect(overdriveBarrage.windupSec).toBeLessThan(normalBarrage.windupSec);
    expect(overdriveBarrage.cooldownSec).toBeLessThan(normalBarrage.cooldownSec);

    const pounce = getVolokovAttackTuning("wolf_pounce", "dismounted");
    expect(pounce.windupSec).toBeGreaterThan(0.5);
    expect(pounce.cooldownSec).toBeGreaterThan(1.0);

    expect(getVolokovAttackQuote("blinding_smoke", 0)).toContain("SMOKE");
    expect(getVolokovAttackQuote("cigar_toss", 0)).toContain("CIGAR");
  });

  it("generates a Rolling Katyusha Carpet corridor (6 zones normal, 10 crossing zones overdrive)", () => {
    const normalTargets = computeKatyushaBarrageTargets(
      1800,
      1800,
      120,
      0,
      2100,
      1800,
      "normal",
      0.5,
    );
    const overdriveTargets = computeKatyushaBarrageTargets(
      1800,
      1800,
      120,
      0,
      2100,
      1800,
      "overdrive",
      0.5,
    );

    expect(normalTargets).toHaveLength(6);
    expect(overdriveTargets).toHaveLength(10);

    // Primary corridor progresses monotonically along X with cascading delays
    for (let i = 1; i < normalTargets.length; i++) {
      expect(normalTargets[i]!.x).toBeGreaterThan(normalTargets[i - 1]!.x);
      expect(normalTargets[i]!.delay).toBeGreaterThan(normalTargets[i - 1]!.delay);
    }

    for (const t of overdriveTargets) {
      expect(t.x).toBeGreaterThanOrEqual(150);
      expect(t.x).toBeLessThanOrEqual(3450);
      expect(t.y).toBeGreaterThanOrEqual(150);
      expect(t.y).toBeLessThanOrEqual(3450);
      expect(t.radius).toBe(KATYUSHA_STRIKE_RADIUS);
      expect(t.delay).toBeGreaterThanOrEqual(1.05);
    }
  });

  it("generates 3 Belomorkanal Cigar Toss targets and 3 Shoulder Tube angles for Stage 2", () => {
    const cigars = computeCigarTossTargets(1800, 1800, 40, 0, 1500, 1800, 1);
    expect(cigars).toHaveLength(3);
    for (const c of cigars) {
      expect(c.kind).toBe("cigar");
      expect(c.radius).toBe(CIGAR_TOSS_RADIUS);
      expect(c.x).toBeGreaterThanOrEqual(150);
      expect(c.x).toBeLessThanOrEqual(3450);
    }

    const tubeAngles = computeShoulderTubeAngles(0);
    expect(tubeAngles).toHaveLength(3);
    expect(tubeAngles[1]).toBeCloseTo(0, 5);
    expect(tubeAngles[0]).toBeLessThan(0);
    expect(tubeAngles[2]).toBeGreaterThan(0);
  });

  it("computes direct Katyusha rocket fan angles centered on aim angle", () => {
    const normalAngles = computeKatyushaDirectFanAngles(0, "normal");
    const overdriveAngles = computeKatyushaDirectFanAngles(Math.PI / 2, "overdrive");

    expect(normalAngles).toHaveLength(5);
    expect(overdriveAngles).toHaveLength(7);
    expect(normalAngles[2]).toBeCloseTo(0, 5);
    expect(overdriveAngles[3]).toBeCloseTo(Math.PI / 2, 5);
  });

  it("spawns drifting blinding cigarette smoke clouds towards the player", () => {
    const normalClouds = computeBlindingSmokeClouds(1500, 1500, 1900, 1500, "normal");
    const overdriveClouds = computeBlindingSmokeClouds(1500, 1500, 1900, 1500, "overdrive");

    expect(normalClouds).toHaveLength(3);
    expect(overdriveClouds).toHaveLength(4);

    for (const c of normalClouds) {
      expect(c.radius).toBeGreaterThanOrEqual(100);
      expect(c.duration).toBeGreaterThan(5);
      expect(c.vx).toBeGreaterThan(0);
    }
  });

  it("caps HUD smoke blind at 55%, trims linger to 1.2s, and checks Ambush blast dispersal", () => {
    expect(SMOKE_MAX_BLIND_INTENSITY).toBe(0.55);
    expect(SMOKE_BLIND_LINGER_SEC).toBe(1.2);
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

    const insideBlind = computeSmokeCloudBlindIntensity(1000, 1000, clouds, 1.2);
    expect(insideBlind).toBeGreaterThan(0.45);
    expect(insideBlind).toBeLessThanOrEqual(SMOKE_MAX_BLIND_INTENSITY);

    const lingeringBlind = computeSmokeCloudBlindIntensity(2500, 2500, clouds, 0.6);
    expect(lingeringBlind).toBeGreaterThan(0.15);
    expect(lingeringBlind).toBeLessThanOrEqual(0.3);

    const clearBlind = computeSmokeCloudBlindIntensity(2500, 2500, clouds, 0);
    expect(clearBlind).toBe(0);

    // Article 5 Ambush smoke dispersal check
    expect(isSmokeCloudInAmbushBlast(1100, 1000, 114, 1000, 1000, SMOKE_AMBUSH_CLEAR_RADIUS)).toBe(
      true,
    );
    expect(isSmokeCloudInAmbushBlast(1600, 1000, 114, 1000, 1000, SMOKE_AMBUSH_CLEAR_RADIUS)).toBe(
      false,
    );
  });

  it("computes smoke tick damage and Katyusha / cigar blast damage with distance falloff", () => {
    const normalSmokeDmg = computeSmokeTickDamage(1.0, "normal");
    const overdriveSmokeDmg = computeSmokeTickDamage(1.0, "overdrive");
    expect(normalSmokeDmg).toBeGreaterThanOrEqual(4);
    expect(overdriveSmokeDmg).toBeGreaterThanOrEqual(normalSmokeDmg);

    const directHit = computeKatyushaBlastDamage(0, 88, 1.0, "normal");
    const edgeHit = computeKatyushaBlastDamage(80, 88, 1.0, "normal");
    const missHit = computeKatyushaBlastDamage(105, 88, 1.0, "normal");
    const cigarHit = computeKatyushaBlastDamage(0, 74, 1.0, "dismounted", "cigar");

    expect(directHit).toBeGreaterThan(edgeHit);
    expect(edgeHit).toBeGreaterThan(0);
    expect(missHit).toBe(0);
    expect(cigarHit).toBeGreaterThan(0);
    expect(cigarHit).toBeLessThan(directHit);
  });
});
