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
import { PASSIVES, WEAPONS } from "@/game/catalog";
import { bus } from "@/game/eventBus";
import { buildEnemyPreviewDataUrl } from "@/game/graphics/EnemySpriteBuilder";
import { buildBrenArsenalPreviewDataUrl } from "@/game/graphics/HeroSpriteBuilder";
import { buildGhostPreviewDataUrl } from "@/game/graphics/SpriteFactory";
import { GHOST_MORALE_DURATION_SEC } from "@/game/ghostOfKyiv";
import { ENEMY_VISUAL_SPECS, type EnemyVisualSpec } from "@/game/graphics/parodyPalettes";
import {
  ACT_ONE_MISSION_COUNT,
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
  unlockedMission: ACT_ONE_MISSION_COUNT,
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
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<"menu" | "play">("menu");
  const [panel, setPanel] = useState<Panel>(getInitialPanel);
  const [movieOpen, setMovieOpen] = useState<boolean>(getInitialMovieOpen);
  const [save, setSave] = useState<SaveData>(blankSave);
  const [selectedMissionId, setSelectedMissionId] = useState<MissionId>(1);
  const [stats, setStats] = useState<Stats | null>(null);
  const [offers, setOffers] = useState<UpgradeOffer[] | null>(null);
  const [over, setOver] = useState<RunResult | null>(null);
  const [vanityResult, setVanityResult] = useState<PostMissionVanityResult | null>(null);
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

  const deploy = useCallback(
    (missionOverride?: MissionId, options?: { parachuteDrop?: boolean }) => {
      const requested = missionOverride ?? selectedMissionId;
      const clampedId = clampVisibleMissionId(requested, loadSave().completedMissions);
      const chosen = getMissionDef(clampedId).id;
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
      bus.emit(
        "deploy",
        options?.parachuteDrop ? { missionId: chosen, parachuteDrop: true } : chosen,
      );
    },
    [selectedMissionId],
  );

  const toggleMute = useCallback(
    (notify = false) => {
      const muted = !save.muted;
      synth.muted = muted;
      const next = patchSettings({ muted });
      setSave(next);
      bus.emit("set-muted", muted);
      if (notify === true) {
        showToast(muted ? "AUDIO MUTED (M)" : "AUDIO ON (M)", 1800);
      }
    },
    [save.muted, showToast],
  );

  const returnToMenu = useCallback(() => {
    setMode("menu");
    setOver(null);
    setVanityResult(null);
    setCeremonyOpen(false);
    setFakeEndingPhase("none");
    setOffers(null);
    setPaused(false);
    setBanner(null);
    bus.emit("quit", null);
  }, []);

  useEffect(() => {
    const stored = loadSave();
    setSave(stored);
    setSelectedMissionId(
      resolveDefaultSelectedMission(
        stored.unlockedMission ?? ACT_ONE_MISSION_COUNT,
        stored.completedMissions ?? [],
      ),
    );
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
      } = recordRunWithVanity(result);
      setSave(updated);
      setVanityResult(nextVanity);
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
  }, []);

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
      const override =
        Number.isInteger(mParam) && mParam >= 1 && mParam <= MISSIONS.length
          ? clampVisibleMissionId(mParam, stored.completedMissions)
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
        if (event.code === "KeyR" && (stats?.rerolls ?? 0) > 0) {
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
    deploy,
    toggleMute,
    returnToMenu,
  ]);

  function toggleShake() {
    const next = patchSettings({ shake: !save.shake });
    setSave(next);
    bus.emit("set-shake", next.shake);
  }

  function slava() {
    synth.ensure();
    synth.fanfare();
    showToast("Слава Україні! Героям слава.", 2200);
  }

  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      showToast("Fullscreen is blocked in this view.", 1600);
    }
  }

  function handleEndless() {
    setOver(null);
    setVanityResult(null);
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
          ready={ready}
          panel={panel}
          quitJoke={quitJoke}
          menuOpen={menuOpen}
          statsOpen={statsOpen}
          selectedMissionId={selectedMissionId}
          justUnlockedActTwo={justUnlockedActTwo}
          onSelectMission={(id) => {
            setSelectedMissionId(id);
            if (justUnlockedActTwo && id > ACT_ONE_MISSION_COUNT) {
              setJustUnlockedActTwo(false);
            }
          }}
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
          onSlava={slava}
          onFull={fullscreen}
          onShake={toggleShake}
        />
      ) : (
        <PlayChrome
          stats={stats}
          save={save}
          offers={offers}
          over={over}
          vanityResult={vanityResult}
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
          <p>ROTATE PHONE TO HORIZONTAL MODE TO DEPLOY GENERAL PAVEL</p>
          <div className="row-actions">
            <button type="button" onClick={() => setPortraitDismissed(true)}>
              PLAY ANYWAY
            </button>
            <button type="button" className="ghost" onClick={returnToMenu}>
              BRIEFING
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Menu({
  save,
  ready,
  panel,
  quitJoke,
  menuOpen,
  statsOpen,
  selectedMissionId,
  justUnlockedActTwo,
  onSelectMission,
  onToggleMenu,
  onToggleStats,
  onDeploy,
  onOpenMovie,
  onPanel,
  onQuitJoke,
  onMute,
  onSlava,
  onFull,
  onShake,
}: {
  save: SaveData;
  ready: boolean;
  panel: Panel;
  quitJoke: boolean;
  menuOpen: boolean;
  statsOpen: boolean;
  selectedMissionId: MissionId;
  justUnlockedActTwo: boolean;
  onSelectMission: (id: MissionId) => void;
  onToggleMenu: () => void;
  onToggleStats: () => void;
  onDeploy: () => void;
  onOpenMovie: () => void;
  onPanel: (panel: Panel) => void;
  onQuitJoke: (open: boolean) => void;
  onMute: () => void;
  onSlava: () => void;
  onFull: () => void;
  onShake: () => void;
}) {
  const completedSet = new Set(save.completedMissions ?? []);
  const visibleMissions = getVisibleMissions(save.completedMissions);
  const summary = getVisibleCampaignSummary(save.completedMissions);
  const activeMission = getMissionDef(
    clampVisibleMissionId(selectedMissionId, save.completedMissions),
  );
  const babaPreview = useMemo(() => buildEnemyPreviewDataUrl("babayaga"), []);
  const catherinePreview = useMemo(() => buildEnemyPreviewDataUrl("catherine"), []);
  const kadyrovPreview = useMemo(() => buildEnemyPreviewDataUrl("kadyrov"), []);
  const balloonTankPreview = useMemo(() => buildEnemyPreviewDataUrl("balloon_tank"), []);
  const vladimirPreview = useMemo(() => buildEnemyPreviewDataUrl("vladimir"), []);

  return (
    <div className="menu">
      <HeroPanorama
        src={pavelHeroBanner}
        alt="General Pavel firing CZ BREN 2 behind a washing machine on the front line"
      />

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
        <div className="mission-box" aria-label="Campaign missions">
          <div className="mission-box-head">
            <span>{summary.campaignCleared ? "CAMPAIGN CLEARED" : "CAMPAIGN"}</span>
            <em className={summary.campaignCleared ? "campaign-done" : undefined}>
              {summary.visibleCompleted}/{summary.visibleTotal} CLEARED
            </em>
          </div>
          <div
            className={`mission-tabs ${summary.hiddenUnlocked ? "act-two" : "act-one"}`}
            role="group"
            aria-label="Select mission"
          >
            {visibleMissions.map((m) => {
              const selected = activeMission.id === m.id;
              const done = completedSet.has(m.id);
              const newlyRevealed = justUnlockedActTwo && m.id > ACT_ONE_MISSION_COUNT;
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`mission-tab ${selected ? "selected" : ""} ${done ? "done" : ""} ${newlyRevealed ? "newly-unlocked" : ""}`}
                  aria-pressed={selected}
                  data-testid={`mission-tab-${m.id}`}
                  aria-label={`Mission ${m.id}: ${m.title}`}
                  title={`${m.title}: ${m.shortObjective}`}
                  onClick={() => onSelectMission(m.id)}
                >
                  <span>{m.code}</span>
                  {done ? <Check className="mission-tab-icon" /> : null}
                </button>
              );
            })}
          </div>
          <div className="mission-brief" data-testid="mission-brief">
            <div className="mission-brief-title">
              MISSION {activeMission.id} · {activeMission.title}
            </div>
            <strong>{activeMission.shortObjective}</strong>
            <div className="mission-meta" data-testid="mission-meta">
              <span className="mission-tier">{activeMission.threatTier}</span>
              <span className="mission-sector">{activeMission.terrain.sectorName}</span>
              <span className="mission-twist">{activeMission.tacticalTwist}</span>
            </div>
            <div className="mission-new-units" data-testid="mission-new-units">
              <span className="mission-new-label">NEW:</span>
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
                  alt="General Volokov riding the Katyusha rocket truck"
                  className="mission-boss-thumb"
                />
                <div className="mission-boss-tags">
                  <span>★ КАТЮША ROCKET SALVOS</span>
                  <span>НУ, ПОГОДИ! BLINDING SMOKE</span>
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
                    alt="Baba Yaga flying in her mortar with a forehead Z tattoo"
                    className="mission-boss-thumb"
                  />
                ) : null}
                <div className="mission-boss-tags">
                  <span>★ LIVING TREE MAZE · A5 TIMBER BREACH</span>
                  <span>MULTI-STAGE: FLYING MORTAR → IZBUSHKA MK-Z</span>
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
                    alt="Kateřina II. Veliká (CARS-BOT 3000)"
                    className="mission-boss-thumb"
                  />
                ) : null}
                <div className="mission-boss-tags">
                  <span>★ KATEŘINA II. VELIKÁ (CARS-BOT 3000)</span>
                  <span>MULTI-PHASE · FABERGÉ BOMBS · CYBER-TRACTOR</span>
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
                    alt="Generálplukovník Ramzan 'Don' Kadyrov, Ničitel semaforů"
                    className="mission-boss-thumb"
                  />
                ) : null}
                <div className="mission-boss-tags">
                  <span>★ GENPLK. RAMZAN &apos;DON&apos; KADYROV · NIČITEL SEMAFORŮ</span>
                  <span>ESKALUJÍCÍ FÁZE · CYBERTRUCK · ZELENÉ PLÁTNO &amp; ROSNĚFŤ</span>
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
                    alt="Supreme Tsar-Tank MK-9000 classified OMEGA super-weapon"
                    className="mission-boss-thumb"
                  />
                ) : null}
                <div className="mission-boss-tags">
                  <span>★ OMEGA BOSS: SUPREME TSAR-TANK MK-9000</span>
                  <span>CLASSIFIED SUPER-HEAVY ARMATA · INCOMING</span>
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
                    alt="Vladimír, Pán Dlouhého Stolu"
                    className="mission-boss-thumb"
                  />
                ) : null}
                <div className="mission-boss-tags">
                  <span>★ FINÁLNÍ BOSS: VLADIMÍR, PÁN DLOUHÉHO STOLU</span>
                  <span>ESKALUJÍCÍ FÁZE · DLOUHÝ STŮL · MECHA-MEDVĚD · BUNKR &amp; DVOJNÍCI</span>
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
          <span>{ready ? `DEPLOY · ${activeMission.code}` : "ARMING..."}</span>
        </button>

        <button
          type="button"
          className="demo-movie-btn"
          data-testid="demo-movie-btn"
          onClick={onOpenMovie}
        >
          <Film />
          <span>DEMO MOVIE · AIR DROP</span>
        </button>

        <button
          type="button"
          className={`menu-toggle ${menuOpen ? "open" : ""}`}
          aria-expanded={menuOpen}
          aria-controls="menu-roll-drawer"
          onClick={onToggleMenu}
        >
          <span>MENU</span>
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
                ARSENAL
                <small>WEAPONS AND PASSIVES</small>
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
                FIELD MANUAL
                <small>HOW TO PLAY</small>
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
                SETTINGS
                <small>AUDIO AND FEEL</small>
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
                QUIT GAME
                <small>THE FRONT DISAGREES</small>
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
          <span>STATS</span>
          <ChevronDown className="chevron" />
        </button>

        <div id="career-stats-strip" className="stat-strip" aria-hidden={!statsOpen}>
          <div className="stat-strip-inner">
            <div className="stat">
              <span>BEST RUN</span>
              <b>{formatTime(save.bestTime)}</b>
            </div>
            <div className="stat">
              <span>TOTAL KILLS</span>
              <b>{save.totalKills.toLocaleString()}</b>
            </div>
            <div className="stat">
              <span>HIGHEST LEVEL</span>
              <b>LV. {save.bestLevel}</b>
            </div>
            <div className="stat">
              <span>LONGEST WAVE</span>
              <b>WAVE {save.bestWave}</b>
            </div>
            <div className="stat">
              <span>BEST COMBO</span>
              <b>{save.bestCombo ?? 0} STREAK</b>
            </div>
            <div className="stat" data-testid="career-vanity-level">
              <span>VANITY LV.</span>
              <b>LV. {save.vanity?.vanityLevel ?? 1}</b>
            </div>
            <div className="stat" data-testid="career-ig-followers">
              <span>IG FOLLOWERS</span>
              <b>{formatCompactVanityNumber(save.vanity?.fakeStats.instagramFollowers ?? 420)}</b>
            </div>
          </div>
        </div>

        <div className="icon-row">
          <button
            type="button"
            className="icon-btn"
            onClick={onMute}
            title="Toggle mute (M)"
            aria-keyshortcuts="M"
          >
            {save.muted ? <VolumeX /> : <Volume2 />}
            <span>{save.muted ? "AUDIO OFF" : "AUDIO ON"}</span>
          </button>
          <button type="button" className="icon-btn" onClick={onSlava}>
            <span className="flag" aria-hidden="true" />
            <span>SLAVA UKRAINI</span>
          </button>
          <button type="button" className="icon-btn" onClick={onFull}>
            <Maximize />
            <span>FULLSCREEN</span>
          </button>
        </div>
      </div>

      {panel === "arsenal" ? (
        <Arsenal hiddenUnlocked={summary.hiddenUnlocked} onClose={() => onPanel("none")} />
      ) : null}
      {panel === "manual" ? (
        <Manual hiddenUnlocked={summary.hiddenUnlocked} onClose={() => onPanel("none")} />
      ) : null}
      {panel === "devlab" ? <DevLab onClose={() => onPanel("none")} /> : null}
      {panel === "settings" ? (
        <SettingsSheet
          save={save}
          onMute={onMute}
          onShake={onShake}
          onClose={() => onPanel("none")}
        />
      ) : null}
      {quitJoke ? (
        <div className="sheet">
          <div className="sheet-card">
            <h2>RETIREMENT DENIED</h2>
            <p className="note">
              The washing machine is already spinning. Generals do not quit. They go flannel.
            </p>
            <button className="back" onClick={() => onQuitJoke(false)}>
              BACK TO BRIEFING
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
  "vladimir",
]);

