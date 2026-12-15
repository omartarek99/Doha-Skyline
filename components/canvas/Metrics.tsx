import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
export default function Metrics() {
  const enabled = useRef(false),
    last = useRef(0)
  useEffect(() => {
    enabled.current = new URLSearchParams(location.search).has('metrics')
  }, [])
  useFrame(({ gl, clock }) => {
    if (!enabled.current || clock.elapsedTime - last.current < 0.25) return
    last.current = clock.elapsedTime
    const { render, memory } = gl.info
    const html = gl.domElement.dataset
    html.calls = String(render.calls)
    html.tris = String(render.triangles)
    html.geometries = String(memory.geometries)
    html.textures = String(memory.textures)
  }, -5)
  return null
}
