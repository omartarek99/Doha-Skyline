import { Assembly, finish as f, spin, type Finish } from './assembly'

// Each elevation has two inset glazed courts framed by stone piers. The
// transfer level and the entrance repeat the same crossed structural motif.
export function kempinski(g: Assembly) {
  const course = (y: number, top: number, overhang: number, m: Finish) => {
    g.box([0, (y + top) / 2, 0], [42 + overhang * 2, top - y, 36 + overhang * 2], m)
  }
  course(0, 0.65, 5.6, f.concrete)
  course(0.65, 14, -1, f.smoked)
  course(14, 108, -0.62, f.blue)
  course(108, 126, -1.2, f.smoked)
  course(126, 236, -0.62, f.blue)
  course(236, 244, -0.35, f.smoked)
  course(244, 251, 0.65, f.ivory)
  course(251, 252.62, 2.1, f.ivory)
  course(252.62, 253, 2.4, f.pearl)
  for (const y of [14, 107, 110, 123.8, 126, 235, 239, 243]) {
    course(y, y + 1, y === 14 ? 3 : 0.36, f.ivory)
    if (g.lod) course(y - 0.25, y, 0.5, f.gold)
  }
  for (let face = 0; face < 4; face++) {
    const a = (face * Math.PI) / 2,
      w = face % 2 ? 18 : 21,
      d = face % 2 ? 21 : 18
    const point = (x: number, y: number, z: number) => spin([x, y, d + z], a)
    const panel = (
      x: number,
      y: number,
      z: number,
      width: number,
      height: number,
      depth: number,
      m: Finish,
    ) => g.box(point(x, y, z), [width, height, depth], m, a)
    const brace = (x: number, x2: number, y: number, top: number, z: number, r: number, m: Finish) =>
      g.beam(point(x, y, z), point(x2, top, z), r, m)
    for (const [lo, hi] of [
      [14, 107],
      [126, 235],
    ]) {
      for (const side of [-1, 1]) {
        const pier = (u: number, width: number, z: number, m: Finish) =>
          panel(side * u * w, (lo + hi) / 2, z, width, hi - lo, 1.55, m)
        pier(0.924, 0.152 * w, -0.11, f.ivory)
        pier(0.437, 0.094 * w, 0.05, f.ivory)
        pier(0.595, 0.092 * w, 0.05, f.ivory)
        if (!g.lod) continue
        pier(0.313, 0.14, -0.58, f.steel)
        for (const x of [0.389, 0.486, 0.548, 0.644, 0.844, 0.989]) {
          panel(side * x * w, (lo + hi) / 2, 0.79, 0.135, hi - lo, 0.18, f.gold)
        }
        // Layered cusps over the centre bay.
        for (let j = 0; j < 5; j++) {
          const dz = 0.42 * j,
            x = (0.385 - 0.031 * j) * w
          panel(side * x, hi - 2.65 + dz, 0.14, 0.068 * w, 1.16 + j * 0.13, 1.32, f.ivory)
          brace(side * x, side * (x - 0.033 * w), hi - 3.24 + dz, hi - 2.82 + dz, 0.83, 0.125, f.gold)
        }
        for (const y of [hi - 1, lo + 1.1]) {
          panel(side * 0.744 * w, y, 0.07, w * 0.222, 0.82, 1.35, f.ivory)
          panel(side * 0.744 * w, (y + (y > hi - 3 ? hi : lo)) / 2, 0.12, 0.39, 1.4, 1.34, f.ivory)
        }
        panel(side * 0.12 * w, hi - 0.5, 0.1, 0.24 * w, 1, 1.51, f.ivory)
      }
      if (g.lod === 2) {
        for (let i = -4; i <= 4; i++)
          panel(i * w * 0.078, (lo + hi) / 2, -0.55, 0.103, hi - lo, 0.24, f.steel)
      }
    }
    for (const s of [-1, 1]) {
      panel(s * w * 0.921, 117.35, -0.35, 0.158 * w, 12.7, 2.5, f.ivory)
    }
    for (let i = 0; i < 4; i++) {
      const x = (i - 2) * 0.424 * w,
        end = x + 0.424 * w
      if (i) panel(x, 117.35, -0.17, 0.73, 12.7, 2.03, f.ivory)
      for (const s of [0, 1]) brace(x, end, 111 + s * 12.8, 123.8 - s * 12.8, 0.64, 0.37, f.ivory)
      if (g.lod) {
        panel((x + end) / 2, 117.4, -0.83, 0.32, 12.6, 0.9, f.steel)
        panel((x + end) / 2, 117.4, -0.74, end - x, 0.6, 0.85, f.steel)
        panel((x + end) / 2, 117.4, 0.91, 0.7, 0.7, 0.33, f.pearl)
      }
    }
    g.quad(
      point(-w - 0.61, 246, 0.61),
      point(w + 0.61, 246, 0.61),
      point(w + 2.2, 251, 2.2),
      point(-w - 2.2, 251, 2.2),
      f.ivory,
    )
    if (!g.lod) continue
    for (let i = 0; i < 12; i++) {
      const x = (i / 6 - 1) * w,
        step = w / 12
      brace(x, x + step, 244.24, 246, 0.73, 0.119, f.gold)
      brace(x + step, x + 2 * step, 246, 244.24, 0.73, 0.119, f.gold)
    }
    for (let i = -2; i <= 2; i++) {
      const x = i * w * 0.49
      panel(x, 7, 1, 2.45, 13.6, 3.7, f.ivory)
      for (let j = 0; j < 5; j++) {
        const y = 1.1 + 2.56 * j
        for (const s of [-1, 1]) brace(x - s * 1.21, x + s * 1.21, y, y + 2.48, 3, 0.125, f.gold)
      }
    }
    panel(0, 10, 2.65, 2 * w, 1, 1.1, f.pearl)
    for (let i = -6; i < 6; i++) {
      const x = (i * w) / 6
      brace(x, x + w / 6, 10.6, 14, 3, 0.195, f.ivory)
      brace(x, x + w / 6, 14, 10.6, 3, 0.195, f.ivory)
    }
    panel(0, 6.65, 4.2, 15, 0.61, 10, f.steel)
    panel(0, 6.85, 9.28, 15, 0.22, 0.25, f.pearl)
  }
}
