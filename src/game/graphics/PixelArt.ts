/**
 * PixelArt.ts - Authentic 16-bit Retro Pixel Art Generator
 * Operation: Flannel Storm
 *
 * Provides razor-sharp, grid-aligned pixel-art textures for Phaser 3
 * with integer scaling, rich retro palettes, and walk-cycle frames.
 */

import { buildEnemyStandaloneCanvas, type EnemySpriteKey } from "./EnemySpriteBuilder";
import { buildK9StandaloneCanvas } from "./K9SpriteBuilder";

export class PixelCanvas {
  readonly width: number;
  readonly height: number;
  readonly scale: number;
  private grid: string[][];

  constructor(w: number, h: number, scale = 2) {
    this.width = w;
    this.height = h;
    this.scale = scale;
    this.grid = Array.from({ length: h }, () => Array(w).fill(""));
  }

  set(x: number, y: number, color: string) {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      this.grid[y][x] = color;
    }
  }

  get(x: number, y: number): string {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      return this.grid[y][x];
    }
    return "";
  }

  clone(): PixelCanvas {
    const copy = new PixelCanvas(this.width, this.height, this.scale);
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        copy.set(x, y, this.get(x, y));
      }
    }
    return copy;
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    for (let cy = y; cy < y + h; cy++) {
      for (let cx = x; cx < x + w; cx++) {
        this.set(cx, cy, color);
      }
    }
  }

  dither(x: number, y: number, w: number, h: number, colA: string, colB: string) {
    for (let cy = y; cy < y + h; cy++) {
      for (let cx = x; cx < x + w; cx++) {
        this.set(cx, cy, (cx + cy) % 2 === 0 ? colA : colB);
      }
    }
  }

  addOutline(outlineColor = "#10140e") {
    const toOutline: Array<[number, number]> = [];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (!this.grid[y][x]) {
          if (
            (y > 0 && this.grid[y - 1][x] && this.grid[y - 1][x] !== outlineColor) ||
            (y < this.height - 1 && this.grid[y + 1][x] && this.grid[y + 1][x] !== outlineColor) ||
            (x > 0 && this.grid[y][x - 1] && this.grid[y][x - 1] !== outlineColor) ||
            (x < this.width - 1 && this.grid[y][x + 1] && this.grid[y][x + 1] !== outlineColor)
          ) {
            toOutline.push([x, y]);
          }
        }
      }
    }
    for (const [x, y] of toOutline) {
      this.grid[y][x] = outlineColor;
    }
  }

  toCanvas(): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    canvas.width = this.width * this.scale;
    canvas.height = this.height * this.scale;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const col = this.grid[y][x];
        if (col) {
          ctx.fillStyle = col;
          ctx.fillRect(x * this.scale, y * this.scale, this.scale, this.scale);
        }
      }
    }
    return canvas;
  }
}

/**
 * 1. General Petr Pavel (Loud & Stealth Modes)
 * Dimensions: 28x40 (scaled 2x -> 56x80)
 */
