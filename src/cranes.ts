import { Object3D } from "three";
import { lifts, hoist, V, ease } from "./journey";
import { Kit, group, sides, ink, steel, yellow, grey, label } from "./parts";
import type { Mount } from "./assets";
export function gantry(parent: Object3D, id: number, mount: Mount) {
  const enamel = id === 2 ? "#a86439" : id === 1 ? "#477788" : "#364c5a";
  const l = lifts[id],
    root = group(parent, l.x),
    k = new Kit();
  const port = id === 1 || id === 2,
    h = id === 3 ? 25 : port ? 22 : 13;
  const back = [-7, -7, 41, 54, 54][id],
    tip = [11, 40, 19, 68, 76][id],
    base = [-16, -18, 45.5, 49.8, 44][id];
  const dir = Math.sign(tip - back);
  // Twin cantilever girders leave the viewing side of the load open.
  const half = id === 2 ? 14 : id === 3 ? 10.3 : 5.2;
  for (const s of sides) {
    const x = half * s;
    for (const z of [base, back]) {
      k.box(steel, x, 0.64, z, 1.35, 1.28, 4.4);
      for (let j = -1; j <= 1; j++)
        k.wheel(ink, x + j * 0.02, 0.49, z + j * 1.44, 0.47, 1.48);
      k.box(enamel, x, h / 2, z, 1.02, h, 1.12);
      k.box(ink, x, 2.1, z, 1.055, 1.5, 1.16);
      for (let j = 0; j < 4; j++)
        k.box(yellow, x, 1.55 + j * 0.33, z, 1.07, 0.17, 1.17);
      k.box(steel, 0, h - 0.4, z, 2 * half + 1.2, 0.78, 1);
      k.beam(grey, V(x, h * 0.63, z), V(x - 3 * s, h, z), 0.4);
    }
    k.beam(enamel, V(x, 1, base), V(x, h, back), 0.55);
    const span = Math.abs(tip - base);
    for (const Y of [h, h + 2])
      k.box(enamel, x, Y, (base + tip) / 2, 0.84, 0.56, span);
    for (let j = 0; j < span - 2; j += 2)
      k.beam(
        grey,
        V(x, h + (j % 4 ? 2 : 0), base + dir * j),
        V(x, h + (j % 4 ? 0 : 2), base + dir * (j + 2)),
        0.24,
      );
    k.box(enamel, x, h + 4, back, 0.82, 9, 0.82);
    for (const z of [base, tip, tip - dir * 6])
      k.beam(steel, V(x, h + 8, back), V(x, h + 2, z), 0.14);
    for (let j = 0; j < h; j += 0.42)
      k.box(steel, x + 0.55, j, back, 0.16, 0.05, 0.63);
  }
  k.box(enamel, 0, h + 1, tip, half * 2 + 1, 0.98, 0.66);
  k.box(grey, 0, h + 1, base, half * 2 + 1.2, 4, 4);
  for (const s of sides) {
    const x = s * half;
    for (const z of [back, base]) {
      k.box(
        "#344453",
        0,
        0.024,
        z,
        2 * half + (id === 2 ? 48 : 18),
        0.058,
        0.27,
      );
      for (let j = 0; j < 8; j++)
        k.box(steel, x, h * (0.26 + j * 0.089), z, 1.086, 0.064, 1.18);
    }
    for (let i = 0; i < h; i += 2)
      k.box(steel, x + 0.71, i + 0.28, back, 0.35, 0.051, 0.78);
    for (const e of sides)
      k.box("#cf972b", x + 0.71, h * 0.51, back + e * 0.384, 0.057, h, 0.051);
    const span = Math.abs(tip - base);
    for (let j = 0; j < span; j += 2.5)
      k.box(steel, x, h + 2.72, base + dir * j, 0.064, 1.29, 0.064);
    for (const y of [2.63, 3.26])
      k.box("#e5a633", x, h + y, (base + tip) / 2, 0.077, 0.056, span);
    k.box(ink, x, h - 0.275, (base + tip) / 2, 1.036, 0.15, span);
  }
  label(k, "M  /  0" + (id + 1), half, h * 0.51, back + 0.592, 0.86, 0.216);
  k.finish(root);
  const trolley = mount(root, "crane", "Hoist"),
    bar = mount(root, "crane", "Spreader"),
    rope = new Kit();
  trolley.position.y = h - 0.92;
  const bridge = new Kit();
  for (const s of sides) {
    bridge.box(steel, 0, 0.48, s * 1.08, 2 * half + 0.83, 0.48, 0.56);
    bridge.box(ink, 0, 0.215, s * 1.08, 2 * half + 0.91, 0.075, 0.738);
    for (const e of sides)
      bridge.wheel(steel, s * half, 0.46, e * 1.436, 0.22, 0.16);
  }
  bridge.finish(trolley);
  for (const s of sides) {
    for (const e of sides) {
      for (const offset of [-0.22, 0.22])
        rope.box(ink, s * (4.8 + offset), 0.5, e * 0.62, 0.044, 1, 0.044);
    }
  }
  rope.finish(root, false);
  return (t: number) => {
    let { base, spreader } = hoist(t, l);
    // The quay rails stay fixed. Park the trolley inboard until the bow clears.
    if (id === 2) base.z += 5 * (1 - ease(t, 52, 54));
    if (id === 1) spreader += 3.22 * ease(t, 38.45, 40);
    if (id === 3) {
      spreader += 14 * (1 - ease(t, 60, 66));
      base.z += 9 * (1 - ease(t, 60, 65));
    }
    trolley.position.z = base.z;
    bar.position.set(0, spreader, base.z);
    rope.position.set(0, spreader + 0.6, base.z);
    rope.scale.y = h - 1.52 - spreader;
  };
}
