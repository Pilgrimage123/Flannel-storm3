import { type CSSProperties, useEffect, useRef, useState } from "react";
import { pick, useLocale } from "@/game/i18n";
import { HERO_COPY } from "@/game/i18n/ui";
import {
  computeEffectivePanDurationMs,
  computeHeroPanFallbackOffset,
  computeHeroPanMetrics,
  HERO_BANNER_NATURAL_HEIGHT,
  HERO_BANNER_NATURAL_WIDTH,
  HERO_PAN_EASING,
  type HeroPanMetrics,
} from "@/game/heroPan";

interface HeroPanoramaProps {
  src: string;
  alt: string;
}

export function HeroPanorama({ src, alt }: HeroPanoramaProps) {
  const locale = useLocale();
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const phaseRef = useRef(0);
  const naturalRef = useRef({
    width: HERO_BANNER_NATURAL_WIDTH,
    height: HERO_BANNER_NATURAL_HEIGHT,
  });

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  const [metrics, setMetrics] = useState<HeroPanMetrics>(() => {
    const w = typeof window !== "undefined" ? window.innerWidth : 1440;
    const h = typeof window !== "undefined" ? window.innerHeight : 900;
    return computeHeroPanMetrics(w, h);
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(mq.matches);
    onChange();
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const recalc = () => {
      const img = imgRef.current;
      if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
        naturalRef.current = { width: img.naturalWidth, height: img.naturalHeight };
      }
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const next = computeHeroPanMetrics(
        rect.width,
        rect.height,
        naturalRef.current.width,
        naturalRef.current.height,
      );
      setMetrics((prev) =>
        prev.imageWidth === next.imageWidth &&
        prev.imageHeight === next.imageHeight &&
        prev.offsetY === next.offsetY &&
        prev.travelPx === next.travelPx &&
        prev.durationSec === next.durationSec
          ? prev
          : next,
      );
    };

    recalc();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(recalc);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", recalc);
    return () => window.removeEventListener("resize", recalc);
  }, []);

  useEffect(() => {
    const img = imgRef.current;
    if (!img || metrics.travelPx <= 0) return;

    const durationMs = computeEffectivePanDurationMs(metrics.durationSec, reducedMotion);
    const cycleMs = durationMs * 2;
    const startTimeMs = (phaseRef.current % 1) * cycleMs;

    if (typeof img.animate === "function") {
      const animation = img.animate(
        [
          { transform: "translate3d(0px, 0px, 0px)" },
          { transform: `translate3d(${-metrics.travelPx}px, 0px, 0px)` },
        ],
        {
          duration: durationMs,
          iterations: Infinity,
          direction: "alternate",
          easing: HERO_PAN_EASING,
        },
      );
      animation.currentTime = startTimeMs;

      return () => {
        const current = typeof animation.currentTime === "number" ? animation.currentTime : 0;
        phaseRef.current = (((current % cycleMs) + cycleMs) % cycleMs) / cycleMs;
        animation.cancel();
      };
    }

    let rafId = 0;
    const origin = performance.now() - startTimeMs;
    const tick = (now: number) => {
      const elapsed = now - origin;
      const offsetX = computeHeroPanFallbackOffset(elapsed, metrics.travelPx, durationMs);
      img.style.transform = `translate3d(${offsetX.toFixed(2)}px, 0px, 0px)`;
      phaseRef.current = (((elapsed % cycleMs) + cycleMs) % cycleMs) / cycleMs;
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [metrics.travelPx, metrics.durationSec, reducedMotion]);

  const heroStyle = {
    "--hero-pan-w": `${metrics.imageWidth}px`,
    "--hero-pan-h": `${metrics.imageHeight}px`,
    "--hero-pan-y": `${metrics.offsetY}px`,
    "--hero-pan-travel": `${metrics.travelPx}px`,
    "--hero-pan-duration": `${metrics.durationSec}s`,
  } as CSSProperties;

  const imgStyle: CSSProperties = {
    top: `${metrics.offsetY}px`,
    width: `${metrics.imageWidth}px`,
    height: `${metrics.imageHeight}px`,
  };

  return (
    <div
      ref={containerRef}
      className="hero"
      style={heroStyle}
      data-testid="hero-panorama"
      data-pan-travel={metrics.travelPx}
    >
      <img
        ref={imgRef}
        className="hero-pan-img"
        style={imgStyle}
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        draggable={false}
        onLoad={(event) => {
          const img = event.currentTarget;
          if (img.naturalWidth > 0 && img.naturalHeight > 0) {
            naturalRef.current = { width: img.naturalWidth, height: img.naturalHeight };
            const el = containerRef.current;
            if (el) {
              const rect = el.getBoundingClientRect();
              if (rect.width > 0 && rect.height > 0) {
                setMetrics(
                  computeHeroPanMetrics(
                    rect.width,
                    rect.height,
                    img.naturalWidth,
                    img.naturalHeight,
                  ),
                );
              }
            }
          }
        }}
      />
      <div className="hero-scrim" aria-hidden="true" />
      <div className="hero-copy">
        <div className="kicker">
          <span className="compass" aria-hidden="true" />
          <span>OPERATION:</span>
        </div>
        <h1>
          <span>FLANNEL</span> STORM
        </h1>
        <p className="hero-subtitle">{pick(HERO_COPY.subtitle, locale)}</p>
      </div>
    </div>
  );
}
