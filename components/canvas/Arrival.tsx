import { useMemo, useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { read, useApp } from '@/lib/store/app'
import { byId } from '@/lib/data/load'
import { entryGate, arrivalProgress, doorOpen } from '@/lib/tour'
import { vestibule } from '@/lib/procedural/vestibule'
import { geometry } from '@/lib/streaming/manager'
import { finish as f } from '@/lib/procedural/architecture/assembly'
import { common, type Sky } from '@/lib/materials/atmosphere'

const vert = `
attribute float finish;
varying vec3 vP,N,local;
varying float surface;
void main(){
  local=position;
  vP=(modelMatrix*vec4(position,1.)).xyz;
  N=normal;surface=finish;
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}`
const frag = `${common}
varying vec3 N,local;
varying float surface;
uniform float hotel;
void main(){
  vec3 p=local;
  vec3 view=normalize(cameraPosition-vP);
  vec3 n=normalize(N);
  float id=floor(surface+.5);
  vec2 st=abs(n.y)>.75?p.xz:vec2(abs(n.x)>.75?p.z:p.x,p.y);
  float vein=noise(st*vec2(2.6,1.3))*.36+noise(st*vec2(.87,.55))*.87;
  float marble=smoothstep(.72,.82,vein)*.082+pow(abs(sin(vein*9.+st.x*.69)),21.)*.086;
  vec3 gold=vec3(.804,.57,.261),cream=vec3(1.,.911,.695);
  vec3 c=vec3(.156,.094,.063);
  vec3 r=reflect(-view,n);
  float sheen=pow(.5+.5*cos(r.x*13.+r.y*3.),8.);
  float facing=abs(dot(view,n));
  float light=.74+.18*max(0.,dot(n,normalize(vec3(.5,.4,.64))));
  float line=abs(mod(st.x+1.,2.)-1.);
  if(id==${f.ivory}.){
    c=mix(vec3(.9,.777,.594),vec3(.858,.813,.724),hotel)-marble;
    if(n.y<-.6)c*=.64+.25*cos(st.x*.79);
  }
  if(id==${f.balcony}.)c=vec3(.04,.196,.164)+vec3(.42,.64,.49)*marble;
  if(id==${f.core}.)c=vec3(.314,.142,.073)*(.67+.38*noise(st*vec2(71.,.42)));
  if(id==${f.black}.)c=vec3(.035,.038,.047);
  if(id==${f.marine}.)c=vec3(.124,.295,.164)*(.48+.68*abs(n.x));
  if(id==${f.gold}.)c=gold*(.52+sheen*.78+.52*pow(1.-facing,2.));
  if(id==${f.screen}.){
    vec2 uv=st*1.68;
    vec2 q=abs(fract(uv)-.5);
    vec2 a=abs(vec2(q.x+q.y,q.x-q.y)*.7071);
    float edge=abs(min(max(q.x,q.y),max(a.x,a.y))-.296);
    float aa=clamp(.25*length(fwidth(uv)),.001,.2);
    float star=1.-smoothstep(.029-aa,.029+aa,edge);
    c=mix(mix(vec3(.2,.106,.058),vec3(.039,.208,.195),hotel),cream*1.25,star);
    c+=gold*.23*exp(-edge*12.);
  }
  if(id==${f.concrete}.){
    vec2 seam=abs(fract(st/1.47+.5)-.5);
    float joint=1.-smoothstep(.002,.006,min(seam.x,seam.y));
    float border=smoothstep(2.5,2.56,abs(p.x));
    c=mix(vec3(.71,.613,.478),vec3(.285,.251,.209),border)-marble*.7-joint*.11;
    c+=cream*.29*pow(max(0.,1.-abs(r.y)),3.);
    c+=cream*.27*exp(-2.*abs(st.x))*pow(.5+.5*cos(st.y*1.77),3.);
    c+=vec3(.046,.036,.023)*smoothstep(.04,.24,line);
    c*=.65+.35*smoothstep(.0,1.36,abs(abs(p.x)-4.72));
  }
  float cove=exp(-abs(p.y-4.56)*3.)+exp(-abs(p.y-.28)*3.)*.4;
  c*=light;
  c+=cream*cove*(.19+.07*sheen);
  if(id==${f.amber}.)c=vec3(1.38,.865,.406);
  if(id==${f.pearl}.)c=cream*1.25;
  c*=mix(1.,.51+.51*uLight,smoothstep(-.1,2.4,p.z));
  gl_FragColor=vec4(air(c),1.);
}`

function Hall({ hotel, u }: { hotel: boolean; u: Sky }) {
  const left = useRef<T.Group>(null!),
    right = useRef<T.Group>(null!)
  const data = useMemo(() => geometry(vestibule(hotel)), [hotel])
  const uniforms = useMemo(() => ({ ...u, hotel: { value: hotel ? 1 : 0 } }), [u, hotel])
  useEffect(() => () => data.dispose(), [data])
  useFrame(() => {
    const a = read()
    const x = 1.44 + 2.82 * doorOpen(arrivalProgress(a.arrival, a.reduce))
    left.current.position.x = -x
    right.current.position.x = x
  }, -2)
  return (
    <>
      <mesh geometry={data}>
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={vert}
          fragmentShader={frag}
          side={T.DoubleSide}
        />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} ref={s < 0 ? left : right}>
          <mesh position={[0, 1.93, 0.327]}>
            <boxGeometry args={[2.86, 3.86, 0.06]} />
            <meshBasicMaterial
              color={hotel ? '#659690' : '#8e9184'}
              transparent
              opacity={0.21}
              depthWrite={false}
            />
          </mesh>
          {[-1, 1].map((edge) => (
            <mesh key={edge} position={[edge * 1.401, 1.93, 0.33]}>
              <boxGeometry args={[0.074, 3.86, 0.106]} />
              <meshBasicMaterial color="#bb9665" />
            </mesh>
          ))}
          <mesh position={[-s * 1.04, 1.34, 0.45]}>
            <boxGeometry args={[0.065, 1.44, 0.097]} />
            <meshBasicMaterial color="#ffe1a2" />
          </mesh>
        </group>
      ))}
    </>
  )
}

export default function Arrival({ u }: { u: Sky }) {
  const active = useApp((s) => s.arrival !== null)
  const view = useApp((s) => s.view)
  const b = byId(view.id),
    t = b?.towers[view.tower || 0]
  if (!active || !b || !t) return null
  const gate = entryGate(t)
  if (!gate) return null
  return (
    <group position={[b.mapPosition[0] + t.offset[0] + gate.x, gate.floor, b.mapPosition[2] + gate.z]}>
      <Hall hotel={t.model === 'katara'} u={u} />
    </group>
  )
}
