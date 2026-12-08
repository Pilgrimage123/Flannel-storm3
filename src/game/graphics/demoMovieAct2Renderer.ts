import { DEMO_MOVIE_HD_HEIGHT, DEMO_MOVIE_HD_WIDTH, type DemoMovieState } from "../demoMovie";
import { getLocale, pick } from "../i18n";
import { DEMO_EXTRA_COPY } from "../i18n/demo";
import { VZ95_PALETTE } from "./demoMovieAct2Sprites";
import {
  drawArcadeSpeedlines,
  drawBeveledArcadePlate,
  drawStarburstImpact,
  fillPixelEllipse,
  INK,
  px,
  SOR_INK,
} from "./demoMoviePixelArt";
import type { DemoMovieSpriteBank } from "./demoMovieRenderer";

function drawShadedLimb(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  width: number,
  fill: string,
  highlight?: string,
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

  if (highlight) {
    ctx.strokeStyle = highlight;
    ctx.lineWidth = Math.max(2, Math.round(width * 0.34));
    ctx.beginPath();
    ctx.moveTo(x0 - 1, y0 - 1);
    ctx.lineTo(x1 - 1, y1 - 1);
    ctx.stroke();
  }
  ctx.restore();
}

function drawComicBurstHD(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  fill: string,
  textCol: string,
  scale = 1,
) {
  ctx.save();
  const fontSize = Math.round(18 * scale);
  ctx.font = `bold ${fontSize}px "Pixelify Sans", monospace`;
  const tw = Math.ceil(ctx.measureText(text).width) + 26;
  const th = Math.round(30 * scale);
  const bx = Math.round(cx - tw / 2);
  const by = Math.round(cy - th / 2);
  px(ctx, bx + 3, by + 3, tw, th, "rgba(0,0,0,0.48)");
  px(ctx, bx - 2, by - 2, tw + 4, th + 4, INK);
  px(ctx, bx, by, tw, th, fill);
  px(ctx, bx + 2, by + 2, tw - 4, 3, "#ffffff");
  px(ctx, bx + 2, by + th - 3, tw - 4, 2, "rgba(0,0,0,0.22)");
  ctx.fillStyle = textCol;
  ctx.textAlign = "center";
  ctx.fillText(text, cx, by + th - Math.round(8 * scale));
  ctx.restore();
}

function drawArticulatedSpriteLimb(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  originX: number,
  originY: number,
  baseLen: number,
  flipY = false,
) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return;
  const ang = Math.atan2(dy, dx);
  const scaleX = dist / baseLen;
  ctx.save();
  ctx.translate(x0, y0);
  ctx.rotate(ang);
  ctx.scale(scaleX, flipY ? -1 : 1);
  ctx.drawImage(sprite, -originX, -originY);
  ctx.restore();
}

