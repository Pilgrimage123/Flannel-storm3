import { getLocale, interpolate, pick, type Locale } from "./i18n";
import { CATALOG_UI_COPY, OVERFLOW_COPY, PASSIVE_COPY, WEAPON_COPY } from "./i18n/catalog";
import type { OverflowUpgradeId, PassiveId, UpgradeId, UpgradeOffer, WeaponId } from "./types";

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
  {
    id: "knife",
    name: "Throwing Rambo Knife",
    blurb: "Serrated covert blade",
    loud: "Hurls high-velocity piercing Rambo knives at nearby hostiles (fans up to 5 blades).",
    ambush: "Radial 12-blade steel tornado erupts around Pavel on ambush exit.",
    covert: true,
    stealth:
      "Stays active in Flannel Stealth dealing 1.85× damage to K-9s, NK Ninjas, Generals & Mission Targets.",
  },
  {
    id: "spy",
    name: "Spy Special Move",
    blurb: "Close-range neck-snap",
    loud: "Instant close-quarters neck-snap takedown on adjacent invaders (0.5× vs. vehicles/armor).",
    ambush: "Chains rapid takedowns across nearby enemies on ambush exit.",
    covert: true,
    stealth:
      "Lethal covert neck-snap dealing 2.5× damage in Flannel Stealth (0.5× vs. armored/vehicles/mechs).",
  },
  {
    id: "flagpole",
    name: "Presidential Flagpole",
    blurb: '"PRAVDA VÍTĚZÍ" polearm',
    loud: "Loud-only heraldic standard alternating a piercing forward stab and a wide knockback swipe.",
    ambush: "360° Banner Whirlwind sweeps all surrounding invaders back in glorious Czech style.",
  },
  {
    id: "cz75",
    name: 'CZ 75 "Shadow"',
    blurb: "Covert ricochet sidearm",
    loud: "Fires heavy 9mm rounds that ricochet between clustered invaders, gaining +8% damage per bounce.",
    ambush: "Spin-Cycle Crossfire dumps a 6-round ricochet fan straight into the decoy pile.",
    covert: true,
    stealth:
      "Suppressed subsonic shots stay active in Flannel Stealth (half bounces, +35% dmg, bypasses Riot Shields).",
  },
  {
    id: "viktor",
    name: "MR-2 Viktor",
    blurb: "Twin-14.5mm flak battery",
    loud: "Loud-only Czech twin-14.5mm AA airbursts that shred crowds and erase hostile bullets in their blast.",
    ambush: "Iron-Flannel Flak Ring clears incoming projectiles around Pavel and the decoy.",
  },
  {
    id: "lasereyes",
    name: "Laser-Eyed Pavel",
    blurb: "NAFO presidential eye-beams",
    loud: "Loud-only sweeping twin cyan-gold NATO eye-beams that slice through Riot Shields and crowds.",
    ambush: '"KLID A ŘÁD!" — Pavel spins a 360° lighthouse eye-beam around the battlefield.',
  },
  {
    id: "vortex",
    name: "Spin-Cycle Singularity",
    blurb: "1,600 RPM laundry vortex",
    loud: "Loud-only soapy washing-drum singularity that sucks invaders inward before popping them apart.",
    ambush:
      "Turns the Washing Machine Decoy into a Mega-Centrifuge, yanking stragglers into the blast.",
  },
  {
    id: "kegs",
    name: "Chained Pilsner Kegs",
    blurb: "Orbiting 50L beer flails",
    loud: "Loud-only golden Pilsner kegs on steel chains orbit Pavel, bonking and foaming rushers.",
    ambush: "Last Call — orbiting kegs spiral outward across the screen before snapping back.",
  },
];

export const PASSIVES: PassiveDef[] = [
  {
    id: "lumberjack",
    name: "Lumberjack Physique",
    blurb: "+25% HP, -5% dmg & shockwave",
    detail:
      "Boosts Max HP (+25%), reduces damage taken (-5%/rank), heals immediately, slams crowds on stealth exit, and expands Flannel Fear.",
  },
  {
    id: "pilsner",
    name: "Pilsner Hydration",
    blurb: "+1.0s battery & recharge",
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
      'Scrambles spectral MiG-29 sorties (1→3 jets) that vaporize standard foes, erase enemy fire, chunk bosses (10–22%), pull loose tags, leave slowing contrails, and grant +Move/+Fire Morale. Auto-scrambles at <25% HP or critical swarm! "They say it\'s just a story. Tell that to the empty sky."',
  },
  {
    id: "optics",
    name: "Czech Optics",
    blurb: "+5% crit & +10% crit dmg",
    detail:
      "Meopta tactical glass boosts critical hit chance (+5%) and critical hit damage (+10%) per rank.",
  },
  {
    id: "logistics",
    name: "Field Logistics",
    blurb: "+7% fire rate cadence",
    detail:
      "Streamlined Czech ammo supply speeds up all weapon cooldowns and volley cadence (+7% per rank).",
  },
  {
    id: "vera",
    name: "VERA-NG Passive Radar",
    blurb: "Decoy & counterplay radar",
    detail:
      "Expands Decoy lure/blast radius (+8%), boosts dmg vs. stealth hunters & staggered bosses (+6%), and extends staggers (+5%) per rank.",
  },
  {
    id: "sunflower",
    name: "Sunflower Diplomacy",
    blurb: "Rally & sunflower tempo",
    detail:
      "Speeds Rally Flag capture (+15%), grants +4% dmg & speed in Sunflowers/Rally Flags (2s linger), and expands Pocket Seeds.",
  },
  {
    id: "sandals",
    name: "Socks in Sandals",
    blurb: "Static shock & grip",
    detail:
      "Boosts move speed (+4%/rank), resists wind-pull hazards (+20%/rank, 100% at MAX), and discharges chain lightning as you walk.",
  },
];

