import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Film, Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { synth } from "@/game/audio";
import { pick, useLocale } from "@/game/i18n";
import { DEMO_MODAL_COPY } from "@/game/i18n/ui";
import {
  collectDemoAudioCues,
  computeDemoMovieState,
  DEMO_MOVIE_DURATION_SEC,
  DEMO_MOVIE_HD_HEIGHT,
  DEMO_MOVIE_HD_WIDTH,
  formatMovieClock,
  getDemoMovieBeats,
  type DemoAudioCueId,
  type DemoBeatId,
} from "@/game/demoMovie";
import {
  createDemoMovieSpriteBank,
  renderDemoMovieFrame,
  type DemoMovieSpriteBank,
} from "@/game/graphics/demoMovieRenderer";

interface DemoMovieModalProps {
  ready: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onDeployFromMovie: () => void;
  onClose: () => void;
}

function playMovieCue(cue: DemoAudioCueId) {
  switch (cue) {
    case "elevator_note":
      synth.movieElevatorNote();
      break;
    case "headline_sting":
      synth.movieHeadlineSting();
      break;
    case "damage_bip":
      synth.movieDamageBip();
      break;
    case "page_sust":
      synth.moviePaperTurn();
      break;
    case "polina_bling":
      synth.moviePolinaBling();
      break;
    case "overload_boom":
      synth.movieOverloadBoom();
      break;
    case "spy_alert":
      synth.movieSpyAlert();
      break;
    case "paper_fold_bum":
      synth.moviePaperFoldBum();
      break;
    case "voice_pavel":
      synth.movieVoicePavel();
      break;
    case "voice_eva":
      synth.movieVoiceEva();
      break;
    case "mustache_cink":
      synth.movieMustacheCink();
      break;
    case "pilot_roger":
      synth.moviePilotRoger();
      break;
    case "plane_bank":
      synth.moviePlaneBank();
      break;
    case "sunglasses_click":
      synth.movieSunglassesClick();
      break;
    case "door_hiss":
      synth.movieDoorHiss();
      break;
    case "metal_riff":
      synth.movieMetalRiff();
      break;
    case "stat_blip":
      synth.movieStatBlip();
      break;
    case "max_level_fanfare":
      synth.movieMaxLevel();
      break;
    case "suit_rip":
      synth.movieSuitRip();
      break;
    case "robo_dress":
      synth.movieRoboDress();
      break;
    case "boots_bum":
      synth.movieBootsBum();
      break;
    case "vest_klik_klak":
      synth.movieVestKlikKlak();
      break;
    case "legendary_chime":
      synth.movieLegendaryChime();
      break;
    case "mag_ck_cak":
      synth.movieMagCkCak();
      break;
    case "bass_drone":
      synth.movieBassDrone();
      break;
    case "safety_klak":
      synth.movieSafetyKlak();
      break;
  }
}

