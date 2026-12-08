import { HISTORIAN_DISPLAY_HEIGHT } from "../historianBoss";
import { BABA_HUT_DISPLAY_HEIGHT, BABA_MORTAR_DISPLAY_HEIGHT } from "../babaYagaBoss";
import {
  BALLOON_TANK_DISPLAY_HEIGHT,
  BALLOON_TANK_SURRENDER_DISPLAY_HEIGHT,
} from "../balloonTankBoss";
import { CATHERINE_DISPLAY_HEIGHT } from "../catherineBoss";
import { KADYROV_CYBERTRUCK_DISPLAY_HEIGHT, KADYROV_DISPLAY_HEIGHT } from "../kadyrovBoss";
import { MECH_DISPLAY_HEIGHT } from "../mechBoss";
import {
  VLADIMIR_BEAR_DISPLAY_HEIGHT,
  VLADIMIR_BUNKER_DISPLAY_HEIGHT,
  VLADIMIR_THRONE_DISPLAY_HEIGHT,
} from "../vladimirBoss";
import { VOLOKOV_DISMOUNT_DISPLAY_HEIGHT, VOLOKOV_DISPLAY_HEIGHT } from "../volokovBoss";
import type { EnemySpriteKey } from "./EnemySpriteBuilder";
import type { HeroAttachmentKey, HeroPoseName } from "./HeroSpriteBuilder";
import { ENEMY_VISUAL_SPECS } from "./parodyPalettes";
import type { FactoryItemSpriteKey } from "./SpriteFactory";
import type { TerrainSpriteKey } from "../systems/TerrainSystem";

/** Canonical in-game rendered height of General Pavel (`HERO_DISPLAY_H` in GameScene.ts). */
export const HERO_REF_WORLD_HEIGHT = 96;

export type DevLabCategory = "hero" | "enemy" | "item";
export type DevLabSortMode = "default" | "size-desc" | "size-asc";
export type DevLabSizeTier = "MICRO" | "SMALL" | "STANDARD" | "LARGE" | "COLOSSAL";

export type DevLabSubGroup =
  | "Hero Stance"
  | "Hero Gear & VFX"
  | "Wave Invader"
  | "Boss & Named Target"
  | "Pickup & Cache"
  | "Weapon & Munition"
  | "Decoy & Ally"
  | "Battlefield Prop";

export type DevLabSourceSpec =
  | { kind: "hero-body"; isLoud: boolean }
  | { kind: "hero-attachment"; key: HeroAttachmentKey; frame1Key?: HeroAttachmentKey }
  | { kind: "hero-parachute" }
  | { kind: "enemy"; key: EnemySpriteKey }
  | { kind: "k9" }
  | {
      kind: "factory";
      key: FactoryItemSpriteKey;
      damagedKey?: FactoryItemSpriteKey;
      frame1Key?: FactoryItemSpriteKey;
    }
  | { kind: "terrain"; key: TerrainSpriteKey; frame1Key?: TerrainSpriteKey };

export interface DevLabSpriteEntry {
  id: string;
  name: string;
  category: DevLabCategory;
  subGroup: DevLabSubGroup;
  code: string;
  description: string;
  /** Raw source texture canvas dimensions in pixels. */
  width: number;
  height: number;
  logicalWidth: number;
  logicalHeight: number;
  /** Actual rendered in-game world dimensions in pixels (matching Phaser displayWidth/displayHeight). */
  worldWidth: number;
  worldHeight: number;
  supportsPoses: boolean;
  supportsFrames: boolean;
  supportsFacing: boolean;
  supportsDamaged: boolean;
  animFps: number;
  textureKeys: readonly string[];
  tags: readonly string[];
  source: DevLabSourceSpec;
}

export interface DevLabFilterOptions {
  category: "all" | DevLabCategory;
  query: string;
  onlyAnimated?: boolean;
  onlyDamaged?: boolean;
  sort?: DevLabSortMode;
}

export interface DevLabRenderOptions {
  heroPose: HeroPoseName;
  frame: 0 | 1;
  facing: "r" | "l";
  damaged: boolean;
}

function computeWorldWidth(texW: number, texH: number, worldHeight: number): number {
  return Math.max(1, Math.round((texW / Math.max(1, texH)) * worldHeight));
}

export const DEVLAB_HERO_POSES: readonly HeroPoseName[] = [
  "idle_0",
  "idle_1",
  "run_0",
  "run_1",
  "run_2",
  "run_3",
  "dash_0",
  "dash_1",
  "fire_0",
];

function makeHeroEntries(): DevLabSpriteEntry[] {
  const heroScale = HERO_REF_WORLD_HEIGHT / 136;
  const gunWorldH = Math.round(44 * heroScale * 1.05);
  const muzzleWorldH = Math.round(40 * heroScale * 1.35);
  const rawEntries: Array<Omit<DevLabSpriteEntry, "worldWidth"> & { worldHeight: number }> = [
    {
      id: "hero-pavel-loud",
      name: "General Pavel (Normal / Loud)",
      category: "hero",
      subGroup: "Hero Stance",
      code: "HERO · LOUD",
      description:
        "Olive combat plate carrier, Czech flag patch, radio whip, and ACH tactical helmet. Supports all 9 idle, run, dash, and recoil poses.",
      width: 112,
      height: 136,
      logicalWidth: 56,
      logicalHeight: 68,
      worldHeight: HERO_REF_WORLD_HEIGHT,
      supportsPoses: true,
      supportsFrames: true,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 8,
      textureKeys: DEVLAB_HERO_POSES.map((pose) => `pavel-loud_${pose}`),
      tags: ["hero", "pavel", "loud", "helmet", "olive", "player", "stance"],
      source: { kind: "hero-body", isLoud: true },
    },
    {
      id: "hero-pavel-stealth",
      name: "General Pavel (Flannel Stealth)",
      category: "hero",
      subGroup: "Hero Stance",
      code: "HERO · FLANNEL",
      description:
        "Red-and-black buffalo plaid flannel, swept silver hair, gold-rimmed aviators, and 2px electric cyan stealth aura.",
      width: 112,
      height: 136,
      logicalWidth: 56,
      logicalHeight: 68,
      worldHeight: HERO_REF_WORLD_HEIGHT,
      supportsPoses: true,
      supportsFrames: true,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 8,
      textureKeys: DEVLAB_HERO_POSES.map((pose) => `pavel-stealth_${pose}`),
      tags: ["hero", "pavel", "stealth", "flannel", "aviators", "player", "stance"],
      source: { kind: "hero-body", isLoud: false },
    },
    {
      id: "hero-bren-loud",
      name: "CZ BREN 2 Rifle (Loud)",
      category: "hero",
      subGroup: "Hero Gear & VFX",
      code: "WEAPON · LOUD",
      description:
        "Modular 5.56mm NATO assault rifle with Picatinny reflex optic, translucent brass magazine, 3-prong flash hider, and olive sleeves.",
      width: 100,
      height: 44,
      logicalWidth: 50,
      logicalHeight: 22,
      worldHeight: gunWorldH,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["pavel-gun-loud"],
      tags: ["hero", "weapon", "bren", "rifle", "gun", "loud"],
      source: { kind: "hero-attachment", key: "pavel-gun-loud" },
    },
    {
      id: "hero-bren-stealth",
      name: "CZ BREN 2 Rifle (Suppressed)",
      category: "hero",
      subGroup: "Hero Gear & VFX",
      code: "WEAPON · STEALTH",
      description:
        "Detached CZ BREN 2 fitted with a quick-detach Rotex tactical suppressor, neon-cyan heat ring, cyan reflex reticle, and rolled flannel cuffs.",
      width: 100,
      height: 44,
      logicalWidth: 50,
      logicalHeight: 22,
      worldHeight: gunWorldH,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["pavel-gun-stealth"],
      tags: ["hero", "weapon", "bren", "suppressor", "stealth", "flannel"],
      source: { kind: "hero-attachment", key: "pavel-gun-stealth" },
    },
    {
      id: "hero-muzzle",
      name: "CZ BREN 2 Muzzle Flash",
      category: "hero",
      subGroup: "Hero Gear & VFX",
      code: "VFX · 2F",
      description:
        "Two-frame 16-bit starburst barrel flash anchored to Pavel's rifle muzzle during automatic volleys.",
      width: 48,
      height: 40,
      logicalWidth: 24,
      logicalHeight: 20,
      worldHeight: muzzleWorldH,
      supportsPoses: false,
      supportsFrames: true,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 14,
      textureKeys: ["pavel-muzzle_0", "pavel-muzzle_1"],
      tags: ["hero", "vfx", "muzzle", "flash", "fire"],
      source: {
        kind: "hero-attachment",
        key: "pavel-muzzle_0",
        frame1Key: "pavel-muzzle_1",
      },
    },
    {
      id: "hero-flannel-shard",
      name: "Flannel Swap Cloth Shards",
      category: "hero",
      subGroup: "Hero Gear & VFX",
      code: "VFX · 2F",
      description:
        "Torn red-and-black buffalo plaid cloth particles flung outward when toggling into Flannel Stealth.",
      width: 16,
      height: 12,
      logicalWidth: 8,
      logicalHeight: 6,
      worldHeight: Math.round(12 * 1.1),
      supportsPoses: false,
      supportsFrames: true,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 8,
      textureKeys: ["pavel-flannel-shard_0", "pavel-flannel-shard_1"],
      tags: ["hero", "vfx", "flannel", "shard", "stealth"],
      source: {
        kind: "hero-attachment",
        key: "pavel-flannel-shard_0",
        frame1Key: "pavel-flannel-shard_1",
      },
    },
    {
      id: "hero-casing",
      name: "5.56mm Ejected Brass Casing",
      category: "hero",
      subGroup: "Hero Gear & VFX",
      code: "VFX · SHELL",
      description: "Gleaming spent 5.56mm brass cartridge casing ejected during CZ BREN 2 bursts.",
      width: 10,
      height: 6,
      logicalWidth: 5,
      logicalHeight: 3,
      worldHeight: Math.round(6 * 0.72),
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["pavel-casing"],
      tags: ["hero", "vfx", "casing", "brass", "ammo"],
      source: { kind: "hero-attachment", key: "pavel-casing" },
    },
    {
      id: "hero-dust",
      name: "Steppe Boot Stride Dust",
      category: "hero",
      subGroup: "Hero Gear & VFX",
      code: "VFX · DUST",
      description:
        "Chernozem steppe dust puff kicked up by General Pavel's combat boots while sprinting.",
      width: 24,
      height: 18,
      logicalWidth: 12,
      logicalHeight: 9,
      worldHeight: Math.round(18 * 0.68),
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["pavel-dust"],
      tags: ["hero", "vfx", "dust", "steppe", "run"],
      source: { kind: "hero-attachment", key: "pavel-dust" },
    },
    {
      id: "hero-parachute",
      name: "Air-Drop Parachute Canopy",
      category: "hero",
      subGroup: "Hero Gear & VFX",
      code: "GEAR · AIR DROP",
      description:
        "Blue-and-gold Ukrainian tactical canopy with Czech roundel crest used during General Pavel's battlefield air drop.",
      width: 136,
      height: 72,
      logicalWidth: 136,
      logicalHeight: 72,
      worldHeight: Math.round(72 * 0.95),
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["pavel-parachute"],
      tags: ["hero", "parachute", "canopy", "airdrop", "demo"],
      source: { kind: "hero-parachute" },
    },
  ];
  return rawEntries.map((e) => ({
    ...e,
    worldWidth: computeWorldWidth(e.width, e.height, e.worldHeight),
  }));
}

