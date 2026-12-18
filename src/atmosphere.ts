import * as T from "three";
// Seamless mipmapped noise for pavement, painted steel, clouds and chop.
function noiseMap(n: number) {
  const a = new Uint8Array(n * n);
  let seed = 213;
  for (let i = 0; i < a.length; i++) {
    seed = (seed * 16807) % 2147483647;
    a[i] = Math.floor((seed / 2147483647) * 255);
  }
  const tex = new T.DataTexture(a, n, n, T.RedFormat);
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipMapLinearFilter;
  tex.generateMipmaps = true;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}
export const grain = noiseMap(256);
export function weather(m: T.MeshStandardMaterial) {
  m.onBeforeCompile = (shader) => {
    shader.uniforms.grain = { value: grain };
    shader.vertexShader =
      "varying vec3 site;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `
 vec4 localPos=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 localPos=instanceMatrix*localPos;
 #endif
 site=(modelMatrix*localPos).xyz;
 #include <project_vertex>
 `,
      );
    shader.fragmentShader =
      "uniform sampler2D grain; varying vec3 site;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
 #include <roughnessmap_fragment>
 vec2 q=site.xz+site.y*vec2(.513,.83);
 float coarse=texture2D(grain,q*.0013).r;
 float fine=texture2D(grain,q*.037).r;
 float dust=texture2D(grain,q*.196).r;
 float grit=texture2D(grain,q*.622).r;
 float floorMask=1.-smoothstep(.1,.45,abs(site.y));
 float wear=(.37*coarse+.33*fine+.42*dust+.48*grit-.8);
 float variation=texture2D(grain,q*.0089+coarse*.005).r-.5;
 diffuseColor.rgb*=1.+wear*(.33+floorMask*.88)+variation*(.11+.37*floorMask);
 // Oil-darkened wheel paths on the two highway lanes.
 float transverse=abs(mod(site.z+2.41,4.82)-2.41);
 float path=1.-smoothstep(.19,.59,abs(transverse-1.015+variation*.175));
 float road=step(-7.,site.z)*step(site.z,2.4)*floorMask*step(site.x,240.);
 diffuseColor.rgb*=1.-.197*road*path;
 diffuseColor.rgb+=vec3(.01,.009,.008)*floorMask*(1.-path*road)*dust;
 roughnessFactor=clamp(roughnessFactor+wear*.34+.162*floorMask-.24*road*path,.19,.94);
 `,
      );
  };
}
// Local HDR sky and skyline for specular probes, prefiltered by Three at startup.
export function probe() {
  const w = 512,
    h = 256,
    rgba = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / w,
        v = y / h;
      const horizon =
        0.495 + 0.022 * Math.abs(Math.sin(Math.floor(x / 13) * 553));
      const sun =
        8 * Math.exp(-((u - 0.64) ** 2 / 0.002 + (v - 0.61) ** 2 / 0.002));
      const value =
        v < horizon ? 0.11 + v * 0.2 : 1.26 - 0.81 * (v - 0.5) + sun;
      rgba.set(
        [value * (1.12 - 0.39 * v), value, value * (0.72 + 0.61 * v), 1],
        (y * w + x) * 4,
      );
    }
  const tex = new T.DataTexture(rgba, w, h, T.RGBAFormat, T.FloatType);
  tex.mapping = T.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  return tex;
}
export function sky() {
  const uniforms = { grain: { value: grain }, evening: { value: 0 } };
  const dome = new T.Mesh(
    new T.SphereGeometry(420, 32, 20),
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      side: T.BackSide,
      vertexShader: `varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
      fragmentShader: `varying vec3 ray;uniform sampler2D grain;uniform float evening;
 void main(){
 vec3 d=normalize(ray);
 float y=max(.0,d.y);
 vec2 p=d.xz*vec2(.00167,.0031)/(.051+y);
 float cloud=.45*texture2D(grain,p).r+.29*texture2D(grain,p*2.13).r+.16*texture2D(grain,p*5.1).r+.1*texture2D(grain,p*13.5).r;
 vec3 mist=mix(vec3(.675,.775,.855),vec3(1.,.753,.504),evening);
 vec3 sky=mix(mist,vec3(.044,.153,.319),1.-exp(-5.5*y));
 sky=mix(sky,vec3(1.05,1.,.94),smoothstep(.49,.72,cloud)*smoothstep(.015,.18,y)*.67);
 sky+=vec3(1.,.81,.58)*pow(max(dot(d,normalize(vec3(-.66,.33,-.72))),0.),34.)*.34;
 gl_FragColor=vec4(sky,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    }),
  );
  dome.frustumCulled = false;
  dome.renderOrder = -1;
  return { dome, uniforms };
}
