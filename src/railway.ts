import { Object3D } from "three";
import { railAt, route, V } from "./journey";
import { Kit, steel, grey, ink, white, mobile, sides } from "./parts";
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
  k.box("#98a58a", 887, -3.12, 70, 86, 6, 345);
  k.box("#98a58a", 1049, -3.12, 70, 172, 6, 345);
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
      k.box(steel, p.x, -0.81, p.z, 0.79, 1.32, 5, 0, yaw);
      for (const s of sides)
        k.box(white, p.x, 0.62, p.z + s * 2.53, 0.87, 0.088, 0.085, 0, yaw);
      if (Math.round(d / 0.72) % 3 === 0)
        for (const s of sides)
          k.box(steel, p.x, 0.31, p.z + s * 2.53, 0.05, 0.68, 0.06);
      if (Math.round(d / 0.72) % 14 === 0)
        k.box(grey, p.x, -3.7, p.z, 2.3, 5.9, 4.32, 0, yaw);
    }
  }
  for (let i = 0; i < 118; i++) {
    const x = 830 + i * 1.63;
    if (x < 926 || x > 965) {
      const z = 14 + 25 * Math.abs(Math.sin(i * 354));
      k.tree(x, z, 6 + 3 * Math.sin(i * 642));
      if (i % 7 === 0 && x < 1000) k.tree(x, 87, 3.5);
    }
  }
  for (let j = 0; j < 8; j++) {
    if (j !== 4 && j !== 3) mast(k, 715 + j * 18, 56);
    if (!mobile && j !== 4 && j !== 3)
      k.box(white, 715 + j * 18, 8, 56, 2, 0.09, 0.12);
  }
  warehouse(k, 873, 23, 51, 9, "FREIGHT");
  k.finish(parent);
}
export function distribution(parent: Object3D) {
  pad(parent, 1060, 69);
}