interface EnemyDimensionSpec {
  key: EnemySpriteKey | "k9";
  nameOverride?: string;
  subGroup: "Wave Invader" | "Boss & Named Target";
  width: number;
  height: number;
  worldHeight: number;
  specKind: keyof typeof ENEMY_VISUAL_SPECS;
  hasDamaged: boolean;
  extraTags?: readonly string[];
}

const ENEMY_SHEET_SPECS: readonly EnemyDimensionSpec[] = [
  {
    key: "conscript",
    subGroup: "Wave Invader",
    width: 112,
    height: 112,
    worldHeight: 68,
    specKind: "conscript",
    hasDamaged: false,
    extraTags: ["mobik", "rifle"],
  },
  {
    key: "tiktok",
    subGroup: "Wave Invader",
    width: 120,
    height: 112,
    worldHeight: 70,
    specKind: "tiktok",
    hasDamaged: false,
    extraTags: ["streamer", "akhmat"],
  },
  {
    key: "scooter",
    subGroup: "Wave Invader",
    width: 124,
    height: 116,
    worldHeight: 72,
    specKind: "scooter",
    hasDamaged: false,
    extraTags: ["scooter", "rpg"],
  },
  {
    key: "cart",
    subGroup: "Wave Invader",
    width: 148,
    height: 112,
    worldHeight: 78,
    specKind: "cart",
    hasDamaged: true,
    extraTags: ["desertcross", "buggy", "vehicle"],
  },
  {
    key: "bukhanka",
    subGroup: "Wave Invader",
    width: 156,
    height: 120,
    worldHeight: 82,
    specKind: "bukhanka",
    hasDamaged: true,
    extraTags: ["uaz", "van", "carrier", "vehicle"],
  },
  {
    key: "mtlb",
    subGroup: "Wave Invader",
    width: 164,
    height: 128,
    worldHeight: 92,
    specKind: "mtlb",
    hasDamaged: true,
    extraTags: ["tank", "turret", "naval", "vehicle"],
  },
  {
    key: "turtle",
    subGroup: "Wave Invader",
    width: 168,
    height: 132,
    worldHeight: 88,
    specKind: "turtle",
    hasDamaged: true,
    extraTags: ["blyatmobile", "barn", "armor", "vehicle"],
  },
  {
    key: "riot",
    subGroup: "Wave Invader",
    width: 120,
    height: 116,
    worldHeight: 78,
    specKind: "riot",
    hasDamaged: true,
    extraTags: ["omon", "shield", "altyn"],
  },
  {
    key: "ninja",
    subGroup: "Wave Invader",
    width: 116,
    height: 112,
    worldHeight: 64,
    specKind: "ninja",
    hasDamaged: false,
    extraTags: ["shinobi", "stealth", "shuriken"],
  },
  {
    key: "kamikaze",
    subGroup: "Wave Invader",
    width: 112,
    height: 104,
    worldHeight: 58,
    specKind: "kamikaze",
    hasDamaged: false,
    extraTags: ["geran", "drone", "shahed"],
  },
  {
    key: "k9",
    subGroup: "Wave Invader",
    width: 128,
    height: 108,
    worldHeight: 66,
    specKind: "dog",
    hasDamaged: false,
    extraTags: ["dog", "hound", "shepherd", "radar"],
  },
  {
    key: "bear",
    subGroup: "Wave Invader",
    width: 152,
    height: 124,
    worldHeight: 86,
    specKind: "bear",
    hasDamaged: true,
    extraTags: ["cavalry", "ushanka", "bruiser"],
  },
  {
    key: "sapling",
    subGroup: "Wave Invader",
    width: 116,
    height: 116,
    worldHeight: 68,
    specKind: "sapling",
    hasDamaged: false,
    extraTags: ["birch", "forest", "m7"],
  },
  {
    key: "cossack",
    subGroup: "Wave Invader",
    width: 120,
    height: 116,
    worldHeight: 72,
    specKind: "cossack",
    hasDamaged: false,
    extraTags: ["steam", "sabre", "m8"],
  },
  {
    key: "matryoshka",
    subGroup: "Wave Invader",
    width: 116,
    height: 116,
    worldHeight: 68,
    specKind: "matryoshka",
    hasDamaged: false,
    extraTags: ["doll", "splitter", "m8"],
  },
  {
    key: "matryoshka_mini",
    subGroup: "Wave Invader",
    width: 112,
    height: 108,
    worldHeight: 44,
    specKind: "matryoshka_mini",
    hasDamaged: false,
    extraTags: ["doll", "mini", "m8"],
  },
  {
    key: "general",
    subGroup: "Boss & Named Target",
    width: 132,
    height: 124,
    worldHeight: 102,
    specKind: "general",
    hasDamaged: true,
    extraTags: ["m1", "oligarch", "blyatov", "kopemax", "washingov"],
  },
  {
    key: "boss",
    subGroup: "Boss & Named Target",
    width: 176,
    height: 132,
    worldHeight: 134,
    specKind: "boss",
    hasDamaged: true,
    extraTags: ["m2", "s400", "balloon", "decoy"],
  },
  {
    key: "prigozhin",
    subGroup: "Boss & Named Target",
    width: 148,
    height: 148,
    worldHeight: 165,
    specKind: "prigozhin",
    hasDamaged: true,
    extraTags: ["m3", "wagner", "zombie", "hammer"],
  },
  {
    key: "volokov",
    nameOverride: "Gen. Volokov & Katyusha",
    subGroup: "Boss & Named Target",
    width: 192,
    height: 144,
    worldHeight: VOLOKOV_DISPLAY_HEIGHT,
    specKind: "volokov",
    hasDamaged: true,
    extraTags: ["m5", "wolf", "truck", "katyusha"],
  },
  {
    key: "volokov_foot",
    nameOverride: "Gen. Volokov (Dismounted Wolf)",
    subGroup: "Boss & Named Target",
    width: 124,
    height: 124,
    worldHeight: VOLOKOV_DISMOUNT_DISPLAY_HEIGHT,
    specKind: "volokov",
    hasDamaged: false,
    extraTags: ["m5", "wolf", "foot", "smoke"],
  },
  {
    key: "mech",
    subGroup: "Boss & Named Target",
    width: 144,
    height: 156,
    worldHeight: MECH_DISPLAY_HEIGHT,
    specKind: "mech",
    hasDamaged: true,
    extraTags: ["m6", "putin", "double", "mecha-vlad"],
  },
  {
    key: "babayaga",
    nameOverride: "Baba Yaga (Flying Mortar)",
    subGroup: "Boss & Named Target",
    width: 144,
    height: 136,
    worldHeight: BABA_MORTAR_DISPLAY_HEIGHT,
    specKind: "babayaga",
    hasDamaged: true,
    extraTags: ["m7", "witch", "mortar"],
  },
  {
    key: "babayaga_hut",
    nameOverride: "Izbushka MK-Z (Hut Mech)",
    subGroup: "Boss & Named Target",
    width: 156,
    height: 156,
    worldHeight: BABA_HUT_DISPLAY_HEIGHT,
    specKind: "babayaga",
    hasDamaged: true,
    extraTags: ["m7", "witch", "hut", "chicken"],
  },
  {
    key: "catherine",
    subGroup: "Boss & Named Target",
    width: 220,
    height: 236,
    worldHeight: CATHERINE_DISPLAY_HEIGHT,
    specKind: "catherine",
    hasDamaged: true,
    extraTags: ["m8", "cars-bot", "empress", "petrograd"],
  },
  {
    key: "kadyrov",
    nameOverride: "Genplk. Ramzan 'Don' Kadyrov",
    subGroup: "Boss & Named Target",
    width: 128,
    height: 136,
    worldHeight: KADYROV_DISPLAY_HEIGHT,
    specKind: "kadyrov",
    hasDamaged: true,
    extraTags: ["m9", "don", "prada", "semafor"],
  },
  {
    key: "kadyrov_cybertruck",
    nameOverride: "Kadyrov's Cybertruck MG",
    subGroup: "Boss & Named Target",
    width: 148,
    height: 112,
    worldHeight: KADYROV_CYBERTRUCK_DISPLAY_HEIGHT,
    specKind: "kadyrov",
    hasDamaged: true,
    extraTags: ["m9", "cybertruck", "vehicle", "don"],
  },
  {
    key: "balloon_tank",
    nameOverride: "Supreme Tsar-Tank MK-9000 (Inflatable)",
    subGroup: "Boss & Named Target",
    width: 168,
    height: 124,
    worldHeight: BALLOON_TANK_DISPLAY_HEIGHT,
    specKind: "balloon_tank",
    hasDamaged: true,
    extraTags: ["m4", "putin", "double", "inflatable", "balloon", "tank", "prank"],
  },
  {
    key: "balloon_tank_surrender",
    nameOverride: "Body Double #7 (Deflated & White Flag)",
    subGroup: "Boss & Named Target",
    width: 168,
    height: 124,
    worldHeight: BALLOON_TANK_SURRENDER_DISPLAY_HEIGHT,
    specKind: "balloon_tank",
    hasDamaged: false,
    extraTags: ["m4", "putin", "double", "white-flag", "surrender", "deflated"],
  },
  {
    key: "bodyguard",
    nameOverride: "FSO Bodyguard (M10 VIP Muscle)",
    subGroup: "Wave Invader",
    width: 64,
    height: 74,
    worldHeight: 102,
    specKind: "bodyguard",
    hasDamaged: true,
    extraTags: ["m10", "bodyguard", "fso", "vip", "briefcase"],
  },
  {
    key: "historian_vlad",
    nameOverride: 'Body Double #8 ("Historian Vlad", M10 Boss)',
    subGroup: "Boss & Named Target",
    width: 144,
    height: 148,
    worldHeight: HISTORIAN_DISPLAY_HEIGHT,
    specKind: "historian_vlad",
    hasDamaged: true,
    extraTags: ["m10", "boss", "historian_vlad", "macron", "tucker", "862"],
  },
  {
    key: "vladimir",
    nameOverride: "Vladimír, Pán Dlouhého Stolu (Fáze 1 · Trůn)",
    subGroup: "Boss & Named Target",
    width: 160,
    height: 156,
    worldHeight: VLADIMIR_THRONE_DISPLAY_HEIGHT,
    specKind: "vladimir",
    hasDamaged: true,
    extraTags: ["m10", "final", "throne", "table", "kremlin", "vladimir"],
  },
  {
    key: "vladimir_bear",
    nameOverride: "Vladimír na Mecha-Medvědovi (Fáze 2)",
    subGroup: "Boss & Named Target",
    width: 176,
    height: 168,
    worldHeight: VLADIMIR_BEAR_DISPLAY_HEIGHT,
    specKind: "vladimir",
    hasDamaged: true,
    extraTags: ["m10", "final", "bear", "mech", "tractor", "vladimir"],
  },
  {
    key: "vladimir_bunker",
    nameOverride: "Vladimír & Dvojníci (Fáze 3 · Bunkr)",
    subGroup: "Boss & Named Target",
    width: 72,
    height: 76,
    worldHeight: VLADIMIR_BUNKER_DISPLAY_HEIGHT,
    specKind: "vladimir",
    hasDamaged: true,
    extraTags: ["m10", "final", "bunker", "clone", "double", "vladimir"],
  },
  {
    key: "kunoichi",
    nameOverride: "North Korean Kunoichi (M12 Flanker)",
    subGroup: "Wave Invader",
    width: 62,
    height: 72,
    worldHeight: 82,
    specKind: "kunoichi",
    hasDamaged: false,
    extraTags: ["m12", "kunoichi", "ninja", "bunker", "smoke"],
  },
  {
    key: "seagal",
    nameOverride: "Grandmaster Steven Seagal (Phase 1/2 · Chair-Fu)",
    subGroup: "Boss & Named Target",
    width: 148,
    height: 152,
    worldHeight: 188,
    specKind: "seagal",
    hasDamaged: true,
    extraTags: ["m12", "final", "seagal", "chair-fu", "bunker", "carrot"],
  },
  {
    key: "seagal_standing",
    nameOverride: "Grandmaster Steven Seagal (Phase 3 · Standing!)",
    subGroup: "Boss & Named Target",
    width: 132,
    height: 156,
    worldHeight: 176,
    specKind: "seagal",
    hasDamaged: true,
    extraTags: ["m12", "final", "seagal", "standing", "passport", "bunker"],
  },
];

