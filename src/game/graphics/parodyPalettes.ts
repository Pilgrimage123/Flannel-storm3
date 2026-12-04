import type { Kind } from "../types";

export interface EnemyVisualSpec {
  kind: Kind;
  codeName: string;
  parodyTitle: string;
  uniformSummary: string;
  primaryColor: string;
  accentColor: string;
  insignia: string;
  /** Natural horizontal facing of the original base artwork: 1 = right, -1 = left */
  naturalFacing: 1 | -1;
  animFps: number;
  shadowWidth: number;
  shadowHeight: number;
  shadowOffsetY: number;
  showHealthBar: boolean;
  exhaustPuffs: boolean;
  /** Exhaust emission offset when facing RIGHT (flipped by e.face at runtime) */
  exhaustOffsetX: number;
  exhaustOffsetY: number;
  hasDamageState: boolean;
  /** Optional static preview image for the Arsenal roster UI */
  previewSprite?: string;
}

export const ENEMY_VISUAL_SPECS: Record<Kind, EnemyVisualSpec> = {
  conscript: {
    kind: "conscript",
    codeName: "Mobik Conscript",
    parodyTitle: "Newly Mobilized 'Mobik' in Ratty EMR & Tracksuit",
    uniformSummary:
      "Crooked rusty SSh-68 steel pot helmet with head bandage, torn EMR Digital Flora jacket over blue-white striped Telnyashka, three-stripe navy tracksuit pants, St. George ribbon, white Z armband, Blue Isolenta-taped AK, and stolen toilet brush.",
    primaryColor: "#3d5234",
    accentColor: "#ff7700",
    insignia: "Z",
    naturalFacing: 1,
    animFps: 7,
    shadowWidth: 34,
    shadowHeight: 12,
    shadowOffsetY: 0.39,
    showHealthBar: false,
    exhaustPuffs: false,
    exhaustOffsetX: 0,
    exhaustOffsetY: 0,
    hasDamageState: false,
    previewSprite: "/sprites/conscript.png",
  },
  tiktok: {
    kind: "tiktok",
    codeName: "TikTok Battalion Influencer",
    parodyTitle: "Kadyrovite 'Akhmat' TikTok Streamer",
    uniformSummary:
      "Black tacticool vest over designer camo, red-bottom Prada combat boots, bushy chin beard, dark clout sunglasses, solid gold AK-74 fired blindly sideways while staring into a glowing LED ring-light selfie stick streaming LIVE.",
    primaryColor: "#1f2421",
    accentColor: "#ff0055",
    insignia: "LIVE",
    naturalFacing: -1,
    animFps: 8,
    shadowWidth: 36,
    shadowHeight: 12,
    shadowOffsetY: 0.4,
    showHealthBar: false,
    exhaustPuffs: false,
    exhaustOffsetX: 0,
    exhaustOffsetY: 0,
    hasDamageState: false,
    previewSprite: "/sprites/tiktok.png",
  },
  scooter: {
    kind: "scooter",
    codeName: "Storm-Scooter Assault Rider",
    parodyTitle: "Mobik on Electric Kick-Scooter with Taped RPG-7",
    uniformSummary:
      "Tracksuit-clad Mobik in SSh-68 helmet balancing on a civilian electric kick-scooter with glowing cyan deck LEDs, stolen supermarket basket on the stem, and a loaded RPG-7 warhead taped to the handlebars with Blue Isolenta.",
    primaryColor: "#2b384e",
    accentColor: "#00d4ff",
    insignia: "Z-SCOOT",
    naturalFacing: 1,
    animFps: 14,
    shadowWidth: 44,
    shadowHeight: 14,
    shadowOffsetY: 0.41,
    showHealthBar: false,
    exhaustPuffs: false,
    exhaustOffsetX: 0,
    exhaustOffsetY: 0,
    hasDamageState: false,
    previewSprite: "/sprites/scooter.png",
  },
  cart: {
    kind: "cart",
    codeName: "Desertcross Assault Golf Cart",
    parodyTitle: "Chinese Desertcross-1000-3 Buggy with Cope Cage & Stolen Toilet",
    uniformSummary:
      "Unarmored tan utility golf cart with welded rebar cope-cage roof, sloppy white Z on the hood, stolen porcelain toilet roped to the bed, driven by two panicked Mobiks. Below 50% HP, the cope cage buckles and the engine catches fire.",
    primaryColor: "#b59b63",
    accentColor: "#ffffff",
    insignia: "Z",
    naturalFacing: 1,
    animFps: 12,
    shadowWidth: 66,
    shadowHeight: 22,
    shadowOffsetY: 0.37,
    showHealthBar: true,
    exhaustPuffs: true,
    exhaustOffsetX: -28,
    exhaustOffsetY: 12,
    hasDamageState: true,
    previewSprite: "/sprites/cart.png",
  },
  bukhanka: {
    kind: "bukhanka",
    codeName: "UAZ-452 'Tactical Loaf' Van",
    parodyTitle: "Birch-Log Armored Soviet Bukhanka Van with Roof Carpet & Cope Cage",
    uniformSummary:
      "1965 Soviet UAZ-452 loaf van clad in raw birch & pine tree trunks strapped to the bumper and doors, rebar cope cage, stolen grandma's Persian wall carpet rolled on the roof, and 'БУХАНКА Z' stencil. Spills panicked Mobiks when blown up!",
    primaryColor: "#4f6239",
    accentColor: "#d97706",
    insignia: "БУХАНКА Z",
    naturalFacing: 1,
    animFps: 10,
    shadowWidth: 74,
    shadowHeight: 24,
    shadowOffsetY: 0.38,
    showHealthBar: true,
    exhaustPuffs: true,
    exhaustOffsetX: -32,
    exhaustOffsetY: 16,
    hasDamageState: true,
    previewSprite: "/sprites/bukhanka.png",
  },
  mtlb: {
    kind: "mtlb",
    codeName: "MT-LB 2M-3 'Franken-Tank'",
    parodyTitle: "Tracked MT-LB Tractor with Welded 1950s Naval Ship Turret",
    uniformSummary:
      "Low-profile olive MT-LB artillery tractor topped with a towering, top-heavy grey 2M-3 twin-25mm naval ship anti-aircraft turret, rubber conveyor-belt skirts, and white Z + anchor stencil. Fires twin naval autocannon bursts!",
    primaryColor: "#4b5842",
    accentColor: "#94a3b8",
    insignia: "ВМФ Z",
    naturalFacing: 1,
    animFps: 10,
    shadowWidth: 80,
    shadowHeight: 26,
    shadowOffsetY: 0.39,
    showHealthBar: true,
    exhaustPuffs: true,
    exhaustOffsetX: -22,
    exhaustOffsetY: 4,
    hasDamageState: true,
    previewSprite: "/sprites/mtlb.png",
  },
  turtle: {
    kind: "turtle",
    codeName: "Tsar-Mangal Barn Tank",
    parodyTitle: "Blyatmobile T-62 Entombed in Corrugated Rusty Barn Metal",
    uniformSummary:
      "T-62 chassis buried under corrugated galvanized barn sheets, chicken-wire anti-drone front grill, smoking brick stove chimney, tin-can EW antennas, and stolen blue outhouse door. Below 50% HP, shed plates tear open in flames.",
    primaryColor: "#6e553e",
    accentColor: "#d9534f",
    insignia: "Z",
    naturalFacing: -1,
    animFps: 10,
    shadowWidth: 80,
    shadowHeight: 26,
    shadowOffsetY: 0.38,
    showHealthBar: true,
    exhaustPuffs: true,
    exhaustOffsetX: -16,
    exhaustOffsetY: -34,
    hasDamageState: true,
    previewSprite: "/sprites/turtle.png",
  },
  riot: {
    kind: "riot",
    codeName: "Storm-Z OMON Shield Trooper",
    parodyTitle: "Rosgvardiya OMON in Altyn Helmet with Stolen Road-Sign Shield",
    uniformSummary:
      "Padded olive-gray Gorka suit, spherical Altyn titanium helmet with slit visor, and dented aluminum riot shield patched with a stolen yellow/red danger road sign and ОМОН Z stencil. Below 50% HP, the shield cracks and smokes.",
    primaryColor: "#465342",
    accentColor: "#ffd60a",
    insignia: "ОМОН Z",
    naturalFacing: -1,
    animFps: 6,
    shadowWidth: 38,
    shadowHeight: 14,
    shadowOffsetY: 0.42,
    showHealthBar: true,
    exhaustPuffs: false,
    exhaustOffsetX: 0,
    exhaustOffsetY: 0,
    hasDamageState: true,
    previewSprite: "/sprites/riot.png",
  },
  kamikaze: {
    kind: "kamikaze",
    codeName: "Geran-2 Moped Drone",
    parodyTitle: "Flying Lawnmower Drone with Blue-Isolenta Taped RPG Warhead",
    uniformSummary:
      "Quad-rotor suicide drone with spinning rotor blur discs, white Z stencil, sputtering 2-stroke moped motor, and an explosive warhead strapped underneath with bright Blue Isolenta tape.",
    primaryColor: "#262a2e",
    accentColor: "#1e90ff",
    insignia: "ГЕРАНЬ-2",
    naturalFacing: 1,
    animFps: 18,
    shadowWidth: 32,
    shadowHeight: 11,
    shadowOffsetY: 0.56,
    showHealthBar: false,
    exhaustPuffs: false,
    exhaustOffsetX: 0,
    exhaustOffsetY: 0,
    hasDamageState: false,
    previewSprite: "/sprites/kamikaze.png",
  },
  dog: {
    kind: "dog",
    codeName: "Conscript K9 Recon Hound",
    parodyTitle: "Big-Headed Snarling Shepherd in Tilted SSh-68 Pot Helmet & Tin Radar",
    uniformSummary:
      "Wild-eyed caricature German Shepherd with oversized snarling head, towering pointed ears flanking a tilted Soviet pot helmet, studded red collar, olive flak vest with St. George ribbon & Z patch, and a pulsing tin-can stealth-sniffer radar.",
    primaryColor: "#d98236",
    accentColor: "#ef4444",
    insignia: "Z",
    naturalFacing: 1,
    animFps: 10,
    shadowWidth: 50,
    shadowHeight: 15,
    shadowOffsetY: 0.4,
    showHealthBar: false,
    exhaustPuffs: false,
    exhaustOffsetX: 0,
    exhaustOffsetY: 0,
    hasDamageState: false,
    previewSprite: "/sprites/k9.png",
  },
  ninja: {
    kind: "ninja",
    codeName: "North Korean Ninja",
    parodyTitle: "Shadow-Dashing Anti-Stealth Shinobi with Crimson Star Headband & Shurikens",
    uniformSummary:
      "Fast, fragile midnight-black shinobi assassin sporting a flowing crimson red-star headband, diagonal katana, and glowing crimson stealth-piercing shurikens. Ignores the Washing Machine Decoy, hunts Pavel in Flannel Stealth, and is immune to Flannel Fear.",
    primaryColor: "#111827",
    accentColor: "#ff2e42",
    insignia: "★",
    naturalFacing: 1,
    animFps: 11,
    shadowWidth: 42,
    shadowHeight: 13,
    shadowOffsetY: 0.42,
    showHealthBar: false,
    exhaustPuffs: false,
    exhaustOffsetX: 0,
    exhaustOffsetY: 0,
    hasDamageState: false,
    previewSprite: "/sprites/ninja.png",
  },
  bear: {
    kind: "bear",
    codeName: "Cossack Bear Cavalry Rider",
    parodyTitle: "Screaming Z-Helmet Mobik Riding a Grizzly Bear in a Red-Star Ushanka",
    uniformSummary:
      "Wild-eyed shaggy brown steppe bear wearing a dark navy Soviet Ushanka fur hat with a gold-rimmed Red Star badge, roaring jaws, white fangs, and lolling red tongue, ridden by a panicked Mobik in an SSh-68 Z-helmet and Russian tricolor sleeve patch waving his arm in terror. Below 50% HP, the bear's Ushanka scorches and the rider clings on in panic!",
    primaryColor: "#8b4513",
    accentColor: "#ef4444",
    insignia: "МЕДВЕДЬ Z",
    naturalFacing: 1,
    animFps: 9,
    shadowWidth: 74,
    shadowHeight: 24,
    shadowOffsetY: 0.4,
    showHealthBar: true,
    exhaustPuffs: false,
    exhaustOffsetX: 0,
    exhaustOffsetY: 0,
    hasDamageState: true,
  },
  boss: {
    kind: "boss",
    codeName: "Inflatable S-400 Decoy",
    parodyTitle: "Glossy Rubber Balloon S-400 Triumph with Air Valve & AliExpress Tag",
    uniformSummary:
      "Saggy olive PVC inflatable missile truck with welded balloon seams, four droopy tubes, oversized yellow brass air nozzle, and flapping SALE! price tag. Below 50% HP, Blue Isolenta patches hiss air from punctured tubes.",
    primaryColor: "#429e38",
    accentColor: "#ff2a2a",
    insignia: "С-400 Z",
    naturalFacing: -1,
    animFps: 5,
    shadowWidth: 102,
    shadowHeight: 34,
    shadowOffsetY: 0.4,
    showHealthBar: true,
    exhaustPuffs: false,
    exhaustOffsetX: 0,
    exhaustOffsetY: 0,
    hasDamageState: true,
    previewSprite: "/sprites/boss.png",
  },
  general: {
    kind: "general",
    codeName: "Major-General Blyatov",
    parodyTitle: "Rotund Parade General in Oversized Furazhka Cap & Medal-Packed Uniform",
    uniformSummary:
      "Big, wide pot-bellied officer with puffy jowls, screaming mouth, oversized peaked furazhka visor cap with crimson band and gold eagle, huge gold epaulets, Russian tricolor sleeve patch, chest overloaded with shiny medals, and red-striped breeches. Ignores washing-machine loot, absorbs massive 3x damage, rallies fleeing panicked troops back into formation, and barks nearby soldiers to charge 45% faster!",
    primaryColor: "#2c3826",
    accentColor: "#facc15",
    insignia: "ГЕНЕРАЛ Z",
    naturalFacing: 1,
    animFps: 6,
    shadowWidth: 64,
    shadowHeight: 22,
    shadowOffsetY: 0.41,
    showHealthBar: true,
    exhaustPuffs: false,
    exhaustOffsetX: 0,
    exhaustOffsetY: 0,
    hasDamageState: true,
    previewSprite: "/sprites/general.png",
  },
  prigozhin: {
    kind: "prigozhin",
    codeName: "Big Zombie Prigozhin Clone",
    parodyTitle: "Undead Wagner Warlord Demanding Ammunition with Giant Sledgehammer",
    uniformSummary:
      "Massive zombie warlord with scarred bald head, glowing red-green eyes, roaring mouth, Wagner plate carrier with crossed bullet belts and 'ГДЕ БК?!' stencil, wielding a bloodied sledgehammer and explosive ammo crate.",
    primaryColor: "#5a6e4c",
    accentColor: "#39ff14",
    insignia: "ГДЕ БК?!",
    naturalFacing: 1,
    animFps: 6,
    shadowWidth: 108,
    shadowHeight: 38,
    shadowOffsetY: 0.41,
    showHealthBar: true,
    exhaustPuffs: false,
    exhaustOffsetX: 0,
    exhaustOffsetY: 0,
    hasDamageState: true,
    previewSprite: "/sprites/prigozhin.png",
  },
  mech: {
    kind: "mech",
    codeName: "Mecha-Vlad MK-Z (Battle Mech)",
    parodyTitle:
      "Colossal Kremlin Titan with Onion-Dome Nuclear Silos, Red-Button Briefcase & 6-Barrel Vulcan",
    uniformSummary:
      "Towering 40-ton armored Kremlin war-mech piloted from a glass dome, crowned with golden onion-dome rocket & mini-nuke silos, a golden double-headed eagle chestplate, Chernobyl reactor core, and Cheget red-button nuclear briefcase. Unleashes tactical mini-nukes with radioactive fallout, 20m Kremlin table stomps, SARMAT salvos, rotary Vulcan sweeps, and Red-Line novas.",
    primaryColor: "#354430",
    accentColor: "#84cc16",
    insignia: "MK-Z",
    naturalFacing: 1,
    animFps: 7,
    shadowWidth: 168,
    shadowHeight: 54,
    shadowOffsetY: 0.41,
    showHealthBar: true,
    exhaustPuffs: true,
    exhaustOffsetX: -36,
    exhaustOffsetY: -44,
    hasDamageState: true,
  },
  volokov: {
    kind: "volokov",
    codeName: "Gen. Volokov & Katyusha (Ну, погоди!)",
    parodyTitle:
      "Chain-Smoking Cartoon Wolf General Atop a 6x6 Multi-Rail КАТЮША Rocket Launcher Truck",
    uniformSummary:
      "From 'Jen počkej, zajíci!' (Ну, погоди!): snarling grey Cartoon Wolf in an oversized Soviet General's peaked cap, crimson cape, and medal-covered olive tunic, puffing a glowing Belomorkanal cigarette atop a 6x6 military truck mounted with double-tiered red-nosed КАТЮША rockets. Unleashes screaming Katyusha rocket barrages and exhales damaging, blinding tobacco smoke clouds across the steppe!",
    primaryColor: "#55682c",
    accentColor: "#ef4444",
    insignia: "★ КАТЮША",
    naturalFacing: 1,
    animFps: 7,
    shadowWidth: 172,
    shadowHeight: 52,
    shadowOffsetY: 0.42,
    showHealthBar: true,
    exhaustPuffs: true,
    exhaustOffsetX: -42,
    exhaustOffsetY: 16,
    hasDamageState: true,
    previewSprite: "/assets/aistudio/image_3f5612a8.png",
  },
};

