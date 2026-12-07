const INK = "#10140d";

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

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function pxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function pxEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
) {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const irx = Math.max(1, Math.round(rx));
  const iry = Math.max(1, Math.round(ry));
  ctx.fillStyle = fill;
  for (let dy = -iry; dy <= iry; dy++) {
    for (let dx = -irx; dx <= irx; dx++) {
      if ((dx * dx) / (irx * irx) + (dy * dy) / (iry * iry) <= 1) {
        ctx.fillRect(icx + dx, icy + dy, 1, 1);
      }
    }
  }
}

function applyPixelOutline(c: HTMLCanvasElement, ctx: CanvasRenderingContext2D, s: number) {
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  const gw = Math.floor(c.width / s);
  const gh = Math.floor(c.height / s);
  const solid = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      if (d[(y * s * c.width + x * s) * 4 + 3]! > 20) solid[y * gw + x] = 1;
    }
  }
  ctx.fillStyle = INK;
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      const i = y * gw + x;
      if (solid[i]) continue;
      if (
        (x > 0 && solid[i - 1]) ||
        (x < gw - 1 && solid[i + 1]) ||
        (y > 0 && solid[i - gw]) ||
        (y < gh - 1 && solid[i + gw])
      ) {
        ctx.fillRect(x * s, y * s, s, s);
      }
    }
  }
}

/**
 * 4-frame back-view dark presidential suit walking stride (80x112, 2px grid).
 */
function buildPavelBackWalkFrame(frame: 0 | 1 | 2 | 3): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(80, 112);
  const s = 2;
  const r = (x: number, y: number, w: number, h: number, col: string) =>
    pxRect(ctx, x * s, y * s, w * s, h * s, col);

  const bob = frame === 1 || frame === 3 ? -1 : 0;
  const leftLegY = frame === 0 ? 35 : frame === 1 ? 37 : frame === 2 ? 39 : 36;
  const rightLegY = frame === 2 ? 35 : frame === 3 ? 37 : frame === 0 ? 39 : 36;
  const leftArmY = frame === 0 ? 18 : frame === 2 ? 22 : 20;
  const rightArmY = frame === 2 ? 18 : frame === 0 ? 22 : 20;

  // Trousers & dress shoes (back view)
  r(13, 33 + bob, 6, leftLegY - 22, "#111827");
  r(14, 33 + bob, 2, leftLegY - 23, "#1f2937");
  r(13, leftLegY + 11, 6, 3, "#030712");

  r(21, 33 + bob, 6, rightLegY - 22, "#111827");
  r(22, 33 + bob, 2, rightLegY - 23, "#1f2937");
  r(21, rightLegY + 11, 6, 3, "#030712");

  // Swinging suit arms
  r(7, leftArmY + bob, 4, 15, "#111827");
  r(8, leftArmY + bob + 1, 1, 13, "#1f2937");
  r(8, leftArmY + bob + 15, 3, 2, VZ95_PALETTE.skinLight);

  r(29, rightArmY + bob, 4, 15, "#111827");
  r(31, rightArmY + bob + 1, 1, 13, "#090d16");
  r(29, rightArmY + bob + 15, 3, 2, VZ95_PALETTE.skinLight);

  // Broad tailored suit jacket back + vent seam
  r(11, 16 + bob, 18, 19, "#111827");
  r(12, 16 + bob, 5, 18, "#1f2937");
  r(24, 16 + bob, 4, 18, "#090d16");
  r(19, 25 + bob, 1, 10, "#030712"); // center vent
  // White shirt collar peeking at back of neck
  r(16, 14 + bob, 8, 2, "#f8fafc");
  // Neck & ears
  r(17, 12 + bob, 6, 3, VZ95_PALETTE.skinMid);
  r(13, 8 + bob, 2, 4, VZ95_PALETTE.skinMid);
  r(25, 8 + bob, 2, 4, VZ95_PALETTE.skinMid);
  // Swept silver hair (back of head)
  r(14, 3 + bob, 12, 9, VZ95_PALETTE.silverBright);
  r(15, 2 + bob, 10, 3, VZ95_PALETTE.silverPure);
  r(14, 9 + bob, 12, 3, VZ95_PALETTE.silverMid);
  r(16, 11 + bob, 8, 2, VZ95_PALETTE.pepperMid);

  applyPixelOutline(c, ctx, s);
  return c;
}

