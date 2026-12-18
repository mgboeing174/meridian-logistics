import * as T from "three";
import type { Kit } from "./parts";
import { V } from "./journey";

// The three atlas cells contain a twig with deciduous leaves, an evergreen bough,
// and a field grass tussock. Build once, then filter with mipmaps as the lens pulls back.
let seed = 271;
function rnd() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const atlas = document.createElement("canvas");
atlas.width = 1536;
atlas.height = 512;
const ctx = atlas.getContext("2d")!;
function twig(
  x: number,
  y: number,
  dir: number,
  length: number,
  depth: number,
  pine: boolean,
) {
  const X = x + Math.sin(dir) * length,
    Y = y - Math.cos(dir) * length;
  ctx.strokeStyle = "#817460";
  ctx.lineWidth = depth * 1.6 + 1;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(X, Y);
  ctx.stroke();
  if (depth > 0) {
    for (let i = -1; i <= 1; i++)
      twig(
        X,
        Y,
        dir + i * (0.52 + rnd() * 0.58) + rnd() * 0.24 - 0.12,
        length * (0.59 + rnd() * 0.22),
        depth - 1,
        pine,
      );
  } else {
    const light = 46 + 20 * rnd() + (350 - y) * 0.05;
    for (let i = 0; i < 59; i++) {
      const a = rnd() * 6.283,
        r = rnd() * 48;
      ctx.beginPath();
      ctx.ellipse(
        X + r * Math.cos(a),
        Y + r * Math.sin(a) * 0.74,
        2 + rnd() * (pine ? 1 : 4),
        4 + rnd() * 8,
        dir + a,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = "hsl(70 12% " + (light + 25 * rnd()) + "%)";
      ctx.fill();
    }
  }
}
for (let i = 0; i < 2; i++) {
  ctx.save();
  ctx.translate(i * 512, 0);
  ctx.beginPath();
  ctx.rect(1, 1, 510, 510);
  ctx.clip();
  for (let j = -1; j <= 1; j++) twig(256, 465, j * 0.49, 109, 3, i === 1);
  ctx.restore();
}
for (let i = 0; i < 64; i++) {
  const x = 1218 + rnd() * 138,
    y = 65 + rnd() * 336,
    lean = 331 * (rnd() - 0.5);
  ctx.beginPath();
  ctx.moveTo(x, 512);
  ctx.quadraticCurveTo(x + lean * 0.25, y + 44, x + lean, y);
  ctx.lineTo(x + 5, 512);
  ctx.fillStyle = "hsl(64 21% " + (50 + rnd() * 49) + "%)";
  ctx.fill();
}
const map = new T.CanvasTexture(atlas);
map.colorSpace = T.SRGBColorSpace;
map.anisotropy = 4;
export const foliage = new T.MeshStandardMaterial({
  map,
  side: T.DoubleSide,
  alphaTest: 0.24,
  roughness: 1,
  alphaToCoverage: true,
});
// Translucent leaves receive light on both sides. Bend normals up so that
// rotating the crossed cards does not produce flat patches of black foliage.
foliage.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <normal_fragment_begin>",
    `#include <normal_fragment_begin>
 normal=normalize(mat3(viewMatrix)*vec3(0.,1.32,0.)+normal*.3);`,
  );
};
const cards: T.BufferGeometry[] = [0, 1, 2].map((i) => {
  const card = new T.PlaneGeometry(1, 1, 2, 2),
    { position, uv, normal } = card.attributes;
  for (let v = 0; v < uv.count; v++) {
    const x = position.getX(v),
      y = position.getY(v);
    uv.setX(v, (uv.getX(v) + i) / 3);
    position.setZ(v, 0.147 * x * x + 0.18 * y * y);
    normal.setXYZ(v, x * 0.72, 0.85, 0.45);
  }
  return card;
});
export const isLeaf = (g: T.BufferGeometry) => cards.includes(g);
const wood = new T.CylinderGeometry(0.26, 0.54, 1, 6);
const colors = ["#788747", "#617346", "#7b873b", "#4b6751", "#697e42"];
export function grow(
  k: Kit,
  x: number,
  z: number,
  h: number,
  base: number,
  mobile: boolean,
) {
  // Each tree's variation depends on its site, independent of draw order.
  const r = (i: number) =>
    0.5 + 0.5 * Math.sin((x * 13.123 + z * 17.41 + i * 53.31) * 79.61);
  const pine = r(18) < 0.29 && h > 3;
  const n = mobile ? 7 : h < 2 ? 6 : 13;
  const width = (pine ? 0.18 : 0.29 + r(4) * 0.16) * h;
  const bark = pine ? "#454338" : "#645647";
  const tint = new T.Color(pine ? "#395640" : colors[Math.floor(r(1) * 4.999)]);
  k.part(
    wood,
    bark,
    x,
    base + h * 0.41 - 0.1,
    z,
    0.038 * h,
    h * 0.84 + 0.2,
    0.038 * h,
  );
  for (let i = 0; i < n; i++) {
    const u = i / n,
      a = 2.4 * i + r(2) * 6;
    const len =
      width *
      (pine ? 1 - u * 0.76 : Math.sqrt(1 - u * u)) *
      (0.6 + 0.4 * r(i + 8));
    const X = x + Math.sin(a) * len,
      Z = z + Math.cos(a) * len,
      Y = base + h * (0.36 + u * 0.57 + 0.08 * r(i));
    const start = V(x, Y - h * (pine ? 0.09 : 0.24), z);
    const end = V(X, Y, Z);
    k.beam(bark, start, end, h * 0.009);
    if (!mobile)
      k.beam(
        bark,
        start.lerp(end, 0.52),
        V(X + 0.09 * h, Y + 0.056 * h, Z),
        h * 0.005,
      );
    const color =
      "#" +
      tint
        .clone()
        .multiplyScalar(0.72 + 0.63 * u + 0.32 * r(i + 30))
        .getHexString();
    const size = (pine ? 0.28 : 0.54) * h * (1 - u * (pine ? 0.55 : 0.28));
    for (let j = 0; j < (mobile ? 2 : 3); j++)
      k.part(
        cards[Number(pine)],
        color,
        X,
        Y,
        Z,
        size,
        size,
        size,
        j * 0.66 - 0.55,
        a + j * 1.18,
        0.6 * r(i) - 0.3,
      );
  }
}
export function tuft(
  k: Kit,
  x: number,
  y: number,
  z: number,
  h: number,
  shade: string,
) {
  for (const angle of [0, 1.6])
    k.part(
      cards[2],
      shade,
      x,
      y + h * 0.46,
      z,
      h * 1.32,
      h,
      h,
      0.06,
      x * 3 + angle,
    );
}
