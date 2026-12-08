import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  Beer,
  BookOpen,
  Check,
  ChevronDown,
  Crosshair,
  Dices,
  Film,
  Flame,
  FlaskConical,
  Globe,
  Maximize,
  Pause,
  Play,
  Radio,
  Settings,
  Shield,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { getPassives, getWeapons } from "@/game/catalog";
import { bus } from "@/game/eventBus";
import { buildEnemyPreviewDataUrl } from "@/game/graphics/EnemySpriteBuilder";
import { buildBrenArsenalPreviewDataUrl } from "@/game/graphics/HeroSpriteBuilder";
import { buildGhostPreviewDataUrl } from "@/game/graphics/SpriteFactory";
import { GHOST_MORALE_DURATION_SEC } from "@/game/ghostOfKyiv";
import {
  ENEMY_VISUAL_SPECS,
  getEnemyVisualSpec,
  type EnemyVisualSpec,
} from "@/game/graphics/parodyPalettes";
import {
  formatNumber,
  interpolate,
  LOCALE_LABELS,
  LOCALE_NAMES,
  pick,
  resolveInitialLocale,
  setLocale,
  SUPPORTED_LOCALES,
  useLocale,
  type Locale,
} from "@/game/i18n";
import { APP_UI_COPY, META_DESCRIPTION } from "@/game/i18n/ui";
import { getCatherinePhaseLabel } from "@/game/catherineBoss";
import { getKadyrovPhaseLabel } from "@/game/kadyrovBoss";
import { getHistorianTrophyItem } from "@/game/historianBoss";
import { getVladimirChestItem, getVladimirPhaseLabel } from "@/game/vladimirBoss";
import {
  ACT_ONE_MISSION_COUNT,
  ALL_REGULAR_HOSTILES,
  clampVisibleMissionId,
  getMissionDef,
  getVisibleCampaignSummary,
  getVisibleMissions,
  MISSIONS,
  resolveDefaultSelectedMission,
  type MissionId,
} from "@/game/missions";
import { HARDCORE_BASE_BATTERY, HARDCORE_BASE_HP, PILSNER_RAGE_SEC } from "@/game/rules";
import { formatTime, loadSave, patchSettings, recordRunWithVanity } from "@/game/save";
import { synth } from "@/game/audio";
import {
  buildEffectiveCompletedMissions,
  computeUnlockedRegularHostiles,
  computeUnlockedUpgrades,
  getUpgradeUnlockMission,
  type PostMissionUnlocks,
} from "@/game/unlocks";
import {
  createDefaultVanityProfile,
  formatCompactVanityNumber,
  type PostMissionVanityResult,
} from "@/game/vanityProgression";
import { DemoMovieModal } from "./DemoMovieModal";
import { DevLab } from "./DevLab";
import { HeroPanorama } from "./HeroPanorama";
import { PostMissionLevelUp } from "./PostMissionLevelUp";
import type {
  PassiveId,
  RunResult,
  SaveData,
  Stats,
  UpgradeId,
  UpgradeOffer,
  WeaponId,
} from "@/game/types";
const pavelHeroBanner = "/assets/aistudio/image_7026839f.png";
const volokovBossArt = "/assets/aistudio/image_3f5612a8.png";
import pavelPortraitLoud from "@/assets/images/pavel_hud_loud_v2_1795894848410.jpg";
import pavelPortraitStealth from "@/assets/images/pavel_hud_stealth_v2_1795894848362.jpg";

const blankSave = (): SaveData => ({
  version: 3,
  bestTime: 0,
  totalKills: 0,
  bestLevel: 0,
  bestWave: 0,
  bestCombo: 0,
  runs: 0,
  muted: false,
  shake: true,
  unlockedMission: 1,
  completedMissions: [],
  vanity: createDefaultVanityProfile(),
});

type Panel = "none" | "arsenal" | "manual" | "settings" | "devlab";
type FakeEndingPhase = "none" | "fake_victory" | "twist_revealed";

function getInitialPanel(): Panel {
  if (typeof window === "undefined") return "none";
  const params = new URLSearchParams(window.location.search);
  if (params.get("autostart") === "1") return "none";
  return params.get("devlab") === "1" ? "devlab" : "none";
}

function getInitialMovieOpen(): boolean {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get("autostart") === "1") return false;
  return params.get("movie") === "1";
}

export function GameApp() {
  const locale = useLocale();
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<"menu" | "play">("menu");
  const [panel, setPanel] = useState<Panel>(getInitialPanel);
  const [movieOpen, setMovieOpen] = useState<boolean>(getInitialMovieOpen);
  const [save, setSave] = useState<SaveData>(blankSave);
  const [selectedMissionId, setSelectedMissionId] = useState<MissionId>(1);
  const [eliteMode, setEliteMode] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [offers, setOffers] = useState<UpgradeOffer[] | null>(null);
  const [over, setOver] = useState<RunResult | null>(null);
  const [vanityResult, setVanityResult] = useState<PostMissionVanityResult | null>(null);
  const [pendingUnlocks, setPendingUnlocks] = useState<PostMissionUnlocks | null>(null);
  const [ceremonyOpen, setCeremonyOpen] = useState(false);
  const [fakeEndingPhase, setFakeEndingPhase] = useState<FakeEndingPhase>("none");
  const [justUnlockedActTwo, setJustUnlockedActTwo] = useState(false);
  const [paused, setPaused] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ text: string; color: string; id: number } | null>(null);
  const [portrait, setPortrait] = useState(false);
  const [portraitDismissed, setPortraitDismissed] = useState(false);
  const [quitJoke, setQuitJoke] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth > 720 : true,
  );

  const toastTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const bannerSeqRef = useRef(0);
  const autoStartedRef = useRef(false);
  const urlOverrideMissionRef = useRef<MissionId | null>(null);
  const readyRef = useRef(false);
  const pendingDeployRef = useRef<{ missionId: MissionId; parachuteDrop?: boolean } | null>(null);

  const showToast = useCallback((message: string, duration = 2200) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, duration);
  }, []);

  const syncDocumentLocale = useCallback((next: Locale) => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = next;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute("content", pick(META_DESCRIPTION, next));
    }
  }, []);

  const switchLocale = useCallback(
    (next: Locale) => {
      const applied = setLocale(next);
      syncDocumentLocale(applied);
      const updated = patchSettings({ locale: applied });
      setSave(updated);
      bus.emit("set-locale", applied);
    },
    [syncDocumentLocale],
  );

  const deploy = useCallback(
    (missionOverride?: MissionId, options?: { parachuteDrop?: boolean }) => {
      const requested = missionOverride ?? selectedMissionId;
      const stored = loadSave();
      const effectiveCompleted = buildEffectiveCompletedMissions(
        stored.completedMissions,
        urlOverrideMissionRef.current,
      );
      const clampedId = clampVisibleMissionId(requested, effectiveCompleted);
      const chosen = getMissionDef(clampedId).id;
      const isChosenCleared = effectiveCompleted.includes(chosen);
      const activeElite = isChosenCleared && eliteMode;
      setSelectedMissionId(chosen);
      synth.ensure();
      if (!readyRef.current) {
        pendingDeployRef.current = { missionId: chosen, parachuteDrop: options?.parachuteDrop };
        return;
      }
      pendingDeployRef.current = null;
      setMovieOpen(false);
      setOver(null);
      setVanityResult(null);
      setPendingUnlocks(null);
      setCeremonyOpen(false);
      setFakeEndingPhase("none");
      setJustUnlockedActTwo(false);
      setOffers(null);
      setPaused(false);
      setPanel("none");
      setQuitJoke(false);
      setMenuOpen(false);
      setMode("play");
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      bus.emit("deploy", {
        missionId: chosen,
        parachuteDrop: !!options?.parachuteDrop,
        completedMissions: effectiveCompleted,
        eliteCompletedMissions: stored.eliteCompletedMissions ?? [],
        eliteMode: activeElite,
      });
    },
    [eliteMode, selectedMissionId],
  );

  const toggleMute = useCallback(
    (notify = false) => {
      const muted = !save.muted;
      synth.muted = muted;
      const next = patchSettings({ muted });
      setSave(next);
      bus.emit("set-muted", muted);
      if (notify === true) {
        showToast(
          pick(muted ? APP_UI_COPY.audioMutedToast : APP_UI_COPY.audioOnToast, locale),
          1800,
        );
      }
    },
    [locale, save.muted, showToast],
  );

  const returnToMenu = useCallback(() => {
    setMode("menu");
    setOver(null);
    setVanityResult(null);
    setPendingUnlocks(null);
    setCeremonyOpen(false);
    setFakeEndingPhase("none");
    setOffers(null);
    setPaused(false);
    setBanner(null);
    bus.emit("quit", null);
  }, []);

  useEffect(() => {
    const stored = loadSave();
    const initialLocale = resolveInitialLocale(stored.locale, window.location.search);
    setLocale(initialLocale);
    syncDocumentLocale(initialLocale);
    setSave(stored);
    const defaultMissionId = resolveDefaultSelectedMission(
      stored.unlockedMission ?? 1,
      stored.completedMissions ?? [],
    );
    setSelectedMissionId(defaultMissionId);
    setEliteMode((stored.completedMissions ?? []).includes(defaultMissionId));
    synth.muted = stored.muted;
    const offReady = bus.on("engine-ready", () => {
      readyRef.current = true;
      setReady(true);
    });
    const offStats = bus.on("stats-update", (next) => setStats(next));
    const offLevel = bus.on("trigger-level-up", (next) => setOffers(next));
    const offClear = bus.on("level-clear", () => setOffers(null));
    const offOver = bus.on("game-over", (result) => {
      setOver(result);
      setOffers(null);
      setPaused(false);
      setBanner(null);
      const {
        save: updated,
        vanityResult: nextVanity,
        unlockedActTwoNow,
        unlocks,
      } = recordRunWithVanity(result);
      setSave(updated);
      setVanityResult(nextVanity);
      setPendingUnlocks(unlocks);
      setCeremonyOpen(nextVanity.shouldShowCeremony);
      if (unlockedActTwoNow) {
        setFakeEndingPhase("fake_victory");
        setJustUnlockedActTwo(true);
      } else {
        setFakeEndingPhase("none");
      }
      if (result.victory) {
        const visibleMax = getVisibleMissions(updated.completedMissions).length;
        const nextMission = Math.min(visibleMax, (result.missionId ?? 1) + 1) as MissionId;
        if (nextMission <= (updated.unlockedMission ?? visibleMax)) {
          setSelectedMissionId(nextMission);
        }
      }
    });
    const offBanner = bus.on("tactical-banner", (payload) => {
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
        bannerTimerRef.current = null;
      }
      if (!payload) {
        setBanner(null);
        return;
      }
      bannerSeqRef.current += 1;
      setBanner({ text: payload.text, color: payload.color, id: bannerSeqRef.current });
      bannerTimerRef.current = window.setTimeout(() => {
        setBanner(null);
        bannerTimerRef.current = null;
      }, 2200);
    });
    let dead = false;
    let game: { destroy: (removeCanvas: boolean) => void } | null = null;
    void import("@/game/createGame").then(({ createGame }) => {
      if (dead) return;
      game = createGame("phaser-host");
    });
    const unlock = () => synth.ensure();
    window.addEventListener("pointerdown", unlock);
    const check = () => setPortrait(window.innerHeight > window.innerWidth);
    check();
    window.addEventListener("resize", check);
    return () => {
      dead = true;
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
      offReady();
      offStats();
      offLevel();
      offClear();
      offOver();
      offBanner();
      game?.destroy(true);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("resize", check);
    };
  }, [syncDocumentLocale]);

  useEffect(() => {
    if (!ready) return;
    if (pendingDeployRef.current) {
      const pending = pendingDeployRef.current;
      pendingDeployRef.current = null;
      deploy(pending.missionId, { parachuteDrop: pending.parachuteDrop });
      return;
    }
    if (autoStartedRef.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("autostart") === "1") {
      autoStartedRef.current = true;
      const mParam = Number(params.get("mission"));
      const stored = loadSave();
      const rawOverride =
        Number.isInteger(mParam) && mParam >= 1 && mParam <= MISSIONS.length
          ? (mParam as MissionId)
          : null;
      urlOverrideMissionRef.current = rawOverride;
      const effectiveCompleted = buildEffectiveCompletedMissions(
        stored.completedMissions,
        rawOverride,
      );
      const override = rawOverride
        ? clampVisibleMissionId(rawOverride, effectiveCompleted)
        : undefined;
      deploy(override);
    }
  }, [ready, deploy]);

  useEffect(() => {
    if (mode === "menu") {
      document.body.dataset.state = "title";
    } else if (over) {
      document.body.dataset.state = "gameover";
    } else if (paused) {
      document.body.dataset.state = "paused";
    } else {
      document.body.dataset.state = "playing";
    }
    if (mode === "menu" && movieOpen) {
      document.body.dataset.movie = "open";
    } else {
      delete document.body.dataset.movie;
    }
  }, [mode, over, paused, movieOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) {
        return;
      }

      if (event.code === "KeyM" && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        toggleMute(true);
        return;
      }

      if (mode === "menu") {
        if (movieOpen) {
          if (event.code === "Escape") {
            event.preventDefault();
            setMovieOpen(false);
          }
          return;
        }
        if (event.code === "Escape") {
          if (quitJoke) setQuitJoke(false);
          else if (panel !== "none") setPanel("none");
          else if (menuOpen) setMenuOpen(false);
          return;
        }
        if (
          (event.code === "Enter" || event.code === "Space") &&
          ready &&
          panel === "none" &&
          !quitJoke &&
          document.activeElement === document.body
        ) {
          event.preventDefault();
          deploy();
        }
        return;
      }

      if (over) {
        if (ceremonyOpen || fakeEndingPhase === "fake_victory") return;
        if (event.code === "Escape") {
          event.preventDefault();
          returnToMenu();
        }
        return;
      }

      if (offers) {
        const index =
          event.code === "Digit1" || event.code === "Numpad1"
            ? 0
            : event.code === "Digit2" || event.code === "Numpad2"
              ? 1
              : event.code === "Digit3" || event.code === "Numpad3"
                ? 2
                : -1;
        if (index >= 0 && offers[index]) {
          event.preventDefault();
          bus.emit("select-upgrade", offers[index]!.id);
          return;
        }
        if (event.code === "KeyR" && (stats?.rerolls ?? 0) > 0 && stats?.canReroll !== false) {
          event.preventDefault();
          bus.emit("reroll-upgrade", null);
        }
        return;
      }

      if (event.code === "Escape" || event.code === "KeyP") {
        event.preventDefault();
        if (paused) {
          setPaused(false);
          bus.emit("resume-game", null);
        } else {
          setPaused(true);
          bus.emit("pause-game", null);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    mode,
    movieOpen,
    panel,
    quitJoke,
    menuOpen,
    ready,
    offers,
    over,
    ceremonyOpen,
    fakeEndingPhase,
    paused,
    stats?.rerolls,
    stats?.canReroll,
    deploy,
    toggleMute,
    returnToMenu,
  ]);

  function toggleShake() {
    const next = patchSettings({ shake: !save.shake });
    setSave(next);
    bus.emit("set-shake", next.shake);
  }

  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      showToast(pick(APP_UI_COPY.fullscreenBlocked, locale), 1600);
    }
  }

  function handleEndless() {
    setOver(null);
    setVanityResult(null);
    setPendingUnlocks(null);
    setCeremonyOpen(false);
    setFakeEndingPhase("none");
    setPaused(false);
    bus.emit("continue-endless", null);
  }

  return (
    <div className="stage">
      <div id="phaser-host" className="phaser-host" />
      {mode === "menu" ? (
        <Menu
          save={save}
          locale={locale}
          ready={ready}
          panel={panel}
          quitJoke={quitJoke}
          menuOpen={menuOpen}
          statsOpen={statsOpen}
          selectedMissionId={selectedMissionId}
          eliteMode={eliteMode}
          justUnlockedActTwo={justUnlockedActTwo}
          onSelectMission={(id) => {
            setSelectedMissionId(id);
            setEliteMode((save.completedMissions ?? []).includes(id));
            if (justUnlockedActTwo && id > ACT_ONE_MISSION_COUNT) {
              setJustUnlockedActTwo(false);
            }
          }}
          onToggleEliteMode={() => setEliteMode((prev) => !prev)}
          onToggleMenu={() => setMenuOpen((prev) => !prev)}
          onToggleStats={() => setStatsOpen((prev) => !prev)}
          onDeploy={() => deploy()}
          onOpenMovie={() => {
            synth.ensure();
            setMovieOpen(true);
          }}
          onPanel={setPanel}
          onQuitJoke={setQuitJoke}
          onMute={toggleMute}
          onFull={fullscreen}
          onShake={toggleShake}
          onChangeLocale={switchLocale}
        />
      ) : (
        <PlayChrome
          stats={stats}
          save={save}
          locale={locale}
          offers={offers}
          over={over}
          vanityResult={vanityResult}
          pendingUnlocks={pendingUnlocks}
          ceremonyOpen={ceremonyOpen}
          fakeEndingPhase={fakeEndingPhase}
          paused={paused}
          banner={banner}
          onMute={toggleMute}
          onPause={() => {
            setPaused(true);
            bus.emit("pause-game", null);
          }}
          onResume={() => {
            setPaused(false);
            bus.emit("resume-game", null);
          }}
          onChoose={(id) => bus.emit("select-upgrade", id)}
          onCloseCeremony={() => setCeremonyOpen(false)}
          onReplayCeremony={() => setCeremonyOpen(true)}
          onClaimFakeVictory={() => {
            synth.ensure();
            synth.plotTwistReveal();
            setFakeEndingPhase("twist_revealed");
          }}
          onAgain={() => deploy(over?.missionId ?? selectedMissionId)}
          onNextMission={(nextId) => deploy(nextId)}
          onEndless={handleEndless}
          onMenu={returnToMenu}
          onChangeLocale={switchLocale}
        />
      )}
      {mode === "menu" && movieOpen ? (
        <DemoMovieModal
          ready={ready}
          muted={save.muted}
          onToggleMute={() => toggleMute(true)}
          onDeployFromMovie={() => deploy(1, { parachuteDrop: true })}
          onClose={() => setMovieOpen(false)}
        />
      ) : null}
      {toast ? <div className={`toast ${mode === "play" ? "toast-play" : ""}`}>{toast}</div> : null}
      {mode === "play" && portrait && !portraitDismissed ? (
        <div className="rotate-gate">
          <div className="phone" />
          <p>{pick(APP_UI_COPY.rotatePhone, locale)}</p>
          <div className="row-actions">
            <button type="button" onClick={() => setPortraitDismissed(true)}>
              {pick(APP_UI_COPY.playAnyway, locale)}
            </button>
            <button type="button" className="ghost" onClick={returnToMenu}>
              {pick(APP_UI_COPY.briefingBtn, locale)}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function LocaleSwitcher({
  locale,
  onChange,
  variant = "menu",
}: {
  locale: Locale;
  onChange: (next: Locale) => void;
  variant?: "menu" | "inline";
}) {
  return (
    <div
      className={`locale-switcher locale-switcher-${variant}`}
      role="group"
      aria-label={pick(APP_UI_COPY.languageLabel, locale)}
      data-testid={`locale-switcher-${variant}`}
    >
      {SUPPORTED_LOCALES.map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            className={`locale-btn ${active ? "active" : ""}`}
            aria-pressed={active}
            title={pick(LOCALE_NAMES[code], locale)}
            data-testid={`locale-btn-${code}`}
            onClick={() => onChange(code)}
          >
            {LOCALE_LABELS[code]}
          </button>
        );
      })}
    </div>
  );
}

