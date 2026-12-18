import {
  LinearFilter,
  Mesh,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Texture,
  Vector2,
  WebGLRenderer,
  Camera,
} from "three";

// The edit and the realtime rig share cue 0..15. No transport clock or playback rate.
export function filmFrame(t: number, reduced: boolean) {
  if (t >= 15) return -1;
  const frame = Math.max(0, Math.round((119 * t) / 15));
  return reduced
    ? [0, 18, 45, 76, 103, 119].filter((n) => n <= frame).at(-1)!
    : frame;
}
function take(n: number) {
  return n < 13 ? 0 : n < 29 ? 1 : n < 78 ? 2 : 3;
}

export function opening(small: boolean, reduced: boolean, wake: () => void) {
  const network = (
    navigator as Navigator & {
      connection?: { saveData: boolean; effectiveType: string };
    }
  ).connection;
  const disabled =
    !!network?.saveData ||
    /2g/.test(network?.effectiveType ?? "") ||
    !window.createImageBitmap ||
    new URLSearchParams(location.search).has("live");
  const cache = new Map<number, ImageBitmap>(),
    pending = new Map<number, AbortController>();
  // Keep one encoded sequence resident. Only the small playback window is decoded.
  const compressed = new Map<string, Blob>();
  const startup = new AbortController();
  const url = (n: number, narrow: boolean) =>
    "/film/" +
    (narrow && n < 13 ? "portrait" : small ? "small" : "wide") +
    "/" +
    String(n).padStart(3, "0") +
    ".webp";
  async function load(path: string, signal: AbortSignal) {
    const existing = compressed.get(path);
    if (existing) return existing;
    const response = await fetch(path, { signal });
    if (!response.ok) throw Error("Missing frame");
    const blob = await response.blob();
    if (!signal.aborted) compressed.set(path, blob);
    return blob;
  }
  const budget = reduced ? 1 : small ? 7 : 6;
  let portrait = false;
  let textureWidth = 0;
  let target = -1,
    displayed = -1,
    dir = 1,
    stopped = disabled,
    order: number[] = [],
    deadline = 0;
  const plate = new Scene(),
    texture = new Texture(),
    windowSize = new Vector2(),
    focus = new Vector2();
  texture.generateMipmaps = false;
  texture.minFilter = LinearFilter;
  // Plates are already AgX graded, display-referred sRGB. Bypass scene lighting,
  // postprocessing and double tone mapping. Decode the image top-down.
  const material = new ShaderMaterial({
    uniforms: {
      plate: { value: texture },
      size: { value: windowSize },
      focus: { value: focus },
    },
    vertexShader:
      "varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `varying vec2 v; uniform sampler2D plate; uniform vec2 size,focus;
   void main(){
     vec2 p=(vec2(v.x,1.-v.y)-.5)*size+focus;
     if(p.y<0.||p.y>1.){gl_FragColor=vec4(.086,.086,.082,1.);return;}
     vec3 rgb=texture2D(plate,p).rgb;
     // Restore edge contrast after bilinear sampling on fractional display scales.
     vec2 texel=1.0/vec2(textureSize(plate,0));
     if(texel.x<1.0/1600.0){
       vec2 dx=vec2(texel.x,0.),dy=vec2(0.,texel.y);
       vec3 mean=.25*(texture2D(plate,p+dx).rgb+texture2D(plate,p-dx).rgb+
                      texture2D(plate,p+dy).rgb+texture2D(plate,p-dy).rgb);
       rgb+=clamp((rgb-mean)*.55,vec3(-.045),vec3(.045));
     }
     gl_FragColor=vec4(rgb,1.);
   }`,
    depthTest: false,
    depthWrite: false,
  });
  const screen = new Mesh(new PlaneGeometry(2, 2), material);
  screen.frustumCulled = false;
  plate.add(screen);
  function clear() {
    window.clearTimeout(deadline);
    deadline = 0;
    pending.forEach((controller) => controller.abort());
    pending.clear();
    cache.forEach((image) => image.close());
    cache.clear();
    order = [];
    target = displayed = -1;
    texture.dispose();
    textureWidth = 0;
    texture.image = null;
  }
  function fail() {
    stopped = true;
    startup.abort();
    compressed.clear();
    clear();
    wake();
  }
  function pump() {
    if (stopped) return;
    for (const n of order) {
      if (pending.size >= 5) break;
      if (cache.has(n) || pending.has(n)) continue;
      if (cache.size >= budget && cache.has(target)) break;
      const controller = new AbortController();
      pending.set(n, controller);
      load(url(n, portrait), controller.signal)
        .then((blob) => createImageBitmap(blob))
        .then((image) => {
          if (
            controller.signal.aborted ||
            (!order.includes(n) &&
              (Math.abs(target - n) > 16 || cache.has(target)))
          ) {
            image.close();
            return;
          }
          if (cache.size >= budget) {
            const oldest =
              [...cache.keys()].find((key) => !order.includes(key)) ??
              [...cache.keys()].find((key) => key !== target) ??
              cache.keys().next().value!;
            cache.get(oldest)!.close();
            cache.delete(oldest);
          }
          cache.set(n, image);
          if (n === target) {
            window.clearTimeout(deadline);
            deadline = 0;
          }
          if (n === target || !cache.has(target) || cache.size === order.length)
            wake();
        })
        .catch(() => {
          if (!controller.signal.aborted) fail();
        })
        .finally(() => {
          if (pending.get(n) === controller) {
            pending.delete(n);
            pump();
          }
        });
    }
  }
  function request(n: number) {
    if (n === target) return;
    if (n < 0) {
      clear();
      return;
    }
    if (target < 0) dir = n > 60 ? -1 : 1;
    else dir = Math.sign(n - target);
    const delta = Math.abs(n - target);
    target = n;
    order = [n];
    if (delta <= 4 && !reduced) {
      for (const step of [4, 2, 6, 1, 3]) {
        const next = n + step * dir;
        if (next >= 0 && next <= 119) order.push(next);
      }
    }
    for (let k = 1; k < budget && !reduced; k++) {
      for (const d of k < 4 ? [dir, -dir] : [dir]) {
        const next = n + k * d;
        if (
          next >= 0 &&
          next <= 119 &&
          !order.includes(next) &&
          order.length < budget
        )
          order.push(next);
      }
    }
    // Cancel obsolete network work after a jump, retaining useful reverse frames.
    for (const [key, controller] of pending)
      if (!order.includes(key) && (reduced || Math.abs(key - n) > 16)) {
        controller.abort();
        pending.delete(key);
      }
    for (const [key, image] of cache)
      if (
        !order.includes(key) &&
        (cache.has(n) || reduced || Math.abs(key - n) > 16)
      ) {
        image.close();
        cache.delete(key);
      }
    pump();
  }
  return {
    async preload(progress: (fraction: number) => void) {
      if (stopped) return;
      const narrow = innerWidth / innerHeight < 0.82;
      const frames = reduced
        ? [0, 18, 45, 76, 103, 119]
        : Array.from({ length: 120 }, (_, i) => i);
      let next = 0,
        done = 0;
      async function worker() {
        while (next < frames.length && !startup.signal.aborted) {
          const path = url(frames[next++], narrow);
          await load(
            path,
            AbortSignal.any([startup.signal, AbortSignal.timeout(15000)]),
          );
          if (!startup.signal.aborted) progress(++done / frames.length);
        }
      }
      try {
        await Promise.all(Array.from({ length: 6 }, worker));
      } catch {
        if (!startup.signal.aborted) fail();
      }
    },
    buffered() {
      return displayed === target && order.every((n) => cache.has(n));
    },
    dispose() {
      stopped = true;
      startup.abort();
      compressed.clear();
      clear();
      screen.geometry.dispose();
      material.dispose();
    },
    draw(t: number, gl: WebGLRenderer, camera: Camera, aspect: number) {
      const el = gl.domElement;
      const n = stopped ? -1 : filmFrame(t, reduced);
      const narrow = aspect < 0.82;
      if (portrait !== narrow) {
        if (target >= 0) clear();
        portrait = narrow;
      }
      request(n);
      el.dataset.cache = String(cache.size);
      el.dataset.target = String(n);
      if (n < 0) {
        delete el.dataset.frame;
        return false;
      }
      // Never show a prefetched future pose before its cue. During continuous
      // motion use only neighbours between the last presentation and the target.
      let closest = [...cache.keys()]
        .sort((a, b) => Math.abs(a - n) - Math.abs(b - n))
        .find(
          (i) =>
            cache.has(i) &&
            take(i) === take(n) &&
            (i === n || (displayed >= 0 && (i - displayed) * (n - i) >= 0)),
        );
      if (closest === undefined) {
        // Keep the last uploaded plate while a seek resolves, never flash the live
        // rig in the middle of a shot. Bound the wait on unreliable connections.
        if (!deadline) deadline = window.setTimeout(fail, 2500);
        if (displayed < 0) return false;
        closest = displayed;
      } else {
        window.clearTimeout(deadline);
        deadline = 0;
        if (closest !== displayed) {
          displayed = closest;
          const next = cache.get(closest)!;
          // WebGL2 texture storage has immutable dimensions. The portrait
          // negative and the wider insert need separate allocations both ways.
          if (textureWidth && textureWidth !== next.width) texture.dispose();
          textureWidth = next.width;
          texture.image = next;
          texture.needsUpdate = true;
        }
      }
      const shot = take(displayed);
      // Keep both the trailer and the load in portrait. The lock insert can fill more.
      const full = portrait && shot === 0;
      const width = Math.min(
        1,
        Math.max((aspect * 9) / 16, [0.69, 0.41, 0.86, 0.81][shot]),
      );
      const height = ((width / aspect) * 16) / 9;
      windowSize.set(width, height);
      focus.set(
        shot === 0
          ? 0.5 + 0.4 * (1 - width)
          : shot === 1
            ? 0.5 + 0.18 * (1 - width)
            : 0.5,
        0.5 - (shot === 0 ? Math.max(0, height - 1) * 0.18 : 0),
      );
      if (full) {
        const crop = Math.max(0.8, Math.min(1, (aspect * 16) / 9));
        windowSize.set(crop, (crop * 9) / 16 / aspect);
        focus.set(0.5, 0.5);
      }
      gl.render(plate, camera);
      el.dataset.frame = String(displayed);
      return true;
    },
  };
}
