import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Pause,
  Play,
  RotateCcw,
  Ruler,
  Search,
  Users,
  X,
} from "lucide-react";
import {
  computeInspectorLineupLayout,
  computeTrueScaleGridSize,
  DEVLAB_HERO_POSES,
  DEVLAB_SPRITES,
  filterDevLabEntries,
  formatHeroScaleRatio,
  getDevLabCounts,
  getSizeTier,
  HERO_REF_WORLD_HEIGHT,
  resolveActiveTextureKey,
  type DevLabCategory,
  type DevLabRenderOptions,
  type DevLabSizeTier,
  type DevLabSortMode,
  type DevLabSpriteEntry,
  type InspectorScaleMode,
} from "@/game/graphics/devLabCatalog";
import { renderDevLabSpriteCanvas } from "@/game/graphics/devLabRenderer";
import type { HeroPoseName } from "@/game/graphics/HeroSpriteBuilder";

type BackdropMode = "steppe" | "dark" | "grid";
type GridScaleMode = "true-scale" | "fit-box";

const GRID_TRUE_SCALE_MAX_W = 148;
const GRID_TRUE_SCALE_MAX_H = 104;
const INSPECTOR_STAGE_USABLE_W = 248;
const INSPECTOR_STAGE_USABLE_H = 180;
const BASELINE_OFFSET_PX = 24;
const GRID_BASELINE_OFFSET_PX = 10;

const POSE_CYCLE_GROUPS: Partial<Record<HeroPoseName, readonly HeroPoseName[]>> = {
  idle_0: ["idle_0", "idle_1"],
  idle_1: ["idle_0", "idle_1"],
  run_0: ["run_0", "run_1", "run_2", "run_3"],
  run_1: ["run_0", "run_1", "run_2", "run_3"],
  run_2: ["run_0", "run_1", "run_2", "run_3"],
  run_3: ["run_0", "run_1", "run_2", "run_3"],
  dash_0: ["dash_0", "dash_1"],
  dash_1: ["dash_0", "dash_1"],
};

const RULER_CANDIDATES = [0, 32, 48, 64, 96, 128, 144, 192, 240, 288, 336, 384] as const;

function computeFitBoxDisplaySize(
  w: number,
  h: number,
  maxBox: number,
): { width: number; height: number } {
  const minTarget = 56;
  let scale = 1;
  if (w < minTarget && h < minTarget) {
    scale = Math.min(4, Math.max(1, Math.floor(minTarget / Math.max(w, h))));
  }
  const targetW = w * scale;
  const targetH = h * scale;
  if (targetW <= maxBox && targetH <= maxBox) {
    return { width: targetW, height: targetH };
  }
  const fit = Math.min(maxBox / targetW, maxBox / targetH);
  return {
    width: Math.max(1, Math.round(targetW * fit)),
    height: Math.max(1, Math.round(targetH * fit)),
  };
}

function computeRulerTicks(
  pxPerWorldPx: number,
  maxVisibleWorldPx: number,
): Array<{ worldPx: number; offsetPx: number; isHeroRef: boolean }> {
  const step = pxPerWorldPx >= 1.5 ? 32 : pxPerWorldPx >= 0.85 ? 48 : 96;
  const ticks: Array<{ worldPx: number; offsetPx: number; isHeroRef: boolean }> = [];
  const chosen = new Set<number>([0, HERO_REF_WORLD_HEIGHT]);
  for (const cand of RULER_CANDIDATES) {
    if (cand > maxVisibleWorldPx + 8) continue;
    if (cand % step === 0) chosen.add(cand);
  }
  const sorted = [...chosen].filter((v) => v <= maxVisibleWorldPx + 8).sort((a, b) => a - b);

  // Filter out ticks that would visually collide with 0 or 96
  for (const worldPx of sorted) {
    const offsetPx = Math.round(worldPx * pxPerWorldPx);
    const isHeroRef = worldPx === HERO_REF_WORLD_HEIGHT;
    const isZero = worldPx === 0;
    const collides = ticks.some((t) => Math.abs(t.offsetPx - offsetPx) < 16);
    if (collides) {
      if (isHeroRef) {
        // Prefer keeping the hero reference tick over an adjacent non-zero tick
        const idx = ticks.findIndex((t) => t.worldPx !== 0 && Math.abs(t.offsetPx - offsetPx) < 16);
        if (idx >= 0) {
          ticks.splice(idx, 1, { worldPx, offsetPx, isHeroRef });
        }
      }
      if (!isZero && !isHeroRef) continue;
    } else {
      ticks.push({ worldPx, offsetPx, isHeroRef });
    }
  }
  return ticks;
}

