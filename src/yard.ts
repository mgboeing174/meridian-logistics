import { Object3D } from "three";
import {
  Kit,
  contact,
  freight,
  grey,
  glass,
  ink,
  steel,
  white,
  yellow,
  mobile,
  label,
} from "./parts";
export function warehouse(
  k: Kit,
  x: number,
  z: number,
  w: number,
  h: number,
  name: string,
) {
  k.box(grey, x, h / 2, z - 8, w, h, 16);
  k.box(white, x, h, z - 8, w + 0.6, 0.35, 16.6);
  k.box(glass, x, h * 0.7, z, w, 0.94, 0.1);
  k.box(white, x, h * 0.62, z, w, 0.12, 0.4);
  for (let i = 0; i < w; i += mobile ? 2 : 0.9)
    k.box(white, x + i - w / 2, h / 2, z + 0.06, 0.065, h, 0.13);
  for (let i = 4; i < w - 3; i += 7) {
    const X = x + i - w / 2;
    k.box(ink, X, 2.25, z + 0.2, 4.55, 4.5, 0.25);
    k.box(steel, X, 2.13, z + 0.37, 3.86, 4.26, 0.08);
    k.box(white, X, 4.58, z + 1, 5.6, 0.18, 2.4);
    for (let j = 0; j < 11; j++)
      k.box(grey, X, j * 0.39, z + 0.427, 3.86, 0.04, 0.045);
  }
  label(
    k,
    name,
    x,
    h * 0.86,
    z + 0.2,
    Math.min(12, w * 0.55),
    h * 0.19,
    0,
    ink,
  );
}
export function stacks(k: Kit, x: number, z: number, n: number) {
  for (let j = 0; j < n; j++)
    freight(
      k,
      x,
      j * 2.6,
      z,
      [steel, "#d3d9db", "#536c7e", "#97a7ab", white][
        Math.abs(Math.round(x + j * 3)) % 5
      ],
    );
  contact(k, x, 0, z, 16, 4);
}
export function mast(k: Kit, x: number, z: number) {
  k.box(steel, x, 7, z, 0.17, 14, 0.17);
  k.box(ink, x, 14, z, 2, 0.12, 0.4);
  for (let i = -1; i <= 1; i++)
    k.box(white, x + i * 0.7, 14.2, z, 0.58, 0.44, 0.27);
}
export function pad(parent: Object3D, x: number, z: number) {
  const k = new Kit();
  k.box("#b1babd", x, -0.32, z - 17, 92, 0.58, 72);
  k.box("#adb6ba", x, -0.015, z, 14.75, 0.03, 3.28);
  for (let j = -7; j < 8; j++) {
    k.box("#919da3", x + j * 6, -0.028, z - 15, 0.024, 0.01, 68);
    k.box("#919da3", x, -0.028, z + j * 6 - 20, 88, 0.01, 0.024);
  }
  for (const e of [-1, 1]) {
    k.box(yellow, x, -0.008, z + 1.72 * e, 15, 0.02, 0.095);
    k.box(yellow, x + 7.46 * e, -0.008, z, 0.1, 0.02, 3.5);
    for (let j = 0; j < 9; j++)
      k.box(
        white,
        x + e * 8.7,
        -0.009,
        z - 1.36 + j * 0.36,
        1.3,
        0.02,
        0.145,
        0,
        0.4,
      );
  }
  warehouse(k, x - 17, z - 24, 47, 9, "Meridian");
  warehouse(k, x + 29, z - 29, 36, 12, "TERMINAL   04");
  for (let j = 0; j < 3; j++) {
    stacks(k, x - 16 - j * 12.4, z - 11, 3 - (j % 2));
    stacks(k, x + 16 + j * 12.4, z - 14, (j % 2) + 2);
    mast(k, x + j * 25 - 26, z - 16);
  }
  if (x === 0) for (let i = 0; i < 2; i++) stacks(k, x - 28 - i * 13, z, 2);
  k.finish(parent);
}
