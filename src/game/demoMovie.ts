import { getLocale, interpolate, pick, type Locale } from "./i18n";
import {
  DEMO_BEATS_COPY,
  DEMO_DIALOGUE_TEXT,
  DEMO_EXTRA_COPY,
  DEMO_PANELS_COPY,
  DEMO_SPEAKERS,
} from "./i18n/demo";

export type DemoBeatId =
  "cabin_headline" | "ekonomika" | "hlas_lidu" | "gastro" | "kultura_overload" | "turn_ukraine";

export type DemoPanelId =
  "front_page" | "ekonomika" | "hlas_martina" | "hlas_tomas" | "gastro" | "kultura";

export type DemoAudioCueId =
  | "elevator_note"
  | "headline_sting"
  | "damage_bip"
  | "page_sust"
  | "polina_bling"
  | "overload_boom"
  | "spy_alert"
  | "paper_fold_bum"
  | "voice_pavel"
  | "voice_eva"
  | "mustache_cink"
  | "pilot_roger"
  | "plane_bank"
  | "sunglasses_click";

export type DemoSpeakerId = "pavel" | "eva" | "pilot";
export type EvaMood = "bored_sip" | "lowered_glasses" | "storm_cloud" | "bank_shock";
export type PavelMood =
  | "calm"
  | "sweat"
  | "squint"
  | "vein"
  | "twitch"
  | "overload"
  | "stern"
  | "cockpit_turn"
  | "sunglasses";

export interface DemoBeatSpec {
  readonly index: number;
  readonly id: DemoBeatId;
  readonly code: string;
  readonly title: string;
  readonly startSec: number;
  readonly endSec: number;
  readonly subtitle: string;
}

export interface DemoDialogueLine {
  readonly index: number;
  readonly startSec: number;
  readonly endSec: number;
  readonly speaker: DemoSpeakerId;
  readonly speakerName: string;
  readonly text: string;
  readonly pavelMood: PavelMood;
  readonly evaMood: EvaMood;
}

export interface DemoSpeechBubble {
  readonly speakerId: DemoSpeakerId;
  readonly speaker: string;
  readonly text: string;
  readonly visibleChars: number;
  readonly alpha: number;
}

export interface DemoMovieState {
  readonly timeSec: number;
  readonly durationSec: number;
  readonly progress: number;
  readonly finished: boolean;
  readonly beatIndex: number;
  readonly beatId: DemoBeatId;
  readonly beatCode: string;
  readonly beatTitle: string;
  readonly beatProgress: number;
  readonly subtitle: string;
  readonly speechBubble: DemoSpeechBubble | null;
  readonly letterboxPx: number;
  readonly transitionAlpha: number;
  readonly cameraShake: number;
  readonly flashAlpha: number;
  readonly elevatorMusicActive: boolean;
  readonly calmMeter: {
    readonly visible: boolean;
    readonly pct: number;
    readonly displayPct: number;
    readonly hitFlash: number;
    readonly damagePopAlpha: number;
    readonly overloaded: boolean;
    readonly explosionProgress: number;
  };
  readonly newspaper: {
    readonly visible: boolean;
    readonly zoom: number;
    readonly panelId: DemoPanelId | null;
    readonly panelEnter: number;
    readonly pageTurnProgress: number;
    readonly crumple: number;
    readonly foldProgress: number;
    readonly sectionTitle: string;
    readonly headline: string;
    readonly subtext: string;
  };
  readonly cabin: {
    readonly active: boolean;
    readonly breathPx: number;
    readonly cloudOffsetPx: number;
    readonly bankAngleDeg: number;
    readonly glassSlideProgress: number;
    readonly catalogFlyProgress: number;
    readonly pavelMood: PavelMood;
    readonly evaMood: EvaMood;
    readonly sweatDropProgress: number;
    readonly eyesNarrowed: boolean;
    readonly foreheadVeinPulse: number;
    readonly rightEyeTwitch: number;
    readonly spyExclamationAlpha: number;
    readonly evaGlassesLowered: number;
    readonly evaStormCloudAlpha: number;
    readonly mustacheGlint: number;
    readonly pavelTurnToCockpit: number;
    readonly pilotWave: number;
    readonly sunglassesDrop: number;
    readonly activeSpeaker: DemoSpeakerId | null;
    readonly mouthOpen: boolean;
    readonly dialogueIndex: number;
    readonly dialogueCount: number;
  };
}

export const DEMO_MOVIE_WIDTH = 480;
export const DEMO_MOVIE_HEIGHT = 270;

