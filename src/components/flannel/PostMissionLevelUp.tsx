import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FastForward, Flame } from "lucide-react";
import { synth } from "@/game/audio";
import {
  getVanityCanvasSprites,
  getVanityPixelDataUrls,
  getVanityRankTier,
} from "@/game/graphics/VanityPixelArt";
import type { MissionId } from "@/game/missions";
import { formatNumber, interpolate, pick, useLocale } from "@/game/i18n";
import { CEREMONY_COPY } from "@/game/i18n/ui";
import {
  computeArcadeFeverState,
  computeCeremonyBeatTimeline,
  computeCzechPopularityPercent,
  FAKE_STAT_SPECS,
  formatCompactVanityNumber,
  getFakeStatSpecs,
  interpolateVanityFrame,
  resolveProgressiveCallouts,
  type FakeStatId,
  type PostMissionVanityResult,
  type VanityFrameSnapshot,
} from "@/game/vanityProgression";
import type { PostMissionUnlocks } from "@/game/unlocks";
import pavelPortraitLoud from "@/assets/images/pavel_hud_loud_v2_1795894848410.jpg";
import pavelPortraitStealth from "@/assets/images/pavel_hud_stealth_v2_1795894848362.jpg";

interface FlyingTag {
  x: number;
  y: number;
  vx: number;
  vy: number;
  spinPhase: number;
  life: number;
  maxLife: number;
  gold: boolean;
}

interface PixelSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  starIdx: number; // -1 = square pixel spark, >=0 = 4-point starburst sprite
}

interface PixelExplosion {
  x: number;
  y: number;
  scale: number;
  life: number;
  maxLife: number;
}

interface PixelBolt {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  color: string;
  life: number;
  maxLife: number;
}

interface ArcadeCallout {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

const ARCADE_PALETTE = [
  "#ffd60a",
  "#00f5d4",
  "#ff4d6d",
  "#9ef01a",
  "#c084fc",
  "#ff9e00",
  "#ffffff",
];
const XP_SEGMENTS = 24;
const STAT_MINI_SEGMENTS = 16;
const POPULARITY_SEGMENTS = 20;

export function PostMissionLevelUp({
  result,
  missionId,
  victory,
  unlocks,
  onDone,
}: {
  result: PostMissionVanityResult;
  missionId: MissionId;
  victory: boolean;
  unlocks?: PostMissionUnlocks | null;
  onDone: () => void;
}) {
  const locale = useLocale();
  const popPhrasesRef = useRef(pick(CEREMONY_COPY.popPhrases, locale));
  popPhrasesRef.current = pick(CEREMONY_COPY.popPhrases, locale);

  const reducedMotion = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,
    [],
  );

  const pixelUrls = useMemo(() => getVanityPixelDataUrls(), []);
  const hasUnlocks = Boolean(
    unlocks?.isFirstClear && (unlocks.arsenal.length > 0 || unlocks.hostiles.length > 0),
  );

  // Adaptive duration for the 3-beat 90s arcade choreography
  const durationMs = useMemo(() => {
    if (reducedMotion) return 0;
    if (hasUnlocks) {
      return Math.min(6000, Math.max(4600, 4400 + Math.min(1600, result.levelsGained * 16)));
    }
    return Math.min(4800, Math.max(3600, 3400 + Math.min(1400, result.levelsGained * 16)));
  }, [hasUnlocks, reducedMotion, result.levelsGained]);

  const [progress, setProgress] = useState(reducedMotion ? 1 : 0);
  const [pollClockSec, setPollClockSec] = useState(0);
  const [pulseKey, setPulseKey] = useState(0);
  const [rankPopKey, setRankPopKey] = useState(0);
  const [barFlashKey, setBarFlashKey] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const lastLevelRef = useRef(result.previous.vanityLevel);
  const lastTitleRef = useRef(result.previousTitle);
  const finishedRef = useRef(reducedMotion);
  const progressRef = useRef(reducedMotion ? 1 : 0);
  const shakePowerRef = useRef(0);
  const flashAlphaRef = useRef(0);
  const rankFlashQueuedRef = useRef(false);
  const slammedStatsRef = useRef<Set<FakeStatId>>(new Set());
  const popBoingedRef = useRef(false);
  const unlockFanfareRef = useRef(false);

  const timeline = useMemo(
    () => computeCeremonyBeatTimeline(progress, hasUnlocks),
    [hasUnlocks, progress],
  );

  const snapshot: VanityFrameSnapshot = useMemo(
    () => interpolateVanityFrame(result, timeline.xpProgress, locale),
    [locale, result, timeline.xpProgress],
  );
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;

  const levelsGainedSoFar = Math.max(0, snapshot.level - result.previous.vanityLevel);
  const fever = useMemo(
    () =>
      computeArcadeFeverState(
        progress >= 1 ? 1 : timeline.xpProgress,
        levelsGainedSoFar,
        result.previousTitle,
        snapshot.title,
        locale,
      ),
    [
      levelsGainedSoFar,
      locale,
      progress,
      result.previousTitle,
      snapshot.title,
      timeline.xpProgress,
    ],
  );
  const feverRef = useRef(fever);
  feverRef.current = fever;

