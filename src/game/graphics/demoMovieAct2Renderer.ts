import { DEMO_MOVIE_HEIGHT, DEMO_MOVIE_WIDTH, type DemoMovieState } from "../demoMovie";
import { getLocale, pick } from "../i18n";
import { DEMO_EXTRA_COPY } from "../i18n/demo";
import { VZ95_PALETTE } from "./demoMovieAct2Sprites";
import type { DemoMovieSpriteBank } from "./demoMovieRenderer";

const INK = "#10140d";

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

function drawLimb(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  width: number,
  fill: string,
) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = INK;
  ctx.lineWidth = width + 4;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  ctx.strokeStyle = fill;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.restore();
}

function drawComicBurst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  fill: string,
  textCol: string,
  scale = 1,
) {
  ctx.save();
  ctx.font = `bold ${Math.round(13 * scale)}px "Pixelify Sans", monospace`;
  const tw = Math.ceil(ctx.measureText(text).width) + 18;
  const th = Math.round(22 * scale);
  const bx = Math.round(cx - tw / 2);
  const by = Math.round(cy - th / 2);
  pxRect(ctx, bx - 2, by - 2, tw + 4, th + 4, INK);
  pxRect(ctx, bx, by, tw, th, fill);
  pxRect(ctx, bx + 2, by + 2, tw - 4, 2, "#ffffff");
  ctx.fillStyle = textCol;
  ctx.textAlign = "center";
  ctx.fillText(text, cx, by + th - 6);
  ctx.restore();
}

function renderAisleAndDoor(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
) {
  const { armory } = state;
  const locale = getLocale();
  const signText = pick(DEMO_EXTRA_COPY.neonDoorSign, locale);

  // Matching Cream-and-Mahogany Presidential Jet Corridor (seamless Act 1 -> Act 2!)
  pxRect(ctx, 0, 0, DEMO_MOVIE_WIDTH, DEMO_MOVIE_HEIGHT, "#e7e1cf");
  pxRect(ctx, 0, 0, DEMO_MOVIE_WIDTH, 42, "#cbbfa2");
  pxRect(ctx, 0, 174, DEMO_MOVIE_WIDTH, 96, "#1e293b");
  // Red presidential aisle carpet converging toward the rear blast door
  ctx.fillStyle = "#7f1d1d";
  ctx.beginPath();
  ctx.moveTo(106, 270);
  ctx.lineTo(192, 174);
  ctx.lineTo(288, 174);
  ctx.lineTo(374, 270);
  ctx.closePath();
  ctx.fill();
  pxRect(ctx, 192, 174, 96, 3, "#f59e0b");

  // Perspective mahogany & cream side walls
  ctx.fillStyle = "#d2c7ab";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(132, 54);
  ctx.lineTo(132, 180);
  ctx.lineTo(0, 236);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(480, 0);
  ctx.lineTo(348, 54);
  ctx.lineTo(348, 180);
  ctx.lineTo(480, 236);
  ctx.closePath();
  ctx.fill();

  // Receding oval airplane windows with banked blue sky & square clouds
  for (let i = 0; i < 3; i++) {
    const lx = 26 + i * 34;
    const rx = 436 - i * 34;
    const wy = 78 + i * 6;
    const wh = 30 - i * 4;
    for (const wx of [lx, rx]) {
      pxRect(ctx, wx - 2, wy - 2, 20, wh + 4, "#78350f");
      pxRect(ctx, wx, wy, 16, wh, "#38bdf8");
      pxRect(ctx, wx + 2, wy + 5, 10, 5, "#ffffff");
    }
  }

  // Rear Armored Bulkhead & Interior Armory Glow
  pxRect(ctx, 130, 52, 220, 128, "#334155");
  pxRect(ctx, 162, 74, 156, 106, "#090d16");
  if (armory.doorOpenProgress > 0.05) {
    pxRect(ctx, 166, 78, 148, 98, "#042f2e");
    pxRect(ctx, 188, 86, 104, 86, "#0f766e");
  }

  // Flickering Neon Pixel Sign above door
  ctx.save();
  ctx.globalAlpha = armory.neonFlicker;
  pxRect(ctx, 134, 46, 212, 22, INK);
  pxRect(ctx, 136, 48, 208, 18, "#2a0815");
  ctx.strokeStyle = "#f43f5e";
  ctx.strokeRect(136.5, 48.5, 207, 17);
  ctx.fillStyle = armory.neonFlicker > 0.7 ? "#ff4d6d" : "#9f1239";
  ctx.textAlign = "center";
  ctx.font = 'bold 12px "Pixelify Sans", monospace';
  ctx.fillText(signText, DEMO_MOVIE_WIDTH / 2, 61, 198);
  ctx.restore();

  // Hydraulic Armored Blast Door sliding upward
  const liftY = Math.round(armory.doorOpenProgress * 100);
  const doorH = Math.max(4, 104 - liftY);
  pxRect(ctx, 164, 74, 152, doorH, INK);
  pxRect(ctx, 168, 76, 144, Math.max(2, doorH - 4), "#475569");
  if (doorH > 22) {
    pxRect(ctx, 168, 76 + Math.floor(doorH / 2), 144, 4, "#eab308");
    for (let rx = 174; rx <= 304; rx += 18) {
      pxRect(ctx, rx, 80, 3, 3, "#94a3b8");
    }
  }

  // True 4-frame Back-View Stride walking AWAY toward the rear door
  const frameIdx = Math.floor(state.timeSec * 8) % 4;
  const walkSprite = bank.act2.pavelBackWalk[frameIdx]!;
  const pScale = 1.45 - armory.aisleWalkProgress * 0.58;
  const dw = Math.round(walkSprite.width * pScale);
  const dh = Math.round(walkSprite.height * pScale);
  const py = Math.round(256 - armory.aisleWalkProgress * 64 - dh);
  ctx.drawImage(walkSprite, Math.round(240 - dw / 2), py, dw, dh);

  // Brief foreground glimpse of stunned Eva leaning out from left seat as Pavel walks past
  if (armory.aisleWalkProgress < 0.45) {
    ctx.save();
    ctx.globalAlpha = 1 - armory.aisleWalkProgress / 0.45;
    ctx.drawImage(bank.evaShocked, -24, 138, 100, 100);
    ctx.restore();
  }

  // Billowing white hydraulic smoke puffs + *PŠŠŠT!*
  if (armory.smokeAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.92, armory.smokeAlpha);
    for (let i = 0; i < 16; i++) {
      const sx = 110 + ((i * 41 + state.timeSec * 65) % 260);
      const sy = 170 - ((i * 25 + state.timeSec * 42) % 96);
      const r = 16 + (i % 4) * 9;
      pxRect(ctx, sx - r, sy - r / 2, r * 2, r, "#e2e8f0");
      pxRect(ctx, sx - r + 4, sy - r / 2 + 2, r * 2 - 8, r - 4, "#ffffff");
    }
    ctx.restore();
    drawComicBurst(ctx, 352, 134, "PŠŠŠT!", "#f8fafc", INK, 1.05);
  }
}

