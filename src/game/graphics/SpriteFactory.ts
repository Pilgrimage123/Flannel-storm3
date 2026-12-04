import type * as Phaser from "phaser";
import {
  buildEnemyDamagedDirectionalPair,
  buildEnemyDirectionalPair,
  type EnemySpriteKey,
} from "./EnemySpriteBuilder";
import { installPavelHeroGraphics } from "./HeroSpriteBuilder";
import { buildK9DirectionalPair } from "./K9SpriteBuilder";

const INK = "#10140d";

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function getSourceImage(
  textures: Phaser.Textures.TextureManager,
  key: string,
): HTMLImageElement | HTMLCanvasElement | null {
  if (!textures.exists(key)) return null;
  const src = textures.get(key).getSourceImage() as
    HTMLImageElement | HTMLCanvasElement | undefined;
  if (!src || !("width" in src) || src.width === 0) return null;
  return src;
}

function registerCanvas(
  textures: Phaser.Textures.TextureManager,
  key: string,
  canvas: HTMLCanvasElement,
) {
  if (textures.exists(key)) {
    textures.remove(key);
  }
  textures.addCanvas(key, canvas);
}

/**
 * Pixel-art integer-grid drawing helper operating on logical pixel coordinates
 * (each logical pixel = `pxSize x pxSize` physical pixels, default 2px) for
 * terrain and tactical battlefield props.
 */
class PixelPen {
  ctx: CanvasRenderingContext2D;
  s: number;
  constructor(ctx: CanvasRenderingContext2D, pxSize = 2) {
    this.ctx = ctx;
    this.s = pxSize;
    this.ctx.imageSmoothingEnabled = false;
  }

  px(x: number, y: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x) * this.s, Math.round(y) * this.s, this.s, this.s);
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(
      Math.round(x) * this.s,
      Math.round(y) * this.s,
      Math.round(w) * this.s,
      Math.round(h) * this.s,
    );
  }

  ellipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    fill: string,
    outline: string | null = INK,
  ) {
    const icx = Math.round(cx);
    const icy = Math.round(cy);
    const irx = Math.max(1, Math.round(rx));
    const iry = Math.max(1, Math.round(ry));
    if (outline) {
      for (let dy = -iry - 1; dy <= iry + 1; dy++) {
        for (let dx = -irx - 1; dx <= irx + 1; dx++) {
          const n =
            (dx * dx) / ((irx + 0.8) * (irx + 0.8)) + (dy * dy) / ((iry + 0.8) * (iry + 0.8));
          if (n <= 1) this.px(icx + dx, icy + dy, outline);
        }
      }
    }
    for (let dy = -iry; dy <= iry; dy++) {
      for (let dx = -irx; dx <= irx; dx++) {
        const n = (dx * dx) / (irx * irx) + (dy * dy) / (iry * iry);
        if (n <= 1) this.px(icx + dx, icy + dy, fill);
      }
    }
  }
}

/**
 * 1. Enhanced Organic Steppe Battlefield Terrain (`ground`)
 * Crisp pixelated Ukrainian steppe chernozem soil, lush layered grass blades,
 * clover patches, scattered limestone pebbles, tank-track ruts, and wildflower meadows
 * matching the 2px art grid.
 */
