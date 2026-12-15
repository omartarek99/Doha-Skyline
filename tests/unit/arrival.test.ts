import { it, expect } from 'vitest'
import { Vector3 } from 'three'
import { sites } from '@/lib/data/load'
import { arrivalTrack } from '@/lib/camera/arrival'
import { doorOpen, entryGate } from '@/lib/tour'
import { roads } from '@/lib/procedural/roads'
it('opens the two street entries before crossing the threshold and settles inside each hall', () => {
  expect(sites.filter((s) => entryGate(s.towers[0])).map((s) => s.id)).toEqual([
    'doha-tower',
    'katara-towers',
  ])
  for (const site of sites)
    for (const [k, tower] of site.towers.entries()) {
      if (!entryGate(tower)) continue
      const route = arrivalTrack(site, k)!
      const pose = {
        eye: new Vector3(route.x, 42, route.z + 500),
        aim: new Vector3(route.x, 118, route.z),
        fov: 34,
        x: 0,
        y: 0,
      }
      for (let i = 0; i <= 900; i++) {
        const f = i / 900
        route.apply(pose, 1, f, false)
        expect(pose.eye.y).toBeGreaterThan(1.92)
        expect(pose.eye.distanceTo(pose.aim)).toBeGreaterThan(1)
        if (pose.eye.z < route.z + 1) expect(doorOpen(f)).toBe(1)
      }
      expect(pose.eye.x).toBeCloseTo(route.x)
      expect(pose.eye.z).toBeCloseTo(route.z - 6.8)
    }
})
it('keeps all four traffic lanes clear of landmark forecourts', () => {
  for (const b of sites) {
    const t = b.towers[0]
    const width =
      t.model === 'katara'
        ? 129
        : t.model === 'palm'
          ? 67
          : Math.max(37, t.params.w + 5 + Math.abs(t.offset[0]))
    const depth = t.model === 'katara' ? 45 : 35
    for (const r of roads()) {
      let min = Infinity
      for (const p of r.points) {
        const dx = Math.max(0, Math.abs(p.x - b.mapPosition[0]) - width)
        const dz = Math.max(0, Math.abs(p.z - b.mapPosition[2]) - depth)
        min = Math.min(min, Math.hypot(dx, dz))
      }
      expect(min, b.id).toBeGreaterThan(10)
    }
  }
})
