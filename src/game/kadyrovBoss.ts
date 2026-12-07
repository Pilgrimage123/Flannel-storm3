// ============================================================================
// GENERÁLPLUKOVNÍK RAMZAN „DON“ KADYROV, NIČITEL SEMAFORŮ
// 3-PHASE TIKTOK WARLORD BOSS AI, CYBERTRUCK REMOTE BRICK, GREEN-SCREEN HOLOGRAM & PRADA SLIP
// Pure deterministic math & tuning helpers (zero Phaser / DOM dependencies)
// ============================================================================

export type KadyrovPhase = "phase1" | "phase2" | "phase3";

export type KadyrovAttackKind =
  | "empty_barrage"
  | "don_shout"
  | "tiktok_summon"
  | "cybertruck_charge"
  | "tactical_pushups"
  | "frontline_hologram"
  | "golden_panic";

export interface KadyrovAttackTuning {
  readonly windupSec: number;
  readonly cooldownSec: number;
  readonly floaterText: string;
  readonly bannerText: string;
  readonly color: string;
}

export interface KadyrovTrafficLightRicochet {
  readonly targetX: number;
  readonly targetY: number;
  readonly ricochetAngles: readonly number[];
  readonly debrisX: number;
  readonly debrisY: number;
  readonly debrisRadius: number;
}

export interface KadyrovDonWaveZone {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  elapsed: number;
  duration: number;
  hitPlayer: boolean;
}

export interface KadyrovFallingSemaforZone {
  id: number;
  x: number;
  y: number;
  radius: number;
  elapsed: number;
  duration: number;
  launchX: number;
  launchY: number;
}

export interface KadyrovLuxuryBribeDrop {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: "rolex" | "gold_pistol" | "iphone";
  elapsed: number;
  duration: number;
}

export interface KadyrovHitEvaluationInput {
  readonly rawDamage: number;
  readonly egoShieldLayers: number;
  readonly cybertruckTrapped: boolean;
  readonly pradaSlipStunned: boolean;
  readonly hologramActiveAndUnrevealed: boolean;
}

export interface KadyrovHitEvaluationResult {
  readonly finalDamage: number;
  readonly nextEgoShieldLayers: number;
  readonly poppedEgoShield: boolean;
  readonly blockedByHologram: boolean;
  readonly isWeakspotHit: boolean;
}

export const KADYROV_BOSS_NAME = "GENPLK. RAMZAN 'DON' Kadyrov · NIČITEL SEMAFORŮ";
export const KADYROV_SHORT_NAME = "GENPLK. RAMZAN 'DON' KADYROV";
export const KADYROV_BASE_HP = 5400;
export const KADYROV_DISPLAY_HEIGHT = 178;
export const KADYROV_CYBERTRUCK_DISPLAY_HEIGHT = 164;
export const KADYROV_HITBOX_RATIO = 0.44;
export const KADYROV_BASE_SPEED = 74;

// Phase thresholds:
// Phase 1: TikToková ofenzíva (100% - 65% HP)
// Phase 2: Taktické kliky a Cybertruck (65% - 30% HP) + Samovyznamenání (<50% HP)
// Phase 3: Zelené plátno a čerpací stanice (<30% HP)
export const KADYROV_PHASE2_HP_RATIO = 0.65;
export const KADYROV_SELF_MEDAL_HP_RATIO = 0.5;
export const KADYROV_PHASE3_HP_RATIO = 0.3;

// Phase 1: Křik „Don!“ & Ztráta mozkových buněk (reversed controls)
export const KADYROV_DON_SHOUT_INTERVAL_SEC = 5.0;
export const KADYROV_DON_WAVE_MAX_RADIUS = 390;
export const KADYROV_DON_WAVE_DURATION_SEC = 1.15;
export const KADYROV_BRAIN_ROT_DURATION_SEC = 2.0;
export const KADYROV_DON_SHOUT_DAMAGE = 5;

// Phase 2: Cybertruck s kulometem (8s ride -> 5s remotely disabled trap window!)
export const KADYROV_CYBERTRUCK_RIDE_DURATION_SEC = 8.0;
export const KADYROV_CYBERTRUCK_TRAPPED_DURATION_SEC = 5.0;
export const KADYROV_CYBERTRUCK_SPEED = 295;
export const KADYROV_CYBERTRUCK_TRAPPED_DMG_MULT = 1.65;
export const KADYROV_CYBERTRUCK_DECOY_BATTERY_REFUND = 0.35;

