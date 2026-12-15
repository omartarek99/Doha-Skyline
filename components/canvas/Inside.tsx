import * as T from 'three'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { catalog, byId } from '@/lib/data/load'
import type { Tower, Site } from '@/lib/data/schemas'
import { highlights, layout, type Room } from '@/lib/data/expand'
import { elevation, profile, TAU, radial, type Point } from '@/lib/procedural/shape'
import { slabOutline } from '@/lib/procedural/mesh'
import { furnish } from '@/lib/procedural/furniture'
import { Batch, slab, colored } from '@/lib/materials/library'
import { useApp, go, read, windowView } from '@/lib/store/app'
import { building } from '@/lib/url/sync'
import { Lru } from '@/lib/streaming/manager'
import palettes from '@/data/materials.json'
function roomParts(room: Room, palette: string[], round: boolean) {
  const parts = new Batch(),
    glazing = new Batch()
  const [stone, wood, , gold] = palette
  const ring = room.polygon
  const segments = ring.length / 2
  function beam(g: Batch, a: Point, b: Point, y: number, h: number, d: number, c: string) {
    const x = b[0] - a[0],
      z = b[1] - a[1]
    g.box(
      [(a[0] + b[0]) * 0.5, y, (a[1] + b[1]) * 0.5],
      [Math.hypot(x, z) + 0.03, h, d],
      c,
      -Math.atan2(z, x),
    )
  }
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      end = i === ring.length - 1
    const side = end || i === segments - 1
    const outside = round ? i < segments - 1 : i === 2
    if (outside) {
      beam(parts, a, b, 0.16, 0.25, 0.2, wood)
      beam(parts, a, b, 3.08, 0.16, 0.24, gold)
      const count = round ? 1 : 5
      for (let j = 0; j < count; j++) {
        const x = a[0] + ((b[0] - a[0]) * j) / count,
          z = a[1] + ((b[1] - a[1]) * j) / count
        parts.box([x, 1.6, z], [0.084, 3.2, 0.084], wood)
      }
      beam(glazing, a, b, 1.6, 3.1, 0.046, '#83aac1')
    } else if ((round && side) || (!round && (i === 1 || end))) {
      beam(parts, a, b, 1.44, 2.8, 0.14, stone)
      beam(parts, a, b, 0.17, 0.17, 0.17, wood)
      beam(parts, a, b, 2.8, 0.035, 0.18, gold)
    } else {
      const mid = Math.hypot((a[0] + b[0]) * 0.5 - room.door[0], (a[1] + b[1]) * 0.5 - room.door[1])
      if (round && mid > 0.86) beam(parts, a, b, 1.42, 2.74, 0.14, wood)
      if (!round) {
        const delta = room.width / 2 - 1
        for (const sign of [-1, 1])
          parts.box(
            [room.door[0] + sign * (1 + 0.5 * delta), 1.42, room.door[1]],
            [delta, 2.74, 0.14],
            wood,
          )
      }
    }
  }
  const floor = slab(ring, 0.06)
  return {
    floor,
    walls: parts.join(),
    windows: glazing.join(),
    furniture: furnish(room, catalog[room.id].set, palette),
    room,
  }
}
function makeFloor(b: Site, t: Tower, n: number) {
  const palette = palettes[b.interiorTheme],
    round = radial(t)
  const shape = profile(t, Math.max(0, elevation(t, n) / t.params.height))
  const radius = Math.min(shape.w, shape.d)
  const rooms = layout(b, t, n).map((r) => roomParts(r, palette, round))
  const core = new Batch()
  if (round) core.cylinder([shape.offset, 1.56, 0], radius * 0.18, 3.11, palette[1], 24)
  else core.box([shape.offset, 1.56, 0], [shape.w * 0.42, 3.12, shape.d * 0.27], palette[1])
  for (let j = 0; j < (round ? 6 : 2); j++) {
    const a = (j * TAU) / (round ? 6 : 2),
      r = round ? radius * 0.18 : shape.d * 0.136
    core.box([shape.offset + Math.sin(a) * r, 1.4, Math.cos(a) * r], [1.82, 2.75, 0.15], palette[3], a)
    core.box(
      [shape.offset + Math.sin(a) * (r + 0.08), 1.35, Math.cos(a) * (r + 0.08)],
      [0.033, 2.7, 0.09],
      palette[1],
      a,
    )
  }
  const ring = slabOutline(t, n)
  return { core: core.join(), rooms, slab: slab(ring, 0.41), ceiling: slab(ring, 0.12) }
}
function release(f: ReturnType<typeof makeFloor>) {
  f.slab.dispose()
  f.core.dispose()
  f.ceiling.dispose()
  f.rooms.forEach((r) => {
    r.floor.dispose()
    r.walls.dispose()
    r.furniture.dispose()
    r.windows.dispose()
  })
}
function CrossSection({
  b,
  t,
  n,
  cache,
  rotation,
}: {
  rotation: RefObject<number>
  b: Site
  t: Tower
  n: number
  cache: Lru<ReturnType<typeof makeFloor>>
}) {
  const v = useApp((s) => s.view)
  const [hover, select] = useState('')
  const p = palettes[b.interiorTheme]
  const f = cache.get(b.id + ':' + t.id + ':' + n, () => makeFloor(b, t, n))
  const mat = useMemo(colored, [])
  const group = useRef<T.Group>(null!)
  useEffect(() => () => mat.dispose(), [mat])
  const ceiling = useRef<T.Mesh>(null)
  const headroom = 3.17
  useFrame(({ camera }) => {
    group.current.rotation.y = rotation.current
    // Keep the cutaway open until the camera has crossed below the ceiling.
    if (ceiling.current) {
      const height = camera.position.y - group.current.position.y
      ceiling.current.visible = height > 0 && height < headroom - 0.15
    }
  })
  return (
    <group ref={group} position-y={Math.max(0.85, elevation(t, n))}>
      <mesh receiveShadow geometry={f.slab} position-y={-0.41}>
        <meshStandardMaterial color={p[0]} />
      </mesh>
      <mesh geometry={f.core} material={mat} />
      {v.room && (
        <mesh ref={ceiling} geometry={f.ceiling} position-y={headroom}>
          <meshStandardMaterial
            color={p[0]}
            side={T.DoubleSide}
            emissive={p[0]}
            emissiveIntensity={0.15}
          />
        </mesh>
      )}
      {f.rooms.map(({ room: r, floor, walls, windows, furniture }) => (
        <group
          key={r.id}
          onPointerOver={(e) => {
            e.stopPropagation()
            select(r.id)
          }}
          onPointerOut={() => select('')}
          onClick={(e) => {
            e.stopPropagation()
            if (e.delta < 6 && v.room !== r.id && !v.room) go(building(b.id, v.tower, n, r.id))
          }}
        >
          <mesh receiveShadow geometry={floor}>
            <meshStandardMaterial
              color={hover === r.id && !v.room ? p[3] : p[0]}
              metalness={0.18}
              roughness={0.48}
            />
          </mesh>
          <mesh geometry={walls} material={mat} receiveShadow castShadow />
          <mesh
            geometry={windows}
            onClick={(e) => {
              if (v.room === r.id && e.delta < 6) {
                e.stopPropagation()
                windowView()
              }
            }}
          >
            <meshStandardMaterial
              color="#8ec5e0"
              transparent
              opacity={0.13}
              side={T.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <group position={[r.center[0], 0.07, r.center[1]]} rotation-y={r.angle}>
            <mesh geometry={furniture} material={mat} castShadow receiveShadow />
            {v.room === r.id && (
              <>
                <mesh position={[0, 3.075, 0.12]}>
                  <boxGeometry args={[r.width * 0.68, 0.04, 0.12]} />
                  <meshBasicMaterial color="#ffe5ab" />
                </mesh>
                {[-1, 1].map((side) => (
                  <group key={side} position={[side * r.width * 0.28, 2.82, 0.24]}>
                    <mesh position-y={0.2}>
                      <cylinderGeometry args={[0.018, 0.018, 0.42, 6]} />
                      <meshStandardMaterial color={p[3]} />
                    </mesh>
                    <mesh>
                      <sphereGeometry args={[0.16, 16, 12]} />
                      <meshBasicMaterial color="#ffdfa9" />
                    </mesh>
                  </group>
                ))}
              </>
            )}
          </group>
        </group>
      ))}
    </group>
  )
}
function Stack({ b, t }: { b: Site; t: Tower }) {
  const shell = useApp((s) => s.shell),
    v = useApp((s) => s.view)
  const group = useRef<T.Mesh>(null!)
  const selected = useRef(-1)
  const stack = useMemo(() => {
    const layers = new Batch()
    const stops = highlights(b, t)
    const faceEnds: number[] = []
    let count = 0
    for (let n = 0; n < t.floorCount; n++) {
      const geo = slab(slabOutline(t, n), 1.22)
      layers.add(
        geo,
        [0, elevation(t, n), 0],
        [1, 1, 1],
        stops.includes(n) ? '#ffbc63' : n % 2 ? '#6e92b2' : '#b2c3d7',
      )
      faceEnds.push((count += geo.attributes.position.count / 3))
    }
    const mesh = layers.join()
    const saved = mesh.getAttribute('color').array.slice()
    return { mesh, faceEnds, saved }
  }, [b, t])
  useEffect(() => () => stack.mesh.dispose(), [stack])
  const index = (face: number) => stack.faceEnds.findIndex((end) => end > face)
  function tint(n: number) {
    if (selected.current === n) return
    selected.current = n
    const colors = stack.mesh.getAttribute('color')
    colors.array.set(stack.saved)
    if (n >= 0)
      for (let j = (stack.faceEnds[n - 1] || 0) * 3; j < stack.faceEnds[n] * 3; j++)
        colors.setXYZ(j, 1, 0.85, 0.42)
    colors.needsUpdate = true
  }
  useFrame((_, dt) => {
    const k = read().reduce ? 1 : Math.min(1, dt * 5)
    group.current.scale.y = T.MathUtils.lerp(group.current.scale.y, shell === 'explode' ? 1.48 : 1, k)
  })
  return (
    <mesh
      ref={group}
      geometry={stack.mesh}
      onPointerMove={(e) => {
        e.stopPropagation()
        tint(index(e.faceIndex ?? 0))
      }}
      onPointerOut={() => tint(-1)}
      onClick={(e) => {
        e.stopPropagation()
        if (e.delta < 6) go(building(b.id, v.tower, index(e.faceIndex ?? 0)))
      }}
    >
      <meshStandardMaterial vertexColors emissive="#161421" metalness={0.1} roughness={0.53} />
    </mesh>
  )
}
export default function Inside({ rotation }: { rotation: RefObject<number> }) {
  const v = useApp((s) => s.view),
    mode = useApp((s) => s.shell)
  const b = byId(v.id),
    t = b?.towers[v.tower || 0]
  const cache = useMemo(() => new Lru<ReturnType<typeof makeFloor>>(8, release), [])
  useEffect(() => () => cache.clear(), [cache])
  if (!b || !t || (v.floor == null && mode !== 'xray' && mode !== 'explode')) return null
  return (
    <group position={[b.mapPosition[0] + t.offset[0], 0, b.mapPosition[2] + t.offset[2]]}>
      {v.floor != null ? (
        <CrossSection
          key={b.id + t.id + v.floor}
          b={b}
          t={t}
          n={v.floor}
          cache={cache}
          rotation={rotation}
        />
      ) : (
        <Stack b={b} t={t} />
      )}
    </group>
  )
}