function tierClassName(tier: DevLabSizeTier): string {
  return `tier-${tier.toLowerCase()}`;
}

function PixelSpriteCanvas({
  entry,
  renderOpts,
  displayWidth,
  displayHeight,
  className,
}: {
  entry: DevLabSpriteEntry;
  renderOpts: DevLabRenderOptions;
  displayWidth: number;
  displayHeight: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const src = renderDevLabSpriteCanvas(entry, renderOpts);
    if (canvas.width !== src.width || canvas.height !== src.height) {
      canvas.width = src.width;
      canvas.height = src.height;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(src, 0, 0);
  }, [entry, renderOpts]);

  return (
    <canvas
      ref={canvasRef}
      width={entry.width}
      height={entry.height}
      aria-label={`${entry.name} pixel sprite`}
      className={className}
      style={{
        width: `${displayWidth}px`,
        height: `${displayHeight}px`,
      }}
    />
  );
}

export function DevLab({ onClose }: { onClose: () => void }) {
  const [category, setCategory] = useState<"all" | DevLabCategory>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<DevLabSortMode>("default");
  const [gridScaleMode, setGridScaleMode] = useState<GridScaleMode>("true-scale");
  const [animate, setAnimate] = useState(true);
  const [frame, setFrame] = useState<0 | 1>(0);
  const [facing, setFacing] = useState<"r" | "l">("r");
  const [damaged, setDamaged] = useState(false);
  const [onlyDamaged, setOnlyDamaged] = useState(false);
  const [heroPose, setHeroPose] = useState<HeroPoseName>("run_0");
  const [backdrop, setBackdrop] = useState<BackdropMode>("steppe");
  const [scaleMode, setScaleMode] = useState<InspectorScaleMode>("scale-fit");
  const [compareWithRef, setCompareWithRef] = useState(true);
  const [selectedId, setSelectedId] = useState<string>(DEVLAB_SPRITES[0]!.id);
  const inspectorStageRef = useRef<HTMLDivElement | null>(null);

  const counts = useMemo(() => getDevLabCounts(), []);
  const pavelRef = useMemo(
    () => DEVLAB_SPRITES.find((e) => e.id === "hero-pavel-loud") ?? null,
    [],
  );
  const mobikRef = useMemo(
    () => DEVLAB_SPRITES.find((e) => e.id === "enemy-conscript") ?? null,
    [],
  );

  useEffect(() => {
    if (!animate) return;
    const timer = window.setInterval(() => {
      setFrame((prev) => (prev === 0 ? 1 : 0));
      setHeroPose((prev) => {
        const group = POSE_CYCLE_GROUPS[prev];
        if (!group) return prev;
        const idx = group.indexOf(prev);
        return group[(idx + 1) % group.length]!;
      });
    }, 170);
    return () => window.clearInterval(timer);
  }, [animate]);

  const filtered = useMemo(
    () =>
      filterDevLabEntries({
        category,
        query,
        onlyDamaged,
        sort,
      }),
    [category, query, onlyDamaged, sort],
  );

  const selectedIndex = useMemo(() => {
    if (filtered.length === 0) return -1;
    const idx = filtered.findIndex((e) => e.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [filtered, selectedId]);

  const selectedEntry = useMemo(
    () =>
      (selectedIndex >= 0 ? filtered[selectedIndex] : undefined) ??
      DEVLAB_SPRITES.find((e) => e.id === selectedId) ??
      DEVLAB_SPRITES[0]!,
    [filtered, selectedIndex, selectedId],
  );

  const isInspectingPavel =
    selectedEntry.id === "hero-pavel-loud" || selectedEntry.id === "hero-pavel-stealth";
  const refEntry = isInspectingPavel ? mobikRef : pavelRef;
  const refShortLabel = isInspectingPavel ? "MOBIK 68PX" : "PAVEL 96PX";
  const compareButtonLabel = isInspectingPavel ? "VS MOBIK" : "VS PAVEL";

  const stepSelection = useCallback(
    (delta: number) => {
      if (filtered.length === 0) return;
      const base = selectedIndex >= 0 ? selectedIndex : 0;
      const nextIdx = (base + delta + filtered.length) % filtered.length;
      setSelectedId(filtered[nextIdx]!.id);
    },
    [filtered, selectedIndex],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      if (event.code === "ArrowRight" || event.code === "ArrowDown") {
        event.preventDefault();
        stepSelection(1);
      } else if (event.code === "ArrowLeft" || event.code === "ArrowUp") {
        event.preventDefault();
        stepSelection(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepSelection]);

  const renderOpts: DevLabRenderOptions = useMemo(
    () => ({
      heroPose,
      frame,
      facing,
      damaged,
    }),
    [heroPose, frame, facing, damaged],
  );

  const refRenderOpts: DevLabRenderOptions = useMemo(
    () => ({
      heroPose: frame === 0 ? "idle_0" : "idle_1",
      frame,
      facing: "r",
      damaged: false,
    }),
    [frame],
  );

  const activeTextureKey = useMemo(
    () => resolveActiveTextureKey(selectedEntry, renderOpts),
    [selectedEntry, renderOpts],
  );

  const inspectorLayout = useMemo(
    () =>
      computeInspectorLineupLayout(
        selectedEntry,
        refEntry,
        INSPECTOR_STAGE_USABLE_W,
        INSPECTOR_STAGE_USABLE_H,
        scaleMode,
        compareWithRef,
      ),
    [selectedEntry, refEntry, scaleMode, compareWithRef],
  );

  // Anchor scrolled 1:1 / 2X stage to the ground baseline so feet and ruler 0px stay in view
  useEffect(() => {
    const el = inspectorStageRef.current;
    if (!el || !inspectorLayout.isOverflowing) return;
    el.scrollTop = el.scrollHeight;
    el.scrollLeft = 0;
  }, [selectedEntry.id, scaleMode, compareWithRef, inspectorLayout.isOverflowing]);

  const inspectorContentHeight = Math.max(
    220,
    Math.max(inspectorLayout.entryH, inspectorLayout.refH) + BASELINE_OFFSET_PX + 28,
  );
  const maxVisibleWorldPx =
    scaleMode === "raw-tex"
      ? 0
      : Math.ceil(
          (inspectorContentHeight - BASELINE_OFFSET_PX - 16) /
            Math.max(0.05, inspectorLayout.pxPerWorldPx),
        );
  const rulerTicks = useMemo(
    () =>
      scaleMode === "raw-tex"
        ? []
        : computeRulerTicks(inspectorLayout.pxPerWorldPx, maxVisibleWorldPx),
    [scaleMode, inspectorLayout.pxPerWorldPx, maxVisibleWorldPx],
  );

  const stageScaleBadge = useMemo(() => {
    if (scaleMode === "raw-tex") {
      return `RAW TEX ${selectedEntry.width}×${selectedEntry.height}`;
    }
    if (scaleMode === "real-1x") return "1:1 REAL GAME PX";
    if (scaleMode === "real-2x") return "2× REAL GAME PX";
    return `${Math.round(inspectorLayout.pxPerWorldPx * 100)}% REAL SCALE`;
  }, [scaleMode, selectedEntry.width, selectedEntry.height, inspectorLayout.pxPerWorldPx]);

  const selectedTier = getSizeTier(selectedEntry);
  const textureRenderPercent = Math.round(
    (selectedEntry.worldHeight / Math.max(1, selectedEntry.height)) * 100,
  );

  function resetFilters() {
    setCategory("all");
    setQuery("");
    setSort("default");
    setOnlyDamaged(false);
    setDamaged(false);
    setFacing("r");
    setFrame(0);
    setHeroPose("run_0");
  }

  function downloadSelectedPng() {
    const canvas = renderDevLabSpriteCanvas(selectedEntry, renderOpts);
    const link = document.createElement("a");
    link.download = `${activeTextureKey}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div
      className="sheet devlab-sheet"
      role="dialog"
      aria-modal="true"
      aria-label="DevLab Sprite Inspector"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="sheet-card devlab-card" data-testid="devlab-panel">
        <header className="devlab-header">
          <div className="devlab-title-group">
            <h2>DEVLAB · SPRITE &amp; SCALE INSPECTOR</h2>
            <p className="devlab-summary">
              {filtered.length !== counts.all
                ? `SHOWING ${filtered.length} / ${counts.all} · `
                : `${counts.all} SPRITES · `}
              {counts.hero} HERO · {counts.enemy} ENEMIES · {counts.item} ITEMS · PAVEL REF ={" "}
              {HERO_REF_WORLD_HEIGHT}PX
            </p>
          </div>
          <button
            type="button"
            className="devlab-close-btn"
            data-testid="devlab-close"
            onClick={onClose}
          >
            <X />
            <span>CLOSE (ESC)</span>
          </button>
        </header>

        <div className="devlab-toolbar">
          <div className="devlab-tabs" role="tablist" aria-label="Sprite categories">
            {(
              [
                ["all", `ALL (${counts.all})`],
                ["hero", `HERO (${counts.hero})`],
                ["enemy", `ENEMIES (${counts.enemy})`],
                ["item", `ITEMS (${counts.item})`],
              ] as const
            ).map(([cat, label]) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                data-testid={`devlab-tab-${cat}`}
                className={`devlab-tab ${category === cat ? "active" : ""}`}
                onClick={() => setCategory(cat)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="devlab-search-wrap">
            <label htmlFor="devlab-search" className="devlab-sr-only">
              Filter sprites by name, key, size tier, or tag
            </label>
            <Search className="devlab-search-icon" aria-hidden="true" />
            <input
              id="devlab-search"
              data-testid="devlab-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="SEARCH HERO, MOBIK, COLOSSAL, MICRO, WASHER..."
              className="devlab-search-input"
            />
            {query ? (
              <button
                type="button"
                className="devlab-clear-search"
                aria-label="Clear search"
                onClick={() => setQuery("")}
              >
                <X />
              </button>
            ) : null}
          </div>

          <div className="devlab-controls" aria-label="Sprite preview controls">
            <div className="devlab-seg-group" role="group" aria-label="Grid scale mode">
              <button
                type="button"
                aria-pressed={gridScaleMode === "true-scale"}
                data-testid="devlab-grid-true-scale"
                className={`devlab-seg-btn devlab-seg-icon ${gridScaleMode === "true-scale" ? "active" : ""}`}
                onClick={() => setGridScaleMode("true-scale")}
                title="Render every card on a shared world-pixel scale with a 96px Pavel reference line"
              >
                <Ruler />
                <span>TRUE SCALE</span>
              </button>
              <button
                type="button"
                aria-pressed={gridScaleMode === "fit-box"}
                data-testid="devlab-grid-fit-box"
                className={`devlab-seg-btn ${gridScaleMode === "fit-box" ? "active" : ""}`}
                onClick={() => setGridScaleMode("fit-box")}
                title="Zoom each sprite independently to fill its thumbnail card"
              >
                FIT BOX
              </button>
            </div>

            <div className="devlab-seg-group" role="group" aria-label="Sort sprites">
              {(
                [
                  ["default", "DEFAULT"],
                  ["size-desc", "SIZE ↓"],
                  ["size-asc", "SIZE ↑"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={sort === mode}
                  data-testid={`devlab-sort-${mode}`}
                  className={`devlab-seg-btn ${sort === mode ? "active" : ""}`}
                  onClick={() => setSort(mode)}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={`devlab-ctrl-btn ${animate ? "active" : ""}`}
              aria-pressed={animate}
              data-testid="devlab-toggle-animate"
              onClick={() => setAnimate((prev) => !prev)}
            >
              {animate ? <Pause /> : <Play />}
              <span>{animate ? "PLAYING" : "PAUSED"}</span>
            </button>

            <button
              type="button"
              className={`devlab-ctrl-btn ${frame === 1 ? "active" : ""}`}
              aria-pressed={frame === 1}
              data-testid="devlab-toggle-frame"
              onClick={() => {
                setAnimate(false);
                setFrame((prev) => (prev === 0 ? 1 : 0));
              }}
            >
              <span>FRAME {frame}</span>
            </button>

            <button
              type="button"
              className={`devlab-ctrl-btn ${facing === "l" ? "active" : ""}`}
              aria-pressed={facing === "l"}
              data-testid="devlab-toggle-facing"
              onClick={() => setFacing((prev) => (prev === "r" ? "l" : "r"))}
            >
              <span>FACE {facing.toUpperCase()}</span>
            </button>

            <button
              type="button"
              className={`devlab-ctrl-btn ${damaged ? "danger-active" : ""}`}
              aria-pressed={damaged}
              data-testid="devlab-toggle-damaged"
              onClick={() => setDamaged((prev) => !prev)}
            >
              <span>DMG &lt;50%</span>
            </button>

            <button
              type="button"
              className={`devlab-ctrl-btn ${onlyDamaged ? "active" : ""}`}
              aria-pressed={onlyDamaged}
              data-testid="devlab-filter-dmg-only"
              onClick={() => setOnlyDamaged((prev) => !prev)}
            >
              <span>HAS DMG ONLY</span>
            </button>

            <div className="devlab-seg-group" role="group" aria-label="Preview backdrop">
              {(["steppe", "dark", "grid"] as const).map((bg) => (
                <button
                  key={bg}
                  type="button"
                  aria-pressed={backdrop === bg}
                  data-testid={`devlab-bg-${bg}`}
                  className={`devlab-seg-btn ${backdrop === bg ? "active" : ""}`}
                  onClick={() => setBackdrop(bg)}
                >
                  {bg.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="devlab-body">
          <div className="devlab-grid-pane" data-testid="devlab-grid">
            {filtered.length === 0 ? (
              <div className="devlab-empty" data-testid="devlab-empty">
                <p>NO MATCHING SPRITES FOUND FOR &ldquo;{query.toUpperCase()}&rdquo;.</p>
                <button type="button" className="devlab-ctrl-btn active" onClick={resetFilters}>
                  <RotateCcw />
                  <span>RESET FILTERS</span>
                </button>
              </div>
            ) : (
              <div className="devlab-grid">
                {filtered.map((entry) => {
                  const isSelected = selectedEntry.id === entry.id;
                  const showDmgTint = damaged && entry.supportsDamaged;
                  const isTrueScale = gridScaleMode === "true-scale";
                  const trueSize = computeTrueScaleGridSize(
                    entry,
                    GRID_TRUE_SCALE_MAX_W,
                    GRID_TRUE_SCALE_MAX_H,
                  );
                  const fitSize = computeFitBoxDisplaySize(entry.width, entry.height, 96);
                  const displayW = isTrueScale ? trueSize.width : fitSize.width;
                  const displayH = isTrueScale ? trueSize.height : fitSize.height;
                  const tier = getSizeTier(entry);
                  const ratioLabel = formatHeroScaleRatio(entry);

                  return (
                    <button
                      key={entry.id}
                      type="button"
                      aria-pressed={isSelected}
                      data-testid={`devlab-card-${entry.id}`}
                      className={`devlab-item-card ${isSelected ? "selected" : ""}`}
                      onClick={() => setSelectedId(entry.id)}
                    >
                      <div
                        className={`devlab-thumb-stage bg-${backdrop} ${isTrueScale ? "true-scale" : ""}`}
                      >
                        {isTrueScale ? (
                          <>
                            <span
                              className="devlab-hero-ref-line"
                              style={{
                                bottom: `${GRID_BASELINE_OFFSET_PX + trueSize.heroTickPx}px`,
                              }}
                              aria-hidden="true"
                            >
                              <span className="devlab-hero-tick-label">96</span>
                            </span>
                            <span className="devlab-thumb-baseline" aria-hidden="true" />
                          </>
                        ) : null}

                        <div
                          className={`devlab-thumb-sprite-wrap ${isTrueScale && trueSize.isMicro ? "micro-reticle" : ""}`}
                        >
                          <PixelSpriteCanvas
                            entry={entry}
                            renderOpts={renderOpts}
                            displayWidth={displayW}
                            displayHeight={displayH}
                            className="devlab-pixel-canvas"
                          />
                        </div>

                        <span className={`devlab-size-badge ${tierClassName(tier)}`}>
                          {entry.worldHeight}px · {ratioLabel}
                        </span>
                        {showDmgTint ? <span className="devlab-corner-flag">DMG</span> : null}
                      </div>
                      <div className="devlab-item-meta">
                        <span className="devlab-item-kicker">
                          {entry.worldWidth}×{entry.worldHeight} GAME PX · {tier}
                        </span>
                        <strong className="devlab-item-name">{entry.name}</strong>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <aside
            className="devlab-inspector"
            data-testid="devlab-inspector"
            aria-label="Selected sprite inspector"
          >
            <div className="devlab-inspector-head">
              <div className="devlab-inspector-nav">
                <span className="devlab-inspector-kicker">
                  {selectedEntry.subGroup.toUpperCase()} · {selectedEntry.code}
                </span>
                {filtered.length > 1 ? (
                  <div className="devlab-stepper" aria-label="Step through sprites">
                    <button
                      type="button"
                      className="devlab-step-btn"
                      data-testid="devlab-prev-sprite"
                      aria-label="Previous sprite"
                      onClick={() => stepSelection(-1)}
                    >
                      <ChevronLeft />
                    </button>
                    <span className="devlab-step-count">
                      {selectedIndex + 1}/{filtered.length}
                    </span>
                    <button
                      type="button"
                      className="devlab-step-btn"
                      data-testid="devlab-next-sprite"
                      aria-label="Next sprite"
                      onClick={() => stepSelection(1)}
                    >
                      <ChevronRight />
                    </button>
                  </div>
                ) : null}
              </div>
              <h3>{selectedEntry.name}</h3>
              <p className="devlab-inspector-desc">{selectedEntry.description}</p>
            </div>

            <div className="devlab-inspector-stage-frame">
              <span className="devlab-stage-badge" data-testid="devlab-stage-scale-badge">
                {stageScaleBadge}
              </span>
              <div
                ref={inspectorStageRef}
                className={`devlab-inspector-stage bg-${backdrop} ${inspectorLayout.isOverflowing ? "overflowing" : ""}`}
                data-testid="devlab-inspector-stage"
              >
                <div
                  className="devlab-inspector-stage-inner"
                  style={{
                    minHeight: `${inspectorContentHeight}px`,
                  }}
                >
                  {scaleMode !== "raw-tex" ? (
                    <div className="devlab-ruler" aria-hidden="true">
                      {rulerTicks.map((tick) => (
                        <div
                          key={tick.worldPx}
                          className={`devlab-ruler-tick ${tick.isHeroRef ? "hero-ref" : ""}`}
                          style={{ bottom: `${BASELINE_OFFSET_PX + tick.offsetPx}px` }}
                        >
                          <span className="devlab-ruler-num">{tick.worldPx}</span>
                          <span className="devlab-ruler-mark" />
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {scaleMode !== "raw-tex" ? (
                    <span
                      className="devlab-stage-baseline"
                      style={{ bottom: `${BASELINE_OFFSET_PX}px` }}
                      aria-hidden="true"
                    />
                  ) : null}

                  <div
                    className={`devlab-lineup ${scaleMode === "raw-tex" ? "raw-centered" : ""}`}
                    style={
                      scaleMode === "raw-tex"
                        ? undefined
                        : { paddingBottom: `${BASELINE_OFFSET_PX}px` }
                    }
                  >
                    {inspectorLayout.showReference && refEntry ? (
                      <div className="devlab-ref-figure" data-testid="devlab-ref-figure">
                        <PixelSpriteCanvas
                          entry={refEntry}
                          renderOpts={refRenderOpts}
                          displayWidth={inspectorLayout.refW}
                          displayHeight={inspectorLayout.refH}
                          className="devlab-pixel-canvas devlab-ref-canvas"
                        />
                        <span className="devlab-figure-caption ref">{refShortLabel}</span>
                      </div>
                    ) : null}

                    <div className="devlab-subject-figure" data-testid="devlab-subject-figure">
                      <div
                        className={`devlab-subject-wrap ${inspectorLayout.isMicro ? "micro-reticle" : ""}`}
                      >
                        <PixelSpriteCanvas
                          entry={selectedEntry}
                          renderOpts={renderOpts}
                          displayWidth={inspectorLayout.entryW}
                          displayHeight={inspectorLayout.entryH}
                          className="devlab-pixel-canvas"
                        />
                      </div>
                      {scaleMode !== "raw-tex" ? (
                        <span className="devlab-figure-caption subject">
                          {selectedEntry.worldHeight}PX ({formatHeroScaleRatio(selectedEntry)})
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="devlab-inspector-bar">
              <div className="devlab-seg-group" role="group" aria-label="Inspector scale mode">
                {(
                  [
                    ["scale-fit", "SCALE FIT"],
                    ["real-1x", "1:1 GAME"],
                    ["real-2x", "2X"],
                    ["raw-tex", "RAW TEX"],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={scaleMode === mode}
                    data-testid={`devlab-scale-${mode}`}
                    className={`devlab-seg-btn ${scaleMode === mode ? "active" : ""}`}
                    onClick={() => setScaleMode(mode)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="devlab-inspector-bar">
              <button
                type="button"
                className={`devlab-ctrl-btn ${compareWithRef && scaleMode !== "raw-tex" ? "active" : ""}`}
                aria-pressed={compareWithRef && scaleMode !== "raw-tex"}
                disabled={scaleMode === "raw-tex" || !refEntry}
                data-testid="devlab-toggle-compare"
                onClick={() => setCompareWithRef((prev) => !prev)}
              >
                <Users />
                <span>{compareButtonLabel}</span>
              </button>

              <button
                type="button"
                className="devlab-ctrl-btn"
                data-testid="devlab-download-png"
                onClick={downloadSelectedPng}
              >
                <Download />
                <span>PNG</span>
              </button>
            </div>

            {selectedEntry.supportsPoses ? (
              <div className="devlab-pose-block">
                <span className="devlab-block-label">HERO POSE ({heroPose.toUpperCase()})</span>
                <div className="devlab-pose-grid">
                  {DEVLAB_HERO_POSES.map((pose) => (
                    <button
                      key={pose}
                      type="button"
                      aria-pressed={heroPose === pose}
                      data-testid={`devlab-pose-${pose}`}
                      className={`devlab-pose-btn ${heroPose === pose ? "active" : ""}`}
                      onClick={() => {
                        setAnimate(false);
                        setHeroPose(pose);
                      }}
                    >
                      {pose.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <dl className="devlab-spec-list">
              <div>
                <dt>IN-GAME SIZE</dt>
                <dd data-testid="devlab-world-size">
                  {selectedEntry.worldWidth} × {selectedEntry.worldHeight} PX
                </dd>
              </div>
              <div>
                <dt>VS. PAVEL (96PX)</dt>
                <dd data-testid="devlab-hero-ratio">
                  {formatHeroScaleRatio(selectedEntry)} ·{" "}
                  <span className={`devlab-tier-pill ${tierClassName(selectedTier)}`}>
                    {selectedTier}
                  </span>
                </dd>
              </div>
              <div>
                <dt>GAME SCALE</dt>
                <dd>{textureRenderPercent}% OF TEXTURE</dd>
              </div>
              <div>
                <dt>SOURCE CANVAS</dt>
                <dd>
                  {selectedEntry.width} × {selectedEntry.height} ({selectedEntry.logicalWidth}×
                  {selectedEntry.logicalHeight})
                </dd>
              </div>
              <div>
                <dt>ANIMATION</dt>
                <dd>
                  {selectedEntry.animFps > 0 ? `${selectedEntry.animFps} FPS` : "STATIC"}
                  {selectedEntry.supportsDamaged ? " · DMG <50%" : ""}
                  {selectedEntry.supportsFacing ? " · R/L" : ""}
                </dd>
              </div>
              <div>
                <dt>ACTIVE KEY</dt>
                <dd data-testid="devlab-active-key">{activeTextureKey}</dd>
              </div>
              <div className="devlab-spec-full">
                <dt>TEXTURE KEYS</dt>
                <dd className="devlab-key-dump">{selectedEntry.textureKeys.join(", ")}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </div>
  );
}
