import * as T from 'three'
import { city } from '../data/load'
import type { Tier } from '../quality/tiers'
import { random } from './shape'
import { shore } from './mesh'

// A periodic slope field. Integer frequencies keep all four edges seamless.
// Filtering smaller ripples through mipmaps avoids shimmer at grazing angles.
export function windTexture() {
  const n = 128,
    rnd = random(823)
  const pixels = new Uint8Array(n * n * 4)
  const table = Float32Array.from({ length: n }, (_, i) => Math.sin((i * 2 * Math.PI) / n))
  const modes = Array.from({ length: 32 }, (_, i) => {
    const r = 2 + i * 0.85,
      theta = rnd() * Math.PI
    return {
      dx: Math.round(Math.cos(theta) * r),
      dz: Math.round(Math.sin(theta) * r),
      phase: Math.floor(rnd() * n),
      gain: 1 / Math.pow(r, 1.16),
    }
  })
  for (let z = 0; z < n; z++)
    for (let x = 0; x < n; x++) {
      let dx = 0,
        dz = 0
      for (const m of modes) {
        const wave = table[(x * m.dx + z * m.dz + m.phase) & (n - 1)] * m.gain
        dx += wave * m.dx
        dz += wave * m.dz
      }
      const j = 4 * (z * n + x)
      pixels[j] = T.MathUtils.clamp(128 + dx * 19, 0, 255)
      pixels[j + 1] = T.MathUtils.clamp(128 + dz * 19, 0, 255)
      pixels[j + 2] = 0
      pixels[j + 3] = 255
    }
  const tex = new T.DataTexture(pixels, n, n, T.RGBAFormat)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

// Near the quay there are enough vertices to displace the water. Offshore,
// spacing increases with depth and the fragment normals carry the fine waves.
export function gulf(tier: Tier) {
  const geo = new T.BufferGeometry()
  const nx = tier === 'low' ? 240 : 490,
    nz = tier === 'low' ? 24 : 48
  const xyz = [],
    uv = [],
    tri = []
  for (let i = 0; i <= nx; i++) {
    const x = 5800 * (i / nx - 0.5),
      coast = shore(city.coast, x)
    for (let j = 0; j <= nz; j++) {
      const t = j / nz
      const d = j === nz ? 5000 : 45 * t + 1200 * t ** 2.72
      const k = xyz.length / 3
      xyz.push(x, 0, coast + d - 1.52)
      uv.push(x, d)
      if (i && j) tri.push(k - nz - 2, k - nz - 1, k, k - nz - 2, k, k - 1)
    }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(tri)
  return geo
}