// Phase 2: Taktické kliky (3cm shallow pushups -> 1-hit Ego Shield layers)
export const KADYROV_PUSHUPS_LAYERS_GAINED = 4;
export const KADYROV_MAX_EGO_SHIELD_LAYERS = 6;

// Phase 2: Samovyznamenání (<50% HP -> +3 bravery medals, each +10% hitbox & -12% speed)
export const KADYROV_SELF_MEDAL_COUNT = 3;
export const KADYROV_MEDAL_HITBOX_BONUS_PER_MEDAL = 0.1;
export const KADYROV_MEDAL_SPEED_PENALTY_PER_MEDAL = 0.12;

// Phase 3: Zelené plátno a Čerpací stanice Rosněfť
export const ROSNEFT_STATION_CORNERS: readonly {
  readonly x: number;
  readonly y: number;
  readonly label: string;
}[] = [
  { x: 460, y: 460, label: "NW ROSNĚFŤ STATION" },
  { x: 3140, y: 460, label: "NE ROSNĚFŤ STATION" },
  { x: 3140, y: 3140, label: "SE ROSNĚFŤ STATION" },
  { x: 460, y: 3140, label: "SW ROSNĚFŤ STATION" },
];
export const KADYROV_GAS_STATION_REVEAL_RADIUS = 285;
export const KADYROV_HOLOGRAM_SALVO_INTERVAL_SEC = 1.9;

// Weaknesses:
// 1. Terénní postih (Prada boots in mud or crossing curb: 30% slip chance, -5% max HP self-damage)
export const KADYROV_PRADA_SLIP_CHANCE = 0.3;
export const KADYROV_PRADA_SLIP_SELF_DMG_RATIO = 0.05;
export const KADYROV_PRADA_SLIP_STUN_SEC = 1.8;
export const KADYROV_PRADA_SLIP_COOLDOWN_SEC = 6.5;
export const KADYROV_PRADA_SLIP_DMG_MULT = 1.45;

// 2. Efekt reálného nebezpečí (real explosion or FPV drone nearby -> Strategic Retreat to nearest map edge)
export const KADYROV_REAL_DANGER_RADIUS = 230;
export const KADYROV_DRONE_DANGER_RADIUS = 185;
export const KADYROV_STRATEGIC_RETREAT_DURATION_SEC = 2.2;
export const KADYROV_STRATEGIC_RETREAT_SPEED_MULT = 2.35;
export const KADYROV_STRATEGIC_RETREAT_COOLDOWN_SEC = 6.0;

/**
 * Resolves Kadyrov's current combat phase from HP ratio:
 * - Phase 1 (100% -> >65%): TikToková ofenzíva
 * - Phase 2 (<=65% -> >30%): Taktické kliky a Cybertruck
 * - Phase 3 (<=30%): Zelené plátno a čerpací stanice Rosněfť
 */
export function resolveKadyrovPhase(hp: number, maxHp: number): KadyrovPhase {
  const ratio = maxHp > 0 ? hp / maxHp : 1;
  if (ratio <= KADYROV_PHASE3_HP_RATIO) return "phase3";
  if (ratio <= KADYROV_PHASE2_HP_RATIO) return "phase2";
  return "phase1";
}

export function getKadyrovPhaseLabel(phase: KadyrovPhase): string {
  switch (phase) {
    case "phase1":
      return "FÁZE I · TIKTOKOVÁ OFENZÍVA (NIČITEL SEMAFORŮ)";
    case "phase2":
      return "FÁZE II · TAKTICKÉ KLIKY & CYBERTRUCK S KULOMETEM";
    case "phase3":
      return "FÁZE III · ZELENÉ PLÁTNO & ČERPACÍ STANICE ROSNĚFŤ";
  }
}

