import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { spray, foliage } from "./foliage";
import { V } from "./journey";
export const ink = "#263541",
  rubber = "#151c24",
  steel = "#81919c",
  white = "#edf1f2",
  grey = "#b6c3cc",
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
// A small amount of grain breaks up broad painted surfaces.
paint.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <dithering_fragment>",
    `
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 gl_FragColor.rgb+=(grain-.5)*.026;
 `,
  );
};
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
  tree(x: number, z: number, h: number) {
    this.beam("#5b5548", V(x, -0.3, z), V(x, h * 0.76, z), h * 0.035);
    const n = mobile ? 5 : 11;
    for (let j = 0; j < n; j++) {
      const a = j * 2.4 + x,
        u = j / n,
        r = h * 0.2 * (1 - u * 0.64);
      const X = x + Math.sin(a) * r,
        Z = z + Math.cos(a) * r,
        Y = h * (0.45 + u * 0.45);
      this.beam("#58564a", V(x, Y - h * 0.25, z), V(X, Y, Z), h * 0.012);
      for (let m = 0; m < 2; m++)
        this.part(
          spray,
          ["#7b895f", "#a4ab75", "#80916a", "#718064"][j % 4],
          X,
          Y,
          Z,
          h * 0.51,
          h * 0.55,
          1,
          -0.3,
          a + m * 1.57,
          j,
        );
    }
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
        geo === spray ? foliage : paint,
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
export function freight(
  k: Kit,
  x: number,
  y: number,
  z: number,
  c: string,
  hero = false,
) {
  k.box(c, x, y + 1.3, z, 12, 2.55, 2.34);
  for (const s of sides) {
    const face = z + 1.19 * s;
    const count = hero ? 42 : mobile ? 0 : 18;
    for (let i = 0; i < count; i++)
      k.box(
        hero ? "#ff601c" : c,
        x - 5.78 + (11.56 * (i + 0.5)) / count,
        y + 1.3,
        face,
        hero ? 0.164 : 0.37,
        2.42,
        0.07,
      );
    for (const h of [0.065, 2.535]) k.box(c, x, y + h, face, 12, 0.13, 0.1);
    for (const e of sides) {
      k.box(c, x + 5.94 * e, y + 1.3, face, 0.13, 2.6, 0.11);
      if (hero)
        for (const h of [0.08, 2.52]) {
          k.box("#d43b0b", x + 5.92 * e, y + h, face, 0.16, 0.16, 0.14);
          k.wheel(ink, x + 5.92 * e, y + h, face + s * 0.076, 0.042, 0.01);
          k.box(white, x + 5.45 * e, y + h, face + s * 0.056, 0.34, 0.05, 0.01);
        }
    }
    if (hero) {
      label(
        k,
        "Meridian",
        x - 0.6 * s,
        y + 1.38,
        z + s * 1.232,
        6.5,
        1.44,
        s === 1 ? 0 : Math.PI,
      );
      label(
        k,
        "MRDU  482 104  7",
        x + 4.5 * s,
        y + 2.1,
        z + s * 1.234,
        1.65,
        0.22,
        s === 1 ? 0 : Math.PI,
      );
      k.box(yellow, x + 4.95 * s, y + 1.52, z + s * 1.23, 0.32, 0.3, 0.015);
      for (const offset of [0.28, 0.9]) {
        k.box(steel, x + 6.043, y + 1.3, z + s * offset, 0.054, 2.4, 0.05);
        for (let j = 0; j < 4; j++)
          k.box(
            grey,
            x + 6.055,
            y + 0.24 + 0.7 * j,
            z + s * offset,
            0.09,
            0.09,
            0.08,
          );
        k.box(white, x + 6.09, y + 0.88, z + s * offset, 0.05, 0.062, 0.32);
      }
    }
  }
  if (hero) {
    k.box(ink, x + 6.005, y + 1.3, z, 0.02, 2.54, 0.035);
    for (let i = -20; i <= 20; i++)
      k.box(c, x + i * 0.28, y + 2.58, z, 0.14, 0.04, 2.22);
  }
}
export function container(parent: T.Object3D) {
  const k = new Kit();
  freight(k, 0, 0, 0, orange, true);
  return k.finish(parent);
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
