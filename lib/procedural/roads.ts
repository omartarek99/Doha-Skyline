import { city } from '../data/load'
import { shore } from './mesh'
import { random } from './shape'

export const waterfrontOffset = 24
export const medianHalfWidth = 1.15
export const laneWidth = 3.65
export const inland = [-338, -546, -858]
export type RoadPoint = { x: number; z: number; tx: number; tz: number }
export type Route = { points: RoadPoint[]; length: number; step: number; boulevard: boolean }
type XY = [number, number]

// The road mesh, lane markings, lamps and traffic all use the same centreline.
// Resampling by arc length keeps a constant speed around the bay.
export function route(boulevard: boolean, z = 0): Route {
  const samples: XY[] = [],
    dist: number[] = []
  const coast = (x: number) => shore(city.coast, x)
  let length = 0
  for (let x = -1690; x <= 1770; x += 4) {
    const slope = (coast(x + 1) - coast(x - 1)) * 0.5
    const span = waterfrontOffset / Math.hypot(slope, 1)
    const point: XY = boulevard ? [x + slope * span, coast(x) - span] : [x, z]
    const last = samples.at(-1)
    if (last) length += Math.hypot(point[0] - last[0], point[1] - last[1])
    samples.push(point)
    dist.push(length)
  }
  const count = Math.ceil(length / (boulevard ? 5 : 55)),
    step = length / count
  const points: RoadPoint[] = []
  let k = 1
  for (let i = 0; i <= count; i++) {
    const p = i * step
    while (k < samples.length - 1 && dist[k] < p) k++
    const [ax, az] = samples[k - 1],
      [bx, bz] = samples[k]
    const t = (p - dist[k - 1]) / (dist[k] - dist[k - 1])
    points.push({ x: ax + (bx - ax) * t, z: az + (bz - az) * t, tx: 1, tz: 0 })
  }
  for (const [i, p] of points.entries()) {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(count, i + 1)]
    const len = Math.hypot(b.x - a.x, b.z - a.z)
    p.tx = (b.x - a.x) / len
    p.tz = (b.z - a.z) / len
  }
  return { points, step, length, boulevard }
}

export function roadPosition(r: Route, distance: number, offset: number, out: RoadPoint) {
  const d = (((distance % r.length) + r.length) % r.length) / r.step
  const i = Math.min(r.points.length - 2, Math.floor(d)),
    a = r.points[i],
    b = r.points[i + 1]
  const k = d - i
  out.tx = a.tx + (b.tx - a.tx) * k
  out.tz = a.tz + (b.tz - a.tz) * k
  out.x = a.x + (b.x - a.x) * k - out.tz * offset
  out.z = a.z + (b.z - a.z) * k + out.tx * offset
  return out
}
export function roads() {
  return [route(true), ...inland.map((z) => route(false, z))]
}
export type Car = {
  start: number
  speed: number
  offset: number
  size: number
  paint: number
  road: Route
}
export function fleet(network: Route[], density: number) {
  const rnd = random(136)
  const cars: Car[] = []
  for (const [k, road] of network.entries()) {
    for (const dir of [-1, 1])
      for (const lane of [0, 1]) {
        const offset = dir * (medianHalfWidth + (lane + 0.5) * laneWidth)
        const count = Math.floor((road.boulevard ? 94 : 37) * density)
        const pitch = road.length / count,
          phase = rnd()
        // One flow speed per lane preserves the gaps in each convoy.
        const speed = (16.7 - lane * 4.4 + rnd() * 1.57 + k) * dir
        for (let i = 0; i < count; i++) {
          const paint = rnd(),
            size = rnd() < 0.26 ? 1.14 : 0.91 + rnd() * 0.13
          const start = (i + phase + rnd() * 0.66) * pitch
          cars.push({ start, speed, offset, road, paint, size })
        }
      }
  }
  return cars
}
