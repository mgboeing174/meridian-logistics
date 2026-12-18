import { Vector3, CatmullRomCurve3, Euler } from "three";
export const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
export function ease(t: number, a: number, b: number) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
export const route = new CatmullRomCurve3(
  [
    [710, 62],
    [780, 62],
    [835, 62],
    [894, 51],
    [965, 70],
    [1010, 62],
    [1060, 62],
    [1120, 62],
  ].map(([x, z]) => V(x, 0, z)),
);
route.arcLengthDivisions = 2000;
const length = route.getLength();
// Solve the crane centres on the monotone track in arc length coordinates.
function station(x: number) {
  let lo = 0,
    hi = length;
  for (let n = 0; n < 32; n++) {
    const d = (lo + hi) / 2;
    if (route.getPointAt(d / length).x < x) lo = d;
    else hi = d;
  }
  return (lo + hi) / 2;
}
const railStart = station(780),
  railEnd = station(1060);
export function railAt(s: number) {
  const u = Math.max(0, Math.min(1, s / length));
  const pos = route.getPointAt(u),
    dir = route.getTangentAt(u);
  return { pos, yaw: -Math.atan2(dir.z, dir.x) };
}
// Coordinates are bottom centres in metres. Each hoist has two seated endpoints.
export const lifts = [
  { start: 0, end: 15, x: 0, from: [0, 6], to: [1.32, 0], high: 5 },
  { start: 27, end: 40, x: 220, from: [1.32, 0], to: [9.2, 30], high: 13 },
  { start: 54, end: 63, x: 780, from: [9.2, 30], to: [1, 42], high: 13 },
  { start: 66, end: 74, x: 780, from: [1, 53], to: [1.25, 62], high: 6 },
  { start: 87, end: 99, x: 1060, from: [1.25, 62], to: [0, 69], high: 5 },
];
export function hoist(t: number, l: (typeof lifts)[number]) {
  const u = (t - l.start) / (l.end - l.start);
  const y =
    l.from[0] +
    (l.high - l.from[0]) * ease(u, 0.18, 0.39) +
    (l.to[0] - l.high) * ease(u, 0.64, 0.85);
  const z = l.from[1] + (l.to[1] - l.from[1]) * ease(u, 0.39, 0.64);
  const clearance =
    (l.start === 0 ? 1.35 : 3.2) * (1 - ease(u, 0, 0.15)) +
    3.6 * ease(u, 0.88, 1);
  return {
    base: V(l.x, y, z),
    spreader: y + 2.6 + clearance,
    attached: u >= 0.15 && u <= 0.88,
  };
}
export function sample(t: number) {
  const road = ease(t, 15, 27),
    sea = ease(t, 40, 54),
    rail = ease(t, 74, 87);
  const truck = V(
    220 * road,
    0.028 * Math.sin(road * 420) * Math.sin(Math.PI * road),
    0,
  );
  const ship = V(220 + 560 * sea, 0, 30);
  const roll = new Euler(
    0.017 * Math.sin(sea * 41) * Math.sin(sea * Math.PI),
    0,
    0.008 * Math.sin(sea * 37) * Math.sin(sea * Math.PI),
  );
  const distance = railStart + (railEnd - railStart) * rail;
  const wagon = railAt(distance);
  const shuttle = 42 + 11 * ease(t, 63, 66);
  const index = t < 15 ? 0 : t < 40 ? 1 : t < 63 ? 2 : t < 74 ? 3 : 4;
  const lift = hoist(t, lifts[index]);
  const supports = ["pad", "truck", "ship", "shuttle", "wagon", "pad"] as const;
  const owner: (typeof supports)[number] | "hoist" = lift.attached
    ? "hoist"
    : supports[
        index + Number(t > (lifts[index].start + lifts[index].end) * 0.5)
      ];
  let cargo = lift.base,
    rotation = new Euler();
  if (owner === "truck") cargo = truck.clone().add(V(0, 1.32));
  if (owner === "ship") {
    cargo = V(0, 9.2).applyEuler(roll).add(ship);
    rotation = roll;
  }
  if (owner === "shuttle") cargo = V(780, 1, shuttle);
  if (owner === "wagon") {
    cargo = wagon.pos.clone().add(V(0, 1.25));
    rotation.y = wagon.yaw;
  }
  if (owner === "pad") cargo = t < 15 ? V(0, 0, 6) : V(1060, 0, 69);
  return { truck, ship, roll, distance, shuttle, cargo, rotation, owner, sea };
}
