import * as T from 'three'
import { useMemo, useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import Traffic from './Traffic'
import CornicheFlags from './CornicheFlags'
import { roads, type Route } from '@/lib/procedural/roads'
import { planting } from '@/lib/procedural/planting'
import { boulevard } from '@/lib/procedural/boulevard'
import { byId, city, sites } from '@/lib/data/load'
import { random } from '@/lib/procedural/shape'
import { shore } from '@/lib/procedural/mesh'
import { colored, Batch, disposeTree } from '@/lib/materials/library'
import { fillerVertex, fillerFragment } from '@/lib/materials/facade'
import { gulf, windTexture } from '@/lib/procedural/gulf'
import { vertex, waveVertex, water, sky, type Sky, common } from '@/lib/materials/atmosphere'
import { tiers, type Tier } from '@/lib/quality/tiers'
import { read } from '@/lib/store/app'
function ground(u: Sky, tier: Tier, network: Route[], focus: T.Vector3) {
  const world = new T.Group(),
    coast = (x: number) => shore(city.coast, x),
    rand = random(1427)
  const sand = new T.Shape()
  sand.moveTo(-2900, 2600)
  for (let x = -2900; x <= 2900; x += 16) sand.lineTo(x, -coast(x))
  sand.lineTo(2900, 2600)
  const land = new T.ShapeGeometry(sand).rotateX(-Math.PI / 2)
  world.add(
    new T.Mesh(
      land,
      new T.ShaderMaterial({
        uniforms: u,
        side: T.DoubleSide,
        vertexShader: vertex,
        fragmentShader:
          common +
          `
void main(){
 vec2 cell=vP.xz/52.+.5;
 vec2 p=abs(fract(cell)-.5)*52.;
 float block=hash(floor(cell));
 float d=max(p.x,p.y);
 float street=smoothstep(22.04,22.45,d);
 float grain=noise(vP.xz*.86);
 float green=smoothstep(.61,.86,noise(vP.xz*.013));
 float paving=max(step(.96,fract(vP.x*1.22)),step(.96,fract(vP.z*1.22)));
 vec3 lot=mix(vec3(.506,.455,.394),vec3(.718,.644,.537),block);
 lot=mix(lot,vec3(.225,.334,.148),green);
 lot*=.87+.2*grain-.09*paving;
 lot*=.66+.34*smoothstep(12.,22.,d);
 float curb=smoothstep(20.5,20.8,d);
 lot=mix(lot,vec3(.78,.705,.623),curb*.54);
 float marking=smoothstep(25.71,25.97,d)*step(.58,fract((p.x+p.y)/6.));
 vec3 c=mix(lot,vec3(.223,.231,.246)+marking*.32,street);
 vec2 lightPos=(fract(cell*2.)-.5)*26.;
 float spill=max(0.,1.-length(abs(lightPos)-vec2(9.,10.))*.131);
 c*=.195+.805*uLight;
 c+=uGlow*mix(vec3(.69,.445,.246),vec3(.83,.28,.41),uCelebration*.56)*spill*spill*.7;
 gl_FragColor=vec4(air(c),1.);
}`,
      }),
    ),
  )
  world.add(boulevard(network, u), planting(network, tier, u))
  const block = new Batch()
  block.box([0, -0.018, 0], [1, 0.964, 1], '#ffffff')
  block.box([0, 0.47, 0], [1.025, 0.012, 1.025], '#ffffff')
  block.box([-0.07, 0.488, 0.058], [0.65, 0.024, 0.66], '#ffffff')
  const obj = new T.Object3D()
  const count = tiers[tier].filler
  const blocks = new T.InstancedMesh(
    block.join(),
    new T.ShaderMaterial({
      vertexShader: fillerVertex,
      fragmentShader: fillerFragment,
      uniforms: { ...u, focus: { value: focus } },
    }),
    count,
  )
  let placed = 0
  const used = new Set<number>()
  for (let j = 0; placed < count && j < count * 5; j++) {
    const x = Math.floor((rand() - 0.45) * 51) * 52,
      z = -Math.floor(rand() * 22) * 52
    if (
      used.has(x * 10000 + z) ||
      z > coast(x) - 72 ||
      sites.some(
        (b) => Math.hypot(b.mapPosition[0] - x, b.mapPosition[2] - z) < (b.towers.length > 1 ? 131 : 73),
      )
    )
      continue
    used.add(x * 10000 + z)
    const h = 12 + rand() ** 2 * 115 * Math.exp(-Math.abs(x - 170) / 810) * Math.exp(z / 740)
    obj.position.set(x + rand() * 3 - 1.5, h * 0.5, z + rand() * 3 - 1.5)
    obj.scale.set(17 + rand() * 10, h, 18 + rand() * 9)
    obj.rotation.y = 0
    obj.updateMatrix()
    blocks.setMatrixAt(placed++, obj.matrix)
  }
  blocks.count = placed
  world.add(blocks)
  return world
}
function dhows() {
  const boat = new Batch()
  boat.add(new T.CylinderGeometry(1, 0.69, 1, 10), [0, 1, 0], [9, 2.4, 2.65], '#492716')
  boat.cylinder([0, 2.28, 0], 9.2, 0.21, '#dda55b', 10, 2.75)
  boat.box([-3.8, 3.35, 0], [6.5, 2, 4], '#533120')
  boat.box([-3.8, 4.45, 0], [7.2, 0.22, 4.5], '#d7c39d')
  boat.cylinder([1.8, 8.8, 0], 0.12, 14, '#4b2c20', 6)
  boat.add(new T.BoxGeometry(), [4.8, 9, 0], [0.075, 14, 0.075], '#c4ac84', [0, 0, 0.45])
  boat.add(new T.BoxGeometry(), [-1.8, 10, 0], [0.07, 13, 0.07], '#c4ac84', [0, 0, -0.58])
  return new T.InstancedMesh(boat.join(), colored(), 5)
}
const sailors = [
  [-71, 260],
  [-380, 182],
  [155, 320],
  [670, 360],
  [980, 254],
]
export default function Landscape({ u, tier }: { u: Sky; tier: Tier }) {
  const network = useMemo(roads, [])
  const focus = useMemo(() => new T.Vector3(), [])
  const land = useMemo(() => ground(u, tier, network, focus), [u, tier, network, focus])
  const boats = useMemo(dhows, [])
  const reflect = useMemo(() => new T.PerspectiveCamera(), [])
  const scratch = useMemo(
    () => ({ m: new T.Object3D(), dir: new T.Vector3(), size: new T.Vector2() }),
    [],
  )
  const sea = useRef<T.Mesh>(null!)
  const bay = useMemo(() => gulf(tier), [tier])
  const wind = useMemo(windTexture, [])
  const target = useMemo(() => {
    const size = tiers[tier].reflection || 256
    return new T.WebGLRenderTarget(size, Math.round(size * 0.62), { depthBuffer: true })
  }, [tier])
  const waterUniforms = useMemo(
    () => ({
      ...u,
      mirror: { value: 0 },
      wind: { value: wind },
      reflection: { value: target.texture },
      resolution: { value: scratch.size },
    }),
    [u, target, scratch, wind],
  )
  useEffect(() => () => disposeTree(land), [land])
  useEffect(() => () => disposeTree(boats), [boats])
  useEffect(() => () => target.dispose(), [target])
  useEffect(() => () => wind.dispose(), [wind])
  useEffect(() => () => bay.dispose(), [bay])
  const frame = useRef(0)
  useFrame(({ camera, scene, gl }) => {
    const { m, dir, size } = scratch
    for (let i = 0; i < sailors.length; i++) {
      const a = sailors[i],
        clock = u.uClock.value + i * 7
      m.position.set(a[0] + Math.sin(clock * 0.03) * 14, 0.2 + Math.sin(clock) * 0.14, a[1])
      m.rotation.set(0, 0.14 + i * 0.35, 0.018 * Math.cos(clock))
      m.updateMatrix()
      boats.setMatrixAt(i, m.matrix)
    }
    boats.instanceMatrix.needsUpdate = true
    gl.getDrawingBufferSize(size)
    const v = read().view
    const b = byId(v.id)
    if (b)
      focus.set(
        b.mapPosition[0],
        b.towers[0].model === 'katara'
          ? 165
          : b.towers[0].params.w + Math.abs(b.towers[0].offset[0]) + 21,
        b.mapPosition[2],
      )
    else focus.set(0, 0, 0)
    if (
      v.floor != null ||
      (camera.position.z < -200 && camera.getWorldDirection(dir).z < 0) ||
      camera.position.y > 420 ||
      tier === 'low' ||
      camera.position.y < 0
    ) {
      waterUniforms.mirror.value = 0
      return
    }
    const update =
      waterUniforms.mirror.value === 0 ||
      !!read().trip ||
      read().reduce ||
      frame.current++ % (tier === 'high' ? 2 : 3) === 0
    waterUniforms.mirror.value = 1
    if (!update) return
    reflect.copy(camera as T.PerspectiveCamera, false)
    reflect.position.y = -reflect.position.y - 0.36
    camera.getWorldDirection(dir)
    dir.y *= -1
    reflect.lookAt(dir.add(reflect.position))
    reflect.updateMatrixWorld()
    if (reflect.view?.enabled) {
      reflect.view.offsetY *= -1
      reflect.updateProjectionMatrix()
    }
    sea.current.visible = false
    gl.setRenderTarget(target)
    gl.render(scene, reflect)
    gl.setRenderTarget(null)
    sea.current.visible = true
  }, -1)
  return (
    <>
      <mesh>
        <sphereGeometry args={[5800, 32, 20]} />
        <shaderMaterial
          side={T.BackSide}
          uniforms={u}
          vertexShader={vertex}
          fragmentShader={sky}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={sea} geometry={bay} position-y={-0.18}>
        <shaderMaterial vertexShader={waveVertex} fragmentShader={water} uniforms={waterUniforms} />
      </mesh>
      <primitive object={land} />
      <Traffic roads={network} u={u} tier={tier} />
      <CornicheFlags road={network[0]} u={u} />
      <primitive object={boats} />
    </>
  )
}