function makeEnemyEntries(): DevLabSpriteEntry[] {
  return ENEMY_SHEET_SPECS.map((entry) => {
    const spec = ENEMY_VISUAL_SPECS[entry.specKind];
    const baseTex = entry.key;
    const keys = [`${baseTex}_r_0`, `${baseTex}_r_1`, `${baseTex}_l_0`, `${baseTex}_l_1`];
    if (entry.hasDamaged) {
      keys.push(
        `${baseTex}_dmg_r_0`,
        `${baseTex}_dmg_r_1`,
        `${baseTex}_dmg_l_0`,
        `${baseTex}_dmg_l_1`,
      );
    }
    const physW = entry.width * 2;
    const physH = entry.height * 2;
    return {
      id: `enemy-${entry.key}`,
      name: entry.nameOverride ?? spec.codeName,
      category: "enemy",
      subGroup: entry.subGroup,
      code: spec.insignia,
      description: `${spec.parodyTitle}. ${spec.uniformSummary}`,
      width: physW,
      height: physH,
      logicalWidth: entry.width,
      logicalHeight: entry.height,
      worldWidth: computeWorldWidth(physW, physH, entry.worldHeight),
      worldHeight: entry.worldHeight,
      supportsPoses: false,
      supportsFrames: true,
      supportsFacing: true,
      supportsDamaged: entry.hasDamaged,
      animFps: spec.animFps,
      textureKeys: keys,
      tags: [
        "enemy",
        entry.key,
        entry.specKind,
        spec.insignia.toLowerCase(),
        ...(entry.extraTags ?? []),
      ],
      source: entry.key === "k9" ? { kind: "k9" } : { kind: "enemy", key: entry.key },
    };
  });
}