function renderAisleAndDoorHD(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
) {
  const { armory } = state;
  const locale = getLocale();
  const signText = pick(DEMO_EXTRA_COPY.neonDoorSign, locale);

  // 1. Pre-baked 640x360 Golden-Hour Presidential Jet Corridor matching Act 1
  ctx.drawImage(bank.act2.corridorBackdrop, 0, 0);

  // 2. Deep Emerald Armory Interior Glow inside Blast Door Recess (x: 218..422, y: 98..238)
  if (armory.doorOpenProgress > 0.04) {
    const glow = Math.min(1, armory.doorOpenProgress * 1.4);
    px(ctx, 218, 98, 204, 140, "#032221");
    px(ctx, 232, 106, 176, 128, "#064e3b");
    px(ctx, 254, 114, 132, 116, "#0f766e");
    px(ctx, 282, 124, 76, 100, "#14b8a6");
    // Perspective interior armory floor & glowing side lights
    px(ctx, 218, 224, 204, 14, "#042f2e");
    px(ctx, 246, 226, 148, 12, "#0d9488");
    // Subtle backlit weapon rack bars inside secret vault
    for (let wy = 132; wy <= 204; wy += 24) {
      px(ctx, 246, wy, 148, 4, "#05191a");
      px(ctx, 256, wy - 6, 36, 5, "#115e59");
      px(ctx, 348, wy - 6, 36, 5, "#115e59");
    }
    // Volumetric emerald light spilling across the crimson corridor carpet threshold
    ctx.save();
    ctx.globalAlpha = 0.24 * glow;
    ctx.fillStyle = "#2dd4bf";
    ctx.beginPath();
    ctx.moveTo(222, 238);
    ctx.lineTo(418, 238);
    ctx.lineTo(458, 282);
    ctx.lineTo(182, 282);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 3. Flickering Beveled Neon Sign above Blast Door
  ctx.save();
  ctx.globalAlpha = armory.neonFlicker;
  px(ctx, 174, 58, 292, 32, INK);
  px(ctx, 176, 60, 288, 28, "#2a0815");
  px(ctx, 178, 62, 284, 24, "#18040b");
  ctx.strokeStyle = armory.neonFlicker > 0.7 ? "#fb7185" : "#9f1239";
  ctx.lineWidth = 2;
  ctx.strokeRect(177, 61, 286, 26);
  for (const [rx, ry] of [
    [181, 64],
    [457, 64],
    [181, 82],
    [457, 82],
  ]) {
    px(ctx, rx, ry, 2, 2, "#94a3b8");
  }
  ctx.fillStyle = armory.neonFlicker > 0.7 ? "#ff4d6d" : "#be123c";
  ctx.textAlign = "center";
  ctx.font = 'bold 16px "Pixelify Sans", monospace';
  ctx.fillText(signText, DEMO_MOVIE_HD_WIDTH / 2, 80, 274);
  ctx.restore();

  // 4. Hydraulic Armored Blast Door Sliding Upward
  const liftY = Math.round(armory.doorOpenProgress * 134);
  const doorH = Math.max(6, 140 - liftY);
  const drawBlastDoorLeaf = () => {
    px(ctx, 218, 98, 204, doorH, INK);
    px(ctx, 222, 100, 196, Math.max(2, doorH - 4), "#475569");
    px(ctx, 224, 102, 192, Math.max(1, Math.min(6, doorH - 6)), "#64748b");
    if (doorH > 26) {
      px(ctx, 319, 102, 2, doorH - 8, "#1e293b");
      const barY = 98 + Math.floor(doorH / 2) - 4;
      px(ctx, 222, barY, 196, 8, "#090d16");
      for (let hx = 224; hx < 412; hx += 18) {
        px(ctx, hx, barY + 1, 10, 6, "#eab308");
      }
      for (let rx = 230; rx <= 406; rx += 22) {
        px(ctx, rx, 106, 4, 4, "#94a3b8");
        px(ctx, rx + 1, 107, 2, 2, "#e2e8f0");
      }
    }
  };
  drawBlastDoorLeaf();

  // 5. 3-Stage Smooth Walk-Through-Door Choreography:
  //    (a) Approach down aisle with smooth 8-frame distance-driven stride
  //    (b) Pause composed in stationary stance while blast door slides open (zero running in place!)
  //    (c) Stride physically THROUGH the open doorway into the glowing emerald secret armory!
  const enteringDoor = armory.doorEnterProgress > 0.01;
  const approaching = armory.aisleWalkProgress < 0.985;

  let pavelSprite: HTMLCanvasElement;
  let pScale: number;
  let footY: number;
  let pAlpha = 1;

  if (enteringDoor) {
    const enter = armory.doorEnterProgress;
    const frameIdx = Math.floor(enter * 18) % bank.act2.pavelBackWalk.length;
    pavelSprite = bank.act2.pavelBackWalk[frameIdx]!;
    pScale = 0.78 - enter * 0.34;
    footY = 252 - enter * 26;
    // Fade smoothly into bright emerald interior mist right before the hard cut to workout
    pAlpha = enter > 0.76 ? Math.max(0.08, 1 - (enter - 0.76) / 0.24) : 1;
  } else if (approaching) {
    const frameIdx = Math.floor(armory.aisleWalkProgress * 22) % bank.act2.pavelBackWalk.length;
    pavelSprite = bank.act2.pavelBackWalk[frameIdx]!;
    pScale = 1.24 - armory.aisleWalkProgress * 0.46;
    footY = 338 - armory.aisleWalkProgress * 86;
  } else {
    pavelSprite = bank.act2.pavelBackStand;
    pScale = 0.78;
    footY = 252;
  }

  const dw = Math.round(pavelSprite.width * pScale);
  const dh = Math.round(pavelSprite.height * pScale);
  const drawX = Math.round(320 - dw / 2);
  const drawY = Math.round(footY - dh);

  ctx.save();
  if (enteringDoor && armory.doorEnterProgress > 0.16) {
    // Clip cleanly inside the open doorway recess so bulkhead jambs & lintel occlude Pavel authentically!
    ctx.beginPath();
    ctx.rect(218, 98 + doorH, 204, 254 - (98 + doorH));
    ctx.clip();
  }
  ctx.globalAlpha = pAlpha;
  fillPixelEllipse(
    ctx,
    320,
    Math.round(footY - 2),
    Math.round(dw * 0.34),
    Math.max(3, Math.round(7 * pScale)),
    "rgba(5,7,12,0.5)",
  );
  ctx.drawImage(pavelSprite, drawX, drawY, dw, dh);
  // Subtle emerald backlighting rim glow as Pavel crosses the threshold into the vault
  if (enteringDoor) {
    ctx.globalAlpha = Math.min(0.45, armory.doorEnterProgress * 0.55);
    fillPixelEllipse(
      ctx,
      320,
      Math.round(footY - dh * 0.48),
      Math.round(dw * 0.46),
      Math.round(dh * 0.48),
      "#2dd4bf",
    );
  }
  ctx.restore();

  // Keep raised blast door bottom lip in front of Pavel's head once he steps inside the threshold
  if (enteringDoor) {
    drawBlastDoorLeaf();
  }

  // 6. Brief Foreground Glimpse of Stunned 32-Bit Eva Leaning Out From Left Seat
  if (armory.aisleWalkProgress < 0.48) {
    ctx.save();
    ctx.globalAlpha = 1 - armory.aisleWalkProgress / 0.48;
    ctx.drawImage(bank.intro.evaShocked, -54, 134, 168, 174);
    ctx.restore();
  }

  // 7. Smooth Non-Wrapping Volumetric Hydraulic Steam Plumes + *PŠŠŠT!*
  if (armory.smokeAlpha > 0.02) {
    const steamAge = Math.max(0, state.timeSec - 56.2);
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const lane = Math.floor(i / 2);
      const life = Math.max(0, Math.min(1, (steamAge - lane * 0.07) / 1.45));
      if (life <= 0 || life >= 1) continue;
      const easeOut = 1 - Math.pow(1 - life, 2);
      const sx = Math.round(320 + side * (72 + easeOut * (56 + lane * 14)));
      const sy = Math.round(230 - easeOut * (62 + (lane % 4) * 20) + Math.sin(life * 5 + i) * 5);
      const rx = Math.round(14 + easeOut * (16 + (lane % 3) * 6));
      const ry = Math.round(9 + easeOut * (10 + (lane % 2) * 4));
      ctx.globalAlpha = Math.min(0.88, armory.smokeAlpha * Math.sin(life * Math.PI));
      fillPixelEllipse(ctx, sx, sy + 2, rx, ry, "#94a3b8");
      fillPixelEllipse(ctx, sx, sy, Math.max(3, rx - 3), Math.max(2, ry - 2), "#e2e8f0");
      fillPixelEllipse(ctx, sx - 2, sy - 2, Math.max(3, rx - 9), Math.max(2, ry - 5), "#ffffff");
    }
    ctx.restore();
    if (armory.smokeAlpha > 0.18) {
      drawComicBurstHD(ctx, 470, 178, "PŠŠŠT!", "#f8fafc", INK, 1.05);
    }
  }
}

