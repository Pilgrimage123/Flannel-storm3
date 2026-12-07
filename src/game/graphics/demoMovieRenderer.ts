import {
  DEMO_MOVIE_HEIGHT,
  DEMO_MOVIE_WIDTH,
  type DemoMovieState,
  type DemoPanelId,
} from "../demoMovie";
import { getLocale, pick } from "../i18n";
import { DEMO_EXTRA_COPY } from "../i18n/demo";
import { renderDemoMovieAct2Overlay, renderDemoMovieAct2World } from "./demoMovieAct2Renderer";
import { createDemoMovieAct2Sprites, type DemoMovieAct2Sprites } from "./demoMovieAct2Sprites";

const INK = "#10140d";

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
  outline: string | null = null,
) {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const irx = Math.max(1, Math.round(rx));
  const iry = Math.max(1, Math.round(ry));
  if (outline) {
    ctx.fillStyle = outline;
    for (let dy = -iry - 1; dy <= iry + 1; dy++) {
      for (let dx = -irx - 1; dx <= irx + 1; dx++) {
        if (
          (dx * dx) / ((irx + 0.8) * (irx + 0.8)) + (dy * dy) / ((iry + 0.8) * (iry + 0.8)) <=
          1
        ) {
          ctx.fillRect(icx + dx, icy + dy, 1, 1);
        }
      }
    }
  }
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
 * 16-bit Ukrainian Blue & Gold Parachute Canopy with Czech Roundel Crest (136x72).
 * Kept exported for GameScene.ts & devLabRenderer.ts compatibility.
 */
export function buildParachuteCanopyCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(136, 72);
  const cx = 68;
  const rx = 60;
  const ry = 42;

  for (let y = 8; y <= 50; y++) {
    const normY = (y - 50) / ry;
    const halfW = Math.round(rx * Math.sqrt(Math.max(0, 1 - normY * normY)));
    if (halfW <= 0) continue;

    pxRect(ctx, cx - halfW - 2, y, halfW * 2 + 4, 1, INK);

    for (let dx = -halfW; dx <= halfW; dx++) {
      const goreIdx = Math.floor(((dx + halfW) / Math.max(1, halfW * 2)) * 7);
      const isBlue = goreIdx % 2 === 0;
      const seam = Math.abs(dx + halfW - Math.round((goreIdx * (halfW * 2)) / 7)) <= 1;
      let col: string;
      if (seam) {
        col = isBlue ? "#033b7a" : "#b45309";
      } else if (y < 20) {
        col = isBlue ? "#38bdf8" : "#fef08a";
      } else if (y < 36) {
        col = isBlue ? "#0057b7" : "#ffd60a";
      } else {
        col = isBlue ? "#004494" : "#eab308";
      }
      ctx.fillStyle = col;
      ctx.fillRect(cx + dx, y, 1, 1);
    }
  }

  for (let i = -3; i <= 3; i++) {
    const sx = cx + i * 17;
    pxEllipse(ctx, sx, 50, 9, 4, i % 2 === 0 ? "#004494" : "#eab308", INK);
  }
  pxRect(ctx, cx - 22, 6, 44, 2, INK);

  pxEllipse(ctx, cx, 26, 9, 9, "#ffffff", INK);
  pxEllipse(ctx, cx, 26, 6, 6, "#dc2626", null);
  pxEllipse(ctx, cx, 26, 3, 3, "#1d4ed8", null);

  return c;
}

/**
 * Square pixel cloud ("hranaté bílé mraky") for oval porthole parallax.
 */
function buildSquareCloudCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(56, 24);
  pxRect(ctx, 10, 6, 36, 14, INK);
  pxRect(ctx, 4, 10, 48, 10, INK);
  pxRect(ctx, 18, 2, 20, 16, INK);
  pxRect(ctx, 6, 12, 44, 6, "#dbeafe");
  pxRect(ctx, 12, 8, 32, 8, "#ffffff");
  pxRect(ctx, 20, 4, 16, 8, "#ffffff");
  pxRect(ctx, 6, 16, 44, 2, "#93c5fd");
  return c;
}

/**
 * Petr Pavel in a precisely pixelated dark suit with a Czech flag lapel pin (120x132).
 */
function buildPavelDarkSuitBust(turnRight: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(120, 132);
  const s = 2;
  const r = (x: number, y: number, w: number, h: number, col: string) => {
    pxRect(ctx, x * s, y * s, w * s, h * s, col);
  };

  // Precisely pixelated dark charcoal/navy presidential suit (y: 35..64)
  for (let row = 35; row < 64; row++) {
    const half = row < 43 ? 18 : 16;
    r(30 - half, row, half * 2 + 1, 1, "#111827");
    r(30 - half, row, 4, 1, "#1f2937"); // left shoulder highlight
    r(30 + half - 4, row, 4, 1, "#090d16"); // right shoulder shadow
  }
  // Crisp white dress shirt & presidential burgundy/crimson tie
  for (let row = 35; row < 55; row++) {
    const vHalf = Math.max(1, 6 - Math.floor((row - 35) * 0.3));
    r(30 - vHalf, row, vHalf * 2 + 1, 1, "#f8fafc");
    // Suit lapels
    r(30 - vHalf - 3, row, 3, 1, "#1e293b");
    r(30 + vHalf + 1, row, 3, 1, "#1e293b");
  }
  // Tie knot & blade
  r(29, 37, 3, 3, "#991b1b");
  r(29, 40, 3, 14, "#dc2626");
  r(30, 40, 1, 13, "#ef4444");

  // Czech flag pin on lapel ("s vlaječkou na klopě")
  r(36, 41, 6, 4, INK);
  r(37, 42, 4, 1, "#ffffff");
  r(37, 43, 4, 1, "#dc2626");
  r(37, 42, 2, 2, "#1d4ed8");

  // White pocket square
  r(20, 47, 5, 2, "#f8fafc");

  // Neck
  r(25, 30, 11, 6, "#a36242");
  r(27, 32, 7, 4, "#6e3b24");

  const headShift = turnRight ? 2 : 0;

  // Face (x: 20..40, y: 11..31)
  r(20 + headShift, 11, 20, 19, "#cf8c68");
  r(21 + headShift, 12, 18, 17, "#eab08e");
  r(23 + headShift, 12, 14, 9, "#f7cbb0");
  // Ears
  r(18 + headShift, 17, 2, 7, "#cf8c68");
  r(40 + headShift, 17, 2, 7, "#cf8c68");
  // Nose
  const noseX = 29 + headShift + (turnRight ? 2 : 0);
  r(noseX, 17, 3, 6, "#f7cbb0");
  r(noseX - 1, 21, 5, 2, "#eab08e");

  // Swept Silver-White Hair
  r(23 + headShift, 4, 15, 2, "#ffffff");
  r(20 + headShift, 6, 20, 3, "#ffffff");
  r(18 + headShift, 8, 23, 3, "#f1f5f9");
  r(18 + headShift, 11, 23, 2, "#cbd5e1");
  r(24 + headShift, 11, 14, 2, "#ffffff");
  r(18 + headShift, 12, 3, 6, "#94a3b8");
  r(39 + headShift, 12, 3, 6, "#94a3b8");

  // Silver Eyebrows
  r(22 + headShift, 15, 6, 1, "#f1f5f9");
  r(33 + headShift, 15, 6, 1, "#f1f5f9");

  // Eyes
  const pupilShift = turnRight ? 2 : 1;
  r(23 + headShift, 17, 4, 2, "#f1f5f9");
  r(23 + headShift + pupilShift, 17, 2, 2, "#1e3a5f");
  r(34 + headShift, 17, 4, 2, "#f1f5f9");
  r(34 + headShift + pupilShift, 17, 2, 2, "#1e3a5f");

  // Signature Salt-and-Pepper Beard, Full Gray Mustache & Soul Patch
  r(20 + headShift, 22, 3, 6, "#94a3b8");
  r(38 + headShift, 22, 3, 6, "#94a3b8");
  r(21 + headShift, 27, 19, 4, "#cbd5e1");
  r(23 + headShift, 30, 15, 2, "#94a3b8");
  r(26 + headShift, 29, 9, 2, "#ffffff");
  // Thick gray/silver mustache
  r(24 + headShift, 24, 13, 2, "#ffffff");
  r(23 + headShift, 25, 15, 2, "#e2e8f0");
  r(26 + headShift, 27, 9, 1, "#6e3b24");
  r(29 + headShift, 27, 3, 2, "#ffffff");

  applyPixelOutline(c, ctx, s);
  return c;
}

