import { getLocale, pick, type Locale } from "./i18n";
import { VOLOKOV_QUOTES_I18N } from "./i18n/bosses";

export type VolokovStage = "truck" | "dismounted";

export type VolokovPhase = "normal" | "overdrive" | "dismounted";

export type VolokovAttackKind =
  | "katyusha_barrage"
  | "blinding_smoke"
  | "wolf_dash_salvo"
  | "nu_pogodi_hurricane"
  | "cigar_toss"
  | "shoulder_tube"
  | "wolf_pounce";

export interface KatyushaTargetSpec {
  x: number;
  y: number;
  radius: number;
  delay: number;
  kind?: "rocket" | "cigar";
}

export interface KatyushaStrikeZone {
  id: number;
  x: number;
  y: number;
  radius: number;
  elapsed: number;
  duration: number;
  launchX: number;
  launchY: number;
  kind: "rocket" | "cigar";
}

export interface SmokeCloudSpec {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  duration: number;
}

export interface SmokeCloudZone {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  elapsed: number;
  duration: number;
  tickTimer: number;
}

export interface VolokovTruckWreck {
  x: number;
  y: number;
  face: -1 | 1;
  elapsed: number;
  duration: number;
}

/** Display height for General Volokov's 6x6 Katyusha BM-13 truck & Wolf Commander */
export const VOLOKOV_DISPLAY_HEIGHT = 232;
export const VOLOKOV_HITBOX_RATIO = 0.44;
export const VOLOKOV_DISMOUNT_DISPLAY_HEIGHT = 128;
export const VOLOKOV_DISMOUNT_HITBOX_RATIO = 0.56;

export const VOLOKOV_OVERDRIVE_RATIO = 0.65;
export const VOLOKOV_DISMOUNT_RATIO = 0.35;

export const KATYUSHA_STRIKE_RADIUS = 88;
export const KATYUSHA_MIN_DELAY = 1.05;
export const KATYUSHA_CORRIDOR_STEP_DELAY = 0.16;
export const CIGAR_TOSS_RADIUS = 74;

export const SMOKE_CLOUD_RADIUS = 114;
export const SMOKE_CLOUD_DURATION = 6.8;
export const SMOKE_MAX_BLIND_INTENSITY = 0.55;
export const SMOKE_BLIND_LINGER_SEC = 1.2;
export const SMOKE_TICK_INTERVAL_SEC = 0.45;
export const SMOKE_AMBUSH_CLEAR_RADIUS = 320;

export const VOLOKOV_STAGGER_DURATION_SEC = 2.5;
export const VOLOKOV_STAGGER_DAMAGE_MUL = 1.5;
export const VOLOKOV_STAGGER_COOLDOWN_SEC = 8.0;
export const VOLOKOV_STAGGER_BATTERY_REFUND = 0.35;
export const VOLOKOV_WRECK_DURATION_SEC = 2.5;

const VOLOKOV_QUOTES: Record<VolokovAttackKind, readonly string[]> = {
  katyusha_barrage: [
    "НУ, ПОГОДИ! JEN POČKEJ, ZAJÍCI! КАТЮША, ОГОНЬ!",
    "STALIN'S ORGAN PLAYS FOR YOU, FLANNEL HARE!",
    "ROLLING KATYUSHA CARPET! НУ, ПАВЕЛ, ПОГОДИ!",
  ],
  blinding_smoke: [
    "*PUFF* CHOKE ON SOVIET BELOMORKANAL SMOKE!",
    "WHERE ARE YOUR GLASSES NOW, ZAJÍCI?! *COUGH*",
    "SMOKESCREEN! TRY DODGING THROUGH MY TOBACCO FOG!",
  ],
  wolf_dash_salvo: [
    "6x6 KATYUSHA DRIFT! OUT OF MY WAY, ZAJÍCI!",
    "FULL THROTTLE! NO HARE OUTRUNS GENERAL VOLOKOV!",
    "BEEP BEEP! SOVIET CARTOON EXPRESS COMING THROUGH!",
  ],
  nu_pogodi_hurricane: [
    "НУ, ПОГОДИИИ!! ALL RAILS FIRE AT ONCE!",
    "360° KATYUSHA HURRICANE & DOUBLE CIGARETTE OVERDRIVE!",
    "THIS EPISODE ENDS WITH BOOM, ZAJÍCI!",
  ],
  cigar_toss: [
    "*PUFF* CATCH MY BELOMORKANAL CIGARS, ZAJÍCI!",
    "NO TRUCK? NO PROBLEM — EAT LIT TOBACCO BOMBS!",
    "SMOKING SECTION ONLY! *COUGH* НУ, ПОГОДИ!",
  ],
  shoulder_tube: [
    "SHOULDER-FIRED KATYUSHA TUBE! HOLD STILL, HARE!",
    "PORTABLE STALIN'S ORGAN! THREE RAILS TO YOUR FACE!",
    "JEN POČKEJ, ZAJÍCI! DIRECT ROCKET SALVO!",
  ],
  wolf_pounce: [
    "НУ, ПОГОДИИИ! WOLF POUNCE EXPRESS!",
    "I'LL CATCH YOU ON FOOT, FLANNEL HARE!",
    "GRRR! NO WASHING MACHINE CAN STOP ME!",
  ],
};