function renderPushupFigureHD(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  dip: number,
  alpha: number,
) {
  ctx.save();
  ctx.globalAlpha = alpha;

  // Pivot around boot toes planted on gym deck at (432, 268)
  const pivotX = 432;
  const pivotY = 268;
  const tiltRad = -0.17 + dip * 0.008;

  // Articulated 32-Bit Pixel-Art Supporting Arm (shoulder -> bending elbow -> single glowing cyan finger!)
  const shX = 276;
  const shY = 200 + dip;
  const elbowX = 248 - dip * 0.55;
  const elbowY = 228 + dip * 0.42;
  const wristX = 274;
  const wristY = 254;

  // Rotated 32-bit Side-Profile Muscular Body Sprite behind arm
  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(tiltRad);
  ctx.drawImage(bank.act2.pavelPushupBody, -210, -82);
  ctx.restore();

  // Articulated anatomical pixel-art forearm & upper arm
  drawArticulatedSpriteLimb(
    ctx,
    bank.act2.muscularForearmFist,
    elbowX,
    elbowY,
    wristX,
    wristY,
    9,
    15,
    43,
    false,
  );
  drawArticulatedSpriteLimb(
    ctx,
    bank.act2.muscularUpperArm,
    shX,
    shY,
    elbowX,
    elbowY,
    9,
    16,
    40,
    true,
  );

  // Single glowing titanium/cyan index finger supporting Pavel's full body weight!
  px(ctx, wristX - 2, wristY + 4, 7, 12, INK);
  px(ctx, wristX - 1, wristY + 5, 5, 10, "#00f5d4");
  px(ctx, wristX, wristY + 6, 2, 6, "#ffffff");

  ctx.restore();
}

