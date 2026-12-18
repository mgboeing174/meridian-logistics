import * as T from "three";
import {
  Kit,
  label,
  ink,
  white,
  steel,
  glass,
  grey,
  freight,
  sides,
  mobile,
} from "./parts";
import { V } from "./journey";
// Loft a flared hull along transverse sections with a raked bow.
export function vessel(parent: T.Object3D) {
  const deck = new Kit();
  const stations = [
    [-39, 5],
    [-35, 7.6],
    [-28, 8],
    [23, 8],
    [30, 7.4],
    [35, 6],
    [40, 3.4],
    [44, 0.06],
  ];
  const levels = [
    [-5, 0.69],
    [-0.94, 0.92],
    [3.65, 1],
    [4, 1],
  ];
  function point(i: number, j: number, s: number) {
    const [x, z] = stations[i],
      [y, m] = levels[j];
    return [
      x + (x > 30 ? (m - 1) * 13 : x < -32 ? (1 - m) * 6 : 0),
      y,
      z * m * s,
    ];
  }
  for (let j = 0; j < 4; j++) {
    const pts: number[] = [];
    for (let i = 0; i < stations.length - 1; i++)
      for (const s of sides) {
        const a = point(i, j, s),
          b = point(i + 1, j, s),
          c = j === 3 ? point(i, j, 0) : point(i, j + 1, s),
          d = j === 3 ? point(i + 1, j, 0) : point(i + 1, j + 1, s);
        pts.push(...a, ...b, ...c, ...c, ...b, ...d);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    geo.computeVertexNormals();
    const part = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({
        color: ["#9d4437", "#172c40", white, steel][j],
        side: T.DoubleSide,
      }),
    );
    part.castShadow = part.receiveShadow = true;
    deck.add(part);
  }
  deck.box(ink, -39, 0, 0, 0.06, 8, 9.8);
  for (const s of sides) {
    for (let i = 0; i < stations.length - 1; i++) {
      const [x, z] = stations[i],
        [X, Z] = stations[i + 1];
      deck.beam(white, V(x, 4.83, s * z), V(X, 4.83, s * Z), 0.075);
      for (let j = 0; j < X - x; j += 1.8)
        deck.box(
          white,
          x + j,
          4.4,
          (z + ((Z - z) * j) / (X - x)) * s,
          0.065,
          0.81,
          0.065,
        );
    }
    label(deck, "MERIDIAN", 0, 1.46, s * 8.04, 14, 2.2, s === 1 ? 0 : Math.PI);
    for (let j = 0; j < 8; j++)
      deck.wheel(ink, 21 + j * 0.45, 3.17, s * 8, 0.115, 0.06);
  }
  for (let i = -2; i <= 2; i++)
    for (let row = -2; row <= 2; row++) {
      const count =
        i === 0
          ? row === 0
            ? 2
            : row > 0
              ? 1
              : 2
          : 2 + Math.abs((i + row) % 2);
      for (let j = 0; j < count; j++) {
        const c = [white, "#708795", "#46596e", "#a2b1b5", "#d1d3cc"][
          Math.abs(i * 11 + row * 3 + j) % 5
        ];
        const x = i * 12.45,
          y = 4 + j * 2.6,
          z = row * 2.55;
        if (!mobile && Math.abs(row) === 2) freight(deck, x, y, z, c);
        else {
          deck.box(c, x, y + 1.3, z, 12, 2.6, 2.44);
          deck.box(steel, x, y + 0.06, z, 12, 0.1, 2.46);
        }
      }
    }
  deck.box(white, -34, 8, 0, 6, 8, 10);
  for (let j = 0; j < 4; j++) {
    deck.box(grey, -34, 5 + j * 1.9, 0, 6.3, 0.18, 11.3);
    for (let m = 0; m < 5; m++)
      deck.box(glass, -36 + m, 6 + j * 1.9, 0, 0.5, 0.67, 10.12);
  }
  deck.box(white, -33.8, 12, 0, 6.8, 1, 14);
  deck.box(glass, -33.55, 12.92, 0, 6.6, 1.1, 13.6);
  for (let j = -6; j <= 6; j++)
    deck.box(white, -30.22, 13, j, 0.14, 1.23, 0.12);
  deck.box(white, -33.6, 13.6, 0, 7.1, 0.36, 14.2);
  deck.box(ink, -36, 13, 0, 2, 3, 3);
  deck.box(steel, 35, 6.2, 0, 0.21, 4.4, 0.21);
  deck.box(white, 35, 7.5, 0, 0.14, 0.16, 4);
  for (let i = 0; i < 4; i++)
    deck.box(ink, 33, 4.56, i * 2 - 3, 1.15, 1.1, 1.25);
  return deck.finish(parent);
}
