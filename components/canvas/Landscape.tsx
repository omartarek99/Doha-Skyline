import * as T from 'three'
import { useMemo, useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { city, sites } from '@/lib/data/load'
import { random } from '@/lib/procedural/shape'
import { shore } from '@/lib/procedural/mesh'
import { colored, Batch, disposeTree } from '@/lib/materials/library'
import { fillerVertex, fillerFragment } from '@/lib/materials/facade'
import { vertex, water, sky, type Sky, common } from '@/lib/materials/atmosphere'
import { tiers, type Tier } from '@/lib/quality/tiers'
import { read } from '@/lib/store/app'
function ground(u: Sky, tier: Tier) {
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
 vec2 coord=vP.xz/54.;
 vec2 grid=abs(fract(coord)-.5);
 float r=hash(floor(coord));
 float dist=length(cameraPosition-vP);
 float farMix=smoothstep(510.,1500.,dist);
 vec3 tint=mix(vec3(.22,.23,.2),vec3(.56,.48,.38),r);
 tint=mix(tint,vec3(.47,.415,.34),farMix);
 tint*=.26+.69*uLight;
 float street=mix(1.-smoothstep(.435,.471,max(grid.x,grid.y)),1.,farMix);
 float pin=step(.93,hash(floor(vP.xz*1.4)))*(1.-smoothstep(200.,800.,length(cameraPosition-vP)));
 vec3 c=mix(vec3(.1,.12,.16)+pin*vec3(1.,.68,.24)*uGlow,tint,street);
 gl_FragColor=vec4(air(c),1.);
}`,
      }),
    ),
  )
  const road = new Batch(),
    lights = new Batch(),
    tree = new Batch()
  tree.cylinder([0, 4, 0], 0.19, 8, '#624332', 5)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    tree.add(
      new T.ConeGeometry(0.68, 4.3, 4),
      [Math.sin(a) * 1.8, 8.3, Math.cos(a) * 1.8],
      [1, 1, 1],
      i % 2 ? '#40583d' : '#34472b',
      [1.68 + 0.28 * Math.sin(i * 4), a, 0],
    )
  }
  const palms = new T.InstancedMesh(tree.join(), colored(), 180),
    obj = new T.Object3D()
  let n = 0
  for (let x = -1320; x < 1380; x += 15) {
    const z = coast(x),
      dz = coast(x + 15) - z,
      rot = -Math.atan2(dz, 15),
      len = Math.hypot(dz, 15) + 0.65
    road.box([x + 7.5, 0.14, z + dz * 0.5 - 6], [len, 0.6, 13], '#d3bca3', rot)
    road.box([x + 7.5, 0.07, z + dz * 0.5 - 23], [len + 0.6, 0.16, 19], '#4a4a50', rot)
    road.box([x + 7.5, 0.16, z + dz * 0.5 - 23], [len + 0.1, 0.12, 1.2], '#797356', rot)
    lights.box([x, 0.6, z - 0.5], [len, 0.12, 0.21], '#ffc278', rot)
    lights.box([x + 6, 4.8, z - 11], [0.43, 0.4, 0.43], '#ffcb80')
    road.box([x + 6, 2.4, z - 11], [0.12, 4.8, 0.12], '#31343f')
    obj.position.set(x, 0, z - 6)
    obj.rotation.y = rand() * 6
    obj.scale.setScalar(0.7 + rand() * 0.54)
    obj.updateMatrix()
    palms.setMatrixAt(n++, obj.matrix)
  }
  const count = tiers[tier].filler
  const blocks = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.ShaderMaterial({ vertexShader: fillerVertex, fragmentShader: fillerFragment, uniforms: u }),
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
    obj.position.set(x + rand() * 9, h * 0.5, z + rand() * 9)
    obj.scale.set(19 + rand() * 19, h, 18 + rand() * 19)
    obj.rotation.y = 0
    obj.updateMatrix()
    blocks.setMatrixAt(placed++, obj.matrix)
  }
  blocks.count = placed
  world.add(
    blocks,
    palms,
    new T.Mesh(road.join(), colored()),
    new T.Mesh(lights.join(), new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })),
  )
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
  const land = useMemo(() => ground(u, tier), [u, tier])
  const boats = useMemo(dhows, [])
  const reflect = useMemo(() => new T.PerspectiveCamera(), [])
  const scratch = useMemo(
    () => ({ m: new T.Object3D(), dir: new T.Vector3(), size: new T.Vector2() }),
    [],
  )
  const sea = useRef<T.Mesh>(null!)
  const bay = useMemo(() => {
    const surface = new T.Shape()
    surface.moveTo(-2900, -5100)
    for (let x = -2900; x <= 2900; x += 16) surface.lineTo(x, -shore(city.coast, x) + 1)
    surface.lineTo(2900, -5100)
    return new T.ShapeGeometry(surface).rotateX(-Math.PI / 2)
  }, [])
  const target = useMemo(() => {
    const size = tiers[tier].reflection || 256
    return new T.WebGLRenderTarget(size, Math.round(size * 0.62), { depthBuffer: true })
  }, [tier])
  const waterUniforms = useMemo(
    () => ({
      ...u,
      mirror: { value: 1 },
      reflection: { value: target.texture },
      resolution: { value: scratch.size },
    }),
    [u, target, scratch],
  )
  useEffect(() => () => disposeTree(land), [land])
  useEffect(() => () => disposeTree(boats), [boats])
  useEffect(() => () => target.dispose(), [target])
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
    if (
      v.floor != null ||
      camera.position.z < 50 ||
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
      frame.current++ % (tier === 'high' ? 2 : 3) === 0
    waterUniforms.mirror.value = 1
    if (!update) return
    reflect.copy(camera as T.PerspectiveCamera, false)
    reflect.position.y *= -1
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
        <shaderMaterial vertexShader={vertex} fragmentShader={water} uniforms={waterUniforms} />
      </mesh>
      <primitive object={land} />
      <primitive object={boats} />
    </>
  )
}
