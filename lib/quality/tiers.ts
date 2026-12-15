export const tiers = {
  low: { dpr: 1, segments: 24, filler: 190, steps: 40, fps: 30, reflection: 0, calls: 90, tris: 400000 },
  medium: {
    dpr: 1.5,
    segments: 48,
    filler: 450,
    steps: 64,
    fps: 60,
    reflection: 384,
    calls: 160,
    tris: 1200000,
  },
  high: {
    dpr: 2,
    segments: 72,
    filler: 900,
    steps: 96,
    fps: 60,
    reflection: 640,
    calls: 250,
    tris: 2500000,
  },
}
export type Tier = keyof typeof tiers
export function autoTier(): Tier {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8
  return memory <= 4 || window.innerWidth < 700 || navigator.hardwareConcurrency < 5
    ? 'low'
    : window.devicePixelRatio > 2 || navigator.hardwareConcurrency < 10
      ? 'medium'
      : 'high'
}