function Menu({
  save,
  locale,
  ready,
  panel,
  quitJoke,
  menuOpen,
  statsOpen,
  selectedMissionId,
  eliteMode,
  justUnlockedActTwo,
  onSelectMission,
  onToggleEliteMode,
  onToggleMenu,
  onToggleStats,
  onDeploy,
  onOpenMovie,
  onPanel,
  onQuitJoke,
  onMute,
  onFull,
  onShake,
  onChangeLocale,
}: {
  save: SaveData;
  locale: Locale;
  ready: boolean;
  panel: Panel;
  quitJoke: boolean;
  menuOpen: boolean;
  statsOpen: boolean;
  selectedMissionId: MissionId;
  eliteMode: boolean;
  justUnlockedActTwo: boolean;
  onSelectMission: (id: MissionId) => void;
  onToggleEliteMode: () => void;
  onToggleMenu: () => void;
  onToggleStats: () => void;
  onDeploy: () => void;
  onOpenMovie: () => void;
  onPanel: (panel: Panel) => void;
  onQuitJoke: (open: boolean) => void;
  onMute: () => void;
  onFull: () => void;
  onShake: () => void;
  onChangeLocale: (next: Locale) => void;
}) {
  const completedSet = new Set(save.completedMissions ?? []);
  const eliteCompletedSet = new Set(save.eliteCompletedMissions ?? []);
  const visibleMissions = getVisibleMissions(save.completedMissions, locale);
  const summary = getVisibleCampaignSummary(save.completedMissions);
  const activeMission = getMissionDef(
    clampVisibleMissionId(selectedMissionId, save.completedMissions),
    locale,
  );
  const babaPreview = useMemo(() => buildEnemyPreviewDataUrl("babayaga"), []);
  const catherinePreview = useMemo(() => buildEnemyPreviewDataUrl("catherine"), []);
  const kadyrovPreview = useMemo(() => buildEnemyPreviewDataUrl("kadyrov"), []);
  const balloonTankPreview = useMemo(() => buildEnemyPreviewDataUrl("balloon_tank"), []);
  const historianPreview = useMemo(() => buildEnemyPreviewDataUrl("historian_vlad"), []);
  const vladimirPreview = useMemo(() => buildEnemyPreviewDataUrl("vladimir"), []);
  const seagalPreview = useMemo(() => buildEnemyPreviewDataUrl("seagal"), []);

  return (
    <div className="menu">
      <HeroPanorama src={pavelHeroBanner} alt={pick(APP_UI_COPY.heroAlt, locale)} />

      <button
        type="button"
        className="frontpage-devlab-btn"
        data-testid="frontpage-devlab-btn"
        aria-label="Open DevLab sprite review"
        title="DevLab — Quick review of Hero, Enemy, and Item sprites"
        onClick={() => onPanel("devlab")}
      >
        <FlaskConical aria-hidden="true" />
        <span>DEVLAB</span>
      </button>

      <div className="menu-dock">
        <div className="mission-box" aria-label={pick(APP_UI_COPY.campaignAria, locale)}>
          <div className="mission-box-head">
            <span>
              {pick(
                summary.campaignCleared ? APP_UI_COPY.campaignCleared : APP_UI_COPY.campaignHeader,
                locale,
              )}
            </span>
            <em className={summary.campaignCleared ? "campaign-done" : undefined}>
              {interpolate(pick(APP_UI_COPY.clearedCount, locale), {
                done: summary.visibleCompleted,
                total: summary.visibleTotal,
              })}
            </em>
          </div>
          <div
            className={`mission-tabs ${summary.hiddenUnlocked ? "act-two" : "act-one"}`}
            role="group"
            aria-label={pick(APP_UI_COPY.selectMissionAria, locale)}
          >
            {visibleMissions.map((m) => {
              const selected = activeMission.id === m.id;
              const done = completedSet.has(m.id);
              const eliteDone = eliteCompletedSet.has(m.id);
              const locked = m.id > (save.unlockedMission ?? 1);
              const newlyRevealed = justUnlockedActTwo && m.id > ACT_ONE_MISSION_COUNT;
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={locked}
                  className={`mission-tab ${selected ? "selected" : ""} ${done ? "done" : ""} ${eliteDone ? "elite-done" : ""} ${locked ? "locked" : ""} ${newlyRevealed ? "newly-unlocked" : ""}`}
                  aria-pressed={selected}
                  data-testid={`mission-tab-${m.id}`}
                  aria-label={interpolate(pick(APP_UI_COPY.missionHeader, locale), {
                    id: m.id,
                    title: m.title,
                  })}
                  title={
                    locked
                      ? interpolate(pick(APP_UI_COPY.missionLockedBadge, locale), {
                          req: Math.max(1, m.id - 1),
                        })
                      : `${m.title}: ${m.shortObjective}`
                  }
                  onClick={() => {
                    if (!locked) onSelectMission(m.id);
                  }}
                >
                  <span>{m.code}</span>
                  {eliteDone ? (
                    <span className="mission-tab-icon" style={{ color: "#ffd60a" }}>
                      ★
                    </span>
                  ) : done ? (
                    <Check className="mission-tab-icon" />
                  ) : null}
                </button>
              );
            })}
          </div>
          <div className="mission-brief" data-testid="mission-brief">
            <div className="mission-brief-title">
              {interpolate(pick(APP_UI_COPY.missionHeader, locale), {
                id: activeMission.id,
                title: activeMission.title,
              })}
              {completedSet.has(activeMission.id) ? (
                <button
                  type="button"
                  data-testid="elite-mode-toggle"
                  onClick={onToggleEliteMode}
                  style={{
                    marginLeft: "0.6rem",
                    padding: "0.2rem 0.55rem",
                    fontSize: "0.65rem",
                    border: eliteMode ? "1px solid #ffd60a" : "1px solid rgba(255,255,255,0.28)",
                    background: eliteMode ? "rgba(250, 204, 21, 0.2)" : "rgba(15, 23, 42, 0.6)",
                    color: eliteMode ? "#ffd60a" : "#cbd5e1",
                    cursor: "pointer",
                  }}
                  title={pick(APP_UI_COPY.eliteModeDesc, locale)}
                >
                  {eliteMode
                    ? pick(APP_UI_COPY.eliteModeActive, locale)
                    : pick(APP_UI_COPY.eliteModeBtn, locale)}
                </button>
              ) : null}
            </div>
            <strong>{activeMission.shortObjective}</strong>
            <div
              style={{
                fontSize: "0.65rem",
                color: eliteMode && completedSet.has(activeMission.id) ? "#ffd60a" : "#94a3b8",
                marginTop: "0.15rem",
              }}
            >
              {completedSet.has(activeMission.id) && eliteMode
                ? activeMission.id === 4
                  ? pick(APP_UI_COPY.eliteEncoreHint, locale)
                  : pick(APP_UI_COPY.eliteRewardHint, locale)
                : pick(APP_UI_COPY.normalRewardHint, locale)}
            </div>
            <div className="mission-meta" data-testid="mission-meta">
              <span className="mission-tier">{activeMission.threatTier}</span>
              <span className="mission-sector">{activeMission.terrain.sectorName}</span>
              <span className="mission-twist">{activeMission.tacticalTwist}</span>
            </div>
            <div className="mission-new-units" data-testid="mission-new-units">
              <span className="mission-new-label">{pick(APP_UI_COPY.newUnitsLabel, locale)}</span>
              {activeMission.newlyDeployedUnits.map((unit) => (
                <span key={unit} className="mission-unit-chip">
                  {unit}
                </span>
              ))}
            </div>
            {activeMission.objectiveKind === "volokov" ? (
              <div className="mission-boss-spotlight" data-testid="volokov-spotlight">
                <img
                  src={volokovBossArt}
                  alt={pick(APP_UI_COPY.spotlights.volokovAlt, locale)}
                  className="mission-boss-thumb"
                />
                <div className="mission-boss-tags">
                  <span>{pick(APP_UI_COPY.spotlights.volokovTag1, locale)}</span>
                  <span>{pick(APP_UI_COPY.spotlights.volokovTag2, locale)}</span>
                </div>
              </div>
            ) : activeMission.objectiveKind === "babayaga" ? (
              <div
                className="mission-boss-spotlight witch-spotlight"
                data-testid="babayaga-spotlight"
              >
                {babaPreview ? (
                  <img
                    src={babaPreview}
                    alt={pick(APP_UI_COPY.spotlights.babaAlt, locale)}
                    className="mission-boss-thumb"
                  />
                ) : null}
                <div className="mission-boss-tags">
                  <span>{pick(APP_UI_COPY.spotlights.babaTag1, locale)}</span>
                  <span>{pick(APP_UI_COPY.spotlights.babaTag2, locale)}</span>
                </div>
              </div>
            ) : activeMission.objectiveKind === "catherine" ? (
              <div
                className="mission-boss-spotlight catherine-spotlight"
                data-testid="catherine-spotlight"
              >
                {catherinePreview ? (
                  <img
                    src={catherinePreview}
                    alt={pick(APP_UI_COPY.spotlights.catherineAlt, locale)}
                    className="mission-boss-thumb"
                  />
                ) : null}
                <div className="mission-boss-tags">
                  <span>{pick(APP_UI_COPY.spotlights.catherineTag1, locale)}</span>
                  <span>{pick(APP_UI_COPY.spotlights.catherineTag2, locale)}</span>
                </div>
              </div>
            ) : activeMission.objectiveKind === "kadyrov" ? (
              <div
                className="mission-boss-spotlight kadyrov-spotlight"
                data-testid="kadyrov-spotlight"
              >
                {kadyrovPreview ? (
                  <img
                    src={kadyrovPreview}
                    alt={pick(APP_UI_COPY.spotlights.kadyrovAlt, locale)}
                    className="mission-boss-thumb"
                  />
                ) : null}
                <div className="mission-boss-tags">
                  <span>{pick(APP_UI_COPY.spotlights.kadyrovTag1, locale)}</span>
                  <span>{pick(APP_UI_COPY.spotlights.kadyrovTag2, locale)}</span>
                </div>
              </div>
            ) : activeMission.objectiveKind === "balloon_tank" ? (
              <div
                className="mission-boss-spotlight omega-spotlight"
                data-testid="balloon-tank-spotlight"
              >
                {balloonTankPreview ? (
                  <img
                    src={balloonTankPreview}
                    alt={pick(APP_UI_COPY.spotlights.balloonAlt, locale)}
                    className="mission-boss-thumb"
                  />
                ) : null}
                <div className="mission-boss-tags">
                  <span>{pick(APP_UI_COPY.spotlights.balloonTag1, locale)}</span>
                  <span>{pick(APP_UI_COPY.spotlights.balloonTag2, locale)}</span>
                </div>
              </div>
            ) : activeMission.objectiveKind === "historian_vlad" ? (
              <div
                className="mission-boss-spotlight vladimir-spotlight"
                data-testid="historian-spotlight"
              >
                {historianPreview ? (
                  <img
                    src={historianPreview}
                    alt={pick(APP_UI_COPY.spotlights.historianAlt, locale)}
                    className="mission-boss-thumb"
                  />
                ) : null}
                <div className="mission-boss-tags">
                  <span>{pick(APP_UI_COPY.spotlights.historianTag1, locale)}</span>
                  <span>{pick(APP_UI_COPY.spotlights.historianTag2, locale)}</span>
                </div>
              </div>
            ) : activeMission.objectiveKind === "vladimir" ? (
              <div
                className="mission-boss-spotlight vladimir-spotlight"
                data-testid="vladimir-spotlight"
              >
                {vladimirPreview ? (
                  <img
                    src={vladimirPreview}
                    alt={pick(APP_UI_COPY.spotlights.vladimirAlt, locale)}
                    className="mission-boss-thumb"
                  />
                ) : null}
                <div className="mission-boss-tags">
                  <span>{pick(APP_UI_COPY.spotlights.vladimirTag1, locale)}</span>
                  <span>{pick(APP_UI_COPY.spotlights.vladimirTag2, locale)}</span>
                </div>
              </div>
            ) : activeMission.objectiveKind === "seagal" ? (
              <div
                className="mission-boss-spotlight vladimir-spotlight"
                data-testid="seagal-spotlight"
              >
                {seagalPreview ? (
                  <img
                    src={seagalPreview}
                    alt={pick(APP_UI_COPY.spotlights.seagalAlt, locale)}
                    className="mission-boss-thumb"
                  />
                ) : null}
                <div className="mission-boss-tags">
                  <span>{pick(APP_UI_COPY.spotlights.seagalTag1, locale)}</span>
                  <span>{pick(APP_UI_COPY.spotlights.seagalTag2, locale)}</span>
                </div>
              </div>
            ) : null}
            <p>{activeMission.description}</p>
          </div>
        </div>

        <button
          type="button"
          className="deploy"
          data-start="true"
          disabled={!ready}
          onClick={onDeploy}
        >
          <Play />
          <span>
            {ready
              ? interpolate(pick(APP_UI_COPY.deployBtn, locale), { code: activeMission.code })
              : pick(APP_UI_COPY.armingBtn, locale)}
          </span>
        </button>

        <button
          type="button"
          className="demo-movie-btn"
          data-testid="demo-movie-btn"
          onClick={onOpenMovie}
        >
          <Film />
          <span>{pick(APP_UI_COPY.demoMovieBtn, locale)}</span>
        </button>

        <button
          type="button"
          className={`menu-toggle ${menuOpen ? "open" : ""}`}
          aria-expanded={menuOpen}
          aria-controls="menu-roll-drawer"
          onClick={onToggleMenu}
        >
          <span>{pick(APP_UI_COPY.menuBtn, locale)}</span>
          <ChevronDown className="chevron" />
        </button>

        <div
          id="menu-roll-drawer"
          className={`menu-drawer ${menuOpen ? "open" : ""}`}
          aria-hidden={!menuOpen}
        >
          <div className="menu-drawer-inner">
            <button
              type="button"
              className="menu-btn"
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => onPanel("arsenal")}
            >
              <Crosshair />
              <span>
                {pick(APP_UI_COPY.arsenalTitle, locale)}
                <small>{pick(APP_UI_COPY.arsenalSub, locale)}</small>
              </span>
            </button>
            <button
              type="button"
              className="menu-btn"
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => onPanel("manual")}
            >
              <BookOpen />
              <span>
                {pick(APP_UI_COPY.manualTitle, locale)}
                <small>{pick(APP_UI_COPY.manualSub, locale)}</small>
              </span>
            </button>
            <button
              type="button"
              className="menu-btn"
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => onPanel("settings")}
            >
              <Settings />
              <span>
                {pick(APP_UI_COPY.settingsTitle, locale)}
                <small>{pick(APP_UI_COPY.settingsSub, locale)}</small>
              </span>
            </button>
            <button
              type="button"
              className="menu-btn"
              data-testid="menu-devlab-btn"
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => onPanel("devlab")}
            >
              <FlaskConical />
              <span>
                DEVLAB
                <small>HERO, ENEMY &amp; ITEM SPRITES</small>
              </span>
            </button>
            <button
              type="button"
              className="menu-btn"
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => onQuitJoke(true)}
            >
              <span>
                {pick(APP_UI_COPY.quitTitle, locale)}
                <small>{pick(APP_UI_COPY.quitSub, locale)}</small>
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className={`stat-dock ${statsOpen ? "open" : "collapsed"}`}>
        <button
          type="button"
          className="stat-toggle"
          aria-expanded={statsOpen}
          aria-controls="career-stats-strip"
          onClick={onToggleStats}
        >
          <span>{pick(APP_UI_COPY.statsToggle, locale)}</span>
          <ChevronDown className="chevron" />
        </button>

        <div id="career-stats-strip" className="stat-strip" aria-hidden={!statsOpen}>
          <div className="stat-strip-inner">
            <div className="stat">
              <span>{pick(APP_UI_COPY.bestRun, locale)}</span>
              <b>{formatTime(save.bestTime)}</b>
            </div>
            <div className="stat">
              <span>{pick(APP_UI_COPY.totalKills, locale)}</span>
              <b>{formatNumber(locale, save.totalKills)}</b>
            </div>
            <div className="stat">
              <span>{pick(APP_UI_COPY.highestLevel, locale)}</span>
              <b>
                {pick(APP_UI_COPY.lvShort, locale)} {save.bestLevel}
              </b>
            </div>
            <div className="stat">
              <span>{pick(APP_UI_COPY.longestWave, locale)}</span>
              <b>{interpolate(pick(APP_UI_COPY.waveLabel, locale), { n: save.bestWave })}</b>
            </div>
            <div className="stat">
              <span>{pick(APP_UI_COPY.bestCombo, locale)}</span>
              <b>
                {interpolate(pick(APP_UI_COPY.streakLabel, locale), {
                  n: save.bestCombo ?? 0,
                })}
              </b>
            </div>
            <div className="stat" data-testid="career-vanity-level">
              <span>{pick(APP_UI_COPY.vanityLv, locale)}</span>
              <b>
                {pick(APP_UI_COPY.lvShort, locale)} {save.vanity?.vanityLevel ?? 1}
              </b>
            </div>
            <div className="stat" data-testid="career-ig-followers">
              <span>{pick(APP_UI_COPY.igFollowers, locale)}</span>
              <b>
                {formatCompactVanityNumber(
                  save.vanity?.fakeStats.instagramFollowers ?? 420,
                  locale,
                )}
              </b>
            </div>
          </div>
        </div>

        <div className="icon-row">
          <button
            type="button"
            className="icon-btn"
            onClick={onMute}
            title={pick(APP_UI_COPY.toggleMuteTitle, locale)}
            aria-keyshortcuts="M"
          >
            {save.muted ? <VolumeX /> : <Volume2 />}
            <span>{pick(save.muted ? APP_UI_COPY.audioOff : APP_UI_COPY.audioOn, locale)}</span>
          </button>
          <button
            type="button"
            className="icon-btn"
            data-testid="menu-locale-cycle-btn"
            title={pick(APP_UI_COPY.languageLabel, locale)}
            onClick={() => {
              const idx = SUPPORTED_LOCALES.indexOf(locale);
              const next = SUPPORTED_LOCALES[(idx + 1) % SUPPORTED_LOCALES.length];
              onChangeLocale(next);
            }}
          >
            <Globe aria-hidden="true" />
            <span>{LOCALE_LABELS[locale]}</span>
          </button>
          <button type="button" className="icon-btn" onClick={onFull}>
            <Maximize />
            <span>{pick(APP_UI_COPY.fullscreenBtn, locale)}</span>
          </button>
        </div>
      </div>

      {panel === "arsenal" ? (
        <Arsenal
          locale={locale}
          hiddenUnlocked={summary.hiddenUnlocked}
          completedMissions={save.completedMissions ?? []}
          onClose={() => onPanel("none")}
        />
      ) : null}
      {panel === "manual" ? (
        <Manual
          locale={locale}
          hiddenUnlocked={summary.hiddenUnlocked}
          onClose={() => onPanel("none")}
        />
      ) : null}
      {panel === "devlab" ? <DevLab onClose={() => onPanel("none")} /> : null}
      {panel === "settings" ? (
        <SettingsSheet
          save={save}
          locale={locale}
          onMute={onMute}
          onShake={onShake}
          onChangeLocale={onChangeLocale}
          onClose={() => onPanel("none")}
        />
      ) : null}
      {quitJoke ? (
        <div className="sheet">
          <div className="sheet-card">
            <h2>{pick(APP_UI_COPY.quitJokeTitle, locale)}</h2>
            <p className="note">{pick(APP_UI_COPY.quitJokeBody, locale)}</p>
            <button className="back" onClick={() => onQuitJoke(false)}>
              {pick(APP_UI_COPY.backToBriefing, locale)}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const ACT_TWO_INTEL_KINDS = new Set<string>([
  "mtlb",
  "turtle",
  "volokov",
  "mech",
  "sapling",
  "babayaga",
  "cossack",
  "matryoshka",
  "matryoshka_mini",
  "catherine",
  "kadyrov",
  "bodyguard",
  "historian_vlad",
  "vladimir",
  "kunoichi",
  "seagal",
]);

function Arsenal({
  locale,
  hiddenUnlocked,
  completedMissions,
  onClose,
}: {
  locale: Locale;
  hiddenUnlocked: boolean;
  completedMissions: readonly number[];
  onClose: () => void;
}) {
  const weapons = getWeapons(locale);
  const passives = getPassives(locale);
  const unlockedUpgrades = computeUnlockedUpgrades(completedMissions);
  const unlockedHostileSet = new Set<string>(computeUnlockedRegularHostiles(completedMissions));
  const regularHostileSet = new Set<string>(ALL_REGULAR_HOSTILES);
  const invaderSpecs = Object.keys(ENEMY_VISUAL_SPECS)
    .map((kind) => getEnemyVisualSpec(kind, locale))
    .filter((spec) => {
      if (!hiddenUnlocked && ACT_TWO_INTEL_KINDS.has(spec.kind)) return false;
      if (regularHostileSet.has(spec.kind)) {
        return unlockedHostileSet.has(spec.kind);
      }
      if (spec.kind === "matryoshka_mini") {
        return unlockedHostileSet.has("matryoshka");
      }
      return true;
    })
    .map((spec) =>
      !hiddenUnlocked && spec.kind === "balloon_tank"
        ? {
            ...spec,
            codeName: pick(APP_UI_COPY.balloonClassifiedName, locale),
            insignia: "OMEGA Z",
            uniformSummary: pick(APP_UI_COPY.balloonClassifiedSummary, locale),
          }
        : spec,
    );
  const brenLoudSrc = buildBrenArsenalPreviewDataUrl(true);
  const brenStealthSrc = buildBrenArsenalPreviewDataUrl(false);
  const ghostJetSrc = buildGhostPreviewDataUrl("ghost_jet");
  const ghostTridentSrc = buildGhostPreviewDataUrl("ghost_trident");
  return (
    <div className="sheet">
      <div className="sheet-card">
        <h2>{pick(APP_UI_COPY.arsenalHeading, locale)}</h2>
        <div className="codex">
          {weapons.map((weapon) => {
            const isUnlocked = unlockedUpgrades.has(weapon.id);
            const reqMission = getUpgradeUnlockMission(weapon.id);
            if (
              !isUnlocked &&
              reqMission !== null &&
              reqMission >= ACT_ONE_MISSION_COUNT &&
              !hiddenUnlocked
            ) {
              return null;
            }
            if (!isUnlocked && reqMission !== null) {
              return (
                <article key={weapon.id} className="locked">
                  <h3>
                    {pick(APP_UI_COPY.arsenalClassifiedTitle, locale)}
                    <span className="mission-locked-pill" style={{ marginLeft: 8 }}>
                      {interpolate(pick(APP_UI_COPY.arsenalLockedBadge, locale), {
                        req: reqMission,
                      })}
                    </span>
                  </h3>
                  <p>
                    {interpolate(pick(APP_UI_COPY.arsenalLockedDesc, locale), { req: reqMission })}
                  </p>
                </article>
              );
            }
            return (
              <article
                key={weapon.id}
                className={weapon.id === "bren" ? "bren-showcase-card" : undefined}
              >
                <h3>
                  {weapon.name}
                  {weapon.covert ? (
                    <span
                      style={{
                        marginLeft: 8,
                        padding: "2px 6px",
                        fontSize: "0.68em",
                        letterSpacing: "0.08em",
                        borderRadius: 4,
                        background: "rgba(0, 245, 212, 0.16)",
                        border: "1px solid rgba(0, 245, 212, 0.55)",
                        color: "#5ce1e6",
                        verticalAlign: "middle",
                      }}
                    >
                      {pick(APP_UI_COPY.covertBadge, locale)}
                    </span>
                  ) : null}
                </h3>
                {weapon.id === "bren" && brenLoudSrc ? (
                  <div className="bren-preview-strip">
                    <div className="bren-preview-box">
                      <img
                        src={brenLoudSrc}
                        alt="CZ BREN 2 5.56mm Assault Rifle (Loud Configuration)"
                      />
                      <span>{pick(APP_UI_COPY.brenLoudSpec, locale)}</span>
                    </div>
                    {brenStealthSrc ? (
                      <div className="bren-preview-box stealth">
                        <img
                          src={brenStealthSrc}
                          alt="CZ BREN 2 5.56mm Assault Rifle (Flannel Stealth Suppressor)"
                        />
                        <span>{pick(APP_UI_COPY.brenStealthSpec, locale)}</span>
                      </div>
                    ) : null}
                  </div>
                ) : null}
                <p>
                  {interpolate(pick(APP_UI_COPY.weaponSummary, locale), {
                    loud: weapon.loud,
                    ambush: weapon.ambush,
                  })}
                  {weapon.stealth
                    ? interpolate(pick(APP_UI_COPY.weaponStealthSummary, locale), {
                        stealth: weapon.stealth,
                      })
                    : ""}
                </p>
              </article>
            );
          })}
          {passives.map((passive) => {
            const isUnlocked = unlockedUpgrades.has(passive.id);
            const reqMission = getUpgradeUnlockMission(passive.id);
            if (
              !isUnlocked &&
              reqMission !== null &&
              reqMission >= ACT_ONE_MISSION_COUNT &&
              !hiddenUnlocked
            ) {
              return null;
            }
            if (!isUnlocked && reqMission !== null) {
              return (
                <article key={passive.id} className="locked">
                  <h3>
                    {pick(APP_UI_COPY.arsenalClassifiedTitle, locale)}
                    <span className="mission-locked-pill" style={{ marginLeft: 8 }}>
                      {interpolate(pick(APP_UI_COPY.arsenalLockedBadge, locale), {
                        req: reqMission,
                      })}
                    </span>
                  </h3>
                  <p>
                    {interpolate(pick(APP_UI_COPY.arsenalLockedDesc, locale), { req: reqMission })}
                  </p>
                </article>
              );
            }
            return (
              <article
                key={passive.id}
                className={passive.id === "ghost" ? "ghost-showcase-card" : undefined}
                data-testid={passive.id === "ghost" ? "ghost-arsenal-card" : undefined}
              >
                <h3>
                  {passive.name}
                  {passive.id === "ghost" ? (
                    <span className="ghost-codex-tag">{pick(APP_UI_COPY.airSupBadge, locale)}</span>
                  ) : null}
                </h3>
                {passive.id === "ghost" && ghostJetSrc ? (
                  <div className="bren-preview-strip">
                    <div className="bren-preview-box ghost-preview-box">
                      <img src={ghostJetSrc} alt="Ghost of Kyiv Spectral MiG-29 Fighter Jet" />
                      <span>{pick(APP_UI_COPY.ghostJetSpec, locale)}</span>
                    </div>
                    {ghostTridentSrc ? (
                      <div className="bren-preview-box ghost-preview-box gold">
                        <img
                          src={ghostTridentSrc}
                          alt="Winged Ukrainian Trident Rare Field Pickup"
                        />
                        <span>{pick(APP_UI_COPY.ghostTridentSpec, locale)}</span>
                      </div>
                    ) : null}
                  </div>
                ) : null}
                <p>{passive.detail}</p>
              </article>
            );
          })}
        </div>
        <h2 className="roster-heading">{pick(APP_UI_COPY.rosterHeading, locale)}</h2>
        <div className="codex">
          {invaderSpecs.map((spec) => (
            <article key={spec.kind} className="roster-card">
              <div className="roster-head">
                <RosterThumb spec={spec} />
                <div>
                  <h3>{spec.codeName}</h3>
                  <span className="roster-meta">{spec.insignia}</span>
                </div>
              </div>
              <p>{spec.uniformSummary}</p>
            </article>
          ))}
        </div>
        <button className="back" onClick={onClose}>
          {pick(APP_UI_COPY.closeArsenal, locale)}
        </button>
      </div>
    </div>
  );
}

function RosterThumb({ spec }: { spec: EnemyVisualSpec }) {
  const initialSrc =
    spec.previewSprite ?? (spec.kind !== "dog" ? buildEnemyPreviewDataUrl(spec.kind) : "");
  const [src, setSrc] = useState(initialSrc);
  const [triedProc, setTriedProc] = useState(false);

  const handleError = () => {
    if (!triedProc && spec.kind !== "dog") {
      setTriedProc(true);
      const procUrl = buildEnemyPreviewDataUrl(spec.kind);
      if (procUrl && procUrl !== src) {
        setSrc(procUrl);
        return;
      }
    }
    setSrc("");
  };

  return (
    <div className="roster-thumb" style={{ borderColor: spec.accentColor }}>
      {src ? (
        <img src={src} alt={spec.codeName} onError={handleError} />
      ) : (
        <span className="roster-insignia-glyph" style={{ color: spec.accentColor }}>
          {spec.insignia}
        </span>
      )}
    </div>
  );
}

function Manual({
  locale,
  hiddenUnlocked,
  onClose,
}: {
  locale: Locale;
  hiddenUnlocked: boolean;
  onClose: () => void;
}) {
  const steps = pick(APP_UI_COPY.manualSteps, locale);
  return (
    <div className="sheet">
      <div className="sheet-card">
        <h2>{pick(APP_UI_COPY.manualHeading, locale)}</h2>
        <div className="codex">
          {steps.map((step, idx) => (
            <div
              key={step.title}
              className="manual-step"
              data-testid={idx === 5 ? "manual-campaign-step" : undefined}
            >
              <strong>{step.title}</strong>
              <p>
                {"bodyUnlocked" in step
                  ? hiddenUnlocked
                    ? step.bodyUnlocked
                    : step.bodyLocked
                  : step.body}
              </p>
            </div>
          ))}
        </div>
        <button className="back" onClick={onClose}>
          {pick(APP_UI_COPY.closeManual, locale)}
        </button>
      </div>
    </div>
  );
}

function SettingsSheet({
  save,
  locale,
  onMute,
  onShake,
  onChangeLocale,
  onClose,
}: {
  save: SaveData;
  locale: Locale;
  onMute: () => void;
  onShake: () => void;
  onChangeLocale: (next: Locale) => void;
  onClose: () => void;
}) {
  return (
    <div className="sheet">
      <div className="sheet-card">
        <h2>{pick(APP_UI_COPY.settingsHeading, locale)}</h2>
        <div className="settings-locale-row">
          <span>{pick(APP_UI_COPY.languageLabel, locale)}</span>
          <LocaleSwitcher locale={locale} onChange={onChangeLocale} variant="inline" />
        </div>
        <div className="row-actions">
          <button onClick={onMute}>
            {pick(save.muted ? APP_UI_COPY.unmuteBtn : APP_UI_COPY.muteBtn, locale)}
          </button>
          <button className="ghost" onClick={onShake}>
            {pick(save.shake ? APP_UI_COPY.shakeOnBtn : APP_UI_COPY.shakeOffBtn, locale)}
          </button>
        </div>
        <p className="note settings-note">{pick(APP_UI_COPY.settingsNote, locale)}</p>
        <button className="back" onClick={onClose}>
          {pick(APP_UI_COPY.closeEsc, locale)}
        </button>
      </div>
    </div>
  );
}

function PlayChrome({
  stats,
  save,
  locale,
  offers,
  over,
  vanityResult,
  pendingUnlocks,
  ceremonyOpen,
  fakeEndingPhase,
  paused,
  banner,
  onMute,
  onPause,
  onResume,
  onChoose,
  onCloseCeremony,
  onReplayCeremony,
  onClaimFakeVictory,
  onAgain,
  onNextMission,
  onEndless,
  onMenu,
  onChangeLocale,
}: {
  stats: Stats | null;
  save: SaveData;
  locale: Locale;
  offers: UpgradeOffer[] | null;
  over: RunResult | null;
  vanityResult: PostMissionVanityResult | null;
  pendingUnlocks: PostMissionUnlocks | null;
  ceremonyOpen: boolean;
  fakeEndingPhase: FakeEndingPhase;
  paused: boolean;
  banner: { text: string; color: string; id: number } | null;
  onMute: () => void;
  onPause: () => void;
  onResume: () => void;
  onChoose: (id: UpgradeId) => void;
  onCloseCeremony: () => void;
  onReplayCeremony: () => void;
  onClaimFakeVictory: () => void;
  onAgain: () => void;
  onNextMission: (nextId: MissionId) => void;
  onEndless?: () => void;
  onMenu: () => void;
  onChangeLocale: (next: Locale) => void;
}) {
  const [redButtonClicks, setRedButtonClicks] = useState(0);
  useEffect(() => {
    setRedButtonClicks(0);
  }, [over?.missionId, over?.victory, over?.time]);

  const redButtonGagLines = pick(APP_UI_COPY.redButtonGagLines, locale);

  const hpPct = stats ? Math.max(0, Math.min(100, (stats.hp / stats.maxHp) * 100)) : 100;
  const xpPct = stats ? Math.max(0, Math.min(100, (stats.xp / stats.xpNeed) * 100)) : 0;
  const batPct = stats ? Math.max(0, Math.min(100, (stats.battery / stats.maxBattery) * 100)) : 100;
  const maxStacks = stats ? Math.max(1, Math.floor(stats.maxBattery / 0.5)) : 10;
  const overPct = stats ? Math.max(0, Math.min(100, (stats.overcharge / maxStacks) * 100)) : 0;
  const charge = `${batPct}%`;
  const portrait = stats?.stealth ? pavelPortraitStealth : pavelPortraitLoud;
  const lowHp = stats ? stats.hp / stats.maxHp <= 0.35 : false;
  const ambushHot = (stats?.ambush ?? 0) > 0;
  const whoClass = [
    "hud-card who",
    stats?.stealth ? "stealth-active" : "",
    ambushHot ? "ambush-active" : "",
    lowHp ? "low-hp-active" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      {lowHp ? <div className="vignette-danger" /> : null}
      {stats?.stealth ? <div className="vignette-stealth" /> : null}
      {stats && stats.beerRage > 0 ? <div className="vignette-rage" /> : null}
      {!over && stats && (stats.smokeBlind ?? 0) > 0 ? (
        <div
          className="vignette-smoke"
          data-testid="vignette-smoke"
          style={{
            ["--smoke-alpha" as string]: Math.min(0.55, Math.max(0.14, stats.smokeBlind ?? 0)),
          }}
        >
          <div className="smoke-fog-ring" />
        </div>
      ) : null}

      <div className="hud-top-stack">
        <header className="hud">
          <div className="hud-cards-row">
            <div className={whoClass}>
              <div className="who-portrait-frame">
                <img
                  src={portrait}
                  alt={pick(APP_UI_COPY.hudPortraitAlt, locale)}
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="who-meta">
                <strong>FLANNEL STORM</strong>
                <em>
                  {stats?.stealth
                    ? pick(APP_UI_COPY.hudStealthMode, locale)
                    : ambushHot
                      ? pick(APP_UI_COPY.hudAmbushMode, locale)
                      : pick(APP_UI_COPY.hudGeneralPavel, locale)}
                </em>
              </div>
            </div>
            <div className="hud-card bars">
              <div className="bar-line">
                <span>HP</span>
                <div className="track">
                  <i className="fill-hp-ghost" style={{ width: `${hpPct}%` }} />
                  <i className="fill-hp" style={{ width: `${hpPct}%` }} />
                </div>
                <b>
                  {stats?.hp ?? HARDCORE_BASE_HP}/{stats?.maxHp ?? HARDCORE_BASE_HP}
                </b>
              </div>
              <div className="bar-line">
                <span>XP</span>
                <div className="track">
                  <i className="fill-xp" style={{ width: `${xpPct}%` }} />
                </div>
                <b>
                  {pick(APP_UI_COPY.lvShort, locale)} {stats?.level ?? 1}
                </b>
              </div>
              {stats &&
              (getMissionDef(stats.missionId, locale).objectiveKind === "catherine" ||
                (stats.resistanceShield ?? 0) > 0 ||
                (stats.sunflowerSeeds ?? 0) > 0) ? (
                <div className="bar-line shield-bar-line" data-testid="resistance-shield-hud">
                  <span>{pick(APP_UI_COPY.hudShield, locale)}</span>
                  <div className="shield-pips">
                    {Array.from({ length: stats.resistanceShieldMax ?? 2 }, (_, idx) => (
                      <i
                        key={idx}
                        className={`shield-pip ${idx < (stats.resistanceShield ?? 0) ? "charged" : ""}`}
                      />
                    ))}
                    <em className="shield-seed-tally">
                      <i className="seed-dot" aria-hidden="true" /> {stats.sunflowerSeeds ?? 0}/
                      {stats.sunflowerSeedsNeed ?? 3}
                    </em>
                  </div>
                  <b>
                    {stats.resistanceShield ?? 0}/{stats.resistanceShieldMax ?? 2}
                  </b>
                </div>
              ) : null}
            </div>

            <div className="hud-card meter mission-card" data-testid="mission-objective-card">
              <span>
                {stats?.endless
                  ? pick(APP_UI_COPY.hudEndless, locale)
                  : `M${stats?.missionId ?? 1}`}{" "}
                {stats?.eliteMode ? (
                  <em style={{ color: "#ffd60a", fontStyle: "normal", marginRight: "0.3rem" }}>
                    {stats.missionId === 4
                      ? pick(APP_UI_COPY.eliteInflatableBadge, locale)
                      : pick(APP_UI_COPY.eliteHudBadge, locale)}
                  </em>
                ) : null}
                · <i className="hud-lbl-full">{pick(APP_UI_COPY.hudWaveFull, locale)}</i>
                <i className="hud-lbl-short">{pick(APP_UI_COPY.hudWaveShort, locale)}</i>
                {stats?.wave ?? 1} · {formatTime(stats?.time ?? 0)}
              </span>
              <b data-testid="mission-progress">
                {stats?.endless
                  ? pick(APP_UI_COPY.hudPatrolSurvival, locale)
                  : `${stats?.missionObjectiveLabel ?? getMissionDef(stats?.missionId ?? 1, locale).objectiveLabel} ${stats?.missionProgress ?? 0}/${stats?.missionTarget ?? 3}`}
              </b>
              <span className={stats?.activeBoss ? "boss-cue" : "mission-cue"}>
                {stats?.activeBoss ? (
                  <>
                    <AlertTriangle className="hud-inline-svg" />{" "}
                    {stats.activeBoss.kind === "general"
                      ? pick(APP_UI_COPY.hudBossActive.general, locale)
                      : stats.activeBoss.kind === "mech"
                        ? pick(APP_UI_COPY.hudBossActive.mech, locale)
                        : stats.activeBoss.kind === "volokov"
                          ? pick(APP_UI_COPY.hudBossActive.volokov, locale)
                          : stats.activeBoss.kind === "babayaga"
                            ? stats.activeBoss.babaStage === "hut_mech"
                              ? pick(APP_UI_COPY.hudBossActive.babayagaHut, locale)
                              : pick(APP_UI_COPY.hudBossActive.babayaga, locale)
                            : stats.activeBoss.kind === "catherine"
                              ? pick(APP_UI_COPY.hudBossActive.catherine, locale)
                              : stats.activeBoss.kind === "kadyrov"
                                ? pick(APP_UI_COPY.hudBossActive.kadyrov, locale)
                                : stats.activeBoss.kind === "balloon_tank"
                                  ? stats.activeBoss.balloonTankSurrendering
                                    ? pick(APP_UI_COPY.hudBossActive.balloonSurrender, locale)
                                    : pick(APP_UI_COPY.hudBossActive.balloon, locale)
                                  : stats.activeBoss.kind === "historian_vlad"
                                    ? pick(APP_UI_COPY.hudBossActive.historian_vlad, locale)
                                    : stats.activeBoss.kind === "vladimir"
                                      ? pick(APP_UI_COPY.hudBossActive.vladimir, locale)
                                      : stats.activeBoss.kind === "seagal"
                                        ? pick(APP_UI_COPY.hudBossActive.seagal, locale)
                                        : pick(APP_UI_COPY.hudBossActive.default, locale)}
                  </>
                ) : stats?.nextBoss !== null && stats?.nextBoss !== undefined ? (
                  <>
                    <i className="hud-lbl-full">
                      {stats.nextBossLabel ??
                        pick(
                          stats.endless ? APP_UI_COPY.hudNextBoss : APP_UI_COPY.hudNextTarget,
                          locale,
                        )}{" "}
                    </i>
                    <i className="hud-lbl-short">{pick(APP_UI_COPY.hudNextShort, locale)}</i>
                    {formatTime(stats.nextBoss)}
                  </>
                ) : (
                  (stats?.nextBossLabel ?? pick(APP_UI_COPY.hudFinalTarget, locale))
                )}
              </span>
            </div>
            <div
              className={`hud-card meter rally-card ${stats?.inRallyAura ? "rally-aura-active" : ""}`}
              data-testid="rally-flags-card"
            >
              <span>
                <i className="hud-lbl-full">{pick(APP_UI_COPY.hudFlagsFull, locale)}</i>
                <i className="hud-lbl-short">{pick(APP_UI_COPY.hudFlagsShort, locale)}</i>
                {stats?.liberatedFlags ?? 0}/{stats?.totalFlags ?? 5}
              </span>
              <b>
                {stats?.inRallyAura
                  ? pick(APP_UI_COPY.hudRally, locale)
                  : `+${Math.max(0, (stats?.liberatedFlags ?? 0) * 5)}% ${pick(APP_UI_COPY.hudDmgSuffix, locale)}`}
              </b>
              {stats?.inRallyAura ? (
                <span className="rally-buff-sub">{pick(APP_UI_COPY.hudRallyBuff, locale)}</span>
              ) : null}
            </div>
            <div className="hud-card meter kills-card">
              <span>{pick(APP_UI_COPY.hudKills, locale)}</span>
              <b>{stats?.kills ?? 0}</b>
            </div>
            <div className="hud-card meter battery-card">
              <span>
                <i className="hud-lbl-full">{pick(APP_UI_COPY.hudBatteryFull, locale)}</i>
                <i className="hud-lbl-short">{pick(APP_UI_COPY.hudBatteryShort, locale)}</i>
              </span>
              <div className="track">
                <i className="fill-bat" style={{ width: `${batPct}%` }} />
              </div>
              <b>
                {(stats?.battery ?? HARDCORE_BASE_BATTERY).toFixed(1)}/
                {(stats?.maxBattery ?? HARDCORE_BASE_BATTERY).toFixed(1)}s
              </b>
            </div>
            <div
              className={`hud-card meter a5-card ${stats?.overcharge && stats.overcharge > 0 ? "article5-active" : ""}`}
            >
              <span>
                <i className="hud-lbl-full">{pick(APP_UI_COPY.hudArticle5Full, locale)}</i>
                <i className="hud-lbl-short">{pick(APP_UI_COPY.hudArticle5Short, locale)}</i>
              </span>
              <div className="track">
                <i className="fill-ov" style={{ width: `${overPct}%` }} />
              </div>
              <b>x{(stats?.multiplier ?? 1).toFixed(2)}</b>
            </div>
          </div>
          <div className="hud-actions">
            <button
              className="tiny"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onMute();
              }}
              aria-label={pick(
                save.muted ? APP_UI_COPY.hudUnmuteAria : APP_UI_COPY.hudMuteAria,
                locale,
              )}
              title={pick(save.muted ? APP_UI_COPY.hudUnmuteAria : APP_UI_COPY.hudMuteAria, locale)}
              aria-keyshortcuts="M"
            >
              {save.muted ? <VolumeX /> : <Volume2 />}
            </button>
            <button
              className="tiny"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                if (paused) onResume();
                else onPause();
              }}
              aria-label={pick(
                paused ? APP_UI_COPY.hudResumeAria : APP_UI_COPY.hudPauseAria,
                locale,
              )}
              title={pick(paused ? APP_UI_COPY.hudResumeAria : APP_UI_COPY.hudPauseAria, locale)}
              aria-keyshortcuts="P Escape"
            >
              {paused ? <Play /> : <Pause />}
            </button>
          </div>
        </header>
        {!over &&
        stats?.activeBoss?.kind === "vladimir" &&
        stats.activeBoss.vladimirPhase === 2 &&
        !stats.activeBoss.vladimirEscaping ? (
          <div className="vladimir-three-day-plaque" data-testid="vladimir-three-day-banner">
            <div className="three-day-plaque-head">
              <span className="three-day-kicker">{pick(APP_UI_COPY.hudSpecOpKicker, locale)}</span>
              <strong>
                {stats.activeBoss.vladimirThreeDayLabel ??
                  pick(APP_UI_COPY.hudSpecOpDefault, locale)}
              </strong>
            </div>
            <div className="three-day-track">
              <i
                style={{
                  width: `${Math.max(0, Math.min(100, (stats.activeBoss.vladimirThreeDayPct ?? 1) * 100))}%`,
                }}
              />
            </div>
          </div>
        ) : null}
      </div>

      <div className="hud-bottom-dock" data-testid="hud-bottom-dock">
        {banner ? (
          <div
            key={banner.id}
            className="tactical-banner"
            style={{ borderColor: banner.color, color: banner.color }}
          >
            <i className="banner-tick" style={{ background: banner.color }} />
            <span>{banner.text}</span>
            <i className="banner-tick" style={{ background: banner.color }} />
          </div>
        ) : null}

        {stats &&
        (stats.combo >= 3 ||
          (stats.panickedCount ?? 0) > 0 ||
          stats.inSunflower ||
          stats.capturingFlagName ||
          (stats.smokeBlind ?? 0) > 0 ||
          (stats.brainRotT ?? 0) > 0 ||
          (stats.activeMazeTrees ?? 0) > 0 ||
          stats.cyberTractorActive ||
          stats.beerRage > 0 ||
          (stats.ghostMoraleT ?? 0) > 0 ||
          (stats.passiveRanks.ghost ?? 0) > 0 ||
          (stats.ghostPhase && stats.ghostPhase !== "idle")) ? (
          <div className="hud-status-strip">
            {stats.combo >= 3 ? (
              <div className={`hud-card combo-badge ${stats.combo >= 25 ? "high" : ""}`}>
                <Flame className="combo-fire-svg" />
                <span className="combo-tag">
                  {stats.combo >= 100
                    ? pick(APP_UI_COPY.hudComboLabels.nuclear, locale)
                    : stats.combo >= 50
                      ? pick(APP_UI_COPY.hudComboLabels.holy, locale)
                      : stats.combo >= 25
                        ? pick(APP_UI_COPY.hudComboLabels.unstoppable, locale)
                        : stats.combo >= 10
                          ? pick(APP_UI_COPY.hudComboLabels.rampage, locale)
                          : pick(APP_UI_COPY.hudComboLabels.streak, locale)}
                </span>
                <b>
                  {interpolate(pick(APP_UI_COPY.hudComboLabels.kills, locale), {
                    n: stats.combo,
                  })}
                </b>
              </div>
            ) : null}

            {(stats.panickedCount ?? 0) > 0 ? (
              <div className="hud-card fear-badge" data-testid="fear-badge">
                <span>{pick(APP_UI_COPY.hudFear, locale)}</span>
                <b>
                  {interpolate(pick(APP_UI_COPY.hudRouted, locale), {
                    n: stats.panickedCount ?? 0,
                  })}
                </b>
              </div>
            ) : null}

            {(stats.brainRotT ?? 0) > 0 ? (
              <div className="hud-card brainrot-badge" data-testid="brainrot-badge">
                <span>{pick(APP_UI_COPY.hudBrainRot, locale)}</span>
                <b>{(stats.brainRotT ?? 0).toFixed(1)}s</b>
              </div>
            ) : null}

            {(stats.smokeBlind ?? 0) > 0 ? (
              <div className="hud-card smoke-badge" data-testid="smoke-badge">
                <span>
                  {stats.activeBoss?.kind === "kadyrov"
                    ? pick(APP_UI_COPY.hudSelfieFlash, locale)
                    : pick(APP_UI_COPY.hudVolokovSmoke, locale)}
                </span>
                <b>
                  {interpolate(pick(APP_UI_COPY.hudClearsA5, locale), {
                    pct: Math.round((stats.smokeBlind ?? 0) * 100),
                  })}
                </b>
              </div>
            ) : null}

            {(stats.activeMazeTrees ?? 0) > 0 ? (
              <div className="hud-card maze-badge" data-testid="maze-badge">
                <span>{pick(APP_UI_COPY.hudMaze, locale)}</span>
                <b>
                  {interpolate(pick(APP_UI_COPY.hudMazeTrees, locale), {
                    n: stats.activeMazeTrees ?? 0,
                  })}
                </b>
              </div>
            ) : null}

            {stats.cyberTractorActive ? (
              <div className="hud-card tractor-badge" data-testid="tractor-badge">
                <span>{pick(APP_UI_COPY.hudCyberTractor, locale)}</span>
                <b>{pick(APP_UI_COPY.hudBossSpd, locale)}</b>
              </div>
            ) : null}

            {stats.inSunflower ? (
              <div className="hud-card sunflower-badge" data-testid="sunflower-badge">
                <span>{pick(APP_UI_COPY.hudSunflower, locale)}</span>
                <b>{pick(APP_UI_COPY.hudSunflowerBuff, locale)}</b>
              </div>
            ) : null}

            {stats.capturingFlagName ? (
              <div className="hud-card meter rally-cap-card" data-testid="rally-capture-badge">
                <span>{pick(APP_UI_COPY.hudFlag, locale)}</span>
                <div className="track mini-track">
                  <i className="fill-rally" style={{ width: `${stats.capturingFlagPct ?? 0}%` }} />
                </div>
                <b>{stats.capturingFlagPct ?? 0}%</b>
              </div>
            ) : null}

            {stats.beerRage > 0 ? (
              <div className="hud-card meter rage-card">
                <span className="hud-icon-label">
                  <Beer className="hud-inline-svg" /> {pick(APP_UI_COPY.hudRage, locale)}
                </span>
                <div className="track mini-track">
                  <i
                    className="fill-rage"
                    style={{
                      width: `${Math.min(100, (stats.beerRage / PILSNER_RAGE_SEC) * 100)}%`,
                    }}
                  />
                </div>
                <b>{stats.beerRage.toFixed(1)}s</b>
              </div>
            ) : null}

            {(stats.passiveRanks.ghost ?? 0) > 0 ||
            (stats.ghostPhase && stats.ghostPhase !== "idle") ? (
              <div
                className={`hud-card ghost-sortie-badge ${stats.ghostPhase && stats.ghostPhase !== "idle" ? "inbound" : ""}`}
                data-testid="ghost-sortie-badge"
              >
                <span>{pick(APP_UI_COPY.hudGhostName, locale)}</span>
                <b>
                  {stats.ghostPhase && stats.ghostPhase !== "idle"
                    ? pick(APP_UI_COPY.hudInbound, locale)
                    : `${interpolate(pick(APP_UI_COPY.hudSortieCd, locale), {
                        sec: Math.ceil(stats.ghostCooldown ?? 0),
                      })}${stats.ghostEmergencyReady ? pick(APP_UI_COPY.hudReadySuffix, locale) : ""}`}
                </b>
              </div>
            ) : null}

            {(stats.ghostMoraleT ?? 0) > 0 ? (
              <div className="hud-card meter ghost-morale-card" data-testid="ghost-morale-badge">
                <span>{pick(APP_UI_COPY.hudKyivMorale, locale)}</span>
                <div className="track mini-track">
                  <i
                    className="fill-ghost-morale"
                    style={{
                      width: `${Math.min(100, ((stats.ghostMoraleT ?? 0) / GHOST_MORALE_DURATION_SEC) * 100)}%`,
                    }}
                  />
                </div>
                <b>
                  +{stats.ghostMoralePct ?? 0}% · {(stats.ghostMoraleT ?? 0).toFixed(1)}s
                </b>
              </div>
            ) : null}
          </div>
        ) : null}

        {stats?.activeBoss ? (
          <div
            className={`boss-health-bar ${stats.activeBoss.isFinale ? "finale-boss" : ""} ${stats.activeBoss.kind === "catherine" ? "catherine-boss" : ""} ${stats.activeBoss.kind === "kadyrov" ? "kadyrov-boss" : ""} ${stats.activeBoss.kind === "balloon_tank" ? `balloon-tank-boss ${stats.activeBoss.balloonTankSurrendering ? "surrendering" : ""}` : ""} ${stats.activeBoss.kind === "vladimir" ? `vladimir-boss ${stats.activeBoss.vladimirEscaping ? "escaping" : ""}` : ""}`}
            data-testid="boss-health-bar"
            style={
              stats.activeBoss.staggered
                ? { borderColor: "#00f5d4", boxShadow: "0 0 18px rgba(0, 245, 212, 0.55)" }
                : undefined
            }
          >
            {stats.activeBoss.kind === "catherine" ? (
              <div className="catherine-ornate-crest" aria-hidden="true">
                {pick(APP_UI_COPY.bossCrestCatherine, locale)}
              </div>
            ) : stats.activeBoss.kind === "kadyrov" ? (
              <div className="kadyrov-ornate-crest" aria-hidden="true">
                {pick(APP_UI_COPY.bossCrestKadyrov, locale)}
              </div>
            ) : stats.activeBoss.kind === "balloon_tank" ? (
              <div className="balloon-tank-ornate-crest" aria-hidden="true">
                {stats.activeBoss.balloonTankCrest ??
                  "*** OMEGA SUPER-WEAPON · 999,999 HP (CLAIMED) ***"}
              </div>
            ) : stats.activeBoss.kind === "historian_vlad" ? (
              <div className="vladimir-ornate-crest" aria-hidden="true">
                {pick(APP_UI_COPY.bossCrestHistorian, locale)}
              </div>
            ) : stats.activeBoss.kind === "vladimir" ? (
              <div className="vladimir-ornate-crest" aria-hidden="true">
                {pick(APP_UI_COPY.bossCrestVladimir, locale)}
              </div>
            ) : stats.activeBoss.kind === "seagal" ? (
              <div className="vladimir-ornate-crest" aria-hidden="true">
                {pick(APP_UI_COPY.bossCrestSeagal, locale)}
              </div>
            ) : null}
            <div className="boss-title">
              <span className="boss-title-ident">
                {stats.activeBoss.kind === "volokov" ? (
                  <img src={volokovBossArt} alt="General Volokov" className="boss-bar-avatar" />
                ) : stats.activeBoss.kind === "mech" ? (
                  <img
                    src={buildEnemyPreviewDataUrl("mech")}
                    alt="Mecha-Vlad MK-Z (Putin Double #4)"
                    className="boss-bar-avatar"
                  />
                ) : stats.activeBoss.kind === "babayaga" ? (
                  <img
                    src={buildEnemyPreviewDataUrl(
                      stats.activeBoss.babaStage === "hut_mech" ? "babayaga_hut" : "babayaga",
                    )}
                    alt="Baba Yaga"
                    className="boss-bar-avatar"
                  />
                ) : stats.activeBoss.kind === "catherine" ? (
                  <img
                    src={buildEnemyPreviewDataUrl("catherine")}
                    alt="Kateřina II. Veliká (CARS-BOT 3000)"
                    className="boss-bar-avatar catherine-avatar"
                  />
                ) : stats.activeBoss.kind === "kadyrov" ? (
                  <img
                    src={buildEnemyPreviewDataUrl(
                      stats.activeBoss.kadyrovCybertruckActive ||
                        stats.activeBoss.kadyrovCybertruckTrapped
                        ? "kadyrov_cybertruck"
                        : "kadyrov",
                    )}
                    alt="Generálplukovník Ramzan 'Don' Kadyrov"
                    className="boss-bar-avatar kadyrov-avatar"
                  />
                ) : stats.activeBoss.kind === "balloon_tank" ? (
                  <img
                    src={buildEnemyPreviewDataUrl(
                      stats.activeBoss.balloonTankSurrendering
                        ? "balloon_tank_surrender"
                        : "balloon_tank",
                    )}
                    alt="Supreme Tsar-Tank MK-9000 (Putin Body Double #7)"
                    className="boss-bar-avatar balloon-tank-avatar"
                  />
                ) : stats.activeBoss.kind === "historian_vlad" ? (
                  <img
                    src={buildEnemyPreviewDataUrl("historian_vlad")}
                    alt='Body Double #8 ("Historian Vlad")'
                    className="boss-bar-avatar"
                  />
                ) : stats.activeBoss.kind === "vladimir" ? (
                  <img
                    src={buildEnemyPreviewDataUrl(
                      stats.activeBoss.vladimirPhase === 2
                        ? "vladimir_bear"
                        : stats.activeBoss.vladimirPhase === 3
                          ? "vladimir_bunker"
                          : "vladimir",
                    )}
                    alt="Vladimír, Pán Dlouhého Stolu"
                    className="boss-bar-avatar vladimir-avatar"
                  />
                ) : stats.activeBoss.kind === "seagal" ? (
                  <img
                    src={buildEnemyPreviewDataUrl(
                      stats.activeBoss.seagalStanding ? "seagal_standing" : "seagal",
                    )}
                    alt="Grandmaster Steven Seagal"
                    className="boss-bar-avatar vladimir-avatar"
                  />
                ) : stats.activeBoss.kind === "general" ||
                  stats.activeBoss.kind === "boss" ||
                  stats.activeBoss.kind === "prigozhin" ? (
                  <img
                    src={buildEnemyPreviewDataUrl(stats.activeBoss.kind)}
                    alt={stats.activeBoss.name}
                    className="boss-bar-avatar"
                  />
                ) : null}
                <span>
                  {stats.activeBoss.name}
                  {(stats.activeBoss.extraCount ?? 0) > 0
                    ? interpolate(pick(APP_UI_COPY.bossExtraMore, locale), {
                        count: stats.activeBoss.extraCount ?? 0,
                      })
                    : ""}
                </span>
              </span>
              <b>
                {stats.activeBoss.kind === "balloon_tank" &&
                stats.activeBoss.balloonTankStage === "inflated"
                  ? "999,999* HP"
                  : `${formatNumber(locale, stats.activeBoss.hp)} / ${formatNumber(locale, stats.activeBoss.maxHp)} HP`}
              </b>
            </div>
            <div className="boss-track">
              <div
                className="boss-fill"
                style={{
                  width: `${Math.max(0, Math.min(100, (stats.activeBoss.hp / Math.max(1, stats.activeBoss.maxHp)) * 100))}%`,
                  background: stats.activeBoss.staggered
                    ? "linear-gradient(90deg, #00f5d4, #38bdf8)"
                    : stats.activeBoss.kind === "historian_vlad"
                      ? "linear-gradient(90deg, #2563eb, #38bdf8, #facc15)"
                      : stats.activeBoss.kind === "vladimir"
                        ? stats.activeBoss.vladimirPhase === 3
                          ? "linear-gradient(90deg, #0ea5e9, #38bdf8, #ffd60a)"
                          : stats.activeBoss.vladimirPhase === 2
                            ? "linear-gradient(90deg, #b91c1c, #ff5400, #ffd60a)"
                            : "linear-gradient(90deg, #a16207, #eab308, #fef08a)"
                        : stats.activeBoss.kind === "balloon_tank"
                          ? stats.activeBoss.balloonTankStage === "inflated"
                            ? "linear-gradient(90deg, #991b1b, #ff2e42, #ffd60a)"
                            : "linear-gradient(90deg, #0284c7, #38bdf8, #bae6fd)"
                          : stats.activeBoss.kind === "babayaga"
                            ? stats.activeBoss.babaStage === "hut_mech"
                              ? "linear-gradient(90deg, #ff5400, #facc15)"
                              : "linear-gradient(90deg, #16a34a, #4ade80)"
                            : stats.activeBoss.kind === "catherine"
                              ? stats.activeBoss.catherinePhase === "phase3"
                                ? "linear-gradient(90deg, #b91c1c, #ff4500, #ffd60a)"
                                : stats.activeBoss.catherinePhase === "phase2"
                                  ? "linear-gradient(90deg, #991b1b, #e11d48, #f59e0b)"
                                  : "linear-gradient(90deg, #7f1d1d, #dc2626, #ffd60a)"
                              : stats.activeBoss.kind === "kadyrov"
                                ? stats.activeBoss.kadyrovHologramActive
                                  ? "linear-gradient(90deg, #15803d, #22c55e, #86efac)"
                                  : stats.activeBoss.kadyrovPhase === "phase3"
                                    ? "linear-gradient(90deg, #b45309, #f59e0b, #fde047)"
                                    : stats.activeBoss.kadyrovPhase === "phase2"
                                      ? "linear-gradient(90deg, #475569, #94a3b8, #e2e8f0)"
                                      : "linear-gradient(90deg, #991b1b, #f43f5e, #ffd60a)"
                                : undefined,
                }}
              />
              {stats.activeBoss.kind === "catherine" ? (
                <>
                  <i className="boss-phase-tick" style={{ left: "33.3%" }} />
                  <i className="boss-phase-tick" style={{ left: "66.6%" }} />
                </>
              ) : stats.activeBoss.kind === "kadyrov" ? (
                <>
                  <i className="boss-phase-tick" style={{ left: "30%" }} />
                  <i className="boss-phase-tick" style={{ left: "65%" }} />
                </>
              ) : stats.activeBoss.kind === "historian_vlad" ? (
                <>
                  <i className="boss-phase-tick" style={{ left: "20%" }} />
                  <i className="boss-phase-tick" style={{ left: "40%" }} />
                  <i className="boss-phase-tick" style={{ left: "60%" }} />
                  <i className="boss-phase-tick" style={{ left: "80%" }} />
                </>
              ) : stats.activeBoss.kind === "vladimir" ? (
                <>
                  <i className="boss-phase-tick" style={{ left: "30%" }} />
                  <i className="boss-phase-tick" style={{ left: "60%" }} />
                </>
              ) : null}
            </div>
            {stats.activeBoss.kind === "historian_vlad" ? (
              <div className="catherine-phase-row" data-testid="historian-phase-row">
                <span className="catherine-phase-label">
                  {stats.activeBoss.historianFloorLabel ??
                    `FLOOR ${stats.activeBoss.historianFloor ?? 5}/5`}
                </span>
                <span className="catherine-status-tags">
                  {stats.activeBoss.historianCollapsing ? (
                    <em className="tag-stun">{pick(APP_UI_COPY.historianCollapsingTag, locale)}</em>
                  ) : null}
                  {stats.activeBoss.historianWhirlpoolActive ? (
                    <em className="tag-stun">{pick(APP_UI_COPY.historianWhirlpoolTag, locale)}</em>
                  ) : stats.activeBoss.historianHotlineActive ? (
                    <em className="tag-tractor">
                      {interpolate(pick(APP_UI_COPY.historianHotlineTag, locale), {
                        s: stats.activeBoss.historianCallDurationSec ?? 0,
                      })}
                    </em>
                  ) : null}
                  {stats.activeBoss.historianSpotlightActive ? (
                    <em className="tag-gears">{pick(APP_UI_COPY.historianSpotlightTag, locale)}</em>
                  ) : null}
                </span>
              </div>
            ) : stats.activeBoss.kind === "vladimir" ? (
              <div className="catherine-phase-row" data-testid="vladimir-phase-row">
                <span className="catherine-phase-label">
                  {stats.activeBoss.vladimirPhaseLabel ??
                    getVladimirPhaseLabel(stats.activeBoss.vladimirPhase ?? 1, locale)}
                </span>
                <span className="catherine-status-tags">
                  {stats.activeBoss.vladimirEscaping ? (
                    <em className="tag-surrender">
                      {pick(APP_UI_COPY.vladimirRetreatTag, locale)}
                    </em>
                  ) : stats.activeBoss.vladimirPhase === 1 ? (
                    <em className="tag-gears">
                      {interpolate(pick(APP_UI_COPY.vladimirWashersTag, locale), {
                        n: stats.activeBoss.vladimirWashersActive ?? 0,
                      })}
                    </em>
                  ) : stats.activeBoss.vladimirPhase === 2 ? (
                    <>
                      <em className="tag-three-day" data-testid="vladimir-three-day">
                        {stats.activeBoss.vladimirThreeDayLabel ??
                          pick(APP_UI_COPY.hudSpecOpDefault, locale)}
                      </em>
                      {stats.activeBoss.vladimirTractorIncoming ? (
                        <em className="tag-tractor">
                          {pick(APP_UI_COPY.vladimirTractorTag, locale)}
                        </em>
                      ) : null}
                    </>
                  ) : (
                    <>
                      <em className="tag-holo">
                        {interpolate(pick(APP_UI_COPY.vladimirDoublesTag, locale), {
                          n: stats.activeBoss.vladimirClonesAlive ?? 0,
                        })}
                      </em>
                      {(stats.vladimirOpenWindows ?? 0) > 0 ? (
                        <em className="tag-stun">
                          {interpolate(pick(APP_UI_COPY.vladimirWindowsTag, locale), {
                            n: stats.vladimirOpenWindows ?? 0,
                          })}
                        </em>
                      ) : null}
                    </>
                  )}
                  {stats.activeBoss.staggered && !stats.activeBoss.vladimirEscaping ? (
                    <em className="tag-stun">{pick(APP_UI_COPY.vladimirStunnedTag, locale)}</em>
                  ) : null}
                </span>
              </div>
            ) : stats.activeBoss.kind === "catherine" ? (
              <div className="catherine-phase-row" data-testid="catherine-phase-row">
                <span className="catherine-phase-label">
                  {stats.activeBoss.catherinePhaseLabel ??
                    getCatherinePhaseLabel(stats.activeBoss.catherinePhase ?? "phase1", locale)}
                </span>
                <span className="catherine-status-tags">
                  {stats.activeBoss.staggered ? (
                    <em className="tag-stun">{pick(APP_UI_COPY.catherineStunTag, locale)}</em>
                  ) : stats.activeBoss.catherineGearsExposed ? (
                    <em className="tag-gears">{pick(APP_UI_COPY.catherineGearsTag, locale)}</em>
                  ) : null}
                  {stats.activeBoss.catherineTractorSlowed ? (
                    <em className="tag-tractor">{pick(APP_UI_COPY.catherineTractorTag, locale)}</em>
                  ) : null}
                </span>
              </div>
            ) : stats.activeBoss.kind === "kadyrov" ? (
              <div className="catherine-phase-row" data-testid="kadyrov-phase-row">
                <span className="catherine-phase-label">
                  {stats.activeBoss.kadyrovPhaseLabel ??
                    getKadyrovPhaseLabel(stats.activeBoss.kadyrovPhase ?? "phase1", locale)}
                </span>
                <span className="catherine-status-tags">
                  {(stats.activeBoss.kadyrovEgoShield ?? 0) > 0 ? (
                    <em className="tag-ego">
                      {interpolate(pick(APP_UI_COPY.kadyrovEgoTag, locale), {
                        n: stats.activeBoss.kadyrovEgoShield ?? 0,
                      })}
                    </em>
                  ) : null}
                  {(stats.activeBoss.kadyrovBonusMedals ?? 0) > 0 ? (
                    <em className="tag-tractor">
                      {interpolate(pick(APP_UI_COPY.kadyrovMedalsTag, locale), {
                        n: stats.activeBoss.kadyrovBonusMedals ?? 0,
                        pct: (stats.activeBoss.kadyrovBonusMedals ?? 0) * 10,
                      })}
                    </em>
                  ) : null}
                  {stats.activeBoss.kadyrovCybertruckTrapped ? (
                    <em className="tag-stun">{pick(APP_UI_COPY.kadyrovDisabledTag, locale)}</em>
                  ) : stats.activeBoss.kadyrovPradaSlip ? (
                    <em className="tag-stun">{pick(APP_UI_COPY.kadyrovPradaTag, locale)}</em>
                  ) : stats.activeBoss.kadyrovStrategicRetreat ? (
                    <em className="tag-gears">{pick(APP_UI_COPY.kadyrovRetreatTag, locale)}</em>
                  ) : stats.activeBoss.kadyrovHologramActive ? (
                    <em className="tag-holo">{pick(APP_UI_COPY.kadyrovHoloTag, locale)}</em>
                  ) : null}
                </span>
              </div>
            ) : stats.activeBoss.kind === "balloon_tank" ? (
              <div className="catherine-phase-row" data-testid="balloon-tank-phase-row">
                <span className="catherine-phase-label">
                  {stats.activeBoss.balloonTankPhaseLabel ??
                    "PHASE I OF III (?) · INVINCIBLE KREMLIN ARMATA"}
                </span>
                <span className="catherine-status-tags">
                  {stats.activeBoss.balloonTankSurrendering ? (
                    <em className="tag-surrender">
                      {pick(APP_UI_COPY.balloonSurrenderTag, locale)}
                    </em>
                  ) : (stats.activeBoss.balloonTankHitsTaken ?? 0) > 0 ? (
                    <em className="tag-stun">
                      {interpolate(pick(APP_UI_COPY.balloonDeflatingTag, locale), {
                        n: stats.activeBoss.balloonTankHitsTaken ?? 0,
                      })}
                    </em>
                  ) : (
                    <em className="tag-gears">{pick(APP_UI_COPY.balloonThreatTag, locale)}</em>
                  )}
                </span>
              </div>
            ) : null}
          </div>
        ) : null}

        <LoadoutDock stats={stats} locale={locale} />
      </div>
      <Stick />
      <button
        type="button"
        tabIndex={-1}
        className={
          stats?.stealth
            ? "flannel on"
            : (stats?.stealthCd ?? 0) > 0
              ? "flannel cooling"
              : batPct >= 95
                ? "flannel ready"
                : "flannel"
        }
        style={{ ["--charge" as string]: charge }}
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.blur();
          synth.ensure();
          bus.emit("toggle-stealth", null);
        }}
      >
        <img
          src={stats?.stealth ? pavelPortraitStealth : pavelPortraitLoud}
          alt=""
          referrerPolicy="no-referrer"
        />
        <span className="flannel-label">
          {stats?.stealth
            ? pick(APP_UI_COPY.flannelBtnAmbush, locale)
            : (stats?.stealthCd ?? 0) > 0
              ? interpolate(pick(APP_UI_COPY.flannelBtnRearm, locale), {
                  sec: stats!.stealthCd.toFixed(1),
                })
              : pick(APP_UI_COPY.flannelBtnReady, locale)}
        </span>
        <kbd className="flannel-key">{pick(APP_UI_COPY.spaceKey, locale)}</kbd>
      </button>

      {offers ? (
        <div className="modal">
          <h2>{pick(APP_UI_COPY.levelUpHeading, locale)}</h2>
          <div className="choices">
            {offers.map((offer, index) => {
              const rarityClass =
                offer.rarity === "legendary"
                  ? "rarity-legendary"
                  : offer.rarity === "elite"
                    ? "rarity-elite"
                    : "rarity-tactical";

              return (
                <button
                  key={`${offer.id}-${offer.rank}-${index}`}
                  className={`choice ${rarityClass}`}
                  onClick={() => onChoose(offer.id)}
                >
                  <div className="choice-header">
                    <span className="choice-rarity">
                      {offer.rarity === "legendary" ? (
                        <>
                          <Zap className="hud-inline-svg" />{" "}
                          {pick(APP_UI_COPY.rarityLegendary, locale)}
                        </>
                      ) : offer.rarity === "elite" ? (
                        <>
                          <Star className="hud-inline-svg" />{" "}
                          {pick(APP_UI_COPY.rarityElite, locale)}
                        </>
                      ) : (
                        <>
                          <Shield className="hud-inline-svg" />{" "}
                          {pick(APP_UI_COPY.rarityTactical, locale)}
                        </>
                      )}
                    </span>
                    <b>
                      {index + 1}. {offer.name}
                      {offer.covert ? (
                        <span
                          style={{
                            marginLeft: 6,
                            padding: "1px 5px",
                            fontSize: "0.68em",
                            letterSpacing: "0.08em",
                            borderRadius: 4,
                            background: "rgba(0, 245, 212, 0.18)",
                            border: "1px solid rgba(0, 245, 212, 0.55)",
                            color: "#5ce1e6",
                            verticalAlign: "middle",
                          }}
                        >
                          {pick(APP_UI_COPY.covertBadge, locale)}
                        </span>
                      ) : null}
                    </b>
                  </div>
                  <p>
                    {offer.blurb} - {offer.detail}
                    {offer.stealth
                      ? interpolate(pick(APP_UI_COPY.stealthBracket, locale), {
                          stealth: offer.stealth,
                        })
                      : ""}
                  </p>
                  <span className="pips">
                    {Array.from({ length: offer.maxRank }, (_, pip) => (
                      <i key={pip} className={pip < offer.rank ? "pip on" : "pip"} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="reroll-btn"
              disabled={(stats?.rerolls ?? 0) <= 0 || stats?.canReroll === false}
              onClick={() => bus.emit("reroll-upgrade", null)}
            >
              <Dices className="hud-inline-svg" />{" "}
              {interpolate(pick(APP_UI_COPY.rerollBtn, locale), { n: stats?.rerolls ?? 0 })}
            </button>
          </div>
        </div>
      ) : null}

      {paused && !over && !offers ? (
        <div className="overlay-center">
          <div className="over-card">
            <h2>{pick(APP_UI_COPY.pauseHeading, locale)}</h2>
            <p className="note">{pick(APP_UI_COPY.pauseNote, locale)}</p>
            <div className="settings-locale-row">
              <span>{pick(APP_UI_COPY.languageLabel, locale)}</span>
              <LocaleSwitcher locale={locale} onChange={onChangeLocale} variant="inline" />
            </div>
            <div className="row-actions">
              <button onClick={onResume}>{pick(APP_UI_COPY.resumeBtn, locale)}</button>
              <button className="ghost" onClick={onMenu}>
                {pick(APP_UI_COPY.abortBtn, locale)}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {over && ceremonyOpen && vanityResult ? (
        <PostMissionLevelUp
          result={vanityResult}
          missionId={over.missionId ?? 1}
          victory={!!over.victory}
          unlocks={pendingUnlocks}
          onDone={onCloseCeremony}
        />
      ) : null}

      {over && (!ceremonyOpen || !vanityResult)
        ? (() => {
            const overMission = getMissionDef(over.missionId, locale);
            const localizedChest = over.goldenChestItem
              ? overMission.objectiveKind === "historian_vlad"
                ? getHistorianTrophyItem(locale)
                : getVladimirChestItem(locale)
              : null;
            if (fakeEndingPhase === "fake_victory") {
              return (
                <div className="overlay-center">
                  <div className="over-card fake-victory" data-testid="fake-finale-card">
                    <div className="rank-badge fake-victory-badge">
                      <Trophy className="hud-inline-svg" />{" "}
                      {pick(APP_UI_COPY.fakeVictoryBadge, locale)}
                    </div>
                    <h2>{pick(APP_UI_COPY.fakeVictoryTitle, locale)}</h2>
                    <p className="note">{pick(APP_UI_COPY.fakeVictoryBody, locale)}</p>
                    <div className="over-grid">
                      <div className="stat">
                        <span>M4 · TSAR-TANK MK-9000</span>
                        <b>{pick(APP_UI_COPY.fakeVictoryDeflated, locale)}</b>
                      </div>
                      <div className="stat">
                        <span>{pick(APP_UI_COPY.fakeVictoryProgress, locale)}</span>
                        <b>{pick(APP_UI_COPY.fakeVictoryCleared4, locale)}</b>
                      </div>
                      <div className="stat">
                        <span>{pick(APP_UI_COPY.timeLabel, locale)}</span>
                        <b>{formatTime(over.time)}</b>
                      </div>
                      <div className="stat">
                        <span>{pick(APP_UI_COPY.dogTagsVanity, locale)}</span>
                        <b>
                          {interpolate(pick(APP_UI_COPY.tagsCount, locale), {
                            n: over.dogTags ?? 0,
                          })}{" "}
                          · {pick(APP_UI_COPY.lvShort, locale)}
                          {save.vanity?.vanityLevel ?? 1}
                        </b>
                      </div>
                    </div>
                    <div className="row-actions">
                      <button
                        type="button"
                        data-start="true"
                        data-testid="claim-fake-victory-btn"
                        onClick={onClaimFakeVictory}
                      >
                        {pick(APP_UI_COPY.claimFakeVictoryBtn, locale)}
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            if (fakeEndingPhase === "twist_revealed") {
              const actTwoMissions = MISSIONS.slice(ACT_ONE_MISSION_COUNT).map((m) =>
                getMissionDef(m.id, locale),
              );
              return (
                <div className="overlay-center">
                  <div className="over-card plot-twist" data-testid="plot-twist-card">
                    <div className="rank-badge plot-twist-badge">
                      <Radio className="hud-inline-svg" />{" "}
                      {pick(APP_UI_COPY.plotTwistBadge, locale)}
                    </div>
                    <h2>
                      {pick(APP_UI_COPY.plotTwistTitlePre, locale)}
                      <span className="twist-nowrap">
                        {pick(APP_UI_COPY.plotTwistTitleSpan, locale)}
                      </span>
                      {pick(APP_UI_COPY.plotTwistTitlePost, locale)}
                    </h2>
                    <p className="note">
                      {interpolate(pick(APP_UI_COPY.plotTwistBody, locale), {
                        done: save.completedMissions.length,
                      })}
                    </p>
                    <div className="twist-intel-list" data-testid="twist-intel-list">
                      {actTwoMissions.map((m) => (
                        <div key={m.id} className="twist-intel-row">
                          <strong>
                            {m.code} · {m.title}
                          </strong>
                          <span>{m.shortObjective}</span>
                        </div>
                      ))}
                    </div>
                    <div className="row-actions">
                      <button
                        type="button"
                        data-start="true"
                        data-testid="twist-next-mission-btn"
                        onClick={() => onNextMission(5)}
                      >
                        {pick(APP_UI_COPY.nextMissionM5, locale)}
                      </button>
                      {over.victory && onEndless ? (
                        <button type="button" className="btn-endless" onClick={onEndless}>
                          {pick(APP_UI_COPY.continueEndlessBtn, locale)}
                        </button>
                      ) : null}
                      <button type="button" onClick={onAgain}>
                        {pick(APP_UI_COPY.deployAgainBtn, locale)}
                      </button>
                      <button
                        type="button"
                        className="ghost"
                        data-testid="twist-briefing-btn"
                        onClick={onMenu}
                      >
                        {pick(APP_UI_COPY.briefingBtn, locale)}
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            const visibleCount = getVisibleMissions(save.completedMissions, locale).length;
            const hasNextMission = Boolean(over.victory && overMission.id < visibleCount);
            const nextMissionId = Math.min(visibleCount, overMission.id + 1) as MissionId;
            return (
              <div className="overlay-center">
                <div className="over-card">
                  <div className="rank-badge">
                    <Award className="hud-inline-svg" />{" "}
                    {over.rankTitle ||
                      pick(
                        over.victory ? APP_UI_COPY.rankHeroDefault : APP_UI_COPY.rankWarriorDefault,
                        locale,
                      )}
                  </div>
                  <h2>
                    {over.victory
                      ? overMission.victoryTitle
                      : pick(APP_UI_COPY.pavelDownTitle, locale)}
                  </h2>
                  <p className="note">
                    {over.victory
                      ? overMission.victoryNote
                      : over.endlessContinuation
                        ? interpolate(pick(APP_UI_COPY.pavelDownEndlessNote, locale), {
                            id: overMission.id,
                          })
                        : pick(APP_UI_COPY.pavelDownNote, locale)}
                  </p>
                  {over.victory && localizedChest ? (
                    <div className="golden-chest-trophy" data-testid="golden-chest-trophy">
                      <span className="chest-trophy-kicker">
                        {pick(APP_UI_COPY.goldenChestOpened, locale)}
                      </span>
                      <strong>{localizedChest.name}</strong>
                      <em>{localizedChest.effect}</em>
                      <div className="red-button-gag-row">
                        <button
                          type="button"
                          className="red-button-gag-btn"
                          data-testid="red-button-gag-btn"
                          onClick={() => {
                            synth.ensure();
                            synth.pop();
                            setRedButtonClicks((c) => c + 1);
                          }}
                        >
                          {pick(APP_UI_COPY.pressRedButton, locale)}
                        </button>
                        <span className="red-button-battery">
                          {pick(APP_UI_COPY.batteriesMissing, locale)}
                        </span>
                      </div>
                      {redButtonClicks > 0 ? (
                        <div className="red-button-gag-log" data-testid="red-button-gag-log">
                          {redButtonGagLines[(redButtonClicks - 1) % redButtonGagLines.length]}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                  <div className="over-grid">
                    <div className="stat">
                      <span>
                        {over.endlessContinuation
                          ? interpolate(pick(APP_UI_COPY.clearedEndlessStat, locale), {
                              id: overMission.id,
                            })
                          : `M${overMission.id} · ${over.missionObjectiveLabel ?? overMission.objectiveLabel}`}
                      </span>
                      <b>
                        {over.missionProgress ?? 0} /{" "}
                        {over.missionTarget ?? overMission.targetCount}
                      </b>
                    </div>
                    <div className="stat">
                      <span>{pick(APP_UI_COPY.timeLabel, locale)}</span>
                      <b>{formatTime(over.time)}</b>
                    </div>
                    <div className="stat">
                      <span>{pick(APP_UI_COPY.killsLabel, locale)}</span>
                      <b>{over.kills}</b>
                    </div>
                    <div className="stat">
                      <span>{pick(APP_UI_COPY.maxComboLabel, locale)}</span>
                      <b>
                        {interpolate(pick(APP_UI_COPY.streakLabel, locale), {
                          n: over.maxCombo || 0,
                        })}
                      </b>
                    </div>
                    <div className="stat">
                      <span>{pick(APP_UI_COPY.combatLvWave, locale)}</span>
                      <b>
                        {pick(APP_UI_COPY.lvShort, locale)}
                        {over.level} · {pick(APP_UI_COPY.hudWaveShort, locale)}
                        {over.wave}
                      </b>
                    </div>
                    <div className="stat" data-testid="debrief-vanity-stat">
                      <span>{pick(APP_UI_COPY.dogTagsVanity, locale)}</span>
                      <b>
                        {interpolate(pick(APP_UI_COPY.tagsCount, locale), {
                          n: over.dogTags ?? 0,
                        })}{" "}
                        · {pick(APP_UI_COPY.lvShort, locale)}
                        {save.vanity?.vanityLevel ?? 1}
                        {vanityResult && vanityResult.levelsGained > 0
                          ? ` (+${vanityResult.levelsGained})`
                          : ""}
                      </b>
                    </div>
                  </div>
                  {save.vanity ? (
                    <div className="debrief-vanity-line" data-testid="debrief-vanity-line">
                      {interpolate(pick(APP_UI_COPY.debriefVanityLine, locale), {
                        charm: formatCompactVanityNumber(save.vanity.fakeStats.manlyCharm, locale),
                        cool: formatCompactVanityNumber(save.vanity.fakeStats.coolness, locale),
                        ig: formatCompactVanityNumber(
                          save.vanity.fakeStats.instagramFollowers,
                          locale,
                        ),
                      })}
                    </div>
                  ) : null}
                  <div className="row-actions">
                    {hasNextMission ? (
                      <button data-start="true" onClick={() => onNextMission(nextMissionId)}>
                        {interpolate(pick(APP_UI_COPY.nextMissionBtn, locale), {
                          id: nextMissionId,
                        })}
                      </button>
                    ) : null}
                    {over.victory && onEndless ? (
                      <button className="btn-endless" onClick={onEndless}>
                        {pick(APP_UI_COPY.continueEndlessBtn, locale)}
                      </button>
                    ) : null}
                    <button data-start={hasNextMission ? undefined : "true"} onClick={onAgain}>
                      {pick(APP_UI_COPY.deployAgainBtn, locale)}
                    </button>
                    {vanityResult?.shouldShowCeremony ? (
                      <button
                        type="button"
                        className="ghost"
                        data-testid="replay-ceremony-btn"
                        onClick={onReplayCeremony}
                      >
                        {pick(APP_UI_COPY.replayCeremonyBtn, locale)}
                      </button>
                    ) : null}
                    <button className="ghost" onClick={onMenu}>
                      {pick(APP_UI_COPY.briefingBtn, locale)}
                    </button>
                  </div>
                </div>
              </div>
            );
          })()
        : null}
    </>
  );
}

const WEAPON_IDS: WeaponId[] = [
  "bren",
  "artillery",
  "drone",
  "moto",
  "mlrs",
  "knife",
  "spy",
  "flagpole",
  "cz75",
  "viktor",
  "lasereyes",
  "vortex",
  "kegs",
];
const PASSIVE_IDS: PassiveId[] = [
  "lumberjack",
  "pilsner",
  "nafo",
  "ghost",
  "optics",
  "logistics",
  "vera",
  "sunflower",
  "sandals",
];

function LoadoutDock({ stats, locale }: { stats: Stats | null; locale: Locale }) {
  const weaponRanks = stats?.weaponRanks ?? { bren: 1 };
  const passiveRanks = stats?.passiveRanks ?? {
    lumberjack: 0,
    pilsner: 0,
    nafo: 0,
    ghost: 0,
    optics: 0,
    logistics: 0,
    vera: 0,
    sunflower: 0,
    sandals: 0,
  };
  const ownedWeapons = WEAPON_IDS.filter((id) => (weaponRanks[id] ?? 0) > 0);
  const ownedPassives = PASSIVE_IDS.filter((id) => (passiveRanks[id] ?? 0) > 0);

  return (
    <div className="loadout-dock" aria-label={pick(APP_UI_COPY.loadoutAria, locale)}>
      {ownedWeapons.map((id) => {
        const rank = weaponRanks[id] ?? 1;
        const isMax = rank >= 5;
        return (
          <div key={id} className={`loadout-slot ${isMax ? "maxed" : ""}`}>
            <span className="loadout-name">{pick(APP_UI_COPY.weaponShort[id], locale)}</span>
            <span className="loadout-rank">
              {isMax ? "MK.V" : `${pick(APP_UI_COPY.lvShort, locale)}${rank}`}
            </span>
          </div>
        );
      })}
      {ownedPassives.map((id) => {
        const rank = passiveRanks[id] ?? 0;
        const isMax = rank >= 5;
        return (
          <div key={id} className={`loadout-slot passive ${isMax ? "maxed" : ""}`}>
            <span className="loadout-name">{pick(APP_UI_COPY.passiveShort[id], locale)}</span>
            <span className="loadout-rank">
              {isMax ? "MAX" : `${pick(APP_UI_COPY.passiveTierPrefix, locale)}${rank}`}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function Stick() {
  const root = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);

  const resetStick = useCallback(() => {
    drag.current = null;
    if (knob.current) knob.current.style.transform = "translate(0px, 0px)";
    bus.emit("joystick-move", { x: 0, y: 0 });
  }, []);

  useEffect(() => {
    window.addEventListener("blur", resetStick);
    return () => {
      window.removeEventListener("blur", resetStick);
      resetStick();
    };
  }, [resetStick]);

  function place(clientX: number, clientY: number) {
    const el = root.current;
    const cap = knob.current;
    if (!el || !cap) return;
    const box = el.getBoundingClientRect();
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const len = Math.hypot(dx, dy) || 1;
    const max = 40;
    const clamped = Math.min(max, len);
    dx = (dx / len) * clamped;
    dy = (dy / len) * clamped;
    cap.style.transform = `translate(${dx}px, ${dy}px)`;
    const mag = Math.min(1, len / max);
    bus.emit("joystick-move", { x: (dx / clamped || 0) * mag, y: (dy / clamped || 0) * mag });
  }

  return (
    <div
      className="stick-zone"
      onPointerDown={(event) => {
        const zone = event.currentTarget.getBoundingClientRect();
        const localX = event.clientX - zone.left;
        const localY = event.clientY - zone.top;
        if (root.current) {
          root.current.style.left = `${Math.max(8, localX - 64)}px`;
          root.current.style.top = `${Math.max(8, localY - 64)}px`;
          root.current.style.bottom = "auto";
        }
        drag.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        place(event.clientX, event.clientY);
      }}
      onPointerMove={(event) => {
        if (drag.current !== event.pointerId) return;
        place(event.clientX, event.clientY);
      }}
      onPointerUp={resetStick}
      onPointerCancel={resetStick}
    >
      <div className="stick" ref={root}>
        <div className="knob" ref={knob} />
      </div>
    </div>
  );
}
