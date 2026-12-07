import { formatNumber, getLocale, interpolate, pick, type Locale } from "./i18n";
import { FAKE_STAT_COPY, VANITY_TITLES, VANITY_UI_COPY } from "./i18n/catalog";

export type FakeStatId =
  | "manlyCharm"
  | "coolness"
  | "instagramFollowers"
  | "beardDensity"
  | "flannelSwag"
  | "pilsnerTolerance";

export interface FakeStats {
  manlyCharm: number;
  coolness: number;
  instagramFollowers: number;
  beardDensity: number;
  flannelSwag: number;
  pilsnerTolerance: number;
}

export interface VanityProfile {
  vanityLevel: number;
  vanityXp: number;
  totalDogTags: number;
  fakeStats: FakeStats;
}

export interface FakeStatSpec {
  id: FakeStatId;
  label: string;
  unit: string;
  flavor: string;
  color: string;
}

export interface PostMissionVanityInput {
  dogTags: number;
  victory: boolean;
}

export interface PostMissionVanityResult {
  previous: VanityProfile;
  next: VanityProfile;
  collectedDogTags: number;
  victorySpoilsTags: number;
  dogTagsAwarded: number;
  xpEarned: number;
  levelsGained: number;
  statDeltas: FakeStats;
  previousTitle: string;
  nextTitle: string;
  callouts: string[];
  shouldShowCeremony: boolean;
}

export interface VanityFrameSnapshot {
  level: number;
  xpInLevel: number;
  xpNeed: number;
  xpBarRatio: number;
  tagsRemaining: number;
  tagsProcessed: number;
  title: string;
  stats: FakeStats;
  deltas: FakeStats;
  justLeveled: boolean;
}

export const VANITY_XP_PER_DOG_TAG = 140;
export const VANITY_VICTORY_TAG_MULTIPLIER = 1.5;
export const VANITY_VICTORY_SPOILS_TAGS = 8;

export const FAKE_STAT_SPECS: readonly FakeStatSpec[] = [
  {
    id: "manlyCharm",
    label: "MANLY CHARM",
    unit: "pts",
    flavor: "0% DMG · +100% GENERAL RIZZ",
    color: "#ff4d6d",
  },
  {
    id: "coolness",
    label: "COOLNESS",
    unit: "°C",
    flavor: "0% ARMOR · INDOOR SHADES RATING",
    color: "#00f5d4",
  },
  {
    id: "instagramFollowers",
    label: "INSTAGRAM FOLLOWERS",
    unit: "",
    flavor: "0% ROF · VERIFIED LUMBERJACK",
    color: "#c084fc",
  },
  {
    id: "beardDensity",
    label: "BEARD DENSITY",
    unit: "/cm²",
    flavor: "0% HP · WINDPROOF JAWLINE",
    color: "#fb923c",
  },
  {
    id: "flannelSwag",
    label: "FLANNEL SWAG",
    unit: "pts",
    flavor: "0% STEALTH · PLAID SYMMETRY",
    color: "#ffd60a",
  },
  {
    id: "pilsnerTolerance",
    label: "PILSNER TOLERANCE",
    unit: "L/hr",
    flavor: "0% SPEED · CZECH HYDRATION",
    color: "#9ef01a",
  },
];

export function getFakeStatSpecs(locale: Locale = getLocale()): FakeStatSpec[] {
  return FAKE_STAT_SPECS.map((spec) => {
    const copy = pick(FAKE_STAT_COPY[spec.id], locale);
    return {
      ...spec,
      label: copy.label,
      unit: copy.unit,
      flavor: copy.flavor,
    };
  });
}

export function createDefaultFakeStats(): FakeStats {
  return {
    manlyCharm: 100,
    coolness: 100,
    instagramFollowers: 420,
    beardDensity: 180,
    flannelSwag: 100,
    pilsnerTolerance: 12,
  };
}

