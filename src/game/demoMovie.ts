import { getLocale, interpolate, pick, type Locale } from "./i18n";
import { DEMO_BEATS_COPY, DEMO_DIALOGUE_TEXT, DEMO_EXTRA_COPY, DEMO_SPEAKERS } from "./i18n/demo";

export type DemoBeatId =
  "flight" | "newspaper" | "eva_dialogue" | "flannel_jump" | "parachute" | "touchdown";

export type DemoAudioCueId =
  | "jet_start"
  | "page_turn"
  | "headline_sting"
  | "voice_pavel"
  | "voice_eva"
  | "flannel_zip"
  | "door_open"
  | "chute_snap"
  | "touchdown"
  | "fanfare";

export type DemoSpeakerId = "pavel" | "eva";
export type EvaMood = "calm" | "worried" | "scolding" | "exasperated" | "sigh";
export type PavelMood = "calm" | "stern" | "flannel";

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
  readonly mugSip?: boolean;
  readonly paperWave?: boolean;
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
  readonly plane: {
    readonly xNorm: number;
    readonly yNorm: number;
    readonly bobPx: number;
    readonly pitchDeg: number;
    readonly zoom: number;
    readonly cloudSpeed: number;
  };
  readonly cabin: {
    readonly active: boolean;
    readonly breathPx: number;
    readonly steamPhase: number;
    readonly pageTurn: number;
    readonly newspaperZoom: number;
    readonly headlineReveal: number;
    readonly glassesGlint: number;
    readonly flannelSwap: number;
    readonly doorOpen: number;
    readonly windStrength: number;
    readonly leapProgress: number;
    readonly pavelMood: PavelMood;
    readonly evaMood: EvaMood;
    readonly activeSpeaker: DemoSpeakerId | null;
    readonly mouthOpen: boolean;
    readonly dialogueIndex: number;
    readonly dialogueCount: number;
    readonly dialogueElapsedSec: number;
    readonly dialogueDurationSec: number;
  };
  readonly sky: {
    readonly active: boolean;
    readonly freefallProgress: number;
    readonly chuteDeploy: number;
    readonly chuteBounce: number;
    readonly swayDeg: number;
    readonly altitudeMeters: number;
    readonly groundZoom: number;
    readonly reticleAlpha: number;
  };
  readonly landing: {
    readonly active: boolean;
    readonly descentPx: number;
    readonly dustBurst: number;
    readonly chuteDetach: number;
    readonly readyStance: number;
    readonly shibaPop: number;
    readonly titleStamp: number;
  };
}

export const DEMO_MOVIE_WIDTH = 480;
export const DEMO_MOVIE_HEIGHT = 270;

export const EVA_DIALOGUE_START_SEC = 9.2;
export const EVA_DIALOGUE_DURATION_SEC = 75.0;
export const EVA_DIALOGUE_END_SEC = EVA_DIALOGUE_START_SEC + EVA_DIALOGUE_DURATION_SEC; // 84.2

export const FLANNEL_JUMP_START_SEC = EVA_DIALOGUE_END_SEC; // 84.2
export const FLANNEL_JUMP_END_SEC = 88.4;
export const PARACHUTE_START_SEC = 88.4;
export const PARACHUTE_END_SEC = 92.6;
export const TOUCHDOWN_START_SEC = 92.6;
export const DEMO_MOVIE_DURATION_SEC = 95.5;

/**
 * 75-second comical cabin debate aboard Air Force One Czechia (OK-BYR) between
 * President Petr Pavel and First Lady Eva Pavlová about parachuting into Ukraine.
 * Spans [9.2s, 84.2s] with 18 alternating lines (~3.8s - 4.4s each).
 */
