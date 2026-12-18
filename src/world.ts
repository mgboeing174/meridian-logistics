import { Group } from "three";
import { sample } from "./journey";
import { container, group, contact } from "./parts";
import { gantry } from "./cranes";
import { road } from "./road";
import { tractor } from "./truck";
import { vessel } from "./ship";
import { ocean } from "./ocean";
import { port, carrier } from "./ports";
import { railway, distribution } from "./railway";
import { train } from "./train";
export function world() {
  const scene = new Group(),
    land = group(scene);
  const hero = container(scene),
    truck = tractor(land),
    lift = gantry(land, 0);
  road(land);
  const shade = contact(scene, 0, 0, 6, 15, 3.7);
  const marine = group(scene),
    inland = group(scene);
  const boat = vessel(marine),
    wave = ocean(marine);
  port(land);
  port(inland, true);
  const departure = gantry(land, 1),
    arrival = gantry(inland, 2),
    shuttle = carrier(inland);
  const end = group(scene);
  railway(inland);
  distribution(end);
  const railLoad = gantry(inland, 3),
    unload = gantry(end, 4),
    consist = train(inland);
  function seek(t: number, time = 0) {
    const state = sample(t);
    const { cargo, rotation } = state;
    land.visible = cargo.x < 490;
    boat.visible = Math.abs(state.ship.x - cargo.x) < 240;
    marine.visible = cargo.x > 65 && cargo.x < 1080;
    inland.visible = cargo.x > 465;
    boat.position.copy(state.ship);
    boat.rotation.copy(state.roll);
    wave(state.ship.x, time, state.sea);
    end.visible = cargo.x > 795;
    railLoad(t);
    unload(t);
    consist(state.distance);
    departure(t);
    arrival(t);
    shuttle(state.shuttle);
    lift(t);
    truck.body.position.copy(state.truck);
    truck.spin(state.truck.x);
    hero.position.copy(cargo);
    hero.rotation.copy(rotation);
    shade.visible = cargo.y < 1.3 && (t < 15 || t > 87);
    shade.position.set(cargo.x, 0.017, cargo.z);
    return cargo;
  }
  return { scene, seek };
}
