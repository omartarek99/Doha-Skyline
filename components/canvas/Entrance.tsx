import { useRef } from 'react'
import { Group } from 'three'
import { useFrame } from '@react-three/fiber'
import { byId } from '@/lib/data/load'
import { useApp } from '@/lib/store/app'
import { smooth } from '@/lib/transitions/graph'
import { edge } from '@/lib/procedural/shape'
export default function Entrance() {
  const trip = useApp((s) => s.trip),
    left = useRef<Group>(null!),
    right = useRef<Group>(null!)
  useFrame(() => {
    if (!trip || !left.current) return
    const p = (performance.now() - trip.start) / (trip.seconds * 1000)
    const progress = trip.from.floor === 0 ? 1 - p : p
    const x = 1.45 + smooth((progress - 0.26) / 0.3) * 2.75
    left.current.position.x = -x
    right.current.position.x = x
  })
  if (!trip || trip.move !== 'building.enter') return null
  const b = byId(trip.to.id)!
  const t = b.towers[trip.to.tower || 0]
  const [x, z] = edge(t, 0, 0)
  return (
    <group
      position={[b.mapPosition[0] + t.offset[0] + x, 0.84, b.mapPosition[2] + t.offset[2] + z + 0.72]}
    >
      {[-1, 1].map((sign) => (
        <group ref={sign === -1 ? left : right} key={sign}>
          <mesh position-y={2.07}>
            <boxGeometry args={[2.9, 4.14, 0.06]} />
            <meshStandardMaterial color="#678faf" transparent opacity={0.44} />
          </mesh>
          <mesh position={[-sign * 1.42, 2.07, 0]}>
            <boxGeometry args={[0.09, 4.14, 0.16]} />
            <meshStandardMaterial color="#edcc94" metalness={0.53} />
          </mesh>
          <mesh position={[-sign * 1.14, 1.71, 0.14]}>
            <boxGeometry args={[0.056, 1.25, 0.08]} />
            <meshStandardMaterial color="#edcc94" />
          </mesh>
        </group>
      ))}
    </group>
  )
}