/**
 * Sculpted muscular torso & tactical trousers base for suit-rip & barbell vignettes (84x116, 2px grid).
 */
function buildPavelMuscularBase(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(84, 116);
  const s = 2;
  const r = (x: number, y: number, w: number, h: number, col: string) =>
    pxRect(ctx, x * s, y * s, w * s, h * s, col);

  // Dark dress trousers & shoes
  r(14, 38, 6, 17, "#111827");
  r(15, 38, 2, 16, "#1f2937");
  r(22, 38, 6, 17, "#111827");
  r(23, 38, 2, 16, "#1f2937");
  r(13, 53, 7, 3, "#030712");
  r(22, 53, 7, 3, "#030712");

  // Broad muscular chest, pecs, abs & shoulders
  r(12, 19, 18, 19, VZ95_PALETTE.skinLight);
  r(12, 19, 4, 18, VZ95_PALETTE.skinMid);
  r(26, 19, 4, 18, VZ95_PALETTE.skinMid);
  // Defined pectorals
  r(14, 21, 6, 5, VZ95_PALETTE.skinHi);
  r(22, 21, 6, 5, VZ95_PALETTE.skinHi);
  r(20, 22, 2, 12, VZ95_PALETTE.skinShade);
  // Ab plates
  r(16, 28, 4, 3, VZ95_PALETTE.skinHi);
  r(22, 28, 4, 3, VZ95_PALETTE.skinHi);
  r(16, 32, 4, 3, VZ95_PALETTE.skinHi);
  r(22, 32, 4, 3, VZ95_PALETTE.skinHi);
  // Belt
  r(13, 37, 16, 2, "#3f2e21");
  r(19, 37, 4, 2, VZ95_PALETTE.goldMid);

  // Head + silver hair + aviators + mustache
  r(17, 16, 8, 3, VZ95_PALETTE.skinShade);
  r(15, 7, 12, 10, VZ95_PALETTE.skinLight);
  r(16, 7, 10, 5, VZ95_PALETTE.skinHi);
  r(14, 2, 14, 5, VZ95_PALETTE.silverPure);
  r(14, 6, 2, 4, VZ95_PALETTE.pepperMid);
  r(26, 6, 2, 4, VZ95_PALETTE.pepperMid);
  r(16, 10, 5, 3, "#05070a");
  r(22, 10, 5, 3, "#05070a");
  r(21, 10, 1, 1, VZ95_PALETTE.goldHi);
  r(17, 10, 2, 1, "#00f5d4");
  r(23, 10, 2, 1, "#00f5d4");
  r(16, 14, 10, 3, VZ95_PALETTE.silverMid);
  r(18, 14, 6, 2, VZ95_PALETTE.silverPure);

  applyPixelOutline(c, ctx, s);
  return c;
}

/**
 * Full heroic Czech vz. 95 uniform Pavel matching HeroSpriteBuilder.ts (88x120, 2px grid).
 */
