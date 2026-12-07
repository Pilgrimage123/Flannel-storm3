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

export function computeVanityTitle(vanityLevel: number): string {
  const lv = Math.max(1, Math.floor(vanityLevel));
  if (lv >= 450) return "TRANSCENDENT FLANNEL GOD";
  if (lv >= 250) return "PLANETARY LUMBERJACK";
  if (lv >= 140) return "SUPREME BEARD DEITY";
  if (lv >= 70) return "CERTIFIED GIGACHAD";
  if (lv >= 30) return "PLAID INFLUENCER";
  if (lv >= 10) return "STEPPE HEARTTHROB";
  return "FLANNEL ROOKIE";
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

  const previousTitle = computeVanityTitle(previous.vanityLevel);
  const nextTitle = computeVanityTitle(next.vanityLevel);

  const callouts: string[] = [];
  if (nextTitle !== previousTitle) {
    callouts.push(`RANK UP: ${nextTitle}!`);
  }
  if (
    previous.fakeStats.instagramFollowers < 1_000_000 &&
    next.fakeStats.instagramFollowers >= 1_000_000
  ) {
    callouts.push("1M FOLLOWERS · GLOBAL FLANNEL ICON!");
  } else if (
    previous.fakeStats.instagramFollowers < 100_000 &&
    next.fakeStats.instagramFollowers >= 100_000
  ) {
    callouts.push("100K FOLLOWERS · SILVER PLAID PLAY BUTTON!");
  } else if (
    previous.fakeStats.instagramFollowers < 10_000 &&
    next.fakeStats.instagramFollowers >= 10_000
  ) {
    callouts.push("10K FOLLOWERS · SWIPE-UP UNLOCKED!");
  }
  if (levelsGained >= 20) {
    callouts.push(`+${levelsGained} LEVELS IN 3 SECONDS!`);
  }
  callouts.push("0.00% COMBAT EFFECT CONFIRMED");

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
    title: computeVanityTitle(level),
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

export function formatCompactVanityNumber(n: number): string {
  const safe = Math.max(0, Math.round(n));
  if (safe >= 1_000_000) {
    return `${(safe / 1_000_000).toFixed(2)}M`;
  }
  if (safe >= 100_000) {
    return `${(safe / 1_000).toFixed(1)}K`;
  }
  return safe.toLocaleString();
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
): ArcadeFeverState {
  const p = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 1));
  const rankChanged = currentTitle !== previousTitle;

  if (p >= 1) {
    return {
      tier: 4,
      label: "★ PROMOTION COMPLETE! ★",
      headline: levelsGainedSoFar >= 25 ? "MEGA PROMOTION!!" : "LEVEL UP COMPLETE!!",
      rankChanged,
      speedMultiplier: 0.45,
    };
  }
  if (levelsGainedSoFar >= 45 || p >= 0.72) {
    return {
      tier: 3,
      label: "MAX FLANNEL OVERDRIVE!!",
      headline: "ULTRA LEVEL CASCADE!!",
      rankChanged,
      speedMultiplier: 2.35,
    };
  }
  if (levelsGainedSoFar >= 18 || p >= 0.42) {
    return {
      tier: 2,
      label: "HYPER TAG FEVER!",
      headline: "TURBO LEVEL UP!!",
      rankChanged,
      speedMultiplier: 1.75,
    };
  }
  if (levelsGainedSoFar >= 5 || p >= 0.16) {
    return {
      tier: 1,
      label: "SUPER COMBO!",
      headline: "LEVEL UP!!",
      rankChanged,
      speedMultiplier: 1.3,
    };
  }
  return {
    tier: 0,
    label: "TALLYING DOG TAGS",
    headline: "DOG TAG BONUS!!",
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
): string[] {
  const p = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 1));
  if (p >= 1) {
    return result.callouts;
  }

  const live: string[] = [];
  if (snapshot.title !== result.previousTitle) {
    live.push(`RANK UP: ${snapshot.title}!`);
  }
  const prevIg = result.previous.fakeStats.instagramFollowers;
  const curIg = snapshot.stats.instagramFollowers;
  if (prevIg < 1_000_000 && curIg >= 1_000_000) {
    live.push("1M FOLLOWERS · GLOBAL FLANNEL ICON!");
  } else if (prevIg < 100_000 && curIg >= 100_000) {
    live.push("100K FOLLOWERS · SILVER PLAID PLAY BUTTON!");
  } else if (prevIg < 10_000 && curIg >= 10_000) {
    live.push("10K FOLLOWERS · SWIPE-UP UNLOCKED!");
  }
  const gainedSoFar = Math.max(0, snapshot.level - result.previous.vanityLevel);
  if (gainedSoFar >= 20) {
    live.push(`+${gainedSoFar} LEVELS & COUNTING!`);
  }
  if (live.length === 0) {
    live.push("CONVERTING DOG TAGS INTO PURE COSMETIC GLORY...");
  }
  return live;
}
