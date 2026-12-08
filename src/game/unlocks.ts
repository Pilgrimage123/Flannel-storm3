import { offerFor, PASSIVES, WEAPONS } from "./catalog";
import { getLocale, type Locale } from "./i18n";
import {
  ALL_REGULAR_HOSTILES,
  computeUnlockedMission,
  getMissionDef,
  MISSIONS,
  type MissionId,
  type RegularHostileKind,
} from "./missions";
import type { PassiveId, WeaponId } from "./types";

export const STARTER_WEAPONS: readonly WeaponId[] = ["bren", "artillery", "knife"];
export const STARTER_PASSIVES: readonly PassiveId[] = ["lumberjack", "pilsner", "nafo"];

export const MISSION_ARSENAL_UNLOCKS: Record<MissionId, readonly (WeaponId | PassiveId)[]> = {
  1: ["drone", "optics"],
  2: ["moto", "kegs"],
  3: ["spy", "logistics"],
  4: ["mlrs", "sandals"],
  5: ["ghost", "vortex"],
  6: ["flagpole", "lasereyes"],
  7: ["cz75"],
  8: ["viktor"],
  9: ["vera"],
  10: ["sunflower"],
};

export interface ArsenalUnlockEntry {
  id: WeaponId | PassiveId;
  kind: "weapon" | "passive";
  name: string;
  blurb: string;
}

export interface PostMissionUnlocks {
  isFirstClear: boolean;
  unlockedNextMissionId: MissionId | null;
  arsenal: ArsenalUnlockEntry[];
  hostiles: string[];
  hideNextHostilesForActTwoTwist: boolean;
}

const WEAPON_ID_SET = new Set<string>(WEAPONS.map((w) => w.id));

export function isWeaponUpgradeId(id: WeaponId | PassiveId): id is WeaponId {
  return WEAPON_ID_SET.has(id);
}

/**
 * Returns the MissionId whose first-time clear unlocks `id`, or `null` if it is part
 * of the Mission 1 starter kit.
 */
export function getUpgradeUnlockMission(id: WeaponId | PassiveId): MissionId | null {
  for (const m of MISSIONS) {
    if (MISSION_ARSENAL_UNLOCKS[m.id].includes(id)) {
      return m.id;
    }
  }
  return null;
}

/**
 * Derives the full set of unlocked Weapons & Passives purely from `completedMissions`.
 */
export function computeUnlockedUpgrades(
  completedMissions: readonly number[] | undefined | null,
): Set<WeaponId | PassiveId> {
  const unlocked = new Set<WeaponId | PassiveId>([...STARTER_WEAPONS, ...STARTER_PASSIVES]);
  if (!completedMissions) return unlocked;

  for (const rawId of completedMissions) {
    if (typeof rawId !== "number" || !Number.isInteger(rawId)) continue;
    const list = MISSION_ARSENAL_UNLOCKS[rawId as MissionId];
    if (!list) continue;
    for (const item of list) {
      unlocked.add(item);
    }
  }
  return unlocked;
}

/**
 * Returns a set containing every Weapon and Passive (used when GameScene is launched
 * directly without campaign save context, e.g., DevLab or isolated harness).
 */
export function getAllUpgradeIdsSet(): Set<WeaponId | PassiveId> {
  const all = new Set<WeaponId | PassiveId>();
  for (const w of WEAPONS) all.add(w.id);
  for (const p of PASSIVES) all.add(p.id);
  return all;
}

/**
 * Derives the pool of unlocked regular hostiles for Endless Patrol purely from
 * `completedMissions`, preserving `ALL_REGULAR_HOSTILES` order.
 */
export function computeUnlockedRegularHostiles(
  completedMissions: readonly number[] | undefined | null,
): readonly RegularHostileKind[] {
  const unlockedMission = computeUnlockedMission(completedMissions);
  const seen = new Set<RegularHostileKind>();
  for (const m of MISSIONS) {
    if (m.id <= unlockedMission) {
      for (const kind of m.unitRoster) {
        seen.add(kind);
      }
    }
  }
  return ALL_REGULAR_HOSTILES.filter((kind) => seen.has(kind));
}

/**
 * Merges `1..(urlOverrideMission - 1)` into a copy of `savedCompleted` when a URL
 * mission override (`?mission=N`) is active so test/dev deployments have realistic
 * progressive unlocks for that mission without mutating persisted localStorage.
 */
export function buildEffectiveCompletedMissions(
  savedCompleted: readonly number[] | undefined | null,
  urlOverrideMission?: MissionId | null,
): number[] {
  const out = new Set<number>(savedCompleted ?? []);
  if (urlOverrideMission && urlOverrideMission > 1) {
    for (let id = 1; id < urlOverrideMission; id++) {
      out.add(id);
    }
  }
  return Array.from(out).sort((a, b) => a - b);
}

/**
 * Computes Beat 3 unlocks for the post-mission Dog Tag Audit ceremony.
 * Enforces the M4 Plot-Twist Spoiler Guard: clearing M4 reveals `RM-70 Vampire`
 * but withholds M5 hostile intel until after the Fake Final-Victory reveal.
 */
export function computeFirstClearUnlocks(
  missionId: MissionId,
  previouslyCompleted: readonly number[] | undefined | null,
  victory: boolean,
  locale: Locale = getLocale(),
): PostMissionUnlocks {
  const alreadyCleared = Boolean(previouslyCompleted?.includes(missionId));
  if (!victory || alreadyCleared) {
    return {
      isFirstClear: false,
      unlockedNextMissionId: null,
      arsenal: [],
      hostiles: [],
      hideNextHostilesForActTwoTwist: false,
    };
  }

  const arsenalIds = MISSION_ARSENAL_UNLOCKS[missionId] ?? [];
  const arsenal: ArsenalUnlockEntry[] = arsenalIds.map((id) => {
    const offer = offerFor(id, 1, locale);
    return {
      id,
      kind: isWeaponUpgradeId(id) ? "weapon" : "passive",
      name: offer.name,
      blurb: offer.blurb,
    };
  });

  if (missionId === 4) {
    return {
      isFirstClear: true,
      unlockedNextMissionId: null,
      arsenal,
      hostiles: [],
      hideNextHostilesForActTwoTwist: true,
    };
  }

  const nextId = missionId < MISSIONS.length ? ((missionId + 1) as MissionId) : null;
  const hostiles = nextId ? [...getMissionDef(nextId, locale).newlyDeployedUnits] : [];

  return {
    isFirstClear: true,
    unlockedNextMissionId: nextId,
    arsenal,
    hostiles,
    hideNextHostilesForActTwoTwist: false,
  };
}
