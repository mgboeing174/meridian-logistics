import * as T from "three";
import { Kit, ink, steel, grey, white, yellow, mobile } from "./parts";
import { V, ease } from "./journey";
// Low ridgelines and a second, hazier range break up the distant horizon.
export function ridges(
  parent: T.Object3D,
  center: number,
  width: number,
  z: number,
) {
  for (let band = 0; band < 2; band++) {
    const g = new T.PlaneGeometry(width, 118, 130, 22);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        d = p.getZ(i);
      const t = (1 - Math.abs(d / 59)) * ease(width * 0.5 - Math.abs(x), 0, 45);
      const elevation =
        13 +
        5 * Math.cos(x * 0.05 + band * 12) +
        4 * Math.sin(0.079 * x + 0.12 * d) +
        2 * Math.sin(x * 0.27 + 0.48 * d) +
        1.12 * Math.sin(x * 0.59 + d * 0.91);
      p.setY(i, -3 + elevation * t * (1 + band * 0.72));
    }
    g.computeVertexNormals();
    const mesh = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        color: band ? "#5b686e" : "#4c594e",
        roughness: 1,
      }),
    );
    mesh.position.set(center, 0, z - 59 - band * 52);
    parent.add(mesh);
  }
}
export function fence(k: Kit, x: number, z: number, length: number) {
  for (let i = 0; i <= length; i += 3)
    k.box(steel, x + i, 1.07, z, 0.08, 2.18, 0.083);
  for (let i = 0; i < 4; i++)
    k.box(ink, x + length / 2, 0.34 + 0.56 * i, z, length, 0.038, 0.041);
  if (!mobile)
    for (let i = 0; i < length; i += 0.21)
      k.box(steel, x + i, 1.084, z, 0.021, 1.79, 0.027);
}
export function forklift(k: Kit, x: number, z: number) {
  k.soft("#d4972e", x, 0.67, z, 2.85, 0.97, 1.61);
  k.soft(ink, x + 0.12, 1.22, z, 1.18, 0.23, 1.24);
  k.soft(ink, x - 0.23, 1.54, z, 0.24, 0.72, 0.91);
  k.box(ink, x + 0.24, 2.59, z, 1.95, 0.146, 1.75);
  k.box(yellow, x - 0.37, 2.78, z, 0.18, 0.31, 0.18);
  for (const s of [-1, 1]) {
    for (const e of [-1, 1]) {
      k.wheel("#182127", x + e * 0.91, 0.401, z + s * 0.786, 0.401, 0.316);
      k.wheel(steel, x + e * 0.91, 0.401, z + s * 0.966, 0.214, 0.074);
      k.box(
        ink,
        x + 0.24 + e * 0.806,
        1.847,
        z + s * 0.713,
        0.092,
        1.54,
        0.094,
      );
    }
    k.box(ink, x + 1.54, 1.68, z + 0.55 * s, 0.16, 3.22, 0.12);
    k.box(steel, x + 1.39, 1.423, z + 0.49 * s, 0.084, 2.33, 0.076);
    k.box(ink, x + 2.49, 0.19, z + 0.437 * s, 1.923, 0.069, 0.131);
  }
  for (const y of [0.27, 0.76, 3.19])
    k.box(steel, x + 1.56, y, z, 0.115, 0.118, 1.28);
}
export function refinery(k: Kit, x: number, z: number, scale = 1) {
  for (let i = 0; i < 5; i++) {
    const h = (9 + (i % 3) * 4) * scale,
      X = x + i * 6;
    k.part(tank, "#9ca5a7", X, h / 2, z, 5.13, h, 5.13);
    for (const y of [0.1, 0.4, 0.8, 0.99])
      k.part(tank, steel, X, y * h, z, 5.28, 0.135, 5.28);
    k.part(tank, white, X, h, z, 4.59, 0.56, 4.59);
    k.beam(steel, V(X + 1, h, z), V(X + 1, 19 * scale, z), 0.24);
    k.box(grey, X, 2.7, z + 2.66, 0.32, 5.4, 0.35);
  }
  for (const y of [18.8, 19.27])
    k.box(steel, x + 12, y * scale, z, 29, 0.29, 0.29);
  for (let j = 0; j < 3; j++) {
    const X = x + 34 + j * 4.2;
    k.part(tank, steel, X, 11 * scale, z, 1.59, 22 * scale, 1.59);
    for (let i = 0; i < 4; i++)
      k.part(
        tank,
        i % 2 ? "#984135" : white,
        X,
        (16 + 1.56 * i) * scale,
        z,
        1.61,
        1.54 * scale,
        1.61,
      );
  }
}
const tank = new T.CylinderGeometry(0.5, 0.5, 1, 18);
export function apron(k: Kit, x: number, z: number) {
  for (const s of [-1, 1]) {
    for (const offset of [1.36, 1.64]) {
      const X = x + s * offset;
      for (let j = 0; j < 37; j++)
        k.box(
          "#64625d",
          X + 0.011 * Math.sin(j),
          -0.022,
          z + 3 + j * 0.432,
          0.15,
          0.005,
          0.436,
        );
    }
    k.box("#ded8c3", x + s * 7.48, -0.021, z + 10, 0.102, 0.012, 15);
    for (let i = 0; i < 16; i++) {
      const X = x + s * (9.68 + i * 1.87);
      k.box(ink, X, -0.019, z - 2.97, 1.88, 0.013, 0.26);
      if (!mobile)
        for (let j = 0; j < 13; j++)
          k.box(
            steel,
            X - 0.9 + j * 0.146,
            -0.008,
            z - 2.97,
            0.031,
            0.012,
            0.259,
          );
    }
  }
  forklift(k, x - 16, z - 1.27);
  fence(k, x - 41, z - 13.29, 30);
  for (let j = 0; j < 6; j++) {
    k.box(ink, x - 9.9, 0.46, z + 1.65 - j * 0.61, 0.15, 0.94, 0.16);
    k.box(yellow, x - 9.9, 0.75, z + 1.65 - j * 0.61, 0.16, 0.19, 0.17);
  }
}
