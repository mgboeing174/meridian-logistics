import { Object3D } from "three";
import { lifts, hoist, V, ease } from "./journey";
import {
  Kit,
  group,
  sides,
  ink,
  steel,
  white,
  glass,
  yellow,
  grey,
  label,
} from "./parts";
export function gantry(parent: Object3D, id: number) {
  const l = lifts[id],
    root = group(parent, l.x),
    k = new Kit();
  const port = id === 1 || id === 2,
    h = id === 3 ? 25 : port ? 22 : 13;
  const back = [-7, -7, 41, 51, 54][id],
    tip = [11, 40, 19, 68, 76][id],
    base = [-16, -18, 46, 49, 44][id];
  const dir = Math.sign(tip - back);
  // Twin cantilever girders leave the viewing side of the load open.
  const half = id === 2 ? 10 : id === 3 ? 7.4 : 5.2;
  for (const s of sides) {
    const x = half * s;
    for (const z of [base, back]) {
      k.box(steel, x, 0.64, z, 1.35, 1.28, 4.4);
      for (let j = -1; j <= 1; j++)
        k.wheel(ink, x + j * 0.02, 0.49, z + j * 1.44, 0.47, 1.48);
      k.box(white, x, h / 2, z, 1.02, h, 1.12);
      k.box(ink, x, 2.1, z, 1.055, 1.5, 1.16);
      for (let j = 0; j < 4; j++)
        k.box(yellow, x, 1.55 + j * 0.33, z, 1.07, 0.17, 1.17);
      k.box(steel, 0, h - 0.4, z, 2 * half + 1.2, 0.78, 1);
      k.beam(grey, V(x, h * 0.63, z), V(x - 3 * s, h, z), 0.4);
    }
    k.beam(white, V(x, 1, base), V(x, h, back), 0.55);
    const span = Math.abs(tip - base);
    for (const Y of [h, h + 2])
      k.box(white, x, Y, (base + tip) / 2, 0.84, 0.56, span);
    for (let j = 0; j < span - 2; j += 2)
      k.beam(
        grey,
        V(x, h + (j % 4 ? 2 : 0), base + dir * j),
        V(x, h + (j % 4 ? 0 : 2), base + dir * (j + 2)),
        0.24,
      );
    k.box(white, x, h + 4, back, 0.82, 9, 0.82);
    for (const z of [base, tip, tip - dir * 6])
      k.beam(steel, V(x, h + 8, back), V(x, h + 2, z), 0.14);
    for (let j = 0; j < h; j += 0.42)
      k.box(steel, x + 0.55, j, back, 0.16, 0.05, 0.63);
  }
  k.box(white, 0, h + 1, tip, half * 2 + 1, 0.98, 0.66);
  k.box(grey, 0, h + 1, base, half * 2 + 1.2, 4, 4);
  k.finish(root);
  const trolley = new Kit(),
    bar = new Kit(),
    rope = new Kit();
  trolley.box(ink, 0, h - 0.43, 0, half * 2 + 1.2, 0.51, 3.4);
  trolley.soft(white, -4, h - 1.44, 0, 1.9, 1.92, 2);
  trolley.box(glass, -4, h - 1.44, 0, 1.94, 1.14, 2.04);
  trolley.finish(root);
  bar.box(ink, 0, 0.29, 0, 11.8, 0.45, 1.52);
  bar.box(yellow, 0, 0.54, 0, 8.9, 0.44, 1.81);
  label(bar, "M  /  04", 0, 0.56, 0.92, 1.43, 0.37, 0, ink);
  for (const s of sides) {
    bar.box(yellow, 5.76 * s, 0.24, 0, 0.61, 0.48, 2.44);
    for (const e of sides) {
      bar.box(ink, 5.88 * s, 0.09, 1.155 * e, 0.23, 0.18, 0.19);
      for (let j = 0; j < 5; j++)
        bar.box(
          ink,
          s * (4.5 + j * 0.21),
          0.35,
          0.8 * e,
          0.1,
          0.49,
          0.06,
          -0.34,
        );
      for (const offset of [-0.22, 0.22])
        rope.box(ink, s * (4.8 + offset), 0.5, e * 0.62, 0.045, 1, 0.045);
      bar.wheel(steel, 4.8 * s, 0.63, e * 0.62, 0.33, 0.25);
    }
  }
  bar.finish(root);
  rope.finish(root, false);
  return (t: number) => {
    if (id === 2)
      root.position.x = l.x - 560 * (1 - ease(Math.max(51.7, t), 40, 54));
    let { base, spreader } = hoist(t, l);
    if (id === 3) {
      spreader += 14 * (1 - ease(t, 60, 66));
      base.z += 9 * (1 - ease(t, 60, 65));
    }
    trolley.position.z = base.z;
    bar.position.set(0, spreader, base.z);
    rope.position.set(0, spreader + 0.6, base.z);
    rope.scale.y = h - 0.98 - spreader;
  };
}
