import { expect, it } from 'vitest'
import { sites } from '@/lib/data/load'
import { architecture } from '@/lib/procedural/architecture'
import { finish } from '@/lib/procedural/architecture/assembly'
import { blade, dohaRadius, torchRadius } from '@/lib/procedural/architecture/sections'
import { geometry } from '@/lib/streaming/manager'
import { distantShell, shell } from '@/lib/procedural/mesh'

const towers = sites.flatMap((b) => b.towers).filter((t) => t.model)
it('builds each landmark with valid, single-material triangles at all three detail levels', () => {
  expect(new Set(towers.map((t) => t.model)).size).toBe(7)
  expect(towers).toHaveLength(9)
  const ids = new Set<number>(Object.values(finish))
  for (const t of towers) {
    const meshes = [distantShell(t), shell(t, 24, 40), shell(t, 72, 96)]
    for (const [i, data] of meshes.entries()) {
      const fx = data.finish!
      const count = data.position.length / 3
      expect(fx.length).toBe(count)
      expect(fx.every((value) => ids.has(value))).toBe(true)
      expect(data.index.every((k) => k < count)).toBe(true)
      expect(data.position.every(Number.isFinite)).toBe(true)
      expect(data.uv.every(Number.isFinite)).toBe(true)
      expect(data.uv.length).toBe(2 * count)
      expect(data.index.length % 3).toBe(0)
      expect(data.index.every((k, j, a) => j % 3 === 0 || fx[a[j - 1]] === fx[k])).toBe(true)
      expect(data.index.length / 3).toBeLessThan([2000, 20000, 40000][i])
      const geo = geometry(data)
      geo.computeBoundingBox()
      expect(geo.boundingBox!.max.y).toBeCloseTo(t.params.height, 0)
      expect(geo.getAttribute('finish').count).toBe(count)
      expect(geo.getAttribute('normal').array.every(Number.isFinite)).toBe(true)
      geo.dispose()
    }
    expect(architecture(t, 2).position.length).toBe(meshes[2].position.length)
  }
})
it('retains the open portal, the Torch waist and the domed Doha crown', () => {
  expect(blade(0).inner).toBeGreaterThan(20)
  expect(blade(28).inner).toBe(0)
  expect(blade(120).inner).toBeGreaterThan(52)
  expect(blade(190).inner).toBeLessThan(blade(150).inner)
  expect(torchRadius(0)).toBeGreaterThan(torchRadius(155) * 1.9)
  expect(torchRadius(228)).toBeGreaterThan(torchRadius(155))
  expect(dohaRadius(209)).toBeLessThan(dohaRadius(180) / 3)
})