export function resolveVolokovPhase(hp: number, maxHp: number): VolokovPhase {
  const safeMax = Math.max(1, maxHp);
  const ratio = Math.max(0, hp) / safeMax;
  if (ratio <= VOLOKOV_DISMOUNT_RATIO) return "dismounted";
  if (ratio <= VOLOKOV_OVERDRIVE_RATIO) return "overdrive";
  return "normal";
}

export function resolveVolokovStage(hp: number, maxHp: number): VolokovStage {
  return resolveVolokovPhase(hp, maxHp) === "dismounted" ? "dismounted" : "truck";
}

export function isVolokovChargeAttack(attack: VolokovAttackKind | null | undefined): boolean {
  return attack === "wolf_dash_salvo" || attack === "wolf_pounce";
}

export function canTriggerVolokovStagger(
  attack: VolokovAttackKind | null | undefined,
  staggerTimer: number,
  staggerCooldown: number,
): boolean {
  return isVolokovChargeAttack(attack) && staggerTimer <= 0 && staggerCooldown <= 0;
}

/**
 * Deterministic attack selector for General Volokov.
 * Stage 1 (truck) cycles Katyusha rolling carpets, pure tobacco smoke walls, drift charges, and Overdrive hurricanes.
 * Stage 2 (dismounted) cycles Wolf Pounces, Belomorkanal Cigar Tosses, and Shoulder-Fired Katyusha Tubes.
 */
export function selectNextVolokovAttack(
  cycleCount: number,
  lastAttack: VolokovAttackKind | null,
  phase: VolokovPhase,
  distToTarget: number,
): VolokovAttackKind {
  if (phase === "dismounted") {
    const dismountOrder: VolokovAttackKind[] = [
      "wolf_pounce",
      "cigar_toss",
      "shoulder_tube",
      "wolf_pounce",
      "cigar_toss",
    ];
    if (distToTarget > 320 && lastAttack !== "wolf_pounce" && cycleCount % 3 === 2) {
      return "wolf_pounce";
    }
    let candidate = dismountOrder[cycleCount % dismountOrder.length]!;
    if (candidate === lastAttack) {
      candidate = dismountOrder[(cycleCount + 1) % dismountOrder.length]!;
    }
    return candidate;
  }

  if (cycleCount === 0) return "katyusha_barrage";
  if (cycleCount === 1 && lastAttack !== "blinding_smoke") return "blinding_smoke";

  const order: VolokovAttackKind[] =
    phase === "overdrive"
      ? [
          "katyusha_barrage",
          "blinding_smoke",
          "wolf_dash_salvo",
          "nu_pogodi_hurricane",
          "katyusha_barrage",
        ]
      : ["katyusha_barrage", "blinding_smoke", "wolf_dash_salvo", "katyusha_barrage"];

  if (distToTarget > 360 && lastAttack !== "wolf_dash_salvo" && cycleCount % 3 === 2) {
    return "wolf_dash_salvo";
  }

  let candidate = order[cycleCount % order.length]!;
  if (candidate === lastAttack) {
    candidate = order[(cycleCount + 1) % order.length]!;
  }
  return candidate;
}

