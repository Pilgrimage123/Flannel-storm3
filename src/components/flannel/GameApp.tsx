import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  Beer,
  BookOpen,
  Check,
  ChevronDown,
  Crosshair,
  Dices,
  Flame,
  Maximize,
  Pause,
  Play,
  Settings,
  Shield,
  Star,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { PASSIVES, WEAPONS } from "@/game/catalog";
import { bus } from "@/game/eventBus";
import { buildEnemyPreviewDataUrl } from "@/game/graphics/EnemySpriteBuilder";
import { buildBrenArsenalPreviewDataUrl } from "@/game/graphics/HeroSpriteBuilder";
import { ENEMY_VISUAL_SPECS, type EnemyVisualSpec } from "@/game/graphics/parodyPalettes";
import {
  getCompletedMissionCount,
  getMissionDef,
  isCampaignComplete,
  MISSIONS,
  resolveDefaultSelectedMission,
  type MissionId,
} from "@/game/missions";
import { HARDCORE_BASE_BATTERY, HARDCORE_BASE_HP, PILSNER_RAGE_SEC } from "@/game/rules";
import { formatTime, loadSave, patchSettings, recordRun } from "@/game/save";
import { synth } from "@/game/audio";
import { HeroPanorama } from "./HeroPanorama";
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
  version: 2,
  bestTime: 0,
  totalKills: 0,
  bestLevel: 0,
  bestWave: 0,
  bestCombo: 0,
  runs: 0,
  muted: false,
  shake: true,
  unlockedMission: MISSIONS.length,
  completedMissions: [],
});

type Panel = "none" | "arsenal" | "manual" | "settings";

