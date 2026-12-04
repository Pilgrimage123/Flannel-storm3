import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  buildK9FinalGrid,
  buildK9PixelGrid,
  K9_INK,
  K9_LOGICAL_H,
  K9_LOGICAL_W,
} from "./K9SpriteBuilder";

function countOpaque(
  grid: string[][],
  x0 = 0,
  y0 = 0,
  x1 = grid[0]!.length - 1,
  y1 = grid.length - 1,
) {
  let count = 0;
  for (let y = y0; y <= y1; y++) {
    const row = grid[y]!;
    for (let x = x0; x <= x1; x++) {
      if (row[x]) count++;
    }
  }
  return count;
}

describe("caricature big-head K9 sprite builder", () => {
  it("builds a crisp 64x52 caricature hound with an oversized dominant head ratio", () => {
    const built = buildK9PixelGrid(0);
    assert.equal(built.width, K9_LOGICAL_W);
    assert.equal(built.height, K9_LOGICAL_H);
    assert.equal(built.pixels.length, K9_LOGICAL_H);
    assert.equal(built.pixels[0]!.length, K9_LOGICAL_W);

    const headH = built.headBounds.y1 - built.headBounds.y0 + 1;
    const bodyH = built.bodyBounds.y1 - built.bodyBounds.y0 + 1;
    // Caricature big-head rule: head vertical span is at least 1.8x the compact torso height
    assert.ok(headH >= bodyH * 1.8, `Expected headH (${headH}) >= 1.8 * bodyH (${bodyH})`);

    const totalOpaque = countOpaque(built.pixels);
    const headOpaque = countOpaque(
      built.pixels,
      built.headBounds.x0,
      built.headBounds.y0,
      built.headBounds.x1,
      built.headBounds.y1,
    );
    // Head must account for a huge, unmistakable caricature share of total sprite mass
    assert.ok(totalOpaque > 600, `Expected rich silhouette pixel count, got ${totalOpaque}`);
    assert.ok(
      headOpaque / totalOpaque >= 0.42,
      `Expected caricature head share >= 42%, got ${((headOpaque / totalOpaque) * 100).toFixed(1)}%`,
    );
  });

  it("produces distinct bounding vs. gathered gallop frames with vibrant facial readability colors", () => {
    const f0 = buildK9FinalGrid(0, "r");
    const f1 = buildK9FinalGrid(1, "r");

    let diffCount = 0;
    let hasYellowEyes = false;
    let hasPinkTongue = false;
    let hasWhiteFangs = false;
    let hasRedCollar = false;
    let hasInkOutline = false;

    for (let y = 0; y < K9_LOGICAL_H; y++) {
      for (let x = 0; x < K9_LOGICAL_W; x++) {
        const c0 = f0[y]![x]!;
        const c1 = f1[y]![x]!;
        if (c0 !== c1) diffCount++;
        if (c0 === "#fef08a" || c0 === "#facc15") hasYellowEyes = true;
        if (c0 === "#fb7185" || c0 === "#fda4af") hasPinkTongue = true;
        if (c0 === "#ffffff") hasWhiteFangs = true;
        if (c0 === "#ef4444" || c0 === "#b91c1c") hasRedCollar = true;
        if (c0 === K9_INK) hasInkOutline = true;
      }
    }

    assert.ok(diffCount >= 180, `Expected lively 2-frame gallop diff >= 180 px, got ${diffCount}`);
    assert.equal(hasYellowEyes, true);
    assert.equal(hasPinkTongue, true);
    assert.equal(hasWhiteFangs, true);
    assert.equal(hasRedCollar, true);
    assert.equal(hasInkOutline, true);
  });

  it("stamps upright Z stencils on both right-facing and left-facing orientations", () => {
    const rightGrid = buildK9FinalGrid(0, "r");
    const leftGrid = buildK9FinalGrid(0, "l");
    const built = buildK9PixelGrid(0);

    // Vest "sm" Z stencil (4x4: top bar 1111, upper-right diag 0010, lower-left diag 0100, bottom bar 1111)
    const vestStencil = built.stencils[0]!;
    const rx = Math.round(vestStencil.x - 2);
    const ry = Math.round(vestStencil.y - 2);
    const lx = Math.round(K9_LOGICAL_W - 1 - vestStencil.x - 2);

    // Verify upright Z diagonal orientation (top-right before bottom-left) on BOTH right & left sprites
    assert.equal(rightGrid[ry + 1]![rx + 2], "#ffffff");
    assert.equal(rightGrid[ry + 2]![rx + 1], "#ffffff");
    assert.equal(leftGrid[ry + 1]![lx + 2], "#ffffff");
    assert.equal(leftGrid[ry + 2]![lx + 1], "#ffffff");
  });
});
