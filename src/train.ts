import { Object3D } from "three";
import { railAt } from "./journey";
import {
  Kit,
  ink,
  steel,
  white,
  glass,
  grey,
  yellow,
  rubber,
  axles,
  freight,
  label,
  sides,
  group,
  contact,
} from "./parts";
function locomotive(k: Kit) {
  k.box(ink, 0, 1.24, 0, 17.9, 0.38, 2.95);
  k.soft("#33485a", -2, 2.76, 0, 13.5, 2.94, 2.44);
  k.soft(white, 5.73, 3, 0, 3.86, 3.4, 2.94);
  k.soft(glass, 6.03, 3.74, 0, 3.44, 1.22, 2.98);
  k.soft(white, 5.94, 4.43, 0, 4.09, 0.63, 3.08);
  k.soft(white, 7.42, 2.06, 0, 2.83, 1.62, 2.76);
  k.box(rubber, 8.93, 1, 0, 0.32, 1.23, 2.85);
  k.box(steel, 7.76, 3.75, 0, 0.15, 1.25, 0.13);
  for (const s of sides) {
    k.box(white, 6.9, 3.7, s * 1.49, 0.11, 1.21, 0.05);
    k.box(yellow, 0, 1.47, s * 1.46, 17.87, 0.21, 0.08);
    k.box(yellow, -2.46, 2.42, s * 1.45, 12.56, 0.061, 0.056);
    for (let j = 0; j < 10; j++)
      k.box(grey, -8.65 + j * 1.35, 1.92, s * 1.44, 0.046, 0.99, 0.05);
    for (let j = 0; j < 32; j++)
      k.box(steel, -8.18 + j * 0.17, 3.38, s * 1.23, 0.07, 1.24, 0.1);
    for (let j = 0; j < 6; j++)
      k.box(ink, 0.7 + j * 0.43, 2.91, s * 1.23, 0.04, 2.47, 0.04);
    k.box(ink, 8.86, 2.52, s * 0.89, 0.09, 0.51, 0.62);
    k.box("#fff8cf", 8.92, 2.54, s * 0.89, 0.07, 0.28, 0.45);
    label(k, "Meridian", 0.17, 3.29, s * 1.29, 4.2, 1, s === 1 ? 0 : Math.PI);
  }
  k.box(ink, 0, 0.69, 0, 7, 0.76, 2.35);
  for (let i = 0; i < 3; i++) k.soft(steel, -7 + i * 2.5, 4.25, 0, 2, 0.22, 2);
}
export function train(parent: Object3D) {
  const root = group(parent);
  const cars = [16.3, 0, -14, -28, -42].map((offset, i) => {
    const k = new Kit(),
      span = i === 0 ? 5.85 : 4.65;
    if (i === 0) locomotive(k);
    else {
      k.box(ink, 0, 0.96, 0, 13.55, 0.29, 2.49);
      k.box(steel, 0, 1.16, 0, 13.52, 0.18, 2.68);
      for (const s of sides) {
        k.box(ink, 0, 0.81, s * 1.24, 7, 0.34, 0.09);
        for (let j = -6; j <= 6; j++)
          k.box(j % 3 ? grey : yellow, j, 1.07, s * 1.33, 0.32, 0.11, 0.04);
      }
      if (i > 1)
        freight(k, 0, 1.25, 0, [white, grey, steel, "#41586b", grey][i]);
    }
    contact(k, 0, 0.15, 0, 17, 3.6);
    k.finish(root);
    const bogies = sides.map((s) => {
      const b = new Kit();
      b.box(ink, 0, 0.65, 0, 2.8, 0.32, 1.35);
      for (const e of sides) {
        b.box(rubber, 0, 0.57, e * 0.99, 2.53, 0.32, 0.16);
        for (let j = -1; j <= 1; j++)
          b.wheel(steel, j * 0.86, 0.55, e * 1.13, 0.152, 0.12);
        for (let j = 0; j < 4; j++)
          b.box(steel, 0, 0.39 + j * 0.107, e * 1.11, 0.67, 0.049, 0.13);
      }
      const spin = axles(b, [-0.87, 0.87], 0.39, true);
      b.finish(root);
      return (d: number) => {
        const { pos, yaw } = railAt(d + s * span);
        b.position.copy(pos);
        b.rotation.y = yaw;
        spin(d);
      };
    });
    return (distance: number) => {
      const d = distance + offset;
      const { pos, yaw } = railAt(d);
      k.position.copy(pos);
      k.rotation.y = yaw;
      bogies.forEach((update) => update(d));
    };
  });

  // Couplers follow the tangent at the nominal joint between cars.
  const joints = [7, -7, -21, -35].map((d) => {
    const c = new Kit();
    c.box(ink, 0, 0.98, 0, 2, 0.23, 0.37);
    c.finish(root);
    return (distance: number) => {
      const p = railAt(distance + d);
      c.position.copy(p.pos);
      c.rotation.y = p.yaw;
    };
  });
  return (distance: number) => {
    cars.forEach((f) => f(distance));
    joints.forEach((f) => f(distance));
  };
}
