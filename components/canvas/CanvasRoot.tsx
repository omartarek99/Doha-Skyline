'use client'
import { Canvas } from '@react-three/fiber'
import { Component, useEffect, useState, type ReactNode } from 'react'
import { tiers } from '@/lib/quality/tiers'
import { track } from '@/lib/analytics/events'
import { set, useApp } from '@/lib/store/app'
import World from './Scene'
function fallback() {
  set({ ready: 'fallback' })
  track('webgl_unsupported', 1)
}
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    fallback()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
export default function CanvasRoot() {
  const [enable, init] = useState(false),
    tier = useApp((s) => s.tier)
  useEffect(() => {
    const canvas = document.createElement('canvas')
    const test = canvas.getContext('webgl2')
    if (test) {
      const info = test.getExtension('WEBGL_debug_renderer_info')
      if (
        info &&
        /swiftshader|llvmpipe|software/i.test(test.getParameter(info.UNMASKED_RENDERER_WEBGL)) &&
        useApp.getState().quality === 'auto'
      )
        set({ tier: 'low' })
      test.getExtension('WEBGL_lose_context')?.loseContext()
      init(true)
    } else fallback()
  }, [])
  return (
    <div className="viewport" id="city-canvas" aria-hidden="true">
      <Boundary>
        {enable && (
          <Canvas
            shadows={tier === 'high'}
            gl={{ alpha: false, antialias: true, powerPreference: 'high-performance' }}
            camera={{ position: [-160, 37, 565], near: 0.18, far: 8500, fov: 35 }}
            dpr={[1, tiers[tier].dpr]}
            frameloop="demand"
            onCreated={({ gl }) => {
              gl.domElement.addEventListener('webglcontextlost', fallback)
              gl.domElement.addEventListener('webglcontextrestored', () => set({ ready: 'webgl' }))
            }}
          >
            <World />
          </Canvas>
        )}
      </Boundary>
    </div>
  )
}
