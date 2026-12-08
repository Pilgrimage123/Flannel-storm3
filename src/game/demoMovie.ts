import { getLocale, interpolate, pick, type Locale } from "./i18n";
import {
  DEMO_BEATS_COPY,
  DEMO_DIALOGUE_TEXT,
  DEMO_EXTRA_COPY,
  DEMO_PANELS_COPY,
  DEMO_SPEAKERS,
} from "./i18n/demo";

export type DemoBeatId =
  | "cabin_headline"
  | "ekonomika"
  | "hlas_lidu"
  | "gastro"
  | "kultura_overload"
  | "turn_ukraine"
  | "armory_door"
  | "montage_workout"
  | "montage_gear_arsenal"
  | "ready_to_deploy";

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
  | "sunglasses_click"
  | "door_hiss"
  | "metal_riff"
  | "stat_blip"
  | "max_level_fanfare"
  | "suit_rip"
  | "robo_dress"
  | "boots_bum"
  | "vest_klik_klak"
  | "legendary_chime"
  | "mag_ck_cak"
  | "bass_drone"
  | "safety_klak";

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
  readonly act: 1 | 2;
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
  readonly style: "normal" | "fiery";
}

export type ArmorySubScene =
  "aisle" | "pushups" | "barbell" | "bike" | "suit_rip" | "robo_dress" | "arsenal" | "closeup";

export interface DemoCameraState {
  readonly zoom: number;
  readonly panX: number;
  readonly panY: number;
  readonly tiltDeg: number;
  readonly whipPanX: number;
  readonly vignette: number;
}

export interface DemoMovieState {
  readonly timeSec: number;
  readonly durationSec: number;
  readonly progress: number;
  readonly finished: boolean;
  readonly act: 1 | 2;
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
  readonly camera: DemoCameraState;
  readonly flashAlpha: number;
  readonly elevatorMusicActive: boolean;
  readonly calmMeter: {
    readonly visible: boolean;
    readonly enterProgress: number;
    readonly fillProgress: number;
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
    readonly pavelStandUpProgress: number;
    readonly evaBraceLean: number;
    readonly reactionCamProgress: number;
    readonly pavelBlink: number;
    readonly pavelEyeScanX: number;
    readonly pavelBrowFurrow: number;
    readonly paperFlutter: number;
    readonly radarSweepDeg: number;
    readonly bubblePhase: number;
    readonly dustPhase: number;
    readonly evaSipPhase: number;
    readonly pilotThrottlePhase: number;
  };
  readonly armory: {
    readonly active: boolean;
    readonly subScene: ArmorySubScene;
    readonly hudVisible: boolean;
    readonly diplomacyPct: number;
    readonly tacticalModePct: number;
    readonly hudDimmed: boolean;
    readonly readyToDeploy: boolean;
    readonly readyFlash: number;
    readonly aisleWalkProgress: number;
    readonly doorEnterProgress: number;
    readonly neonFlicker: number;
    readonly doorOpenProgress: number;
    readonly smokeAlpha: number;
    readonly pushupCount: number;
    readonly pushupPhase: number;
    readonly barbellLiftPhase: number;
    readonly bikeSpeed: number;
    readonly bikeFlameAlpha: number;
    readonly maxLevelAlpha: number;
    readonly suitRipProgress: number;
    readonly tieFlyProgress: number;
    readonly roboArmPhase: number;
    readonly bootsStompProgress: number;
    readonly vestSnapProgress: number;
    readonly patchLandProgress: number;
    readonly warpaintProgress: number;
    readonly hairCinkAlpha: number;
    readonly arsenalOpenProgress: number;
    readonly brenRaiseProgress: number;
    readonly brenAuraAlpha: number;
    readonly legendaryBannerAlpha: number;
    readonly magSlamProgress: number;
    readonly parachuteProgress: number;
    readonly mugSchnitzelProgress: number;
    readonly closeupZoom: number;
    readonly reflectionPhase: number;
    readonly safetyKlakAlpha: number;
    readonly jumpLightGreen: boolean;
    readonly jumpRampProgress: number;
    readonly metalMusicActive: boolean;
    readonly bassDroneActive: boolean;
  };
}

export const DEMO_MOVIE_WIDTH = 480;
export const DEMO_MOVIE_HEIGHT = 270;
export const DEMO_MOVIE_HD_WIDTH = 640;
export const DEMO_MOVIE_HD_HEIGHT = 360;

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
export const STANDUP_START_SEC = 51.8;

