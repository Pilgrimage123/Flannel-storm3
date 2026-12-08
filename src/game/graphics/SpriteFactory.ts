import type * as Phaser from "phaser";
import { SUPPORTED_LOCALES } from "../i18n";
import { FX_STAMPS } from "../i18n/gameplay";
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

function buildKnifeProjTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(44, 20);
  const pen = new PixelPen(ctx, 2);
  // Dark tactical grip & brass crossguard
  pen.rect(1, 3, 6, 4, INK);
  pen.rect(2, 4, 4, 2, "#334155");
  pen.rect(7, 2, 2, 6, INK);
  pen.rect(7, 3, 1, 4, "#f59e0b");
  // Serrated steel bowie blade + bright edge glint
  pen.rect(9, 3, 10, 4, INK);
  pen.rect(9, 4, 9, 2, "#cbd5e1");
  pen.rect(10, 3, 6, 1, "#f8fafc");
  pen.px(19, 4, "#f8fafc");
  pen.px(20, 5, "#e2e8f0");
  // Serration teeth along spine
  pen.px(10, 2, "#94a3b8");
  pen.px(12, 2, "#94a3b8");
  pen.px(14, 2, "#94a3b8");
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

/**
 * Animated Haunted Birch Maze Tree (`maze_tree` / `maze_tree_dmg`, 108x136)
 * Conjured by Baba Yaga to form a solid destructible labyrinth around Pavel!
 */
function buildLivingMazeTreeTexture(damaged: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(108, 136);
  const pen = new PixelPen(ctx, 2);
  // Ground root shadow & eerie emerald summoning sigil glow
  pen.ellipse(27, 62, 23, 6, "rgba(10, 14, 8, 0.62)", null);
  pen.ellipse(27, 61, 18, 4, "rgba(74, 222, 128, 0.36)", null);

  // Gnarled grasping roots & red-spotted Amanita toadstools at base
  pen.rect(10, 56, 9, 5, INK);
  pen.rect(11, 57, 7, 3, "#5c3a21");
  pen.rect(35, 56, 9, 5, INK);
  pen.rect(36, 57, 7, 3, "#5c3a21");
  pen.rect(20, 58, 14, 5, INK);
  pen.rect(21, 59, 12, 3, "#78350f");
  // Red Amanita toadstool cluster on left root
  pen.ellipse(13, 55, 4, 2, "#dc2626", INK);
  pen.px(12, 55, "#ffffff");
  pen.px(14, 55, "#ffffff");

  // Thick pale-barked Russian birch trunk with cylindrical shading & dark lenticel fissures
  pen.rect(16, 27, 22, 32, INK);
  pen.rect(17, 28, 20, 30, "#cbd5e1");
  pen.rect(17, 28, 7, 30, "#f8fafc");
  pen.rect(24, 28, 6, 30, "#e2e8f0");
  pen.rect(32, 28, 5, 30, "#64748b");
  // Birch charcoal bark stripes
  pen.rect(18, 32, 6, 2, "#1e293b");
  pen.rect(29, 34, 6, 2, "#1e293b");
  pen.rect(18, 50, 7, 2, "#1e293b");
  pen.rect(28, 53, 6, 2, "#1e293b");

  // Menacing gnarled grasping birch limbs with clawed twigs on both flanks
  pen.rect(6, 34, 11, 5, INK);
  pen.rect(7, 35, 9, 3, "#e2e8f0");
  pen.rect(4, 29, 5, 6, INK);
  pen.rect(5, 30, 3, 4, "#f8fafc");
  pen.rect(37, 33, 11, 5, INK);
  pen.rect(38, 34, 9, 3, "#94a3b8");
  pen.rect(45, 28, 5, 6, INK);
  pen.rect(46, 29, 3, 4, "#cbd5e1");

  // Glowing crimson "Z" witch-rune carved into the birch forehead above the eyes!
  pen.rect(25, 31, 5, 1, "#dc2626");
  pen.px(28, 32, "#ef4444");
  pen.px(27, 33, "#ef4444");
  pen.px(26, 34, "#ef4444");
  pen.rect(25, 35, 5, 1, "#dc2626");

  // Sinister carved witch-eyes & snarling hollow trunk mouth
  pen.rect(19, 38, 7, 5, INK);
  pen.rect(20, 39, 5, 3, "#052e16");
  pen.rect(22, 40, 2, 2, damaged ? "#facc15" : "#4ade80");
  pen.px(23, 40, "#ffffff");
  pen.rect(28, 38, 7, 5, INK);
  pen.rect(29, 39, 5, 3, "#052e16");
  pen.rect(30, 40, 2, 2, damaged ? "#facc15" : "#4ade80");
  pen.px(31, 40, "#ffffff");
  // Jagged bark mouth with wooden fangs
  pen.rect(20, 45, 14, 6, INK);
  pen.rect(21, 46, 12, 4, "#090d08");
  pen.rect(22, 46, 2, 2, "#f8fafc");
  pen.rect(26, 48, 2, 2, "#f8fafc");
  pen.rect(30, 46, 2, 2, "#f8fafc");

  // Haunted twilight evergreen/teal birch canopy with hanging golden catkins
  pen.ellipse(27, 21, 23, 14, "#052e16", INK);
  pen.ellipse(15, 24, 12, 9, "#14532d", INK);
  pen.ellipse(39, 24, 12, 9, "#14532d", INK);
  pen.ellipse(27, 16, 18, 10, "#15803d", INK);
  pen.ellipse(25, 13, 12, 6, "#22c55e", null);
  pen.ellipse(24, 11, 7, 3, "#4ade80", null);
  // Hanging golden birch catkins & glowing firefly motes
  pen.rect(10, 27, 2, 4, "#eab308");
  pen.rect(42, 27, 2, 4, "#eab308");
  pen.px(18, 14, "#86efac");
  pen.px(34, 16, "#4ade80");
  pen.px(27, 9, "#dcfce7");

  if (damaged) {
    // Lumberjack axe-chop gashes & glowing orange-emerald witch-sap splinters (<50% HP)
    pen.rect(17, 43, 19, 3, INK);
    pen.rect(18, 44, 17, 1, "#ff5400");
    pen.rect(22, 52, 12, 3, INK);
    pen.rect(23, 53, 10, 1, "#facc15");
    pen.ellipse(36, 21, 4, 4, "#ff5400", INK);
    pen.rect(35, 20, 3, 2, "#fef08a");
  }
  return c;
}

/**
 * Tall Haunted Russian Birch Tree Prop (`birch_tree`, 112x148)
 * Scenic pale-barked birch trees populating Mission 6's Haunted Birchwood Hollow.
 */
function buildBirchPropTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(112, 148);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(28, 68, 22, 6, "rgba(10, 14, 8, 0.52)", null);
  pen.ellipse(28, 67, 15, 3, "rgba(45, 212, 191, 0.18)", null);

  // Mossy root base & twin Amanita mushrooms
  pen.rect(19, 64, 18, 5, INK);
  pen.rect(20, 65, 16, 3, "#14532d");
  pen.ellipse(19, 65, 3, 2, "#dc2626", INK);
  pen.px(19, 65, "#ffffff");

  // Slender white-and-charcoal Russian birch trunk + graceful side boughs
  pen.rect(22, 30, 12, 36, INK);
  pen.rect(23, 31, 10, 34, "#e2e8f0");
  pen.rect(23, 31, 4, 34, "#ffffff");
  pen.rect(30, 31, 3, 34, "#94a3b8");
  // Side birch branches reaching into canopy
  pen.rect(14, 37, 9, 4, INK);
  pen.rect(15, 38, 7, 2, "#f1f5f9");
  pen.rect(33, 35, 9, 4, INK);
  pen.rect(34, 36, 7, 2, "#cbd5e1");
  // Iconic horizontal birch bark lenticels
  pen.rect(24, 36, 5, 2, "#1e293b");
  pen.rect(27, 43, 5, 2, "#1e293b");
  pen.rect(23, 50, 5, 2, "#1e293b");
  pen.rect(26, 58, 6, 2, "#1e293b");

  // Layered twilight sage/emerald birch foliage crown with drooping catkins
  pen.ellipse(28, 23, 22, 14, "#0f3d2e", INK);
  pen.ellipse(16, 26, 12, 9, "#115e59", INK);
  pen.ellipse(40, 26, 12, 9, "#115e59", INK);
  pen.ellipse(28, 17, 17, 10, "#15803d", INK);
  pen.ellipse(25, 13, 11, 6, "#22c55e", null);
  pen.ellipse(24, 11, 6, 3, "#4ade80", null);
  // Drooping golden-green birch catkins
  pen.rect(11, 31, 2, 4, "#84cc16");
  pen.rect(43, 31, 2, 4, "#84cc16");
  pen.px(19, 16, "#bbf7d0");
  pen.px(35, 15, "#86efac");
  return c;
}

/**
 * Cursed Emerald-Violet Pestle Hex Bolt (`hex_bolt`, 36x20)
 * Fired in fast rotating spreads by Stage 1 Baba Yaga.
 */
function buildHexBoltTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(36, 20);
  const pen = new PixelPen(ctx, 2);
  // Crackling violet-magenta hex comet tail
  pen.ellipse(4, 5, 4, 2, "#581c87", null);
  pen.ellipse(7, 5, 5, 3, "#7e22ce", null);
  pen.ellipse(10, 5, 5, 3, "#c084fc", null);
  // Glowing emerald rune-skull orb core
  pen.ellipse(13, 5, 4, 4, "#14532d", INK);
  pen.ellipse(14, 5, 3, 3, "#4ade80", null);
  pen.rect(14, 4, 2, 2, "#ffffff");
  return c;
}

/**
 * Ornate Imperial Bullet-Hell Orb (`imperial_orb`, 28x28) — Royal Fan & Absolute Autocracy shots
 */
function buildImperialOrbTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(28, 28);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(7, 7, 6, 6, "#eab308", INK);
  pen.ellipse(7, 7, 4, 4, "#fef08a", null);
  pen.rect(6, 5, 2, 2, "#ffffff");
  return c;
}

/**
 * Gilded Fabergé Cluster Bomb Egg (`faberge_egg`, 36x42)
 */
function buildFabergeEggTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(36, 42);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(9, 11, 7, 9, "#b91c1c", INK);
  pen.ellipse(8, 10, 5, 7, "#ef4444", null);
  // Gold filigree bands & sparkling gem studs
  pen.rect(3, 10, 12, 2, "#facc15");
  pen.rect(8, 3, 2, 16, "#facc15");
  pen.rect(8, 10, 2, 2, "#fef08a");
  pen.px(5, 7, "#38bdf8");
  pen.px(12, 7, "#38bdf8");
  pen.px(5, 14, "#fef08a");
  pen.px(12, 14, "#fef08a");
  // Mini golden imperial crown topper
  pen.rect(6, 1, 6, 2, "#eab308");
  return c;
}

/**
 * Glowing Sunflower Seed Counterplay Pickup (`sunflower_seed`, 36x36)
 * Charges General Pavel's Odporový štít (Resistance Shield) & grants bonus XP!
 */
function buildSunflowerSeedTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(36, 36);
  const pen = new PixelPen(ctx, 2);
  // Radiant golden-blue shield aura behind seed
  pen.ellipse(9, 9, 8, 8, "rgba(250, 204, 21, 0.34)", null);
  // Small glowing sunflower blossom + striped black-and-white seed hull
  pen.ellipse(9, 9, 6, 6, "#facc15", INK);
  pen.ellipse(9, 9, 4, 5, "#18181b", INK);
  pen.rect(8, 5, 1, 8, "#f8fafc");
  pen.rect(10, 6, 1, 6, "#cbd5e1");
  pen.px(9, 4, "#fef08a");
  pen.px(4, 9, "#38bdf8");
  pen.px(14, 9, "#38bdf8");
  return c;
}

/**
 * Destructible Potemkin Village Facade Barricade (`potemkin_barricade` / `potemkin_barricade_dmg`, 112x104)
 * Fake painted pastel Russian palace facade propped up by wooden timbers!
 */
function buildPotemkinBarricadeTexture(damaged: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(112, 104);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(28, 46, 24, 5, "rgba(10, 14, 8, 0.55)", null);

  // Wooden support struts peeking out behind the fake cardboard/plywood palace wall
  pen.rect(6, 32, 6, 14, INK);
  pen.rect(7, 33, 4, 12, "#92400e");
  pen.rect(44, 32, 6, 14, INK);
  pen.rect(45, 33, 4, 12, "#92400e");

  // Painted turquoise-and-white Winter Palace facade (Potemkin Village!)
  pen.rect(9, 15, 38, 31, INK);
  pen.rect(10, 16, 36, 29, "#0d9488");
  pen.rect(10, 16, 36, 5, "#f8fafc"); // cornice
  pen.rect(10, 40, 36, 5, "#cbd5e1"); // plinth
  // Classical white columns
  for (const cx of [13, 22, 31, 40]) {
    pen.rect(cx, 21, 3, 19, "#f8fafc");
    pen.rect(cx + 2, 21, 1, 19, "#94a3b8");
  }
  // Painted fake golden windows & pediment triangle
  pen.rect(17, 24, 4, 7, "#0f172a");
  pen.rect(18, 25, 2, 5, "#facc15");
  pen.rect(26, 24, 4, 7, "#0f172a");
  pen.rect(27, 25, 2, 5, "#facc15");
  pen.rect(35, 24, 4, 7, "#0f172a");
  pen.rect(36, 25, 2, 5, "#facc15");
  // Pediment roof + tiny fake gold spire
  pen.rect(14, 11, 28, 5, INK);
  pen.rect(15, 12, 26, 3, "#eab308");
  pen.rect(22, 8, 12, 4, "#facc15");
  pen.rect(27, 4, 2, 5, "#fef08a");

  if (damaged) {
    // Cracked plywood planks revealing hollow wooden frame & sparks
    pen.rect(15, 22, 24, 4, INK);
    pen.rect(16, 23, 22, 2, "#78350f");
    pen.rect(24, 30, 16, 5, INK);
    pen.rect(25, 31, 14, 3, "#ff5400");
    pen.px(29, 32, "#fef08a");
  }
  return c;
}

