import { PerspectiveCamera, Vector3 } from "three";
import { V, ease } from "./journey.ts";

// Camera dolly in the moving load's coordinate frame (metres).
// Cue, eye xyz, aim xyz, vertical field of view, horizontal and vertical lens shift.
const takes = [
  // At the pad, close in on the twist locks. Boom up as the load clears the truck.
  [0, 14.2, 3.34, 17.45, 0, 1.95, 0, 35, 0.32, -0.07],
  [1, 10.5, 3.6, 15.6, 0, 2, 0, 35, 0.25, -0.05],
  [2.48, 8, 3.54, 7.8, 2.05, 2.03, 0, 36, 0.035, -0.015],
  [3.22, 6.7, 3.55, 8.7, 1.8, 1.9, 0, 37, 0, 0],
  [5.7, 3, 3.6, 20, 1.5, -0.84, -2.7, 38, 0, 0],
  [8.7, 10, 2.1, 23, 2, -0.55, 0, 36, 0, 0],
  [12.55, 14.6, 1.12, 16, 2.8, 0.7, 0, 36, 0, 0],
  // Let the tractor catch up, drop to axle level, drift back as it passes under the bridge.
  [15, 19, 1.55, 17, 3.4, 1.3, 0, 37, 0.11, -0.11],
  [17.65, 23, 1.2, 15.5, 3.6, 1.3, 0, 36, 0.23, -0.15],
  [19.72, 11, 0.42, 11.5, 4.65, 0.3, 0, 40, 0, 0],
  [21.6, -0.8, 1.35, 18, 2.2, 0.84, 0, 38, 0, 0],
  [24.4, -16, 7, 15, 2, 1.55, 0, 39, 0, 0],
  // Look along the quay. Clear the deck before crossing over it.
  [27, -40, 18, 16, 1, 3.5, 11, 43, -0.04, -0.04],
  [28.1, -35, 15.8, 15, 1, 3, 10, 42, -0.04, 0],
  [29.6, -10, 4.2, 15, 0, 1, 0, 36, 0, 0],
  [32.1, -8, 4.85, 19, 0, 0.3, 1, 38, 0, 0],
  [34.4, 1.4, 6, 27, 0, -0.5, 1, 38, 0, 0],
  [37.85, 13, 4.6, 19, 0, 1, 0, 35, 0, 0],
  // Slip astern, see the wake, dip down to the waterline, then come over the bays.
  [40, 29, 8, 42, -1, -1.8, 0, 36, 0, 0],
  [43.5, 96, 34, 100, 0, -2, 0, 36, 0.06, -0.18],
  [45, 97, 15, 104, 1, -1, 0, 34, 0.08, -0.17],
  [46.82, 65, -8.25, 124, 4, -2.8, 0, 34, 0, -0.03],
  [48.35, 8, -3.4, 138, 2, -3, 0, 33, 0, 0],
  [49.86, -14, 24, 76, 1, -4, 0, 36, 0, 0],
  [51, -7, 13, 47, 1, -2, 0, 38, 0, 0],
  // The rail gantry frames our approach to the second port.
  [52.9, 0, 5, 45, 0, 1.6, 0, 38, 0, -0.065],
  [54.35, 1, 4.4, 34, 0, 1.4, 0, 37, 0, -0.06],
  [56, 4.1, 2.8, 17, 0, 1.4, 0, 35, 0, 0],
  [58.4, 4.5, 4, 24, 0, -0.55, 0, 38, 0, 0],
  [61.6, -1, 7.6, 24, 0, 1, 0, 37, 0, 0],
  [64.3, -5, 8.7, 23, 0, 0.4, 2, 37, 0, 0],
  [67.7, -4.5, 3.6, 17, 0, 1.45, 0, 36, 0, 0],
  [70.1, 5, 3.35, 22, 0, -0.6, 0, 37, 0, 0],
  [72.9, 12, 1.6, 19, 1, 1, 0, 36, 0, 0],
  // Pace the locomotive, track the curve across the river and drop alongside the wagon.
  [75.5, 30, 1.7, 26, 11, 1.6, 0, 38, 0.025, -0.12],
  [77.9, 34, 0.12, 25, 11, 1.5, 0, 38, 0.02, -0.15],
  [79.5, 21, 5.9, 37, 10.5, 1, 0, 37, 0, 0],
  [81.6, -7, 21, 55, 3, -0.6, 0, 36, 0, 0],
  [83, -13, 10, 31, 0, 0, 0, 36, 0, 0],
  [84.7, -7, 1.3, 16, 0, 1, 0, 35, 0, 0],
  [87.1, -13, 6.9, 24, 0, 1.3, 2, 36, 0, 0],
  // Echo the opening frame after touchdown, then reveal the distribution centre.
  [89.1, -7, 3.9, 16, 0, 1.45, 0, 36, 0, 0],
  [92, 3.5, 2, 20, 0, -0.5, 0, 37, 0, 0],
  [94.7, 10, 1.25, 17, 0, 1, 0, 35, 0, 0],
  [97.18, 11.8, 3.2, 15.7, 0, 1.8, 0, 35, 0.18, 0],
  [100, 19, 9.9, 27, 0, 1.95, 0, 35, 0.39, -0.085],
];
// Time-weighted, slope-limited Hermite curves carry speed across keyframes.
// At each change of direction the dolly eases to a stop on that axis only.
const velocities = takes.map((b, i) =>
  b.map((v, j) => {
    const a = takes[i - 1],
      c = takes[i + 1];
    if (!a || !c) return 0;
    const inRate = (v - a[j]) / (b[0] - a[0]),
      outRate = (c[j] - v) / (c[0] - b[0]);
    return inRate * outRate <= 0
      ? 0
      : (2 * inRate * outRate) / (inRate + outRate);
  }),
);
export function direct(cam: PerspectiveCamera, t: number, cargo: Vector3) {
  let i = 0;
  while (i < takes.length - 2 && takes[i + 1][0] < t) i++;
  const a = takes[i],
    b = takes[i + 1],
    d = b[0] - a[0],
    u = (t - a[0]) / d;
  const k = (j: number) =>
    a[j] +
    (b[j] - a[j]) * u * u * (3 - 2 * u) +
    d * u * (1 - u) * ((1 - u) * velocities[i][j] - u * velocities[i + 1][j]);
  const narrow = ease(1.43 - cam.aspect, 0, 0.99);
  const atStart = 1 - ease(t, 1, 3),
    atEnd = ease(t, 96, 100);
  const ocean = narrow * ease(t, 41, 44) * (1 - ease(t, 49, 51.8));
  const eye = V(k(1), k(2), k(3));
  const wide =
    narrow *
    (0.48 +
      0.42 * ease(t, 12, 16) * (1 - ease(t, 27, 31)) +
      0.33 * ease(t, 72, 76) * (1 - ease(t, 79, 82)));
  eye.y += narrow * (2.4 * (1 - ease(t, 13, 19)) + 2.25 * ease(t, 71, 74));
  // Keep space between the logotype and the freight on 4:3 displays.
  const tablet = ease(1.59 - cam.aspect, 0, 0.31) * (1 - narrow);
  eye.multiplyScalar(1 + wide + tablet * 0.195 * atStart);
  const quay = ease(t, 22, 24) * (1 - ease(t, 31.65, 32.6));
  const excess = Math.max(0, eye.z - 19) * quay;
  eye.z -= excess;
  eye.x -= excess * 0.65;
  eye.lerp(V(167, 32 - 32 * ease(t, 44, 47), 65), ocean);
  cam.fov = k(7) + narrow * 17;
  cam.updateProjectionMatrix();
  cam.projectionMatrix.elements[8] = -k(8) * (1 - narrow);
  cam.projectionMatrix.elements[9] =
    -k(9) + narrow * (0.211 * atStart + 0.148 * atEnd + 0.093);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  cam.position.copy(cargo).add(eye);
  const railLead = 5.6 * narrow * ease(t, 77, 80) * (1 - ease(t, 81.8, 84));
  cam.lookAt(
    cargo.clone().add(V(k(4) * (1 - 0.25 * narrow) + railLead, k(5), k(6))),
  );
}
