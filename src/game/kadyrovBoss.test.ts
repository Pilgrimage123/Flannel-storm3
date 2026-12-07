import { describe, expect, it } from "vitest";
import {
  applyBrainRotMovementVector,
  computeEmptyBarrageRicochets,
  computeGoldenPanicProjectiles,
  computeKadyrovMedalModifiers,
  computeTikTokBattalionFormation,
  evaluateKadyrovHit,
  evaluateStrategicRetreat,
  formatKadyrovBossTitle,
  getKadyrovAttackQuote,
  getKadyrovAttackTuning,
  getKadyrovPhaseLabel,
  isKadyrovGasStationRevealed,
  KADYROV_BRAIN_ROT_DURATION_SEC,
  KADYROV_CYBERTRUCK_DISPLAY_HEIGHT,
  KADYROV_CYBERTRUCK_RIDE_DURATION_SEC,
  KADYROV_CYBERTRUCK_TRAPPED_DMG_MULT,
  KADYROV_CYBERTRUCK_TRAPPED_DURATION_SEC,
  KADYROV_DISPLAY_HEIGHT,
  KADYROV_DON_SHOUT_INTERVAL_SEC,
  KADYROV_PRADA_SLIP_CHANCE,
  KADYROV_PRADA_SLIP_SELF_DMG_RATIO,
  KADYROV_SELF_MEDAL_COUNT,
  resolveKadyrovPhase,
  rollPradaBootSlip,
  selectFurthestRosneftCorner,
  selectNextKadyrovAttack,
  shouldTriggerSelfMedaling,
} from "./kadyrovBoss";