function renderPushupFigure(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  dip: number,
  alpha: number,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  // Pivot at boot toes (ox + 120, oy + 26), body tilts dynamically!
  const shX = ox;
  const shY = oy + dip;
  const hipX = ox + 64;
  const hipY = oy + Math.round(dip * 0.45);
  const toeX = ox + 118;
  const toeY = oy + 24;

  // Articulated legs & boots
  drawLimb(ctx, hipX, hipY, toeX, toeY, 12, "#1e293b");
  pxRect(ctx, toeX - 4, toeY - 6, 12, 10, "#030712");

  // Muscular torso
  drawLimb(ctx, shX, shY, hipX, hipY, 16, VZ95_PALETTE.skinLight);

  // Articulated single-finger supporting arm (elbow bends as dip increases)
  const elbowX = shX - 10;
  const elbowY = shY + 14;
  drawLimb(ctx, shX, shY + 2, elbowX, elbowY, 7, VZ95_PALETTE.skinLight);
  drawLimb(ctx, elbowX, elbowY, shX + 2, oy + 26, 6, VZ95_PALETTE.skinMid);
  // Single glowing index finger on floor
  pxRect(ctx, shX, oy + 24, 5, 6, "#00f5d4");

  // Head + swept silver hair + black sunglasses
  pxRect(ctx, shX - 24, shY - 14, 24, 20, INK);
  pxRect(ctx, shX - 22, shY - 12, 20, 16, VZ95_PALETTE.skinHi);
  pxRect(ctx, shX - 25, shY - 16, 22, 6, VZ95_PALETTE.silverPure);
  pxRect(ctx, shX - 20, shY - 7, 12, 4, "#05070a");
  ctx.restore();
}

