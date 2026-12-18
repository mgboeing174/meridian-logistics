import * as T from "three";
import { mobile } from "./parts";
import { grain } from "./atmosphere";

// The grid follows the vessel in whole cell steps. Displacement and shading
// share absolute coordinates so the waves never move with the camera.
const vertexShader = `
uniform float crossing;
uniform float time,speed,shipX;
varying vec3 p;
void main(){
 p=(modelMatrix*vec4(position,1.)).xyz;
 float sea=1.-smoothstep(860.+crossing,890.+crossing,p.x);
 p.y+=sea*(.094*sin(dot(p.xz,vec2(.32,.47))+time)+.143*sin(.26*p.z-.129*p.x+time*.69)+.064*cos(.14*p.z+.54*p.x-time*.9));
 float behind=shipX-p.x;
 float keel=abs(p.z-30.)-8.-max(0.,behind+35.)*.18;
 p.y+=speed*exp(-abs(keel)*.32)*smoothstep(-55.,-40.,behind)*(1.-smoothstep(42.,139.,behind))*.25*cos(keel*.91);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const fragmentShader = `
varying vec3 p;
uniform float crossing;
uniform float time,shipX,speed;
uniform sampler2D grain;
const mat2 turn=mat2(.827,-.562,.562,.827);
// Smoothly interpolated, independently advected wave bands.
float surf(vec2 uv){
 vec2 pix=uv*256.;
 vec2 s=fract(pix);
 return texture2D(grain,(floor(pix)+s*s*(3.-2.*s)+.5)/256.).r-.5;
}
vec2 octave(vec2 uv,vec2 drift){
 return vec2(surf(uv+drift),surf(turn*uv*1.23-drift)) ;
}
void main(){
 vec2 uv=p.xz;
 float river=smoothstep(860.+crossing,890.+crossing,p.x);
 vec3 v=normalize(cameraPosition-p);
 float dist=length(cameraPosition-p);
 vec2 w=uv*vec2(.00089,.00171);
 vec2 t=time*vec2(.00072,-.00034);
 vec2 swell=octave(w,t);
 vec2 chop=octave(turn*w*3.73+swell*.0031,t*1.8);
 vec2 ripples=octave(w*12.91+chop*.0026,-3.8*t);
 vec2 cap=octave(turn*w*42.47+ripples*.0019,t*6.);
 vec2 slope=.124*swell+.118*chop+.118*ripples+.096*cap;
 slope+=vec2(.018,-.04)*sin(.26*p.z-.129*p.x+time*.69);
 slope+=vec2(.023,.036)*cos(.32*p.x+.47*p.z+time);
 float x=shipX-p.x,z=abs(p.z-30.);
 float offset=swell.x*2.+chop.y*2.5+ripples.x*1.1+cap.y*.7;
 float side=min(8.,sqrt(max(0.,x+55.)*3.4))*(1.-.36*smoothstep(41.,54.,x));
 float bowWave=z-side-max(0.,x+35.)*.18+offset;
 float trail=speed*smoothstep(-57.,-49.,x)*(1.-smoothstep(62.,204.,x));
 slope.y+=.11*cos(1.67*bowWave)*trail*exp(-abs(bowWave)*.17);
 vec3 n=normalize(vec3(slope.x*(1.-river*.64),1.,slope.y*(1.34-river)));
 vec3 ref=reflect(-v,n);
 float fresnel=.024+.976*pow(1.-max(0.,dot(n,v)),5.);
 vec3 mist=vec3(.658,.764,.83);
 vec3 sky=mix(mist,vec3(.077,.211,.384),1.-exp(-3.3*abs(ref.y)));
 vec3 water=mix(vec3(.006,.025,.057),vec3(.02,.076,.118),.54+swell.y*.36+chop.y*.19);
 water=mix(water,vec3(.053,.115,.106)*(.89+.21*chop.x+.07*cap.y),river);
 // Project a broken hull, waterline and dark superstructure into the reflection.
 float h=(z-side+offset*.64)*max(.028,abs(ref.y))/max(.11,abs(ref.z));
 float hull=(1.-smoothstep(4.5,9.,h))*(1.-smoothstep(45.,55.,abs(x)));
 float shade=(1.-smoothstep(6.,14.,z))*(1.-smoothstep(44.,53.,abs(x)));
 vec3 paint=mix(vec3(.143,.045,.035),vec3(.009,.017,.029),smoothstep(.32,1.58,h));
 sky=mix(sky,paint,hull*.67*(1.-smoothstep(12.,51.,z)));
 float horizon=1.-smoothstep(.015,.19,v.y);
 vec3 color=mix(water,sky,clamp(fresnel*.87+.099,0.,1.));
 color*=1.-.16*horizon*(1.-river);
 color=mix(color,paint,.53*shade);
 vec3 light=normalize(vec3(-.55,.49,-.94));
 float spec=max(0.,dot(light,ref));
 color+=vec3(1.,.88,.65)*(.111*pow(spec,54.)+2.38*pow(spec,670.))*(1.-river*.81);
 // Turbulent wash at the waterline, breaking bow wave and propeller wash.
 float wash=exp(-abs(z-side+.58+offset*.51)*.73)*(1.-smoothstep(47.,53.,x));
 float bow=exp(-abs(bowWave)*.53);
 float stern=smoothstep(41.,55.,x)*(1.-smoothstep(2.,10.+max(0.,x-50.)*.093,z+offset*1.6));
 float foam=trail*(1.19*wash+.94*bow+.87*stern);
 float flecks=smoothstep(-.56,.29,.45*chop.x+.77*ripples.y+cap.x);
 color=mix(color,vec3(.69,.805,.83),clamp(foam*flecks,0.,.84));
 color=mix(color,mist,smoothstep(130.,335.,dist));
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function ocean(parent: T.Object3D, crossing: number) {
  const uniforms = {
    crossing: { value: crossing },
    time: { value: 0 },
    shipX: { value: 0 },
    speed: { value: 0 },
    grain: { value: grain },
  };
  const n = mobile ? 132 : 286;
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
