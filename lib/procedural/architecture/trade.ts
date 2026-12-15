import { Assembly, finish as f, type V, type Finish, tau, between, mix } from './assembly'

export function trade(g: Assembly) {
  // Bowed glazing on the west face returns into a pair of stepped prisms.
  const segments = g.count(6, 15, 28)
  const arc = (u: number, y: number, scale = 1): V => {
    const angle = mix(-0.56, 0.56, u) * Math.PI
    return [-5 - 15.15 * scale * Math.cos(angle), y, 15.8 * scale * Math.sin(angle)]
  }
  g.patch(segments, 1, (u, v) => arc(u, 191 * v), f.sapphire, 50)
  g.box([3, 95.5, 1.36], [22.7, 191, 27.2], f.sapphire)
  g.box([-7.7, 95.62, 15.04], [3.47, 191.24, 3.1], f.louvre)
  g.box([12, 95.5, -11], [7, 191, 7.5], f.smoked)
  if (g.lod) {
    for (let i = 0; i < 46; i++) {
      const y = 3.6 + i * 4.14
      g.patch(segments, 1, (u, v) => arc(u, y + 0.49 * v, 1.014), f.black, 50)
      g.box([3, y + 0.24, 1.36], [23.13, 0.51, 27.65], f.black)
      if (i % 11 === 0) g.box([3, y + 0.6, 1.36], [23.18, 0.18, 27.67], f.steel)
    }
    for (const x of [-9.5, -5.9, 13.95]) {
      g.box([x, 96, 16.09], [0.56, 192, 0.57], f.steel)
    }
  }
  // Slanted prow of the lower block, asymmetric in plan as well as elevation.
  const base: V[] = [
    [-7, 0, 15],
    [-2.55, 0, 20],
    [9, 0, 22],
    [22, 0, 14],
    [22, 0, -8],
    [9, 0, -13],
  ]
  const top: V[] = [
    [-6, 137, 15],
    [-2.5, 161, 21],
    [11, 159, 25],
    [22, 155, 14],
    [22, 155, -9],
    [9, 160, -13],
  ]
  for (let i = 0; i < 5; i++) {
    const a = base[i],
      b = base[i + 1],
      c = top[i + 1],
      d = top[i]
    g.quad(a, b, c, d, i === 1 ? f.smoked : f.sapphire)
    g.tri(d, c, [10, 154, 4], f.black)
    if (g.lod) {
      g.beam(a, d, 0.43, f.black)
      g.beam(c, d, 0.43, f.steel)
      for (let j = 1; j < 37; j++) {
        const h = j * 4.14
        if (h >= Math.min(c[1], d[1])) continue
        g.beam(between(a, d, h / d[1]), between(b, c, h / c[1]), 0.34, f.black)
      }
    }
  }
  if (g.lod) {
    for (const i of [1, 2, 3]) {
      g.beam(top[i], [5, 164, 14], 0.33, f.steel)
      g.beam(top[i], [5, 163, 21], 0.27, f.steel)
    }
    g.box([9, 121, 22], [1, 68, 2], f.louvre)
  }
  // The swept head of the rear sail and its continuous bronze cornice.
  g.box([-2.8, 190, 0], [36, 2.5, 33.4], f.black)
  g.box([-2.8, 191.25, 0], [36.66, 0.48, 33.86], f.amber)
  const spine = (u: number, z: number): V => [-20.55 + 13.63 * u ** 1.66, 191 + 33 * u, z]
  for (const s of [-1, 1]) {
    g.patch(1, 9, (u, v) => between(spine(v, s * 9.8), [12, 191 + 31 * v, s * 9.8], u), f.sapphire, 22)
    g.beam(spine(1, s * 9.8), [12, 222, s * 9.8], 0.43, f.steel)
    if (g.lod) {
      for (let j = 1; j < 8; j++)
        g.beam(spine(j / 8, s * 9.8), [12, 191 + (31 * j) / 8, s * 9.8], 0.25, f.black)
    }
  }
  g.patch(1, 10, (u, v) => spine(v, 19.6 * (u - 0.5)), f.smoked, 19.6)
  g.box([4, 205, -0.25], [16.3, 30.5, 19.72], f.louvre)
  g.quad(spine(1, -9.8), spine(1, 9.8), [12, 222, 9.8], [12, 222, -9.8], f.black)
  const n = g.count(16, 44, 72),
    x = 9,
    z = 13
  const ring = (y: number, top: number, r: number, r2: number, m: Finish) =>
    g.drum(y, top, r, r2, m, n, x, z)
  ring(191, 195, 11, 11, f.sapphire)
  ring(194.74, 197.95, 11, 21.45, f.smoked)
  ring(197.95, 198.51, 21.45, 21.57, f.steel)
  ring(198.51, 199.8, 21.57, 19.6, f.black)
  ring(199.8, 204.16, 18.7, 18.7, f.black)
  ring(200.38, 203.25, 18.77, 18.77, f.led)
  ring(204.16, 205.6, 19.6, 21.55, f.black)
  ring(205.6, 206.13, 21.55, 21.5, f.steel)
  ring(206.13, 208.5, 21.5, 13, f.smoked)
  ring(208.5, 209, 13, 12.8, f.steel)
  g.disc(209, 12.8, f.black, n, x, z)
  if (g.lod) {
    for (let j = 0; j < 40; j++) {
      const a = (j * tau) / 40
      const p = (r: number, h: number): V => [x + r * Math.sin(a), h, z + r * Math.cos(a)]
      g.beam(p(18.88, 199.8), p(18.88, 204.16), 0.17, f.black)
      const port = (u: number, r: number): V => [
        x + 19 * Math.sin(a) + r * Math.cos(a) * Math.cos(u * tau),
        201.82 + r * Math.sin(u * tau),
        z + 19 * Math.cos(a) - r * Math.sin(a) * Math.cos(u * tau),
      ]
      g.patch(10, 1, (u, v) => port(u, 0.85 + v * 0.19), f.gold, 5.4)
      for (let k = 0; k < 10; k++)
        g.tri(p(18.91, 201.82), port(k / 10, 0.86), port((k + 1) / 10, 0.86), f.black)
    }
    for (const y of [199.84, 203.96]) ring(y, y + 0.13, 19.6, 19.58, f.amber)
  }
  // Folded finial with a pair of gilded, offset faces.
  for (const s of [-1, 1]) {
    const a: V = [-5.26, 224, 11.47 * s],
      b: V = [4, 228.4, 11.47 * s],
      c: V = [0.37, 214, 12 * s],
      d: V = [0.6, 241, 8.2 * s]
    g.tri(a, b, c, f.amber)
    g.tri([0.86, 228, 9 * s], d, [2.6, 234.77, 8 * s], f.black)
    g.tri(d, [0.86, 228, 9 * s], [-1.8, 235, 8 * s], f.gold)
    g.beam(a, b, 0.32, f.amber)
    g.beam(c, b, 0.29, f.amber)
    g.beam(a, c, 0.23, f.amber)
    g.beam([0.86, 228, 9 * s], d, 0.17, f.pearl)
  }
  // Ellipsoidal lobby, offset from the main entrance.
  g.patch(
    n,
    g.count(5, 12, 20),
    (u, v) => {
      const r = 12.85 * Math.cos(v * Math.PI * 0.5)
      return [
        26.55 + r * Math.sin(u * tau),
        4 + 14 * Math.sin(v * Math.PI * 0.5),
        13 + r * Math.cos(u * tau),
      ]
    },
    f.etched,
    81,
  )
  g.drum(0, 4, 12.3, 12.86, f.black, n, 26.55, 13)
  g.box([6, 5.1, 22], [20, 0.57, 11], f.steel)
}