function renderWorkoutMontage(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
) {
  const { armory } = state;

  // High-contrast arcade speed-line gym backdrop
  pxRect(ctx, 0, 0, DEMO_MOVIE_WIDTH, DEMO_MOVIE_HEIGHT, "#170c24");
  for (let i = 0; i < 12; i++) {
    const lx = ((i * 64 + Math.floor(state.timeSec * 240)) % 560) - 40;
    pxRect(ctx, lx, 56 + (i % 5) * 32, 48, 3, "#581c87");
  }
  pxRect(ctx, 0, 206, DEMO_MOVIE_WIDTH, 64, "#27143b");
  pxRect(ctx, 0, 206, DEMO_MOVIE_WIDTH, 3, "#7e22ce");

  if (armory.subScene === "pushups") {
    const dip = Math.round(armory.pushupPhase * 14);
    // 3 Speed-blur afterimage ghosts
    renderPushupFigure(ctx, 152, 174, Math.max(0, dip - 6), 0.2);
    renderPushupFigure(ctx, 152, 174, Math.max(0, dip - 3), 0.35);
    renderPushupFigure(ctx, 152, 174, dip, 1.0);

    // Floor shockwave dust rings
    if (armory.pushupPhase > 0.7) {
      pxRect(ctx, 134, 204, 42, 3, "#f8fafc");
    }

    drawComicBurst(ctx, 112, 86, `${armory.pushupCount} / 50`, VZ95_PALETTE.goldHi, INK, 1.05);
    const popY1 = Math.round(138 - ((state.timeSec * 58) % 42));
    const popY2 = Math.round(156 - (((state.timeSec + 0.35) * 58) % 42));
    ctx.font = 'bold 16px "Pixelify Sans", monospace';
    ctx.fillStyle = "#4ade80";
    ctx.fillText("+10 STR", 292, popY1);
    ctx.fillText("+25 STAMINA", 322, popY2);
    return;
  }

  if (armory.subScene === "barbell") {
    const liftY = Math.round(armory.barbellLiftPhase * 22);
    const base = bank.act2.pavelMuscularBase;
    ctx.drawImage(
      base,
      240 - Math.round(base.width * 0.7),
      104,
      Math.round(base.width * 1.4),
      Math.round(base.height * 1.4),
    );

    const barY = 112 - liftY;
    // Articulated arms & hands physically gripping the barbell!
    drawLimb(ctx, 214, 146, 186, 134 - Math.round(liftY * 0.5), 10, VZ95_PALETTE.skinLight);
    drawLimb(ctx, 186, 134 - Math.round(liftY * 0.5), 188, barY + 2, 9, VZ95_PALETTE.skinHi);
    drawLimb(ctx, 266, 146, 294, 134 - Math.round(liftY * 0.5), 10, VZ95_PALETTE.skinLight);
    drawLimb(ctx, 294, 134 - Math.round(liftY * 0.5), 292, barY + 2, 9, VZ95_PALETTE.skinHi);

    // Steel barbell + ornate Czech Presidential Standards
    pxRect(ctx, 72, barY, 336, 5, "#e2e8f0");
    pxRect(ctx, 72, barY + 3, 336, 2, "#64748b");
    const std = bank.act2.presidentialStandard;
    ctx.drawImage(std, 70, barY - 22, 48, 60);
    ctx.drawImage(std, 362, barY - 22, 48, 60);

    // Hands gripping bar over shaft
    pxRect(ctx, 183, barY - 2, 10, 9, INK);
    pxRect(ctx, 184, barY - 1, 8, 7, VZ95_PALETTE.skinHi);
    pxRect(ctx, 287, barY - 2, 10, 9, INK);
    pxRect(ctx, 288, barY - 1, 8, 7, VZ95_PALETTE.skinHi);

    // Shoulder pixel sparks & sweat beads
    for (let i = 0; i < 8; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const sx = 240 + side * (40 + ((i * 19 + Math.floor(state.timeSec * 80)) % 36));
      const sy = 128 - ((i * 13 + Math.floor(state.timeSec * 70)) % 32);
      pxRect(ctx, sx, sy, 5, 5, i % 2 === 0 ? VZ95_PALETTE.goldHi : "#38bdf8");
    }
    return;
  }

  // Side-View Exercise Bike with spinning spoked flywheel, pedaling legs & 8-bit flaming chain!
  const pedalAng = state.timeSec * (14 + armory.bikeSpeed * 18);
  const fwX = 258;
  const fwY = 176;

  // Frame
  drawLimb(ctx, 198, 188, 282, 188, 8, "#334155");
  drawLimb(ctx, 206, 152, 224, 184, 7, "#475569");
  drawLimb(ctx, 224, 184, 266, 132, 7, "#475569");
  // Saddle & handlebars
  pxRect(ctx, 192, 146, 22, 7, "#0f172a");
  pxRect(ctx, 258, 126, 20, 6, "#94a3b8");
  // Console
  pxRect(ctx, 262, 102, 42, 24, INK);
  pxRect(ctx, 264, 104, 38, 20, "#064e3b");
  pxRect(ctx, 268, 110, 28, 4, "#4ade80");

  // Spinning spoked flywheel
  ctx.save();
  ctx.translate(fwX, fwY);
  ctx.rotate(pedalAng);
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.stroke();
  for (let sp = 0; sp < 4; sp++) {
    ctx.rotate(Math.PI / 4);
    pxRect(ctx, -18, -1, 36, 2, "#cbd5e1");
  }
  ctx.restore();

  // Seated pedaling Pavel
  const leanBob = Math.round(Math.sin(pedalAng * 2) * 2);
  const pX = 204;
  const pY = 140 + leanBob;
  // Far & near articulating pedaling legs
  const p1X = 226 + Math.cos(pedalAng) * 14;
  const p1Y = 180 + Math.sin(pedalAng) * 12;
  const k1X = (pX + p1X) / 2 + 12;
  const k1Y = (pY + p1Y) / 2 - 12;
  drawLimb(ctx, pX, pY, k1X, k1Y, 9, "#0f172a");
  drawLimb(ctx, k1X, k1Y, p1X, p1Y, 8, "#0f172a");

  // Torso + head + arm gripping handlebar
  drawLimb(ctx, pX, pY, pX + 20, pY - 30, 16, VZ95_PALETTE.skinLight);
  drawLimb(ctx, pX + 20, pY - 28, 264, 130, 8, VZ95_PALETTE.skinHi);
  pxRect(ctx, pX + 12, pY - 54, 24, 22, INK);
  pxRect(ctx, pX + 14, pY - 52, 20, 18, VZ95_PALETTE.skinHi);
  pxRect(ctx, pX + 12, pY - 56, 22, 6, VZ95_PALETTE.silverPure);
  pxRect(ctx, pX + 20, pY - 46, 12, 4, "#05070a");

  const p2X = 226 + Math.cos(pedalAng + Math.PI) * 14;
  const p2Y = 180 + Math.sin(pedalAng + Math.PI) * 12;
  const k2X = (pX + p2X) / 2 + 14;
  const k2Y = (pY + p2Y) / 2 - 12;
  drawLimb(ctx, pX, pY, k2X, k2Y, 9, "#1e293b");
  drawLimb(ctx, k2X, k2Y, p2X, p2Y, 8, "#1e293b");

  // Multi-layer 8-bit flames engulfing chain & flywheel
  if (armory.bikeFlameAlpha > 0.05) {
    for (let f = 0; f < 10; f++) {
      const fx = 192 + f * 10;
      const fh = 12 + Math.round(Math.abs(Math.sin(state.timeSec * 26 + f)) * 22);
      pxRect(ctx, fx, 192 - fh, 8, fh, "#f97316");
      pxRect(
        ctx,
        fx + 2,
        194 - Math.round(fh * 0.65),
        4,
        Math.round(fh * 0.65),
        VZ95_PALETTE.goldHi,
      );
    }
  }

  if (armory.maxLevelAlpha > 0.05) {
    drawComicBurst(ctx, 240, 84, "MAX LEVEL!", "#f59e0b", INK, 1.45);
  }
}

