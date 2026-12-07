import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  BANK_90_SEC,
  CALM_METER_START_SEC,
  CINK_TURN_SEC,
  collectDemoAudioCues,
  computeDemoMovieState,
  computeParachuteArrivalState,
  DEMO_DIALOGUE_LINES,
  DEMO_MOVIE_BEATS,
  DEMO_MOVIE_DURATION_SEC,
  DIALOGUE_START_SEC,
  EKONOMIKA_START_SEC,
  formatMovieClock,
  GASTRO_START_SEC,
  HEADLINE_ZOOM_START_SEC,
  HLAS_LIDU_START_SEC,
  KULTURA_START_SEC,
  OVERLOAD_HIT_SEC,
  PAPER_FOLD_SEC,
  SPY_ALERT_SEC,
  SUNGLASSES_DROP_SEC,
  TOMAS_PANEL_START_SEC,
} from "./demoMovie";

describe("demo movie Scene 1 (Presidential Special) choreography timeline", () => {
  it("defines 6 contiguous story beats spanning the full Scene 1 duration", () => {
    assert.equal(DEMO_MOVIE_BEATS.length, 6);
    assert.equal(DEMO_MOVIE_BEATS[0]!.startSec, 0);
    for (let i = 1; i < DEMO_MOVIE_BEATS.length; i++) {
      assert.equal(DEMO_MOVIE_BEATS[i]!.startSec, DEMO_MOVIE_BEATS[i - 1]!.endSec);
    }
    assert.equal(DEMO_MOVIE_BEATS[DEMO_MOVIE_BEATS.length - 1]!.endSec, DEMO_MOVIE_DURATION_SEC);
  });

  it("includes all 6 canonical Scene 1 dialogue lines (Petr Pavel, Eva Pavlová, Pilot)", () => {
    assert.equal(DEMO_DIALOGUE_LINES.length, 6);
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
  });

  it("clamps negative and out-of-range timestamps and formats multi-minute clocks cleanly", () => {
    const neg = computeDemoMovieState(-5);
    assert.equal(neg.timeSec, 0);
    assert.equal(neg.beatId, "cabin_headline");
    assert.equal(neg.finished, false);

    const nanState = computeDemoMovieState(Number.NaN);
    assert.equal(nanState.timeSec, 0);

    const over = computeDemoMovieState(999);
    assert.equal(over.timeSec, DEMO_MOVIE_DURATION_SEC);
    assert.equal(over.progress, 1);
    assert.equal(over.finished, true);
    assert.equal(over.beatId, "turn_ukraine");

    assert.equal(formatMovieClock(0), "00:00.0");
    assert.equal(formatMovieClock(9.2), "00:09.2");
    assert.equal(formatMovieClock(53.0), "00:53.0");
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
});
