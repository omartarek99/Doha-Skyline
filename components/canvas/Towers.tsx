import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import { sites } from '@/lib/data/load'
import type { Site, Tower } from '@/lib/data/schemas'
import { read, set, go } from '@/lib/store/app'
import { building } from '@/lib/url/sync'
import type { Tier } from '@/lib/quality/tiers'
import { tiers } from '@/lib/quality/tiers'
import { edge, TAU } from '@/lib/procedural/shape'
import { distantShell } from '@/lib/procedural/mesh'
import { patterns, shellVertex, facade } from '@/lib/materials/facade'
import { Batch, colored } from '@/lib/materials/library'
import type { Sky } from '@/lib/materials/atmosphere'
import { loadShell, unloadShell } from '@/lib/streaming/override'
import { Generator, geometry } from '@/lib/streaming/manager'
const towers = sites.flatMap((b) => b.towers.map((t, k) => ({ b, t, k })))
function details(t: Tower) {
  const g = new Batch(),
    { w, d, height: h } = t.params
  const brass = '#bc9965',
    metal = '#597085',
    stone = '#aaa396'
  g.box([0, 0.44, 0], [w * 2.3, 0.84, d * 2.34], stone)
  g.box([0, 5, d], [19, 0.46, 11], brass)
  for (let j = -1; j <= 1; j += 2) g.box([j * 8, 2.8, d + 4], [0.32, 4.6, 0.32], brass)
  switch (t.archetype) {
    case 'cylinder-mashrabiya':
      g.cylinder([0, h + 10, 0], 0.43, 21, brass)
      break
    case 'hex-twin-palm':
      for (let j = 0; j < 6; j++) {
        const [x, z] = edge(t, 0.5, j / 6, 1.035)
        g.add(new T.BoxGeometry(), [x, h * 0.56, z], [1.7, h * 0.89, 2.4], metal, [
          0.025,
          (j * TAU) / 6,
          0,
        ])
        g.add(new T.BoxGeometry(), [x * 1.12, h * 0.92, z * 1.12], [1.7, h * 0.16, 3], brass, [
          0.21,
          (j * TAU) / 6,
          0,
        ])
      }
      break
    case 'art-deco-setback':
      for (let j = -4; j <= 4; j++) {
        const y = h * (1 - Math.abs(j) * 0.025)
        g.box([j * 5, y / 2, 0], [0.96, y, 2 * d * (1 - Math.abs(j) * 0.017)], brass)
      }
      break
    case 'stacked-volumes':
      g.box([-w * 1.23, h * 0.135, 0], [w * 0.74, h * 0.27, d * 1.97], metal)
      break
    case 'torch-spire':
      for (let j = 0; j < 22; j++) {
        const [x, z] = edge(t, 0.93, j / 22, 1)
        g.cylinder([x, h * 0.924, z], 0.39, h * 0.126, metal, 6)
      }
      break
  }
  return g.join()
}
function Flame({ u, h }: { u: Sky; h: number }) {
  const flame = useRef<T.Mesh>(null!)
  useFrame(({ camera }) => {
    flame.current.quaternion.copy(camera.quaternion)
  })
  return (
    <mesh ref={flame} position={[0, h + 3, 0]}>
      <planeGeometry args={[54, 60]} />
      <shaderMaterial
        uniforms={u}
        transparent
        blending={T.AdditiveBlending}
        depthWrite={false}
        vertexShader={`varying vec2 v;varying float visibility;
void main(){v=uv;
 vec4 eye=modelViewMatrix*vec4(position,1.);
 visibility=1.-smoothstep(820.,1740.,length(eye.xyz));
 gl_Position=projectionMatrix*eye;}`}
        fragmentShader={`
 varying vec2 v;varying float visibility;uniform float uClock;void main(){
 vec2 q=v-.5;
 q.x+=sin(13.*q.y-uClock*3.2)*.04+cos(32.*q.y-uClock*4.9)*.025;
 float r=length(q*vec2(2.3+q.y*2.9,1.46));
 float fire=1.-smoothstep(.03,.49,r);
 gl_FragColor=vec4(1.,.26+.55*fire,.07,fire*visibility);
 }`}
      />
    </mesh>
  )
}
function Structure({
  b,
  t,
  k,
  u,
  tier,
  worker,
}: {
  b: Site
  t: Tower
  k: number
  u: Sky
  tier: Tier
  worker: Generator | null
}) {
  const mesh = useRef<T.Mesh>(null!),
    trim = useRef<T.Mesh>(null!)
  const { invalidate, gl } = useThree()
  const override = useRef<T.Group>(null!)
  useEffect(() => {
    if (!t.override) return
    let disposed = false
    const target = override.current
    let loaded: T.Group | undefined
    loadShell(t.override, gl)
      .then((model) => {
        if (disposed) {
          unloadShell(model)
          return
        }
        loaded = model
        target.add(model)
        invalidate()
      })
      .catch((error) => console.warn('Using procedural shell', b.id, error))
    return () => {
      disposed = true
      if (loaded) {
        target.remove(loaded)
        unloadShell(loaded)
      }
    }
  }, [gl, invalidate, b, t])
  const rough = useMemo(() => geometry(distantShell(t)), [t])
  const bits = useMemo(() => details(t), [t])
  const material = useMemo(colored, [])
  const detailed = useRef<T.BufferGeometry | null>(null)
  const cx = b.mapPosition[0] + t.offset[0],
    cz = b.mapPosition[2] + t.offset[2]
  const uniforms = useMemo(
    () => ({
      ...u,
      base: { value: new T.Color(b.dayLook.facadeTint).convertLinearToSRGB() },
      accent: { value: new T.Color(b.nightSignature.color).convertLinearToSRGB() },
      selected: { value: 0 },
      dissolve: { value: 0 },
      fade: { value: 1 },
      height: { value: t.params.height },
      style: { value: patterns.indexOf(b.nightSignature.type) },
      columns: { value: Math.round((t.params.w * TAU) / 2.4) },
      storeys: { value: t.floorCount },
    }),
    [b, t, u],
  )
  useEffect(() => {
    if (!worker) return
    let alive = true
    const quality = tiers[tier]
    worker.produce(t, quality.segments, quality.steps).then((data) => {
      if (alive) {
        detailed.current = geometry(data)
        invalidate()
      }
    })
    return () => {
      alive = false
      detailed.current?.dispose()
      detailed.current = null
    }
  }, [worker, t, tier, invalidate])
  useEffect(
    () => () => {
      rough.dispose()
      material.dispose()
      bits.dispose()
    },
    [rough, material, bits],
  )
  useFrame(({ camera }, dt) => {
    const a = read(),
      v = a.view,
      active = b.id === v.id && k === (v.tower || 0)
    const dx = cx - camera.position.x,
      dz = cz - camera.position.z
    const close = dx * dx + dz * dz < 900 * 900
    const blend = a.reduce ? 1 : Math.min(1, dt * (a.trip?.move === 'building.enter' ? 12 : 4))
    const entering = a.trip?.move === 'building.enter' && a.trip.to.floor === 0
    const doorway = entering && performance.now() - a.trip!.start < a.trip!.seconds * 360
    const hole = active && !doorway && (a.shell === 'xray' || a.shell === 'explode' || v.floor != null)
    const focus = read().hover === b.id
    const to = byPosition(v.id, v.tower)
    let obstructed = false
    if (to && !active && b.id !== v.id) {
      const x = to.b.mapPosition[0] + to.t.offset[0] - camera.position.x,
        z = to.b.mapPosition[2] + to.t.offset[2] - camera.position.z
      const f = (x * dx + z * dz) / (x * x + z * z + 0.001)
      const distance = Math.hypot(dx - x * f, dz - z * f)
      obstructed = f > -0.05 && f < 0.99 && distance < t.params.w + 49 && v.floor == null
    }
    uniforms.selected.value = T.MathUtils.lerp(uniforms.selected.value, focus ? 0.8 : 0, blend)
    uniforms.dissolve.value = T.MathUtils.lerp(uniforms.dissolve.value, hole ? 1.1 : 0, blend)
    uniforms.fade.value = T.MathUtils.lerp(
      uniforms.fade.value,
      obstructed ? 0 : 1,
      Math.min(1, blend * 2),
    )
    const m = mesh.current
    const useModel = override.current.children.length > 0 && (active || close) && !hole && !obstructed
    override.current.visible = useModel
    m.visible = !useModel && uniforms.dissolve.value < 1 && uniforms.fade.value > 0.04
    m.geometry = (active || close) && detailed.current ? detailed.current : rough
    trim.current.visible = m.visible && uniforms.dissolve.value < 0.6 && uniforms.fade.value > 0.45
  }, -2)
  return (
    <group position={[cx, 0, cz]} rotation-y={t.rotationY}>
      <group
        ref={override}
        onClick={(event) => {
          if (override.current.visible && read().view.page === 'city' && event.delta < 6) {
            event.stopPropagation()
            go(building(b.id, k))
          }
        }}
      />
      <mesh
        ref={mesh}
        geometry={rough}
        onPointerOver={(e) => {
          if (read().view.page === 'city' && read().progress > 0.04 && mesh.current.visible) {
            e.stopPropagation()
            set({ hover: b.id })
          }
        }}
        onPointerOut={() => {
          if (read().hover === b.id) set({ hover: null })
        }}
        onClick={(e) => {
          if (
            e.delta > 6 ||
            !mesh.current.visible ||
            read().view.page !== 'city' ||
            (read().progress < 0.042 && (read().time === null || read().time === 1))
          )
            return
          e.stopPropagation()
          go(building(b.id, k))
        }}
      >
        <shaderMaterial
          uniforms={uniforms}
          side={T.DoubleSide}
          vertexShader={shellVertex}
          fragmentShader={facade}
        />
      </mesh>
      <mesh ref={trim} geometry={bits} material={material} />
      {b.nightSignature.type === 'flame' && <Flame h={t.params.height} u={u} />}
    </group>
  )
}
function byPosition(id?: string, index = 0) {
  return id ? towers.find((a) => a.b.id === id && a.k === index) : undefined
}
export default function Towers({ u, tier }: { u: Sky; tier: Tier }) {
  const [worker, setWorker] = useState<Generator | null>(null)
  useEffect(() => {
    const w = new Generator()
    setWorker(w)
    return () => w.close()
  }, [])
  return (
    <>
      {towers.map((entry) => (
        <Structure key={entry.b.id + entry.k} {...entry} u={u} tier={tier} worker={worker} />
      ))}
    </>
  )
}
