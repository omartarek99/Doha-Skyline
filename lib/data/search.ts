import { interiorsEnabled } from '@/lib/tour'
import { sites, catalog, city, strings, type Lang } from './load'
import { roomIds, levels, highlights } from './expand'
import { building } from '@/lib/url/sync'
function clean(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u064b-\u065f]/g, '')
    .replace(/[-,:]/g, ' ')
    .trim()
}
function fuzzy(word: string, token: string) {
  if (word.length < 4 || Math.abs(word.length - token.length) > 1) return false
  for (let i = 0; i < word.length; i++) {
    if (word[i] !== token[i])
      return (
        word.slice(i + 1) === token.slice(i) ||
        word.slice(i) === token.slice(i + 1) ||
        word.slice(i + 1) === token.slice(i + 1)
      )
  }
  return true
}
type Result = {
  view: ReturnType<typeof building>
  name: string
  label: string
  keywords: string
  featured: boolean
}
export function index(l: Lang, includeInteriors = interiorsEnabled) {
  const rows: Result[] = [],
    c = strings[l]
  for (const b of sites) {
    const prefix = clean(
      b.name.en + ' ' + b.name.ar + ' ' + Object.values(city.districts[b.district]).join(' '),
    )
    rows.push({
      view: building(b.id),
      name: b.name[l],
      label: city.districts[b.district][l],
      keywords: prefix + ' ' + clean(b.id),
      featured: true,
    })
    if (!includeInteriors) continue
    b.towers.forEach((t, k) => {
      const stops = highlights(b, t)
      for (const n of levels(t))
        for (const id of roomIds(b, t, n)) {
          const room = catalog[id],
            level = c.level + ' ' + n
          rows.push({
            view: building(b.id, k, n, id),
            name: room.name[l],
            label:
              b.name[l] +
              ' · ' +
              (b.towers.length > 1 ? String.fromCharCode(65 + k) + ' · ' : '') +
              level,
            keywords: prefix + ' ' + clean(room.name.en + ' ' + room.name.ar + ' ' + level + ' ' + id),
            featured: stops.includes(n),
          })
        }
    })
  }
  return rows
}
export function search(list: Result[], q: string) {
  if (!q.trim()) return list.filter((o) => o.view.floor == null)
  const terms = clean(q).split(/\s+/)
  const match = list.filter((o) =>
    terms.every((p) => (/^\d+$/.test(p) ? o.view.floor === +p : o.keywords.includes(p))),
  )
  const results = match.length
    ? match
    : list.filter((o) =>
        terms.every((t) => o.keywords.split(' ').some((w) => fuzzy(t, w) || w.includes(t))),
      )
  const rank = (r: Result) =>
    (r.view.floor == null ? 8 : 0) + (r.featured ? 3 : 0) + (clean(r.name).includes(clean(q)) ? 4 : 0)
  const sorted = results.sort((a, b) => rank(b) - rank(a))
  const seen = new Set<string>()
  const distinct = sorted.filter((o) => {
    const k = o.view.id + '-' + o.view.room
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
  return [...distinct, ...sorted.filter((v) => !distinct.includes(v))].slice(0, 50)
}