/**
 * First Lady Eva Pavlová with oversized sunglasses ("s obřími slunečními brýlemi").
 */
function buildEvaSunglassesBust(glassesLowered: boolean, shocked: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(120, 120);
  const s = 2;
  const r = (x: number, y: number, w: number, h: number, col: string) =>
    pxRect(ctx, x * s, y * s, w * s, h * s, col);

  // Chic Parisian dusty-rose / royal blazer & shoulders
  for (let row = 34; row < 60; row++) {
    const half = Math.min(18, 10 + Math.floor((row - 34) * 0.55));
    r(30 - half, row, half * 2 + 1, 1, "#be185d");
    r(30 - half, row, 4, 1, "#ec4899");
    r(30 + half - 4, row, 4, 1, "#831843");
  }
  for (let row = 35; row < 52; row++) {
    const vHalf = Math.max(1, 6 - Math.floor((row - 35) * 0.34));
    r(30 - vHalf, row, vHalf * 2, 1, "#fff1f2");
    r(30 - vHalf - 2, row, 2, 1, "#f472b6");
    r(30 + vHalf, row, 2, 1, "#9d174d");
  }
  for (let px = 25; px <= 35; px += 2) {
    r(px, 37 + (px === 29 || px === 31 ? 1 : 0), 1, 1, "#fffbeb");
  }

  // Blonde bob hair back
  r(18, 10, 25, 22, "#c69242");
  r(17, 15, 27, 17, "#d9a452");
  r(19, 28, 6, 7, "#c69242");
  r(36, 28, 7, 7, "#b5833b");

  // Neck & Face
  r(26, 30, 8, 6, "#d79a79");
  r(27, 32, 6, 3, "#b97959");
  r(21, 12, 18, 18, "#e3a787");
  r(22, 13, 16, 16, "#f3c0a3");
  r(23, 13, 13, 8, "#fad3bc");
  r(23, 22, 3, 2, "#f09ea0");
  r(34, 22, 3, 2, "#f09ea0");
  r(28, 18, 2, 5, "#fad3bc");

  // Blonde bob crown & bangs
  r(21, 5, 19, 3, "#fff1c9");
  r(19, 7, 23, 4, "#f4d08a");
  r(18, 10, 25, 3, "#e2b15d");
  r(20, 11, 10, 3, "#f4d08a");
  r(31, 11, 11, 2, "#fff1c9");
  r(18, 13, 4, 15, "#e2b15d");
  r(38, 13, 5, 16, "#d9a452");
  r(38, 22, 2, 2, "#fffbeb");

  if (glassesLowered) {
    // Visible skeptical eyes above lowered giant sunglasses on tip of nose
    r(22, 14, 5, 1, "#9c6d2c");
    r(31, 14, 5, 1, "#9c6d2c");
    r(22, 16, 4, 2, "#ffffff");
    r(22, 16, 2, 2, "#1e3a5f");
    r(31, 16, 4, 2, "#ffffff");
    r(31, 16, 2, 2, "#1e3a5f");
    // Giant sunglasses pushed down to tip of nose
    r(19, 19, 9, 5, "#111827");
    r(20, 20, 7, 3, "#31102f");
    r(28, 20, 2, 1, "#fbbf24");
    r(30, 19, 9, 5, "#111827");
    r(31, 20, 7, 3, "#31102f");
    // One finger pulling sunglasses down to tip of nose ("jedním prstem stáhne brýle na špičku nosu")
    if (!shocked) {
      r(11, 32, 5, 10, "#be185d");
      r(12, 25, 5, 7, "#f3c0a3");
      r(15, 20, 4, 3, "#fad3bc");
    }
  } else {
    // Oversized glamorous Parisian sunglasses covering eyes
    r(18, 15, 10, 7, "#0f172a");
    r(19, 16, 8, 5, "#31102f");
    r(20, 17, 3, 1, "#f472b6");
    r(28, 16, 2, 2, "#fbbf24");
    r(30, 15, 10, 7, "#0f172a");
    r(31, 16, 8, 5, "#31102f");
    r(32, 17, 3, 1, "#f472b6");
  }

  // Mouth
  if (shocked) {
    r(27, 25, 4, 3, "#881337");
  } else {
    r(26, 25, 6, 1, "#be123c");
  }

  applyPixelOutline(c, ctx, s);
  return c;
}

/**
 * Cockpit PILOT with huge headphones ("PILOT s obřími sluchátky").
 */
function buildPilotBust(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(64, 72);
  const s = 2;
  const r = (x: number, y: number, w: number, h: number, col: string) =>
    pxRect(ctx, x * s, y * s, w * s, h * s, col);

  // Pilot uniform shirt & epaulets
  r(6, 22, 20, 14, "#1e293b");
  r(7, 21, 4, 2, "#fbbf24");
  r(21, 21, 4, 2, "#fbbf24");
  r(13, 22, 6, 10, "#f8fafc");
  r(15, 23, 2, 9, "#0f172a");

  // Head
  r(10, 8, 12, 13, "#eab08e");
  r(10, 6, 12, 4, "#475569");
  // Visor sunglasses
  r(11, 12, 10, 3, "#0f172a");
  r(12, 12, 3, 1, "#38bdf8");

  // Giant headphones ("obří sluchátka") + boom mic
  r(8, 4, 16, 2, "#00f5d4");
  r(5, 8, 5, 9, "#0f172a");
  r(6, 9, 3, 7, "#00f5d4");
  r(22, 8, 5, 9, "#0f172a");
  r(23, 9, 3, 7, "#00f5d4");
  r(8, 17, 7, 1, "#94a3b8");
  r(14, 17, 2, 2, "#ef4444");

  applyPixelOutline(c, ctx, s);
  return c;
}

export interface DemoMovieSpriteBank {
  squareCloud: HTMLCanvasElement;
  pavelSuitFront: HTMLCanvasElement;
  pavelSuitTurn: HTMLCanvasElement;
  evaBored: HTMLCanvasElement;
  evaLowered: HTMLCanvasElement;
  evaShocked: HTMLCanvasElement;
  pilot: HTMLCanvasElement;
  act2: DemoMovieAct2Sprites;
}

export function createDemoMovieSpriteBank(): DemoMovieSpriteBank {
  return {
    squareCloud: buildSquareCloudCanvas(),
    pavelSuitFront: buildPavelDarkSuitBust(false),
    pavelSuitTurn: buildPavelDarkSuitBust(true),
    evaBored: buildEvaSunglassesBust(false, false),
    evaLowered: buildEvaSunglassesBust(true, false),
    evaShocked: buildEvaSunglassesBust(true, true),
    pilot: buildPilotBust(),
    act2: createDemoMovieAct2Sprites(),
  };
}

function wrapPixelLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Renders the Presidential Special cabin interior with oval portholes, square clouds,
 * cockpit door with PILOT in huge headphones, Petr Pavel in dark suit + flag pin,
 * and Eva Pavlová with oversized sunglasses, pixel drink & "Pařížské butiky" catalog.
 */
