import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { isLeaf, foliage, grow } from "./foliage";
import { V } from "./journey";
export const ink = "#263541",
  rubber = "#151c24",
  steel = "#637782",
  white = "#edf1f2",
  grey = "#8b989e",
  glass = "#183347",
  orange = "#ff5517",
  yellow = "#ffb12b";
export const mobile = matchMedia("(max-width:700px)").matches;
export const sides = [-1, 1];
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
const cube = new T.BoxGeometry(),
  round = new RoundedBoxGeometry(1, 1, 1, 2, 0.08),
  cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 24);
const paint = new T.MeshStandardMaterial({ roughness: 0.67, metalness: 0.09 });
import { weather } from "./atmosphere";
weather(paint);
const temp = new T.Object3D();
export class Kit extends T.Group {
  batches = new Map<T.BufferGeometry, Array<[T.Matrix4, string]>>();
  part(
    geo: T.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    temp.position.set(x, y, z);
    temp.scale.set(w, h, d);
    temp.rotation.set(rx, ry, rz);
    temp.updateMatrix();
    if (!this.batches.has(geo)) this.batches.set(geo, []);
    this.batches.get(geo)!.push([temp.matrix.clone(), c]);
  }
  box(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rz = 0,
    ry = 0,
  ) {
    this.part(cube, c, x, y, z, w, h, d, 0, ry, rz);
  }
  soft(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    this.part(round, c, x, y, z, w, h, d);
  }
  wheel(c: string, x: number, y: number, z: number, r: number, d: number) {
    this.part(cylinder, c, x, y, z, r * 2, d, r * 2, Math.PI / 2);
  }
  tree(x: number, z: number, h: number, base = 0) {
    grow(this, x, z, h, base, mobile);
  }
  beam(c: string, a: T.Vector3, b: T.Vector3, r: number) {
    let delta = b.clone().sub(a);
    temp.position.lerpVectors(a, b, 0.5);
    temp.scale.set(r, delta.length(), r);
    temp.quaternion.setFromUnitVectors(V(0, 1), delta.normalize());
    temp.updateMatrix();
    if (!this.batches.has(cube)) this.batches.set(cube, []);
    this.batches.get(cube)!.push([temp.matrix.clone(), c]);
  }
  finish(parent: T.Object3D, shadow = true) {
    for (const [geo, items] of this.batches) {
      const mesh = new T.InstancedMesh(
        geo,
        isLeaf(geo) ? foliage : paint,
        items.length,
      );
      items.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, new T.Color(c));
      });
      mesh.castShadow = shadow;
      mesh.receiveShadow = true;
      this.add(mesh);
    }
    this.batches.clear();
    parent.add(this);
    return this;
  }
}
const decals = new Map<string, T.MeshBasicMaterial>();
export function label(
  g: T.Object3D,
  str: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  angle = 0,
  color = "white",
) {
  let key = str + color;
  if (!decals.has(key)) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 160;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = color;
    ctx.font = "bold 142px Arial";
    ctx.textBaseline = "middle";
    const logo = str === "Meridian";
    if (logo)
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        const p = i * 60;
        ctx.moveTo(p, 130);
        ctx.lineTo(p + 52, 30);
        ctx.lineTo(p + 100, 30);
        ctx.lineTo(p + 48, 130);
        ctx.fill();
      }
    ctx.translate(logo ? 240 : 0, 87);
    ctx.scale((logo ? 780 : 1024) / ctx.measureText(str).width, 1);
    ctx.fillText(str, 0, 0);
    const map = new T.CanvasTexture(canvas);
    map.anisotropy = 4;
    map.colorSpace = T.SRGBColorSpace;
    decals.set(
      key,
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    );
  }
  const p = new T.Mesh(new T.PlaneGeometry(w, h), decals.get(key));
  p.rotation.y = angle;
  p.position.set(x, y, z);
  g.add(p);
  return p;
}
let shadowMat: T.MeshBasicMaterial;
export function contact(
  g: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
) {
  if (!shadowMat) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    ctx.filter = "blur(9px)";
    ctx.fillStyle = "#122030ae";
    ctx.fillRect(16, 16, 96, 96);
    shadowMat = new T.MeshBasicMaterial({
      map: new T.CanvasTexture(c),
      transparent: true,
      depthWrite: false,
    });
  }
  const p = new T.Mesh(new T.PlaneGeometry(w, d), shadowMat);
  p.rotation.x = -Math.PI / 2;
  p.position.set(x, y + 0.012, z);
  g.add(p);
  return p;
}
export function freight(k: Kit, x: number, y: number, z: number, c: string) {
  const recess = "#" + new T.Color(c).multiplyScalar(0.76).getHexString();
  k.box(recess, x, y + 1.3, z, 12, 2.58, 2.34);
  k.box(c, x, y + 2.574, z, 11.93, 0.049, 2.31);
  // End frames, recessed doors and castings remain readable down the quay.
  for (const e of sides) {
    const X = x + e * 6.025;
    k.box("#28343c", X, y + 1.3, z, 0.041, 2.43, 2.24);
    for (const s of sides) {
      k.box(c, X + e * 0.03, y + 1.3, z + 0.55 * s, 0.052, 2.35, 1.076);
      if (!mobile) {
        for (let j = 0; j < 4; j++)
          k.box(
            c,
            X + e * 0.069,
            y + 0.38 + j * 0.6,
            z + 0.55 * s,
            0.03,
            0.3,
            0.86,
          );
        for (const h of [0.095, 2.505])
          k.box(steel, X + e * 0.036, y + h, z + s * 1.13, 0.067, 0.15, 0.154);
      }
    }
  }
  for (const s of sides) {
    const face = z + 1.19 * s,
      count = mobile ? 9 : 28;
    for (let i = 0; i < count; i++)
      k.box(
        c,
        x - 5.78 + (11.56 * (i + 0.5)) / count,
        y + 1.3,
        face,
        5 / count,
        2.42,
        0.07,
      );
    for (const h of [0.065, 2.535])
      k.box(recess, x, y + h, face, 12, 0.13, 0.1);
    for (const e of sides) {
      k.box(c, x + 5.94 * e, y + 1.3, face, 0.13, 2.6, 0.11);
      if (!mobile)
        for (const a of [0.28, 0.86])
          k.box(steel, x + 6.12 * e, y + 1.3, z + s * a, 0.043, 2.34, 0.041);
    }
  }
}
export function axles(
  parent: T.Object3D,
  locations: number[],
  r: number,
  rail = false,
) {
  const wheels = locations.map((x) => {
    const k = new Kit();
    k.wheel(ink, 0, 0, 0, 0.12, 2);
    for (const s of sides) {
      const z = rail ? 0.74 : 1;
      k.wheel(rail ? steel : rubber, 0, 0, s * z, r, rail ? 0.17 : 0.38);
      k.wheel(
        rail ? ink : "#2e353d",
        0,
        0,
        s * (z + (rail ? 0.09 : 0.194)),
        r * 0.83,
        0.035,
      );
      k.wheel(grey, 0, 0, s * (z + 0.16), r * 0.6, 0.13);
      k.wheel(steel, 0, 0, s * (z + 0.22), r * 0.41, 0.05);
      k.wheel(ink, 0, 0, s * (z + 0.25), r * 0.23, 0.04);
      if (!rail)
        for (let j = 0; j < 10; j++)
          k.wheel(
            ink,
            Math.cos(0.628 * j) * r * 0.49,
            Math.sin(0.628 * j) * r * 0.49,
            s * 1.23,
            0.034,
            0.02,
          );
    }
    k.position.set(x, r + (rail ? 0.14 : 0), 0);
    return k.finish(parent);
  });
  return (d: number) => wheels.forEach((w) => (w.rotation.z = -d / r));
}