export const HEADLINE_ZOOM_START_SEC = 2.8;
export const CALM_METER_START_SEC = 4.2;
export const EKONOMIKA_START_SEC = 5.5;
export const HLAS_LIDU_START_SEC = 10.5;
export const TOMAS_PANEL_START_SEC = 15.0;
export const GASTRO_START_SEC = 19.5;
export const KULTURA_START_SEC = 24.5;
export const OVERLOAD_HIT_SEC = 28.0;
export const SPY_ALERT_SEC = 29.3;
export const PAPER_FOLD_SEC = 30.2;
export const DIALOGUE_START_SEC = 31.2;
export const CINK_TURN_SEC = 38.6;
export const BANK_90_SEC = 43.2;
export const SUNGLASSES_DROP_SEC = 48.8;
export const DEMO_MOVIE_DURATION_SEC = 53.0;

/**
 * Final dialogue sequence in Scene 1 after Pavel folds the newspaper:
 * 0. Petr Pavel: "S tím musím něco udělat."
 * 1. Eva Pavlová: "Neblázni, táto, máme přece právo na odpočinek! Tenhle měsíc už jsi byl jednou u voleb a položil dva věnce."
 * 2. Petr Pavel (turning to cockpit after mustache glint *CINK!*): "Otočte to na Ukrajinu."
 * 3. Pilot (garbled 8-bit): "ROGER THAT!" -> 90° bank, glass slides, Paris catalog flies up
 * 4. Eva Pavlová: "Takže moje nákupy v Paříži zase nebudou. Nestačí, že s tebou dělám tuhle hroznou práci zadarmo?"
 * 5. Petr Pavel (black pixel sunglasses drop & click): "I’ll be back."
 */
export const DEMO_DIALOGUE_LINES: readonly DemoDialogueLine[] = [
  {
    index: 0,
    startSec: 31.2,
    endSec: 34.0,
    speaker: "pavel",
    speakerName: "PETR PAVEL",
    text: "S tím musím něco udělat.",
    pavelMood: "stern",
    evaMood: "lowered_glasses",
  },
  {
    index: 1,
    startSec: 34.0,
    endSec: 38.6,
    speaker: "eva",
    speakerName: "EVA PAVLOVÁ",
    text: "Neblázni, táto, máme přece právo na odpočinek! Tenhle měsíc už jsi byl jednou u voleb a položil dva věnce.",
    pavelMood: "stern",
    evaMood: "storm_cloud",
  },
  {
    index: 2,
    startSec: 39.6,
    endSec: 42.0,
    speaker: "pavel",
    speakerName: "PETR PAVEL",
    text: "Otočte to na Ukrajinu.",
    pavelMood: "cockpit_turn",
    evaMood: "storm_cloud",
  },
  {
    index: 3,
    startSec: 42.0,
    endSec: 43.8,
    speaker: "pilot",
    speakerName: "PILOT",
    text: "ROGER THAT!",
    pavelMood: "cockpit_turn",
    evaMood: "bank_shock",
  },
  {
    index: 4,
    startSec: 44.2,
    endSec: 48.6,
    speaker: "eva",
    speakerName: "EVA PAVLOVÁ",
    text: "Takže moje nákupy v Paříži zase nebudou. Nestačí, že s tebou dělám tuhle hroznou práci zadarmo?",
    pavelMood: "stern",
    evaMood: "bank_shock",
  },
  {
    index: 5,
    startSec: 49.7,
    endSec: 52.8,
    speaker: "pavel",
    speakerName: "PETR PAVEL",
    text: "I’ll be back.",
    pavelMood: "sunglasses",
    evaMood: "bank_shock",
  },
] as const;

