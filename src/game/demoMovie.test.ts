import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  collectDemoAudioCues,
  computeDemoMovieState,
  computeParachuteArrivalState,
  DEMO_DIALOGUE_LINES,
  DEMO_MOVIE_BEATS,
  DEMO_MOVIE_DURATION_SEC,
  EVA_DIALOGUE_DURATION_SEC,
  EVA_DIALOGUE_END_SEC,
  EVA_DIALOGUE_START_SEC,
  formatMovieClock,
} from "./demoMovie";

describe("demo movie choreography timeline", () => {
  it("defines 6 contiguous beats including a 75-second Pavel-Eva cabin dialogue", () => {
    assert.equal(DEMO_MOVIE_BEATS.length, 6);
    assert.equal(DEMO_MOVIE_BEATS[0]!.startSec, 0);
    for (let i = 1; i < DEMO_MOVIE_BEATS.length; i++) {
      assert.equal(DEMO_MOVIE_BEATS[i]!.startSec, DEMO_MOVIE_BEATS[i - 1]!.endSec);
    }
    assert.equal(DEMO_MOVIE_BEATS[DEMO_MOVIE_BEATS.length - 1]!.endSec, DEMO_MOVIE_DURATION_SEC);

    const dialogueBeat = DEMO_MOVIE_BEATS.find((b) => b.id === "eva_dialogue");
    assert.ok(dialogueBeat);
    assert.equal(dialogueBeat.endSec - dialogueBeat.startSec, 75);
    assert.equal(EVA_DIALOGUE_DURATION_SEC, 75);
  });

  it("covers the full 75-second dialogue contiguously with alternating Petr Pavel and Eva Pavlova lines", () => {
    assert.ok(DEMO_DIALOGUE_LINES.length >= 16);
    assert.equal(DEMO_DIALOGUE_LINES[0]!.startSec, EVA_DIALOGUE_START_SEC);
    assert.equal(DEMO_DIALOGUE_LINES[DEMO_DIALOGUE_LINES.length - 1]!.endSec, EVA_DIALOGUE_END_SEC);
    for (let i = 1; i < DEMO_DIALOGUE_LINES.length; i++) {
      assert.equal(DEMO_DIALOGUE_LINES[i]!.startSec, DEMO_DIALOGUE_LINES[i - 1]!.endSec);
      assert.notEqual(DEMO_DIALOGUE_LINES[i]!.speaker, DEMO_DIALOGUE_LINES[i - 1]!.speaker);
    }
    const evaLines = DEMO_DIALOGUE_LINES.filter((l) => l.speaker === "eva");
    assert.ok(evaLines.length >= 8);
    assert.ok(
      evaLines.some((l) => l.text.includes("CANNOT JUMP") || l.text.includes("DO NOT SEND")),
    );
  });

  it("clamps negative and out-of-range timestamps and formats multi-minute clocks cleanly", () => {
    const neg = computeDemoMovieState(-5);
    assert.equal(neg.timeSec, 0);
    assert.equal(neg.beatId, "flight");
    assert.equal(neg.finished, false);

    const nanState = computeDemoMovieState(Number.NaN);
    assert.equal(nanState.timeSec, 0);

    const over = computeDemoMovieState(999);
    assert.equal(over.timeSec, DEMO_MOVIE_DURATION_SEC);
    assert.equal(over.progress, 1);
    assert.equal(over.finished, true);
    assert.equal(over.beatId, "touchdown");

    assert.equal(formatMovieClock(0), "00:00.0");
    assert.equal(formatMovieClock(9.2), "00:09.2");
    assert.equal(formatMovieClock(95.5), "01:35.5");
  });

  it("progresses cleanly through all 6 story beats: plane -> newspaper -> Eva dialogue -> flannel -> parachute -> touchdown", () => {
    const b1 = computeDemoMovieState(1.5);
    assert.equal(b1.beatId, "flight");
    assert.equal(b1.cabin.active, false);
    assert.ok(b1.plane.xNorm > 0.22);

    const b2 = computeDemoMovieState(6.7);
    assert.equal(b2.beatId, "newspaper");
    assert.equal(b2.cabin.active, true);
    assert.ok(b2.cabin.newspaperZoom > 0.8);
    assert.ok(b2.cabin.headlineReveal > 0.3);

    const b3a = computeDemoMovieState(14.5);
    assert.equal(b3a.beatId, "eva_dialogue");
    assert.equal(b3a.cabin.active, true);
    assert.equal(b3a.cabin.activeSpeaker, "eva");
    assert.equal(b3a.speechBubble?.speakerId, "eva");
    assert.ok(b3a.speechBubble?.text.includes("BRUSSELS"));

    const b3b = computeDemoMovieState(57.5);
    assert.equal(b3b.beatId, "eva_dialogue");
    assert.equal(b3b.cabin.activeSpeaker, "eva");
    assert.equal(b3b.cabin.evaMood, "scolding");
    assert.ok(b3b.speechBubble?.text.includes("HOWITZERS"));

    const b4 = computeDemoMovieState(87.2);
    assert.equal(b4.beatId, "flannel_jump");
    assert.equal(b4.cabin.flannelSwap, 1);
    assert.equal(b4.cabin.doorOpen, 1);
    assert.ok(b4.speechBubble?.text.includes("PILSNER"));

    const b5 = computeDemoMovieState(90.9);
    assert.equal(b5.beatId, "parachute");
    assert.equal(b5.sky.active, true);
    assert.equal(b5.sky.chuteDeploy, 1);
    assert.ok(b5.sky.altitudeMeters > 0 && b5.sky.altitudeMeters < 3800);

    const b6 = computeDemoMovieState(94.8);
    assert.equal(b6.beatId, "touchdown");
    assert.equal(b6.landing.active, true);
    assert.equal(b6.landing.descentPx, 0);
    assert.equal(b6.landing.readyStance, 1);
    assert.equal(b6.landing.titleStamp, 1);
    assert.equal(b6.letterboxPx, 0);
  });

  it("fires audio cues strictly once on forward timeline crossings and never when paused or scrubbing back", () => {
    assert.deepEqual(collectDemoAudioCues(-0.01, 0.1), ["jet_start"]);
    assert.deepEqual(collectDemoAudioCues(0.1, 0.1), []);
    assert.deepEqual(collectDemoAudioCues(6.5, 5.0), []);
    assert.deepEqual(collectDemoAudioCues(5.0, 6.5), ["page_turn", "headline_sting"]);
    assert.deepEqual(collectDemoAudioCues(9.2, 9.4), ["voice_pavel"]);
    assert.deepEqual(collectDemoAudioCues(13.0, 13.2), ["voice_eva"]);
    assert.deepEqual(collectDemoAudioCues(89.7, 89.9), ["chute_snap"]);
    assert.deepEqual(collectDemoAudioCues(92.6, 93.7), ["touchdown", "fanfare"]);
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