function renderPresidentialCabin(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
) {
  const { cabin } = state;
  const loc = getLocale();

  // 1. Presidential Cabin Bulkhead & Ceiling Trim
  pxRect(ctx, 0, 0, DEMO_MOVIE_WIDTH, DEMO_MOVIE_HEIGHT, "#e7e1cf");
  pxRect(ctx, 0, 16, DEMO_MOVIE_WIDTH, 18, "#cbbfa2");
  pxRect(ctx, 0, 34, DEMO_MOVIE_WIDTH, 3, "#78350f");
  for (let x = 20; x < DEMO_MOVIE_WIDTH; x += 92) {
    pxRect(ctx, x, 37, 2, 148, "#d2c7ab");
  }
  pxRect(ctx, 0, 174, DEMO_MOVIE_WIDTH, 10, "#92400e");
  pxRect(ctx, 0, 184, DEMO_MOVIE_WIDTH, 86, "#1e293b");
  pxRect(ctx, 0, 184, DEMO_MOVIE_WIDTH, 3, "#475569");

  // 2. Oval Airplane Windows ("Za oválnými okénky letadla se v plynulém pixelovém parallaxu posouvají hranaté bílé mraky")
  // When plane banks 90 degrees, sky & clouds inside the oval windows rotate 90 degrees!
  for (let i = 0; i < 3; i++) {
    const wx = 34 + i * 106;
    const wy = 58;
    const ww = 50;
    const wh = 64;

    // Oval window frame
    pxEllipse(ctx, wx + ww / 2, wy + wh / 2, ww / 2 + 4, wh / 2 + 4, "#78350f", INK);
    pxEllipse(ctx, wx + ww / 2, wy + wh / 2, ww / 2 + 2, wh / 2 + 2, "#f8fafc", null);

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(wx + ww / 2, wy + wh / 2, ww / 2, wh / 2, 0, 0, Math.PI * 2);
    ctx.clip();

    ctx.translate(wx + ww / 2, wy + wh / 2);
    ctx.rotate((cabin.bankAngleDeg * Math.PI) / 180);

    // Sky fill inside window
    pxRect(ctx, -48, -48, 96, 96, "#38bdf8");
    pxRect(ctx, -48, 10, 96, 38, "#93c5fd");

    // Scrolling square white clouds
    const cx1 = 36 - ((cabin.cloudOffsetPx + i * 48) % 112);
    const cx2 = 36 - ((cabin.cloudOffsetPx + i * 48 + 56) % 112);
    ctx.drawImage(bank.squareCloud, Math.round(cx1) - 24, -18, 44, 18);
    ctx.drawImage(bank.squareCloud, Math.round(cx2) - 24, 4, 36, 15);
    ctx.restore();
  }

  // 3. Half-open Cockpit Door on the right ("kde za pootevřenými dveřmi sedí PILOT s obřími sluchátky")
  const doorX = 352;
  const doorY = 44;
  const doorW = 104;
  const doorH = 144;
  pxRect(ctx, doorX - 3, doorY - 3, doorW + 6, doorH + 6, INK);
  pxRect(ctx, doorX, doorY, doorW, doorH, "#0f172a");

  // Cockpit windshield sky & instrument glow inside half-open doorway
  pxRect(ctx, doorX + 26, doorY + 12, 72, 46, "#1e3a8a");
  pxRect(ctx, doorX + 28, doorY + 14, 68, 42, "#0284c7");
  // Radar & avionics LEDs
  pxRect(ctx, doorX + 30, doorY + 64, 64, 24, "#1e293b");
  pxRect(ctx, doorX + 34, doorY + 68, 16, 12, "#064e3b");
  pxRect(ctx, doorX + 36, doorY + 70, 12, 8, "#10b981");
  pxRect(ctx, doorX + 56, doorY + 70, 6, 6, "#ef4444");
  pxRect(ctx, doorX + 66, doorY + 70, 6, 6, "#fbbf24");

  // Pilot with huge headphones seated inside cockpit
  const pilotBob =
    cabin.activeSpeaker === "pilot" ? Math.round(Math.sin(state.timeSec * 18) * 2) : 0;
  ctx.drawImage(bank.pilot, doorX + 32, doorY + 72 + pilotBob, 64, 72);

  // Half-open sliding door leaf on left side of cockpit frame
  pxRect(ctx, doorX, doorY, 28, doorH, "#64748b");
  pxRect(ctx, doorX + 2, doorY + 2, 24, doorH - 4, "#94a3b8");
  pxRect(ctx, doorX + 20, doorY + 66, 4, 18, "#fbbf24");

  // Overhead "KOKPIT" nameplate (2x font size: 12px)
  pxRect(ctx, doorX + 10, 20, 86, 20, INK);
  pxRect(ctx, doorX + 12, 22, 82, 16, "#1e293b");
  ctx.fillStyle = "#00f5d4";
  ctx.font = 'bold 12px "Pixelify Sans", monospace';
  ctx.textAlign = "center";
  ctx.fillText(pick(DEMO_EXTRA_COPY.cockpitLabel, loc), doorX + 53, 34);
  ctx.textAlign = "left";

  // 4. Leather Armchairs ("V koženém křesle sedí PETR PAVEL... Naproti němu sedí EVA PAVLOVÁ")
  // Pavel's Leather Armchair (Left)
  pxRect(ctx, 26, 98, 92, 104, INK);
  pxRect(ctx, 28, 100, 88, 100, "#7c2d12");
  pxRect(ctx, 34, 106, 76, 68, "#9a3412");
  pxRect(ctx, 44, 108, 56, 16, "#b45309");

  // Eva's Leather Armchair (Right-Center)
  pxRect(ctx, 208, 98, 92, 104, INK);
  pxRect(ctx, 210, 100, 88, 100, "#7c2d12");
  pxRect(ctx, 216, 106, 76, 68, "#9a3412");
  pxRect(ctx, 226, 108, 56, 16, "#b45309");

  // 5. EVA PAVLOVÁ seated opposite Pavel (bracing against G-force on 90° bank!)
  const evaSprite =
    cabin.evaMood === "bank_shock"
      ? bank.evaShocked
      : cabin.evaGlassesLowered > 0.4
        ? bank.evaLowered
        : bank.evaBored;
  const evaTalkBounce = cabin.activeSpeaker === "eva" && cabin.mouthOpen ? -2 : 0;
  const ex = 194 + Math.round(cabin.evaBraceLean * 12);
  const ey =
    84 + Math.round(-cabin.breathPx * 0.7) + evaTalkBounce + Math.round(cabin.evaBraceLean * 4);
  ctx.save();
  ctx.translate(ex + 60, ey + 90);
  ctx.rotate(cabin.evaBraceLean * 0.14);
  ctx.drawImage(evaSprite, -60, -90);
  ctx.restore();

  // Live talking mouth flap on Eva
  if (cabin.activeSpeaker === "eva" && cabin.mouthOpen) {
    pxRect(ctx, ex + 52, ey + 49, 10, 5, "#881337");
    pxRect(ctx, ex + 54, ey + 50, 6, 2, "#fecdd3");
  }

  // Little pixel storm cloud with lightning above Eva's head ("Nad hlavou jí zabliká malý pixelový mráček s bleskem")
  if (cabin.evaStormCloudAlpha > 0.05) {
    ctx.save();
    ctx.globalAlpha = cabin.evaStormCloudAlpha;
    const cx = ex + 62;
    const cy = ey - 10 + Math.round(Math.sin(state.timeSec * 6) * 2);
    pxEllipse(ctx, cx, cy, 18, 9, "#475569", INK);
    pxEllipse(ctx, cx - 8, cy + 2, 10, 6, "#64748b", null);
    pxEllipse(ctx, cx + 8, cy + 2, 10, 6, "#334155", null);
    // Flashing pixel lightning bolt
    if (Math.floor(state.timeSec * 10) % 2 === 0) {
      pxRect(ctx, cx - 2, cy + 8, 5, 4, "#fde047");
      pxRect(ctx, cx - 5, cy + 12, 6, 4, "#facc15");
      pxRect(ctx, cx - 2, cy + 16, 4, 5, "#fef08a");
    }
    ctx.restore();
  }

  // Open catalog "Pařížské butiky" on Eva's lap (flies up to the ceiling on 90° bank!)
  const catFly = cabin.catalogFlyProgress;
  const catX = 246 + Math.round(catFly * 36);
  const catY = 174 - Math.round(catFly * 150);
  const catRot = catFly * 1.45;
  ctx.save();
  ctx.translate(catX, catY);
  ctx.rotate(catRot);
  pxRect(ctx, -40, -16, 80, 32, INK);
  pxRect(ctx, -38, -14, 76, 28, "#fdf2f8");
  pxRect(ctx, -38, -14, 37, 28, "#fbcfe8");
  pxRect(ctx, -1, -14, 2, 28, "#be185d");
  ctx.fillStyle = "#831843";
  ctx.font = 'bold 10px "Pixelify Sans", monospace';
  ctx.textAlign = "center";
  const catWords = pick(DEMO_EXTRA_COPY.parisCatalog, loc).split(" ");
  ctx.fillText(catWords[0] ?? "PAŘÍŽSKÉ", 0, -2, 72);
  ctx.fillText(catWords[1] ?? "BUTIKY", 0, 10, 72);
  ctx.restore();

  // 6. PETR PAVEL in dark suit with lapel flag pin (physically stands up into Act 2 aisle!)
  const pavelTurn = cabin.pavelTurnToCockpit > 0.45;
  const pavelSprite = pavelTurn ? bank.pavelSuitTurn : bank.pavelSuitFront;
  const pavelTalkBounce = cabin.activeSpeaker === "pavel" && cabin.mouthOpen ? -2 : 0;
  const stand = cabin.pavelStandUpProgress;
  const px = 18 + Math.round(stand * 96);
  const py = 82 + Math.round(cabin.breathPx) + pavelTalkBounce - Math.round(stand * 22);
  ctx.drawImage(pavelSprite, px, py);

  // Live talking mouth flap under Pavel's gray mustache
  if (cabin.activeSpeaker === "pavel" && cabin.mouthOpen) {
    const mx = px + (pavelTurn ? 58 : 54);
    pxRect(ctx, mx, py + 53, 10, 4, "#3f1d14");
    pxRect(ctx, mx + 2, py + 54, 6, 1, "#f8fafc");
  }

  // Pixel sweat drop running down Pavel's temple ("po spánku mu steče první pixelová kapka potu")
  if (cabin.sweatDropProgress > 0 && cabin.sweatDropProgress < 1) {
    const sy = py + 24 + Math.round(cabin.sweatDropProgress * 18);
    pxRect(ctx, px + 36, sy, 4, 6, INK);
    pxRect(ctx, px + 37, sy + 1, 2, 4, "#38bdf8");
  }

  // Narrowed eyes ("Pavel lehce přivře oči")
  if (cabin.eyesNarrowed && !pavelTurn) {
    pxRect(ctx, px + 45, py + 33, 10, 2, "#cf8c68");
    pxRect(ctx, px + 67, py + 33, 10, 2, "#cf8c68");
  }

  // Right eye twitch ("Pavlovi křečovitě cukne pravé oko")
  if (cabin.rightEyeTwitch > 0.5 && !pavelTurn) {
    pxRect(ctx, px + 44, py + 32, 11, 3, "#a36242");
    pxRect(ctx, px + 46, py + 35, 8, 2, "#1e293b");
  }

  // Pulsing pixel vein on Pavel's forehead ("Pavlovi na čele vyskočí pulzující pixelová žilka")
  if (cabin.foreheadVeinPulse > 0.05 && !pavelTurn) {
    const vScale = cabin.foreheadVeinPulse > 0.55 ? 2 : 1;
    const vx = px + 66;
    const vy = py + 22;
    pxRect(ctx, vx - 1, vy - 1, 9, 9, INK);
    pxRect(ctx, vx, vy, 7, 2 * vScale, "#ef4444");
    pxRect(ctx, vx + 3, vy - 2, 2 * vScale, 7, "#dc2626");
  }

  // White pixel sparkle on Pavel's gray mustache ("Na jeho šedivém kníru se zaleskne bílý pixelový odlesk *CINK!*")
  if (cabin.mustacheGlint > 0.05) {
    const gx = px + (pavelTurn ? 70 : 66);
    const gy = py + 49;
    const rLen = Math.round(cabin.mustacheGlint * 14);
    pxRect(ctx, gx - rLen, gy, rLen * 2, 2, "#ffffff");
    pxRect(ctx, gx, gy - rLen, 2, rLen * 2, "#ffffff");
    pxRect(ctx, gx - 3, gy - 3, 6, 6, "#fef08a");
    ctx.fillStyle = "#ffd60a";
    ctx.font = 'bold 14px "Pixelify Sans", monospace';
    ctx.fillText(pick(DEMO_EXTRA_COPY.mustacheGlintPop, loc), gx + 10, gy - 6);
  }

  // Giant red exclamation mark ("!") above Petr's head ("Nad Petrovou hlavou blikne obří červený vykřičník (!)")
  if (cabin.spyExclamationAlpha > 0.05) {
    ctx.save();
    ctx.globalAlpha = cabin.spyExclamationAlpha;
    const ax = px + 46;
    const ay = py - 34;
    pxRect(ctx, ax, ay, 28, 34, INK);
    pxRect(ctx, ax + 2, ay + 2, 24, 30, "#dc2626");
    pxRect(ctx, ax + 10, ay + 6, 8, 14, "#ffffff");
    pxRect(ctx, ax + 10, ay + 23, 8, 5, "#ffffff");
    ctx.restore();
  }

  // Black pixel sunglasses sliding down from top edge of screen & clicking onto Pavel's eyes!
  if (cabin.sunglassesDrop > 0.01) {
    const targetY = py + 32;
    const curY = Math.round(-28 + (targetY + 28) * cabin.sunglassesDrop);
    const gx = px + (pavelTurn ? 46 : 42);
    // Cool 8-bit Deal-With-It black pixel shades
    pxRect(ctx, gx - 2, curY, 44, 3, INK);
    pxRect(ctx, gx, curY + 3, 18, 9, "#090d16");
    pxRect(ctx, gx + 22, curY + 3, 18, 9, "#090d16");
    pxRect(ctx, gx + 18, curY + 3, 4, 3, "#111827");
    // White pixel reflection steps on lenses
    pxRect(ctx, gx + 3, curY + 5, 4, 2, "#ffffff");
    pxRect(ctx, gx + 5, curY + 7, 4, 2, "#ffffff");
    pxRect(ctx, gx + 25, curY + 5, 4, 2, "#ffffff");
    pxRect(ctx, gx + 27, curY + 7, 4, 2, "#ffffff");
  }

  // Held unfolded newspaper in Pavel's hands (or dramatically folded with *ŠUST-BUM!*)
  if (state.newspaper.visible) {
    const fold = state.newspaper.foldProgress;
    const paperW = Math.round(74 * (1 - fold * 0.45));
    const paperH = Math.round(46 * (1 - fold * 0.55));
    const paperY = 166 + Math.round(fold * 22);
    pxRect(ctx, 110 - Math.round(paperW / 2), paperY - Math.round(paperH / 2), paperW, paperH, INK);
    pxRect(
      ctx,
      112 - Math.round(paperW / 2),
      paperY + 2 - Math.round(paperH / 2),
      paperW - 4,
      paperH - 4,
      "#f5f0dc",
    );
    pxRect(
      ctx,
      115 - Math.round(paperW / 2),
      paperY + 6 - Math.round(paperH / 2),
      paperW - 10,
      6,
      "#dc2626",
    );
    if (fold > 0.15 && fold < 0.98) {
      ctx.fillStyle = "#ffd60a";
      ctx.font = 'bold 14px "Pixelify Sans", monospace';
      ctx.fillText(pick(DEMO_EXTRA_COPY.foldPaperPop, loc), 82, 144);
    }
  }

  // 7. Cabin Table + Eva's Pixel Glass with Straw (slides off the table on 90° bank!)
  pxRect(ctx, 114, 190, 86, 12, INK);
  pxRect(ctx, 116, 192, 82, 8, "#78350f");
  pxRect(ctx, 116, 192, 82, 2, "#b45309");

  const slide = cabin.glassSlideProgress;
  const glassX = 166 + Math.round(slide * 155);
  const glassY = 171 + Math.round(slide * slide * 78 - Math.sin(slide * Math.PI) * 14);
  ctx.save();
  ctx.translate(glassX, glassY);
  ctx.rotate(slide * 1.45);
  // Pixel cocktail glass + pink drink + striped straw
  pxRect(ctx, -8, -14, 2, 14, "#f43f5e"); // straw
  pxRect(ctx, -10, -8, 20, 18, INK);
  pxRect(ctx, -8, -6, 16, 14, "#e0f2fe");
  pxRect(ctx, -8, -2, 16, 10, "#fb7185");
  pxRect(ctx, -6, 10, 12, 3, INK);
  ctx.restore();
  // Pink splash droplets as glass tumbles off table
  if (slide > 0.2 && slide < 0.95) {
    pxRect(ctx, glassX - 16, glassY - 12, 4, 4, "#fb7185");
    pxRect(ctx, glassX + 14, glassY - 18, 3, 3, "#f43f5e");
  }
}