function renderGearAndArsenal(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
) {
  const { armory } = state;

  // Armory bay background
  pxRect(ctx, 0, 0, DEMO_MOVIE_WIDTH, DEMO_MOVIE_HEIGHT, "#0b1316");
  pxRect(ctx, 0, 202, DEMO_MOVIE_WIDTH, 68, "#1e293b");
  pxRect(ctx, 0, 202, DEMO_MOVIE_WIDTH, 3, "#334155");

  if (armory.subScene === "suit_rip") {
    // Detailed pixel dartboard on right wall
    ctx.drawImage(bank.act2.dartboard, 366, 86, 56, 56);

    const base = bank.act2.pavelMuscularBase;
    ctx.drawImage(base, 146, 94, Math.round(base.width * 1.4), Math.round(base.height * 1.4));

    // Articulated flexing arms
    drawLimb(ctx, 180, 148, 150, 134, 10, VZ95_PALETTE.skinLight);
    drawLimb(ctx, 232, 148, 262, 134, 10, VZ95_PALETTE.skinLight);

    // Radial flying suit shreds & popping white buttons
    const rip = armory.suitRipProgress;
    if (rip > 0.05) {
      const spread = Math.round(rip * 92);
      pxRect(ctx, 174 - spread, 128 - Math.round(rip * 26), 18, 28, "#111827");
      pxRect(ctx, 218 + spread, 128 - Math.round(rip * 22), 18, 28, "#111827");
      pxRect(ctx, 198 - Math.round(rip * 48), 116 - Math.round(rip * 34), 5, 5, "#ffffff");
      pxRect(ctx, 212 + Math.round(rip * 52), 124 - Math.round(rip * 28), 5, 5, "#ffffff");
    }

    // Boomerang crimson tie spinning 360° along curved arc into dartboard bullseye!
    const t = armory.tieFlyProgress;
    const tieX = Math.round(206 + t * 188);
    const tieY = Math.round(148 - Math.sin(t * Math.PI) * 58 - t * 34);
    ctx.save();
    ctx.translate(tieX, tieY);
    ctx.rotate(t * Math.PI * 6);
    pxRect(ctx, -8, -3, 16, 6, "#dc2626");
    pxRect(ctx, -4, -2, 6, 4, "#991b1b");
    ctx.restore();
    return;
  }

  if (armory.subScene === "robo_dress") {
    // Full hero Pavel in exact in-game vz. 95 uniform
    const heroSprite =
      armory.warpaintProgress > 0.35 ? bank.act2.pavelVz95Warpaint : bank.act2.pavelVz95Base;
    const hw = Math.round(heroSprite.width * 1.45);
    const hh = Math.round(heroSprite.height * 1.45);
    const hx = 240 - Math.round(hw / 2);
    const hy = 72;
    ctx.drawImage(heroSprite, hx, hy, hw, hh);

    // Tactical vest clamping onto chest
    if (armory.vestSnapProgress > 0.1) {
      const vest = bank.act2.tacticalVest;
      const vw = Math.round(vest.width * 1.45);
      const vh = Math.round(vest.height * 1.45);
      const snapSlide = Math.round((1 - Math.min(1, armory.vestSnapProgress)) * 34);
      ctx.drawImage(vest, 240 - Math.round(vw / 2) - snapSlide, hy + 46, vw, vh);
    }

    // Multi-jointed steel servo arms physically delivering gear
    const reach = Math.round(Math.sin(armory.roboArmPhase * Math.PI * 2) * 24);
    drawLimb(ctx, 0, 118, 108 + reach, 102, 10, "#475569");
    drawLimb(ctx, 108 + reach, 102, 164 + reach, 128, 7, "#64748b");
    pxRect(ctx, 158 + reach, 120, 14, 16, "#f59e0b");

    drawLimb(ctx, 480, 118, 372 - reach, 102, 10, "#475569");
    drawLimb(ctx, 372 - reach, 102, 316 - reach, 128, 7, "#64748b");
    pxRect(ctx, 308 - reach, 120, 14, 16, "#f59e0b");

    // Untouched silver hair & mustache *CINK!* gleam
    if (armory.hairCinkAlpha > 0.05) {
      ctx.save();
      ctx.globalAlpha = armory.hairCinkAlpha;
      pxRect(ctx, 256, 70, 3, 18, "#ffffff");
      pxRect(ctx, 248, 78, 18, 3, "#ffffff");
      pxRect(ctx, 214, 102, 3, 14, VZ95_PALETTE.goldHi);
      pxRect(ctx, 208, 108, 14, 3, VZ95_PALETTE.goldHi);
      ctx.restore();
    }

    if (armory.bootsStompProgress > 0.1 && armory.vestSnapProgress < 0.1) {
      drawComicBurst(ctx, 126, 214, "BUM!", "#facc15", INK, 1.0);
    } else if (armory.vestSnapProgress > 0.1 && armory.warpaintProgress < 0.2) {
      drawComicBurst(ctx, 354, 134, "KLIK-KLAK!", "#00f5d4", INK, 0.95);
    } else if (armory.hairCinkAlpha > 0.1) {
      drawComicBurst(ctx, 336, 86, "CINK!", "#ffffff", INK, 0.95);
    }
    return;
  }

  // Secret Backlit NATO/Czech Armory Wall + CZ BREN 2 + Mag Slam + Parachute + Mug & Schnitzel
  const wallH = Math.round(142 * armory.arsenalOpenProgress);
  pxRect(ctx, 74, 60, 332, wallH, "#0f172a");
  pxRect(ctx, 80, 66, 320, Math.max(0, wallH - 12), "#042f2e");
  if (wallH > 60) {
    for (let wy = 84; wy <= 156; wy += 36) {
      pxRect(ctx, 100, wy, 76, 6, "#475569");
      pxRect(ctx, 304, wy, 76, 6, "#475569");
    }
  }

  // Golden aura behind Pavel on CZ BREN 2 pickup
  if (armory.brenAuraAlpha > 0.05) {
    ctx.save();
    ctx.globalAlpha = armory.brenAuraAlpha * (0.65 + 0.25 * Math.sin(state.timeSec * 14));
    pxRect(ctx, 174, 72, 132, 138, "#f59e0b");
    pxRect(ctx, 192, 82, 96, 118, VZ95_PALETTE.goldHi);
    ctx.restore();
  }

  // Parachute pack behind shoulders
  if (armory.parachuteProgress > 0.15) {
    const pack = bank.act2.parachutePack;
    ctx.drawImage(pack, 184, 96, Math.round(pack.width * 1.35), Math.round(pack.height * 1.35));
  }

  const heroSprite = bank.act2.pavelVz95Warpaint;
  const hw = Math.round(heroSprite.width * 1.45);
  const hh = Math.round(heroSprite.height * 1.45);
  const hx = 240 - Math.round(hw / 2);
  const hy = 74;
  ctx.drawImage(heroSprite, hx, hy, hw, hh);
  const vest = bank.act2.tacticalVest;
  ctx.drawImage(
    vest,
    240 - Math.round((vest.width * 1.45) / 2),
    hy + 46,
    Math.round(vest.width * 1.45),
    Math.round(vest.height * 1.45),
  );

  // CZ BREN 2 + animated magazine insertion (*ČK-ČAK!*)
  if (armory.brenRaiseProgress > 0.05) {
    const gunY = Math.round(134 + (1 - armory.brenRaiseProgress) * 32);
    const bren = bank.act2.czBren2;
    ctx.drawImage(bren, 182, gunY, bren.width, bren.height);
    const magDrop = Math.round((1 - armory.magSlamProgress) * 18);
    ctx.drawImage(bank.act2.czBren2Mag, 232, gunY + 18 + magDrop, 22, 22);
  }

  // Plecháček & Řízek v alobalu clipped to vest
  if (armory.mugSchnitzelProgress > 0.15) {
    ctx.drawImage(bank.act2.tinMug, 198, 168, 24, 24);
    ctx.drawImage(bank.act2.foilSchnitzel, 256, 170, 28, 20);
  }

  if (armory.legendaryBannerAlpha > 0.05) {
    ctx.save();
    ctx.globalAlpha = armory.legendaryBannerAlpha;
    pxRect(ctx, 26, 66, 428, 34, INK);
    pxRect(ctx, 28, 68, 424, 30, "#92400e");
    pxRect(ctx, 30, 70, 420, 2, VZ95_PALETTE.goldHi);
    ctx.fillStyle = VZ95_PALETTE.goldHi;
    ctx.textAlign = "center";
    ctx.font = 'bold 14px "Pixelify Sans", monospace';
    ctx.fillText("LEGENDARY WEAPON ACQUIRED: CZ BREN 2", DEMO_MOVIE_WIDTH / 2, 88);
    ctx.restore();
  }

  if (armory.magSlamProgress > 0.1 && armory.parachuteProgress < 0.2) {
    drawComicBurst(ctx, 354, 152, "ČK-ČAK!", "#fde047", INK, 1.0);
  }
}

