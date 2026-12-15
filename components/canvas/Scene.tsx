import { interiorsEnabled } from '@/lib/tour'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { TAU } from '@/lib/procedural/shape'
import { uniforms } from '@/lib/materials/atmosphere'
import { useApp, read } from '@/lib/store/app'
import Landscape from './Landscape'
import Director from './Director'
import Metrics from './Metrics'
import Celebration from './Celebration'
import TributeFlight from './TributeFlight'
import Entrance from './Entrance'
import Inside from './Inside'
import Towers from './Towers'
export default function Scene() {
  const u = useMemo(uniforms, [])
  const tier = useApp((s) => s.tier)
  // Share the floor's local angle with the camera before it computes its path.
  const rotation = useRef(0)
  useFrame((_, dt) => {
    const { view, reduce } = read()
    if (view.room !== 'revolving') rotation.current = 0
    else if (!reduce) rotation.current = (rotation.current + (Math.min(dt, 0.25) * TAU) / 90) % TAU
  }, -5)
  return (
    <>
      <Director u={u} rotation={rotation} />
      <Landscape u={u} tier={tier} />
      <Towers u={u} tier={tier} />
      <Celebration />
      <TributeFlight />
      {interiorsEnabled && (
        <>
          <Inside rotation={rotation} />
          <Entrance />
        </>
      )}
      <Metrics />
    </>
  )
}
