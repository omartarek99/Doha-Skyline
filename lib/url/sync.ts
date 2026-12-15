import { byId, type Lang } from '@/lib/data/load'
import { roomIds } from '@/lib/data/expand'
export type View = {
  page: 'city' | 'compare' | 'about' | 'building'
  id?: string
  tower?: number
  floor?: number
  room?: string
}
export const home: View = { page: 'city' }
export function building(id: string, tower = 0, floor?: number, room?: string): View {
  return { page: 'building', id, tower, floor, room }
}
export function href(v: View, lang: Lang) {
  const prefix = lang === 'ar' ? '/ar' : '/en'
  if (v.page !== 'building') return prefix + (v.page === 'city' ? '/' : '/' + v.page)
  const query = new URLSearchParams()
  if (v.tower) query.set('tower', byId(v.id)?.towers[v.tower]?.id || 'main')
  if (v.room) query.set('room', v.room)
  return prefix + '/b/' + v.id + (v.floor != null ? '/' + v.floor : '') + (query.size ? '?' + query : '')
}
export function parse(path: string, search = '') {
  const query = new URLSearchParams(search)
  const bits = path.split('/').filter(Boolean)
  const lang: Lang = bits[0] === 'ar' || query.get('lang') === 'ar' ? 'ar' : 'en'
  if (['ar', 'en'].includes(bits[0])) bits.shift()
  let view: View = home
  const [part, id, num] = bits
  if (part === 'compare' || part === 'about') view = { page: part }
  const b = byId(id)
  if (part === 'b' && b) {
    const tower = Math.max(
      0,
      b.towers.findIndex((t) => t.id === query.get('tower')),
    )
    const t = b.towers[tower]
    const floor = Number.isInteger(+num) && +num >= -1 && +num < t.floorCount ? +num : undefined
    const r = query.get('room')?.split(':').pop()?.replace('rev-restaurant', 'revolving')
    view = building(
      b.id,
      tower,
      floor,
      floor != null && r && roomIds(b, t, floor).includes(r) ? r : undefined,
    )
  }
  return { lang, view, time: ['day', 'golden', 'blue', 'night'].indexOf(query.get('t') || '') }
}
export function parent(v: View) {
  return v.room ? building(v.id!, v.tower, v.floor) : v.floor != null ? building(v.id!, v.tower) : home
}
