import { describe, expect, it } from "vitest";
import {
  computeArcadeFeverState,
  computeCeremonyBeatTimeline,
  computeCzechPopularityPercent,
  computeLevelStatBurst,
  computeVanityTitle,
  createDefaultVanityProfile,
  FAKE_STAT_SPECS,
  formatCompactVanityNumber,
  interpolateVanityFrame,
  resolvePostMissionVanity,
  resolveProgressiveCallouts,
  sanitizeVanityProfile,
  vanityXpNeed,
} from "./vanityProgression";

describe("vanityProgression", () => {
  it("levels up absurdly fast from collected dog tags with capped XP thresholds", () => {
    const base = createDefaultVanityProfile();
    expect(vanityXpNeed(1)).toBeLessThan(60);
    expect(vanityXpNeed(500)).toBeLessThanOrEqual(320);

    const defeatRun = resolvePostMissionVanity(base, { dogTags: 15, victory: false });
    expect(defeatRun.shouldShowCeremony).toBe(true);
    expect(defeatRun.levelsGained).toBeGreaterThanOrEqual(15);
    expect(defeatRun.next.vanityLevel).toBe(1 + defeatRun.levelsGained);

    const victoryRun = resolvePostMissionVanity(base, { dogTags: 60, victory: true });
    expect(victoryRun.victorySpoilsTags).toBe(8);
    expect(victoryRun.dogTagsAwarded).toBe(68);
    expect(victoryRun.levelsGained).toBeGreaterThanOrEqual(60);
    expect(victoryRun.next.totalDogTags).toBe(68);
  });

  it("raises all six fake stats without touching gameplay mechanics and preserves deltas", () => {
    const start = createDefaultVanityProfile();
    const res = resolvePostMissionVanity(start, { dogTags: 25, victory: true });

    expect(res.statDeltas.manlyCharm).toBeGreaterThan(0);
    expect(res.statDeltas.coolness).toBeGreaterThan(0);
    expect(res.statDeltas.instagramFollowers).toBeGreaterThan(10_000);
    expect(res.statDeltas.beardDensity).toBeGreaterThan(0);
    expect(res.statDeltas.flannelSwag).toBeGreaterThan(0);
    expect(res.statDeltas.pilsnerTolerance).toBeGreaterThan(0);

    expect(res.next.fakeStats.manlyCharm).toBe(
      start.fakeStats.manlyCharm + res.statDeltas.manlyCharm,
    );
    expect(res.next.fakeStats.instagramFollowers).toBe(
      start.fakeStats.instagramFollowers + res.statDeltas.instagramFollowers,
    );
    expect(res.callouts.some((c) => c.includes("0.00% COMBAT EFFECT"))).toBe(true);
  });

  it("accumulates across consecutive missions and advances vanity titles", () => {
    const p0 = createDefaultVanityProfile();
    expect(computeVanityTitle(1)).toBe("FLANNEL ROOKIE");

    const r1 = resolvePostMissionVanity(p0, { dogTags: 40, victory: true });
    expect(r1.next.vanityLevel).toBeGreaterThan(30);
    expect(r1.nextTitle).not.toBe("FLANNEL ROOKIE");

    const r2 = resolvePostMissionVanity(r1.next, { dogTags: 80, victory: true });
    expect(r2.next.vanityLevel).toBeGreaterThan(r1.next.vanityLevel + 40);
    expect(r2.next.totalDogTags).toBe(r1.next.totalDogTags + 88);
    expect(r2.next.fakeStats.coolness).toBeGreaterThan(r1.next.fakeStats.coolness);
  });

  it("skips ceremony only when zero dog tags are collected on defeat", () => {
    const start = createDefaultVanityProfile();
    const zeroLoss = resolvePostMissionVanity(start, { dogTags: 0, victory: false });
    expect(zeroLoss.levelsGained).toBe(0);
    expect(zeroLoss.dogTagsAwarded).toBe(0);
    expect(zeroLoss.shouldShowCeremony).toBe(false);

    // Victory with 0 field tags still awards victory spoils tags & ceremony
    const zeroWin = resolvePostMissionVanity(start, { dogTags: 0, victory: true });
    expect(zeroWin.dogTagsAwarded).toBeGreaterThan(0);
    expect(zeroWin.levelsGained).toBeGreaterThan(5);
    expect(zeroWin.shouldShowCeremony).toBe(true);
  });

  it("interpolates animation frames smoothly from start to final tallied state", () => {
    const start = createDefaultVanityProfile();
    const res = resolvePostMissionVanity(start, { dogTags: 40, victory: true });

    const f0 = interpolateVanityFrame(res, 0);
    expect(f0.level).toBe(res.previous.vanityLevel);
    expect(f0.tagsRemaining).toBe(res.dogTagsAwarded);

    const fMid = interpolateVanityFrame(res, 0.5);
    expect(fMid.level).toBeGreaterThan(res.previous.vanityLevel);
    expect(fMid.level).toBeLessThanOrEqual(res.next.vanityLevel);
    expect(fMid.stats.instagramFollowers).toBeGreaterThan(start.fakeStats.instagramFollowers);

    const fEnd = interpolateVanityFrame(res, 1);
    expect(fEnd.level).toBe(res.next.vanityLevel);
    expect(fEnd.tagsRemaining).toBe(0);
    expect(fEnd.stats).toEqual(res.next.fakeStats);
    expect(fEnd.deltas).toEqual(res.statDeltas);
  });

  it("sanitizes corrupted vanity profiles and formats large follower numbers cleanly", () => {
    const clean = sanitizeVanityProfile({
      vanityLevel: -5,
      vanityXp: Number.NaN,
      totalDogTags: "bad",
      fakeStats: { manlyCharm: -10, instagramFollowers: 999999 },
    });
    expect(clean.vanityLevel).toBe(1);
    expect(clean.vanityXp).toBe(0);
    expect(clean.totalDogTags).toBe(0);
    expect(clean.fakeStats.manlyCharm).toBe(100);
    expect(clean.fakeStats.instagramFollowers).toBe(999999);

    expect(formatCompactVanityNumber(950)).toBe("950");
    expect(formatCompactVanityNumber(145_200)).toBe("145.2K");
    expect(formatCompactVanityNumber(2_340_000)).toBe("2.34M");
    expect(computeLevelStatBurst(5).manlyCharm).toBeGreaterThan(0);
  });

  it("escalates 90s arcade fever tiers and reveals milestone callouts progressively", () => {
    const start = createDefaultVanityProfile();
    const res = resolvePostMissionVanity(start, { dogTags: 55, victory: true });

    const early = computeArcadeFeverState(0.05, 1, "FLANNEL ROOKIE", "FLANNEL ROOKIE");
    expect(early.tier).toBe(0);
    expect(early.rankChanged).toBe(false);

    const hyper = computeArcadeFeverState(0.5, 25, "FLANNEL ROOKIE", "PLAID INFLUENCER");
    expect(hyper.tier).toBe(2);
    expect(hyper.rankChanged).toBe(true);

    const maxOver = computeArcadeFeverState(0.82, 55, "FLANNEL ROOKIE", "CERTIFIED GIGACHAD");
    expect(maxOver.tier).toBe(3);

    const done = computeArcadeFeverState(1, 65, "FLANNEL ROOKIE", "CERTIFIED GIGACHAD");
    expect(done.tier).toBe(4);
    expect(done.headline).toContain("PROMOTION");

    const fStart = interpolateVanityFrame(res, 0);
    const earlyCallouts = resolveProgressiveCallouts(res, fStart, 0);
    expect(earlyCallouts.some((c) => c.includes("CERTIFIED GIGACHAD"))).toBe(false);

    const fEnd = interpolateVanityFrame(res, 1);
    const endCallouts = resolveProgressiveCallouts(res, fEnd, 1);
    expect(endCallouts).toEqual(res.callouts);
    expect(endCallouts.some((c) => c.includes("100K FOLLOWERS"))).toBe(true);
  });

  it("keeps Czech Republic Popularity forever locked between 48% and 52% while flickering", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 120; i++) {
      const surge = (i % 20) / 19;
      const pct = computeCzechPopularityPercent(i * 0.13, surge);
      expect(pct).toBeGreaterThanOrEqual(48);
      expect(pct).toBeLessThanOrEqual(52);
      seen.add(pct);
    }
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });

  it("choreographs Beat 1 XP, staggered Beat 2 stat bars, and Beat 3 unlocks cleanly", () => {
    const t0 = computeCeremonyBeatTimeline(0, true);
    expect(t0.beat).toBe(1);
    expect(t0.xpProgress).toBe(0);
    expect(t0.unlockProgress).toBe(0);

    const tMid = computeCeremonyBeatTimeline(0.5, true);
    expect(tMid.beat).toBe(2);
    expect(tMid.xpProgress).toBe(1);
    expect(tMid.statFills[FAKE_STAT_SPECS[0]!.id]).toBeGreaterThan(
      tMid.statFills[FAKE_STAT_SPECS[5]!.id],
    );

    const tLate = computeCeremonyBeatTimeline(0.9, true);
    expect(tLate.beat).toBe(3);
    expect(tLate.unlockProgress).toBeGreaterThan(0);

    const tDone = computeCeremonyBeatTimeline(1, true);
    expect(tDone.xpProgress).toBe(1);
    expect(tDone.popularityProgress).toBe(1);
    expect(tDone.unlockProgress).toBe(1);
    for (const spec of FAKE_STAT_SPECS) {
      expect(tDone.statFills[spec.id]).toBe(1);
    }
  });
});
