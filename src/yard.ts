import { V } from "./journey";
import { apron } from "./landscape";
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
  const warm = x > 900,
    shed = x < 0 || x === 220 || x === 873;
  const cladding = warm ? "#988b7d" : shed ? "#384958" : "#a2a9a8";
  const trim = shed ? "#61717b" : "#727e84";
  // plinth, folded roof fascia, glazed clerestory and exposed mullions
  k.box("#777773", x, 0.52, z - 8, w + 0.16, 1.04, 16.21);
  k.box(ink, x, h - 0.09, z + 0.22, w + 0.51, 0.22, 0.29);
  k.box(trim, x, h * 0.76, z + 0.1, w, 0.14, 0.21);
  for (let i = 0; i < w - 1; i += 2.7)
    k.box(ink, x + i - w / 2 + 0.44, h * 0.695, z + 0.104, 0.066, 0.98, 0.081);
  for (const s of [-1, 1]) {
    const X = x + s * (w * 0.5 + 0.064);
    k.box(ink, X, h * 0.7, z - 8, 0.12, 1.17, 16);
    k.box(steel, X, h * 0.62, z - 8, 0.19, 0.12, 16);
    for (let i = 1; i < 16; i += 1.2)
      k.box(trim, X, h * 0.51, z - i, 0.25, h, 0.113);
    const pipe = X - s * 0.48;
    k.box("#afbab9", pipe, h * 0.5, z + 0.24, 0.168, h, 0.174);
    for (let i = 1; i < h; i += 1.66)
      k.box(ink, pipe, i, z + 0.24, 0.21, 0.08, 0.218);
  }
  if (shed) {
    for (let i = 0; i + 7 < w; i += 8) {
      const X = x + i - w / 2 + 3.5;
      k.box("#657986", X, h + 0.94, z - 8, 6.65, 1.55, 10.77);
      k.box(glass, X, h + 1, z - 2.57, 6.5, 1.16, 0.198);
      k.box("#a3a9a5", X, h + 1.84, z - 8, 7.15, 0.25, 11.4, -0.071);
      for (let j = -2; j <= 2; j++)
        k.box(steel, X + j * 1.2, h + 1, z - 2.42, 0.079, 1.3, 0.11);
    }
  } else {
    const X = x - w / 2 + 2.85;
    for (let j = 0; j < 18; j++) {
      const px = X + j * 0.26;
      k.box(steel, px, 0.18 + j * 0.17, z + 1.25, 0.29, 0.17, 1.41);
      if (j % 3 === 0)
        k.box(yellow, px, 0.72 + j * 0.17, z + 1.95, 0.052, 1.16, 0.055);
    }
    k.beam(yellow, V(X, 1.25, z + 1.95), V(X + 4.58, 4.22, z + 1.95), 0.07);
    k.box(ink, X + 5.2, 3.04, z + 1.26, 1.53, 0.25, 1.51);
    k.box(glass, X + 5.2, 4.25, z + 0.29, 1.17, 2.29, 0.4);
  }

  k.box(cladding, x, h / 2, z - 8, w, h, 16);
  k.box(white, x, h, z - 8, w + 0.6, 0.35, 16.6);
  k.box(glass, x, h * 0.7, z, w, 0.94, 0.1);
  k.box(white, x, h * 0.62, z, w, 0.12, 0.4);
  for (let i = 0; i < w; i += mobile ? 1.2 : 0.59)
    k.box(trim, x + i - w / 2, h / 2, z + 0.06, 0.065, h, 0.13);
  for (let i = shed ? 4 : 12; i < w - 3; i += 7) {
    const X = x + i - w / 2;
    k.box("#262c32", X, 4.71, z + 1, 5.73, 0.148, 2.54);
    for (const s of [-1, 1]) {
      k.box("#35434a", X + s * 2.05, 2.24, z + 0.34, 0.22, 4.48, 0.34);
      k.beam(
        steel,
        V(X + 2.22 * s, 5.57, z + 0.11),
        V(X + 2.22 * s, 4.73, z + 2.1),
        0.053,
      );
    }
    k.box(ink, X, 2.25, z + 0.2, 4.55, 4.5, 0.25);
    k.box(steel, X, 2.13, z + 0.37, 3.86, 4.26, 0.08);
    for (const s of [-1, 1]) {
      k.box(yellow, X + 2.34 * s, 0.582, z + 0.94, 0.13, 1.164, 0.13);
      k.box(ink, X + 2.34 * s, 0.92, z + 0.94, 0.14, 0.115, 0.14);
      k.box("#c4d5de", X + s * 1.08, 2.4, z + 0.459, 1.16, 0.42, 0.036);
    }
    k.box(white, X, 4.58, z + 1, 5.6, 0.18, 2.4);
    for (let j = 0; j < 11; j++)
      k.box(grey, X, j * 0.39, z + 0.427, 3.86, 0.04, 0.045);
  }
  for (let i = 0; i < w - 4 && !shed; i += 11) {
    const X = x + i - w / 2 + 3;
    k.box(steel, X, h + 0.56, z - 6, 3.21, 1.13, 2.31);
    for (let j = 0; j < 5; j++)
      k.box(ink, X, h + 0.22 + j * 0.16, z - 4.82, 2.79, 0.086, 0.045);
  }
  label(
    k,
    name,
    x + (x === -17 ? -5 : 0),
    h * 0.86,
    z + 0.2,
    Math.min(8, w * 0.43),
    h * 0.143,
    0,
    white,
  );
}
export function stacks(k: Kit, x: number, z: number, n: number) {
  for (let j = 0; j < n; j++)
    freight(
      k,
      x,
      j * 2.6,
      z,
      ["#314e59", "#9b5242", "#344659", "#6c7972", "#c3b7a2"][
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
  k.box("#71716e", x, -0.32, z - 17, 92, 0.58, 72);
  k.box("#656c6c", x, -0.015, z, 14.75, 0.03, 3.28);
  for (let j = -7; j < 8; j++) {
    k.box("#3b4448", x + j * 6, -0.028, z - 15, 0.024, 0.01, 68);
    k.box("#3b4448", x, -0.028, z + j * 6 - 20, 88, 0.01, 0.024);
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
  apron(k, x, z);
  warehouse(k, x - 17, z - 24, 47, x ? 9 : 11, x ? "Meridian" : "BAY   04");
  for (const s of [-1, 1]) {
    for (let n = 0; n < 7; n++) {
      const X = x + s * (12 + n * 4.8);
      k.box("#d1c7ad", X, -0.02, z + 1, 0.1, 0.012, 15);
      k.box("#bfb7a8", X, 0.055, z + 8.65, 4.72, 0.16, 0.29);
    }
  }
  if (!x) {
    // Guardrail at the pedestrian crossing, on the camera side of the pad.
    for (const X of [-1, 1.2, 3.4, 5.6]) {
      k.box(ink, X, 0.07, 19.63, 0.38, 0.17, 0.42);
      k.box("#374651", X, 0.59, 19.63, 0.135, 1.18, 0.145);
      k.box("#b7aaa0", X, 1.16, 19.63, 0.16, 0.055, 0.17);
      k.box("#dea63d", X, 0.98, 19.63, 0.145, 0.126, 0.154);
    }
    for (const y of [0.52, 1.12])
      k.box("#344047", 2.3, y, 19.63, 6.64, 0.087, 0.11);
    // A second recessed shed closes the sight line down the loading yard.
    warehouse(k, -61, -29, 39, 15, "DISPATCH");
    for (let i = 0; i < 6; i++) stacks(k, -57 - i * 12.4, -6, 2 + (i % 2));
  }
  warehouse(
    k,
    x + 29,
    z - 29,
    36,
    12,
    x > 900 ? "INLAND   07" : "TERMINAL   04",
  );
  for (let j = 0; j < 3; j++) {
    stacks(k, x - 16 - j * 12.4, z - 11, 2 - (j % 2));
    stacks(k, x + 16 + j * 12.4, z - 18, (j % 2) + 1);
    mast(k, x + j * 25 - 26, z - 16);
  }
  if (x === 0) for (let i = 0; i < 2; i++) stacks(k, x - 28 - i * 13, z, 2);
  k.finish(parent);
}