describe("kadyrovBoss pure logic (Generálplukovník Ramzan 'Don' Kadyrov, Ničitel semaforů)", () => {
  it("keeps Kadyrov's Cybertruck larger than Kadyrov on foot", () => {
    expect(KADYROV_CYBERTRUCK_DISPLAY_HEIGHT).toBeGreaterThan(KADYROV_DISPLAY_HEIGHT);
  });

  it("resolves 3 phases at 100%-65% (Phase 1), 65%-30% (Phase 2), and <=30% (Phase 3)", () => {
    expect(resolveKadyrovPhase(4200, 4200)).toBe("phase1");
    expect(resolveKadyrovPhase(2731, 4200)).toBe("phase1");
    expect(resolveKadyrovPhase(2730, 4200)).toBe("phase2");
    expect(resolveKadyrovPhase(1500, 4200)).toBe("phase2");
    expect(resolveKadyrovPhase(1260, 4200)).toBe("phase3");
    expect(resolveKadyrovPhase(400, 4200)).toBe("phase3");

    expect(getKadyrovPhaseLabel("phase1", "cs")).toContain("TIKTOKOVÁ OFENZÍVA");
    expect(getKadyrovPhaseLabel("phase2", "cs")).toContain("CYBERTRUCK");
    expect(getKadyrovPhaseLabel("phase3", "cs")).toContain("ROSNĚFŤ");
    expect(getKadyrovPhaseLabel("phase1", "en")).toContain("TIKTOK OFFENSIVE");
    expect(getKadyrovPhaseLabel("phase3", "uk")).toContain("РОСНЄФТЬ");
  });

  it("keeps all formatted boss bar titles <= 38 characters for crisp single-line HUD rendering", () => {
    const titles = [
      formatKadyrovBossTitle({
        phase: "phase1",
        cybertruckActive: false,
        cybertruckTrapped: false,
        pradaSlipStunned: false,
        strategicRetreat: false,
        hologramActive: false,
      }),
      formatKadyrovBossTitle({
        phase: "phase2",
        cybertruckActive: true,
        cybertruckTrapped: false,
        pradaSlipStunned: false,
        strategicRetreat: false,
        hologramActive: false,
      }),
      formatKadyrovBossTitle({
        phase: "phase2",
        cybertruckActive: false,
        cybertruckTrapped: true,
        pradaSlipStunned: false,
        strategicRetreat: false,
        hologramActive: false,
      }),
      formatKadyrovBossTitle({
        phase: "phase2",
        cybertruckActive: false,
        cybertruckTrapped: false,
        pradaSlipStunned: true,
        strategicRetreat: false,
        hologramActive: false,
      }),
      formatKadyrovBossTitle({
        phase: "phase3",
        cybertruckActive: false,
        cybertruckTrapped: false,
        pradaSlipStunned: false,
        strategicRetreat: true,
        hologramActive: false,
      }),
      formatKadyrovBossTitle({
        phase: "phase3",
        cybertruckActive: false,
        cybertruckTrapped: false,
        pradaSlipStunned: false,
        strategicRetreat: false,
        hologramActive: true,
      }),
    ];
    for (const t of titles) {
      expect(t.length).toBeLessThanOrEqual(38);
    }
  });

  it("fires Phase 1 Palba do prázdna completely away from the player with 5-target ricochets & falling semafors", () => {
    const bossX = 1800;
    const bossY = 1800;
    const playerX = 2100;
    const playerY = 1800;
    const barrages = computeEmptyBarrageRicochets({
      bossX,
      bossY,
      playerX,
      playerY,
      seed: 1,
    });
    expect(barrages).toHaveLength(5);
    for (const b of barrages) {
      // Every aimed target is in the opposite hemisphere away from the player
      const bossToTargetX = b.targetX - bossX;
      expect(bossToTargetX).toBeLessThan(0);
      expect(b.ricochetAngles).toHaveLength(4);
      expect(b.debrisRadius).toBeGreaterThanOrEqual(64);
    }
  });

  it("reverses movement controls for 2 seconds during Ztráta mozkových buněk (DON! shout debuff)", () => {
    expect(KADYROV_DON_SHOUT_INTERVAL_SEC).toBe(5.0);
    expect(KADYROV_BRAIN_ROT_DURATION_SEC).toBe(2.0);

    const normal = applyBrainRotMovementVector(1, -0.5, 0);
    expect(normal).toEqual({ mx: 1, my: -0.5, reversed: false });

    const rotted = applyBrainRotMovementVector(1, -0.5, 1.5);
    expect(rotted).toEqual({ mx: -1, my: 0.5, reversed: true });
  });

  it("lines up TikTok prapor summons in the center between boss and player", () => {
    const formation = computeTikTokBattalionFormation({
      bossX: 1400,
      bossY: 1800,
      playerX: 2200,
      playerY: 1800,
      count: 6,
    });
    expect(formation).toHaveLength(6);
    // All posers align vertically along x=1800 midpoint between boss and player
    for (const p of formation) {
      expect(p.x).toBe(1800);
    }
  });

  it("enforces Phase 2 Cybertruck 8s ride + 5s remotely disabled trap window and 1-hit Ego Shield layers", () => {
    expect(KADYROV_CYBERTRUCK_RIDE_DURATION_SEC).toBe(8.0);
    expect(KADYROV_CYBERTRUCK_TRAPPED_DURATION_SEC).toBe(5.0);

    // Ego shield layer pops on a single hit from any weapon while absorbing that hit
    const shieldedHit = evaluateKadyrovHit({
      rawDamage: 25,
      egoShieldLayers: 4,
      cybertruckTrapped: false,
      pradaSlipStunned: false,
      hologramActiveAndUnrevealed: false,
    });
    expect(shieldedHit.poppedEgoShield).toBe(true);
    expect(shieldedHit.finalDamage).toBe(0);
    expect(shieldedHit.nextEgoShieldLayers).toBe(3);

    // Trapped inside remotely disabled Cybertruck deals +65% weakspot damage
    const trappedHit = evaluateKadyrovHit({
      rawDamage: 100,
      egoShieldLayers: 0,
      cybertruckTrapped: true,
      pradaSlipStunned: false,
      hologramActiveAndUnrevealed: false,
    });
    expect(trappedHit.isWeakspotHit).toBe(true);
    expect(trappedHit.finalDamage).toBe(Math.round(100 * KADYROV_CYBERTRUCK_TRAPPED_DMG_MULT));
  });

  it("triggers Samovyznamenání below 50% HP, pinning 3 medals (+10% hitbox & slower speed per medal)", () => {
    expect(shouldTriggerSelfMedaling({ hp: 2800, maxHp: 5400, alreadyMedaled: false })).toBe(false);
    expect(shouldTriggerSelfMedaling({ hp: 2690, maxHp: 5400, alreadyMedaled: false })).toBe(true);
    expect(shouldTriggerSelfMedaling({ hp: 2200, maxHp: 5400, alreadyMedaled: true })).toBe(false);

    const mods = computeKadyrovMedalModifiers(KADYROV_SELF_MEDAL_COUNT);
    expect(mods.hitboxMultiplier).toBe(1.3);
    expect(mods.speedMultiplier).toBeLessThan(1.0);
  });

  it("hides real Kadyrov at the furthest Rosněfť corner in Phase 3 and triggers Zlatá panika on reveal", () => {
    const corner = selectFurthestRosneftCorner(500, 500);
    expect(corner.x).toBe(3140);
    expect(corner.y).toBe(3140);

    // Unrevealed hologram blocks damage
    const holoHit = evaluateKadyrovHit({
      rawDamage: 120,
      egoShieldLayers: 0,
      cybertruckTrapped: false,
      pradaSlipStunned: false,
      hologramActiveAndUnrevealed: true,
    });
    expect(holoHit.blockedByHologram).toBe(true);
    expect(holoHit.finalDamage).toBe(0);

    expect(
      isKadyrovGasStationRevealed({
        playerX: 2000,
        playerY: 2000,
        bossX: corner.x,
        bossY: corner.y,
      }),
    ).toBe(false);
    expect(
      isKadyrovGasStationRevealed({
        playerX: corner.x - 120,
        playerY: corner.y - 80,
        bossX: corner.x,
        bossY: corner.y,
      }),
    ).toBe(true);

    const bribes = computeGoldenPanicProjectiles({
      bossX: corner.x,
      bossY: corner.y,
      playerX: corner.x - 100,
      playerY: corner.y,
      waveIdx: 0,
    });
    expect(bribes).toHaveLength(12);
    expect(bribes.map((b) => b.itemKind)).toEqual(
      expect.arrayContaining(["rolex", "gold_pistol", "iphone"]),
    );
  });

  it("enforces Terénní postih (30% Prada boot slip in mud/curb for 5% max HP self-damage)", () => {
    expect(KADYROV_PRADA_SLIP_CHANCE).toBe(0.3);
    expect(KADYROV_PRADA_SLIP_SELF_DMG_RATIO).toBe(0.05);

    const slip = rollPradaBootSlip({
      onMudOrCurb: true,
      roll01: 0.29,
      maxHp: 5400,
      slipCooldownLeft: 0,
      cybertruckActive: false,
      hologramHidden: false,
    });
    expect(slip.slipped).toBe(true);
    expect(slip.selfDamage).toBe(270);

    const noSlip = rollPradaBootSlip({
      onMudOrCurb: true,
      roll01: 0.31,
      maxHp: 5400,
      slipCooldownLeft: 0,
      cybertruckActive: false,
      hologramHidden: false,
    });
    expect(noSlip.slipped).toBe(false);
  });

  it("triggers Efekt reálného nebezpečí (Strategic Retreat to nearest map edge when explosion/drone is close)", () => {
    const retreat = evaluateStrategicRetreat({
      bossX: 420,
      bossY: 1800,
      hazardX: 510,
      hazardY: 1820,
      retreatCooldownLeft: 0,
      cybertruckTrapped: false,
      pradaSlipStunned: false,
      worldSize: 3600,
    });
    expect(retreat.triggered).toBe(true);
    // Closest border to x=420, y=1800 is West border (x=180)
    expect(retreat.targetEdgeX).toBe(180);
    expect(retreat.targetEdgeY).toBe(1800);
  });

  it("rotates attacks deterministically without immediate repeats and returns valid tunings & quotes", () => {
    for (const phase of ["phase1", "phase2", "phase3"] as const) {
      let last: ReturnType<typeof selectNextKadyrovAttack> | null = null;
      for (let i = 0; i < 6; i++) {
        const next = selectNextKadyrovAttack({
          attackIdx: i,
          lastAttack: last,
          phase,
          hologramActive: false,
          egoShieldLayers: 1,
        });
        expect(next).not.toBe(last);
        const tuning = getKadyrovAttackTuning(next, phase);
        expect(tuning.windupSec).toBeGreaterThan(0);
        expect(getKadyrovAttackQuote(next, i).length).toBeGreaterThan(10);
        last = next;
      }
    }
  });
});
