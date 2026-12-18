import { Group, Vector3 } from "three";
import { sample, ease } from "./journey";
import { group, contact } from "./parts";
import { gantry } from "./cranes";
import { road } from "./road";
import { tractor } from "./truck";
import { vessel } from "./ship";
import { ocean } from "./ocean";
import { port, carrier } from "./ports";
import { railway, distribution } from "./railway";
import { train } from "./train";
import type { Mount } from "./assets";
// Inland station coordinates remain local. Extend the sea corridor between
// fixed quays without changing any lifting, bogie or station coordinates.
const crossing = 610;
export function world(mount: Mount) {
  const scene = new Group(),
    land = group(scene);
  const hero = mount(scene, "container"),
    truck = tractor(land, mount),
    lift = gantry(land, 0, mount);
  road(land);
  const shade = contact(scene, 0, 0, 6, 16.6, 4.42);
  shade.material = shade.material.clone();
  const marine = group(scene),
    inland = group(scene);
  const boat = vessel(marine, mount),
    wave = ocean(marine, crossing);
  port(land);
  const terminal = group(inland);
  port(terminal, true);
  const departure = gantry(land, 1, mount),
    arrival = gantry(terminal, 2, mount),
    shuttle = carrier(terminal);
  const end = group(scene, crossing);
  inland.position.x = crossing;
  const focus = new Vector3();

  railway(inland);
  distribution(end);
  const railLoad = gantry(terminal, 3, mount),
    unload = gantry(end, 4, mount),
    consist = train(inland, mount);
  // While the water animates at rest, leave every mechanical transform alone.
  let lastTime = -1,
    state = sample(0);
  function seek(t: number, time = 0) {
    if (lastTime === t) {
      wave(boat.position.x, time, state.sea);
      return focus;
    }
    lastTime = t;
    state = sample(t);
    const { cargo, rotation } = state;
    const offset = crossing * ease(state.sea, 0.085, 0.9);
    focus.copy(cargo);
    focus.x += offset;
    land.visible = focus.x < 780;
    terminal.visible = t < 81.5;
    boat.visible = t < 81.5;
    marine.visible = cargo.x > 65 && cargo.x < 1080;
    inland.visible = focus.x > crossing + 260;
    boat.position.copy(state.ship);
    boat.position.x += offset;
    boat.rotation.copy(state.roll);
    wave(boat.position.x, time, state.sea);
    end.visible = t >= 80.6;
    if (inland.visible) {
      consist(state.distance);
      if (terminal.visible) {
        railLoad(t);
        arrival(t);
        shuttle(state.shuttle);
      }
    }
    if (end.visible) unload(t);
    if (land.visible) {
      departure(t);
      lift(t);
      truck.body.position.copy(state.truck);
      truck.spin(state.truck.x);
    }
    hero.position.copy(focus);
    hero.rotation.copy(rotation);
    shade.visible = cargo.y < 2 && (t < 6 || t > 94);
    shade.material.opacity = 1 - ease(cargo.y, 0, 2);
    shade.position.set(focus.x, 0.017, focus.z);
    return focus;
  }
  return { scene, seek };
}
