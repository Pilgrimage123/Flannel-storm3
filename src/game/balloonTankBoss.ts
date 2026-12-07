// ============================================================================
// MISSION 4: "TSAR-TANK APOCALYPSE" — PUTIN BODY DOUBLE #7 IN AN INFLATABLE TANK
// Heralded as an apocalyptic OMEGA super-boss fight, actually a comically easy
// rubber morale prop that deflates after a few hits and raises a white flag!
// Pure deterministic math & tuning helpers (zero Phaser / DOM dependencies)
// ============================================================================

export type BalloonTankStage = "inflated" | "leaking" | "sagging" | "surrendering";

export type BalloonTankAttackKind = "morale_speech" | "foam_cannon" | "bouncy_parade";

export interface BalloonTankHypeAlert {
  readonly timeSec: number;
  readonly banner: string;
  readonly color: string;
  readonly playSiren: boolean;
}

export interface BalloonTankAttackTuning {
  readonly windupSec: number;
  readonly cooldownSec: number;
  readonly floaterText: string;
  readonly bannerText: string;
  readonly color: string;
}

export interface BalloonTankHitInput {
  readonly currentHp: number;
  readonly maxHp: number;
  readonly rawDamage: number;
  readonly hitsTakenSoFar: number;
  readonly isAmbushOrStealthRam: boolean;
  readonly alreadySurrendering: boolean;
}

export interface BalloonTankHitResult {
  readonly appliedDamage: number;
  readonly nextHp: number;
  readonly nextHitsTaken: number;
  readonly triggeredSurrender: boolean;
  readonly nextStage: BalloonTankStage;
  readonly floaterText: string;
  readonly bannerText: string | null;
}

export const BALLOON_TANK_HYPE_NAME = "SUPREME TSAR-TANK MK-9000";
export const BALLOON_TANK_REAL_NAME = "INFLATABLE TSAR-TANK (DOUBLE #7)";

// Intentionally comically low HP + per-hit cap so 3-4 hits deflate it with escalating comedy
// (while Article 5 Ambush or Flannel Stealth puncture pops it in 1-2 hilarious blasts).
export const BALLOON_TANK_BASE_HP = 200;
export const BALLOON_TANK_MAX_REGULAR_HIT_DMG = 55;
export const BALLOON_TANK_AMBUSH_OR_STEALTH_HIT_DMG = 115;

export const BALLOON_TANK_DISPLAY_HEIGHT = 188;
export const BALLOON_TANK_SURRENDER_DISPLAY_HEIGHT = 176;
export const BALLOON_TANK_BASE_SPEED = 42;
export const BALLOON_TANK_TOUCH_DMG = 4;
export const BALLOON_TANK_SURRENDER_DURATION_SEC = 2.4;
export const BALLOON_TANK_MORALE_RADIUS = 390;
export const BALLOON_TANK_FOAM_SHOT_SPEED = 135;
export const BALLOON_TANK_FOAM_SHOT_DMG = 3;
export const BALLOON_TANK_AMBUSH_BATTERY_REFUND = 0.5;

/**
 * Over-the-top propaganda alerts played during the short 40s Mission 4 buildup
 * to prank the player into expecting the hardest super-boss in the campaign.
 */
export const BALLOON_TANK_HYPE_ALERTS: readonly BalloonTankHypeAlert[] = [
  {
    timeSec: 12,
    banner: "[KREMLIN BROADCAST] UNSTOPPABLE 200-TON ARMATA TSAR-TANK ENTERING SECTOR!",
    color: "#ff2e42",
    playSiren: true,
  },
  {
    timeSec: 24,
    banner: "[OMEGA RADAR] MASSIVE HEAT SIGNATURE! (WAIT... IS THAT A LEAF BLOWER?!)",
    color: "#ffd60a",
    playSiren: false,
  },
  {
    timeSec: 32,
    banner: "[!!! EPIC SUPER-BOSS IN 8s !!!] BEHOLD THE SUPREME LEADER'S INVINCIBLE TITAN!",
    color: "#ff2e42",
    playSiren: true,
  },
];

export function getDueBalloonTankHypeAlert(
  triggeredCount: number,
  timeSurvived: number,
): BalloonTankHypeAlert | null {
  if (triggeredCount < 0 || triggeredCount >= BALLOON_TANK_HYPE_ALERTS.length) {
    return null;
  }
  const alert = BALLOON_TANK_HYPE_ALERTS[triggeredCount];
  if (!alert || timeSurvived < alert.timeSec) {
    return null;
  }
  return alert;
}

/**
 * Resolves the balloon tank's visual & comedic deflation stage.
 */
