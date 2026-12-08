import { DEMO_MOVIE_HD_HEIGHT, DEMO_MOVIE_HD_WIDTH } from "../demoMovie";
import {
  applyChunkyOutline,
  applyDirectionalRimLight,
  bayerPick,
  fillBayerVGrad,
  fillBrushedMetal,
  fillPixelEllipse,
  fillPixelQuad,
  INK,
  makeCanvas,
  px,
  SOR_INK,
  WARM_INK,
} from "./demoMoviePixelArt";

// Canonical in-game HeroSpriteBuilder vz. 95 palette
export const VZ95_PALETTE = {
  camoHi: "#698c3a",
  camoMid: "#4b6928",
  camoDark: "#2f4418",
  vestMain: "#26331a",
  vestHi: "#3d4f2b",
  vestDark: "#17200f",
  pouchCol: "#3c4b2c",
  pouchDark: "#232e18",
  pantsHi: "#577537",
  pantsMid: "#3c5226",
  pantsDark: "#1e2b12",
  padCol: "#1c2119",
  bootMain: "#1f2026",
  bootHi: "#4b5563",
  soleCol: "#0c0d10",
  flannelRed: "#dc2626",
  flannelBlack: "#18181b",
  goldHi: "#fde047",
  goldMid: "#f59e0b",
  skinHi: "#f7cbb0",
  skinLight: "#eab08e",
  skinMid: "#cf8c68",
  skinShade: "#a36242",
  silverPure: "#ffffff",
  silverBright: "#f1f5f9",
  silverMid: "#cbd5e1",
  pepperMid: "#94a3b8",
} as const;

const WOOD_PALETTE = ["#3a190c", "#582612", "#783516", "#9a4a1f"] as const;

/**
 * Deterministic Czech vz. 95 leaf-camo noise color sampler (matches HeroSpriteBuilder).
 */
function sampleVz95Camo(x: number, y: number, shadeShift = 0): string {
  const n1 = Math.sin(x * 0.24 + Math.cos(y * 0.21) * 1.9);
  const n2 = Math.cos(y * 0.28 - Math.sin(x * 0.19) * 1.7);
  const v = (n1 + n2) * 0.5 + shadeShift;
  if (v < -0.35) return "#1e2b12";
  if (v < 0.05) return VZ95_PALETTE.camoDark;
  if (v < 0.48) return VZ95_PALETTE.camoMid;
  return VZ95_PALETTE.camoHi;
}

/**
 * Pre-baked 640x360 Golden-Hour Presidential Jet Corridor leading to the rear armored bulkhead.
 * Visually seamless continuation of Act 1's warm cream-and-mahogany cabin!
 */
