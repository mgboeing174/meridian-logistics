import { Object3D } from "three";
import { Kit, grey, ink, yellow, steel, white, axles, group } from "./parts";
import { stacks, mast, warehouse } from "./yard";
import { V } from "./journey";
export function port(parent: Object3D, dest = false) {
  const x = dest ? 780 : 220,
    z = dest ? 39 : 19,
    s = dest ? 1 : -1;
  const k = new Kit();
  k.box("#adb8bf", x, -2.03, z + s * 47, 184, 4, 94);
  for (let j = -8; j <= 8; j++) {
    const X = x + j * 10;
    k.box(ink, X, -1.17, z, 0.85, 2.28, 0.81);
    k.box(yellow, X, 0.28, z + s * 0.95, 0.61, 0.56, 0.66);
    k.box(white, X, 0.51, z + s * 0.95, 0.84, 0.16, 0.86);
    if (Math.abs(j) > 2 && j % 2 === 0) {
      if (!dest || j > 0 || j < -6)
        stacks(k, X, z + s * (dest ? 9 : 35), (Math.abs(j) % 3) + 1);
      if (!dest || j > 0 || j < -6) mast(k, X + 7, z + (dest ? 6 : 31) * s);
    }
  }
  for (const offset of [64]) {
    for (let a of [-4, 4]) {
      const X = x + offset + a;
      for (let b of [4, 14]) k.box(grey, X, 12, z + s * b, 1.12, 24, 1.12);
      k.box(grey, X, 17, z - 2 * s, 1.32, 1.5, 40);
      for (let b of [-22, 18])
        k.beam(steel, V(X, 24, z + s * 4), V(X, 17, z + s * b), 0.21);
    }
    k.box(grey, x + offset, 17, z + s * 12, 12, 4, 8);
  }
  if (!dest)
    for (let i = -3; i <= 3; i++)
      stacks(k, x + i * 13, -25, 2 + (Math.abs(i) % 3));
  if (!dest) warehouse(k, x, -35, 87, 12, "PORT  /  02");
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