export function resolveBalloonTankStage(options: {
  readonly hp: number;
  readonly maxHp: number;
  readonly hitsTaken: number;
  readonly surrendering: boolean;
}): BalloonTankStage {
  if (options.surrendering || options.hp <= 0) {
    return "surrendering";
  }
  const ratio = options.maxHp > 0 ? options.hp / options.maxHp : 1;
  if (ratio <= 0.48 || options.hitsTaken >= 2) {
    return "sagging";
  }
  if (options.hitsTaken >= 1 || ratio < 0.99) {
    return "leaking";
  }
  return "inflated";
}

/**
 * Evaluates a hit against the Inflatable Tsar-Tank:
 * - Caps single regular hits to 55 HP so the player always experiences 3-4 hilarious deflation
 *   beats rather than accidentally blinking past the joke on frame 1.
 * - Ambush / Flannel Stealth puncture deals up to 115 HP (2-shot or instant pop if leaking).
 * - Reaching 0 HP enters the White Flag Surrender sequence instead of dying silently.
 */
export function evaluateBalloonTankHit(input: BalloonTankHitInput): BalloonTankHitResult {
  if (input.alreadySurrendering || input.currentHp <= 0) {
    return {
      appliedDamage: 0,
      nextHp: 0,
      nextHitsTaken: input.hitsTakenSoFar,
      triggeredSurrender: false,
      nextStage: "surrendering",
      floaterText: "WHITE FLAG!! DON'T SHOOT!!",
      bannerText: null,
    };
  }

  const cap = input.isAmbushOrStealthRam
    ? BALLOON_TANK_AMBUSH_OR_STEALTH_HIT_DMG
    : BALLOON_TANK_MAX_REGULAR_HIT_DMG;
  const clampedDmg = Math.max(1, Math.min(cap, Math.round(Math.max(1, input.rawDamage))));
  const nextHp = Math.max(0, input.currentHp - clampedDmg);
  const nextHitsTaken = input.hitsTakenSoFar + 1;
  const triggeredSurrender = nextHp <= 0;
  const nextStage = resolveBalloonTankStage({
    hp: nextHp,
    maxHp: input.maxHp,
    hitsTaken: nextHitsTaken,
    surrendering: triggeredSurrender,
  });

  if (triggeredSurrender) {
    return {
      appliedDamage: clampedDmg,
      nextHp: 0,
      nextHitsTaken,
      triggeredSurrender: true,
      nextStage: "surrendering",
      floaterText: "PSHHHHHHT!! WHITE FLAG!!",
      bannerText:
        "[WHITE FLAG!] BODY DOUBLE #7: 'IT'S A BALLOON! I WAS ONLY PAID 500 RUBLES FOR MORALE!'",
    };
  }

  if (nextHitsTaken === 1) {
    return {
      appliedDamage: clampedDmg,
      nextHp,
      nextHitsTaken,
      triggeredSurrender: false,
      nextStage,
      floaterText: input.isAmbushOrStealthRam ? "NEEDLE POP!! PSHHHT!" : "SQUEAK?! RUBBER TANK!",
      bannerText:
        "[PRANK REVEALED!] WAIT A SECOND — THAT '200-TON TSAR-TANK' IS AN INFLATABLE BALLOON!",
    };
  }

  if (nextHitsTaken === 2) {
    return {
      appliedDamage: clampedDmg,
      nextHp,
      nextHitsTaken,
      triggeredSurrender: false,
      nextStage,
      floaterText: "PSHHHHT!! AIR LEAK!!",
      bannerText: "[DOUBLE #7 PANICKING] 'STOP SHOOTING! THE ALIEXPRESS BLOWER IS UNPLUGGED!'",
    };
  }

  return {
    appliedDamage: clampedDmg,
    nextHp,
    nextHitsTaken,
    triggeredSurrender: false,
    nextStage,
    floaterText: "SQUEEEAK!! ALMOST FLAT!!",
    bannerText: null,
  };
}

/**
 * Returns boss bar title strictly budgeted to <= 38 chars for single-line HUD rendering.
 */
export function formatBalloonTankBossTitle(stage: BalloonTankStage): string {
  switch (stage) {
    case "inflated":
      return "[OMEGA] SUPREME TSAR-TANK MK-9000";
    case "leaking":
      return "[PSHHHT!] RUBBER TANK?! (DOUBLE #7)";
    case "sagging":
      return "[AIR LEAK!] DOUBLE #7 PANICKING!";
    case "surrendering":
      return "[WHITE FLAG!] DOUBLE #7 SURRENDERS!";
  }
}

export function getBalloonTankCrest(stage: BalloonTankStage): string {
  switch (stage) {
    case "inflated":
      return "*** OMEGA SUPER-WEAPON · 999,999 HP (CLAIMED) ***";
    case "leaking":
      return "* ALIEXPRESS PVC · BODY DOUBLE #7 ('MORALE VLAD') *";
    case "sagging":
      return "* RAPID DEFLATION · DUCT TAPE FAILING! *";
    case "surrendering":
      return "* WHITE FLAG RAISED · MORALE SHATTERED! *";
  }
}