function renderDramaticCloseup(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
) {
  const { armory } = state;

  // Dark cargo bay backdrop -> cracks open to Ukrainian blue & gold sky on jumpRampProgress!
  pxRect(ctx, 0, 0, DEMO_MOVIE_WIDTH, DEMO_MOVIE_HEIGHT, "#09070a");
  pxRect(ctx, 0, 140, DEMO_MOVIE_WIDTH, 130, "#1c0a0d");

  // Rear Cargo Ramp + Ukrainian Sky + Flashing Jump Light (Story Handoff to Mission 1!)
  if (armory.jumpRampProgress > 0.02) {
    const gap = Math.round(armory.jumpRampProgress * 110);
    pxRect(ctx, 40, 24, 400, gap, "#0057b7");
    pxRect(ctx, 40, 24 + Math.round(gap * 0.6), 400, Math.round(gap * 0.4), "#ffd60a");
    // Wind speed streaks rushing past open ramp
    for (let w = 0; w < 6; w++) {
      const wy = 32 + w * 16;
      const wx = 50 + ((w * 73 + Math.floor(state.timeSec * 360)) % 360);
      if (wy < 24 + gap) pxRect(ctx, wx, wy, 36, 2, "#bae6fd");
    }
  }

  // Overhead Jump Light (Red -> Green on *KLAK!*)
  pxRect(ctx, 224, 52, 32, 14, INK);
  pxRect(ctx, 226, 54, 28, 10, armory.jumpLightGreen ? "#22c55e" : "#dc2626");

  // Hero Portrait Close-Up
  ctx.save();
  ctx.translate(DEMO_MOVIE_WIDTH / 2, 148);

  // Broad vz. 95 shoulders & red-black flannel collar wink
  pxRect(ctx, -110, 44, 220, 90, INK);
  pxRect(ctx, -104, 48, 208, 86, VZ95_PALETTE.camoMid);
  pxRect(ctx, -28, 44, 56, 16, VZ95_PALETTE.flannelRed);
  pxRect(ctx, -12, 44, 8, 16, VZ95_PALETTE.flannelBlack);
  pxRect(ctx, 6, 44, 8, 16, VZ95_PALETTE.flannelBlack);

  // Close-up head
  pxRect(ctx, -64, -84, 128, 134, INK);
  pxRect(ctx, -58, -76, 116, 120, VZ95_PALETTE.skinLight);
  pxRect(ctx, -44, -68, 88, 42, VZ95_PALETTE.skinHi);
  pxRect(ctx, -66, -96, 132, 34, VZ95_PALETTE.silverPure);
  pxRect(ctx, -60, -90, 120, 24, "#e2e8f0");
  // Cheek war paint
  pxRect(ctx, -48, -10, 28, 10, "#1f2d14");
  pxRect(ctx, 20, -10, 28, 10, "#1f2d14");
  // Untouched silver mustache & beard
  pxRect(ctx, -38, 14, 76, 20, VZ95_PALETTE.silverMid);
  pxRect(ctx, -28, 18, 56, 10, VZ95_PALETTE.silverPure);

  // Large Black Aviators reflecting Flames + Empty Mushroom Basket + Crying Dumpling!
  pxRect(ctx, -56, -48, 52, 32, "#020408");
  pxRect(ctx, 4, -48, 52, 32, "#020408");
  pxRect(ctx, -4, -42, 8, 6, VZ95_PALETTE.goldHi);

  const flick = Math.floor(armory.reflectionPhase * 4) % 2;
  // Left lens: flames + pre-baked outlined Mushroom Basket
  pxRect(ctx, -50, -32 - flick * 2, 10, 14, "#f97316");
  pxRect(ctx, -42, -36 + flick * 2, 8, 16, VZ95_PALETTE.goldHi);
  ctx.drawImage(bank.act2.reflectionBasket, -34, -42, 24, 22);

  // Right lens: flames + pre-baked outlined Crying Dumpling
  pxRect(ctx, 8, -34 + flick * 2, 10, 14, "#f97316");
  ctx.drawImage(bank.act2.reflectionDumpling, 20, -42, 28, 22);

  ctx.restore();

  if (armory.safetyKlakAlpha > 0.05) {
    drawComicBurst(ctx, 378, 106, "KLAK!", "#fde047", INK, 1.25);
  }
}

