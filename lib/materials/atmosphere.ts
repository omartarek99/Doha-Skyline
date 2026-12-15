import * as THREE from 'three'
import dayparts from '@/data/timeOfDay.json'
// The sky and water share radiance functions and are authored directly in display space.
export const palette = dayparts.map((p) => ({
  ...p,
  sky: new THREE.Color(p.sky).convertLinearToSRGB(),
  mid: new THREE.Color(p.mid).convertLinearToSRGB(),
  horizon: new THREE.Color(p.horizon).convertLinearToSRGB(),
  sea: new THREE.Color(p.sea).convertLinearToSRGB(),
  sun: new THREE.Color(p.sun).convertLinearToSRGB(),
}))
export function uniforms() {
  return {
    uSky: { value: new THREE.Color() },
    uMid: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uSea: { value: new THREE.Color() },
    uSun: { value: new THREE.Color() },
    uDir: { value: new THREE.Vector3() },
    uLight: { value: 1 },
    uGlow: { value: 0 },
    uClock: { value: 0 },
    uDay: { value: 1 },
    uCelebration: { value: 0 },
  }
}
export type Sky = ReturnType<typeof uniforms>
export function light(u: Sky, day: number, elapsed: number) {
  const i = Math.min(2, Math.floor(day)),
    v = day - i,
    a = palette[i],
    b = palette[i + 1]
  u.uSky.value.lerpColors(a.sky, b.sky, v)
  u.uMid.value.lerpColors(a.mid, b.mid, v)
  u.uSun.value.lerpColors(a.sun, b.sun, v)
  u.uHorizon.value.lerpColors(a.horizon, b.horizon, v)
  u.uSea.value.lerpColors(a.sea, b.sea, v)
  u.uLight.value = THREE.MathUtils.lerp(a.light, b.light, v)
  u.uGlow.value = THREE.MathUtils.lerp(a.glow, b.glow, v)
  u.uDir.value.set(-0.29, day < 1 ? 0.42 - day * 0.35 : 0.07 - (day - 1) * 0.14, -1).normalize()
  u.uClock.value = elapsed
  u.uDay.value = day
}
export const common = `
uniform vec3 uSky,uHorizon,uMid,uSea,uSun,uDir;
uniform float uDay,uLight,uGlow,uClock,uCelebration;
varying vec3 vP;
float hash(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 k=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(k),hash(k+vec2(1,0)),f.x),mix(hash(k+vec2(0,1)),hash(k+1.),f.x),f.y);
}
float clouds(vec2 p){
 return noise(p)*.5+noise(p*2.19)*.25+noise(p*4.43)*.15+noise(p*8.77)*.1;
}
vec3 horizon(vec3 v){
  return uHorizon+uSun*exp(-length(v-uDir)*6.)*.58
    +vec3(.16,.018,.061)*uCelebration*uGlow*exp(-max(v.y,0.)*11.);
}
vec3 air(vec3 c){
 float d=length(vP-cameraPosition);
 float a=1.-exp(-max(d-180.,0.)*(.00028+.00027*uLight)*exp(-max(vP.y,0.)*.0021));
 vec3 diffuse=mix(c,mix(uMid,uHorizon,.54),a);
 return mix(diffuse,horizon(normalize(vP-cameraPosition)),smoothstep(810.,1860.,d));
}
vec3 heaven(vec3 v){
 float h=clamp(v.y,0.,1.);
 vec3 color=mix(uHorizon,uMid,smoothstep(.0,.205,h));
 color=mix(color,uSky,smoothstep(.075,.48,h));
 float r=length(v-uDir);
 color+=uSun*exp(-r*6.)*.58;
 color+=vec3(.16,.018,.061)*uCelebration*uGlow*exp(-abs(h-.045)*11.);
 color+=vec3(1.,.88,.64)*(1.-smoothstep(.012,.0135,r))*1.4;
 return color;
}
`
export const vertex = `varying vec3 vP;
void main(){
 vec4 p=modelMatrix*vec4(position,1.0);vP=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
export const sky = `${common}
void main(){
 vec3 v=normalize(vP-cameraPosition);
 vec3 col=heaven(v);
 vec2 uv=v.xz/(max(.02,v.y)+.095)*vec2(1.9,4.7);
 float n=clouds(uv+vec2(uClock*.008,0.));
 float band=smoothstep(.03,.12,v.y)*(1.-smoothstep(.2,.64,v.y));
 col=mix(col,mix(uMid,uSun,.55)*1.25,smoothstep(.45,.81,n)*band*.51);
 col+=smoothstep(.998,1.,hash(floor(v.xy*720.)))*smoothstep(1.8,3.,uDay)*max(v.y,.0);
 col+=(hash(gl_FragCoord.xy)-.5)*.009;
 gl_FragColor=vec4(col,1.);
}`
export const waveVertex = `
uniform float uClock;
varying vec3 vP;
varying float offshore;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 offshore=uv.y;
 float s=sin(dot(p.xz,vec2(.052,.118))-uClock*.8);
 float t=sin(dot(p.xz,vec2(-.085,.174))-uClock*1.1);
 p.y+=(s*.089+t*.068)*smoothstep(.2,18.,offshore)*(1.-smoothstep(180.,760.,offshore));
 vP=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
