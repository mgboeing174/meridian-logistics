import { valley } from "./valley";
import { Object3D } from "three";
import { railAt, route, V } from "./journey";
import { Kit, steel, grey, ink, white, mobile, sides } from "./parts";
import { fence, ridges } from "./landscape";
import { mast, warehouse, pad } from "./yard";
export function railway(parent: Object3D) {
  const k = new Kit();
  valley(parent);
  for (let d = 0; d < route.getLength() - 1; d += 0.72) {
    const { pos: p, yaw } = railAt(d);
    k.box("#656056", p.x, -0.08, p.z, 0.78, 0.14, 4.1, 0, yaw);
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
      if (Math.round(d / 0.72) % 14 === 0) {
        k.box("#989387", p.x, -3.55, p.z, 1.86, 5.3, 4.6, 0, yaw);
        k.box("#bcb4a1", p.x, -1.39, p.z, 2.86, 0.57, 5.7, 0, yaw);
      }
      for (const side of sides) {
        const x = p.x + side * Math.sin(yaw) * 2.48,
          z = p.z + side * Math.cos(yaw) * 2.48;
        k.box("#a4977b", x, 0.96, z, 0.86, 0.062, 0.064, 0, yaw);
        k.box("#495757", x, -0.86, z, 0.116, 0.77, 0.126, 0, yaw);
        if (Math.round(d / 0.72) % 3 === 0) {
          const next = railAt(d + 2.16);
          k.beam(
            "#526260",
            V(x, -1.12, z),
            V(
              next.pos.x + side * Math.sin(next.yaw) * 2.48,
              -0.24,
              next.pos.z + side * Math.cos(next.yaw) * 2.48,
            ),
            0.13,
          );
          k.box(steel, x, 0.48, z, 0.07, 0.96, 0.06, 0, yaw);
        }
      }
    }
  }
  for (let j = 0; j < 8; j++) {
    if (j !== 4 && j !== 3) mast(k, 715 + j * 18, 56);
    if (!mobile && j !== 4 && j !== 3)
      k.box(white, 715 + j * 18, 8, 56, 2, 0.09, 0.12);
  }
  ridges(parent, 977, 310, -69);
  fence(k, 877, 43, 34);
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
  warehouse(k, 873, 23, 51, 9, "RAIL   /   06");
  k.finish(parent);
}
export function distribution(parent: Object3D) {
  pad(parent, 1060, 69);
}
