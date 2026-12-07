import type { PassiveId, UpgradeId, UpgradeOffer, WeaponId } from "./types";

export type WeaponDef = {
  id: WeaponId;
  name: string;
  blurb: string;
  loud: string;
  ambush: string;
  covert?: boolean;
  stealth?: string;
};

export type PassiveDef = {
  id: PassiveId;
  name: string;
  blurb: string;
  detail: string;
};

export const WEAPONS: WeaponDef[] = [
  {
    id: "bren",
    name: "CZ BREN 2 (5.56×45mm)",
    blurb: "Czech modular assault rifle",
    loud: "Rapid-fire 5.56mm bursts at the nearest invader. High ranks fan into a piercing wall of lead.",
    ambush:
      "3.6s of piercing depleted-uranium overdrive with 38% crit rate & explosive MK.V tracers.",
    covert: true,
    stealth:
      "Suppressed marksman rounds (slow cadence, 2× damage, 35% crit, ignores Riot Shields) prioritizing K-9s, NK Ninjas & Generals.",
  },
  {
    id: "artillery",
    name: "800,000 Shells",
    blurb: "Czech artillery",
    loud: "Locks onto the densest enemy cluster with thunderous 155mm shells.",
    ambush: "12-shell encirclement ring + orbital bunker-buster directly on the decoy.",
  },
  {
    id: "drone",
    name: "FPV Drone Swarm",
    blurb: "Explosive hunter-killer quads",
    loud: "Homing explosive quadcopters hunt targets and detonate in splash blasts.",
    ambush: "Turbo kamikaze swarm dives the decoy pile with widened blast radius.",
    covert: true,
    stealth:
      "Stays active in Flannel Stealth at full cadence, locking onto K-9s, NK Ninjas, Generals & Mission Targets.",
  },
  {
    id: "moto",
    name: "BMW R1250 GS",
    blurb: "Tactical motorcycle",
    loud: "Piercing ghost bikes mow lanes on a fast cooldown (twin & triple phalanx at high rank).",
    ambush:
      "1.35s invulnerable flaming charge leaving fire trails while other weapons keep firing!",
  },
  {
    id: "mlrs",
    name: "RM-70 Vampire",
    blurb: "Aimed rocket salvo",
    loud: "Aimed fan of piercing rockets toward the nearest threat. MK.V ignites burning craters.",
    ambush: "Thermobaric inferno blankets the washing machine decoy.",
  },
];

export const PASSIVES: PassiveDef[] = [
  {
    id: "lumberjack",
    name: "Lumberjack Physique",
    blurb: "+25% HP & shockwave",
    detail:
      "Boosts Max HP (+25%), heals immediately, slams crowds back on stealth exit, and expands Flannel Fear radius.",
  },
  {
    id: "pilsner",
    name: "Pilsner Hydration",
    blurb: "+1.1s battery & recharge",
    detail: "Bigger stealth battery, faster passive recharge, and stronger kill battery refunds.",
  },
  {
    id: "nafo",
    name: "NAFO Fella",
    blurb: "Tracksuit Shiba",
    detail: "Boosts dog-tag magnet always (massive in stealth) and hurls scaling bonk bricks.",
  },
  {
    id: "ghost",
    name: "Ghost of Kyiv",
    blurb: "Supersonic board-clear & Last Stand",
    detail:
      'Scrambles spectral MiG-29 sorties (1→3 jets) that vaporize standard foes, erase enemy fire, chunk bosses (15–22%), pull loose tags, leave slowing contrails, and grant +Move/+Fire Morale. Auto-scrambles at <25% HP or critical swarm! "They say it\'s just a story. Tell that to the empty sky."',
  },
];

const WEAPON_MAX = 5;
const PASSIVE_MAX = 3;

const MKV_EVOLUTIONS: Record<WeaponId, string> = {
  bren: "MK.V OVERDRIVE: 5-round depleted-uranium fan + explosive tracer salvo every 3rd burst!",
  artillery:
    "MK.V OVERDRIVE: Triple 155mm cluster barrage + massive 12-shell decoy orbital strike!",
  drone: "MK.V OVERDRIVE: Launches 4 wide-blast hunter-killer quads per volley at hyper turn rate!",
  moto: "MK.V OVERDRIVE: Triple ghost-bike phalanx sweep + roaring napalm trail on ambush charge!",
  mlrs: "MK.V OVERDRIVE: 14-rocket aimed saturation salvo that leaves thermobaric fire on impact!",
};

export function offerFor(id: UpgradeId, rank: number): UpgradeOffer {
  const weapon = WEAPONS.find((w) => w.id === id);
  if (weapon) {
    const isMax = rank === WEAPON_MAX;
    const rarity = isMax ? "legendary" : rank >= 3 ? "elite" : "tactical";
    const blurb =
      rank === 1 ? "★ NEW ARSENAL" : isMax ? "⚡ OVERCLOCKED MAX" : `RANK ${rank} UPGRADE`;
    const detail =
      rank === 1
        ? weapon.loud
        : isMax
          ? MKV_EVOLUTIONS[weapon.id]
          : `${weapon.ambush} Faster volleys & heavier punch.`;

    return {
      id,
      kind: "weapon",
      name: isMax ? `★ ${weapon.name} MK.V` : weapon.name,
      blurb,
      detail,
      rank,
      maxRank: WEAPON_MAX,
      rarity,
      covert: weapon.covert,
      stealth: weapon.stealth,
    };
  }
  const passive = PASSIVES.find((p) => p.id === id);
  if (passive) {
    const isMax = rank === PASSIVE_MAX;
    const rarity = isMax ? "legendary" : rank >= 2 ? "elite" : "tactical";
    return {
      id,
      kind: "passive",
      name: isMax ? `★ ${passive.name} MAX` : passive.name,
      blurb: isMax ? "⚡ MAX EVOLUTION" : `TIER ${rank}`,
      detail: isMax ? `${passive.detail} Maximum battlefield dominance!` : passive.detail,
      rank,
      maxRank: PASSIVE_MAX,
      rarity,
    };
  }
  return {
    id: "bren",
    kind: "weapon",
    name: "Tactical Supply Crate",
    blurb: "EMERGENCY DROP",
    detail: "Restores 35 HP and triggers instant Pilsner Rage!",
    rank: 1,
    maxRank: 1,
    rarity: "tactical",
  };
}

export const WEAPON_MAX_RANK = WEAPON_MAX;
export const PASSIVE_MAX_RANK = PASSIVE_MAX;
