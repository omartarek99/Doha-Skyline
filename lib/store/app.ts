import { finaleProgress } from '@/data/national-day'
import { tributeGroupSize, type Tribute, type TributeMessage } from '@/lib/tributes/types'
import { interiorsEnabled } from '@/lib/tour'
import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { byId, city, type Lang } from '@/lib/data/load'
import { building, href, home, parent, parse, type View } from '@/lib/url/sync'
import { autoTier, type Tier } from '@/lib/quality/tiers'
import { track } from '@/lib/analytics/events'
import { duration, transition, type Move } from '@/lib/transitions/graph'
export type Panel =
  | 'menu'
  | 'buildings'
  | 'settings'
  | 'time'
  | 'search'
  | 'keys'
  | 'lift'
  | 'plan'
  | 'nationalDay'
  | 'story'
  | 'tribute'
  | null
export type Shell = 'exterior' | 'xray' | 'explode' | 'signature'
export type Prefs = { quality: Tier | 'auto'; reduce: boolean; labels: boolean }
export type Trip = { from: View; to: View; move: Move; seconds: number; start: number }
type App = Prefs & {
  view: View
  lang: Lang
  panel: Panel
  progress: number
  tribute: Tribute | null
  playing: boolean
  time: number | null
  win: boolean
  trip: Trip | null
  shell: Shell
  ready: 'boot' | 'webgl' | 'fallback'
  tier: Tier
  hover: string | null
  sound: boolean
  notice: string
}
export const useApp = create<App>()(
  subscribeWithSelector((): App => ({
    view: home,
    lang: 'en',
    panel: null,
    progress: 0,
    tribute: null,
    playing: false,
    time: null,
    win: false,
    trip: null,
    shell: 'exterior',
    ready: 'boot',
    tier: 'medium',
    quality: 'auto',
    reduce: false,
    labels: true,
    hover: null,
    sound: false,
    notice: '',
  })),
)
export const read = useApp.getState,
  set = useApp.setState