/**
 * Giant Mechanical Imperial Monument Obstacle (`mech_monument`, 104x136)
 * Dropped from the sky during Phase 3 "Absolutní samoděržaví"!
 */
function buildMechMonumentTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(104, 136);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(26, 61, 22, 6, "rgba(10, 14, 8, 0.62)", null);

  // Heavy cracked granite imperial pedestal with glowing crimson warning bands
  pen.rect(8, 44, 36, 17, INK);
  pen.rect(9, 45, 34, 15, "#475569");
  pen.rect(9, 45, 12, 15, "#64748b");
  pen.rect(10, 48, 32, 3, "#eab308");
  pen.rect(12, 53, 28, 4, "#1e293b");
  pen.rect(15, 54, 22, 2, "#ef4444"); // glowing danger strip

  // Towering mechanical bronze imperial obelisk / robotic statue bust
  pen.rect(14, 15, 24, 30, INK);
  pen.rect(15, 16, 22, 28, "#78350f");
  pen.rect(15, 16, 8, 28, "#b45309");
  pen.rect(29, 16, 8, 28, "#451a03");
  // Gilded double-eagle breastplate & glowing red mechanical eyes
  pen.rect(19, 24, 14, 11, "#eab308");
  pen.rect(21, 26, 10, 7, "#92400e");
  pen.rect(20, 19, 4, 3, "#ef4444");
  pen.rect(28, 19, 4, 3, "#ef4444");
  pen.px(21, 20, "#fef08a");
  pen.px(29, 20, "#fef08a");
  // Imperial crown finial atop the monument
  pen.rect(18, 7, 16, 9, INK);
  pen.rect(19, 8, 14, 7, "#facc15");
  pen.rect(24, 3, 4, 6, "#fef08a");
  return c;
}

/**
 * Shattered Neoclassical Russian City Ruin Prop (`city_ruin`, 148x148)
 */
function buildCityRuinPropTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(148, 148);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(37, 65, 31, 7, "rgba(10, 14, 8, 0.52)", null);

  // Shattered neoclassical ochre-and-brick Russian palace wall with broken columns
  pen.rect(9, 22, 56, 42, INK);
  pen.rect(10, 23, 54, 40, "#a16207");
  pen.rect(10, 23, 22, 40, "#ca8a04");
  pen.rect(10, 56, 54, 7, "#475569"); // stone foundation
  // Crumbled corner cutout exposing charred red brick
  pen.rect(42, 18, 22, 14, "#0f172a");
  pen.rect(44, 24, 18, 12, "#9a3412");
  pen.rect(46, 26, 5, 3, "#c2410c");
  pen.rect(54, 29, 5, 3, "#c2410c");
  // Broken white classical portico columns
  for (const cx of [14, 26, 38]) {
    pen.rect(cx, 25, 5, 31, "#e2e8f0");
    pen.rect(cx + 3, 25, 2, 31, "#94a3b8");
  }
  // Blown-out dark arched windows & fallen stone rubble at base
  pen.rect(19, 34, 6, 13, INK);
  pen.rect(20, 35, 4, 11, "#090d08");
  pen.rect(31, 34, 6, 13, INK);
  pen.rect(32, 35, 4, 11, "#090d08");
  pen.rect(46, 38, 12, 16, INK);
  pen.rect(47, 39, 10, 14, "#090d08");
  // Rubble chunks
  pen.ellipse(16, 64, 6, 3, "#64748b", INK);
  pen.ellipse(54, 64, 7, 3, "#475569", INK);
  pen.ellipse(36, 65, 5, 2, "#94a3b8", INK);
  return c;
}

/**
 * Allied Ukrainian Cyber-Tractor (`cyber_tractor`, 144x108)
 * Drives along the arena edge every 25-30s and fires a tow-cable hook to slow Catherine!
 */
function buildCyberTractorTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(144, 108);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(36, 48, 30, 6, "rgba(10, 14, 8, 0.5)", null);

  // Oversized glowing cyan-rimmed heavy cyber tires
  pen.ellipse(21, 38, 12, 12, "#0f172a", INK);
  pen.ellipse(21, 38, 7, 7, "#facc15", INK);
  pen.ellipse(21, 38, 3, 3, "#00f5d4", null);
  pen.ellipse(52, 42, 8, 8, "#0f172a", INK);
  pen.ellipse(52, 42, 4, 4, "#facc15", INK);
  pen.ellipse(52, 42, 2, 2, "#00f5d4", null);

  // Armored Ukrainian blue-and-yellow cyber chassis + neon cyan trim
  pen.rect(14, 21, 44, 15, INK);
  pen.rect(15, 22, 42, 6, "#0284c7");
  pen.rect(15, 22, 42, 2, "#38bdf8");
  pen.rect(15, 28, 42, 4, "#facc15");
  pen.rect(15, 32, 42, 3, "#1e293b");
  pen.rect(17, 33, 36, 1, "#00f5d4");

  // Armored cyber cab with glowing blue-cyan visor & gold roof bar
  pen.rect(14, 7, 22, 15, INK);
  pen.rect(15, 8, 20, 13, "#0369a1");
  pen.rect(17, 10, 16, 8, "#00f5d4");
  pen.rect(18, 11, 6, 3, "#e0f2fe");
  pen.rect(12, 5, 26, 4, INK);
  pen.rect(13, 6, 24, 2, "#facc15");

  // Rear electromagnetic tow-winch launcher + bright LED headlights
  pen.rect(5, 24, 10, 11, INK);
  pen.rect(6, 25, 8, 9, "#334155");
  pen.rect(4, 27, 4, 5, "#00f5d4");
  pen.rect(56, 24, 4, 4, "#fef08a");
  pen.rect(40, 10, 4, 12, "#475569");
  pen.rect(40, 8, 4, 3, "#00f5d4");
  return c;
}

/**
 * Abandoned Suburban Concrete Panelák Apartment Block (`panelak`, 160x156)
 */
function buildPanelakPropTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(160, 156);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(40, 71, 34, 7, "rgba(10, 14, 8, 0.55)", null);

  // Grimy grey prefabricated Soviet concrete slab facade
  pen.rect(8, 12, 64, 58, INK);
  pen.rect(9, 13, 62, 56, "#64748b");
  pen.rect(9, 13, 24, 56, "#94a3b8");
  pen.rect(9, 13, 62, 5, "#475569"); // roof parapet
  // Panel joint seams
  for (let y = 26; y <= 62; y += 12) {
    pen.rect(9, y, 62, 1, "#334155");
  }
  for (let x = 24; x <= 56; x += 16) {
    pen.rect(x, 18, 1, 51, "#475569");
  }
  // Empty dark & broken apartment windows + rusty balconies
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const wx = 12 + col * 15;
      const wy = 19 + row * 12;
      pen.rect(wx, wy, 9, 8, INK);
      pen.rect(wx + 1, wy + 1, 7, 6, row === 1 && col === 2 ? "#1e293b" : "#090d08");
      if ((row + col) % 3 === 0) {
        // Broken glass shard glint
        pen.px(wx + 2, wy + 2, "#38bdf8");
        pen.px(wx + 6, wy + 5, "#94a3b8");
      }
      if (row === 2 && (col === 1 || col === 3)) {
        pen.rect(wx - 1, wy + 6, 11, 3, "#475569");
      }
    }
  }
  // Roof rusted TV antenna & abandoned doorway
  pen.rect(52, 4, 2, 9, "#334155");
  pen.rect(48, 6, 10, 1, "#94a3b8");
  pen.rect(34, 56, 12, 13, INK);
  pen.rect(35, 57, 10, 11, "#1e293b");
  return c;
}

