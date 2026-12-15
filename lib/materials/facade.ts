import { common } from './atmosphere'
export const patterns = [
  'lattice',
  'zigzag',
  'edge',
  'palm',
  'helix',
  'stripe',
  'aqi',
  'glass',
  'deco',
  'balcony',
  'rib',
  'plaza',
  'flame',
]
export const shellVertex = `
varying vec3 vP,vN;
varying vec2 panel;
varying float h;
uniform float height;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 vP=p.xyz;vN=normalize(mat3(modelMatrix)*normal);panel=uv;
 h=position.y/height;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
export const facade = `${common}
varying vec3 vN;
varying vec2 panel;
varying float h;
uniform vec3 base,accent;
uniform float selected,dissolve,fade,style,columns,storeys;
float line(float x,float w){
 float a=min(.5,max(.0001,fwidth(x)*.62));
 return (1.-smoothstep(w-a,w+a,abs(fract(x+.5)-.5)))*(1.-smoothstep(.65,1.3,fwidth(x)));
}
float fret(vec2 p){
 vec2 f=fract(p)-.5;
 vec2 b=abs(f);
 vec2 a=abs(vec2(f.x+f.y,f.x-f.y)*.7071);
 float z=min(max(b.x,b.y),max(a.x,a.y))-.296;
 float aa=clamp(length(fwidth(p))*.32,.005,.38);
 return (1.-smoothstep(.034-aa,.034+aa,abs(z)))*(1.-smoothstep(.27,.9,aa));
}
void main(){
 if(fade<.99&&hash(gl_FragCoord.xy)>fade)discard;
 float noiseCut=0.;
 if(dissolve>.001){
 noiseCut=smoothstep(0.,1.,.63*h+.37*noise(vP.xy*.19))-(1.-dissolve);
 if(noiseCut>0.)discard;
 }
 vec3 v=normalize(cameraPosition-vP);
 vec3 n=normalize(vN);if(dot(n,v)<0.)n=-n;
 vec2 cell=vec2(panel.x*columns,panel.y*storeys);
 float seed=hash(floor(cell)+floor(vP.y*.012));
 vec3 sig=accent;
 if(style==4.)sig=.65+.34*cos(h*7.-uClock*.56+vec3(1.6,3.9,5.9));
 if(style==6.){float s=sin(uClock*.13)*.5+.5;sig=mix(vec3(.28,.99,.64),vec3(1.,.75,.18),smoothstep(.15,.5,s));sig=mix(sig,vec3(1.,.25,.15),smoothstep(.5,.8,s));sig=mix(sig,vec3(.71,.31,1.),smoothstep(.8,1.,s));}
 vec3 r=reflect(-v,n);
 float fres=pow(1.-clamp(dot(n,v),0.,1.),3.);
 float diffuse=max(0.,dot(n,normalize(vec3(-.7,.55,.34))));
 vec3 reflected=mix(uMid,uSky,.48+.38*sin(r.y*4.+.6));
 reflected=mix(reflected,uHorizon,.54*smoothstep(-.1,.6,r.y));
 float shade=hash(floor(vec2(panel.x*columns*.37,0.)));
 reflected*=.51+.34*shade;
 float edgeLight=pow(max(0.,dot(r,normalize(vec3(-.72,.18,.6)))),30.);
 vec3 glass=mix(base*(.52+.31*diffuse)*(.32+.68*uLight),reflected,.38+.37*fres)+edgeLight*uSun*.77;
 glass*=.78+.22*seed+.08*sin(panel.y*12.);
 float warm=hash(floor(cell*.5)+17.);
 vec3 lamp=mix(vec3(.53,.79,1.),vec3(1.,.69,.32),smoothstep(.16,.47,warm));
 float lit=smoothstep(.95-.36*uGlow,1.,seed)*uGlow;
 float blind=smoothstep(.04,.22,fract(cell.y))*(1.-smoothstep(.84,1.,fract(cell.y)));
 glass+=lit*lamp*(.3+.72*blind);
 vec3 frame=mix(vec3(.08,.11,.16),mix(uHorizon,vec3(.82,.86,.9),.42),(.34+.53*diffuse)*uLight);
 float slab=line(cell.y,.063);
 float mullion=line(cell.x,.044);
 float crown=line(panel.y*1.006,.006);
 float mask=max(slab,mullion);
 float pattern=0.;
 if(style==0.){
 vec2 p=cell*vec2(.55,.88);
 pattern=max(fret(p),fret(p+.5));
 pattern=max(pattern,.69*fret(p*2.+.25));
 pattern=max(pattern,line(cell.y*.25,.009));
 glass=mix(glass,glass*vec3(.69,.51,.29)+sig*.61*uGlow,.8);
 frame=mix(frame,vec3(.76,.61,.41),.33);
 }else if(style==4.||style==1.||style==12.){
 vec2 p=vec2(panel.x*(style==1.?12.:16.),panel.y*(style==12.?15.:8.));
 pattern=max(line(p.x+p.y,.029),line(p.x-p.y,.029));
 if(style==12.&&h>.85)glass*=.3;
 }else if(style==3.){
 pattern=max(line(panel.x*6.,.019),line(cell.x*.25,.02)*.54);
 }else if(style==2.||style==5.){
 pattern=line(panel.x*4.+.5,.025);
 if(style==2.)pattern=max(pattern,line(cell.y*.1,.009));
 }else if(style==9.){pattern=line(cell.y,.12);}
 else if(style==10.||style==8.||style==11.){
 pattern=line(cell.x*.33,.08);
 frame=mix(frame,vec3(.92,.74,.49),.32);
 }else if(style==6.){pattern=line(cell.y*.22,.054);glass+=sig*uGlow*.14;}
 vec3 color=mix(glass,frame*.49,mask*.89);
 color=mix(color,frame*(.86+.56*diffuse)+sig*uGlow*(style==0.?1.19:.89),pattern*.93);
 color+=crown*sig*uGlow*.91;
 if(abs(n.y)>.76)color=frame*.55;
 color+=vec3(.39,.26,.11)*selected;
 if(dissolve>.001)color+=smoothstep(-.042,0.,noiseCut)*vec3(.9,.62,.24);
 gl_FragColor=vec4(air(color),1.);
}`
export const fillerVertex = `
varying vec3 vP,vN;
varying vec2 panel;
void main(){
 vec4 p=instanceMatrix*vec4(position,1.);
 vP=p.xyz;vN=normal;
 panel=uv*vec2(length(instanceMatrix[0].xyz)*.36,length(instanceMatrix[1].xyz)*.28);
 gl_Position=projectionMatrix*viewMatrix*p;
}`
export const fillerFragment = `${common}
varying vec3 vN;
varying vec2 panel;
void main(){
 vec2 cell=fract(panel);
 float seed=hash(floor(panel)+floor(vP.xz*.02));
 float hue=hash(floor(vP.xz/28.));
 vec3 c=mix(vec3(.19,.26,.34),vec3(.64,.51,.42),hue);
 c*=.44+.56*uLight;
 float mask=step(.23,cell.x)*step(.28,cell.y);
 c*=.81+.19*dot(vN,vec3(-1.,.8,.18));
 if(vN.y<.5)c=mix(c,c*.53+smoothstep(.62,.98,seed)*uGlow*vec3(.96,.61,.24),mask*.86);
 gl_FragColor=vec4(air(c*.79),1.);
}`