function Arsenal({ hiddenUnlocked, onClose }: { hiddenUnlocked: boolean; onClose: () => void }) {
  const invaderSpecs = Object.values(ENEMY_VISUAL_SPECS)
    .filter((spec) => hiddenUnlocked || !ACT_TWO_INTEL_KINDS.has(spec.kind))
    .map((spec) =>
      !hiddenUnlocked && spec.kind === "balloon_tank"
        ? {
            ...spec,
            codeName: "Supreme Tsar-Tank MK-9000",
            insignia: "OMEGA Z",
            uniformSummary:
              "CLASSIFIED OMEGA INTEL: Kremlin Propaganda Command claims this unstoppable Super-Heavy Armata flagship rolls onto Red Square Parade Field in Mission 4.",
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
        <h2>ARSENAL &amp; INVADER INTEL</h2>
        <div className="codex">
          {WEAPONS.map((weapon) => (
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
                    COVERT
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
                    <span>5.56×45mm NATO · 3-PRONG FLASH HIDER</span>
                  </div>
                  {brenStealthSrc ? (
                    <div className="bren-preview-box stealth">
                      <img
                        src={brenStealthSrc}
                        alt="CZ BREN 2 5.56mm Assault Rifle (Flannel Stealth Suppressor)"
                      />
                      <span>QD ROTEX SUPPRESSOR · MEORED OPTIC</span>
                    </div>
                  ) : null}
                </div>
              ) : null}
              <p>
                Loud: {weapon.loud} Ambush: {weapon.ambush}
                {weapon.stealth ? ` Stealth: ${weapon.stealth}` : ""}
              </p>
            </article>
          ))}
          {PASSIVES.map((passive) => (
            <article
              key={passive.id}
              className={passive.id === "ghost" ? "ghost-showcase-card" : undefined}
              data-testid={passive.id === "ghost" ? "ghost-arsenal-card" : undefined}
            >
              <h3>
                {passive.name}
                {passive.id === "ghost" ? (
                  <span className="ghost-codex-tag">AIR SUPERIORITY</span>
                ) : null}
              </h3>
              {passive.id === "ghost" && ghostJetSrc ? (
                <div className="bren-preview-strip">
                  <div className="bren-preview-box ghost-preview-box">
                    <img src={ghostJetSrc} alt="Ghost of Kyiv Spectral MiG-29 Fighter Jet" />
                    <span>SPECTRAL MiG-29 · SONIC BOARD CLEAR</span>
                  </div>
                  {ghostTridentSrc ? (
                    <div className="bren-preview-box ghost-preview-box gold">
                      <img src={ghostTridentSrc} alt="Winged Ukrainian Trident Rare Field Pickup" />
                      <span>WINGED TRIDENT · RARE FIELD DROP</span>
                    </div>
                  ) : null}
                </div>
              ) : null}
              <p>{passive.detail}</p>
            </article>
          ))}
        </div>
        <h2 className="roster-heading">HOSTILE PARODY ROSTER</h2>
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
          CLOSE ARSENAL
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

function Manual({ hiddenUnlocked, onClose }: { hiddenUnlocked: boolean; onClose: () => void }) {
  return (
    <div className="sheet">
      <div className="sheet-card">
        <h2>FIELD MANUAL</h2>
        <div className="codex">
          <div className="manual-step">
            <strong>1. MOVE</strong>
            <p>
              WASD or arrows on a keyboard. On a phone, drag the left stick. Weapons fire on their
              own.
            </p>
          </div>
          <div className="manual-step">
            <strong>2. GOING FLANNEL</strong>
            <p>
              Space, or the red button. Pavel swaps his olive helmet for red flannel, drops a
              washing machine decoy that baits bullets and rockets, pauses combo decay, and dodges
              regular hits, drones, and slams (watch out for K-9 Recon Hounds and North Korean
              Ninjas!). Covert Weapons (suppressed CZ BREN 2 &amp; FPV Drone Swarm) keep firing
              precision pick-offs in stealth without pulling decoy aggro. Loud kills actively
              recharge your battery; exiting triggers a snappy 0.65s rearm cooldown.
            </p>
          </div>
          <div className="manual-step">
            <strong>3. THEY WANT THE LOOT</strong>
            <p>
              Every invader sprints to the machine. Hold stealth to stack Article 5 overcharge. Bait
              4+ invaders onto the decoy before detonating for a LURE JACKPOT (bonus blast damage,
              combo surge, and battery refund)!
            </p>
          </div>
          <div className="manual-step">
            <strong>4. THE AMBUSH</strong>
            <p>
              Press again. The machine explodes, grants brief exit invulnerability, boosts crit rate
              to 38%, and every weapon dumps its bonus attack. Longer stealth, bigger boom.
            </p>
          </div>
          <div className="manual-step">
            <strong>5. DOG TAGS &amp; PILSNER</strong>
            <p>
              Walk over blue-yellow tags to level up mid-combat. Every collected dog tag also
              triggers Pavel&apos;s absurdly fast Post-Mission Vanity Promotion, sky-rocketing
              completely cosmetic stats like Manly Charm, Coolness, and Instagram Followers (0%
              gameplay effect). Pilsner kegs heal 25% HP, recharge 60% battery, and trigger 5.5s of
              +65% fire rage with 35% damage resistance. Smash roadside caches for XP bursts, kegs,
              and tag-magnet surges!
            </p>
          </div>
          <div className="manual-step" data-testid="manual-campaign-step">
            <strong>6. CAMPAIGN MISSIONS &amp; UNIVERSAL BOSS COUNTERPLAY</strong>
            <p>
              Mission 1 (Decapitation Strike): Eliminate 3 distinct Oligarch Generals (01:00 Maj.
              Gen. Blyatov&apos;s Red-Tape Mortar Grid, 02:00 Lt. Gen. Kopemax&apos;s Cope-Cage
              Sidearm Fan &amp; Escorts, 03:00 Col. Gen. Washingov&apos;s Looter Sprint Charge —
              detonate Ambush for PARADE DISGRACE! or bait Washingov into your Decoy for LAUNDRY DAY
              KO!). Mission 2 (Balloon Buster): Pop 3 escalating Inflatable S-400 decoys at 00:55,
              01:55, and 02:55 — break sweeping radar lock in Flannel Stealth, ram in stealth for a
              35% puncture stagger, and sever Air-Compressor Blower hoses! Mission 3 (Zombie
              Warlord): Defeat 2-phase Big Zombie Prigozhin Clone at 03:30 — detonate Ambush during
              his hammer windup for HAMMER JAMMED! and smash Stolen Shell Crates for XP bursts!{" "}
              {hiddenUnlocked
                ? `Mission 4 (Tsar-Tank Apocalypse): Pop Body Double #7's giant inflatable morale tank at 00:40 on Red Square Parade Field! Mission 5 (Nu, Pogodi! Katyusha): Bait General Volokov's drift charge into your Decoy and escape cigarette smoke clouds! Mission 6 (Iron Kremlin): Scrap Body Double #4's Mecha-Vlad MK-Z at 04:00 — jam Bunker Wi-Fi or trip his 20m table stomp with Ambush, clear fallout pools, and smash Overdrive Relay Pylons! Mission 7 (Baba Yaga's Labyrinth): Spin out her Flying Mortar with your Decoy, shatter Living Tree Mazes, and extinguish Izbushka MK-Z chimney embers with Ambush! Mission 8 (Imperial Petrograd): Confront Kateřina II. Veliká (CARS-BOT 3000) at 03:00 — jam her Crinoline Buzzsaw with your Decoy, sabotage exposed gears, and hook the Allied Cyber-Tractor! Mission 9 (TikTok Suburb): Confront Generálplukovník Ramzan "Don" Kadyrov, Ničitel semaforů at 03:00 — dodge ricochets from destroyed traffic lights and "DON!" brain-rot waves, punish his remotely disabled Cybertruck (+65% DPS), pop 1-hit Ego Shields from 3cm pushups, lure his Prada boots over curbs/mud (-5% HP slip!), scare him into Strategic Retreat with real explosions or FPV drones, and expose him hiding at the corner Rosněfť gas station behind his Phase 3 green-screen hologram! Mission 10 (Pán Dlouhého Stolu · Final Boss): Storm the Golden Marble Hall and defeat 3-phase Vladimír at 03:00 — orbit his rotating long white table, shatter his 3 orbiting washing machines, laugh off his shifting "Červená linie" bluffs, lure Phase 2 Mecha-Medvěd into the 12s blue-and-yellow tractor during the fake "3 DNY" countdown, hunt the panicking real Vladimír among 4 Phase 3 bunker body doubles while slamming Open Windows shut with Article 5 Ambush, and claim his Golden Chest!`
                : `Mission 4 (Tsar-Tank Apocalypse · OMEGA FINALE): Brace for the Kremlin's ultimate apocalyptic weapon rolling onto Red Square Parade Field at 00:40 — survive the parade barrage and shatter the Supreme Tsar-Tank MK-9000!`}
            </p>
          </div>
          <div className="manual-step">
            <strong>7. SIX TACTICAL INVADER ROLES &amp; FORMATIONS</strong>
            <p>
              Hostiles coordinate via 6 tactical roles and formation squad rushes: Swarm &amp;
              Skirmishers (Mobiks, root-hopping Birch Saplings, and splitting Matryoshkas), Troop
              Carriers &amp; Mobile Cover (Bukhanka troop drops — pop early for a Piñata Dog-Tag
              bonus! — and Tsar-Mangal Barn Tanks whose frontal armor cracks open from Ambush
              blasts), Frontline Bruisers &amp; Shield Phalanxes (OMON Riot Shields, charging
              Cossack Bears you can bait into a Decoy Honey-Trap!, and saber-lunging Steam
              Cossacks), Ranged Disruptors &amp; Force Multipliers (TikTok ring-light volleys, MT-LB
              laser sightline bursts, and Field Generals whose command aura is silenced by Ambush!),
              Velocity Flankers &amp; Explosive Threats (oblique Storm-Scooters, Desertcross Golf
              Carts, and Geran-2 Moped Drones), and Anti-Stealth Hunters (K-9 Recon Hounds and
              shadow-dashing NK Ninjas).
            </p>
          </div>
          <div className="manual-step">
            <strong>8. FLANNEL FEAR &amp; STAMPEDE ROUT</strong>
            <p>
              Detonating an Article 5 Ambush or destroying a tank/boss unleashes a Flannel Fear
              shockwave! Outer-ring infantry, scooters, golf carts, and riot police rout in terror
              (PANIC!), drop stolen dog tags, lower Riot Shields, take +35% rout damage, and bowl
              into incoming enemy formations!
            </p>
          </div>
          <div className="manual-step">
            <strong>9. LIVING SUNFLOWERS &amp; POCKET SEEDS</strong>
            <p>
              Stand inside golden sunflower patches for Flannel Camouflage (-30% stealth battery
              drain, +35% loud recharge, +25% Article 5 charge rate). Article 5 Ambush kills, heavy
              vehicle takedowns, and every 4th loud kill sprout fresh sunflowers across the steppe!
            </p>
          </div>
          <div className="manual-step">
            <strong>10. UKRAINIAN RALLY FLAGS &amp; STRONGHOLDS</strong>
            <p>
              All 5 sector flagpoles start flying the Russian tricolor. Hold the perimeter (or
              detonate Article 5 Ambush for a +55% surge) to replace each Russian flag with the
              Ukrainian blue-and-gold banner, bloom sunflowers, drop a Pilsner keg, trigger Flannel
              Fear, and gain +5% global damage. Fighting inside any liberated Rally Aura grants +25%
              fire rate and +15% damage!
            </p>
          </div>
          <div className="manual-step">
            <strong>11. GHOST OF KYIV &amp; WINGED TRIDENTS</strong>
            <p>
              Draft the Ghost of Kyiv passive for periodic supersonic MiG-29 sorties (faster with
              Article 5 Ambushes) plus a Last Stand emergency scramble below 25% HP or against
              massive swarms—or grab rare glowing Winged Trident drops from supply caches and downed
              armor. Each pass erases hostile fire, vaporizes standard foes, chunks bosses, vacuums
              dog tags, leaves burning blue-gold contrails, and fuels an 8s Kyiv Morale speed &amp;
              fire-rate surge!
            </p>
          </div>
        </div>
        <button className="back" onClick={onClose}>
          CLOSE MANUAL
        </button>
      </div>
    </div>
  );
}

function SettingsSheet({
  save,
  onMute,
  onShake,
  onClose,
}: {
  save: SaveData;
  onMute: () => void;
  onShake: () => void;
  onClose: () => void;
}) {
  return (
    <div className="sheet">
      <div className="sheet-card">
        <h2>SETTINGS</h2>
        <div className="row-actions">
          <button onClick={onMute}>{save.muted ? "UNMUTE" : "MUTE"}</button>
          <button className="ghost" onClick={onShake}>
            {save.shake ? "SHAKE ON" : "SHAKE OFF"}
          </button>
        </div>
        <p className="note settings-note">
          Desktop: WASD/Arrows move, Space triggers flannel ambush, P or Esc pauses, and M toggles
          audio. Phone: landscape only, left stick plus the flannel button.
        </p>
        <button className="back" onClick={onClose}>
          CLOSE (ESC)
        </button>
      </div>
    </div>
  );
}

function PlayChrome({
  stats,
  save,
  offers,
  over,
  vanityResult,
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
}: {
  stats: Stats | null;
  save: SaveData;
  offers: UpgradeOffer[] | null;
  over: RunResult | null;
  vanityResult: PostMissionVanityResult | null;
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
}) {
  const [redButtonClicks, setRedButtonClicks] = useState(0);
  useEffect(() => {
    setRedButtonClicks(0);
  }, [over?.missionId, over?.victory, over?.time]);

  const redButtonGagLines = [
    "CVAK! ...NIC SE NESTALO. (SLOT NA BATERKY: 0/2 AA)",
    "CVAK! STÁLE NIC. BATERKY (2x AA) NEJSOU SOUČÁSTÍ BALENÍ.",
    "CVAK! +50 % ZASTRAŠOVÁNÍ AKTIVOVÁNO (POUZE PSYCHOLOGICKY).",
    "CVAK! KREML HLÁSÍ: TLAČÍTKO PRACUJE PODLE HARMONOGRAMU!",
    "CVAK! CHYBA 404: ODSTRAŠUJÍCÍ EFEKT NENALEZEN.",
  ] as const;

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
                <img src={portrait} alt="General Pavel portrait" referrerPolicy="no-referrer" />
              </div>
              <div className="who-meta">
                <strong>FLANNEL STORM</strong>
                <em>
                  {stats?.stealth
                    ? "FLANNEL STEALTH"
                    : ambushHot
                      ? "AMBUSH OVERDRIVE"
                      : "GENERAL PAVEL"}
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
                <b>LV {stats?.level ?? 1}</b>
              </div>
              {stats &&
              (getMissionDef(stats.missionId).objectiveKind === "catherine" ||
                (stats.resistanceShield ?? 0) > 0 ||
                (stats.sunflowerSeeds ?? 0) > 0) ? (
                <div className="bar-line shield-bar-line" data-testid="resistance-shield-hud">
                  <span>ŠTÍT</span>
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
                {stats?.endless ? "ENDLESS" : `M${stats?.missionId ?? 1}`} ·{" "}
                <i className="hud-lbl-full">WAVE </i>
                <i className="hud-lbl-short">W</i>
                {stats?.wave ?? 1} · {formatTime(stats?.time ?? 0)}
              </span>
              <b data-testid="mission-progress">
                {stats?.endless
                  ? "PATROL SURVIVAL"
                  : `${stats?.missionObjectiveLabel ?? "GENERALS"} ${stats?.missionProgress ?? 0}/${stats?.missionTarget ?? 3}`}
              </b>
              <span className={stats?.activeBoss ? "boss-cue" : "mission-cue"}>
                {stats?.activeBoss ? (
                  <>
                    <AlertTriangle className="hud-inline-svg" />{" "}
                    {stats.activeBoss.kind === "general"
                      ? "GEN ACTIVE!"
                      : stats.activeBoss.kind === "mech"
                        ? "MECH BOSS!"
                        : stats.activeBoss.kind === "volokov"
                          ? "★ КАТЮША!"
                          : stats.activeBoss.kind === "babayaga"
                            ? stats.activeBoss.babaStage === "hut_mech"
                              ? "★ IZBUSHKA!"
                              : "★ BABA YAGA!"
                            : stats.activeBoss.kind === "catherine"
                              ? "★ CARS-BOT!"
                              : stats.activeBoss.kind === "kadyrov"
                                ? "★ KADYROV!"
                                : stats.activeBoss.kind === "balloon_tank"
                                  ? stats.activeBoss.balloonTankSurrendering
                                    ? "★ SURRENDER!"
                                    : "★ TSAR-TANK!"
                                  : stats.activeBoss.kind === "vladimir"
                                    ? "★ VLADIMÍR!"
                                    : "BOSS!"}
                  </>
                ) : stats?.nextBoss !== null && stats?.nextBoss !== undefined ? (
                  <>
                    <i className="hud-lbl-full">
                      {stats.nextBossLabel ?? (stats.endless ? "NEXT BOSS" : "NEXT TARGET")}{" "}
                    </i>
                    <i className="hud-lbl-short">NEXT </i>
                    {formatTime(stats.nextBoss)}
                  </>
                ) : (
                  (stats?.nextBossLabel ?? "FINAL TARGET")
                )}
              </span>
            </div>
            <div
              className={`hud-card meter rally-card ${stats?.inRallyAura ? "rally-aura-active" : ""}`}
              data-testid="rally-flags-card"
            >
              <span>
                <i className="hud-lbl-full">FLAGS </i>
                <i className="hud-lbl-short">FLG </i>
                {stats?.liberatedFlags ?? 0}/{stats?.totalFlags ?? 5}
              </span>
              <b>
                {stats?.inRallyAura
                  ? "RALLY"
                  : `+${Math.max(0, (stats?.liberatedFlags ?? 0) * 5)}% DMG`}
              </b>
              {stats?.inRallyAura ? (
                <span className="rally-buff-sub">+25% ROF / +15% DMG</span>
              ) : null}
            </div>
            <div className="hud-card meter kills-card">
              <span>KILLS</span>
              <b>{stats?.kills ?? 0}</b>
            </div>
            <div className="hud-card meter battery-card">
              <span>
                <i className="hud-lbl-full">STEALTH BATTERY</i>
                <i className="hud-lbl-short">BATTERY</i>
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
                <i className="hud-lbl-full">ARTICLE 5</i>
                <i className="hud-lbl-short">ART. 5</i>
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
              aria-label={save.muted ? "Unmute (M)" : "Mute (M)"}
              title={save.muted ? "Unmute audio (M)" : "Mute audio (M)"}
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
              aria-label={paused ? "Resume (P / Esc)" : "Pause (P / Esc)"}
              title={paused ? "Resume mission (P / Esc)" : "Pause mission (P / Esc)"}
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
              <span className="three-day-kicker">★ SPECIÁLNÍ OPERACE ★</span>
              <strong>{stats.activeBoss.vladimirThreeDayLabel ?? "ZBÝVÁ: 3 DNY"}</strong>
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
                    ? "NUCLEAR"
                    : stats.combo >= 50
                      ? "HOLY FLANNEL"
                      : stats.combo >= 25
                        ? "UNSTOPPABLE"
                        : stats.combo >= 10
                          ? "RAMPAGE"
                          : "STREAK"}
                </span>
                <b>{stats.combo} KILLS</b>
              </div>
            ) : null}

            {(stats.panickedCount ?? 0) > 0 ? (
              <div className="hud-card fear-badge" data-testid="fear-badge">
                <span>FEAR</span>
                <b>{stats.panickedCount} ROUTED</b>
              </div>
            ) : null}

            {(stats.brainRotT ?? 0) > 0 ? (
              <div className="hud-card brainrot-badge" data-testid="brainrot-badge">
                <span>DON! OBRÁCENÉ OVL.</span>
                <b>{(stats.brainRotT ?? 0).toFixed(1)}s</b>
              </div>
            ) : null}

            {(stats.smokeBlind ?? 0) > 0 ? (
              <div className="hud-card smoke-badge" data-testid="smoke-badge">
                <span>
                  {stats.activeBoss?.kind === "kadyrov"
                    ? "TIKTOK SELFIE BLESK"
                    : "НУ, ПОГОДИ! SMOKE"}
                </span>
                <b>{Math.round((stats.smokeBlind ?? 0) * 100)}% · A5 CLEARS</b>
              </div>
            ) : null}

            {(stats.activeMazeTrees ?? 0) > 0 ? (
              <div className="hud-card maze-badge" data-testid="maze-badge">
                <span>MAZE</span>
                <b>{stats.activeMazeTrees} TREES · A5</b>
              </div>
            ) : null}

            {stats.cyberTractorActive ? (
              <div className="hud-card tractor-badge" data-testid="tractor-badge">
                <span>KYBER-TRAKTOR</span>
                <b>-60% BOSS SPD</b>
              </div>
            ) : null}

            {stats.inSunflower ? (
              <div className="hud-card sunflower-badge" data-testid="sunflower-badge">
                <span>SUNFLOWER</span>
                <b>-30% DRAIN / +25% A5</b>
              </div>
            ) : null}

            {stats.capturingFlagName ? (
              <div className="hud-card meter rally-cap-card" data-testid="rally-capture-badge">
                <span>FLAG</span>
                <div className="track mini-track">
                  <i className="fill-rally" style={{ width: `${stats.capturingFlagPct ?? 0}%` }} />
                </div>
                <b>{stats.capturingFlagPct ?? 0}%</b>
              </div>
            ) : null}

            {stats.beerRage > 0 ? (
              <div className="hud-card meter rage-card">
                <span className="hud-icon-label">
                  <Beer className="hud-inline-svg" /> RAGE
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
                <span>GHOST OF KYIV</span>
                <b>
                  {stats.ghostPhase && stats.ghostPhase !== "idle"
                    ? "INBOUND!"
                    : `SORTIE ${Math.ceil(stats.ghostCooldown ?? 0)}s${stats.ghostEmergencyReady ? " · READY" : ""}`}
                </b>
              </div>
            ) : null}

            {(stats.ghostMoraleT ?? 0) > 0 ? (
              <div className="hud-card meter ghost-morale-card" data-testid="ghost-morale-badge">
                <span>KYIV MORALE</span>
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
                * IMPERIÁLNÍ ROCOCO AUTOMATON · CARS-BOT 3000 *
              </div>
            ) : stats.activeBoss.kind === "kadyrov" ? (
              <div className="kadyrov-ornate-crest" aria-hidden="true">
                ★ NIČITEL SEMAFORŮ · RING-LIGHT LIVE STREAM (DON!) ★
              </div>
            ) : stats.activeBoss.kind === "balloon_tank" ? (
              <div className="balloon-tank-ornate-crest" aria-hidden="true">
                {stats.activeBoss.balloonTankCrest ??
                  "*** OMEGA SUPER-WEAPON · 999,999 HP (CLAIMED) ***"}
              </div>
            ) : stats.activeBoss.kind === "vladimir" ? (
              <div className="vladimir-ornate-crest" aria-hidden="true">
                ★ ZLATÝ MRAMOROVÝ SÁL · FINÁLNÍ BOSS KAMPANĚ ★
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
                    ? ` (+${stats.activeBoss.extraCount} MORE)`
                    : ""}
                </span>
              </span>
              <b>
                {stats.activeBoss.kind === "balloon_tank" &&
                stats.activeBoss.balloonTankStage === "inflated"
                  ? "999,999* HP"
                  : `${stats.activeBoss.hp.toLocaleString()} / ${stats.activeBoss.maxHp.toLocaleString()} HP`}
              </b>
            </div>
            <div className="boss-track">
              <div
                className="boss-fill"
                style={{
                  width: `${Math.max(0, Math.min(100, (stats.activeBoss.hp / Math.max(1, stats.activeBoss.maxHp)) * 100))}%`,
                  background: stats.activeBoss.staggered
                    ? "linear-gradient(90deg, #00f5d4, #38bdf8)"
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
              ) : stats.activeBoss.kind === "vladimir" ? (
                <>
                  <i className="boss-phase-tick" style={{ left: "30%" }} />
                  <i className="boss-phase-tick" style={{ left: "60%" }} />
                </>
              ) : null}
            </div>
            {stats.activeBoss.kind === "vladimir" ? (
              <div className="catherine-phase-row" data-testid="vladimir-phase-row">
                <span className="catherine-phase-label">
                  {stats.activeBoss.vladimirPhaseLabel ?? "FÁZE I · NEKONEČNÝ STŮL A ČERVENÉ LINIE"}
                </span>
                <span className="catherine-status-tags">
                  {stats.activeBoss.vladimirEscaping ? (
                    <em className="tag-surrender">★ TAKTICKÝ PŘESUN!</em>
                  ) : stats.activeBoss.vladimirPhase === 1 ? (
                    <em className="tag-gears">
                      PRAČKY ŠTÍT: {stats.activeBoss.vladimirWashersActive ?? 0}/3
                    </em>
                  ) : stats.activeBoss.vladimirPhase === 2 ? (
                    <>
                      <em className="tag-three-day" data-testid="vladimir-three-day">
                        {stats.activeBoss.vladimirThreeDayLabel ?? "ZBÝVÁ: 3 DNY"}
                      </em>
                      {stats.activeBoss.vladimirTractorIncoming ? (
                        <em className="tag-tractor">★ TRAKTOR NA CESTĚ!</em>
                      ) : null}
                    </>
                  ) : (
                    <>
                      <em className="tag-holo">
                        DVOJNÍCI: {stats.activeBoss.vladimirClonesAlive ?? 0}
                      </em>
                      {(stats.vladimirOpenWindows ?? 0) > 0 ? (
                        <em className="tag-stun">OTEVŘENÁ OKNA: {stats.vladimirOpenWindows}</em>
                      ) : null}
                    </>
                  )}
                  {stats.activeBoss.staggered && !stats.activeBoss.vladimirEscaping ? (
                    <em className="tag-stun">OMRÁČEN! +55% DMG</em>
                  ) : null}
                </span>
              </div>
            ) : stats.activeBoss.kind === "catherine" ? (
              <div className="catherine-phase-row" data-testid="catherine-phase-row">
                <span className="catherine-phase-label">
                  {stats.activeBoss.catherinePhaseLabel ?? "FÁZE I · DEFENZIVNÍ IMPERIÁLNÍ VAL"}
                </span>
                <span className="catherine-status-tags">
                  {stats.activeBoss.staggered ? (
                    <em className="tag-stun">★ OMRÁČENA (STUN!)</em>
                  ) : stats.activeBoss.catherineGearsExposed ? (
                    <em className="tag-gears">★ OZUBENÍ ODHALENO — CRIT!</em>
                  ) : null}
                  {stats.activeBoss.catherineTractorSlowed ? (
                    <em className="tag-tractor">KYBER-TRAKTOR -60%</em>
                  ) : null}
                </span>
              </div>
            ) : stats.activeBoss.kind === "kadyrov" ? (
              <div className="catherine-phase-row" data-testid="kadyrov-phase-row">
                <span className="catherine-phase-label">
                  {stats.activeBoss.kadyrovPhaseLabel ??
                    "FÁZE I · TIKTOKOVÁ OFENZÍVA (NIČITEL SEMAFORŮ)"}
                </span>
                <span className="catherine-status-tags">
                  {(stats.activeBoss.kadyrovEgoShield ?? 0) > 0 ? (
                    <em className="tag-ego">
                      EGO ŠTÍT ×{stats.activeBoss.kadyrovEgoShield} (1 HIT!)
                    </em>
                  ) : null}
                  {(stats.activeBoss.kadyrovBonusMedals ?? 0) > 0 ? (
                    <em className="tag-tractor">
                      +{stats.activeBoss.kadyrovBonusMedals} ŘÁDŮ (+
                      {(stats.activeBoss.kadyrovBonusMedals ?? 0) * 10}% HITBOX)
                    </em>
                  ) : null}
                  {stats.activeBoss.kadyrovCybertruckTrapped ? (
                    <em className="tag-stun">DEAKTIVOVÁNO VÝROBCEM (+65% DPS)</em>
                  ) : stats.activeBoss.kadyrovPradaSlip ? (
                    <em className="tag-stun">PRADA UKLOUZNUTÍ (-5% HP)</em>
                  ) : stats.activeBoss.kadyrovStrategicRetreat ? (
                    <em className="tag-gears">STRATEGICKÝ ÚSTUP!</em>
                  ) : stats.activeBoss.kadyrovHologramActive ? (
                    <em className="tag-holo">ZELENÉ PLÁTNO · NAJDI ROSNĚFŤ!</em>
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
                    <em className="tag-surrender">★ WHITE FLAG SURRENDER!</em>
                  ) : (stats.activeBoss.balloonTankHitsTaken ?? 0) > 0 ? (
                    <em className="tag-stun">
                      DEFLATING! ({stats.activeBoss.balloonTankHitsTaken} HITS)
                    </em>
                  ) : (
                    <em className="tag-gears">OMEGA THREAT (?)</em>
                  )}
                </span>
              </div>
            ) : null}
          </div>
        ) : null}

        <LoadoutDock stats={stats} />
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
            ? "ARTICLE 5!"
            : (stats?.stealthCd ?? 0) > 0
              ? `REARM ${stats!.stealthCd.toFixed(1)}s`
              : "FLANNEL"}
        </span>
        <kbd className="flannel-key">SPACE</kbd>
      </button>

      {offers ? (
        <div className="modal">
          <h2>LEVEL UP - SELECT TACTICAL ARSENAL</h2>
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
                          <Zap className="hud-inline-svg" /> OVERCLOCKED
                        </>
                      ) : offer.rarity === "elite" ? (
                        <>
                          <Star className="hud-inline-svg" /> ELITE
                        </>
                      ) : (
                        <>
                          <Shield className="hud-inline-svg" /> TACTICAL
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
                          COVERT
                        </span>
                      ) : null}
                    </b>
                  </div>
                  <p>
                    {offer.blurb} - {offer.detail}
                    {offer.stealth ? ` [Stealth: ${offer.stealth}]` : ""}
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
              disabled={(stats?.rerolls ?? 0) <= 0}
              onClick={() => bus.emit("reroll-upgrade", null)}
            >
              <Dices className="hud-inline-svg" /> TACTICAL REROLL ({stats?.rerolls ?? 0} REMAINING)
            </button>
          </div>
        </div>
      ) : null}

      {paused && !over && !offers ? (
        <div className="overlay-center">
          <div className="over-card">
            <h2>HOLDING FIRE</h2>
            <p className="note">
              The front waits. WASD moves, Space triggers flannel ambush, P/Esc resumes, and M
              mutes.
            </p>
            <div className="row-actions">
              <button onClick={onResume}>RESUME (P)</button>
              <button className="ghost" onClick={onMenu}>
                ABORT TO BRIEFING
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
          onDone={onCloseCeremony}
        />
      ) : null}

      {over && (!ceremonyOpen || !vanityResult)
        ? (() => {
            const overMission = getMissionDef(over.missionId);
            if (fakeEndingPhase === "fake_victory") {
              return (
                <div className="overlay-center">
                  <div className="over-card fake-victory" data-testid="fake-finale-card">
                    <div className="rank-badge fake-victory-badge">
                      <Trophy className="hud-inline-svg" /> 4/4 ACT COMPLETE · SUPREME VICTORY!
                    </div>
                    <h2>FINAL CAMPAIGN CLEARED!</h2>
                    <p className="note">
                      The Kremlin&apos;s hyped &quot;200-ton Armata Tsar-Tank&quot; crumpled like an
                      AliExpress pool toy! Clearly the entire war is over and General Pavel can
                      finally retire in flannel glory... right?
                    </p>
                    <div className="over-grid">
                      <div className="stat">
                        <span>M4 · TSAR-TANK MK-9000</span>
                        <b>1 / 1 DEFLATED</b>
                      </div>
                      <div className="stat">
                        <span>CAMPAIGN PROGRESS</span>
                        <b>4 / 4 CLEARED</b>
                      </div>
                      <div className="stat">
                        <span>TIME</span>
                        <b>{formatTime(over.time)}</b>
                      </div>
                      <div className="stat">
                        <span>DOG TAGS / VANITY</span>
                        <b>
                          {over.dogTags ?? 0} TAGS · LV.{save.vanity?.vanityLevel ?? 1}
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
                        CLAIM FINAL VICTORY
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            if (fakeEndingPhase === "twist_revealed") {
              const actTwoMissions = MISSIONS.slice(ACT_ONE_MISSION_COUNT);
              return (
                <div className="overlay-center">
                  <div className="over-card plot-twist" data-testid="plot-twist-card">
                    <div className="rank-badge plot-twist-badge">
                      <Radio className="hud-inline-svg" /> INTERCEPTED BUNKER TRANSMISSION · PLOT
                      TWIST!
                    </div>
                    <h2>
                      THAT WAS A $19 POOL FLOAT! <span className="twist-nowrap">MISSIONS 5–10</span>{" "}
                      UNLOCKED!
                    </h2>
                    <p className="note">
                      Putin Body Double #7 waved a white flag from a PVC balloon while 6 real
                      Kremlin bosses launched behind him! Your campaign map just expanded from 4 to
                      10 liberation sectors ({save.completedMissions.length}/10 CLEARED).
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
                        NEXT MISSION (M5)
                      </button>
                      {over.victory && onEndless ? (
                        <button type="button" className="btn-endless" onClick={onEndless}>
                          CONTINUE PATROL (ENDLESS)
                        </button>
                      ) : null}
                      <button type="button" onClick={onAgain}>
                        DEPLOY AGAIN
                      </button>
                      <button
                        type="button"
                        className="ghost"
                        data-testid="twist-briefing-btn"
                        onClick={onMenu}
                      >
                        BRIEFING
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            const visibleCount = getVisibleMissions(save.completedMissions).length;
            const hasNextMission = Boolean(over.victory && overMission.id < visibleCount);
            const nextMissionId = Math.min(visibleCount, overMission.id + 1) as MissionId;
            return (
              <div className="overlay-center">
                <div className="over-card">
                  <div className="rank-badge">
                    <Award className="hud-inline-svg" />{" "}
                    {over.rankTitle || (over.victory ? "HERO OF UKRAINE" : "FRONT-LINE WARRIOR")}
                  </div>
                  <h2>{over.victory ? overMission.victoryTitle : "PAVEL IS DOWN"}</h2>
                  <p className="note">
                    {over.victory
                      ? overMission.victoryNote
                      : over.endlessContinuation
                        ? `Mission ${overMission.id} cleared — General Pavel finally fell in Endless Patrol.`
                        : "The washing machine outlasted the general. Barely."}
                  </p>
                  {over.victory && over.goldenChestItem ? (
                    <div className="golden-chest-trophy" data-testid="golden-chest-trophy">
                      <span className="chest-trophy-kicker">★ ZLATÁ TRUHLA OTEVŘENA ★</span>
                      <strong>{over.goldenChestItem.name}</strong>
                      <em>{over.goldenChestItem.effect}</em>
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
                          [ STISKNOUT ČERVENÉ TLAČÍTKO ]
                        </button>
                        <span className="red-button-battery">[BATERKY: 0/2 AA]</span>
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
                          ? `M${overMission.id} CLEARED · ENDLESS`
                          : `M${overMission.id} · ${over.missionObjectiveLabel ?? overMission.objectiveLabel}`}
                      </span>
                      <b>
                        {over.missionProgress ?? 0} /{" "}
                        {over.missionTarget ?? overMission.targetCount}
                      </b>
                    </div>
                    <div className="stat">
                      <span>TIME</span>
                      <b>{formatTime(over.time)}</b>
                    </div>
                    <div className="stat">
                      <span>KILLS</span>
                      <b>{over.kills}</b>
                    </div>
                    <div className="stat">
                      <span>MAX COMBO</span>
                      <b>{over.maxCombo || 0} STREAK</b>
                    </div>
                    <div className="stat">
                      <span>COMBAT LV. / WAVE</span>
                      <b>
                        LV.{over.level} · W{over.wave}
                      </b>
                    </div>
                    <div className="stat" data-testid="debrief-vanity-stat">
                      <span>DOG TAGS / VANITY</span>
                      <b>
                        {over.dogTags ?? 0} TAGS · LV.{save.vanity?.vanityLevel ?? 1}
                        {vanityResult && vanityResult.levelsGained > 0
                          ? ` (+${vanityResult.levelsGained})`
                          : ""}
                      </b>
                    </div>
                  </div>
                  {save.vanity ? (
                    <div className="debrief-vanity-line" data-testid="debrief-vanity-line">
                      CHARM {formatCompactVanityNumber(save.vanity.fakeStats.manlyCharm)} · COOLNESS{" "}
                      {formatCompactVanityNumber(save.vanity.fakeStats.coolness)}°C · IG{" "}
                      {formatCompactVanityNumber(save.vanity.fakeStats.instagramFollowers)} · 0%
                      COMBAT EFFECT
                    </div>
                  ) : null}
                  <div className="row-actions">
                    {hasNextMission ? (
                      <button data-start="true" onClick={() => onNextMission(nextMissionId)}>
                        NEXT MISSION (M{nextMissionId})
                      </button>
                    ) : null}
                    {over.victory && onEndless ? (
                      <button className="btn-endless" onClick={onEndless}>
                        CONTINUE PATROL (ENDLESS)
                      </button>
                    ) : null}
                    <button data-start={hasNextMission ? undefined : "true"} onClick={onAgain}>
                      DEPLOY AGAIN
                    </button>
                    {vanityResult?.shouldShowCeremony ? (
                      <button
                        type="button"
                        className="ghost"
                        data-testid="replay-ceremony-btn"
                        onClick={onReplayCeremony}
                      >
                        REPLAY PROMOTION
                      </button>
                    ) : null}
                    <button className="ghost" onClick={onMenu}>
                      BRIEFING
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

const WEAPON_SHORT: Record<WeaponId, string> = {
  bren: "BREN 2",
  artillery: "155MM",
  drone: "FPV",
  moto: "BMW GS",
  mlrs: "RM-70",
};

const PASSIVE_SHORT: Record<PassiveId, string> = {
  lumberjack: "HP+",
  pilsner: "BAT+",
  nafo: "SHIBA",
  ghost: "GHOST",
};

function LoadoutDock({ stats }: { stats: Stats | null }) {
  const weaponRanks = stats?.weaponRanks ?? { bren: 1 };
  const passiveRanks = stats?.passiveRanks ?? { lumberjack: 0, pilsner: 0, nafo: 0, ghost: 0 };
  const ownedWeapons = (Object.keys(WEAPON_SHORT) as WeaponId[]).filter(
    (id) => (weaponRanks[id] ?? 0) > 0,
  );
  const ownedPassives = (Object.keys(PASSIVE_SHORT) as PassiveId[]).filter(
    (id) => (passiveRanks[id] ?? 0) > 0,
  );

  return (
    <div className="loadout-dock" aria-label="Active arsenal loadout">
      {ownedWeapons.map((id) => {
        const rank = weaponRanks[id] ?? 1;
        const isMax = rank >= 5;
        return (
          <div key={id} className={`loadout-slot ${isMax ? "maxed" : ""}`}>
            <span className="loadout-name">{WEAPON_SHORT[id]}</span>
            <span className="loadout-rank">{isMax ? "MK.V" : `LV.${rank}`}</span>
          </div>
        );
      })}
      {ownedPassives.map((id) => {
        const rank = passiveRanks[id] ?? 0;
        const isMax = rank >= 3;
        return (
          <div key={id} className={`loadout-slot passive ${isMax ? "maxed" : ""}`}>
            <span className="loadout-name">{PASSIVE_SHORT[id]}</span>
            <span className="loadout-rank">{isMax ? "MAX" : `T${rank}`}</span>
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
