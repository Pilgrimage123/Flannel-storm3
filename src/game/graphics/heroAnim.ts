export type HeroAnimMode = "idle" | "run" | "dash" | "fire";

export interface HeroAnimInput {
  stealth: boolean;
  speed: number;
  dashT: number;
  fireRecoilT: number;
  stridePhase: number;
  timeSurvived: number;
  faceX: number;
}

export interface HeroAnimResult {
  mode: HeroAnimMode;
  frameIdx: number;
  textureKey: string;
  bodyBobPx: number;
  bodyLeanRad: number;
  scaleXMul: number;
  scaleYMul: number;
}

export interface WeaponRigInput {
  playerX: number;
  playerY: number;
  aimAngle: number;
  recoilT: number;
  stealth: boolean;
  bodyBobPx: number;
  baseScale: number;
}

export interface WeaponRigTransform {
  pivotX: number;
  pivotY: number;
  gunX: number;
  gunY: number;
  rotation: number;
  flipY: boolean;
  facingX: 1 | -1;
  muzzleX: number;
  muzzleY: number;
  ejectX: number;
  ejectY: number;
  ejectVx: number;
  ejectVy: number;
}

/**
 * Normalizes an angle in radians to [-PI, PI].
 */
export function normalizeAngle(rad: number): number {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Smoothly rotates `current` toward `target` by at most `maxStep` radians.
 */
export function stepAngleTowards(current: number, target: number, maxStep: number): number {
  const diff = normalizeAngle(target - current);
  if (Math.abs(diff) <= maxStep) return normalizeAngle(target);
  return normalizeAngle(current + Math.sign(diff) * maxStep);
}

/**
 * Advances stride phase proportionally to actual movement speed so run frames
 * stay synced to ground travel and never appear to skate.
 */
export function computeStrideDelta(speed: number, dt: number): number {
  if (speed <= 12 || dt <= 0) return 0;
  // Base 168 px/s -> ~2.6 full 4-frame cycles per second (~10.4 fps)
  return (speed / 168) * dt * 2.55;
}

/**
 * Pure deterministic animation state & texture resolver for General Pavel.
 */
export function resolveHeroAnimation(input: HeroAnimInput): HeroAnimResult {
  const prefix = input.stealth ? "pavel-stealth" : "pavel-loud";
  const dir = input.faceX < 0 ? -1 : 1;

  if (input.dashT > 0) {
    const frameIdx = Math.floor(input.timeSurvived * 14) & 1;
    return {
      mode: "dash",
      frameIdx,
      textureKey: `${prefix}_dash_${frameIdx}`,
      bodyBobPx: frameIdx === 1 ? -1.5 : 0,
      bodyLeanRad: dir * 0.14,
      scaleXMul: 1.06,
      scaleYMul: 0.95,
    };
  }

  if (input.speed > 14) {
    const phase = ((input.stridePhase % 1) + 1) % 1;
    const frameIdx = Math.min(3, Math.floor(phase * 4));
    // Subtle vertical stride cadence + gentle lean into direction of movement
    const bodyBobPx = frameIdx === 1 ? 1.5 : frameIdx === 3 ? -2 : 0;
    const leanAmp = input.stealth ? 0.065 : 0.045;
    return {
      mode: "run",
      frameIdx,
      textureKey: `${prefix}_run_${frameIdx}`,
      bodyBobPx,
      bodyLeanRad: dir * leanAmp + Math.sin(phase * Math.PI * 2) * 0.025,
      scaleXMul: frameIdx === 1 ? 1.03 : 1,
      scaleYMul: frameIdx === 1 ? 0.97 : frameIdx === 3 ? 1.025 : 1,
    };
  }

  if (input.fireRecoilT > 0.03 && !input.stealth) {
    return {
      mode: "fire",
      frameIdx: 0,
      textureKey: `${prefix}_fire_0`,
      bodyBobPx: 1,
      bodyLeanRad: -dir * 0.035,
      scaleXMul: 1.03,
      scaleYMul: 0.97,
    };
  }

  const idleFrame = Math.floor(input.timeSurvived * 2.4) & 1;
  return {
    mode: "idle",
    frameIdx: idleFrame,
    textureKey: `${prefix}_idle_${idleFrame}`,
    bodyBobPx: idleFrame === 1 ? 1 : 0,
    bodyLeanRad: 0,
    scaleXMul: 1,
    scaleYMul: 1,
  };
}

/**
 * Computes shoulder-anchored CZ Bren 2 weapon transform, barrel-tip muzzle
 * position, and brass shell ejection port coordinates & launch velocity.
 */
export function computeWeaponRigTransform(input: WeaponRigInput): WeaponRigTransform {
  const cos = Math.cos(input.aimAngle);
  const sin = Math.sin(input.aimAngle);
  const flipY = cos < 0;
  const facingX: 1 | -1 = flipY ? -1 : 1;

  // Shoulder anchor sits slightly below torso center; lowered subtly in stealth so the red flannel chest pops cleanly
  const pivotX = input.playerX + facingX * (input.stealth ? 5.5 : 4.0);
  const pivotY = input.playerY + (input.stealth ? 10.5 : 6.0) + input.bodyBobPx;

  // Crisp recoil setback along opposite of aim vector
  const recoilRatio = Math.max(0, Math.min(1, input.recoilT / 0.11));
  const kickPx = recoilRatio * recoilRatio * 7.5;

  const gunX = pivotX - cos * kickPx;
  const gunY = pivotY - sin * kickPx;

  // Barrel length from weapon pivot (in logical sprite pixels * baseScale) for 50x22 CZ BREN 2
  const barrelDist = (input.stealth ? 34.5 : 34) * input.baseScale;
  const muzzleOffsetUp = (flipY ? 1 : -1) * 3.0 * input.baseScale;
  const perpX = -sin;
  const perpY = cos;

  const muzzleX = gunX + cos * barrelDist + perpX * muzzleOffsetUp;
  const muzzleY = gunY + sin * barrelDist + perpY * muzzleOffsetUp;

  // Ejection port sits near the mid-receiver (logical x=20.5 vs pivot x=14), tossing casings up and backward
  const ejectDist = 7 * input.baseScale;
  const ejectX = gunX + cos * ejectDist;
  const ejectY = gunY + sin * ejectDist - 3;

  const ejectVx = -facingX * 66 - cos * 18;
  const ejectVy = -38 - Math.abs(sin) * 14;

  return {
    pivotX,
    pivotY,
    gunX,
    gunY,
    rotation: input.aimAngle,
    flipY,
    facingX,
    muzzleX,
    muzzleY,
    ejectX,
    ejectY,
    ejectVx,
    ejectVy,
  };
}