  const progressiveCallouts = useMemo(
    () => resolveProgressiveCallouts(result, snapshot, timeline.xpProgress, locale),
    [locale, result, snapshot, timeline.xpProgress],
  );

  const czechPopularity = useMemo(
    () =>
      reducedMotion ? 50 : computeCzechPopularityPercent(pollClockSec, timeline.popularityProgress),
    [pollClockSec, reducedMotion, timeline.popularityProgress],
  );

  const rankTier = getVanityRankTier(snapshot.level);
  const done = progress >= 1;

  // Keep Czech Republic Popularity subtly flickering between 48-52% even after the ceremony settles
  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return;
    const start = performance.now();
    const id = window.setInterval(() => {
      setPollClockSec((performance.now() - start) / 1000);
    }, 180);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  const skipToFinish = useCallback(() => {
    progressRef.current = 1;
    setProgress(1);
    if (!finishedRef.current) {
      finishedRef.current = true;
      setPulseKey((k) => k + 1);
      setRankPopKey((k) => k + 1);
      if (!reducedMotion) {
        shakePowerRef.current = 11;
        flashAlphaRef.current = 0.72;
      }
      synth.ensure();
      synth.vanityCrescendo();
    }
  }, [reducedMotion]);

  // Main requestAnimationFrame odometer cascade + 90s arcade audio & impact triggers
  useEffect(() => {
    if (reducedMotion) {
      finishedRef.current = true;
      return;
    }

    synth.ensure();
    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      if (finishedRef.current) return;
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / Math.max(1, durationMs));
      progressRef.current = p;
      setProgress(p);

      const curTimeline = computeCeremonyBeatTimeline(p, hasUnlocks);
      const snap = interpolateVanityFrame(result, curTimeline.xpProgress);
      const gained = Math.max(0, snap.level - result.previous.vanityLevel);
      const curFever = computeArcadeFeverState(
        p >= 1 ? 1 : curTimeline.xpProgress,
        gained,
        result.previousTitle,
        snap.title,
      );

      if (snap.level > lastLevelRef.current) {
        const jump = snap.level - lastLevelRef.current;
        lastLevelRef.current = snap.level;
        setPulseKey((k) => k + 1);
        setBarFlashKey((k) => k + 1);
        shakePowerRef.current = Math.max(
          shakePowerRef.current,
          curFever.tier >= 3 ? 5.5 : curFever.tier >= 2 ? 3.5 : 2.2,
        );
        synth.vanityLevelTick(gained + jump, curFever.tier);
      }

      if (snap.title !== lastTitleRef.current) {
        lastTitleRef.current = snap.title;
        setRankPopKey((k) => k + 1);
        shakePowerRef.current = Math.max(shakePowerRef.current, 9.5);
        flashAlphaRef.current = Math.max(flashAlphaRef.current, 0.58);
        rankFlashQueuedRef.current = true;
        synth.vanityRankUp();
      }

      // Beat 2: Staggered Fake Stat bar slams
      for (let i = 0; i < FAKE_STAT_SPECS.length; i++) {
        const sid = FAKE_STAT_SPECS[i]!.id;
        if (curTimeline.statFills[sid] >= 1 && !slammedStatsRef.current.has(sid)) {
          slammedStatsRef.current.add(sid);
          shakePowerRef.current = Math.max(shakePowerRef.current, 3.2);
          synth.vanityStatBarSlam(i);
        }
      }

      // Beat 2 finale: Czech Republic Popularity ceiling boing
      if (curTimeline.popularityProgress >= 0.65 && !popBoingedRef.current) {
        popBoingedRef.current = true;
        synth.vanityPopularityBoing();
      }

      // Beat 3: New Arsenal & Hostile Intel fanfare
      if (hasUnlocks && curTimeline.unlockProgress >= 0.08 && !unlockFanfareRef.current) {
        unlockFanfareRef.current = true;
        shakePowerRef.current = Math.max(shakePowerRef.current, 9.0);
        flashAlphaRef.current = Math.max(flashAlphaRef.current, 0.52);
        synth.vanityUnlockFanfare(Boolean(unlocks?.arsenal.length));
      }

      if (p >= 1) {
        finishedRef.current = true;
        shakePowerRef.current = 12;
        flashAlphaRef.current = 0.78;
        synth.vanityCrescendo();
        return;
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [durationMs, hasUnlocks, reducedMotion, result, unlocks]);

  // Keyboard controls: Space/Enter skips then continues; Escape always exits to Debrief
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onDone();
        return;
      }
      if (event.code === "Space" || event.code === "Enter") {
        event.preventDefault();
        event.stopPropagation();
        if (progressRef.current < 1) {
          skipToFinish();
        } else {
          onDone();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [onDone, skipToFinish]);

  // Bombastic 90s Pixel-Art Arcade Canvas 2D FX Stage (Mode-7 floor, sunburst, speedlines,
  // pixel dog-tag fountains, 16-bit explosions, lightning bolts, starbursts, screen-shake & hit-flash)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sprites = getVanityCanvasSprites();

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const tags: FlyingTag[] = [];
    const sparks: PixelSpark[] = [];
    const explosions: PixelExplosion[] = [];
    const bolts: PixelBolt[] = [];
    const words: ArcadeCallout[] = [];
    let spawnTagAcc = 0;
    let floorScroll = 0;
    let prevCanvasLv = result.previous.vanityLevel;
    let didFinaleBurst = false;
    let lastFrameTime = performance.now();

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
    };
    resize();
    window.addEventListener("resize", resize);

