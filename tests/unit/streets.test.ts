import { it, expect } from 'vitest'
import { fleet, roadPosition, roads } from '@/lib/procedural/roads'
import { gulf, windTexture } from '@/lib/procedural/gulf'

it('uses arc length on the waterfront and preserves direction and lane spacing through wraparound', () => {
  const network = roads()
  const [bay] = network
  expect(network.length).toBe(4)
  const at = (d: number, offset: number) => roadPosition(bay, d, offset, { x: 0, z: 0, tx: 0, tz: 0 })
  for (let d = 0; d < bay.length - 12; d += 12) {
    const a = at(d, 0),
      b = at(d + 10, 0),
      c = at(d, 3)
    expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeCloseTo(10, 1)
    expect(Math.hypot(a.x - c.x, a.z - c.z)).toBeCloseTo(3, 1)
  }
  expect(at(-12, 3)).toEqual(at(bay.length - 12, 3))
  for (const density of [0.32, 0.65, 1]) {
    const cars = fleet(network, density)
    for (const road of network) {
      const here = cars.filter((car) => car.road === road)
      const lanes = new Set(here.map((car) => car.offset))
      expect(lanes.size).toBe(4)
      for (const offset of lanes) {
        const lane = here.filter((car) => car.offset === offset)
        expect(new Set(lane.map((car) => car.speed)).size).toBe(1)
        expect(Math.sign(lane[0].speed)).toBe(Math.sign(offset))
        const gaps = lane.map(
          (car, k) => (lane[(k + 1) % lane.length].start - car.start + road.length) % road.length,
        )
        expect(Math.min(...gaps)).toBeGreaterThan(6)
      }
    }
  }
})
it('uses filtered wave textures and reduces the offshore mesh for smaller devices', () => {
  const low = gulf('low'),
    high = gulf('high'),
    wind = windTexture()
  expect(low.index!.count).toBeLessThan(high.index!.count)
  expect(high.attributes.position.array.every(Number.isFinite)).toBe(true)
  expect(wind.generateMipmaps).toBe(true)
  expect((wind.image.data as Uint8Array).some((x) => x > 128 && x < 255)).toBe(true)
  low.dispose()
  high.dispose()
  wind.dispose()
})