/**
 * Comic "REACTION CAM" inset showing Pavel's zoomed-in face reacting live to each newspaper hit.
 */
function renderPavelReactionCam(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
) {
  const { cabin } = state;
  if (cabin.reactionCamProgress <= 0.05) return;

  const rx = 368;
  const ry = 74;
  const rw = 102;
  const rh = 114;

  ctx.save();
  ctx.globalAlpha = cabin.reactionCamProgress;
  pxRect(ctx, rx - 3, ry - 3, rw + 6, rh + 6, INK);
  pxRect(
    ctx,
    rx,
    ry,
    rw,
    rh,
    cabin.pavelMood === "overload"
      ? "#7f1d1d"
      : cabin.pavelMood === "twitch"
        ? "#451a03"
        : "#1e293b",
  );

  ctx.save();
  ctx.beginPath();
  ctx.rect(rx + 2, ry + 2, rw - 4, rh - 4);
  ctx.clip();
  ctx.drawImage(bank.pavelSuitFront, 18, 8, 84, 72, rx - 6, ry + 12, 114, 98);

  if (cabin.sweatDropProgress > 0 && cabin.sweatDropProgress < 1) {
    const sy = ry + 34 + Math.round(cabin.sweatDropProgress * 22);
    pxRect(ctx, rx + 26, sy, 5, 7, INK);
    pxRect(ctx, rx + 27, sy + 1, 3, 5, "#38bdf8");
  }
  if (cabin.eyesNarrowed) {
    pxRect(ctx, rx + 35, ry + 48, 12, 3, "#cf8c68");
    pxRect(ctx, rx + 58, ry + 48, 12, 3, "#cf8c68");
  }
  if (cabin.rightEyeTwitch > 0.5) {
    pxRect(ctx, rx + 34, ry + 47, 13, 4, "#a36242");
    pxRect(ctx, rx + 36, ry + 51, 9, 2, "#1e293b");
  }
  if (cabin.foreheadVeinPulse > 0.05) {
    const vs = cabin.foreheadVeinPulse > 0.55 ? 2 : 1;
    pxRect(ctx, rx + 62, ry + 34, 8, 2 * vs, "#ef4444");
    pxRect(ctx, rx + 65, ry + 31, 2 * vs, 8, "#dc2626");
  }
  if (cabin.pavelMood === "overload") {
    for (let s = 0; s < 3; s++) {
      const sy = ry + 16 - ((Math.floor(state.timeSec * 28) + s * 6) % 14);
      pxRect(ctx, rx + 24 + s * 22, sy, 10, 6, "#fca5a5");
    }
  }
  ctx.restore();

  pxRect(ctx, rx + 2, ry + 2, rw - 4, 15, "#090d16");
  ctx.fillStyle = "#00f5d4";
  ctx.font = 'bold 10px "Pixelify Sans", monospace';
  ctx.textAlign = "center";
  ctx.fillText("PAVEL CAM", rx + rw / 2, ry + 13);
  ctx.restore();
}

