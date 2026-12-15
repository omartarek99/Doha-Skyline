import type { Tower } from '../../data/schemas'
import { Assembly, finish as f, type Finish, type V, mix, tau } from './assembly'
import { blade } from './sections'

export function katara(g: Assembly, t: Tower) {
  const side = t.params.sign
  const X = (r: number) => side * r - t.offset[0]
  const front = (u: number, y: number, s: number, dz = 0): V => {
    const { inner, outer, depth } = blade(y)
    const x = mix(inner, outer, u)
    return [X(x), y, s * (depth + dz + 1.35 * Math.sin(Math.PI * u))]
  }
  // Parameterise the two returns independently so that the soffit of the
  // entrance and the base of the open U both have horizontal tangents.
  const levels = g.count(16, 48, 84)
  const at = (k: number) =>
    k < 0.12
      ? 22 * Math.sin((k / 0.12) * Math.PI * 0.5)
      : k < 0.2
        ? 22 + (13 * (k - 0.12)) / 0.08
        : 35 + 155 * ((k - 0.2) / 0.8) ** 1.48
  for (const s of [-1, 1]) {
    g.patch(g.count(2, 6, 10), levels, (u, v) => front(u, at(v), s), f.suites, 45)
  }
  for (const edge of [0, 1]) {
    g.patch(
      g.count(2, 5, 8),
      levels,
      (u, v) => {
        const y = at(v),
          [x, , z] = front(edge, y, 1)
        const bow = Math.sin(u * Math.PI) * (edge ? 2.35 : -Math.min(1.16, blade(y).inner * 0.035))
        return [x + side * bow, y, (2 * u - 1) * z]
      },
      edge ? f.suites : f.smoked,
      48,
    )
  }
  for (const s of [1, -1]) {
    // A convex gold-edged dark ribbon projects in front of each inner return.
    const ribbon = (u: number, v: number): V => {
      const y = 35 + 155 * v ** 1.58
      const p = front(0, y, s)
      const width = 7.8 - 1.9 * v
      return [p[0] + side * u * width, y, p[2] + s * (1.65 + 0.77 * Math.sin(Math.PI * u))]
    }
    const steps = g.count(14, 37, 70)
    g.patch(g.lod ? 4 : 1, steps, ribbon, f.black, 7)
    for (const u of [0, 1]) {
      for (let j = 0; j < steps; j++) {
        const p = ribbon(u, j / steps),
          q = ribbon(u, (j + 1) / steps)
        if (g.lod) g.beam(p, q, u ? 1.21 : 0.84, f.gold)
        const raised = (v: V): V => [v[0], v[1], v[2] + s * (u ? 1.07 : 0.79)]
        if (g.lod) g.beam(raised(p), raised(q), u ? 0.52 : 0.38, f.pearl)
        else
          g.quad(
            p,
            q,
            [q[0] + side * 0.97, q[1], q[2] + s * 0.16],
            [p[0] + side * 0.97, p[1], p[2] + s * 0.16],
            f.pearl,
          )
      }
    }
    // The two sweeping podium bands meet above the arched entrance.
    const foot = (u: number, v: number): V => {
      const r = 46 * v
      const y = 35 - 17 * v * v - 15 * v ** 4
      return [
        X(r + u * 8 * (1 - v)),
        y + u * 7 * Math.sin(v * Math.PI),
        s * (blade(y).depth + 1.57 + 0.74 * u),
      ]
    }
    g.patch(1, g.count(6, 20, 36), foot, f.black, 8)
    const path = (v: number): V => [
      X(27 * Math.cos(v * Math.PI * 0.5)),
      22 * Math.sin(v * Math.PI * 0.5),
      s * (blade(22 * Math.sin(v * Math.PI * 0.5)).depth + 1.24),
    ]
    const count = g.count(6, 22, 38)
    for (let j = 0; j < count; j++) {
      const v = j / count,
        w = (j + 1) / count
      g.beam(foot(0, v), foot(0, w), 0.38, f.pearl)
      if (g.lod) {
        g.beam(foot(1, v), foot(1, w), 0.32, f.amber)
        g.beam(path(v), path(w), 0.43, f.pearl)
      }
    }
    // The balcony strips taper away towards the crossing, leaving the dark
    // inset hotel face visible behind the main blades.
    const start = (y: number) => 0.19 + 0.42 * Math.exp(-Math.max(0, y - 24) / 18)
    const balcony = (u: number, y: number, dz: number) => front(mix(start(y), 1.015, u), y, s, dz)
    if (g.lod)
      for (let j = 0; j < 34; j++) {
        const y = 21.8 + 4.82 * j
        const n = g.count(1, 3, 6)
        g.patch(n, 1, (u, v) => balcony(u, y + v * 0.58, 2.29), f.pearl, 34)
        g.patch(n, 1, (u, v) => balcony(u, y, v * 2.32 - 0.025), f.ivory, 34)
        g.patch(n, 1, (u, v) => balcony(u, y + 0.58, v * 2.32 - 0.025), f.black, 34)
        g.patch(n, 1, (u, v) => balcony(u, y + 0.59 + v * 1.05, 2.11), f.balcony, 34)
        for (const u of [0, 1]) {
          g.quad(
            balcony(u, y, 0),
            balcony(u, y, 2.3),
            balcony(u, y + 0.58, 2.3),
            balcony(u, y + 0.58, 0),
            f.ivory,
          )
        }
        if (g.lod === 2) {
          for (let i = 0; i < 6; i++)
            g.beam(balcony(i / 6, y + 1.66, 2.11), balcony((i + 1) / 6, y + 1.66, 2.11), 0.076, f.gold)
          for (const u of [0, 0.13, 0.55, 0.87, 1]) {
            g.beam(
              balcony(u, y + 0.58, 1.11),
              balcony(u, y + 4.82, 1.11),
              u === 0 ? 0.49 : 0.25,
              f.ivory,
            )
          }
        }
      }
    if (g.lod) {
      for (let i = 0; i < 38; i++) {
        const y = 4.39 + i * 4.82
        const a = front(0, y, s),
          b = front(0, y + 0.48, s)
        const c = front(y < 19 ? 1 : start(y), y, s),
          d = front(y < 19 ? 1 : start(y + 0.48), y + 0.48, s)
        g.quad(
          [a[0], y, a[2] + s * 1.4],
          [c[0], y, c[2] + s * 1.4],
          [d[0], y + 0.48, d[2] + s * 1.4],
          [b[0], y + 0.48, b[2] + s * 1.4],
          f.black,
        )
      }
      for (let j = 0; j < 33; j++) {
        const y = 21.8 + 4.82 * j
        g.beam(balcony(0, y, 2.34), balcony(0, y + 4.82, 2.34), 0.35, f.steel)
      }
      for (let j = 0; j < 3; j++) {
        const y = 6 + j * 5.7
        g.box([X(90), y, s * 30], [74, 0.5, 7], j === 2 ? f.pearl : f.gold)
      }
      for (let j = 0; j < 13; j++) g.box([X(57 + j * 5.54), 3.4, s * 32.37], [0.5, 6.8, 0.56], f.ivory)
      for (let j = 0; j < 8; j++) g.box([X(58 + j * 8.88), 6.02, s * 33.46], [0.45, 0.48, 0.41], f.ice)
    }
  }
  // Recessed terraced base and the two different rooftop salons.
  g.box([X(93), 6.67, 0], [69, 13.34, 62], f.smoked)
  g.box([X(89), 15.06, 0], [68, 4, 60], f.suites)
  g.box([X(89), 17.15, 0], [69, 0.53, 61], f.steel)
  const { inner, outer } = blade(190)
  const hub = X((inner + outer) / 2)
  if (side === 1) {
    const n = g.count(12, 44, 72)
    const drum = (a: number, b: number, r: number, r2: number, m: Finish) =>
      g.drum(a, b, r, r2, m, n, hub, 0, 1.16)
    drum(184, 186, 19.5, 25, f.ivory)
    drum(186, 187, 25, 25, f.pearl)
    drum(187, 193, 24.36, 24.36, f.suites)
    drum(193, 193.7, 25, 25, f.pearl)
    g.disc(193.7, 25, f.steel, n, hub, 0, 1.16)
    if (g.lod)
      for (let j = 0; j < 40; j++) {
        const a = (j / 40) * tau
        g.beam(
          [hub + 24.42 * Math.sin(a), 187, 28.33 * Math.cos(a)],
          [hub + 24.42 * Math.sin(a), 193, 28.33 * Math.cos(a)],
          0.22,
          f.gold,
        )
      }
  } else {
    g.box([hub, 186.5, 0], [43, 8.24, 46], f.smoked)
    g.box([hub, 190.88, 0], [46, 0.8, 48], f.pearl)
    g.box([hub, 194.07, 0], [42, 5.8, 45.4], f.suites)
    g.box([hub, 197.25, 0], [43, 0.63, 46.2], f.gold)
    if (g.lod)
      for (const s of [-1, 1]) {
        for (let j = -4; j <= 4; j++)
          g.box([hub + 4.63 * j, 194.04, 22.8 * s], [0.26, 5.56, 0.6], f.ivory)
        g.box([hub - 19, 198, 22 * s], [0.71, 1, 0.74], f.red)
      }
  }
  // Paired blade points rise independently of the suite roofs. A catenary
  // saddle joins them across the depth, visible from an oblique orbit.
  const horn = (u: number, v: number, s: number): V => [
    X(inner - 21 * v - 4.75 * v * v + u * (6.4 - 5.28 * v)),
    190 + 21 * v,
    s * (22.85 - 3.63 * v),
  ]
  for (const s of [-1, 1]) {
    const n = g.count(5, 12, 25)
    g.patch(1, n, (u, v) => horn(u, v, s), f.black, 5)
    for (let i = 0; i < n; i++)
      for (const u of [0, 1]) {
        g.beam(horn(u, i / n, s), horn(u, (i + 1) / n, s), u ? 0.29 : 0.39, f.pearl)
      }
    if (g.lod) g.beam(horn(0, 1, s), horn(1, 1, s), 0.52, f.pearl)
  }
  g.patch(
    g.count(6, 24, 42),
    4,
    (u, v) => {
      const w = u * 2 - 1
      const p = horn(1, (0.26 + 0.74 * w ** 4) * v, 1)
      return [p[0], p[1], p[2] * w]
    },
    f.gold,
    36,
  )
}