export const DEMO_MOVIE_BEATS: readonly DemoBeatSpec[] = [
  {
    index: 0,
    id: "cabin_headline",
    code: "01/06",
    title: "INTERIÉR SPECIÁLU · DEN",
    startSec: 0.0,
    endSec: EKONOMIKA_START_SEC,
    subtitle: "TITULEK: „ČEŠI JSOU UŽ UNAVENÍ Z VÁLKY NA UKRAJINĚ“",
  },
  {
    index: 1,
    id: "ekonomika",
    code: "02/06",
    title: "RUBRIKA EKONOMIKA · KLID 80 %",
    startSec: EKONOMIKA_START_SEC,
    endSec: HLAS_LIDU_START_SEC,
    subtitle: "VYSOKÉ CENY ROPY A PLYNU – NA CHALUPU SE LETOS JEDE NA KOLE!",
  },
  {
    index: 2,
    id: "hlas_lidu",
    code: "03/06",
    title: "SLOUPEK HLAS LIDU · KLID 40 %",
    startSec: HLAS_LIDU_START_SEC,
    endSec: GASTRO_START_SEC,
    subtitle: "MARTINA (31): VÁLKA V TV JE NUDA! · TOMÁŠ (48): VYSBÍRANÉ HOUBY A GRILY!",
  },
  {
    index: 3,
    id: "gastro",
    code: "04/06",
    title: "RUBRIKA GASTRO · KLID 15 %",
    startSec: GASTRO_START_SEC,
    endSec: KULTURA_START_SEC,
    subtitle: "ČECHŮM UŽ SE BORŠČ A VARENIKY ZAJÍDAJÍ! KRIZE SVÍČKOVÉ.",
  },
  {
    index: 4,
    id: "kultura_overload",
    code: "05/06",
    title: "RUBRIKA KULTURA · OVERLOAD 0 %",
    startSec: KULTURA_START_SEC,
    endSec: DIALOGUE_START_SEC,
    subtitle: "ŠOK! POLINA OVLÁDLA SUPERSTAR A ZABÍRÁ MÍSTO PRAVÝM ČESKÝM SLOVÁKŮM!",
  },
  {
    index: 5,
    id: "turn_ukraine",
    code: "06/06",
    title: "OTOČTE TO NA UKRAJINU · 90°",
    startSec: DIALOGUE_START_SEC,
    endSec: DEMO_MOVIE_DURATION_SEC,
    subtitle: "PETR PAVEL: „I’LL BE BACK.“ · OPERATION: FLANNEL STORM",
  },
] as const;

interface CuePoint {
  readonly timeSec: number;
  readonly cue: DemoAudioCueId;
}

function buildElevatorLoopCues(): CuePoint[] {
  const notes: CuePoint[] = [];
  // Gentle 8-bit elevator music loop plays from 0.1s until 29.0s (right when spy alert cuts it off!)
  for (let t = 0.12; t < SPY_ALERT_SEC - 0.35; t += 0.65) {
    notes.push({ timeSec: Number(t.toFixed(2)), cue: "elevator_note" });
  }
  return notes;
}

const DEMO_AUDIO_CUES: readonly CuePoint[] = [
  ...buildElevatorLoopCues(),
  { timeSec: HEADLINE_ZOOM_START_SEC + 0.1, cue: "headline_sting" },
  { timeSec: EKONOMIKA_START_SEC + 0.15, cue: "damage_bip" },
  { timeSec: HLAS_LIDU_START_SEC + 0.15, cue: "damage_bip" },
  { timeSec: TOMAS_PANEL_START_SEC + 0.15, cue: "damage_bip" },
  { timeSec: GASTRO_START_SEC + 0.05, cue: "page_sust" },
  { timeSec: GASTRO_START_SEC + 0.45, cue: "damage_bip" },
  { timeSec: KULTURA_START_SEC + 0.25, cue: "polina_bling" },
  { timeSec: OVERLOAD_HIT_SEC, cue: "damage_bip" },
  { timeSec: OVERLOAD_HIT_SEC + 0.12, cue: "overload_boom" },
  { timeSec: SPY_ALERT_SEC, cue: "spy_alert" },
  { timeSec: PAPER_FOLD_SEC, cue: "paper_fold_bum" },
  { timeSec: 31.26, cue: "voice_pavel" },
  { timeSec: 34.06, cue: "voice_eva" },
  { timeSec: CINK_TURN_SEC + 0.1, cue: "mustache_cink" },
  { timeSec: 39.66, cue: "voice_pavel" },
  { timeSec: 42.06, cue: "pilot_roger" },
  { timeSec: BANK_90_SEC, cue: "plane_bank" },
  { timeSec: 44.26, cue: "voice_eva" },
  { timeSec: SUNGLASSES_DROP_SEC + 0.55, cue: "sunglasses_click" },
  { timeSec: 49.76, cue: "voice_pavel" },
];

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

