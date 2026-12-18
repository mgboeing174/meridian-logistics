import * as T from "three";
import { mobile } from "./parts";
import { grain } from "./atmosphere";
const vertexShader = `
uniform float time;
varying vec3 p;
void main(){
 p=(modelMatrix*vec4(position,1.)).xyz;
 p.y+=.112*sin(dot(p.xz,vec2(.36,.54))+time)*sin(.81*p.z+time*.45)+.165*sin(.25*p.z+.21*p.x+time*.7);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const fragmentShader = `
varying vec3 p;
uniform float time,shipX,speed;
uniform sampler2D grain;
vec2 surface(vec2 uv){
 vec2 drift=vec2(time*.00051,-time*.00064);
 mat2 rot=mat2(.8,-.6,.6,.8);
 vec2 a=vec2(texture2D(grain,uv+drift).r,texture2D(grain,rot*uv*1.31-drift).r);
 vec2 b=vec2(texture2D(grain,rot*uv*5.-drift*2.).r,texture2D(grain,uv*6.+drift*2.).r);
 vec2 c=vec2(texture2D(grain,uv*21.+drift*4.).r,texture2D(grain,rot*uv*29.-drift*5.).r);
 return a*.48+b*.32+c*.2;
}
void main(){
 vec2 uv=p.xz;
 vec3 v=normalize(cameraPosition-p);
 vec2 f=surface(uv*vec2(.0016,.004));
 vec3 n=normalize(vec3((f.x-.5)*.49+.042*sin(p.x*.74+time),1.,(f.y-.5)*.8+.049*sin(p.z*.51+time*.69)));
 vec3 reflected=reflect(-v,n);
 float fresnel=.035+.965*pow(1.-clamp(dot(n,v),0.,1.),4.5);
 vec3 sky=mix(vec3(.67,.768,.85),vec3(.103,.29,.49),smoothstep(.0,.5,reflected.y));
 float r=texture2D(grain,uv*.011+time*.004).r;
 float x=shipX-p.x,z=abs(p.z-30.);
 float hull=(1.-smoothstep(6.,14.+12.*f.y,z))*(1.-smoothstep(46.,57.,abs(x)));
 vec3 water=mix(vec3(.009,.062,.093),vec3(.023,.24,.28),smoothstep(.12,.97,f.x));
 vec3 color=mix(water,sky,fresnel);
 float rv=(z-8.+(f.x-.5)*2.8)*max(.1,reflected.y)/max(.19,abs(reflected.z));
 float nearHull=(1.-smoothstep(5.,9.,rv))*(1.-smoothstep(45.,56.,abs(x)));
 vec3 silhouette=mix(vec3(.22,.042,.022),vec3(.011,.027,.045),smoothstep(.0,1.23,rv));
 color=mix(color,silhouette,clamp(hull*.54+nearHull*.44,0.,.92));
 float side=clamp((x+56.)*.51,0.,8.);
 float swell=abs(z-side-max(0.,x+39.)*.162+(f.x-.5)*7.);
 float wake=exp(-swell*.58)*smoothstep(-58.,-49.,x);
 wake+=smoothstep(44.,55.,x)*(1.-smoothstep(2.,13.+(x-50.)*.1,z+r*3.));
 wake+=exp(-abs(z-side+.36)*.83)*step(-57.,x)*step(x,52.);
 float foam=smoothstep(.22,.88,f.y*.94+r*.35)*wake*(1.-smoothstep(59.,173.,x))*speed;
 color=mix(color,vec3(.85,.976,1.),clamp(foam,0.,.95));
 color+=vec3(1.5,1.25,.87)*pow(max(dot(reflected,normalize(vec3(-.27,.32,-1.))),0.),380.);
 color=mix(color,vec3(.68,.772,.85),smoothstep(85.,321.,distance(p,cameraPosition)));
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function ocean(parent: T.Object3D) {
  const uniforms = {
    time: { value: 0 },
    shipX: { value: 0 },
    speed: { value: 0 },
    grain: { value: grain },
  };
  const n = mobile ? 124 : 298;
  const mesh = new T.Mesh(
    new T.PlaneGeometry(768, 768, n, n),
    new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -2;
  parent.add(mesh);
  return (x: number, t: number, sea: number) => {
    mesh.position.x = (Math.round((x * n) / 768) * 768) / n;
    uniforms.shipX.value = x;
    uniforms.time.value = t;
    uniforms.speed.value = Math.min(1, Math.sin(sea * Math.PI) * 4);
  };
}
