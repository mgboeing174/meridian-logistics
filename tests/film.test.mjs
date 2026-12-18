import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { filmFrame } from "../src/film.ts";
import { sample, hoist, lifts } from "../src/journey.ts";
import { cue } from "../src/pacing.ts";

test("opening edit is reversible, monotone, and ends on the loaded truck", () => {
  const frames = Array.from({ length: 1300 }, (_, i) =>
    filmFrame(cue(i / 100), false),
  );
  assert.deepEqual(
    [...new Set(frames)],
    Array.from({ length: 120 }, (_, i) => i),
  );
  frames.forEach((frame, i) =>
    assert.equal(filmFrame(cue((1299 - i) / 100), false), frames[1299 - i]),
  );
  assert.equal(filmFrame(cue(13), false), -1);
  assert.equal(sample(15).owner, "truck");
  assert.equal(filmFrame(cue(0), true), 0);
  assert.equal(filmFrame(14.99, true), 119);
});

test("the baked Cycles pose matches the live hoist and cargo to 0.01 mm", () => {
  const baked = JSON.parse(readFileSync("docs/film/poses.json", "utf8"));
  assert.equal(baked.length, 120);
  baked.forEach((pose, f) => {
    const t = (15 * f) / 119;
    const xyzH = [...sample(t).cargo.toArray(), hoist(t, lifts[0]).spreader];
    xyzH.forEach((v, i) => assert.ok(Math.abs(v - pose[i]) < 1e-5));
  });
});
test("each plate is a lossy WebP with the intended image dimensions", () => {
  for (const [dir, count, w, h] of [
    ["wide", 120, 1920, 1080],
    ["small", 120, 768, 432],
    ["portrait", 13, 576, 1024],
  ]) {
    for (let frame = 0; frame < count; frame++) {
      const buffer = readFileSync(
        "public/film/" + dir + "/" + String(frame).padStart(3, "0") + ".webp",
      );
      assert.equal(buffer.toString("ascii", 8, 16), "WEBPVP8 ");
      assert.equal(buffer.readUInt32LE(4) + 8, buffer.length);
      assert.deepEqual(
        [buffer.readUInt16LE(26), buffer.readUInt16LE(28)],
        [w, h],
      );
    }
  }
});
