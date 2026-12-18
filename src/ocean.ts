import * as T from "three";
import { mobile } from "./parts";
const vertexShader = `
uniform float time;
varying vec3 world;
void main(){
 vec3 p=position;
 float x=p.x+modelMatrix[3].x;
 p.z=.12*sin(x*.49+time)*sin(p.y*.82+time*.4)+.18*sin(.25*p.y+.21*x+time*.7);
 world=(modelMatrix*vec4(p,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
const fragmentShader = `
varying vec3 world;
uniform float time,shipX,speed;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.13,72.71)))*43758.54);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
 vec2 p=world.xz;
 vec3 v=normalize(cameraPosition-world);
 float r=noise(p*vec2(.7,3.)+time*.48)+.5*noise(p*vec2(3.,9.)-time*.3);
 vec3 n=normalize(vec3(.13*(r-.7),1.,.18*(noise(p*.6)-.5)+.1*(r-.6)));
 float f=pow(1.-max(0.,dot(n,v)),4.);
 vec3 color=mix(vec3(.027,.148,.204),vec3(.4,.68,.76),f)+.038*r;
 float x=shipX-p.x,z=abs(p.y-30.);
 float shadow=(1.-smoothstep(6.,20.,z+r*2.))*(1.-smoothstep(32.,44.,abs(x)));
 color*=1.-.78*shadow;
 float bow=clamp((x+44.)*.59,0.,8.)+max(0.,x+18.)*.16;
 float foam=(1.-smoothstep(0.,2.7,abs(z-bow+r*1.6)))*smoothstep(-46.,-39.,x);
 foam+=smoothstep(30.,42.,x)*(1.-smoothstep(3.,11.,z));
 color=mix(color,vec3(.92,.99,1.),clamp(foam*speed*smoothstep(.35,1.36,r)*(1.-smoothstep(43.,118.,x)),0.,1.));
 color+=vec3(.47)*pow(max(dot(reflect(-v,n),normalize(vec3(.14,.38,-1.))),0.),180.);
 color=mix(color,vec3(.776,.855,.888),smoothstep(62.,235.,distance(world,cameraPosition)));
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function ocean(parent: T.Object3D) {
  const uniforms = {
    time: { value: 0 },
    shipX: { value: 0 },
    speed: { value: 0 },
  };
  const n = mobile ? 96 : 224;
  const mesh = new T.Mesh(
    new T.PlaneGeometry(680, 680, n, n),
    new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -2;
  parent.add(mesh);
  return (x: number, t: number, sea: number) => {
    mesh.position.x = (Math.round((x * n) / 680) * 680) / n;
    uniforms.shipX.value = x;
    uniforms.time.value = t;
    uniforms.speed.value = Math.min(1, Math.sin(sea * Math.PI) * 4);
  };
}