export function GameApp() {
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<"menu" | "play">("menu");
  const [panel, setPanel] = useState<Panel>("none");
  const [save, setSave] = useState<SaveData>(blankSave);
  const [selectedMissionId, setSelectedMissionId] = useState<MissionId>(1);
  const [stats, setStats] = useState<Stats | null>(null);
  const [offers, setOffers] = useState<UpgradeOffer[] | null>(null);
  const [over, setOver] = useState<RunResult | null>(null);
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
    (missionOverride?: MissionId) => {
      const requested = missionOverride ?? selectedMissionId;
      const chosen = getMissionDef(requested).id;
      setSelectedMissionId(chosen);
      synth.ensure();
      setOver(null);
      setOffers(null);
      setPaused(false);
      setPanel("none");
      setQuitJoke(false);
      setMenuOpen(false);
      setMode("play");
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      bus.emit("deploy", chosen);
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
        stored.unlockedMission ?? MISSIONS.length,
        stored.completedMissions ?? [],
      ),
    );
    synth.muted = stored.muted;
    const offReady = bus.on("engine-ready", () => setReady(true));
    const offStats = bus.on("stats-update", (next) => setStats(next));
    const offLevel = bus.on("trigger-level-up", (next) => setOffers(next));
    const offClear = bus.on("level-clear", () => setOffers(null));
    const offOver = bus.on("game-over", (result) => {
      setOver(result);
      setOffers(null);
      setPaused(false);
      setBanner(null);
      const updated = recordRun(result);
      setSave(updated);
      if (result.victory) {
        const nextMission = Math.min(MISSIONS.length, (result.missionId ?? 1) + 1) as MissionId;
        if (nextMission <= (updated.unlockedMission ?? MISSIONS.length)) {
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
    if (!ready || autoStartedRef.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("autostart") === "1") {
      autoStartedRef.current = true;
      const mParam = Number(params.get("mission"));
      const override =
        Number.isInteger(mParam) && mParam >= 1 && mParam <= MISSIONS.length
          ? (mParam as MissionId)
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
  }, [mode, over, paused]);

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
    panel,
    quitJoke,
    menuOpen,
    ready,
    offers,
    over,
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
          onSelectMission={setSelectedMissionId}
          onToggleMenu={() => setMenuOpen((prev) => !prev)}
          onToggleStats={() => setStatsOpen((prev) => !prev)}
          onDeploy={() => deploy()}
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
          onAgain={() => deploy(over?.missionId ?? selectedMissionId)}
          onNextMission={(nextId) => deploy(nextId)}
          onEndless={handleEndless}
          onMenu={returnToMenu}
        />
      )}
      {toast ? <div className="toast">{toast}</div> : null}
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
  onSelectMission,
  onToggleMenu,
  onToggleStats,
  onDeploy,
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
  onSelectMission: (id: MissionId) => void;
  onToggleMenu: () => void;
  onToggleStats: () => void;
  onDeploy: () => void;
  onPanel: (panel: Panel) => void;
  onQuitJoke: (open: boolean) => void;
  onMute: () => void;
  onSlava: () => void;
  onFull: () => void;
  onShake: () => void;
}) {
  const completedSet = new Set(save.completedMissions ?? []);
  const completedCount = getCompletedMissionCount(save.completedMissions);
  const campaignDone = isCampaignComplete(save.completedMissions);
  const activeMission = getMissionDef(selectedMissionId);

  return (
    <div className="menu">
      <HeroPanorama
        src={pavelHeroBanner}
        alt="General Pavel firing CZ BREN 2 behind a washing machine on the front line"
      />

      <div className="menu-dock">
        <div className="mission-box" aria-label="Campaign missions">
          <div className="mission-box-head">
            <span>{campaignDone ? "CAMPAIGN CLEARED" : "CAMPAIGN"}</span>
            <em className={campaignDone ? "campaign-done" : undefined}>
              {completedCount}/{MISSIONS.length} CLEARED
            </em>
          </div>
          <div className="mission-tabs" role="group" aria-label="Select mission">
            {MISSIONS.map((m) => {
              const selected = activeMission.id === m.id;
              const done = completedSet.has(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`mission-tab ${selected ? "selected" : ""} ${done ? "done" : ""}`}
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

      {panel === "arsenal" ? <Arsenal onClose={() => onPanel("none")} /> : null}
      {panel === "manual" ? <Manual onClose={() => onPanel("none")} /> : null}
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

function Arsenal({ onClose }: { onClose: () => void }) {
  const invaderSpecs = Object.values(ENEMY_VISUAL_SPECS);
  const brenLoudSrc = buildBrenArsenalPreviewDataUrl(true);
  const brenStealthSrc = buildBrenArsenalPreviewDataUrl(false);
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
            <article key={passive.id}>
              <h3>{passive.name}</h3>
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

function Manual({ onClose }: { onClose: () => void }) {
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
              Walk over blue-yellow tags to level up. Pilsner kegs heal 25% HP, recharge 60%
              battery, and trigger 5.5s of +65% fire rage with 35% damage resistance. Smash roadside
              caches for XP bursts, kegs, and tag-magnet surges!
            </p>
          </div>
          <div className="manual-step">
            <strong>6. CAMPAIGN MISSIONS &amp; HIGH-VALUE TARGETS</strong>
            <p>
              Mission 1 (Decapitation Strike): Defeat 3 Enemy Generals spawning one after another
              every 70 seconds (01:10, 02:20, 03:30). Mission 2 (Zombie Warlord): Survive 5 minutes
              and defeat Big Zombie Prigozhin Clone when he arrives at 05:00! Mission 3 (Balloon
              Buster): Puncture 3 Inflatable S-400 batteries (ram in flannel for 35% burst damage!).
              Mission 4 (Iron Kremlin): Weather the 01:25 vanguard and destroy Putin&apos;s colossal
              Mecha-Vlad MK-Z battle mech at 03:00 — evade yellow radioactive mini-nuke drop zones
              and green fallout clouds, clear 20m Kremlin table stomps, and dodge SARMAT rocket
              salvos! Mission 5 (Nu, Pogodi! Katyusha): Face cartoon wolf General Volokov (&quot;Ну,
              погоди!&quot;) riding his 6x6 ★ КАТЮША rocket launcher at 03:00 — dodge massive
              Katyusha rocket barrages and escape his damaging, screen-blinding cigarette smoke
              clouds!
            </p>
          </div>
          <div className="manual-step">
            <strong>7. CONTEMPORARY INVADER PARODY &amp; ENEMY GENERALS</strong>
            <p>
              Mobiks in three-stripe tracksuits &amp; Telnyashkas, screaming Cossack Bear Cavalry
              Riders mounted on Red-Star Ushanka grizzly bears, Storm-Scooters with taped RPGs,
              UAZ-452 Bukhanka vans armored with birch logs &amp; stolen carpets, MT-LB
              Franken-tanks with 1950s 2M-3 naval ship turrets, Desertcross golf carts, and
              Tsar-Mangal barn tanks. Watch for tough, pot-bellied Major-Generals in peaked
              caps—they endure 3x heavy punishment, ignore washing-machine loot, rally fleeing
              panicked troops back into formation, and command nearby soldiers to charge faster!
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
  paused,
  banner,
  onMute,
  onPause,
  onResume,
  onChoose,
  onAgain,
  onNextMission,
  onEndless,
  onMenu,
}: {
  stats: Stats | null;
  save: SaveData;
  offers: UpgradeOffer[] | null;
  over: RunResult | null;
  paused: boolean;
  banner: { text: string; color: string; id: number } | null;
  onMute: () => void;
  onPause: () => void;
  onResume: () => void;
  onChoose: (id: UpgradeId) => void;
  onAgain: () => void;
  onNextMission: (nextId: MissionId) => void;
  onEndless?: () => void;
  onMenu: () => void;
}) {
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
          <div className="smoke-cough-banner">
            НУ, ПОГОДИ! · VOLOKOV CIGARETTE SMOKE ({Math.round((stats.smokeBlind ?? 0) * 100)}% HAZE
            · AMBUSH CLEARS)
          </div>
        </div>
      ) : null}

      <div className="hud-stack">
        <header className="hud">
          <div className={whoClass}>
            <div className="who-portrait-frame">
              <img src={portrait} alt="General Pavel portrait" referrerPolicy="no-referrer" />
            </div>
            <div>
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
          </div>

          <div className="hud-card meter mission-card" data-testid="mission-objective-card">
            <span>
              {stats?.endless ? "ENDLESS" : `M${stats?.missionId ?? 1}`} · WAVE {stats?.wave ?? 1} ·{" "}
              {formatTime(stats?.time ?? 0)}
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
                    ? "GENERAL ACTIVE!"
                    : stats.activeBoss.kind === "mech"
                      ? "MECH BOSS!"
                      : stats.activeBoss.kind === "volokov"
                        ? "★ КАТЮША BOSS!"
                        : "BOSS FIGHT!"}
                </>
              ) : stats?.nextBoss !== null && stats?.nextBoss !== undefined ? (
                `${stats.nextBossLabel ?? (stats.endless ? "NEXT BOSS" : "NEXT TARGET")} ${formatTime(stats.nextBoss)}`
              ) : (
                (stats?.nextBossLabel ?? "FINAL TARGET OUT")
              )}
            </span>
          </div>
          <div
            className={`hud-card meter rally-card ${stats?.inRallyAura ? "rally-aura-active" : ""}`}
            data-testid="rally-flags-card"
          >
            <span>
              FLAGS {stats?.liberatedFlags ?? 0}/{stats?.totalFlags ?? 5}
            </span>
            <b>
              {stats?.inRallyAura
                ? "RALLY STAND"
                : `+${Math.max(0, (stats?.liberatedFlags ?? 0) * 5)}% DMG`}
            </b>
            {stats?.inRallyAura ? (
              <span className="rally-buff-sub">+25% ROF / +15% DMG</span>
            ) : null}
          </div>
          <div className="hud-card meter">
            <span>KILLS</span>
            <b>{stats?.kills ?? 0}</b>
          </div>
          <div className="hud-card meter">
            <span>STEALTH BATTERY</span>
            <div className="track">
              <i className="fill-bat" style={{ width: `${batPct}%` }} />
            </div>
            <b>
              {(stats?.battery ?? HARDCORE_BASE_BATTERY).toFixed(1)} /{" "}
              {(stats?.maxBattery ?? HARDCORE_BASE_BATTERY).toFixed(1)}s
            </b>
          </div>
          <div
            className={`hud-card meter ${stats?.overcharge && stats.overcharge > 0 ? "article5-active" : ""}`}
          >
            <span>ARTICLE 5</span>
            <div className="track">
              <i className="fill-ov" style={{ width: `${overPct}%` }} />
            </div>
            <b>x{(stats?.multiplier ?? 1).toFixed(2)}</b>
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

        {stats &&
        (stats.combo >= 3 ||
          (stats.panickedCount ?? 0) > 0 ||
          stats.inSunflower ||
          stats.capturingFlagName ||
          (stats.smokeBlind ?? 0) > 0 ||
          stats.beerRage > 0) ? (
          <div className="hud-status-strip">
            {stats.combo >= 3 ? (
              <div className={`hud-card combo-badge ${stats.combo >= 25 ? "high" : ""}`}>
                <Flame className="combo-fire-svg" />
                <div>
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
              </div>
            ) : null}

            {(stats.panickedCount ?? 0) > 0 ? (
              <div className="hud-card fear-badge" data-testid="fear-badge">
                <span>FLANNEL FEAR</span>
                <b>{stats.panickedCount} ROUTED</b>
              </div>
            ) : null}

            {(stats.smokeBlind ?? 0) > 0 ? (
              <div className="hud-card smoke-badge" data-testid="smoke-badge">
                <span>НУ, ПОГОДИ! SMOKE</span>
                <b>HAZE {Math.round((stats.smokeBlind ?? 0) * 100)}% · A5 CLEARS</b>
              </div>
            ) : null}

            {stats.inSunflower ? (
              <div className="hud-card sunflower-badge" data-testid="sunflower-badge">
                <span>SUNFLOWER COVER</span>
                <b>-30% DRAIN / +25% A5</b>
              </div>
            ) : null}

            {stats.capturingFlagName ? (
              <div className="hud-card meter rally-cap-card" data-testid="rally-capture-badge">
                <span>RAISING FLAG</span>
                <div className="track">
                  <i className="fill-rally" style={{ width: `${stats.capturingFlagPct ?? 0}%` }} />
                </div>
                <b>{stats.capturingFlagPct ?? 0}% CAPTURE</b>
              </div>
            ) : null}

            {stats.beerRage > 0 ? (
              <div className="hud-card meter rage-card">
                <span className="hud-icon-label">
                  <Beer className="hud-inline-svg" /> PILSNER RAGE
                </span>
                <div className="track">
                  <i
                    className="fill-rage"
                    style={{
                      width: `${Math.min(100, (stats.beerRage / PILSNER_RAGE_SEC) * 100)}%`,
                    }}
                  />
                </div>
                <b>{stats.beerRage.toFixed(1)}s (+65% FIRE)</b>
              </div>
            ) : null}
          </div>
        ) : null}

        {stats?.activeBoss ? (
          <div
            className={`boss-health-bar ${stats.activeBoss.isFinale ? "finale-boss" : ""}`}
            style={
              stats.activeBoss.staggered
                ? { borderColor: "#00f5d4", boxShadow: "0 0 18px rgba(0, 245, 212, 0.55)" }
                : undefined
            }
          >
            <div className="boss-title">
              <span className="boss-title-ident">
                {stats.activeBoss.kind === "volokov" ? (
                  <img src={volokovBossArt} alt="General Volokov" className="boss-bar-avatar" />
                ) : null}
                <span>
                  {stats.activeBoss.name}
                  {(stats.activeBoss.extraCount ?? 0) > 0
                    ? ` (+${stats.activeBoss.extraCount} MORE)`
                    : ""}
                </span>
              </span>
              <b>
                {stats.activeBoss.hp.toLocaleString()} / {stats.activeBoss.maxHp.toLocaleString()}{" "}
                HP
              </b>
            </div>
            <div className="boss-track">
              <div
                className="boss-fill"
                style={{
                  width: `${Math.max(0, Math.min(100, (stats.activeBoss.hp / Math.max(1, stats.activeBoss.maxHp)) * 100))}%`,
                  background: stats.activeBoss.staggered
                    ? "linear-gradient(90deg, #00f5d4, #38bdf8)"
                    : undefined,
                }}
              />
            </div>
          </div>
        ) : null}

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
      </div>
      <LoadoutDock stats={stats} />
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

      {over
        ? (() => {
            const overMission = getMissionDef(over.missionId);
            const hasNextMission = Boolean(over.victory && overMission.id < MISSIONS.length);
            const nextMissionId = Math.min(MISSIONS.length, overMission.id + 1) as MissionId;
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
                      <span>LEVEL</span>
                      <b>LV. {over.level}</b>
                    </div>
                    <div className="stat">
                      <span>WAVE</span>
                      <b>WAVE {over.wave}</b>
                    </div>
                  </div>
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
};

function LoadoutDock({ stats }: { stats: Stats | null }) {
  const weaponRanks = stats?.weaponRanks ?? { bren: 1 };
  const passiveRanks = stats?.passiveRanks ?? { lumberjack: 0, pilsner: 0, nafo: 0 };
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