function renderWorkoutMontageHD(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
  reducedMotion = false,
) {
  const { armory } = state;
  const t = state.timeSec;

  // 1. Pre-baked 640x360 Streets-of-Rage-2 Neon Gym Backdrop
  ctx.drawImage(bank.act2.gymBackdrop, 0, 0);

  // Dynamic diagonal neon arcade speed lines streaking behind Pavel
  drawArcadeSpeedlines(
    ctx,
    0,
    0,
    DEMO_MOVIE_HD_WIDTH,
    270,
    "#22d3ee",
    t * 2.4,
    "diagonal",
    0.75,
    reducedMotion,
  );
  drawArcadeSpeedlines(
    ctx,
    0,
    0,
    DEMO_MOVIE_HD_WIDTH,
    270,
    "#ec4899",
    t * 1.9 + 0.4,
    "horizontal",
    0.45,
    reducedMotion,
  );

  // Rising electric/fiery aura sparks around Pavel
  if (!reducedMotion) {
    for (let s = 0; s < 10; s++) {
      const sx = 240 + ((s * 39 + Math.floor(t * 90)) % 160);
      const sy = 266 - ((Math.floor(t * 140) + s * 27) % 150);
      px(ctx, sx, sy, 3, 6, s % 2 === 0 ? "#22d3ee" : "#fde047");
    }
  }

  if (armory.subScene === "pushups") {
    const dip = armory.pushupPhase * 22;
    const prevDip1 = (0.5 - 0.5 * Math.cos((t - 60.0 - 0.025) * Math.PI * 9)) * 22;
    const prevDip2 = (0.5 - 0.5 * Math.cos((t - 60.0 - 0.05) * Math.PI * 9)) * 22;

    // Ground contact shadow
    fillPixelEllipse(ctx, 340, 276, 120, 10, "rgba(5, 4, 12, 0.55)");

    // Smooth velocity-matched afterimage trails + crisp hero figure
    renderPushupFigureHD(ctx, bank, prevDip2, 0.16);
    renderPushupFigureHD(ctx, bank, prevDip1, 0.3);
    renderPushupFigureHD(ctx, bank, dip, 1.0);

    // Floor shockwave dust ring around single finger at bottom of rep
    if (armory.pushupPhase > 0.72) {
      const dustAlpha = (armory.pushupPhase - 0.72) / 0.28;
      ctx.save();
      ctx.globalAlpha = dustAlpha;
      px(ctx, 238, 270, 74, 4, "#f8fafc");
      px(ctx, 252, 267, 46, 2, "#00f5d4");
      ctx.restore();
    }

    if (armory.pushupCount >= 45) {
      drawStarburstImpact(ctx, 146, 114, 52, 34, 12, "#fde047", "#ef4444", SOR_INK);
    }
    drawComicBurstHD(ctx, 146, 114, `${armory.pushupCount} / 50`, VZ95_PALETTE.goldHi, INK, 1.08);
    const popY1 = Math.round(176 - ((t * 68) % 58));
    const popY2 = Math.round(210 - (((t + 0.35) * 68) % 58));
    ctx.font = 'bold 22px "Pixelify Sans", monospace';
    ctx.fillStyle = INK;
    ctx.fillText("+10 STR", 404, popY1 + 2);
    ctx.fillText("+25 STAMINA", 494, popY2 + 2);
    ctx.fillStyle = "#4ade80";
    ctx.fillText("+10 STR", 402, popY1);
    ctx.fillText("+25 STAMINA", 492, popY2);
    return;
  }

  if (armory.subScene === "barbell") {
    const liftY = armory.barbellLiftPhase * 34;
    const base = bank.act2.pavelMuscularBase;
    const pxPos = Math.round(DEMO_MOVIE_HD_WIDTH / 2 - base.width / 2);
    const pyPos = 96;

    fillPixelEllipse(ctx, 320, 310, 68, 11, "rgba(5, 4, 12, 0.55)");
    ctx.drawImage(base, pxPos, pyPos);

    const barY = Math.round(122 - liftY);
    const elbowY = 172 - liftY * 0.45;
    const shY = pyPos + 78;

    // Articulated 32-Bit Pixel-Art Muscular Arms Lifting the Knurled Olympic Barbell
    // Left arm (shoulder 280,174 -> elbow 234,elbowY -> hand 244,barY+4)
    drawArticulatedSpriteLimb(
      ctx,
      bank.act2.muscularUpperArm,
      280,
      shY,
      234,
      elbowY,
      9,
      16,
      40,
      true,
    );
    drawArticulatedSpriteLimb(
      ctx,
      bank.act2.muscularForearmFist,
      234,
      elbowY,
      244,
      barY + 4,
      9,
      15,
      43,
      false,
    );
    // Right arm (shoulder 360,174 -> elbow 406,elbowY -> hand 396,barY+4)
    drawArticulatedSpriteLimb(
      ctx,
      bank.act2.muscularUpperArm,
      360,
      shY,
      406,
      elbowY,
      9,
      16,
      40,
      false,
    );
    drawArticulatedSpriteLimb(
      ctx,
      bank.act2.muscularForearmFist,
      406,
      elbowY,
      396,
      barY + 4,
      9,
      15,
      43,
      true,
    );

    // Knurled Chrome Olympic Barbell Shaft + Collars
    px(ctx, 100, barY - 1, 440, 9, INK);
    px(ctx, 102, barY, 436, 7, "#cbd5e1");
    px(ctx, 102, barY + 1, 436, 2, "#ffffff");
    px(ctx, 102, barY + 5, 436, 2, "#64748b");

    // Two Ornate 32-Bit Czech Presidential Standards as Barbell Weights!
    const std = bank.act2.presidentialStandard;
    ctx.drawImage(std, 96, barY - 34);
    ctx.drawImage(std, 474, barY - 34);

    // Gripping finger wraps clamped over top of shaft
    for (const gx of [235, 387]) {
      px(ctx, gx, barY - 4, 18, 13, INK);
      px(ctx, gx + 2, barY - 2, 14, 9, "#f8ccb0");
      px(ctx, gx + 4, barY + 2, 10, 2, "#a35b39");
    }

    // Heroic Shoulder Sparks & Sweat Droplets
    for (let i = 0; i < 10; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const sx = 320 + side * (56 + ((i * 23 + Math.floor(t * 96)) % 52));
      const sy = 158 - ((i * 17 + Math.floor(t * 84)) % 44);
      px(ctx, sx, sy, 6, 6, i % 2 === 0 ? VZ95_PALETTE.goldHi : "#38bdf8");
      px(ctx, sx + 1, sy + 1, 2, 2, "#ffffff");
    }
    return;
  }

  // 3. Stationary Ergometer Bike with Spinning Spoked Chrome Flywheel, Clothed Pedaling Pavel & Flames!
  const pedalAng = t * (12 + armory.bikeSpeed * 16);
  const fwX = 362;
  const fwY = 234;
  const crankX = 310;
  const crankY = 240;

  fillPixelEllipse(ctx, 326, 276, 98, 11, "rgba(5, 4, 12, 0.55)");

  // Ergometer Heavy Tubular Steel Base & Frame
  drawShadedLimb(ctx, 250, 264, 404, 264, 12, "#1e293b", "#475569");
  drawShadedLimb(ctx, 266, 204, crankX, crankY, 10, "#334155", "#64748b");
  drawShadedLimb(ctx, crankX, crankY, 376, 174, 10, "#334155", "#64748b");
  drawShadedLimb(ctx, crankX, crankY, fwX, fwY, 8, "#475569", "#94a3b8");

  // Ergonomic Racing Saddle & Handlebars
  px(ctx, 244, 194, 42, 12, INK);
  px(ctx, 246, 196, 38, 8, "#0f172a");
  px(ctx, 250, 197, 24, 3, "#334155");
  px(ctx, 360, 166, 32, 10, INK);
  px(ctx, 362, 168, 28, 6, "#94a3b8");

  // Glowing Emerald Biometric Console
  px(ctx, 366, 128, 64, 38, INK);
  px(ctx, 368, 130, 60, 34, "#1e293b");
  px(ctx, 372, 134, 52, 26, "#064e3b");
  px(ctx, 376, 140, 44, 5, "#4ade80");
  px(ctx, 376, 149, Math.round(16 + armory.bikeSpeed * 28), 6, "#00f5d4");

  // Spinning Chrome Spoked Flywheel
  ctx.save();
  ctx.translate(fwX, fwY);
  ctx.rotate(pedalAng);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.stroke();
  for (let sp = 0; sp < 4; sp++) {
    ctx.rotate(Math.PI / 4);
    px(ctx, -26, -2, 52, 4, "#94a3b8");
    px(ctx, -26, -1, 52, 1, "#f8fafc");
  }
  fillPixelEllipse(ctx, 0, 0, 7, 7, "#334155");
  fillPixelEllipse(ctx, 0, 0, 3, 3, "#f8fafc");
  ctx.restore();

  // Seated Pedaling Muscular Pavel wearing DARK ATHLETIC TRAINING SHORTS (zero bare butt!)
  const leanBob = Math.sin(pedalAng * 2) * 2.2;
  const hipX = 272;
  const hipY = 194 + leanBob;

  // Far Articulating Leg (dark training shorts thigh + athletic calf + trainer shoe)
  const p1X = crankX + Math.cos(pedalAng) * 19;
  const p1Y = crankY + Math.sin(pedalAng) * 17;
  const k1X = (hipX + p1X) / 2 + 18;
  const k1Y = (hipY + p1Y) / 2 - 16;
  drawShadedLimb(ctx, hipX, hipY, k1X, k1Y, 15, "#0f172a", "#1e293b");
  drawShadedLimb(ctx, k1X, k1Y, p1X, p1Y, 11, "#a35b39", "#cf845d");
  px(ctx, Math.round(p1X) - 7, Math.round(p1Y) - 6, 10, 5, "#e2e8f0"); // athletic sock
  px(ctx, Math.round(p1X) - 8, Math.round(p1Y) - 2, 18, 8, "#030712"); // dark trainer

  // Pre-baked 32-Bit Clothed Leaning Upper Body + Shorts covering Pelvis & Glutes on Saddle!
  ctx.drawImage(bank.act2.pavelBikeUpper, 232, Math.round(84 + leanBob));

  // Near Articulating Leg (dark shorts thigh seamlessly continuing from shorts cuff + sculpted calf)
  const p2X = crankX + Math.cos(pedalAng + Math.PI) * 19;
  const p2Y = crankY + Math.sin(pedalAng + Math.PI) * 17;
  const k2X = (hipX + p2X) / 2 + 20;
  const k2Y = (hipY + p2Y) / 2 - 16;
  const shortHemX = hipX + (k2X - hipX) * 0.72;
  const shortHemY = hipY + (k2Y - hipY) * 0.72;
  // Lower knee + muscular calf
  drawShadedLimb(ctx, shortHemX, shortHemY, k2X, k2Y, 13, "#e9a984", "#f8ccb0");
  drawShadedLimb(ctx, k2X, k2Y, p2X, p2Y, 12, "#e9a984", "#f8ccb0");
  // Dark tactical athletic shorts leg covering upper thigh seamlessly over hip
  drawShadedLimb(ctx, hipX, hipY, shortHemX, shortHemY, 16, "#1e293b", "#334155");
  // Crisp white athletic sock & black-accented running shoe on near pedal
  px(ctx, Math.round(p2X) - 7, Math.round(p2Y) - 6, 10, 5, "#f8fafc");
  px(ctx, Math.round(p2X) - 8, Math.round(p2Y) - 2, 19, 8, "#030712");
  px(ctx, Math.round(p2X) - 5, Math.round(p2Y) - 1, 10, 3, "#38bdf8");

  // Smooth Multi-Layer 32-Bit Arcade Flames Engulfing Drive Chain & Flywheel!
  if (armory.bikeFlameAlpha > 0.05) {
    ctx.save();
    ctx.globalAlpha = armory.bikeFlameAlpha;
    for (let f = 0; f < 14; f++) {
      const fx = 264 + f * 10;
      const wave = 0.5 + 0.5 * Math.sin(t * 16 + f * 1.15);
      const fh = Math.round(18 + wave * 32);
      px(ctx, fx - 1, 264 - fh, 10, fh, "#dc2626");
      px(ctx, fx + 1, 264 - Math.round(fh * 0.8), 6, Math.round(fh * 0.8), "#f97316");
      px(ctx, fx + 2, 264 - Math.round(fh * 0.52), 4, Math.round(fh * 0.52), VZ95_PALETTE.goldHi);
      px(ctx, fx + 3, 264 - Math.round(fh * 0.25), 2, Math.round(fh * 0.25), "#ffffff");
    }
    ctx.restore();
  }

  if (armory.maxLevelAlpha > 0.05) {
    drawComicBurstHD(ctx, 320, 108, "MAX LEVEL!", "#f59e0b", INK, 1.48);
  }
}

