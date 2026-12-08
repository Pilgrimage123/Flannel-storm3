import { describe, expect, it } from "vitest";
import {
  applyBossBurstDampening,
  BOSS_VIEWPORT_MARGIN_PX,
  clampDamageToPhaseGate,
  getBossPhaseThresholds,
  isArmoredOrVehicleHostile,
  isBossOnScreen,
  isMissionBossKind,
  isPrankBossKind,
} from "./bossDurability";

describe("bossDurability", () => {
  it("distinguishes prank boss from non-prank mission targets", () => {
    expect(isPrankBossKind("balloon_tank")).toBe(true);
    expect(isPrankBossKind("volokov")).toBe(false);
    expect(isMissionBossKind("general", false)).toBe(false);
    expect(isMissionBossKind("general", true)).toBe(true);
    expect(isMissionBossKind("volokov", false)).toBe(true);
    expect(isMissionBossKind("historian_vlad", false)).toBe(true);
    expect(isMissionBossKind("conscript", false)).toBe(false);
  });

  it("checks viewport sightline with margin", () => {
    const bounds = { viewLeft: 100, viewRight: 1100, viewTop: 200, viewBottom: 800 };
    expect(isBossOnScreen({ x: 500, y: 500, ...bounds })).toBe(true);
    expect(isBossOnScreen({ x: 100 - BOSS_VIEWPORT_MARGIN_PX, y: 500, ...bounds })).toBe(true);
    expect(isBossOnScreen({ x: 100 - BOSS_VIEWPORT_MARGIN_PX - 1, y: 500, ...bounds })).toBe(false);
    expect(isBossOnScreen({ x: 500, y: 800 + BOSS_VIEWPORT_MARGIN_PX + 5, ...bounds })).toBe(false);
  });

  it("applies rolling 1s DPS soft-cap and doubles ceiling during counterplay stagger", () => {
    // Major boss 100,000 HP -> 1% cap = 1,000/s normally, 2,000/s when staggered
    const normalBurst = applyBossBurstDampening({
      rawDamage: 3000,
      maxHp: 100000,
      rollingDamage1s: 0,
      isMultiTarget: false,
      isCounterplayStaggered: false,
    });
    // 1000 full + 2000 * 0.25 = 1500
    expect(normalBurst).toBe(1500);

    const staggeredBurst = applyBossBurstDampening({
      rawDamage: 3000,
      maxHp: 100000,
      rollingDamage1s: 0,
      isMultiTarget: false,
      isCounterplayStaggered: true,
    });
    // 2000 full + 1000 * 0.25 = 2250
    expect(staggeredBurst).toBe(2250);

    // Multi-target boss 40,000 HP -> 2% cap = 800/s; if 700 already used, 100 headroom left
    const multiTargetCapped = applyBossBurstDampening({
      rawDamage: 500,
      maxHp: 40000,
      rollingDamage1s: 700,
      isMultiTarget: true,
      isCounterplayStaggered: false,
    });
    // 100 full + 400 * 0.25 = 200
    expect(multiTargetCapped).toBe(200);
  });

  it("clamps incoming damage at phase gates so stages cannot be skipped", () => {
    const thresholds = getBossPhaseThresholds("catherine");
    expect(thresholds).toEqual([0.66, 0.33]);
    expect(getBossPhaseThresholds("historian_vlad")).toEqual([0.8, 0.6, 0.4, 0.2]);

    const res = clampDamageToPhaseGate({
      currentHp: 7000,
      damage: 4500,
      maxHp: 10000,
      thresholds,
      crossedCount: 0,
    });
    expect(res.triggeredGate).toBe(true);
    expect(res.appliedDamage).toBe(400); // stops cleanly at 6600
    expect(res.nextCrossedCount).toBe(1);

    const noGate = clampDamageToPhaseGate({
      currentHp: 6600,
      damage: 500,
      maxHp: 10000,
      thresholds,
      crossedCount: 1,
    });
    expect(noGate.triggeredGate).toBe(false);
    expect(noGate.appliedDamage).toBe(500);
    expect(noGate.nextCrossedCount).toBe(1);
  });

  it("classifies armored/vehicle hostiles including dynamic boss stages", () => {
    expect(isArmoredOrVehicleHostile("mtlb")).toBe(true);
    expect(isArmoredOrVehicleHostile("turtle")).toBe(true);
    expect(isArmoredOrVehicleHostile("conscript")).toBe(false);
    expect(isArmoredOrVehicleHostile("general")).toBe(false);

    expect(isArmoredOrVehicleHostile("volokov", "truck")).toBe(true);
    expect(isArmoredOrVehicleHostile("volokov", "wolf")).toBe(false);

    expect(isArmoredOrVehicleHostile("babayaga", "mortar")).toBe(false);
    expect(isArmoredOrVehicleHostile("babayaga", "hut")).toBe(true);

    expect(isArmoredOrVehicleHostile("kadyrov", 1)).toBe(false);
    expect(isArmoredOrVehicleHostile("kadyrov", "cybertruck")).toBe(true);
    expect(isArmoredOrVehicleHostile("kadyrov", 2)).toBe(true);

    expect(isArmoredOrVehicleHostile("vladimir", 1)).toBe(false);
    expect(isArmoredOrVehicleHostile("vladimir", 2)).toBe(true);
    expect(isArmoredOrVehicleHostile("vladimir", 3)).toBe(false);
  });
});
