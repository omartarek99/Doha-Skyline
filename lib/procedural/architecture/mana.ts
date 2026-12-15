import { Assembly, finish as f, type V, between, plus } from './assembly'

// The triangulated screen and the two folded shoulders have different slopes.
// Keep their edges welded visually even where the perforated panels turn a corner.
export function mana(g: Assembly) {
  const profile = (s: number): V[] => [
    [-48, 0, s * 17],
    [-48, 77, s * 17],
    [-38, 109, s * 22],
    [17, 247, s * 16],
    [42, 236, s * 13],
    [48, 0, s * 17],
  ]
  const front = profile(1),
    back = profile(-1)
  for (let j = 0; j < 5; j++) {
    const a = front[j],
      b = front[j + 1],
      c = back[j + 1],
      d = back[j]
    g.quad(a, b, c, d, j === 3 ? f.steel : f.smoked)
    if (g.lod) {
      for (let i = 1; i < 8; i++) g.beam(between(a, d, i / 8), between(b, c, i / 8), 0.23, f.steel)
      const rows = Math.floor(Math.abs(b[1] - a[1]) / 4.06)
      for (let i = 1; i < rows; i++)
        g.beam(between(a, b, i / rows), between(d, c, i / rows), 0.16, f.steel)
    }
  }
  for (const s of [-1, 1]) {
    const [lb, lt, shoulder, peak, rt, rb] = profile(s)
    const point: V = [-0.65, 7.2, s * 27],
      left: V = [-5, 0, s * 25],
      right: V = [5.6, 0, s * 25]
    const upper: V = [19.66, 245.83, s * 16.4],
      corner: V = [31, 240.84, s * 16.85]
    const ridge: V = [34, 0, s * 23],
      inset: V = [-37, 0, s * 22]
    const seam: V = [-40.5, 101, s * 20.75]
    g.tri(point, shoulder, peak, f.filigree)
    g.tri(point, right, left, f.smoked)
    g.quad(peak, point, right, upper, f.blue)
    g.quad(point, shoulder, seam, left, f.smoked)
    for (const [a, b, c, d] of [
      [lb, inset, seam, lt],
      [inset, left, seam, seam],
      [right, ridge, corner, upper],
      [ridge, rb, rt, corner],
    ]) {
      if (c === d) g.tri(a, b, c, f.perforated)
      else g.quad(a, b, c, d, f.perforated)
      if (!g.lod) continue
      const recess = (v: V) => plus(v, [0, 0, -s * 0.78])
      if (c === d) g.tri(recess(a), recess(b), recess(c), f.smoked)
      else g.quad(recess(a), recess(b), recess(c), recess(d), f.smoked)
      g.beam(a, d, 0.39, f.steel)
      g.beam(b, c, 0.32, f.steel)
    }
    g.tri(rt, corner, upper, f.steel)
    g.tri(lt, seam, shoulder, f.steel)
    for (const [a, b] of [
      [peak, point],
      [point, shoulder],
      [shoulder, peak],
      [upper, right],
      [seam, left],
      [peak, rt],
      [rt, rb],
    ]) {
      g.beam(a, b, 0.48, f.steel)
    }
    if (!g.lod) continue
    // Three families of raised rails are continuous across the central sail.
    const push = (v: V) => plus(v, [0, 0, s * 0.13])
    for (const [a, b, c, steps] of [
      [peak, shoulder, point, g.count(0, 16, 32)],
      [point, shoulder, peak, g.count(0, 15, 30)],
      [shoulder, point, peak, g.count(0, 5, 10)],
    ] as [V, V, V, number][]) {
      for (let j = 1; j < steps; j++) {
        const k = j / steps
        g.beam(
          push(between(a, b, k)),
          push(between(a, c, k)),
          j % 2 ? 0.082 : 0.142,
          j % 2 ? f.steel : f.ivory,
        )
      }
    }
    g.beam(plus(point, [0.45, 0, s * 0.1]), plus(peak, [0.45, 0, s * 0.1]), 0.155, f.ice)
    g.beam(plus(shoulder, [-0.55, 0, s * 0.05]), plus(point, [-0.55, 0, s * 0.05]), 0.15, f.ice)
    g.box([0, 3.3, s * 26.15], [15, 6.6, 4.3], f.smoked)
    g.box([0, 6.7, s * 29], [19, 0.64, 8], f.steel)
    g.box([0, 6.44, s * 32.9], [19, 0.23, 0.28], f.pearl)
    for (let i = -3; i <= 3; i++) g.box([2.2 * i, 3.26, s * 28.36], [0.18, 6.44, 0.26], f.gold)
  }
}
