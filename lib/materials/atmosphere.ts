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
uniform float uDay,uLight,uGlow,uClock;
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
  return uHorizon+uSun*exp(-length(v-uDir)*6.)*.58;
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
export const water = `${common}
uniform sampler2D reflection;
uniform vec2 resolution;
uniform float mirror;
void main(){
 vec3 v=normalize(cameraPosition-vP);
 vec2 pos=vec2(vP.x*.11,vP.z*.64);
 float crest=noise(pos+uClock*.45);
 float ripples=noise(pos*3.6-uClock*.7);
 float distanceToEye=length(cameraPosition-vP);
 float attenuation=1.-smoothstep(130.,1250.,distanceToEye);
 float wave=(crest*.63+ripples*.37-.5)*attenuation;
 vec3 r=reflect(-v,normalize(vec3(ripples*.06-.03,1.,wave*.43)));
 vec3 col=heaven(r);
 vec2 q=gl_FragCoord.xy/resolution;
 q.y=1.-q.y;
 q+=vec2((ripples-.5)*.017*attenuation,wave*.11);
 if(mirror>.5)col=texture2D(reflection,clamp(q,.001,.999)).rgb;
 float f=pow(1.-min(1.,abs(v.y)),3.);
 col=mix(uSea,col,.27+.49*f);
 float spec=pow(max(0.,dot(r,uDir)),320.);
 col+=uSun*spec*(.38+smoothstep(.2,.8,ripples)*1.2);
 col+=wave*(.11+.12*f)*uLight;
 col=mix(col,horizon(-v),smoothstep(680.,1860.,distanceToEye));
 gl_FragColor=vec4(col,1.);
}`