export const water = `${common}
uniform sampler2D reflection,wind;
uniform vec2 resolution;
uniform float mirror;
varying float offshore;
void main(){
 vec3 toEye=cameraPosition-vP;
 float dist=length(toEye);
 vec3 v=toEye/dist;
 vec2 p=vP.xz;
 float t=uClock;
 // Superimpose two crossing swells and a narrow field of wind ripples.
 vec2 a=texture2D(wind,p*vec2(.009,.024)+t*vec2(.0031,-.014)).rg-.5;
 vec2 b=texture2D(wind,mat2(.033,-.009,.011,.058)*p+t*vec2(-.011,.037)).rg-.5;
 vec2 c=texture2D(wind,mat2(.057,.031,-.022,.136)*p+t*vec2(.021,-.051)).rg-.5;
 vec2 chop=(a+.75*b+.51*c)*(1.-.71*smoothstep(160.,920.,dist));
 vec3 n=normalize(vec3(chop.x*.126,1.,chop.y*.224));
 vec3 r=reflect(-v,n);
 float cosine=clamp(dot(n,v),0.,1.);
 float fresnel=.036+.964*pow(1.-cosine,4.6);
 float blue=1.-smoothstep(2.,61.,offshore);
 vec3 bottom=mix(uSea*vec3(.64,.7,.74),vec3(.045,.57,.576)*uLight,blue*.73);
 bottom*=.84+.145*noise(p*.038)+chop.y*.16;
 vec3 env=heaven(r);
 vec2 q=gl_FragCoord.xy/resolution;
 q.y=1.-q.y;
 float energy=0.;
 if(mirror>.5){
   vec2 uv=q+chop*vec2(.026,.116)*(1.-.57*cosine);
   vec3 reflected=texture2D(reflection,clamp(uv,.002,.998)).rgb;
   float vertical=(.005+.01*abs(chop.y))*(1.-cosine);
   vec3 spread=texture2D(reflection,clamp(uv+vec2(.0009,vertical),.002,.998)).rgb;
   env=mix(reflected,spread,.245);
   energy=smoothstep(.18,.95,max(env.r,max(env.g,env.b)));
 }
 vec3 col=mix(bottom,env,clamp(.19+.71*fresnel+energy*uGlow*.19,0.,.956));
 col+=vec3(.123,.016,.046)*uCelebration*uGlow*pow(blue,.65)*(.43+.57*b.y);
 float sparkle=pow(clamp(dot(r,uDir),0.,1.),625.);
 float trail=pow(clamp(dot(r,uDir),0.,1.),62.);
 col+=uSun*(sparkle*1.41+trail*.16)*smoothstep(-.1,.048,uDir.y);
 float lace=(1.-smoothstep(.4,3.29,offshore+.82*sin(p.x*.87+t)))*(.42+chop.y);
 col+=vec3(.39,.61,.65)*max(0.,lace)*uLight;
 col=mix(col,horizon(-v),smoothstep(720.,1860.,dist));
 gl_FragColor=vec4(col,1.);
}`