function renderGearAndArsenalHD(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
  reducedMotion = false,
) {
  const { armory } = state;
  const t = state.timeSec;

  // 1. Pre-baked 640x360 Streets-of-Rage-2 Neon Armory Backdrop
  ctx.drawImage(bank.act2.armoryBackdrop, 0, 0);

  if (armory.subScene === "suit_rip") {
    // Radial crimson/gold arcade speedlines & impact starburst on suit rip
    drawArcadeSpeedlines(
      ctx,
      0,
      0,
      DEMO_MOVIE_HD_WIDTH,
      DEMO_MOVIE_HD_HEIGHT,
      "#ef4444",
      t * 3.2,
      "radial",
      0.85,
      reducedMotion,
    );
    if (!reducedMotion && armory.suitRipProgress > 0.05) {
      drawStarburstImpact(ctx, 272, 180, 118, 78, 14, "#fde047", "#ef4444", SOR_INK);
    }

    // Detailed 32-Bit Bristle Dartboard on Right Armor Wall (bullseye at 518, 150)
    ctx.drawImage(bank.act2.dartboard, 476, 108);

    // Full 32-Bit Anatomical Double-Bicep Flex Sprite Bursting the Suit Apart!
    const flexSprite = bank.act2.pavelSuitRipFlex;
    fillPixelEllipse(ctx, 272, 308, 68, 11, "rgba(5, 7, 12, 0.52)");
    ctx.drawImage(flexSprite, 272 - Math.round(flexSprite.width / 2), 96);

    // Radial Flying Charcoal Suit Shreds & Pearl Buttons
    const rip = armory.suitRipProgress;
    if (rip > 0.05) {
      const spread = Math.round(rip * 136);
      px(ctx, 218 - spread, 152 - Math.round(rip * 36), 28, 40, "#111827");
      px(ctx, 222 - spread, 156 - Math.round(rip * 36), 8, 30, "#243044");
      px(ctx, 298 + spread, 152 - Math.round(rip * 30), 28, 40, "#111827");
      px(ctx, 302 + spread, 156 - Math.round(rip * 30), 8, 30, "#243044");
      // Popping white dress-shirt buttons
      px(ctx, 258 - Math.round(rip * 72), 144 - Math.round(rip * 44), 6, 6, "#ffffff");
      px(ctx, 280 + Math.round(rip * 78), 152 - Math.round(rip * 36), 6, 6, "#ffffff");
      px(ctx, 268 - Math.round(rip * 40), 184 - Math.round(rip * 62), 5, 5, "#e2e8f0");
    }

    // Boomerang Crimson Presidential Tie Spinning 360° Straight Into Dartboard Bullseye!
    const tf = armory.tieFlyProgress;
    const tieX = Math.round(272 + tf * 246);
    const tieY = Math.round(184 - Math.sin(tf * Math.PI) * 78 - tf * 34);
    ctx.save();
    ctx.translate(tieX, tieY);
    ctx.rotate(tf * Math.PI * 6);
    px(ctx, -14, -5, 28, 10, INK);
    px(ctx, -12, -3, 24, 6, "#dc2626");
    px(ctx, -6, -2, 8, 4, "#991b1b");
    px(ctx, 4, -2, 6, 2, "#fca5a5");
    ctx.restore();
    return;
  }

  if (armory.subScene === "robo_dress") {
    // Glowing cyan vertical scanner sweep behind Pavel during gear-up
    if (!reducedMotion) {
      const scanY = 90 + Math.round((t * 180) % 210);
      px(ctx, 210, scanY, 220, 3, "#22d3ee");
      px(ctx, 230, scanY + 1, 180, 1, "#ffffff");
    }

    const heroSprite =
      armory.warpaintProgress > 0.35 ? bank.act2.pavelVz95Warpaint : bank.act2.pavelVz95Base;
    const hx = Math.round(DEMO_MOVIE_HD_WIDTH / 2 - heroSprite.width / 2);
    const hy = 90;

    fillPixelEllipse(ctx, 320, 300, 68, 11, "rgba(5, 7, 12, 0.55)");
    ctx.drawImage(heroSprite, hx, hy);

    // 32-Bit MOLLE Plate Carrier Vest Clamping Onto Chest
    if (armory.vestSnapProgress > 0.1) {
      const vest = bank.act2.tacticalVest;
      const snapSlide = Math.round((1 - Math.min(1, armory.vestSnapProgress)) * 48);
      ctx.drawImage(
        vest,
        Math.round(DEMO_MOVIE_HD_WIDTH / 2 - vest.width / 2) - snapSlide,
        hy + 56,
      );
    }

    // Multi-Jointed Brushed-Steel Hydraulic Servo Arms Delivering Gear
    const reach = Math.round(Math.sin(armory.roboArmPhase * Math.PI * 2) * 34);
    drawShadedLimb(ctx, 0, 152, 146 + reach, 134, 15, "#334155", "#64748b");
    drawShadedLimb(ctx, 146 + reach, 134, 220 + reach, 168, 11, "#475569", "#94a3b8");
    fillPixelEllipse(ctx, 146 + reach, 134, 9, 9, "#f59e0b");
    px(ctx, 212 + reach, 156, 20, 24, INK);
    px(ctx, 214 + reach, 158, 16, 20, "#f59e0b");
    px(ctx, 216 + reach, 160, 6, 16, "#fde047");

    drawShadedLimb(ctx, 640, 152, 494 - reach, 134, 15, "#334155", "#64748b");
    drawShadedLimb(ctx, 494 - reach, 134, 420 - reach, 168, 11, "#475569", "#94a3b8");
    fillPixelEllipse(ctx, 494 - reach, 134, 9, 9, "#f59e0b");
    px(ctx, 408 - reach, 156, 20, 24, INK);
    px(ctx, 410 - reach, 158, 16, 20, "#f59e0b");
    px(ctx, 412 - reach, 160, 6, 16, "#fde047");

    // Untouched Silver Hair & Mustache *CINK!* 4-Point Gleam
    if (armory.hairCinkAlpha > 0.05) {
      ctx.save();
      ctx.globalAlpha = armory.hairCinkAlpha;
      px(ctx, 342, 86, 4, 26, "#ffffff");
      px(ctx, 331, 97, 26, 4, "#ffffff");
      px(ctx, 340, 95, 8, 8, VZ95_PALETTE.goldHi);
      px(ctx, 286, 128, 4, 20, VZ95_PALETTE.goldHi);
      px(ctx, 278, 136, 20, 4, VZ95_PALETTE.goldHi);
      ctx.restore();
    }

    if (armory.bootsStompProgress > 0.1 && armory.vestSnapProgress < 0.1) {
      drawComicBurstHD(ctx, 168, 280, "BUM!", "#facc15", INK, 1.05);
    } else if (armory.vestSnapProgress > 0.1 && armory.warpaintProgress < 0.2) {
      drawComicBurstHD(ctx, 474, 174, "KLIK-KLAK!", "#00f5d4", INK, 0.98);
    } else if (armory.hairCinkAlpha > 0.1) {
      drawComicBurstHD(ctx, 452, 114, "CINK!", "#ffffff", INK, 0.98);
    }
    return;
  }

  // 3. Backlit Emerald NATO/Czech Secret Weapon Vault + CZ BREN 2 + Mag Slam + Parachute + Mug & Schnitzel!
  const wallH = Math.round(188 * armory.arsenalOpenProgress);
  if (wallH > 4) {
    px(ctx, 94, 78, 452, wallH, INK);
    px(ctx, 98, 82, 444, Math.max(0, wallH - 8), "#0f172a");
    px(ctx, 104, 88, 432, Math.max(0, wallH - 20), "#042f2e");
    if (wallH > 72) {
      // Backlit steel shelf racks & tactical silhouettes on left & right wings
      for (let wy = 114; wy <= 214; wy += 44) {
        px(ctx, 124, wy, 108, 7, "#334155");
        px(ctx, 124, wy, 108, 2, "#64748b");
        px(ctx, 134, wy - 14, 84, 10, "#115e59");
        px(ctx, 408, wy, 108, 7, "#334155");
        px(ctx, 408, wy, 108, 2, "#64748b");
        px(ctx, 418, wy - 14, 84, 10, "#115e59");
      }
    }
  }

  // Radiant Golden God-Ray Aura + Arcade Speedlines behind Pavel on CZ BREN 2 Pickup!
  if (armory.brenAuraAlpha > 0.05) {
    drawArcadeSpeedlines(
      ctx,
      104,
      88,
      432,
      180,
      "#fde047",
      t * 3.0,
      "radial",
      armory.brenAuraAlpha * 0.8,
      reducedMotion,
    );
    ctx.save();
    ctx.globalAlpha = armory.brenAuraAlpha * (0.62 + 0.25 * Math.sin(t * 14));
    fillPixelEllipse(ctx, 320, 196, 104, 112, "#f59e0b");
    fillPixelEllipse(ctx, 320, 196, 76, 86, VZ95_PALETTE.goldHi);
    fillPixelEllipse(ctx, 320, 196, 48, 56, "#fef9c3");
    ctx.restore();
  }

  const heroSprite = bank.act2.pavelVz95Warpaint;
  const hx = Math.round(DEMO_MOVIE_HD_WIDTH / 2 - heroSprite.width / 2);
  const hy = 94;

  fillPixelEllipse(ctx, 320, 304, 68, 11, "rgba(5, 7, 12, 0.55)");

  // Ukrainian Blue-and-Gold Airborne Parachute Pack behind Shoulders
  if (armory.parachuteProgress > 0.15) {
    const pack = bank.act2.parachutePack;
    ctx.drawImage(pack, 248, 118);
  }

  ctx.drawImage(heroSprite, hx, hy);
  const vest = bank.act2.tacticalVest;
  ctx.drawImage(vest, Math.round(DEMO_MOVIE_HD_WIDTH / 2 - vest.width / 2), hy + 56);

  // Legendary CZ BREN 2 + Animated Translucent Magazine Slam (*ČK-ČAK!*)
  if (armory.brenRaiseProgress > 0.05) {
    const gunY = Math.round(176 + (1 - armory.brenRaiseProgress) * 44);
    const bren = bank.act2.czBren2;
    ctx.drawImage(bren, 236, gunY);
    const magDrop = Math.round((1 - armory.magSlamProgress) * 26);
    ctx.drawImage(bank.act2.czBren2Mag, 302, gunY + 26 + magDrop);
  }

  // Enamel Red "Plecháček" Mug & Crinkled Foil "Řízek v alobalu" Clipped to Vest!
  if (armory.mugSchnitzelProgress > 0.15) {
    ctx.drawImage(bank.act2.tinMug, 260, 214);
    ctx.drawImage(bank.act2.foilSchnitzel, 340, 220);
  }

  if (armory.legendaryBannerAlpha > 0.05) {
    ctx.save();
    ctx.globalAlpha = armory.legendaryBannerAlpha;
    px(ctx, 44, 78, 552, 42, INK);
    px(ctx, 46, 80, 548, 38, "#78350f");
    px(ctx, 48, 82, 544, 34, "#92400e");
    px(ctx, 50, 84, 540, 3, VZ95_PALETTE.goldHi);
    px(ctx, 50, 113, 540, 2, "#451a03");
    ctx.textAlign = "center";
    ctx.font = 'bold 20px "Pixelify Sans", monospace';
    ctx.fillStyle = INK;
    ctx.fillText("LEGENDARY WEAPON ACQUIRED: CZ BREN 2", DEMO_MOVIE_HD_WIDTH / 2 + 2, 108);
    ctx.fillStyle = VZ95_PALETTE.goldHi;
    ctx.fillText("LEGENDARY WEAPON ACQUIRED: CZ BREN 2", DEMO_MOVIE_HD_WIDTH / 2, 106);
    ctx.restore();
  }

  if (armory.magSlamProgress > 0.1 && armory.parachuteProgress < 0.2) {
    drawComicBurstHD(ctx, 476, 200, "ČK-ČAK!", "#fde047", INK, 1.05);
  }
}

