import { Vector3, CatmullRomCurve3 } from 'three'
import { city } from '@/lib/data/load'
const points = city.rails
const camera = new CatmullRomCurve3(points.map((p) => new Vector3(p[1], p[2], p[3])))
const focus = new CatmullRomCurve3(points.map((p) => new Vector3(p[4], p[5], p[6])))
export function rail(p: number, eye: Vector3, aim: Vector3) {
  let j = 1
  while (j < points.length - 1 && p > points[j][0]) j++
  const f = (p - points[j - 1][0]) / (points[j][0] - points[j - 1][0])
  const t = (j - 1 + f) / (points.length - 1)
  camera.getPoint(t, eye)
  focus.getPoint(t, aim)
}
