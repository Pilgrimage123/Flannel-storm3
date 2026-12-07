export type VolokovStage = "truck" | "dismounted";

export type VolokovPhase = "normal" | "overdrive" | "critical" | "dismounted";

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
  kind?: "rocket" | "cigar";
}

export interface VolokovTruckWreck {
  x: number;
  y: number;
  face: -1 | 1;
  elapsed: number;
  duration: number;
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

/** Display height for General Volokov's 6x6 Katyusha BM-13 truck & Wolf Commander */
export const VOLOKOV_DISPLAY_HEIGHT = 232;
export const VOLOKOV_HITBOX_RATIO = 0.44;
export const VOLOKOV_DISMOUNT_DISPLAY_HEIGHT = 172;
export const VOLOKOV_DISMOUNT_HITBOX_RATIO = 0.42;
export const VOLOKOV_WRECK_DURATION_SEC = 2.5;

export const VOLOKOV_STAGGER_DURATION_SEC = 2.5;
export const VOLOKOV_STAGGER_COOLDOWN_SEC = 7.5;
export const VOLOKOV_STAGGER_DAMAGE_MUL = 1.5;
export const VOLOKOV_STAGGER_BATTERY_REFUND = 0.35;

export const KATYUSHA_STRIKE_RADIUS = 92;
export const KATYUSHA_MIN_DELAY = 1.05;

export const SMOKE_CLOUD_RADIUS = 116;
export const SMOKE_CLOUD_DURATION = 7.2;
export const SMOKE_BLIND_LINGER_SEC = 2.4;
export const SMOKE_TICK_INTERVAL_SEC = 0.45;
export const SMOKE_AMBUSH_CLEAR_RADIUS = 240;

const VOLOKOV_QUOTES: Record<VolokovAttackKind, readonly string[]> = {
  katyusha_barrage: [
    "НУ, ПОГОДИ! JEN POČKEJ, ZAJÍCI! КАТЮША, ОГОНЬ!",
    "STALIN'S ORGAN PLAYS FOR YOU, FLANNEL HARE!",
    "EAT RED-STAR ROCKETS! НУ, ПАВЕЛ, ПОГОДИ!",
  ],
  blinding_smoke: [
    "*PUFF* CHOKE ON SOVIET BELOMORKANAL SMOKE!",
    "WHERE ARE YOUR GLASSES NOW, ZAJÍCI?! *COUGH*",
    "SMOKESCREEN! TRY AIMING THROUGH MY TOBACCO FOG!",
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
  cigar_toss: ["CATCH MY BELOMORKANAL CIGAR, ZAJÍCI!", "*FLICK* FIRE IN THE TOBACCO HOLE!"],
  shoulder_tube: [
    "WHO NEEDS A TRUCK?! SHOULDER KATYUSHA TUBE!",
    "POINT-BLANK SOVIET ROCKET SALVO, ZAJÍCI!",
  ],
  wolf_pounce: ["НУ, ПОГОДИ!! WOLF POUNCE ON FOOT!", "COME HERE, FLANNEL HARE — NO ESCAPE!"],
};

export function resolveVolokovStage(hp: number, maxHp: number): VolokovStage {
  const safeMax = Math.max(1, maxHp);
  return Math.max(0, hp) / safeMax <= 0.35 ? "dismounted" : "truck";
}

export function resolveVolokovPhase(hp: number, maxHp: number): VolokovPhase {
  const safeMax = Math.max(1, maxHp);
  const ratio = Math.max(0, hp) / safeMax;
  if (ratio <= 0.25) return "critical";
  if (ratio <= 0.55) return "overdrive";
  return "normal";
}

export function canTriggerVolokovStagger(
  activeAttack: VolokovAttackKind | null | undefined,
  staggerT: number,
  staggerCd: number,
): boolean {
  if (staggerT > 0 || staggerCd > 0) return false;
  return activeAttack === "wolf_dash_salvo" || activeAttack === "wolf_pounce";
}

export function isSmokeCloudInAmbushBlast(
  cloudX: number,
  cloudY: number,
  cloudRadius: number,
  blastX: number,
  blastY: number,
  clearRadius: number,
): boolean {
  return Math.hypot(cloudX - blastX, cloudY - blastY) <= clearRadius + cloudRadius * 0.55;
}

/**
 * Deterministic attack selector for General Volokov.
 * Opens with a signature Katyusha rocket barrage, follows up with blinding cigarette smoke,
 * and cycles without back-to-back repeats.
 */
export function selectNextVolokovAttack(
  cycleCount: number,
  lastAttack: VolokovAttackKind | null,
  phase: VolokovPhase,
  distToTarget: number,
): VolokovAttackKind {
  if (cycleCount === 0) return "katyusha_barrage";
  if (cycleCount === 1 && lastAttack !== "blinding_smoke") return "blinding_smoke";

  const order: VolokovAttackKind[] =
    phase === "critical"
      ? [
          "katyusha_barrage",
          "blinding_smoke",
          "nu_pogodi_hurricane",
          "wolf_dash_salvo",
          "katyusha_barrage",
          "blinding_smoke",
        ]
      : phase === "overdrive"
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
  const speedMul = phase === "critical" ? 0.72 : phase === "overdrive" ? 0.85 : 1.0;

  switch (attack) {
    case "katyusha_barrage":
      return {
        windupSec: Number((0.75 * speedMul).toFixed(2)),
        activeSec: Number((1.15 * speedMul).toFixed(2)),
        cooldownSec: Number((2.05 * speedMul).toFixed(2)),
      };
    case "blinding_smoke":
      return {
        windupSec: Number((0.68 * speedMul).toFixed(2)),
        activeSec: Number((0.95 * speedMul).toFixed(2)),
        cooldownSec: Number((1.95 * speedMul).toFixed(2)),
      };
    case "wolf_dash_salvo":
      return {
        windupSec: Number((0.72 * speedMul).toFixed(2)),
        activeSec: Number((1.25 * speedMul).toFixed(2)),
        cooldownSec: Number((1.85 * speedMul).toFixed(2)),
      };
    case "nu_pogodi_hurricane":
      return {
        windupSec: Number((0.82 * speedMul).toFixed(2)),
        activeSec: Number((1.35 * speedMul).toFixed(2)),
        cooldownSec: Number((2.15 * speedMul).toFixed(2)),
      };
    case "cigar_toss":
      return {
        windupSec: Number((0.55 * speedMul).toFixed(2)),
        activeSec: Number((0.75 * speedMul).toFixed(2)),
        cooldownSec: Number((1.55 * speedMul).toFixed(2)),
      };
    case "shoulder_tube":
      return {
        windupSec: Number((0.62 * speedMul).toFixed(2)),
        activeSec: Number((0.85 * speedMul).toFixed(2)),
        cooldownSec: Number((1.65 * speedMul).toFixed(2)),
      };
    case "wolf_pounce":
      return {
        windupSec: Number((0.58 * speedMul).toFixed(2)),
        activeSec: Number((0.92 * speedMul).toFixed(2)),
        cooldownSec: Number((1.6 * speedMul).toFixed(2)),
      };
  }
}

export function getVolokovAttackQuote(attack: VolokovAttackKind, index: number): string {
  const list = VOLOKOV_QUOTES[attack];
  return list[Math.abs(Math.floor(index)) % list.length]!;
}

/**
 * Computes staggered Katyusha bombardment target zones around the player and their movement lead.
 * Fires 4 rockets in Normal, 6 in Overdrive, and 8 in Critical phase!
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
  const count = phase === "critical" ? 8 : phase === "overdrive" ? 6 : 4;
  const margin = 150;
  const clamp = (v: number) => Math.max(margin, Math.min(worldSize - margin, Math.round(v)));

  const baseAngle = Math.atan2(targetY - volokovY, targetX - volokovX);
  const targets: KatyushaTargetSpec[] = [];

  // Rocket 1: Direct predictive lead on General Pavel
  const leadSec = 0.55;
  targets.push({
    x: clamp(targetX + targetVx * leadSec),
    y: clamp(targetY + targetVy * leadSec),
    radius: KATYUSHA_STRIKE_RADIUS,
    delay: KATYUSHA_MIN_DELAY,
  });

  // Remaining rockets: Staggered saturation pattern ringing the escape vectors
  for (let i = 1; i < count; i++) {
    const ringAngle = baseAngle + i * ((Math.PI * 2) / (count - 1)) + cycleSeed * 0.61;
    const ringDist = 115 + (i % 3) * 44;
    const ox = Math.cos(ringAngle) * ringDist + targetVx * 0.25;
    const oy = Math.sin(ringAngle) * ringDist + targetVy * 0.25;
    targets.push({
      x: clamp(targetX + ox),
      y: clamp(targetY + oy),
      radius: KATYUSHA_STRIKE_RADIUS,
      delay: Number((KATYUSHA_MIN_DELAY + i * 0.19).toFixed(2)),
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
  const count = phase === "critical" ? 9 : phase === "overdrive" ? 7 : 5;
  const totalSpread = phase === "critical" ? 1.16 : phase === "overdrive" ? 0.96 : 0.76;
  const step = count > 1 ? totalSpread / (count - 1) : 0;
  const start = aimAngle - totalSpread * 0.5 + (volleyIndex % 2 === 0 ? 0 : step * 0.25);
  const angles: number[] = [];
  for (let i = 0; i < count; i++) {
    angles.push(Number((start + i * step).toFixed(4)));
  }
  return angles;
}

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
  const baseAng = Math.atan2(targetY - volokovY, targetX - volokovX);
  const targets: KatyushaTargetSpec[] = [
    {
      x: clamp(targetX + targetVx * 0.45),
      y: clamp(targetY + targetVy * 0.45),
      radius: 78,
      delay: 0.92,
    },
  ];
  for (let i = 1; i < 3; i++) {
    const ang = baseAng + (i === 1 ? 1.1 : -1.1) + (cycleSeed % 5) * 0.08;
    targets.push({
      x: clamp(targetX + Math.cos(ang) * 115 + targetVx * 0.2),
      y: clamp(targetY + Math.sin(ang) * 115 + targetVy * 0.2),
      radius: 78,
      delay: Number((0.92 + i * 0.16).toFixed(2)),
    });
  }
  return targets;
}

export function computeShoulderTubeAngles(aimAngle: number): number[] {
  return [
    Number((aimAngle - 0.18).toFixed(4)),
    Number(aimAngle.toFixed(4)),
    Number((aimAngle + 0.18).toFixed(4)),
  ];
}

/**
 * Computes billowing cigarette smoke clouds exhaled by General Volokov toward Pavel.
 * Clouds drift across the steppe, dealing coughing DoT damage and blinding the screen.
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
  const count = phase === "critical" ? 5 : phase === "overdrive" ? 4 : 3;
  const margin = 140;
  const clamp = (v: number) => Math.max(margin, Math.min(worldSize - margin, Math.round(v)));

  const aim = Math.atan2(targetY - volokovY, targetX - volokovX);
  const dist = Math.hypot(targetX - volokovX, targetY - volokovY);
  const spawnDist = Math.min(180, Math.max(75, dist * 0.42));
  const clouds: SmokeCloudSpec[] = [];

  for (let i = 0; i < count; i++) {
    const spreadOffset = (i - (count - 1) * 0.5) * 0.36 + ((cycleSeed % 3) - 1) * 0.06;
    const angle = aim + spreadOffset;
    const stepOut = spawnDist + (i % 2) * 52;
    const cx = clamp(volokovX + Math.cos(angle) * stepOut);
    const cy = clamp(volokovY + Math.sin(angle) * stepOut);
    const driftSpeed = 46 + (i % 3) * 12;

    clouds.push({
      x: cx,
      y: cy,
      vx: Number((Math.cos(angle) * driftSpeed).toFixed(2)),
      vy: Number((Math.sin(angle) * driftSpeed).toFixed(2)),
      radius: SMOKE_CLOUD_RADIUS + (phase === "critical" ? 12 : 0),
      duration: SMOKE_CLOUD_DURATION + (phase === "critical" ? 1.0 : 0),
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

/**
 * Returns normalized [0..1] blinding smoke intensity on the HUD/viewport.
 * Standing inside an active smoke cloud immediately pushes intensity to [0.78..1.0];
 * stepping out leaves a lingering smoky haze that clears over SMOKE_BLIND_LINGER_SEC.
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
      const intensity = (0.78 + centerRatio * 0.22) * lifeFade;
      if (intensity > maxInside) {
        maxInside = intensity;
      }
    }
  }

  const lingerIntensity =
    lingerTimer > 0 ? Math.min(0.85, (lingerTimer / SMOKE_BLIND_LINGER_SEC) * 0.85) : 0;
  return Number(Math.max(0, Math.min(1, Math.max(maxInside, lingerIntensity))).toFixed(3));
}

export function computeSmokeTickDamage(damageScale: number, phase: VolokovPhase): number {
  const base = phase === "critical" ? 9 : phase === "overdrive" ? 8 : 7;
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
    kind === "cigar"
      ? 18
      : phase === "critical" || phase === "dismounted"
        ? 29
        : phase === "overdrive"
          ? 26
          : 23;
  const falloff = 1 - (distFromCenter / Math.max(1, radius)) * 0.35;
  return Math.max(10, Math.round(base * falloff * Math.max(1, damageScale)));
}
