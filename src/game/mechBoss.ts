import { getLocale, pick, type Locale } from "./i18n";
import { MECH_COPY } from "./i18n/bosses";

export type MechPhase = "normal" | "overdrive" | "critical";

export type MechAttackKind =
  "mini_nuke" | "rocket_salvo" | "vulcan_sweep" | "table_slam" | "redline_nova";

export interface MiniNukeZone {
  x: number;
  y: number;
  radius: number;
  delay: number;
  maxDelay: number;
  detonated: boolean;
  falloutLife: number;
  maxFalloutLife: number;
  tickCd: number;
}

export interface MechAttackTuning {
  windupSec: number;
  cooldownSec: number;
  bannerText: string;
  floaterText: string;
  color: string;
}

export const MECH_DISPLAY_HEIGHT = 256;
export const MECH_HITBOX_RATIO = 0.44;
export const MECH_OVERDRIVE_HP_RATIO = 0.55;
export const MECH_CRITICAL_HP_RATIO = 0.25;
export const MINI_NUKE_BLAST_RADIUS = 96;
export const MINI_NUKE_FALLOUT_RADIUS = 84;
export const MINI_NUKE_FALLOUT_DURATION = 5.2;
export const TABLE_SLAM_INNER_RADIUS = 135;
export const TABLE_SLAM_OUTER_RADIUS = 235;

export function resolveMechPhase(hp: number, maxHp: number): MechPhase {
  if (maxHp <= 0) return "normal";
  const ratio = hp / maxHp;
  if (ratio <= MECH_CRITICAL_HP_RATIO) return "critical";
  if (ratio <= MECH_OVERDRIVE_HP_RATIO) return "overdrive";
  return "normal";
}

export function getMechAttackTuning(
  attack: MechAttackKind,
  phase: MechPhase,
  locale: Locale = getLocale(),
): MechAttackTuning {
  const fast = phase === "critical" ? 0.8 : phase === "overdrive" ? 0.9 : 1;
  const bannerText = pick(MECH_COPY.banners[attack], locale);
  const floaterText = pick(MECH_COPY.floaters[attack], locale);
  switch (attack) {
    case "mini_nuke":
      return {
        windupSec: Number((1.15 * fast).toFixed(2)),
        cooldownSec: Number((4.8 * fast).toFixed(2)),
        bannerText,
        floaterText,
        color: "#bef264",
      };
    case "table_slam":
      return {
        windupSec: Number((0.92 * fast).toFixed(2)),
        cooldownSec: Number((4.4 * fast).toFixed(2)),
        bannerText,
        floaterText,
        color: "#facc15",
      };
    case "rocket_salvo":
      return {
        windupSec: Number((0.72 * fast).toFixed(2)),
        cooldownSec: Number((3.6 * fast).toFixed(2)),
        bannerText,
        floaterText,
        color: "#ff4d4d",
      };
    case "vulcan_sweep":
      return {
        windupSec: Number((0.58 * fast).toFixed(2)),
        cooldownSec: Number((3.1 * fast).toFixed(2)),
        bannerText,
        floaterText,
        color: "#ff9e00",
      };
    case "redline_nova":
      return {
        windupSec: Number((0.82 * fast).toFixed(2)),
        cooldownSec: Number((4.2 * fast).toFixed(2)),
        bannerText,
        floaterText,
        color: "#ff2e42",
      };
  }
}

/**
 * Deterministic, fun attack rotation so Putin's battle mech cycles through its full
 * arsenal without repeating the exact same attack twice in a row.
 * Guarantees Mini-Nukes appear early (first or second attack) and scales in Overdrive!
 */
export function selectNextMechAttack(
  attackIndex: number,
  lastAttack: MechAttackKind | null,
  phase: MechPhase,
  distToPlayer: number,
): MechAttackKind {
  // Always open with a dramatic signature sequence:
  // 0 -> mini_nuke (showcases the iconic small atomic explosions immediately!)
  // 1 -> vulcan_sweep
  // 2 -> table_slam (if close) or rocket_salvo
  if (attackIndex === 0) return "mini_nuke";
  if (attackIndex === 1) return "vulcan_sweep";

  const pool: MechAttackKind[] =
    phase === "normal"
      ? ["mini_nuke", "rocket_salvo", "vulcan_sweep", "table_slam"]
      : ["mini_nuke", "redline_nova", "table_slam", "rocket_salvo", "vulcan_sweep"];

  // Favor Table Stomp when Pavel closes inside 240px and we didn't just stomp
  if (distToPlayer < 240 && lastAttack !== "table_slam" && attackIndex % 2 === 0) {
    return "table_slam";
  }

  // Favor Mini-Nukes every 3rd rotation in overdrive/critical so atomic clouds stay central to the fight
  if (phase !== "normal" && attackIndex % 3 === 0 && lastAttack !== "mini_nuke") {
    return "mini_nuke";
  }

  let pick = pool[attackIndex % pool.length]!;
  if (pick === lastAttack) {
    pick = pool[(attackIndex + 1) % pool.length]!;
  }
  return pick;
}