const ITEM_WORLD_HEIGHTS: Readonly<Record<string, number>> = {
  // Pickups & Loot Caches
  "item-dogtag": 28,
  "item-keg": 40,
  "item-sunflower-seed": 30,
  "item-ammocrate": 32,
  "item-ghost-trident": 44,
  "item-flannel-shirt": 38,
  "item-pickle-jar": 34,
  "item-tractor-keys": 36,
  "item-piggy-bank": 44,
  "item-bonk-squad": 44,
  "item-klid-megaphone": 44,
  "item-golden-chest": 76,
  "item-supply-munitions": 62,
  "item-supply-pilsner": 62,
  "item-supply-washer": 62,
  // Decoys & Allies
  "item-washer": 74,
  "item-toilet": 74,
  "item-shiba": 48,
  "item-cyber-tractor": 96,
  "item-ghost-jet": Math.round(132 * 1.04 * 0.92),
  // Weapons, Projectiles & Gear
  "item-bullet": 18,
  "item-shell": Math.round(22 * 1.1),
  "item-rocket": 28,
  "item-drone": 36,
  "item-moto": 54,
  "item-brick": 18,
  "item-shuriken": 22,
  "item-hex-bolt": 18,
  "item-imperial-orb": 24,
  "item-faberge-egg": 26,
  "item-luxury-rolex": 18,
  "item-luxury-pistol": 18,
  "item-luxury-iphone": 18,
  "item-shield-arc": 76,
  "item-fake-bubble": 18,
  // Battlefield Props & Landmarks
  "prop-flag-ua": 108,
  "prop-flag-enemy": 108,
  "prop-sunflower-patch": 84,
  "prop-potemkin-barricade": 92,
  "prop-maze-tree": 84,
  "prop-mech-monument": 124,
  "prop-dragon-teeth": 68,
  "prop-bunker": 116,
  "prop-checkpoint": 90,
  "prop-hay-bales": 76,
  "prop-tree": 132,
  "prop-birch-tree": 144,
  "prop-flowers": 68,
  "prop-church": 152,
  "prop-ruin": 132,
  "prop-city-ruin": 142,
  "prop-panelak": 152,
  "prop-traffic-light": 114,
  "prop-street-sign": 96,
};

type RawItemEntry = Omit<DevLabSpriteEntry, "worldWidth" | "worldHeight">;

function attachItemWorldSize(entries: RawItemEntry[]): DevLabSpriteEntry[] {
  return entries.map((e) => {
    const worldHeight = ITEM_WORLD_HEIGHTS[e.id] ?? e.height;
    return {
      ...e,
      worldHeight,
      worldWidth: computeWorldWidth(e.width, e.height, worldHeight),
    };
  });
}