function renderTopArcadeHud(ctx: CanvasRenderingContext2D, state: DemoMovieState) {
  const { armory } = state;
  if (!armory.hudVisible) return;

  const locale = getLocale();
  const diplomacyLabel = pick(DEMO_EXTRA_COPY.diplomacyLabel, locale);
  const tacticalLabel = pick(DEMO_EXTRA_COPY.tacticalModeLabel, locale);

  ctx.save();
  if (armory.hudDimmed) ctx.globalAlpha = 0.35;

  if (armory.readyToDeploy) {
    const pulse = armory.readyFlash > 0.5;
    pxRect(ctx, 90, 22, 300, 30, INK);
    pxRect(ctx, 92, 24, 296, 26, pulse ? "#dc2626" : "#7f1d1d");
    pxRect(ctx, 94, 26, 292, 2, "#fca5a5");
    ctx.fillStyle = pulse ? "#ffffff" : VZ95_PALETTE.goldHi;
    ctx.textAlign = "center";
    ctx.font = 'bold 18px "Pixelify Sans", monospace';
    ctx.fillText("READY TO DEPLOY!", DEMO_MOVIE_WIDTH / 2, 43);
    ctx.restore();
    return;
  }

  // Left pill: DIPLOMACIE: 0 %
  pxRect(ctx, 14, 20, 212, 26, INK);
  pxRect(ctx, 16, 22, 208, 22, "#1c0b0e");
  pxRect(ctx, 20, 36, 200, 4, "#450a0a");
  ctx.fillStyle = "#f87171";
  ctx.font = 'bold 12px "Pixelify Sans", monospace';
  ctx.fillText(`${diplomacyLabel}: 0 %`, 22, 33);

  // Right pill: TAKTICKÝ REŽIM surging 0% -> 100%
  const barX = 248;
  const barW = 216;
  pxRect(ctx, barX, 20, barW, 26, INK);
  pxRect(ctx, barX + 2, 22, barW - 4, 22, "#09191c");
  const fillW = Math.round(((barW - 12) * armory.tacticalModePct) / 100);
  pxRect(ctx, barX + 6, 35, barW - 12, 6, "#164e63");
  if (fillW > 0) {
    pxRect(
      ctx,
      barX + 6,
      35,
      fillW,
      6,
      armory.tacticalModePct >= 99 ? VZ95_PALETTE.goldHi : "#00f5d4",
    );
  }
  ctx.fillStyle = Math.floor(state.timeSec * 8) % 2 === 0 ? "#00f5d4" : "#ffffff";
  ctx.fillText(`${tacticalLabel}: ${armory.tacticalModePct} %`, barX + 8, 33);

  ctx.restore();
}

