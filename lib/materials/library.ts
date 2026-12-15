import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export type V = [number, number, number]
export class Batch {
  parts: T.BufferGeometry[] = []
  add(source: T.BufferGeometry, p: V, d: V, color: string, rotation: V = [0, 0, 0]) {
    const g = source.index ? source.toNonIndexed() : source
    if (g !== source) source.dispose()
    g.deleteAttribute('uv')
    g.scale(...d)
      .rotateX(rotation[0])
      .rotateZ(rotation[2])
      .rotateY(rotation[1])
      .translate(...p)
    const tint = new T.Color(color),
      col = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < col.length; i += 3) tint.toArray(col, i)
    g.setAttribute('color', new T.BufferAttribute(col, 3))
    this.parts.push(g)
  }
  box(p: V, d: V, color: string, y = 0) {
    this.add(new T.BoxGeometry(), p, d, color, [0, y, 0])
  }
  soft(p: V, d: V, color: string, r = 0.08, y = 0) {
    this.add(new RoundedBoxGeometry(...d, 2, r), p, [1, 1, 1], color, [0, y, 0])
  }
  cylinder(p: V, rx: number, height: number, color: string, segments = 16, rz = rx) {
    this.add(new T.CylinderGeometry(1, 1, 1, segments), p, [rx, height, rz], color)
  }
  join() {
    const g = mergeGeometries(this.parts)
    this.parts.forEach((part) => part.dispose())
    this.parts = []
    return g
  }
}
export function slab(ring: [number, number][], height: number) {
  const shape = new T.Shape(ring.map(([x, z]) => new T.Vector2(x, -z)))
  return new T.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false }).rotateX(-Math.PI * 0.5)
}
export function colored() {
  return new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.62,
    metalness: 0.13,
    side: T.DoubleSide,
  })
}
export function disposeTree(obj: T.Object3D) {
  const materials = new Set<T.Material>()
  obj.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.geometry.dispose()
      if (o instanceof T.InstancedMesh) o.dispose()
      if (Array.isArray(o.material)) o.material.forEach((m) => materials.add(m))
      else materials.add(o.material)
    }
  })
  materials.forEach((m) => m.dispose())
}