function buildGroundTexture(
  baseImg: HTMLImageElement | HTMLCanvasElement | null,
): HTMLCanvasElement {
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  if (baseImg) {
    ctx.drawImage(baseImg, 0, 0, S, S);
    ctx.fillStyle = "rgba(42, 56, 26, 0.22)";
    ctx.fillRect(0, 0, S, S);
  } else {
    ctx.fillStyle = "#526334";
    ctx.fillRect(0, 0, S, S);
  }

  const pen = new PixelPen(ctx, 2);
  let seed = 4242;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // 1. Rich dithered steppe meadow patches & warm chernozem earth pockets
  for (let i = 0; i < 240; i++) {
    const px = Math.floor(rnd() * 256);
    const py = Math.floor(rnd() * 256);
    const roll = rnd();
    const col =
      roll < 0.38
        ? "rgba(36, 46, 22, 0.28)"
        : roll < 0.76
          ? "rgba(116, 138, 66, 0.24)"
          : "rgba(74, 58, 38, 0.24)";
    for (let j = 0; j < 7; j++) {
      const ox = Math.floor((rnd() - 0.5) * 11);
      const oy = Math.floor((rnd() - 0.5) * 7);
      pen.rect((px + ox + 256) % 256, (py + oy + 256) % 256, 2, 1, col);
    }
  }

  // 2. Subtle pixelated tank-tread ruts & cart tracks
  for (let step = 0; step < 256; step += 5) {
    const y1 = (step + 55) % 256;
    pen.rect(step, y1, 3, 1, "rgba(46, 36, 22, 0.26)");
    pen.rect((step + 9) % 256, (y1 - 6 + 256) % 256, 3, 1, "rgba(46, 36, 22, 0.26)");
  }

  // 3. Small steppe limestone pebbles & dark soil clods
  for (let i = 0; i < 95; i++) {
    const rx = Math.floor(rnd() * 256);
    const ry = Math.floor(rnd() * 256);
    pen.px(rx, ry, rnd() < 0.5 ? "rgba(148, 163, 184, 0.42)" : "rgba(30, 26, 18, 0.38)");
    pen.px((rx + 1) % 256, ry, "rgba(100, 116, 139, 0.36)");
  }

  // 4. Crisp pixel grass tufts, clover clusters, & Ukrainian wildflowers (sunflower gold, cornflower blue, poppy red)
  for (let i = 0; i < 340; i++) {
    const gx = Math.floor(rnd() * 256);
    const gy = Math.floor(rnd() * 256);
    const gcol =
      rnd() < 0.45
        ? "rgba(138, 164, 78, 0.65)"
        : rnd() < 0.8
          ? "rgba(46, 62, 26, 0.55)"
          : "rgba(163, 190, 92, 0.58)";
    pen.px(gx, gy, gcol);
    pen.px((gx - 1 + 256) % 256, (gy - 1 + 256) % 256, gcol);
    pen.px((gx + 1) % 256, (gy - 1 + 256) % 256, gcol);

    const fRoll = rnd();
    if (fRoll < 0.14) {
      const fCol =
        fRoll < 0.075
          ? "rgba(255, 214, 10, 0.88)"
          : fRoll < 0.12
            ? "rgba(56, 189, 248, 0.86)"
            : "rgba(239, 68, 68, 0.85)";
      pen.px(gx, (gy - 2 + 256) % 256, fCol);
      if (rnd() < 0.45) {
        pen.px((gx + 2) % 256, (gy - 1 + 256) % 256, fCol);
      }
    }
  }

  return c;
}

/**
 * Centered Pixel-Art Directional Guard Arc (`shield`)
 * Symmetrically centered at (32, 32) on a 64x64 canvas so rotation around
 * the riot trooper's torso always aligns cleanly with the frontal block angle!
 */
function buildDirectionalShieldArcTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(64, 64);
  const pen = new PixelPen(ctx, 2);
  const cx = 16;
  const cy = 16;
  const r = 12;
  for (let deg = -54; deg <= 54; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * r);
    const py = Math.round(cy + Math.sin(rad) * r);
    pen.px(px, py, "rgba(255, 214, 10, 0.85)");
    const ix = Math.round(cx + Math.cos(rad) * (r - 1));
    const iy = Math.round(cy + Math.sin(rad) * (r - 1));
    pen.px(ix, iy, "rgba(255, 183, 3, 0.4)");
  }
  return c;
}

/**
 * Pixel-Art Concrete Anti-Tank Pyramids ("Dragon's Teeth" / `dragon_teeth`)
 */
function buildDragonTeethProp(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(112, 88);
  const pen = new PixelPen(ctx, 2);

  const drawPyramid = (cx: number, baseY: number, h: number) => {
    pen.ellipse(cx + 1, baseY + 1, Math.round(h * 0.85), 3, "rgba(10, 14, 8, 0.42)", null);
    pen.rect(cx - 2, baseY - h - 2, 5, 2, "#7c2d12");
    pen.px(cx, baseY - h - 1, "#1e293b");

    for (let row = 0; row <= h; row++) {
      const halfW = Math.round((row / h) * (h * 0.78));
      const y = baseY - h + row;
      pen.px(cx - halfW - 1, y, INK);
      pen.px(cx + halfW + 1, y, INK);
      if (row === h) {
        pen.rect(cx - halfW, y + 1, halfW * 2 + 1, 1, INK);
      }
      if (halfW > 0) {
        pen.rect(cx - halfW, y, halfW + 1, 1, (row & 1) === 0 ? "#cbd5e1" : "#94a3b8");
        pen.rect(cx + 1, y, halfW, 1, (row & 1) === 0 ? "#64748b" : "#475569");
      } else {
        pen.px(cx, y, "#e2e8f0");
      }
    }
    pen.px(cx - 3, baseY - 4, "#475569");
    pen.px(cx + 4, baseY - 3, "#334155");
    pen.px(cx - 6, baseY, "#4d6b3c");
    pen.px(cx + 7, baseY, "#4d6b3c");
  };

  drawPyramid(18, 35, 16);
  drawPyramid(39, 39, 18);
  return c;
}