function clampCoord(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Computes a fair, readable pattern of 3 to 5 Small Atomic Explosion drop zones:
 * - Zone 0 targets Pavel's predicted position (slight lead) with a full 1.15s warning
 * - Flanking zones form an asymmetric danger ring around Pavel/mech with clean dodge corridors
 * - Staggered detonation delays (0.14s apart) create a thrilling sequential mushroom-cloud cascade!
 */
export function computeMiniNukeTargets(
  playerX: number,
  playerY: number,
  playerVx: number,
  playerVy: number,
  mechX: number,
  mechY: number,
  phase: MechPhase,
  seed: number,
  worldSize = 3600,
): MiniNukeZone[] {
  const count = phase === "critical" ? 5 : phase === "overdrive" ? 4 : 3;
  const baseDelay = phase === "critical" ? 0.98 : phase === "overdrive" ? 1.06 : 1.18;
  const radius = phase === "critical" ? MINI_NUKE_BLAST_RADIUS + 8 : MINI_NUKE_BLAST_RADIUS;
  const margin = 150;
  const maxC = worldSize - margin;

  // Mild velocity lead clamped to 70px so player can always sprint or Flannel-Stealth out
  const leadX = Math.max(-70, Math.min(70, playerVx * 0.35));
  const leadY = Math.max(-70, Math.min(70, playerVy * 0.35));
  const primaryX = clampCoord(playerX + leadX, margin, maxC);
  const primaryY = clampCoord(playerY + leadY, margin, maxC);

  const zones: MiniNukeZone[] = [
    {
      x: primaryX,
      y: primaryY,
      radius,
      delay: baseDelay,
      maxDelay: baseDelay,
      detonated: false,
      falloutLife: MINI_NUKE_FALLOUT_DURATION,
      maxFalloutLife: MINI_NUKE_FALLOUT_DURATION,
      tickCd: 0,
    },
  ];

  const baseAngle = Math.atan2(playerY - mechY, playerX - mechX) + (seed % 5) * 0.42;
  const flankCount = count - 1;
  for (let i = 0; i < flankCount; i++) {
    // Space flanking nukes around Pavel at 175-225px so wide safe lanes exist between craters
    const ang = baseAngle + ((i + 0.5) / flankCount) * Math.PI * 2;
    const dist = 175 + ((seed + i * 19) % 45);
    const fx = clampCoord(primaryX + Math.cos(ang) * dist, margin, maxC);
    const fy = clampCoord(primaryY + Math.sin(ang) * dist, margin, maxC);
    const delay = Number((baseDelay + (i + 1) * 0.16).toFixed(2));
    zones.push({
      x: fx,
      y: fy,
      radius: Math.round(radius * 0.94),
      delay,
      maxDelay: delay,
      detonated: false,
      falloutLife: MINI_NUKE_FALLOUT_DURATION,
      maxFalloutLife: MINI_NUKE_FALLOUT_DURATION,
      tickCd: 0,
    });
  }

  return zones;
}

export function isPointInMiniNukeBlast(
  px: number,
  py: number,
  nx: number,
  ny: number,
  radius: number,
): boolean {
  const dx = px - nx;
  const dy = py - ny;
  return dx * dx + dy * dy <= radius * radius;
}

export function computeMiniNukeDamage(
  distFromCenter: number,
  radius: number,
  damageScale: number,
  phase: MechPhase,
): number {
  if (distFromCenter > radius) return 0;
  const falloff = 1 - (distFromCenter / Math.max(1, radius)) * 0.35;
  const base = phase === "critical" ? 30 : phase === "overdrive" ? 27 : 24;
  return Math.round(base * falloff * Math.max(0.75, damageScale));
}

export function computeRedlineNovaAngles(phase: MechPhase, volleyIdx: number): number[] {
  const count = phase === "critical" ? 16 : phase === "overdrive" ? 12 : 10;
  const twist = (volleyIdx % 4) * (Math.PI / count);
  const angles: number[] = [];
  for (let i = 0; i < count; i++) {
    angles.push(twist + (i / count) * Math.PI * 2);
  }
  return angles;
}

export type MechStaggerKind =
  "none" | "bunker_wifi_emp_jam" | "bunker_emp_jam" | "table_decoy_trip" | "table_trip";

export const MECH_EMP_JAM_STAGGER_SEC = 2.5;
export const MECH_EMP_JAM_DURATION_SEC = MECH_EMP_JAM_STAGGER_SEC;
export const MECH_TABLE_TRIP_STAGGER_SEC = 2.5;
export const MECH_TABLE_TRIP_DURATION_SEC = MECH_TABLE_TRIP_STAGGER_SEC;
export const MECH_STAGGER_COOLDOWN_SEC = 4.0;
export const MECH_STAGGER_VULN_MULT = 1.5; // +50% damage taken during EMP jam or table trip
export const MECH_STAGGER_BATTERY_REFUND = 0.4;
export const MECH_TABLE_TRIP_BATTERY_REFUND = MECH_STAGGER_BATTERY_REFUND;
export const MECH_RELAY_PYLON_BONUS_SEC = 1.5;
export const RELAY_PYLON_RADIUS = 24;

export function getMechBossTitle(
  phase: MechPhase,
  staggerKind: MechStaggerKind | null = "none",
  locale: Locale = getLocale(),
): string {
  if (staggerKind === "bunker_wifi_emp_jam" || staggerKind === "bunker_emp_jam") {
    return pick(MECH_COPY.barEmpJam, locale);
  }
  if (staggerKind === "table_decoy_trip" || staggerKind === "table_trip") {
    return pick(MECH_COPY.barTableTrip, locale);
  }
  switch (phase) {
    case "critical":
      return pick(MECH_COPY.barP3, locale);
    case "overdrive":
      return pick(MECH_COPY.barP2, locale);
    default:
      return pick(MECH_COPY.barP1, locale);
  }
}

export interface MechEmpJamCheck {
  activeAttack: MechAttackKind | null;
  windupRemainingSec: number;
  staggerTimerSec: number;
  distanceToAmbushPx: number;
  ambushRadiusPx: number;
}

/**
 * Triggers `BUNKER WI-FI EMP JAM!` when Pavel detonates an Article 5 Ambush while
 * Mecha-Vlad MK-Z is winding up `mini_nuke`, `vulcan_sweep`, or `redline_nova`,
 * severing Body Double #4's Kremlin Bunker Wi-Fi uplink for 2.5s (+50% damage, +40% battery).
 */
export function canTriggerMechEmpJam(
  optsOrAttack: MechEmpJamCheck | MechAttackKind | null,
  alreadyStaggered = false,
  onCooldown = false,
): boolean {
  if (typeof optsOrAttack === "object" && optsOrAttack !== null) {
    if (optsOrAttack.staggerTimerSec > 0) return false;
    if (optsOrAttack.windupRemainingSec <= 0 || !optsOrAttack.activeAttack) return false;
    const isJammableWindup =
      optsOrAttack.activeAttack === "mini_nuke" ||
      optsOrAttack.activeAttack === "vulcan_sweep" ||
      optsOrAttack.activeAttack === "redline_nova";
    if (!isJammableWindup) return false;
    return optsOrAttack.distanceToAmbushPx <= optsOrAttack.ambushRadiusPx + 60;
  }
  if (alreadyStaggered || onCooldown || !optsOrAttack) return false;
  return (
    optsOrAttack === "mini_nuke" ||
    optsOrAttack === "vulcan_sweep" ||
    optsOrAttack === "redline_nova"
  );
}

export interface MechTableTripCheck {
  activeAttack: MechAttackKind | null;
  staggerTimerSec: number;
  distanceBetweenMechAndDecoyPx: number;
  tableOuterRadiusPx?: number;
}

/**
 * Triggers `20M TABLE TRIP!` when Mecha-Vlad executes a 20m Kremlin Table Stomp
 * onto an active Washing Machine Decoy inside its shockwave radius.
 */
export function canTriggerMechTableTrip(
  optsOrAttack: MechTableTripCheck | MechAttackKind | null,
  alreadyStaggered = false,
  onCooldown = false,
  decoyActive = true,
  distanceToDecoyPx = 0,
): boolean {
  if (typeof optsOrAttack === "object" && optsOrAttack !== null) {
    if (optsOrAttack.staggerTimerSec > 0) return false;
    if (optsOrAttack.activeAttack !== "table_slam") return false;
    const maxR = optsOrAttack.tableOuterRadiusPx ?? TABLE_SLAM_OUTER_RADIUS;
    return optsOrAttack.distanceBetweenMechAndDecoyPx <= maxR;
  }
  if (alreadyStaggered || onCooldown || !decoyActive) return false;
  if (optsOrAttack !== "table_slam") return false;
  return distanceToDecoyPx <= TABLE_SLAM_OUTER_RADIUS;
}

export function isFalloutClearedByAmbush(
  zoneX: number,
  zoneY: number,
  zoneRadius: number,
  ambushX: number,
  ambushY: number,
  ambushRadius: number,
): boolean {
  const dx = zoneX - ambushX;
  const dy = zoneY - ambushY;
  const clearDist = ambushRadius + zoneRadius * 0.65;
  return dx * dx + dy * dy <= clearDist * clearDist;
}

export function getMechDamageTakenMultiplier(
  staggerTimerOrKind: number | MechStaggerKind | null,
  _activePylons = 0,
): number {
  if (typeof staggerTimerOrKind === "number") {
    return staggerTimerOrKind > 0 ? MECH_STAGGER_VULN_MULT : 1.0;
  }
  return staggerTimerOrKind && staggerTimerOrKind !== "none" ? MECH_STAGGER_VULN_MULT : 1.0;
}

export interface RelayPylonCoord {
  x: number;
  y: number;
}

/**
 * Computes 2 flanking Kremlin Bunker Signal Relay Pylon positions when Mecha-Vlad
 * enters Overdrive (<= 55% HP). Smashing a pylon drops an EMP Battery Surge and
 * shocks Body Double #4's cockpit.
 */
export function computeRelayPylonPositions(
  mechX: number,
  mechY: number,
  worldSize = 3600,
): readonly [RelayPylonCoord, RelayPylonCoord] {
  const margin = 180;
  const maxC = worldSize - margin;
  return [
    {
      x: clampCoord(mechX - 210, margin, maxC),
      y: clampCoord(mechY - 120, margin, maxC),
    },
    {
      x: clampCoord(mechX + 210, margin, maxC),
      y: clampCoord(mechY + 120, margin, maxC),
    },
  ];
}

const MECH_QUOTES: Record<MechAttackKind, readonly string[]> = {
  mini_nuke: [
    "RED LINE #47 CROSSED! MINI-NUKES!",
    "REAL PUTIN ORDERED THIS FROM HIS BUNKER!",
    "DOUBLE #4 PRESSING THE RED BUTTON!",
    "SPECIAL NUCLEAR OPERATION!",
  ],
  table_slam: [
    "STAY 20 METERS FROM THE BUNKER!",
    "KREMLIN HYDRAULIC TABLE STOMP!",
    "REAL BOSS STILL LOCKED UNDERGROUND!",
  ],
  rocket_salvo: [
    "SARMAT ROCKETS LOCKED!",
    "BUNKER WI-FI AT 1 BAR! FIRING ALL PODS!",
    "DOUBLE #4 DOES THE DIRTY WORK!",
  ],
  vulcan_sweep: [
    "ROTARY VULCANS SPINNING UP!",
    "PAID EXTRA RUBLES FOR FRONTLINE DUTY!",
    "UNLIMITED SOVIET BRASS!",
  ],
  redline_nova: [
    "REACTOR CRITICAL! BUNKER PHONE DEAD!",
    "FEEL DOUBLE #4'S MELTDOWN!",
    "TOO SCARED TO COME HIMSELF—SO I NUKE!",
  ],
};

const MECH_IDLE_TAUNTS: readonly string[] = [
  "REAL PUTIN WAS TOO COWARDLY TO LEAVE HIS BUNKER!",
  "I AM ONLY PUTIN DOUBLE #4! STOP SHOOTING THE GLASS!",
  "REAL BOSS WATCHING FROM 100M UNDER RUSSIA!",
  "BUNKER SIGNAL WEAK! DEPLOYING MINI-NUKES ANYWAY!",
  "BANQUET VLAD DOES NOT GET HAZARD PAY FOR THIS!",
];

const MECH_DEFEAT_CALLOUTS: readonly string[] = [
  "BODY DOUBLE #4 EJECTED! REAL PUTIN STILL COWARDING IN HIS RUSSIAN BUNKER!",
  "SILICONE MASK PEELED OFF: JUST DOUBLE #4! REAL BOSS REFUSES TO LEAVE BUNKER!",
  "DECOY #4 SCRAPPED! REAL PUTIN TOO SCARED TO STEP OUTSIDE RUSSIA!",
];

export function getMechAttackQuote(
  attack: MechAttackKind,
  seed: number,
  locale: Locale = getLocale(),
): string {
  const list = pick(MECH_COPY.quotes[attack], locale);
  return list[Math.abs(seed) % list.length]!;
}

export function getMechIdleTaunt(seed: number, locale: Locale = getLocale()): string {
  const list = pick(MECH_COPY.idleTaunts, locale);
  return list[Math.abs(seed) % list.length]!;
}

export function getMechDoubleExposeCallout(seed: number, locale: Locale = getLocale()): string {
  const list = pick(MECH_COPY.defeatCallouts, locale);
  return list[Math.abs(seed) % list.length]!;
}