export function getEnemyVisualSpec(kind: Kind | string): EnemyVisualSpec {
  const norm = kind === "k9" ? "dog" : (kind as Kind);
  return ENEMY_VISUAL_SPECS[norm] ?? ENEMY_VISUAL_SPECS.conscript;
}

export function getEnemyAnimFrame(
  kind: Kind | string,
  timeSurvived: number,
  entityId: number,
): 0 | 1 {
  const spec = getEnemyVisualSpec(kind);
  const phase = Math.floor(timeSurvived * spec.animFps + entityId * 0.7);
  return (phase & 1) === 0 ? 0 : 1;
}

/**
 * Returns the exact pre-baked directional + damage texture key so sprites never
 * mirror text/stencils via setFlipX and always face their true travel direction.
 */
export function getEnemyTextureKey(
  baseTex: string,
  kind: Kind | string,
  hp: number,
  maxHp: number,
  timeSurvived: number,
  entityId: number,
  face: number = 1,
): string {
  const spec = getEnemyVisualSpec(kind);
  const frameIdx = getEnemyAnimFrame(spec.kind, timeSurvived, entityId);
  const dir = spec.kind === "boss" ? "l" : face < 0 ? "l" : "r";
  const isDamaged = spec.hasDamageState && maxHp > 0 && hp / maxHp < 0.5;
  return isDamaged ? `${baseTex}_dmg_${dir}_${frameIdx}` : `${baseTex}_${dir}_${frameIdx}`;
}
