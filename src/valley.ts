import * as T from "three";
import { Kit, mobile } from "./parts";
import { tuft } from "./foliage";
import { railAt, ease } from "./journey";
import { weather } from "./atmosphere";

// River meanders under the track. Place the rocks, woodland and grass from
// this same elevation field so their roots always meet the bank.
function river(z: number) {
  return (
    946 +
    9 * Math.sin((z - 64) * 0.049) +
    10 * Math.sin((z - 64) * 0.023) +
    1.2 * Math.cos(z * 0.34)
  );
}
function bank(x: number, z: number) {
  return (
    Math.abs(x - river(z)) - 13 - 2 * Math.sin(z * 0.142) - Math.cos(z * 0.43)
  );
}
function ground(x: number, z: number) {
  const shore = bank(x, z);
  const foothill = ease(45 - z, 0, 58) + ease(z, 86, 133);
  const rolling =
    5.4 +
    2.3 * Math.sin(x * 0.143 + z * 0.058) +
    2.55 * Math.cos(x * 0.066 - z * 0.086) +
    0.61 * Math.sin(x * 0.55 + z * 0.37);
  const relief =
    foothill * rolling +
    0.26 *
      Math.sin(z * 0.55) *
      Math.cos(x * 0.32) *
      ease(Math.abs(z - 60), 13, 30);
  return (
    -3.3 +
    3.12 * ease(shore, -4, 6) +
    relief *
      ease(shore, 2, 26) *
      (1 -
        Math.max(
          ease(x, 1000, 1012) * ease(z, 7, 13) * (1 - ease(z, 89, 93)),
          (1 - ease(x, 871, 878)) * ease(z, 33, 39),
        ))
  );
}
const stone = new T.IcosahedronGeometry(0.5, 0);
export function valley(parent: T.Object3D) {
  const terrain = new T.PlaneGeometry(
    306,
    270,
    mobile ? 113 : 214,
    mobile ? 119 : 201,
  );
  terrain.rotateX(-Math.PI / 2);
  terrain.translate(999, 0, 46);
  const pos = terrain.attributes.position,
    rgb = [];
  let seed = 8348;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i);
    pos.setY(i, ground(x, z));
    const moss =
      0.44 +
      0.28 * Math.cos(0.26 * x + 0.11 * z) +
      0.21 * Math.sin(z * 0.39 + x * 0.067) +
      0.15 * rand();
    const tint = new T.Color("#475932").lerp(new T.Color("#898851"), moss);
    tint.lerp(new T.Color("#827b65"), 1 - ease(bank(x, z), 0.5, 4));
    rgb.push(tint.r, tint.g, tint.b);
  }
  terrain.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  terrain.computeVertexNormals();
  const soil = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  weather(soil);
  const mesh = new T.Mesh(terrain, soil);
  mesh.receiveShadow = true;
  parent.add(mesh);
  const woodland = new Kit(),
    verge = new Kit();
  for (let i = 0; i < (mobile ? 145 : 303); i++) {
    const z = 43 - rand() * 98,
      x = 855 + rand() * 178;
    if (bank(x, z) < 4 || (x < 891 && z > 7 && z < 24) || (x < 872 && z > 38))
      continue;
    woodland.tree(x, z, 2 + rand() * 8.1, ground(x, z) - 0.21);
  }
  for (let i = 0; i < (mobile ? 350 : 940); i++) {
    const z = rand() * 180 - 56,
      x = river(z) + (i % 2 ? 1 : -1) * (11 + 8 * rand());
    const y = ground(x, z);
    if (y < -2.4) continue;
    const s = 0.14 + rand() * 1.36;
    verge.part(
      stone,
      i % 2 ? "#797568" : "#5e5d52",
      x,
      y,
      z,
      s,
      s * 0.87,
      s * 1.78,
      rand(),
      rand() * 3,
    );
    if (i % 4 === 0 && y > -1.3 && (z < 50 || z > 80))
      verge.tree(x, z, 0.5 + rand() * 2.5, y - 0.22);
  }
  for (let i = 0; i < (mobile ? 400 : 1600); i++) {
    const { pos } = railAt(133 + rand() * 162);
    const x = pos.x,
      z = pos.z + (i % 2 ? 1 : -1) * (2.32 + 14 * rand() ** 2);
    if (bank(x, z) < 3 || (x < 873 && z > 40)) continue;
    const y = ground(x, z);
    if (i % 43 === 0) verge.tree(x, z, 0.6 + rand() * 1.1, y);
    tuft(
      verge,
      x,
      y - 0.04,
      z,
      0.25 + rand() * 0.55,
      i % 3 ? "#a79e5d" : "#76803d",
    );
  }
  woodland.finish(parent);
  verge.finish(parent);
}