/**
 * Decorative Suburban Traffic Light (`traffic_light`, 68x124) — Kadyrov's Arch-Nemesis!
 */
function buildTrafficLightPropTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(68, 124);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(17, 56, 12, 4, "rgba(10, 14, 8, 0.5)", null);
  // Concrete base & tall steel mast
  pen.rect(12, 50, 10, 6, INK);
  pen.rect(13, 51, 8, 4, "#94a3b8");
  pen.rect(15, 16, 4, 35, INK);
  pen.rect(16, 17, 2, 33, "#cbd5e1");
  // Traffic light housing box with glowing Red, Yellow, Green lamps!
  pen.rect(11, 6, 12, 26, INK);
  pen.rect(12, 7, 10, 24, "#1e293b");
  pen.ellipse(17, 11, 3, 3, "#ef4444", INK);
  pen.px(16, 10, "#fca5a5");
  pen.ellipse(17, 19, 3, 3, "#facc15", INK);
  pen.px(16, 18, "#fef08a");
  pen.ellipse(17, 27, 3, 3, "#22c55e", INK);
  pen.px(16, 26, "#bbf7d0");
  // Visor hoods
  pen.rect(12, 8, 10, 1, "#09090b");
  pen.rect(12, 16, 10, 1, "#09090b");
  pen.rect(12, 24, 10, 1, "#09090b");
  return c;
}

/**
 * Harmless Suburban Street Sign & Broken Street Lamp (`street_sign`, 76x112)
 */
function buildStreetSignPropTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(76, 112);
  const pen = new PixelPen(ctx, 2);
  pen.ellipse(19, 50, 12, 4, "rgba(10, 14, 8, 0.45)", null);
  // Bent steel post
  pen.rect(17, 20, 4, 30, INK);
  pen.rect(18, 21, 2, 28, "#cbd5e1");
  // Harmless blue-and-white pedestrian crossing sign
  pen.rect(10, 7, 18, 16, INK);
  pen.rect(11, 8, 16, 14, "#1d4ed8");
  pen.rect(12, 9, 14, 12, "#f8fafc");
  pen.rect(13, 10, 12, 10, "#2563eb");
  // Tiny pedestrian stick-figure triangle
  pen.rect(17, 12, 4, 6, "#ffffff");
  pen.rect(15, 17, 8, 2, "#ffffff");
  // Small red warning sign bolted underneath
  pen.rect(13, 25, 12, 8, INK);
  pen.rect(14, 26, 10, 6, "#dc2626");
  pen.rect(16, 28, 6, 2, "#ffffff");
  return c;
}

/**
 * Phase 3 Zlatá Panika Luxury Bribe Projectiles: Rolex Watch, Golden Pistol, iPhone Pro Max
 */
function buildLuxuryBribeTexture(kind: "rolex" | "gold_pistol" | "iphone"): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 32);
  const pen = new PixelPen(ctx, 2);
  if (kind === "rolex") {
    pen.rect(6, 2, 4, 12, "#eab308");
    pen.ellipse(8, 8, 5, 5, "#facc15", INK);
    pen.ellipse(8, 8, 3, 3, "#15803d", null); // iconic emerald Rolex dial
    pen.rect(8, 6, 1, 3, "#fef08a");
    pen.rect(8, 8, 2, 1, "#ffffff");
  } else if (kind === "gold_pistol") {
    pen.rect(2, 5, 12, 4, INK);
    pen.rect(3, 6, 10, 2, "#facc15");
    pen.rect(4, 6, 6, 1, "#fef9c3");
    pen.rect(3, 8, 4, 6, INK);
    pen.rect(4, 9, 2, 4, "#b45309");
    pen.px(13, 6, "#fef08a");
  } else {
    // Titanium-gold iPhone Pro Max with glowing screen & 3 camera lenses
    pen.rect(4, 2, 8, 12, INK);
    pen.rect(5, 3, 6, 10, "#facc15");
    pen.rect(6, 4, 4, 8, "#38bdf8");
    pen.px(6, 4, "#0f172a");
    pen.px(8, 4, "#0f172a");
    pen.px(7, 5, "#0f172a");
    pen.rect(6, 7, 4, 4, "#e0f2fe");
  }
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
  registerEnemy("sapling", false);
  registerEnemy("babayaga", true);
  registerEnemy("babayaga_hut", true);
  registerEnemy("cossack", false);
  registerEnemy("matryoshka", false);
  registerEnemy("matryoshka_mini", false);
  registerEnemy("catherine", true);
  registerEnemy("kadyrov", true);
  registerEnemy("kadyrov_cybertruck", true);
  registerEnemy("balloon_tank", true);
  registerEnemy("balloon_tank_surrender", false);
  registerEnemy("bodyguard", true);
  registerEnemy("historian_vlad", true);
  registerEnemy("vladimir", true);
  registerEnemy("vladimir_bear", true);
  registerEnemy("vladimir_bunker", true);
  registerEnemy("kunoichi", false);
  registerEnemy("seagal", true);
  registerEnemy("seagal_standing", true);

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
  registerCanvas(tex, "hex_bolt", buildHexBoltTexture());
  registerCanvas(tex, "imperial_orb", buildImperialOrbTexture());
  registerCanvas(tex, "faberge_egg", buildFabergeEggTexture());
  registerCanvas(tex, "sunflower_seed", buildSunflowerSeedTexture());
  registerCanvas(tex, "potemkin_barricade", buildPotemkinBarricadeTexture(false));
  registerCanvas(tex, "potemkin_barricade_dmg", buildPotemkinBarricadeTexture(true));
  registerCanvas(tex, "mech_monument", buildMechMonumentTexture());
  registerCanvas(tex, "city_ruin", buildCityRuinPropTexture());
  registerCanvas(tex, "panelak", buildPanelakPropTexture());
  registerCanvas(tex, "traffic_light", buildTrafficLightPropTexture());
  registerCanvas(tex, "street_sign", buildStreetSignPropTexture());
  registerCanvas(tex, "luxury_rolex", buildLuxuryBribeTexture("rolex"));
  registerCanvas(tex, "luxury_pistol", buildLuxuryBribeTexture("gold_pistol"));
  registerCanvas(tex, "luxury_iphone", buildLuxuryBribeTexture("iphone"));
  registerCanvas(tex, "cyber_tractor", buildCyberTractorTexture());
  registerCanvas(tex, "shell", buildArtilleryShellTexture());
  registerCanvas(tex, "rocket", buildMlrsRocketTexture());
  registerCanvas(tex, "drone", buildFpvDroneTexture());
  registerCanvas(tex, "knife_proj", buildKnifeProjTexture());
  registerCanvas(tex, "ammocrate", buildAmmoCrateProjectileTexture());
  registerCanvas(tex, "moto", buildMotoProjectileTexture());
  registerCanvas(tex, "shiba", buildNafoShibaTexture());
  registerCanvas(tex, "tree", buildTreePropTexture());
  registerCanvas(tex, "birch_tree", buildBirchPropTexture());
  registerCanvas(tex, "maze_tree", buildLivingMazeTreeTexture(false));
  registerCanvas(tex, "maze_tree_dmg", buildLivingMazeTreeTexture(true));
  registerCanvas(tex, "flowers", buildFlowersPropTexture());
  registerCanvas(tex, "church", buildChurchPropTexture());
  registerCanvas(tex, "ruin", buildRuinPropTexture());
  registerCanvas(tex, "fake_bubble", buildFakeBubbleTexture(FX_STAMPS.fake.en));
  for (const loc of SUPPORTED_LOCALES) {
    registerCanvas(tex, `fake_bubble_${loc}`, buildFakeBubbleTexture(FX_STAMPS.fake[loc]));
  }
  registerCanvas(tex, "golden_chest", buildGoldenChestTexture(false));
  registerCanvas(tex, "golden_chest_open", buildGoldenChestTexture(true));
  registerCanvas(tex, "ghost_jet", buildGhostJetTexture());
  registerCanvas(tex, "ghost_trident", buildGhostTridentTexture());
  registerCanvas(tex, "flannel_shirt", buildFlannelShirtTexture());
  registerCanvas(tex, "pickle_jar", buildPickleJarTexture());
  registerCanvas(tex, "tractor_keys", buildTractorKeysTexture());
  registerCanvas(tex, "elysee_hotline", buildElyseeHotlineTexture());
  registerCanvas(tex, "piggy_bank", buildPiggyBankTexture());
  registerCanvas(tex, "bonk_squad", buildBonkSquadTexture());
  registerCanvas(tex, "klid_megaphone", buildKlidMegaphoneTexture());
}

