import { Group } from "three";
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
export function world(mount: Mount) {
  const scene = new Group(),
    land = group(scene);
  const hero = mount(scene, "container"),
    truck = tractor(land, mount),
    lift = gantry(land, 0, mount);
  road(land);
  const shade = contact(scene, 0, 0, 6, 15, 3.7);
  shade.material = shade.material.clone();
  const marine = group(scene),
    inland = group(scene);
  const boat = vessel(marine, mount),
    wave = ocean(marine);
  port(land);
  port(inland, true);
  const departure = gantry(land, 1, mount),
    arrival = gantry(inland, 2, mount),
    shuttle = carrier(inland);
  const end = group(scene);
  railway(inland);
  distribution(end);
  const railLoad = gantry(inland, 3, mount),
    unload = gantry(end, 4, mount),
    consist = train(inland, mount);
  // While the water animates at rest, leave every mechanical transform alone.
  let lastTime = -1,
    state = sample(0);
  function seek(t: number, time = 0) {
    if (lastTime === t) {
      wave(state.ship.x, time, state.sea);
      return state.cargo;
    }
    lastTime = t;
    state = sample(t);
    const { cargo, rotation } = state;
    land.visible = cargo.x < 490;
    boat.visible = Math.abs(state.ship.x - cargo.x) < 240;
    marine.visible = cargo.x > 65 && cargo.x < 1080;
    inland.visible = cargo.x > 465;
    boat.position.copy(state.ship);
    boat.rotation.copy(state.roll);
    wave(state.ship.x, time, state.sea);
    end.visible = cargo.x > 795;
    if (inland.visible) {
      railLoad(t);
      consist(state.distance);
      arrival(t);
      shuttle(state.shuttle);
    }
    if (end.visible) unload(t);
    if (land.visible) {
      departure(t);
      lift(t);
      truck.body.position.copy(state.truck);
      truck.spin(state.truck.x);
    }
    hero.position.copy(cargo);
    hero.rotation.copy(rotation);
    shade.visible = cargo.y < 2 && (t < 6 || t > 94);
    shade.material.opacity = 1 - ease(cargo.y, 0, 2);
    shade.position.set(cargo.x, 0.017, cargo.z);
    return cargo;
  }
  return { scene, seek };
}
