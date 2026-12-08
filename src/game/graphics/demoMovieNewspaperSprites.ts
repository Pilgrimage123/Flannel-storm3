import {
  applySelectiveOutline,
  bayerPick,
  fillBayerVGrad,
  fillPixelEllipse,
  fillPixelQuad,
  fillWoodGrain,
  INK,
  makeCanvas,
  mirrorCanvasX,
  px,
  WARM_INK,
} from "./demoMoviePixelArt";

export interface DemoMovieNewspaperSprites {
  cardBase: HTMLCanvasElement;
  clenchedFistLeft: HTMLCanvasElement;
  clenchedFistRight: HTMLCanvasElement;
  artEkonomika: HTMLCanvasElement;
  artMartina: HTMLCanvasElement;
  artTomas: HTMLCanvasElement;
  artGastroBase: HTMLCanvasElement;
  borschtInvader: HTMLCanvasElement;
  varenykInvader: HTMLCanvasElement;
  artKultura: HTMLCanvasElement;
}

/**
 * Textured 32-bit Newsprint Broadsheet Base for Inner Columns (474x228 native 1px).
 */
function buildNewspaperCardBase(): HTMLCanvasElement {
  const w = 474;
  const h = 228;
  const [c, ctx] = makeCanvas(w, h);

  // Outer drop shadow & dark ink rim
  px(ctx, 4, 4, w - 4, h - 4, "rgba(0,0,0,0.45)");
  px(ctx, 0, 0, w - 4, h - 4, WARM_INK);

  const pw = w - 8;
  const ph = h - 8;
  // Aged Bayer-dithered fiber newsprint with vertical center crease & serrated bottom tear
  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      if (y > ph - 4 && (x + 3) % 8 < 3) continue;
      const distFold = Math.abs(x - pw / 2);
      const fiber = ((x * 31 + y * 57) ^ (x * 7)) & 31;
      let col: string;
      if (distFold < 2) col = "#bfb28f";
      else if (distFold < 8) col = bayerPick(x, y, distFold / 8, "#cfc3a1", "#ebe2c5");
      else if (x < 6 || x > pw - 6) col = "#e2d7b6";
      else col = fiber < 5 ? "#ebe2c5" : fiber < 24 ? "#f5eed6" : "#faf5e3";
      ctx.fillStyle = col;
      ctx.fillRect(2 + x, 2 + y, 1, 1);
    }
  }

  // Engraved Masthead Header Bar (y: 10..38)
  px(ctx, 10, 10, pw - 16, 28, "#141417");
  px(ctx, 12, 12, pw - 20, 24, "#1f1f24");
  px(ctx, 12, 12, pw - 20, 1, "#f59e0b");
  px(ctx, 12, 35, pw - 20, 1, "#f59e0b");
  for (const dx of [16, pw - 18]) {
    px(ctx, dx + 2, 20, 2, 6, "#fde047");
    px(ctx, dx, 22, 6, 2, "#fde047");
  }
  px(ctx, 10, 40, pw - 16, 2, "#292524");
  px(ctx, 10, 43, pw - 16, 1, "#78716c");

  // Left Illustration Frame Outline (x: 12..220, y: 47..215)
  px(ctx, 12, 47, 208, 168, WARM_INK);
  px(ctx, 14, 49, 204, 164, "#e2dcc5");

  return c;
}

/**
 * Clenched 32-bit Presidential Fist & Suit Cuff gripping/crumpling the paper margin (34x52).
 */
function buildClenchedFist(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(34, 52);
  // Charcoal suit sleeve & crisp white dress shirt cuff
  px(ctx, 0, 10, 14, 34, "#111827");
  px(ctx, 2, 12, 10, 30, "#1e293b");
  px(ctx, 12, 12, 6, 30, "#f8fafc");
  px(ctx, 13, 12, 2, 30, "#cbd5e1");
  // Clenched shaded knuckles & curled fingers
  fillPixelEllipse(ctx, 23, 27, 9, 14, "#cf8762");
  fillPixelEllipse(ctx, 24, 26, 7, 12, "#e8ab88");
  for (let fy = 15; fy <= 33; fy += 6) {
    px(ctx, 18, fy, 11, 5, "#f9cfb4");
    px(ctx, 18, fy + 4, 11, 1, "#a35c3c");
    px(ctx, 27, fy + 1, 3, 3, "#e8ab88");
  }
  applySelectiveOutline(c, ctx, WARM_INK);
  return c;
}

