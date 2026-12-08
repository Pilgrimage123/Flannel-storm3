import { describe, expect, it } from "vitest";
import {
  getHistorianBossTitle,
  getHistorianFloor,
  getHistorianFloorLabel,
  getHistorianIncomingDamageMul,
  getHistorianMoveSpeed,
  getHistorianTrophyItem,
  HISTORIAN_PHASE_THRESHOLDS,
  HISTORIAN_STAGGER_DMG_MUL,
  selectHistorianAttack,
  type HistorianFloor,
} from "./historianBoss";

describe("historianBoss", () => {
  it("maps HP ratios across all 5 collapsing tower floors", () => {
    expect(HISTORIAN_PHASE_THRESHOLDS).toEqual([0.8, 0.6, 0.4, 0.2]);
    expect(getHistorianFloor(1.0)).toBe(5);
    expect(getHistorianFloor(0.81)).toBe(5);
    expect(getHistorianFloor(0.8)).toBe(4);
    expect(getHistorianFloor(0.6)).toBe(3);
    expect(getHistorianFloor(0.4)).toBe(2);
    expect(getHistorianFloor(0.2)).toBe(1);
    expect(getHistorianFloor(0.01)).toBe(1);
  });

  it("fires deterministic signature openers per floor and avoids back-to-back repeats", () => {
    expect(selectHistorianAttack({ floor: 5, attackIndex: 0, lastAttack: null })).toBe(
      "hotline_rings",
    );
    expect(selectHistorianAttack({ floor: 4, attackIndex: 0, lastAttack: null })).toBe(
      "binder_carts",
    );
    expect(selectHistorianAttack({ floor: 3, attackIndex: 0, lastAttack: null })).toBe(
      "rurik_timeline",
    );
    expect(selectHistorianAttack({ floor: 2, attackIndex: 0, lastAttack: null })).toBe(
      "grocery_stampede",
    );
    expect(selectHistorianAttack({ floor: 1, attackIndex: 0, lastAttack: null })).toBe(
      "teleprompter_meltdown",
    );

    const next = selectHistorianAttack({
      floor: 3,
      attackIndex: 1,
      lastAttack: "rurik_timeline",
    });
    expect(next).not.toBe("rurik_timeline");
  });

  it("applies Macron hotline damage reduction and stagger bonus damage cleanly", () => {
    expect(getHistorianIncomingDamageMul({ hotlineActive: true, staggered: false })).toBeCloseTo(
      0.6,
    );
    expect(getHistorianIncomingDamageMul({ hotlineActive: false, staggered: false })).toBe(1.0);
    expect(getHistorianIncomingDamageMul({ hotlineActive: true, staggered: true })).toBe(
      HISTORIAN_STAGGER_DMG_MUL,
    );
  });

  it("slows Vlad during Macron hotline and halts him while staggered", () => {
    const normal = getHistorianMoveSpeed({ floor: 5, hotlineActive: false, staggered: false });
    const slowed = getHistorianMoveSpeed({ floor: 5, hotlineActive: true, staggered: false });
    const stunned = getHistorianMoveSpeed({ floor: 5, hotlineActive: false, staggered: true });
    expect(slowed).toBeLessThan(normal);
    expect(stunned).toBe(0);
  });

  it("keeps all boss bar titles <= 38 chars across locales and floors", () => {
    const floors: HistorianFloor[] = [5, 4, 3, 2, 1];
    for (const locale of ["en", "cs", "uk"] as const) {
      for (const floor of floors) {
        expect(
          getHistorianBossTitle({ floor, staggered: false, hotlineActive: false, locale }).length,
        ).toBeLessThanOrEqual(38);
        expect(getHistorianFloorLabel(floor, locale).length).toBeGreaterThan(5);
      }
      expect(
        getHistorianBossTitle({
          floor: 5,
          staggered: true,
          whirlpoolStagger: true,
          hotlineActive: false,
          locale,
        }).length,
      ).toBeLessThanOrEqual(38);
      expect(
        getHistorianBossTitle({
          floor: 5,
          staggered: true,
          whirlpoolStagger: false,
          hotlineActive: false,
          locale,
        }).length,
      ).toBeLessThanOrEqual(38);
      expect(
        getHistorianBossTitle({ floor: 5, staggered: false, hotlineActive: true, locale }).length,
      ).toBeLessThanOrEqual(38);
      expect(getHistorianTrophyItem(locale).name.length).toBeGreaterThan(5);
    }
  });
});