    const pickPerimeterPoint = (cx: number, cy: number, sideHint: number) => {
      const cardHalfW = Math.min(410, width * 0.43);
      const marginX = Math.max(76, cx - cardHalfW);
      if (width > 900) {
        const side = sideHint >= 0 ? 1 : -1;
        return {
          x: cx + side * (cardHalfW + 32 + Math.random() * Math.max(44, marginX - 54)),
          y:
            height > 680 && Math.random() < 0.28
              ? Math.max(44, cy - 305 + (Math.random() - 0.5) * 44)
              : Math.max(66, Math.min(height - 76, cy + (Math.random() - 0.5) * 340)),
        };
      }
      return {
        x: cx + (Math.random() - 0.5) * (width * 0.8),
        y: Math.max(52, Math.min(height - 52, cy + (Math.random() - 0.5) * (height * 0.72))),
      };
    };

    const spawnBurst = (cx: number, cy: number, count: number, minSpeed = 100, maxSpeed = 380) => {
      for (let i = 0; i < count; i++) {
        if (sparks.length >= 260) break;
        const ang = Math.random() * Math.PI * 2;
        const spd = minSpeed + Math.random() * (maxSpeed - minSpeed);
        const isStar = Math.random() < 0.26;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          size: 4 + Math.floor(Math.random() * 5),
          color: ARCADE_PALETTE[Math.floor(Math.random() * ARCADE_PALETTE.length)]!,
          life: 0.42 + Math.random() * 0.58,
          maxLife: 1.0,
          starIdx: isStar ? Math.floor(Math.random() * 5) : -1,
        });
      }
    };

    const spawnPixelBoom = (x: number, y: number, scale = 1.15) => {
      if (explosions.length >= 16) return;
      explosions.push({ x, y, scale, life: 0.36, maxLife: 0.36 });
    };

    const spawnBolt = (cx: number, cy: number, side: number) => {
      if (bolts.length >= 12) return;
      const cardHalfW = Math.min(400, width * 0.42);
      const sx = cx + side * cardHalfW;
      const sy = cy + (Math.random() - 0.5) * 260;
      const ex = sx + side * (110 + Math.random() * 180);
      const ey = sy + (Math.random() - 0.5) * 180;
      bolts.push({
        x0: sx,
        y0: sy,
        x1: ex,
        y1: ey,
        color: Math.random() < 0.5 ? "#00f5d4" : "#ffd60a",
        life: 0.16,
        maxLife: 0.16,
      });
    };

    const spawnTag = (cx: number, cy: number) => {
      if (tags.length >= 56) return;
      const fromLeft = Math.random() < 0.5;
      const startX = fromLeft
        ? Math.max(40, cx - Math.min(440, width * 0.36) + (Math.random() - 0.5) * 160)
        : Math.min(width - 40, cx + Math.min(440, width * 0.36) + (Math.random() - 0.5) * 160);
      const startY = height - 18;
      const targetX = cx + (Math.random() - 0.5) * 220;
      const targetY = cy - 95;
      const flight = 0.48 + Math.random() * 0.24;
      tags.push({
        x: startX,
        y: startY,
        vx: (targetX - startX) / flight,
        vy: (targetY - startY) / flight - 190,
        spinPhase: Math.random() * Math.PI * 2,
        life: flight,
        maxLife: flight,
        gold: Math.random() < 0.42,
      });
    };

    const drawPixelCheckeredHorizon = (horizonY: number, scroll: number, feverTier: number) => {
      const floorH = Math.max(0, height - horizonY);
      if (floorH < 24) return;
      const bands = 11;
      const accentA = victory
        ? feverTier >= 3
          ? "rgba(255, 196, 0, 0.22)"
          : "rgba(255, 214, 10, 0.15)"
        : "rgba(0, 245, 212, 0.16)";
      const accentB = "rgba(10, 16, 10, 0.55)";

      // Glowing 90s horizon raster bar
      ctx.fillStyle = victory ? "#ffd60a" : "#00f5d4";
      ctx.globalAlpha = 0.55;
      ctx.fillRect(0, Math.round(horizonY) - 2, width, 3);
      ctx.globalAlpha = 1;

      for (let b = 0; b < bands; b++) {
        const t0 = b / bands;
        const t1 = (b + 1) / bands;
        // Perspective quadratic spacing
        const y0 = Math.round(horizonY + t0 * t0 * floorH);
        const y1 = Math.round(horizonY + t1 * t1 * floorH);
        const rowH = Math.max(2, y1 - y0);
        const tileW = Math.max(18, Math.round(28 + t0 * t0 * 140));
        const rowIndex = Math.floor(scroll * 6 + b);
        const shift = ((scroll * 110 * (0.2 + t0)) % (tileW * 2)) - tileW * 2;
        const cols = Math.ceil(width / tileW) + 4;
        for (let c = -2; c < cols; c++) {
          const isLit = (c + rowIndex) % 2 === 0;
          ctx.fillStyle = isLit ? accentA : accentB;
          ctx.fillRect(Math.round(c * tileW + shift), y0, tileW, rowH);
        }
      }
    };

    const drawPixelLightning = (bolt: PixelBolt) => {
      const segs = 7;
      ctx.strokeStyle = "#090c07";
      ctx.lineWidth = 6;
      ctx.beginPath();
      const pts: Array<[number, number]> = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const jitter = i === 0 || i === segs ? 0 : (Math.random() - 0.5) * 34;
        const px = Math.round(bolt.x0 + (bolt.x1 - bolt.x0) * f + jitter);
        const py = Math.round(bolt.y0 + (bolt.y1 - bolt.y0) * f + jitter);
        pts.push([px, py]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.strokeStyle = bolt.color;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const [px, py] = pts[i]!;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.44;
      const tSec = now / 1000;
      const p = progressRef.current;
      const snap = snapshotRef.current;
      const curFever = feverRef.current;

      // Apply GPU-composited arcade cabinet screen-shake (zero React re-renders)
      if (!reducedMotion && cardRef.current) {
        if (shakePowerRef.current > 0.2) {
          const mag = shakePowerRef.current;
          const sx = Math.round((Math.random() * 2 - 1) * mag);
          const sy = Math.round((Math.random() * 2 - 1) * mag * 0.7);
          cardRef.current.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;
          shakePowerRef.current *= Math.pow(0.012, dt);
        } else {
          shakePowerRef.current = 0;
          cardRef.current.style.transform = "translate3d(0px, 0px, 0)";
        }
      }

      // 1. Dual-layer 90s Capcom/Neo-Geo rotating sunburst beams
      const rayCount = 20;
      const rotBase = reducedMotion ? 0.18 : tSec * (0.28 + curFever.speedMultiplier * 0.38);
      const rayRadius = Math.hypot(width, height) * 0.78;
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < rayCount; i++) {
        const a0 = rotBase + (i / rayCount) * Math.PI * 2;
        const a1 = a0 + (Math.PI / rayCount) * 0.92;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a0) * rayRadius, Math.sin(a0) * rayRadius);
        ctx.lineTo(Math.cos(a1) * rayRadius, Math.sin(a1) * rayRadius);
        ctx.closePath();
        if (i % 2 === 0) {
          ctx.fillStyle = victory
            ? curFever.tier >= 3
              ? "rgba(255, 214, 10, 0.2)"
              : "rgba(255, 214, 10, 0.14)"
            : "rgba(0, 245, 212, 0.14)";
        } else {
          ctx.fillStyle = victory ? "rgba(255, 77, 109, 0.065)" : "rgba(56, 189, 248, 0.065)";
        }
        ctx.fill();
      }
      ctx.restore();

      // 2. Retro 16-bit OutRun / Mode-7 checkered arcade floor at the bottom third
      floorScroll += reducedMotion ? 0 : dt * (0.65 + curFever.speedMultiplier * 0.85);
      drawPixelCheckeredHorizon(height * 0.68, floorScroll, curFever.tier);

      // 3. Radial 90s anime / Street Fighter speedlines during active overdrive
      if (!reducedMotion && p < 1) {
        const lineCount = curFever.tier >= 3 ? 34 : curFever.tier >= 2 ? 22 : 12;
        ctx.save();
        ctx.translate(cx, cy);
        for (let i = 0; i < lineCount; i++) {
          const ang = (i / lineCount) * Math.PI * 2 + Math.sin(tSec * 5 + i) * 0.04;
          const phase = (tSec * (2.6 + curFever.speedMultiplier) + i * 0.37) % 1;
          const inner = 190 + phase * 180;
          const outer = inner + 110 + curFever.tier * 36;
          ctx.strokeStyle =
            i % 3 === 0
              ? "rgba(255, 255, 255, 0.32)"
              : victory
                ? "rgba(255, 214, 10, 0.34)"
                : "rgba(0, 245, 212, 0.32)";
          ctx.lineWidth = i % 3 === 0 ? 3 : 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
          ctx.lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (reducedMotion) return;

      // 4. Twin pixel dog-tag fountains & level-up explosions / lightning / callouts
      if (p < 1) {
        spawnTagAcc += dt * (34 + Math.min(44, result.dogTagsAwarded * 0.55));
        while (spawnTagAcc >= 1) {
          spawnTagAcc -= 1;
          spawnTag(cx, cy);
        }
      }

      if (rankFlashQueuedRef.current) {
        rankFlashQueuedRef.current = false;
        const leftPt = pickPerimeterPoint(cx, cy, -1);
        const rightPt = pickPerimeterPoint(cx, cy, 1);
        spawnPixelBoom(leftPt.x, leftPt.y, 1.55);
        spawnPixelBoom(rightPt.x, rightPt.y, 1.55);
        spawnBurst(leftPt.x, leftPt.y, 18, 120, 420);
        spawnBurst(rightPt.x, rightPt.y, 18, 120, 420);
        spawnBolt(cx, cy, -1);
        spawnBolt(cx, cy, 1);
      }

      if (snap.level > prevCanvasLv) {
        prevCanvasLv = snap.level;
        const side = snap.level % 2 === 0 ? -1 : 1;
        const pt = pickPerimeterPoint(cx, cy, side);
        spawnBurst(pt.x, pt.y, 11, 105, 340);
        if (snap.level % 2 === 0) {
          spawnPixelBoom(pt.x, pt.y, 0.9 + Math.random() * 0.45);
        }
        if (curFever.tier >= 2 && snap.level % 3 === 0) {
          spawnBolt(cx, cy, side);
        }
        if (words.length < 11) {
          const phrases = popPhrasesRef.current;
          const phrase = phrases[snap.level % phrases.length]!;
          words.push({
            x: Math.max(96, Math.min(width - 96, pt.x)),
            y: pt.y,
            vy: -58 - Math.random() * 48,
            text: phrase,
            color: ARCADE_PALETTE[snap.level % ARCADE_PALETTE.length]!,
            life: 0.95,
            maxLife: 0.95,
            scale: curFever.tier >= 3 ? 1.25 : 1.0,
          });
        }
      }

      if (p >= 1 && !didFinaleBurst) {
        didFinaleBurst = true;
        const ringX = Math.min(width * 0.43, 445);
        const topY = Math.max(58, cy - 305);
        spawnPixelBoom(cx - ringX, cy - 110, 1.8);
        spawnPixelBoom(cx + ringX, cy - 110, 1.8);
        spawnPixelBoom(cx - ringX * 0.88, cy + 95, 1.55);
        spawnPixelBoom(cx + ringX * 0.88, cy + 95, 1.55);
        spawnPixelBoom(cx, topY, 1.9);
        spawnBurst(cx - ringX, cy - 90, 32, 150, 500);
        spawnBurst(cx + ringX, cy - 90, 32, 150, 500);
        spawnBurst(cx, topY, 36, 160, 540);
        spawnBolt(cx, cy, -1);
        spawnBolt(cx, cy, 1);
      }

      // 5. Step & draw crisp pixel dog tags
      for (let i = tags.length - 1; i >= 0; i--) {
        const tag = tags[i]!;
        tag.life -= dt;
        tag.vy += 310 * dt;
        tag.x += tag.vx * dt;
        tag.y += tag.vy * dt;
        tag.spinPhase += dt * 18;
        if (tag.life <= 0) {
          spawnBurst(tag.x, tag.y, 4, 60, 190);
          tags.splice(i, 1);
          continue;
        }
        const sprSet = tag.gold ? sprites?.dogTagGold : sprites?.dogTagSilver;
        const spr = sprSet ? sprSet[Math.floor(tag.spinPhase) % 2] : null;
        if (spr) {
          ctx.drawImage(spr, Math.round(tag.x - spr.width / 2), Math.round(tag.y - spr.height / 2));
        }
      }

      // 6. Step & draw 4-frame 16-bit pixel explosions
      for (let i = explosions.length - 1; i >= 0; i--) {
        const ex = explosions[i]!;
        ex.life -= dt;
        if (ex.life <= 0) {
          explosions.splice(i, 1);
          continue;
        }
        const ratio = 1 - ex.life / ex.maxLife;
        const frameIdx = Math.min(3, Math.floor(ratio * 4));
        const frameCanvas = sprites?.explosions[frameIdx];
        if (frameCanvas) {
          const w = Math.round(frameCanvas.width * ex.scale);
          const h = Math.round(frameCanvas.height * ex.scale);
          ctx.drawImage(frameCanvas, Math.round(ex.x - w / 2), Math.round(ex.y - h / 2), w, h);
        }
      }

      // 7. Step & draw pixel lightning bolts
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i]!;
        b.life -= dt;
        if (b.life <= 0) {
          bolts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, Math.min(1, b.life / b.maxLife));
        drawPixelLightning(b);
      }
      ctx.globalAlpha = 1;

      // 8. Step & draw pixel sparks & 4-point starburst sprites
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i]!;
        sp.life -= dt;
        sp.vy += 320 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, Math.min(1, sp.life / 0.45));
        if (sp.starIdx >= 0 && sprites?.stars[sp.starIdx]) {
          const star = sprites.stars[sp.starIdx]!;
          ctx.drawImage(
            star,
            Math.round(sp.x - star.width / 2),
            Math.round(sp.y - star.height / 2),
          );
        } else {
          ctx.fillStyle = "#090c07";
          ctx.fillRect(Math.round(sp.x) - 1, Math.round(sp.y) - 1, sp.size + 2, sp.size + 2);
          ctx.fillStyle = sp.color;
          ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
        }
      }
      ctx.globalAlpha = 1;

      // 9. Step & draw chunky 90s arcade floating callout words
      ctx.textAlign = "center";
      for (let i = words.length - 1; i >= 0; i--) {
        const w = words[i]!;
        w.life -= dt;
        w.y += w.vy * dt;
        if (w.life <= 0) {
          words.splice(i, 1);
          continue;
        }
        const pxSize = Math.round(19 * w.scale);
        ctx.font = `bold ${pxSize}px "Press Start 2P", monospace`;
        ctx.globalAlpha = Math.max(0, Math.min(1, w.life / w.maxLife));
        ctx.fillStyle = "#070a06";
        ctx.fillText(w.text, Math.round(w.x) + 3, Math.round(w.y) + 3);
        ctx.fillText(w.text, Math.round(w.x) - 1, Math.round(w.y) - 1);
        ctx.fillStyle = w.color;
        ctx.fillText(w.text, Math.round(w.x), Math.round(w.y));
      }
      ctx.globalAlpha = 1;

      // 10. Full-screen 2-frame arcade white-gold impact flash on Rank-Up & Finale Slam
      if (flashAlphaRef.current > 0.01) {
        ctx.fillStyle = victory
          ? `rgba(255, 246, 175, ${flashAlphaRef.current.toFixed(3)})`
          : `rgba(180, 255, 248, ${flashAlphaRef.current.toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
        flashAlphaRef.current = Math.max(0, flashAlphaRef.current - dt * 4.2);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, result.dogTagsAwarded, result.previous.vanityLevel, victory]);

  const filledSegments = Math.max(
    0,
    Math.min(XP_SEGMENTS, Math.round(snapshot.xpBarRatio * XP_SEGMENTS)),
  );

  const statSpecs = useMemo(() => getFakeStatSpecs(locale), [locale]);
  const modeLabel = victory
    ? pick(CEREMONY_COPY.modeVictory, locale)
    : pick(CEREMONY_COPY.modeSalvage, locale);

  return (
    <div
      className={`ceremony-overlay fever-${fever.tier} ${done ? "done" : "cascading"} ${victory ? "victory" : ""}`}
      data-testid="post-mission-ceremony"
      role="dialog"
      aria-modal="true"
      aria-label={pick(CEREMONY_COPY.dialogAria, locale)}
    >
      <canvas ref={canvasRef} className="ceremony-canvas" aria-hidden="true" />

      <div ref={cardRef} className="ceremony-card">
        <div className="ceremony-crt-scanlines" aria-hidden="true" />

        {/* 90s Arcade Cabinet Top Marquee Strip */}
        <div className="ceremony-marquee-bar">
          <span className="ceremony-rivet" aria-hidden="true" />
          <span className="ceremony-kicker">
            {interpolate(pick(CEREMONY_COPY.kicker, locale), {
              id: missionId,
              mode: modeLabel,
              fever: fever.label,
            })}
          </span>
          <span className="ceremony-rivet" aria-hidden="true" />
        </div>

        {/* Hero Showcase + 90s Metallic Slanted Headline + Pixel-Art Rank Emblem */}
        <div className="ceremony-head">
          <div className={`ceremony-portrait-wrap ${!done ? "aura-active" : "aura-complete"}`}>
            <img
              src={victory ? pavelPortraitStealth : pavelPortraitLoud}
              alt={pick(CEREMONY_COPY.portraitAlt, locale)}
              className="ceremony-portrait"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="ceremony-head-copy">
            <h2 className="ceremony-arcade-title" data-text={fever.headline}>
              {fever.headline}
            </h2>
            <div className="ceremony-rank-line">
              {pixelUrls.emblems[rankTier] ? (
                <img
                  key={rankPopKey}
                  src={pixelUrls.emblems[rankTier]}
                  alt={interpolate(pick(CEREMONY_COPY.emblemAlt, locale), {
                    title: snapshot.title,
                  })}
                  className="ceremony-rank-emblem"
                  data-testid="ceremony-rank-emblem"
                />
              ) : null}
              <span>
                {fever.rankChanged ? (
                  <>
                    {result.previousTitle} → <strong>{snapshot.title}</strong>
                  </>
                ) : (
                  <>
                    {pick(CEREMONY_COPY.rankHeld, locale)} <strong>{snapshot.title}</strong>
                  </>
                )}
              </span>
              <span className="ceremony-disclaimer">
                {pick(CEREMONY_COPY.zeroEffectInline, locale)}
              </span>
            </div>
          </div>
        </div>

        {/* Turbo Level Odometer + 24-Segment 16-Bit LED Gauge + Climax Rubber Stamp */}
        <div className="ceremony-hero-meter">
          <div className="ceremony-level-readout">
            <div>
              <span className="ceremony-eyebrow">
                {pick(CEREMONY_COPY.vanityLevelEyebrow, locale)}
              </span>
              <div
                key={pulseKey}
                className={`ceremony-level-num ${!done && levelsGainedSoFar > 0 ? "popping" : ""}`}
                data-testid="ceremony-vanity-level"
              >
                {pick(CEREMONY_COPY.lvPrefix, locale)} {snapshot.level}
              </div>
            </div>

            <div className="ceremony-delta-block">
              <span className="ceremony-eyebrow">{pick(CEREMONY_COPY.tagsCashedIn, locale)}</span>
              <div className="ceremony-tag-math">
                <b>
                  {interpolate(pick(CEREMONY_COPY.lvlDelta, locale), { count: levelsGainedSoFar })}
                </b>
                <small>
                  {interpolate(pick(CEREMONY_COPY.tagsProgress, locale), {
                    done: snapshot.tagsProcessed,
                    total: result.dogTagsAwarded,
                  })}
                  {result.victorySpoilsTags > 0
                    ? interpolate(pick(CEREMONY_COPY.spoilsSuffix, locale), {
                        count: result.victorySpoilsTags,
                      })
                    : ""}
                </small>
              </div>
            </div>
          </div>

          <div
            key={barFlashKey}
            className={`ceremony-xp-track ${!done && levelsGainedSoFar > 0 ? "flashing" : ""}`}
            aria-label={pick(CEREMONY_COPY.xpProgressAria, locale)}
            role="progressbar"
            aria-valuenow={Math.round(snapshot.xpBarRatio * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            {Array.from({ length: XP_SEGMENTS }, (_, idx) => {
              const lit = idx < filledSegments;
              const tierClass =
                idx < 6
                  ? "seg-blue"
                  : idx < 12
                    ? "seg-cyan"
                    : idx < 18
                      ? "seg-lime"
                      : idx < 22
                        ? "seg-gold"
                        : "seg-hot";
              return (
                <span key={idx} className={`ceremony-xp-seg ${lit ? `lit ${tierClass}` : ""}`} />
              );
            })}
          </div>

          <div className="ceremony-xp-sub">
            <span>
              {interpolate(pick(CEREMONY_COPY.overdriveXp, locale), {
                cur: snapshot.xpInLevel,
                need: snapshot.xpNeed,
              })}
            </span>
            <span>
              {interpolate(pick(CEREMONY_COPY.vanityXpTotal, locale), {
                xp: formatNumber(locale, result.xpEarned),
              })}
            </span>
          </div>

          {done ? (
            <div className="ceremony-zero-stamp" data-testid="ceremony-zero-stamp">
              {pick(CEREMONY_COPY.zeroStamp, locale)}
            </div>
          ) : null}
        </div>

        {/* 6 Cosmetic Pixel-Art Fake Stat Cards (Staggered Gradually Filling Bars) */}
        <div className="fake-stats-grid" data-testid="fake-stats-grid">
          {statSpecs.map((spec) => {
            const fillRatio = timeline.statFills[spec.id];
            const delta = Math.round(result.statDeltas[spec.id] * fillRatio);
            const val = result.previous.fakeStats[spec.id] + delta;
            const litMini =
              fillRatio <= 0.01 ? 0 : Math.max(1, Math.round(fillRatio * STAT_MINI_SEGMENTS));
            const iconUrl = pixelUrls.stats[spec.id];
            const surging = !done && fillRatio > 0 && fillRatio < 1;
            const slammed = fillRatio >= 1 && delta > 0;

            return (
              <div
                key={spec.id}
                className={`fake-stat-card ${surging ? "surging" : ""} ${slammed ? "slammed" : ""}`}
                style={{ borderColor: fillRatio > 0 ? spec.color : undefined }}
                data-testid={`fake-stat-${spec.id}`}
              >
                <div className="fake-stat-head-row">
                  {iconUrl ? (
                    <img
                      src={iconUrl}
                      alt={`${spec.label} pixel icon`}
                      className="fake-stat-pixel-icon"
                      data-testid={`fake-stat-icon-${spec.id}`}
                    />
                  ) : null}
                  <div className="fake-stat-top">
                    <span className="fake-stat-label" style={{ color: spec.color }}>
                      {spec.label}
                    </span>
                    {delta > 0 ? (
                      <span className="fake-stat-gain" style={{ color: spec.color }}>
                        +{formatCompactVanityNumber(delta, locale)}
                        {spec.unit}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="fake-stat-value">
                  {formatCompactVanityNumber(val, locale)}
                  {spec.unit ? <small>{spec.unit}</small> : null}
                </div>

                <div className="fake-stat-mini-bar" aria-hidden="true">
                  {Array.from({ length: STAT_MINI_SEGMENTS }, (_, idx) => (
                    <span
                      key={idx}
                      className={`fake-stat-mini-seg ${idx < litMini ? "lit" : ""}`}
                      style={{
                        backgroundColor: idx < litMini ? spec.color : "#141f14",
                      }}
                    />
                  ))}
                </div>

                <div className="fake-stat-flavor">{spec.flavor}</div>
              </div>
            );
          })}
        </div>

        {/* 7th Dedicated Full-Width Gag Stat: Czech Republic Popularity (Forever 48%–52%) */}
        <div
          className={`czech-pop-panel ${timeline.popularityProgress > 0 && timeline.popularityProgress < 1 ? "surging" : ""}`}
          data-testid="fake-stat-czechPopularity"
        >
          <div className="czech-pop-head">
            <div className="czech-pop-title-group">
              {pixelUrls.czechPopularity ? (
                <img
                  src={pixelUrls.czechPopularity}
                  alt={pick(CEREMONY_COPY.czechPopularityAlt, locale)}
                  className="fake-stat-pixel-icon"
                />
              ) : null}
              <div>
                <div className="czech-pop-label">
                  {pick(CEREMONY_COPY.czechPopularityLabel, locale)}
                </div>
                <div className="czech-pop-flavor">
                  {pick(CEREMONY_COPY.czechPopularityFlavor, locale)}
                </div>
              </div>
            </div>
            <div className="czech-pop-readout-group">
              <span className="czech-pop-badge">
                {pick(CEREMONY_COPY.czechPopularityBadge, locale)}
              </span>
              <strong className="czech-pop-pct" data-testid="czech-popularity-value">
                {czechPopularity}%
              </strong>
            </div>
          </div>

          <div className="czech-pop-meter" aria-hidden="true">
            <span className="czech-pop-centerline" />
            {Array.from({ length: POPULARITY_SEGMENTS }, (_, idx) => {
              // Map 20 segments across 40%..60% so 48..52% dances visibly around the 50% centerline
              const segPct = 40 + idx;
              const active = segPct <= czechPopularity;
              const isPeak = segPct === czechPopularity;
              return (
                <span
                  key={idx}
                  className={`czech-pop-seg ${active ? "lit" : ""} ${isPeak ? "peak" : ""}`}
                />
              );
            })}
          </div>
        </div>

        {/* Beat 3: Dramatic 90s "NEW UNLOCK!" Showcase (First-Time Victories Only) */}
        {hasUnlocks && timeline.unlockProgress > 0 && unlocks ? (
          <div className="ceremony-unlocks-panel" data-testid="ceremony-unlocks">
            <div className="ceremony-unlocks-header">
              <span>
                {unlocks.arsenal.length > 0
                  ? pick(CEREMONY_COPY.unlockBannerArsenal, locale)
                  : pick(CEREMONY_COPY.unlockBannerHostiles, locale)}
              </span>
              {unlocks.unlockedNextMissionId ? (
                <span className="ceremony-unlock-mission-pill">
                  {interpolate(pick(CEREMONY_COPY.unlockNextMissionTag, locale), {
                    id: unlocks.unlockedNextMissionId,
                  })}
                </span>
              ) : null}
            </div>

            <div className="ceremony-unlocks-grid">
              {unlocks.arsenal.map((item) => (
                <div
                  key={item.id}
                  className="ceremony-unlock-card arsenal"
                  data-testid={`unlock-arsenal-${item.id}`}
                >
                  {pixelUrls.arsenalUnlock ? (
                    <img src={pixelUrls.arsenalUnlock} alt="" className="ceremony-unlock-icon" />
                  ) : null}
                  <div className="ceremony-unlock-copy">
                    <span className="ceremony-unlock-kind">
                      {item.kind === "weapon"
                        ? pick(CEREMONY_COPY.unlockKindWeapon, locale)
                        : pick(CEREMONY_COPY.unlockKindPassive, locale)}
                    </span>
                    <strong>{item.name}</strong>
                    <small>{item.blurb}</small>
                  </div>
                </div>
              ))}

              {unlocks.hostiles.map((hostileName) => (
                <div
                  key={hostileName}
                  className="ceremony-unlock-card hostile"
                  data-testid={`unlock-hostile-${hostileName}`}
                >
                  {pixelUrls.hostileUnlock ? (
                    <img src={pixelUrls.hostileUnlock} alt="" className="ceremony-unlock-icon" />
                  ) : null}
                  <div className="ceremony-unlock-copy">
                    <span className="ceremony-unlock-kind">
                      {pick(CEREMONY_COPY.unlockKindHostile, locale)}
                    </span>
                    <strong>{hostileName}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Progressive Milestone Callout Strip */}
        {progressiveCallouts.length > 0 ? (
          <div className="ceremony-callouts" data-testid="ceremony-callouts">
            <Flame className="hud-inline-svg" />
            <span>{progressiveCallouts.join(" · ")}</span>
          </div>
        ) : null}

        <div className="row-actions ceremony-actions">
          {!done ? (
            <button
              type="button"
              className="ghost"
              data-testid="ceremony-skip"
              onClick={skipToFinish}
            >
              <FastForward className="hud-inline-svg" /> {pick(CEREMONY_COPY.skipBtn, locale)}
            </button>
          ) : null}
          <button
            type="button"
            className="ceremony-primary-btn"
            data-testid="ceremony-continue"
            onClick={() => {
              if (!done) {
                skipToFinish();
                return;
              }
              onDone();
            }}
          >
            {done
              ? pick(CEREMONY_COPY.continueDone, locale)
              : pick(CEREMONY_COPY.continueFastForward, locale)}
          </button>
        </div>
      </div>
    </div>
  );
}