export const DEMO_DIALOGUE_LINES: readonly DemoDialogueLine[] = [
  {
    index: 0,
    startSec: 9.2,
    endSec: 13.0,
    speaker: "pavel",
    speakerName: "PETR PAVEL",
    text: "EVA, LOOK AT THIS! THEY ARE STEALING WASHING MACHINES IN UKRAINE!",
    pavelMood: "stern",
    evaMood: "calm",
    paperWave: true,
  },
  {
    index: 1,
    startSec: 13.0,
    endSec: 17.2,
    speaker: "eva",
    speakerName: "EVA PAVLOVA",
    text: "PETR, PUT THE PAPER DOWN. WE ARE FLYING TO A NATO SUMMIT IN BRUSSELS.",
    pavelMood: "stern",
    evaMood: "worried",
  },
  {
    index: 2,
    startSec: 17.2,
    endSec: 21.4,
    speaker: "pavel",
    speakerName: "PETR PAVEL",
    text: "BRUSSELS HAS CROISSANTS. UKRAINE NEEDS 155MM SHELLS AND ONE FLANNEL SHIRT.",
    pavelMood: "stern",
    evaMood: "worried",
  },
  {
    index: 3,
    startSec: 21.4,
    endSec: 25.8,
    speaker: "eva",
    speakerName: "EVA PAVLOVA",
    text: "YOU ARE THE PRESIDENT OF CZECHIA! YOU CANNOT JUMP OUT OF AIR FORCE ONE!",
    pavelMood: "calm",
    evaMood: "scolding",
  },
  {
    index: 4,
    startSec: 25.8,
    endSec: 30.0,
    speaker: "pavel",
    speakerName: "PETR PAVEL",
    text: "TECHNICALLY IT IS AN AIRBUS A319. AND I PACKED A VERY RELIABLE PARACHUTE.",
    pavelMood: "calm",
    evaMood: "exasperated",
    mugSip: true,
  },
  {
    index: 5,
    startSec: 30.0,
    endSec: 34.4,
    speaker: "eva",
    speakerName: "EVA PAVLOVA",
    text: "YOU PROMISED A QUIET STATE VISIT! NO MOTORCYCLES, NO SKYDIVING, NO TANKS!",
    pavelMood: "calm",
    evaMood: "scolding",
  },
  {
    index: 6,
    startSec: 34.4,
    endSec: 38.6,
    speaker: "pavel",
    speakerName: "PETR PAVEL",
    text: "I LEFT THE BMW BIKE AT HOME! I ONLY BROUGHT MY CZ BREN 2 AND AVIATORS.",
    pavelMood: "stern",
    evaMood: "exasperated",
  },
  {
    index: 7,
    startSec: 38.6,
    endSec: 43.0,
    speaker: "eva",
    speakerName: "EVA PAVLOVA",
    text: "IS THAT WHY MY SUITCASE WAS FULL OF AMMO CRATES INSTEAD OF MY SHOES?!",
    pavelMood: "calm",
    evaMood: "scolding",
  },
  {
    index: 8,
    startSec: 43.0,
    endSec: 47.0,
    speaker: "pavel",
    speakerName: "PETR PAVEL",
    text: "CZECH AMMUNITION INITIATIVE, DEAR. VERY TACTICAL CARRY-ON LUGGAGE.",
    pavelMood: "calm",
    evaMood: "exasperated",
  },
  {
    index: 9,
    startSec: 47.0,
    endSec: 51.4,
    speaker: "eva",
    speakerName: "EVA PAVLOVA",
    text: "PETR, BE SERIOUS! THERE ARE DRONES, ARTILLERY, AND GENERALS DOWN THERE!",
    pavelMood: "stern",
    evaMood: "worried",
  },
  {
    index: 10,
    startSec: 51.4,
    endSec: 55.6,
    speaker: "pavel",
    speakerName: "PETR PAVEL",
    text: "AND BRAVE UKRAINIANS HOLDING THE LINE FOR EUROPE. I CANNOT JUST WATCH.",
    pavelMood: "stern",
    evaMood: "worried",
  },
  {
    index: 11,
    startSec: 55.6,
    endSec: 60.0,
    speaker: "eva",
    speakerName: "EVA PAVLOVA",
    text: "SEND MORE HOWITZERS! DO NOT SEND MY HUSBAND OUT A HATCH AT 10,000 METERS!",
    pavelMood: "stern",
    evaMood: "scolding",
  },
  {
    index: 12,
    startSec: 60.0,
    endSec: 64.2,
    speaker: "pavel",
    speakerName: "PETR PAVEL",
    text: "THEIR 3-DAY PLAN IS ON DAY 1,400. SOMEONE HAS TO FILE THE PAPERWORK.",
    pavelMood: "stern",
    evaMood: "exasperated",
  },
  {
    index: 13,
    startSec: 64.2,
    endSec: 68.4,
    speaker: "eva",
    speakerName: "EVA PAVLOVA",
    text: "WHAT ABOUT PROTOCOL?! WHAT WILL I TELL THE PRESS CORPS BACK IN PRAGUE?!",
    pavelMood: "calm",
    evaMood: "exasperated",
  },
  {
    index: 14,
    startSec: 68.4,
    endSec: 72.4,
    speaker: "pavel",
    speakerName: "PETR PAVEL",
    text: "TELL THEM THE PRESIDENT STEPPED OUT FOR FRESH AIR AND SUNFLOWERS.",
    pavelMood: "calm",
    evaMood: "scolding",
  },
  {
    index: 15,
    startSec: 72.4,
    endSec: 76.6,
    speaker: "eva",
    speakerName: "EVA PAVLOVA",
    text: "PETR PAVEL! IF YOU RUIN THAT SUIT, YOU ARE SLEEPING ON THE COUCH!",
    pavelMood: "calm",
    evaMood: "scolding",
  },
  {
    index: 16,
    startSec: 76.6,
    endSec: 80.4,
    speaker: "pavel",
    speakerName: "PETR PAVEL",
    text: "SMART THINKING, EVA. THAT IS WHY I AM CHANGING INTO THE RED FLANNEL.",
    pavelMood: "stern",
    evaMood: "exasperated",
  },
  {
    index: 17,
    startSec: 80.4,
    endSec: 84.2,
    speaker: "eva",
    speakerName: "EVA PAVLOVA",
    text: "OH BOZE... AT LEAST CALL ME WHEN YOU LAND. AND DON'T FORGET YOUR SCARF!",
    pavelMood: "stern",
    evaMood: "sigh",
  },
] as const;

