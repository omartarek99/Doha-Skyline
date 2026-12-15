import { Assembly, finish as f, mix, tau, type V, type Finish } from './assembly'
import { dohaRadius, torchRadius } from './sections'

export function aspire(g: Assembly) {
  const n = g.count(12, 32, 56)
  const outer = (u: number, y: number): V => {
    const r = torchRadius(y),
      a = tau * u
    return [Math.sin(a) * r, y, Math.cos(a) * r]
  }
  // The glazed hotel occupies the foot. Above it the exposed concrete shaft
  // carries separate suspended pods, surrounded by a perforated veil.
  g.drum(0, 6, 32, 31, f.smoked, n)
  g.patch(
    n,
    g.count(4, 14, 24),
    (u, v) => {
      const y = mix(5, 69, v),
        a = tau * u,
        r = torchRadius(y) - 0.78
      return [Math.sin(a) * r, y, Math.cos(a) * r]
    },
    f.smoked,
    162,
  )
  g.drum(69, 70, torchRadius(69) - 0.7, 7.1, f.black, n)
  g.drum(68, 235, 7.4, 6.15, f.core, n)
  if (g.lod) {
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      g.beam(
        [7.39 * Math.sin(a), 68, 7.39 * Math.cos(a)],
        [6.2 * Math.sin(a), 232, 6.2 * Math.cos(a)],
        0.105,
        f.gold,
      )
    }
    g.patch(n, 26, (u, v) => outer(u, v * 232), f.mesh, 96)
  }
  function pod(bottom: number, top: number, light: Finish) {
    const r = Math.min(torchRadius(bottom), torchRadius(top)) - 0.95
    g.drum(bottom - 3, bottom, 7, r, f.black, n)
    g.drum(bottom, top, r, r, f.blue, n)
    g.drum(top, top + 0.8, r, 6.25, f.steel, n)
    if (g.lod) {
      g.drum(bottom + 0.4, bottom + 1.6, r + 0.22, r + 0.22, f.gold, n)
      g.drum(top - 2.3, top - 0.14, r + 0.22, r + 0.22, f.louvre, n)
      for (let y = bottom + 3.8; y < top - 0.5; y += 4.18) {
        g.drum(y - 0.27, y + 0.24, r + 0.26, r + 0.26, f.black, n)
        g.drum(y + 0.22, y + 0.55, r + 0.31, r + 0.31, light, n)
      }
      for (let i = 0; i < 32; i++) {
        const a = (tau * i) / 32
        g.beam(
          [r * Math.sin(a), bottom, r * Math.cos(a)],
          [r * Math.sin(a), top, r * Math.cos(a)],
          0.18,
          f.steel,
        )
      }
    }
    g.drum(top - 0.75, top, r + 0.28, r + 0.28, light, n)
  }
  pod(97, 116, f.amber)
  pod(141, 161, f.ice)
  pod(193, 214, f.ice)
  pod(219, 232, f.amber)
  // The cantilevered swimming pool and glass parapet.
  g.drum(62.8, 66, 4.2, 8, f.steel, n, 22.6, 6, 0.74, 24.2)
  g.drum(66, 67.3, 8, 8, f.pearl, n, 24.2, 6, 0.74)
  g.disc(67.31, 8, f.marine, n, 24.2, 6, 0.74)
  if (g.lod) {
    g.drum(67.31, 68.5, 8, 8, f.clear, n, 24.2, 6, 0.74)
    g.drum(68.5, 68.7, 8.1, 8.1, f.gold, n, 24.2, 6, 0.74)
  }
  // Vertical ribs and horizontal cables follow the actual changing radius.
  const struts = g.count(10, 40, 64),
    steps = g.count(4, 16, 24)
  for (let i = 0; i < struts; i++) {
    const u = i / struts
    for (let j = 0; j < steps; j++) {
      g.beam(
        outer(u, (232 * j) / steps),
        outer(u, (232 * (j + 1)) / steps),
        g.lod ? 0.19 : 0.46,
        i % 4 === 0 ? f.steel : f.cable,
        g.lod ? 4 : 3,
      )
    }
  }
  for (let y = 5; y < 233; y += g.count(39, 9, 7.9)) {
    const r = torchRadius(y) + 0.16
    g.drum(y - 0.21, y + 0.21, r, r, f.steel, n)
  }
  // Oblique elliptical petal, open through to the sky. Diagonals run along
  // the ruled surface, while the rings stay level up to their cut edges.
  const petal = (u: number, v: number): V => {
    const a = tau * u,
      dy = (1.1 + 66.9 * ((1 - Math.sin(a)) * 0.5) ** 0.65) * v
    const r = torchRadius(232) + dy * 0.031
    return [r * Math.sin(a) - dy * 0.087, 232 + dy, r * Math.cos(a)]
  }
  const bays = g.count(12, 20, 24)
  for (let i = 0; i < bays; i++) {
    const u = i / bays
    g.beam(petal(u, 0), petal(u, 1), g.lod ? 0.38 : 0.51, f.steel)
    const sub = g.lod ? 3 : 1
    for (let k = 0; k < sub; k++)
      g.beam(petal((i + k / sub) / bays, 1), petal((i + (k + 1) / sub) / bays, 1), 0.44, f.steel)
    if (g.lod) {
      const edgeHeight = (i: number) => petal(i / bays, 1)[1] - 232
      for (let j = 0; j < 8; j++) {
        const ratio = (i: number, k: number) => Math.min(1, (k * 8.5) / edgeHeight(i))
        if (ratio(i, j) === 1 && ratio(i + 1, j) === 1) continue
        const at = (i: number, k: number) => petal(i / bays, ratio(i, k))
        g.beam(at(i, j), at(i + 1, j), 0.29, f.black)
        const a = i % 2 === 0 ? j : j + 1
        g.beam(at(i, a), at(i + 1, 2 * j + 1 - a), 0.208, f.cable)
        if (g.lod === 2) g.beam(at(i, 2 * j + 1 - a), at(i + 1, a), 0.108, f.steel)
      }
    }
  }
  // Cauldron and its support sit inside the steel petal.
  g.drum(231, 238, 5.7, 3.6, f.black, n)
  g.drum(238, 258, 3.6, 8.6, f.gold, n)
  g.drum(258, 260, 8.6, 9.5, f.steel, n)
  g.drum(260, 263, 9.5, 8.45, f.gold, n)
  g.drum(263, 264, 8.45, 6, f.amber, n)
  g.disc(264, 6, f.fire, n)
  if (g.lod) {
    for (let y = 241; y < 259; y += 4) {
      const r = 3.6 + (y - 238) * 0.25
      g.drum(y, y + 0.46, r + 0.36, r + 0.42, f.black, n)
    }
    g.drum(232, 233, torchRadius(232), torchRadius(232), f.led, n)
    g.drum(264, 265.12, 6, 5.92, f.steel, n)
    g.disc(265.12, 5.92, f.fire, n)
  }
}
export function doha(g: Assembly) {
  const n = g.count(20, 56, 96)
  const wall = (angle: number, y: number, inset: number): V => {
    const r = dohaRadius(y) * inset
    return [Math.sin(angle) * r, y, Math.cos(angle) * r]
  }
  const skin = (m: Finish, inset: number) => {
    g.patch(n, g.count(8, 24, 38), (u, v) => wall((u - 0.5) * tau, 6 + 181 * v, inset), m, 144)
    g.patch(
      n,
      g.count(6, 14, 26),
      (u, v) => wall((u - 0.5) * tau, 187 + 23 * Math.sin((v * Math.PI) / 2), inset),
      m,
      144,
    )
  }
  g.drum(0, 6.2, 21.6, 22.1, f.bronze, n)
  if (g.lod) skin(f.bronze, 0.94)
  skin(f.screen, 1)
  g.disc(210, 0.68, f.steel, n)
  g.drum(209.5, 212, 1.4, 0.83, f.pearl, n)
  g.drum(212, 238, 0.83, 0.09, f.pearl, 12)
  g.drum(5.7, 6.45, 23.15, 23.15, f.gold, n)
  if (g.lod) {
    g.drum(0, 0.9, 27, 27, f.concrete, n)
    g.disc(0.9, 27, f.concrete, n)
    // Secondary curtain wall, service rings and meridians behind the screen.
    for (let y = 6.5; y < 204; y += 4.52) {
      const r = dohaRadius(y) * 0.986
      g.drum(y - 0.14, y + 0.16, r, r - 0.016, f.amber, n)
    }
    for (let i = 0; i < 36; i++) {
      const a = (tau * i) / 36
      for (let j = 0; j < 12; j++) {
        const y = (k: number) =>
          k < 7 ? 6 + (181 * k) / 7 : 187 + 23 * Math.sin(((k - 7) * Math.PI) / 10)
        g.beam(wall(a, y(j), 1.001), wall(a, y(j + 1), 1.001), 0.108, i % 3 === 0 ? f.gold : f.steel)
      }
      const v = (r: number, h: number): V => [Math.sin(a) * r, h, Math.cos(a) * r]
      g.beam(v(22.2, 1), v(22.8, 6.1), 0.23, f.gold)
    }
    g.drum(5.5, 5.77, 23.24, 23.24, f.amber, n)
    g.drum(209.6, 211.1, 1.6, 1.25, f.pearl, n)
  }
}
