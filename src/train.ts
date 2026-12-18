import { Object3D } from "three";
import { railAt } from "./journey";
import type { Mount } from "./assets";
import { Kit, ink, grey, steel, freight, sides, group, contact } from "./parts";
export function train(parent: Object3D, mount: Mount) {
  const root = group(parent);
  const cars = [16.3, 0, -14, -28, -42].map((offset, i) => {
    const car = new Kit();
    mount(
      car,
      i === 0 ? "locomotive" : "wagon",
      i === 0 ? "Diesel" : "Well_frame",
    );
    if (i > 1)
      freight(car, 0, 1.25, 0, [grey, grey, steel, "#536966", "#8e4e31"][i]);
    contact(car, 0, 0.15, 0, i ? 16 : 21, 3.9);
    car.finish(root);
    const bogies = sides.map((s) => {
      const frame = mount(root, "wagon", "Bogie");
      const axles = sides.map((side) => {
        const wheel = mount(frame, "wagon", "RailAxle");
        wheel.position.set(side * 0.87, 0.532, 0);
        return wheel;
      });
      return (d: number) => {
        const p = railAt(d + s * (i === 0 ? 5.85 : 4.65));
        frame.position.copy(p.pos);
        frame.rotation.y = p.yaw;
        for (const wheel of axles) wheel.rotation.z = -d / 0.39;
      };
    });
    return (distance: number) => {
      const d = distance + offset,
        p = railAt(d);
      car.position.copy(p.pos);
      car.rotation.y = p.yaw;
      if (i !== 1)
        car.position.y +=
          0.012 *
          Math.sin(d * 1.5) *
          Math.sin(Math.PI * Math.min(1, Math.max(0, (distance - 70) / 284)));
      bogies.forEach((move) => move(d));
    };
  });
  const joints = [7, -7, -21, -35].map((d) => {
    const c = new Kit();
    c.box(ink, 0, 0.98, 0, 2, 0.23, 0.37);
    c.finish(root);
    return (distance: number) => {
      const p = railAt(distance + d);
      c.position.copy(p.pos);
      c.rotation.y = p.yaw;
    };
  });
  return (distance: number) => {
    cars.forEach((f) => f(distance));
    joints.forEach((f) => f(distance));
  };
}