export const DEMO_MOVIE_BEATS: readonly DemoBeatSpec[] = [
  {
    index: 0,
    id: "flight",
    code: "01/06",
    title: "AIR FORCE ONE · CZECHIA",
    startSec: 0.0,
    endSec: 4.2,
    subtitle: "ALTITUDE 10,000 M · PRAGUE -> EASTERN FLANK",
  },
  {
    index: 1,
    id: "newspaper",
    code: "02/06",
    title: "MORNING BRIEFING",
    startSec: 4.2,
    endSec: EVA_DIALOGUE_START_SEC,
    subtitle: "HEADLINE: 'WASHING MACHINES STOLEN AT THE FRONT!'",
  },
  {
    index: 2,
    id: "eva_dialogue",
    code: "03/06",
    title: "EVA'S VETO (75S)",
    startSec: EVA_DIALOGUE_START_SEC,
    endSec: EVA_DIALOGUE_END_SEC,
    subtitle: "CABIN DEBATE · FIRST LADY EVA PAVLOVA VS. GENERAL PAVEL",
  },
  {
    index: 3,
    id: "flannel_jump",
    code: "04/06",
    title: "GOING FLANNEL",
    startSec: FLANNEL_JUMP_START_SEC,
    endSec: FLANNEL_JUMP_END_SEC,
    subtitle: "GENERAL PAVEL: 'HOLD MY PILSNER. TAKING THE SHORTCUT.'",
  },
  {
    index: 4,
    id: "parachute",
    code: "05/06",
    title: "HALO DROP · UKRAINE",
    startSec: PARACHUTE_START_SEC,
    endSec: PARACHUTE_END_SEC,
    subtitle: "CHUTE DEPLOYED · TARGETING UKRAINIAN CROSSROADS",
  },
  {
    index: 5,
    id: "touchdown",
    code: "06/06",
    title: "TOUCHDOWN",
    startSec: TOUCHDOWN_START_SEC,
    endSec: DEMO_MOVIE_DURATION_SEC,
    subtitle: "GENERAL PAVEL HAS LANDED · OPERATION: FLANNEL STORM",
  },
] as const;

