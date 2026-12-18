import { Object3D } from "three";
import { railAt, route, V } from "./journey";
import { Kit, steel, grey, ink, white, mobile, sides } from "./parts";
import { fence, ridges } from "./landscape";
import { mast, warehouse, pad } from "./yard";
export function railway(parent: Object3D) {
  const k = new Kit();
  for (let i = 0; i < 740; i++) {
    const point = railAt(i * 0.54);
    const s = i % 2 ? 1 : -1;
    const x = point.pos.x;
    if (x > 872 && x < 1010 && (x < 921 || x > 970)) {
      const z = point.pos.z + s * (2.8 + 3 * Math.abs(Math.sin(i * 142)));
      k.box(
        i % 3 ? "#838550" : "#b7ac77",
        x,
        0.033,
        z,
        0.044,
        0.27 + Math.sin(i * 217) * 0.21,
        0.051,
        (i % 4) * 0.22,
      );
      if (i % 19 === 0) k.tree(x, z + s * 1.3, 0.7 + Math.abs(Math.sin(i)));
    }
  }
  k.box("#657050", 887, -3.12, 70, 86, 6, 345);
  k.box("#7c7d57", 1049, -3.12, 70, 172, 6, 345);
  for (let i = 0; i < 100; i++) {
    const z = -98 + i * 3.2;
    for (const s of sides) {
      const x = 946 + 17 * s;
      k.box("#738173", x, -2.4, z, 3 + Math.sin(i * 4), 4.2, 3.3);
      if (i % 3 === 0 && (z < 48 || z > 85))
        k.tree(x + s * 4, z, 5 + Math.cos(i));
    }
  }
  for (let d = 0; d < route.getLength() - 1; d += 0.72) {
    const { pos: p, yaw } = railAt(d);
    k.box("#857f74", p.x, -0.08, p.z, 0.78, 0.14, 4.1, 0, yaw);
    k.box("#534f4b", p.x, 0.011, p.z, 0.26, 0.074, 2.78, 0, yaw);
    for (const s of sides) {
      const x = p.x + s * Math.sin(yaw) * 0.74,
        z = p.z + s * Math.cos(yaw) * 0.74;
      k.box(ink, x, 0.079, z, 0.753, 0.073, 0.14, 0, yaw);
      k.box(grey, x, 0.125, z, 0.755, 0.034, 0.095, 0, yaw);
    }
    if (p.x > 921 && p.x < 971) {
      k.box(steel, p.x, -0.58, p.z, 0.79, 0.86, 5, 0, yaw);
      for (const s of sides) {
        k.box(ink, p.x, -0.31, p.z + s * 2.49, 0.86, 0.134, 0.119, 0, yaw);
        k.box(ink, p.x, -0.96, p.z + s * 2.49, 0.86, 0.12, 0.13, 0, yaw);
        k.box(grey, p.x, -0.66, p.z + s * 2.51, 0.077, 0.77, 0.101, 0, yaw);
      }
      for (const s of sides)
        k.box(white, p.x, 0.62, p.z + s * 2.53, 0.87, 0.088, 0.085, 0, yaw);
      if (Math.round(d / 0.72) % 3 === 0)
        for (const s of sides)
          k.box(steel, p.x, 0.31, p.z + s * 2.53, 0.05, 0.68, 0.06);
      if (Math.round(d / 0.72) % 14 === 0)
        k.box(grey, p.x, -3.3, p.z, 2.3, 5.6, 4.32, 0, yaw);
    }
  }
  for (let i = 0; i < 118; i++) {
    const x = 830 + i * 1.63;
    if (x < 926 || x > 965) {
      const z = 14 + 25 * Math.abs(Math.sin(i * 354));
      k.tree(x, z, 6 + 3 * Math.sin(i * 642));
      if (i % 7 === 0 && x < 1000) k.tree(x, 91, 1.84);
    }
  }
  for (let j = 0; j < 8; j++) {
    if (j !== 4 && j !== 3) mast(k, 715 + j * 18, 56);
    if (!mobile && j !== 4 && j !== 3)
      k.box(white, 715 + j * 18, 8, 56, 2, 0.09, 0.12);
  }
  ridges(parent, 977, 362, -2);
  fence(k, 877, 43, 48);
  for (let i = 0; i < (mobile ? 650 : 2500); i++) {
    const { pos } = railAt(111 + i * 0.093);
    const s = i % 2 ? 1 : -1;
    const width = 1.29 + 0.787 * Math.abs(Math.sin(i * 32.127));
    k.box(
      ["#6a635a", "#898377", "#4a463e"][i % 3],
      pos.x,
      0.032,
      pos.z + s * width,
      0.085,
      0.066,
      0.108,
      0.31,
      i * 0.71,
    );
  }
  for (let i = 0; i < 12; i++) {
    const p = railAt(127 + i * 12);
    if (p.pos.x > 923 && p.pos.x < 971) continue;
    const x = p.pos.x,
      z = p.pos.z - 4;
    k.box(steel, x, 2.62, z, 0.124, 5.24, 0.119);
    k.box(white, x, 4.67, z, 0.61, 1.04, 0.12);
    k.box(ink, x, 4.66, z + 0.08, 0.511, 0.071, 0.05, -0.72);
  }
  warehouse(k, 873, 23, 51, 9, "FREIGHT");
  k.finish(parent);
}
export function distribution(parent: Object3D) {
  pad(parent, 1060, 69);
}