function drawFieryDialogueBox(
  ctx: CanvasRenderingContext2D,
  state: DemoMovieState,
  reducedMotion: boolean,
) {
  const bubble = state.speechBubble;
  if (!bubble || bubble.alpha <= 0.02) return;

  const jitterX = reducedMotion ? 0 : Math.round(Math.sin(state.timeSec * 48) * 1.5);
  const jitterY = reducedMotion ? 0 : Math.round(Math.cos(state.timeSec * 57) * 1.5);

  const bx = 24;
  const by = 180;
  const bw = DEMO_MOVIE_WIDTH - 48;
  const bh = 54;

  ctx.save();
  ctx.globalAlpha = bubble.alpha;

  pxRect(ctx, bx - 2, by - 2, bw + 4, bh + 4, "#dc2626");
  pxRect(ctx, bx, by, bw, bh, "#140709");
  pxRect(ctx, bx + 2, by + 2, bw - 4, 2, "#f97316");

  pxRect(ctx, bx + 10, by - 12, 110, 14, "#dc2626");
  ctx.fillStyle = VZ95_PALETTE.goldHi;
  ctx.font = 'bold 11px "Pixelify Sans", monospace';
  ctx.fillText(bubble.speaker, bx + 18, by - 2);

  const shown = bubble.text.slice(0, bubble.visibleChars);
  ctx.font = 'bold 14px "Pixelify Sans", monospace';
  ctx.fillStyle = "#f97316";
  ctx.fillText(shown, bx + 14 + jitterX, by + 32 + jitterY, bw - 28);
  ctx.fillStyle = VZ95_PALETTE.goldHi;
  ctx.fillText(shown, bx + 13 + jitterX, by + 31 + jitterY, bw - 28);

  ctx.restore();
}

export function renderDemoMovieAct2World(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
) {
  switch (state.armory.subScene) {
    case "aisle":
      renderAisleAndDoor(ctx, bank, state);
      break;
    case "pushups":
    case "barbell":
    case "bike":
      renderWorkoutMontage(ctx, bank, state);
      break;
    case "suit_rip":
    case "robo_dress":
    case "arsenal":
      renderGearAndArsenal(ctx, bank, state);
      break;
    case "closeup":
      renderDramaticCloseup(ctx, bank, state);
      break;
  }
}

export function renderDemoMovieAct2Overlay(
  ctx: CanvasRenderingContext2D,
  state: DemoMovieState,
  reducedMotion = false,
) {
  renderTopArcadeHud(ctx, state);
  drawFieryDialogueBox(ctx, state, reducedMotion);
}
