import type { Tower } from '../../data/schemas'
type Section = [number, number, number, number]
// Heights in local metres. The fourth coordinate follows the moving floor centre.
function section(y: number, rows: Section[]) {
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i]
    if (y <= b[0]) {
      const k = Math.max(0, (y - a[0]) / (b[0] - a[0]))
      return {
        w: a[1] + (b[1] - a[1]) * k,
        d: a[2] + (b[2] - a[2]) * k,
        offset: a[3] + (b[3] - a[3]) * k,
        round: 0,
      }
    }
  }
  const [, w, d, offset] = rows[rows.length - 1]
  return { w, d, offset, round: 0 }
}
export const torchRadius = (y: number) => 14.2 + 0.000535 * (y - 169) ** 2 + 1.62 * (y / 240) ** 6
export const dohaRadius = (y: number) => {
  const upper = Math.max(0, (y - 122) / 88)
  const dome = Math.max(0, (y - 187) / 23)
  return (23.1 - 0.34 * (y / 190) - 3.45 * upper ** 2) * Math.sqrt(Math.max(0.0006, 1 - dome * dome))
}
// The opening follows one ellipse shared by both hotels, from the arch to
// the inward sweep of the horns. The outer curve widens the central belly.
export function blade(y: number) {
  const inner = 76.5 * Math.sqrt(Math.max(0, 1 - ((y - 121) / 86) ** 2))
  const outer =
    103 + 33.8 * Math.exp(-y / 16) + 21.7 * Math.sin(((y - 40) / 150) * Math.PI) - 18 * (y / 190) ** 6
  const depth = 25 - 3.8 * (y / 200) + 2.7 * Math.sin((y / 190) * Math.PI)
  return { inner: y < 35 ? 27 * Math.sqrt(Math.max(0, 1 - (y / 22) ** 2)) : inner, outer, depth }
}
const mana: Section[] = [
  [0, 48, 25, 0],
  [77, 48, 25, 0],
  [109, 43, 25, 5],
  [225, 21, 19, 22],
  [243, 16, 17, 26],
  [247, 1, 1, 17],
]
const trade: Section[] = [
  [0, 20, 18, 0],
  [140, 19, 17, 0.5],
  [161, 18, 15, 0],
  [165, 17, 13, -3],
  [191, 17, 13, -3],
  [207, 15, 11, -3],
  [223, 10, 9, -3],
  [229, 4, 5, -1],
  [241, 0.35, 0.35, 0],
]
export function sectionAt(t: Tower, y: number) {
  const { w, d, sign } = t.params
  switch (t.model) {
    case 'aspire': {
      const r = torchRadius(Math.min(y, 233))
      return { w: r, d: r, offset: 0, round: 1 }
    }
    case 'burj-doha': {
      const r = dohaRadius(Math.min(y, 208))
      return { w: r, d: r, offset: 0, round: 1 }
    }
    case 'katara': {
      const { inner, outer, depth } = blade(Math.min(y, 194))
      return {
        w: (outer - inner) * 0.5,
        d: depth,
        offset: sign * (outer + inner) * 0.5 - t.offset[0],
        round: 0.31,
      }
    }
    case 'al-mana':
      return section(y, mana)
    case 'trade':
      return { ...section(y, trade), round: 0.27 }
    case 'palm':
    case 'kempinski':
      return { w, d, round: 0, offset: 0 }
  }
}
// The comparison view includes non-occupiable crowns and spires.
export function outline(t: Tower) {
  const path = (points: number[][]) =>
    'M' +
    points
      .map(([x, y]) => (x + t.offset[0]).toFixed(2) + ',' + (t.params.height - y).toFixed(2))
      .join('L') +
    'Z'
  const seq = (end: number, fn: (y: number) => number, start = 0) =>
    Array.from({ length: 81 }, (_, i) => {
      const y = start + ((end - start) * i) / 80
      return [fn(y), y]
    })
  const sign = t.params.sign
  switch (t.model) {
    case 'aspire':
      return path([
        ...seq(232, (y) => -torchRadius(y)),
        [-26, 298],
        [-24, 300],
        [-20, 299],
        [8, 261],
        [19, 231],
        ...seq(232, torchRadius).reverse(),
      ])
    case 'burj-doha':
      return path([
        ...seq(210, (y) => -dohaRadius(y)),
        [-0.75, 210],
        [0, 238],
        [0.75, 210],
        ...seq(210, dohaRadius).reverse(),
      ])
    case 'trade':
      return path([
        [-20, 0],
        [-20, 192],
        [-15, 208],
        [-7, 224],
        [-2, 224],
        [0, 241],
        [3, 224],
        [12, 221],
        [12, 211],
        [31, 204],
        [31, 199],
        [16, 196],
        [14, 164],
        [21, 159],
        [20, 0],
      ])
    case 'al-mana':
      return path([
        [-48, 0],
        [-48, 77],
        [-38, 109],
        [17, 247],
        [42, 236],
        [48, 0],
      ])
    case 'kempinski':
      return path([
        [-25, 0],
        [-25, 15],
        [-21.8, 15],
        [-21.8, 244],
        [-23.5, 253],
        [23.5, 253],
        [21.8, 244],
        [21.8, 15],
        [25, 15],
        [25, 0],
      ])
    case 'palm':
      return path([
        [-25, 0],
        [-25, 125],
        [-29, 157],
        [-25, 154],
        [-29, 202],
        [-25, 198],
        [-24, 230],
        [-13, 245],
        [-11, 230],
        [11, 230],
        [13, 245],
        [24, 230],
        [25, 198],
        [29, 202],
        [25, 154],
        [29, 157],
        [25, 125],
        [25, 0],
      ])
    case 'katara': {
      const scale = (x: number) => sign * x - t.offset[0]
      return path([
        ...seq(190, (y) => scale(blade(y).outer)),
        [scale(84), 195],
        [scale(49), 198],
        [scale(21), 211],
        [scale(36), 199],
        ...seq(190, (y) => scale(blade(y).inner)).reverse(),
      ])
    }
  }
}
