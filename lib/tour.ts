import type { Tower } from './data/schemas'
import { smooth } from './transitions/graph'

// The two short arrivals stop in entrance halls. The independent, explorable
// floor generator stays dormant until replacement floor examples are ready.
export const interiorsEnabled = false
export const arrivalSeconds = 15.5
export function entryGate(t: Tower) {
  if (t.model === 'burj-doha') return { x: 0, z: 22.28, floor: 0.94 }
  if (t.model === 'katara') return { x: t.params.sign * 76 - t.offset[0], z: 33.9, floor: 0.53 }
  return null
}
export function arrivalProgress(start: number | null, reduce: boolean) {
  return start === null
    ? 0
    : reduce
      ? 1
      : Math.min(1, Math.max(0, (performance.now() - start) / (arrivalSeconds * 1000)))
}
export const doorOpen = (progress: number) => smooth((progress - 0.774) / 0.087)