export function buildPixelHeroFrame(frame: 0 | 1, isLoud: boolean): HTMLCanvasElement {
  const g = new PixelCanvas(28, 40, 2);
  const bob = frame === 1 ? 1 : 0;

  // Colors
  const cHairHigh = "#f8fafc";
  const cHairMid = "#cbd5e1";
  const cHairShadow = "#64748b";
  const cSkin = "#f6ad55";
  const cSkinShadow = "#dd6b20";
  const cGlasses = "#0f172a";
  const cGlassesGlint = "#38bdf8";

  // Flannel palette (Red buffalo check vs Stealth blue check)
  const f1 = isLoud ? "#ef4444" : "#3b82f6";
  const f2 = isLoud ? "#991b1b" : "#1d4ed8";
  const f3 = isLoud ? "#450a0a" : "#0f172a";

  const cVest = isLoud ? "#3f4f2e" : "#1e293b";
  const cVestDark = isLoud ? "#27331c" : "#0f172a";

  const cPants = isLoud ? "#334155" : "#1e293b";
  const cPantsDark = isLoud ? "#1e293b" : "#0f172a";
  const cBoot = "#18181b";
  const cBootHighlight = "#52525b";

  const cGun = "#27272a";
  const cGunLight = "#52525b";
  const cSight = "#dc2626";

  // 1. HAIR (Silver swept pompadour)
  g.rect(10, 2 + bob, 8, 3, cHairMid);
  g.rect(11, 1 + bob, 6, 2, cHairHigh);
  g.rect(9, 3 + bob, 2, 4, cHairShadow);
  g.rect(17, 3 + bob, 2, 3, cHairShadow);

  // 2. FACE & BEARD & GLASSES
  g.rect(11, 4 + bob, 7, 4, cSkin);
  g.rect(11, 5 + bob, 3, 2, cGlasses);
  g.rect(15, 5 + bob, 3, 2, cGlasses);
  g.set(12, 5 + bob, cGlassesGlint);
  g.set(16, 5 + bob, cGlassesGlint);
  g.set(14, 7 + bob, cSkinShadow);
  g.rect(11, 8 + bob, 7, 3, cHairMid);
  g.set(14, 8 + bob, cHairShadow);
  g.set(12, 9 + bob, cHairHigh);
  g.set(16, 9 + bob, cHairHigh);
  g.rect(12, 10 + bob, 5, 2, cHairShadow);

  // 3. FLANNEL SHIRT & TACTICAL VEST
  for (let y = 11 + bob; y <= 23 + bob; y++) {
    for (let x = 7; x <= 21; x++) {
      const gx = Math.floor(x / 2) % 2;
      const gy = Math.floor((y - bob) / 2) % 2;
      if (gx === 0 && gy === 0) g.set(x, y, f1);
      else if (gx === 1 && gy === 1) g.set(x, y, f3);
      else g.set(x, y, f2);
    }
  }

  g.rect(10, 13 + bob, 9, 8, cVest);
  g.rect(11, 14 + bob, 7, 6, cVestDark);
  g.rect(11, 17 + bob, 2, 3, "#475569");
  g.rect(14, 17 + bob, 2, 3, "#475569");
  g.rect(17, 17 + bob, 2, 3, "#475569");
  g.rect(9, 7 + bob, 1, 6, "#64748b");
  g.set(9, 6 + bob, "#38bdf8");

  // 4. ARMS & HANDS
  g.rect(5, 12 + bob, 3, 5, f2);
  g.rect(5, 17 + bob, 3, 4, cSkin);
  g.rect(6, 21 + bob, 3, 3, cSkinShadow);

  g.rect(21, 12 + bob, 3, 5, f2);
  g.rect(20, 17 + bob, 3, 4, cSkin);
  g.rect(19, 20 + bob, 3, 3, cSkinShadow);

  // 5. WEAPON (Authentic Czech Military CZ BREN 2 5.56mm Modular Assault Rifle)
  // Folding waffle polymer buttstock & raised cheek riser
  g.rect(10, 19 + bob, 3, 3, "#18181b");
  g.set(11, 18 + bob, cGunLight);
  g.set(11, 20 + bob, "#09090b"); // stock skeletonized recess
  // Monolithic slab-sided upper receiver & continuous flat-top Picatinny rail
  g.rect(13, 18 + bob, 11, 3, cGun);
  for (let rx = 13; rx <= 23; rx++) {
    g.set(rx, 17 + bob, rx % 2 === 1 ? "#94a3b8" : "#334155"); // Picatinny rail teeth
  }
  // Ejection port silver bolt carrier + forward non-reciprocating charging handle
  g.rect(16, 18 + bob, 2, 1, "#cbd5e1");
  g.set(20, 18 + bob, "#f8fafc");
  // Holographic Meopta / EOTech reflex optic on top rail
  g.rect(15, 15 + bob, 4, 2, "#18181b");
  g.rect(16, 15 + bob, 2, 1, cGunLight);
  g.set(17, 16 + bob, isLoud ? cSight : "#00f5d4");
  // Ventilated M-LOK handguard with oblong horizontal cooling slots & protruding gas block
  g.rect(20, 18 + bob, 4, 3, cGunLight);
  g.set(21, 19 + bob, "#09090b"); // M-LOK vent slot 1
  g.set(23, 19 + bob, "#09090b"); // M-LOK vent slot 2
  g.set(24, 18 + bob, "#94a3b8"); // Protruding gas regulator block
  // Flared 15-degree angled polymer magwell & curved 30-round 5.56mm magazine
  g.rect(17, 21 + bob, 3, 1, cGunLight); // flared magwell skirt
  g.rect(17, 22 + bob, 2, 2, "#18181b");
  g.rect(18, 24 + bob, 2, 2, "#18181b"); // forward magazine curve
  g.set(18, 23 + bob, "#fbbf24"); // translucent mag window brass glint

  if (isLoud) {
    // Cold-hammer-forged barrel + CZ BREN 2 3-prong open-tine flash hider
    g.rect(24, 19 + bob, 3, 2, "#18181b");
    g.set(26, 19 + bob, "#94a3b8"); // upper flash hider prong
    g.set(26, 20 + bob, "#64748b"); // lower flash hider prong
    if (frame === 1) {
      g.set(27, 19 + bob, "#fde047");
      g.rect(27, 18 + bob, 1, 3, "#f97316");
    }
  } else {
    // Quick-detach GIS / Rotex tactical suppressor with cyan Flannel Stealth heat band
    g.rect(24, 18 + bob, 4, 3, "#0f172a");
    g.rect(24, 18 + bob, 4, 1, "#334155");
    g.set(25, 19 + bob, "#00f5d4");
    g.set(25, 20 + bob, "#00f5d4");
  }

  // 6. LEGS & COMBAT BOOTS
  const legLY = 24 + bob;
  const legRY = 24 + bob;

  if (frame === 0) {
    g.rect(9, legLY, 4, 9, cPants);
    g.rect(10, legLY + 4, 3, 3, cPantsDark);
    g.rect(8, legLY + 9, 5, 4, cBoot);
    g.rect(8, legLY + 12, 6, 2, cBootHighlight);

    g.rect(16, legRY, 4, 9, cPants);
    g.rect(16, legRY + 4, 3, 3, cPantsDark);
    g.rect(16, legRY + 9, 5, 4, cBoot);
    g.rect(16, legRY + 12, 6, 2, cBootHighlight);
  } else {
    g.rect(8, legLY, 4, 8, cPants);
    g.rect(9, legLY + 3, 3, 3, cPantsDark);
    g.rect(7, legLY + 8, 5, 4, cBoot);
    g.rect(7, legLY + 11, 6, 2, cBootHighlight);

    g.rect(17, legRY, 4, 9, cPants);
    g.rect(17, legRY + 4, 3, 3, cPantsDark);
    g.rect(17, legRY + 9, 5, 4, cBoot);
    g.rect(17, legRY + 12, 6, 2, cBootHighlight);
  }

  g.addOutline("#10140e");
  return g.toCanvas();
}

