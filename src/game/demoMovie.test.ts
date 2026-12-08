import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  ACT2_START_SEC,
  ARSENAL_WALL_SEC,
  BANK_90_SEC,
  BARBELL_START_SEC,
  BIKE_START_SEC,
  BOOTS_STOMP_SEC,
  BREN_ACQUIRED_SEC,
  CALM_METER_START_SEC,
  CINK_TURN_SEC,
  CLOSEUP_START_SEC,
  collectDemoAudioCues,
  computeDemoMovieState,
  computeParachuteArrivalState,
  DEMO_DIALOGUE_LINES,
  DEMO_MOVIE_BEATS,
  DEMO_MOVIE_DURATION_SEC,
  DEMO_MOVIE_HD_HEIGHT,
  DEMO_MOVIE_HD_WIDTH,
  DIALOGUE_START_SEC,
  DOOR_OPEN_SEC,
  EKONOMIKA_START_SEC,
  FINAL_DIALOGUE_START_SEC,
  formatMovieClock,
  GASTRO_START_SEC,
  HEADLINE_ZOOM_START_SEC,
  HLAS_LIDU_START_SEC,
  JUMP_RAMP_OPEN_SEC,
  KULTURA_START_SEC,
  MAG_SLAM_SEC,
  MAX_LEVEL_SEC,
  METAL_DROP_SEC,
  OVERLOAD_HIT_SEC,
  PAPER_FOLD_SEC,
  READY_DEPLOY_SEC,
  ROBO_DRESS_SEC,
  SAFETY_KLAK_SEC,
  SPY_ALERT_SEC,
  STANDUP_START_SEC,
  SUIT_RIP_SEC,
  SUNGLASSES_DROP_SEC,
  TOMAS_PANEL_START_SEC,
  VEST_SNAP_SEC,
  WARPAINT_CINK_SEC,
  WORKOUT_START_SEC,
} from "./demoMovie";