function buildPavelVz95Full(withWarpaint: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(88, 120);
  const s = 2;
  const r = (x: number, y: number, w: number, h: number, col: string) =>
    pxRect(ctx, x * s, y * s, w * s, h * s, col);

  // vz. 95 Camo Combat Trousers + Tactical Knee Pads + Heavy Kanady Boots
  r(14, 38, 6, 12, VZ95_PALETTE.pantsMid);
  r(14, 38, 2, 12, VZ95_PALETTE.pantsDark);
  r(18, 40, 2, 6, VZ95_PALETTE.pantsHi);
  r(24, 38, 6, 12, VZ95_PALETTE.pantsMid);
  r(24, 38, 2, 12, VZ95_PALETTE.pantsDark);
  r(28, 40, 2, 6, VZ95_PALETTE.pantsHi);

  // Knee pads
  r(14, 43, 6, 3, VZ95_PALETTE.padCol);
  r(15, 44, 4, 1, VZ95_PALETTE.bootHi);
  r(24, 43, 6, 3, VZ95_PALETTE.padCol);
  r(25, 44, 4, 1, VZ95_PALETTE.bootHi);

  // Heavy treaded combat boots (Kanady)
  r(13, 50, 7, 6, VZ95_PALETTE.bootMain);
  r(14, 51, 3, 2, VZ95_PALETTE.bootHi);
  r(12, 55, 8, 2, VZ95_PALETTE.soleCol);
  r(24, 50, 7, 6, VZ95_PALETTE.bootMain);
  r(25, 51, 3, 2, VZ95_PALETTE.bootHi);
  r(24, 55, 8, 2, VZ95_PALETTE.soleCol);

  // Broad vz. 95 Camo Jacket Torso & Arms
  r(13, 19, 18, 19, VZ95_PALETTE.camoMid);
  r(14, 20, 6, 7, VZ95_PALETTE.camoHi);
  r(23, 25, 6, 7, VZ95_PALETTE.camoDark);
  r(15, 30, 5, 6, VZ95_PALETTE.camoHi);

  // Arms
  r(8, 20, 5, 14, VZ95_PALETTE.camoMid);
  r(9, 21, 2, 8, VZ95_PALETTE.camoHi);
  r(8, 34, 4, 3, VZ95_PALETTE.skinLight);
  r(31, 20, 5, 14, VZ95_PALETTE.camoMid);
  r(32, 21, 2, 8, VZ95_PALETTE.camoHi);
  r(32, 34, 4, 3, VZ95_PALETTE.skinLight);

  // Subtle red-and-black flannel collar wink beneath vz. 95 collar
  r(18, 18, 8, 2, VZ95_PALETTE.flannelRed);
  r(19, 18, 1, 2, VZ95_PALETTE.flannelBlack);
  r(22, 18, 1, 2, VZ95_PALETTE.flannelBlack);
  r(24, 18, 1, 2, VZ95_PALETTE.flannelBlack);

  // Head + Silver Hair + Gold-Rimmed Aviators + Mustache
  r(18, 16, 8, 2, VZ95_PALETTE.skinShade);
  r(15, 7, 14, 10, VZ95_PALETTE.skinLight);
  r(17, 7, 10, 5, VZ95_PALETTE.skinHi);
  r(14, 2, 16, 5, VZ95_PALETTE.silverPure);
  r(14, 6, 2, 4, VZ95_PALETTE.pepperMid);
  r(28, 6, 2, 4, VZ95_PALETTE.pepperMid);

  // Gold-rimmed aviators
  r(15, 9, 14, 1, VZ95_PALETTE.goldHi);
  r(16, 10, 5, 3, "#05070a");
  r(23, 10, 5, 3, "#05070a");
  r(17, 10, 2, 1, "#00f5d4");
  r(24, 10, 2, 1, "#00f5d4");

  // Optional dual cheek war paint
  if (withWarpaint) {
    r(16, 13, 3, 1, "#1f2d14");
    r(25, 13, 3, 1, "#1f2d14");
  }

  // Mustache & salt-and-pepper beard
  r(17, 14, 10, 3, VZ95_PALETTE.silverMid);
  r(19, 14, 6, 2, VZ95_PALETTE.silverPure);

  applyPixelOutline(c, ctx, s);
  return c;
}

/**
 * Outlined MOLLE plate carrier vest + Czech flag & gold rank patches (52x44, 2px grid).
 */