/**
 * 2. Mobik Conscript (`conscript`)
 * Dimensions: 28x34 (scaled 2x -> 56x68)
 */
export function buildPixelConscriptFrame(frame: 0 | 1): HTMLCanvasElement {
  return buildEnemyStandaloneCanvas("conscript", frame);
}

/**
 * 3. TikTok Battalion Streamer (`tiktok`)
 */
export function buildPixelTikTokFrame(frame: 0 | 1): HTMLCanvasElement {
  return buildEnemyStandaloneCanvas("tiktok", frame);
}

/**
 * 4. Storm-Scooter Assault Rider (`scooter`)
 */
export function buildPixelScooterFrame(frame: 0 | 1): HTMLCanvasElement {
  return buildEnemyStandaloneCanvas("scooter", frame);
}

/**
 * 5. Dragon's Teeth Concrete Obstacle (`dragon_teeth`)
 * Dimensions: 48x33 (scaled 2x -> 96x66)
 */
export function buildPixelDragonTeethProp(): HTMLCanvasElement {
  const g = new PixelCanvas(48, 33, 2);

  const cHigh = "#e2e8f0";
  const cMid = "#94a3b8";
  const cShadow = "#475569";
  const cDark = "#1e293b";
  const cRebar = "#7c2d12";
  const cGrassShadow = "#1f2e14";

  g.rect(4, 28, 40, 4, cGrassShadow);

  const drawPyramid = (cx: number, cy: number, s: number) => {
    for (let dy = 0; dy <= s; dy++) {
      const w = Math.floor((dy / s) * (s * 1.3));
      g.rect(cx - w, cy + dy, w, 1, dy % 3 === 0 ? cHigh : cMid);
      g.rect(cx, cy + dy, w, 1, dy % 2 === 0 ? cShadow : cDark);
    }
    g.set(cx - 2, cy + Math.floor(s * 0.4), cRebar);
    g.set(cx - 1, cy + Math.floor(s * 0.5), cRebar);
  };

  drawPyramid(14, 4, 20);
  drawPyramid(34, 6, 18);
  drawPyramid(24, 8, 22);

  g.set(22, 19, "#ffffff");
  g.set(23, 19, "#ffffff");
  g.set(24, 19, "#ffffff");
  g.set(23, 20, "#ffffff");
  g.set(22, 21, "#ffffff");
  g.set(23, 21, "#ffffff");
  g.set(24, 21, "#ffffff");

  g.addOutline("#10140e");
  return g.toCanvas();
}