interface CuePoint {
  readonly timeSec: number;
  readonly cue: DemoAudioCueId;
}

const DEMO_AUDIO_CUES: readonly CuePoint[] = [
  { timeSec: 0.05, cue: "jet_start" },
  { timeSec: 5.2, cue: "page_turn" },
  { timeSec: 6.4, cue: "headline_sting" },
  ...DEMO_DIALOGUE_LINES.map((line): CuePoint => ({
    timeSec: Number((line.startSec + 0.06).toFixed(2)),
    cue: line.speaker === "eva" ? "voice_eva" : "voice_pavel",
  })),
  { timeSec: FLANNEL_JUMP_START_SEC + 0.25, cue: "flannel_zip" },
  { timeSec: FLANNEL_JUMP_START_SEC + 2.0, cue: "door_open" },
  { timeSec: PARACHUTE_START_SEC + 1.4, cue: "chute_snap" },
  { timeSec: TOUCHDOWN_START_SEC + 0.05, cue: "touchdown" },
  { timeSec: TOUCHDOWN_START_SEC + 1.0, cue: "fanfare" },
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
  if (timeSec < EVA_DIALOGUE_START_SEC || timeSec >= EVA_DIALOGUE_END_SEC) return null;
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
  const last = DEMO_DIALOGUE_LINES[DEMO_DIALOGUE_LINES.length - 1];
  if (!last) return null;
  return {
    ...last,
    speakerName: pick(DEMO_SPEAKERS[last.speaker], locale),
    text: pick(DEMO_DIALOGUE_TEXT[last.index]!, locale),
  };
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
 * Pure, deterministic choreography state machine for the 16-bit Demo Movie:
 * 1. President Pavel flying in Czech Presidential Jet (OK-BYR)
 * 2. Reading newspaper in cabin & spotting washing-machine theft headline
 * 3. 75-second comical debate with First Lady Eva Pavlová who tries to stop him
 * 4. Swapping into Red Flannel + Aviators + CZ BREN 2 & jumping out the cabin door
 * 5. Skydiving & deploying blue-and-gold parachute over Ukraine
 * 6. Touchdown on the Ukrainian steppe ready for combat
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

  // Smooth cross-beat iris/scan transition pulse around hard scene cuts (4.2, 88.4, 92.6)
  // Note: cabin stays continuous from Newspaper -> Eva Dialogue -> Flannel Jump!
  const cuts = [4.2, PARACHUTE_START_SEC, TOUCHDOWN_START_SEC];
  let transitionAlpha = 0;
  for (const cut of cuts) {
    const dist = Math.abs(timeSec - cut);
    if (dist < 0.22) {
      transitionAlpha = Math.max(transitionAlpha, 1 - dist / 0.22);
    }
  }

  // Beat 1: Presidential Jet Exterior
  const flightT = segment(timeSec, 0.0, 4.2);
  const planeEnter = easeOutCubic(segment(timeSec, 0.0, 1.4));
  const planePush = easeInOutCubic(segment(timeSec, 2.7, 4.2));
  const planeXNorm = 0.22 + planeEnter * 0.28 + flightT * 0.08;
  const planeYNorm = 0.5 + Math.sin(timeSec * 2.3) * 0.015;

  // Beat 2, 3 & 4: Cabin Interior, Newspaper, 75s Eva Debate & Flannel Jump
  const cabinActive = timeSec >= 4.2 && timeSec < PARACHUTE_START_SEC;
  const pageTurn = easeInOutCubic(segment(timeSec, 5.1, 5.9));
  const newspaperZoomIn = easeOutCubic(segment(timeSec, 5.8, 6.5));
  const newspaperZoomOut = easeInOutCubic(segment(timeSec, 8.3, 8.95));
  const newspaperZoom = clamp01(newspaperZoomIn - newspaperZoomOut);
  const headlineReveal = easeOutCubic(segment(timeSec, 5.95, 6.75));

  const dialogueLine = resolveDialogueLine(timeSec, locale);
  const jumpLocal = timeSec - FLANNEL_JUMP_START_SEC;

  const glassesGlint =
    timeSec >= 7.6 && timeSec <= 8.5
      ? Math.sin(segment(timeSec, 7.6, 8.5) * Math.PI)
      : jumpLocal >= 1.0 && jumpLocal <= 1.8
        ? Math.sin(segment(jumpLocal, 1.0, 1.8) * Math.PI)
        : 0;
  const flannelSwap = easeOutCubic(
    segment(timeSec, FLANNEL_JUMP_START_SEC + 0.2, FLANNEL_JUMP_START_SEC + 1.3),
  );
  const doorOpen = easeOutCubic(
    segment(timeSec, FLANNEL_JUMP_START_SEC + 1.95, FLANNEL_JUMP_START_SEC + 2.95),
  );
  const windStrength = doorOpen > 0 ? 0.35 + doorOpen * 0.65 : 0;
  const leapProgress = easeInOutCubic(
    segment(timeSec, FLANNEL_JUMP_START_SEC + 3.25, FLANNEL_JUMP_END_SEC),
  );

  let pavelMood: PavelMood = "calm";
  let evaMood: EvaMood = "calm";
  if (flannelSwap >= 0.45) {
    pavelMood = "flannel";
    evaMood = doorOpen > 0.15 ? "exasperated" : "sigh";
  } else if (dialogueLine) {
    pavelMood = dialogueLine.pavelMood;
    evaMood = dialogueLine.evaMood;
  } else if (timeSec >= 7.3) {
    pavelMood = "stern";
    evaMood = "worried";
  }

  // Beat 5: Skydiving & Parachute Deployment
  const skyActive = timeSec >= PARACHUTE_START_SEC && timeSec < TOUCHDOWN_START_SEC;
  const freefallProgress = segment(timeSec, PARACHUTE_START_SEC, PARACHUTE_START_SEC + 1.4);
  const chuteDeploy = easeOutCubic(
    segment(timeSec, PARACHUTE_START_SEC + 1.4, PARACHUTE_START_SEC + 2.15),
  );
  const chuteBounce =
    timeSec >= PARACHUTE_START_SEC + 1.4 && timeSec <= PARACHUTE_START_SEC + 2.3
      ? Math.sin(
          segment(timeSec, PARACHUTE_START_SEC + 1.4, PARACHUTE_START_SEC + 2.3) * Math.PI * 2.5,
        ) *
        (1 - segment(timeSec, PARACHUTE_START_SEC + 1.4, PARACHUTE_START_SEC + 2.3))
      : 0;
  const altitudeMeters =
    timeSec < PARACHUTE_START_SEC
      ? 10000
      : timeSec < PARACHUTE_START_SEC + 1.4
        ? Math.round(10000 - freefallProgress * 6200)
        : timeSec < TOUCHDOWN_START_SEC
          ? Math.round(
              3800 *
                (1 -
                  easeInOutCubic(segment(timeSec, PARACHUTE_START_SEC + 1.4, TOUCHDOWN_START_SEC))),
            )
          : 0;

  // Beat 6: Touchdown
  const landingActive = timeSec >= TOUCHDOWN_START_SEC;
  const descentFrac =
    1 - easeOutCubic(segment(timeSec, TOUCHDOWN_START_SEC, TOUCHDOWN_START_SEC + 0.65));
  const dustBurst = segment(timeSec, TOUCHDOWN_START_SEC + 0.58, TOUCHDOWN_START_SEC + 1.6);
  const chuteDetach = easeOutCubic(
    segment(timeSec, TOUCHDOWN_START_SEC + 0.65, TOUCHDOWN_START_SEC + 1.75),
  );
  const readyStance = easeOutCubic(
    segment(timeSec, TOUCHDOWN_START_SEC + 0.7, TOUCHDOWN_START_SEC + 1.3),
  );
  const shibaPop = easeOutCubic(
    segment(timeSec, TOUCHDOWN_START_SEC + 1.15, TOUCHDOWN_START_SEC + 1.75),
  );
  const titleStamp = easeOutCubic(
    segment(timeSec, TOUCHDOWN_START_SEC + 1.35, TOUCHDOWN_START_SEC + 2.05),
  );

  // Subtle camera shake on dramatic beats (cabin door blow, chute snap, boot touchdown)
  const doorShake =
    jumpLocal >= 1.95 && jumpLocal <= 2.65 ? (1 - segment(jumpLocal, 1.95, 2.65)) * 0.55 : 0;
  const chuteShake =
    timeSec >= PARACHUTE_START_SEC + 1.4 && timeSec <= PARACHUTE_START_SEC + 1.95
      ? (1 - segment(timeSec, PARACHUTE_START_SEC + 1.4, PARACHUTE_START_SEC + 1.95)) * 0.75
      : 0;
  const landShake =
    timeSec >= TOUCHDOWN_START_SEC + 0.58 && timeSec <= TOUCHDOWN_START_SEC + 1.1
      ? (1 - segment(timeSec, TOUCHDOWN_START_SEC + 0.58, TOUCHDOWN_START_SEC + 1.1)) * 0.85
      : 0;
  const cameraShake = Math.max(doorShake, chuteShake, landShake);

  // Brief 16-bit flash on flannel transformation & parachute snap
  const flannelFlash =
    jumpLocal >= 0.45 && jumpLocal <= 0.75
      ? Math.sin(segment(jumpLocal, 0.45, 0.75) * Math.PI) * 0.45
      : 0;
  const chuteFlash =
    timeSec >= PARACHUTE_START_SEC + 1.4 && timeSec <= PARACHUTE_START_SEC + 1.65
      ? Math.sin(
          segment(timeSec, PARACHUTE_START_SEC + 1.4, PARACHUTE_START_SEC + 1.65) * Math.PI,
        ) * 0.38
      : 0;
  const flashAlpha = Math.max(flannelFlash, chuteFlash);

  // Letterbox slides open on Touchdown
  const letterboxPx = landingActive
    ? Math.round(
        18 *
          (1 -
            easeOutCubic(segment(timeSec, TOUCHDOWN_START_SEC + 0.7, TOUCHDOWN_START_SEC + 1.5))),
      )
    : 18;

  // Dynamic speech bubble across newspaper gasp, 75s Pavel-Eva debate, flannel leap, and HALO drop
  let speechBubble: DemoSpeechBubble | null = null;
  let activeSpeaker: DemoSpeakerId | null = null;
  let mouthOpen = false;
  let subtitle = beat.subtitle;

  if (dialogueLine) {
    const lineElapsed = timeSec - dialogueLine.startSec;
    const lineDur = dialogueLine.endSec - dialogueLine.startSec;
    const fadeIn = segment(lineElapsed, 0, 0.16);
    const fadeOut = 1 - segment(lineElapsed, lineDur - 0.18, lineDur) * 0.35;
    const revealFrac = segment(lineElapsed, 0, Math.min(0.95, lineDur * 0.34));
    const visibleChars = Math.max(
      1,
      Math.min(dialogueLine.text.length, Math.ceil(dialogueLine.text.length * revealFrac)),
    );
    activeSpeaker = dialogueLine.speaker;
    mouthOpen = lineElapsed < lineDur - 0.45 && Math.floor(timeSec * 8.5) % 2 === 0;
    speechBubble = {
      speakerId: dialogueLine.speaker,
      speaker: dialogueLine.speakerName,
      text: dialogueLine.text,
      visibleChars,
      alpha: clamp01(fadeIn * fadeOut),
    };
    const lineNum = String(dialogueLine.index + 1).padStart(2, "0");
    const totalLines = String(DEMO_DIALOGUE_LINES.length).padStart(2, "0");
    subtitle = interpolate(pick(DEMO_EXTRA_COPY.debateSubtitle, locale), {
      speaker: dialogueLine.speakerName,
      line: lineNum,
      total: totalLines,
    });
  } else if (timeSec >= 7.6 && timeSec < 9.0) {
    const text = pick(DEMO_EXTRA_COPY.bubbleWashers, locale);
    activeSpeaker = "pavel";
    mouthOpen = Math.floor(timeSec * 8.5) % 2 === 0;
    speechBubble = {
      speakerId: "pavel",
      speaker: pick(DEMO_SPEAKERS.pavel, locale),
      text,
      visibleChars: text.length,
      alpha: Math.min(1, segment(timeSec, 7.6, 7.85) * (1 - segment(timeSec, 8.75, 9.0) * 0.8)),
    };
  } else if (jumpLocal >= 2.15 && jumpLocal < 3.95) {
    const text = pick(DEMO_EXTRA_COPY.bubbleShortcut, locale);
    activeSpeaker = "pavel";
    mouthOpen = Math.floor(timeSec * 9) % 2 === 0;
    speechBubble = {
      speakerId: "pavel",
      speaker: pick(DEMO_SPEAKERS.pavel, locale),
      text,
      visibleChars: text.length,
      alpha: Math.min(1, segment(jumpLocal, 2.15, 2.4)),
    };
  } else if (timeSec >= PARACHUTE_START_SEC + 1.7 && timeSec < TOUCHDOWN_START_SEC - 0.4) {
    const text = pick(DEMO_EXTRA_COPY.bubbleAirmail, locale);
    activeSpeaker = "pavel";
    speechBubble = {
      speakerId: "pavel",
      speaker: pick(DEMO_SPEAKERS.pavel, locale),
      text,
      visibleChars: text.length,
      alpha: Math.min(1, segment(timeSec, PARACHUTE_START_SEC + 1.7, PARACHUTE_START_SEC + 1.95)),
    };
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
    plane: {
      xNorm: planeXNorm,
      yNorm: planeYNorm,
      bobPx: Math.sin(timeSec * 3.1) * 2.5,
      pitchDeg: Math.sin(timeSec * 1.9) * 1.6 - planePush * 1.5,
      zoom: 1 + planePush * 0.55,
      cloudSpeed: 1 + planePush * 0.6,
    },
    cabin: {
      active: cabinActive,
      breathPx: Math.sin(timeSec * 3.5) * 1,
      steamPhase: (timeSec * 1.8) % 1,
      pageTurn,
      newspaperZoom,
      headlineReveal,
      glassesGlint,
      flannelSwap,
      doorOpen,
      windStrength,
      leapProgress,
      pavelMood,
      evaMood,
      activeSpeaker,
      mouthOpen,
      dialogueIndex: dialogueLine ? dialogueLine.index : -1,
      dialogueCount: DEMO_DIALOGUE_LINES.length,
      dialogueElapsedSec:
        timeSec >= EVA_DIALOGUE_START_SEC
          ? Math.min(EVA_DIALOGUE_DURATION_SEC, Math.max(0, timeSec - EVA_DIALOGUE_START_SEC))
          : 0,
      dialogueDurationSec: EVA_DIALOGUE_DURATION_SEC,
    },
    sky: {
      active: skyActive,
      freefallProgress,
      chuteDeploy,
      chuteBounce,
      swayDeg:
        chuteDeploy > 0 ? Math.sin(timeSec * 3.2) * (9 * chuteDeploy) : Math.sin(timeSec * 14) * 3,
      altitudeMeters,
      groundZoom: easeInOutCubic(segment(timeSec, PARACHUTE_START_SEC + 1.5, TOUCHDOWN_START_SEC)),
      reticleAlpha: segment(timeSec, PARACHUTE_START_SEC + 2.1, PARACHUTE_START_SEC + 3.0),
    },
    landing: {
      active: landingActive,
      descentPx: Math.round(descentFrac * 150),
      dustBurst,
      chuteDetach,
      readyStance,
      shibaPop,
      titleStamp,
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