/**
 * Renders the zoomed-in Newspaper Showcase and its 6 comedic arcade panels with 2x enlarged typography!
 */
function renderNewspaperOverlay(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
) {
  const { newspaper, cabin } = state;
  if (newspaper.zoom <= 0.03 || !newspaper.panelId) return;

  const loc = getLocale();
  const z = newspaper.zoom;
  const splitCam = cabin.reactionCamProgress > 0.05;
  ctx.save();
  ctx.fillStyle = `rgba(8, 12, 8, ${(0.58 * z).toFixed(2)})`;
  ctx.fillRect(0, 0, DEMO_MOVIE_WIDTH, DEMO_MOVIE_HEIGHT);

  const cx = splitCam ? 186 : DEMO_MOVIE_WIDTH / 2;
  const cy = DEMO_MOVIE_HEIGHT / 2 + 15;
  ctx.translate(cx, cy);
  const flipScaleX =
    newspaper.pageTurnProgress > 0
      ? Math.max(0.15, Math.abs(Math.cos(newspaper.pageTurnProgress * Math.PI)))
      : 1;
  const cardScale = splitCam ? 0.8 : 1;
  ctx.scale(z * flipScaleX * cardScale, z * cardScale);

  const cardW = 436;
  const cardH = 174;
  const left = -cardW / 2;
  const top = -cardH / 2;

  // Broadsheet outer border & crumpled edges when Gastro hits
  pxRect(ctx, left - 4, top - 4, cardW + 8, cardH + 8, INK);
  pxRect(ctx, left, top, cardW, cardH, "#f4efd8");

  if (newspaper.crumple > 0.05) {
    // Crumpled fists & creases on left/right edges ("okraje novin se v jeho sevřených pěstech začnou mačkat")
    const cr = Math.round(newspaper.crumple * 10);
    for (let y = top + 16; y < top + cardH - 16; y += 18) {
      pxRect(ctx, left, y, cr, 8, "#d6ceb4");
      pxRect(ctx, left + cardW - cr, y + 6, cr, 8, "#d6ceb4");
    }
    // Clenched pixel fists gripping the sides
    pxRect(ctx, left - 10, -18, 18, 28, INK);
    pxRect(ctx, left - 8, -16, 14, 24, "#eab08e");
    pxRect(ctx, left + cardW - 8, -18, 18, 28, INK);
    pxRect(ctx, left + cardW - 6, -16, 14, 24, "#eab08e");
  }

  // Masthead bar (2x font size: 14px)
  pxRect(ctx, left + 8, top + 6, cardW - 16, 22, "#18181b");
  ctx.fillStyle = "#ffd60a";
  ctx.font = 'bold 14px "Pixelify Sans", monospace';
  ctx.fillText(newspaper.sectionTitle, left + 16, top + 22);

  ctx.fillStyle = "#f4f1de";
  ctx.font = 'bold 12px "Pixelify Sans", monospace';
  ctx.textAlign = "right";
  ctx.fillText(pick(DEMO_EXTRA_COPY.paperMasthead, loc), left + cardW - 14, top + 21);
  ctx.textAlign = "left";

  // Page turn *ŠUST!* badge
  if (newspaper.pageTurnProgress > 0.05) {
    pxRect(ctx, -48, -18, 96, 28, INK);
    pxRect(ctx, -46, -16, 92, 24, "#ffd60a");
    ctx.fillStyle = INK;
    ctx.font = 'bold 16px "Pixelify Sans", monospace';
    ctx.textAlign = "center";
    ctx.fillText(pick(DEMO_EXTRA_COPY.pageTurnPop, loc), 0, 2);
    ctx.textAlign = "left";
  }

  renderPanelContent(ctx, newspaper.panelId, left, top, cardW, cardH, state);

  ctx.restore();
  renderPavelReactionCam(ctx, bank, state);
}