/**
 * 6. Seamless Steppe Ground Texture (`ground`)
 * Dimensions: 128x128 (scaled 2x -> 256x256)
 */
export function buildPixelGroundTexture(): HTMLCanvasElement {
  const S = 128;
  const g = new PixelCanvas(S, S, 2);

  const cBase = "#4a5d2e";
  const cGrassMid = "#586e35";
  const cGrassHigh = "#6c8541";
  const cDirtMid = "#5c4d36";
  const cDirtDark = "#423726";
  const cFlowerYellow = "#facc15";
  const cFlowerBlue = "#38bdf8";

  let seed = 1337;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  g.rect(0, 0, S, S, cBase);

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      if ((x + y) % 4 === 0) g.set(x, y, cGrassMid);
      if ((x * 3 + y * 7) % 17 === 0) g.set(x, y, cGrassHigh);
    }
  }

  const dirtCenters = [
    [24, 32, 14, 8],
    [88, 76, 16, 9],
    [40, 100, 12, 7],
    [104, 20, 10, 6],
  ];

  for (const [cx, cy, rx, ry] of dirtCenters) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const dist = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        const wx = (cx + dx + S) % S;
        const wy = (cy + dy + S) % S;
        if (dist <= 0.6) {
          g.set(wx, wy, (dx + dy) % 2 === 0 ? cDirtMid : cDirtDark);
        } else if (dist <= 1.0) {
          if ((wx + wy) % 2 === 0) {
            g.set(wx, wy, cDirtMid);
          }
        }
      }
    }
  }

  for (let step = 0; step < S; step++) {
    const y1 = (step + 20) % S;
    const y2 = (step + 44) % S;
    if (step % 3 !== 0) {
      g.set(step, y1, cDirtDark);
      g.set((step + 1) % S, y1, cDirtMid);
      g.set(step, y2, cDirtDark);
      g.set((step + 1) % S, y2, cDirtMid);
    }
  }

  for (let i = 0; i < 90; i++) {
    const fx = Math.floor(rnd() * S);
    const fy = Math.floor(rnd() * S);
    const isDirt = g.get(fx, fy) === cDirtDark || g.get(fx, fy) === cDirtMid;
    if (!isDirt) {
      const isYellow = rnd() < 0.55;
      g.set(fx, fy, isYellow ? cFlowerYellow : cFlowerBlue);
      g.set((fx + 1) % S, fy, isYellow ? "#eab308" : "#0284c7");
    }
  }

  return g.toCanvas();
}

