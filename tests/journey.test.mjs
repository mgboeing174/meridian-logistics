import test from "node:test";
import assert from "node:assert/strict";
import { sample, hoist, lifts, V, railAt } from "../src/journey.ts";
test("no position jump at a handoff", () => {
  for (const l of lifts)
    for (const t of [l.start, l.end]) {
      const delta = sample(t - 1e-6).cargo.distanceTo(sample(t + 1e-6).cargo);
      assert.ok(delta < 0.00001, String(t) + " delta " + delta);
    }
});
test("spreader meets the roof during every lift and clears it when parked", () => {
  for (const l of lifts)
    for (let i = 0; i <= 100; i++) {
      const t = l.start + ((l.end - l.start) * i) / 100;
      const h = hoist(t, l);
      assert.ok(h.spreader >= h.base.y + 2.6);
      if (h.attached) {
        assert.equal(sample(t).owner, "hoist");
        assert.ok(Math.abs(sample(t).cargo.y + 2.6 - h.spreader) < 1e-6);
      }
      if (!h.attached)
        assert.ok(
          [l.from[0], l.to[0]].some((y) => Math.abs(y - h.base.y) < 1e-6),
        );
    }
});
test("arbitrary reverse and forward seeks reproduce full freight poses", () => {
  const snapshots = Array.from({ length: 1001 }, (_, i) => sample(i / 10));
  for (let i = 1000; i >= 0; i--) {
    sample((i * 137) % 100);
    assert.deepEqual(sample(i / 10), snapshots[i]);
  }
  assert.deepEqual(sample(100).cargo, V(1060, 0, 69));
});
test("all carriers share the cargo transform on their travel legs", () => {
  for (let i = 0; i < 10000; i++) {
    const state = sample(i / 100);
    const { owner, cargo, truck, ship, roll, shuttle, distance, rotation } =
      state;
    if (owner === "truck")
      assert.deepEqual(cargo, truck.clone().add(V(0, 1.32)));
    if (owner === "ship")
      assert.deepEqual(cargo, V(0, 9.2).applyEuler(roll).add(ship));
    if (owner === "shuttle") assert.deepEqual(cargo, V(780, 1, shuttle));
    if (owner === "wagon") {
      assert.deepEqual(cargo, railAt(distance).pos.add(V(0, 1.25)));
      assert.equal(rotation.y, railAt(distance).yaw);
      const train = [16.3, 0, -14, -28, -42].map(
        (d) => railAt(distance + d).pos,
      );
      for (let j = 1; j < train.length; j++) {
        const separation = train[j].distanceTo(train[j - 1]);
        assert.ok(Math.abs(separation - (j === 1 ? 16.3 : 14)) < 0.09);
      }
    }
  }
});