function renderPanelContent(
  ctx: CanvasRenderingContext2D,
  panelId: DemoPanelId,
  left: number,
  top: number,
  cardW: number,
  cardH: number,
  state: DemoMovieState,
) {
  const { newspaper } = state;
  const t = state.timeSec;

  if (panelId === "front_page") {
    // Coarsely pixelated giant front-page headline ("hrubě pixelovaný titulek přes celou titulní stranu")
    pxRect(ctx, left + 12, top + 34, cardW - 24, 102, "#dc2626");
    pxRect(ctx, left + 16, top + 38, cardW - 32, 94, "#991b1b");

    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 22px "Pixelify Sans", monospace';
    ctx.textAlign = "center";
    const lines = wrapPixelLines(ctx, newspaper.headline, cardW - 48);
    const startY = top + 68;
    lines.forEach((line, idx) => {
      ctx.fillStyle = "#10140d";
      ctx.fillText(line, 2, startY + idx * 28 + 2, cardW - 44);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(line, 0, startY + idx * 28, cardW - 44);
    });

    ctx.fillStyle = "#fde047";
    ctx.font = 'bold 14px "Pixelify Sans", monospace';
    ctx.fillText(newspaper.subtext, 0, top + cardH - 12, cardW - 32);
    ctx.textAlign = "left";
    return;
  }

  // Left Visual Box (164x130) + Right Headline Box (244x130) with 2x enlarged text!
  const artX = left + 10;
  const artY = top + 34;
  const artW = 164;
  const artH = 132;
  pxRect(ctx, artX, artY, artW, artH, INK);
  pxRect(ctx, artX + 2, artY + 2, artW - 4, artH - 4, "#e2dcc5");

  if (panelId === "ekonomika") {
    // 1. Pixel chart shooting steeply upward & breaking through top black border!
    pxRect(ctx, artX + 10, artY + 14, 78, 106, INK);
    pxRect(ctx, artX + 12, artY + 16, 74, 102, "#f8fafc");
    // Grid lines
    for (let gy = artY + 36; gy < artY + 114; gy += 20) {
      pxRect(ctx, artX + 14, gy, 70, 1, "#cbd5e1");
    }
    // Red jagged bar/line shooting up & smashing right through the top frame
    const pts: [number, number][] = [
      [artX + 16, artY + 108],
      [artX + 30, artY + 90],
      [artX + 44, artY + 72],
      [artX + 58, artY + 40],
      [artX + 72, artY - 10],
    ];
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(pts[0]![0], pts[0]![1]);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i]![0], pts[i]![1]);
    }
    ctx.stroke();
    // Shattered border pixels around breakout point
    pxRect(ctx, artX + 66, artY - 14, 12, 8, "#dc2626");
    pxRect(ctx, artX + 62, artY + 10, 4, 4, INK);
    pxRect(ctx, artX + 78, artY + 8, 4, 4, INK);

    // 2. Miniature Gas Station & furiously spinning price totem with gray smoke
    const totemX = artX + 98;
    const totemY = artY + 28;
    pxRect(ctx, totemX, totemY, 54, 92, INK);
    pxRect(ctx, totemX + 2, totemY + 2, 50, 88, "#1e293b");
    pxRect(ctx, totemX + 4, totemY + 4, 46, 14, "#16a34a");
    // Spinning totem digits
    const spinA = (Math.floor(t * 24) % 90) + 10;
    const spinB = (Math.floor(t * 31) % 90) + 10;
    ctx.fillStyle = "#fde047";
    ctx.font = 'bold 13px "Pixelify Sans", monospace';
    ctx.fillText(`${spinA}.${spinB % 9}`, totemX + 6, totemY + 36);
    ctx.fillText(`${spinB}.${spinA % 9}`, totemX + 6, totemY + 56);
    // Gray smoke rising from spinning totem
    for (let s = 0; s < 4; s++) {
      const sy = totemY - 6 - ((Math.floor(t * 28) + s * 8) % 20);
      const sx = totemX + 18 + Math.round(Math.sin(t * 7 + s) * 8);
      pxEllipse(ctx, sx, sy, 8, 5, "#94a3b8", null);
    }
  } else if (panelId === "hlas_martina") {
    // Martina (31): holding remote in one hand, propping chin with the other, floating Zzz..., mini TV with explosions
    pxRect(ctx, artX + 4, artY + 4, artW - 8, artH - 8, "#1e293b");
    // Mini TV in corner full of miniature explosions
    pxRect(ctx, artX + 10, artY + 12, 56, 44, INK);
    pxRect(ctx, artX + 12, artY + 14, 52, 36, "#0f172a");
    const boomPulse = Math.floor(t * 10) % 2 === 0;
    pxEllipse(
      ctx,
      artX + 28,
      artY + 32,
      boomPulse ? 12 : 8,
      boomPulse ? 10 : 6,
      "#f97316",
      "#fde047",
    );
    pxRect(ctx, artX + 38, artY + 36, 16, 8, "#4b5563"); // tiny tank

    // Martina 16-bit portrait propping chin + clicking remote
    pxRect(ctx, artX + 82, artY + 62, 58, 60, "#be185d"); // sweater
    pxRect(ctx, artX + 86, artY + 22, 46, 42, "#78350f"); // brown bob hair back
    pxRect(ctx, artX + 92, artY + 26, 34, 34, "#f3c0a3"); // face
    pxRect(ctx, artX + 88, artY + 18, 42, 12, "#92400e"); // bangs
    // Half-lidded bored eyes + mouth
    pxRect(ctx, artX + 96, artY + 36, 8, 2, "#78350f");
    pxRect(ctx, artX + 112, artY + 36, 8, 2, "#78350f");
    pxRect(ctx, artX + 98, artY + 38, 6, 4, "#ffffff");
    pxRect(ctx, artX + 100, artY + 39, 3, 3, "#1e293b");
    pxRect(ctx, artX + 114, artY + 38, 6, 4, "#ffffff");
    pxRect(ctx, artX + 116, artY + 39, 3, 3, "#1e293b");
    pxRect(ctx, artX + 104, artY + 51, 8, 2, "#9f1239"); // bored flat mouth
    // Hand propping chin
    pxRect(ctx, artX + 112, artY + 52, 10, 22, "#f3c0a3");
    // Remote control in left hand + button press spark
    pxRect(ctx, artX + 60, artY + 72, 22, 10, "#111827");
    if (boomPulse) {
      pxRect(ctx, artX + 56, artY + 74, 4, 4, "#ef4444");
    }
    // Floating chain of gray "Zzz..."
    ctx.fillStyle = "#cbd5e1";
    ctx.font = 'bold 14px "Pixelify Sans", monospace';
    const zFloat = Math.round((t * 14) % 12);
    ctx.fillText("Zzz...", artX + 96, artY + 16 - (zFloat % 6));
  } else if (panelId === "hlas_tomas") {
    // Red-pulsing portrait of Tomáš (48): plaid shirt, socks in sandals, empty wicker basket, extinguished firelighter, smoking empty garden grill, 8-bit flames from eyes!
    const redPulse = Math.floor(t * 8) % 2 === 0 ? "#7f1d1d" : "#450a0a";
    pxRect(ctx, artX + 4, artY + 4, artW - 8, artH - 8, redPulse);

    // Sad smoking empty garden grill behind him
    pxEllipse(ctx, artX + 34, artY + 82, 20, 10, "#111827", INK);
    pxRect(ctx, artX + 22, artY + 92, 3, 26, "#111827");
    pxRect(ctx, artX + 43, artY + 92, 3, 26, "#111827");
    pxEllipse(ctx, artX + 34, artY + 64, 7, 5, "#94a3b8", null);

    // Tomáš in checkered shirt
    for (let ry = 54; ry < 100; ry += 6) {
      for (let rx = 68; rx < 118; rx += 6) {
        const isRed = ((rx + ry) / 6) % 2 === 0;
        pxRect(ctx, artX + rx, artY + ry, 6, 6, isRed ? "#dc2626" : "#1e293b");
      }
    }
    // Face + 8-bit flames of rage shooting from eyes
    pxRect(ctx, artX + 76, artY + 20, 32, 32, "#eab08e");
    pxRect(ctx, artX + 80, artY + 28, 8, 6, "#fde047");
    pxRect(ctx, artX + 96, artY + 28, 8, 6, "#fde047");
    pxRect(ctx, artX + 78, artY + 22, 6, 8, "#ef4444");
    pxRect(ctx, artX + 98, artY + 22, 6, 8, "#ef4444");
    pxRect(ctx, artX + 84, artY + 44, 16, 4, "#450a0a"); // angry mouth
    // Empty wicker basket in left hand + extinguished firelighter in right hand
    pxRect(ctx, artX + 46, artY + 66, 22, 16, "#b45309");
    pxRect(ctx, artX + 50, artY + 56, 14, 10, "#d97706");
    pxRect(ctx, artX + 122, artY + 68, 10, 16, "#475569"); // extinguished firelighter
    // White socks in brown sandals at bottom ("ponožkách v sandálech")
    pxRect(ctx, artX + 74, artY + 106, 14, 16, "#ffffff");
    pxRect(ctx, artX + 98, artY + 106, 14, 16, "#ffffff");
    pxRect(ctx, artX + 72, artY + 116, 18, 6, "#78350f");
    pxRect(ctx, artX + 96, artY + 116, 18, 6, "#78350f");
  } else if (panelId === "gastro") {
    // Space Invaders arcade tragedy: lonely crying 8-bit bread dumpling on a plate attacked from above by flashing red borscht bowls & flying varenyky!
    pxRect(ctx, artX + 4, artY + 4, artW - 8, artH - 8, "#090d16");

    // Space Invaders formation of red borscht bowls & varenyky descending from top
    const invShiftX = Math.round(Math.sin(t * 5) * 10);
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const ix = artX + 20 + col * 46 + invShiftX;
        const iy = artY + 14 + row * 26;
        if (row === 0) {
          // Red borscht bowl
          pxRect(ctx, ix, iy, 28, 14, "#dc2626");
          pxRect(ctx, ix + 4, iy - 3, 20, 4, "#f43f5e");
          pxRect(ctx, ix + 10, iy - 2, 6, 3, "#ffffff"); // sour cream dollop
        } else {
          // Flying crescent varenyk
          pxEllipse(ctx, ix + 14, iy + 6, 12, 6, "#fef08a", "#ca8a04");
        }
        // Space Invader pixel laser shots firing down at the dumpling
        if ((col + Math.floor(t * 6)) % 2 === 0) {
          pxRect(ctx, ix + 13, iy + 16 + Math.round((t * 60) % 22), 3, 8, "#ef4444");
        }
      }
    }

    // White plate at bottom with lonely crying 8-bit houskový knedlík
    pxEllipse(ctx, artX + 82, artY + 114, 54, 10, "#e2e8f0", INK);
    pxEllipse(ctx, artX + 82, artY + 100, 28, 16, "#fde68a", "#b45309");
    // Crying eyes & blue pixel tears
    pxRect(ctx, artX + 72, artY + 96, 4, 4, INK);
    pxRect(ctx, artX + 88, artY + 96, 4, 4, INK);
    pxRect(ctx, artX + 72, artY + 100, 4, 8, "#38bdf8");
    pxRect(ctx, artX + 88, artY + 100, 4, 8, "#38bdf8");
    pxRect(ctx, artX + 78, artY + 104, 8, 3, INK);
  } else if (panelId === "kultura") {
    // Neon blinking banner: 16-bit Polina with dazzling smile, sparkling microphone (*BLING-BLING!*), popstar aura, and faded gray disappointed guys with acoustic guitars & "Žilina" / "Košice" signs behind her!
    const neonCol = Math.floor(t * 10) % 2 === 0 ? "#831843" : "#4c1d95";
    pxRect(ctx, artX + 4, artY + 4, artW - 8, artH - 8, neonCol);

    // Grayed-out disappointed Slovak guitarists in background with "Žilina" & "Košice" signs
    pxRect(ctx, artX + 10, artY + 34, 42, 70, "#475569");
    pxRect(ctx, artX + 112, artY + 34, 42, 70, "#475569");
    // Acoustic guitars
    pxEllipse(ctx, artX + 26, artY + 76, 10, 12, "#64748b", INK);
    pxEllipse(ctx, artX + 128, artY + 76, 10, 12, "#64748b", INK);
    // "Žilina" & "Košice" signs (2x readable tags)
    pxRect(ctx, artX + 6, artY + 14, 54, 16, "#cbd5e1");
    pxRect(ctx, artX + 104, artY + 14, 54, 16, "#cbd5e1");
    ctx.fillStyle = "#0f172a";
    ctx.font = 'bold 11px "Pixelify Sans", monospace';
    ctx.fillText("Žilina", artX + 11, artY + 26);
    ctx.fillText("Košice", artX + 108, artY + 26);

    // Blinding Popstar Aura around Polina in center
    pxEllipse(ctx, artX + 82, artY + 72, 38, 46, "#f472b6", "#fde047");
    // Polina 16-bit portrait: flawless styled hair, dazzling smile, wink, glittery mic
    pxRect(ctx, artX + 58, artY + 32, 48, 44, "#facc15"); // styled blonde hair halo
    pxRect(ctx, artX + 60, artY + 74, 44, 48, "#ec4899"); // stage dress
    pxRect(ctx, artX + 64, artY + 40, 36, 34, "#fad3bc"); // face
    pxRect(ctx, artX + 60, artY + 28, 44, 14, "#fef08a"); // flawless updo crown
    // Confident wink at reader
    pxRect(ctx, artX + 68, artY + 52, 8, 2, INK); // winking left eye
    pxRect(ctx, artX + 86, artY + 50, 7, 6, "#ffffff");
    pxRect(ctx, artX + 88, artY + 51, 4, 4, "#1d4ed8"); // sparkling blue right eye
    // Dazzling white smile with pink lips
    pxRect(ctx, artX + 70, artY + 61, 22, 8, "#be185d");
    pxRect(ctx, artX + 72, artY + 63, 18, 4, "#ffffff");
    // Glittery microphone shooting gold stars & pink musical notes (*BLING-BLING!*)
    pxRect(ctx, artX + 94, artY + 72, 8, 20, "#e2e8f0");
    pxEllipse(ctx, artX + 98, artY + 68, 6, 6, "#fde047", INK);
    ctx.fillStyle = "#fde047";
    ctx.font = 'bold 14px "Pixelify Sans", monospace';
    ctx.fillText("★", artX + 46, artY + 48);
    ctx.fillStyle = "#f472b6";
    ctx.fillText("♪", artX + 112, artY + 52);
  }

  // Right Column: Enlarged 2x Headline & Subtext Box
  const textX = artX + artW + 12;
  const textW = cardW - artW - 30;
  const isKultura = panelId === "kultura";

  pxRect(ctx, textX - 4, artY, textW + 4, artH, isKultura ? "#dc2626" : "#ffffff");
  pxRect(
    ctx,
    textX - 2,
    artY + 2,
    textW,
    artH - 4,
    isKultura ? (Math.floor(t * 10) % 2 === 0 ? "#991b1b" : "#b91c1c") : "#fffbeb",
  );

  ctx.fillStyle = isKultura ? "#ffffff" : "#10140d";
  ctx.font = 'bold 15px "Pixelify Sans", monospace';
  const wrappedHeadline = wrapPixelLines(ctx, newspaper.headline, textW - 14);
  wrappedHeadline.slice(0, 5).forEach((line, idx) => {
    ctx.fillText(line, textX + 6, artY + 22 + idx * 19, textW - 12);
  });

  // Bottom subtext strip inside right column (2x font size: 12px)
  pxRect(ctx, textX + 4, artY + artH - 24, textW - 12, 18, "#18181b");
  ctx.fillStyle = "#ffd60a";
  ctx.font = 'bold 12px "Pixelify Sans", monospace';
  ctx.fillText(newspaper.subtext, textX + 10, artY + artH - 11, textW - 22);
}

