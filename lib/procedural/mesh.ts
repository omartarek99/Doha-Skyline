import type { Tower } from '../data/schemas'
import { edge, elevation, profile, type Point } from './shape'
export function shell(t: Tower, segments: number, steps: number) {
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
export type ShellData = ReturnType<typeof shell>
export function slabOutline(t: Tower, level: number) {
  const y = elevation(t, level)
  const ring: Point[] = []
  for (let i = 0; i < 48; i++) ring.push(edge(t, Math.max(0, y / t.params.height), i / 48, 0.985))
  return ring
}
export function shore(curve: number[][], x: number) {
  let i = 1
  while (i < curve.length - 1 && curve[i][0] < x) i++
  const a = curve[i - 1],
    b = curve[i]
  const a0 = curve[Math.max(0, i - 2)],
    b1 = curve[Math.min(curve.length - 1, i + 1)]
  const t = (x - a[0]) / (b[0] - a[0]),
    s = t * t
  return (
    0.5 *
    (2 * a[1] +
      (-a0[1] + b[1]) * t +
      (2 * a0[1] - 5 * a[1] + 4 * b[1] - b1[1]) * s +
      (-a0[1] + 3 * a[1] - 3 * b[1] + b1[1]) * s * t)
  )
}