// Act 2: MÍSTNOST „NEDIPLOMATICKÁ ŘEŠENÍ“ – ARKÁDOVÁ MONTÁŽ (53.0s -> 95.0s)
export const ACT2_START_SEC = 53.0;
export const DOOR_OPEN_SEC = 56.2;
export const METAL_DROP_SEC = 58.4;
export const WORKOUT_START_SEC = 60.0;
export const BARBELL_START_SEC = 63.6;
export const BIKE_START_SEC = 67.2;
export const MAX_LEVEL_SEC = 69.8;
export const GEAR_START_SEC = 71.0;
export const SUIT_RIP_SEC = 71.5;
export const ROBO_DRESS_SEC = 73.2;
export const BOOTS_STOMP_SEC = 74.6;
export const VEST_SNAP_SEC = 75.6;
export const WARPAINT_CINK_SEC = 76.8;
export const ARSENAL_WALL_SEC = 78.0;
export const BREN_ACQUIRED_SEC = 79.6;
export const MAG_SLAM_SEC = 82.0;
export const PROPS_CLIP_SEC = 83.2;
export const CLOSEUP_START_SEC = 85.0;
export const FINAL_DIALOGUE_START_SEC = 86.0;
export const FINAL_DIALOGUE_END_SEC = 90.4;
export const SAFETY_KLAK_SEC = 90.6;
export const READY_DEPLOY_SEC = 90.8;
export const JUMP_RAMP_OPEN_SEC = 91.2;
export const DEMO_MOVIE_DURATION_SEC = 95.0;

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
  {
    index: 6,
    startSec: FINAL_DIALOGUE_START_SEC,
    endSec: FINAL_DIALOGUE_END_SEC,
    speaker: "pavel",
    speakerName: "PETR PAVEL",
    text: "Putin zaplatí za to, jak ublížil českému národu.",
    pavelMood: "sunglasses",
    evaMood: "bank_shock",
  },
] as const;