export function createDefaultVanityProfile(): VanityProfile {
  return {
    vanityLevel: 1,
    vanityXp: 0,
    totalDogTags: 0,
    fakeStats: createDefaultFakeStats(),
  };
}

export function cloneFakeStats(stats: FakeStats): FakeStats {
  return {
    manlyCharm: stats.manlyCharm,
    coolness: stats.coolness,
    instagramFollowers: stats.instagramFollowers,
    beardDensity: stats.beardDensity,
    flannelSwag: stats.flannelSwag,
    pilsnerTolerance: stats.pilsnerTolerance,
  };
}

export function cloneVanityProfile(profile: VanityProfile): VanityProfile {
  return {
    vanityLevel: profile.vanityLevel,
    vanityXp: profile.vanityXp,
    totalDogTags: profile.totalDogTags,
    fakeStats: cloneFakeStats(profile.fakeStats),
  };
}

function sanitizePositiveInt(v: unknown, fallback: number, min = 0): number {
  if (typeof v !== "number" || !Number.isFinite(v) || v < min) return fallback;
  return Math.floor(v);
}

export function sanitizeVanityProfile(raw: unknown): VanityProfile {
  const def = createDefaultVanityProfile();
  if (!raw || typeof raw !== "object") return def;
  const obj = raw as Partial<VanityProfile>;
  const rawStats = (
    obj.fakeStats && typeof obj.fakeStats === "object" ? obj.fakeStats : {}
  ) as Partial<FakeStats>;

  return {
    vanityLevel: sanitizePositiveInt(obj.vanityLevel, def.vanityLevel, 1),
    vanityXp: sanitizePositiveInt(obj.vanityXp, def.vanityXp, 0),
    totalDogTags: sanitizePositiveInt(obj.totalDogTags, def.totalDogTags, 0),
    fakeStats: {
      manlyCharm: sanitizePositiveInt(rawStats.manlyCharm, def.fakeStats.manlyCharm, 0),
      coolness: sanitizePositiveInt(rawStats.coolness, def.fakeStats.coolness, 0),
      instagramFollowers: sanitizePositiveInt(
        rawStats.instagramFollowers,
        def.fakeStats.instagramFollowers,
        0,
      ),
      beardDensity: sanitizePositiveInt(rawStats.beardDensity, def.fakeStats.beardDensity, 0),
      flannelSwag: sanitizePositiveInt(rawStats.flannelSwag, def.fakeStats.flannelSwag, 0),
      pilsnerTolerance: sanitizePositiveInt(
        rawStats.pilsnerTolerance,
        def.fakeStats.pilsnerTolerance,
        0,
      ),
    },
  };
}

/**
 * Intentionally low, capped XP curve so collected dog tags trigger dozens of
 * absurdly fast level-ups after every mission without ever bogging down.
 */
export function vanityXpNeed(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  return Math.min(320, 45 + safeLevel * 3);
}

export function computeVanityTitle(vanityLevel: number, locale: Locale = getLocale()): string {
  const lv = Math.max(1, Math.floor(vanityLevel));
  for (const entry of VANITY_TITLES) {
    if (lv >= entry.minLevel) {
      return pick(entry.title, locale);
    }
  }
  return pick(VANITY_TITLES[VANITY_TITLES.length - 1]!.title, locale);
}

/**
 * Deterministic comical stat burst awarded on reaching `newLevel`.
 * Raises completely cosmetic stats with zero effect on combat gameplay.
 */
export function computeLevelStatBurst(newLevel: number): FakeStats {
  const lvl = Math.max(2, Math.floor(newLevel));
  const followerScale = 1 + Math.min(8, lvl * 0.03);
  return {
    manlyCharm: 11 + ((lvl * 7) % 9),
    coolness: 15 + ((lvl * 11) % 13),
    instagramFollowers: Math.round((480 + ((lvl * 173) % 920)) * followerScale),
    beardDensity: 24 + ((lvl * 13) % 21),
    flannelSwag: 13 + ((lvl * 5) % 11),
    pilsnerTolerance: 2 + ((lvl * 3) % 4),
  };
}