function makeItemEntries(): DevLabSpriteEntry[] {
  return attachItemWorldSize([
    // Pickups & Loot Caches
    {
      id: "item-dogtag",
      name: "Ukrainian Enamel Dog Tag",
      category: "item",
      subGroup: "Pickup & Cache",
      code: "XP PICKUP",
      description: "Magnetic blue-and-gold enamel XP dog tag dropped by defeated invaders.",
      width: 44,
      height: 44,
      logicalWidth: 22,
      logicalHeight: 22,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["dogtag"],
      tags: ["item", "pickup", "xp", "dogtag", "loot"],
      source: { kind: "factory", key: "dogtag" },
    },
    {
      id: "item-keg",
      name: "Czech Golden Pilsner Keg",
      category: "item",
      subGroup: "Pickup & Cache",
      code: "HEAL + RAGE",
      description: "Frothy oak Pilsner keg restoring HP and igniting Pilsner Rage overdrive.",
      width: 56,
      height: 60,
      logicalWidth: 28,
      logicalHeight: 30,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["keg"],
      tags: ["item", "pickup", "pilsner", "keg", "heal", "beer"],
      source: { kind: "factory", key: "keg" },
    },
    {
      id: "item-sunflower-seed",
      name: "Sunflower Shield Seed",
      category: "item",
      subGroup: "Pickup & Cache",
      code: "SHIELD + XP",
      description:
        "Glowing sunflower seed that charges General Pavel's Odporový štít Resistance Shield.",
      width: 36,
      height: 36,
      logicalWidth: 18,
      logicalHeight: 18,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["sunflower_seed"],
      tags: ["item", "pickup", "sunflower", "seed", "shield"],
      source: { kind: "factory", key: "sunflower_seed" },
    },
    {
      id: "item-ammocrate",
      name: "Czech Munitions Initiative Crate",
      category: "item",
      subGroup: "Pickup & Cache",
      code: "WEAPON DROP",
      description: "Air-dropped Czech 155mm & 5.56mm munitions package feeding extra volleys.",
      width: 44,
      height: 36,
      logicalWidth: 22,
      logicalHeight: 18,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["ammocrate"],
      tags: ["item", "crate", "ammo", "munitions", "czech"],
      source: { kind: "factory", key: "ammocrate" },
    },
    {
      id: "item-ghost-trident",
      name: "Ghost of Kyiv Winged Trident",
      category: "item",
      subGroup: "Pickup & Cache",
      code: "RARE · AIRSTRIKE",
      description:
        "Glowing winged golden Ukrainian Tryzub pickup that summons the spectral Ghost of Kyiv MiG-29 supersonic sweep.",
      width: 64,
      height: 64,
      logicalWidth: 32,
      logicalHeight: 32,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["ghost_trident"],
      tags: ["item", "pickup", "ghost", "kyiv", "trident", "tryzub", "rare"],
      source: { kind: "factory", key: "ghost_trident" },
    },
    {
      id: "item-flannel-shirt",
      name: "Freshly Pressed Flannel",
      category: "item",
      subGroup: "Pickup & Cache",
      code: "PICKUP · FLANNEL",
      description:
        "Refills stealth battery, maxes Article 5 Overcharge stacks, and widens the next Washing Machine Decoy lure.",
      width: 44,
      height: 44,
      logicalWidth: 22,
      logicalHeight: 22,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["flannel_shirt"],
      tags: ["item", "pickup", "flannel", "stealth", "ambush"],
      source: { kind: "factory", key: "flannel_shirt" },
    },
    {
      id: "item-pickle-jar",
      name: "Kyiv Grandma's Pickle Jar",
      category: "item",
      subGroup: "Pickup & Cache",
      code: "PICKUP · BRINE",
      description:
        "Erases nearby hostile projectiles, stuns anti-stealth hunters, leaves a slowing brine slick, and sprouts Living Sunflowers.",
      width: 40,
      height: 44,
      logicalWidth: 20,
      logicalHeight: 22,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["pickle_jar"],
      tags: ["item", "pickup", "pickle", "brine", "defense"],
      source: { kind: "factory", key: "pickle_jar" },
    },
    {
      id: "item-tractor-keys",
      name: "Allied Tractor Keys",
      category: "item",
      subGroup: "Pickup & Cache",
      code: "PICKUP · TRACTOR",
      description:
        "Summons a Blue-and-Yellow Allied Tractor sweeping a lane to smash armor, tug bosses, and scatter salvaged dog tags.",
      width: 44,
      height: 44,
      logicalWidth: 22,
      logicalHeight: 22,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["tractor_keys"],
      tags: ["item", "pickup", "tractor", "ally", "armor"],
      source: { kind: "factory", key: "tractor_keys" },
    },
    {
      id: "item-elysee-hotline",
      name: "Elysee Hotline",
      category: "item",
      subGroup: "Pickup & Cache",
      code: "PICKUP · HOTLINE",
      description:
        "Golden tricolor rotary phone that stalls a Boss/Elite until Ambush drops the call.",
      width: 44,
      height: 44,
      logicalWidth: 22,
      logicalHeight: 22,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["elysee_hotline"],
      tags: ["item", "pickup", "elysee", "hotline", "macron", "m10"],
      source: { kind: "factory", key: "elysee_hotline" },
    },
    {
      id: "item-piggy-bank",
      name: "Golden Crowdfund Piggy Bank",
      category: "item",
      subGroup: "Pickup & Cache",
      code: "JACKPOT · M6 ELITE",
      description:
        "Ultra-rare jackpot pickup unleashing a 6s carnival barrage of bouncing Czech 155mm shells.",
      width: 48,
      height: 48,
      logicalWidth: 24,
      logicalHeight: 24,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["piggy_bank"],
      tags: ["item", "pickup", "jackpot", "piggy", "artillery", "elite"],
      source: { kind: "factory", key: "piggy_bank" },
    },
    {
      id: "item-bonk-squad",
      name: "NAFO Bonk-Squad",
      category: "item",
      subGroup: "Pickup & Cache",
      code: "JACKPOT · M3 ELITE",
      description:
        "Ultra-rare jackpot pickup deploying 5 bouncing Shiba Fellas that flatten squads and break riot shields.",
      width: 48,
      height: 48,
      logicalWidth: 24,
      logicalHeight: 24,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["bonk_squad"],
      tags: ["item", "pickup", "jackpot", "nafo", "bonk", "elite"],
      source: { kind: "factory", key: "bonk_squad" },
    },
    {
      id: "item-klid-megaphone",
      name: 'Presidential "KLID A ŘÁD!" Megaphone',
      category: "item",
      subGroup: "Pickup & Cache",
      code: "JACKPOT · M10 ELITE",
      description:
        "Ultra-rare jackpot pickup freezing squads in a rigid salute, erasing bullets, and rallying flags.",
      width: 48,
      height: 48,
      logicalWidth: 24,
      logicalHeight: 24,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["klid_megaphone"],
      tags: ["item", "pickup", "jackpot", "klid", "megaphone", "elite"],
      source: { kind: "factory", key: "klid_megaphone" },
    },
    {
      id: "item-golden-chest",
      name: "Kremlin Golden Chest (Red Button)",
      category: "item",
      subGroup: "Pickup & Cache",
      code: "TROPHY · M10 · 2F",
      description:
        "Gilded Kremlin trophy chest left behind after Vladimír's rocket escape; Frame 1 opens to reveal the batteryless Red Button.",
      width: 64,
      height: 56,
      logicalWidth: 64,
      logicalHeight: 56,
      supportsPoses: false,
      supportsFrames: true,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 2,
      textureKeys: ["golden_chest", "golden_chest_open"],
      tags: ["item", "chest", "trophy", "vladimir", "red-button", "m10"],
      source: { kind: "factory", key: "golden_chest", frame1Key: "golden_chest_open" },
    },
    {
      id: "item-supply-munitions",
      name: "Volatile Munitions & Fuel Cache",
      category: "item",
      subGroup: "Pickup & Cache",
      code: "CACHE · TNT",
      description:
        "Interactive battlefield crate paired with a red fuel drum that detonates when smashed.",
      width: 76,
      height: 68,
      logicalWidth: 38,
      logicalHeight: 34,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["supply_crate_munitions"],
      tags: ["item", "cache", "crate", "munitions", "drum", "explosive"],
      source: { kind: "terrain", key: "supply_crate_munitions" },
    },
    {
      id: "item-supply-pilsner",
      name: "Pilsner Brewer Supply Cache",
      category: "item",
      subGroup: "Pickup & Cache",
      code: "CACHE · PILSNER",
      description:
        "Wooden Czech brewer crate stacked beside an oak keg; smash to drop healing Pilsner.",
      width: 76,
      height: 68,
      logicalWidth: 38,
      logicalHeight: 34,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["supply_crate_pilsner_cache"],
      tags: ["item", "cache", "crate", "pilsner", "keg"],
      source: { kind: "terrain", key: "supply_crate_pilsner_cache" },
    },
    {
      id: "item-supply-washer",
      name: "Booby-Trapped Washer Cache",
      category: "item",
      subGroup: "Pickup & Cache",
      code: "CACHE · C4",
      description:
        "Indesit washing machine strapped with cyan-blinking C4 packs to lure nearby Mobiks.",
      width: 76,
      height: 68,
      logicalWidth: 38,
      logicalHeight: 34,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["supply_crate_washer_cache"],
      tags: ["item", "cache", "washer", "c4", "booby-trap"],
      source: { kind: "terrain", key: "supply_crate_washer_cache" },
    },

    // Decoys & Allies
    {
      id: "item-washer",
      name: "Indesit Washing Machine Decoy",
      category: "item",
      subGroup: "Decoy & Ally",
      code: "DECOY · LURE",
      description:
        "Spinning white enamel washer with cyan stealth beacon that irresistibly lures Russian troops.",
      width: 76,
      height: 84,
      logicalWidth: 38,
      logicalHeight: 42,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["washer"],
      tags: ["item", "decoy", "washer", "indesit", "trap"],
      source: { kind: "factory", key: "washer" },
    },
    {
      id: "item-toilet",
      name: "Golden Oligarch Toilet Decoy",
      category: "item",
      subGroup: "Decoy & Ally",
      code: "DECOY · LUXURY",
      description:
        "24-karat porcelain throne upgrade that distracts invaders and named officers on sight.",
      width: 76,
      height: 84,
      logicalWidth: 38,
      logicalHeight: 42,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["toilet"],
      tags: ["item", "decoy", "toilet", "gold", "luxury"],
      source: { kind: "factory", key: "toilet" },
    },
    {
      id: "item-shiba",
      name: "NAFO Shiba Fella Companion",
      category: "item",
      subGroup: "Decoy & Ally",
      code: "ALLY · BONK",
      description:
        "Tactical sunglasses Shiba Fella wearing a Ukrainian patch vest and chucking bricks at invaders.",
      width: 64,
      height: 68,
      logicalWidth: 32,
      logicalHeight: 34,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["shiba"],
      tags: ["item", "ally", "companion", "nafo", "shiba", "fella"],
      source: { kind: "factory", key: "shiba" },
    },
    {
      id: "item-cyber-tractor",
      name: "Allied Ukrainian Cyber-Tractor",
      category: "item",
      subGroup: "Decoy & Ally",
      code: "ALLY · TOW",
      description:
        "Armored blue-and-yellow Cyber-Tractor firing electromagnetic tow hooks to slow Empress Catherine.",
      width: 144,
      height: 108,
      logicalWidth: 72,
      logicalHeight: 54,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["cyber_tractor"],
      tags: ["item", "ally", "tractor", "cyber", "m8"],
      source: { kind: "factory", key: "cyber_tractor" },
    },
    {
      id: "item-ghost-jet",
      name: "Ghost of Kyiv (Spectral MiG-29)",
      category: "item",
      subGroup: "Decoy & Ally",
      code: "ALLY · SUPERSONIC",
      description:
        "Translucent blue-and-gold Ukrainian MiG-29 Fulcrum sweeping across the map to obliterate invading formations.",
      width: 160,
      height: 132,
      logicalWidth: 80,
      logicalHeight: 66,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["ghost_jet"],
      tags: ["item", "ally", "ghost", "kyiv", "mig29", "jet", "airstrike"],
      source: { kind: "factory", key: "ghost_jet" },
    },

    // Weapons, Projectiles & Gear
    {
      id: "item-bullet",
      name: "5.56mm Tracer Bullet",
      category: "item",
      subGroup: "Weapon & Munition",
      code: "PROJ · BREN",
      description: "High-velocity white-hot tracer round fired from General Pavel's CZ BREN 2.",
      width: 36,
      height: 16,
      logicalWidth: 18,
      logicalHeight: 8,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["bullet"],
      tags: ["item", "projectile", "bullet", "tracer", "bren"],
      source: { kind: "factory", key: "bullet" },
    },
    {
      id: "item-shell",
      name: "155mm Dana Howitzer Shell",
      category: "item",
      subGroup: "Weapon & Munition",
      code: "PROJ · 155MM",
      description:
        "Olive-drab Czech 155mm artillery shell with brass driving band and copper fuse.",
      width: 44,
      height: 22,
      logicalWidth: 22,
      logicalHeight: 11,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["shell"],
      tags: ["item", "projectile", "shell", "155mm", "artillery"],
      source: { kind: "factory", key: "shell" },
    },
    {
      id: "item-rocket",
      name: "RM-70 Vampire Rocket",
      category: "item",
      subGroup: "Weapon & Munition",
      code: "PROJ · MLRS",
      description: "Stabilized 122mm Grad/RM-70 salvo rocket trailing a blazing exhaust plume.",
      width: 52,
      height: 22,
      logicalWidth: 26,
      logicalHeight: 11,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["rocket"],
      tags: ["item", "projectile", "rocket", "rm70", "mlrs"],
      source: { kind: "factory", key: "rocket" },
    },
    {
      id: "item-drone",
      name: "FPV Quadcopter Hunter Drone",
      category: "item",
      subGroup: "Weapon & Munition",
      code: "PROJ · FPV",
      description: "Carbon X-frame drone carrying a strapped copper RPG-7 PG-7V warhead.",
      width: 52,
      height: 52,
      logicalWidth: 26,
      logicalHeight: 26,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["drone"],
      tags: ["item", "projectile", "drone", "fpv", "quadcopter"],
      source: { kind: "factory", key: "drone" },
    },
    {
      id: "item-moto",
      name: "BMW R1250 GS Flannel Charge",
      category: "item",
      subGroup: "Weapon & Munition",
      code: "PROJ · MOTO",
      description:
        "Red-flannel rally motorcycle sweeping across the battlefield on impact charges.",
      width: 76,
      height: 56,
      logicalWidth: 38,
      logicalHeight: 28,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["moto"],
      tags: ["item", "projectile", "motorcycle", "bmw", "moto"],
      source: { kind: "factory", key: "moto" },
    },
    {
      id: "item-brick",
      name: "NAFO Shiba Red Brick",
      category: "item",
      subGroup: "Weapon & Munition",
      code: "PROJ · BONK",
      description: "Solid masonry brick hurled by the NAFO Shiba Fella at close-range Mobiks.",
      width: 18,
      height: 12,
      logicalWidth: 18,
      logicalHeight: 12,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["brick"],
      tags: ["item", "projectile", "brick", "nafo", "shiba"],
      source: { kind: "factory", key: "brick" },
    },
    {
      id: "item-shuriken",
      name: "Shinobi Crimson Shuriken",
      category: "item",
      subGroup: "Weapon & Munition",
      code: "HOSTILE PROJ",
      description: "Stealth-piercing four-point steel throwing star spun by North Korean Ninjas.",
      width: 28,
      height: 28,
      logicalWidth: 14,
      logicalHeight: 14,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["shuriken"],
      tags: ["item", "projectile", "shuriken", "ninja", "hostile"],
      source: { kind: "factory", key: "shuriken" },
    },
    {
      id: "item-hex-bolt",
      name: "Baba Yaga Pestle Hex Bolt",
      category: "item",
      subGroup: "Weapon & Munition",
      code: "BOSS PROJ · M7",
      description: "Emerald rune-skull comet fired in rotating witch spreads by Stage 1 Baba Yaga.",
      width: 36,
      height: 20,
      logicalWidth: 18,
      logicalHeight: 10,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["hex_bolt"],
      tags: ["item", "projectile", "hex", "babayaga", "m7"],
      source: { kind: "factory", key: "hex_bolt" },
    },
    {
      id: "item-imperial-orb",
      name: "Imperial Bullet-Hell Orb",
      category: "item",
      subGroup: "Weapon & Munition",
      code: "BOSS PROJ · M8",
      description:
        "Gilded bullet-hell sphere launched during Catherine's Royal Fan & Autocracy patterns.",
      width: 28,
      height: 28,
      logicalWidth: 14,
      logicalHeight: 14,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["imperial_orb"],
      tags: ["item", "projectile", "orb", "catherine", "m8"],
      source: { kind: "factory", key: "imperial_orb" },
    },
    {
      id: "item-faberge-egg",
      name: "Fabergé Cluster Bomb Egg",
      category: "item",
      subGroup: "Weapon & Munition",
      code: "BOSS PROJ · M8",
      description:
        "Jeweled red-and-gold imperial Fabergé egg that detonates into golden radial shrapnel.",
      width: 36,
      height: 42,
      logicalWidth: 18,
      logicalHeight: 21,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["faberge_egg"],
      tags: ["item", "projectile", "faberge", "egg", "catherine", "m8"],
      source: { kind: "factory", key: "faberge_egg" },
    },
    {
      id: "item-luxury-rolex",
      name: "Zlatá Panika Emerald Rolex",
      category: "item",
      subGroup: "Weapon & Munition",
      code: "BOSS PROJ · M9",
      description: "Golden luxury timepiece hurled during Kadyrov's Phase 3 Zlatá panika barrage.",
      width: 32,
      height: 32,
      logicalWidth: 16,
      logicalHeight: 16,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["luxury_rolex"],
      tags: ["item", "projectile", "rolex", "kadyrov", "m9", "luxury"],
      source: { kind: "factory", key: "luxury_rolex" },
    },
    {
      id: "item-luxury-pistol",
      name: "Zlatá Panika Golden Pistol",
      category: "item",
      subGroup: "Weapon & Munition",
      code: "BOSS PROJ · M9",
      description:
        "Engraved 24k sidearm tossed as high-speed oligarch bribe shrapnel in Mission 9.",
      width: 32,
      height: 32,
      logicalWidth: 16,
      logicalHeight: 16,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["luxury_pistol"],
      tags: ["item", "projectile", "pistol", "gold", "kadyrov", "m9"],
      source: { kind: "factory", key: "luxury_pistol" },
    },
    {
      id: "item-luxury-iphone",
      name: "Zlatá Panika Gold iPhone",
      category: "item",
      subGroup: "Weapon & Munition",
      code: "BOSS PROJ · M9",
      description:
        "Titanium-gold smartphone spinning across the suburban cul-de-sac during Zlatá panika.",
      width: 32,
      height: 32,
      logicalWidth: 16,
      logicalHeight: 16,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["luxury_iphone"],
      tags: ["item", "projectile", "iphone", "kadyrov", "m9", "luxury"],
      source: { kind: "factory", key: "luxury_iphone" },
    },
    {
      id: "item-shield-arc",
      name: "OMON Directional Guard Arc",
      category: "item",
      subGroup: "Weapon & Munition",
      code: "GUARD · ARC",
      description:
        "Amber pixel shield arc indicating OMON Riot Troopers' frontal armor deflection cone.",
      width: 64,
      height: 64,
      logicalWidth: 32,
      logicalHeight: 32,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["shield"],
      tags: ["item", "shield", "guard", "omon", "arc"],
      source: { kind: "factory", key: "shield" },
    },
    {
      id: "item-fake-bubble",
      name: "Propaganda 'FAKE' Bubble",
      category: "item",
      subGroup: "Weapon & Munition",
      code: "BOSS PROJ · M10",
      description:
        "Bouncing disinformation soap bubble fired by Vladimír during the Golden Marble Hall final encounter.",
      width: 44,
      height: 44,
      logicalWidth: 44,
      logicalHeight: 44,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["fake_bubble"],
      tags: ["item", "projectile", "fake", "bubble", "vladimir", "m10"],
      source: { kind: "factory", key: "fake_bubble" },
    },

    // Battlefield Props & Landmarks
    {
      id: "prop-flag-ua",
      name: "Ukrainian Liberated Rally Flag",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "OBJECTIVE · 2F",
      description:
        "Fortified sandbag redoubt with Tryzub finial and animated two-frame blue-and-yellow banner.",
      width: 96,
      height: 132,
      logicalWidth: 48,
      logicalHeight: 66,
      supportsPoses: false,
      supportsFrames: true,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 5,
      textureKeys: ["flag_ua_0", "flag_ua_1"],
      tags: ["item", "prop", "flag", "ukraine", "objective", "rally"],
      source: { kind: "terrain", key: "flag_ua_0", frame1Key: "flag_ua_1" },
    },
    {
      id: "prop-flag-enemy",
      name: "Occupied Sector Rally Flag",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "OBJECTIVE · 2F",
      description: "Enemy-held concrete flagpole with crimson spear finial waiting to be captured.",
      width: 96,
      height: 132,
      logicalWidth: 48,
      logicalHeight: 66,
      supportsPoses: false,
      supportsFrames: true,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 5,
      textureKeys: ["flag_enemy_0", "flag_enemy_1"],
      tags: ["item", "prop", "flag", "enemy", "objective", "rally"],
      source: { kind: "terrain", key: "flag_enemy_0", frame1Key: "flag_enemy_1" },
    },
  ]);
}