function renderDramaticCloseupHD(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
  reducedMotion = false,
) {
  const { armory } = state;
  const t = state.timeSec;

  // 1. Pre-baked 640x360 Ribbed Transport Cargo Bay Backdrop
  ctx.drawImage(bank.act2.cargoBayBackdrop, 0, 0);

  // Horizontal Streets-of-Rage-2 boss-intro neon speedlines behind closeup
  drawArcadeSpeedlines(
    ctx,
    0,
    56,
    DEMO_MOVIE_HD_WIDTH,
    256,
    armory.jumpLightGreen ? "#22d3ee" : "#ef4444",
    t * 2.8,
    "horizontal",
    0.65,
    reducedMotion,
  );

  // 2. Opening Rear Hydraulic Cargo Ramp -> Ukrainian Blue & Gold Sky + Wind Streaks!
  if (armory.jumpRampProgress > 0.02) {
    const gap = Math.round(armory.jumpRampProgress * 186);
    const blueH = Math.round(gap * 0.58);
    px(ctx, 76, 26, 488, blueH, "#0057b7");
    px(ctx, 76, 26 + blueH, 488, gap - blueH, "#ffd60a");
    // Horizon golden shimmer line
    px(ctx, 76, 26 + blueH - 2, 488, 4, "#38bdf8");
    // Rushing high-altitude wind streaks
    for (let w = 0; w < 8; w++) {
      const wy = 36 + w * 22;
      const wx = 84 + ((w * 97 + Math.floor(t * 480)) % 440);
      if (wy < 26 + gap) px(ctx, wx, wy, 52, 2, "#e0f2fe");
    }
  }

  // 3. Armored Overhead Jump Light (Red -> Green on *KLAK!*)
  px(ctx, 294, 68, 52, 22, INK);
  px(ctx, 296, 70, 48, 18, "#334155");
  px(ctx, 299, 73, 42, 12, armory.jumpLightGreen ? "#22c55e" : "#dc2626");
  px(ctx, 302, 75, 36, 4, armory.jumpLightGreen ? "#bbf7d0" : "#fca5a5");

  // 4. Extreme Sergio Leone 32-Bit Hero Portrait Close-Up (336x288)
  const portrait = bank.act2.pavelCloseupPortrait;
  const pxPos = Math.round(DEMO_MOVIE_HD_WIDTH / 2 - portrait.width / 2);
  const pyPos = 56;
  ctx.drawImage(portrait, pxPos, pyPos);

  // 5. Live Animated Flames + Reflections Inside Both Curved Gold-Rimmed Aviator Lenses!
  // Left lens center: (pxPos + 126, pyPos + 112), Right lens center: (pxPos + 210, pyPos + 112)
  const leftCx = pxPos + 126;
  const rightCx = pxPos + 210;
  const lensCy = pyPos + 112;
  const flick = Math.floor(armory.reflectionPhase * 4) % 2;

  // Left lens: live 32-bit fire + Empty Mushroom Basket
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(leftCx, lensCy, 29, 18, 0, 0, Math.PI * 2);
  ctx.clip();
  px(ctx, leftCx - 28, lensCy - 2 - flick * 3, 12, 22, "#dc2626");
  px(ctx, leftCx - 20, lensCy - 8 + flick * 3, 12, 26, "#f97316");
  px(ctx, leftCx - 16, lensCy - 2 - flick * 2, 8, 18, VZ95_PALETTE.goldHi);
  ctx.drawImage(bank.act2.reflectionBasket, leftCx - 10, lensCy - 17);
  ctx.restore();

  // Right lens: live 32-bit fire + Weeping Bread Dumpling (Houskový knedlík)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(rightCx, lensCy, 29, 18, 0, 0, Math.PI * 2);
  ctx.clip();
  px(ctx, rightCx - 26, lensCy - 4 + flick * 3, 12, 24, "#dc2626");
  px(ctx, rightCx - 20, lensCy - 8 - flick * 2, 10, 24, "#f97316");
  px(ctx, rightCx - 16, lensCy - 1 + flick * 2, 7, 16, VZ95_PALETTE.goldHi);
  ctx.drawImage(bank.act2.reflectionDumpling, rightCx - 12, lensCy - 17);
  ctx.restore();

  if (armory.safetyKlakAlpha > 0.05) {
    drawComicBurstHD(ctx, 496, 138, "KLAK!", "#fde047", INK, 1.25);
  }
}