export function formatKadyrovBossTitle(options: {
  readonly phase: KadyrovPhase;
  readonly cybertruckActive: boolean;
  readonly cybertruckTrapped: boolean;
  readonly pradaSlipStunned: boolean;
  readonly strategicRetreat: boolean;
  readonly hologramActive: boolean;
}): string {
  if (options.cybertruckTrapped) {
    return "[DEAKTIVOVÁNO VÝROBCEM!] DON KADYROV";
  }
  if (options.pradaSlipStunned) {
    return "[PRADA UKLOUZNUTÍ -5%!] DON KADYROV";
  }
  if (options.strategicRetreat) {
    return "[STRATEGICKÝ ÚSTUP!] DON KADYROV";
  }
  if (options.cybertruckActive) {
    return "RAMZAN 'DON' KADYROV · CYBERTRUCK MG";
  }
  if (options.hologramActive) {
    return "[ZELENÉ PLÁTNO] HLEDEJ BENZÍNKU!";
  }
  if (options.phase === "phase3") {
    return "[ZLATÁ PANIKA U ROSNĚFTI] DON KADYROV";
  }
  if (options.phase === "phase2") {
    return "GENPLK. RAMZAN 'DON' KADYROV (FÁZE II)";
  }
  return "GENPLK. 'DON' KADYROV · SEMAFORY";
}

/**
 * Checks whether Kadyrov should trigger his one-time <50% HP "Samovyznamenání"
 * ceremony (pinning 3 extra bravery medals including Řád za heroické dobytí prázdné křižovatky).
 */
export function shouldTriggerSelfMedaling(options: {
  readonly hp: number;
  readonly maxHp: number;
  readonly alreadyMedaled: boolean;
}): boolean {
  if (options.alreadyMedaled || options.maxHp <= 0 || options.hp <= 0) return false;
  return options.hp / options.maxHp <= KADYROV_SELF_MEDAL_HP_RATIO;
}

/**
 * Computes Kadyrov's hitbox scale multiplier and movement speed multiplier
 * after pinning extra bravery medals (+10% hitbox and -12% speed per medal).
 */
export function computeKadyrovMedalModifiers(bonusMedals: number): {
  readonly hitboxMultiplier: number;
  readonly speedMultiplier: number;
} {
  const clamped = Math.max(0, Math.min(6, Math.floor(bonusMedals)));
  return {
    hitboxMultiplier: Number((1 + clamped * KADYROV_MEDAL_HITBOX_BONUS_PER_MEDAL).toFixed(2)),
    speedMultiplier: Number(
      Math.max(0.45, 1 - clamped * KADYROV_MEDAL_SPEED_PENALTY_PER_MEDAL).toFixed(2),
    ),
  };
}

/**
 * Reverses player movement vector when afflicted by Kadyrov's "Ztráta mozkových buněk"
 * (Brain-Cell Loss) debuff from the "DON!" soundwave.
 */
export function applyBrainRotMovementVector(
  mx: number,
  my: number,
  brainRotT: number,
): { readonly mx: number; readonly my: number; readonly reversed: boolean } {
  if (brainRotT > 0) {
    return {
      mx: mx === 0 ? 0 : -mx,
      my: my === 0 ? 0 : -my,
      reversed: true,
    };
  }
  return { mx, my, reversed: false };
}

/**
 * Deterministic attack rotation for Kadyrov across Phases 1, 2, and 3.
 */
export function selectNextKadyrovAttack(options: {
  readonly attackIdx: number;
  readonly lastAttack: KadyrovAttackKind | null;
  readonly phase: KadyrovPhase;
  readonly hologramActive: boolean;
  readonly egoShieldLayers: number;
}): KadyrovAttackKind {
  const { attackIdx, lastAttack, phase, hologramActive, egoShieldLayers } = options;

  if (phase === "phase1") {
    const cycle: readonly KadyrovAttackKind[] = [
      "empty_barrage",
      "don_shout",
      "tiktok_summon",
      "empty_barrage",
      "don_shout",
    ];
    let pick = cycle[Math.abs(attackIdx) % cycle.length]!;
    if (pick === lastAttack) {
      pick = cycle[(Math.abs(attackIdx) + 1) % cycle.length]!;
    }
    return pick;
  }

  if (phase === "phase2") {
    const cycle: readonly KadyrovAttackKind[] = [
      "cybertruck_charge",
      "tactical_pushups",
      "don_shout",
      "empty_barrage",
    ];
    let pick = cycle[Math.abs(attackIdx) % cycle.length]!;
    if (pick === "tactical_pushups" && egoShieldLayers >= KADYROV_MAX_EGO_SHIELD_LAYERS) {
      pick = "cybertruck_charge";
    }
    if (pick === lastAttack) {
      pick = cycle[(Math.abs(attackIdx) + 1) % cycle.length]!;
    }
    return pick;
  }

  // Phase 3: Green-Screen Hologram & Golden Panic at Rosněfť Gas Station
  if (hologramActive) {
    return attackIdx % 2 === 0 ? "don_shout" : "empty_barrage";
  }
  const cycle3: readonly KadyrovAttackKind[] = [
    "golden_panic",
    "don_shout",
    "golden_panic",
    "empty_barrage",
  ];
  let pick = cycle3[Math.abs(attackIdx) % cycle3.length]!;
  if (pick === lastAttack) {
    pick = cycle3[(Math.abs(attackIdx) + 1) % cycle3.length]!;
  }
  return pick;
}

