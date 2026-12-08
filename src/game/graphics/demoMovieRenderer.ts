import {
  DEMO_MOVIE_HD_HEIGHT,
  DEMO_MOVIE_HD_WIDTH,
  DEMO_MOVIE_HEIGHT,
  DEMO_MOVIE_WIDTH,
  DIALOGUE_START_SEC,
  type DemoMovieState,
  type DemoPanelId,
} from "../demoMovie";
import { getLocale, pick } from "../i18n";
import { DEMO_EXTRA_COPY } from "../i18n/demo";
import { renderDemoMovieAct2Overlay, renderDemoMovieAct2World } from "./demoMovieAct2Renderer";
import { createDemoMovieAct2Sprites, type DemoMovieAct2Sprites } from "./demoMovieAct2Sprites";
import {
  createDemoMovieIntroPlates,
  isPlateReady,
  type DemoMovieIntroPlates,
} from "./demoMovieIntroPlates";
import {
  CABIN_PORTHOLES,
  COCKPIT_RADAR_CENTER,
  createDemoMovieIntroSprites,
  EVA_FULL_ANCHORS,
  PAVEL_FULL_ANCHORS,
  type DemoMovieIntroSprites,
} from "./demoMovieIntroSprites";
import {
  createDemoMovieNewspaperSprites,
  type DemoMovieNewspaperSprites,
} from "./demoMovieNewspaperSprites";
import {
  drawArcadeSpeedlines,
  drawBeveledArcadePlate,
  drawCrtScanlines,
  drawImageCover,
  drawStarburstImpact,
  fillPixelEllipse,
  INK,
  makeCanvas,
  px as pxRect,
  SOR_INK,
} from "./demoMoviePixelArt";

const HD_SCALE_X = DEMO_MOVIE_HD_WIDTH / DEMO_MOVIE_WIDTH;
const HD_SCALE_Y = DEMO_MOVIE_HD_HEIGHT / DEMO_MOVIE_HEIGHT;

function pxEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
  outline: string | null = null,
) {
  if (outline) {
    fillPixelEllipse(ctx, cx, cy, rx + 1, ry + 1, outline);
  }
  fillPixelEllipse(ctx, cx, cy, rx, ry, fill);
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

export interface DemoMovieSpriteBank {
  intro: DemoMovieIntroSprites;
  newspaper: DemoMovieNewspaperSprites;
  act2: DemoMovieAct2Sprites;
  plates: DemoMovieIntroPlates;
}

export function createDemoMovieSpriteBank(): DemoMovieSpriteBank {
  return {
    intro: createDemoMovieIntroSprites(),
    newspaper: createDemoMovieNewspaperSprites(),
    act2: createDemoMovieAct2Sprites(),
    plates: createDemoMovieIntroPlates(),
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

// Deterministic sunlit dust mote seeds for diagonal golden-hour cabin sunbeams
const SUNBEAM_DUST_SEEDS: ReadonlyArray<readonly [number, number, number, number]> = [
  [78, 128, 1.0, 0.0],
  [118, 174, 0.8, 0.27],
  [146, 212, 1.2, 0.61],
  [208, 134, 0.9, 0.14],
  [244, 178, 1.1, 0.48],
  [272, 224, 0.85, 0.79],
  [350, 126, 1.0, 0.33],
  [386, 168, 1.15, 0.68],
  [418, 214, 0.9, 0.92],
  [168, 152, 0.75, 0.42],
  [314, 188, 0.8, 0.19],
  [96, 232, 0.95, 0.83],
];

/**
 * Renders the Presidential Special cabin interior in native 640x360 32-bit arcade pixel art
 * with warm golden-hour sunlight, 3-plane parallax clouds, live sweeping cockpit radar,
 * blinking & newspaper-scanning Petr Pavel, relaxing Eva Pavlová with sparkling rose fizz,
 * and sunlit drifting dust motes.
 */
function renderPresidentialCabinHD(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
  reducedMotion: boolean,
) {
  const { cabin } = state;
  const { intro } = bank;
  const loc = getLocale();
  const t = state.timeSec;

  // Bespoke 16-bit Arcade Art Plate across Beats 01/10-05/10 (0.0s -> 31.2s)
  if (t < DIALOGUE_START_SEC && isPlateReady(bank.plates.cabin)) {
    const bobY = reducedMotion ? 0 : Math.round(cabin.breathPx * 0.6);
    drawImageCover(
      ctx,
      bank.plates.cabin,
      -4,
      -4 + bobY,
      DEMO_MOVIE_HD_WIDTH + 8,
      DEMO_MOVIE_HD_HEIGHT + 8,
    );
    if (!reducedMotion) {
      const pulse = 0.05 + 0.04 * Math.sin(t * 2.4);
      ctx.fillStyle = `rgba(253, 224, 71, ${pulse.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(250, 0);
      ctx.lineTo(390, DEMO_MOVIE_HD_HEIGHT);
      ctx.lineTo(70, DEMO_MOVIE_HD_HEIGHT);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }

  // 1. Live Golden-Hour Sky & 3-Plane Volumetric Parallax Clouds behind the 3 Oval Portholes
  for (let i = 0; i < CABIN_PORTHOLES.length; i++) {
    const p = CABIN_PORTHOLES[i]!;
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.cx - p.rx - 4, p.cy - p.ry - 4, p.rx * 2 + 8, p.ry * 2 + 8);
    ctx.clip();

    ctx.translate(p.cx, p.cy);
    ctx.rotate((cabin.bankAngleDeg * Math.PI) / 180);

    // Bayer-dithered golden-hour sky square
    ctx.drawImage(intro.goldenSky, -72, -72);

    // 3 parallax depth planes of sunlit clouds gliding right-to-left
    const farSpan = 148;
    const farX = 64 - ((t * 16 + i * 54) % farSpan);
    ctx.drawImage(intro.cloudFar, Math.round(farX) - 36, 4);
    ctx.drawImage(intro.cloudFar, Math.round(farX - farSpan) - 36, 4);

    const midSpan = 168;
    const midX = 72 - ((t * 34 + i * 68) % midSpan);
    ctx.drawImage(intro.cloudMid, Math.round(midX) - 42, -20);
    ctx.drawImage(intro.cloudMid, Math.round(midX + 82) - 42, 12);

    const nearSpan = 204;
    const nearX = 86 - ((t * 62 + i * 86) % nearSpan);
    ctx.drawImage(intro.cloudNear, Math.round(nearX) - 52, -36);
    ctx.drawImage(intro.cloudNear, Math.round(nearX + 102) - 52, 20);
    ctx.restore();
  }

  // 2. Pre-Baked 640x360 Golden-Hour Cabin Bulkhead, Trim, Floor & Porthole Frames
  ctx.drawImage(intro.cabinBackdrop, 0, 0);
  ctx.drawImage(intro.portholeOverlay, 0, 0);

  // 3. Live Cockpit Micro-Animations (Sweeping Emerald CRT Radar, Avionics LEDs, Turned Full-Body Pilot)
  const radCx = COCKPIT_RADAR_CENTER.x;
  const radCy = COCKPIT_RADAR_CENTER.y;
  const radR = COCKPIT_RADAR_CENTER.r;
  const radAng = ((reducedMotion ? 45 : cabin.radarSweepDeg) * Math.PI) / 180;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(radCx, radCy);
  ctx.arc(radCx, radCy, radR, radAng - 0.72, radAng);
  ctx.closePath();
  ctx.fillStyle = "rgba(16, 185, 129, 0.30)";
  ctx.fill();
  ctx.strokeStyle = "#34d399";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(radCx, radCy);
  ctx.lineTo(
    radCx + Math.round(Math.cos(radAng) * (radR - 1)),
    radCy + Math.round(Math.sin(radAng) * (radR - 1)),
  );
  ctx.stroke();
  const blip1Delta = ((radAng - -0.8 + Math.PI * 4) % (Math.PI * 2)) / (Math.PI * 2);
  const blip2Delta = ((radAng - 2.4 + Math.PI * 4) % (Math.PI * 2)) / (Math.PI * 2);
  if (blip1Delta < 0.55) {
    pxRect(ctx, radCx + 4, radCy - 4, 2, 2, blip1Delta < 0.18 ? "#ecfdf5" : "#6ee7b7");
  }
  if (blip2Delta < 0.55) {
    pxRect(ctx, radCx - 5, radCy + 3, 2, 2, blip2Delta < 0.18 ? "#ecfdf5" : "#34d399");
  }
  ctx.restore();

  // Blinking forward glare-shield avionics annunciator LEDs
  const blinkA = Math.floor(t * 2.5) % 2 === 0;
  const blinkB = Math.floor(t * 3.7) % 2 === 0;
  pxRect(ctx, 565, 152, 6, 2, blinkA ? "#fef08a" : "#b45309");
  pxRect(ctx, 577, 152, 6, 2, blinkB ? "#fca5a5" : "#991b1b");
  pxRect(ctx, 589, 152, 6, 2, "#6ee7b7");

  // Realistically Turned Full-Body Cockpit Pilot clipped inside the half-open armored doorway
  const pilotGlancing = cabin.activeSpeaker === "pilot" || cabin.pilotWave > 0.25;
  const pilotSprite = pilotGlancing ? intro.pilotGlanceBack : intro.pilotTurned;
  const pilotTalkBob = cabin.activeSpeaker === "pilot" ? Math.round(Math.sin(t * 18) * 2) : 0;
  const pilotIdleNod = reducedMotion ? 0 : Math.round(Math.sin(t * 1.75 + 0.8) * 0.9);
  const throttlePush =
    reducedMotion || pilotGlancing ? 0 : Math.round(cabin.pilotThrottlePhase * 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(498, 68, 126, 208);
  ctx.clip();
  ctx.drawImage(pilotSprite, 498, 110 + pilotTalkBob + pilotIdleNod);
  // Live chrome throttle lever knobs nudging forward under the pilot's right hand (0.9s -> 2.1s)
  pxRect(ctx, 575 + throttlePush, 185 - throttlePush, 6, 3, "#e2e8f0");
  pxRect(ctx, 583 + throttlePush, 185 - throttlePush, 6, 3, "#cbd5e1");
  ctx.restore();

  // Overhead Backlit "KOKPIT" Sign (beveled gunmetal housing + rivets + glowing cyan text)
  pxRect(ctx, 488, 24, 118, 26, INK);
  pxRect(ctx, 490, 26, 114, 22, "#334155");
  pxRect(ctx, 491, 27, 112, 20, "#0f172a");
  pxRect(ctx, 492, 28, 110, 1, "#475569");
  pxRect(ctx, 493, 29, 2, 2, "#94a3b8");
  pxRect(ctx, 599, 29, 2, 2, "#94a3b8");
  pxRect(ctx, 493, 43, 2, 2, "#94a3b8");
  pxRect(ctx, 599, 43, 2, 2, "#94a3b8");
  ctx.fillStyle = "#00f5d4";
  ctx.font = 'bold 14px "Pixelify Sans", monospace';
  ctx.textAlign = "center";
  ctx.fillText(pick(DEMO_EXTRA_COPY.cockpitLabel, loc), 547, 42);
  ctx.textAlign = "left";

  // 4. Side-3/4 Tufted Cognac Leather Club Armchairs (Back/Seat Layers) + Carpet Cast Shadows
  pxEllipse(ctx, 90, 314, 64, 9, "rgba(7, 10, 18, 0.52)", null);
  pxEllipse(ctx, 378, 314, 64, 9, "rgba(7, 10, 18, 0.52)", null);
  ctx.drawImage(intro.armchairLeftBack, 18, 146);
  ctx.drawImage(intro.armchairRightBack, 304, 146);

  // 5. FULL-BODY SEATED EVA PAVLOVÁ seated inside right club armchair facing Pavel
  const evaSprite =
    cabin.evaMood === "bank_shock"
      ? intro.evaShocked
      : cabin.evaGlassesLowered > 0.4
        ? intro.evaLowered
        : intro.evaBored;
  const evaTalkBounce = cabin.activeSpeaker === "eva" && cabin.mouthOpen ? -2 : 0;
  const sipPhase = cabin.evaMood === "bored_sip" && !reducedMotion ? cabin.evaSipPhase : 0;
  const sipLeanX = Math.round(sipPhase * 5);
  const sipDip = Math.round(sipPhase * 3);
  const ex = 266 + Math.round(cabin.evaBraceLean * 16) - sipLeanX;
  const ey =
    104 +
    Math.round(-cabin.breathPx * 0.7) +
    evaTalkBounce +
    sipDip +
    Math.round(cabin.evaBraceLean * 5);

  ctx.save();
  ctx.translate(ex + 108, ey + 150);
  ctx.rotate(cabin.evaBraceLean * 0.14 - sipPhase * 0.035);
  ctx.drawImage(evaSprite, -108, -150);
  ctx.restore();

  // Live talking mouth flap on Eva
  if (cabin.activeSpeaker === "eva" && cabin.mouthOpen) {
    pxRect(ctx, ex + EVA_FULL_ANCHORS.mouthX, ey + EVA_FULL_ANCHORS.mouthY, 12, 5, "#881337");
    pxRect(
      ctx,
      ex + EVA_FULL_ANCHORS.mouthX + 2,
      ey + EVA_FULL_ANCHORS.mouthY + 1,
      7,
      2,
      "#fecdd3",
    );
  }

  // Little pixel storm cloud with lightning above Eva's head (later Act 1 dialogue)
  if (cabin.evaStormCloudAlpha > 0.05) {
    ctx.save();
    ctx.globalAlpha = cabin.evaStormCloudAlpha;
    const cx = ex + EVA_FULL_ANCHORS.stormX;
    const cy = ey + EVA_FULL_ANCHORS.stormY + Math.round(Math.sin(t * 6) * 2);
    pxEllipse(ctx, cx, cy, 24, 12, "#475569", INK);
    pxEllipse(ctx, cx - 10, cy + 3, 13, 8, "#64748b", null);
    pxEllipse(ctx, cx + 10, cy + 3, 13, 8, "#334155", null);
    if (Math.floor(t * 10) % 2 === 0) {
      pxRect(ctx, cx - 3, cy + 10, 6, 5, "#fde047");
      pxRect(ctx, cx - 7, cy + 15, 8, 5, "#facc15");
      pxRect(ctx, cx - 3, cy + 20, 5, 7, "#fef08a");
    }
    ctx.restore();
  }

  // Foreground right club armchair near-side rolled armrest (Eva's hip sits authentically behind it!)
  ctx.drawImage(intro.armchairRightArm, 304, 146);

  // Illustrated Open "Pařížské butiky" Catalog resting on Eva's lap (flies to ceiling on 90° bank!)
  const catFly = cabin.catalogFlyProgress;
  const catX = 344 + Math.round(catFly * 46);
  const catY = 246 - Math.round(catFly * 204);
  const catRot = catFly * 1.45;
  ctx.save();
  ctx.translate(catX, catY);
  ctx.rotate(catRot);
  ctx.drawImage(intro.parisCatalog, -48, -21);
  ctx.fillStyle = "#831843";
  ctx.font = 'bold 8px "Pixelify Sans", monospace';
  ctx.textAlign = "center";
  const catWords = pick(DEMO_EXTRA_COPY.parisCatalog, loc).split(" ");
  ctx.fillText(catWords[0] ?? "PAŘÍŽSKÉ", -21, -8, 38);
  ctx.fillText(catWords[1] ?? "BUTIKY", 21, -8, 38);
  ctx.restore();

  // 6. FULL-BODY PETR PAVEL:
  //    (a) Seated in armchair (`stand <= 0.04`) behind armrest & table
  //    (b) Mid-rise pose (`0.04 < stand < 0.36`) pushing upright off armchair with feet planted on carpet
  //    (c) Tall upright 6-frame stride (`stand >= 0.36`) walking smoothly IN FRONT of the mahogany table!
  const pavelTurn = cabin.pavelTurnToCockpit > 0.45;
  const pavelSprite = pavelTurn ? intro.pavelTurn : intro.pavelFront;
  const pavelTalkBounce = cabin.activeSpeaker === "pavel" && cabin.mouthOpen ? -2 : 0;
  const stand = cabin.pavelStandUpProgress;
  const isRising = stand > 0.04 && stand < 0.36;
  const isWalkingOut = stand >= 0.36;
  const pxPos = 32;
  const pyPos = 104 + Math.round(cabin.breathPx * 0.85) + pavelTalkBounce;

  if (stand <= 0.04) {
    ctx.drawImage(pavelSprite, pxPos, pyPos);

    const { leftEyeX, rightEyeX, eyeY, leftEyeW, rightEyeW, eyeH } = PAVEL_FULL_ANCHORS;

    // Live Saccadic Eye-Scan Pupil Tracking while Pavel calmly reads the front page (0.0s -> 2.8s)
    if (
      !pavelTurn &&
      !cabin.eyesNarrowed &&
      cabin.rightEyeTwitch <= 0.5 &&
      cabin.sunglassesDrop < 0.8
    ) {
      const scanDx = reducedMotion ? 0 : Math.round(cabin.pavelEyeScanX * 2);
      pxRect(ctx, pxPos + leftEyeX, pyPos + eyeY, leftEyeW, eyeH, "#ffffff");
      pxRect(ctx, pxPos + leftEyeX + 3 + scanDx, pyPos + eyeY, 6, eyeH, "#1e3a8a");
      pxRect(ctx, pxPos + leftEyeX + 4 + scanDx, pyPos + eyeY + 1, 4, eyeH - 2, "#0c0a18");
      pxRect(ctx, pxPos + leftEyeX + 4 + scanDx, pyPos + eyeY + 1, 2, 2, "#ffffff");

      pxRect(ctx, pxPos + rightEyeX, pyPos + eyeY, rightEyeW, eyeH, "#ffffff");
      pxRect(ctx, pxPos + rightEyeX + 3 + scanDx, pyPos + eyeY, 5, eyeH, "#1e3a8a");
      pxRect(ctx, pxPos + rightEyeX + 4 + scanDx, pyPos + eyeY + 1, 3, eyeH - 2, "#0c0a18");
      pxRect(ctx, pxPos + rightEyeX + 4 + scanDx, pyPos + eyeY + 1, 2, 2, "#ffffff");
    }

    // Subtle skeptical brow furrow right as Pavel spots the headline (2.35s -> 2.80s)
    if (!pavelTurn && cabin.pavelBrowFurrow > 0.1 && cabin.sunglassesDrop < 0.8) {
      const drop = Math.max(1, Math.round(cabin.pavelBrowFurrow * 3));
      pxRect(ctx, pxPos + leftEyeX + 4, pyPos + eyeY - 6 + drop, 10, 3, "#cbd5e1");
      pxRect(ctx, pxPos + rightEyeX - 1, pyPos + eyeY - 6 + drop, 9, 3, "#cbd5e1");
      pxRect(ctx, pxPos + leftEyeX + 14, pyPos + eyeY - 6 + drop, 3, 4, "#a35c3c");
    }

    // Natural Periodic Eyelid Blink
    if (!pavelTurn && cabin.pavelBlink > 0.25 && cabin.sunglassesDrop < 0.8) {
      const lidH = Math.min(eyeH, Math.max(2, Math.round(cabin.pavelBlink * eyeH)));
      pxRect(ctx, pxPos + leftEyeX, pyPos + eyeY - 1, leftEyeW, lidH, "#e8ab88");
      pxRect(ctx, pxPos + leftEyeX, pyPos + eyeY - 1 + lidH - 1, leftEyeW, 1, "#4a2515");
      pxRect(ctx, pxPos + rightEyeX, pyPos + eyeY - 1, rightEyeW, lidH, "#cf8762");
      pxRect(ctx, pxPos + rightEyeX, pyPos + eyeY - 1 + lidH - 1, rightEyeW, 1, "#4a2515");
    }

    // Live talking mouth flap under Pavel's thick silver mustache
    if (cabin.activeSpeaker === "pavel" && cabin.mouthOpen) {
      const mx = pxPos + PAVEL_FULL_ANCHORS.mouthX + (pavelTurn ? 4 : 0);
      pxRect(ctx, mx, pyPos + PAVEL_FULL_ANCHORS.mouthY, 16, 5, "#3f1d14");
      pxRect(ctx, mx + 2, pyPos + PAVEL_FULL_ANCHORS.mouthY + 1, 10, 2, "#f8fafc");
    }

    // Sweat drop running down Pavel's temple (Beat 2+)
    if (cabin.sweatDropProgress > 0 && cabin.sweatDropProgress < 1) {
      const sy = pyPos + PAVEL_FULL_ANCHORS.sweatY + Math.round(cabin.sweatDropProgress * 28);
      pxRect(ctx, pxPos + PAVEL_FULL_ANCHORS.sweatX, sy, 7, 11, SOR_INK);
      pxRect(ctx, pxPos + PAVEL_FULL_ANCHORS.sweatX + 1, sy + 1, 5, 9, "#38bdf8");
      pxRect(ctx, pxPos + PAVEL_FULL_ANCHORS.sweatX + 2, sy + 2, 2, 3, "#ffffff");
    }

    // Narrowed eyes (Beat 3+)
    if (cabin.eyesNarrowed && !pavelTurn) {
      pxRect(ctx, pxPos + leftEyeX - 1, pyPos + eyeY - 1, leftEyeW + 2, 4, "#cf8762");
      pxRect(ctx, pxPos + rightEyeX - 1, pyPos + eyeY - 1, rightEyeW + 2, 4, "#cf8762");
    }

    // Right eye twitch (Beat 4+)
    if (cabin.rightEyeTwitch > 0.5 && !pavelTurn) {
      pxRect(ctx, pxPos + leftEyeX - 1, pyPos + eyeY - 2, leftEyeW + 2, 5, "#a35c3c");
      pxRect(ctx, pxPos + leftEyeX + 2, pyPos + eyeY + 3, leftEyeW - 4, 2, "#1e293b");
    }

    // Pulsing pixel vein on Pavel's forehead (Beat 3B+)
    if (cabin.foreheadVeinPulse > 0.05 && !pavelTurn) {
      const vScale = cabin.foreheadVeinPulse > 0.55 ? 2 : 1;
      const vx = pxPos + PAVEL_FULL_ANCHORS.veinX;
      const vy = pyPos + PAVEL_FULL_ANCHORS.veinY;
      pxRect(ctx, vx - 1, vy - 1, 12, 12, SOR_INK);
      pxRect(ctx, vx, vy + 3, 10, 2 * vScale, "#f43f5e");
      pxRect(ctx, vx + 4, vy, 2 * vScale, 10, "#e11d48");
    }

    // Arcade starburst sparkle on Pavel's silver mustache (*CINK!*)
    if (cabin.mustacheGlint > 0.05) {
      const gx = pxPos + PAVEL_FULL_ANCHORS.mustacheX + (pavelTurn ? 4 : 0);
      const gy = pyPos + PAVEL_FULL_ANCHORS.mustacheY;
      const rLen = Math.round(cabin.mustacheGlint * 22);
      drawStarburstImpact(ctx, gx, gy, 10 + rLen * 0.4, 4, 8, "#ffffff", "#fde047", SOR_INK);
      pxRect(ctx, gx - rLen, gy, rLen * 2, 2, "#ffffff");
      pxRect(ctx, gx, gy - rLen, 2, rLen * 2, "#ffffff");
      ctx.fillStyle = "#fde047";
      ctx.font = 'bold 18px "Pixelify Sans", monospace';
      ctx.fillText(pick(DEMO_EXTRA_COPY.mustacheGlintPop, loc), gx + 14, gy - 10);
    }

    // Giant red exclamation mark ("!") above Petr's head
    if (cabin.spyExclamationAlpha > 0.05) {
      ctx.save();
      ctx.globalAlpha = cabin.spyExclamationAlpha;
      const ax = pxPos + PAVEL_FULL_ANCHORS.exclaimX;
      const ay = pyPos + PAVEL_FULL_ANCHORS.exclaimY;
      pxRect(ctx, ax, ay, 36, 46, SOR_INK);
      pxRect(ctx, ax + 2, ay + 2, 32, 42, "#ef4444");
      pxRect(ctx, ax + 13, ay + 7, 10, 19, "#ffffff");
      pxRect(ctx, ax + 13, ay + 30, 10, 7, "#ffffff");
      ctx.restore();
    }

    // Black Deal-With-It pixel sunglasses drop onto Pavel's enlarged eyes
    if (cabin.sunglassesDrop > 0.01) {
      const targetY = pyPos + PAVEL_FULL_ANCHORS.shadesY;
      const curY = Math.round(-36 + (targetY + 36) * cabin.sunglassesDrop);
      const gx = pxPos + PAVEL_FULL_ANCHORS.shadesX + (pavelTurn ? 4 : 0);
      pxRect(ctx, gx - 2, curY, 54, 5, SOR_INK);
      pxRect(ctx, gx, curY + 5, 22, 12, "#0c0a18");
      pxRect(ctx, gx + 28, curY + 5, 21, 12, "#0c0a18");
      pxRect(ctx, gx + 22, curY + 5, 6, 5, "#1e1b4b");
      pxRect(ctx, gx + 4, curY + 7, 5, 3, "#ffffff");
      pxRect(ctx, gx + 8, curY + 10, 5, 2, "#38bdf8");
      pxRect(ctx, gx + 32, curY + 7, 5, 3, "#ffffff");
      pxRect(ctx, gx + 36, curY + 10, 5, 2, "#38bdf8");
    }

    // Foreground left club armchair near-side rolled armrest (Pavel's hip sits inside behind it!)
    ctx.drawImage(intro.armchairLeftArm, 18, 146);
  } else {
    // Armchair armrest drawn behind Pavel once he rises up out of the seat
    ctx.drawImage(intro.armchairLeftArm, 18, 146);
    if (isRising) {
      const riseT = (stand - 0.04) / 0.32;
      const riseX = Math.round(32 + riseT * 16);
      const riseY = Math.round(92 - riseT * 2);
      ctx.drawImage(intro.pavelRising, riseX, riseY);
    }
  }

  // 7. Polished Mahogany Cabin Table + Eva's Faceted Crystal Cocktail Glass (between seated legs!)
  pxEllipse(ctx, 237, 314, 38, 7, "rgba(7, 10, 18, 0.52)", null);
  ctx.drawImage(intro.mahoganyTable, 188, 226);

  const slide = cabin.glassSlideProgress;
  const glassX = 258 + Math.round(slide * 196);
  const glassY = 216 + Math.round(slide * slide * 96 - Math.sin(slide * Math.PI) * 18);
  ctx.save();
  ctx.translate(glassX, glassY);
  ctx.rotate(slide * 1.45);
  ctx.drawImage(intro.cocktailGlass, -18, -23);
  if (slide < 0.05 && !reducedMotion) {
    const bubbleCount = sipPhase > 0.3 ? 4 : 3;
    for (let b = 0; b < bubbleCount; b++) {
      const bp = (cabin.bubblePhase + b * 0.27) % 1;
      const bx = -5 + b * 4 + Math.round(Math.sin(t * 5 + b * 2) * 1);
      const by = 11 - Math.round(bp * 12);
      pxRect(ctx, bx, by, 1, 1, b === 1 ? "#ffffff" : "#ffe4e6");
    }
  }
  ctx.restore();
  if (slide > 0.2 && slide < 0.95) {
    pxRect(ctx, glassX - 20, glassY - 16, 5, 5, "#fb7185");
    pxRect(ctx, glassX + 18, glassY - 22, 4, 4, "#f43f5e");
  }

  // Held Unfolded Broadsheet Newspaper in Pavel's hands (drawn above tabletop, clear of face & flag pin!)
  if (state.newspaper.visible) {
    const fold = state.newspaper.foldProgress;
    const flutterY = reducedMotion ? 0 : Math.round(cabin.paperFlutter * 1.1);
    const paperW = Math.round(96 * (1 - fold * 0.45));
    const paperH = Math.round(64 * (1 - fold * 0.55));
    const paperCx = 166;
    const paperCy = 216 + Math.round(fold * 22) + flutterY;
    ctx.drawImage(
      intro.heldNewspaper,
      paperCx - Math.round(paperW / 2),
      paperCy - Math.round(paperH / 2),
      paperW,
      paperH,
    );
    if (fold > 0.15 && fold < 0.98) {
      ctx.fillStyle = "#ffd60a";
      ctx.font = 'bold 18px "Pixelify Sans", monospace';
      ctx.fillText(pick(DEMO_EXTRA_COPY.foldPaperPop, loc), 118, 178);
    }
  }

  // Upright Striding Pavel steps naturally IN FRONT OF the mahogany table along the carpet aisle!
  if (isWalkingOut) {
    const walkT = (stand - 0.36) / 0.64;
    const walkIdx = Math.floor(walkT * 9) % intro.pavelStandingWalk.length;
    const walkSprite = intro.pavelStandingWalk[walkIdx]!;
    const walkX = Math.round(48 + walkT * 176);
    const walkY = 92;
    pxEllipse(ctx, walkX + 82, 319, 36, 7, "rgba(7, 10, 18, 0.52)", null);
    ctx.drawImage(walkSprite, walkX, walkY);
  }

  // 8. Warm Golden-Hour Diagonal Sunbeams & Slowly Drifting Sunlit Dust Motes
  ctx.save();
  for (let i = 0; i < CABIN_PORTHOLES.length; i++) {
    const p = CABIN_PORTHOLES[i]!;
    ctx.fillStyle = "rgba(253, 224, 71, 0.065)";
    ctx.beginPath();
    ctx.moveTo(p.cx - 22, p.cy - 28);
    ctx.lineTo(p.cx + 26, p.cy - 18);
    ctx.lineTo(p.cx + 104, 324);
    ctx.lineTo(p.cx + 24, 324);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(251, 146, 60, 0.04)";
    ctx.beginPath();
    ctx.moveTo(p.cx - 10, p.cy - 20);
    ctx.lineTo(p.cx + 16, p.cy - 14);
    ctx.lineTo(p.cx + 76, 324);
    ctx.lineTo(p.cx + 38, 324);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < SUNBEAM_DUST_SEEDS.length; i++) {
    const [sx, sy, speed, phase] = SUNBEAM_DUST_SEEDS[i]!;
    const drift = reducedMotion ? 0 : (cabin.dustPhase * speed + phase) % 1;
    const mx = Math.round(sx + Math.sin(drift * Math.PI * 2 + i) * 10);
    const my = Math.round(sy + drift * 22);
    const shimmer = reducedMotion ? 0.55 : 0.35 + 0.45 * Math.sin(t * 2.8 + i * 1.7);
    ctx.fillStyle = `rgba(254, 243, 199, ${shimmer.toFixed(2)})`;
    ctx.fillRect(mx, my, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
  }
  ctx.restore();
}

/**
 * Native 640x360 32-Bit Armored CRT "PAVEL CAM" Inset reacting live to each newspaper hit.
 * Crops the native 32-bit `intro.pavelFront` portrait with exact anchor-mapped facial overlays.
 */
function renderPavelReactionCamHD(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
) {
  const { cabin } = state;
  if (cabin.reactionCamProgress <= 0.05) return;

  const rx = 492;
  const ry = 94;
  const rw = 136;
  const rh = 158;

  ctx.save();
  ctx.globalAlpha = cabin.reactionCamProgress;

  // Neon-rimmed Streets-of-Rage-2 arcade portrait monitor bezel
  const rimCol =
    cabin.pavelMood === "overload"
      ? "#ef4444"
      : cabin.pavelMood === "twitch" || cabin.pavelMood === "vein"
        ? "#f59e0b"
        : "#22d3ee";
  drawBeveledArcadePlate(
    ctx,
    rx,
    ry,
    rw,
    rh,
    "#1e1b4b",
    "#090814",
    rimCol,
    "#312e81",
    "rgba(0,0,0,0.55)",
  );

  const screenBg =
    cabin.pavelMood === "overload"
      ? "#7f1d1d"
      : cabin.pavelMood === "twitch"
        ? "#451a03"
        : "#1e1b4b";
  pxRect(ctx, rx + 4, ry + 24, rw - 8, rh - 28, screenBg);

  // Crop enlarged ~50% bigger Pavel head & collar from `intro.pavelFront`
  const srcX = 18;
  const srcY = 1;
  const srcW = 92;
  const srcH = 92;
  const dstX = rx + 6;
  const dstY = ry + 26;
  const dstW = rw - 12;
  const dstH = rw - 12;
  const sc = dstW / srcW;
  const toX = (ax: number) => Math.round(dstX + (ax - srcX) * sc);
  const toY = (ay: number) => Math.round(dstY + (ay - srcY) * sc);

  ctx.save();
  ctx.beginPath();
  ctx.rect(rx + 4, ry + 24, rw - 8, rh - 28);
  ctx.clip();

  const useRage = cabin.pavelMood === "overload" || cabin.foreheadVeinPulse > 0.05;
  const activePlate =
    useRage && isPlateReady(bank.plates.pavelCamRage)
      ? bank.plates.pavelCamRage
      : bank.plates.pavelCam;

  if (isPlateReady(activePlate)) {
    const jitterX =
      cabin.pavelMood === "overload"
        ? Math.round(Math.sin(state.timeSec * 52) * 2.5)
        : cabin.pavelMood !== "calm"
          ? Math.round(Math.sin(state.timeSec * 38) * 1.5)
          : 0;
    drawImageCover(ctx, activePlate, dstX + jitterX, dstY, dstW, dstH);

    // Subtle CRT scanlines across reaction feed
    ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
    for (let sy = ry + 25; sy < ry + rh - 4; sy += 3) {
      ctx.fillRect(rx + 4, sy, rw - 8, 1);
    }

    // Live animated cyan pixel sweat drop gliding down Pavel's temple
    if (cabin.sweatDropProgress > 0 && cabin.sweatDropProgress < 1) {
      const sy = ry + 48 + Math.round(cabin.sweatDropProgress * 34);
      const sx = rx + 34;
      pxRect(ctx, sx, sy, 7, 11, SOR_INK);
      pxRect(ctx, sx + 1, sy + 1, 5, 9, "#38bdf8");
      pxRect(ctx, sx + 2, sy + 2, 2, 3, "#ffffff");
    }

    // Rising overload steam puffs above head
    if (cabin.pavelMood === "overload") {
      for (let s = 0; s < 4; s++) {
        const sy = ry + 42 - ((Math.floor(state.timeSec * 36) + s * 9) % 24);
        fillPixelEllipse(ctx, rx + 24 + s * 28, sy, 9, 5, "#fca5a5");
        fillPixelEllipse(ctx, rx + 24 + s * 28, sy - 1, 5, 3, "#ffffff");
      }
    }
    ctx.restore();
  } else {
    ctx.drawImage(bank.intro.pavelFront, srcX, srcY, srcW, srcH, dstX, dstY, dstW, dstH);

    // Subtle CRT scanlines across reaction feed
    ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
    for (let sy = ry + 25; sy < ry + rh - 4; sy += 3) {
      ctx.fillRect(rx + 4, sy, rw - 8, 1);
    }

    // Anchor-mapped live reactions (sweat drop, narrowed eyes, right eye twitch, pulsing vein, overload steam)
    if (cabin.sweatDropProgress > 0 && cabin.sweatDropProgress < 1) {
      const sy = toY(PAVEL_FULL_ANCHORS.sweatY) + Math.round(cabin.sweatDropProgress * 30);
      const sx = toX(PAVEL_FULL_ANCHORS.sweatX);
      pxRect(ctx, sx, sy, 7, 11, INK);
      pxRect(ctx, sx + 1, sy + 1, 5, 9, "#38bdf8");
      pxRect(ctx, sx + 2, sy + 2, 2, 3, "#e0f2fe");
    }
    if (cabin.eyesNarrowed) {
      const ey = toY(PAVEL_FULL_ANCHORS.eyeY) - 2;
      pxRect(
        ctx,
        toX(PAVEL_FULL_ANCHORS.leftEyeX) - 2,
        ey,
        Math.round(PAVEL_FULL_ANCHORS.leftEyeW * sc) + 4,
        5,
        "#cf8762",
      );
      pxRect(
        ctx,
        toX(PAVEL_FULL_ANCHORS.rightEyeX) - 2,
        ey,
        Math.round(PAVEL_FULL_ANCHORS.rightEyeW * sc) + 4,
        5,
        "#cf8762",
      );
    }
    if (cabin.rightEyeTwitch > 0.5) {
      const ex = toX(PAVEL_FULL_ANCHORS.leftEyeX) - 2;
      const ey = toY(PAVEL_FULL_ANCHORS.eyeY) - 3;
      const ew = Math.round(PAVEL_FULL_ANCHORS.leftEyeW * sc) + 4;
      pxRect(ctx, ex, ey, ew, 6, "#a35c3c");
      pxRect(ctx, ex + 2, ey + 6, ew - 4, 3, "#1e293b");
    }
    if (cabin.foreheadVeinPulse > 0.05) {
      const vs = cabin.foreheadVeinPulse > 0.55 ? 2 : 1;
      const vx = toX(PAVEL_FULL_ANCHORS.veinX);
      const vy = toY(PAVEL_FULL_ANCHORS.veinY);
      pxRect(ctx, vx - 2, vy - 2, 14, 14, INK);
      pxRect(ctx, vx, vy + 3, 10, 3 * vs, "#ef4444");
      pxRect(ctx, vx + 4, vy, 3 * vs, 10, "#dc2626");
    }
    if (cabin.pavelMood === "overload") {
      for (let s = 0; s < 4; s++) {
        const sy = ry + 42 - ((Math.floor(state.timeSec * 36) + s * 9) % 24);
        fillPixelEllipse(ctx, rx + 24 + s * 28, sy, 9, 5, "#fca5a5");
        fillPixelEllipse(ctx, rx + 24 + s * 28, sy - 1, 5, 3, "#ffffff");
      }
    }
    ctx.restore();
  }

  // Header Bar with Live Recording/Stress LED
  pxRect(ctx, rx + 4, ry + 4, rw - 8, 19, "#090d16");
  const ledCol =
    cabin.pavelMood === "overload"
      ? "#ef4444"
      : cabin.pavelMood === "twitch" || cabin.pavelMood === "vein"
        ? "#f59e0b"
        : "#22c55e";
  pxRect(ctx, rx + 10, ry + 10, 6, 6, Math.floor(state.timeSec * 6) % 2 === 0 ? ledCol : "#1e293b");
  ctx.fillStyle = "#00f5d4";
  ctx.font = 'bold 13px "Pixelify Sans", monospace';
  ctx.textAlign = "center";
  ctx.fillText("PAVEL CAM", rx + rw / 2 + 4, ry + 18);
  ctx.textAlign = "left";

  // 4 corner rivets
  for (const [cxR, cyR] of [
    [rx + 2, ry + 2],
    [rx + rw - 4, ry + 2],
    [rx + 2, ry + rh - 4],
    [rx + rw - 4, ry + rh - 4],
  ]) {
    pxRect(ctx, cxR, cyR, 2, 2, "#94a3b8");
  }
  ctx.restore();
}

/**
 * Renders the native 640x360 32-bit arcade Front-Page Broadsheet Showcase (2.8s -> 5.5s).
 */
function renderFrontPageBroadsheetHD(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  state: DemoMovieState,
  reducedMotion: boolean,
) {
  const { newspaper, cabin } = state;
  const loc = getLocale();
  const z = newspaper.zoom;

  ctx.save();
  ctx.fillStyle = `rgba(12, 8, 6, ${(0.58 * z).toFixed(2)})`;
  ctx.fillRect(0, 0, DEMO_MOVIE_HD_WIDTH, DEMO_MOVIE_HD_HEIGHT);

  const swayY = reducedMotion ? 0 : Math.round(cabin.paperFlutter * 1.0);
  const targetCx = DEMO_MOVIE_HD_WIDTH / 2;
  const targetCy = DEMO_MOVIE_HD_HEIGHT / 2 + 18 + swayY;
  const cx = Math.round(166 + (targetCx - 166) * z);
  const cy = Math.round(216 + (targetCy - 216) * z);
  const scale = 0.22 + 0.78 * z;
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (isPlateReady(bank.plates.broadsheet)) {
    const pw = DEMO_MOVIE_HD_WIDTH;
    const ph = DEMO_MOVIE_HD_HEIGHT;
    const left = -Math.round(pw / 2);
    const top = -Math.round(ph / 2) - 18;
    drawImageCover(ctx, bank.plates.broadsheet, left, top, pw, ph);

    // Localized Masthead inside the red top bar of the plate
    ctx.fillStyle = "#fde047";
    ctx.font = 'bold 11px "Pixelify Sans", monospace';
    ctx.fillText(newspaper.sectionTitle, left + 178, top + 77, 134);

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "right";
    ctx.fillText(pick(DEMO_EXTRA_COPY.paperMasthead, loc), left + 458, top + 77, 114);
    ctx.textAlign = "left";

    // Crisp localized breaking headline centered in the blank newsprint box
    ctx.font = 'bold 21px "Pixelify Sans", monospace';
    ctx.textAlign = "center";
    let lines = wrapPixelLines(ctx, newspaper.headline, 260);
    let lineH = 25;
    let startY = top + 126;
    if (lines.length >= 3) {
      ctx.font = 'bold 17px "Pixelify Sans", monospace';
      lines = wrapPixelLines(ctx, newspaper.headline, 266);
      lineH = 20;
      startY = top + 118;
    }
    lines.slice(0, 3).forEach((line, idx) => {
      const ly = startY + idx * lineH;
      ctx.fillStyle = "#10140d";
      ctx.fillText(line, -2, ly, 272);
    });

    // Bottom Editorial Kicker Bar
    pxRect(ctx, left + 162, top + ph - 52, 316, 20, "#0c0a18");
    ctx.fillStyle = "#fde047";
    ctx.font = 'bold 12px "Pixelify Sans", monospace';
    ctx.fillText(newspaper.subtext, 0, top + ph - 38, 304);
    ctx.textAlign = "left";
  } else {
    const base = bank.intro.frontPageBroadsheet;
    const left = -Math.round(base.width / 2);
    const top = -Math.round(base.height / 2);
    ctx.drawImage(base, left, top);

    // Crisp Masthead Typography
    ctx.fillStyle = "#fde047";
    ctx.font = 'bold 15px "Pixelify Sans", monospace';
    ctx.fillText(newspaper.sectionTitle, left + 52, top + 34, 280);

    ctx.fillStyle = "#f5eed6";
    ctx.font = 'bold 13px "Pixelify Sans", monospace';
    ctx.textAlign = "right";
    ctx.fillText(pick(DEMO_EXTRA_COPY.paperMasthead, loc), left + base.width - 52, top + 33, 210);
    ctx.textAlign = "left";

    // Giant 3D Drop-Shadowed Breaking Headline inside Distressed Crimson Banner
    ctx.font = 'bold 26px "Pixelify Sans", monospace';
    ctx.textAlign = "center";
    let lines = wrapPixelLines(ctx, newspaper.headline, 476);
    let lineH = 31;
    let startY = top + 92;
    if (lines.length >= 3) {
      ctx.font = 'bold 21px "Pixelify Sans", monospace';
      lines = wrapPixelLines(ctx, newspaper.headline, 476);
      lineH = 24;
      startY = top + 79;
    }
    lines.slice(0, 3).forEach((line, idx) => {
      const ly = startY + idx * lineH;
      ctx.fillStyle = "#10140d";
      ctx.fillText(line, 2, ly + 2, 482);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(line, 0, ly, 482);
    });

    // Bottom Editorial Kicker Ribbon
    ctx.fillStyle = "#fde047";
    ctx.font = 'bold 13px "Pixelify Sans", monospace';
    ctx.fillText(newspaper.subtext, 0, top + base.height - 17, 484);
  }
  ctx.textAlign = "left";

  ctx.restore();
}

/**
 * Renders the 5 inner comedic newspaper columns natively at 640x360 using pre-baked 32-bit
 * `DemoMovieNewspaperSprites` + live micro-animations and the armored 32-bit `PAVEL CAM`!
 */
function renderNewspaperOverlayHD(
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
  ctx.fillStyle = `rgba(10, 12, 8, ${(0.58 * z).toFixed(2)})`;
  ctx.fillRect(0, 0, DEMO_MOVIE_HD_WIDTH, DEMO_MOVIE_HD_HEIGHT);

  const cx = splitCam ? 246 : DEMO_MOVIE_HD_WIDTH / 2;
  const cy = 198;
  ctx.translate(cx, cy);
  const flipScaleX =
    newspaper.pageTurnProgress > 0
      ? Math.max(0.14, Math.abs(Math.cos(newspaper.pageTurnProgress * Math.PI)))
      : 1;
  const cardScale = splitCam ? 0.96 : 1.0;
  ctx.scale(z * flipScaleX * cardScale, z * cardScale);

  const cardBase = bank.newspaper.cardBase;
  const cardW = cardBase.width;
  const cardH = cardBase.height;
  const left = -Math.round(cardW / 2);
  const top = -Math.round(cardH / 2);

  // 1. Pre-baked 32-Bit Textured Newsprint Broadsheet Base (474x228)
  ctx.drawImage(cardBase, left, top);

  // 2. Crumpled Paper Edges & Clenched 32-Bit Presidential Fists (Gastro & Kultura)
  if (newspaper.crumple > 0.05) {
    const cr = Math.round(newspaper.crumple * 12);
    for (let y = top + 20; y < top + cardH - 22; y += 20) {
      pxRect(ctx, left + 2, y, cr, 9, "#cfc3a1");
      pxRect(ctx, left + cardW - 6 - cr, y + 7, cr, 9, "#cfc3a1");
    }
    ctx.drawImage(bank.newspaper.clenchedFistLeft, left - 18, -26);
    ctx.drawImage(bank.newspaper.clenchedFistRight, left + cardW - 20, -26);
  }

  // 3. Engraved Masthead Header Typography
  ctx.fillStyle = "#fde047";
  ctx.font = 'bold 16px "Pixelify Sans", monospace';
  ctx.fillText(newspaper.sectionTitle, left + 28, top + 29, 250);

  ctx.fillStyle = "#f5eed6";
  ctx.font = 'bold 13px "Pixelify Sans", monospace';
  ctx.textAlign = "right";
  ctx.fillText(pick(DEMO_EXTRA_COPY.paperMasthead, loc), left + cardW - 30, top + 28, 172);
  ctx.textAlign = "left";

  // 4. Framed Left 32-Bit Art Panel (204x164 at x: left+14, y: top+49) + Live Micro-Animations
  renderNewspaperPanelContentHD(ctx, bank, newspaper.panelId, left, top, cardW, state);

  // 5. Page Turn *ŠUST!* Beveled Comic Pop
  if (newspaper.pageTurnProgress > 0.05) {
    pxRect(ctx, -64, -22, 128, 38, INK);
    pxRect(ctx, -62, -20, 124, 34, "#fde047");
    pxRect(ctx, -60, -18, 120, 3, "#ffffff");
    ctx.fillStyle = INK;
    ctx.font = 'bold 21px "Pixelify Sans", monospace';
    ctx.textAlign = "center";
    ctx.fillText(pick(DEMO_EXTRA_COPY.pageTurnPop, loc), 0, 5);
    ctx.textAlign = "left";
  }

  ctx.restore();
  renderPavelReactionCamHD(ctx, bank, state);
}

function renderNewspaperPanelContentHD(
  ctx: CanvasRenderingContext2D,
  bank: DemoMovieSpriteBank,
  panelId: DemoPanelId,
  left: number,
  top: number,
  cardW: number,
  state: DemoMovieState,
) {
  const { newspaper } = state;
  const { newspaper: npSprites } = bank;
  const t = state.timeSec;

  const artX = left + 14;
  const artY = top + 49;
  const artW = 204;
  const artH = 164;

  if (panelId === "ekonomika") {
    if (isPlateReady(bank.plates.ekonomika)) {
      pxRect(ctx, artX - 2, artY - 2, artW + 4, artH + 4, SOR_INK);
      drawImageCover(ctx, bank.plates.ekonomika, artX, artY, artW, artH);
      // Live flashing fuel-price LED badge on the right-side dark price totem
      const spinA = (Math.floor(t * 24) % 80) + 19;
      const spinB = (Math.floor(t * 31) % 80) + 19;
      ctx.fillStyle = "#fde047";
      ctx.font = 'bold 11px "Pixelify Sans", monospace';
      ctx.fillText(`${spinA}.${spinB % 10}`, artX + 168, artY + 62, 30);
      ctx.fillStyle = "#4ade80";
      ctx.fillText(`${spinB}.${spinA % 10}`, artX + 168, artY + 78, 30);
    } else {
      ctx.drawImage(npSprites.artEkonomika, artX, artY);
      // Live spinning 3-slot LED gas price totem digits
      const spinA = (Math.floor(t * 24) % 80) + 19;
      const spinB = (Math.floor(t * 31) % 80) + 19;
      const spinC = (Math.floor(t * 27) % 80) + 19;
      ctx.fillStyle = "#fde047";
      ctx.font = 'bold 14px "Pixelify Sans", monospace';
      ctx.fillText(`${spinA}.${spinB % 10}0`, artX + 128, artY + 90, 44);
      ctx.fillStyle = "#4ade80";
      ctx.fillText(`${spinB}.${spinC % 10}0`, artX + 128, artY + 112, 44);
      ctx.fillStyle = "#fb7185";
      ctx.fillText(`${spinC}.${spinA % 10}0`, artX + 128, artY + 134, 44);
      // Rising gray smoke puffs billowing from overheating price totem
      for (let s = 0; s < 4; s++) {
        const sy = artY + 32 - ((Math.floor(t * 32) + s * 9) % 28);
        const sx = artX + 148 + Math.round(Math.sin(t * 7 + s * 1.4) * 10);
        fillPixelEllipse(ctx, sx, sy, 10, 6, "#94a3b8");
        fillPixelEllipse(ctx, sx - 2, sy - 1, 6, 3, "#cbd5e1");
      }
    }
  } else if (panelId === "hlas_martina") {
    if (isPlateReady(bank.plates.martina)) {
      pxRect(ctx, artX - 2, artY - 2, artW + 4, artH + 4, SOR_INK);
      drawImageCover(ctx, bank.plates.martina, artX, artY, artW, artH);
      // Live miniature explosions & tiny tank inside the blank wood-grain CRT screen
      const boomPulse = Math.floor(t * 10) % 2 === 0;
      const tvX = artX + 26;
      const tvY = artY + 60;
      pxRect(ctx, tvX + 18, tvY + 20, 14, 7, "#4b5563");
      pxRect(ctx, tvX + 21, tvY + 17, 8, 4, "#64748b");
      pxRect(ctx, tvX + 13, tvY + 18, 8, 2, "#94a3b8");
      pxEllipse(
        ctx,
        tvX + 11,
        tvY + 15,
        boomPulse ? 8 : 5,
        boomPulse ? 7 : 4,
        "#f97316",
        "#fde047",
      );
      pxRect(ctx, tvX + 9, tvY + 13, 3, 3, "#ffffff");
      // Red IR click spark from Martina's TV remote
      if (boomPulse) {
        pxRect(ctx, artX + 124, artY + 118, 5, 5, "#ef4444");
        pxRect(ctx, artX + 125, artY + 119, 3, 3, "#fef08a");
      }
      // Floating chain of sleepy gray "Zzz..."
      ctx.fillStyle = "#e2e8f0";
      ctx.font = 'bold 16px "Pixelify Sans", monospace';
      const zFloat = Math.round((t * 16) % 10);
      ctx.fillText("Zzz...", artX + 126, artY + 22 - (zFloat % 6));
    } else {
      ctx.drawImage(npSprites.artMartina, artX, artY);
      // Live miniature explosions & tiny tank inside wood-grain CRT screen (x:15..67, y:29..71)
      const boomPulse = Math.floor(t * 10) % 2 === 0;
      const tvX = artX + 15;
      const tvY = artY + 29;
      pxRect(ctx, tvX + 26, tvY + 24, 18, 9, "#4b5563");
      pxRect(ctx, tvX + 30, tvY + 20, 10, 5, "#64748b");
      pxRect(ctx, tvX + 20, tvY + 21, 10, 2, "#94a3b8");
      pxEllipse(
        ctx,
        tvX + 16,
        tvY + 18,
        boomPulse ? 11 : 7,
        boomPulse ? 9 : 5,
        "#f97316",
        "#fde047",
      );
      pxRect(ctx, tvX + 14, tvY + 16, 4, 4, "#ffffff");
      // Red IR click spark from Martina's TV remote
      if (boomPulse) {
        pxRect(ctx, artX + 59, artY + 106, 5, 5, "#ef4444");
        pxRect(ctx, artX + 60, artY + 107, 3, 3, "#fef08a");
      }
      // Floating chain of sleepy gray "Zzz..."
      ctx.fillStyle = "#e2e8f0";
      ctx.font = 'bold 16px "Pixelify Sans", monospace';
      const zFloat = Math.round((t * 16) % 10);
      ctx.fillText("Zzz...", artX + 124, artY + 22 - (zFloat % 6));
    }
  } else if (panelId === "hlas_tomas") {
    if (isPlateReady(bank.plates.tomas)) {
      pxRect(ctx, artX - 2, artY - 2, artW + 4, artH + 4, SOR_INK);
      drawImageCover(ctx, bank.plates.tomas, artX, artY, artW, artH);
      // Sad rising gray smoke from empty kettle grill
      for (let s = 0; s < 3; s++) {
        const sy = artY + 94 - ((Math.floor(t * 24) + s * 14) % 30);
        const sx = artX + 54 + Math.round(Math.sin(t * 5 + s) * 5);
        fillPixelEllipse(ctx, sx, sy, 7, 4, "#94a3b8");
      }
      // Flickering 32-bit rage flames shooting out of Tomáš's eyes
      const fh = 7 + (Math.floor(t * 14) % 4);
      for (const ex of [artX + 94, artX + 114]) {
        pxRect(ctx, ex - 2, artY + 46 - fh, 8, fh, "#ef4444");
        pxRect(ctx, ex, artY + 47 - Math.round(fh * 0.7), 4, Math.round(fh * 0.7), "#fde047");
        pxRect(ctx, ex + 1, artY + 45, 2, 2, "#ffffff");
      }
    } else {
      // Pulsing crimson rage backdrop behind full-body 32-bit Tomáš (48)
      const redPulse = Math.floor(t * 8) % 2 === 0 ? "#7f1d1d" : "#450a0a";
      pxRect(ctx, artX, artY, artW, artH, redPulse);
      ctx.drawImage(npSprites.artTomas, artX, artY);
      // Sad rising gray smoke from empty kettle grill
      for (let s = 0; s < 3; s++) {
        const sy = artY + 90 - ((Math.floor(t * 24) + s * 14) % 34);
        const sx = artX + 36 + Math.round(Math.sin(t * 5 + s) * 6);
        fillPixelEllipse(ctx, sx, sy, 8, 5, "#94a3b8");
      }
      // Flickering 32-bit rage flames shooting straight out of Tomáš's eyes!
      const fh = 8 + (Math.floor(t * 14) % 5);
      for (const ex of [artX + 104, artX + 121]) {
        pxRect(ctx, ex - 2, artY + 38 - fh, 10, fh, "#ef4444");
        pxRect(ctx, ex, artY + 40 - Math.round(fh * 0.7), 6, Math.round(fh * 0.7), "#fde047");
        pxRect(ctx, ex + 2, artY + 37, 2, 3, "#ffffff");
      }
    }
  } else if (panelId === "gastro") {
    if (isPlateReady(bank.plates.gastro)) {
      pxRect(ctx, artX - 2, artY - 2, artW + 4, artH + 4, SOR_INK);
      drawImageCover(ctx, bank.plates.gastro, artX, artY, artW, artH);
    } else {
      ctx.drawImage(npSprites.artGastroBase, artX, artY);
    }
    // Space Invaders descending formation of 32-bit Borscht Bowls & Flying Varenyky!
    const invShiftX = Math.round(Math.sin(t * 5) * 12);
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const ix = artX + 18 + col * 58 + invShiftX;
        const iy = artY + 10 + row * 32;
        if (row === 0) {
          ctx.drawImage(npSprites.borschtInvader, ix, iy);
        } else {
          ctx.drawImage(npSprites.varenykInvader, ix + 2, iy + 2);
        }
        // Pixel laser beams firing straight down at the crying bread dumpling
        if ((col + Math.floor(t * 6)) % 2 === 0) {
          const ly = iy + 24 + Math.round((t * 72) % 32);
          pxRect(ctx, ix + 18, ly, 3, 10, "#ef4444");
          pxRect(ctx, ix + 19, ly + 2, 1, 6, "#fef08a");
        }
      }
    }
    if (!isPlateReady(bank.plates.gastro)) {
      // Animated glistening blue pixel tears streaming down the procedural dumpling's cheeks
      const tearDrop = Math.floor(t * 16) % 6;
      pxRect(ctx, artX + 88, artY + 125, 4, 10 + tearDrop, "#38bdf8");
      pxRect(ctx, artX + 89, artY + 126, 2, 6, "#e0f2fe");
      pxRect(ctx, artX + 112, artY + 125, 4, 10 + ((tearDrop + 3) % 6), "#38bdf8");
      pxRect(ctx, artX + 113, artY + 126, 2, 6, "#e0f2fe");
    }
  } else if (panelId === "kultura") {
    if (isPlateReady(bank.plates.kultura)) {
      pxRect(ctx, artX - 2, artY - 2, artW + 4, artH + 4, SOR_INK);
      drawImageCover(ctx, bank.plates.kultura, artX, artY, artW, artH);
    } else {
      ctx.drawImage(npSprites.artKultura, artX, artY);
    }
    // Flashing neon concert stage border & glittering *BLING-BLING!* stars + musical notes
    if (Math.floor(t * 10) % 2 === 0) {
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2;
      ctx.strokeRect(artX + 2, artY + 2, artW - 4, artH - 4);
    }
    const pulse = Math.round(Math.sin(t * 10) * 3);
    ctx.font = 'bold 18px "Pixelify Sans", monospace';
    ctx.fillStyle = "#fde047";
    ctx.fillText("★", artX + 54, artY + 58 + pulse);
    ctx.fillText("✦", artX + 134, artY + 84 - pulse);
    ctx.fillStyle = "#f472b6";
    ctx.fillText("♪", artX + 140, artY + 56 + pulse);
    ctx.fillText("♫", artX + 46, artY + 98 - pulse);
  }

  // Right Column: Crisp Editorial Headline & Engraved Gold Subtext Ribbon
  const textX = artX + artW + 10;
  const textW = cardW - (textX - left) - 16;
  const isKultura = panelId === "kultura";

  pxRect(ctx, textX - 2, artY - 2, textW + 4, artH + 4, isKultura ? "#dc2626" : "#292524");
  pxRect(
    ctx,
    textX,
    artY,
    textW,
    artH,
    isKultura ? (Math.floor(t * 10) % 2 === 0 ? "#991b1b" : "#b91c1c") : "#fffbeb",
  );

  ctx.fillStyle = isKultura ? "#ffffff" : "#10140d";
  ctx.font = 'bold 18px "Pixelify Sans", monospace';
  const wrappedHeadline = wrapPixelLines(ctx, newspaper.headline, textW - 18);
  const lineH = wrappedHeadline.length >= 5 ? 21 : 24;
  wrappedHeadline.slice(0, 5).forEach((line, idx) => {
    ctx.fillText(line, textX + 9, artY + 25 + idx * lineH, textW - 18);
  });

  // Bottom subtext strip inside right column
  pxRect(ctx, textX + 6, artY + artH - 30, textW - 12, 24, "#18181b");
  pxRect(ctx, textX + 6, artY + artH - 30, textW - 12, 1, "#f59e0b");
  ctx.fillStyle = "#fde047";
  ctx.font = 'bold 14px "Pixelify Sans", monospace';
  ctx.fillText(newspaper.subtext, textX + 12, artY + artH - 13, textW - 24);
}

/**
 * Renders the native 640x360 beveled 32-bit arcade "PREZIDENTSKÝ KLID" gauge,
 * segmented energy cells, damage popups (*BIP! TUP!*), and 0% overload fireworks.
 */
function renderCalmMeterHD(ctx: CanvasRenderingContext2D, state: DemoMovieState) {
  const { calmMeter } = state;
  if (!calmMeter.visible) return;

  const loc = getLocale();
  const enter = calmMeter.enterProgress;
  if (enter <= 0.02) return;

  const boxW = 352;
  const boxH = 50;
  const bx = DEMO_MOVIE_HD_WIDTH - boxW - 14;
  const by = 22 - Math.round((1 - enter) * 34);
  const shownPct = Math.round(calmMeter.displayPct * calmMeter.fillProgress);

  ctx.save();
  ctx.globalAlpha = enter;

  const borderCol =
    calmMeter.overloaded || calmMeter.hitFlash > 0.2
      ? "#ef4444"
      : calmMeter.displayPct <= 40
        ? "#f97316"
        : "#00f5d4";

  // Beveled Streets-of-Rage-2 Arcade Life-Bar Housing
  drawBeveledArcadePlate(
    ctx,
    bx,
    by,
    boxW,
    boxH,
    "#1e1b4b",
    "#0c0a18",
    borderCol,
    "#312e81",
    "rgba(0,0,0,0.48)",
  );

  // Left Status Emblem Badge
  const badgeCol =
    calmMeter.displayPct > 60 ? "#22c55e" : calmMeter.displayPct > 25 ? "#f59e0b" : "#ef4444";
  pxRect(ctx, bx + 12, by + 10, 26, 28, "#090d16");
  pxRect(ctx, bx + 13, by + 11, 24, 26, "#1e293b");
  pxRect(ctx, bx + 16, by + 14, 18, 20, badgeCol);
  pxRect(ctx, bx + 18, by + 16, 14, 3, "#ffffff");
  pxRect(ctx, bx + 20, by + 21, 10, 8, "#090d16");
  pxRect(ctx, bx + 22, by + 23, 6, 4, "#fde047");

  // Label: "PREZIDENTSKÝ KLID: 100 %"
  const label = `${pick(DEMO_EXTRA_COPY.calmMeterLabel, loc)}: ${shownPct} %`;
  ctx.font = 'bold 16px "Pixelify Sans", monospace';
  ctx.fillStyle = "#090d16";
  ctx.fillText(label, bx + 47, by + 24, boxW - 60);
  ctx.fillStyle = calmMeter.overloaded ? "#ef4444" : "#fde047";
  ctx.fillText(label, bx + 46, by + 23, boxW - 60);

  // Recessed LCD Energy Bar with 20 Discrete Glowing Segments
  const barX = bx + 46;
  const barY = by + 29;
  const barW = boxW - 60;
  const barH = 13;
  pxRect(ctx, barX - 1, barY - 1, barW + 2, barH + 2, "#020617");
  pxRect(ctx, barX, barY, barW, barH, "#0f172a");

  const segCount = 20;
  const gap = 2;
  const segW = Math.floor((barW - gap * (segCount + 1)) / segCount);
  const litSegs = Math.round((shownPct / 100) * segCount);
  for (let s = 0; s < segCount; s++) {
    const sx = barX + gap + s * (segW + gap);
    if (s < litSegs) {
      const segFill =
        calmMeter.displayPct > 60
          ? s > 15
            ? "#4ade80"
            : "#22c55e"
          : calmMeter.displayPct > 25
            ? "#f59e0b"
            : "#ef4444";
      const segHi =
        calmMeter.displayPct > 60 ? "#bbf7d0" : calmMeter.displayPct > 25 ? "#fef08a" : "#fca5a5";
      pxRect(ctx, sx, barY + 2, segW, barH - 4, segFill);
      pxRect(ctx, sx, barY + 2, segW, 2, segHi);
    } else {
      pxRect(ctx, sx, barY + 2, segW, barH - 4, "#1e293b");
    }
  }

  // Platformer damage sound popup (*BIP! TUP!*) with arcade starburst impact
  if (calmMeter.damagePopAlpha > 0.05 && !calmMeter.overloaded) {
    ctx.save();
    ctx.globalAlpha = calmMeter.damagePopAlpha;
    drawStarburstImpact(ctx, bx - 56, by + 23, 42, 29, 12, "#ef4444", "#fde047", SOR_INK);
    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 17px "Pixelify Sans", monospace';
    ctx.textAlign = "center";
    ctx.fillText(pick(DEMO_EXTRA_COPY.damagePop, loc), bx - 56, by + 29);
    ctx.restore();
  }

  // 0% Overload Banner + Pixel Firework Explosion
  if (calmMeter.overloaded) {
    const p = calmMeter.explosionProgress;
    if (p < 0.95) {
      const numSparks = 16;
      for (let i = 0; i < numSparks; i++) {
        const ang = (i / numSparks) * Math.PI * 2;
        const dist = p * 116;
        const sx = bx + boxW / 2 + Math.cos(ang) * dist;
        const sy = by + boxH / 2 + Math.sin(ang) * dist;
        const col = i % 3 === 0 ? "#fde047" : i % 3 === 1 ? "#ef4444" : "#00f5d4";
        pxRect(ctx, sx - 4, sy - 4, 8, 8, col);
      }
    }

    pxRect(ctx, bx - 18, by + boxH + 5, boxW + 18, 32, INK);
    pxRect(
      ctx,
      bx - 16,
      by + boxH + 7,
      boxW + 14,
      28,
      Math.floor(state.timeSec * 12) % 2 === 0 ? "#dc2626" : "#fbbf24",
    );
    ctx.fillStyle = Math.floor(state.timeSec * 12) % 2 === 0 ? "#ffffff" : "#10140d";
    ctx.font = 'bold 18px "Pixelify Sans", monospace';
    ctx.textAlign = "center";
    ctx.fillText(
      pick(DEMO_EXTRA_COPY.calmOverloadText, loc),
      bx + boxW / 2 - 9,
      by + boxH + 27,
      boxW + 6,
    );
    ctx.textAlign = "left";
  }
  ctx.restore();
}

/**
 * Renders native 640x360 32-bit beveled dialogue bubbles pointing accurately to full-body
 * seated Pavel, Eva, or the Cockpit Pilot.
 */
function drawSpeechBubbleHD(ctx: CanvasRenderingContext2D, state: DemoMovieState) {
  if (!state.speechBubble) return;
  const { speakerId, speaker, text, visibleChars, alpha } = state.speechBubble;
  if (alpha <= 0.05) return;

  const isEva = speakerId === "eva";
  const isPilot = speakerId === "pilot";

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'bold 18px "Pixelify Sans", monospace';
  const maxTextW = 472;
  const wrapped = wrapPixelLines(ctx, text, maxTextW);
  let longestW = 0;
  for (const line of wrapped) {
    longestW = Math.max(longestW, Math.ceil(ctx.measureText(line).width));
  }

  const bw = Math.min(maxTextW + 32, Math.max(256, longestW + 32));
  const lineH = 23;
  const bh = Math.max(48, 22 + wrapped.length * lineH);
  const bx = isPilot
    ? DEMO_MOVIE_HD_WIDTH - bw - 18
    : isEva
      ? Math.max(20, Math.min(DEMO_MOVIE_HD_WIDTH - bw - 18, 134))
      : 22;
  const by = 40;
  const tailX = isPilot
    ? Math.max(bx + 28, Math.min(bx + bw - 36, 554))
    : isEva
      ? Math.max(bx + 28, Math.min(bx + bw - 36, 366))
      : Math.max(bx + 28, Math.min(bx + bw - 36, 102));

  const bgFill = isPilot ? "#ecfeff" : isEva ? "#fff5f7" : "#fef9e7";
  const trimFill = isPilot ? "#22d3ee" : isEva ? "#ec4899" : "#fbbf24";
  const darkTrim = isPilot ? "#0e7490" : isEva ? "#831843" : "#b45309";
  const tagFill = isPilot ? "#0e7490" : isEva ? "#831843" : "#1e1b4b";

  drawBeveledArcadePlate(
    ctx,
    bx,
    by,
    bw,
    bh,
    bgFill,
    "#e7dfc8",
    trimFill,
    darkTrim,
    "rgba(0,0,0,0.45)",
  );

  // Beveled Speaker Nameplate Tag with Rivets
  ctx.font = 'bold 14px "Pixelify Sans", monospace';
  const tagW = Math.ceil(ctx.measureText(speaker).width) + 22;
  const tagX = isEva || isPilot ? bx + bw - tagW - 10 : bx + 10;
  const tagY = by - 18;
  pxRect(ctx, tagX, tagY, tagW, 20, INK);
  pxRect(ctx, tagX + 2, tagY + 2, tagW - 4, 16, tagFill);
  pxRect(ctx, tagX + 2, tagY + 2, tagW - 4, 2, "rgba(255,255,255,0.22)");
  ctx.fillStyle = "#fde047";
  ctx.fillText(speaker, tagX + 11, tagY + 15);

  // Pointer Tail
  pxRect(ctx, tailX, by + bh, 14, 9, INK);
  pxRect(ctx, tailX + 2, by + bh - 2, 10, 8, bgFill);

  // Crisp Native 640x360 Typewriter Text Reveal
  ctx.font = 'bold 18px "Pixelify Sans", monospace';
  ctx.fillStyle = "#10140d";
  let charsLeft = visibleChars;
  for (let i = 0; i < wrapped.length; i++) {
    const line = wrapped[i]!;
    if (charsLeft <= 0) break;
    const shown = line.slice(0, charsLeft);
    ctx.fillText(shown, bx + 16, by + 28 + i * lineH, bw - 32);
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

  // Virtual Camera Rig + Shake applied cleanly to the Native 640x360 World Layer
  const shakeX =
    state.cameraShake > 0.02 ? Math.round(Math.sin(state.timeSec * 67) * state.cameraShake * 7) : 0;
  const shakeY =
    state.cameraShake > 0.02 ? Math.round(Math.cos(state.timeSec * 53) * state.cameraShake * 5) : 0;
  const cam = state.camera;

  ctx.translate(
    DEMO_MOVIE_HD_WIDTH / 2 + shakeX + cam.whipPanX * HD_SCALE_X,
    DEMO_MOVIE_HD_HEIGHT / 2 + shakeY,
  );
  if (Math.abs(cam.tiltDeg) > 0.01) {
    ctx.rotate((cam.tiltDeg * Math.PI) / 180);
  }
  if (Math.abs(cam.zoom - 1) > 0.002) {
    ctx.scale(cam.zoom, cam.zoom);
  }
  ctx.translate(
    -DEMO_MOVIE_HD_WIDTH / 2 - cam.panX * HD_SCALE_X,
    -DEMO_MOVIE_HD_HEIGHT / 2 - cam.panY * HD_SCALE_Y,
  );

  if (state.act === 2) {
    renderDemoMovieAct2World(ctx, bank, state, reducedMotion);
  } else {
    renderPresidentialCabinHD(ctx, bank, state, reducedMotion);
    if (state.beatId === "turn_ukraine" && Math.abs(state.cabin.bankAngleDeg) > 4) {
      drawArcadeSpeedlines(
        ctx,
        0,
        0,
        DEMO_MOVIE_HD_WIDTH,
        DEMO_MOVIE_HD_HEIGHT,
        "#fde047",
        state.timeSec * 3.5,
        "diagonal",
        0.55,
        reducedMotion,
      );
    }
  }

  ctx.restore();

  // Native 640x360 Screen-Space Overlays (zero upscaling across entire 95s movie!)
  if (state.act === 2) {
    renderDemoMovieAct2Overlay(ctx, state, reducedMotion);
  } else {
    if (state.newspaper.zoom > 0.03 && state.newspaper.panelId === "front_page") {
      renderFrontPageBroadsheetHD(ctx, bank, state, reducedMotion);
    } else {
      renderNewspaperOverlayHD(ctx, bank, state);
    }
    renderCalmMeterHD(ctx, state);
    if (state.speechBubble) {
      drawSpeechBubbleHD(ctx, state);
    }
  }

  // Atmospheric Edge Vignette (Native 640x360)
  if (cam.vignette > 0.02) {
    const grad = ctx.createRadialGradient(
      DEMO_MOVIE_HD_WIDTH / 2,
      DEMO_MOVIE_HD_HEIGHT / 2,
      DEMO_MOVIE_HD_WIDTH * 0.25,
      DEMO_MOVIE_HD_WIDTH / 2,
      DEMO_MOVIE_HD_HEIGHT / 2,
      DEMO_MOVIE_HD_WIDTH * 0.65,
    );
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, `rgba(6,4,2,${cam.vignette.toFixed(2)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, DEMO_MOVIE_HD_WIDTH, DEMO_MOVIE_HD_HEIGHT);
  }

  // Cinematic Letterbox Bars (Native 640x360)
  const hdLetterbox = Math.round(state.letterboxPx * 1.25);
  if (hdLetterbox > 0) {
    pxRect(ctx, 0, 0, DEMO_MOVIE_HD_WIDTH, hdLetterbox, "#080b07");
    pxRect(ctx, 0, hdLetterbox - 1, DEMO_MOVIE_HD_WIDTH, 1, "#2a2417");
    pxRect(ctx, 0, DEMO_MOVIE_HD_HEIGHT - hdLetterbox, DEMO_MOVIE_HD_WIDTH, hdLetterbox, "#080b07");
  }

  // Subtle CRT scanline & edge-bloom polish (kept light so text stays razor-sharp)
  drawCrtScanlines(ctx, DEMO_MOVIE_HD_WIDTH, DEMO_MOVIE_HD_HEIGHT, 0.06);

  // Crisp Subtitle Caption Bar at bottom safe area (Native 640x360)
  drawBeveledArcadePlate(
    ctx,
    14,
    DEMO_MOVIE_HD_HEIGHT - 35,
    DEMO_MOVIE_HD_WIDTH - 28,
    30,
    "#15122b",
    "#090814",
    "#fbbf24",
    "#78350f",
  );
  ctx.fillStyle = "#fef9c3";
  ctx.textAlign = "center";
  ctx.font = 'bold 16px "Pixelify Sans", monospace';
  ctx.fillText(
    state.subtitle,
    DEMO_MOVIE_HD_WIDTH / 2,
    DEMO_MOVIE_HD_HEIGHT - 14,
    DEMO_MOVIE_HD_WIDTH - 44,
  );
  ctx.textAlign = "left";

  // 32-bit Flash
  if (state.flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 251, 235, ${state.flashAlpha.toFixed(2)})`;
    ctx.fillRect(0, 0, DEMO_MOVIE_HD_WIDTH, DEMO_MOVIE_HD_HEIGHT);
  }

  // Clean Cross-Panel Scan Pulse
  if (state.transitionAlpha > 0.02) {
    ctx.fillStyle = `rgba(10, 14, 8, ${(state.transitionAlpha * 0.75).toFixed(2)})`;
    ctx.fillRect(0, 0, DEMO_MOVIE_HD_WIDTH, DEMO_MOVIE_HD_HEIGHT);
  }
}
