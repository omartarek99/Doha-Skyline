import { sites, city, catalog, strings } from './load'
import { siteSchema, roomSchema } from './schemas'
import { levels, layout, highlights } from './expand'
import { slabOutline } from '../procedural/mesh'
import type { Point } from '../procedural/shape'
import { rail } from '../camera/rails'
import { Vector3 } from 'three'
import { strict as assert } from 'node:assert'
function contains(ring: Point[], [x, z]: Point) {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i],
      b = ring[j]
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit
  }
  return hit
}
function keys(o: unknown): string[] {
  return typeof o === 'string'
    ? ['']
    : Object.entries(o as object)
        .flatMap(([k, v]) => keys(v).map((a) => k + '.' + a))
        .sort()
}
export function check() {
  assert.deepEqual(keys(strings.ar), keys(strings.en))
  assert.equal(sites.length, 13)
  assert.equal(new Set(sites.map((b) => b.id)).size, 13)
  siteSchema.array().parse(sites)
  roomSchema.parse(catalog)
  let floors = 0,
    highlightsCount = 0,
    towers = 0
  const ids = new Set<string>()
  for (const b of sites) {
    assert.ok(city.districts[b.district].ar)
    assert.equal(b.facts.heightM, Math.max(...b.towers.map((t) => t.params.height)))
    for (const t of b.towers) {
      towers++
      const h = t.params.height
      assert.ok(Math.abs(t.floorCount * t.floorToFloor + t.groundHeight - h) / h < 0.15, b.id)
      const featured = highlights(b, t)
      assert.ok(
        featured.length >= 3 &&
          featured.length <= 6 &&
          featured.every((x) => x >= 0 && x < t.floorCount),
      )
      highlightsCount += featured.length
      for (const n of levels(t)) {
        const rooms = layout(b, t, n),
          poly = slabOutline(t, n)
        floors++
        for (const room of rooms) {
          const id = [b.id, t.id, n, room.id].join(':')
          assert.ok(!ids.has(id), id)
          ids.add(id)
          assert.ok(catalog[room.id]?.name.ar, id)
          assert.ok(
            room.polygon.every((point) => contains(poly, point)),
            id + ' outside plate',
          )
          assert.ok(
            room.width > 1.5 && room.depth > 1.5 && contains(poly, room.door),
            id + ' missing door',
          )
          for (const other of rooms) {
            if (room === other) continue
            assert.ok(
              !room.polygon.some((p) => contains(other.polygon, p)),
              id + ' overlaps ' + other.id,
            )
          }
        }
      }
    }
  }
  const eye = new Vector3(),
    target = new Vector3()
  let clearance = Infinity
  for (let k = 0; k <= 2000; k++) {
    rail(k / 2000, eye, target)
    assert.ok(eye.y > 0)
    for (const b of sites)
      for (const t of b.towers) {
        if (eye.y > t.params.height + 5) continue
        const d =
          Math.hypot(eye.x - b.mapPosition[0] - t.offset[0], eye.z - b.mapPosition[2] - t.offset[2]) -
          Math.hypot(t.params.w, t.params.d)
        assert.ok(d > 3, 'Rail collision ' + b.id + ' at ' + k)
        clearance = Math.min(clearance, d)
      }
  }
  return {
    sites: sites.length,
    towers,
    floors,
    rooms: ids.size,
    highlights: highlightsCount,
    minRailClearance: Math.round(clearance),
  }
}