function segment(timeSec: number, startSec: number, endSec: number): number {
  if (endSec <= startSec) return timeSec >= endSec ? 1 : 0;
  return clamp01((timeSec - startSec) / (endSec - startSec));
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function resolveBeat(timeSec: number, locale: Locale = getLocale()): DemoBeatSpec {
  for (let i = 0; i < DEMO_MOVIE_BEATS.length; i++) {
    const beat = DEMO_MOVIE_BEATS[i]!;
    if (timeSec < beat.endSec || i === DEMO_MOVIE_BEATS.length - 1) {
      const copy = pick(DEMO_BEATS_COPY[beat.id], locale);
      return { ...beat, title: copy.title, subtitle: copy.subtitle };
    }
  }
  const first = DEMO_MOVIE_BEATS[0]!;
  const copy = pick(DEMO_BEATS_COPY[first.id], locale);
  return { ...first, title: copy.title, subtitle: copy.subtitle };
}

function resolveDialogueLine(
  timeSec: number,
  locale: Locale = getLocale(),
): DemoDialogueLine | null {
  if (timeSec < DIALOGUE_START_SEC) return null;
  for (let i = 0; i < DEMO_DIALOGUE_LINES.length; i++) {
    const line = DEMO_DIALOGUE_LINES[i]!;
    if (timeSec >= line.startSec && timeSec < line.endSec) {
      return {
        ...line,
        speakerName: pick(DEMO_SPEAKERS[line.speaker], locale),
        text: pick(DEMO_DIALOGUE_TEXT[line.index]!, locale),
      };
    }
  }
  return null;
}

export function getDemoMovieBeats(locale: Locale = getLocale()): DemoBeatSpec[] {
  return DEMO_MOVIE_BEATS.map((beat) => {
    const copy = pick(DEMO_BEATS_COPY[beat.id], locale);
    return { ...beat, title: copy.title, subtitle: copy.subtitle };
  });
}

/**
 * Formats movie timestamps as MM:SS.t (supports multi-minute durations cleanly).
 */
export function formatMovieClock(sec: number): string {
  const clamped = Number.isFinite(sec) ? Math.max(0, sec) : 0;
  const totalTenths = Math.floor(clamped * 10 + 1e-6);
  const mins = Math.floor(totalTenths / 600);
  const wholeSec = Math.floor((totalTenths % 600) / 10);
  const tenths = totalTenths % 10;
  return `${mins.toString().padStart(2, "0")}:${wholeSec.toString().padStart(2, "0")}.${tenths}`;
}

/**
 * Pure, deterministic choreography state machine for Scene 1 ("INTERIÉR PREZIDENTSKÉHO SPECIÁLU – DEN"):
 * 1. Cabin interior with oval windows, scrolling square clouds, 8-bit elevator music, Pavel reading newspaper & Eva with sunglasses, drink & "Pařížské butiky" catalog.
 *    Sharp zoom onto front page headline: "ČEŠI JSOU UŽ UNAVENÍ Z VÁLKY NA UKRAJINĚ" + retro gauge "PREZIDENTSKÝ KLID: 100 %".
 * 2. Arcade jump to Ekonomika (steep chart breaking border + smoking gas station totem) -> sweat drop (KLID: 80 %).
 * 3. Hlas lidu: Martina (31) with remote, Zzz & mini TV explosions (KLID: 60 %) + Tomáš (48) in plaid & socks-in-sandals with empty mushroom basket & grill -> forehead vein (KLID: 40 %).
 * 4. Page turn (*ŠUST!*) to Gastro: crying 8-bit dumpling attacked by Space Invaders borscht & varenyky -> right eye twitch & crumpled newspaper edges (KLID: 15 %).
 * 5. Kultura neon banner: 16-bit Polina popstar aura (*BLING-BLING!*) + grayed-out Žilina/Košice acoustic guitarists -> KLID drops to 0 % ("CRITICAL HIT! OVERLOAD!"), explodes in pixel fireworks, giant red "!" spy alert cuts elevator music, Pavel folds paper (*ŠUST-BUM!*).
 * 6. Dialogue: "S tím musím něco udělat." -> Eva lowers glasses with storm cloud -> Pavel mustache glint (*CINK!*), turns to cockpit PILOT: "Otočte to na Ukrajinu." -> "ROGER THAT!" -> 90° bank, glass slides off table, Paris catalog flies to ceiling -> Eva complains -> Black pixel sunglasses drop & click onto Pavel's eyes: "I’ll be back."
 */
export function computeDemoMovieState(
  rawTimeSec: number,
  locale: Locale = getLocale(),
): DemoMovieState {
  const timeSec = Number.isFinite(rawTimeSec)
    ? Math.max(0, Math.min(DEMO_MOVIE_DURATION_SEC, rawTimeSec))
    : 0;
  const finished = timeSec >= DEMO_MOVIE_DURATION_SEC;
  const beat = resolveBeat(timeSec, locale);
  const beatProgress = segment(timeSec, beat.startSec, beat.endSec);

  // Subtle arcade scan pulse when jumping between newspaper columns
  const panelCuts = [
    HEADLINE_ZOOM_START_SEC,
    EKONOMIKA_START_SEC,
    HLAS_LIDU_START_SEC,
    TOMAS_PANEL_START_SEC,
    GASTRO_START_SEC,
    KULTURA_START_SEC,
    PAPER_FOLD_SEC,
  ];
  let transitionAlpha = 0;
  for (const cut of panelCuts) {
    const dist = Math.abs(timeSec - cut);
    if (dist < 0.14) {
      transitionAlpha = Math.max(transitionAlpha, (1 - dist / 0.14) * 0.45);
    }
  }

  // 8-bit elevator music plays until the giant red "!" spy alert at 29.3s cuts it off
  const elevatorMusicActive = timeSec < SPY_ALERT_SEC;

  // PREZIDENTSKÝ KLID (Presidential Calm) gauge state
  const calmVisible = timeSec >= CALM_METER_START_SEC && timeSec < DIALOGUE_START_SEC;
  let targetCalmPct = 100;
  let prevCalmPct = 100;
  let hitStartSec = -10;

  if (timeSec >= OVERLOAD_HIT_SEC) {
    targetCalmPct = 0;
    prevCalmPct = 15;
    hitStartSec = OVERLOAD_HIT_SEC;
  } else if (timeSec >= GASTRO_START_SEC + 0.4) {
    targetCalmPct = 15;
    prevCalmPct = 40;
    hitStartSec = GASTRO_START_SEC + 0.4;
  } else if (timeSec >= TOMAS_PANEL_START_SEC + 0.1) {
    targetCalmPct = 40;
    prevCalmPct = 60;
    hitStartSec = TOMAS_PANEL_START_SEC + 0.1;
  } else if (timeSec >= HLAS_LIDU_START_SEC + 0.1) {
    targetCalmPct = 60;
    prevCalmPct = 80;
    hitStartSec = HLAS_LIDU_START_SEC + 0.1;
  } else if (timeSec >= EKONOMIKA_START_SEC + 0.1) {
    targetCalmPct = 80;
    prevCalmPct = 100;
    hitStartSec = EKONOMIKA_START_SEC + 0.1;
  }

  const dropLerp = easeOutCubic(segment(timeSec, hitStartSec, hitStartSec + 0.45));
  const displayPct = Math.round(prevCalmPct + (targetCalmPct - prevCalmPct) * dropLerp);
  const hitElapsed = timeSec - hitStartSec;
  const hitFlash = hitElapsed >= 0 && hitElapsed <= 0.55 ? 1 - hitElapsed / 0.55 : 0;
  const damagePopAlpha = hitElapsed >= 0 && hitElapsed <= 1.1 ? 1 - hitElapsed / 1.1 : 0;
  const overloaded = timeSec >= OVERLOAD_HIT_SEC;
  const explosionProgress = overloaded ? clamp01((timeSec - OVERLOAD_HIT_SEC) / 2.2) : 0;

  // Newspaper Zoom & Active Article Panel
  const zoomIn = easeOutCubic(
    segment(timeSec, HEADLINE_ZOOM_START_SEC, HEADLINE_ZOOM_START_SEC + 0.55),
  );
  const foldProgress = easeInOutCubic(segment(timeSec, PAPER_FOLD_SEC, PAPER_FOLD_SEC + 0.75));
  const newspaperZoom = clamp01(zoomIn * (1 - foldProgress));
  const newspaperVisible = timeSec < PAPER_FOLD_SEC + 0.85;

  let panelId: DemoPanelId | null = null;
  let panelEnter = 0;
  if (newspaperZoom > 0.02) {
    if (timeSec < EKONOMIKA_START_SEC) {
      panelId = "front_page";
      panelEnter = easeOutCubic(
        segment(timeSec, HEADLINE_ZOOM_START_SEC, HEADLINE_ZOOM_START_SEC + 0.6),
      );
    } else if (timeSec < HLAS_LIDU_START_SEC) {
      panelId = "ekonomika";
      panelEnter = easeOutCubic(segment(timeSec, EKONOMIKA_START_SEC, EKONOMIKA_START_SEC + 0.5));
    } else if (timeSec < TOMAS_PANEL_START_SEC) {
      panelId = "hlas_martina";
      panelEnter = easeOutCubic(segment(timeSec, HLAS_LIDU_START_SEC, HLAS_LIDU_START_SEC + 0.5));
    } else if (timeSec < GASTRO_START_SEC) {
      panelId = "hlas_tomas";
      panelEnter = easeOutCubic(
        segment(timeSec, TOMAS_PANEL_START_SEC, TOMAS_PANEL_START_SEC + 0.5),
      );
    } else if (timeSec < KULTURA_START_SEC) {
      panelId = "gastro";
      panelEnter = easeOutCubic(segment(timeSec, GASTRO_START_SEC + 0.25, GASTRO_START_SEC + 0.75));
    } else {
      panelId = "kultura";
      panelEnter = easeOutCubic(segment(timeSec, KULTURA_START_SEC, KULTURA_START_SEC + 0.5));
    }
  }

  const pageTurnProgress =
    timeSec >= GASTRO_START_SEC && timeSec <= GASTRO_START_SEC + 0.55
      ? easeInOutCubic(segment(timeSec, GASTRO_START_SEC, GASTRO_START_SEC + 0.55))
      : 0;
  const crumple =
    timeSec >= GASTRO_START_SEC + 0.4
      ? easeOutCubic(segment(timeSec, GASTRO_START_SEC + 0.4, GASTRO_START_SEC + 2.0))
      : 0;

  const panelCopy = panelId
    ? pick(DEMO_PANELS_COPY[panelId], locale)
    : pick(DEMO_PANELS_COPY.front_page, locale);

  // Pavel & Eva cumulative physical reactions
  const sweatDropProgress =
    timeSec >= EKONOMIKA_START_SEC + 0.25
      ? clamp01((timeSec - (EKONOMIKA_START_SEC + 0.25)) / 2.4)
      : 0;
  const eyesNarrowed = timeSec >= HLAS_LIDU_START_SEC + 0.2 && timeSec < OVERLOAD_HIT_SEC;
  const foreheadVeinPulse =
    timeSec >= TOMAS_PANEL_START_SEC + 0.2 && timeSec < DIALOGUE_START_SEC
      ? 0.5 + 0.5 * Math.sin(timeSec * 14)
      : 0;
  const rightEyeTwitch =
    timeSec >= GASTRO_START_SEC + 0.45 && timeSec < DIALOGUE_START_SEC
      ? Math.floor(timeSec * 11) % 2 === 0
        ? 1
        : 0.25
      : 0;

  const spyExclamationAlpha =
    timeSec >= SPY_ALERT_SEC && timeSec <= PAPER_FOLD_SEC + 0.8
      ? Math.min(1, segment(timeSec, SPY_ALERT_SEC, SPY_ALERT_SEC + 0.15)) *
        (1 - segment(timeSec, PAPER_FOLD_SEC + 0.2, PAPER_FOLD_SEC + 0.8))
      : 0;

  const evaGlassesLowered = easeOutCubic(segment(timeSec, 33.4, 34.1));
  const evaStormCloudAlpha = timeSec >= 33.5 ? easeOutCubic(segment(timeSec, 33.5, 34.1)) : 0;

  const mustacheGlint =
    timeSec >= CINK_TURN_SEC && timeSec <= CINK_TURN_SEC + 1.1
      ? Math.sin(segment(timeSec, CINK_TURN_SEC, CINK_TURN_SEC + 1.1) * Math.PI)
      : 0;

  const pavelTurnToCockpit =
    timeSec >= CINK_TURN_SEC + 0.45 && timeSec < 44.2
      ? easeOutCubic(segment(timeSec, CINK_TURN_SEC + 0.45, CINK_TURN_SEC + 0.95)) *
        (1 - easeInOutCubic(segment(timeSec, 43.6, 44.2)))
      : 0;

  const pilotWave =
    timeSec >= 41.8 && timeSec <= 44.0 ? Math.sin(segment(timeSec, 41.8, 44.0) * Math.PI) : 0;

  // 90-degree airplane bank & flying props!
  const bankProgress = easeOutCubic(segment(timeSec, BANK_90_SEC, BANK_90_SEC + 0.9));
  const bankAngleDeg = bankProgress * 90;
  const glassSlideProgress = easeInOutCubic(
    segment(timeSec, BANK_90_SEC + 0.05, BANK_90_SEC + 0.95),
  );
  const catalogFlyProgress = easeOutCubic(segment(timeSec, BANK_90_SEC + 0.08, BANK_90_SEC + 1.05));

  // Black pixel sunglasses drop from top edge & click onto Pavel's eyes
  const sunglassesDrop = easeOutCubic(
    segment(timeSec, SUNGLASSES_DROP_SEC, SUNGLASSES_DROP_SEC + 0.58),
  );

  const dialogueLine = resolveDialogueLine(timeSec, locale);

  let pavelMood: PavelMood = "calm";
  if (sunglassesDrop >= 0.95 || timeSec >= SUNGLASSES_DROP_SEC + 0.5) {
    pavelMood = "sunglasses";
  } else if (pavelTurnToCockpit > 0.35) {
    pavelMood = "cockpit_turn";
  } else if (dialogueLine) {
    pavelMood = dialogueLine.pavelMood;
  } else if (timeSec >= PAPER_FOLD_SEC) {
    pavelMood = "stern";
  } else if (timeSec >= OVERLOAD_HIT_SEC) {
    pavelMood = "overload";
  } else if (timeSec >= GASTRO_START_SEC + 0.4) {
    pavelMood = "twitch";
  } else if (timeSec >= TOMAS_PANEL_START_SEC + 0.15) {
    pavelMood = "vein";
  } else if (timeSec >= HLAS_LIDU_START_SEC + 0.15) {
    pavelMood = "squint";
  } else if (timeSec >= EKONOMIKA_START_SEC + 0.15) {
    pavelMood = "sweat";
  }

  let evaMood: EvaMood = "bored_sip";
  if (timeSec >= BANK_90_SEC) {
    evaMood = "bank_shock";
  } else if (timeSec >= 33.6) {
    evaMood = "storm_cloud";
  } else if (timeSec >= 31.2) {
    evaMood = "lowered_glasses";
  }

  // Camera shake on damage hits, overload explosion, newspaper slam, and 90-degree plane bank
  const hitShake = hitFlash * 0.45;
  const overloadShake =
    timeSec >= OVERLOAD_HIT_SEC && timeSec <= OVERLOAD_HIT_SEC + 1.1
      ? (1 - (timeSec - OVERLOAD_HIT_SEC) / 1.1) * 0.95
      : 0;
  const foldShake =
    timeSec >= PAPER_FOLD_SEC + 0.25 && timeSec <= PAPER_FOLD_SEC + 0.75
      ? (1 - (timeSec - (PAPER_FOLD_SEC + 0.25)) / 0.5) * 0.65
      : 0;
  const bankShake =
    timeSec >= BANK_90_SEC && timeSec <= BANK_90_SEC + 0.95
      ? (1 - (timeSec - BANK_90_SEC) / 0.95) * 0.85
      : 0;
  const glassesClickShake =
    timeSec >= SUNGLASSES_DROP_SEC + 0.54 && timeSec <= SUNGLASSES_DROP_SEC + 0.78
      ? (1 - (timeSec - (SUNGLASSES_DROP_SEC + 0.54)) / 0.24) * 0.45
      : 0;
  const cameraShake = Math.max(hitShake, overloadShake, foldShake, bankShake, glassesClickShake);

  // Brief flash on headline zoom, overload explosion, and sunglasses click
  const headlineFlash =
    timeSec >= HEADLINE_ZOOM_START_SEC && timeSec <= HEADLINE_ZOOM_START_SEC + 0.25
      ? Math.sin(
          segment(timeSec, HEADLINE_ZOOM_START_SEC, HEADLINE_ZOOM_START_SEC + 0.25) * Math.PI,
        ) * 0.35
      : 0;
  const overloadFlash =
    timeSec >= OVERLOAD_HIT_SEC && timeSec <= OVERLOAD_HIT_SEC + 0.35
      ? Math.sin(segment(timeSec, OVERLOAD_HIT_SEC, OVERLOAD_HIT_SEC + 0.35) * Math.PI) * 0.55
      : 0;
  const clickFlash =
    timeSec >= SUNGLASSES_DROP_SEC + 0.52 && timeSec <= SUNGLASSES_DROP_SEC + 0.72
      ? Math.sin(
          segment(timeSec, SUNGLASSES_DROP_SEC + 0.52, SUNGLASSES_DROP_SEC + 0.72) * Math.PI,
        ) * 0.35
      : 0;
  const flashAlpha = Math.max(headlineFlash, overloadFlash, clickFlash);

  const letterboxPx = 16;

  // Speech bubble & subtitle
  let speechBubble: DemoSpeechBubble | null = null;
  let activeSpeaker: DemoSpeakerId | null = null;
  let mouthOpen = false;
  let subtitle = beat.subtitle;

  if (dialogueLine) {
    const lineElapsed = timeSec - dialogueLine.startSec;
    const lineDur = dialogueLine.endSec - dialogueLine.startSec;
    const fadeIn = segment(lineElapsed, 0, 0.14);
    const fadeOut = 1 - segment(lineElapsed, lineDur - 0.16, lineDur) * 0.25;
    const revealFrac = segment(lineElapsed, 0, Math.min(0.85, lineDur * 0.36));
    const visibleChars = Math.max(
      1,
      Math.min(dialogueLine.text.length, Math.ceil(dialogueLine.text.length * revealFrac)),
    );
    activeSpeaker = dialogueLine.speaker;
    mouthOpen = lineElapsed < lineDur - 0.35 && Math.floor(timeSec * 8.5) % 2 === 0;
    speechBubble = {
      speakerId: dialogueLine.speaker,
      speaker: dialogueLine.speakerName,
      text: dialogueLine.text,
      visibleChars,
      alpha: clamp01(fadeIn * fadeOut),
    };
    const lineNum = String(dialogueLine.index + 1).padStart(2, "0");
    const totalLines = String(DEMO_DIALOGUE_LINES.length).padStart(2, "0");
    subtitle = interpolate(pick(DEMO_EXTRA_COPY.dialogueSubtitle, locale), {
      speaker: dialogueLine.speakerName,
      line: lineNum,
      total: totalLines,
    });
  }

  return {
    timeSec,
    durationSec: DEMO_MOVIE_DURATION_SEC,
    progress: clamp01(timeSec / DEMO_MOVIE_DURATION_SEC),
    finished,
    beatIndex: beat.index,
    beatId: beat.id,
    beatCode: beat.code,
    beatTitle: beat.title,
    beatProgress,
    subtitle,
    speechBubble,
    letterboxPx,
    transitionAlpha: clamp01(transitionAlpha),
    cameraShake,
    flashAlpha,
    elevatorMusicActive,
    calmMeter: {
      visible: calmVisible,
      pct: targetCalmPct,
      displayPct,
      hitFlash,
      damagePopAlpha,
      overloaded,
      explosionProgress,
    },
    newspaper: {
      visible: newspaperVisible,
      zoom: newspaperZoom,
      panelId,
      panelEnter,
      pageTurnProgress,
      crumple,
      foldProgress,
      sectionTitle: panelCopy.section,
      headline: panelCopy.headline,
      subtext: panelCopy.subtext,
    },
    cabin: {
      active: true,
      breathPx: Math.sin(timeSec * 3.4) * 1,
      cloudOffsetPx: (timeSec * 52) % 240,
      bankAngleDeg,
      glassSlideProgress,
      catalogFlyProgress,
      pavelMood,
      evaMood,
      sweatDropProgress,
      eyesNarrowed,
      foreheadVeinPulse,
      rightEyeTwitch,
      spyExclamationAlpha,
      evaGlassesLowered,
      evaStormCloudAlpha,
      mustacheGlint,
      pavelTurnToCockpit,
      pilotWave,
      sunglassesDrop,
      activeSpeaker,
      mouthOpen,
      dialogueIndex: dialogueLine ? dialogueLine.index : -1,
      dialogueCount: DEMO_DIALOGUE_LINES.length,
    },
  };
}

/**
 * Returns audio cues whose trigger timestamps were crossed during forward playback
 * in the half-open interval (prevTimeSec, nextTimeSec].
 */
export function collectDemoAudioCues(prevTimeSec: number, nextTimeSec: number): DemoAudioCueId[] {
  if (!Number.isFinite(prevTimeSec) || !Number.isFinite(nextTimeSec)) return [];
  if (nextTimeSec <= prevTimeSec) return [];
  const fired: DemoAudioCueId[] = [];
  for (const item of DEMO_AUDIO_CUES) {
    if (prevTimeSec < item.timeSec && nextTimeSec >= item.timeSec) {
      fired.push(item.cue);
    }
  }
  return fired;
}

export interface ParachuteArrivalState {
  readonly active: boolean;
  readonly liftPx: number;
  readonly swayDeg: number;
  readonly shadowScale: number;
  readonly canopyAlpha: number;
}

/**
 * Pure interpolation helper for General Pavel's live Mission 1 parachute arrival.
 * Counts remaining drop time `remainingSec` down from `durationSec` to `0`.
 */
export function computeParachuteArrivalState(
  remainingSec: number,
  durationSec = 1.35,
): ParachuteArrivalState {
  if (!Number.isFinite(remainingSec) || remainingSec <= 0 || durationSec <= 0) {
    return {
      active: false,
      liftPx: 0,
      swayDeg: 0,
      shadowScale: 1,
      canopyAlpha: 0,
    };
  }
  const t = clamp01(remainingSec / durationSec); // 1 at start, 0 at touchdown
  const progress = 1 - t;
  const liftPx = Math.round(Math.pow(t, 1.35) * 210);
  const swayDeg = Math.sin(progress * Math.PI * 3.5) * 8 * t;
  const shadowScale = 0.36 + 0.64 * progress;
  return {
    active: true,
    liftPx,
    swayDeg,
    shadowScale,
    canopyAlpha: 1,
  };
}