export function getBalloonTankPhaseLabel(stage: BalloonTankStage): string {
  switch (stage) {
    case "inflated":
      return "PHASE I OF III (?) · INVINCIBLE KREMLIN ARMATA";
    case "leaking":
      return "HOLD ON... IT'S A GIANT INFLATABLE MORALE PROP!";
    case "sagging":
      return "AIR PRESSURE CRITICAL · DOUBLE #7 SWEATING!";
    case "surrendering":
      return "COMPLETELY DEFLATED · WAVING GIANT WHITE FLAG!";
  }
}

/**
 * Computes squash-and-deflate scale multipliers so the rubber tank visibly sags & bounces
 * as air leaks out, then flattens cleanly during surrender.
 */
export function computeBalloonTankScale(options: {
  readonly hp: number;
  readonly maxHp: number;
  readonly surrendering: boolean;
  readonly surrenderElapsed: number;
  readonly simTime: number;
}): { readonly scaleX: number; readonly scaleY: number } {
  const wobble = Math.sin(options.simTime * 6.5) * 0.04;
  if (options.surrendering) {
    const t = Math.max(0, Math.min(1, options.surrenderElapsed / 0.55));
    // Smooth comical rubber squash into the flat surrender sprite
    const scaleX = Number((1.06 - t * 0.06).toFixed(3));
    const scaleY = Number((0.92 + t * 0.08).toFixed(3));
    return { scaleX, scaleY };
  }
  const ratio = options.maxHp > 0 ? Math.max(0, Math.min(1, options.hp / options.maxHp)) : 1;
  // Slightly sag vertically and bulge horizontally as pressure drops
  const deflate = 1 - ratio;
  const scaleX = Number((1 + deflate * 0.08 + wobble).toFixed(3));
  const scaleY = Number((1 - deflate * 0.24 - wobble * 0.8).toFixed(3));
  return { scaleX, scaleY };
}

/**
 * Deterministic comical attack cycle:
 * Opener (0) is ALWAYS morale_speech so Double #7 immediately tries to pep-talk the troops,
 * followed by a hilariously over-telegraphed foam_cannon squeak shot and bouncy_parade hop.
 */
export function selectNextBalloonTankAttack(options: {
  readonly attackIdx: number;
  readonly lastAttack: BalloonTankAttackKind | null;
}): BalloonTankAttackKind {
  const cycle: readonly BalloonTankAttackKind[] = ["morale_speech", "foam_cannon", "bouncy_parade"];
  let pick = cycle[Math.abs(options.attackIdx) % cycle.length]!;
  if (pick === options.lastAttack) {
    pick = cycle[(Math.abs(options.attackIdx) + 1) % cycle.length]!;
  }
  return pick;
}

export function getBalloonTankAttackTuning(attack: BalloonTankAttackKind): BalloonTankAttackTuning {
  switch (attack) {
    case "morale_speech":
      return {
        windupSec: 0.75,
        cooldownSec: 2.6,
        floaterText: "MEGAPHONE PEP-TALK!",
        bannerText:
          "[MORALE BOOST] DOUBLE #7: 'BEHOLD OUR MIGHTY TANK, COMRADES! (DO NOT POKE IT!)'",
        color: "#ffd60a",
      };
    case "foam_cannon":
      return {
        windupSec: 1.05,
        cooldownSec: 2.8,
        floaterText: "CHARGING OMEGA CANNON?!",
        bannerText: "[OMEGA CANNON WINDUP?!] WATCH OUT FOR THE... FOAM NERF BALL?!",
        color: "#ff2e42",
      };
    case "bouncy_parade":
      return {
        windupSec: 0.65,
        cooldownSec: 2.4,
        floaterText: "BOING! BOING!",
        bannerText: "[PARADE BOUNCE] THE 200-TON SUPER-TANK IS... BOUNCING IN THE WIND?!",
        color: "#38bdf8",
      };
  }
}

export function getBalloonTankQuote(stage: BalloonTankStage, seed = 0): string {
  const idx = Math.abs(seed) % 2;
  switch (stage) {
    case "inflated":
      return idx === 0 ? "FEAR MY 200-TON ARMATA!!" : "NO POKING THE ARMOR!!";
    case "leaking":
      return idx === 0 ? "HEY! NO SHARP OBJECTS!!" : "OUCH! GRADE-A POOL PVC!!";
    case "sagging":
      return idx === 0 ? "MORE BLUE ISOLENTA TAPE!!" : "I'M JUST DOUBLE #7!!";
    case "surrendering":
      return idx === 0 ? "WHITE FLAG!! I SURRENDER!!" : "DON'T SHOOT! TAKE MY PUMP!";
  }
}
