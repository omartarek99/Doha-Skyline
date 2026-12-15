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
uniform vec3 base,accent,cladding;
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
 if(style==4.)sig=mix(vec3(.16,.23,1.),accent,.5+.5*cos(h*8.-uClock*.55+panel.x*6.283));
 if(style==6.)sig=accent*(.91+.09*cos(uClock*.36));
 vec3 r=reflect(-v,n);
 float fres=pow(1.-clamp(dot(n,v),0.,1.),3.);
 float diffuse=max(0.,dot(n,normalize(vec3(-.7,.55,.34))));
 vec3 reflected=mix(uMid,uSky,.48+.38*sin(r.y*4.+.6));
 reflected=mix(reflected,uHorizon,.54*smoothstep(-.1,.6,r.y));
 float shade=hash(floor(vec2(panel.x*columns*.37,0.)));
 reflected*=.51+.34*shade;
 float edgeLight=pow(max(0.,dot(r,normalize(vec3(-.72,.18,.6)))),30.);
 vec3 glass=mix(base*(.72+.31*diffuse),reflected,.26+.36*fres)+edgeLight*uSun*.77;
 glass*=.78+.22*seed+.08*sin(panel.y*12.);
 float warm=hash(floor(cell*.5)+17.);
 vec3 lamp=mix(vec3(.53,.79,1.),vec3(1.,.69,.32),smoothstep(.16,.47,warm));
 float lit=smoothstep(.95-.36*uGlow,1.,seed)*uGlow;
 float blind=smoothstep(.04,.22,fract(cell.y))*(1.-smoothstep(.84,1.,fract(cell.y)));
 glass+=lit*lamp*(.3+.72*blind);
 vec3 frame=cladding*(.68+.42*diffuse);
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
 pattern=line(cell.x*.33,style==11.?.151:.112);
 frame+=uSun*edgeLight*.39;
 }else if(style==6.){pattern=line(cell.y*.22,.054);glass+=sig*uGlow*.14;}else if(style==7.){pattern=max(line(cell.y*.111,.019),line(cell.x*.125,.015));}
 vec3 color=mix(glass,frame*.49,mask*.89);
 color=mix(color,frame*(.86+.56*diffuse)+sig*uGlow*uGlow*(style==11.?.25:style==7.?.32:.84),pattern*.93);
 color+=crown*sig*uGlow*.91;
 if(abs(n.y)>.76)color=frame*.55;
 color+=vec3(.39,.26,.11)*selected;
 if(dissolve>.001)color+=smoothstep(-.042,0.,noiseCut)*vec3(.9,.62,.24);
 gl_FragColor=vec4(air(color),1.);
}`
export const fillerVertex = `
uniform vec3 focus;
varying vec3 vP,vN;
varying vec2 panel;
varying float typeId,level;
void main(){
 vec3 base=instanceMatrix[3].xyz;
 vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
 vec2 target=focus.xz-cameraPosition.xz;
 vec2 rel=base.xz-cameraPosition.xz;
 float k=dot(rel,target)/max(1.,dot(target,target));
 if(focus.y>0. && k<1.22 && k>-.1){
   float gap=length(rel-k*target)-focus.y*max(.31,k);
   if(gap<24.){gl_Position=vec4(2.,2.,2.,1.);return;}
   p.y*=.5+.5*smoothstep(24.,62.,gap);
 }
 vP=p;
 vN=normal;
 typeId=fract(sin(dot(floor(base.xz),vec2(24.46,116.31)))*174.37);
 level=position.y+.5;
 panel=vec2((abs(normal.z)>.1?p.x:p.z)*.392,p.y*.286);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
export const fillerFragment = `${common}
varying vec3 vN;
varying vec2 panel;
varying float typeId,level;
void main(){
 float seed=hash(floor(panel)+floor(vP.xz/24.));
 vec2 cell=fract(panel);
 float diffuse=max(0.,dot(vN,vec3(-.72,.62,.42)));
 float glassy=step(.56,typeId);
 vec3 tint=mix(vec3(.45,.407,.367),vec3(.86,.8,.67),typeId);
 vec3 wall=tint*(.63+.4*diffuse)*(.19+.81*uLight);
 vec3 panelColor=mix(vec3(.097,.166,.224),uMid,.12+.46*level);
 panelColor*=.65+.29*seed+.24*diffuse;
 float light=smoothstep(.763,.995,seed);
 panelColor+=uGlow*uGlow*light*mix(vec3(.47,.62,.81),vec3(1.,.68,.32),hash(floor(panel*.5)));
 float win=step(.28-.22*glassy,cell.x)*step(.38-.19*glassy,cell.y);
 if(level>.957 || vN.y>.6)win=0.;
 vec3 col=mix(wall,panelColor,win);
 col*=.65+.35*smoothstep(0.,.5,level);
 if(level>.963 && level<.976)col+=uGlow*vec3(.31,.2,.118);
 float d=distance(vP,cameraPosition);
 col=mix(col,uMid,.12+.25*smoothstep(200.,1050.,d));
 gl_FragColor=vec4(air(col),1.);
}`