function renderTopArcadeHudHD(ctx: CanvasRenderingContext2D, state: DemoMovieState) {
  const { armory } = state;
  if (!armory.hudVisible) return;

  const locale = getLocale();
  const diplomacyLabel = pick(DEMO_EXTRA_COPY.diplomacyLabel, locale);
  const tacticalLabel = pick(DEMO_EXTRA_COPY.tacticalModeLabel, locale);

  ctx.save();
  if (armory.hudDimmed) ctx.globalAlpha = 0.35;

  if (armory.readyToDeploy) {
    const pulse = armory.readyFlash > 0.5;
    const bw = 408;
    const bx = Math.round((DEMO_MOVIE_HD_WIDTH - bw) / 2);
    const by = 24;
    px(ctx, bx + 2, by + 2, bw, 40, "rgba(0,0,0,0.5)");
    px(ctx, bx - 2, by - 2, bw + 4, 44, INK);
    px(ctx, bx, by, bw, 40, pulse ? "#dc2626" : "#7f1d1d");
    px(ctx, bx + 2, by + 2, bw - 4, 3, "#fca5a5");
    px(ctx, bx + 2, by + 35, bw - 4, 3, "#450a0a");
    ctx.textAlign = "center";
    ctx.font = 'bold 24px "Pixelify Sans", monospace';
    ctx.fillStyle = INK;
    ctx.fillText("READY TO DEPLOY!", DEMO_MOVIE_HD_WIDTH / 2 + 2, by + 30);
    ctx.fillStyle = pulse ? "#ffffff" : VZ95_PALETTE.goldHi;
    ctx.fillText("READY TO DEPLOY!", DEMO_MOVIE_HD_WIDTH / 2, by + 28);
    ctx.restore();
    return;
  }

  // Left Beveled Streets-of-Rage-2 Arcade Gauge: DIPLOMACIE: 0 %
  const leftW = 286;
  const barH = 38;
  drawBeveledArcadePlate(ctx, 18, 24, leftW, barH, "#2b0d14", "#0c0508", "#ef4444", "#7f1d1d");
  px(ctx, 26, 46, leftW - 16, 8, "#450a0a");
  ctx.fillStyle = "#fca5a5";
  ctx.font = 'bold 15px "Pixelify Sans", monospace';
  ctx.fillText(`${diplomacyLabel}: 0 %`, 28, 42, leftW - 20);

  // Right Beveled Streets-of-Rage-2 Arcade Gauge: TAKTICKÝ REŽIM surging 0% -> 100%
  const barX = 330;
  const barW = 292;
  drawBeveledArcadePlate(ctx, barX, 24, barW, barH, "#0c2233", "#060e1a", "#22d3ee", "#0e7490");
  const trackW = barW - 18;
  px(ctx, barX + 9, 46, trackW, 9, "#164e63");
  const segs = 16;
  const gap = 2;
  const segW = Math.floor((trackW - gap * (segs + 1)) / segs);
  const lit = Math.round((armory.tacticalModePct / 100) * segs);
  for (let s = 0; s < lit; s++) {
    const sx = barX + 9 + gap + s * (segW + gap);
    px(ctx, sx, 48, segW, 5, armory.tacticalModePct >= 99 ? VZ95_PALETTE.goldHi : "#00f5d4");
    px(ctx, sx, 48, segW, 1, "#ffffff");
  }
  ctx.fillStyle = Math.floor(state.timeSec * 8) % 2 === 0 ? "#00f5d4" : "#ffffff";
  ctx.fillText(`${tacticalLabel}: ${armory.tacticalModePct} %`, barX + 10, 42);

  ctx.restore();
}