/**
 * Renders the top-right retro "PREZIDENTSKÝ KLID" gauge, damage popups (*BIP! TUP!*),
 * and the 0% "CRITICAL HIT! OVERLOAD!" pixel firework explosion (with 2x enlarged font!).
 */
function renderCalmMeter(ctx: CanvasRenderingContext2D, state: DemoMovieState) {
  const { calmMeter } = state;
  if (!calmMeter.visible) return;

  const loc = getLocale();
  const boxW = 286;
  const boxH = 38;
  const bx = DEMO_MOVIE_WIDTH - boxW - 10;
  const by = 18;

  // Retro arcade meter frame
  const borderCol =
    calmMeter.overloaded || calmMeter.hitFlash > 0.2
      ? "#ef4444"
      : calmMeter.displayPct <= 40
        ? "#f97316"
        : "#00f5d4";

  pxRect(ctx, bx, by, boxW, boxH, INK);
  pxRect(ctx, bx + 2, by + 2, boxW - 4, boxH - 4, "#111827");
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 2;
  ctx.strokeRect(bx + 1, by + 1, boxW - 2, boxH - 2);

  // Label: "PREZIDENTSKÝ KLID: 100 %" (2x font size: 14px)
  const label = `${pick(DEMO_EXTRA_COPY.calmMeterLabel, loc)}: ${calmMeter.displayPct} %`;
  ctx.fillStyle = calmMeter.overloaded ? "#ef4444" : "#ffd60a";
  ctx.font = 'bold 14px "Pixelify Sans", monospace';
  ctx.fillText(label, bx + 10, by + 17, boxW - 20);

  // Health bar track & segmented fill
  const barX = bx + 10;
  const barY = by + 22;
  const barW = boxW - 20;
  const barH = 10;
  pxRect(ctx, barX, barY, barW, barH, "#090d16");
  const fillW = Math.round((barW * calmMeter.displayPct) / 100);
  if (fillW > 0) {
    const fillCol =
      calmMeter.displayPct > 60 ? "#22c55e" : calmMeter.displayPct > 25 ? "#eab308" : "#ef4444";
    pxRect(ctx, barX, barY, fillW, barH, fillCol);
  }

  // Platformer damage sound popup (*BIP! TUP!*)
  if (calmMeter.damagePopAlpha > 0.05 && !calmMeter.overloaded) {
    ctx.save();
    ctx.globalAlpha = calmMeter.damagePopAlpha;
    pxRect(ctx, bx - 92, by + 4, 86, 26, INK);
    pxRect(ctx, bx - 90, by + 6, 82, 22, "#ef4444");
    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 15px "Pixelify Sans", monospace';
    ctx.textAlign = "center";
    ctx.fillText(pick(DEMO_EXTRA_COPY.damagePop, loc), bx - 49, by + 22);
    ctx.restore();
  }

  // 0% Overload Banner + Pixel Firework Explosion ("CRITICAL HIT! OVERLOAD!")
  if (calmMeter.overloaded) {
    const p = calmMeter.explosionProgress;
    if (p < 0.95) {
      const numSparks = 14;
      for (let i = 0; i < numSparks; i++) {
        const ang = (i / numSparks) * Math.PI * 2;
        const dist = p * 88;
        const sx = bx + boxW / 2 + Math.cos(ang) * dist;
        const sy = by + boxH / 2 + Math.sin(ang) * dist;
        const col = i % 3 === 0 ? "#fde047" : i % 3 === 1 ? "#ef4444" : "#00f5d4";
        pxRect(ctx, sx - 3, sy - 3, 6, 6, col);
      }
    }

    // Flashing "CRITICAL HIT! OVERLOAD!" arcade banner
    pxRect(ctx, bx - 16, by + boxH + 4, boxW + 16, 26, INK);
    pxRect(
      ctx,
      bx - 14,
      by + boxH + 6,
      boxW + 12,
      22,
      Math.floor(state.timeSec * 12) % 2 === 0 ? "#dc2626" : "#fbbf24",
    );
    ctx.fillStyle = Math.floor(state.timeSec * 12) % 2 === 0 ? "#ffffff" : "#10140d";
    ctx.font = 'bold 15px "Pixelify Sans", monospace';
    ctx.textAlign = "center";
    ctx.fillText(
      pick(DEMO_EXTRA_COPY.calmOverloadText, loc),
      bx + boxW / 2 - 8,
      by + boxH + 22,
      boxW + 6,
    );
    ctx.textAlign = "left";
  }
}