export function beat(p: number) {
  return city.beats.reduce((ix, a, i) => (a <= p ? i : ix), 0)
}
export function filmTime(p: number) {
  const rail = city.rails
  let i = 1
  while (i < rail.length - 1 && rail[i][0] < p) i++
  const a = rail[i - 1],
    b = rail[i]
  return a[7] + ((b[7] - a[7]) * (p - a[0])) / (b[0] - a[0])
}
let follow: ReturnType<typeof setTimeout> | undefined
export function followSearch(dest: View) {
  const current = read()
  if (!dest.id || !dest.room || dest.floor == null || current.reduce || current.ready === 'fallback') {
    go(dest)
    return
  }
  const steps: View[] = []
  if (current.view.id !== dest.id || current.view.tower !== dest.tower)
    steps.push(building(dest.id, dest.tower))
  if (steps.length || current.view.floor !== dest.floor)
    steps.push(building(dest.id, dest.tower, dest.floor))
  steps.push(dest)
  function visit(index: number) {
    go(steps[index], index > 0)
    if (index + 1 < steps.length)
      follow = setTimeout(() => visit(index + 1), (read().trip?.seconds ?? 0) * 1000 + 100)
  }
  visit(0)
}
export function panel(p: Panel) {
  if (!interiorsEnabled && (p === 'lift' || p === 'plan')) return
  clearTimeout(follow)
  set({ panel: read().panel === p ? null : p, playing: false, hover: null })
}
export function pref(p: Partial<Prefs>) {
  const now = { ...read(), ...p }
  const { quality, reduce, labels } = now
  const tier = quality === 'auto' ? autoTier() : quality
  set({ quality, reduce, labels, tier, ...(reduce ? { playing: false } : {}) })
  try {
    localStorage.setItem('doha:prefs', JSON.stringify({ quality, reduce, labels }))
  } catch {}
  if (p.quality) track('quality_tier', quality)
}
export function tod(n: number | null) {
  set({ time: n })
  track('time_of_day_changed', n ?? -1)
}
export function seek(p: number) {
  set({ progress: Math.max(0, Math.min(1, p)), playing: false, panel: null, hover: null, tribute: null })
}
export function flyTributes(messages: TributeMessage[], show = false) {
  if (!messages.length) return
  if (read().view.page !== 'city') go(home)
  set({
    progress: finaleProgress,
    playing: false,
    panel: null,
    hover: null,
    time: null,
    tribute: {
      messages: show ? messages : messages.slice(0, tributeGroupSize),
      start: performance.now(),
      show,
    },
  })
}
export function showFinale() {
  seek(finaleProgress)
  set({ time: null })
}
export function play() {
  if (read().playing) {
    set({ playing: false })
    return
  }
  if (read().progress >= 0.999) seek(0)
  set({ playing: true, panel: null })
}
export function go(next: View, replace = false, restore = false) {
  if (!interiorsEnabled && next.id && next.floor != null) next = building(next.id, next.tower)
  clearTimeout(follow)
  const { view, lang, progress, reduce, tier } = read()
  if (!restore) {
    const current = window.history.state
    history.replaceState({ ...current, progress }, '', location.href)
    history[replace ? 'replaceState' : 'pushState']({ progress }, '', href(next, lang))
  }
  const changed = href(next, lang) !== href(view, lang)
  const move = transition(view, next, reduce)
  const trip = changed
    ? {
        from: view,
        to: next,
        move,
        seconds: duration(move, tier === 'low', view, next),
        start: performance.now(),
      }
    : null
  set({
    view: next,
    tribute: null,
    trip,
    win: false,
    panel: null,
    hover: null,
    playing: false,
    shell: 'exterior',
  })
  if (next.id)
    track(next.room ? 'room_open' : next.floor != null ? 'floor_open' : 'building_open', next.id)
  if (next.page === 'compare') track('compare_open', 1)
}
export function back() {
  const s = read()
  if (s.panel) set({ panel: null })
  else if (s.tribute) set({ tribute: null })
  else if (s.win) windowView()
  else if (s.shell !== 'exterior') set({ shell: 'exterior' })
  else if (s.view.page !== 'city') go(parent(s.view))
  else seek(0)
}
export function windowView() {
  const { view, reduce } = read()
  if (!view.room) return
  const move = transition(view, view, reduce)
  set({
    win: !read().win,
    trip: {
      from: view,
      to: view,
      move,
      seconds: duration(move, false, view, view),
      start: performance.now(),
    },
  })
}
export function floorStep(step: number) {
  const { view: v } = read(),
    b = byId(v.id)
  if (!b) return
  const n = Math.min(b.towers[v.tower || 0].floorCount - 1, Math.max(-1, (v.floor ?? -1) + step))
  go(building(b.id, v.tower, n))
}
export function locationChange(initial = false) {
  const { view: parsed, lang, time } = parse(location.pathname, location.search)
  const view =
    !interiorsEnabled && parsed.id && parsed.floor != null ? building(parsed.id, parsed.tower) : parsed
  if (initial) {
    let saved: Partial<Prefs> = {}
    try {
      saved = JSON.parse(localStorage.getItem('doha:prefs') || '{}')
    } catch {}
    pref({ reduce: matchMedia('(prefers-reduced-motion: reduce)').matches, ...saved })
    set({ lang, view, time: time < 0 ? null : time, progress: history.state?.progress || 0 })
  } else {
    set({ lang, progress: history.state?.progress ?? read().progress })
    go(view, false, true)
  }
}
export function language() {
  clearTimeout(follow)
  const lang = read().lang === 'en' ? 'ar' : 'en'
  history.pushState({ progress: read().progress }, '', href(read().view, lang))
  set({ lang, panel: null })
}
let timeout: ReturnType<typeof setTimeout>
export function toast(notice: string) {
  set({ notice })
  clearTimeout(timeout)
  timeout = setTimeout(() => set({ notice: '' }), 2600)
}
