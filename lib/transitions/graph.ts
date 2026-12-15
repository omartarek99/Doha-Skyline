import type { View } from '@/lib/url/sync'
export const motion = {
  'city.flyTo': 2.4,
  'exit.toCity': 2.4,
  'building.portal': 2.8,
  'building.enter': 2,
  'floor.elevator': 2,
  'floor.xrayDrop': 1.6,
  'room.walk': 1.4,
  'room.next': 1,
  'room.window': 1.2,
  'reduced.crossfade': 0.4,
}
export type Move = keyof typeof motion
export function transition(a: View, b: View, reduce: boolean): Move {
  if (reduce) return 'reduced.crossfade'
  if (a.id && b.id && (a.id !== b.id || a.tower !== b.tower)) return 'building.portal'
  if (!b.id) return 'exit.toCity'
  if (!a.id) return 'city.flyTo'
  if (a.floor !== b.floor) {
    if (a.floor != null && b.floor != null) return 'floor.elevator'
    return (a.floor ?? b.floor) === 0 ? 'building.enter' : 'floor.xrayDrop'
  }
  if (a.room !== b.room) return a.room && b.room ? 'room.next' : 'room.walk'
  return 'room.window'
}
export function duration(move: Move, low: boolean, a: View, b: View) {
  if (move === 'floor.elevator')
    return Math.min(3, 1.2 + Math.abs((a.floor ?? 0) - (b.floor ?? 0)) * 0.046)
  return motion[move] * (low && move !== 'reduced.crossfade' ? 0.69 : 1)
}
export function smooth(x: number) {
  x = Math.min(1, Math.max(0, x))
  return x * x * x * (10 + x * (-15 + 6 * x))
}