export function getVolokovAttackTuning(
  attack: VolokovAttackKind,
  phase: VolokovPhase,
): { windupSec: number; activeSec: number; cooldownSec: number } {
  const speedMul = phase === "dismounted" ? 0.8 : phase === "overdrive" ? 0.86 : 1.0;

  switch (attack) {
    case "katyusha_barrage":
      return {
        windupSec: Number((0.76 * speedMul).toFixed(2)),
        activeSec: Number((1.15 * speedMul).toFixed(2)),
        cooldownSec: Number((2.05 * speedMul).toFixed(2)),
      };
    case "blinding_smoke":
      return {
        windupSec: Number((0.68 * speedMul).toFixed(2)),
        activeSec: Number((0.9 * speedMul).toFixed(2)),
        cooldownSec: Number((1.9 * speedMul).toFixed(2)),
      };
    case "wolf_dash_salvo":
      return {
        windupSec: Number((0.92 * speedMul).toFixed(2)),
        activeSec: Number((1.25 * speedMul).toFixed(2)),
        cooldownSec: Number((1.95 * speedMul).toFixed(2)),
      };
    case "nu_pogodi_hurricane":
      return {
        windupSec: Number((0.88 * speedMul).toFixed(2)),
        activeSec: Number((1.35 * speedMul).toFixed(2)),
        cooldownSec: Number((2.15 * speedMul).toFixed(2)),
      };
    case "cigar_toss":
      return {
        windupSec: Number((0.62 * speedMul).toFixed(2)),
        activeSec: Number((0.85 * speedMul).toFixed(2)),
        cooldownSec: Number((1.75 * speedMul).toFixed(2)),
      };
    case "shoulder_tube":
      return {
        windupSec: Number((0.72 * speedMul).toFixed(2)),
        activeSec: Number((0.75 * speedMul).toFixed(2)),
        cooldownSec: Number((1.7 * speedMul).toFixed(2)),
      };
    case "wolf_pounce":
      return {
        windupSec: Number((0.82 * speedMul).toFixed(2)),
        activeSec: Number((0.95 * speedMul).toFixed(2)),
        cooldownSec: Number((1.65 * speedMul).toFixed(2)),
      };
  }
}

export function getVolokovAttackQuote(
  attack: VolokovAttackKind,
  index: number,
  locale: Locale = getLocale(),
): string {
  const list = pick(VOLOKOV_QUOTES_I18N[attack], locale);
  return list[Math.abs(Math.floor(index)) % list.length]!;
}

/**
 * Computes a Rolling Katyusha Carpet: a staggered 6-zone linear corridor aimed along Pavel's
 * movement vector (or Volokov's line of fire if Pavel is stationary) with 0.16s cascading impacts.
 * In Overdrive (<=65% HP), adds a second 4-zone crossing corridor for dramatic BM-13 saturation.
 */
export function computeKatyushaBarrageTargets(
  targetX: number,
  targetY: number,
  targetVx: number,
  targetVy: number,
  volokovX: number,
  volokovY: number,
  phase: VolokovPhase,
  cycleSeed = 0,
  worldSize = 3600,
): KatyushaTargetSpec[] {
  const margin = 150;
  const clamp = (v: number) => Math.max(margin, Math.min(worldSize - margin, Math.round(v)));

  const speed = Math.hypot(targetVx, targetVy);
  const corridorAngle =
    speed > 25
      ? Math.atan2(targetVy, targetVx)
      : Math.atan2(targetY - volokovY, targetX - volokovX) + (cycleSeed % 2 === 0 ? 1 : -1) * 0.25;

  const cosA = Math.cos(corridorAngle);
  const sinA = Math.sin(corridorAngle);
  const spacing = 108;
  const centerLeadX = targetX + targetVx * 0.35;
  const centerLeadY = targetY + targetVy * 0.35;

  const targets: KatyushaTargetSpec[] = [];
  const primaryCount = 6;
  const half = (primaryCount - 1) * 0.5;

  for (let i = 0; i < primaryCount; i++) {
    const offset = (i - half) * spacing;
    targets.push({
      x: clamp(centerLeadX + cosA * offset),
      y: clamp(centerLeadY + sinA * offset),
      radius: KATYUSHA_STRIKE_RADIUS,
      delay: Number((KATYUSHA_MIN_DELAY + i * KATYUSHA_CORRIDOR_STEP_DELAY).toFixed(2)),
      kind: "rocket",
    });
  }

  // Overdrive adds a second crossing sweep perpendicular to the primary corridor
  if (phase === "overdrive" || phase === "dismounted") {
    const crossAngle = corridorAngle + Math.PI * 0.5;
    const cosC = Math.cos(crossAngle);
    const sinC = Math.sin(crossAngle);
    const crossOffsets = [-1.5, -0.5, 0.5, 1.5];
    for (let i = 0; i < crossOffsets.length; i++) {
      const offset = crossOffsets[i]! * spacing;
      targets.push({
        x: clamp(centerLeadX + cosC * offset),
        y: clamp(centerLeadY + sinC * offset),
        radius: KATYUSHA_STRIKE_RADIUS,
        delay: Number((KATYUSHA_MIN_DELAY + 0.45 + i * KATYUSHA_CORRIDOR_STEP_DELAY).toFixed(2)),
        kind: "rocket",
      });
    }
  }

  return targets;
}