/**
 * 7. Pixel Explosion Frames (`boom0`, `boom1`, `boom2`, `boom3`)
 * Dimensions: 32x32 (scaled 2x -> 64x64)
 */
export function buildPixelExplosionFrame(frame: 0 | 1 | 2 | 3): HTMLCanvasElement {
  const g = new PixelCanvas(32, 32, 2);
  const cx = 16;
  const cy = 16;

  const cWhite = "#ffffff";
  const cYellow = "#fef08a";
  const cOrange = "#f97316";
  const cRed = "#dc2626";
  const cSmoke = "#334155";
  const cDarkSmoke = "#1e293b";

  if (frame === 0) {
    for (let r = 8; r >= 1; r--) {
      const col = r <= 3 ? cWhite : r <= 6 ? cYellow : cOrange;
      for (let y = cy - r; y <= cy + r; y++) {
        for (let x = cx - r; x <= cx + r; x++) {
          if (Math.hypot(x - cx, y - cy) <= r) g.set(x, y, col);
        }
      }
    }
  } else if (frame === 1) {
    for (let r = 14; r >= 2; r--) {
      const col = r <= 4 ? cWhite : r <= 8 ? cYellow : r <= 11 ? cOrange : cRed;
      for (let y = cy - r; y <= cy + r; y++) {
        for (let x = cx - r; x <= cx + r; x++) {
          if (Math.hypot(x - cx, y - cy) <= r + Math.sin(x * 7 + y * 5) * 1.5) {
            g.set(x, y, col);
          }
        }
      }
    }
    g.set(cx - 15, cy - 3, cYellow);
    g.set(cx + 14, cy + 4, cYellow);
    g.set(cx - 2, cy - 15, cOrange);
    g.set(cx + 3, cy + 15, cOrange);
  } else if (frame === 2) {
    for (let r = 15; r >= 6; r--) {
      const col = r <= 8 ? cOrange : r <= 11 ? cSmoke : cDarkSmoke;
      for (let y = cy - r; y <= cy + r; y++) {
        for (let x = cx - r; x <= cx + r; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d <= r && d >= 5) {
            if ((x + y) % 2 === 0) g.set(x, y, col);
          }
        }
      }
    }
    g.rect(cx - 3, cy - 3, 6, 6, cDarkSmoke);
    g.set(cx - 12, cy - 10, "#fbbf24");
    g.set(cx + 11, cy - 9, "#fbbf24");
    g.set(cx - 9, cy + 12, "#ea580c");
    g.set(cx + 13, cy + 10, "#ea580c");
  } else {
    for (let r = 14; r >= 4; r--) {
      for (let y = cy - r; y <= cy + r; y++) {
        for (let x = cx - r; x <= cx + r; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d <= r && (x * 3 + y * 2) % 3 === 0) {
            g.set(x, y, d < 8 ? cDarkSmoke : cSmoke);
          }
        }
      }
    }
    g.set(cx + 6, cy - 5, "#ea580c");
    g.set(cx - 5, cy + 6, "#f59e0b");
  }

  g.addOutline("#10140e");
  return g.toCanvas();
}

/**
 * 8. Pixel Smoke Puff (`smoke`)
 * Dimensions: 16x16 (scaled 2x -> 32x32)
 */
export function buildPixelSmokePuff(): HTMLCanvasElement {
  const g = new PixelCanvas(16, 16, 2);
  const cx = 8;
  const cy = 8;
  const cSmoke = "#64748b";
  const cDark = "#334155";

  for (let r = 7; r >= 2; r--) {
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        if (Math.hypot(x - cx, y - cy) <= r) {
          g.set(x, y, (x + y) % 2 === 0 ? cSmoke : cDark);
        }
      }
    }
  }
  g.addOutline("#1e293b");
  return g.toCanvas();
}

/**
 * 9. Pixel Flame (`flame`)
 * Dimensions: 16x16 (scaled 2x -> 32x32)
 */