function buildTacticalVest(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(52, 44);
  const s = 2;
  const r = (x: number, y: number, w: number, h: number, col: string) =>
    pxRect(ctx, x * s, y * s, w * s, h * s, col);

  r(6, 3, 14, 16, VZ95_PALETTE.vestMain);
  r(7, 4, 12, 6, VZ95_PALETTE.vestHi);
  // Shoulder straps & buckles
  r(7, 1, 3, 3, VZ95_PALETTE.vestDark);
  r(16, 1, 3, 3, VZ95_PALETTE.vestDark);
  r(8, 2, 1, 1, VZ95_PALETTE.goldMid);
  r(17, 2, 1, 1, VZ95_PALETTE.goldMid);
  // 3 MOLLE mag pouches
  r(7, 11, 3, 6, VZ95_PALETTE.pouchCol);
  r(11, 11, 4, 6, VZ95_PALETTE.pouchCol);
  r(16, 11, 3, 6, VZ95_PALETTE.pouchCol);
  r(6, 17, 14, 2, VZ95_PALETTE.vestDark);
  // Czech flag patch on left strap + gold rank patch on right
  r(1, 5, 4, 3, "#ffffff");
  r(1, 7, 4, 1, "#dc2626");
  r(1, 5, 2, 3, "#1d4ed8");
  r(21, 5, 4, 3, VZ95_PALETTE.goldMid);
  r(22, 6, 2, 1, VZ95_PALETTE.goldHi);

  applyPixelOutline(c, ctx, s);
  return c;
}

/**
 * Detailed CZ BREN 2 modular assault rifle (108x32, 2px grid) + detachable mag (24x24).
 */
function buildCzBren2(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(108, 32);
  const s = 2;
  const r = (x: number, y: number, w: number, h: number, col: string) =>
    pxRect(ctx, x * s, y * s, w * s, h * s, col);

  // Folding stock
  r(2, 5, 11, 5, "#334155");
  r(2, 5, 2, 8, "#1e293b");
  // Upper & lower receiver
  r(13, 4, 22, 6, "#1e293b");
  r(14, 5, 20, 2, "#475569");
  // Picatinny rail + cyan reflex optic
  r(16, 3, 15, 1, "#64748b");
  r(21, 1, 6, 2, "#0f172a");
  r(23, 1, 3, 2, "#00f5d4");
  // Pistol grip
  r(17, 10, 4, 5, "#0f172a");
  // Handguard + barrel + 3-prong flash hider
  r(35, 5, 9, 4, "#334155");
  r(44, 6, 7, 2, "#64748b");
  r(51, 5, 2, 4, "#94a3b8");

  applyPixelOutline(c, ctx, s);
  return c;
}

function buildCzBren2Mag(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(24, 24);
  const s = 2;
  pxRect(ctx, 4 * s, 2 * s, 4 * s, 8 * s, "#0f172a");
  pxRect(ctx, 5 * s, 3 * s, 2 * s, 6 * s, "#334155");
  pxRect(ctx, 4 * s, 9 * s, 4 * s, 1 * s, "#64748b");
  applyPixelOutline(c, ctx, s);
  return c;
}

/**
 * Ornate Czech Presidential Standard barbell plate (44x56, 2px grid).
 */
function buildPresidentialStandard(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(44, 56);
  const s = 2;
  const r = (x: number, y: number, w: number, h: number, col: string) =>
    pxRect(ctx, x * s, y * s, w * s, h * s, col);

  // Gold pole finial + crossbeam
  r(10, 1, 2, 4, VZ95_PALETTE.goldHi);
  r(3, 5, 16, 2, VZ95_PALETTE.goldMid);
  // White banner cloth with Czech flame triangles
  r(4, 7, 14, 17, "#f8fafc");
  for (let i = 0; i < 4; i++) {
    r(4, 7 + i * 4, 2, 2, "#dc2626");
    r(16, 9 + i * 4, 2, 2, "#1d4ed8");
  }
  // Center heraldic shield & gold lion crest
  r(7, 10, 8, 9, "#dc2626");
  r(9, 12, 4, 5, VZ95_PALETTE.goldHi);
  // Gold bottom fringe
  r(4, 24, 14, 2, VZ95_PALETTE.goldMid);

  applyPixelOutline(c, ctx, s);
  return c;
}

function buildDartboard(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(56, 56);
  pxEllipse(ctx, 28, 28, 25, 25, "#0f172a");
  pxEllipse(ctx, 28, 28, 20, 20, "#f8fafc");
  pxEllipse(ctx, 28, 28, 15, 15, "#1e293b");
  pxEllipse(ctx, 28, 28, 10, 10, "#16a34a");
  pxEllipse(ctx, 28, 28, 5, 5, "#dc2626");
  pxEllipse(ctx, 28, 28, 2, 2, VZ95_PALETTE.goldHi);
  return c;
}

