import { Object3D } from "three";
import { Kit, steel, white, mobile, grey } from "./parts";
import { pad, warehouse, mast } from "./yard";
import { V } from "./journey";
export function road(parent: Object3D) {
  pad(parent, 0, 6);
  const k = new Kit();
  k.box("#818e98", 105, -0.1, -2.3, 278, 0.2, 10);
  k.box("#a1ac99", 85, -0.85, -44, 177, 1.5, 188);
  for (const z of [2.31, -7]) k.box(white, 105, 0.004, z, 275, 0.008, 0.125);
  for (let i = -4; i < 40; i++)
    k.box(white, i * 6, 0.006, -2.4, 3, 0.012, 0.14);
  for (const z of [4, -8]) {
    k.box(steel, 107, 0.72, z, 122, 0.24, 0.14);
    for (let i = 46; i < 169; i += 3) k.box(grey, i, 0.36, z, 0.13, 0.85, 0.12);
  }
  for (let i = 0; i < 70; i++) {
    const x = 44 + i * 1.8;
    k.tree(x, -10 - 14 * Math.abs(Math.sin(i * 453)), 4 + 3 * Math.cos(i * 8));
    if (i % 10 === 0) {
      mast(k, x, -8);
      if (!mobile) warehouse(k, x, -36, 18, 10, "DEPOT");
    }
  }
  for (const z of [-12, 34]) k.box(grey, 126, 3.5, z, 2.4, 7, 1.6);
  k.box(grey, 126, 7.4, 0, 8, 0.94, 72);
  for (let x of [122, 130]) k.beam(steel, V(x, 8, -36), V(x, 8, 36), 0.42);
  k.finish(parent);
}
