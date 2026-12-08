import { useCallback, useEffect, useMemo, useRef } from "react";
import { pick, useLocale } from "@/game/i18n";
import { CEREMONY_COPY } from "@/game/i18n/ui";
import {
  CZECH_POPULARITY_GAUGE_HEIGHT,
  CZECH_POPULARITY_GAUGE_WIDTH,
  POPULARITY_BONK_DURATION_SEC,
  renderCzechPopularityGauge,
} from "@/game/graphics/czechPopularityGaugeRenderer";

export interface CzechPopularityGaugeProps {
  percent: number;
  surgeProgress: number;
  bonkTriggerCount: number;
  reducedMotion: boolean;
}

export function CzechPopularityGauge({
  percent,
  surgeProgress,
  bonkTriggerCount,
  reducedMotion,
}: CzechPopularityGaugeProps) {
  const locale = useLocale();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bonkStartMsRef = useRef<number | null>(null);
  const prevBonkCountRef = useRef(bonkTriggerCount);
  const latestPropsRef = useRef({ percent, surgeProgress, reducedMotion });
  latestPropsRef.current = { percent, surgeProgress, reducedMotion };

  const copy = useMemo(
    () => ({
      label: pick(CEREMONY_COPY.czechPopularityLabel, locale),
      marginTag: pick(CEREMONY_COPY.czechPopularityMarginTag, locale),
      boingPop: pick(CEREMONY_COPY.czechPopularityBoingPop, locale),
    }),
    [locale],
  );
  const latestCopyRef = useRef(copy);
  latestCopyRef.current = copy;

  const drawFrame = useCallback((bonkElapsedSec: number | null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = typeof window !== "undefined" ? Math.min(2, window.devicePixelRatio || 1) : 1;
    const targetW = Math.round(CZECH_POPULARITY_GAUGE_WIDTH * dpr);
    const targetH = Math.round(CZECH_POPULARITY_GAUGE_HEIGHT * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderCzechPopularityGauge(
      ctx,
      {
        percent: latestPropsRef.current.percent,
        surgeProgress: latestPropsRef.current.surgeProgress,
        bonkElapsedSec,
        reducedMotion: latestPropsRef.current.reducedMotion,
      },
      latestCopyRef.current,
    );
  }, []);

  // Immediate redraw on state/copy changes + once web fonts finish loading
  useEffect(() => {
    const elapsed =
      bonkStartMsRef.current !== null && !reducedMotion
        ? (performance.now() - bonkStartMsRef.current) / 1000
        : null;
    drawFrame(elapsed);

    let cancelled = false;
    if (typeof document !== "undefined" && "fonts" in document && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (cancelled) return;
        const nextElapsed =
          bonkStartMsRef.current !== null && !latestPropsRef.current.reducedMotion
            ? (performance.now() - bonkStartMsRef.current) / 1000
            : null;
        drawFrame(nextElapsed);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [copy, drawFrame, percent, reducedMotion, surgeProgress]);

  // Short-lived rAF loop only during the 0.65s ceiling-bonk starburst & hit-flash
  useEffect(() => {
    if (bonkTriggerCount <= prevBonkCountRef.current) {
      prevBonkCountRef.current = bonkTriggerCount;
      return;
    }
    prevBonkCountRef.current = bonkTriggerCount;

    if (reducedMotion || typeof window === "undefined") {
      bonkStartMsRef.current = null;
      drawFrame(null);
      return;
    }

    const startMs = performance.now();
    bonkStartMsRef.current = startMs;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsedSec = (now - startMs) / 1000;
      if (elapsedSec >= POPULARITY_BONK_DURATION_SEC + 0.04) {
        bonkStartMsRef.current = null;
        drawFrame(null);
        return;
      }
      drawFrame(elapsedSec);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [bonkTriggerCount, drawFrame, reducedMotion]);

  return (
    <div className="czech-pop-panel" data-testid="fake-stat-czechPopularity">
      <canvas ref={canvasRef} className="czech-pop-canvas" aria-hidden="true" />
      <span className="czech-pop-sr">
        {copy.label}: <strong data-testid="czech-popularity-value">{percent}%</strong> (
        {copy.marginTag})
      </span>
    </div>
  );
}