export function resolvePostMissionVanity(
  rawProfile: VanityProfile,
  input: PostMissionVanityInput,
  locale: Locale = getLocale(),
): PostMissionVanityResult {
  const previous = sanitizeVanityProfile(rawProfile);
  const collectedDogTags = Math.max(0, Math.floor(input.dogTags || 0));
  const victorySpoilsTags = input.victory ? VANITY_VICTORY_SPOILS_TAGS : 0;
  const dogTagsAwarded = collectedDogTags + victorySpoilsTags;

  const baseXp = dogTagsAwarded * VANITY_XP_PER_DOG_TAG;
  const xpEarned = input.victory ? Math.round(baseXp * VANITY_VICTORY_TAG_MULTIPLIER) : baseXp;

  let level = previous.vanityLevel;
  let xp = previous.vanityXp + xpEarned;
  const nextStats = cloneFakeStats(previous.fakeStats);
  const statDeltas: FakeStats = {
    manlyCharm: 0,
    coolness: 0,
    instagramFollowers: 0,
    beardDensity: 0,
    flannelSwag: 0,
    pilsnerTolerance: 0,
  };

  let levelsGained = 0;
  let need = vanityXpNeed(level);
  // Hard safety loop bound while still supporting massive 1000+ level cascades
  while (xp >= need && levelsGained < 2500) {
    xp -= need;
    level += 1;
    levelsGained += 1;
    const burst = computeLevelStatBurst(level);
    nextStats.manlyCharm += burst.manlyCharm;
    nextStats.coolness += burst.coolness;
    nextStats.instagramFollowers += burst.instagramFollowers;
    nextStats.beardDensity += burst.beardDensity;
    nextStats.flannelSwag += burst.flannelSwag;
    nextStats.pilsnerTolerance += burst.pilsnerTolerance;

    statDeltas.manlyCharm += burst.manlyCharm;
    statDeltas.coolness += burst.coolness;
    statDeltas.instagramFollowers += burst.instagramFollowers;
    statDeltas.beardDensity += burst.beardDensity;
    statDeltas.flannelSwag += burst.flannelSwag;
    statDeltas.pilsnerTolerance += burst.pilsnerTolerance;

    need = vanityXpNeed(level);
  }

  const next: VanityProfile = {
    vanityLevel: level,
    vanityXp: xp,
    totalDogTags: previous.totalDogTags + dogTagsAwarded,
    fakeStats: nextStats,
  };

  const previousTitle = computeVanityTitle(previous.vanityLevel, locale);
  const nextTitle = computeVanityTitle(next.vanityLevel, locale);

  const callouts: string[] = [];
  if (nextTitle !== previousTitle) {
    callouts.push(interpolate(pick(VANITY_UI_COPY.rankUp, locale), { title: nextTitle }));
  }
  if (
    previous.fakeStats.instagramFollowers < 1_000_000 &&
    next.fakeStats.instagramFollowers >= 1_000_000
  ) {
    callouts.push(pick(VANITY_UI_COPY.ig1M, locale));
  } else if (
    previous.fakeStats.instagramFollowers < 100_000 &&
    next.fakeStats.instagramFollowers >= 100_000
  ) {
    callouts.push(pick(VANITY_UI_COPY.ig100K, locale));
  } else if (
    previous.fakeStats.instagramFollowers < 10_000 &&
    next.fakeStats.instagramFollowers >= 10_000
  ) {
    callouts.push(pick(VANITY_UI_COPY.ig10K, locale));
  }
  if (levelsGained >= 20) {
    callouts.push(interpolate(pick(VANITY_UI_COPY.levelsIn3Sec, locale), { count: levelsGained }));
  }
  callouts.push(pick(VANITY_UI_COPY.zeroCombatEffect, locale));

  return {
    previous,
    next,
    collectedDogTags,
    victorySpoilsTags,
    dogTagsAwarded,
    xpEarned,
    levelsGained,
    statDeltas,
    previousTitle,
    nextTitle,
    callouts,
    shouldShowCeremony: levelsGained > 0 || dogTagsAwarded > 0,
  };
}

