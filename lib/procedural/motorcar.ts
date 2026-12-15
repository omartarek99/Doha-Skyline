import { Assembly, finish as f, type Finish, tau, type V } from './architecture/assembly'

// Lofted and chamfered bodywork for the street-level track. The city camera
// uses a much smaller mesh. Both share the same axle positions and lane width.
export function motorcar() {
  const g = new Assembly(2)
  function rim(a: number, b: number, w: number, y: number, k: number): V[] {
    return [
      [a, y, w - k],
      [a + k, y, w],
      [b - k, y, w],
      [b, y, w - k],
      [b, y, -w + k],
      [b - k, y, -w],
      [a + k, y, -w],
      [a, y, -w + k],
    ]
  }
  function band(a: V[], b: V[], m: Finish) {
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8
      g.quad(a[i], a[j], b[j], b[i], m === f.smoked && i % 2 === 0 ? f.steel : m)
    }
  }
  const bottom = rim(-2.26, 2.27, 0.877, 0.21, 0.18)
  const bumper = rim(-2.37, 2.38, 0.941, 0.44, 0.18)
  const waist = rim(-2.32, 2.29, 0.955, 0.816, 0.21)
  const shoulder = rim(-2.18, 2.05, 0.861, 1, 0.21)
  const sill = rim(-1.95, 1.31, 0.84, 1.017, 0.169)
  const roof = rim(-1.15, 0.64, 0.719, 1.473, 0.14)
  const cap = rim(-1.07, 0.55, 0.65, 1.526, 0.11)
  band(bottom, bumper, f.black)
  band(bumper, waist, f.steel)
  band(waist, shoulder, f.steel)
  band(shoulder, sill, f.steel)
  band(sill, roof, f.smoked)
  band(roof, cap, f.steel)
  for (let j = 0; j < 8; j++) {
    g.tri(cap[j], cap[(j + 1) % 8], [-0.21, 1.571, 0], f.steel)
    g.tri(bottom[j], bottom[(j + 1) % 8], [0, 0.21, 0], f.black)
  }
  for (const side of [-1, 1]) {
    const w = (x: number, y: number, z: number): V => [x, y, z * side]
    g.beam(w(-0.31, 1.48, 0.727), w(-0.29, 0.983, 0.86), 0.082, f.black)
    g.beam(w(0.958, 1.136, 0.78), w(1, 1.124, 1.083), 0.078, f.black)
    g.box(w(0.981, 1.141, 1.083), [0.185, 0.136, 0.223], f.steel)
    g.beam(w(-2.11, 1, 0.857), w(1.8, 1, 0.858), 0.029, f.etched)
    g.beam(w(-1.9, 0.49, 0.956), w(1.9, 0.49, 0.956), 0.027, f.etched)
    for (const x of [-1.14, -0.065]) g.box(w(x, 0.891, 0.94), [0.24, 0.042, 0.046], f.etched)
    for (const x of [-1.48, 1.48]) {
      const point = (k: number, r: number, z: number): V =>
        w(x + Math.cos((k * tau) / 14) * r, 0.37 + Math.sin((k * tau) / 14) * r, z)
      for (let i = 0; i < 14; i++) {
        g.quad(
          point(i, 0.36, 0.983),
          point(i + 1, 0.36, 0.983),
          point(i + 1, 0.36, 0.76),
          point(i, 0.36, 0.76),
          f.black,
        )
        g.quad(
          point(i, 0.36, 0.983),
          point(i + 1, 0.36, 0.983),
          point(i + 1, 0.247, 0.998),
          point(i, 0.247, 0.998),
          f.black,
        )
        g.tri(
          point(i, 0.247, 0.998),
          point(i + 1, 0.247, 0.998),
          point(0, 0, 1.014),
          i % 2 ? f.etched : f.smoked,
        )
      }
    }
    for (const end of [-1, 1]) {
      const lamp = end > 0 ? f.ice : f.red
      const edge = end > 0 ? 2.287 : 2.312
      g.quad(
        w(end * (edge + 0.05), 0.677, 0.338),
        w(end * (edge + 0.05), 0.7, 0.756),
        w(end * (edge - 0.027), 0.865, 0.737),
        w(end * (edge - 0.027), 0.813, 0.365),
        lamp,
      )
      g.quad(
        w(end * (edge + 0.05), 0.7, 0.756),
        w(end * (edge - 0.27), 0.73, 0.971),
        w(end * (edge - 0.43), 0.866, 0.934),
        w(end * (edge - 0.027), 0.865, 0.737),
        lamp,
      )
      g.box(w(2.34 * end, 0.55, 0), [0.053, 0.167, 0.496], f.ivory)
      g.box(w(end * 2.346, 0.395, 0.013), [0.048, 0.066, 1.49], f.etched)
    }
  }
  g.box([2.331, 0.648, 0], [0.061, 0.278, 0.676], f.black)
  for (let j = 0; j < 4; j++) g.box([2.368, 0.566 + j * 0.064, 0], [0.019, 0.016, 0.63], f.etched)
  g.box([-2.344, 0.722, 0], [0.033, 0.042, 1.153], f.red)
  g.quad([-2.51, 0.033, -1.06], [2.5, 0.033, -1.06], [2.5, 0.033, 1.06], [-2.51, 0.033, 1.06], f.black)
  return g.finish()
}