function buildTinMug(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(28, 28);
  const s = 2;
  pxRect(ctx, 3 * s, 3 * s, 7 * s, 8 * s, "#dc2626");
  pxRect(ctx, 3 * s, 3 * s, 7 * s, 2 * s, "#f8fafc");
  pxRect(ctx, 4 * s, 5 * s, 2 * s, 5 * s, "#ef4444");
  pxRect(ctx, 10 * s, 4 * s, 2 * s, 5 * s, "#991b1b");
  applyPixelOutline(c, ctx, s);
  return c;
}

function buildFoilSchnitzel(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 24);
  const s = 2;
  pxRect(ctx, 2 * s, 3 * s, 11 * s, 6 * s, "#94a3b8");
  pxRect(ctx, 3 * s, 2 * s, 9 * s, 6 * s, "#cbd5e1");
  pxRect(ctx, 4 * s, 4 * s, 4 * s, 2 * s, "#ffffff");
  pxRect(ctx, 9 * s, 5 * s, 3 * s, 2 * s, "#e2e8f0");
  applyPixelOutline(c, ctx, s);
  return c;
}

function buildParachutePack(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(36, 48);
  const s = 2;
  pxRect(ctx, 3 * s, 2 * s, 11 * s, 19 * s, "#0057b7");
  pxRect(ctx, 3 * s, 12 * s, 11 * s, 9 * s, "#ffd60a");
  pxRect(ctx, 5 * s, 4 * s, 7 * s, 2 * s, "#38bdf8");
  pxRect(ctx, 13 * s, 4 * s, 3 * s, 14 * s, "#334155");
  applyPixelOutline(c, ctx, s);
  return c;
}

function buildReflectionBasket(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(24, 22);
  const s = 2;
  pxRect(ctx, 3 * s, 1 * s, 6 * s, 4 * s, "#d97706");
  pxRect(ctx, 4 * s, 2 * s, 4 * s, 3 * s, "#05070a");
  pxRect(ctx, 2 * s, 5 * s, 8 * s, 5 * s, "#b45309");
  pxRect(ctx, 3 * s, 6 * s, 6 * s, 2 * s, "#f59e0b");
  applyPixelOutline(c, ctx, s);
  return c;
}

function buildReflectionDumpling(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(28, 22);
  const s = 2;
  pxRect(ctx, 2 * s, 4 * s, 10 * s, 5 * s, "#fef3c7");
  pxRect(ctx, 4 * s, 2 * s, 6 * s, 2 * s, "#fde68a");
  pxRect(ctx, 4 * s, 5 * s, 1 * s, 1 * s, INK);
  pxRect(ctx, 9 * s, 5 * s, 1 * s, 1 * s, INK);
  pxRect(ctx, 4 * s, 6 * s, 1 * s, 3 * s, "#38bdf8");
  pxRect(ctx, 9 * s, 6 * s, 1 * s, 3 * s, "#38bdf8");
  applyPixelOutline(c, ctx, s);
  return c;
}

export interface DemoMovieAct2Sprites {
  pavelBackWalk: readonly [
    HTMLCanvasElement,
    HTMLCanvasElement,
    HTMLCanvasElement,
    HTMLCanvasElement,
  ];
  pavelMuscularBase: HTMLCanvasElement;
  pavelVz95Base: HTMLCanvasElement;
  pavelVz95Warpaint: HTMLCanvasElement;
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
    pavelBackWalk: [
      buildPavelBackWalkFrame(0),
      buildPavelBackWalkFrame(1),
      buildPavelBackWalkFrame(2),
      buildPavelBackWalkFrame(3),
    ],
    pavelMuscularBase: buildPavelMuscularBase(),
    pavelVz95Base: buildPavelVz95Full(false),
    pavelVz95Warpaint: buildPavelVz95Full(true),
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