export function getKadyrovAttackTuning(
  attack: KadyrovAttackKind,
  phase: KadyrovPhase,
): KadyrovAttackTuning {
  const fast = phase === "phase3" ? 0.85 : phase === "phase2" ? 0.92 : 1.0;
  switch (attack) {
    case "empty_barrage":
      return {
        windupSec: Number((0.45 * fast).toFixed(2)),
        cooldownSec: Number((2.5 * fast).toFixed(2)),
        floaterText: "[PALBA DO PRÁZDNA!] POZOR NA SEMAFORY!",
        bannerText:
          "[PALBA DO PRÁZDNA] KADYROV STŘÍLÍ DO SEMAFORŮ A KEŘŮ — POZOR NA ODRAŽENÉ KULKY!",
        color: "#ffd60a",
      };
    case "don_shout":
      return {
        windupSec: Number((0.35 * fast).toFixed(2)),
        cooldownSec: Number((2.2 * fast).toFixed(2)),
        floaterText: "[KŘIK: DON!!] ZTRÁTA MOZKOVÝCH BUNĚK!",
        bannerText: "[DON! ZVUKOVÁ VLNA] ZÁSAH OBRÁTÍ OVLÁDÁNÍ POHYBU NA 2 SEKUNDY!",
        color: "#f43f5e",
      };
    case "tiktok_summon":
      return {
        windupSec: 0.4,
        cooldownSec: 3.1,
        floaterText: "[TIKTOK PRAPOR!] SELFIE BLESKY!",
        bannerText:
          "[TIKTOK PRAPOR] SPOJENCI PÓZUJÍ UPROSTŘED OBRAZOVKY A OSLEPUJÍ BLESKY ZE SELFÍČEK!",
        color: "#38bdf8",
      };
    case "cybertruck_charge":
      return {
        windupSec: 0.55,
        cooldownSec: 3.4,
        floaterText: "[CYBERTRUCK S KULOMETEM!] 8s JÍZDA!",
        bannerText: "[CYBERTRUCK] PO 8s SE VZDÁLENĚ DEAKTIVUJE VÝROBCEM (5s OKNO PRO MAX DPS)!",
        color: "#e2e8f0",
      };
    case "tactical_pushups":
      return {
        windupSec: 0.5,
        cooldownSec: 2.8,
        floaterText: "[TAKTICKÉ KLIKY 3 CM!] +EGO ŠTÍT!",
        bannerText: "[TAKTICKÉ KLIKY] MĚLKÉ 3CM KLIKY PŘIDÁVAJÍ EGO ŠTÍT — PRASKNE PO 1 ZÁSAHU!",
        color: "#a855f7",
      };
    case "frontline_hologram":
      return {
        windupSec: 0.4,
        cooldownSec: 3.0,
        floaterText: "[FRONTOVÝ HOLOGRAM!] HLEDEJ ROSNĚFŤ!",
        bannerText:
          "[ZELENÉ PLÁTNO] HOLOGRAM UPROSTŘED JE FALEŠNÝ — NAJDI KADYROVA U BENZÍNKY ROSNĚFŤ V ROHU!",
        color: "#22c55e",
      };
    case "golden_panic":
      return {
        windupSec: 0.35,
        cooldownSec: 2.1,
        floaterText: "[ZLATÁ PANIKA!] ROLEXKY, IPHONY & ZLATÉ PISTOLE!",
        bannerText:
          "[ZLATÁ PANIKA] KADYROV BYL ODHALEN U BENZÍNKY A HÁZÍ KOLEM SEBE LUXUSNÍ ÚPLATKY!",
        color: "#ffd60a",
      };
  }
}

