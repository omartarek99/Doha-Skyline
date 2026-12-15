export type TributeMessage = {
  id: string
  name: string
  message: string
  createdAt: string
}

export type Tribute = {
  messages: TributeMessage[]
  start: number
  show?: boolean
}

export const tributeGroupSize = 6
export const tributeDuration = 21_000
export const nameLimit = 36
export const messageLimit = 72

export function tributePhase(start: number, delay = 0) {
  return Math.min(1, Math.max(0, (performance.now() - start - delay - 680) / tributeDuration))
}
