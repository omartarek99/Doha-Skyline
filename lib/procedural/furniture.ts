import { Batch, type V } from '@/lib/materials/library'
import { TAU } from './shape'
import type { Room } from '@/lib/data/expand'
export function furnish(room: Room, kit: string, palette: string[]) {
  const g = new Batch()
  const [fabric, wood, cloth, gold] = palette
  const w = room.width,
    d = room.depth,
    sz = Math.min(w / 6, d / 6, 1.24)
  const box = (p: V, size: V, c: string, y = 0) => g.box(p, size, c, y)
  const rug = (x: number, z: number, a: number, b: number) => {
    box([x, 0.025, z], [a, 0.032, b], cloth)
    for (const k of [-1, 1]) {
      box([x + k * (a / 2 - 0.12), 0.045, z], [0.026, 0.009, b - 0.12], gold)
      box([x, 0.045, z + k * (b / 2 - 0.12)], [a - 0.12, 0.009, 0.026], gold)
    }
  }
  function seat(x: number, z: number, rot = 0, c = cloth) {
    g.soft([x, 0.44, z], [0.56, 0.16, 0.52], c, 0.068, rot)
    g.soft(
      [x - Math.sin(rot) * 0.26, 0.728, z - Math.cos(rot) * 0.26],
      [0.565, 0.65, 0.14],
      c,
      0.068,
      rot,
    )
    for (const a of [-0.187, 0.187])
      for (const b of [-0.19, 0.19]) {
        box(
          [x + a * Math.cos(rot) + b * Math.sin(rot), 0.19, z + b * Math.cos(rot) - a * Math.sin(rot)],
          [0.044, 0.38, 0.044],
          gold,
          rot,
        )
      }
  }
  function table(x: number, z: number, r = 0.82) {
    g.cylinder([x, 0.77, z], r, 0.078, fabric, 24)
    g.cylinder([x, 0.36, z], 0.11, 0.76, gold, 12)
    g.cylinder([x, 0.085, z], 0.38, 0.12, wood, 16)
    g.cylinder([x, 0.94, z], 0.09, 0.29, gold, 10)
    for (let j = 0; j < 4; j++) {
      const a = (j * TAU) / 4
      seat(x + Math.sin(a) * (r + 0.37), z + Math.cos(a) * (r + 0.37), a + Math.PI)
      g.cylinder(
        [x + Math.sin(a) * r * 0.69, 0.82, z + Math.cos(a) * r * 0.69],
        0.136,
        0.025,
        '#efe6d5',
        12,
      )
    }
  }
  const desk = (x: number, z: number) => {
    box([x, 0.75, z], [1.96, 0.11, 0.86], wood)
    for (const k of [-1, 1]) box([x + k * 0.82, 0.385, z], [0.095, 0.74, 0.77], gold)
    box([x, 0.9, z + 0.2], [0.08, 0.4, 0.09], wood)
    box([x, 1.16, z + 0.2], [0.88, 0.5, 0.072], '#222b33')
    box([x, 1.16, z + 0.153], [0.81, 0.44, 0.02], '#526c80')
    box([x, 0.821, z - 0.15], [0.52, 0.026, 0.16], '#363c44')
    seat(x, z - 0.74)
  }
  const lamp = (x: number, z: number) => {
    g.cylinder([x, 0.93, z], 0.027, 1.72, gold, 8)
    g.cylinder([x, 1.65, z], 0.29, 0.41, '#ffdf9c', 28)
    g.cylinder([x, 1.437, z], 0.3, 0.03, gold, 28)
    g.cylinder([x, 1.87, z], 0.3, 0.03, gold, 28)
    g.cylinder([x, 0.05, z], 0.19, 0.08, gold)
  }
  const plant = (x: number, z: number) => {
    g.cylinder([x, 0.28, z], 0.23, 0.56, wood, 10)
    for (let i = 0; i < 7; i++) {
      const a = (TAU * i) / 7
      box(
        [x + 0.13 * Math.sin(a), 0.98, z + 0.13 * Math.cos(a)],
        [0.12, 1.14 + (i % 3) * 0.19, 0.095],
        i % 2 ? '#365d49' : '#688058',
        a,
      )
    }
  }
  const side = Math.min(2.65, w * 0.27),
    far = d * 0.27
  switch (kit) {
    case 'bed': {
      rug(0, 0.16, w * 0.68, d * 0.65)
      box([0, 0.29, 0.06], [2.28, 0.42, 2.42], wood)
      g.soft([0, 0.57, 0.06], [2.29, 0.36, 2.42], '#f9eee1', 0.11)
      g.soft([0, 0.71, -0.25], [2.32, 0.2, 1.84], fabric, 0.075)
      for (let i = -4; i <= 4; i++) g.soft([i * 0.266, 1.04, 1.17], [0.254, 0.84, 0.175], cloth, 0.052)
      g.soft([0, 0.83, -0.63], [2.34, 0.075, 0.56], cloth, 0.03)
      box([0, 0.73, 1.26], [2.45, 1.41, 0.18], cloth)
      for (const k of [-1, 1]) {
        g.soft([k * 0.55, 0.89, 0.8], [1.02, 0.26, 0.54], '#f9eee1', 0.128)
        g.soft([k * 0.44, 0.93, 0.52], [0.52, 0.31, 0.18], cloth, 0.078)
        box([k * 1.6, 0.36, 1.09], [0.68, 0.68, 0.58], wood)
        box([k * 1.6, 0.68, 1.09], [0.72, 0.048, 0.61], gold)
        lamp(k * 1.6, 1.09)
      }
      break
    }
    case 'tables':
      for (const k of [-1, 1]) {
        table(k * side, -far * 0.53, 0.68)
        if (d > 7.7) table(k * side, far, 0.78)
      }
      break
    case 'table':
      rug(0, 0, w * 0.72, d * 0.7)
      box([0, 0.8, 0], [1.64, 0.12, d * 0.52], wood)
      for (let k = -1; k <= 1; k++) {
        box([0, 0.41, k * d * 0.18], [0.92, 0.76, 0.16], gold)
        seat(-1.2, k * d * 0.18, Math.PI / 2)
        seat(1.2, k * d * 0.18, -Math.PI / 2)
      }
      break
    case 'desks':
      for (const k of [-1, 1]) {
        desk(k * side, far * 0.87)
        if (d > 7) desk(k * side, -far * 0.54)
      }
      break
    case 'pool':
      box([0, 0.07, 0], [w * 0.7, 0.11, d * 0.76], fabric)
      box([0, 0.14, 0], [w * 0.65, 0.05, d * 0.71], '#3d9ca9')
      for (let i = 0; i < 14; i++)
        box([0, 0.174, (i / 14 - 0.44) * d * 0.69], [w * 0.63, 0.01, 0.032], '#79c4c1')
      for (const k of [-1, 1]) box([k * w * 0.42, 0.32, 0], [w * 0.13, 0.42, d * 0.47], cloth)
      break
    case 'fitness':
      for (const k of [-1, 0, 1]) {
        box([k * side, 0.23, 0], [1, 0.27, 2.46], wood)
        box([k * side, 0.78, 0.95], [0.1, 1.4, 0.12], gold)
        box([k * side, 1.4, 0.92], [0.76, 0.42, 0.08], '#253038')
      }
      break
    case 'counter':
      box([0, 0.62, 0.12], [w * 0.59, 1.18, 1], wood)
      box([0, 1.21, 0.12], [w * 0.62, 0.13, 1.15], fabric)
      box([0, 1.06, -0.4], [w * 0.59, 0.046, 0.03], gold)
      for (let i = -2; i <= 2; i++) g.cylinder([i * w * 0.11, 0.46, -1.02], 0.24, 0.86, cloth)
      break
    case 'parking':
      for (let i = -2; i <= 2; i++) box([i * w * 0.18, 0.034, 0], [0.09, 0.05, d * 0.76], fabric)
      break
    case 'mat':
      rug(0, 0, w * 0.74, d * 0.76)
      break
    default:
      rug(0, 0, Math.min(w * 0.78, 5), Math.min(5, d * 0.72))
      for (const k of [-1, 1]) {
        const x = k * Math.min(side, 1.96)
        box([x, 0.34, 0], [0.93, 0.48, 3.35 * sz], cloth)
        box([x + k * 0.42, 0.66, 0], [0.22, 0.84, 3.38 * sz], cloth)
        for (let j = -1; j <= 1; j++) {
          box([x, 0.58, j * sz * 1.08], [0.8, 0.18, sz * 1.04], fabric)
          box([x + k * 0.23, 0.84, j * sz * 1.08], [0.25, 0.48, 0.51], j === 0 ? gold : cloth)
        }
      }
      g.cylinder([0, 0.46, 0], 0.77, 0.12, wood, 24)
      g.cylinder([0, 0.26, 0], 0.46, 0.37, gold)
      lamp(side, far)
  }
  plant(-side, far + 0.8)
  return g.join()
}