/**
 * Pixel-Art Indesit Washing Machine Decoy (`washer`) & Golden Oligarch Toilet Decoy (`toilet`)
 */
function buildWasherDecoyTexture(golden: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(76, 84);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(19, 38, 15, 4, "rgba(10, 14, 8, 0.45)", null);

  if (!golden) {
    // Crisp white enamel washing machine cabinet with cyan stealth beacon & spinning drum
    pen.rect(6, 7, 26, 30, INK);
    pen.rect(7, 8, 24, 28, "#f8fafc");
    pen.rect(7, 8, 24, 2, "#ffffff");
    pen.rect(7, 33, 24, 3, "#cbd5e1");
    // Top control panel fascia
    pen.rect(7, 9, 24, 6, "#e2e8f0");
    pen.rect(7, 15, 24, 1, "#94a3b8");
    // Soap drawer + rotary cycle dial + glowing cyan & red LEDs
    pen.rect(9, 11, 7, 3, "#cbd5e1");
    pen.rect(19, 11, 3, 3, "#334155");
    pen.px(20, 12, "#00f5d4");
    pen.px(25, 11, "#00f5d4");
    pen.px(28, 11, "#ef4444");
    // Front glass porthole drum with sudsy blue water swirl
    pen.ellipse(19, 25, 8, 8, "#334155", INK);
    pen.ellipse(19, 25, 6, 6, "#0284c7", null);
    pen.ellipse(18, 24, 4, 4, "#38bdf8", null);
    pen.rect(16, 22, 3, 2, "#e0f2fe");
    pen.rect(20, 26, 3, 2, "#bae6fd");
  } else {
    // Golden Oligarch Toilet Decoy (gleaming 24k gold porcelain throne!)
    pen.rect(11, 5, 16, 13, INK);
    pen.rect(12, 6, 14, 11, "#f59e0b");
    pen.rect(13, 7, 12, 3, "#fde047");
    pen.rect(10, 4, 18, 3, INK);
    pen.rect(11, 5, 16, 1, "#fef08a");
    // Flush handle
    pen.rect(8, 8, 3, 2, "#fef08a");
    // Golden bowl & pedestal
    pen.ellipse(19, 23, 10, 6, "#fbbf24", INK);
    pen.ellipse(19, 22, 7, 4, "#38bdf8", INK);
    pen.rect(16, 21, 3, 2, "#e0f2fe");
    pen.rect(13, 27, 12, 10, INK);
    pen.rect(14, 28, 10, 8, "#d97706");
    pen.rect(15, 28, 4, 7, "#fbbf24");
    pen.rect(11, 35, 16, 3, INK);
    pen.rect(12, 36, 14, 1, "#fde047");
  }
  return c;
}

/**
 * Pixel-Art Ukrainian Blue & Gold Enamel Dog Tag Pickup (`dogtag`)
 */
function buildDogtagTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(44, 44);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(11, 18, 8, 3, "rgba(10, 14, 8, 0.35)", null);
  // Ball-chain loop
  pen.px(9, 3, "#cbd5e1");
  pen.px(13, 3, "#cbd5e1");
  pen.px(11, 2, "#f8fafc");
  // Steel tag frame
  pen.rect(5, 5, 12, 14, INK);
  pen.rect(6, 6, 10, 12, "#e2e8f0");
  // Blue & Golden-Yellow Ukrainian enamel core
  pen.rect(7, 7, 8, 5, "#0057b7");
  pen.rect(7, 7, 8, 1, "#38bdf8");
  pen.rect(7, 12, 8, 5, "#ffd60a");
  pen.rect(7, 12, 8, 1, "#fef08a");
  // Center glint
  pen.rect(10, 9, 2, 2, "#ffffff");
  return c;
}

/**
 * Pixel-Art Czech Golden Pilsner Oak Keg Pickup (`keg`)
 */
function buildPilsnerKegTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(56, 60);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(14, 26, 11, 3, "rgba(10, 14, 8, 0.45)", null);

  // Oak barrel body
  pen.rect(6, 6, 16, 20, INK);
  pen.rect(7, 7, 14, 18, "#b45309");
  pen.rect(8, 7, 4, 18, "#d97706");
  pen.rect(17, 7, 3, 18, "#78350f");
  // Brass hoops
  pen.rect(6, 9, 16, 2, "#facc15");
  pen.rect(6, 21, 16, 2, "#facc15");
  // Frothy white beer foam head spilling over the top
  pen.ellipse(14, 6, 8, 3, "#ffffff", INK);
  pen.px(9, 8, "#ffffff");
  pen.px(18, 8, "#ffffff");
  pen.px(13, 9, "#fef08a");
  // Golden star emblem in center
  pen.rect(12, 14, 4, 4, "#ffd60a");
  pen.rect(13, 15, 2, 2, "#fef08a");
  return c;
}

/**
 * Pixel-Art Projectiles: Tracer Bullet (`bullet`), 155mm Artillery Shell (`shell`),
 * RM-70 Vampire Rocket (`rocket`), FPV Quadcopter Drone (`drone`),
 * Czech Munitions Initiative Crate (`ammocrate`), and BMW GS Motorcycle (`moto`)
 */
function buildBulletTracerTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(36, 16);
  const pen = new PixelPen(ctx, 2);
  // Glowing cyan/gold tracer wake + white-hot core
  pen.rect(1, 3, 5, 2, "rgba(255, 158, 0, 0.55)");
  pen.rect(5, 2, 11, 4, INK);
  pen.rect(6, 3, 6, 2, "#ff9e00");
  pen.rect(11, 3, 4, 2, "#ffd60a");
  pen.rect(14, 3, 2, 2, "#ffffff");
  return c;
}

function buildShurikenTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(28, 28);
  const pen = new PixelPen(ctx, 2);
  // Subtle crimson stealth-piercing glow
  pen.rect(2, 2, 10, 10, "rgba(255, 46, 66, 0.28)");
  // 1px dark ink outline around 4-point star
  pen.rect(5, 0, 4, 14, INK);
  pen.rect(0, 5, 14, 4, INK);
  pen.rect(4, 4, 6, 6, INK);
  // Steel blades
  pen.rect(6, 1, 2, 12, "#e2e8f0");
  pen.rect(1, 6, 12, 2, "#e2e8f0");
  pen.rect(5, 5, 4, 4, "#cbd5e1");
  // Razor crimson tips so shurikens pop cleanly against grass & stealth filter
  pen.rect(6, 1, 2, 2, "#ff2e42");
  pen.rect(6, 11, 2, 2, "#ff2e42");
  pen.rect(1, 6, 2, 2, "#ff2e42");
  pen.rect(11, 6, 2, 2, "#ff2e42");
  // Center hub
  pen.rect(6, 6, 2, 2, "#fde047");
  return c;
}

function buildArtilleryShellTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(44, 22);
  const pen = new PixelPen(ctx, 2);
  pen.rect(3, 3, 16, 5, INK);
  pen.rect(4, 4, 11, 3, "#4d6b3c");
  pen.rect(6, 4, 2, 3, "#facc15"); // brass driving band
  pen.rect(14, 4, 4, 3, "#d97706"); // copper warhead cone
  pen.rect(18, 5, 2, 1, "#fef08a"); // nose fuse
  return c;
}

function buildMlrsRocketTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(52, 22);
  const pen = new PixelPen(ctx, 2);
  // Rocket exhaust flame plume
  pen.rect(1, 4, 4, 3, "#ff5400");
  pen.rect(3, 5, 3, 1, "#fef08a");
  // Stabilizer fins
  pen.rect(5, 2, 3, 7, INK);
  pen.rect(6, 3, 2, 5, "#64748b");
  // Olive-drab rocket tube body + red/gold HE warhead
  pen.rect(8, 3, 15, 5, INK);
  pen.rect(9, 4, 10, 3, "#4d6b3c");
  pen.rect(13, 4, 2, 3, "#ffd60a");
  pen.rect(19, 4, 4, 3, "#dc2626");
  pen.px(23, 5, "#fef08a");
  return c;
}

function buildFpvDroneTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(52, 52);
  const pen = new PixelPen(ctx, 2);
  // X-frame carbon arms
  pen.rect(6, 6, 14, 2, INK);
  pen.rect(6, 18, 14, 2, INK);
  // 4 spinning rotor blurs (blue & gold Ukrainian markings)
  pen.ellipse(6, 6, 4, 4, "rgba(56, 189, 248, 0.65)", INK);
  pen.ellipse(20, 6, 4, 4, "rgba(250, 204, 21, 0.65)", INK);
  pen.ellipse(6, 20, 4, 4, "rgba(250, 204, 21, 0.65)", INK);
  pen.ellipse(20, 20, 4, 4, "rgba(56, 189, 248, 0.65)", INK);
  // Under-slung RPG-7 PG-7V copper warhead strapped to center frame
  pen.rect(8, 11, 11, 4, INK);
  pen.rect(9, 12, 6, 2, "#3f4f2e");
  pen.rect(15, 12, 4, 2, "#d97706");
  pen.px(12, 12, "#00f5d4"); // flight controller LED
  return c;
}

function buildAmmoCrateProjectileTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(44, 36);
  const pen = new PixelPen(ctx, 2);
  pen.rect(3, 3, 16, 12, INK);
  pen.rect(4, 4, 14, 10, "#4d6b3c");
  pen.rect(4, 4, 14, 2, "#657d47");
  pen.rect(4, 8, 14, 2, "#ffd60a");
  pen.rect(8, 7, 6, 4, "#0057b7");
  return c;
}

function buildMotoProjectileTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(76, 56);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(10, 20, 6, 6, "#18181b", INK);
  pen.ellipse(10, 20, 3, 3, "#94a3b8", null);
  pen.ellipse(28, 20, 6, 6, "#18181b", INK);
  pen.ellipse(28, 20, 3, 3, "#94a3b8", null);
  // BMW R1250 GS frame & red flannel tank
  pen.rect(12, 12, 14, 6, INK);
  pen.rect(13, 13, 12, 4, "#dc2626");
  pen.rect(15, 13, 4, 2, "#f8fafc");
  pen.rect(23, 8, 4, 6, "#334155");
  pen.rect(27, 9, 3, 3, "#fef08a"); // rally headlight
  return c;
}

/**
 * Pixel-Art NAFO Shiba Fella Companion (`shiba`)
 */
function buildNafoShibaTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(64, 68);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(16, 30, 10, 3, "rgba(10, 14, 8, 0.42)", null);

  // Pointed Shiba ears
  pen.rect(9, 4, 4, 5, INK);
  pen.rect(10, 5, 2, 3, "#f59e0b");
  pen.rect(19, 4, 4, 5, INK);
  pen.rect(20, 5, 2, 3, "#f59e0b");

  // Round golden Shiba head & cream cheeks
  pen.rect(8, 7, 16, 11, INK);
  pen.rect(9, 8, 14, 9, "#f59e0b");
  pen.rect(10, 12, 12, 5, "#fef3c7");
  // Cool pixel sunglasses + cheeky smirk + dark nose
  pen.rect(10, 10, 5, 2, "#0f172a");
  pen.rect(17, 10, 5, 2, "#0f172a");
  pen.px(11, 10, "#38bdf8");
  pen.px(18, 10, "#38bdf8");
  pen.rect(15, 13, 3, 2, "#18181b");

  // OFan / NAFO track-jacket & tactical vest with Ukrainian patch
  pen.rect(8, 18, 16, 9, INK);
  pen.rect(9, 19, 14, 7, "#1e3a8a");
  pen.rect(11, 20, 10, 5, "#3f4f2e");
  pen.rect(14, 21, 4, 1, "#0057b7");
  pen.rect(14, 22, 4, 1, "#ffd60a");

  // Paws holding a red brick ready to toss!
  pen.rect(22, 19, 6, 4, INK);
  pen.rect(23, 20, 4, 2, "#c44536");

  // Little Shiba legs
  pen.rect(10, 27, 4, 4, INK);
  pen.rect(11, 27, 2, 3, "#f59e0b");
  pen.rect(18, 27, 4, 4, INK);
  pen.rect(19, 27, 2, 3, "#f59e0b");
  return c;
}

/**
 * Pixel-Art Steppe Pine & Birch Tree Cluster (`tree`), Wildflower Meadow (`flowers`),
 * Golden-Domed Village Church (`church`), and Brick Farmstead Ruin (`ruin`)
 */
function buildTreePropTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(120, 148);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(30, 66, 22, 6, "rgba(10, 14, 8, 0.44)", null);

  // Sturdy trunk
  pen.rect(26, 46, 8, 20, INK);
  pen.rect(27, 47, 6, 18, "#5c3a21");
  pen.rect(28, 47, 2, 18, "#7c4d2b");

  // 3 layered canopy tiers with crisp dark outline & sunlit olive highlights
  const tiers: Array<[number, number, number, number]> = [
    [30, 42, 22, 11],
    [30, 29, 18, 10],
    [30, 17, 13, 9],
  ];
  for (const [cx, cy, rx, ry] of tiers) {
    pen.ellipse(cx, cy, rx, ry, "#2d4c1e", INK);
    pen.ellipse(cx - 2, cy - 2, rx - 3, ry - 2, "#3f6a28", null);
    pen.ellipse(cx - 4, cy - 3, Math.max(4, rx - 7), Math.max(3, ry - 4), "#5c8d38", null);
  }
  return c;
}

function buildFlowersPropTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 76);
  const pen = new PixelPen(ctx, 2);
  const tufts: Array<[number, number, string]> = [
    [14, 22, "#38bdf8"],
    [26, 16, "#ffd60a"],
    [35, 24, "#ef4444"],
    [20, 29, "#ffd60a"],
    [31, 19, "#38bdf8"],
  ];
  for (const [fx, fy, col] of tufts) {
    pen.ellipse(fx, fy + 2, 5, 3, "#2d4c1e", INK);
    pen.rect(fx - 1, fy - 1, 3, 3, col);
    pen.px(fx, fy, "#ffffff");
  }
  return c;
}

function buildChurchPropTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(148, 168);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(37, 76, 32, 7, "rgba(10, 14, 8, 0.48)", null);

  // Whitewashed plaster walls & cobalt-blue Ukrainian roof trim
  pen.rect(13, 38, 48, 38, INK);
  pen.rect(14, 39, 46, 36, "#f1f5f9");
  pen.rect(14, 39, 14, 36, "#ffffff");
  pen.rect(48, 39, 12, 36, "#cbd5e1");

  // Cobalt blue gabled roof
  pen.rect(11, 33, 52, 6, INK);
  pen.rect(12, 34, 50, 4, "#0057b7");
  pen.rect(13, 34, 48, 1, "#38bdf8");

  // Central drum tower
  pen.rect(25, 20, 24, 15, INK);
  pen.rect(26, 21, 22, 13, "#e2e8f0");
  pen.rect(27, 21, 8, 13, "#ffffff");

  // Iconic golden onion dome + cross
  pen.ellipse(37, 15, 12, 8, "#eab308", INK);
  pen.ellipse(35, 14, 8, 5, "#facc15", null);
  pen.ellipse(34, 13, 4, 3, "#fef08a", null);
  pen.rect(36, 2, 2, 7, "#ffd60a");
  pen.rect(34, 4, 6, 2, "#ffd60a");

  // Arched stained-glass windows & timber portal door
  pen.rect(18, 48, 6, 12, INK);
  pen.rect(19, 49, 4, 10, "#38bdf8");
  pen.rect(50, 48, 6, 12, INK);
  pen.rect(51, 49, 4, 10, "#38bdf8");
  pen.rect(32, 54, 10, 21, INK);
  pen.rect(33, 55, 8, 20, "#78350f");
  pen.rect(34, 56, 6, 2, "#b45309");
  return c;
}

function buildRuinPropTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(136, 136);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(34, 59, 28, 7, "rgba(10, 14, 8, 0.46)", null);

  // Shattered red-brick farmstead walls with stepped pixel roofline
  pen.rect(11, 26, 46, 33, INK);
  pen.rect(12, 27, 44, 31, "#9a3412");
  // Exposed brick courses
  for (let ry = 29; ry < 56; ry += 4) {
    for (let rx = 14 + (ry % 8 === 1 ? 2 : 0); rx < 52; rx += 6) {
      pen.rect(rx, ry, 4, 2, "#c2410c");
    }
  }
  // Charred timber rafters & blown-out corner
  pen.rect(38, 20, 16, 10, INK);
  pen.rect(39, 21, 14, 8, "#451a03");
  pen.rect(16, 18, 12, 9, INK);
  pen.rect(17, 19, 10, 7, "#7c2d12");

  // Hollow dark window frames
  pen.rect(17, 35, 9, 12, INK);
  pen.rect(18, 36, 7, 10, "#090d08");
  pen.rect(38, 36, 11, 14, INK);
  pen.rect(39, 37, 9, 12, "#090d08");
  return c;
}

