import { ARENA_PICKUP_KINDS, isJackpotPickupKind, type ArenaPickupKind } from "./arenaPickups";
import { offerFor, PASSIVES, WEAPONS } from "./catalog";
import { getLocale, pick, type Locale } from "./i18n";
import { ARENA_PICKUP_COPY } from "./i18n/gameplay";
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
  1: ["drone"],
  2: ["moto"],
  3: ["spy"],
  4: ["mlrs"],
  5: ["ghost"],
  6: ["flagpole"],
  7: ["cz75"],
  8: ["viktor"],
  9: ["vera"],
  10: [],
  11: ["sunflower"],
  12: [],
};

export const MISSION_ELITE_ARSENAL_UNLOCKS: Record<MissionId, readonly (WeaponId | PassiveId)[]> = {
  1: ["optics"],
  2: ["kegs"],
  3: [],
  4: [],
  5: ["vortex"],
  6: [],
  7: ["sandals"],
  8: ["logistics"],
  9: ["lasereyes"],
  10: [],
  11: [],
  12: [],
};

export const MISSION_PICKUP_UNLOCKS: Record<MissionId, readonly ArenaPickupKind[]> = {
  1: ["flannel_shirt"],
  2: [],
  3: ["pickle_jar"],
  4: [],
  5: ["tractor_keys"],
  6: [],
  7: [],
  8: [],
  9: [],
  10: ["elysee_hotline"],
  11: [],
  12: [],
};

export const MISSION_ELITE_PICKUP_UNLOCKS: Record<MissionId, readonly ArenaPickupKind[]> = {
  1: [],
  2: [],
  3: ["bonk_squad"],
  4: [],
  5: [],
  6: ["piggy_bank"],
  7: [],
  8: [],
  9: [],
  10: [],
  11: ["klid_megaphone"],
  12: [],
};

export interface ArsenalUnlockEntry {
  id: WeaponId | PassiveId;
  kind: "weapon" | "passive";
  name: string;
  blurb: string;
}

export interface PickupUnlockEntry {
  id: ArenaPickupKind;
  tier: "tactical" | "jackpot";
  name: string;
  blurb: string;
}

export interface PostMissionUnlocks {
  isFirstClear: boolean;
  isEliteClear: boolean;
  unlockedNextMissionId: MissionId | null;
  arsenal: ArsenalUnlockEntry[];
  pickups: PickupUnlockEntry[];
  hostiles: string[];
  hideNextHostilesForActTwoTwist: boolean;
}

const WEAPON_ID_SET = new Set<string>(WEAPONS.map((w) => w.id));

export function isWeaponUpgradeId(id: WeaponId | PassiveId): id is WeaponId {
  return WEAPON_ID_SET.has(id);
}

export function getUpgradeUnlockRequirement(
  id: WeaponId | PassiveId,
): { missionId: MissionId; elite: boolean } | null {
  for (const m of MISSIONS) {
    if (MISSION_ARSENAL_UNLOCKS[m.id].includes(id)) {
      return { missionId: m.id, elite: false };
    }
    if (MISSION_ELITE_ARSENAL_UNLOCKS[m.id].includes(id)) {
      return { missionId: m.id, elite: true };
    }
  }
  return null;
}

/**
 * Returns the MissionId whose first-time clear (Normal or Elite) unlocks `id`,
 * or `null` if it is part of the Mission 1 starter kit.
 */
export function getUpgradeUnlockMission(id: WeaponId | PassiveId): MissionId | null {
  return getUpgradeUnlockRequirement(id)?.missionId ?? null;
}

export function getPickupUnlockRequirement(
  id: ArenaPickupKind,
): { missionId: MissionId; elite: boolean } | null {
  for (const m of MISSIONS) {
    if (MISSION_PICKUP_UNLOCKS[m.id].includes(id)) {
      return { missionId: m.id, elite: false };
    }
    if (MISSION_ELITE_PICKUP_UNLOCKS[m.id].includes(id)) {
      return { missionId: m.id, elite: true };
    }
  }
  return null;
}

/**
 * Derives the full set of unlocked Weapons & Passives purely from `completedMissions`
 * and `eliteCompletedMissions`.
 */
export function computeUnlockedUpgrades(
  completedMissions: readonly number[] | undefined | null,
  eliteCompletedMissions?: readonly number[] | undefined | null,
): Set<WeaponId | PassiveId> {
  const unlocked = new Set<WeaponId | PassiveId>([...STARTER_WEAPONS, ...STARTER_PASSIVES]);
  if (completedMissions) {
    for (const rawId of completedMissions) {
      if (typeof rawId !== "number" || !Number.isInteger(rawId)) continue;
      const list = MISSION_ARSENAL_UNLOCKS[rawId as MissionId];
      if (!list) continue;
      for (const item of list) {
        unlocked.add(item);
      }
    }
  }
  if (eliteCompletedMissions) {
    for (const rawId of eliteCompletedMissions) {
      if (typeof rawId !== "number" || !Number.isInteger(rawId)) continue;
      const list = MISSION_ELITE_ARSENAL_UNLOCKS[rawId as MissionId];
      if (!list) continue;
      for (const item of list) {
        unlocked.add(item);
      }
    }
  }
  return unlocked;
}