function buildCorridorBackdrop(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(DEMO_MOVIE_HD_WIDTH, DEMO_MOVIE_HD_HEIGHT);

  // Curved cream ceiling & deck base
  fillBayerVGrad(ctx, 0, 0, 640, 92, ["#b8a989", "#d6c8a8", "#ebe1c7"]);
  fillBayerVGrad(ctx, 0, 232, 640, 128, ["#1e293b", "#151f30", "#0f172a"]);

  // Perspective recessed brass ceiling ribs & warm reading spots
  for (let i = 0; i < 4; i++) {
    const y = 26 + i * 16;
    const inset = i * 42;
    px(ctx, inset, y, 640 - inset * 2, 2, "#a3916e");
    px(ctx, inset + 24, y - 2, 16, 4, "#fef08a");
    px(ctx, 640 - inset - 40, y - 2, 16, 4, "#fef08a");
  }

  // Perspective left & right cabin side walls (cream upper + mahogany wainscot lower)
  for (let x = 0; x < 176; x++) {
    const t = x / 175;
    const topY = Math.round(t * 70);
    const midY = Math.round(188 + (1 - t) * 44);
    const botY = Math.round(238 + (1 - t) * 86);
    for (let y = topY; y < midY; y++) {
      const col = bayerPick(x, y, t * 0.65, "#efe6cf", "#cabba0");
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
      ctx.fillRect(639 - x, y, 1, 1);
    }
    // Gold molding rail separating cream wall & mahogany wainscot
    px(ctx, x, midY, 1, 4, "#d97706");
    px(ctx, x, midY + 1, 1, 1, "#fde047");
    px(ctx, 639 - x, midY, 1, 4, "#d97706");
    px(ctx, 639 - x, midY + 1, 1, 1, "#fde047");

    // Rich mahogany wainscot wood grain
    for (let y = midY + 4; y < botY; y++) {
      const wave = Math.sin(y * 0.45 + Math.sin(x * 0.08) * 1.6);
      const idx = wave < -0.35 ? 0 : wave < 0.15 ? 1 : wave < 0.6 ? 2 : 3;
      ctx.fillStyle = WOOD_PALETTE[idx]!;
      ctx.fillRect(x, y, 1, 1);
      ctx.fillRect(639 - x, y, 1, 1);
    }
    px(ctx, x, botY, 1, 3, WARM_INK);
    px(ctx, 639 - x, botY, 1, 3, WARM_INK);
  }

  // Receding oval brass-rimmed golden-hour windows on both walls
  for (let i = 0; i < 3; i++) {
    const lx = 44 + i * 48;
    const rx = 596 - i * 48;
    const wy = 114 + i * 10;
    const wrx = 16 - i * 3;
    const wry = 28 - i * 5;
    for (const wx of [lx, rx]) {
      fillPixelEllipse(ctx, wx, wy, wrx + 4, wry + 4, "#5c2610");
      fillPixelEllipse(ctx, wx, wy, wrx + 2, wry + 2, "#f59e0b");
      fillPixelEllipse(ctx, wx, wy, wrx, wry, "#38bdf8");
      // Golden-hour warm horizon & cloud gleam inside porthole
      for (let dy = -wry; dy <= wry; dy++) {
        const span = Math.floor(wrx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (wry * wry))));
        const v = (dy + wry) / (wry * 2);
        const col = v < 0.42 ? "#38bdf8" : v < 0.7 ? "#fcd34d" : "#fb923c";
        px(ctx, wx - span, wy + dy, span * 2 + 1, 1, col);
      }
      px(ctx, wx - wrx + 3, wy - 4, wrx, 4, "#fffbeb");
    }
  }

  // Converging Royal Crimson Presidential Aisle Carpet with Woven Gold Border
  for (let y = 236; y < 360; y++) {
    const t = (y - 236) / 124;
    const half = Math.round(64 + t * 124);
    for (let x = 320 - half; x <= 320 + half; x++) {
      const edge = half - Math.abs(x - 320);
      let col: string;
      if (edge < 3) col = "#b45309";
      else if (edge < 7) col = (x + y) % 2 === 0 ? "#fde047" : "#f59e0b";
      else if (edge < 10) col = "#450a0a";
      else col = bayerPick(x, y, t * 0.55, "#7f1d1d", "#991b1b");
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  px(ctx, 256, 234, 128, 4, "#f59e0b");
  px(ctx, 256, 235, 128, 1, "#fef08a");

  // Rear Armored Bulkhead Surrounding Blast Door (x: 174..466, y: 68..240)
  px(ctx, 172, 66, 296, 176, INK);
  fillBrushedMetal(ctx, 176, 70, 288, 168, ["#1e293b", "#334155", "#475569", "#64748b"]);
  // Rivets & recessed warning strips on bulkhead pillars
  for (let ry = 82; ry <= 226; ry += 18) {
    px(ctx, 186, ry, 4, 4, "#94a3b8");
    px(ctx, 187, ry + 1, 2, 2, "#e2e8f0");
    px(ctx, 450, ry, 4, 4, "#94a3b8");
    px(ctx, 451, ry + 1, 2, 2, "#e2e8f0");
  }
  // Black-and-yellow hazard chevrons flanking door frame
  for (let hy = 104; hy < 236; hy += 12) {
    px(ctx, 204, hy, 10, 6, "#eab308");
    px(ctx, 204, hy + 6, 10, 6, "#090d16");
    px(ctx, 426, hy, 10, 6, "#eab308");
    px(ctx, 426, hy + 6, 10, 6, "#090d16");
  }
  // Door jamb dark recess (live blast door & emerald glow rendered inside x: 218..422, y: 98..238)
  px(ctx, 216, 96, 208, 144, INK);
  px(ctx, 218, 98, 204, 140, "#05070a");

  return c;
}

/**
 * Pre-baked 640x360 High-Voltage 32-Bit Arcade Synth-Metal Training Deck (Beat 8 Workout).
 */
function buildGymBackdrop(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(DEMO_MOVIE_HD_WIDTH, DEMO_MOVIE_HD_HEIGHT);

  // Deep Streets-of-Rage-2 Neon-Noir Indigo/Magenta Wall
  fillBayerVGrad(ctx, 0, 0, 640, 272, ["#070312", "#140829", "#240a3d", "#180828"]);

  // Architectural steel support ribs with glowing cyan & magenta neon tubes
  for (let gx = 48; gx < 640; gx += 136) {
    px(ctx, gx, 0, 20, 270, "#0c051a");
    px(ctx, gx + 2, 0, 16, 270, "#1e0d3b");
    px(ctx, gx + 4, 0, 3, 270, "#22d3ee");
    px(ctx, gx + 15, 0, 2, 270, "#ec4899");
    for (let ry = 40; ry < 260; ry += 28) {
      px(ctx, gx + 8, ry, 4, 4, "#f43f5e");
    }
  }
  // Overhead horizontal truss bar + blazing cyan/magenta spotlights
  px(ctx, 0, 40, 640, 12, "#090414");
  px(ctx, 0, 43, 640, 4, "#4c1d95");
  for (const sx of [110, 320, 530]) {
    px(ctx, sx - 20, 46, 40, 10, "#0c0a18");
    px(ctx, sx - 14, 53, 28, 4, sx === 320 ? "#22d3ee" : "#f43f5e");
    px(ctx, sx - 8, 54, 16, 2, "#ffffff");
  }

  // Backlit wall biometric monitors (left & right background accents)
  for (const mx of [88, 456]) {
    px(ctx, mx, 106, 96, 54, "#0c0a18");
    px(ctx, mx + 2, 108, 92, 50, "#061b24");
    px(ctx, mx + 4, 110, 88, 2, "#22d3ee");
    for (let i = 0; i < 10; i++) {
      const bh = 8 + ((i * 13 + mx) % 24);
      px(ctx, mx + 8 + i * 8, 150 - bh, 5, bh, i > 7 ? "#f43f5e" : "#00f5d4");
    }
  }

  // Heavy Ribbed Neon-Grid Training Deck Floor (y: 270..360)
  fillBayerVGrad(ctx, 0, 270, 640, 90, ["#220d42", "#140829", "#0a0414"]);
  px(ctx, 0, 267, 640, 5, "#22d3ee");
  px(ctx, 0, 268, 640, 2, "#ecfeff");
  for (let i = -5; i <= 5; i++) {
    fillPixelQuad(ctx, 320 + i * 54, 272, 320 + i * 116, 360, 2, "#0891b2");
  }
  for (const fy of [288, 310, 336]) {
    px(ctx, 0, fy, 640, 1, "#6366f1");
  }

  return c;
}

/**
 * Pre-baked 640x360 Streets-of-Rage-2 Neon Armory Bay (Beat 9 Suit Rip, Robo Dress, Arsenal).
 */
function buildArmoryBackdrop(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(DEMO_MOVIE_HD_WIDTH, DEMO_MOVIE_HD_HEIGHT);

  fillBrushedMetal(ctx, 0, 0, 640, 268, ["#060b14", "#0c1624", "#132236", "#1d324d"]);

  // Heavy vertical armor plate seams & glowing cyan/crimson rivets
  for (let pxX = 80; pxX < 640; pxX += 80) {
    px(ctx, pxX, 0, 2, 266, "#04080e");
    px(ctx, pxX + 2, 0, 1, 266, "#38bdf8");
    for (let ry = 44; ry < 252; ry += 34) {
      px(ctx, pxX - 7, ry, 3, 3, "#475569");
      px(ctx, pxX + 6, ry, 3, 3, "#475569");
    }
  }
  // Vertical armored hydraulic conduit pipes with neon cyan/gold accent bands
  for (const cx of [28, 44, 588, 604]) {
    px(ctx, cx, 0, 10, 266, "#0f172a");
    px(ctx, cx + 2, 0, 3, 266, "#38bdf8");
    px(ctx, cx + 8, 0, 2, 266, "#090d16");
    for (let jy = 72; jy < 248; jy += 56) {
      px(ctx, cx - 2, jy, 14, 6, "#b45309");
      px(ctx, cx - 1, jy + 1, 12, 2, "#fde047");
    }
  }

  // Diagonal black-and-gold safety hazard baseboard (y: 254..266)
  px(ctx, 0, 254, 640, 12, "#0c0a18");
  for (let hx = -16; hx < 656; hx += 24) {
    fillPixelQuad(ctx, hx, 266, hx + 10, 254, 8, "#facc15");
  }
  px(ctx, 0, 253, 640, 2, SOR_INK);
  px(ctx, 0, 266, 640, 2, SOR_INK);

  // Brushed Steel Armory Deck Floor (y: 268..360)
  fillBrushedMetal(ctx, 0, 268, 640, 92, ["#0a0f1c", "#131c31", "#1e2942", "#2b3b5c"]);
  px(ctx, 0, 268, 640, 2, "#38bdf8");
  for (let i = -4; i <= 4; i++) {
    fillPixelQuad(ctx, 320 + i * 68, 270, 320 + i * 134, 360, 2, "#0c0a18");
  }

  return c;
}

/**
 * Pre-baked 640x360 Military Transport Cargo Bay (Beat 10 Boss-Intro Close-Up & Jump Ramp).
 */
function buildCargoBayBackdrop(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(DEMO_MOVIE_HD_WIDTH, DEMO_MOVIE_HD_HEIGHT);

  fillBayerVGrad(ctx, 0, 0, 640, 360, ["#05030a", "#0f0716", "#1f091d", "#2c0a18"]);

  // Heavy curved fuselage structural ribs & blazing crimson tactical emergency lighting
  for (let x = 0; x < 72; x++) {
    const shade = x < 24 ? "#18181b" : x < 48 ? "#27272a" : "#0c0a18";
    px(ctx, x, 0, 1, 360, shade);
    px(ctx, 639 - x, 0, 1, 360, shade);
  }
  for (let ry = 36; ry < 320; ry += 38) {
    px(ctx, 8, ry, 58, 8, "#3f3f46");
    px(ctx, 10, ry + 1, 54, 2, "#a1a1aa");
    px(ctx, 574, ry, 58, 8, "#3f3f46");
    px(ctx, 576, ry + 1, 54, 2, "#a1a1aa");
    px(ctx, 56, ry + 18, 6, 12, "#ef4444");
    px(ctx, 578, ry + 18, 6, 12, "#ef4444");
  }

  px(ctx, 70, 22, 500, 198, SOR_INK);
  px(ctx, 74, 26, 492, 190, "#0b090e");
  for (let ly = 44; ly < 210; ly += 16) {
    px(ctx, 78, ly, 484, 2, "#1c1917");
  }

  return c;
}

// Rich 6-tone warm anatomical skin ramp for 32-bit Metal Slug / arcade musculature
const SKIN = {
  spec: "#fff0e0",
  hi: "#f8ccb0",
  light: "#e9a984",
  mid: "#cf845d",
  shade: "#a35b39",
  deep: "#6b351d",
} as const;

/**
 * 32-Bit Smooth Back-View Dark Tailored Presidential Suit (120x176 native 1px).
 * Pass `frameIndex = null` for composed stationary stance in front of the opening blast door,
 * or `0..7` for a silky 8-frame sinusoidal walk cycle!
 */
function buildPavelBackPose(frameIndex: number | null): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(120, 176);

  const isWalking = frameIndex !== null;
  const ang = isWalking ? (frameIndex / 8) * Math.PI * 2 : 0;
  const stride = isWalking ? Math.sin(ang) : 0;
  const liftL = isWalking ? Math.max(0, Math.sin(ang)) : 0;
  const liftR = isWalking ? Math.max(0, -Math.sin(ang)) : 0;
  const bob = isWalking ? Math.round(-Math.abs(Math.sin(ang)) * 3) : 0;
  const swayX = isWalking ? Math.round(Math.cos(ang) * 1.5) : 0;

  const hipY = 104 + bob;
  const leftLegH = Math.round(58 - liftL * 11);
  const rightLegH = Math.round(58 - liftR * 11);

  // Tailored Dark Trousers & Polished Black Oxfords (back view)
  // Left leg
  for (let y = hipY; y < hipY + leftLegH; y++) {
    const t = (y - hipY) / Math.max(1, leftLegH);
    const w = Math.round(20 - t * 4);
    const lx = 39 + swayX + Math.round(t * 2);
    px(ctx, lx, y, w, 1, "#111827");
    px(ctx, lx + 2, y, 5, 1, "#243044");
    px(ctx, lx + w - 4, y, 4, 1, "#090d16");
  }
  // Left Oxford heel & sole (shows raised sole underside smoothly mid-stride)
  px(ctx, 40 + swayX, hipY + leftLegH, 18, 9, "#030712");
  px(ctx, 42 + swayX, hipY + leftLegH + 1, 8, 3, "#334155");
  if (liftL > 0.35) {
    px(ctx, 42 + swayX, hipY + leftLegH + 5, 14, 4, "#3f2214");
  }

  // Right leg
  for (let y = hipY; y < hipY + rightLegH; y++) {
    const t = (y - hipY) / Math.max(1, rightLegH);
    const w = Math.round(20 - t * 4);
    const rx = 61 + swayX - Math.round(t * 1);
    px(ctx, rx, y, w, 1, "#111827");
    px(ctx, rx + 2, y, 5, 1, "#243044");
    px(ctx, rx + w - 4, y, 4, 1, "#090d16");
  }
  px(ctx, 60 + swayX, hipY + rightLegH, 18, 9, "#030712");
  px(ctx, 62 + swayX, hipY + rightLegH + 1, 8, 3, "#334155");
  if (liftR > 0.35) {
    px(ctx, 62 + swayX, hipY + rightLegH + 5, 14, 4, "#3f2214");
  }

  // Swinging Tailored Suit Arms & Shaded Hands (counter-phase to legs!)
  const leftArmY = 56 + bob + Math.round(-stride * 6);
  const rightArmY = 56 + bob + Math.round(stride * 6);
  const leftArmLen = Math.round(44 - Math.max(0, stride) * 4);
  const rightArmLen = Math.round(44 - Math.max(0, -stride) * 4);

  // Left arm
  px(ctx, 20 + swayX, leftArmY, 15, leftArmLen, "#111827");
  px(ctx, 21 + swayX, leftArmY + 2, 5, leftArmLen - 4, "#243044");
  px(ctx, 21 + swayX, leftArmY, 4, 12, "#64748b");
  px(ctx, 22 + swayX, leftArmY + leftArmLen, 11, 3, "#f8fafc");
  fillPixelEllipse(ctx, 27 + swayX, leftArmY + leftArmLen + 6, 5, 5, SKIN.light);

  // Right arm
  px(ctx, 85 + swayX, rightArmY, 15, rightArmLen, "#111827");
  px(ctx, 95 + swayX, rightArmY + 2, 4, rightArmLen - 4, "#090d16");
  px(ctx, 87 + swayX, rightArmY + 2, 4, rightArmLen - 6, "#1f2937");
  px(ctx, 95 + swayX, rightArmY, 4, 10, "#475569");
  px(ctx, 87 + swayX, rightArmY + rightArmLen, 11, 3, "#e2e8f0");
  fillPixelEllipse(ctx, 92 + swayX, rightArmY + rightArmLen + 6, 5, 5, SKIN.mid);

  // Broad Sculpted Suit Jacket Back + Center Vent & Warm Golden-Hour Shoulder Rim
  const cx = 60 + swayX;
  for (let y = 50 + bob; y < 109 + bob; y++) {
    const rel = (y - (50 + bob)) / 59;
    const half = Math.round(rel < 0.25 ? 28 + rel * 12 : 31 - (rel - 0.25) * 6);
    for (let x = cx - half; x <= cx + half; x++) {
      const dxL = x - (cx - half);
      const dxR = cx + half - x;
      let col: string;
      if (dxL < 6) col = bayerPick(x, y, dxL / 6, "#334155", "#1f2937");
      else if (dxR < 8) col = bayerPick(x, y, dxR / 8, "#05070a", "#111827");
      else col = bayerPick(x, y, 0.5, "#111827", "#192231");
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  px(ctx, cx - 28, 49 + bob, 56, 2, "#94a3b8");
  px(ctx, cx - 1, 58 + bob, 2, 50, "#030712");
  px(ctx, cx + 1, 84 + bob, 1, 24, "#1f2937");
  // Crisp white shirt collar peeking above suit collar
  px(ctx, cx - 13, 45 + bob, 26, 6, "#f8fafc");
  px(ctx, cx - 11, 49 + bob, 22, 2, "#cbd5e1");

  // Neck & Ears
  px(ctx, cx - 10, 36 + bob, 20, 11, SKIN.mid);
  px(ctx, cx - 8, 36 + bob, 16, 4, SKIN.shade);
  fillPixelEllipse(ctx, cx - 19, 29 + bob, 4, 7, SKIN.mid);
  fillPixelEllipse(ctx, cx + 19, 29 + bob, 4, 7, SKIN.mid);

  // ~50% Enlarged Back of Head with Layered Swept Silver-White Hair
  fillPixelEllipse(ctx, cx, 24 + bob, 27, 23, VZ95_PALETTE.silverMid);
  fillPixelEllipse(ctx, cx, 18 + bob, 25, 16, VZ95_PALETTE.silverBright);
  fillPixelEllipse(ctx, cx, 11 + bob, 21, 9, VZ95_PALETTE.silverPure);
  for (let hx = cx - 20; hx <= cx + 20; hx += 5) {
    px(ctx, hx, 10 + bob, 2, 22, "#cbd5e1");
  }
  px(ctx, cx - 15, 36 + bob, 30, 8, VZ95_PALETTE.pepperMid);

  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#ec4899");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

/**
 * Reusable Streets-of-Rage-2 + ~50% Bigger Head Action Hero Head (silver hair, gold aviators, mustache & beard).
 */
function drawPavelActionHead32Bit(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  withWarpaint: boolean,
) {
  // Muscular neck with sternocleidomastoid tendons & jaw shadow
  px(ctx, cx - 15, topY + 50, 30, 14, SKIN.mid);
  px(ctx, cx - 12, topY + 52, 6, 10, SKIN.light);
  px(ctx, cx + 6, topY + 52, 6, 10, SKIN.shade);
  px(ctx, cx - 3, topY + 53, 6, 8, SKIN.shade);
  px(ctx, cx - 14, topY + 50, 28, 4, SKIN.deep);

  // Ears
  fillPixelEllipse(ctx, cx - 30, topY + 31, 6, 10, SKIN.mid);
  fillPixelEllipse(ctx, cx - 29, topY + 31, 3, 6, SKIN.shade);
  fillPixelEllipse(ctx, cx + 30, topY + 31, 6, 10, SKIN.mid);
  fillPixelEllipse(ctx, cx + 29, topY + 31, 3, 6, SKIN.shade);

  // ~50% Enlarged Weathered Sculpted Caricature Face
  for (let y = topY + 8; y <= topY + 56; y++) {
    const jaw = y > topY + 40 ? Math.round(((y - (topY + 40)) / 16) * 10) : 0;
    const half = 28 - jaw;
    for (let x = cx - half; x <= cx + half; x++) {
      const rel = (x - (cx - half)) / Math.max(1, half * 2);
      let col: string;
      if (rel < 0.28 && y < topY + 38) col = bayerPick(x, y, rel / 0.28, SKIN.spec, SKIN.hi);
      else if (rel < 0.68) col = bayerPick(x, y, (rel - 0.28) / 0.4, SKIN.light, SKIN.mid);
      else col = bayerPick(x, y, (rel - 0.68) / 0.32, SKIN.mid, SKIN.shade);
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Cheekbone highlights & sculpted nose bridge
  px(ctx, cx - 21, topY + 36, 9, 3, SKIN.hi);
  px(ctx, cx + 12, topY + 36, 9, 3, SKIN.light);
  px(ctx, cx - 3, topY + 29, 7, 13, SKIN.hi);
  px(ctx, cx - 2, topY + 30, 3, 9, SKIN.spec);
  px(ctx, cx - 6, topY + 38, 13, 4, SKIN.mid);

  // Layered Swept Silver-White Pompadour Hair
  fillPixelEllipse(ctx, cx, topY + 7, 30, 12, VZ95_PALETTE.silverBright);
  fillPixelEllipse(ctx, cx, topY + 4, 26, 9, VZ95_PALETTE.silverPure);
  px(ctx, cx - 29, topY + 10, 7, 19, VZ95_PALETTE.pepperMid);
  px(ctx, cx + 22, topY + 10, 7, 19, VZ95_PALETTE.pepperMid);
  for (let hx = cx - 20; hx <= cx + 20; hx += 6) {
    px(ctx, hx, topY + 1, 2, 9, "#ffffff");
  }

  // Huge Gold-Rimmed Curved Black Aviators with Neon Cyan Reflection
  px(ctx, cx - 28, topY + 20, 56, 3, VZ95_PALETTE.goldHi);
  px(ctx, cx - 5, topY + 23, 10, 3, VZ95_PALETTE.goldMid);
  fillPixelEllipse(ctx, cx - 15, topY + 29, 11, 8, "#030712");
  px(ctx, cx - 23, topY + 24, 7, 3, "#00f5d4");
  px(ctx, cx - 19, topY + 27, 5, 2, "#ffffff");
  fillPixelEllipse(ctx, cx + 15, topY + 29, 11, 8, "#030712");
  px(ctx, cx + 7, topY + 24, 7, 3, "#00f5d4");
  px(ctx, cx + 11, topY + 27, 5, 2, "#ffffff");

  // Optional dual tactical olive/charcoal cheek war-paint stripes
  if (withWarpaint) {
    px(ctx, cx - 25, topY + 37, 14, 4, "#1f2d14");
    px(ctx, cx - 24, topY + 41, 12, 2, "#365314");
    px(ctx, cx + 11, topY + 37, 14, 4, "#1f2d14");
    px(ctx, cx + 12, topY + 41, 12, 2, "#365314");
  }

  // Iconic Salt-and-Pepper Beard & Full Silver Mustache
  px(ctx, cx - 23, topY + 43, 46, 11, VZ95_PALETTE.pepperMid);
  px(ctx, cx - 18, topY + 48, 36, 8, VZ95_PALETTE.silverMid);
  fillPixelEllipse(ctx, cx, topY + 44, 18, 5, VZ95_PALETTE.silverBright);
  px(ctx, cx - 14, topY + 41, 28, 4, VZ95_PALETTE.silverPure);
  px(ctx, cx - 7, topY + 48, 14, 3, "#5c2610");
  px(ctx, cx - 4, topY + 51, 8, 3, VZ95_PALETTE.silverPure);
}

/**
 * Shared 32-bit High-Definition Muscular Body & Trousers renderer (used by Barbell & Suit-Rip).
 * Renders trapezius, clavicles, deltoid caps, flared lats, layered pectorals, serratus anterior
 * ribs, external obliques, defined 6-pack abs, leather belt, and creased tailored trousers + boots.
 */
function drawDetailedMuscularBody(ctx: CanvasRenderingContext2D, cx: number) {
  // 1. Tailored Dark Trousers with Quadriceps Creases & Heavy Boots (y: 132..210)
  for (let y = 132; y <= 194; y++) {
    const t = (y - 132) / 62;
    const spread = Math.round(t * 6);
    const legW = Math.round(25 - t * 3);
    // Left trouser leg (lit from left-top)
    const lx = cx - 29 - spread;
    for (let dx = 0; dx < legW; dx++) {
      const col =
        dx < 4
          ? "#334155"
          : dx < 10
            ? bayerPick(lx + dx, y, (dx - 4) / 6, "#243044", "#111827")
            : dx > legW - 5
              ? "#05070a"
              : "#111827";
      ctx.fillStyle = col;
      ctx.fillRect(lx + dx, y, 1, 1);
    }
    // Right trouser leg
    const rx = cx + 5 + spread;
    for (let dx = 0; dx < legW; dx++) {
      const col = dx < 4 ? "#243044" : dx < 9 ? "#182234" : dx > legW - 6 ? "#05070a" : "#111827";
      ctx.fillStyle = col;
      ctx.fillRect(rx + dx, y, 1, 1);
    }
  }
  // Subtle knee fabric fold lines
  px(ctx, cx - 30, 162, 14, 2, "#05070a");
  px(ctx, cx - 28, 160, 10, 1, "#475569");
  px(ctx, cx + 16, 162, 14, 2, "#05070a");
  px(ctx, cx + 17, 160, 10, 1, "#334155");

  // Heavy Laced Black Combat/Dress Boots
  for (const [bx, hiX] of [
    [cx - 38, cx - 34],
    [cx + 8, cx + 12],
  ] as const) {
    px(ctx, bx, 194, 30, 14, "#030712");
    px(ctx, bx + 2, 195, 24, 9, "#111827");
    px(ctx, hiX, 196, 12, 4, "#334155");
    px(ctx, hiX + 2, 196, 6, 2, "#64748b");
    px(ctx, bx - 1, 206, 32, 3, "#090d16");
  }

  // 2. Broad Muscular Trapezius rising cleanly into neck (y: 54..68)
  for (let y = 55; y <= 68; y++) {
    const t = (y - 55) / 13;
    const half = Math.round(13 + t * 23);
    for (let x = cx - half; x <= cx + half; x++) {
      const side = (x - cx) / Math.max(1, half);
      const col =
        side < -0.35
          ? y < 61
            ? SKIN.hi
            : SKIN.light
          : side < 0.25
            ? SKIN.light
            : y < 61
              ? SKIN.mid
              : SKIN.shade;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Trapezius top sunlit rim
  fillPixelQuad(ctx, cx - 35, 65, cx - 14, 56, 3, SKIN.spec);
  fillPixelQuad(ctx, cx + 35, 65, cx + 14, 56, 3, SKIN.hi);

  // 3. Sculpted V-Taper Muscular Torso Base (Chest + Flared Lats + Waist, y: 66..132)
  for (let y = 66; y <= 132; y++) {
    const t = (y - 66) / 66;
    // Broad heroic shoulder/lat flare tapering into tight athletic waist
    const half = Math.round(
      t < 0.26
        ? 36 + Math.sin((t / 0.26) * Math.PI * 0.5) * 7
        : 43 - Math.pow((t - 0.26) / 0.74, 0.92) * 16,
    );
    for (let x = cx - half; x <= cx + half; x++) {
      const dxL = x - (cx - half);
      const dxR = cx + half - x;
      let col: string;
      if (dxL < 7) col = bayerPick(x, y, dxL / 7, SKIN.mid, SKIN.light);
      else if (dxL < 15) col = bayerPick(x, y, (dxL - 7) / 8, SKIN.light, SKIN.hi);
      else if (dxR < 8) col = bayerPick(x, y, dxR / 8, SKIN.deep, SKIN.shade);
      else if (dxR < 17) col = bayerPick(x, y, (dxR - 8) / 9, SKIN.shade, SKIN.mid);
      else col = x < cx ? SKIN.light : SKIN.mid;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  // 4. Sculpted Collarbones (Clavicles) & Suprasternal Notch
  px(ctx, cx - 28, 69, 22, 2, SKIN.spec);
  px(ctx, cx - 26, 71, 20, 2, SKIN.shade);
  px(ctx, cx + 6, 69, 22, 2, SKIN.hi);
  px(ctx, cx + 6, 71, 20, 2, SKIN.shade);
  fillPixelEllipse(ctx, cx, 70, 4, 2, SKIN.deep);

  // 5. Rounded Multi-Head Deltoid Shoulder Caps
  // Left (lit) deltoid
  fillPixelEllipse(ctx, cx - 39, 77, 13, 14, SKIN.mid);
  fillPixelEllipse(ctx, cx - 40, 74, 11, 10, SKIN.light);
  fillPixelEllipse(ctx, cx - 42, 71, 7, 6, SKIN.hi);
  px(ctx, cx - 46, 68, 6, 3, SKIN.spec);
  // Anterior/lateral deltoid groove
  fillPixelQuad(ctx, cx - 31, 72, cx - 27, 86, 2, SKIN.deep);

  // Right (shaded) deltoid
  fillPixelEllipse(ctx, cx + 39, 77, 13, 14, SKIN.shade);
  fillPixelEllipse(ctx, cx + 38, 74, 11, 10, SKIN.mid);
  fillPixelEllipse(ctx, cx + 36, 71, 7, 5, SKIN.light);
  px(ctx, cx + 33, 68, 5, 2, SKIN.hi);
  fillPixelQuad(ctx, cx + 31, 72, cx + 27, 86, 2, SKIN.deep);

  // 6. Layered Sculpted Pectoralis Major (with Sternum Cleft, Striations & Deep Lower Crease)
  // Left pectoral (lit)
  fillPixelEllipse(ctx, cx - 16, 82, 15, 11, SKIN.light);
  fillPixelEllipse(ctx, cx - 16, 79, 13, 7, SKIN.hi);
  px(ctx, cx - 25, 76, 14, 3, SKIN.spec);
  // Subtle upper-pec muscle striations
  px(ctx, cx - 22, 81, 8, 1, SKIN.mid);
  px(ctx, cx - 20, 84, 7, 1, SKIN.mid);
  // Curved lower pectoral shadow shelf
  px(ctx, cx - 29, 90, 26, 3, SKIN.shade);
  px(ctx, cx - 27, 92, 24, 2, SKIN.deep);
  px(ctx, cx - 21, 88, 3, 2, SKIN.deep);

  // Right pectoral (warm side shadow)
  fillPixelEllipse(ctx, cx + 16, 82, 15, 11, SKIN.mid);
  fillPixelEllipse(ctx, cx + 15, 79, 12, 7, SKIN.light);
  px(ctx, cx + 9, 76, 12, 3, SKIN.hi);
  px(ctx, cx + 12, 81, 8, 1, SKIN.shade);
  px(ctx, cx + 11, 84, 7, 1, SKIN.shade);
  px(ctx, cx + 3, 90, 26, 3, SKIN.shade);
  px(ctx, cx + 3, 92, 24, 2, SKIN.deep);
  px(ctx, cx + 18, 88, 3, 2, SKIN.deep);

  // Sternum vertical cleft & linea alba center groove
  px(ctx, cx - 1, 73, 3, 55, SKIN.shade);
  px(ctx, cx, 75, 1, 18, SKIN.deep);

  // 7. Serratus Anterior Ribs (3 sculpted muscle slips per side under lats/pecs!)
  for (let r = 0; r < 3; r++) {
    const ry = 95 + r * 6;
    fillPixelQuad(ctx, cx - 32 + r * 2, ry, cx - 21 + r, ry + 3, 3, SKIN.hi);
    px(ctx, cx - 31 + r * 2, ry + 3, 10, 1, SKIN.deep);
    fillPixelQuad(ctx, cx + 32 - r * 2, ry, cx + 21 - r, ry + 3, 3, SKIN.mid);
    px(ctx, cx + 21 - r, ry + 3, 10, 1, SKIN.deep);
  }

  // 8. Sculpted External Obliques framing lower waist
  fillPixelQuad(ctx, cx - 28, 112, cx - 23, 126, 5, SKIN.light);
  fillPixelQuad(ctx, cx - 24, 112, cx - 20, 126, 2, SKIN.shade);
  fillPixelQuad(ctx, cx + 28, 112, cx + 23, 126, 5, SKIN.shade);
  fillPixelQuad(ctx, cx + 24, 112, cx + 20, 126, 2, SKIN.deep);

  // 9. Defined 6-Pack / 8-Pack Rectus Abdominis with Tendinous Intersections & Specular Tops
  for (let row = 0; row < 3; row++) {
    const ay = 98 + row * 10;
    const abW = row === 2 ? 7 : 8;
    // Left ab plate
    fillPixelEllipse(ctx, cx - 9, ay, abW, 4, SKIN.light);
    px(ctx, cx - 14, ay - 3, abW + 1, 2, SKIN.hi);
    px(ctx, cx - 13, ay - 3, 4, 1, SKIN.spec);
    px(ctx, cx - 16, ay + 3, abW + 6, 2, SKIN.shade);
    px(ctx, cx - 15, ay + 4, abW + 4, 1, SKIN.deep);
    // Right ab plate
    fillPixelEllipse(ctx, cx + 9, ay, abW, 4, SKIN.mid);
    px(ctx, cx + 5, ay - 3, abW, 2, SKIN.light);
    px(ctx, cx + 3, ay + 3, abW + 6, 2, SKIN.shade);
    px(ctx, cx + 4, ay + 4, abW + 4, 1, SKIN.deep);
  }
  // Lower V-cut abdominal taper & navel
  px(ctx, cx - 1, 121, 3, 3, SKIN.deep);
  fillPixelQuad(ctx, cx - 18, 123, cx - 10, 128, 2, SKIN.shade);
  fillPixelQuad(ctx, cx + 18, 123, cx + 10, 128, 2, SKIN.deep);

  // 10. Heavy Stitched Leather Belt & Brushed Gold Buckle
  px(ctx, cx - 30, 127, 60, 8, "#29140a");
  px(ctx, cx - 29, 128, 58, 5, "#4a2411");
  px(ctx, cx - 29, 128, 58, 2, "#783c1c");
  px(ctx, cx - 9, 126, 18, 10, "#92400e");
  px(ctx, cx - 8, 127, 16, 8, VZ95_PALETTE.goldMid);
  px(ctx, cx - 6, 128, 12, 3, VZ95_PALETTE.goldHi);
  px(ctx, cx - 3, 129, 6, 4, "#4a2411");
}

/**
 * 32-Bit Anatomically Sculpted Muscular Pavel Base (160x216 native 1px) for Barbell Lift.
 */
function buildPavelMuscularBase(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(160, 216);
  const cx = 80;

  drawDetailedMuscularBody(ctx, cx);
  drawPavelActionHead32Bit(ctx, cx, 4, false);

  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#f43f5e");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

/**
 * 32-Bit Heroic Double-Bicep Flex Pose (224x216 native 1px) for Beat 9 Suit Rip!
 * Full crisp pixel-art anatomical deltoids, peaked biceps, brachialis, forearms & clenched fists.
 */
function buildPavelSuitRipFlex(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(224, 216);
  const cx = 112;

  drawDetailedMuscularBody(ctx, cx);

  // LEFT FLEXED ARM (shoulder at cx-40,78 -> elbow at cx-82,82 -> raised fist at cx-76,34)
  // Upper arm: huge peaked bicep top + hanging tricep belly + brachialis separation
  fillPixelQuad(ctx, cx - 42, 78, cx - 78, 82, 22, SKIN.mid);
  fillPixelEllipse(ctx, cx - 60, 72, 16, 10, SKIN.light); // peaked bicep mound
  fillPixelEllipse(ctx, cx - 61, 69, 11, 5, SKIN.hi);
  px(ctx, cx - 65, 66, 8, 2, SKIN.spec);
  px(ctx, cx - 64, 74, 10, 1, SKIN.shade); // bicep vein & contour
  fillPixelEllipse(ctx, cx - 58, 88, 14, 6, SKIN.shade); // tricep underside
  px(ctx, cx - 72, 81, 24, 2, SKIN.deep); // bicep/tricep separation groove
  // Elbow & sculptural flexed forearm rising to fist
  fillPixelEllipse(ctx, cx - 80, 82, 10, 10, SKIN.light);
  fillPixelQuad(ctx, cx - 82, 80, cx - 76, 42, 18, SKIN.light);
  fillPixelQuad(ctx, cx - 85, 76, cx - 80, 44, 7, SKIN.hi);
  fillPixelQuad(ctx, cx - 75, 78, cx - 71, 44, 5, SKIN.shade);
  px(ctx, cx - 82, 58, 2, 14, SKIN.spec); // forearm ridge gleam
  px(ctx, cx - 77, 56, 2, 16, SKIN.deep); // forearm flexor groove
  // Clenched fist with thumb & knuckle ridges
  fillPixelEllipse(ctx, cx - 74, 34, 12, 11, SKIN.hi);
  px(ctx, cx - 84, 28, 18, 4, SKIN.spec);
  for (let k = 0; k < 4; k++) {
    px(ctx, cx - 83 + k * 4, 30, 3, 7, SKIN.light);
    px(ctx, cx - 80 + k * 4, 30, 1, 8, SKIN.deep);
  }
  fillPixelEllipse(ctx, cx - 66, 37, 5, 4, SKIN.light); // folded thumb

  // RIGHT FLEXED ARM (mirrored warm lighting: shoulder cx+40,78 -> elbow cx+82,82 -> fist cx+76,34)
  fillPixelQuad(ctx, cx + 42, 78, cx + 78, 82, 22, SKIN.shade);
  fillPixelEllipse(ctx, cx + 60, 72, 16, 10, SKIN.mid);
  fillPixelEllipse(ctx, cx + 59, 69, 11, 5, SKIN.light);
  px(ctx, cx + 55, 66, 8, 2, SKIN.hi);
  px(ctx, cx + 54, 74, 10, 1, SKIN.deep);
  fillPixelEllipse(ctx, cx + 58, 88, 14, 6, SKIN.deep);
  px(ctx, cx + 48, 81, 24, 2, SKIN.deep);
  // Elbow & forearm
  fillPixelEllipse(ctx, cx + 80, 82, 10, 10, SKIN.mid);
  fillPixelQuad(ctx, cx + 82, 80, cx + 76, 42, 18, SKIN.mid);
  fillPixelQuad(ctx, cx + 75, 78, cx + 71, 44, 6, SKIN.light);
  fillPixelQuad(ctx, cx + 85, 76, cx + 80, 44, 5, SKIN.deep);
  px(ctx, cx + 76, 56, 2, 16, SKIN.deep);
  // Clenched fist
  fillPixelEllipse(ctx, cx + 74, 34, 12, 11, SKIN.light);
  px(ctx, cx + 66, 28, 18, 4, SKIN.hi);
  for (let k = 0; k < 4; k++) {
    px(ctx, cx + 68 + k * 4, 30, 3, 7, SKIN.mid);
    px(ctx, cx + 71 + k * 4, 30, 1, 8, SKIN.deep);
  }
  fillPixelEllipse(ctx, cx + 66, 37, 5, 4, SKIN.mid);

  drawPavelActionHead32Bit(ctx, cx, 4, false);

  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#f43f5e");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

/**
 * Reusable 32-Bit Articulated Anatomical Upper Arm (58x32 native 1px).
 * Joint origin at (9, 16) -> elbow at (49, 16). Peaked bicep on top, tricep below, crisp outline.
 */
function buildMuscularUpperArm(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(58, 32);
  // Base muscular mass
  fillPixelQuad(ctx, 10, 16, 48, 16, 18, SKIN.mid);
  // Peaked bicep belly along top edge
  fillPixelEllipse(ctx, 29, 11, 16, 7, SKIN.light);
  fillPixelEllipse(ctx, 28, 9, 11, 4, SKIN.hi);
  px(ctx, 23, 7, 9, 2, SKIN.spec);
  // Tricep underside & anatomical separation groove
  fillPixelEllipse(ctx, 28, 22, 14, 5, SKIN.shade);
  px(ctx, 15, 17, 28, 2, SKIN.deep);
  // Rounded deltoid / elbow caps
  fillPixelEllipse(ctx, 11, 15, 8, 8, SKIN.light);
  fillPixelEllipse(ctx, 10, 13, 5, 4, SKIN.hi);
  fillPixelEllipse(ctx, 47, 16, 7, 7, SKIN.mid);
  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#f43f5e");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

/**
 * Reusable 32-Bit Articulated Anatomical Forearm & Clenched Fist (64x30 native 1px).
 * Elbow origin at (9, 15) -> wrist/fist center at (52, 15).
 */
function buildMuscularForearmFist(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(64, 30);
  // Tapered muscular forearm (thick brachioradialis near elbow -> tight wrist tendons)
  for (let x = 8; x <= 48; x++) {
    const t = (x - 8) / 40;
    const halfH = Math.round(9 - t * 3.5);
    for (let y = 15 - halfH; y <= 15 + halfH; y++) {
      const relY = (y - (15 - halfH)) / Math.max(1, halfH * 2);
      const col =
        relY < 0.25 ? SKIN.hi : relY < 0.58 ? SKIN.light : relY < 0.82 ? SKIN.mid : SKIN.shade;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Forearm highlight ridge & flexor shadow crease
  px(ctx, 14, 9, 18, 2, SKIN.spec);
  px(ctx, 16, 16, 24, 1, SKIN.deep);
  // Clenched fist at end (x: 45..60)
  fillPixelEllipse(ctx, 52, 15, 8, 8, SKIN.light);
  fillPixelEllipse(ctx, 51, 12, 6, 4, SKIN.hi);
  px(ctx, 48, 9, 7, 2, SKIN.spec);
  px(ctx, 52, 11, 1, 8, SKIN.deep);
  px(ctx, 55, 11, 1, 8, SKIN.deep);
  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#f43f5e");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

/**
 * 32-Bit Horizontal Side-Profile Muscular Pavel (228x104 native 1px) for 1-Finger Pushups!
 * Deeply sculpted deltoid cap, side pectoral, flared lat, serratus ribs, oblique wall & boots.
 */
function buildPavelPushupBody(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(228, 104);

  // 1. Heavy Black Combat Boots & Dark Creased Trousers on right (x: 118..220)
  fillPixelQuad(ctx, 120, 48, 198, 70, 24, "#111827");
  fillPixelQuad(ctx, 122, 43, 196, 64, 9, "#243044");
  fillPixelQuad(ctx, 124, 41, 162, 51, 3, "#475569"); // sunlit quadriceps crease
  fillPixelQuad(ctx, 124, 57, 194, 76, 6, "#05070a"); // lower leg shadow
  // Knee crease detail
  px(ctx, 160, 52, 3, 14, "#05070a");
  px(ctx, 163, 50, 2, 10, "#334155");
  // Heavy laced Czech combat boot planted on toe pivot
  px(ctx, 194, 62, 22, 28, "#030712");
  px(ctx, 196, 64, 14, 12, "#1e293b");
  px(ctx, 198, 65, 10, 4, "#475569");
  px(ctx, 211, 70, 6, 20, "#0f172a"); // lugged sole

  // Stitched leather belt & gold buckle
  px(ctx, 116, 33, 9, 29, "#3b1f10");
  px(ctx, 118, 34, 4, 27, "#6b391e");
  px(ctx, 118, 43, 6, 10, VZ95_PALETTE.goldMid);
  px(ctx, 119, 44, 4, 4, VZ95_PALETTE.goldHi);

  // 2. Sculpted Horizontal Muscular Back, Side Chest, Lats, Serratus & Abs (x: 54..118)
  fillPixelQuad(ctx, 58, 42, 115, 47, 30, SKIN.light);
  fillPixelQuad(ctx, 60, 32, 113, 37, 12, SKIN.hi);
  fillPixelQuad(ctx, 64, 29, 108, 33, 4, SKIN.spec); // sunlit dorsal spine & upper back
  fillPixelQuad(ctx, 62, 52, 112, 56, 9, SKIN.mid);
  fillPixelQuad(ctx, 64, 57, 112, 59, 4, SKIN.shade);
  // Sculpted side pectoral bulge beneath shoulder
  fillPixelEllipse(ctx, 74, 52, 13, 9, SKIN.mid);
  fillPixelEllipse(ctx, 72, 50, 10, 6, SKIN.light);
  px(ctx, 64, 57, 18, 2, SKIN.deep);
  // Flared lat sweep + 3 serratus ribs + taut oblique/abs line
  fillPixelQuad(ctx, 76, 38, 100, 44, 8, SKIN.hi);
  for (let r = 0; r < 3; r++) {
    px(ctx, 84 + r * 6, 46 + r, 4, 8, SKIN.shade);
    px(ctx, 85 + r * 6, 45 + r, 2, 6, SKIN.hi);
  }
  // Sculpted side-view abdominal definition along bottom
  for (let a = 0; a < 3; a++) {
    fillPixelEllipse(ctx, 92 + a * 8, 56, 4, 3, SKIN.light);
    px(ctx, 90 + a * 8, 59, 5, 1, SKIN.deep);
  }

  // Sculpted Multi-Head Deltoid Shoulder Cap
  fillPixelEllipse(ctx, 66, 39, 15, 14, SKIN.mid);
  fillPixelEllipse(ctx, 64, 36, 13, 10, SKIN.light);
  fillPixelEllipse(ctx, 62, 33, 9, 6, SKIN.hi);
  px(ctx, 57, 30, 8, 3, SKIN.spec);
  px(ctx, 73, 34, 2, 14, SKIN.deep); // rear deltoid separation

  // 3. ~50% Enlarged Side-Profile Action Head looking intently down/left (x: 4..60, y: 6..62)
  px(ctx, 48, 31, 14, 16, SKIN.mid);
  px(ctx, 50, 33, 9, 6, SKIN.shade);
  fillPixelEllipse(ctx, 32, 33, 25, 22, SKIN.light);
  fillPixelEllipse(ctx, 27, 28, 18, 14, SKIN.hi);
  px(ctx, 16, 24, 9, 4, SKIN.spec);
  // Swept silver-white hair crown
  fillPixelEllipse(ctx, 37, 15, 24, 11, VZ95_PALETTE.silverBright);
  fillPixelEllipse(ctx, 35, 11, 20, 7, VZ95_PALETTE.silverPure);
  px(ctx, 37, 21, 18, 13, VZ95_PALETTE.silverMid);
  // Huge side-profile gold-rimmed black aviators
  px(ctx, 11, 27, 24, 3, VZ95_PALETTE.goldHi);
  px(ctx, 9, 30, 19, 10, "#030712");
  px(ctx, 12, 31, 8, 3, "#00f5d4");
  px(ctx, 14, 34, 5, 2, "#ffffff");
  // Resolute silver mustache & jaw beard
  px(ctx, 10, 42, 22, 8, VZ95_PALETTE.silverBright);
  px(ctx, 13, 42, 16, 4, VZ95_PALETTE.silverPure);
  px(ctx, 15, 49, 22, 7, VZ95_PALETTE.pepperMid);

  applyDirectionalRimLight(c, ctx, "#22d3ee", "top-left", "#ec4899");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

/**
 * 32-Bit Clothed Leaning Side-Profile Muscular Pavel for the Stationary Ergometer Bike (144x136).
 * Wears proper dark tactical athletic training shorts covering pelvis, glutes & upper hip on the
 * saddle (completely eliminating the bare butt!), with deeply sculpted leaning back, lats,
 * traps, serratus ribs, deltoid, bicep/forearm gripping forward, and side-profile head.
 * Anchor: hip/pelvis saddle contact at (36, 108), hand grip at (130, 86).
 */
function buildPavelBikeUpper(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(144, 136);

  // 1. Sculpted Leaning Muscular Torso (rising from hip (40, 96) -> chest/shoulder (74, 58))
  fillPixelQuad(ctx, 42, 92, 74, 56, 30, SKIN.light);
  // Sunlit upper back & trapezius ridge along top-left slope
  fillPixelQuad(ctx, 38, 84, 70, 48, 11, SKIN.hi);
  fillPixelQuad(ctx, 44, 76, 68, 48, 4, SKIN.spec);
  // Warm lower chest/abdominal underside shadow
  fillPixelQuad(ctx, 50, 96, 80, 66, 9, SKIN.mid);
  fillPixelQuad(ctx, 54, 98, 82, 72, 4, SKIN.shade);

  // Flared latissimus dorsi + 3 sculpted serratus ribs + side pectoral + oblique
  fillPixelEllipse(ctx, 64, 68, 12, 8, SKIN.hi); // upper back lat mass
  px(ctx, 58, 74, 14, 2, SKIN.shade);
  for (let r = 0; r < 3; r++) {
    px(ctx, 58 + r * 4, 78 + r * 4, 8, 2, SKIN.shade);
    px(ctx, 58 + r * 4, 77 + r * 4, 6, 1, SKIN.hi);
  }
  fillPixelEllipse(ctx, 81, 68, 10, 8, SKIN.light); // leaning side pectoral bulge
  px(ctx, 76, 74, 11, 2, SKIN.deep);

  // 2. DARK ATHLETIC / TACTICAL TRAINING SHORTS (completely covers pelvis, glutes & hip on saddle!)
  // Elastic athletic waistband wrapping tightly around lower waist
  fillPixelQuad(ctx, 29, 86, 56, 100, 7, "#334155");
  fillPixelQuad(ctx, 30, 86, 55, 99, 3, "#64748b");
  // Full dark contoured shorts covering entire glutes, seat & upper hip (x: 16..62, y: 90..124)
  fillPixelEllipse(ctx, 36, 106, 22, 16, "#111827");
  fillPixelEllipse(ctx, 34, 101, 18, 10, "#1e293b");
  fillPixelEllipse(ctx, 30, 96, 11, 5, "#334155"); // top fabric fold highlight
  // Shorts thigh cuff extending forward-down to join seamlessly with pedaling legs
  fillPixelQuad(ctx, 36, 108, 56, 118, 18, "#111827");
  fillPixelQuad(ctx, 36, 104, 54, 112, 6, "#243044");
  // Subtle tactical side stripe & stitched hem
  fillPixelQuad(ctx, 32, 92, 48, 115, 3, "#475569");
  px(ctx, 20, 115, 28, 3, "#05070a");

  // 3. Sculpted Multi-Head Deltoid + Peaked Bicep/Tricep + Muscular Forearm Reaching to Handlebars
  fillPixelEllipse(ctx, 74, 58, 13, 12, SKIN.mid);
  fillPixelEllipse(ctx, 72, 55, 11, 9, SKIN.light);
  fillPixelEllipse(ctx, 70, 52, 7, 5, SKIN.hi);
  px(ctx, 67, 50, 6, 2, SKIN.spec);
  // Upper arm angling down-right from shoulder (74,58) -> elbow (98,78)
  fillPixelQuad(ctx, 76, 60, 99, 78, 16, SKIN.light);
  fillPixelQuad(ctx, 78, 56, 98, 72, 6, SKIN.hi);
  fillPixelQuad(ctx, 74, 65, 96, 82, 5, SKIN.shade);
  px(ctx, 82, 66, 14, 2, SKIN.deep); // bicep/tricep split
  // Muscular forearm angling forward to grip handlebar at (130, 86)
  fillPixelQuad(ctx, 98, 78, 128, 86, 13, SKIN.light);
  fillPixelQuad(ctx, 99, 75, 126, 82, 5, SKIN.hi);
  px(ctx, 104, 79, 16, 1, SKIN.deep);
  // Gripping hand & knuckles wrapped firmly on handlebar
  fillPixelEllipse(ctx, 130, 86, 7, 7, SKIN.hi);
  px(ctx, 127, 83, 6, 2, SKIN.spec);
  px(ctx, 129, 86, 5, 3, SKIN.shade);

  // 4. ~50% Enlarged Side-Profile Head Facing Right Toward Console (center ~(92, 30))
  fillPixelQuad(ctx, 72, 48, 86, 36, 15, SKIN.mid);
  px(ctx, 75, 42, 8, 5, SKIN.shade);
  const hx = 92;
  const hy = 30;
  fillPixelEllipse(ctx, hx, hy, 24, 22, SKIN.light);
  fillPixelEllipse(ctx, hx + 3, hy - 4, 17, 14, SKIN.hi);
  px(ctx, hx + 7, hy - 8, 8, 4, SKIN.spec);
  // Sculpted nose profile
  px(ctx, hx + 20, hy - 4, 8, 8, SKIN.hi);
  px(ctx, hx + 22, hy, 6, 4, SKIN.spec);
  // Swept silver-white hair crown
  fillPixelEllipse(ctx, hx - 5, hy - 16, 23, 10, VZ95_PALETTE.silverBright);
  fillPixelEllipse(ctx, hx - 4, hy - 20, 19, 7, VZ95_PALETTE.silverPure);
  px(ctx, hx - 22, hy - 11, 12, 17, VZ95_PALETTE.pepperMid);
  // Huge gold-rimmed black aviators with cyan gleam
  px(ctx, hx - 3, hy - 8, 26, 3, VZ95_PALETTE.goldHi);
  px(ctx, hx + 3, hy - 5, 19, 10, "#030712");
  px(ctx, hx + 7, hy - 4, 8, 3, "#00f5d4");
  px(ctx, hx + 10, hy - 2, 4, 2, "#ffffff");
  // Full silver mustache & salt-and-pepper beard
  px(ctx, hx + 4, hy + 7, 22, 7, VZ95_PALETTE.silverPure);
  px(ctx, hx + 1, hy + 11, 20, 4, VZ95_PALETTE.silverBright);
  px(ctx, hx - 4, hy + 14, 23, 7, VZ95_PALETTE.pepperMid);
  px(ctx, hx + 7, hy + 15, 9, 3, "#5c2610");

  applyDirectionalRimLight(c, ctx, "#22d3ee", "top-right", "#ec4899");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

/**
 * 32-Bit Full-Body Heroic Czech vz. 95 Uniform Pavel (152x212 native 1px).
 */
function buildPavelVz95Full(withWarpaint: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(152, 212);
  const cx = 76;

  // vz. 95 Leaf-Camo Combat Trousers (y: 124..180)
  for (let y = 124; y <= 178; y++) {
    const spread = Math.round(((y - 124) / 54) * 6);
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? cx - 30 - spread : cx + 6 + spread;
      for (let dx = 0; dx < 24; dx++) {
        const shade = dx < 4 ? 0.16 : dx > 19 ? -0.22 : 0;
        ctx.fillStyle = sampleVz95Camo(x0 + dx, y, shade);
        ctx.fillRect(x0 + dx, y, 1, 1);
      }
    }
  }
  // Cargo pockets
  px(ctx, cx - 35, 140, 6, 16, VZ95_PALETTE.pantsMid);
  px(ctx, cx + 29, 140, 6, 16, VZ95_PALETTE.pantsDark);

  // Molded Tactical Knee Pads with Straps & Edge Specular
  for (const kx of [cx - 33, cx + 9]) {
    px(ctx, kx, 149, 24, 14, VZ95_PALETTE.padCol);
    px(ctx, kx + 2, 151, 20, 4, "#334155");
    px(ctx, kx + 4, 152, 14, 2, "#64748b");
    px(ctx, kx + 2, 159, 20, 2, "#0c0d10");
  }

  // Heavy Laced Czech "Kanady" Combat Boots with Lugged Soles (y: 176..206)
  for (const [bx, dir] of [
    [cx - 39, -1],
    [cx + 11, 1],
  ] as const) {
    px(ctx, bx, 176, 28, 24, VZ95_PALETTE.bootMain);
    px(ctx, bx + (dir < 0 ? 3 : 6), 178, 12, 14, VZ95_PALETTE.bootHi);
    // Crisp boot laces
    for (let ly = 180; ly <= 190; ly += 4) {
      px(ctx, bx + 9, ly, 10, 2, "#0c0d10");
      px(ctx, bx + 10, ly, 8, 1, "#64748b");
    }
    // Thick treaded rubber sole
    px(ctx, bx - 2, 198, 32, 8, VZ95_PALETTE.soleCol);
    for (let tx = bx; tx < bx + 28; tx += 6) {
      px(ctx, tx, 204, 3, 2, "#334155");
    }
  }

  // Broad vz. 95 Camo Combat Jacket Torso (y: 62..126)
  for (let y = 62; y <= 126; y++) {
    const t = (y - 62) / 64;
    const half = Math.round(t < 0.28 ? 35 + t * 14 : 39 - (t - 0.28) * 10);
    for (let x = cx - half; x <= cx + half; x++) {
      const dxL = x - (cx - half);
      const dxR = cx + half - x;
      const shade = dxL < 8 ? 0.22 : dxR < 10 ? -0.25 : 0;
      ctx.fillStyle = sampleVz95Camo(x, y, shade);
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Center jacket storm flap & tactical utility belt
  px(ctx, cx - 2, 68, 5, 56, VZ95_PALETTE.camoDark);
  px(ctx, cx - 32, 120, 64, 7, "#18181b");
  px(ctx, cx - 7, 119, 14, 9, "#475569");
  px(ctx, cx - 5, 121, 10, 5, VZ95_PALETTE.goldMid);

  // Articulated vz. 95 Jacket Sleeves & Tactical Gloved Hands
  for (const side of [-1, 1]) {
    const ax = side < 0 ? cx - 56 : cx + 38;
    for (let y = 66; y <= 118; y++) {
      for (let dx = 0; dx < 18; dx++) {
        const shade = side < 0 ? (dx < 5 ? 0.2 : -0.1) : dx > 12 ? -0.25 : 0.1;
        ctx.fillStyle = sampleVz95Camo(ax + dx, y, shade);
        ctx.fillRect(ax + dx, y, 1, 1);
      }
    }
    // Knuckle-armored charcoal tactical gloves + fingers
    px(ctx, ax + 2, 118, 14, 14, "#1e293b");
    px(ctx, ax + 4, 120, 10, 4, "#475569");
    px(ctx, ax + 3, 128, 12, 6, VZ95_PALETTE.skinLight);
  }

  // Iconic Red-and-Black Flannel Collar Wink beneath vz. 95 collar!
  for (let y = 58; y <= 67; y++) {
    for (let x = cx - 15; x <= cx + 15; x++) {
      const check = ((Math.floor(x / 4) + Math.floor(y / 4)) & 1) === 0;
      ctx.fillStyle = check ? VZ95_PALETTE.flannelRed : VZ95_PALETTE.flannelBlack;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Folded vz. 95 collar lapels
  fillPixelQuad(ctx, cx - 22, 60, cx - 12, 70, 6, VZ95_PALETTE.camoHi);
  fillPixelQuad(ctx, cx + 22, 60, cx + 12, 70, 6, VZ95_PALETTE.camoDark);

  drawPavelActionHead32Bit(ctx, cx, 6, withWarpaint);

  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#f43f5e");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

/**
 * 32-Bit Extreme Sergio Leone Close-Up Portrait (336x288 native 1px) for Beat 10!
 * Aviator lenses centered at (-46, -24) and (+46, -24) relative to (168, 144).
 */
function buildPavelCloseupPortrait(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(336, 288);
  const cx = 168;

  // Broad vz. 95 Leaf-Camo Shoulders & Tactical Collar (y: 196..288)
  for (let y = 196; y < 288; y++) {
    const t = (y - 196) / 92;
    const half = Math.min(164, Math.round(118 + t * 56));
    for (let x = cx - half; x <= cx + half; x++) {
      const dxL = x - (cx - half);
      const dxR = cx + half - x;
      const shade = dxL < 24 ? 0.25 : dxR < 28 ? -0.3 : 0;
      ctx.fillStyle = sampleVz95Camo(Math.floor(x * 0.7), Math.floor(y * 0.7), shade);
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Tactical vest shoulder straps with brass buckles peeking on shoulders
  px(ctx, cx - 104, 198, 28, 90, VZ95_PALETTE.vestMain);
  px(ctx, cx - 100, 200, 10, 88, VZ95_PALETTE.vestHi);
  px(ctx, cx - 96, 234, 14, 10, VZ95_PALETTE.goldMid);
  px(ctx, cx + 76, 198, 28, 90, VZ95_PALETTE.vestMain);
  px(ctx, cx + 80, 200, 10, 88, VZ95_PALETTE.vestHi);
  px(ctx, cx + 82, 234, 14, 10, VZ95_PALETTE.goldMid);

  // Red-and-Black Flannel Collar Wink at Throat
  for (let y = 192; y <= 218; y++) {
    for (let x = cx - 46; x <= cx + 46; x++) {
      const rx = Math.floor((x - (cx - 46)) / 10) % 2 === 0;
      const ry = Math.floor((y - 192) / 9) % 2 === 0;
      ctx.fillStyle = rx && ry ? "#ef4444" : rx || ry ? "#991b1b" : "#18181b";
      ctx.fillRect(x, y, 1, 1);
    }
  }

  // Muscular Weathered Neck
  for (let y = 166; y <= 200; y++) {
    for (let x = cx - 38; x <= cx + 38; x++) {
      const rel = (x - (cx - 38)) / 76;
      ctx.fillStyle =
        rel < 0.25
          ? VZ95_PALETTE.skinLight
          : rel < 0.75
            ? VZ95_PALETTE.skinMid
            : VZ95_PALETTE.skinShade;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Cast shadow beneath jawline
  px(ctx, cx - 36, 174, 72, 10, "#6e3b24");

  // Sculpted Ears
  fillPixelEllipse(ctx, cx - 78, 126, 11, 24, VZ95_PALETTE.skinMid);
  fillPixelEllipse(ctx, cx - 76, 126, 6, 16, VZ95_PALETTE.skinShade);
  fillPixelEllipse(ctx, cx + 78, 126, 11, 24, VZ95_PALETTE.skinMid);
  fillPixelEllipse(ctx, cx + 76, 126, 6, 16, VZ95_PALETTE.skinShade);

  // High-Detail Weathered Face (x: cx-74..cx+74, y: 46..182)
  for (let y = 46; y <= 182; y++) {
    const jaw = y > 134 ? Math.round(((y - 134) / 48) * 28) : 0;
    const crown = y < 64 ? Math.round(((64 - y) / 18) * 14) : 0;
    const half = 72 - jaw - crown;
    for (let x = cx - half; x <= cx + half; x++) {
      const rel = (x - (cx - half)) / Math.max(1, half * 2);
      const browShadow = y > 82 && y < 96 ? -0.15 : 0;
      let col: string;
      if (rel + browShadow < 0.28 && y < 130) {
        col = bayerPick(x, y, Math.max(0, rel / 0.28), "#fde2ce", VZ95_PALETTE.skinHi);
      } else if (rel < 0.68) {
        col = bayerPick(x, y, (rel - 0.28) / 0.4, VZ95_PALETTE.skinLight, VZ95_PALETTE.skinMid);
      } else {
        col = bayerPick(x, y, (rel - 0.68) / 0.32, VZ95_PALETTE.skinMid, VZ95_PALETTE.skinShade);
      }
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Brow furrow creases & weathered nose bridge
  px(ctx, cx - 34, 68, 68, 2, VZ95_PALETTE.skinShade);
  px(ctx, cx - 24, 75, 48, 2, VZ95_PALETTE.skinMid);
  px(ctx, cx - 7, 108, 14, 30, VZ95_PALETTE.skinHi);
  px(ctx, cx - 13, 132, 26, 9, VZ95_PALETTE.skinMid);
  px(ctx, cx - 10, 139, 7, 3, "#6e3b24");
  px(ctx, cx + 3, 139, 7, 3, "#6e3b24");

  // Layered Swept Silver-White Hair Crown & Salt-and-Pepper Sideburns
  for (let y = 10; y <= 76; y++) {
    const t = (y - 10) / 66;
    const half = Math.round(t < 0.45 ? 48 + t * 72 : 80 - (t - 0.45) * 10);
    for (let x = cx - half; x <= cx + half; x++) {
      if (y > 54 && Math.abs(x - cx) < 62) continue;
      const strand = (x * 3 + y * 2) % 9 < 2;
      const col =
        y < 28
          ? strand
            ? "#ffffff"
            : "#f1f5f9"
          : y < 50
            ? strand
              ? "#e2e8f0"
              : "#cbd5e1"
            : strand
              ? "#94a3b8"
              : "#64748b";
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  px(ctx, cx - 76, 68, 12, 46, VZ95_PALETTE.pepperMid);
  px(ctx, cx + 64, 68, 12, 46, VZ95_PALETTE.pepperMid);

  // Dual Tactical Cheek War-Paint Streaks (olive & charcoal)
  for (const side of [-1, 1]) {
    const wx = side < 0 ? cx - 64 : cx + 22;
    px(ctx, wx, 138, 42, 7, "#1a2810");
    px(ctx, wx + 2, 139, 38, 3, "#365314");
    px(ctx, wx + 4, 146, 34, 5, "#111a0a");
  }

  // Iconic Full Silver Mustache & Sculpted Salt-and-Pepper Beard
  for (let y = 148; y <= 184; y++) {
    const t = (y - 148) / 36;
    const half = Math.round(54 - t * 24);
    for (let x = cx - half; x <= cx + half; x++) {
      const bristle = ((x * 5 + y * 3) & 7) < 2;
      ctx.fillStyle = bristle ? "#f8fafc" : t < 0.4 ? "#cbd5e1" : "#94a3b8";
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Thick sculpted silver mustache arch
  fillPixelEllipse(ctx, cx, 154, 42, 11, VZ95_PALETTE.silverMid);
  fillPixelEllipse(ctx, cx, 151, 38, 8, VZ95_PALETTE.silverPure);
  for (let mx = cx - 32; mx <= cx + 32; mx += 6) {
    px(ctx, mx, 147, 2, 12, "#e2e8f0");
  }
  // Determined mouth line & white soul patch
  px(ctx, cx - 18, 164, 36, 4, "#4a2515");
  px(ctx, cx - 10, 169, 20, 7, VZ95_PALETTE.silverPure);

  // Oversized Gold-Rimmed Curved Black Aviators (ready for live flame + basket/dumpling reflections!)
  // Double gold brow bar & bridge
  px(ctx, cx - 76, 86, 152, 4, VZ95_PALETTE.goldMid);
  px(ctx, cx - 74, 86, 148, 2, VZ95_PALETTE.goldHi);
  px(ctx, cx - 10, 94, 20, 5, VZ95_PALETTE.goldHi);
  // Left curved aviator rim & jet-black glass lens
  fillPixelEllipse(ctx, cx - 42, 112, 34, 23, VZ95_PALETTE.goldMid);
  fillPixelEllipse(ctx, cx - 42, 112, 31, 20, "#020408");
  // Right curved aviator rim & jet-black glass lens
  fillPixelEllipse(ctx, cx + 42, 112, 34, 23, VZ95_PALETTE.goldMid);
  fillPixelEllipse(ctx, cx + 42, 112, 31, 20, "#020408");
  // Subtle curved top glass sheen
  px(ctx, cx - 64, 96, 20, 2, "#334155");
  px(ctx, cx + 20, 96, 20, 2, "#334155");

  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#f43f5e");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

/**
 * 32-Bit MOLLE Plate Carrier Vest with Czech Flag & Gold Rank Patch (92x80 native 1px).
 */
function buildTacticalVest(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(92, 80);

  // Padded shoulder straps & brass quick-release buckles
  px(ctx, 20, 2, 14, 16, VZ95_PALETTE.vestDark);
  px(ctx, 22, 4, 10, 12, VZ95_PALETTE.vestMain);
  px(ctx, 24, 7, 6, 5, VZ95_PALETTE.goldMid);
  px(ctx, 58, 2, 14, 16, VZ95_PALETTE.vestDark);
  px(ctx, 60, 4, 10, 12, VZ95_PALETTE.vestMain);
  px(ctx, 62, 7, 6, 5, VZ95_PALETTE.goldMid);

  // Armored chest plate body with MOLLE webbing rows
  px(ctx, 18, 12, 56, 62, VZ95_PALETTE.vestMain);
  px(ctx, 20, 14, 52, 24, VZ95_PALETTE.vestHi);
  for (let wy = 18; wy <= 34; wy += 6) {
    px(ctx, 22, wy, 48, 2, VZ95_PALETTE.vestDark);
    for (let wx = 26; wx <= 64; wx += 10) {
      px(ctx, wx, wy - 1, 2, 4, "#4b5e38");
    }
  }

  // 3 Dimensional Magazine Pouches with Velcro Flaps & Stitching
  for (const pxX of [21, 39, 57]) {
    px(ctx, pxX, 40, 15, 28, VZ95_PALETTE.pouchDark);
    px(ctx, pxX + 1, 41, 13, 25, VZ95_PALETTE.pouchCol);
    px(ctx, pxX + 1, 41, 13, 8, "#4c5f38"); // top flap
    px(ctx, pxX + 5, 49, 5, 3, VZ95_PALETTE.goldMid); // pull tab
  }
  px(ctx, 18, 68, 56, 6, VZ95_PALETTE.vestDark);

  // Left Shoulder Czech Tricolor Flag Patch
  px(ctx, 2, 18, 16, 12, INK);
  px(ctx, 3, 19, 14, 5, "#ffffff");
  px(ctx, 3, 24, 14, 5, "#dc2626");
  for (let dy = 0; dy < 10; dy++) {
    const tri = Math.min(dy + 1, 10 - dy);
    px(ctx, 3, 19 + dy, tri, 1, "#1d4ed8");
  }

  // Right Shoulder General Gold Rank Patch
  px(ctx, 74, 18, 16, 12, INK);
  px(ctx, 75, 19, 14, 10, "#1f2d14");
  px(ctx, 77, 21, 10, 6, VZ95_PALETTE.goldMid);
  px(ctx, 80, 22, 4, 4, VZ95_PALETTE.goldHi);

  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#f43f5e");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

/**
 * 32-Bit Legendary CZ BREN 2 Modular Assault Rifle (168x50 native 1px).
 */
function buildCzBren2(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(168, 50);

  // Folding Polymer Stock
  px(ctx, 4, 14, 34, 12, "#1e293b");
  px(ctx, 6, 15, 30, 4, "#475569");
  px(ctx, 4, 14, 8, 22, "#0f172a");
  px(ctx, 10, 26, 20, 4, "#334155");

  // Upper & Lower Brushed Steel Receiver
  px(ctx, 38, 12, 66, 16, "#1e293b");
  px(ctx, 40, 14, 62, 5, "#475569");
  px(ctx, 42, 15, 58, 2, "#64748b");
  // Ejection port & charging handle
  px(ctx, 64, 16, 16, 5, "#090d16");
  px(ctx, 84, 14, 6, 4, "#94a3b8");

  // Top Picatinny Rail + Glowing Cyan Holographic Reflex Sight
  for (let rx = 44; rx <= 118; rx += 5) {
    px(ctx, rx, 9, 3, 3, "#64748b");
  }
  px(ctx, 64, 2, 22, 8, "#0f172a");
  px(ctx, 66, 3, 18, 2, "#475569");
  px(ctx, 70, 4, 10, 5, "#00f5d4");
  px(ctx, 72, 5, 4, 2, "#ffffff");

  // Ergonomic Pistol Grip & Trigger Guard
  fillPixelQuad(ctx, 52, 28, 46, 44, 10, "#0f172a");
  fillPixelQuad(ctx, 51, 30, 47, 42, 4, "#334155");
  px(ctx, 58, 28, 14, 8, "#0f172a");
  px(ctx, 60, 29, 10, 5, "#1e293b");
  px(ctx, 64, 28, 2, 6, "#94a3b8"); // trigger

  // Magwell
  px(ctx, 74, 28, 16, 8, "#0f172a");
  px(ctx, 76, 29, 12, 5, "#334155");

  // Vented Modular Handguard, Gas Block, Fluted Barrel & 3-Prong Flash Hider
  px(ctx, 104, 13, 30, 12, "#334155");
  px(ctx, 106, 14, 26, 3, "#64748b");
  for (let vx = 108; vx <= 128; vx += 6) {
    px(ctx, vx, 18, 4, 3, "#090d16");
  }
  px(ctx, 134, 16, 22, 5, "#475569");
  px(ctx, 134, 16, 22, 2, "#94a3b8");
  // 3-prong flash hider
  px(ctx, 156, 14, 10, 9, "#64748b");
  px(ctx, 158, 17, 8, 3, "#090d16");

  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#f43f5e");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

function buildCzBren2Mag(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(34, 36);
  fillPixelQuad(ctx, 14, 4, 18, 30, 12, "#0f172a");
  fillPixelQuad(ctx, 14, 6, 17, 26, 6, "#334155");
  // Subtle brass 5.56mm cartridge rounds glowing through translucent polymer window
  for (let ry = 10; ry <= 22; ry += 4) {
    px(ctx, 13, ry, 7, 2, "#d97706");
    px(ctx, 14, ry, 3, 1, "#fde047");
  }
  px(ctx, 11, 29, 14, 4, "#64748b");
  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#f43f5e");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

/**
 * 32-Bit Ornate Czech Presidential Standard Barbell Plate (70x90 native 1px).
 */
function buildPresidentialStandard(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(70, 90);

  // Gold spearhead finial & gilded crossbeam
  px(ctx, 32, 2, 6, 10, VZ95_PALETTE.goldHi);
  px(ctx, 34, 0, 2, 4, "#ffffff");
  px(ctx, 8, 12, 54, 5, VZ95_PALETTE.goldMid);
  px(ctx, 10, 12, 50, 2, VZ95_PALETTE.goldHi);

  // Crisp white silk standard cloth
  fillBayerVGrad(ctx, 12, 17, 46, 58, ["#ffffff", "#f8fafc", "#e2e8f0"]);
  // Traditional Czech red-and-blue flame border triangles around all 4 edges
  for (let i = 0; i < 6; i++) {
    const col = i % 2 === 0 ? "#dc2626" : "#1d4ed8";
    px(ctx, 12, 18 + i * 9, 6, 6, col);
    px(ctx, 52, 22 + i * 9, 6, 6, i % 2 === 0 ? "#1d4ed8" : "#dc2626");
  }
  for (let i = 0; i < 4; i++) {
    px(ctx, 18 + i * 9, 17, 6, 5, i % 2 === 0 ? "#dc2626" : "#1d4ed8");
    px(ctx, 18 + i * 9, 70, 6, 5, i % 2 === 0 ? "#1d4ed8" : "#dc2626");
  }

  // Central Bohemian Crimson Shield & Golden Lion Emblem
  px(ctx, 22, 26, 26, 30, "#991b1b");
  px(ctx, 24, 28, 22, 26, "#dc2626");
  // Stylized golden lion silhouette + crown
  px(ctx, 31, 31, 8, 3, VZ95_PALETTE.goldHi);
  px(ctx, 29, 35, 12, 12, VZ95_PALETTE.goldHi);
  px(ctx, 27, 38, 4, 6, VZ95_PALETTE.goldMid);
  px(ctx, 39, 43, 5, 7, VZ95_PALETTE.goldHi);
  px(ctx, 28, 47, 14, 4, VZ95_PALETTE.goldMid);

  // Gold bottom fringe tassels
  for (let fx = 12; fx <= 54; fx += 4) {
    px(ctx, fx, 75, 2, 10, fx % 8 === 0 ? VZ95_PALETTE.goldHi : VZ95_PALETTE.goldMid);
  }

  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#f43f5e");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

function buildDartboard(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(84, 84);
  const cx = 42;
  const cy = 42;
  fillPixelEllipse(ctx, cx, cy, 40, 40, "#090d16");
  // Alternating bristle pie slices & red/green double/treble rings
  for (let y = 4; y < 80; y++) {
    for (let x = 4; x < 80; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > 36) continue;
      const ang = (Math.atan2(dy, dx) + Math.PI * 2) % (Math.PI * 2);
      const slice = Math.floor((ang / (Math.PI * 2)) * 20);
      const odd = slice % 2 === 0;
      let col: string;
      if (r <= 4) col = "#dc2626";
      else if (r <= 8) col = "#16a34a";
      else if ((r >= 31 && r <= 35) || (r >= 19 && r <= 22)) {
        col = odd ? "#dc2626" : "#16a34a";
      } else {
        col = odd ? "#111827" : "#f5eed6";
      }
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Metallic spider wire rim & bullseye highlight
  px(ctx, cx - 1, cy - 1, 2, 2, VZ95_PALETTE.goldHi);
  return c;
}

function buildTinMug(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(40, 40);
  // Curved red enamel handle
  fillPixelEllipse(ctx, 29, 20, 7, 9, "#991b1b");
  fillPixelEllipse(ctx, 29, 20, 4, 6, "rgba(0,0,0,0)");
  ctx.clearRect(25, 15, 7, 10);
  // Enamel body (Plecháček!)
  px(ctx, 7, 8, 22, 26, "#dc2626");
  px(ctx, 9, 10, 6, 22, "#ef4444");
  px(ctx, 11, 12, 2, 18, "#fca5a5");
  px(ctx, 23, 10, 6, 22, "#991b1b");
  // Rolled dark-blue/white enamel rim
  px(ctx, 6, 7, 24, 4, "#f8fafc");
  px(ctx, 6, 6, 24, 2, "#1e293b");
  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#f43f5e");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

function buildFoilSchnitzel(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(48, 34);
  fillPixelEllipse(ctx, 24, 18, 20, 12, "#64748b");
  fillPixelEllipse(ctx, 23, 17, 18, 10, "#cbd5e1");
  // Sharp crinkled aluminum foil facets
  fillPixelQuad(ctx, 10, 14, 24, 11, 5, "#ffffff");
  fillPixelQuad(ctx, 22, 18, 36, 14, 4, "#f1f5f9");
  fillPixelQuad(ctx, 14, 22, 30, 20, 3, "#94a3b8");
  px(ctx, 18, 12, 6, 3, "#ffffff");
  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#f43f5e");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

function buildParachutePack(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(64, 86);
  // Ukrainian Blue-and-Gold Contoured Airborne Pack
  px(ctx, 8, 6, 48, 38, "#0057b7");
  px(ctx, 10, 8, 44, 10, "#38bdf8");
  px(ctx, 8, 44, 48, 36, "#ffd60a");
  px(ctx, 10, 66, 44, 12, "#ca8a04");
  // Crossed webbing straps & stainless D-ring
  px(ctx, 16, 6, 6, 74, "#1e293b");
  px(ctx, 42, 6, 6, 74, "#1e293b");
  px(ctx, 8, 36, 48, 5, "#334155");
  px(ctx, 26, 34, 12, 9, "#94a3b8");
  px(ctx, 28, 36, 8, 5, "#e2e8f0");
  // Czech roundel patch on top flap
  fillPixelEllipse(ctx, 32, 22, 7, 7, "#ffffff");
  fillPixelEllipse(ctx, 32, 22, 5, 5, "#dc2626");
  fillPixelEllipse(ctx, 32, 22, 2, 2, "#1d4ed8");
  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#f43f5e");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

function buildReflectionBasket(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(40, 34);
  for (let a = 0; a <= 16; a++) {
    const ang = (a / 16) * Math.PI;
    const bx = Math.round(20 - Math.cos(ang) * 13);
    const by = Math.round(15 - Math.sin(ang) * 11);
    px(ctx, bx - 1, by - 1, 3, 3, "#f59e0b");
  }
  px(ctx, 5, 14, 30, 16, "#92400e");
  px(ctx, 7, 14, 26, 5, "#05070a"); // unmistakably empty dark interior!
  for (let wy = 19; wy <= 27; wy += 4) {
    for (let wx = 7; wx <= 29; wx += 6) {
      px(ctx, wx + ((wy / 4) % 2) * 2, wy, 4, 3, "#f59e0b");
      px(ctx, wx + ((wy / 4) % 2) * 2, wy, 4, 1, "#fde047");
    }
  }
  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#f43f5e");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

function buildReflectionDumpling(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(44, 34);
  fillPixelEllipse(ctx, 22, 18, 18, 11, "#ca8a04");
  fillPixelEllipse(ctx, 22, 17, 16, 10, "#fde68a");
  fillPixelEllipse(ctx, 21, 14, 12, 6, "#fef9c3");
  // Weeping eyes & gleaming blue tears
  px(ctx, 14, 15, 3, 3, INK);
  px(ctx, 27, 15, 3, 3, INK);
  px(ctx, 14, 18, 3, 8, "#38bdf8");
  px(ctx, 27, 18, 3, 8, "#38bdf8");
  px(ctx, 15, 19, 1, 5, "#e0f2fe");
  px(ctx, 28, 19, 1, 5, "#e0f2fe");
  px(ctx, 19, 22, 6, 2, INK);
  applyDirectionalRimLight(c, ctx, "#22d3ee", "left", "#f43f5e");
  applyChunkyOutline(c, ctx, SOR_INK, 2);
  return c;
}

export interface DemoMovieAct2Sprites {
  corridorBackdrop: HTMLCanvasElement;
  gymBackdrop: HTMLCanvasElement;
  armoryBackdrop: HTMLCanvasElement;
  cargoBayBackdrop: HTMLCanvasElement;
  pavelBackStand: HTMLCanvasElement;
  pavelBackWalk: readonly [
    HTMLCanvasElement,
    HTMLCanvasElement,
    HTMLCanvasElement,
    HTMLCanvasElement,
    HTMLCanvasElement,
    HTMLCanvasElement,
    HTMLCanvasElement,
    HTMLCanvasElement,
  ];
  pavelMuscularBase: HTMLCanvasElement;
  pavelSuitRipFlex: HTMLCanvasElement;
  muscularUpperArm: HTMLCanvasElement;
  muscularForearmFist: HTMLCanvasElement;
  pavelPushupBody: HTMLCanvasElement;
  pavelBikeUpper: HTMLCanvasElement;
  pavelVz95Base: HTMLCanvasElement;
  pavelVz95Warpaint: HTMLCanvasElement;
  pavelCloseupPortrait: HTMLCanvasElement;
  tacticalVest: HTMLCanvasElement;
  czBren2: HTMLCanvasElement;
  czBren2Mag: HTMLCanvasElement;
  presidentialStandard: HTMLCanvasElement;
  dartboard: HTMLCanvasElement;
  tinMug: HTMLCanvasElement;
  foilSchnitzel: HTMLCanvasElement;
  parachutePack: HTMLCanvasElement;
  reflectionBasket: HTMLCanvasElement;
  reflectionDumpling: HTMLCanvasElement;
}

export function createDemoMovieAct2Sprites(): DemoMovieAct2Sprites {
  return {
    corridorBackdrop: buildCorridorBackdrop(),
    gymBackdrop: buildGymBackdrop(),
    armoryBackdrop: buildArmoryBackdrop(),
    cargoBayBackdrop: buildCargoBayBackdrop(),
    pavelBackStand: buildPavelBackPose(null),
    pavelBackWalk: [
      buildPavelBackPose(0),
      buildPavelBackPose(1),
      buildPavelBackPose(2),
      buildPavelBackPose(3),
      buildPavelBackPose(4),
      buildPavelBackPose(5),
      buildPavelBackPose(6),
      buildPavelBackPose(7),
    ],
    pavelMuscularBase: buildPavelMuscularBase(),
    pavelSuitRipFlex: buildPavelSuitRipFlex(),
    muscularUpperArm: buildMuscularUpperArm(),
    muscularForearmFist: buildMuscularForearmFist(),
    pavelPushupBody: buildPavelPushupBody(),
    pavelBikeUpper: buildPavelBikeUpper(),
    pavelVz95Base: buildPavelVz95Full(false),
    pavelVz95Warpaint: buildPavelVz95Full(true),
    pavelCloseupPortrait: buildPavelCloseupPortrait(),
    tacticalVest: buildTacticalVest(),
    czBren2: buildCzBren2(),
    czBren2Mag: buildCzBren2Mag(),
    presidentialStandard: buildPresidentialStandard(),
    dartboard: buildDartboard(),
    tinMug: buildTinMug(),
    foilSchnitzel: buildFoilSchnitzel(),
    parachutePack: buildParachutePack(),
    reflectionBasket: buildReflectionBasket(),
    reflectionDumpling: buildReflectionDumpling(),
  };
}