/**
 * Computes 3 bouncing oversized Belomorkanal cigar impact zones for Stage 2 (Dismounted Volokov).
 * Each impact deals mini-blast damage and erupts into a drifting cigarette smoke cloud.
 */
export function computeCigarTossTargets(
  targetX: number,
  targetY: number,
  targetVx: number,
  targetVy: number,
  volokovX: number,
  volokovY: number,
  cycleSeed = 0,
  worldSize = 3600,
): KatyushaTargetSpec[] {
  const margin = 150;
  const clamp = (v: number) => Math.max(margin, Math.min(worldSize - margin, Math.round(v)));
  const aim = Math.atan2(targetY - volokovY, targetX - volokovX);
  const leadX = targetX + targetVx * 0.42;
  const leadY = targetY + targetVy * 0.42;
  const spread = [-0.55, 0, 0.55];
  const targets: KatyushaTargetSpec[] = [];

  for (let i = 0; i < spread.length; i++) {
    const s = spread[i]!;
    const perp = aim + Math.PI * 0.5 + ((cycleSeed % 3) - 1) * 0.08;
    const lateral = s * 165;
    const forward = s === 0 ? 18 : -16;
    targets.push({
      x: clamp(leadX + Math.cos(perp) * lateral + Math.cos(aim) * forward),
      y: clamp(leadY + Math.sin(perp) * lateral + Math.sin(aim) * forward),
      radius: CIGAR_TOSS_RADIUS,
      delay: Number((0.92 + i * 0.14).toFixed(2)),
      kind: "cigar",
    });
  }

  return targets;
}

/**
 * Computes direct-fire multi-rail Katyusha rocket fan angles launched straight from the truck rails.
 */
export function computeKatyushaDirectFanAngles(
  aimAngle: number,
  phase: VolokovPhase,
  volleyIndex = 0,
): number[] {
  const count = phase === "overdrive" ? 7 : 5;
  const totalSpread = phase === "overdrive" ? 0.96 : 0.76;
  const step = count > 1 ? totalSpread / (count - 1) : 0;
  const start = aimAngle - totalSpread * 0.5 + (volleyIndex % 2 === 0 ? 0 : step * 0.25);
  const angles: number[] = [];
  for (let i = 0; i < count; i++) {
    angles.push(Number((start + i * step).toFixed(4)));
  }
  return angles;
}

/**
 * Computes a tight, fast 3-rocket burst for Stage 2's Shoulder-Fired Katyusha Tube.
 */
export function computeShoulderTubeAngles(aimAngle: number): number[] {
  const spread = 0.21;
  return [
    Number((aimAngle - spread).toFixed(4)),
    Number(aimAngle.toFixed(4)),
    Number((aimAngle + spread).toFixed(4)),
  ];
}

/**
 * Computes billowing cigarette smoke clouds exhaled by General Volokov toward Pavel.
 * Clouds drift across the steppe as a pure area-denial tobacco fog wall.
 */