/**
 * Renders speech bubbles with 2x enlarged pixel font (14px body, 12px speaker badge).
 */
function drawSpeechBubble(ctx: CanvasRenderingContext2D, state: DemoMovieState) {
  if (!state.speechBubble) return;
  const { speakerId, speaker, text, visibleChars, alpha } = state.speechBubble;
  if (alpha <= 0.05) return;

  const isEva = speakerId === "eva";
  const isPilot = speakerId === "pilot";

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'bold 14px "Pixelify Sans", monospace';
  const maxTextW = 368;
  const wrapped = wrapPixelLines(ctx, text, maxTextW);
  let longestW = 0;
  for (const line of wrapped) {
    longestW = Math.max(longestW, Math.ceil(ctx.measureText(line).width));
  }

  const bw = Math.min(maxTextW + 24, Math.max(196, longestW + 24));
  const lineH = 18;
  const bh = Math.max(36, 16 + wrapped.length * lineH);
  const bx = isPilot
    ? DEMO_MOVIE_WIDTH - bw - 14
    : isEva
      ? Math.max(16, Math.min(DEMO_MOVIE_WIDTH - bw - 14, 96))
      : 16;
  const by = 32;
  const tailX = isPilot
    ? bx + bw - 48
    : isEva
      ? Math.max(bx + 24, Math.min(bx + bw - 24, 246))
      : Math.max(bx + 24, Math.min(bx + bw - 24, 78));

  pxRect(ctx, bx + 3, by + 3, bw, bh, "rgba(0,0,0,0.45)");
  pxRect(ctx, bx, by, bw, bh, INK);
  pxRect(ctx, bx + 2, by + 2, bw - 4, bh - 4, isPilot ? "#ecfeff" : isEva ? "#fff5f7" : "#f4f1de");
  pxRect(ctx, bx + 2, by + 2, bw - 4, 3, isPilot ? "#0891b2" : isEva ? "#be185d" : "#d97706");

  // Speaker Nameplate Tag (2x font size: 12px)
  ctx.font = 'bold 12px "Pixelify Sans", monospace';
  const tagW = Math.ceil(ctx.measureText(speaker).width) + 16;
  const tagX = isEva || isPilot ? bx + bw - tagW - 8 : bx + 8;
  const tagY = by - 14;
  pxRect(ctx, tagX, tagY, tagW, 16, INK);
  pxRect(
    ctx,
    tagX + 1,
    tagY + 1,
    tagW - 2,
    14,
    isPilot ? "#0e7490" : isEva ? "#831843" : "#1f2d14",
  );
  ctx.fillStyle = "#fde047";
  ctx.fillText(speaker, tagX + 8, tagY + 12);

  // Tail pointer
  pxRect(ctx, tailX, by + bh, 10, 7, INK);
  pxRect(ctx, tailX + 2, by + bh - 2, 6, 6, isPilot ? "#ecfeff" : isEva ? "#fff5f7" : "#f4f1de");

  // 2x Enlarged Typewriter Text Reveal (14px)
  ctx.font = 'bold 14px "Pixelify Sans", monospace';
  ctx.fillStyle = "#10140d";
  let charsLeft = visibleChars;
  for (let i = 0; i < wrapped.length; i++) {
    const line = wrapped[i]!;
    if (charsLeft <= 0) break;
    const shown = line.slice(0, charsLeft);
    ctx.fillText(shown, bx + 12, by + 21 + i * lineH, bw - 24);
    charsLeft -= line.length + 1;
  }
  ctx.restore();
}

export function renderDemoMovieFrame(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
  reducedMotion = false,
) {
  ctx.imageSmoothingEnabled = false;
  ctx.save();

  // Virtual Camera Rig + Shake applied cleanly to the World Layer
  const shakeX =
    state.cameraShake > 0.02 ? Math.round(Math.sin(state.timeSec * 67) * state.cameraShake * 5) : 0;
  const shakeY =
    state.cameraShake > 0.02 ? Math.round(Math.cos(state.timeSec * 53) * state.cameraShake * 4) : 0;
  const cam = state.camera;

  ctx.translate(DEMO_MOVIE_WIDTH / 2 + shakeX + cam.whipPanX, DEMO_MOVIE_HEIGHT / 2 + shakeY);
  if (Math.abs(cam.tiltDeg) > 0.01) {
    ctx.rotate((cam.tiltDeg * Math.PI) / 180);
  }
  if (Math.abs(cam.zoom - 1) > 0.002) {
    ctx.scale(cam.zoom, cam.zoom);
  }
  ctx.translate(-DEMO_MOVIE_WIDTH / 2 - cam.panX, -DEMO_MOVIE_HEIGHT / 2 - cam.panY);

  if (state.act === 2) {
    renderDemoMovieAct2World(ctx, bank, state);
  } else {
    renderPresidentialCabin(ctx, bank, state);
  }

  ctx.restore();

  // Screen-Space Overlays (kept crisp and unclipped across camera zooms/tilts)
  if (state.act === 2) {
    renderDemoMovieAct2Overlay(ctx, state, reducedMotion);
  } else {
    renderNewspaperOverlay(ctx, bank, state);
    renderCalmMeter(ctx, state);
    drawSpeechBubble(ctx, state);
  }

  // Atmospheric Edge Vignette
  if (cam.vignette > 0.02) {
    const grad = ctx.createRadialGradient(
      DEMO_MOVIE_WIDTH / 2,
      DEMO_MOVIE_HEIGHT / 2,
      DEMO_MOVIE_WIDTH * 0.25,
      DEMO_MOVIE_WIDTH / 2,
      DEMO_MOVIE_HEIGHT / 2,
      DEMO_MOVIE_WIDTH * 0.65,
    );
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, `rgba(4,6,4,${cam.vignette.toFixed(2)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, DEMO_MOVIE_WIDTH, DEMO_MOVIE_HEIGHT);
  }

  // Cinematic Letterbox Bars
  if (state.letterboxPx > 0) {
    pxRect(ctx, 0, 0, DEMO_MOVIE_WIDTH, state.letterboxPx, "#080b07");
    pxRect(
      ctx,
      0,
      DEMO_MOVIE_HEIGHT - state.letterboxPx,
      DEMO_MOVIE_WIDTH,
      state.letterboxPx,
      "#080b07",
    );
  }

  // Crisp Subtitle Caption Bar at bottom safe area (2x font size: 14px)
  ctx.fillStyle = "rgba(9, 13, 8, 0.92)";
  ctx.fillRect(10, DEMO_MOVIE_HEIGHT - 28, DEMO_MOVIE_WIDTH - 20, 24);
  ctx.strokeStyle = "rgba(215, 162, 26, 0.7)";
  ctx.lineWidth = 1;
  ctx.strokeRect(10.5, DEMO_MOVIE_HEIGHT - 27.5, DEMO_MOVIE_WIDTH - 21, 23);
  ctx.fillStyle = "#f4f1de";
  ctx.textAlign = "center";
  ctx.font = 'bold 14px "Pixelify Sans", monospace';
  ctx.fillText(state.subtitle, DEMO_MOVIE_WIDTH / 2, DEMO_MOVIE_HEIGHT - 11, DEMO_MOVIE_WIDTH - 32);
  ctx.textAlign = "left";

  // 16-bit Flash
  if (state.flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 255, 255, ${state.flashAlpha.toFixed(2)})`;
    ctx.fillRect(0, 0, DEMO_MOVIE_WIDTH, DEMO_MOVIE_HEIGHT);
  }

  // Clean Cross-Panel Scan Pulse
  if (state.transitionAlpha > 0.02) {
    ctx.fillStyle = `rgba(10, 14, 8, ${(state.transitionAlpha * 0.75).toFixed(2)})`;
    ctx.fillRect(0, 0, DEMO_MOVIE_WIDTH, DEMO_MOVIE_HEIGHT);
  }
}
