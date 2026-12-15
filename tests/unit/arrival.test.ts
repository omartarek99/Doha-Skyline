import { it, expect } from 'vitest'
import { sites } from '@/lib/data/load'
import { roads } from '@/lib/procedural/roads'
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