export function installUpgradedGraphics(scene: Phaser.Scene) {
  const tex = scene.textures;
  // Scene restarts reuse Phaser's global TextureManager — never re-bake over already-upgraded textures!
  if (tex.exists("bukhanka_r_0")) return;

  const srcGround = getSourceImage(tex, "ground");
  registerCanvas(tex, "ground", buildGroundTexture(srcGround));

  const registerEnemy = (baseKey: EnemySpriteKey, withDamage: boolean) => {
    const p0 = buildEnemyDirectionalPair(baseKey, 0);
    const p1 = buildEnemyDirectionalPair(baseKey, 1);
    registerCanvas(tex, baseKey, baseKey === "boss" ? p0.l : p0.r);
    registerCanvas(tex, `${baseKey}_r_0`, p0.r);
    registerCanvas(tex, `${baseKey}_r_1`, p1.r);
    registerCanvas(tex, `${baseKey}_l_0`, p0.l);
    registerCanvas(tex, `${baseKey}_l_1`, p1.l);
    if (withDamage) {
      const d0 = buildEnemyDamagedDirectionalPair(baseKey, 0);
      const d1 = buildEnemyDamagedDirectionalPair(baseKey, 1);
      registerCanvas(tex, `${baseKey}_dmg_r_0`, d0.r);
      registerCanvas(tex, `${baseKey}_dmg_r_1`, d1.r);
      registerCanvas(tex, `${baseKey}_dmg_l_0`, d0.l);
      registerCanvas(tex, `${baseKey}_dmg_l_1`, d1.l);
    }
  };

  registerEnemy("conscript", false);
  registerEnemy("tiktok", false);
  registerEnemy("scooter", false);
  registerEnemy("cart", true);
  registerEnemy("bukhanka", true);
  registerEnemy("mtlb", true);
  registerEnemy("turtle", true);
  registerEnemy("riot", true);
  registerEnemy("ninja", false);
  registerEnemy("kamikaze", false);
  registerEnemy("bear", true);
  registerEnemy("general", true);
  registerEnemy("boss", true);
  registerEnemy("prigozhin", true);
  registerEnemy("mech", true);
  registerEnemy("volokov", true);
  registerEnemy("volokov_foot", false);

  // Conscript K9 Recon Hound (Caricature Big-Head Shepherd builder)
  const k9f0 = buildK9DirectionalPair(0);
  const k9f1 = buildK9DirectionalPair(1);
  registerCanvas(tex, "k9", k9f0.r);
  registerCanvas(tex, "k9_r_0", k9f0.r);
  registerCanvas(tex, "k9_r_1", k9f1.r);
  registerCanvas(tex, "k9_l_0", k9f0.l);
  registerCanvas(tex, "k9_l_1", k9f1.l);

  // Rich 16-bit multi-frame General Pavel hero sheet, articulated CZ Bren 2 & combat VFX
  installPavelHeroGraphics(tex);

  registerCanvas(tex, "shield", buildDirectionalShieldArcTexture());
  registerCanvas(tex, "dragon_teeth", buildDragonTeethProp());
  registerCanvas(tex, "washer", buildWasherDecoyTexture(false));
  registerCanvas(tex, "toilet", buildWasherDecoyTexture(true));
  registerCanvas(tex, "dogtag", buildDogtagTexture());
  registerCanvas(tex, "keg", buildPilsnerKegTexture());
  registerCanvas(tex, "bullet", buildBulletTracerTexture());
  registerCanvas(tex, "shuriken", buildShurikenTexture());
  registerCanvas(tex, "shell", buildArtilleryShellTexture());
  registerCanvas(tex, "rocket", buildMlrsRocketTexture());
  registerCanvas(tex, "drone", buildFpvDroneTexture());
  registerCanvas(tex, "ammocrate", buildAmmoCrateProjectileTexture());
  registerCanvas(tex, "moto", buildMotoProjectileTexture());
  registerCanvas(tex, "shiba", buildNafoShibaTexture());
  registerCanvas(tex, "tree", buildTreePropTexture());
  registerCanvas(tex, "flowers", buildFlowersPropTexture());
  registerCanvas(tex, "church", buildChurchPropTexture());
  registerCanvas(tex, "ruin", buildRuinPropTexture());
}
