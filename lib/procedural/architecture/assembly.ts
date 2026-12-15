// Positions and UV distances are in metres. Every face has one finish so merged
// towers render in one pass, including the perforated skins and emissive strips.
export type V = [number, number, number]
export type P = [number, number]
export const tau = Math.PI * 2
export const finish = {
  blue: 1,
  smoked: 2,
  clear: 3,
  marine: 4,
  bronze: 5,
  suites: 6,
  ivory: 7,
  steel: 8,
  black: 9,
  gold: 10,
  concrete: 11,
  louvre: 12,
  amber: 13,
  pearl: 14,
  ice: 15,
  red: 16,
  screen: 17,
  perforated: 18,
  filigree: 19,
  core: 20,
  cable: 21,
  fire: 22,
  mesh: 23,
  sapphire: 24,
  etched: 25,
  balcony: 26,
  led: 27,
} as const
export type Finish = (typeof finish)[keyof typeof finish]
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export function between(a: V, b: V, t: number): V {
  return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
}
export const plus = (a: V, b: V, s = 1): V => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]
const unit = (a: V): V => {
  const l = Math.hypot(...a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
const cross = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
export function spin(p: V, angle: number): V {
  const c = Math.cos(angle),
    s = Math.sin(angle)
  return [p[0] * c + p[2] * s, p[1], p[2] * c - p[0] * s]
}
export type ShellData = {
  position: Float32Array
  uv: Float32Array
  index: Uint32Array
  finish?: Uint8Array
}

export class Assembly {
  private xyz: number[] = []
  private st: number[] = []
  private material: number[] = []
  private triangles: number[] = []
  // 0 is the city proxy. 1 and 2 are the mobile and full architectural meshes.
  constructor(readonly lod: 0 | 1 | 2) {}
  count(proxy: number, low: number, full: number) {
    return this.lod === 2 ? full : this.lod === 1 ? low : proxy
  }
  vertex(p: V, m: Finish, u: number, v = p[1]) {
    this.xyz.push(...p)
    this.st.push(u, v)
    return this.material.push(m) - 1
  }
  quad(a: V, b: V, c: V, d: V, m: Finish, u = 0, v = u + Math.hypot(b[0] - a[0], b[2] - a[2])) {
    const i = this.vertex(a, m, u)
    this.vertex(b, m, v)
    this.vertex(c, m, v)
    this.vertex(d, m, u)
    this.triangles.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  tri(a: V, b: V, c: V, m: Finish) {
    const i = this.vertex(a, m, a[0])
    this.vertex(b, m, b[0])
    this.vertex(c, m, c[0])
    this.triangles.push(i, i + 1, i + 2)
  }
  // A ruled patch with shared internal normals. Start a new one at hard creases.
  patch(nx: number, ny: number, fn: (u: number, v: number) => V, m: Finish, width: number, offset = 0) {
    for (let j = 0; j <= ny; j++) {
      for (let i = 0; i <= nx; i++) {
        const u = i / nx
        const k = this.vertex(fn(u, j / ny), m, offset + u * width)
        if (i && j) this.triangles.push(k - nx - 2, k - nx - 1, k, k - nx - 2, k, k - 1)
      }
    }
  }
  box(center: V, dims: V, m: Finish, angle = 0) {
    const [x, y, z] = dims.map((v) => v * 0.5)
    const p = (a: number, b: number, c: number) => plus(center, spin([a * x, b * y, c * z], angle))
    const a = p(-1, -1, 1),
      b = p(1, -1, 1),
      c = p(1, 1, 1),
      d = p(-1, 1, 1),
      e = p(-1, -1, -1),
      f = p(1, -1, -1),
      g = p(1, 1, -1),
      h = p(-1, 1, -1)
    this.quad(a, b, c, d, m)
    this.quad(b, f, g, c, m)
    this.quad(f, e, h, g, m)
    this.quad(e, a, d, h, m)
    this.quad(d, c, g, h, m)
    this.quad(e, f, b, a, m)
  }
  // Uncapped tube for struts, stanchions, handrails and lighting channels.
  beam(a: V, b: V, r: number, m: Finish, n = 4) {
    const axis = unit(plus(b, a, -1))
    const p = unit(cross(axis, Math.abs(axis[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])),
      q = cross(axis, p)
    for (let i = 0; i < n; i++) {
      const angle = ((i + 0.5) * tau) / n
      const v = plus(plus([0, 0, 0], p, r * Math.cos(angle)), q, r * Math.sin(angle))
      const k = this.vertex(plus(a, v), m, 0)
      this.vertex(plus(b, v), m, 1)
      const t = i === n - 1 ? k - 2 * i : k + 2
      this.triangles.push(k, t, t + 1, k, t + 1, k + 1)
    }
  }
  // Revolved wall with optional taper, elliptical plan, and offset at both ends.
  drum(
    y: number,
    top: number,
    r: number,
    r2: number,
    m: Finish,
    n = 32,
    x = 0,
    z = 0,
    depth = 1,
    x2 = x,
    z2 = z,
  ) {
    this.patch(
      n,
      1,
      (u, v) => {
        const a = (u - 0.5) * tau,
          rad = mix(r, r2, v)
        return [
          mix(x, x2, v) + Math.sin(a) * rad,
          mix(y, top, v),
          mix(z, z2, v) + Math.cos(a) * rad * depth,
        ]
      },
      m,
      Math.max(r, r2) * tau,
    )
  }
  disc(y: number, r: number, m: Finish, n = 32, x = 0, z = 0, depth = 1) {
    const c = this.vertex([x, y, z], m, x)
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n
      const k = this.vertex([x + r * Math.sin(a), y, z + r * Math.cos(a) * depth], m, i)
      this.triangles.push(c, k, i + 1 === n ? c + 1 : k + 1)
    }
  }
  finish(): ShellData {
    return {
      position: new Float32Array(this.xyz),
      uv: new Float32Array(this.st),
      index: new Uint32Array(this.triangles),
      finish: new Uint8Array(this.material),
    }
  }
}
