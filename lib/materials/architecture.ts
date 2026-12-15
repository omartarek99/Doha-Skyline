import { common } from './atmosphere'
import { finish } from '../procedural/architecture/assembly'

export const architectureVertex = `
attribute float finish;
varying vec3 vP,vN,localP;
varying vec2 panel;
varying float surface;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 vP=p.xyz;
 localP=position;
 panel=uv;
 surface=finish;
 vN=mat3(modelMatrix)*normal;
 gl_Position=projectionMatrix*viewMatrix*p;
}`

const ids = Object.entries(finish)
  .map(([k, v]) => 'const float M_' + k + ' = ' + v + '.;')
  .join('\n')
export const architectureFragment = `${common}
${ids}
varying vec3 vN,localP;
varying vec2 panel;
varying float surface;
uniform float height,selected,dissolve,fade,floorRise,style;
uniform vec3 base,accent,cladding;

// Integrated coverage of a repeating strip. At a distance it converges to
// its area so that the small screens do not strobe during camera travel.
float wire(float x,float w){
 float d=max(.0001,fwidth(x));
 float a=x+.5*d+w, b=x-.5*d+w;
 float l=(floor(a)-floor(b))*2.*w+min(fract(a),2.*w)-min(fract(b),2.*w);
 return mix(clamp(l/d,0.,1.),2.*w,smoothstep(.75,2.,d));
}
float crossGrid(vec2 p,float r){
 return max(wire(p.x+p.y,r),wire(p.x-p.y,r));
}
float arabesque(vec2 p){
 vec2 q=abs(fract(p)-.5);
 vec2 t=abs(vec2(q.x+q.y,q.x-q.y)*.707107);
 float sd=abs(min(max(q.x,q.y),max(t.x,t.y))-.305);
 float aa=max(.0005,.37*length(fwidth(p)));
 float edge=1.-smoothstep(.024-aa,.024+aa,sd);
 return mix(edge,.145,smoothstep(.08,.39,aa));
}

// Procedural environment for the glass. Adjacent panes see slightly
// different reflected elevations and neighbouring buildings.
vec3 reflection(vec3 r, float seed){
 vec2 q=vec2(atan(r.x,r.z)*9.55,r.y);
 float block=floor(q.x);
 float tower=hash(vec2(block,13.));
 float top=.042+tower*tower*.32;
 float occlude=(1.-smoothstep(top-.006,top+.006,q.y)) *
     (1.-smoothstep(.33,.46,abs(fract(q.x)-.5)));
 vec3 sky=heaven(r);
 float wisps=noise(vec2(q.x*.55,r.y*13.)+seed*.034);
 sky+=uLight*vec3(.115,.128,.13)*smoothstep(.37,.86,wisps);
 sky=mix(uSea*.76,sky,smoothstep(-.16,.035,q.y));
 float lit=step(.82,hash(vec2(floor(q.x*10.),floor(q.y*77.))));
 vec3 city=mix(vec3(.096,.166,.263),uMid*.62,tower)*(.31+.69*uLight)
    +vec3(.39,.27,.13)*lit*uGlow;
 return mix(sky,city,occlude*.7);
}
void main(){
 float h=localP.y/height;
 if(fade<.99 && hash(gl_FragCoord.xy)>fade)discard;
 float cut=smoothstep(0.,1.,.63*h+.37*noise(vP.xy*.19))-(1.-dissolve);
 if(dissolve>.001 && cut>0.)discard;
 float m=floor(surface+.5);
 vec3 eye=normalize(cameraPosition-vP);
 vec3 n=normalize(vN);
 if(dot(n,eye)<0.)n=-n;
 vec3 r=reflect(-eye,n);
 vec3 L=normalize(vec3(-.72,.62,.44));
 float sun=clamp(dot(n,L),0.,1.);
 float graze=pow(1.-clamp(dot(n,eye),0.,1.),3.);
 float spec=pow(max(0.,dot(r,normalize(vec3(-.39,.26,.79)))),65.);
 float bounce=.54+.25*sun+.24*max(0.,n.y);
 float skylight=.22+.78*uLight;
 float evening=uGlow*uGlow;
 vec3 shade=(vec3(.18,.23,.3)+uMid*.17)*skylight;
 vec3 nickel=mix(vec3(.43,.51,.58)*skylight,cladding,.45)*bounce+uHorizon*(.07+.16*graze)*skylight;
 vec3 stone=mix(vec3(.51,.53,.56),vec3(1.03,.953,.809),min(1.,.31+.95*sun));
 stone*=skylight*(.86+.14*max(-1.,n.y));
 if(style==9. || style==10.)stone=mix(stone,cladding*(.72+.42*sun),.74);
 vec3 brass=(vec3(.42,.24,.107)+vec3(.47,.378,.214)*sun+uSun*spec*.81)*skylight;
 vec3 warm=vec3(1.,.692,.304);
 vec3 milk=vec3(1.,.91,.704);
 vec3 ink=vec3(.044,.058,.092)+uMid*(.052+.15*graze);
 vec3 c=nickel;
 float row=(localP.y-7.)/floorRise;
 vec2 grid=vec2(panel.x/(m==M_suites?2.56:1.63),row);
 vec2 cell=floor(grid);
 float panelId=hash(cell+23.);
 float pitch=hash(vec2(cell.x,0.));
 float slab=wire(row,.057),mullion=wire(grid.x,.026);
 if(m<=M_suites || m==M_sapphire || m==M_etched || m==M_balcony){
    vec3 tint=base;
    if(m==M_smoked)tint=base*.707;
    if(m==M_clear)tint=vec3(.1,.47,.51);
    if(m==M_bronze)tint=base*.78;
    if(m==M_suites)tint=base*.84;
    if(m==M_sapphire)tint=base;
    if(m==M_etched)tint=mix(base,cladding,.62);
    if(m==M_balcony)tint=vec3(.056,.092,.122);
    vec2 pane=fract(grid);
    // Small changes in glazing curvature separate the reflections at each mullion.
    float paneDetail=1.-smoothstep(.09,.44,length(fwidth(grid)));
    vec2 bow=(pane-.5)*paneDetail;
    vec3 env=reflection(normalize(r+vec3(.012*(pitch-.5)+bow.x*.024,.019*(panelId-.5)+bow.y*.014,.0)),panelId);
    float strength=.31+.34*graze+.15*h;
    if(m==M_sapphire || m==M_suites || m==M_smoked)strength*=.61;
    if(m==M_blue)strength*=.74;
    if(m==M_marine || m==M_etched)strength+=.13;
    if(m==M_balcony)strength=.195;
    c=mix(tint*(.56+.36*sun+.22*h),env*mix(.47,.87,graze+.32),strength);
    c*=.82+.087*pitch+.14*panelId;
    c+=vec3(.028,.039,.049)*paneDetail*pow(max(0.,abs(pane.x-.5)*2.),9.)*skylight;
    c+=uSun*spec*.64+graze*vec3(.062,.102,.134)*skylight;
    float curtain=step(fract(row),.25+.65*hash(floor(grid*vec2(.5,1.))+3.));
    float lintel=1.-smoothstep(.14,.25,abs(fract(row)-.11));
    float rib=max(mullion,slab);
    float seam=wire(row-.305,.012);
    c*=1.-(m==M_blue?.38:.17)*lintel-.08*curtain;
    vec2 office=vec2(floor((grid.x+floor(cell.y*.39))*.5),cell.y);
    float light=hash(office+vec2(84.,0.));
    float occupancy=m==M_suites?.54:m==M_sapphire?.128:.212;
    float glow=smoothstep(1.-occupancy,1.12-occupancy,light)*(.56+.44*panelId);
    float blind=smoothstep(.17,.37,fract(row))*(1.-smoothstep(.86,.96,fract(row)));
    vec3 lamp=mix(vec3(.69,.867,1.),mix(warm,milk,hash(office+89.)),step(.14,hash(office+37.)));
    if(m==M_balcony)glow*=.34;
    if(m==M_suites)lamp=mix(warm,milk,.5+.41*panelId);
    c+=lamp*glow*evening*(.24+blind*(.72+.32*curtain));
    c=mix(c,shade*.65,rib*(m==M_marine?.58:.8));
    c+=nickel*(.37*wire(grid.x-.038,.012)+seam*.19);
    if(m==M_marine)c+=nickel*.43*wire(row-.64,.013)+vec3(.052,.066,.088)*uLight;
    if(m==M_suites)c+=vec3(.165,.115,.067)*evening*exp(-4.4*fract(row));
    if(style==2.){
       float edge=max(wire(panel.x/11.45,.025),wire(row,.025));
       c+=accent*smoothstep(1.,2.67,uDay)*(.115+.7*edge+.38*pow(graze,.65));
    }
    if(style==3.)c+=accent*evening*(.06+.45*wire(panel.x/23.4,.012));
    if(style==9.)c+=accent*evening*.19*wire(row*.26,.05);
    if(abs(n.y)>.87)c=nickel*.52;
 }else if(m==M_ivory || m==M_concrete){
    vec2 block=vec2(panel.x,localP.y)/vec2(1.32,.96);
    float grainFade=1.-smoothstep(.3,1.6,length(fwidth(block*11.)));
    float grain=noise(block*vec2(8.3,14.7))*.64+noise(block*vec2(2.1,1.9))*.36;
    float limestone=.92+.12*noise(block*.49)+grainFade*(grain-.5)*.21;
    c=stone*limestone*(m==M_concrete?.7:1.);
    c+=warm*evening*(.1+.14*sun);
    c*=1.-.165*max(wire(panel.x/1.32,.009),wire(localP.y/.96,.009));
 }else if(m==M_steel || m==M_black || m==M_gold || m==M_louvre || m==M_cable){
    if(m==M_black)c=ink;
    if(m==M_gold)c=brass+warm*evening*(.16+.16*sun);
    if(m==M_cable)c=nickel*.49;
    if(style==3. && m==M_steel)c+=accent*evening*.66;
    if(style==2. && m==M_steel)c+=accent*evening*.58;
    if(style==12. && (m==M_cable || m==M_steel)){
       float show=.5+.5*sin(localP.y*.094-uClock*.31);
       c+=mix(accent,warm,smoothstep(.47,.92,show))*evening*.56;
    }
    if(m==M_louvre)c=mix(ink,nickel*.74,wire(panel.x/.68,.091));
    c+=spec*uSun*(m==M_black?.18:.66);
 }else if(m==M_amber || m==M_pearl || m==M_ice || m==M_led || m==M_red){
    vec3 bulb=warm;
    if(m==M_pearl)bulb=style==10.?accent:milk;
    if(m==M_ice)bulb=style==10.?vec3(.19,.69,1.):accent;
    if(m==M_red)bulb=vec3(1.,.126,.044);
    if(m==M_led)bulb=vec3(1.,.485,.102)*(.79+.56*wire(panel.x/2.93,.13));
    c=mix(m==M_pearl?stone:brass,bulb*1.34,.2+.8*uGlow);
 }else if(m==M_screen){
    // Burj Doha. Perforated outer layer, downstand rings and a second,
    // smaller scale of eight-pointed motifs over the recessed bronze glass.
    vec2 st=panel/vec2(4.,4.52);
    float large=max(arabesque(st),arabesque(st+.5));
    float fine=max(arabesque(st*2.+.25),crossGrid(st*2.,.03));
    float ring=wire((panel.y-6.5)/4.52,.038);
    float post=wire(st.x,.019);
    float lace=clamp(large+.61*fine+.72*post,0.,1.);
    float scallop=.5+.5*cos((panel.y-6.5)*1.39008);
    float shadow=.86+.14*cos(st.x*1.047);
    float sparkle=hash(floor(st*vec2(6.,4.)));
    float lit=(.434+.18*scallop+.39*lace+.34*ring+.255*sparkle)*shadow;
    vec3 bronze=mix(base*.42,cladding*1.07,.14+.62*lace+.22*sun);
    vec3 gold=accent*vec3(1.35,1.05,.58)*lit+vec3(.27,.29,.26)*ring+vec3(.18,.17,.08)*pow(scallop,4.);
    c=mix(bronze*(.76+.24*sun)+uSun*.38*spec,gold,uGlow);
    if(length(fwidth(st))<.077 && lace+ring<.102 && sparkle<.49)discard;
 }else if(m==M_perforated || m==M_filigree){
    // World-space pattern across the creases of Al Mana. Vertical returns
    // and sloped facets share the same panel course.
    vec2 xy=localP.xy;
    vec3 claddingTone=cladding*(.72+.55*sun)+uSun*spec*.33;
    if(m==M_perforated){
      vec2 p=xy/vec2(3.16,2.14);
      p.x+=.5*mod(floor(p.y),2.);
      vec2 q=abs(fract(p)-.5);
      float d=q.x+q.y;
      float aa=max(.0001,.5*length(fwidth(xy/vec2(3.16,2.14))));
      float opening=1.-smoothstep(.39-aa,.39+aa,d);
      opening*=1.-wire(p.y+.5,.047);
      float strip=.5+.5*cos(xy.x*.343+3.56);
      opening*=smoothstep(.02,.68,strip);
      if(opening>.86 && aa<.18)discard;
      c=mix(claddingTone,ink,opening*.94);
      c*=1.-.21*max(wire(xy.x/3.56,.008),wire(xy.y/2.14,.014));
    }else{
      vec2 p=xy/vec2(6.8,7.16);
      float ribs=max(crossGrid(p,.021),max(wire(p.x,.016),wire(p.y,.016)));
      float stars=max(crossGrid(vec2(p.x,p.y*2.),.016),crossGrid(vec2(p.x*2.,p.y),.016));
      float tracer=max(arabesque(p*2.),arabesque(p*2.+.5));
      float filigree=clamp(ribs+.88*stars+.44*tracer,0.,1.);
      vec3 dark=mix(ink,base,.55+.4*h);
      c=mix(dark,claddingTone*1.24+uGlow*accent*.41,filigree);
      c+=evening*accent*ribs*(.32+.22*sin(xy.y*.13-uClock*.44));
    }
 }else if(m==M_core){
    c=brass*.85+vec3(.821,.268,.041)*(.14+.39*uGlow);
    c*=1.-.34*wire(row,.042);
 }else if(m==M_fire){
    c=vec3(1.56,.52+.29*sin(localP.y*1.91-uClock*4.2),.11);
 }else if(m==M_mesh){
    float vertical=wire(panel.x,.039);
    float joint=wire(panel.y/3.96,.023);
    if(max(vertical,joint)<.43)discard;
    c=nickel*.82;
    float diode=wire(panel.y/2.08,.087);
    c+=diode*evening*mix(vec3(.21,.62,1.),warm,.5+.5*sin(panel.y*.076-uClock*.24));
 }
 c*=.84+.16*smoothstep(0.,32.,localP.y);
 c+=vec3(.25,.026,.089)*uCelebration*uGlow*exp(-max(localP.y,0.)*.078)*(.4+.6*sun);
 c+=vec3(.26,.18,.077)*selected;
 if(dissolve>.001)c+=smoothstep(-.042,0.,cut)*vec3(.9,.62,.24);
 gl_FragColor=vec4(mix(c,air(c),smoothstep(260.,1020.,length(cameraPosition-vP))),1.);
}
`