export function getKadyrovAttackQuote(attack: KadyrovAttackKind, seed = 0): string {
  const idx = Math.abs(seed) % 2;
  switch (attack) {
    case "empty_barrage":
      return idx === 0
        ? "TEN SEMAFOR SE NA MĚ ŠPATNĚ PODÍVAL, DON! PALTE DO KEŘŮ!"
        : "NATÁČEJTE MĚ Z PROFILU, DON! TY PRÁZDNÉ PANELÁKY SE VZDAJÍ!";
    case "don_shout":
      return idx === 0
        ? "DON! VŠICHNI POSLOUCHEJTE, DON! DON!!"
        : "DON! JÁ JSEM HLAVNÍ TIKTOKER, DON!";
    case "tiktok_summon":
      return idx === 0
        ? "TIKTOK PRAPORE, NASTOUPIT DO STŘEDU A ZAPNOUT BLESKY, DON!"
        : " ŽÁDNÁ STŘELBA, HLAVNĚ PÓZOVAT S GRANÁTOMETEM PRO REELS, DON!";
    case "cybertruck_charge":
      return idx === 0
        ? "ELON MI POSLAL CYBERTRUCK S KULOMETEM, DON! (SNAD HO NEVYPNE!)"
        : "KOUKEJTE NA TEN NEREZOVÝ PANCÍŘ, DON! JEDEME NA PLavbu!";
    case "tactical_pushups":
      return idx === 0
        ? "JEDEN... DVA... TŘI CELÉ CENTIMETRY, DON! SVĚTOVÝ REKORD!"
        : "MOJE EGO ROSTE S KAŽDÝM TŘÍCENTIMETROVÝM KLIKEM, DON!";
    case "frontline_hologram":
      return idx === 0
        ? "JSME PŘÍMO V PRVNÍ LINII U BERLÍNA, DON! (NEKOUKEJTE NA TO LOGO ROSNĚFŤ!)"
        : "DO TŘÍ DNŮ JSME VE VARŠAVĚ, DON! ZELENÉ PLÁTNO DRŽÍ!";
    case "golden_panic":
      return idx === 0
        ? "NECHOĎTE K TÉ BENZÍNCE, DON! TADY MÁTE ZLATÉ ROLEXKY A IPHONE PRO MAX!"
        : "VEZMĚTE SI MOJI ZLATOU PISTOLI, JEN MI NEŠPIŇTE PRADA BOTY, DON!";
  }
}

/**
 * Computes Phase 1 "Palba do prázdna" (Firing into the Void):
 * Kadyrov fires his golden machine gun completely away from Pavel toward decorative
 * traffic lights, empty bushes, and panelák windows around the perimeter.
 * Returns edge target coordinates, ricochet bullet angles, and falling traffic light debris zones.
 */