/**
 * Translucent Spectral Blue-and-Gold MiG-29 Fighter Jet ("Ghost of Kyiv", 160x132, nose pointing +X)
 */
function buildGhostJetTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(160, 132);
  const pen = new PixelPen(ctx, 2);
  const cy = 33;

  // Ethereal outer blue-gold spectral glow halo
  pen.ellipse(42, cy, 34, 24, "rgba(56, 189, 248, 0.14)", null);
  pen.ellipse(48, cy, 24, 15, "rgba(255, 214, 10, 0.12)", null);

  // Twin supersonic afterburner plumes (left/rear side at x < 16)
  for (const ey of [cy - 5, cy + 5]) {
    pen.rect(1, ey - 2, 13, 4, "rgba(56, 189, 248, 0.45)");
    pen.rect(4, ey - 1, 11, 2, "#38bdf8");
    pen.rect(8, ey - 2, 8, 4, "rgba(255, 214, 10, 0.72)");
    pen.rect(11, ey - 1, 6, 2, "#ffffff");
  }

  // Swept delta main wings (MiG-29 Fulcrum planform)
  for (let i = 0; i < 24; i++) {
    const span = Math.round((i / 23) * 26);
    const x = 52 - i;
    // Outer spectral cyan-blue wing outline + interior
    pen.rect(x, cy - 5 - span, 2, span + 1, "rgba(14, 165, 233, 0.92)");
    pen.rect(x, cy + 5, 2, span + 1, "rgba(14, 165, 233, 0.92)");
    if (span > 2) {
      // Glowing bright sky-blue upper wing surface
      pen.rect(x, cy - 4 - span + 2, 2, span - 2, "rgba(56, 189, 248, 0.86)");
      pen.rect(x, cy + 5, 2, span - 2, "rgba(56, 189, 248, 0.86)");
    }
    // Luminous Ukrainian golden leading edge trim
    pen.rect(x, cy - 5 - span, 2, 2, "#ffd60a");
    pen.rect(x, cy + 4 + span, 2, 2, "#ffd60a");
  }

  // Wingtip Mach vapor needles
  pen.rect(18, cy - 30, 12, 1, "rgba(224, 242, 254, 0.85)");
  pen.rect(18, cy + 30, 12, 1, "rgba(224, 242, 254, 0.85)");

  // Ukrainian blue-and-gold spectral wing roundels
  for (const ry of [cy - 17, cy + 17]) {
    pen.ellipse(36, ry, 4, 4, "#0057b7", "#e0f2fe");
    pen.ellipse(36, ry, 2, 2, "#ffd60a", null);
  }

  // Swept horizontal tailplanes (rear stabilizers)
  for (let i = 0; i < 11; i++) {
    const tSpan = Math.round((i / 10) * 11);
    const x = 26 - i;
    pen.rect(x, cy - 6 - tSpan, 2, tSpan + 1, "rgba(2, 132, 199, 0.95)");
    pen.rect(x, cy + 6, 2, tSpan + 1, "rgba(2, 132, 199, 0.95)");
    pen.px(x, cy - 6 - tSpan, "#ffd60a");
    pen.px(x, cy + 6 + tSpan, "#ffd60a");
  }

  // Twin engine nacelles & LERX central fuselage spine
  pen.rect(16, cy - 8, 34, 16, "#0369a1");
  pen.rect(17, cy - 7, 32, 14, "#0284c7");
  pen.rect(18, cy - 6, 28, 4, "#38bdf8");
  pen.rect(18, cy + 2, 28, 4, "#38bdf8");
  // Twin dark-cyan exhaust nozzles
  pen.rect(15, cy - 7, 3, 4, "#0f172a");
  pen.rect(15, cy + 3, 3, 4, "#0f172a");
  pen.rect(16, cy - 6, 2, 2, "#ffd60a");
  pen.rect(16, cy + 4, 2, 2, "#ffd60a");

  // Twin vertical tail fins with glowing golden trident stripe
  pen.rect(18, cy - 9, 11, 2, "#e0f2fe");
  pen.rect(19, cy - 9, 6, 1, "#ffd60a");
  pen.rect(18, cy + 7, 11, 2, "#e0f2fe");
  pen.rect(19, cy + 8, 6, 1, "#ffd60a");

  // Forward fuselage & sleek supersonic nose cone (+X)
  for (let i = 0; i < 24; i++) {
    const halfH = Math.max(1, Math.round(6 * (1 - i / 25)));
    const x = 48 + i;
    pen.rect(x, cy - halfH, 1, halfH * 2, i < 16 ? "#38bdf8" : "#e0f2fe");
    if (halfH >= 2) {
      pen.px(x, cy - halfH, "#7dd3fc");
      pen.px(x, cy + halfH - 1, "#0284c7");
    }
  }
  // Golden nose stripe & supersonic pitot needle
  pen.rect(64, cy - 2, 3, 4, "#ffd60a");
  pen.rect(72, cy, 6, 1, "#ffffff");

  // Glowing golden-cyan bubble cockpit canopy (pilot unseen!)
  pen.ellipse(53, cy, 7, 3, "#0c4a6e", "#e0f2fe");
  pen.ellipse(54, cy, 5, 2, "#ffd60a", null);
  pen.rect(52, cy - 1, 5, 1, "#ffffff");

  // Dorsal spine specular highlight
  pen.rect(24, cy - 1, 22, 2, "#bae6fd");
  pen.rect(30, cy, 12, 1, "#ffffff");

  return c;
}