/**
 * Pure frame interpolator for the post-mission level-up cascade.
 * Maps animation progress t in [0, 1] onto rapid level-by-level XP fills and rolling fake stats.
 */
export function interpolateVanityFrame(
  result: PostMissionVanityResult,
  rawProgress: number,
  locale: Locale = getLocale(),
): VanityFrameSnapshot {
  const t = Math.max(0, Math.min(1, Number.isFinite(rawProgress) ? rawProgress : 1));
  const prevLv = result.previous.vanityLevel;
  const totalGained = result.levelsGained;

  const tagsProcessed = Math.round(result.dogTagsAwarded * t);
  const tagsRemaining = Math.max(0, result.dogTagsAwarded - tagsProcessed);

  if (t >= 1 || totalGained === 0) {
    const need = vanityXpNeed(result.next.vanityLevel);
    return {
      level: result.next.vanityLevel,
      xpInLevel: result.next.vanityXp,
      xpNeed: need,
      xpBarRatio: Math.max(0, Math.min(1, result.next.vanityXp / Math.max(1, need))),
      tagsRemaining: t >= 1 ? 0 : tagsRemaining,
      tagsProcessed: t >= 1 ? result.dogTagsAwarded : tagsProcessed,
      title: result.nextTitle,
      stats: cloneFakeStats(result.next.fakeStats),
      deltas: cloneFakeStats(result.statDeltas),
      justLeveled: t >= 1 && totalGained > 0,
    };
  }

  // Slight ease-out so the middle cascade goes absurdly fast and lands cleanly
  const eased = 1 - Math.pow(1 - t, 1.35);
  const startRatio = result.previous.vanityXp / Math.max(1, vanityXpNeed(prevLv));
  const endRatio = result.next.vanityXp / Math.max(1, vanityXpNeed(result.next.vanityLevel));
  const totalSteps = Math.max(0.001, totalGained + endRatio - startRatio);
  const currentSteps = startRatio + totalSteps * eased;
  const gainedSoFar = Math.min(totalGained, Math.floor(currentSteps));
  const level = prevLv + gainedSoFar;
  const xpNeed = vanityXpNeed(level);
  const frac = Math.max(0, Math.min(0.999, currentSteps - Math.floor(currentSteps)));
  const xpInLevel = Math.round(frac * xpNeed);

  const statProgress = totalGained > 0 ? Math.min(1, currentSteps / totalGained) : eased;
  const dCharm = Math.round(result.statDeltas.manlyCharm * statProgress);
  const dCool = Math.round(result.statDeltas.coolness * statProgress);
  const dIg = Math.round(result.statDeltas.instagramFollowers * statProgress);
  const dBeard = Math.round(result.statDeltas.beardDensity * statProgress);
  const dSwag = Math.round(result.statDeltas.flannelSwag * statProgress);
  const dPils = Math.round(result.statDeltas.pilsnerTolerance * statProgress);

  return {
    level,
    xpInLevel,
    xpNeed,
    xpBarRatio: frac,
    tagsRemaining,
    tagsProcessed,
    title: computeVanityTitle(level, locale),
    stats: {
      manlyCharm: result.previous.fakeStats.manlyCharm + dCharm,
      coolness: result.previous.fakeStats.coolness + dCool,
      instagramFollowers: result.previous.fakeStats.instagramFollowers + dIg,
      beardDensity: result.previous.fakeStats.beardDensity + dBeard,
      flannelSwag: result.previous.fakeStats.flannelSwag + dSwag,
      pilsnerTolerance: result.previous.fakeStats.pilsnerTolerance + dPils,
    },
    deltas: {
      manlyCharm: dCharm,
      coolness: dCool,
      instagramFollowers: dIg,
      beardDensity: dBeard,
      flannelSwag: dSwag,
      pilsnerTolerance: dPils,
    },
    justLeveled: gainedSoFar > 0,
  };
}