export function computeEmptyBarrageRicochets(options: {
  readonly bossX: number;
  readonly bossY: number;
  readonly playerX: number;
  readonly playerY: number;
  readonly seed: number;
  readonly worldSize?: number;
}): readonly KadyrovTrafficLightRicochet[] {
  const { bossX, bossY, playerX, playerY, seed, worldSize = 3600 } = options;
  const toPlayerAng = Math.atan2(playerY - bossY, playerX - bossX);
  const results: KadyrovTrafficLightRicochet[] = [];

  // Aim deliberately AWAY from the player (at 5 perimeter traffic lights / bushes / windows)
  const awayOffsets = [Math.PI * 0.56, Math.PI * 0.78, Math.PI, -Math.PI * 0.78, -Math.PI * 0.56];
  for (let i = 0; i < awayOffsets.length; i++) {
    const jitter = (((seed + i * 7) % 5) - 2) * 0.06;
    const fireAng = toPlayerAng + awayOffsets[i]! + jitter;
    const dist = 250 + ((seed + i * 3) % 3) * 38;
    const targetX = Math.max(
      150,
      Math.min(worldSize - 150, Math.round(bossX + Math.cos(fireAng) * dist)),
    );
    const targetY = Math.max(
      150,
      Math.min(worldSize - 150, Math.round(bossY + Math.sin(fireAng) * dist)),
    );

    // Ricochets bounce back inward in a chaotic 4-bolt bullet-hell fan toward Pavel's neighborhood
    const bounceBase = Math.atan2(playerY - targetY, playerX - targetX);
    const ricochetAngles = [
      bounceBase - 0.46,
      bounceBase - 0.15,
      bounceBase + 0.15,
      bounceBase + 0.46,
    ];

    // Falling broken traffic light piece lands near Pavel's lane with staggered horizontal spread
    const lerp = 0.62;
    const spread = (i - 2) * 62;
    const debrisX = Math.max(
      150,
      Math.min(worldSize - 150, Math.round(targetX + (playerX - targetX) * lerp + spread)),
    );
    const debrisY = Math.max(
      150,
      Math.min(
        worldSize - 150,
        Math.round(targetY + (playerY - targetY) * lerp + (i % 2 === 0 ? -36 : 36)),
      ),
    );

    results.push({
      targetX,
      targetY,
      ricochetAngles,
      debrisX,
      debrisY,
      debrisRadius: 68,
    });
  }
  return results;
}

/**
 * Computes the center-screen posing formation for Kadyrov's "TikTok prapor" summon:
 * Allies line up dramatically in the middle between Kadyrov and Pavel to film themselves
 * and emit blinding selfie flashes without directly firing bullets.
 */
export function computeTikTokBattalionFormation(options: {
  readonly bossX: number;
  readonly bossY: number;
  readonly playerX: number;
  readonly playerY: number;
  readonly count?: number;
  readonly worldSize?: number;
}): readonly { readonly x: number; readonly y: number }[] {
  const { bossX, bossY, playerX, playerY, count = 6, worldSize = 3600 } = options;
  const midX = (bossX + playerX) * 0.5;
  const midY = (bossY + playerY) * 0.5;
  const axisAng = Math.atan2(playerY - bossY, playerX - bossX) + Math.PI * 0.5;
  const spacing = 54;
  const half = (count - 1) * 0.5;
  const points: { readonly x: number; readonly y: number }[] = [];
  for (let i = 0; i < count; i++) {
    const off = (i - half) * spacing;
    const x = Math.max(140, Math.min(worldSize - 140, Math.round(midX + Math.cos(axisAng) * off)));
    const y = Math.max(140, Math.min(worldSize - 140, Math.round(midY + Math.sin(axisAng) * off)));
    points.push({ x, y });
  }
  return points;
}

/**
 * Picks the corner Rosněfť Gas Station farthest from the player so Kadyrov can hide
 * in safety while his pixelated green-screen hologram boasts at the center of the arena.
 */
export function selectFurthestRosneftCorner(
  playerX: number,
  playerY: number,
): { readonly cornerIdx: number; readonly x: number; readonly y: number; readonly label: string } {
  let bestIdx = 0;
  let bestDistSq = -1;
  for (let i = 0; i < ROSNEFT_STATION_CORNERS.length; i++) {
    const c = ROSNEFT_STATION_CORNERS[i]!;
    const dx = c.x - playerX;
    const dy = c.y - playerY;
    const dSq = dx * dx + dy * dy;
    if (dSq > bestDistSq) {
      bestDistSq = dSq;
      bestIdx = i;
    }
  }
  const chosen = ROSNEFT_STATION_CORNERS[bestIdx]!;
  return {
    cornerIdx: bestIdx,
    x: chosen.x,
    y: chosen.y,
    label: chosen.label,
  };
}

/**
 * Checks whether the player has discovered Kadyrov hiding at the Rosněfť Gas Station
 * (leaving the fake hologram behind and triggering Zlatá panika!).
 */
export function isKadyrovGasStationRevealed(options: {
  readonly playerX: number;
  readonly playerY: number;
  readonly bossX: number;
  readonly bossY: number;
  readonly revealRadius?: number;
}): boolean {
  const radius = options.revealRadius ?? KADYROV_GAS_STATION_REVEAL_RADIUS;
  const dx = options.playerX - options.bossX;
  const dy = options.playerY - options.bossY;
  return dx * dx + dy * dy <= radius * radius;
}

