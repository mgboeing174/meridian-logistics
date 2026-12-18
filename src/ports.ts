import { Object3D } from "three";
import { Kit, grey, ink, yellow, steel, white, axles, group } from "./parts";
import { stacks, mast, warehouse } from "./yard";
import { forklift, refinery } from "./landscape";
import { V } from "./journey";
export function port(parent: Object3D, dest = false) {
  const x = dest ? 780 : 220,
    z = dest ? 39 : 19,
    s = dest ? 1 : -1;
  const k = new Kit();
  k.box(dest ? "#787775" : "#737d83", x, -2.03, z + s * 47, 184, 4, 94);
  for (let j = -8; j <= 8; j++) {
    const X = x + j * 10;
    k.box(ink, X, -1.17, z, 0.85, 2.28, 0.81);
    k.box(yellow, X, 0.28, z + s * 0.95, 0.61, 0.56, 0.66);
    k.box(white, X, 0.51, z + s * 0.95, 0.84, 0.16, 0.86);
    if (Math.abs(j) > 2 && j % 2 === 0) {
      if ((!dest && j !== -4) || j > 0 || j < -6)
        stacks(k, X, z + s * (dest ? 9 : 35), (Math.abs(j) % 3) + 1);
      if (!dest || j > 0 || j < -6) mast(k, X + 7, z + (dest ? 6 : 31) * s);
    }
  }
  for (const offset of dest ? [64] : [58, 80]) {
    for (let a of [-4, 4]) {
      const X = x + offset + a;
      for (let b of [4, 14]) k.box(grey, X, 14, z + s * b, 1.12, 28, 1.12);
      for (let j = 0; j < 10; j++) {
        const Z = z + s * (j * 4 - 22);
        k.beam(steel, V(X, 21, Z), V(X, 23, Z + 2 * s), 0.2);
        k.beam(steel, V(X, 23, Z + 2 * s), V(X, 21, Z + 4 * s), 0.2);
      }
      k.box(steel, X, 23, z - 2 * s, 0.65, 0.38, 40);
      k.box(grey, X, 21, z - 2 * s, 1.32, 1.5, 40);
      for (let b of [-22, 18])
        k.beam(steel, V(X, 28, z + s * 4), V(X, 21, z + s * b), 0.21);
    }
    k.box(grey, x + offset, 21, z + s * 12, 12, 4, 8);
  }
  if (!dest)
    for (let i = -3; i <= 3; i++)
      stacks(k, x + i * 13, -25, 2 + (Math.abs(i) % 3));
  if (!dest) warehouse(k, x, -35, 87, 12, "PORT  /  02");
  if (!dest) {
    refinery(k, 253, -58, 1.32);
    forklift(k, x + 19, -9);
    for (let j = 0; j < 4; j++) stacks(k, x + 36 + 13 * j, -9, 2 + (j % 2));
  } else {
    refinery(k, 728, 109, 1.32);
    for (let i = 0; i < 3; i++) stacks(k, 711 + i * 13, 101, 2 + (i % 2));
    // Maintenance platforms and light standards behind the incoming siding.
    for (let i = -4; i <= 4; i++)
      k.box("#e4d293", x + i * 18, -0.014, 68, 0.112, 0.021, 7.3);
    forklift(k, 814, 54);
  }
  for (let i = -14; i <= 14; i++) {
    const X = x + i * 6;
    k.box("#41484d", X, -0.028, z + s * 44, 0.023, 0.008, 88);
    k.box("#495255", x, -0.028, z + s * (i + 15) * 3, 181, 0.009, 0.024);
  }
  if (!dest) {
    // Pier lane lighting, storm drains, crane travel guides and tie-downs.
    for (const dz of [5, 13]) {
      k.box("#3c4144", x, -0.017, dz, 177, 0.024, 0.155);
      k.box("#91908c", x, -0.005, dz, 177, 0.017, 0.053);
    }
    forklift(k, 245, 8);
    for (let j = 0; j < 4; j++) {
      const X = 261 + j * 9;
      k.box("#d6c890", X, -0.016, 7.9, 0.104, 0.01, 9);
      for (const dz of [5, 11]) k.box(steel, X + 2, 0.27, dz, 0.58, 0.56, 0.29);
    }
  }
  for (let i = -5; i < 6; i++) {
    const X = x + i * 15;
    k.box("#e6cd82", X, -0.02, z + 3 * s, 14.47, 0.012, 0.133);
    if (Math.abs(i) > 1) {
      for (let j = 0; j < 7; j++)
        k.box(
          "#d8dbcf",
          X + j * 0.69,
          -0.018,
          z + 6 * s,
          0.25,
          0.017,
          2.3,
          0,
          -0.52,
        );
    }
  }
  k.finish(parent);
}
export function carrier(parent: Object3D) {
  const root = group(parent, 780),
    platform = new Kit();
  platform.box(ink, 0, 0.72, 0, 12.3, 0.5, 2.82);
  platform.box(yellow, 0, 0.925, 0, 12.39, 0.15, 2.9);
  const spin: Array<(d: number) => void> = [];
  for (const x of [-5, -3, 0, 3, 5]) {
    const axle = group(platform, x);
    axle.rotation.y = -Math.PI / 2;
    spin.push(axles(axle, [-0.76, 0.76], 0.34));
  }
  platform.finish(root);
  return (z: number) => {
    root.position.z = z;
    for (const fn of spin) fn(z - 42);
  };
}
