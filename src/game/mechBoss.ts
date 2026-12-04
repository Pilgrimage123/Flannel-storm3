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

export function getMechAttackTuning(attack: MechAttackKind, phase: MechPhase): MechAttackTuning {
  const fast = phase === "critical" ? 0.8 : phase === "overdrive" ? 0.9 : 1;
  switch (attack) {
    case "mini_nuke":
      return {
        windupSec: Number((1.15 * fast).toFixed(2)),
        cooldownSec: Number((4.8 * fast).toFixed(2)),
        bannerText: "[NUKE] MINI-NUKE RED BUTTON PRESSED! EVADE YELLOW FALLOUT ZONES!",
        floaterText: "[NUKE] RED LINE! MINI-NUKES!",
        color: "#bef264",
      };
    case "table_slam":
      return {
        windupSec: Number((0.92 * fast).toFixed(2)),
        cooldownSec: Number((4.4 * fast).toFixed(2)),
        bannerText: "[!] 20-METER KREMLIN TABLE STOMP! CLEAR THE SHOCKWAVE!",
        floaterText: "[!] 20M TABLE STOMP!",
        color: "#facc15",
      };
    case "rocket_salvo":
      return {
        windupSec: Number((0.72 * fast).toFixed(2)),
        cooldownSec: Number((3.6 * fast).toFixed(2)),
        bannerText: "[!] SARMAT SHOULDER ROCKET BARRAGE LOCKED!",
        floaterText: "[!] SARMAT SALVO!",
        color: "#ff4d4d",
      };
    case "vulcan_sweep":
      return {
        windupSec: Number((0.58 * fast).toFixed(2)),
        cooldownSec: Number((3.1 * fast).toFixed(2)),
        bannerText: "[!] ROTARY VULCAN LASER SWEEP!",
        floaterText: "[!] VULCAN SPIN-UP!",
        color: "#ff9e00",
      };
    case "redline_nova":
      return {
        windupSec: Number((0.82 * fast).toFixed(2)),
        cooldownSec: Number((4.2 * fast).toFixed(2)),
        bannerText: "[NUKE] REACTOR TANTRUM NOVA! WEAVE THROUGH WARHEAD RING!",
        floaterText: "[NUKE] NUCLEAR TANTRUM!",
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

const MECH_QUOTES: Record<MechAttackKind, readonly string[]> = {
  mini_nuke: [
    "RED LINE #47 CROSSED! MINI-NUKES!",
    "BEHOLD POCKET ATOMIC DIPLOMACY!",
    "SPECIAL NUCLEAR OPERATION!",
    "PRESSING THE BIG RED BUTTON!",
  ],
  table_slam: [
    "STAY 20 METERS FROM MY TABLE!",
    "KREMLIN HYDRAULIC STOMP!",
    "NO FLANNEL INSIDE THE BUNKER!",
  ],
  rocket_salvo: [
    "SARMAT ROCKETS LOCKED!",
    "WASHING-MACHINE CHIPS ONLINE!",
    "LAUNCHING ALL SHOULDER PODS!",
  ],
  vulcan_sweep: [
    "ROTARY VULCANS SPINNING UP!",
    "SUPPRESS THAT FLANNEL!",
    "UNLIMITED SOVIET BRASS!",
  ],
  redline_nova: [
    "REACTOR CRITICAL! MAX OVERDRIVE!",
    "FEEL THE KREMLIN MELTDOWN!",
    "TOTAL BUNKER TANTRUM!",
  ],
};

export function getMechAttackQuote(attack: MechAttackKind, seed: number): string {
  const list = MECH_QUOTES[attack];
  return list[Math.abs(seed) % list.length]!;
}
