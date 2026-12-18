import { Object3D } from "three";
import type { Mount } from "./assets";
import { contact } from "./parts";
export function tractor(parent: Object3D, mount: Mount) {
  const body = mount(parent, "truck");
  const axles = Array.from({ length: 6 }, (_, i) =>
    body.getObjectByName("RoadAxle_" + i)!,
  );
  const cab = body.getObjectByName("Cab_suspension")!;
  const shadow = contact(body, 2, 0, 0, 21, 3.8);
  return {
    body,
    spin(distance: number) {
      for (const axle of axles) {
        axle.rotation.z = -distance / 0.51;
        axle.position.y = 0.51 - body.position.y;
      }
      cab.position.y =
        0.012 *
        Math.sin(distance * 2.04) *
        Math.sin((Math.PI * distance) / 220);
      shadow.position.y = 0.014 - body.position.y;
    },
  };
}