/**
 * 32-Bit EKONOMIKA Art Vignette (204x164):
 * Steep jagged inflation/oil chart smashing out the top border + retro Czech gas station & smoking totem!
 */
function buildArtEkonomika(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(204, 164);
  fillBayerVGrad(ctx, 0, 0, 204, 164, ["#f5eed6", "#ebe2c5", "#dfd4b2"]);

  // 1. Engraved Financial Chart Box on Left (x: 8..108, y: 18..154)
  px(ctx, 8, 18, 100, 136, WARM_INK);
  px(ctx, 10, 20, 96, 132, "#fafaf9");
  // Fine graph grid lines
  for (let gy = 38; gy < 146; gy += 18) {
    px(ctx, 12, gy, 92, 1, "#cbd5e1");
  }
  for (let gx = 28; gx < 100; gx += 18) {
    px(ctx, gx, 22, 1, 128, "#e2e8f0");
  }
  // Axis ticks & red shaded area beneath skyrocketing price curve
  const pts: ReadonlyArray<readonly [number, number]> = [
    [14, 140],
    [32, 124],
    [50, 102],
    [68, 72],
    [82, 34],
    [94, 4],
  ];
  for (let s = 0; s < pts.length - 1; s++) {
    const [x0, y0] = pts[s]!;
    const [x1, y1] = pts[s + 1]!;
    for (let x = x0; x <= x1; x++) {
      const t = (x - x0) / Math.max(1, x1 - x0);
      const y = Math.round(y0 + (y1 - y0) * t);
      const topY = Math.max(20, y);
      for (let fy = topY; fy < 150; fy++) {
        if (bayerPick(x, fy, 0.35, "0", "1") === "1") {
          ctx.fillStyle = "#fecaca";
          ctx.fillRect(x, fy, 1, 1);
        }
      }
    }
  }
  // Thick 32-bit crimson-and-gold breakout line smashing right through top frame!
  for (let s = 0; s < pts.length - 1; s++) {
    const [x0, y0] = pts[s]!;
    const [x1, y1] = pts[s + 1]!;
    fillPixelQuad(ctx, x0, y0, x1, y1, 6, "#991b1b");
    fillPixelQuad(ctx, x0, y0, x1, y1, 4, "#dc2626");
    fillPixelQuad(ctx, x0, y0 - 1, x1, y1 - 1, 1, "#fca5a5");
  }
  // Arrowhead bursting out of top edge + flying shattered border splinters!
  px(ctx, 86, 2, 16, 6, "#dc2626");
  px(ctx, 90, 0, 8, 4, "#fde047");
  px(ctx, 76, 12, 5, 5, WARM_INK);
  px(ctx, 102, 10, 5, 4, WARM_INK);
  px(ctx, 81, 8, 3, 3, "#f59e0b");
  px(ctx, 104, 16, 4, 3, "#991b1b");

  // 2. Miniature Retro Gas Station Canopy & Beveled Price Totem on Right (x: 114..198)
  // Asphalt pad
  px(ctx, 114, 146, 84, 12, "#334155");
  px(ctx, 114, 146, 84, 2, "#64748b");
  // Canopy roof & red/green fascia strip
  px(ctx, 116, 36, 80, 14, "#0f172a");
  px(ctx, 118, 38, 76, 6, "#16a34a");
  px(ctx, 118, 44, 76, 4, "#f8fafc");
  px(ctx, 120, 40, 72, 2, "#4ade80");
  // Steel canopy support pillar
  px(ctx, 184, 50, 8, 96, "#475569");
  px(ctx, 185, 50, 3, 96, "#94a3b8");

  // Armored Gas Price Totem Housing (digits drawn live in renderer!)
  px(ctx, 118, 52, 64, 96, INK);
  px(ctx, 120, 54, 60, 92, "#1e293b");
  px(ctx, 122, 56, 56, 14, "#15803d");
  px(ctx, 124, 58, 52, 3, "#4ade80");
  // 3 recessed black LED price slots
  for (const sy of [76, 98, 120]) {
    px(ctx, 124, sy, 52, 17, "#020617");
    px(ctx, 125, sy + 1, 50, 1, "#334155");
  }
  return c;
}

