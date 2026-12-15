import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { read } from '@/lib/store/app'
import { tiers } from '@/lib/quality/tiers'

// Use actual rendered intervals for the automatic pixel budget. The upper
// bound is the native DPR capped by the quality tier. Keep manual choices fixed.
export default function Metrics() {
  const enabled = useRef(false)
  const samples = useRef({ elapsed: 0, count: 0, settled: 0, started: 0, maximum: 1, lastTier: '' })
  useEffect(() => {
    enabled.current = new URLSearchParams(location.search).has('metrics')
  }, [])
  useFrame(({ gl, clock, viewport, setDpr }, delta) => {
    const s = samples.current,
      a = read()
    const max = Math.min(window.devicePixelRatio, tiers[a.tier].dpr)
    if (s.maximum !== max || s.lastTier !== a.tier + a.quality) {
      s.maximum = max
      s.lastTier = a.tier + a.quality
      s.settled = 0
      s.started = clock.elapsedTime
      s.count = s.elapsed = 0
      if (viewport.dpr !== max) setDpr(max)
    }
    if (delta > 0.25 || a.panel || a.reduce || document.hidden) {
      s.count = s.elapsed = 0
      return
    }
    s.elapsed += delta
    s.count++
    if (s.elapsed < 0.75) return
    const ms = (1000 * s.elapsed) / s.count
    if (enabled.current) {
      const { render, memory } = gl.info
      const html = gl.domElement.dataset
      html.calls = String(render.calls)
      html.tris = String(render.triangles)
      html.geometries = String(memory.geometries)
      html.textures = String(memory.textures)
      html.frameMs = ms.toFixed(2)
      html.dpr = viewport.dpr.toFixed(2)
      html.tier = a.tier
    }
    s.count = s.elapsed = 0
    if (a.quality !== 'auto' || clock.elapsedTime - s.started < 2) return
    const budget = 1000 / tiers[a.tier].fps
    s.settled = ms < budget * 1.06 ? s.settled + 1 : 0
    const dpr = viewport.dpr
    if (ms > budget * 1.34 && dpr > 0.75) setDpr(Math.max(0.75, dpr - 0.125))
    else if (s.settled >= 6 && dpr < max) {
      s.settled = 0
      setDpr(Math.min(max, dpr + 0.125))
    }
  }, -5)
  return null
}
