import type { Tower } from '../data/schemas'
import { sectionAt, outline } from './architecture/sections'
export type Point = [number, number]
export const TAU = 2 * Math.PI
export function elevation(t: Tower, n: number) {
  return n <= 0 ? n * t.floorToFloor : t.groundHeight + (n - 1) * t.floorToFloor
}
export const radial = (t: Tower) => /cylinder|hourglass|torch|palm|plaza/.test(t.archetype)
export function profile(t: Tower, h: number) {
  const section = sectionAt(t, h * t.params.height)
  if (section) return section
  const { w, d, sign } = t.params
  let r = 1,
    offset = 0,
    depth = 1,
    round = 0
  switch (t.archetype) {
    case 'torch-spire':
      r = interpolate(h, [
        [0, 1],
        [0.1, 0.79],
        [0.32, 0.51],
        [0.59, 0.48],
        [0.74, 0.62],
        [0.78, 0.69],
        [0.795, 1.25],
        [0.836, 1.25],
        [0.85, 0.92],
        [0.96, 1.04],
        [0.97, 0.3],
        [1, 0.02],
      ])
      break
    case 'cylinder-mashrabiya':
      r =
        (1 - 0.12 * h * h) *
        Math.sqrt(Math.max(0.0004, 1 - Math.pow(Math.max(0, (h - 0.913) / 0.087), 2)))
      break
    case 'twisting-hourglass':
      r = 1 - 0.355 * Math.sin(Math.PI * h)
      break
    case 'hex-twin-palm':
      r = 1 - 0.1 * h + 0.13 * Math.pow(h, 7)
      break
    case 'art-deco-setback':
      r = h > 0.985 ? 0.48 : h > 0.94 ? 0.74 : h > 0.8 ? 0.87 : h > 0.12 ? 0.95 : 1.13
      break
    case 'twin-crescent-swords':
      offset = sign * (8 + 34 * Math.sin(h * 2.56) - 38 * Math.pow(h, 6))
      r = 0.94 + 0.33 * Math.sin(h * 3.7) - 0.68 * Math.pow(h, 12)
      depth = 1 - 0.5 * h
      round = 0.58
      break
    case 'cylinder-cone-telecom':
      r = h < 0.9 ? 1 : Math.max(0.02, (1 - h) * 10)
      break
    case 'four-tower-plaza':
      r = 0.92 + 0.1 * Math.sin(h * 3.6)
      break
    case 'stacked-volumes':
      r = h < 0.09 ? 1.65 : h < 0.32 ? 1.21 : 1
      break
    case 'corporate-tower':
      r = h > 0.66 ? 0.91 : 1
      break
    case 'glass-slab-hotel':
      round = 0.32
      break
  }
  return { w: w * r, d: d * r * depth, offset, round }
}
function interpolate(x: number, points: Point[]) {
  for (let i = 1; i < points.length; i++) {
    const [a, y] = points[i - 1],
      [b, z] = points[i]
    if (x <= b) return y + ((z - y) * (x - a)) / (b - a)
  }
  return 0
}
// Viewed from above, angle zero faces the bay (+Z).
export function edge(t: Tower, h: number, u: number, scale = 1): Point {
  const { w, d, offset, round } = profile(t, h)
  const a = u * TAU
  let x = Math.sin(a),
    z = Math.cos(a)
  if (t.archetype === 'hex-twin-palm') {
    const f = (u + (t.model === 'palm' ? 1 / 12 : 0)) * 6,
      j = ((Math.floor(f) - (t.model === 'palm' ? 0.5 : 0)) * TAU) / 6,
      k = j + TAU / 6
    x = Math.sin(j) + (Math.sin(k) - Math.sin(j)) * (f - Math.floor(f))
    z = Math.cos(j) + (Math.cos(k) - Math.cos(j)) * (f - Math.floor(f))
  } else if (!radial(t)) {
    const s = 1 / Math.max(Math.abs(x), Math.abs(z))
    x *= s * (1 - round) + round
    z *= s * (1 - round) + round
  }
  return [offset + x * w * scale, z * d * scale]
}
export function plate(t: Tower, n: number, points = 48, scale = 0.97) {
  const h = Math.max(0, elevation(t, n) / t.params.height)
  return Array.from({ length: points }, (_, i) => edge(t, h, i / points, scale))
}
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function silhouette(t: Tower) {
  const contour = outline(t)
  if (contour) return contour
  const samples = Array.from({ length: 101 }, (_, i) => profile(t, i / 100))
  const side = (s: number) =>
    samples.map(({ offset, w }, i) => [t.offset[0] + offset + s * w, (1 - i / 100) * t.params.height])
  return (
    'M' +
    [...side(-1), ...side(1).reverse()].map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join('L') +
    'Z'
  )
}