export function buildPixelFlamePuff(): HTMLCanvasElement {
  const g = new PixelCanvas(16, 16, 2);
  const cx = 8;
  const cy = 8;
  const cYellow = "#facc15";
  const cOrange = "#f97316";

  for (let r = 7; r >= 2; r--) {
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        if (Math.hypot(x - cx, y - cy) <= r) {
          g.set(x, y, r <= 3 ? cYellow : cOrange);
        }
      }
    }
  }
  g.addOutline("#7c2d12");
  return g.toCanvas();
}

/**
 * 10. Desertcross Assault Golf Cart (`cart`)
 * Dimensions: 50x39 (scaled 2x -> 100x78)
 */
export function buildPixelCartFrame(frame: 0 | 1): HTMLCanvasElement {
  return buildEnemyStandaloneCanvas("cart", frame);
}

/**
 * 11. Bukhanka "Tactical Loaf" Van (`bukhanka`)
 */
export function buildPixelBukhankaFrame(frame: 0 | 1): HTMLCanvasElement {
  return buildEnemyStandaloneCanvas("bukhanka", frame);
}

/**
 * 12. MT-LB Tracked Carrier (`mtlb`)
 */
export function buildPixelMtlbFrame(frame: 0 | 1): HTMLCanvasElement {
  return buildEnemyStandaloneCanvas("mtlb", frame);
}

/**
 * 13. Turtle Tank / Tsar Mangal (`turtle`)
 */
export function buildPixelTurtleFrame(frame: 0 | 1): HTMLCanvasElement {
  return buildEnemyStandaloneCanvas("turtle", frame);
}

/**
 * 14. Riot Shielder (`riot`)
 */
export function buildPixelRiotFrame(frame: 0 | 1): HTMLCanvasElement {
  return buildEnemyStandaloneCanvas("riot", frame);
}

/**
 * 15. Directional Shield Arc (`shield`)
 * Dimensions: 32x24 (scaled 2x -> 64x48)
 */
export function buildPixelShieldArc(): HTMLCanvasElement {
  const g = new PixelCanvas(32, 24, 2);
  const cx = 16;
  const cy = 20;

  for (let a = 0; a < Math.PI; a += 0.05) {
    const rx = cx + Math.cos(a) * 13;
    const ry = cy - Math.sin(a) * 15;
    g.set(Math.floor(rx), Math.floor(ry), "#00d4ff");
    g.set(Math.floor(rx), Math.floor(ry) + 1, "#0284c7");
  }
  return g.toCanvas();
}

/**
 * 16. Kamikaze FPV Drone (`kamikaze`)
 */
export function buildPixelKamikazeFrame(frame: 0 | 1): HTMLCanvasElement {
  return buildEnemyStandaloneCanvas("kamikaze", frame);
}

/**
 * 17. Tactical Attack K9 Dog (`k9`)
 * Caricature bigger-head recon hound (64x52 logical -> 128x104 physical)
 */
export function buildPixelK9Frame(frame: 0 | 1): HTMLCanvasElement {
  return buildK9StandaloneCanvas(frame);
}

/**
 * 18. Inflatable Decoy Boss (`boss`)
 */
export function buildPixelBossFrame(frame: 0 | 1): HTMLCanvasElement {
  return buildEnemyStandaloneCanvas("boss", frame);
}

/**
 * 19. Zombie Prigožin Clone Boss (`prigozhin`)
 */
export function buildPixelPrigozhinFrame(frame: 0 | 1): HTMLCanvasElement {
  return buildEnemyStandaloneCanvas("prigozhin", frame);
}

/**
 * 20. Pixel Battle-Damaged Compositor (< 50% HP -> `<key>_dmg_0` & `<key>_dmg_1`)
 */
export function buildPixelDamagedVariant(baseKey: EnemySpriteKey, frame: 0 | 1): HTMLCanvasElement {
  return buildEnemyStandaloneCanvas(baseKey, frame, true);
}