function makeAdditionalProps(): DevLabSpriteEntry[] {
  return attachItemWorldSize([
    {
      id: "prop-sunflower-patch",
      name: "Golden Sunflower Camo Patch",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "BIOME · CAMO",
      description:
        "Blooming sunflower cluster granting cover camouflage and spawning Resistance Seeds.",
      width: 124,
      height: 96,
      logicalWidth: 62,
      logicalHeight: 48,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["sunflower_patch"],
      tags: ["item", "prop", "sunflower", "camo", "flora"],
      source: { kind: "terrain", key: "sunflower_patch" },
    },
    {
      id: "prop-potemkin-barricade",
      name: "Potemkin Palace Facade",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "DESTRUCTIBLE · M8",
      description:
        "Painted turquoise-and-gold Winter Palace plywood prop with a damaged cracked-frame state.",
      width: 112,
      height: 104,
      logicalWidth: 56,
      logicalHeight: 52,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: true,
      animFps: 0,
      textureKeys: ["potemkin_barricade", "potemkin_barricade_dmg"],
      tags: ["item", "prop", "potemkin", "barricade", "m8", "damaged"],
      source: {
        kind: "factory",
        key: "potemkin_barricade",
        damagedKey: "potemkin_barricade_dmg",
      },
    },
    {
      id: "prop-maze-tree",
      name: "Haunted Living Maze Tree",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "DESTRUCTIBLE · M7",
      description:
        "Z-carved birch barricade conjured by Baba Yaga; toggle Damaged (<50% HP) to inspect axe gashes.",
      width: 108,
      height: 136,
      logicalWidth: 54,
      logicalHeight: 68,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: true,
      animFps: 0,
      textureKeys: ["maze_tree", "maze_tree_dmg"],
      tags: ["item", "prop", "tree", "maze", "babayaga", "m7", "damaged"],
      source: { kind: "factory", key: "maze_tree", damagedKey: "maze_tree_dmg" },
    },
    {
      id: "prop-mech-monument",
      name: "Mechanical Imperial Monument",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "OBSTACLE · M8",
      description:
        "Robotic bronze obelisk with glowing crimson eyes dropped during Catherine Phase 3.",
      width: 104,
      height: 136,
      logicalWidth: 52,
      logicalHeight: 68,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["mech_monument"],
      tags: ["item", "prop", "monument", "catherine", "m8"],
      source: { kind: "factory", key: "mech_monument" },
    },
    {
      id: "prop-dragon-teeth",
      name: "Concrete Dragon's Teeth",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "FORTIFICATION",
      description: "Twin anti-tank concrete pyramids with rusted rebar lifting loops.",
      width: 112,
      height: 88,
      logicalWidth: 56,
      logicalHeight: 44,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: true,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["dragon_teeth"],
      tags: ["item", "prop", "dragon", "teeth", "fortification"],
      source: { kind: "factory", key: "dragon_teeth" },
    },
    {
      id: "prop-bunker",
      name: "Artillery Dugout Bunker",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "FORTIFICATION",
      description:
        "Timber-and-sandbag trench bunker featuring periscope glint and camo mound roof.",
      width: 148,
      height: 118,
      logicalWidth: 74,
      logicalHeight: 59,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["bunker"],
      tags: ["item", "prop", "bunker", "sandbag", "trench"],
      source: { kind: "terrain", key: "bunker" },
    },
    {
      id: "prop-checkpoint",
      name: "Roadblock Checkpoint",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "FORTIFICATION",
      description: "Stacked rubber tires, striped gate bar, Czech hedgehog, and mine warning sign.",
      width: 128,
      height: 96,
      logicalWidth: 64,
      logicalHeight: 48,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["checkpoint"],
      tags: ["item", "prop", "checkpoint", "hedgehog", "tires"],
      source: { kind: "terrain", key: "checkpoint" },
    },
    {
      id: "prop-hay-bales",
      name: "Steppe Rolled Hay Bales",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "STEPPE COVER",
      description:
        "Trio of golden cylindrical hay bales scattered across Ukrainian farmland sectors.",
      width: 116,
      height: 88,
      logicalWidth: 58,
      logicalHeight: 44,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["hay_bales"],
      tags: ["item", "prop", "hay", "farm", "cover"],
      source: { kind: "terrain", key: "hay_bales" },
    },
    {
      id: "prop-tree",
      name: "Steppe Pine Tree",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "FLORA",
      description: "Layered olive-canopy steppe evergreen providing ambient terrain depth.",
      width: 120,
      height: 148,
      logicalWidth: 60,
      logicalHeight: 74,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["tree"],
      tags: ["item", "prop", "tree", "pine", "flora"],
      source: { kind: "factory", key: "tree" },
    },
    {
      id: "prop-birch-tree",
      name: "Russian Birch Tree",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "FLORA · M7",
      description:
        "Pale-barked birch tree with Amanita mushrooms populating Baba Yaga's Haunted Hollow.",
      width: 112,
      height: 148,
      logicalWidth: 56,
      logicalHeight: 74,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["birch_tree"],
      tags: ["item", "prop", "birch", "tree", "m7"],
      source: { kind: "factory", key: "birch_tree" },
    },
    {
      id: "prop-flowers",
      name: "Steppe Wildflower Meadow",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "FLORA",
      description: "Cornflower blue, sunflower gold, and poppy red wildflower tufts.",
      width: 96,
      height: 76,
      logicalWidth: 48,
      logicalHeight: 38,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["flowers"],
      tags: ["item", "prop", "flowers", "meadow"],
      source: { kind: "factory", key: "flowers" },
    },
    {
      id: "prop-church",
      name: "Golden-Domed Village Church",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "LANDMARK",
      description:
        "Whitewashed plaster Ukrainian church topped with cobalt roof trim and golden onion dome.",
      width: 148,
      height: 168,
      logicalWidth: 74,
      logicalHeight: 84,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["church"],
      tags: ["item", "prop", "church", "dome", "landmark"],
      source: { kind: "factory", key: "church" },
    },
    {
      id: "prop-ruin",
      name: "Brick Farmstead Ruin",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "RUIN",
      description: "Shelled red-brick rural farmstead wall with charred timber rafters.",
      width: 136,
      height: 136,
      logicalWidth: 68,
      logicalHeight: 68,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["ruin"],
      tags: ["item", "prop", "ruin", "brick", "farmstead"],
      source: { kind: "factory", key: "ruin" },
    },
    {
      id: "prop-city-ruin",
      name: "Imperial Petrograd Ruin",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "RUIN · M8",
      description:
        "Shattered neoclassical palace portico with broken columns from Mission 8 Petrograd.",
      width: 148,
      height: 148,
      logicalWidth: 74,
      logicalHeight: 74,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["city_ruin"],
      tags: ["item", "prop", "city", "ruin", "petrograd", "m8"],
      source: { kind: "factory", key: "city_ruin" },
    },
    {
      id: "prop-panelak",
      name: "Suburban Concrete Panelák",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "SUBURB · M9",
      description:
        "Prefabricated Soviet apartment block with cracked windows framing Mission 9's TikTok Suburb.",
      width: 160,
      height: 156,
      logicalWidth: 80,
      logicalHeight: 78,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["panelak"],
      tags: ["item", "prop", "panelak", "building", "suburb", "m9"],
      source: { kind: "factory", key: "panelak" },
    },
    {
      id: "prop-traffic-light",
      name: "Suburban Traffic Light",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "NEMESIS · M9",
      description:
        "Decorative red-yellow-green intersection signal — General Kadyrov's sworn arch-nemesis.",
      width: 68,
      height: 124,
      logicalWidth: 34,
      logicalHeight: 62,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["traffic_light"],
      tags: ["item", "prop", "traffic", "light", "semafor", "kadyrov", "m9"],
      source: { kind: "factory", key: "traffic_light" },
    },
    {
      id: "prop-street-sign",
      name: "Suburban Street Sign",
      category: "item",
      subGroup: "Battlefield Prop",
      code: "SUBURB · M9",
      description:
        "Harmless blue pedestrian crossing post frequently caught in TikTok Prapor crossfire.",
      width: 76,
      height: 112,
      logicalWidth: 38,
      logicalHeight: 56,
      supportsPoses: false,
      supportsFrames: false,
      supportsFacing: false,
      supportsDamaged: false,
      animFps: 0,
      textureKeys: ["street_sign"],
      tags: ["item", "prop", "street", "sign", "suburb", "m9"],
      source: { kind: "factory", key: "street_sign" },
    },
  ]);
}