/**
 * Glowing Winged Ukrainian Trident ("Ghost of Kyiv" Rare Floor Pickup, 64x64)
 */
function buildGhostTridentTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(64, 64);
  const pen = new PixelPen(ctx, 2);

  // Soft pulsing spectral ground halo
  pen.ellipse(16, 17, 14, 12, "rgba(56, 189, 248, 0.22)", null);
  pen.ellipse(16, 17, 10, 9, "rgba(255, 214, 10, 0.18)", null);

  // Swept spectral blue-cyan wings flanking the Trident
  // Left wing
  pen.rect(2, 10, 8, 2, INK);
  pen.rect(3, 12, 7, 2, INK);
  pen.rect(5, 14, 6, 2, INK);
  pen.rect(7, 16, 5, 2, INK);
  pen.rect(3, 11, 7, 1, "#7dd3fc");
  pen.rect(4, 13, 6, 1, "#38bdf8");
  pen.rect(6, 15, 5, 1, "#0284c7");
  pen.rect(8, 17, 4, 1, "#0057b7");
  // Right wing
  pen.rect(22, 10, 8, 2, INK);
  pen.rect(22, 12, 7, 2, INK);
  pen.rect(21, 14, 6, 2, INK);
  pen.rect(20, 16, 5, 2, INK);
  pen.rect(22, 11, 7, 1, "#7dd3fc");
  pen.rect(22, 13, 6, 1, "#38bdf8");
  pen.rect(21, 15, 5, 1, "#0284c7");
  pen.rect(20, 17, 4, 1, "#0057b7");

  // Central Ukrainian Tryzub (Trident) outline in crisp dark ink
  pen.rect(10, 6, 3, 16, INK); // left prong
  pen.rect(19, 6, 3, 16, INK); // right prong
  pen.rect(14, 4, 4, 23, INK); // center spear
  pen.rect(10, 19, 12, 4, INK); // lower crossbar
  pen.rect(12, 13, 8, 3, INK); // inner loop bar

  // Gleaming 24k Gold Tryzub fill + bright specular glints
  pen.rect(11, 7, 1, 14, "#ffd60a");
  pen.rect(20, 7, 1, 14, "#ffd60a");
  pen.rect(15, 5, 2, 21, "#facc15");
  pen.rect(11, 20, 10, 2, "#eab308");
  pen.rect(13, 14, 6, 1, "#ffd60a");
  // White-gold crest highlights
  pen.px(15, 5, "#ffffff");
  pen.px(16, 6, "#fef08a");
  pen.px(11, 7, "#fef08a");
  pen.px(20, 7, "#fef08a");
  pen.rect(15, 11, 2, 3, "#fef08a");
  pen.px(15, 25, "#38bdf8");
  pen.px(16, 25, "#38bdf8");

  return c;
}

/**
 * Freshly Pressed Flannel Shirt Pickup (`flannel_shirt`, 44x44)
 */
function buildFlannelShirtTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(44, 44);
  const pen = new PixelPen(ctx, 2);

  // Soft gold-cyan ground aura
  pen.ellipse(11, 13, 9, 7, "rgba(0, 245, 212, 0.20)", null);

  // Folded shirt ink silhouette
  pen.rect(3, 5, 16, 13, INK);
  pen.rect(5, 3, 12, 3, INK);
  // Crimson flannel base
  pen.rect(4, 6, 14, 11, "#dc2626");
  // Black plaid grid
  pen.rect(4, 9, 14, 2, "#18181b");
  pen.rect(4, 13, 14, 2, "#18181b");
  pen.rect(7, 6, 2, 11, "#18181b");
  pen.rect(13, 6, 2, 11, "#18181b");
  // Brighter red intersections & warm highlight
  pen.rect(9, 7, 4, 2, "#ef4444");
  pen.rect(9, 11, 4, 2, "#ef4444");
  // Folded collar + buttons
  pen.rect(6, 4, 4, 3, "#f87171");
  pen.rect(12, 4, 4, 3, "#f87171");
  pen.rect(9, 5, 4, 2, "#f8fafc");
  pen.px(10, 8, "#fde047");
  pen.px(10, 12, "#fde047");
  // Gold star glint
  pen.px(17, 4, "#ffd60a");
  pen.px(16, 4, "#fef08a");
  pen.px(18, 4, "#fef08a");
  pen.px(17, 3, "#fef08a");
  pen.px(17, 5, "#fef08a");

  return c;
}

/**
 * Kyiv Grandma's Pickle Jar Pickup (`pickle_jar`, 40x44)
 */
function buildPickleJarTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(40, 44);
  const pen = new PixelPen(ctx, 2);

  // Teal-gold glow halo
  pen.ellipse(10, 14, 8, 6, "rgba(45, 212, 191, 0.22)", null);

  // Jar outline
  pen.rect(4, 7, 12, 13, INK);
  pen.rect(5, 4, 10, 4, INK);
  // Glass & brine fill
  pen.rect(5, 8, 10, 11, "#0d9488");
  pen.rect(6, 9, 8, 9, "#2dd4bf");
  // Pickled tomatoes & dill inside
  pen.rect(6, 13, 4, 4, "#dc2626");
  pen.rect(10, 11, 4, 4, "#ef4444");
  pen.px(7, 14, "#fca5a5");
  pen.px(11, 12, "#fca5a5");
  pen.rect(7, 10, 2, 3, "#15803d");
  pen.rect(11, 15, 2, 2, "#16a34a");
  // Gingham cloth lid + twine
  pen.rect(6, 5, 8, 2, "#fef3c7");
  pen.px(7, 5, "#dc2626");
  pen.px(9, 5, "#dc2626");
  pen.px(11, 5, "#dc2626");
  pen.px(13, 5, "#dc2626");
  pen.rect(6, 7, 8, 1, "#eab308");
  // Glass specular highlight
  pen.rect(6, 9, 1, 7, "#ecfeff");

  return c;
}

/**
 * Allied Tractor Keys Pickup (`tractor_keys`, 44x44)
 */
function buildTractorKeysTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(44, 44);
  const pen = new PixelPen(ctx, 2);

  // Blue-and-yellow aura
  pen.ellipse(11, 14, 9, 6, "rgba(56, 189, 248, 0.22)", null);

  // Steel key ring
  pen.rect(7, 3, 8, 6, INK);
  pen.rect(8, 4, 6, 4, "#cbd5e1");
  pen.rect(9, 5, 4, 2, "#0f172a");

  // Ukrainian blue-and-yellow key fob
  pen.rect(4, 8, 9, 10, INK);
  pen.rect(5, 9, 7, 4, "#0284c7");
  pen.rect(5, 13, 7, 4, "#facc15");
  pen.px(6, 10, "#7dd3fc");
  pen.px(6, 14, "#fef08a");

  // Brass tractor ignition key + teeth
  pen.rect(13, 8, 5, 11, INK);
  pen.rect(14, 9, 3, 9, "#f59e0b");
  pen.rect(14, 9, 2, 7, "#fde047");
  pen.rect(17, 13, 2, 2, INK);
  pen.px(17, 13, "#fde047");
  pen.rect(17, 16, 2, 2, INK);
  pen.px(17, 16, "#fde047");

  return c;
}

/**
 * Élysée Hotline Pickup (`elysee_hotline`, 44x44)
 * Golden-and-tricolor rotary phone handset.
 */
function buildElyseeHotlineTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(44, 44);
  const pen = new PixelPen(ctx, 2);

  pen.ellipse(11, 14, 9, 6, "rgba(56, 189, 248, 0.24)", null);
  // Tricolor ribbon base
  pen.rect(5, 14, 4, 5, "#2563eb");
  pen.rect(9, 14, 4, 5, "#f8fafc");
  pen.rect(13, 14, 4, 5, "#dc2626");
  // Golden rotary phone body + dial
  pen.rect(5, 9, 12, 6, INK);
  pen.rect(6, 10, 10, 4, "#f59e0b");
  pen.rect(9, 10, 4, 4, "#fef3c7");
  // Classic golden handset on top
  pen.rect(3, 4, 16, 4, INK);
  pen.rect(4, 5, 14, 2, "#facc15");
  pen.rect(3, 6, 4, 3, INK);
  pen.rect(15, 6, 4, 3, INK);
  pen.rect(4, 6, 2, 2, "#fde047");
  pen.rect(16, 6, 2, 2, "#fde047");

  return c;
}

/**
 * Golden Crowdfund Piggy Bank Jackpot Pickup (`piggy_bank`, 48x48)
 */
function buildPiggyBankTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(48, 48);
  const pen = new PixelPen(ctx, 2);

  pen.ellipse(12, 16, 10, 7, "rgba(250, 204, 21, 0.25)", null);
  // Piggy legs + body
  pen.rect(6, 17, 3, 4, INK);
  pen.rect(14, 17, 3, 4, INK);
  pen.rect(4, 9, 16, 10, INK);
  pen.rect(5, 10, 14, 8, "#eab308");
  pen.rect(6, 11, 11, 5, "#facc15");
  pen.rect(7, 11, 7, 2, "#fef08a");
  // Snout + curly tail
  pen.rect(19, 12, 3, 4, INK);
  pen.rect(20, 13, 1, 2, "#fde047");
  pen.rect(2, 11, 2, 2, "#facc15");
  // Blue NATO helmet on top
  pen.rect(7, 5, 9, 5, INK);
  pen.rect(8, 6, 7, 3, "#0284c7");
  pen.rect(9, 6, 4, 1, "#38bdf8");
  // Coin slot + floating coin glints
  pen.rect(11, 10, 4, 1, INK);
  pen.px(17, 5, "#ffd60a");
  pen.px(5, 6, "#fef08a");
  pen.px(16, 13, INK);

  return c;
}

/**
 * NAFO Bonk-Squad Jackpot Pickup (`bonk_squad`, 48x48)
 */
function buildBonkSquadTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(48, 48);
  const pen = new PixelPen(ctx, 2);

  pen.ellipse(12, 16, 10, 7, "rgba(251, 146, 60, 0.24)", null);
  // Shiba ears + head
  pen.rect(5, 5, 4, 4, INK);
  pen.rect(13, 5, 4, 4, INK);
  pen.rect(5, 8, 12, 11, INK);
  pen.rect(6, 6, 2, 3, "#f59e0b");
  pen.rect(14, 6, 2, 3, "#f59e0b");
  pen.rect(6, 9, 10, 9, "#f59e0b");
  pen.rect(7, 13, 8, 5, "#fef3c7");
  // Aviator shades
  pen.rect(7, 10, 4, 3, INK);
  pen.rect(12, 10, 4, 3, INK);
  pen.px(8, 11, "#38bdf8");
  pen.px(13, 11, "#38bdf8");
  pen.px(11, 15, INK);
  // Oversized wooden BONK mallet on right
  pen.rect(17, 5, 5, 6, INK);
  pen.rect(18, 6, 3, 4, "#b45309");
  pen.rect(18, 6, 2, 2, "#f59e0b");
  pen.rect(19, 11, 2, 9, INK);
  pen.rect(19, 11, 1, 8, "#fde68a");

  return c;
}

/**
 * Presidential "KLID A ŘÁD!" Megaphone Jackpot Pickup (`klid_megaphone`, 48x48)
 */
function buildKlidMegaphoneTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(48, 48);
  const pen = new PixelPen(ctx, 2);

  pen.ellipse(12, 15, 10, 7, "rgba(56, 189, 248, 0.24)", null);
  // Handle
  pen.rect(6, 14, 4, 6, INK);
  pen.rect(7, 15, 2, 4, "#334155");
  // Megaphone cone (chrome + gold rim)
  pen.rect(4, 9, 6, 6, INK);
  pen.rect(9, 7, 6, 10, INK);
  pen.rect(14, 5, 5, 14, INK);
  pen.rect(5, 10, 4, 4, "#94a3b8");
  pen.rect(10, 8, 4, 8, "#e2e8f0");
  pen.rect(15, 6, 3, 12, "#facc15");
  pen.rect(15, 7, 1, 10, "#fef08a");
  // Pavel white mustache-beard stencil on cone
  pen.rect(11, 11, 3, 2, "#ffffff");
  pen.px(12, 13, "#cbd5e1");
  // Cyan-gold sonic crest sparks
  pen.px(20, 8, "#38bdf8");
  pen.px(21, 12, "#ffd60a");
  pen.px(20, 16, "#38bdf8");

  return c;
}

const ghostPreviewCache: Partial<Record<"ghost_jet" | "ghost_trident", string>> = {};

export function buildGhostPreviewDataUrl(key: "ghost_jet" | "ghost_trident"): string {
  if (typeof document === "undefined") return "";
  if (ghostPreviewCache[key]) return ghostPreviewCache[key]!;
  const canvas = key === "ghost_jet" ? buildGhostJetTexture() : buildGhostTridentTexture();
  const url = canvas.toDataURL();
  ghostPreviewCache[key] = url;
  return url;
}

function buildFakeBubbleTexture(label = "FAKE"): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(44, 44);
  ctx.fillStyle = "rgba(14, 165, 233, 0.26)";
  ctx.beginPath();
  ctx.arc(22, 22, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e0f2fe";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(22, 22, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(10, 9, 6, 4);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(5, 16, 34, 12);
  ctx.fillStyle = "#fef08a";
  ctx.font = "bold 10px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 22, 22);
  return c;
}