export function computeBlindingSmokeClouds(
  volokovX: number,
  volokovY: number,
  targetX: number,
  targetY: number,
  phase: VolokovPhase,
  cycleSeed = 0,
  worldSize = 3600,
): SmokeCloudSpec[] {
  const count = phase === "overdrive" ? 4 : 3;
  const margin = 140;
  const clamp = (v: number) => Math.max(margin, Math.min(worldSize - margin, Math.round(v)));

  const aim = Math.atan2(targetY - volokovY, targetX - volokovX);
  const dist = Math.hypot(targetX - volokovX, targetY - volokovY);
  const spawnDist = Math.min(180, Math.max(75, dist * 0.42));
  const clouds: SmokeCloudSpec[] = [];

  for (let i = 0; i < count; i++) {
    const spreadOffset = (i - (count - 1) * 0.5) * 0.38 + ((cycleSeed % 3) - 1) * 0.06;
    const angle = aim + spreadOffset;
    const stepOut = spawnDist + (i % 2) * 52;
    const cx = clamp(volokovX + Math.cos(angle) * stepOut);
    const cy = clamp(volokovY + Math.sin(angle) * stepOut);
    const driftSpeed = 48 + (i % 3) * 12;

    clouds.push({
      x: cx,
      y: cy,
      vx: Number((Math.cos(angle) * driftSpeed).toFixed(2)),
      vy: Number((Math.sin(angle) * driftSpeed).toFixed(2)),
      radius: SMOKE_CLOUD_RADIUS + (phase === "overdrive" ? 8 : 0),
      duration: SMOKE_CLOUD_DURATION + (phase === "overdrive" ? 0.6 : 0),
    });
  }

  return clouds;
}

export function isPointInSmokeCloud(
  px: number,
  py: number,
  cloudX: number,
  cloudY: number,
  radius: number,
): boolean {
  return Math.hypot(px - cloudX, py - cloudY) <= radius;
}

export function isSmokeCloudInAmbushBlast(
  cloudX: number,
  cloudY: number,
  cloudRadius: number,
  blastX: number,
  blastY: number,
  clearRadius = SMOKE_AMBUSH_CLEAR_RADIUS,
): boolean {
  return Math.hypot(cloudX - blastX, cloudY - blastY) <= clearRadius + cloudRadius * 0.35;
}

/**
 * Returns normalized [0..SMOKE_MAX_BLIND_INTENSITY] blinding smoke intensity on the HUD/viewport.
 * Capped at 55% so incoming red danger telegraphs remain readable through the tobacco haze.
 * Stepping out leaves a brief lingering haze that clears over SMOKE_BLIND_LINGER_SEC (1.2s).
 */
export function computeSmokeCloudBlindIntensity(
  px: number,
  py: number,
  clouds: ReadonlyArray<{
    x: number;
    y: number;
    radius: number;
    elapsed: number;
    duration: number;
  }>,
  lingerTimer: number,
): number {
  let maxInside = 0;
  for (let i = 0; i < clouds.length; i++) {
    const c = clouds[i]!;
    if (c.elapsed >= c.duration) continue;
    const dist = Math.hypot(px - c.x, py - c.y);
    if (dist <= c.radius) {
      const centerRatio = 1 - dist / Math.max(1, c.radius);
      const lifeFade =
        c.duration - c.elapsed < 0.8 ? Math.max(0.2, (c.duration - c.elapsed) / 0.8) : 1;
      const intensity = (0.42 + centerRatio * (SMOKE_MAX_BLIND_INTENSITY - 0.42)) * lifeFade;
      if (intensity > maxInside) {
        maxInside = intensity;
      }
    }
  }

  const lingerIntensity =
    lingerTimer > 0 ? Math.min(0.48, (lingerTimer / SMOKE_BLIND_LINGER_SEC) * 0.48) : 0;
  return Number(
    Math.max(0, Math.min(SMOKE_MAX_BLIND_INTENSITY, Math.max(maxInside, lingerIntensity))).toFixed(
      3,
    ),
  );
}

export function computeSmokeTickDamage(damageScale: number, phase: VolokovPhase): number {
  const base = phase === "dismounted" ? 8 : phase === "overdrive" ? 8 : 7;
  return Math.max(4, Math.round(base * Math.max(1, damageScale)));
}

export function computeKatyushaBlastDamage(
  distFromCenter: number,
  radius: number,
  damageScale: number,
  phase: VolokovPhase,
  kind: "rocket" | "cigar" = "rocket",
): number {
  if (distFromCenter > radius) return 0;
  const base =
    kind === "cigar" ? 18 : phase === "dismounted" ? 26 : phase === "overdrive" ? 25 : 22;
  const falloff = 1 - (distFromCenter / Math.max(1, radius)) * 0.35;
  return Math.max(9, Math.round(base * falloff * Math.max(1, damageScale)));
}
