import { CatmullRomCurve3, MathUtils, Vector3 } from 'three'
import type { Site } from '../data/schemas'
import { route, roadPosition } from '../procedural/roads'
import { smooth } from '../transitions/graph'
import { entryGate, arrivalSeconds } from '../tour'

type Pose = { eye: Vector3; aim: Vector3; fov: number; x: number; y: number }

// Approach in the gap between the two westbound lanes, bank inland at the
// hotel forecourt, then slow down to walking speed at the sliding doors.
export function arrivalTrack(site: Site, k: number) {
  const tower = site.towers[k],
    gate = entryGate(tower)
  if (!gate) return null
  const x = site.mapPosition[0] + tower.offset[0] + gate.x
  const z = site.mapPosition[2] + gate.z
  const road = route(true)
  let index = 1
  while (index < road.points.length - 1 && road.points[index].x < x) index++
  const a = road.points[index - 1],
    b = road.points[index]
  const junction = (index - 1 + (x - a.x) / (b.x - a.x)) * road.step
  const lane = (distance: number, h: number, offset = -4.8) => {
    const p = roadPosition(road, junction + distance, offset, { x: 0, z: 0, tx: 0, tz: 0 })
    return new Vector3(p.x, h, p.z)
  }
  const exit = lane(17, 2.74, -6.45)
  const floor = gate.floor
  const path = new CatmullRomCurve3([
    lane(149, 7.6),
    lane(123, 3.42),
    lane(91, 2.13),
    lane(53, 2.05),
    lane(32, 2.18),
    exit,
    new Vector3(x + 5.5, 2.86, exit.z - 10),
    new Vector3(x + 0.5, floor + 2.15, z + (exit.z - z) * 0.41),
    new Vector3(x, floor + 1.85, z + 7.15),
    new Vector3(x, floor + 1.72, z + 0.1),
    new Vector3(x, floor + 1.68, z - 6.8),
  ])
  const length = path.getLength()
  const cut = new Vector3(),
    look = new Vector3(),
    aim = new Vector3(),
    eye = new Vector3()
  const from = { eye: new Vector3(), aim: new Vector3(), x: 0, y: 0, fov: 34 }
  let current = -1
  return {
    path,
    gate,
    x,
    z,
    apply(now: Pose, start: number, progress: number, portrait: boolean) {
      if (start !== current) {
        current = start
        from.eye.copy(now.eye)
        from.aim.copy(now.aim)
        from.fov = now.fov
        from.x = now.x
        from.y = now.y
      }
      const time = progress * arrivalSeconds
      const drop = smooth(time / 3.24)
      // Distance warp with a continuous first derivative and a soft stop.
      const s = MathUtils.clamp((time - 2.22) / (arrivalSeconds - 2.22), 0, 1)
      const accel = Math.min(1, s / 0.143)
      const d = s < 0.143 ? 0.143 * (accel ** 3 - 0.5 * accel ** 4) : s - 0.0715
      const cruise = d / 0.9285
      const t = 1 - (1 - cruise) ** 1.45
      path.getPointAt(t, eye)
      const reach = Math.min(16, Math.max(4, (1 - t) * length))
      path.getPointAt(Math.min(1, t + reach / length), look)
      look.z -= Math.max(0, 4 - (1 - t) * length)
      const turn = smooth((t - 0.42) / 0.39)
      const lift = smooth((t - 0.51) / 0.31) * (1 - smooth((t - 0.83) / 0.11))
      aim.set(x, floor + 2.15 + lift * 10.5, z - 13)
      look.y = eye.y + 0.3 + lift * 5.4
      look.lerp(aim, turn)
      cut.copy(from.aim).sub(from.eye).normalize().multiplyScalar(26).add(from.eye)
      now.eye.lerpVectors(from.eye, eye, drop)
      now.eye.y += Math.sin(drop * Math.PI) * 14
      now.aim.lerpVectors(cut, look, drop)
      now.aim.y += Math.sin(drop * Math.PI) * 9.5
      now.fov = MathUtils.lerp(from.fov, (portrait ? 83 : 66) - 10 * smooth((t - 0.84) / 0.16), drop)
      now.x = from.x * (1 - drop)
      now.y = from.y * (1 - drop)
    },
  }
}