function drawFieryDialogueBoxHD(
  ctx: CanvasRenderingContext2D,
  state: DemoMovieState,
  reducedMotion: boolean,
) {
  const bubble = state.speechBubble;
  if (!bubble || bubble.alpha <= 0.02) return;

  const jitterX = reducedMotion ? 0 : Math.round(Math.sin(state.timeSec * 48) * 2);
  const jitterY = reducedMotion ? 0 : Math.round(Math.cos(state.timeSec * 57) * 2);

  const bx = 30;
  const by = 240;
  const bw = DEMO_MOVIE_HD_WIDTH - 60;
  const bh = 72;

  ctx.save();
  ctx.globalAlpha = bubble.alpha;

  drawBeveledArcadePlate(
    ctx,
    bx,
    by,
    bw,
    bh,
    "#260812",
    "#0c0408",
    "#f97316",
    "#991b1b",
    "rgba(0,0,0,0.55)",
  );

  // Armored fiery speaker tag
  drawBeveledArcadePlate(
    ctx,
    bx + 14,
    by - 18,
    152,
    20,
    "#dc2626",
    "#7f1d1d",
    "#fde047",
    "#450a0a",
  );
  ctx.fillStyle = "#ffffff";
  ctx.font = 'bold 14px "Pixelify Sans", monospace';
  ctx.fillText(bubble.speaker, bx + 24, by - 3, 132);

  const shown = bubble.text.slice(0, bubble.visibleChars);
  ctx.font = 'bold 19px "Pixelify Sans", monospace';
  ctx.fillStyle = "#f97316";
  ctx.fillText(shown, bx + 18 + jitterX, by + 44 + jitterY, bw - 36);
  ctx.fillStyle = VZ95_PALETTE.goldHi;
  ctx.fillText(shown, bx + 16 + jitterX, by + 42 + jitterY, bw - 36);

  ctx.restore();
}

export function renderDemoMovieAct2World(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
  reducedMotion = false,
) {
  switch (state.armory.subScene) {
    case "aisle":
      renderAisleAndDoorHD(ctx, bank, state);
      break;
    case "pushups":
    case "barbell":
    case "bike":
      renderWorkoutMontageHD(ctx, bank, state, reducedMotion);
      break;
    case "suit_rip":
    case "robo_dress":
    case "arsenal":
      renderGearAndArsenalHD(ctx, bank, state, reducedMotion);
      break;
    case "closeup":
      renderDramaticCloseupHD(ctx, bank, state, reducedMotion);
      break;
  }
}

export function renderDemoMovieAct2Overlay(
  ctx: CanvasRenderingContext2D,
  state: DemoMovieState,
  reducedMotion = false,
) {
  renderTopArcadeHudHD(ctx, state);
  drawFieryDialogueBoxHD(ctx, state, reducedMotion);
}
