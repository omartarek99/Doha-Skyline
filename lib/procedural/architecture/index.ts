import type { Tower } from '../../data/schemas'
import { Assembly } from './assembly'
import { aspire, doha } from './round'
import { kempinski } from './kempinski'
import { mana } from './mana'
import { palm } from './palm'
import { trade } from './trade'
import { katara } from './katara'

const builders = { aspire, 'burj-doha': doha, kempinski, 'al-mana': mana, palm, trade, katara }
export function architecture(t: Tower, lod: 0 | 1 | 2) {
  if (!t.model) throw new Error('Missing architectural model')
  const g = new Assembly(lod)
  builders[t.model](g, t)
  return g.finish()
}