/**
 * Derives the set of unlocked Tactical & Jackpot Arena Pickups from Normal and Elite clears.
 */
export function computeUnlockedPickups(
  completedMissions: readonly number[] | undefined | null,
  eliteCompletedMissions?: readonly number[] | undefined | null,
): Set<ArenaPickupKind> {
  const unlocked = new Set<ArenaPickupKind>();
  if (completedMissions) {
    for (const rawId of completedMissions) {
      if (typeof rawId !== "number" || !Number.isInteger(rawId)) continue;
      const list = MISSION_PICKUP_UNLOCKS[rawId as MissionId];
      if (!list) continue;
      for (const item of list) unlocked.add(item);
    }
  }
  if (eliteCompletedMissions) {
    for (const rawId of eliteCompletedMissions) {
      if (typeof rawId !== "number" || !Number.isInteger(rawId)) continue;
      const list = MISSION_ELITE_PICKUP_UNLOCKS[rawId as MissionId];
      if (!list) continue;
      for (const item of list) unlocked.add(item);
    }
  }
  return unlocked;
}

export function getAllPickupIdsSet(): Set<ArenaPickupKind> {
  return new Set<ArenaPickupKind>(ARENA_PICKUP_KINDS);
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
  options?: {
    eliteMode?: boolean;
    previouslyEliteCompleted?: readonly number[] | null;
  },
): PostMissionUnlocks {
  const isElite = Boolean(options?.eliteMode);
  if (isElite) {
    const alreadyElite = Boolean(options?.previouslyEliteCompleted?.includes(missionId));
    if (!victory || alreadyElite) {
      return {
        isFirstClear: false,
        isEliteClear: false,
        unlockedNextMissionId: null,
        arsenal: [],
        pickups: [],
        hostiles: [],
        hideNextHostilesForActTwoTwist: false,
      };
    }

    const eliteArsenalIds = MISSION_ELITE_ARSENAL_UNLOCKS[missionId] ?? [];
    const arsenal: ArsenalUnlockEntry[] = eliteArsenalIds.map((id) => {
      const offer = offerFor(id, 1, locale);
      return {
        id,
        kind: isWeaponUpgradeId(id) ? "weapon" : "passive",
        name: offer.name,
        blurb: offer.blurb,
      };
    });

    const elitePickupIds = MISSION_ELITE_PICKUP_UNLOCKS[missionId] ?? [];
    const pickups: PickupUnlockEntry[] = elitePickupIds.map((id) => {
      const copy = pick(ARENA_PICKUP_COPY[id], locale);
      return {
        id,
        tier: isJackpotPickupKind(id) ? "jackpot" : "tactical",
        name: copy.name,
        blurb: copy.blurb,
      };
    });

    return {
      isFirstClear: true,
      isEliteClear: true,
      unlockedNextMissionId: null,
      arsenal,
      pickups,
      hostiles: [],
      hideNextHostilesForActTwoTwist: false,
    };
  }

  const alreadyCleared = Boolean(previouslyCompleted?.includes(missionId));
  if (!victory || alreadyCleared) {
    return {
      isFirstClear: false,
      isEliteClear: false,
      unlockedNextMissionId: null,
      arsenal: [],
      pickups: [],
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

  const pickupIds = MISSION_PICKUP_UNLOCKS[missionId] ?? [];
  const pickups: PickupUnlockEntry[] = pickupIds.map((id) => {
    const copy = pick(ARENA_PICKUP_COPY[id], locale);
    return {
      id,
      tier: isJackpotPickupKind(id) ? "jackpot" : "tactical",
      name: copy.name,
      blurb: copy.blurb,
    };
  });

  if (missionId === 4) {
    return {
      isFirstClear: true,
      isEliteClear: false,
      unlockedNextMissionId: null,
      arsenal,
      pickups,
      hostiles: [],
      hideNextHostilesForActTwoTwist: true,
    };
  }

  const nextId = missionId < MISSIONS.length ? ((missionId + 1) as MissionId) : null;
  const hostiles = nextId ? [...getMissionDef(nextId, locale).newlyDeployedUnits] : [];

  return {
    isFirstClear: true,
    isEliteClear: false,
    unlockedNextMissionId: nextId,
    arsenal,
    pickups,
    hostiles,
    hideNextHostilesForActTwoTwist: false,
  };
}
