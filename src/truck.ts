import { Object3D } from "three";
import {
  axles,
  contact,
  glass,
  grey,
  ink,
  Kit,
  label,
  orange,
  rubber,
  sides,
  steel,
  white,
  yellow,
} from "./parts";
export function tractor(parent: Object3D) {
  const k = new Kit();
  k.box(ink, 1.6, 0.88, 0, 15.8, 0.37, 1.4);
  k.box(steel, 0, 1.19, 0, 12.32, 0.26, 2.46);
  k.box(rubber, 5, 1.085, 0, 2, 0.14, 2);
  for (let i = -5; i < 6; i++) k.box(ink, i, 1, 0, 0.15, 0.24, 2.2);
  k.soft(white, 8.49, 1.54, 0, 2.56, 1.13, 2.46);
  k.soft(white, 7.64, 2.67, 0, 1.18, 2.8, 2.47);
  k.soft(glass, 8.75, 2.63, 0, 2, 1.24, 2.39);
  k.soft(white, 8.49, 3.48, 0, 2.7, 0.64, 2.49);
  k.soft(white, 8.34, 3.89, 0, 2.4, 0.55, 2.41);
  k.box(ink, 9.8, 3.21, 0, 0.22, 0.14, 2.46);
  k.soft(white, 9.56, 0.74, 0, 0.55, 0.69, 2.48);
  k.soft(ink, 9.77, 1.29, 0, 0.21, 1.35, 1.77);
  for (let j = 0; j < 8; j++)
    k.box(
      j === 6 ? white : steel,
      9.88,
      0.74 + j * 0.15,
      0,
      0.025,
      0.046,
      1.61,
    );
  k.box(orange, 9.9, 0.62, 0, 0.025, 0.14, 0.5);
  for (const s of sides) {
    k.box(white, 9.57, 2.57, 1.17 * s, 0.115, 1.2, 0.1, 0.14);
    k.box(ink, 8.32, 2.62, 1.2 * s, 0.11, 1.21, 0.06);
    k.box(ink, 9.46, 2.93, 1.39 * s, 0.08, 0.08, 0.47);
    k.soft(ink, 9.45, 2.68, s * 1.58, 0.19, 0.59, 0.21);
    k.soft(white, 9.5, 2.72, s * 1.62, 0.17, 0.46, 0.16);
    k.soft(steel, 6.87, 0.71, s * 0.94, 1.68, 0.66, 0.47);
    k.soft(white, 7.01, 0.72, s * 1.215, 1.48, 0.72, 0.12);
    k.box(ink, 8.58, 1.88, s * 1.24, 0.31, 0.047, 0.045);
    k.box(orange, 8.44, 1.35, s * 1.237, 2.51, 0.08, 0.03);
    k.soft(ink, 9.832, 0.97, s * 1.04, 0.09, 0.49, 0.39);
    k.box("#fff6d6", 9.883, 1.04, s * 1.04, 0.02, 0.16, 0.33);
    k.box(yellow, 9.884, 0.87, s * 1.04, 0.02, 0.06, 0.31);
    k.box(white, 0, 1.21, s * 1.24, 12.3, 0.13, 0.025);
    for (let j = -6; j <= 6; j++)
      k.box(orange, j, 1.21, s * 1.256, 0.39, 0.085, 0.02);
    for (let j = 0; j < 2; j++)
      k.box(grey, 0.3, 0.48 + j * 0.26, s * 1.06, 4.5, 0.14, 0.1);
    for (const x of [-3.72, 4.82]) k.box(ink, x, 1.06, s, 3.5, 0.115, 0.45);
    label(
      k,
      "Meridian",
      8.71,
      1.66,
      1.245 * s,
      1.55,
      0.41,
      s === 1 ? 0 : Math.PI,
      ink,
    );
  }
  contact(k, 1.8, 0.002, 0, 21, 3.6);
  const spin = axles(k, [-5, -3.82, -2.64, 4.24, 5.42, 8.63], 0.51);
  return { body: k.finish(parent), spin };
}
