import { PerspectiveCamera, Vector3 } from "three";
import { V, ease } from "./journey.ts";
// time, eye relative to freight, aim offset
const shots = [
  [0, 21, 13, 22, -3, 3.8, -1.9],
  [3, 14, 6, 21, -1, 2.5, -2],
  [8, 9, 5, 24, 1, 1, 0],
  [14, 17, 6, 21, 2, 1, 0],
  [18, 19, 4, 16, 3, 1, 0],
  [22, 1, 4, 22, 2, 1, 0],
  [25, -14, 8, 16, 1, 2, 0],
  [27, -12, 7, 16, 1, 3, 1],
  [32, -13, 9, 26, 0, 1, 0],
  [37, 10, 10, 34, 0, 1, 0],
  [41, 28, 16, 46, 0, -2, 0],
  [45, 66, 27, 73, 0, -4, 0],
  [49, 8, 14, 100, 1, -4, 0],
  [51, 0, 11, 55, 0, -2, 0],
  [52, 0, 6, 38, 0, -2, 0],
  [54, 0, 5, 28, 0, 1, 0],
  [58, 0, 4, 29, 0, 0, 0],
  [63, 0, 5, 25, 0, 2, 0],
  [68, 8, 6, 23, 0, 2, 0],
  [74, 17, 6, 27, 3, 1, 0],
  [78, 35, 9, 32, 8, 1, 0],
  [81, 10, 20, 52, 3, 0, 0],
  [84, -7, 5, 22, 0, 1, 0],
  [87, -11, 8, 26, 0, 2, 1],
  [93, 9, 5, 23, 0, 1, 0],
  [97, 14, 7, 22, -1, 2, 0],
  [100, 20, 10, 31, -5, 3, 1],
];
export function direct(cam: PerspectiveCamera, t: number, cargo: Vector3) {
  const i = shots.findIndex((k) => k[0] >= t),
    a = shots[Math.max(0, i - 1)],
    b = shots[Math.max(i, 0)];
  const u = a === b ? 0 : ease(t, a[0], b[0]);
  const k = (j: number) => a[j] + (b[j] - a[j]) * u;
  const portrait = Math.max(0, Math.min(1, (1.35 - cam.aspect) * 1.2));
  const fov = 36 + portrait * 18;
  if (cam.fov !== fov) {
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
  const openSea = portrait * ease(t, 41, 45) * (1 - ease(t, 48, 51));
  const raised =
    portrait *
    (1 - ease(t, 15, 19) + ease(t, 33, 38) - ease(t, 48, 51) + ease(t, 66, 70));
  const eye = V(k(1), k(2) + raised * 4, k(3)).multiplyScalar(
    1 +
      portrait *
        (0.38 +
          0.25 * ease(t, 9, 14) * (1 - ease(t, 27, 31)) +
          0.15 * ease(t, 72, 75) * (1 - ease(t, 79, 82))),
  );
  // Keep the lens on the quay until the container clears the ship's bridge.
  const berth = ease(t, 22, 24) * (1 - ease(t, 31.65, 32.6));
  if (eye.z > 19) {
    const z = eye.z;
    eye.z += (19 - z) * berth;
    eye.x -= Math.max(0, z - 19) * 0.77 * berth;
  }
  eye.lerp(V(109, 36, 46), openSea);
  cam.position.copy(cargo).add(eye);
  cam.lookAt(
    cargo
      .clone()
      .add(
        V(
          k(4) + portrait * (5.4 * (1 - ease(t, 0, 5)) + 5 * ease(t, 96, 100)),
          k(5) + portrait * 0.8,
          k(6),
        ),
      ),
  );
}