/**
 * Computes the radial fan of luxury bribes (Rolex watches, golden pistols, iPhones)
 * hurled during Phase 3 "Zlatá panika".
 */
export function computeGoldenPanicProjectiles(options: {
  readonly bossX: number;
  readonly bossY: number;
  readonly playerX: number;
  readonly playerY: number;
  readonly waveIdx: number;
}): readonly {
  readonly angle: number;
  readonly speed: number;
  readonly itemKind: "rolex" | "gold_pistol" | "iphone";
}[] {
  const baseAng = Math.atan2(options.playerY - options.bossY, options.playerX - options.bossX);
  const count = 12;
  const items: readonly ("rolex" | "gold_pistol" | "iphone")[] = ["rolex", "gold_pistol", "iphone"];
  const out: {
    readonly angle: number;
    readonly speed: number;
    readonly itemKind: "rolex" | "gold_pistol" | "iphone";
  }[] = [];
  for (let i = 0; i < count; i++) {
    const angle = baseAng + (i / count) * Math.PI * 2 + options.waveIdx * 0.26;
    const itemKind = items[(i + options.waveIdx) % items.length]!;
    const speed = itemKind === "gold_pistol" ? 275 : itemKind === "iphone" ? 240 : 205;
    out.push({ angle, speed, itemKind });
  }
  return out;
}

/**
 * Computes the 12-shot golden celebratory salute ring unleashed during <50% HP Samovyznamenání.
 */
export function computeSaluteRingAngles(count = 12, offsetRad = 0): readonly number[] {
  const safe = Math.max(4, Math.floor(count));
  const angles: number[] = [];
  for (let i = 0; i < safe; i++) {
    angles.push(offsetRad + (i / safe) * Math.PI * 2);
  }
  return angles;
}

/**
 * Computes the 5-shot green-screen propaganda scanline fan fired by the fake center Hologram
 * while real Kadyrov hides at the Rosněfť corner gas station.
 */
export function computeHologramPropagandaAngles(
  holoX: number,
  holoY: number,
  playerX: number,
  playerY: number,
  salvoIdx = 0,
): readonly number[] {
  const base = Math.atan2(playerY - holoY, playerX - holoX);
  const sway = salvoIdx % 2 === 0 ? 0 : 0.09;
  return [
    base - 0.34 + sway,
    base - 0.17 + sway,
    base + sway,
    base + 0.17 + sway,
    base + 0.34 + sway,
  ];
}

/**
 * Evaluates Terénní postih (Prada Boot Slip):
 * When Kadyrov steps into a mud patch or crosses a raised street curb, he has a 30% chance
 * to slip on his shiny Prada soles, fall flat on his back, and deal 5% max HP self-damage!
 */
export function rollPradaBootSlip(options: {
  readonly onMudOrCurb: boolean;
  readonly roll01: number;
  readonly maxHp: number;
  readonly slipCooldownLeft: number;
  readonly cybertruckActive: boolean;
  readonly hologramHidden: boolean;
}): {
  readonly slipped: boolean;
  readonly selfDamage: number;
  readonly stunSec: number;
} {
  if (
    !options.onMudOrCurb ||
    options.slipCooldownLeft > 0 ||
    options.cybertruckActive ||
    options.hologramHidden
  ) {
    return { slipped: false, selfDamage: 0, stunSec: 0 };
  }
  if (options.roll01 < KADYROV_PRADA_SLIP_CHANCE) {
    return {
      slipped: true,
      selfDamage: Math.max(1, Math.round(options.maxHp * KADYROV_PRADA_SLIP_SELF_DMG_RATIO)),
      stunSec: KADYROV_PRADA_SLIP_STUN_SEC,
    };
  }
  return { slipped: false, selfDamage: 0, stunSec: 0 };
}

/**
 * Evaluates Efekt reálného nebezpečí (Real Danger Effect -> Strategic Retreat):
 * If any real explosive (155mm artillery, RM-70 MLRS rocket, Article 5 Ambush, munitions cache)
 * detonates near Kadyrov OR Pavel's FPV Drone flies close, Kadyrov immediately aborts his
 * current attack and flees at maximum speed toward the nearest map edge!
 */