export function formatCompactVanityNumber(n: number, locale: Locale = getLocale()): string {
  const safe = Math.max(0, Math.round(n));
  if (safe >= 1_000_000) {
    return `${(safe / 1_000_000).toFixed(2)}M`;
  }
  if (safe >= 100_000) {
    return `${(safe / 1_000).toFixed(1)}K`;
  }
  return formatNumber(locale, safe);
}

export type ArcadeFeverTier = 0 | 1 | 2 | 3 | 4;

export interface ArcadeFeverState {
  tier: ArcadeFeverTier;
  label: string;
  headline: string;
  rankChanged: boolean;
  speedMultiplier: number;
}

/**
 * Pure 90s arcade escalation state for the Post-Mission Promotion Ceremony.
 * Maps animation progress and levels gained onto escalating fever tiers,
 * headline copy, and visual speed multipliers.
 */
export function computeArcadeFeverState(
  progress: number,
  levelsGainedSoFar: number,
  previousTitle: string,
  currentTitle: string,
  locale: Locale = getLocale(),
): ArcadeFeverState {
  const p = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 1));
  const rankChanged = currentTitle !== previousTitle;

  if (p >= 1) {
    return {
      tier: 4,
      label: pick(VANITY_UI_COPY.feverTier4Label, locale),
      headline:
        levelsGainedSoFar >= 25
          ? pick(VANITY_UI_COPY.feverTier4Mega, locale)
          : pick(VANITY_UI_COPY.feverTier4Done, locale),
      rankChanged,
      speedMultiplier: 0.45,
    };
  }
  if (levelsGainedSoFar >= 45 || p >= 0.72) {
    return {
      tier: 3,
      label: pick(VANITY_UI_COPY.feverTier3Label, locale),
      headline: pick(VANITY_UI_COPY.feverTier3Headline, locale),
      rankChanged,
      speedMultiplier: 2.35,
    };
  }
  if (levelsGainedSoFar >= 18 || p >= 0.42) {
    return {
      tier: 2,
      label: pick(VANITY_UI_COPY.feverTier2Label, locale),
      headline: pick(VANITY_UI_COPY.feverTier2Headline, locale),
      rankChanged,
      speedMultiplier: 1.75,
    };
  }
  if (levelsGainedSoFar >= 5 || p >= 0.16) {
    return {
      tier: 1,
      label: pick(VANITY_UI_COPY.feverTier1Label, locale),
      headline: pick(VANITY_UI_COPY.feverTier1Headline, locale),
      rankChanged,
      speedMultiplier: 1.3,
    };
  }
  return {
    tier: 0,
    label: pick(VANITY_UI_COPY.feverTier0Label, locale),
    headline: pick(VANITY_UI_COPY.feverTier0Headline, locale),
    rankChanged,
    speedMultiplier: 1.0,
  };
}

/**
 * Reveals milestone callouts progressively as the live odometer crosses them
 * rather than spoiling the final rank and total levels at t=0.
 */
