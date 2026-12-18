import {
  CanvasTexture,
  DoubleSide,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from "three";
// Each clump is a crossed pair of alpha-tested leaf sprays with a shared atlas.
export const spray = new PlaneGeometry();
const canvas = document.createElement("canvas");
canvas.width = canvas.height = 256;
const c = canvas.getContext("2d")!;
let seed = 73;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
for (let j = 0; j < 56; j++) {
  const a = random() * Math.PI * 2,
    r = 88 * Math.sqrt(random()),
    x = 128 + Math.cos(a) * r,
    y = 128 + Math.sin(a) * r;
  const light = 35 + random() * 36 + (128 - y) * 0.16;
  for (let i = 0; i < 220; i++) {
    const t = random() * Math.PI * 2,
      d = random() * 36;
    c.fillStyle = "hsl(80 9% " + (light + random() * 23) + "%)";
    c.beginPath();
    c.ellipse(
      x + Math.cos(t) * d,
      y + Math.sin(t) * d,
      2 + random() * 3,
      2,
      random() * Math.PI,
      0,
      Math.PI * 2,
    );
    c.fill();
  }
}
const map = new CanvasTexture(canvas);
map.colorSpace = SRGBColorSpace;
export const foliage = new MeshStandardMaterial({
  map,
  alphaTest: 0.36,
  side: DoubleSide,
  roughness: 1,
});
