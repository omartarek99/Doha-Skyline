import { expect, it } from 'vitest'
import { check } from '@/lib/data/check'
import { building, parse, href } from '@/lib/url/sync'
import { city, sites } from '@/lib/data/load'
import { levels, roomIds, highlights } from '@/lib/data/expand'
import { distantShell } from '@/lib/procedural/mesh'
import { silhouette } from '@/lib/procedural/shape'
import { index, search } from '@/lib/data/search'
import { transition, smooth } from '@/lib/transitions/graph'
import { Lru } from '@/lib/streaming/manager'
import { createHash } from 'node:crypto'
it('validates every room, floor, rail and locale', () => {
  expect(check().sites).toBe(13)
})
it('round trips each tower and level in both languages', () => {
  for (const b of sites)
    for (const [k, t] of b.towers.entries())
      for (const n of levels(t)) {
        const v = building(b.id, k, n, roomIds(b, t, n)[0])
        for (const l of ['en', 'ar'] as const) {
          const link = new URL(href(v, l), 'https://example.org')
          expect(parse(link.pathname, link.search)).toMatchObject({ lang: l, view: v })
        }
      }
})
it('holds the silhouette of every tower and builds deterministic meshes', () => {
  const samples = sites.flatMap((b) =>
    b.towers.map((t) => {
      const a = distantShell(t),
        b = distantShell(t)
      expect(a.position).toEqual(b.position)
      expect(a.index.length / 3).toBeLessThan(2000)
      return createHash('sha256').update(silhouette(t)).digest('hex').slice(0, 16)
    }),
  )
  expect(samples).toMatchSnapshot()
})
it('ranks bilingual destinations, partial names and typos', () => {
  expect(index('en').every((r) => r.view.floor == null)).toBe(true)
  const list = index('en', true)
  expect(search(list, 'revolving restaurant')[0].view).toEqual(building('torch', 0, 47, 'revolving'))
  expect(search(list, 'Waldorf suite')[0].view.id).toBe('waldorf')
  expect(search(list, 'تورنا')[0].view.id).toBe('tornado')
  expect(search(list, 'tornadp')[0].view.id).toBe('tornado')
})
it('resolves forward and reverse transitions, reduced motion and smooth easing', () => {
  for (const b of sites) {
    const v = building(b.id)
    for (const n of highlights(b, b.towers[0])) {
      const dest = building(b.id, 0, n)
      expect(transition(v, dest, false)).toEqual(transition(dest, v, false))
      expect(transition(dest, v, true)).toBe('reduced.crossfade')
    }
  }
  expect(city.beats).toHaveLength(7)
  for (let n = 0; n < 100; n++) expect(smooth(n / 100)).toBeLessThan(smooth((n + 1) / 100))
})
it('evicts the least recently used floor and disposes each item once', () => {
  const out: number[] = [],
    cache = new Lru<number>(2, (y) => out.push(y))
  cache.get('a', () => 1)
  cache.get('b', () => 2)
  cache.get('a', () => 4)
  cache.get('c', () => 3)
  expect(out).toEqual([2])
  cache.clear()
  expect(out).toEqual([2, 1, 3])
})