export function evaluateStrategicRetreat(options: {
  readonly bossX: number;
  readonly bossY: number;
  readonly hazardX: number;
  readonly hazardY: number;
  readonly dangerRadius?: number;
  readonly retreatCooldownLeft: number;
  readonly cybertruckTrapped: boolean;
  readonly pradaSlipStunned: boolean;
  readonly worldSize?: number;
}): {
  readonly triggered: boolean;
  readonly fleeAngle: number;
  readonly targetEdgeX: number;
  readonly targetEdgeY: number;
} {
  const radius = options.dangerRadius ?? KADYROV_REAL_DANGER_RADIUS;
  const worldSize = options.worldSize ?? 3600;
  if (options.retreatCooldownLeft > 0 || options.cybertruckTrapped || options.pradaSlipStunned) {
    return {
      triggered: false,
      fleeAngle: 0,
      targetEdgeX: options.bossX,
      targetEdgeY: options.bossY,
    };
  }
  const dx = options.bossX - options.hazardX;
  const dy = options.bossY - options.hazardY;
  if (dx * dx + dy * dy > radius * radius) {
    return {
      triggered: false,
      fleeAngle: 0,
      targetEdgeX: options.bossX,
      targetEdgeY: options.bossY,
    };
  }

  // Pick nearest map edge (West, East, North, or South border margin at 180px)
  const margin = 180;
  const distWest = options.bossX - margin;
  const distEast = worldSize - margin - options.bossX;
  const distNorth = options.bossY - margin;
  const distSouth = worldSize - margin - options.bossY;
  const minEdge = Math.min(distWest, distEast, distNorth, distSouth);

  let targetEdgeX = options.bossX;
  let targetEdgeY = options.bossY;
  if (minEdge === distWest) {
    targetEdgeX = margin;
  } else if (minEdge === distEast) {
    targetEdgeX = worldSize - margin;
  } else if (minEdge === distNorth) {
    targetEdgeY = margin;
  } else {
    targetEdgeY = worldSize - margin;
  }

  const fleeAngle = Math.atan2(targetEdgeY - options.bossY, targetEdgeX - options.bossX);
  return {
    triggered: true,
    fleeAngle,
    targetEdgeX,
    targetEdgeY,
  };
}

/**
 * Evaluates a hit against Kadyrov:
 * - If he is hiding unrevealed at the Rosněfť station while the Green-Screen Hologram is active,
 *   shots at the hologram deal 0 real HP damage.
 * - If he has Ego Shield layers from Tactical Pushups, any single hit shatters 1 layer (`1 hit = -1 layer`)
 *   while dealing chip damage.
 * - If he is trapped inside his Remotely Disabled Cybertruck (`Vzdáleně deaktivováno výrobcem`),
 *   he takes +65% weakspot damage!
 * - If he is flat on his back from a Prada Boot Slip, he takes +45% weakspot damage!
 */
export function evaluateKadyrovHit(input: KadyrovHitEvaluationInput): KadyrovHitEvaluationResult {
  if (input.hologramActiveAndUnrevealed) {
    return {
      finalDamage: 0,
      nextEgoShieldLayers: input.egoShieldLayers,
      poppedEgoShield: false,
      blockedByHologram: true,
      isWeakspotHit: false,
    };
  }

  if (input.egoShieldLayers > 0) {
    return {
      finalDamage: 0,
      nextEgoShieldLayers: Math.max(0, input.egoShieldLayers - 1),
      poppedEgoShield: true,
      blockedByHologram: false,
      isWeakspotHit: false,
    };
  }

  let mult = 1.0;
  let isWeakspotHit = false;
  if (input.cybertruckTrapped) {
    mult *= KADYROV_CYBERTRUCK_TRAPPED_DMG_MULT;
    isWeakspotHit = true;
  } else if (input.pradaSlipStunned) {
    mult *= KADYROV_PRADA_SLIP_DMG_MULT;
    isWeakspotHit = true;
  }

  return {
    finalDamage: Math.max(1, Math.round(input.rawDamage * mult)),
    nextEgoShieldLayers: 0,
    poppedEgoShield: false,
    blockedByHologram: false,
    isWeakspotHit,
  };
}
