import { expose, transfer } from 'comlink'
import { shell } from './mesh'
import type { Tower } from '../data/schemas'
const functions = {
  build(t: Tower, segments: number, steps: number) {
    const data = shell(t, segments, steps)
    const buffers = [data.position.buffer, data.index.buffer, data.uv.buffer]
    if (data.finish) buffers.push(data.finish.buffer)
    return transfer(data, buffers)
  },
}
expose(functions)
export type WorkerApi = typeof functions
