import { catalog } from './load'
import type { Site, Tower } from './schemas'
import groups from '@/data/furnitureKit.json'
import { type Point, edge, profile, radial, elevation } from '@/lib/procedural/shape'
export function highlights(b: Site, t: Tower) {
  return Object.keys(b.program.stops).map((n) =>
    Math.round((Number(n) * (t.floorCount - 1)) / (b.towers[0].floorCount - 1)),
  )
}
export function floorType(b: Site, t: Tower, n: number) {
  const custom = b.floors?.find((f) => f.tower === t.id && f.level === n)
  if (custom) return custom.type
  const i = highlights(b, t).indexOf(n)
  if (i >= 0) return Object.values(b.program.stops)[i]
  const kind = b.program.template,
    f = n / t.floorCount
  if (n < 0) return 'parking'
  if (kind.startsWith('office')) {
    if (n === 1 || n === 2) return kind.endsWith('mixed') ? 'retail' : 'conference'
    if (f > 0.71 && Object.values(b.program.stops).includes('apartment')) return 'apartment'
    if (t.floorCount > 40 && n === Math.floor(t.floorCount * 0.72)) return 'sky'
    return f > 0.91 ? 'executive' : 'office'
  }
  if (kind === 'torch-hotel') return f > 0.9 ? 'view' : f > 0.6 ? 'suite' : 'standard'
  if (n < 4) return ['grand', 'dining', 'ballroom', 'spa'][n]
  if (kind === 'hotel-residences' && f > 0.69) return 'apartment'
  return f > 0.96 ? 'club' : f > 0.72 ? 'suite' : f > 0.48 ? 'deluxe' : 'standard'
}
export function roomIds(b: Site, t: Tower, n: number) {
  const custom = b.floors?.find((f) => f.tower === t.id && f.level === n)
  if (custom?.rooms) return custom.rooms
  const id = floorType(b, t, n),
    group = catalog[id].category as keyof typeof groups
  return [id, ...groups[group].filter((v) => v !== id)].slice(0, n < 0 ? 2 : 6)
}
export type Room = {
  id: string
  polygon: Point[]
  door: Point
  center: Point
  angle: number
  window: Point
  width: number
  depth: number
}
const mid = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
export function layout(b: Site, t: Tower, n: number): Room[] {
  const ids = roomIds(b, t, n),
    h = Math.max(0, elevation(t, n) / t.params.height)
  const { w, d, offset } = profile(t, h),
    round = radial(t)
  return ids.map((id, i) => {
    let polygon: Point[], door: Point, window: Point, width: number
    if (round) {
      const u = i / ids.length,
        a = 0.48 / ids.length
      const side = (k: number) =>
        Array.from({ length: 9 }, (_, j) => edge(t, h, u - a + (2 * a * j) / 8, k))
      polygon = [...side(0.915), ...side(0.36).reverse()]
      door = edge(t, h, u, 0.36)
      window = edge(t, h, u, 0.915)
      width = Math.min(w, d) * Math.sin(Math.PI / ids.length)
    } else {
      const sign = i < ids.length / 2 ? 1 : -1
      const size = (w * 1.58) / Math.ceil(ids.length / 2)
      const x = offset - w * 0.79 + size * ((i % Math.ceil(ids.length / 2)) + 0.5)
      width = size * 0.96
      const a = d * 0.32 * sign,
        c = d * 0.83 * sign
      polygon = [
        [x - width / 2, a],
        [x + width / 2, a],
        [x + width / 2, c],
        [x - width / 2, c],
      ]
      door = [x, a]
      window = [x, c]
    }
    const center = mid(door, window)
    return {
      id,
      polygon,
      door,
      window,
      center,
      angle: Math.atan2(window[0] - door[0], window[1] - door[1]),
      width,
      depth: Math.hypot(window[0] - door[0], window[1] - door[1]),
    }
  })
}
export function levels(t: Tower) {
  return Array.from({ length: t.floorCount + 1 }, (_, i) => i - 1)
}