/**
 * 32-Bit HLAS LIDU: MARTINA (31) Art Vignette (204x164):
 * Bored Martina slouched on velvet couch propping her chin, clicking TV remote at a wood-grain CRT TV!
 */
function buildArtMartina(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(204, 164);

  // Dim cozy evening apartment wall with Bayer shading
  fillBayerVGrad(ctx, 0, 0, 204, 164, ["#0f172a", "#1e293b", "#273549", "#1e293b"]);
  // Framed wall picture in background
  px(ctx, 100, 10, 42, 26, "#334155");
  px(ctx, 102, 12, 38, 22, "#475569");
  px(ctx, 108, 22, 24, 8, "#64748b");

  // Plush burgundy velvet sofa behind Martina
  fillBayerVGrad(ctx, 64, 98, 138, 64, ["#881337", "#6b1030", "#4c0519"]);
  px(ctx, 64, 96, 138, 4, "#be123c");
  px(ctx, 64, 96, 138, 1, "#fb7185");
  // Sofa bolster armrest on right
  fillPixelEllipse(ctx, 192, 120, 12, 22, "#6b1030");
  fillPixelEllipse(ctx, 190, 116, 7, 16, "#9f1239");

  // Retro Wood-Grain CRT Television on Left (x: 8..84, y: 20..82)
  // Rabbit-ear antennas
  fillPixelQuad(ctx, 38, 20, 24, 4, 2, "#94a3b8");
  fillPixelQuad(ctx, 48, 20, 62, 6, 2, "#94a3b8");
  px(ctx, 8, 20, 76, 62, WARM_INK);
  fillWoodGrain(ctx, 10, 22, 72, 58, ["#3d190a", "#5c2610", "#7c3415", "#9a451e"]);
  // Recessed curved CRT screen bezel (live tank & explosions drawn at x:14..68, y:28..72)
  px(ctx, 13, 27, 56, 46, "#020617");
  px(ctx, 15, 29, 52, 42, "#0f172a");
  // Retro channel dials & speaker grille on right bezel
  fillPixelEllipse(ctx, 76, 36, 4, 4, "#cbd5e1");
  fillPixelEllipse(ctx, 76, 48, 4, 4, "#94a3b8");
  for (let sy = 58; sy <= 72; sy += 3) {
    px(ctx, 72, sy, 8, 1, "#1e293b");
  }
  // Wooden TV stand
  px(ctx, 12, 82, 68, 82, "#1e1b2e");
  px(ctx, 12, 82, 68, 4, "#475569");

  // MARTINA (31) 32-Bit Portrait slouched on couch
  // Warm chestnut bob hair back volume
  fillPixelEllipse(ctx, 138, 64, 30, 32, "#451a03");
  fillPixelEllipse(ctx, 137, 62, 26, 28, "#78350f");

  // Chunky berry-rose knit sweater torso & slouching shoulders (y: 92..162)
  for (let y = 92; y <= 162; y++) {
    const half = Math.min(36, 22 + Math.floor((y - 92) * 0.45));
    const cx = 138;
    for (let x = cx - half; x <= cx + half; x++) {
      const knit = ((x + y) & 3) === 0;
      const dxL = x - (cx - half);
      let col: string;
      if (dxL < 8) col = knit ? "#f472b6" : "#ec4899";
      else if (x > cx + half - 12) col = knit ? "#831843" : "#9d174d";
      else col = knit ? "#db2777" : "#be185d";
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Cozy turtleneck collar
  px(ctx, 124, 86, 28, 10, "#9d174d");
  px(ctx, 126, 87, 24, 6, "#db2777");

  // Sculpted Face (x: 116..158, y: 40..88)
  for (let y = 40; y <= 88; y++) {
    const chin = y > 70 ? Math.round(((y - 70) / 18) * 10) : 0;
    for (let x = 116 + chin; x <= 158 - chin; x++) {
      const rel = (x - 116) / 42;
      let col: string;
      if (rel < 0.35 && y < 68) col = bayerPick(x, y, rel / 0.35, "#fce2cf", "#f3be9f");
      else if (rel < 0.78) col = bayerPick(x, y, (rel - 0.35) / 0.43, "#f3be9f", "#dfa07f");
      else col = "#c98766";
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Layered brown bob crown & side bangs
  for (let y = 26; y <= 54; y++) {
    const half = y < 38 ? 20 + (y - 26) : 31;
    for (let x = 138 - half; x <= 138 + half; x++) {
      if (y > 46 && x > 120 && x < 154) continue;
      const strand = (x * 2 + y) % 5 === 0;
      ctx.fillStyle = y < 35 ? (strand ? "#b45309" : "#92400e") : strand ? "#78350f" : "#5c2610";
      ctx.fillRect(x, y, 1, 1);
    }
  }
  px(ctx, 110, 48, 8, 34, "#78350f");
  px(ctx, 158, 48, 9, 36, "#5c2610");

  // Half-lidded deeply bored eyes & flat unimpressed mouth
  px(ctx, 122, 57, 11, 2, "#451a03");
  px(ctx, 141, 57, 11, 2, "#451a03");
  px(ctx, 123, 59, 10, 5, "#ffffff");
  px(ctx, 123, 59, 10, 2, "#dfa07f"); // droopy half-closed eyelid
  px(ctx, 125, 61, 4, 3, "#1e293b");
  px(ctx, 142, 59, 10, 5, "#ffffff");
  px(ctx, 142, 59, 10, 2, "#dfa07f");
  px(ctx, 144, 61, 4, 3, "#1e293b");
  // Subtle blush, nose & bored mouth
  px(ctx, 136, 63, 3, 7, "#dfa07f");
  px(ctx, 130, 76, 12, 2, "#9f1239");

  // Right arm & hand propping her chin on elbow
  fillPixelQuad(ctx, 162, 132, 156, 98, 12, "#be185d");
  fillPixelQuad(ctx, 156, 96, 146, 80, 9, "#f3be9f");
  fillPixelEllipse(ctx, 145, 81, 6, 5, "#fbd6be");

  // Left arm reaching out holding TV remote aimed at CRT TV!
  fillPixelQuad(ctx, 112, 114, 92, 110, 12, "#be185d");
  fillPixelEllipse(ctx, 90, 109, 6, 5, "#f3be9f");
  // Matte-black TV remote with tiny colored buttons
  px(ctx, 64, 103, 26, 11, INK);
  px(ctx, 66, 105, 22, 7, "#1e293b");
  px(ctx, 68, 107, 3, 3, "#ef4444");
  px(ctx, 73, 107, 3, 2, "#94a3b8");
  px(ctx, 78, 107, 3, 2, "#94a3b8");
  px(ctx, 83, 107, 3, 2, "#38bdf8");

  return c;
}

/**
 * 32-Bit HLAS LIDU: TOMÁŠ (48) Art Vignette (204x164):
 * Plaid shirt, socks in sandals, empty woven wicker mushroom basket, extinguished firelighter,
 * smoking empty kettle grill behind him (live eye flames & red pulse drawn in renderer!).
 */
function buildArtTomas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(204, 164);

  // Sad empty black charcoal kettle grill on left background
  px(ctx, 20, 118, 4, 38, "#0f172a");
  px(ctx, 48, 118, 4, 38, "#0f172a");
  px(ctx, 34, 122, 4, 34, "#1e293b");
  px(ctx, 22, 142, 28, 3, "#334155"); // ash tray
  fillPixelEllipse(ctx, 36, 108, 24, 12, "#090d16");
  fillPixelEllipse(ctx, 36, 104, 22, 9, "#1e293b");
  // Empty chrome grill grate bars
  for (let gx = 18; gx <= 54; gx += 4) {
    px(ctx, gx, 99, 1, 10, "#94a3b8");
  }
  px(ctx, 16, 103, 40, 2, "#64748b");

  // TOMÁŠ (48) Full-Body Rage Figure centered at x=116
  // Denim cargo shorts (y: 110..130)
  px(ctx, 90, 110, 52, 20, "#1e3a5f");
  px(ctx, 92, 112, 22, 16, "#2563eb");
  px(ctx, 118, 112, 22, 16, "#1d4ed8");
  px(ctx, 115, 116, 2, 14, "#0f172a");

  // Legs + Iconic White Ribbed Crew Socks Pulled High Inside Brown Leather Sandals!
  px(ctx, 95, 130, 14, 12, "#e8ab88");
  px(ctx, 123, 130, 14, 12, "#dfa07f");
  // Crisp white ribbed Czech socks
  px(ctx, 94, 138, 16, 18, "#ffffff");
  px(ctx, 94, 141, 16, 2, "#dc2626"); // athletic sock stripe
  px(ctx, 94, 145, 16, 1, "#cbd5e1");
  px(ctx, 122, 138, 16, 18, "#f8fafc");
  px(ctx, 122, 141, 16, 2, "#dc2626");
  px(ctx, 122, 145, 16, 1, "#cbd5e1");
  // Brown buckled leather sandals over white socks ("ponožky v sandálech")
  px(ctx, 90, 152, 24, 9, "#451a03");
  px(ctx, 91, 153, 22, 4, "#78350f");
  px(ctx, 94, 147, 16, 3, "#78350f"); // sandal instep strap
  px(ctx, 105, 147, 3, 3, "#fbbf24"); // brass buckle
  px(ctx, 118, 152, 24, 9, "#451a03");
  px(ctx, 119, 153, 22, 4, "#78350f");
  px(ctx, 122, 147, 16, 3, "#78350f");
  px(ctx, 133, 147, 3, 3, "#fbbf24");

  // Finely Woven 32-Bit Red-and-Black Flannel Plaid Shirt (x: 84..148, y: 58..112)
  for (let y = 58; y <= 112; y++) {
    for (let x = 84; x <= 148; x++) {
      const rx = Math.floor((x - 84) / 8) % 2 === 0;
      const ry = Math.floor((y - 58) / 8) % 2 === 0;
      let col: string;
      if (rx && ry) col = "#dc2626";
      else if (rx || ry) col = "#7f1d1d";
      else col = "#18181b";
      if ((x - 84) % 8 === 0 || (y - 58) % 8 === 0) col = "#ef4444";
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Shirt button placket & leather belt
  px(ctx, 114, 60, 4, 50, "#991b1b");
  for (let by = 66; by <= 104; by += 10) {
    px(ctx, 115, by, 2, 2, "#f8fafc");
  }
  px(ctx, 84, 108, 64, 4, "#291408");
  px(ctx, 112, 108, 8, 4, "#fbbf24");

  // Left arm holding EMPTY WOVEN WICKER MUSHROOM BASKET
  fillPixelQuad(ctx, 84, 70, 68, 86, 12, "#991b1b");
  fillPixelEllipse(ctx, 64, 88, 6, 5, "#e8ab88");
  // Woven wicker basket handle & completely empty dark interior!
  for (let a = 0; a <= 18; a++) {
    const ang = (a / 18) * Math.PI;
    const bx = Math.round(62 - Math.cos(ang) * 18);
    const by = Math.round(92 - Math.sin(ang) * 18);
    px(ctx, bx - 1, by - 1, 3, 3, "#b45309");
  }
  px(ctx, 42, 92, 40, 24, "#78350f");
  px(ctx, 44, 92, 36, 7, "#1c120d"); // glaring empty basket interior!
  for (let wy = 99; wy < 115; wy += 4) {
    for (let wx = 44; wx < 80; wx += 6) {
      px(ctx, wx + ((wy / 4) % 2) * 3, wy, 4, 3, "#d97706");
      px(ctx, wx + ((wy / 4) % 2) * 3, wy, 4, 1, "#fbbf24");
    }
  }

  // Right arm holding EXTINGUISHED FIRELIGHTER ("zhasnutý podpalovač")
  fillPixelQuad(ctx, 148, 70, 166, 86, 12, "#991b1b");
  fillPixelEllipse(ctx, 168, 88, 6, 5, "#e8ab88");
  px(ctx, 166, 76, 12, 22, "#334155");
  px(ctx, 168, 78, 8, 18, "#64748b");
  px(ctx, 168, 68, 8, 8, "#cbd5e1"); // cold metal nozzle with zero flame
  px(ctx, 170, 64, 4, 4, "#94a3b8"); // tiny gray unlit puff

  // Flushed Angry Face of Tomáš (48) (x: 96..136, y: 18..58)
  px(ctx, 108, 54, 16, 8, "#b87451");
  fillPixelEllipse(ctx, 116, 38, 20, 20, "#e89878");
  fillPixelEllipse(ctx, 115, 36, 16, 16, "#f5b092");
  // Short cropped brown hair & bristled angry beard stubble
  fillPixelEllipse(ctx, 116, 21, 19, 8, "#5c2610");
  px(ctx, 98, 20, 36, 6, "#78350f");
  // Furrowed furious eyebrows
  fillPixelQuad(ctx, 100, 30, 113, 35, 3, "#451a03");
  fillPixelQuad(ctx, 132, 30, 119, 35, 3, "#451a03");
  // Open shouting furious mouth
  px(ctx, 106, 46, 20, 9, "#450a0a");
  px(ctx, 108, 47, 16, 2, "#ffffff"); // clenched top teeth
  px(ctx, 110, 52, 12, 2, "#f87171");

  applySelectiveOutline(c, ctx, WARM_INK);
  return c;
}

/**
 * 32-Bit GASTRO Base (204x164): Starry Space Invaders CRT screen + lonely crying houskový knedlík on porcelain plate!
 */
function buildArtGastroBase(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(204, 164);
  fillBayerVGrad(ctx, 0, 0, 204, 164, ["#020617", "#090d16", "#0f172a"]);
  // Subtle CRT scanlines & retro arcade stars
  for (let y = 0; y < 164; y += 3) {
    px(ctx, 0, y, 204, 1, "rgba(255,255,255,0.03)");
  }
  for (let i = 0; i < 24; i++) {
    const sx = (i * 47 + 13) % 196;
    const sy = (i * 29 + 7) % 118;
    px(ctx, sx, sy, 1, 1, i % 3 === 0 ? "#fde047" : "#94a3b8");
  }

  // Rimmed White Porcelain Czech Pub Plate at bottom
  fillPixelEllipse(ctx, 102, 145, 76, 15, "#64748b");
  fillPixelEllipse(ctx, 102, 143, 74, 13, "#f8fafc");
  fillPixelEllipse(ctx, 102, 143, 60, 9, "#e2e8f0");
  // Traditional blue Czech pub rim stripe
  for (let a = 0; a < 90; a++) {
    const ang = (a / 90) * Math.PI * 2;
    px(ctx, 102 + Math.cos(ang) * 67, 143 + Math.sin(ang) * 11, 2, 1, "#2563eb");
  }

  // Lonely Crying 32-Bit Houskový Knedlík (Bread Dumpling!)
  fillPixelEllipse(ctx, 102, 125, 38, 22, "#92400e");
  fillPixelEllipse(ctx, 102, 124, 36, 20, "#f59e0b");
  fillPixelEllipse(ctx, 102, 123, 33, 18, "#fde68a");
  fillPixelEllipse(ctx, 100, 118, 26, 12, "#fef9c3");
  // Bread cube crumb speckles inside dumpling
  for (const [dx, dy] of [
    [-18, -4],
    [-10, 6],
    [16, -6],
    [22, 4],
    [4, -9],
  ]) {
    px(ctx, 102 + dx, 124 + dy, 4, 3, "#fcd34d");
  }
  // Glossy weeping eyes & trembling sad frown
  fillPixelEllipse(ctx, 90, 121, 4, 4, INK);
  px(ctx, 88, 119, 2, 2, "#ffffff");
  fillPixelEllipse(ctx, 114, 121, 4, 4, INK);
  px(ctx, 112, 119, 2, 2, "#ffffff");
  px(ctx, 96, 132, 12, 2, INK);
  px(ctx, 94, 133, 3, 2, INK);
  px(ctx, 107, 133, 3, 2, INK);

  return c;
}

function buildBorschtInvader(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(38, 26);
  // Ceramic soup bowl
  fillPixelEllipse(ctx, 19, 14, 16, 9, "#991b1b");
  fillPixelEllipse(ctx, 19, 12, 15, 7, "#f8fafc");
  // Rich crimson beetroot borscht
  fillPixelEllipse(ctx, 19, 11, 13, 5, "#dc2626");
  fillPixelEllipse(ctx, 19, 10, 10, 3, "#f43f5e");
  // White sour cream dollop + fresh green dill sprig
  fillPixelEllipse(ctx, 19, 10, 5, 2, "#ffffff");
  px(ctx, 17, 8, 2, 2, "#22c55e");
  px(ctx, 20, 9, 2, 2, "#16a34a");
  // Little Space Invader saucer feet
  px(ctx, 9, 21, 4, 3, "#f8fafc");
  px(ctx, 25, 21, 4, 3, "#f8fafc");
  applySelectiveOutline(c, ctx, INK);
  return c;
}

function buildVarenykInvader(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(34, 20);
  // Golden half-moon crescent varenyk with crimped edge!
  fillPixelEllipse(ctx, 17, 11, 14, 7, "#ca8a04");
  fillPixelEllipse(ctx, 17, 10, 12, 6, "#fde047");
  fillPixelEllipse(ctx, 16, 9, 9, 4, "#fef9c3");
  for (let cx = 6; cx <= 26; cx += 4) {
    px(ctx, cx, 4, 2, 3, "#eab308");
  }
  applySelectiveOutline(c, ctx, INK);
  return c;
}

/**
 * 32-Bit KULTURA Art Vignette (204x164):
 * Dazzling Popstar Polina winking with gleaming microphone + faded gray Žilina/Košice guitarists!
 */
function buildArtKultura(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(204, 164);

  // Synth concert stage gradient & glowing spotlights
  fillBayerVGrad(ctx, 0, 0, 204, 164, ["#4c1d95", "#701a75", "#831843", "#3b0764"]);
  // Radiant popstar golden-pink starburst aura behind Polina
  fillPixelEllipse(ctx, 102, 86, 54, 62, "#db2777");
  fillPixelEllipse(ctx, 102, 86, 46, 54, "#f472b6");
  fillPixelEllipse(ctx, 102, 86, 38, 46, "#fde047");

  // Two Grayed-Out Disappointed Slovak Acoustic Guitarists in background
  for (const [gx, label] of [
    [6, "Žilina"],
    [142, "Košice"],
  ] as const) {
    // Slumped monochrome guitarist torso & head
    px(ctx, gx + 10, 62, 36, 72, "#334155");
    px(ctx, gx + 14, 64, 28, 66, "#475569");
    fillPixelEllipse(ctx, gx + 28, 48, 12, 13, "#64748b");
    px(ctx, gx + 22, 48, 4, 2, "#1e293b");
    px(ctx, gx + 31, 48, 4, 2, "#1e293b");
    px(ctx, gx + 24, 55, 8, 2, "#1e293b"); // sad frown
    // Gray acoustic guitar body & neck
    fillPixelEllipse(ctx, gx + 28, 108, 14, 16, "#1e293b");
    fillPixelEllipse(ctx, gx + 28, 108, 12, 14, "#64748b");
    fillPixelEllipse(ctx, gx + 28, 106, 4, 4, "#0f172a");
    px(ctx, gx + 26, 74, 4, 24, "#475569");
    // Crisp city nameplate sign
    px(ctx, gx, 12, 56, 20, INK);
    px(ctx, gx + 2, 14, 52, 16, "#e2e8f0");
    ctx.fillStyle = "#0f172a";
    ctx.font = 'bold 12px "Pixelify Sans", monospace';
    ctx.textAlign = "center";
    ctx.fillText(label, gx + 28, 27, 48);
    ctx.textAlign = "left";
  }

  // CENTER 32-BIT POPSTAR POLINA
  // Luminous blonde voluminous stage hair halo
  fillPixelEllipse(ctx, 102, 68, 34, 34, "#ca8a04");
  fillPixelEllipse(ctx, 102, 66, 31, 31, "#facc15");
  fillPixelEllipse(ctx, 102, 54, 28, 20, "#fef08a");

  // Sequined Magenta-Gold Stage Dress & Shoulders (y: 102..162)
  for (let y = 102; y <= 162; y++) {
    const half = Math.min(34, 20 + Math.floor((y - 102) * 0.35));
    for (let x = 102 - half; x <= 102 + half; x++) {
      const sequin = ((x * 5 + y * 7) & 15) === 0;
      ctx.fillStyle = sequin ? "#fef08a" : (x + y) % 2 === 0 ? "#ec4899" : "#be185d";
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Slender neck & dazzling face
  px(ctx, 94, 92, 16, 14, "#e8ab88");
  for (let y = 46; y <= 94; y++) {
    const chin = y > 76 ? Math.round(((y - 76) / 18) * 10) : 0;
    for (let x = 80 + chin; x <= 124 - chin; x++) {
      const rel = (x - 80) / 44;
      ctx.fillStyle = rel < 0.45 ? "#fce2cf" : rel < 0.8 ? "#f3be9f" : "#dfa07f";
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Flawless blonde sweep bangs
  fillPixelEllipse(ctx, 102, 42, 26, 11, "#fef08a");
  px(ctx, 84, 38, 36, 5, "#ffffff");
  // Rosy stage blush
  fillPixelEllipse(ctx, 86, 74, 4, 2, "#fb7185");
  fillPixelEllipse(ctx, 118, 74, 4, 2, "#fb7185");

  // Confident Wink (left eye) + Sparkling Blue Popstar Eye (right eye)
  px(ctx, 85, 64, 11, 3, INK);
  px(ctx, 83, 62, 4, 2, INK); // cheeky eyelash
  px(ctx, 108, 60, 11, 8, "#ffffff");
  px(ctx, 110, 61, 6, 6, "#2563eb");
  px(ctx, 111, 62, 3, 3, "#090d16");
  px(ctx, 111, 61, 2, 2, "#ffffff");

  // Dazzling Wide Pearly-White Smile with Glossy Rose Lips
  fillPixelEllipse(ctx, 102, 81, 13, 6, "#be123c");
  px(ctx, 92, 78, 20, 5, "#ffffff");
  px(ctx, 94, 83, 16, 2, "#fda4af");

  // Sparkling Chrome & Gold Stage Microphone held in right hand (*BLING-BLING!*)
  fillPixelQuad(ctx, 126, 136, 124, 108, 10, "#f3be9f");
  px(ctx, 120, 96, 8, 28, "#64748b");
  px(ctx, 122, 96, 3, 28, "#f8fafc");
  fillPixelEllipse(ctx, 124, 90, 9, 9, "#b45309");
  fillPixelEllipse(ctx, 124, 89, 7, 7, "#fde047");
  px(ctx, 121, 86, 4, 3, "#ffffff");

  return c;
}

export function createDemoMovieNewspaperSprites(): DemoMovieNewspaperSprites {
  const clenchedFistLeft = buildClenchedFist();
  return {
    cardBase: buildNewspaperCardBase(),
    clenchedFistLeft,
    clenchedFistRight: mirrorCanvasX(clenchedFistLeft),
    artEkonomika: buildArtEkonomika(),
    artMartina: buildArtMartina(),
    artTomas: buildArtTomas(),
    artGastroBase: buildArtGastroBase(),
    borschtInvader: buildBorschtInvader(),
    varenykInvader: buildVarenykInvader(),
    artKultura: buildArtKultura(),
  };
}