export const DEVLAB_SPRITES: readonly DevLabSpriteEntry[] = [
  ...makeHeroEntries(),
  ...makeEnemyEntries(),
  ...makeItemEntries(),
  ...makeAdditionalProps(),
];

export const DEVLAB_MAX_WORLD_HEIGHT = Math.max(...DEVLAB_SPRITES.map((e) => e.worldHeight));

export interface DevLabCounts {
  all: number;
  hero: number;
  enemy: number;
  item: number;
}

export function getDevLabCounts(
  entries: readonly DevLabSpriteEntry[] = DEVLAB_SPRITES,
): DevLabCounts {
  let hero = 0;
  let enemy = 0;
  let item = 0;
  for (const e of entries) {
    if (e.category === "hero") hero++;
    else if (e.category === "enemy") enemy++;
    else item++;
  }
  return {
    all: entries.length,
    hero,
    enemy,
    item,
  };
}

export function getWorldScaleRatio(entry: Pick<DevLabSpriteEntry, "worldHeight">): number {
  return entry.worldHeight / HERO_REF_WORLD_HEIGHT;
}

export function formatHeroScaleRatio(entry: Pick<DevLabSpriteEntry, "worldHeight">): string {
  return `${getWorldScaleRatio(entry).toFixed(2)}×`;
}