export function DemoMovieModal({
  ready,
  muted,
  onToggleMute,
  onDeployFromMovie,
  onClose,
}: DemoMovieModalProps) {
  const locale = useLocale();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bankRef = useRef<DemoMovieSpriteBank | null>(null);
  const timeRef = useRef(0);
  const playingRef = useRef(true);
  const mutedRef = useRef(muted);
  const reducedMotionRef = useRef(
    typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );

  const [ui, setUi] = useState<{
    timeSec: number;
    playing: boolean;
    finished: boolean;
    beatIndex: number;
    beatId: DemoBeatId;
    beatCode: string;
    beatTitle: string;
  }>(() => {
    const s = computeDemoMovieState(0, locale);
    return {
      timeSec: 0,
      playing: true,
      finished: false,
      beatIndex: s.beatIndex,
      beatId: s.beatId,
      beatCode: s.beatCode,
      beatTitle: s.beatTitle,
    };
  });

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const drawAtTime = useCallback(
    (t: number) => {
      const canvas = canvasRef.current;
      const bank = bankRef.current;
      if (!canvas || !bank) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const rawState = computeDemoMovieState(t, locale);
      const reduced = Boolean(reducedMotionRef.current);
      const state = reduced
        ? {
            ...rawState,
            cameraShake: 0,
            flashAlpha: Math.min(0.15, rawState.flashAlpha),
            camera: {
              ...rawState.camera,
              zoom: 1 + (rawState.camera.zoom - 1) * 0.25,
              panX: rawState.camera.panX * 0.25,
              panY: rawState.camera.panY * 0.25,
              tiltDeg: 0,
              whipPanX: 0,
            },
          }
        : rawState;
      renderDemoMovieFrame(ctx, bank, state, reduced);
    },
    [locale],
  );

  const syncUi = useCallback(
    (t: number, playing: boolean) => {
      const s = computeDemoMovieState(t, locale);
      setUi({
        timeSec: s.timeSec,
        playing,
        finished: s.finished,
        beatIndex: s.beatIndex,
        beatId: s.beatId,
        beatCode: s.beatCode,
        beatTitle: s.beatTitle,
      });
    },
    [locale],
  );

  useEffect(() => {
    drawAtTime(timeRef.current);
    syncUi(timeRef.current, playingRef.current);
  }, [drawAtTime, syncUi]);

  const seekTo = useCallback(
    (targetSec: number, autoPlay = true) => {
      synth.ensure();
      synth.stop();
      const clamped = Math.max(0, Math.min(DEMO_MOVIE_DURATION_SEC, targetSec));
      timeRef.current = clamped;
      const shouldPlay = autoPlay && clamped < DEMO_MOVIE_DURATION_SEC;
      playingRef.current = shouldPlay;
      drawAtTime(clamped);
      syncUi(clamped, shouldPlay);
    },
    [drawAtTime, syncUi],
  );

  const togglePlay = useCallback(() => {
    synth.ensure();
    if (timeRef.current >= DEMO_MOVIE_DURATION_SEC - 0.02) {
      seekTo(0, true);
      return;
    }
    const next = !playingRef.current;
    playingRef.current = next;
    if (!next) synth.stop();
    syncUi(timeRef.current, next);
  }, [seekTo, syncUi]);

  const replay = useCallback(() => {
    seekTo(0, true);
  }, [seekTo]);

  const handleClose = useCallback(() => {
    playingRef.current = false;
    synth.stop();
    onClose();
  }, [onClose]);

  const handleDeploy = useCallback(() => {
    if (!ready) return;
    playingRef.current = false;
    synth.stop();
    synth.ensure();
    onDeployFromMovie();
  }, [ready, onDeployFromMovie]);

  useEffect(() => {
    bankRef.current = createDemoMovieSpriteBank();
    // Kick off initial beat sound cue cleanly if audio context was unlocked on open click
    const initCues = collectDemoAudioCues(-0.01, 0.06);
    if (!mutedRef.current) {
      for (const c of initCues) playMovieCue(c);
    }
    drawAtTime(0);

    let disposed = false;
    void document.fonts?.ready.then(() => {
      if (!disposed) drawAtTime(timeRef.current);
    });

    let rafId = 0;
    let lastTs = performance.now();
    let lastUiSync = 0;

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      if (playingRef.current) {
        const prev = timeRef.current;
        const next = Math.min(DEMO_MOVIE_DURATION_SEC, prev + dt);
        timeRef.current = next;

        if (!mutedRef.current) {
          const cues = collectDemoAudioCues(prev, next);
          for (const cue of cues) playMovieCue(cue);
        }

        drawAtTime(next);

        if (next >= DEMO_MOVIE_DURATION_SEC) {
          playingRef.current = false;
          syncUi(next, false);
        } else if (now - lastUiSync >= 65) {
          lastUiSync = now;
          syncUi(next, true);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      synth.stop();
    };
  }, [drawAtTime, syncUi]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        handleClose();
      } else if (event.code === "Space" || event.code === "KeyK") {
        event.preventDefault();
        event.stopPropagation();
        togglePlay();
      } else if (event.code === "ArrowLeft") {
        event.preventDefault();
        event.stopPropagation();
        seekTo(timeRef.current - 4, playingRef.current);
      } else if (event.code === "ArrowRight") {
        event.preventDefault();
        event.stopPropagation();
        seekTo(timeRef.current + 4, playingRef.current);
      } else if (event.code === "Enter" && !(event.target instanceof HTMLButtonElement)) {
        event.preventDefault();
        event.stopPropagation();
        handleDeploy();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [handleClose, togglePlay, seekTo, handleDeploy]);

  const scrubFromClientX = (el: HTMLDivElement, clientX: number) => {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    seekTo(ratio * DEMO_MOVIE_DURATION_SEC, true);
  };

  const handleTrackPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    scrubFromClientX(event.currentTarget, event.clientX);
  };

  const handleTrackPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.buttons !== 1) return;
    scrubFromClientX(event.currentTarget, event.clientX);
  };

  const progressPct = Math.min(100, (ui.timeSec / DEMO_MOVIE_DURATION_SEC) * 100);
  const beats = getDemoMovieBeats(locale);

  return (
    <div
      className="demo-movie-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={pick(DEMO_MODAL_COPY.dialogAria, locale)}
      data-testid="demo-movie-modal"
      data-beat={ui.beatId}
      data-time={ui.timeSec.toFixed(2)}
      data-finished={ui.finished ? "true" : "false"}
    >
      <div className="demo-movie-frame">
        <header className="demo-movie-header">
          <div className="demo-movie-title">
            <Film />
            <span className="demo-beat-code">{ui.beatCode}</span>
            <strong>{ui.beatTitle}</strong>
          </div>
          <div className="demo-movie-header-right">
            <span className="demo-timecode">
              {formatMovieClock(ui.timeSec)} / {formatMovieClock(DEMO_MOVIE_DURATION_SEC)}
            </span>
            <button
              type="button"
              className="demo-close-btn"
              data-testid="demo-close-btn"
              onClick={handleClose}
              aria-label={pick(DEMO_MODAL_COPY.closeAria, locale)}
              title={pick(DEMO_MODAL_COPY.closeTitle, locale)}
            >
              <X />
              <span>ESC</span>
            </button>
          </div>
        </header>

        <div className="demo-movie-viewport">
          <canvas
            ref={canvasRef}
            width={DEMO_MOVIE_HD_WIDTH}
            height={DEMO_MOVIE_HD_HEIGHT}
            className="demo-movie-canvas"
            data-testid="demo-movie-canvas"
            onClick={togglePlay}
          />
        </div>

        <footer className="demo-movie-dock">
          <div
            className="demo-scrubber-track"
            role="slider"
            aria-label={pick(DEMO_MODAL_COPY.timelineAria, locale)}
            aria-valuemin={0}
            aria-valuemax={DEMO_MOVIE_DURATION_SEC}
            aria-valuenow={Number(ui.timeSec.toFixed(1))}
            tabIndex={0}
            onPointerDown={handleTrackPointerDown}
            onPointerMove={handleTrackPointerMove}
          >
            <div className="demo-scrubber-fill" style={{ width: `${progressPct}%` }} />
            {beats.slice(1).map((b) => (
              <span
                key={b.id}
                className="demo-scrubber-tick"
                style={{ left: `${(b.startSec / DEMO_MOVIE_DURATION_SEC) * 100}%` }}
              />
            ))}
          </div>

          <div
            className="demo-chapter-row"
            role="group"
            aria-label={pick(DEMO_MODAL_COPY.chaptersAria, locale)}
          >
            {beats.map((beat) => {
              const active = ui.beatIndex === beat.index;
              return (
                <button
                  key={beat.id}
                  type="button"
                  className={`demo-chapter-btn ${active ? "active" : ""}`}
                  data-testid={`demo-chapter-${beat.index}`}
                  onClick={() => seekTo(beat.startSec + 0.04, true)}
                  title={`${beat.code} · ${beat.title}`}
                >
                  <span>{beat.code}</span>
                  <em>{beat.title}</em>
                </button>
              );
            })}
          </div>

          <div className="demo-transport-row">
            <div className="demo-transport-left">
              <button
                type="button"
                className="demo-ctrl-btn"
                data-testid="demo-play-btn"
                onClick={togglePlay}
                title={pick(DEMO_MODAL_COPY.playPauseTitle, locale)}
              >
                {ui.playing ? <Pause /> : <Play />}
                <span>
                  {ui.finished
                    ? pick(DEMO_MODAL_COPY.play, locale)
                    : ui.playing
                      ? pick(DEMO_MODAL_COPY.pause, locale)
                      : pick(DEMO_MODAL_COPY.play, locale)}
                </span>
              </button>
              <button
                type="button"
                className="demo-ctrl-btn"
                data-testid="demo-replay-btn"
                onClick={replay}
                title={pick(DEMO_MODAL_COPY.replayTitle, locale)}
              >
                <RotateCcw />
                <span>{pick(DEMO_MODAL_COPY.replay, locale)}</span>
              </button>
              <button
                type="button"
                className="demo-ctrl-btn"
                data-testid="demo-mute-btn"
                onClick={onToggleMute}
                title={pick(DEMO_MODAL_COPY.toggleAudioTitle, locale)}
              >
                {muted ? <VolumeX /> : <Volume2 />}
                <span>
                  {muted
                    ? pick(DEMO_MODAL_COPY.muted, locale)
                    : pick(DEMO_MODAL_COPY.audio, locale)}
                </span>
              </button>
            </div>

            <button
              type="button"
              className={`demo-deploy-btn ${ui.finished && ready ? "finished-pulse" : ""}`}
              data-testid="demo-deploy-btn"
              disabled={!ready}
              onClick={handleDeploy}
            >
              <Play />
              <span>
                {ready
                  ? pick(DEMO_MODAL_COPY.deployCta, locale)
                  : pick(DEMO_MODAL_COPY.armingEngine, locale)}
              </span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