export const VETERAN_REQUISITIONS: readonly OverflowUpgradeId[] = [
  "vet_rations",
  "vet_munitions",
  "vet_loader",
  "vet_vest",
];

const WEAPON_MAX = 5;
const PASSIVE_MAX = 5;

export function getWeapons(locale: Locale = getLocale()): WeaponDef[] {
  return WEAPONS.map((w) => {
    const copy = pick(WEAPON_COPY[w.id], locale);
    return {
      ...w,
      name: copy.name,
      blurb: copy.blurb,
      loud: copy.loud,
      ambush: copy.ambush,
      stealth: copy.stealth,
    };
  });
}

export function getPassives(locale: Locale = getLocale()): PassiveDef[] {
  return PASSIVES.map((p) => {
    const copy = pick(PASSIVE_COPY[p.id], locale);
    return {
      ...p,
      name: copy.name,
      blurb: copy.blurb,
      detail: copy.detail,
    };
  });
}

export function offerFor(id: UpgradeId, rank: number, locale: Locale = getLocale()): UpgradeOffer {
  const weapon = WEAPONS.find((w) => w.id === id);
  if (weapon) {
    const copy = pick(WEAPON_COPY[weapon.id], locale);
    const isMax = rank === WEAPON_MAX;
    const rarity = isMax ? "legendary" : rank >= 3 ? "elite" : "tactical";
    const blurb =
      rank === 1
        ? pick(CATALOG_UI_COPY.newArsenal, locale)
        : isMax
          ? pick(CATALOG_UI_COPY.overclockedMax, locale)
          : interpolate(pick(CATALOG_UI_COPY.rankUpgrade, locale), { rank });
    const detail =
      rank === 1
        ? copy.loud
        : isMax
          ? copy.mkv
          : interpolate(pick(CATALOG_UI_COPY.weaponBonusSuffix, locale), { ambush: copy.ambush });

    return {
      id,
      kind: "weapon",
      name: isMax ? `★ ${copy.name} MK.V` : copy.name,
      blurb,
      detail,
      rank,
      maxRank: WEAPON_MAX,
      rarity,
      covert: weapon.covert,
      stealth: copy.stealth,
    };
  }
  const passive = PASSIVES.find((p) => p.id === id);
  if (passive) {
    const copy = pick(PASSIVE_COPY[passive.id], locale);
    const isMax = rank === PASSIVE_MAX;
    const rarity = isMax ? "legendary" : rank >= 3 ? "elite" : "tactical";
    return {
      id,
      kind: "passive",
      name: isMax ? `★ ${copy.name} MAX` : copy.name,
      blurb: isMax
        ? pick(CATALOG_UI_COPY.maxEvolution, locale)
        : interpolate(pick(CATALOG_UI_COPY.tierLabel, locale), { rank }),
      detail: isMax
        ? interpolate(pick(CATALOG_UI_COPY.passiveMaxSuffix, locale), { detail: copy.detail })
        : copy.detail,
      rank,
      maxRank: PASSIVE_MAX,
      rarity,
    };
  }
  if (VETERAN_REQUISITIONS.includes(id as OverflowUpgradeId)) {
    const copy = pick(OVERFLOW_COPY[id as OverflowUpgradeId], locale);
    return {
      id,
      kind: "overflow",
      name: copy.name,
      blurb: copy.blurb,
      detail: copy.detail,
      rank: 1,
      maxRank: 1,
      rarity: "elite",
    };
  }
  return {
    id: "bren",
    kind: "weapon",
    name: pick(CATALOG_UI_COPY.supplyCrateName, locale),
    blurb: pick(CATALOG_UI_COPY.supplyCrateBlurb, locale),
    detail: pick(CATALOG_UI_COPY.supplyCrateDetail, locale),
    rank: 1,
    maxRank: 1,
    rarity: "tactical",
  };
}

export const WEAPON_MAX_RANK = WEAPON_MAX;
export const PASSIVE_MAX_RANK = PASSIVE_MAX;
