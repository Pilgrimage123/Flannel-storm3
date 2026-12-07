import { describe, expect, it } from "vitest";
import {
  canTriggerMechEmpJam,
  canTriggerMechTableTrip,
  computeMiniNukeDamage,
  computeMiniNukeTargets,
  computeRedlineNovaAngles,
  computeRelayPylonPositions,
  getMechAttackQuote,
  getMechAttackTuning,
  getMechBossTitle,
  getMechDamageTakenMultiplier,
  getMechDoubleExposeCallout,
  getMechIdleTaunt,
  isFalloutClearedByAmbush,
  isPointInMiniNukeBlast,
  MECH_DISPLAY_HEIGHT,
  MECH_STAGGER_VULN_MULT,
  MINI_NUKE_BLAST_RADIUS,
  resolveMechPhase,
  selectNextMechAttack,
} from "./mechBoss";

describe("mechBoss (Mecha-Vlad MK-Z boss logic & Mini-Nukes)", () => {
  it("resolves normal, overdrive, and critical HP phases cleanly", () => {
    expect(resolveMechPhase(3000, 3000)).toBe("normal");
    expect(resolveMechPhase(1700, 3000)).toBe("normal");
    expect(resolveMechPhase(1650, 3000)).toBe("overdrive");
    expect(resolveMechPhase(800, 3000)).toBe("overdrive");
    expect(resolveMechPhase(750, 3000)).toBe("critical");
    expect(resolveMechPhase(1, 3000)).toBe("critical");
  });

  it("opens with mini_nuke and cycles through distinct attacks without immediate repeats", () => {
    expect(selectNextMechAttack(0, null, "normal", 350)).toBe("mini_nuke");
    expect(selectNextMechAttack(1, "mini_nuke", "normal", 350)).toBe("vulcan_sweep");

    let last = selectNextMechAttack(1, "mini_nuke", "normal", 350);
    const seen = new Set<string>(["mini_nuke", last]);
    for (let i = 2; i < 12; i++) {
      const next = selectNextMechAttack(
        i,
        last,
        i >= 6 ? "overdrive" : "normal",
        i % 2 === 0 ? 190 : 420,
      );
      expect(next).not.toBe(last);
      seen.add(next);
      last = next;
    }

    expect(seen.has("mini_nuke")).toBe(true);
    expect(seen.has("table_slam")).toBe(true);
    expect(seen.has("rocket_salvo")).toBe(true);
    expect(seen.has("vulcan_sweep")).toBe(true);
    expect(seen.has("redline_nova")).toBe(true);
  });

  it("generates 3 to 5 staggered, fair Mini-Nuke drop zones inside world bounds", () => {
    const normalZones = computeMiniNukeTargets(1800, 1800, 120, 0, 1500, 1800, "normal", 3);
    const overdriveZones = computeMiniNukeTargets(1800, 1800, 0, -100, 1500, 1800, "overdrive", 5);
    const criticalZones = computeMiniNukeTargets(100, 100, -200, -200, 400, 400, "critical", 7);

    expect(normalZones).toHaveLength(3);
    expect(overdriveZones).toHaveLength(4);
    expect(criticalZones).toHaveLength(5);

    // Every zone has staggered detonation delays and stays within safe world margins
    for (const zones of [normalZones, overdriveZones, criticalZones]) {
      for (let i = 0; i < zones.length; i++) {
        const z = zones[i]!;
        expect(z.x).toBeGreaterThanOrEqual(150);
        expect(z.x).toBeLessThanOrEqual(3450);
        expect(z.y).toBeGreaterThanOrEqual(150);
        expect(z.y).toBeLessThanOrEqual(3450);
        expect(z.radius).toBeGreaterThanOrEqual(80);
        expect(z.delay).toBeGreaterThan(0.8);
        if (i > 0) {
          expect(z.delay).toBeGreaterThan(zones[i - 1]!.delay);
        }
      }
    }
  });

  it("computes mini-nuke blast hit checks, distance falloff damage, and nova angles", () => {
    expect(isPointInMiniNukeBlast(100, 100, 100, 100, MINI_NUKE_BLAST_RADIUS)).toBe(true);
    expect(
      isPointInMiniNukeBlast(
        100 + MINI_NUKE_BLAST_RADIUS + 5,
        100,
        100,
        100,
        MINI_NUKE_BLAST_RADIUS,
      ),
    ).toBe(false);

    const centerDmg = computeMiniNukeDamage(0, MINI_NUKE_BLAST_RADIUS, 1, "normal");
    const edgeDmg = computeMiniNukeDamage(
      MINI_NUKE_BLAST_RADIUS - 2,
      MINI_NUKE_BLAST_RADIUS,
      1,
      "normal",
    );
    const outsideDmg = computeMiniNukeDamage(
      MINI_NUKE_BLAST_RADIUS + 10,
      MINI_NUKE_BLAST_RADIUS,
      1,
      "normal",
    );
    expect(centerDmg).toBeGreaterThan(edgeDmg);
    expect(edgeDmg).toBeGreaterThan(0);
    expect(outsideDmg).toBe(0);

    const overdriveAngles = computeRedlineNovaAngles("overdrive", 0);
    const criticalAngles = computeRedlineNovaAngles("critical", 1);
    expect(overdriveAngles).toHaveLength(12);
    expect(criticalAngles).toHaveLength(16);
    expect(MECH_DISPLAY_HEIGHT).toBeGreaterThanOrEqual(240);
  });

  it("provides faster attack tuning in overdrive/critical, unique parody quotes, and Body Double #4 titles", () => {
    const norm = getMechAttackTuning("mini_nuke", "normal");
    const crit = getMechAttackTuning("mini_nuke", "critical");
    expect(crit.windupSec).toBeLessThan(norm.windupSec);
    expect(crit.cooldownSec).toBeLessThan(norm.cooldownSec);
    expect(getMechAttackQuote("mini_nuke", 0).length).toBeGreaterThan(8);
    expect(getMechAttackQuote("table_slam", 1).length).toBeGreaterThan(8);

    expect(getMechBossTitle("normal")).toContain("DOUBLE #4");
    expect(getMechBossTitle("overdrive")).toContain("DOUBLE #4");
    expect(getMechBossTitle("critical")).toContain("DOUBLE #4");
    expect(getMechBossTitle("normal").length).toBeLessThanOrEqual(38);
    expect(getMechBossTitle("overdrive").length).toBeLessThanOrEqual(38);
    expect(getMechBossTitle("critical").length).toBeLessThanOrEqual(38);
    expect(getMechBossTitle("overdrive", "bunker_wifi_emp_jam").length).toBeLessThanOrEqual(38);
    expect(getMechBossTitle("overdrive", "table_decoy_trip").length).toBeLessThanOrEqual(38);
    expect(getMechIdleTaunt(0).toUpperCase()).toMatch(/BUNKER|DOUBLE #4/);
    expect(getMechDoubleExposeCallout(0).toUpperCase()).toMatch(/BUNKER/);
    expect(getMechDoubleExposeCallout(1).toUpperCase()).toMatch(/DOUBLE #4/);
  });

  it("supports M5 BUNKER WI-FI EMP JAM!, 20M TABLE TRIP!, fallout clearing, and Relay Pylons", () => {
    expect(
      canTriggerMechEmpJam({
        activeAttack: "mini_nuke",
        windupRemainingSec: 0.6,
        staggerTimerSec: 0,
        distanceToAmbushPx: 220,
        ambushRadiusPx: 200,
      }),
    ).toBe(true);

    expect(
      canTriggerMechEmpJam({
        activeAttack: "rocket_salvo",
        windupRemainingSec: 0.6,
        staggerTimerSec: 0,
        distanceToAmbushPx: 120,
        ambushRadiusPx: 200,
      }),
    ).toBe(false);

    expect(
      canTriggerMechTableTrip({
        activeAttack: "table_slam",
        staggerTimerSec: 0,
        distanceBetweenMechAndDecoyPx: 190,
      }),
    ).toBe(true);

    expect(isFalloutClearedByAmbush(1000, 1000, 84, 1120, 1000, 210)).toBe(true);
    expect(isFalloutClearedByAmbush(1000, 1000, 84, 1500, 1500, 210)).toBe(false);

    expect(getMechDamageTakenMultiplier(0)).toBe(1.0);
    expect(getMechDamageTakenMultiplier(2.0)).toBe(MECH_STAGGER_VULN_MULT);

    const pylons = computeRelayPylonPositions(1800, 1800);
    expect(pylons).toHaveLength(2);
    expect(pylons[0].x).toBeLessThan(1800);
    expect(pylons[1].x).toBeGreaterThan(1800);
  });
});