export function resolveProgressiveCallouts(
  result: PostMissionVanityResult,
  snapshot: VanityFrameSnapshot,
  progress: number,
  locale: Locale = getLocale(),
): string[] {
  const p = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 1));
  if (p >= 1) {
    return result.callouts;
  }

  const live: string[] = [];
  if (snapshot.title !== result.previousTitle) {
    live.push(interpolate(pick(VANITY_UI_COPY.rankUp, locale), { title: snapshot.title }));
  }
  const prevIg = result.previous.fakeStats.instagramFollowers;
  const curIg = snapshot.stats.instagramFollowers;
  if (prevIg < 1_000_000 && curIg >= 1_000_000) {
    live.push(pick(VANITY_UI_COPY.ig1M, locale));
  } else if (prevIg < 100_000 && curIg >= 100_000) {
    live.push(pick(VANITY_UI_COPY.ig100K, locale));
  } else if (prevIg < 10_000 && curIg >= 10_000) {
    live.push(pick(VANITY_UI_COPY.ig10K, locale));
  }
  const gainedSoFar = Math.max(0, snapshot.level - result.previous.vanityLevel);
  if (gainedSoFar >= 20) {
    live.push(interpolate(pick(VANITY_UI_COPY.levelsAndCounting, locale), { count: gainedSoFar }));
  }
  if (live.length === 0) {
    live.push(pick(VANITY_UI_COPY.convertingTags, locale));
  }
  return live;
}

export interface CeremonyBeatTimeline {
  beat: 1 | 2 | 3;
  xpProgress: number;
  statFills: Record<FakeStatId, number>;
  popularityProgress: number;
  unlockProgress: number;
}

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 1;
  return Math.max(0, Math.min(1, v));
}

/**
 * Pure 3-beat choreography mapper for the 90s arcade Post-Mission Dog Tag Audit:
 * - Beat 1: Overdrive XP & Vanity Level cascade
 * - Beat 2: Staggered gradual fill of the 6 Fake Stats + Czech Republic Popularity surge
 * - Beat 3: Dramatic New Arsenal & Hostile Intel unlock fanfare (when `hasUnlocks` is true)
 */
export function computeCeremonyBeatTimeline(
  rawProgress: number,
  hasUnlocks: boolean,
): CeremonyBeatTimeline {
  const p = clamp01(rawProgress);

  const xpEnd = hasUnlocks ? 0.44 : 0.52;
  const statStart = hasUnlocks ? 0.4 : 0.48;
  const statStagger = hasUnlocks ? 0.055 : 0.065;
  const statDur = hasUnlocks ? 0.11 : 0.13;
  const popStart = hasUnlocks ? 0.7 : 0.84;
  const popDur = hasUnlocks ? 0.14 : 0.16;

  const xpProgress = p >= 1 ? 1 : clamp01(p / xpEnd);
  const statFills = {} as Record<FakeStatId, number>;
  for (let i = 0; i < FAKE_STAT_SPECS.length; i++) {
    const id = FAKE_STAT_SPECS[i]!.id;
    const s = statStart + i * statStagger;
    statFills[id] = p >= 1 ? 1 : clamp01((p - s) / statDur);
  }

  const popularityProgress = p >= 1 ? 1 : clamp01((p - popStart) / popDur);
  const unlockProgress = !hasUnlocks ? 0 : p >= 1 ? 1 : clamp01((p - 0.8) / 0.2);

  const beat: 1 | 2 | 3 = hasUnlocks && p >= 0.8 ? 3 : p >= statStart ? 2 : 1;

  return {
    beat,
    xpProgress,
    statFills,
    popularityProgress,
    unlockProgress,
  };
}

/**
 * Comical "Czech Republic Popularity" live poll readout that frantically tries to
 * climb during Beat 2 and forever bounces within the 48%–52% margin of error.
 */
export function computeCzechPopularityPercent(elapsedSec: number, surgeProgress: number): number {
  const t = Number.isFinite(elapsedSec) ? Math.max(0, elapsedSec) : 0;
  const surge = clamp01(surgeProgress);

  if (surge <= 0.001) {
    return 50;
  }
  if (surge < 1) {
    const bounce = Math.sin(surge * Math.PI * 5.5) * 2.1 + Math.cos(t * 17.0) * 0.4;
    return Math.max(48, Math.min(52, Math.round(50 + bounce)));
  }

  const flicker = Math.sin(t * 4.7) * 1.35 + Math.cos(t * 11.3) * 0.75;
  return Math.max(48, Math.min(52, Math.round(50 + flicker)));
}
