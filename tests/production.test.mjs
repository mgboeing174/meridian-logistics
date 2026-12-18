import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Box3, PerspectiveCamera, Vector3 } from "three";
import { cue, chapters } from "../src/pacing.ts";
import { sample } from "../src/journey.ts";
import { direct } from "../src/director.ts";

test("chapter stops and reverse seeks resolve to the same authored keys", () => {
  for (const chapter of chapters) assert.equal(cue(chapter.at), chapter.cue);
  for (let i = 1; i <= 10000; i++) assert.ok(cue(i / 100) > cue((i - 1) / 100));
  assert.equal(cue(100), 100);
});

test("cargo pivot remains visible on portrait, tablet and wide lenses", () => {
  for (const aspect of [390 / 844, 4 / 3, 16 / 9]) {
    const camera = new PerspectiveCamera(36, aspect, 0.1, 500);
    for (let i = 0; i <= 1000; i++) {
      const t = cue(i / 10),
        p = sample(t).cargo;
      direct(camera, t, p);
      camera.updateMatrixWorld();
      const q = p.clone().project(camera);
      assert.ok(
        Math.abs(q.x) < 0.86 && Math.abs(q.y) < 0.83 && q.z < 1 && q.z > 0,
        "cargo out of frame at " + t,
      );
    }
  }
});

test("lens, position and aim are independent of the previous scroll pose", () => {
  const camera = new PerspectiveCamera(36, 1, 0.1, 500);
  for (const aspect of [344 / 759, 1024 / 768, 21 / 9]) {
    camera.aspect = aspect;
    const pose = (page) => {
      const t = cue(page);
      direct(camera, t, sample(t).cargo);
      camera.updateMatrixWorld();
      return [
        ...camera.matrixWorld.elements,
        ...camera.projectionMatrix.elements,
      ];
    };
    for (let i = 0; i <= 500; i++) {
      const page = i / 5;
      const reference = pose(page);
      pose((i * 43) % 101);
      assert.deepEqual(pose(page), reference);
    }
  }
});

test("story pacing changes speed continuously at handoffs and touchdown", () => {
  const h = 0.0001;
  for (const point of [...chapters.slice(1).map((c) => c.at), 97.55]) {
    const incoming = (cue(point) - cue(point - h)) / h;
    const outgoing = (cue(point + h) - cue(point)) / h;
    assert.ok(Math.abs(incoming - outgoing) < 0.0001);
  }
  const landed = sample(cue(97.55));
  assert.ok(landed.cargo.distanceTo(new Vector3(1060, 0, 69)) < 1e-6);
});

test("local GLBs expose their animated pivots, applied axes and support planes", async () => {
  const loader = new GLTFLoader();
  async function load(name) {
    const buffer = readFileSync(
      new URL("../public/models/" + name + ".glb", import.meta.url),
    );
    return (
      await loader.parseAsync(
        buffer.buffer.slice(
          buffer.byteOffset,
          buffer.byteOffset + buffer.byteLength,
        ),
        "",
      )
    ).scene;
  }
  const container = await load("container");
  const bounds = new Box3().setFromObject(container, true);
  const size = bounds.getSize(new Vector3());
  assert.ok(size.x > 12 && size.x < 12.4 && size.z < 2.55 && size.z > 2.4);
  assert.ok(
    Math.abs(bounds.min.y) < 0.002 && Math.abs(bounds.max.y - 2.6) < 0.002,
  );
  const truck = await load("truck");
  for (let i = 0; i < 6; i++)
    assert.ok(
      Math.abs(truck.getObjectByName("RoadAxle_" + i).position.y - 0.51) <
        0.001,
    );
  const deck = new Box3().setFromObject(
    truck.getObjectByName("Skeletal_trailer"),
    true,
  );
  assert.ok(Math.abs(deck.max.y - 1.32) < 0.001);
  const crane = await load("crane");
  assert.ok(crane.getObjectByName("Hoist"));
  assert.ok(
    Math.abs(
      new Box3().setFromObject(crane.getObjectByName("Spreader"), true).min.y,
    ) < 0.001,
  );
  const wagon = await load("wagon");
  assert.ok(
    wagon.getObjectByName("Bogie") && wagon.getObjectByName("RailAxle"),
  );
  assert.ok(
    Math.abs(
      new Box3().setFromObject(wagon.getObjectByName("Well_frame"), true).max
        .y - 1.25,
    ) < 0.001,
  );
  assert.ok((await load("locomotive")).getObjectByName("Diesel"));
  assert.ok((await load("ship")).getObjectByName("Feeder"));
});