describe("demo movie (Act 1 + Act 2) choreography timeline", () => {
  it("defines 10 contiguous story beats (6 Act 1 + 4 Act 2) spanning the full 95.0s duration", () => {
    assert.equal(DEMO_MOVIE_BEATS.length, 10);
    assert.equal(DEMO_MOVIE_BEATS[0]!.startSec, 0);
    for (let i = 1; i < DEMO_MOVIE_BEATS.length; i++) {
      assert.equal(DEMO_MOVIE_BEATS[i]!.startSec, DEMO_MOVIE_BEATS[i - 1]!.endSec);
    }
    for (let i = 0; i < 6; i++) {
      assert.equal(DEMO_MOVIE_BEATS[i]!.act, 1);
    }
    for (let i = 6; i < 10; i++) {
      assert.equal(DEMO_MOVIE_BEATS[i]!.act, 2);
    }
    assert.equal(DEMO_MOVIE_BEATS[5]!.endSec, ACT2_START_SEC);
    assert.equal(DEMO_MOVIE_BEATS[DEMO_MOVIE_BEATS.length - 1]!.endSec, DEMO_MOVIE_DURATION_SEC);
  });

  it("includes all 7 canonical dialogue lines across Act 1 and Act 2", () => {
    assert.equal(DEMO_DIALOGUE_LINES.length, 7);
    assert.equal(DEMO_DIALOGUE_LINES[0]!.speaker, "pavel");
    assert.ok(DEMO_DIALOGUE_LINES[0]!.text.includes("S tím musím něco udělat"));
    assert.equal(DEMO_DIALOGUE_LINES[1]!.speaker, "eva");
    assert.ok(DEMO_DIALOGUE_LINES[1]!.text.includes("položil dva věnce"));
    assert.equal(DEMO_DIALOGUE_LINES[2]!.speaker, "pavel");
    assert.ok(DEMO_DIALOGUE_LINES[2]!.text.includes("Otočte to na Ukrajinu"));
    assert.equal(DEMO_DIALOGUE_LINES[3]!.speaker, "pilot");
    assert.equal(DEMO_DIALOGUE_LINES[3]!.text, "ROGER THAT!");
    assert.equal(DEMO_DIALOGUE_LINES[4]!.speaker, "eva");
    assert.ok(DEMO_DIALOGUE_LINES[4]!.text.includes("nákupy v Paříži"));
    assert.equal(DEMO_DIALOGUE_LINES[5]!.speaker, "pavel");
    assert.equal(DEMO_DIALOGUE_LINES[5]!.text, "I’ll be back.");
    assert.equal(DEMO_DIALOGUE_LINES[6]!.speaker, "pavel");
    assert.ok(DEMO_DIALOGUE_LINES[6]!.text.includes("Putin zaplatí"));
  });

  it("clamps negative and out-of-range timestamps and formats multi-minute clocks cleanly", () => {
    const neg = computeDemoMovieState(-5);
    assert.equal(neg.timeSec, 0);
    assert.equal(neg.act, 1);
    assert.equal(neg.beatId, "cabin_headline");
    assert.equal(neg.finished, false);

    const nanState = computeDemoMovieState(Number.NaN);
    assert.equal(nanState.timeSec, 0);

    const over = computeDemoMovieState(999);
    assert.equal(over.timeSec, DEMO_MOVIE_DURATION_SEC);
    assert.equal(over.progress, 1);
    assert.equal(over.finished, true);
    assert.equal(over.act, 2);
    assert.equal(over.beatId, "ready_to_deploy");

    assert.equal(formatMovieClock(0), "00:00.0");
    assert.equal(formatMovieClock(9.2), "00:09.2");
    assert.equal(formatMovieClock(95.0), "01:35.0");
  });

  it("progresses Presidential Calm (PREZIDENTSKÝ KLID) from 100% -> 80% -> 60% -> 40% -> 15% -> 0% Overload across newspaper panels", () => {
    // 1. Headline zoom & 100% Presidential Calm
    const sHeadline = computeDemoMovieState(CALM_METER_START_SEC + 0.5, "cs");
    assert.equal(sHeadline.beatId, "cabin_headline");
    assert.equal(sHeadline.calmMeter.visible, true);
    assert.equal(sHeadline.calmMeter.pct, 100);
    assert.equal(sHeadline.newspaper.panelId, "front_page");
    assert.ok(sHeadline.newspaper.headline.includes("ČEŠI JSOU UŽ UNAVENÍ"));

    // 2. Ekonomika -> 80% + sweat drop
    const sEkonomika = computeDemoMovieState(EKONOMIKA_START_SEC + 1.2, "cs");
    assert.equal(sEkonomika.beatId, "ekonomika");
    assert.equal(sEkonomika.calmMeter.pct, 80);
    assert.equal(sEkonomika.calmMeter.displayPct, 80);
    assert.equal(sEkonomika.newspaper.panelId, "ekonomika");
    assert.ok(sEkonomika.cabin.sweatDropProgress > 0);

    // 3A. Hlas lidu: Martina (31) -> 60% + narrowed eyes
    const sMartina = computeDemoMovieState(HLAS_LIDU_START_SEC + 1.0, "cs");
    assert.equal(sMartina.beatId, "hlas_lidu");
    assert.equal(sMartina.calmMeter.pct, 60);
    assert.equal(sMartina.newspaper.panelId, "hlas_martina");
    assert.equal(sMartina.cabin.eyesNarrowed, true);

    // 3B. Hlas lidu: Tomáš (48) -> 40% + pulsing forehead vein
    const sTomas = computeDemoMovieState(TOMAS_PANEL_START_SEC + 1.0, "cs");
    assert.equal(sTomas.beatId, "hlas_lidu");
    assert.equal(sTomas.calmMeter.pct, 40);
    assert.equal(sTomas.newspaper.panelId, "hlas_tomas");
    assert.ok(sTomas.cabin.foreheadVeinPulse > 0);

    // 4. Gastro (Space Invaders borscht & varenyky vs. crying dumpling) -> 15% + right eye twitch + crumpled paper
    const sGastro = computeDemoMovieState(GASTRO_START_SEC + 1.5, "cs");
    assert.equal(sGastro.beatId, "gastro");
    assert.equal(sGastro.calmMeter.pct, 15);
    assert.equal(sGastro.newspaper.panelId, "gastro");
    assert.ok(sGastro.newspaper.crumple > 0.3);
    assert.ok(sGastro.cabin.rightEyeTwitch > 0);

    // 5. Kultura (Polina SuperStar) -> 0% CRITICAL HIT! OVERLOAD! + spy alert "!" cuts elevator music + newspaper fold
    const sKultura = computeDemoMovieState(OVERLOAD_HIT_SEC + 0.8, "cs");
    assert.equal(sKultura.beatId, "kultura_overload");
    assert.equal(sKultura.calmMeter.pct, 0);
    assert.equal(sKultura.calmMeter.overloaded, true);
    assert.ok(sKultura.calmMeter.explosionProgress > 0.2);

    const sSpy = computeDemoMovieState(SPY_ALERT_SEC + 0.2, "cs");
    assert.equal(sSpy.elevatorMusicActive, false);
    assert.ok(sSpy.cabin.spyExclamationAlpha > 0.5);

    const sFold = computeDemoMovieState(PAPER_FOLD_SEC + 0.6, "cs");
    assert.ok(sFold.newspaper.foldProgress > 0.5);
  });

  it("choreographs the final dialogue, mustache glint, cockpit turn, 90-degree bank, and black sunglasses drop", () => {
    const sLine0 = computeDemoMovieState(DIALOGUE_START_SEC + 0.8, "cs");
    assert.equal(sLine0.beatId, "turn_ukraine");
    assert.equal(sLine0.speechBubble?.speakerId, "pavel");
    assert.ok(sLine0.speechBubble?.text.includes("S tím musím něco udělat"));

    const sLine1 = computeDemoMovieState(35.0, "cs");
    assert.equal(sLine1.speechBubble?.speakerId, "eva");
    assert.ok(sLine1.cabin.evaGlassesLowered > 0.8);
    assert.ok(sLine1.cabin.evaStormCloudAlpha > 0.8);

    const sCink = computeDemoMovieState(CINK_TURN_SEC + 0.5, "cs");
    assert.ok(sCink.cabin.mustacheGlint > 0.2);

    const sPilot = computeDemoMovieState(42.5, "cs");
    assert.equal(sPilot.speechBubble?.speakerId, "pilot");
    assert.equal(sPilot.speechBubble?.text, "ROGER THAT!");

    const sBank = computeDemoMovieState(BANK_90_SEC + 1.0, "cs");
    assert.equal(sBank.cabin.bankAngleDeg, 90);
    assert.equal(sBank.cabin.glassSlideProgress, 1);
    assert.ok(sBank.cabin.catalogFlyProgress > 0.9);

    const sShades = computeDemoMovieState(SUNGLASSES_DROP_SEC + 1.2, "cs");
    assert.equal(sShades.cabin.sunglassesDrop, 1);
    assert.equal(sShades.cabin.pavelMood, "sunglasses");
    assert.equal(sShades.speechBubble?.text, "I’ll be back.");
  });

  it("fires Scene 1 audio cues strictly once on forward timeline crossings", () => {
    assert.deepEqual(collectDemoAudioCues(0.0, 0.2), ["elevator_note"]);
    assert.deepEqual(collectDemoAudioCues(0.2, 0.2), []);
    assert.deepEqual(collectDemoAudioCues(6.0, 4.0), []);
    assert.ok(
      collectDemoAudioCues(HEADLINE_ZOOM_START_SEC, HEADLINE_ZOOM_START_SEC + 0.3).includes(
        "headline_sting",
      ),
    );
    assert.ok(
      collectDemoAudioCues(EKONOMIKA_START_SEC, EKONOMIKA_START_SEC + 0.3).includes("damage_bip"),
    );
    assert.ok(collectDemoAudioCues(GASTRO_START_SEC, GASTRO_START_SEC + 0.5).includes("page_sust"));
    assert.ok(
      collectDemoAudioCues(KULTURA_START_SEC, KULTURA_START_SEC + 0.4).includes("polina_bling"),
    );
    assert.ok(
      collectDemoAudioCues(OVERLOAD_HIT_SEC - 0.05, OVERLOAD_HIT_SEC + 0.2).includes(
        "overload_boom",
      ),
    );
    assert.ok(
      collectDemoAudioCues(SPY_ALERT_SEC - 0.05, SPY_ALERT_SEC + 0.1).includes("spy_alert"),
    );
    assert.ok(
      collectDemoAudioCues(SUNGLASSES_DROP_SEC + 0.4, SUNGLASSES_DROP_SEC + 0.7).includes(
        "sunglasses_click",
      ),
    );
  });

  it("choreographs Act 2 (Non-Diplomatic Solutions Room): door, workout, vz.95 & CZ BREN 2, close-up & Ready to Deploy", () => {
    const sAisle = computeDemoMovieState(ACT2_START_SEC + 1.0, "cs");
    assert.equal(sAisle.act, 2);
    assert.equal(sAisle.cabin.active, false);
    assert.equal(sAisle.armory.active, true);
    assert.equal(sAisle.beatId, "armory_door");
    assert.equal(sAisle.armory.subScene, "aisle");
    assert.ok(sAisle.armory.aisleWalkProgress > 0.2);
    assert.equal(sAisle.armory.doorEnterProgress, 0);

    const sDoor = computeDemoMovieState(DOOR_OPEN_SEC + 0.8, "cs");
    assert.ok(sDoor.armory.doorOpenProgress > 0.4);
    assert.ok(sDoor.armory.smokeAlpha > 0.4);
    assert.equal(sDoor.armory.doorEnterProgress, 0);

    const sDoorEnter = computeDemoMovieState(DOOR_OPEN_SEC + 2.6, "cs");
    assert.equal(sDoorEnter.armory.aisleWalkProgress, 1);
    assert.ok(sDoorEnter.armory.doorEnterProgress > 0.4 && sDoorEnter.armory.doorEnterProgress < 1);

    const sMetalHud = computeDemoMovieState(METAL_DROP_SEC + 0.3, "cs");
    assert.equal(sMetalHud.armory.hudVisible, true);
    assert.equal(sMetalHud.armory.diplomacyPct, 0);
    assert.equal(sMetalHud.armory.metalMusicActive, true);

    const sPushups = computeDemoMovieState(WORKOUT_START_SEC + 1.8, "cs");
    assert.equal(sPushups.beatId, "montage_workout");
    assert.equal(sPushups.armory.subScene, "pushups");
    assert.ok(sPushups.armory.pushupCount > 10 && sPushups.armory.pushupCount <= 50);

    // Verify smooth sinusoidal pushup animation (no sawtooth wrap jump between 16ms frames)
    for (let step = 0; step < 30; step++) {
      const t0 = WORKOUT_START_SEC + 0.5 + step * 0.016;
      const p0 = computeDemoMovieState(t0, "cs").armory.pushupPhase;
      const p1 = computeDemoMovieState(t0 + 0.016, "cs").armory.pushupPhase;
      assert.ok(Math.abs(p1 - p0) < 0.3, `pushupPhase jumped from ${p0} to ${p1}`);
    }

    const sBarbell = computeDemoMovieState(BARBELL_START_SEC + 1.0, "cs");
    assert.equal(sBarbell.armory.subScene, "barbell");

    const sBike = computeDemoMovieState(BIKE_START_SEC + 1.2, "cs");
    assert.equal(sBike.armory.subScene, "bike");
    assert.ok(sBike.armory.bikeFlameAlpha > 0.5);

    const sMax = computeDemoMovieState(MAX_LEVEL_SEC + 0.3, "cs");
    assert.equal(sMax.armory.maxLevelAlpha, 1);

    const sRip = computeDemoMovieState(SUIT_RIP_SEC + 0.5, "cs");
    assert.equal(sRip.beatId, "montage_gear_arsenal");
    assert.equal(sRip.armory.subScene, "suit_rip");
    assert.ok(sRip.armory.suitRipProgress > 0.5);

    const sRobo = computeDemoMovieState(WARPAINT_CINK_SEC + 0.2, "cs");
    assert.equal(sRobo.armory.subScene, "robo_dress");
    assert.ok(sRobo.armory.hairCinkAlpha > 0.2);

    const sArsenal = computeDemoMovieState(BREN_ACQUIRED_SEC + 0.5, "cs");
    assert.equal(sArsenal.armory.subScene, "arsenal");
    assert.equal(sArsenal.armory.legendaryBannerAlpha, 1);
    assert.ok(sArsenal.armory.tacticalModePct >= 80);

    const sCloseup = computeDemoMovieState(FINAL_DIALOGUE_START_SEC + 1.2, "cs");
    assert.equal(sCloseup.beatId, "ready_to_deploy");
    assert.equal(sCloseup.armory.subScene, "closeup");
    assert.equal(sCloseup.armory.bassDroneActive, true);
    assert.equal(sCloseup.armory.metalMusicActive, false);
    assert.equal(sCloseup.speechBubble?.style, "fiery");
    assert.ok(sCloseup.speechBubble?.text.includes("Putin zaplatí"));

    const sReady = computeDemoMovieState(READY_DEPLOY_SEC + 0.5, "cs");
    assert.equal(sReady.armory.readyToDeploy, true);
    assert.equal(sReady.armory.metalMusicActive, true);
    assert.equal(sReady.armory.tacticalModePct, 100);
    assert.equal(sReady.armory.jumpLightGreen, true);

    const sRamp = computeDemoMovieState(JUMP_RAMP_OPEN_SEC + 2.5, "cs");
    assert.ok(sRamp.armory.jumpRampProgress > 0.5);
  });

  it("drives deterministic virtual camera rig and seamless Act 1 -> Act 2 story kinematics", () => {
    const sReact = computeDemoMovieState(EKONOMIKA_START_SEC + 1.0, "cs");
    assert.ok(sReact.cabin.reactionCamProgress > 0.5);

    const sBank = computeDemoMovieState(BANK_90_SEC + 0.6, "cs");
    assert.ok(sBank.camera.tiltDeg < -5);
    assert.ok(sBank.cabin.evaBraceLean > 0.5);

    const sPush = computeDemoMovieState(SUNGLASSES_DROP_SEC + 1.2, "cs");
    assert.ok(sPush.camera.zoom > 1.1);

    const sStand = computeDemoMovieState(STANDUP_START_SEC + 0.8, "cs");
    assert.ok(sStand.cabin.pavelStandUpProgress > 0.5);

    const sAisle = computeDemoMovieState(ACT2_START_SEC + 4.0, "cs");
    assert.ok(sAisle.camera.zoom > 1.1);

    const sWhip = computeDemoMovieState(WORKOUT_START_SEC + 0.04, "cs");
    assert.ok(Math.abs(sWhip.camera.whipPanX) > 20);

    const sRoboLow = computeDemoMovieState(ROBO_DRESS_SEC + 0.2, "cs");
    const sRoboHigh = computeDemoMovieState(WARPAINT_CINK_SEC + 0.8, "cs");
    assert.ok(sRoboLow.camera.panY > 10);
    assert.ok(sRoboHigh.camera.panY < -10);

    const sLeone = computeDemoMovieState(FINAL_DIALOGUE_START_SEC + 2.0, "cs");
    assert.ok(sLeone.camera.zoom > 1.05);
    assert.ok(sLeone.camera.vignette > 0.3);
  });

  it("fires Act 2 audio cues strictly once on forward timeline crossings", () => {
    assert.ok(
      collectDemoAudioCues(DOOR_OPEN_SEC - 0.05, DOOR_OPEN_SEC + 0.05).includes("door_hiss"),
    );
    assert.ok(
      collectDemoAudioCues(METAL_DROP_SEC - 0.05, METAL_DROP_SEC + 0.1).includes("metal_riff"),
    );
    assert.ok(
      collectDemoAudioCues(MAX_LEVEL_SEC - 0.05, MAX_LEVEL_SEC + 0.05).includes(
        "max_level_fanfare",
      ),
    );
    assert.ok(collectDemoAudioCues(SUIT_RIP_SEC - 0.05, SUIT_RIP_SEC + 0.05).includes("suit_rip"));
    assert.ok(collectDemoAudioCues(ROBO_DRESS_SEC, ROBO_DRESS_SEC + 0.2).includes("robo_dress"));
    assert.ok(
      collectDemoAudioCues(BOOTS_STOMP_SEC - 0.05, BOOTS_STOMP_SEC + 0.05).includes("boots_bum"),
    );
    assert.ok(
      collectDemoAudioCues(VEST_SNAP_SEC - 0.05, VEST_SNAP_SEC + 0.05).includes("vest_klik_klak"),
    );
    assert.ok(
      collectDemoAudioCues(ARSENAL_WALL_SEC, BREN_ACQUIRED_SEC + 0.05).includes("legendary_chime"),
    );
    assert.ok(
      collectDemoAudioCues(MAG_SLAM_SEC - 0.05, MAG_SLAM_SEC + 0.05).includes("mag_ck_cak"),
    );
    assert.ok(
      collectDemoAudioCues(CLOSEUP_START_SEC - 0.05, CLOSEUP_START_SEC + 0.1).includes(
        "bass_drone",
      ),
    );
    assert.ok(
      collectDemoAudioCues(SAFETY_KLAK_SEC - 0.05, SAFETY_KLAK_SEC + 0.05).includes("safety_klak"),
    );
  });

  it("interpolates live Mission 1 parachute arrival height and settles cleanly at 0", () => {
    const start = computeParachuteArrivalState(1.35, 1.35);
    assert.equal(start.active, true);
    assert.equal(start.liftPx, 210);
    assert.ok(start.shadowScale < 0.5);

    const mid = computeParachuteArrivalState(0.65, 1.35);
    assert.equal(mid.active, true);
    assert.ok(mid.liftPx > 20 && mid.liftPx < 190);
    assert.ok(mid.shadowScale > start.shadowScale);

    const done = computeParachuteArrivalState(0, 1.35);
    assert.equal(done.active, false);
    assert.equal(done.liftPx, 0);
    assert.equal(done.shadowScale, 1);
  });

  it("computes deterministic 640x360 HD dimensions and first-5s cabin micro-animations", () => {
    assert.equal(DEMO_MOVIE_HD_WIDTH, 640);
    assert.equal(DEMO_MOVIE_HD_HEIGHT, 360);

    const sA = computeDemoMovieState(0.8, "cs");
    const sB = computeDemoMovieState(0.8, "cs");
    assert.deepEqual(sA.cabin, sB.cabin);

    const sBlink = computeDemoMovieState(1.17, "cs");
    assert.ok(sBlink.cabin.pavelBlink > 0.5, "expected natural blink near t=1.17s");

    const sOpen = computeDemoMovieState(2.0, "cs");
    assert.equal(sOpen.cabin.pavelBlink, 0);
    assert.ok(Math.abs(sOpen.cabin.pavelEyeScanX) <= 1);
    assert.ok(sOpen.cabin.radarSweepDeg >= 0 && sOpen.cabin.radarSweepDeg < 360);
    assert.ok(sOpen.cabin.bubblePhase >= 0 && sOpen.cabin.bubblePhase < 1);
    assert.ok(sOpen.cabin.dustPhase >= 0 && sOpen.cabin.dustPhase < 1);

    const sHeadline = computeDemoMovieState(3.6, "cs");
    assert.equal(sHeadline.cabin.pavelEyeScanX, 0);
    assert.equal(sHeadline.newspaper.panelId, "front_page");

    // Camera continuity across 2.8s headline reveal (no sudden jump or competing dark dip)
    const sBeforeCut = computeDemoMovieState(HEADLINE_ZOOM_START_SEC - 0.01, "cs");
    const sAfterCut = computeDemoMovieState(HEADLINE_ZOOM_START_SEC + 0.01, "cs");
    assert.ok(Math.abs(sAfterCut.camera.zoom - sBeforeCut.camera.zoom) < 0.02);
    assert.ok(Math.abs(sAfterCut.camera.panX - sBeforeCut.camera.panX) < 1.5);
    assert.equal(sAfterCut.transitionAlpha, 0);

    // Choreographed first-5s gestures: Eva sip, pilot throttle, Pavel brow furrow
    assert.ok(computeDemoMovieState(1.35, "cs").cabin.evaSipPhase > 0.8);
    assert.equal(computeDemoMovieState(2.4, "cs").cabin.evaSipPhase, 0);
    assert.ok(computeDemoMovieState(1.5, "cs").cabin.pilotThrottlePhase > 0.8);
    assert.ok(computeDemoMovieState(2.65, "cs").cabin.pavelBrowFurrow > 0.6);

    // Calm Meter slide-in (4.20s -> 4.48s) and 20-segment charge-up (4.25s -> 4.62s)
    const sCalmStart = computeDemoMovieState(CALM_METER_START_SEC + 0.14, "cs");
    assert.ok(sCalmStart.calmMeter.enterProgress > 0.4 && sCalmStart.calmMeter.enterProgress < 1);
    assert.ok(sCalmStart.calmMeter.fillProgress > 0.2 && sCalmStart.calmMeter.fillProgress < 1);
    const sCalmFull = computeDemoMovieState(CALM_METER_START_SEC + 0.5, "cs");
    assert.equal(sCalmFull.calmMeter.enterProgress, 1);
    assert.equal(sCalmFull.calmMeter.fillProgress, 1);

    // Smooth camera pan continuity across Act 1 dialogue speaker switches & sunglasses drop
    for (const boundary of [
      DIALOGUE_START_SEC,
      34.0,
      CINK_TURN_SEC,
      42.0,
      BANK_90_SEC,
      44.2,
      SUNGLASSES_DROP_SEC,
    ]) {
      const before = computeDemoMovieState(boundary - 0.01, "cs").camera;
      const after = computeDemoMovieState(boundary + 0.01, "cs").camera;
      assert.ok(Math.abs(after.panX - before.panX) < 3, `panX jumped at ${boundary}s`);
      assert.ok(Math.abs(after.zoom - before.zoom) < 0.02, `zoom jumped at ${boundary}s`);
    }
  });
});