export function getSizeTier(entry: Pick<DevLabSpriteEntry, "worldHeight">): DevLabSizeTier {
  if (entry.worldHeight < 24) return "MICRO";
  if (entry.worldHeight < 56) return "SMALL";
  if (entry.worldHeight <= 112) return "STANDARD";
  if (entry.worldHeight <= 200) return "LARGE";
  return "COLOSSAL";
}

export interface TrueScaleGridSize {
  width: number;
  height: number;
  pxPerWorldPx: number;
  heroTickPx: number;
  isMicro: boolean;
}

/**
 * Computes a uniform proportional thumbnail size so every card in the grid
 * accurately reflects its real in-game size relative to the tallest game object.
 */
export function computeTrueScaleGridSize(
  entry: Pick<DevLabSpriteEntry, "worldWidth" | "worldHeight">,
  maxBoxW: number,
  maxBoxH: number,
  maxWorldHeight = DEVLAB_MAX_WORLD_HEIGHT,
): TrueScaleGridSize {
  const baseRatio = maxBoxH / Math.max(1, maxWorldHeight);
  let width = Math.max(2, Math.round(entry.worldWidth * baseRatio));
  let height = Math.max(2, Math.round(entry.worldHeight * baseRatio));
  let pxPerWorldPx = baseRatio;

  if (width > maxBoxW) {
    const shrink = maxBoxW / width;
    width = Math.max(2, Math.round(width * shrink));
    height = Math.max(2, Math.round(height * shrink));
    pxPerWorldPx *= shrink;
  }

  return {
    width,
    height,
    pxPerWorldPx,
    heroTickPx: Math.round(HERO_REF_WORLD_HEIGHT * baseRatio),
    isMicro: Math.max(width, height) < 16,
  };
}

export type InspectorScaleMode = "scale-fit" | "real-1x" | "real-2x" | "raw-tex";

export interface InspectorLineupLayout {
  entryW: number;
  entryH: number;
  refW: number;
  refH: number;
  pxPerWorldPx: number;
  showReference: boolean;
  isMicro: boolean;
  isOverflowing: boolean;
}

/**
 * Computes the side-by-side Inspector display dimensions for a sprite and its
 * ground-aligned reference character (General Pavel, or Mobik when inspecting Pavel)
 * under shared world-pixel scaling.
 */
export function computeInspectorLineupLayout(
  entry: Pick<DevLabSpriteEntry, "width" | "height" | "worldWidth" | "worldHeight">,
  refEntry: Pick<DevLabSpriteEntry, "worldWidth" | "worldHeight"> | null,
  stageW: number,
  stageH: number,
  mode: InspectorScaleMode,
  compareWithRef: boolean,
): InspectorLineupLayout {
  if (mode === "raw-tex") {
    const isOverflowing = entry.width > stageW || entry.height > stageH;
    return {
      entryW: entry.width,
      entryH: entry.height,
      refW: 0,
      refH: 0,
      pxPerWorldPx: entry.height / Math.max(1, entry.worldHeight),
      showReference: false,
      isMicro: Math.max(entry.width, entry.height) < 20,
      isOverflowing,
    };
  }

  const useRef = compareWithRef && refEntry !== null;
  const gapPx = useRef ? 18 : 0;

  let pxPerWorldPx: number;
  if (mode === "real-1x") {
    pxPerWorldPx = 1;
  } else if (mode === "real-2x") {
    pxPerWorldPx = 2;
  } else {
    const combinedWorldW = entry.worldWidth + (useRef ? refEntry.worldWidth : 0);
    const maxWorldH = Math.max(entry.worldHeight, useRef ? refEntry.worldHeight : 0);
    const fitW = (stageW - gapPx) / Math.max(1, combinedWorldW);
    const fitH = stageH / Math.max(1, maxWorldH);
    // Cap auto-fit magnification so micro objects stay truthfully tiny next to Pavel
    pxPerWorldPx = Math.min(2.0, fitW, fitH);
  }

  const entryW = Math.max(3, Math.round(entry.worldWidth * pxPerWorldPx));
  const entryH = Math.max(3, Math.round(entry.worldHeight * pxPerWorldPx));
  const refW = useRef ? Math.max(3, Math.round(refEntry.worldWidth * pxPerWorldPx)) : 0;
  const refH = useRef ? Math.max(3, Math.round(refEntry.worldHeight * pxPerWorldPx)) : 0;

  const totalW = entryW + (useRef ? refW + gapPx : 0);
  const maxH = Math.max(entryH, refH);

  return {
    entryW,
    entryH,
    refW,
    refH,
    pxPerWorldPx,
    showReference: useRef,
    isMicro: Math.max(entryW, entryH) < 18,
    isOverflowing: totalW > stageW || maxH > stageH,
  };
}

export function filterDevLabEntries(
  options: DevLabFilterOptions,
  entries: readonly DevLabSpriteEntry[] = DEVLAB_SPRITES,
): DevLabSpriteEntry[] {
  const q = options.query.trim().toLowerCase();
  const matched = entries.filter((entry) => {
    if (options.category !== "all" && entry.category !== options.category) return false;
    if (options.onlyAnimated && !entry.supportsFrames && !entry.supportsPoses) return false;
    if (options.onlyDamaged && !entry.supportsDamaged) return false;
    if (!q) return true;
    if (entry.name.toLowerCase().includes(q)) return true;
    if (entry.code.toLowerCase().includes(q)) return true;
    if (entry.subGroup.toLowerCase().includes(q)) return true;
    if (entry.description.toLowerCase().includes(q)) return true;
    if (getSizeTier(entry).toLowerCase().includes(q)) return true;
    if (entry.textureKeys.some((k) => k.toLowerCase().includes(q))) return true;
    return entry.tags.some((t) => t.toLowerCase().includes(q));
  });

  if (options.sort === "size-desc") {
    return [...matched].sort(
      (a, b) => b.worldHeight - a.worldHeight || b.worldWidth - a.worldWidth,
    );
  }
  if (options.sort === "size-asc") {
    return [...matched].sort(
      (a, b) => a.worldHeight - b.worldHeight || a.worldWidth - b.worldWidth,
    );
  }
  return matched;
}

export function resolveActiveTextureKey(
  entry: DevLabSpriteEntry,
  renderOpts: DevLabRenderOptions,
): string {
  switch (entry.source.kind) {
    case "hero-body":
      return `${entry.source.isLoud ? "pavel-loud" : "pavel-stealth"}_${renderOpts.heroPose}`;
    case "hero-attachment":
      return renderOpts.frame === 1 && entry.source.frame1Key
        ? entry.source.frame1Key
        : entry.source.key;
    case "hero-parachute":
      return "pavel-parachute";
    case "enemy": {
      const dmg = renderOpts.damaged && entry.supportsDamaged ? "_dmg" : "";
      return `${entry.source.key}${dmg}_${renderOpts.facing}_${renderOpts.frame}`;
    }
    case "k9":
      return `k9_${renderOpts.facing}_${renderOpts.frame}`;
    case "factory":
      return renderOpts.damaged && entry.source.damagedKey
        ? entry.source.damagedKey
        : renderOpts.frame === 1 && entry.source.frame1Key
          ? entry.source.frame1Key
          : entry.source.key;
    case "terrain":
      return renderOpts.frame === 1 && entry.source.frame1Key
        ? entry.source.frame1Key
        : entry.source.key;
  }
}
