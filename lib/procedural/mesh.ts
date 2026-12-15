import type { Tower } from '../data/schemas'
import { architecture } from './architecture'
import type { ShellData } from './architecture/assembly'
export type { ShellData } from './architecture/assembly'
import { edge, elevation, profile, type Point } from './shape'
export function shell(t: Tower, segments: number, steps: number): ShellData {
  if (t.model) return architecture(t, steps <= 25 ? 0 : segments <= 24 ? 1 : 2)
  const { height } = t.params
  const heights = new Set(Array.from({ length: steps + 1 }, (_, i) => i / steps))
  const breaks: Record<string, number[]> = {
    'art-deco-setback': [0.12, 0.8, 0.94, 0.985],
    'corporate-tower': [0.66],
    'stacked-volumes': [0.09, 0.32],
    'torch-spire': [0.78, 0.795, 0.836, 0.85, 0.96, 0.97],
    'cylinder-mashrabiya': [0.913, 0.974, 0.99, 0.996, 0.999],
  }
  for (const h of breaks[t.archetype] || []) {
    heights.add(h)
    heights.add(h + 0.0001)
  }
  const ys = Array.from(heights).sort((a, b) => a - b)
  const pos: number[] = [],
    uv: number[] = [],
    index: number[] = []
  const stride = segments + 1
  for (let j = 0; j < ys.length; j++)
    for (let i = 0; i <= segments; i++) {
      const h = ys[j],
        u = i / segments,
        [x, z] = edge(t, h, u)
      pos.push(x, h * height, z)
      uv.push(u, h)
      const n = i + stride * j
      if (i < segments && j < ys.length - 1)
        index.push(n, n + 1, n + stride, n + 1, n + stride + 1, n + stride)
    }
  const k = (ys.length - 1) * stride
  pos.push(profile(t, 1).offset, height, 0)
  uv.push(0.5, 1)
  for (let i = 0; i < segments; i++) index.push(k + i, k + i + 1, k + stride)
  return { position: new Float32Array(pos), uv: new Float32Array(uv), index: new Uint32Array(index) }
}
export const distantShell = (t: Tower) => shell(t, 24, 25)
export function slabOutline(t: Tower, level: number) {
  const y = elevation(t, level)
  const ring: Point[] = []
  for (let i = 0; i < 48; i++) ring.push(edge(t, Math.max(0, y / t.params.height), i / 48, 0.985))
  return ring
}
// Neighbouring coast samples have unequal spacing. A shared tangent with
// respect to world X keeps the offset traffic lanes continuous at each knot.
export function shore(curve: number[][], x: number) {
  let i = 1
  while (i < curve.length - 1 && curve[i][0] < x) i++
  const a = curve[i - 1],
    b = curve[i]
  const tangent = (k: number) => {
    const left = curve[Math.max(0, k - 1)]
    const right = curve[Math.min(curve.length - 1, k + 1)]
    return (right[1] - left[1]) / (right[0] - left[0])
  }
  const d = b[0] - a[0],
    t = (x - a[0]) / d
  return (
    a[1] +
    (b[1] - a[1]) * t * t * (3 - 2 * t) +
    d * t * (1 - t) * ((1 - t) * tangent(i - 1) - t * tangent(i))
  )
}
