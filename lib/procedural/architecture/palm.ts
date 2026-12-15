import type { Tower } from '../../data/schemas'
import { Assembly, finish as f, type V, type Finish, spin, tau, between } from './assembly'

export function palm(g: Assembly, t: Tower) {
  // The podium meets its twin at the centreline.
  const s = t.params.sign
  g.box([-s * 2, 4.4, 0], [66, 8.8, 56], f.smoked)
  g.box([-s * 2, 8.85, 0], [66, 0.65, 56.6], f.steel)
  if (g.lod) {
    for (const z of [-28.46, 28.46]) {
      for (let i = -5; i <= 5; i++) g.box([6 * i, 4.4, z], [0.68, 8.78, 1], f.louvre)
      g.box([0, 5.3, z], [22, 0.32, 5.9], f.pearl)
    }
  }
  const apothem = 25 * Math.cos(Math.PI / 6)
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6
    const face = (x: number, y: number, z = 0) => spin([x, y, apothem + z], a)
    const panel = (x: number, y: number, z: number, w: number, h: number, d: number, m: Finish) =>
      g.box(face(x, y, z), [w, h, d], m, a)
    // Recessed reveals are continuous along all six sides.
    g.quad(face(-12.5, 9), face(12.5, 9), face(12.5, 229), face(-12.5, 229), f.marine)
    g.tri(face(-12.5, 229), face(12.5, 229), [0, 229, 0], f.steel)
    for (const [lo, hi] of [
      [9, 80],
      [81.5, 174],
      [175.4, 230],
    ]) {
      panel(0, (lo + hi) / 2, 1.58, 23.4, hi - lo, 3.38, f.marine)
      if (!g.lod) continue
      for (const side of [-1, 1]) {
        panel(11.67 * side, (lo + hi) / 2, 3.27, 0.24, hi - lo, 0.44, f.steel)
        panel(11.99 * side, (lo + hi) / 2, 1.54, 0.49, hi - lo, 3.36, f.black)
      }
      panel(0, hi - 0.17, 3.27, 23.36, 0.28, 0.48, f.steel)
      if (hi < 225) panel(0, hi + 0.65, 1.86, 23.4, 1.28, 0.45, f.black)
    }
    for (const [bottom, top] of [
      [81.5, 125],
      [210, 230],
    ]) {
      panel(0, (bottom + top) / 2, 3.28, 1.72, top - bottom, 0.27, f.black)
      if (g.lod) panel(0, (bottom + top) / 2, 3.44, 1.14, top - bottom - 0.33, 0.1, f.gold)
    }
    // Each corner has a ribbed stem. Split triangular glass fins spring
    // away from it at successive heights, with a freestanding crown leaf.
    const angle = a + tau / 12
    const stem = (x: number, y: number, r: number): V => spin([x, y, r], angle)
    g.quad(stem(-3, 9, 24.4), stem(3, 9, 24.4), stem(3, 229, 24.4), stem(-3, 229, 24.4), f.louvre)
    if (g.lod)
      for (let i = -3; i <= 3; i++) {
        g.beam(stem(i * 0.94, 9, 24.64), stem(i * 0.94, 230, 24.64), 0.22, i % 2 ? f.steel : f.black)
      }
    for (const [bottom, tip, reach] of [
      [67, 156, 29.14],
      [145, 201, 28.66],
      [192, 245, 28.87],
    ]) {
      const crown = tip === 245
      const foot = stem(0, bottom, 24.4),
        peak = stem(0, tip, reach)
      for (const side of [-1, 1]) {
        const x = side * (crown ? 10 : 7.92)
        const root = stem(x, bottom + (tip - bottom) * 0.39, 21.4)
        const end = stem(x, tip - (crown ? 15 : 12.5), 22.2)
        g.quad(foot, root, end, peak, crown ? f.etched : f.marine, 0, 10)
        g.tri(end, peak, stem(0, tip - (crown ? 19 : 16), 21.15), f.steel)
        if (!g.lod) continue
        g.beam(peak, end, 0.25, f.steel)
        g.beam(end, root, 0.24, f.black)
        g.beam(root, foot, 0.26, f.black)
        for (let i = 1; i <= 4; i++) {
          const k = i / 5
          g.beam(between(foot, root, k), between(peak, end, k), 0.095, f.steel)
        }
      }
      if (g.lod) {
        g.beam(foot, peak, 0.3, crown ? f.steel : f.black)
        if (crown) g.beam(stem(0, 229, 24.16), peak, 0.215, f.ice)
      }
    }
  }
}