export const DEMO_MOVIE_BEATS: readonly DemoBeatSpec[] = [
  {
    index: 0,
    act: 1,
    id: "cabin_headline",
    code: "01/10",
    title: "INTERIÉR SPECIÁLU · DEN",
    startSec: 0.0,
    endSec: EKONOMIKA_START_SEC,
    subtitle: "TITULEK: „ČEŠI JSOU UŽ UNAVENÍ Z VÁLKY NA UKRAJINĚ“",
  },
  {
    index: 1,
    act: 1,
    id: "ekonomika",
    code: "02/10",
    title: "RUBRIKA EKONOMIKA · KLID 80 %",
    startSec: EKONOMIKA_START_SEC,
    endSec: HLAS_LIDU_START_SEC,
    subtitle: "VYSOKÉ CENY ROPY A PLYNU – NA CHALUPU SE LETOS JEDE NA KOLE!",
  },
  {
    index: 2,
    act: 1,
    id: "hlas_lidu",
    code: "03/10",
    title: "SLOUPEK HLAS LIDU · KLID 40 %",
    startSec: HLAS_LIDU_START_SEC,
    endSec: GASTRO_START_SEC,
    subtitle: "MARTINA (31): VÁLKA V TV JE NUDA! · TOMÁŠ (48): VYSBÍRANÉ HOUBY A GRILY!",
  },
  {
    index: 3,
    act: 1,
    id: "gastro",
    code: "04/10",
    title: "RUBRIKA GASTRO · KLID 15 %",
    startSec: GASTRO_START_SEC,
    endSec: KULTURA_START_SEC,
    subtitle: "ČECHŮM UŽ SE BORŠČ A VARENIKY ZAJÍDAJÍ! KRIZE SVÍČKOVÉ.",
  },
  {
    index: 4,
    act: 1,
    id: "kultura_overload",
    code: "05/10",
    title: "RUBRIKA KULTURA · OVERLOAD 0 %",
    startSec: KULTURA_START_SEC,
    endSec: DIALOGUE_START_SEC,
    subtitle: "ŠOK! POLINA OVLÁDLA SUPERSTAR A ZABÍRÁ MÍSTO PRAVÝM ČESKÝM SLOVÁKŮM!",
  },
  {
    index: 5,
    act: 1,
    id: "turn_ukraine",
    code: "06/10",
    title: "OTOČTE TO NA UKRAJINU · 90°",
    startSec: DIALOGUE_START_SEC,
    endSec: ACT2_START_SEC,
    subtitle: "PETR PAVEL: „I’LL BE BACK.“ · OPERATION: FLANNEL STORM",
  },
  {
    index: 6,
    act: 2,
    id: "armory_door",
    code: "07/10",
    title: "NEDIPLOMATICKÁ ŘEŠENÍ",
    startSec: ACT2_START_SEC,
    endSec: WORKOUT_START_SEC,
    subtitle: "PANCÉŘOVÉ DVEŘE · PŠŠŠT! · DIPLOMACIE: 0 %",
  },
  {
    index: 7,
    act: 2,
    id: "montage_workout",
    code: "08/10",
    title: "POSILOVÁNÍ · MAX LEVEL!",
    startSec: WORKOUT_START_SEC,
    endSec: GEAR_START_SEC,
    subtitle: "+10 STR · +25 STAMINA · MAX LEVEL!",
  },
  {
    index: 8,
    act: 2,
    id: "montage_gear_arsenal",
    code: "09/10",
    title: "PŘEVLÉKÁNÍ & CZ BREN 2",
    startSec: GEAR_START_SEC,
    endSec: CLOSEUP_START_SEC,
    subtitle: "LEGENDARY WEAPON ACQUIRED: CZ BREN 2 · ČK-ČAK!",
  },
  {
    index: 9,
    act: 2,
    id: "ready_to_deploy",
    code: "10/10",
    title: "READY TO DEPLOY!",
    startSec: CLOSEUP_START_SEC,
    endSec: DEMO_MOVIE_DURATION_SEC,
    subtitle: "KLAK! · READY TO DEPLOY!",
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

function buildMetalLoopCues(): CuePoint[] {
  const notes: CuePoint[] = [];
  // Aggressive 16-bit synth-metal chug during Act 2 montage (58.4s -> 84.9s) and finale (90.8s -> 92.9s)
  for (let t = METAL_DROP_SEC; t < CLOSEUP_START_SEC - 0.1; t += 0.18) {
    notes.push({ timeSec: Number(t.toFixed(2)), cue: "metal_riff" });
  }
  for (let t = READY_DEPLOY_SEC; t < DEMO_MOVIE_DURATION_SEC - 0.1; t += 0.18) {
    notes.push({ timeSec: Number(t.toFixed(2)), cue: "metal_riff" });
  }
  return notes;
}

function buildBassDroneCues(): CuePoint[] {
  const notes: CuePoint[] = [];
  for (let t = CLOSEUP_START_SEC; t < FINAL_DIALOGUE_END_SEC; t += 0.9) {
    notes.push({ timeSec: Number(t.toFixed(2)), cue: "bass_drone" });
  }
  return notes;
}

const DEMO_AUDIO_CUES: readonly CuePoint[] = [
  ...buildElevatorLoopCues(),
  ...buildMetalLoopCues(),
  ...buildBassDroneCues(),
  { timeSec: HEADLINE_ZOOM_START_SEC + 0.02, cue: "headline_sting" },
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
  // Act 2 SFX
  { timeSec: DOOR_OPEN_SEC, cue: "door_hiss" },
  { timeSec: WORKOUT_START_SEC + 0.55, cue: "stat_blip" },
  { timeSec: WORKOUT_START_SEC + 1.45, cue: "stat_blip" },
  { timeSec: WORKOUT_START_SEC + 2.35, cue: "stat_blip" },
  { timeSec: MAX_LEVEL_SEC, cue: "max_level_fanfare" },
  { timeSec: SUIT_RIP_SEC, cue: "suit_rip" },
  { timeSec: ROBO_DRESS_SEC + 0.1, cue: "robo_dress" },
  { timeSec: ROBO_DRESS_SEC + 0.75, cue: "robo_dress" },
  { timeSec: BOOTS_STOMP_SEC, cue: "boots_bum" },
  { timeSec: VEST_SNAP_SEC, cue: "vest_klik_klak" },
  { timeSec: WARPAINT_CINK_SEC + 0.15, cue: "mustache_cink" },
  { timeSec: BREN_ACQUIRED_SEC, cue: "legendary_chime" },
  { timeSec: MAG_SLAM_SEC, cue: "mag_ck_cak" },
  { timeSec: PROPS_CLIP_SEC + 0.25, cue: "vest_klik_klak" },
  { timeSec: FINAL_DIALOGUE_START_SEC + 0.08, cue: "voice_pavel" },
  { timeSec: SAFETY_KLAK_SEC, cue: "safety_klak" },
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

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function computeCameraState(
  timeSec: number,
  act: 1 | 2,
  subScene: ArmorySubScene,
  hitFlash: number,
): DemoCameraState {
  if (act === 1) {
    let zoom = 1;
    let panX = 0;
    let panY = 0;
    let tiltDeg = 0;
    const whipPanX = 0;
    let vignette = 0.14;

    if (timeSec < HEADLINE_ZOOM_START_SEC) {
      const p = easeInOutCubic(segment(timeSec, 0, HEADLINE_ZOOM_START_SEC));
      zoom = lerp(1.0, 1.055, p);
      panX = lerp(-12, -2, p);
      vignette = lerp(0.14, 0.18, p);
    } else if (timeSec < DIALOGUE_START_SEC) {
      const settle = easeOutCubic(
        segment(timeSec, HEADLINE_ZOOM_START_SEC, HEADLINE_ZOOM_START_SEC + 0.55),
      );
      zoom = lerp(1.055, 1.0, settle) + hitFlash * 0.04;
      panX = lerp(-2, 0, settle);
      vignette = lerp(0.18, 0.22, settle);
    } else if (timeSec < BANK_90_SEC) {
      const enterDial = easeInOutCubic(
        segment(timeSec, DIALOGUE_START_SEC, DIALOGUE_START_SEC + 0.35),
      );
      zoom = lerp(1.0, 1.04, enterDial);
      if (timeSec < 34.0) {
        panX = lerp(0, -14, enterDial);
      } else if (timeSec < CINK_TURN_SEC) {
        panX = lerp(-14, 14, easeInOutCubic(segment(timeSec, 34.0, 34.4)));
      } else if (timeSec < 42.0) {
        panX = lerp(14, -14, easeInOutCubic(segment(timeSec, CINK_TURN_SEC, CINK_TURN_SEC + 0.4)));
      } else {
        panX = lerp(-14, 22, easeInOutCubic(segment(timeSec, 42.0, 42.38)));
      }
      vignette = lerp(0.22, 0.2, enterDial);
    } else if (timeSec < SUNGLASSES_DROP_SEC) {
      const rollIn = easeOutCubic(segment(timeSec, BANK_90_SEC, BANK_90_SEC + 0.6));
      const settle = easeInOutCubic(segment(timeSec, BANK_90_SEC + 0.6, BANK_90_SEC + 2.2));
      tiltDeg = lerp(0, -14, rollIn) + lerp(0, 9, settle);
      zoom = 1.04 + rollIn * 0.04 - settle * 0.04;
      if (timeSec < 44.2) {
        panX = lerp(22, 0, easeInOutCubic(segment(timeSec, BANK_90_SEC, BANK_90_SEC + 0.5)));
      } else if (timeSec < 48.4) {
        panX = lerp(0, 14, easeInOutCubic(segment(timeSec, 44.2, 44.6)));
      } else {
        panX = lerp(14, 0, easeInOutCubic(segment(timeSec, 48.4, SUNGLASSES_DROP_SEC)));
      }
      vignette = 0.26;
    } else if (timeSec < STANDUP_START_SEC) {
      const push = easeOutCubic(segment(timeSec, SUNGLASSES_DROP_SEC, SUNGLASSES_DROP_SEC + 1.0));
      zoom = lerp(1.04, 1.18, push);
      panX = lerp(0, -48, push);
      panY = lerp(0, -8, push);
      tiltDeg = lerp(-5, -2, push);
      vignette = lerp(0.26, 0.36, push);
    } else {
      const stand = easeInOutCubic(segment(timeSec, STANDUP_START_SEC, ACT2_START_SEC));
      zoom = lerp(1.18, 1.04, stand);
      panX = lerp(-48, 0, stand);
      panY = lerp(-8, 4, stand);
      tiltDeg = lerp(-2, 0, stand);
      vignette = lerp(0.36, 0.24, stand);
    }
    return { zoom, panX, panY, tiltDeg, whipPanX, vignette };
  }

  // Act 2 Cinematography
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let tiltDeg = 0;
  let whipPanX = 0;
  let vignette = 0.22;

  const whipCuts: ReadonlyArray<readonly [number, number]> = [
    [WORKOUT_START_SEC, 1],
    [BARBELL_START_SEC, -1],
    [BIKE_START_SEC, 1],
    [GEAR_START_SEC, -1],
    [ARSENAL_WALL_SEC, 1],
  ];
  for (const [cut, dir] of whipCuts) {
    if (timeSec >= cut && timeSec < cut + 0.2) {
      const wp = 1 - easeOutCubic(segment(timeSec, cut, cut + 0.2));
      whipPanX = dir * 110 * wp;
    }
  }

  if (subScene === "aisle") {
    const approach = easeInOutCubic(segment(timeSec, ACT2_START_SEC, DOOR_OPEN_SEC));
    const enter = easeInOutCubic(segment(timeSec, DOOR_OPEN_SEC + 1.1, WORKOUT_START_SEC));
    zoom = lerp(1.0, 1.14, approach) + lerp(0, 0.24, enter);
    panY = lerp(8, -4, approach) + lerp(0, -10, enter);
    vignette = lerp(0.24, 0.3, approach) + lerp(0, 0.14, enter);
  } else if (subScene === "pushups") {
    const p = easeOutCubic(segment(timeSec, WORKOUT_START_SEC, BARBELL_START_SEC));
    zoom = lerp(1.0, 1.08, p);
    panY = 8;
    tiltDeg = -1.5;
  } else if (subScene === "barbell") {
    const p = easeOutCubic(segment(timeSec, BARBELL_START_SEC, BIKE_START_SEC));
    zoom = lerp(1.02, 1.09, p);
    tiltDeg = 1.5;
  } else if (subScene === "bike") {
    const p = easeOutCubic(segment(timeSec, BIKE_START_SEC, MAX_LEVEL_SEC));
    const maxPunch = easeOutCubic(segment(timeSec, MAX_LEVEL_SEC, GEAR_START_SEC));
    zoom = lerp(1.02, 1.09, p) + maxPunch * 0.08;
    vignette = 0.28 + maxPunch * 0.14;
  } else if (subScene === "suit_rip") {
    const p = easeOutCubic(segment(timeSec, SUIT_RIP_SEC, ROBO_DRESS_SEC));
    zoom = lerp(1.04, 1.12, p);
    panX = lerp(-12, 12, p);
  } else if (subScene === "robo_dress") {
    // Vertical hero tilt-up from combat boots -> tactical vest -> patches & war-paint visor
    const p = easeInOutCubic(segment(timeSec, ROBO_DRESS_SEC, ARSENAL_WALL_SEC));
    zoom = lerp(1.22, 1.24, p);
    panY = lerp(36, -28, p);
    vignette = 0.3;
  } else if (subScene === "arsenal") {
    const pull = easeOutCubic(segment(timeSec, ARSENAL_WALL_SEC, BREN_ACQUIRED_SEC));
    const punch = easeOutCubic(segment(timeSec, BREN_ACQUIRED_SEC, CLOSEUP_START_SEC));
    zoom = lerp(1.12, 1.02, pull) + punch * 0.12;
    vignette = 0.25 + punch * 0.14;
  } else {
    // Sergio Leone slow dolly-in -> pullback on Jump Ramp open!
    const dolly = easeInOutCubic(segment(timeSec, CLOSEUP_START_SEC, SAFETY_KLAK_SEC));
    const rampPull = easeOutCubic(segment(timeSec, JUMP_RAMP_OPEN_SEC, DEMO_MOVIE_DURATION_SEC));
    zoom = lerp(1.0, 1.18, dolly) - rampPull * 0.14;
    vignette = lerp(0.25, 0.58, dolly) - rampPull * 0.18;
  }

  return { zoom, panX, panY, tiltDeg, whipPanX, vignette };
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

  // Subtle arcade scan pulse when jumping between newspaper columns or montage cuts
  // (HEADLINE_ZOOM_START_SEC uses a crisp white headlineFlash instead of a competing dark dip)
  const panelCuts = [
    EKONOMIKA_START_SEC,
    HLAS_LIDU_START_SEC,
    TOMAS_PANEL_START_SEC,
    GASTRO_START_SEC,
    KULTURA_START_SEC,
    PAPER_FOLD_SEC,
    ACT2_START_SEC,
    WORKOUT_START_SEC,
    BARBELL_START_SEC,
    BIKE_START_SEC,
    GEAR_START_SEC,
    ROBO_DRESS_SEC,
    ARSENAL_WALL_SEC,
    CLOSEUP_START_SEC,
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

  // PREZIDENTSKÝ KLID (Presidential Calm) gauge state with snappy arcade entrance & segment power-up
  const calmVisible = timeSec >= CALM_METER_START_SEC && timeSec < DIALOGUE_START_SEC;
  const calmEnterProgress = calmVisible
    ? easeOutCubic(segment(timeSec, CALM_METER_START_SEC, CALM_METER_START_SEC + 0.28))
    : 0;
  const calmFillProgress = calmVisible
    ? easeOutCubic(segment(timeSec, CALM_METER_START_SEC + 0.05, CALM_METER_START_SEC + 0.42))
    : 0;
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

  // Act 2 camera shakes
  const act2ShakePoints: ReadonlyArray<readonly [number, number, number]> = [
    [DOOR_OPEN_SEC, 0.45, 0.55],
    [MAX_LEVEL_SEC, 0.55, 0.85],
    [SUIT_RIP_SEC, 0.35, 0.65],
    [BOOTS_STOMP_SEC, 0.4, 0.75],
    [VEST_SNAP_SEC, 0.25, 0.4],
    [BREN_ACQUIRED_SEC, 0.45, 0.7],
    [MAG_SLAM_SEC, 0.28, 0.5],
    [SAFETY_KLAK_SEC, 0.32, 0.55],
  ];
  let act2Shake = 0;
  for (const [start, dur, amp] of act2ShakePoints) {
    if (timeSec >= start && timeSec <= start + dur) {
      act2Shake = Math.max(act2Shake, (1 - (timeSec - start) / dur) * amp);
    }
  }
  const cameraShake = Math.max(
    hitShake,
    overloadShake,
    foldShake,
    bankShake,
    glassesClickShake,
    act2Shake,
  );

  // Brief flash on headline zoom, overload explosion, sunglasses click, and Act 2 montage cuts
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

  const act2FlashPoints: ReadonlyArray<readonly [number, number, number]> = [
    [METAL_DROP_SEC, 0.28, 0.55],
    [WORKOUT_START_SEC, 0.22, 0.45],
    [BARBELL_START_SEC, 0.22, 0.45],
    [BIKE_START_SEC, 0.22, 0.45],
    [MAX_LEVEL_SEC, 0.35, 0.65],
    [GEAR_START_SEC, 0.22, 0.45],
    [ARSENAL_WALL_SEC, 0.22, 0.45],
    [BREN_ACQUIRED_SEC, 0.4, 0.7],
    [READY_DEPLOY_SEC, 0.35, 0.65],
  ];
  let act2Flash = 0;
  for (const [start, dur, amp] of act2FlashPoints) {
    if (timeSec >= start && timeSec <= start + dur) {
      act2Flash = Math.max(
        act2Flash,
        Math.sin(segment(timeSec, start, start + dur) * Math.PI) * amp,
      );
    }
  }
  const flashAlpha = Math.max(headlineFlash, overloadFlash, clickFlash, act2Flash);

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
    const isFiery = beat.act === 2;
    speechBubble = {
      speakerId: dialogueLine.speaker,
      speaker: dialogueLine.speakerName,
      text: dialogueLine.text,
      visibleChars,
      alpha: clamp01(fadeIn * fadeOut),
      style: isFiery ? "fiery" : "normal",
    };
    const lineNum = String(dialogueLine.index + 1).padStart(2, "0");
    const totalLines = String(DEMO_DIALOGUE_LINES.length).padStart(2, "0");
    subtitle = isFiery
      ? interpolate(pick(DEMO_EXTRA_COPY.act2DialogueSubtitle, locale), {
          speaker: dialogueLine.speakerName,
        })
      : interpolate(pick(DEMO_EXTRA_COPY.dialogueSubtitle, locale), {
          speaker: dialogueLine.speakerName,
          line: lineNum,
          total: totalLines,
        });
  }

  // Act 2 Armory Montage State
  const armoryActive = timeSec >= ACT2_START_SEC;
  let subScene: ArmorySubScene = "aisle";
  if (timeSec >= CLOSEUP_START_SEC) subScene = "closeup";
  else if (timeSec >= ARSENAL_WALL_SEC) subScene = "arsenal";
  else if (timeSec >= ROBO_DRESS_SEC) subScene = "robo_dress";
  else if (timeSec >= GEAR_START_SEC) subScene = "suit_rip";
  else if (timeSec >= BIKE_START_SEC) subScene = "bike";
  else if (timeSec >= BARBELL_START_SEC) subScene = "barbell";
  else if (timeSec >= WORKOUT_START_SEC) subScene = "pushups";

  let tacticalModePct = 0;
  if (timeSec >= BREN_ACQUIRED_SEC) {
    tacticalModePct = Math.round(
      80 + 20 * easeOutCubic(segment(timeSec, BREN_ACQUIRED_SEC, CLOSEUP_START_SEC - 0.5)),
    );
  } else if (timeSec >= GEAR_START_SEC) {
    tacticalModePct = Math.round(45 + 35 * segment(timeSec, GEAR_START_SEC, ARSENAL_WALL_SEC));
  } else if (timeSec >= WORKOUT_START_SEC) {
    tacticalModePct = Math.round(45 * segment(timeSec, WORKOUT_START_SEC, GEAR_START_SEC));
  }

  const metalMusicActive =
    (timeSec >= METAL_DROP_SEC && timeSec < CLOSEUP_START_SEC) || timeSec >= READY_DEPLOY_SEC;
  const bassDroneActive = timeSec >= CLOSEUP_START_SEC && timeSec < SAFETY_KLAK_SEC;
  const camera = computeCameraState(timeSec, beat.act, subScene, hitFlash);

  return {
    timeSec,
    durationSec: DEMO_MOVIE_DURATION_SEC,
    progress: clamp01(timeSec / DEMO_MOVIE_DURATION_SEC),
    finished,
    act: beat.act,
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
    camera,
    flashAlpha,
    elevatorMusicActive,
    calmMeter: {
      visible: calmVisible,
      enterProgress: calmEnterProgress,
      fillProgress: calmFillProgress,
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
      active: !armoryActive,
      breathPx: Math.sin(timeSec * 1.75) * 1.1,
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
      pavelStandUpProgress: easeInOutCubic(segment(timeSec, STANDUP_START_SEC, ACT2_START_SEC)),
      evaBraceLean: easeOutCubic(segment(timeSec, BANK_90_SEC, BANK_90_SEC + 0.7)),
      reactionCamProgress:
        timeSec >= EKONOMIKA_START_SEC && timeSec < PAPER_FOLD_SEC
          ? easeOutCubic(segment(timeSec, EKONOMIKA_START_SEC, EKONOMIKA_START_SEC + 0.45)) *
            (1 - segment(timeSec, PAPER_FOLD_SEC - 0.35, PAPER_FOLD_SEC))
          : 0,
      // Natural periodic blink centered around t=1.15s (0.14s smooth close/open) and every 3.4s
      pavelBlink: (() => {
        const cycle = (timeSec + 2.32) % 3.4;
        if (cycle >= 0 && cycle < 0.14) {
          return Math.sin((cycle / 0.14) * Math.PI);
        }
        return 0;
      })(),
      // Realistic saccadic newspaper reading: smooth left->right glide over 0.85s then quick return
      pavelEyeScanX: (() => {
        if (timeSec >= HEADLINE_ZOOM_START_SEC) return 0;
        const lineCycle = (timeSec % 0.95) / 0.95;
        if (lineCycle < 0.82) {
          return lerp(-1, 1, lineCycle / 0.82);
        }
        return lerp(1, -1, easeOutCubic((lineCycle - 0.82) / 0.18));
      })(),
      // Subtle skeptical brow furrow right as Pavel spots the headline (2.35s -> 2.80s)
      pavelBrowFurrow:
        timeSec >= 2.35 && timeSec < DIALOGUE_START_SEC
          ? easeOutCubic(segment(timeSec, 2.35, 2.75))
          : 0,
      paperFlutter: Math.sin(timeSec * 3.1) * 0.65 + Math.cos(timeSec * 5.3) * 0.35,
      radarSweepDeg: (timeSec * 120) % 360,
      bubblePhase: (timeSec * 0.8) % 1,
      dustPhase: (timeSec * 0.12) % 1,
      // Choreographed relaxed sip gesture during establishing shot (0.65s -> 2.15s)
      evaSipPhase: (() => {
        if (timeSec >= DIALOGUE_START_SEC) return 0;
        const sipIn = easeInOutCubic(segment(timeSec, 0.65, 1.1));
        const sipOut = easeInOutCubic(segment(timeSec, 1.6, 2.15));
        return clamp01(sipIn * (1 - sipOut));
      })(),
      // Subtle captain hand adjustment on cockpit throttle quadrant (0.9s -> 2.1s)
      pilotThrottlePhase:
        Math.sin(segment(timeSec, 0.9, 2.1) * Math.PI) * (timeSec >= 0.9 && timeSec <= 2.1 ? 1 : 0),
    },
    armory: {
      active: armoryActive,
      subScene,
      hudVisible: timeSec >= METAL_DROP_SEC,
      diplomacyPct: 0,
      tacticalModePct,
      hudDimmed: timeSec >= CLOSEUP_START_SEC && timeSec < READY_DEPLOY_SEC,
      readyToDeploy: timeSec >= READY_DEPLOY_SEC,
      readyFlash: timeSec >= READY_DEPLOY_SEC ? 0.5 + 0.5 * Math.sin(timeSec * 18) : 0,
      aisleWalkProgress: easeOutCubic(segment(timeSec, ACT2_START_SEC, DOOR_OPEN_SEC - 0.15)),
      doorEnterProgress: easeInOutCubic(segment(timeSec, DOOR_OPEN_SEC + 1.15, WORKOUT_START_SEC)),
      neonFlicker:
        0.86 + 0.14 * Math.sin(timeSec * 13) - (Math.sin(timeSec * 19) > 0.92 ? 0.32 : 0),
      doorOpenProgress: easeInOutCubic(segment(timeSec, DOOR_OPEN_SEC, DOOR_OPEN_SEC + 1.35)),
      smokeAlpha:
        easeOutCubic(segment(timeSec, DOOR_OPEN_SEC + 0.1, DOOR_OPEN_SEC + 0.9)) *
        (1 - easeInOutCubic(segment(timeSec, DOOR_OPEN_SEC + 1.6, WORKOUT_START_SEC - 0.2))),
      pushupCount:
        timeSec >= WORKOUT_START_SEC
          ? Math.min(
              50,
              Math.floor(segment(timeSec, WORKOUT_START_SEC, BARBELL_START_SEC - 0.2) * 50),
            )
          : 0,
      pushupPhase:
        timeSec >= WORKOUT_START_SEC
          ? 0.5 - 0.5 * Math.cos((timeSec - WORKOUT_START_SEC) * Math.PI * 9)
          : 0,
      barbellLiftPhase:
        timeSec >= BARBELL_START_SEC
          ? 0.5 - 0.5 * Math.cos((timeSec - BARBELL_START_SEC) * Math.PI * 2.4)
          : 0,
      bikeSpeed:
        timeSec >= BIKE_START_SEC
          ? easeInOutCubic(segment(timeSec, BIKE_START_SEC, MAX_LEVEL_SEC))
          : 0,
      bikeFlameAlpha:
        timeSec >= BIKE_START_SEC + 0.6
          ? easeOutCubic(segment(timeSec, BIKE_START_SEC + 0.6, BIKE_START_SEC + 1.4))
          : 0,
      maxLevelAlpha:
        timeSec >= MAX_LEVEL_SEC && timeSec < GEAR_START_SEC
          ? easeOutCubic(segment(timeSec, MAX_LEVEL_SEC, MAX_LEVEL_SEC + 0.25))
          : 0,
      suitRipProgress: easeOutCubic(segment(timeSec, SUIT_RIP_SEC, SUIT_RIP_SEC + 0.85)),
      tieFlyProgress: easeOutCubic(segment(timeSec, SUIT_RIP_SEC + 0.2, ROBO_DRESS_SEC - 0.1)),
      roboArmPhase: timeSec >= ROBO_DRESS_SEC ? ((timeSec - ROBO_DRESS_SEC) * 1.8) % 1 : 0,
      bootsStompProgress: easeOutCubic(segment(timeSec, BOOTS_STOMP_SEC, BOOTS_STOMP_SEC + 0.4)),
      vestSnapProgress: easeOutCubic(segment(timeSec, VEST_SNAP_SEC, VEST_SNAP_SEC + 0.4)),
      patchLandProgress: easeOutCubic(segment(timeSec, VEST_SNAP_SEC + 0.35, WARPAINT_CINK_SEC)),
      warpaintProgress: easeOutCubic(
        segment(timeSec, WARPAINT_CINK_SEC - 0.35, WARPAINT_CINK_SEC + 0.2),
      ),
      hairCinkAlpha:
        timeSec >= WARPAINT_CINK_SEC && timeSec <= WARPAINT_CINK_SEC + 0.9
          ? Math.sin(segment(timeSec, WARPAINT_CINK_SEC, WARPAINT_CINK_SEC + 0.9) * Math.PI)
          : 0,
      arsenalOpenProgress: easeOutCubic(segment(timeSec, ARSENAL_WALL_SEC, ARSENAL_WALL_SEC + 0.8)),
      brenRaiseProgress: easeOutCubic(
        segment(timeSec, BREN_ACQUIRED_SEC - 0.4, BREN_ACQUIRED_SEC + 0.4),
      ),
      brenAuraAlpha:
        timeSec >= BREN_ACQUIRED_SEC
          ? easeOutCubic(segment(timeSec, BREN_ACQUIRED_SEC, BREN_ACQUIRED_SEC + 0.35))
          : 0,
      legendaryBannerAlpha:
        timeSec >= BREN_ACQUIRED_SEC && timeSec < MAG_SLAM_SEC + 0.4
          ? easeOutCubic(segment(timeSec, BREN_ACQUIRED_SEC, BREN_ACQUIRED_SEC + 0.25))
          : 0,
      magSlamProgress: easeOutCubic(segment(timeSec, MAG_SLAM_SEC, MAG_SLAM_SEC + 0.45)),
      parachuteProgress: easeOutCubic(segment(timeSec, PROPS_CLIP_SEC, PROPS_CLIP_SEC + 0.6)),
      mugSchnitzelProgress: easeOutCubic(
        segment(timeSec, PROPS_CLIP_SEC + 0.35, CLOSEUP_START_SEC),
      ),
      closeupZoom: easeOutCubic(segment(timeSec, CLOSEUP_START_SEC, CLOSEUP_START_SEC + 1.1)),
      reflectionPhase: (timeSec * 2.2) % 1,
      safetyKlakAlpha:
        timeSec >= SAFETY_KLAK_SEC && timeSec <= SAFETY_KLAK_SEC + 0.9
          ? Math.sin(segment(timeSec, SAFETY_KLAK_SEC, SAFETY_KLAK_SEC + 0.9) * Math.PI)
          : 0,
      jumpLightGreen: timeSec >= SAFETY_KLAK_SEC,
      jumpRampProgress: easeOutCubic(segment(timeSec, JUMP_RAMP_OPEN_SEC, DEMO_MOVIE_DURATION_SEC)),
      metalMusicActive,
      bassDroneActive,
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
