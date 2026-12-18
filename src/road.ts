import { Object3D } from "three";
import { Kit, steel, white, ink, grey } from "./parts";
import { pad, warehouse, mast } from "./yard";
import { ridges, refinery, fence } from "./landscape";
import { tuft } from "./foliage";
import { V } from "./journey";
export function road(parent: Object3D) {
  pad(parent, 0, 6);
  const k = new Kit();
  k.box("#343941", 105, -0.1, -2.3, 278, 0.2, 10);
  k.box("#6b7143", 60, -1.42, -44, 136, 2.64, 188);
  for (const z of [2.31, -7]) k.box(white, 105, 0.004, z, 275, 0.008, 0.125);
  for (let i = -4; i < 40; i++)
    k.box(white, i * 6, 0.006, -2.4, 3, 0.012, 0.14);
  for (const s of [-1, 1]) {
    k.box("#605e54", 108, -0.078, -2.3 + s * 5.65, 123, 0.13, 1.74);
    for (let i = 0; i < 48; i++) {
      const x = 47 + i * 2.56;
      k.box("#aba794", x, 0.033, -2.3 + s * 5.44, 2.53, 0.13, 0.256);
      k.box("#e3d4ac", x, 0.022, -2.3 + s * 4.44, 0.121, 0.045, 0.08);
    }
  }
  for (const z of [4, -8]) {
    k.box(steel, 107, 0.58, z, 122, 0.17, 0.1);
    for (const y of [0.5, 0.66]) k.box("#9b9fa2", 107, y, z, 122, 0.039, 0.161);
    for (let x = 47; x < 168; x += 6)
      k.box("#e2c89a", x, 0.66, z + 0.083, 0.1, 0.12, 0.051);
    for (let i = 46; i < 169; i += 3) k.box(grey, i, 0.36, z, 0.13, 0.85, 0.12);
  }
  for (let i = 0; i < 70; i++) {
    const x = 44 + i * 1.8;
    if (x < 127 && i % 13 < 8)
      k.tree(
        x,
        -11 - 18 * Math.abs(Math.sin(i * 453)),
        6.6 + 4.2 * Math.cos(i * 8),
      );
    for (let j = 0; j < 5; j++) {
      const Z = Math.sin(61 * i + j);
      if (x < 127)
        tuft(
          k,
          x + j * 0.35,
          -0.14,
          5.4 + Z * 0.51,
          0.22 + 0.137 * Z,
          "#979246",
        );
      if (x < 127)
        tuft(k, x + j * 0.33, -0.14, -9.88 + Z, 0.51 + 0.27 * Z, "#797836");
    }
    if (i % 4 === 1 && x < 127) k.tree(x, -11, 1.5 + Math.cos(x));
    if (i % 8 === 3 && x < 127) k.tree(x, 6, 0.56 + 0.18 * Math.sin(x));
    if (i % 10 === 0) {
      mast(k, x, -8);
      if (i === 0 || i === 50) warehouse(k, x, -34, 35, 8, "M  /  04");
    }
  }
  for (const z of [-12, 34]) k.box(grey, 126, 3.5, z, 2.4, 7, 1.6);
  k.box("#989990", 126, 7.4, 0, 8, 0.94, 72);
  for (let i = 0; i < 5; i++) {
    const X = 122.7 + i * 1.63;
    k.box(steel, X, 6.48, 0, 0.28, 0.98, 72);
    k.box(ink, X, 6, 0, 0.67, 0.11, 72);
  }
  for (const z of [-12, 34]) k.box("#aca99f", 126, 5.8, z, 8.21, 0.73, 2.22);
  for (let j = 0; j < 60; j++)
    k.box("#625f55", 126, 7.94, -35 + j * 1.18, 8, 0.15, 1.16);
  for (let x of [122, 130]) k.beam(steel, V(x, 8, -36), V(x, 8, 36), 0.42);
  fence(k, 46, -9, 114);
  refinery(k, 75, -52, 0.96);
  ridges(parent, 80, 290, -56);
  for (let i = 0; i < 5; i++) {
    const X = 55 + 22 * i;
    k.box(steel, X, 3.5, -8, 0.124, 7.2, 0.124);
    k.beam(steel, V(X, 7, -8), V(X + 3, 8.21, -8), 0.128);
    k.box(white, X + 3.38, 8.2, -8, 1.41, 0.13, 0.42);
  }
  for (let j = 0; j < 30; j++) {
    const z = j * 2.38 - 35;
    for (const x of [122, 130]) k.box(steel, x, 8.38, z, 0.077, 0.97, 0.074);
  }
  for (const x of [122, 130]) k.box(ink, x, 8.82, 0, 0.088, 0.091, 72);
  k.finish(parent);
}
