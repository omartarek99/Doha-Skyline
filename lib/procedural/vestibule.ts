import { Assembly, finish as f, type Finish, type V, tau } from './architecture/assembly'
import { random } from './shape'

// A shallow entry set ends at the feature wall. These dimensions are local to
// the sliding threshold and are independent of the future floor catalogue.
export function vestibule(hotel: boolean) {
  const g = new Assembly(2),
    rand = random(846)
  const panel = (x: number, y: number, z: number, w: number, h: number, d: number, m: Finish) =>
    g.box([x, y, z], [w, h, d], m)
  const trim = (a: V, b: V, r = 0.035, m: Finish = f.gold) => g.beam(a, b, r, m, 6)
  const hall = hotel ? f.balcony : f.core
  panel(0, -0.09, -8.5, 12.8, 0.18, 19.7, f.concrete)
  panel(0, 5.06, -8.95, 12.8, 0.22, 19.5, f.ivory)
  panel(0, 2.5, -18.45, 12.8, 5.1, 0.34, hall)
  panel(0, 4.97, 2.46, 14.2, 0.36, 5.68, hall)
  panel(0, 4.82, 5.31, 14.24, 0.14, 0.11, f.amber)
  panel(0, 4.42, 0, 13.3, 1.13, 0.37, f.black)
  for (const y of [3.88, 4.73]) panel(0, y, 0.25, 13.4, 0.073, 0.1, f.gold)
  for (const s of [-1, 1]) {
    panel(6.34 * s, 2.5, -9, 0.29, 5.1, 18.5, f.ivory)
    panel(s * 4.63, 2.04, 0, 3.41, 4.08, 0.36, hall)
    panel(2.87 * s, 1.95, 0.12, 0.17, 3.9, 0.55, f.gold)
    panel(4.62 * s, 2, 0.2, 3.08, 3.63, 0.09, f.screen)
    for (const y of [0.18, 4.6]) {
      panel(s * 6.1, y, -9, 0.28, 0.26, 18.4, f.gold)
      panel(s * 5.93, y + 0.17, -9, 0.22, 0.08, 18.4, f.amber)
    }
    for (let j = 0; j < 7; j++) {
      const z = -1.41 - j * 2.54
      panel(6.11 * s, 2.28, z, 0.14, 4.33, 2.36, j % 2 ? hall : f.screen)
      panel(6.01 * s, 2.25, z - 1.21, 0.13, 4.46, 0.055, f.gold)
      panel(4.7 * s, 4.88, z, 0.44, 0.09, 0.44, f.pearl)
    }
    for (const z of [3.52, -1.34, -6.4, -11.46, -16.53]) {
      const x = s * (z > 0 ? 5.94 : 4.76)
      g.drum(-0.14, 4.9, 0.35, 0.31, f.ivory, 24, x, z)
      for (const y of [0.035, 0.36, 4.34, 4.56]) {
        g.drum(y, y + 0.13, 0.408, 0.409, f.gold, 28, x, z)
        g.drum(y + 0.13, y + 0.17, 0.375, 0.375, f.amber, 28, x, z)
      }
      for (let j = 0; j < 12; j++) {
        const a = (tau * j) / 12
        trim(
          [x + 0.35 * Math.sin(a), 0.4, z + 0.35 * Math.cos(a)],
          [x + 0.31 * Math.sin(a), 4.38, z + 0.31 * Math.cos(a)],
          0.014,
        )
      }
    }
    // Brass floor inlays return into the two rows of columns.
    for (const x of [2.49, 2.68, 4.71]) panel(s * x, 0.008, -8.7, 0.047, 0.014, 18.6, f.gold)
    for (const x of [2.74, 2.91, 5.02]) {
      panel(s * x, 4.82, -9, 0.117, 0.26, 17.8, x === 2.74 ? f.amber : f.gold)
    }
    panel(4.7 * s, 2.32, -18.18, 2.43, 4.2, 0.14, f.screen)
    for (let j = 0; j < 8; j++) panel(s * (5.02 + j * 0.14), 2.49, -17.94, 0.076, 4.93, 0.12, f.gold)
  }
  // Floating ceiling lights and the tall relief behind the reception table.
  for (const z of [-3, -11.84]) {
    if (hotel) {
      for (let i = 0; i < 54; i++) {
        const a = (tau * i) / 54,
          r = 1.44 + 0.36 * Math.sin(a * 3)
        const x = r * Math.sin(a),
          dz = r * Math.cos(a) + z
        const y = 3.26 + 0.54 * Math.cos(a * 2) + rand() * 0.35
        trim([x, y, dz], [x, 4.9, dz], 0.012)
        g.drum(y, y + 0.48, 0.037, 0.037, f.pearl, 8, x, dz)
      }
    } else
      for (const [r, y] of [
        [1.66, 4.18],
        [1.32, 3.87],
        [0.95, 3.55],
        [0.49, 3.33],
      ]) {
        g.drum(y, y + 0.19, r, r, f.gold, 56, 0, z)
        g.drum(y - 0.067, y, r + 0.012, r + 0.012, f.pearl, 56, 0, z)
        for (let i = 0; i < 5; i++) {
          const p: V = [r * Math.sin((tau * i) / 5), y, r * Math.cos((tau * i) / 5) + z]
          trim(p, [p[0], 4.89, p[2]], 0.013)
        }
      }
  }
  panel(0, 2.46, -18.14, 7.74, 4.94, 0.18, hall)
  for (let i = -24; i <= 24; i++) panel(i * 0.154, 2.49, -17.99, 0.052, 4.93, 0.15, f.gold)
  const ring = (u: number, r: number, z: number): V => [
    r * Math.cos(u * tau),
    2.75 + r * Math.sin(u * tau),
    z,
  ]
  const sun = hotel ? 1.83 : 1.73
  for (let i = 0; i < 92; i++) {
    const a = i / 92,
      b = (i + 1) / 92
    g.tri([0, 2.75, -17.73], ring(a, sun, -17.73), ring(b, sun, -17.73), hotel ? f.balcony : f.screen)
    for (const r of [sun, sun + 0.115])
      trim(
        ring(a, r, -17.68),
        ring(b, r, -17.68),
        r === sun ? 0.035 : 0.018,
        r === sun ? f.pearl : f.gold,
      )
    if (hotel) trim(ring(a, sun * 0.91, -17.66), ring(a + 0.22, sun * 0.51, -17.66), 0.022)
  }
  for (const [y, h, w, d, m] of [
    [0.128, 0.24, 5.28, 1.08, f.black],
    [0.275, 0.082, 5.43, 1.14, f.amber],
    [0.681, 0.76, 5.58, 1.27, hotel ? f.ivory : f.balcony],
    [1.08, 0.09, 5.72, 1.42, f.gold],
    [1.154, 0.065, 5.77, 1.46, f.ivory],
  ] as [number, number, number, number, Finish][]) {
    panel(0, y, -14.82, w, h, d, m)
  }
  for (const s of [-1, 1]) {
    panel(1.77 * s, 1.265, -14.9, 0.068, 0.31, 0.051, f.gold)
    panel(1.77 * s, 1.51, -14.9, 0.56, 0.31, 0.053, f.black)
    const x = 3.57 * s,
      z = -14.08
    g.drum(0, 0.76, 0.27, 0.425, f.gold, 24, x, z)
    g.disc(0.76, 0.425, f.black, 24, x, z)
    for (let i = 0; i < 23; i++) {
      const a = (tau * i) / 23,
        r = 0.25 + 0.71 * rand(),
        h = 1.66 + rand() * 1.13
      g.patch(
        2,
        6,
        (u, v) => {
          const w = 0.194 * (u - 0.5) * Math.sin(Math.PI * v)
          return [
            x + Math.sin(a) * v * r + w * Math.cos(a),
            0.72 + (h - 0.72) * v + 0.33 * Math.sin(Math.PI * v) - 0.41 * Math.abs(w),
            z + Math.cos(a) * v * r - w * Math.sin(a),
          ]
        },
        f.marine,
        0.25,
      )
    }
  }
  // Travertine drive and two ranks of low lights frame the approach.
  const length = hotel ? 34 : 19
  for (let i = 0; i < length; i++) {
    const h = -0.015 - i * (hotel ? 0.009 : 0.037)
    panel(0, h - 0.09, i + 1.5, 12.2, 0.18, 1.03, f.concrete)
    for (const s of [-1, 1]) {
      panel(6.42 * s, h - 0.072, i + 1.5, 0.74, 0.28, 1.03, f.ivory)
      if (i % 4 === 1) {
        const x = 5.45 * s,
          z = i + 1.5
        g.drum(h, h + 0.79, 0.126, 0.109, f.black, 12, x, z)
        g.drum(h + 0.79, h + 0.97, 0.11, 0.105, f.pearl, 12, x, z)
        g.disc(h + 0.97, 0.113, f.gold, 12, x, z)
      }
    }
  }
  return g.finish()
}
