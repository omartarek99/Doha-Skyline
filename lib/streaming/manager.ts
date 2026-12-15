import { BufferAttribute, BufferGeometry } from 'three'
import { wrap, releaseProxy } from 'comlink'
import type { WorkerApi } from '@/lib/procedural/worker'
import { shell, type ShellData } from '@/lib/procedural/mesh'
import type { Tower } from '@/lib/data/schemas'
export function geometry(data: ShellData) {
  const geo = new BufferGeometry()
  geo.setAttribute('position', new BufferAttribute(data.position, 3))
  geo.setAttribute('uv', new BufferAttribute(data.uv, 2))
  if (data.finish) geo.setAttribute('finish', new BufferAttribute(data.finish, 1))
  geo.setIndex(new BufferAttribute(data.index, 1))
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}
export class Generator {
  private worker = new Worker(new URL('../procedural/worker.ts', import.meta.url))
  private api = wrap<WorkerApi>(this.worker)
  closed = false
  async produce(t: Tower, n: number, steps: number) {
    try {
      return await this.api.build(t, n, steps)
    } catch {
      return shell(t, n, steps)
    }
  }
  close() {
    this.closed = true
    this.api[releaseProxy]()
    this.worker.terminate()
  }
}
export class Lru<T> {
  private cache = new Map<string, T>()
  constructor(
    private limit: number,
    private dispose: (t: T) => void,
  ) {}
  get(key: string, create: () => T) {
    let item = this.cache.get(key)
    if (item === undefined) item = create()
    this.cache.delete(key)
    this.cache.set(key, item)
    if (this.cache.size > this.limit) {
      const old = this.cache.keys().next().value!
      this.dispose(this.cache.get(old)!)
      this.cache.delete(old)
    }
    return item
  }
  clear() {
    this.cache.forEach(this.dispose)
    this.cache.clear()
  }
}
