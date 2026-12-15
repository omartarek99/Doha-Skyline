// A quiet synthesized surf bed. Only created in response to a user gesture.
export function startSound() {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.setValueAtTime(0.001, ctx.currentTime)
  master.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 1.4)
  master.connect(ctx.destination)
  const noise = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate)
  const channel = noise.getChannelData(0)
  for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1
  const surf = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter()
  surf.buffer = noise
  surf.loop = true
  filter.frequency.value = 540
  const tide = ctx.createOscillator(),
    depth = ctx.createGain()
  tide.frequency.value = 0.105
  depth.gain.value = 380
  tide.connect(depth).connect(filter.frequency)
  tide.start()
  surf.connect(filter).connect(master)
  surf.start()
  for (const hz of [110, 164.8, 220.1, 277.18, 329.57]) {
    const sine = ctx.createOscillator(),
      level = ctx.createGain()
    sine.frequency.value = hz
    level.gain.value = 3 / hz
    sine.connect(level).connect(master)
    sine.start()
  }
  void ctx.resume()
  return () => {
    master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08)
    setTimeout(() => void ctx.close(), 600)
  }
}