function buildGoldenChestTexture(open: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(64, 56);
  // Drop shadow
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(6, 46, 52, 8);
  // Chest lower body (rich mahogany & gilded iron straps)
  ctx.fillStyle = "#10140d";
  ctx.fillRect(8, 22, 48, 28);
  ctx.fillStyle = "#92400e";
  ctx.fillRect(10, 24, 44, 24);
  ctx.fillStyle = "#d97706";
  ctx.fillRect(10, 24, 44, 6);
  // Gold straps
  ctx.fillStyle = "#facc15";
  ctx.fillRect(14, 24, 6, 24);
  ctx.fillRect(44, 24, 6, 24);
  ctx.fillRect(10, 42, 44, 5);
  if (open) {
    // Open lid folded back + glowing Red Button (No Batteries) shining out!
    ctx.fillStyle = "#10140d";
    ctx.fillRect(8, 4, 48, 18);
    ctx.fillStyle = "#ca8a04";
    ctx.fillRect(10, 6, 44, 14);
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(14, 16, 36, 10);
    // Glowing RED BUTTON hovering inside open chest
    ctx.fillStyle = "#10140d";
    ctx.fillRect(23, 12, 18, 14);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(25, 14, 14, 10);
    ctx.fillStyle = "#fca5a5";
    ctx.fillRect(27, 15, 6, 3);
  } else {
    // Closed ornate curved golden lid + lock clasp
    ctx.fillStyle = "#10140d";
    ctx.fillRect(8, 10, 48, 16);
    ctx.fillStyle = "#eab308";
    ctx.fillRect(10, 12, 44, 12);
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(14, 14, 36, 4);
    ctx.fillStyle = "#10140d";
    ctx.fillRect(26, 20, 12, 12);
    ctx.fillStyle = "#fde047";
    ctx.fillRect(28, 22, 8, 8);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(30, 24, 4, 4);
  }
  return c;
}

function buildBrickTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(18, 12);
  ctx.fillStyle = "#1a0d0a";
  ctx.fillRect(0, 0, 18, 12);
  ctx.fillStyle = "#c44536";
  ctx.fillRect(2, 2, 14, 8);
  ctx.fillStyle = "#e06a56";
  ctx.fillRect(2, 2, 14, 2);
  return c;
}

export type FactoryItemSpriteKey =
  | "shield"
  | "dragon_teeth"
  | "washer"
  | "toilet"
  | "dogtag"
  | "keg"
  | "bullet"
  | "shuriken"
  | "brick"
  | "hex_bolt"
  | "imperial_orb"
  | "faberge_egg"
  | "sunflower_seed"
  | "potemkin_barricade"
  | "potemkin_barricade_dmg"
  | "mech_monument"
  | "city_ruin"
  | "panelak"
  | "traffic_light"
  | "street_sign"
  | "luxury_rolex"
  | "luxury_pistol"
  | "luxury_iphone"
  | "cyber_tractor"
  | "shell"
  | "rocket"
  | "drone"
  | "knife_proj"
  | "ammocrate"
  | "moto"
  | "shiba"
  | "tree"
  | "birch_tree"
  | "maze_tree"
  | "maze_tree_dmg"
  | "flowers"
  | "church"
  | "ruin"
  | "fake_bubble"
  | "golden_chest"
  | "golden_chest_open"
  | "ghost_jet"
  | "ghost_trident"
  | "flannel_shirt"
  | "pickle_jar"
  | "tractor_keys"
  | "elysee_hotline"
  | "piggy_bank"
  | "bonk_squad"
  | "klid_megaphone";

export function buildFactoryItemSpriteCanvas(key: FactoryItemSpriteKey): HTMLCanvasElement {
  switch (key) {
    case "shield":
      return buildDirectionalShieldArcTexture();
    case "dragon_teeth":
      return buildDragonTeethProp();
    case "washer":
      return buildWasherDecoyTexture(false);
    case "toilet":
      return buildWasherDecoyTexture(true);
    case "dogtag":
      return buildDogtagTexture();
    case "keg":
      return buildPilsnerKegTexture();
    case "bullet":
      return buildBulletTracerTexture();
    case "shuriken":
      return buildShurikenTexture();
    case "brick":
      return buildBrickTexture();
    case "hex_bolt":
      return buildHexBoltTexture();
    case "imperial_orb":
      return buildImperialOrbTexture();
    case "faberge_egg":
      return buildFabergeEggTexture();
    case "sunflower_seed":
      return buildSunflowerSeedTexture();
    case "potemkin_barricade":
      return buildPotemkinBarricadeTexture(false);
    case "potemkin_barricade_dmg":
      return buildPotemkinBarricadeTexture(true);
    case "mech_monument":
      return buildMechMonumentTexture();
    case "city_ruin":
      return buildCityRuinPropTexture();
    case "panelak":
      return buildPanelakPropTexture();
    case "traffic_light":
      return buildTrafficLightPropTexture();
    case "street_sign":
      return buildStreetSignPropTexture();
    case "luxury_rolex":
      return buildLuxuryBribeTexture("rolex");
    case "luxury_pistol":
      return buildLuxuryBribeTexture("gold_pistol");
    case "luxury_iphone":
      return buildLuxuryBribeTexture("iphone");
    case "cyber_tractor":
      return buildCyberTractorTexture();
    case "shell":
      return buildArtilleryShellTexture();
    case "rocket":
      return buildMlrsRocketTexture();
    case "drone":
      return buildFpvDroneTexture();
    case "knife_proj":
      return buildKnifeProjTexture();
    case "ammocrate":
      return buildAmmoCrateProjectileTexture();
    case "moto":
      return buildMotoProjectileTexture();
    case "shiba":
      return buildNafoShibaTexture();
    case "tree":
      return buildTreePropTexture();
    case "birch_tree":
      return buildBirchPropTexture();
    case "maze_tree":
      return buildLivingMazeTreeTexture(false);
    case "maze_tree_dmg":
      return buildLivingMazeTreeTexture(true);
    case "flowers":
      return buildFlowersPropTexture();
    case "church":
      return buildChurchPropTexture();
    case "ruin":
      return buildRuinPropTexture();
    case "fake_bubble":
      return buildFakeBubbleTexture();
    case "golden_chest":
      return buildGoldenChestTexture(false);
    case "golden_chest_open":
      return buildGoldenChestTexture(true);
    case "ghost_jet":
      return buildGhostJetTexture();
    case "ghost_trident":
      return buildGhostTridentTexture();
    case "flannel_shirt":
      return buildFlannelShirtTexture();
    case "pickle_jar":
      return buildPickleJarTexture();
    case "tractor_keys":
      return buildTractorKeysTexture();
    case "elysee_hotline":
      return buildElyseeHotlineTexture();
    case "piggy_bank":
      return buildPiggyBankTexture();
    case "bonk_squad":
      return buildBonkSquadTexture();
    case "klid_megaphone":
      return buildKlidMegaphoneTexture();
  }
}
