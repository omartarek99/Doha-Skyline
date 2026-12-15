'use client'
import { nationalDay } from '@/data/national-day'
import { TributeScreen } from './ui/NationalDay'
import { interiorsEnabled } from '@/lib/tour'
import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { byId, city, strings, catalog, type Lang } from '@/lib/data/load'
import { building, parse } from '@/lib/url/sync'
import {
  back,
  beat,
  floorStep,
  go,
  locationChange,
  panel,
  play,
  read,
  seek,
  set,
  tod,
  useApp,
  windowView,
} from '@/lib/store/app'
import { track } from '@/lib/analytics/events'
import { Header } from './ui/Header'
import { Hero, Poster } from './ui/City'
import { Building } from './ui/Building'
import { About, Comparison, Panels } from './ui/Panels'
import { visitRoom } from './ui/common'
import { startSound } from './sound'
const CanvasRoot = dynamic(() => import('./canvas/CanvasRoot'), { ssr: false })
function keyboard(e: KeyboardEvent) {
  const s = read(),
    v = s.view,
    key = e.key.toLowerCase()
  if (key === 'k' && (e.metaKey || e.ctrlKey)) {
    e.preventDefault()
    panel('search')
    return
  }
  if (s.panel || e.altKey || e.metaKey || e.ctrlKey || e.target instanceof HTMLInputElement) return
  const step = key === 'arrowup' || key === 'arrowleft' ? -1 : 1
  if (key === 'escape') back()
  else if (s.tribute && (key.startsWith('arrow') || key === ' ')) {
    e.preventDefault()
    return
  } else if (key === '?') panel('keys')
  else if (key === 't') tod((Math.round(s.time ?? 1) + 1) % 4)
  else if (key === 'c') go(v.page === 'compare' ? { page: 'city' } : { page: 'compare' })
  else if (v.page === 'city' && key.startsWith('arrow'))
    seek(city.beats[Math.max(0, Math.min(6, beat(s.progress) + step))])
  else if (v.page === 'city' && key === ' ' && !(e.target instanceof HTMLButtonElement)) play()
  else if (!v.id || !interiorsEnabled) return
  else if (key === 'e') panel('lift')
  else if (key === 'v') windowView()
  else if (key === 'arrowup' || key === 'arrowdown') floorStep(-step)
  else if (key === 'arrowright' || key === 'arrowleft') visitRoom(step)
  else if (key === 'enter' && !(e.target instanceof HTMLButtonElement))
    go(building(v.id, v.tower, v.floor ?? 0))
  else return
  e.preventDefault()
}
function controls() {
  let scroll = 0,
    contact = 0,
    started = false,
    frame = 0,
    p = 0,
    lastTick = 0,
    last = 0
  let sum = 0,
    lastStep = 0
  const exteriorStep = (dy: number) => {
    const a = read(),
      now = performance.now()
    if (a.panel || !a.view.id || a.view.floor != null || now - lastStep < 540) return
    sum += dy
    if (Math.abs(sum) < 55) return
    const order: (typeof a.shell)[] = interiorsEnabled
      ? ['exterior', 'signature', 'xray', 'explode']
      : ['exterior', 'signature']
    const k = order.indexOf(a.shell) + Math.sign(sum)
    sum = 0
    lastStep = now
    if (k >= order.length) {
      if (interiorsEnabled) panel('lift')
    } else if (k >= 0) set({ shell: order[k] })
  }
  const advance = (amount: number) => {
    const s = read()
    if (s.panel || s.tribute || s.view.page !== 'city') return
    if (s.reduce) {
      const now = performance.now()
      if (now - last < 380) return
      last = now
      seek(city.beats[Math.min(6, Math.max(0, beat(s.progress) + Math.sign(amount)))])
      return
    }
    set({ playing: false, tribute: null })
    if (!frame) {
      p = s.progress
      lastTick = performance.now()
    }
    p = Math.min(1, Math.max(0, p + amount / 4200))
    if (p > 0.01 && p < 0.085 && amount > 0) p = 0.085
    if (p < 0.08 && amount < 0) p = 0
    if (!frame) frame = requestAnimationFrame(tick)
  }
  const tick = (now: number) => {
    const damping = 1 - Math.exp(-8.4 * Math.min(0.08, Math.max(0.001, (now - lastTick) / 1000)))
    lastTick = now
    const s = read()
    if (s.playing || s.tribute || s.panel || s.view.id || s.view.page !== 'city') {
      frame = 0
      return
    }
    const d = p - s.progress
    if (Math.abs(d) < 0.0006) {
      seek(p)
      frame = 0
      return
    }
    set({ progress: s.progress + d * damping })
    frame = requestAnimationFrame(tick)
  }
  const wheel = (e: WheelEvent) => {
    if (read().tribute && !read().panel) {
      e.preventDefault()
      return
    }
    if (read().panel || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
    if (read().view.id) {
      exteriorStep(e.deltaY)
      return
    }
    if (read().view.page !== 'city') return
    e.preventDefault()
    advance(e.deltaY * (e.deltaMode === 1 ? 32 : 1))
  }
  const start = (e: TouchEvent) => {
    started = !read().tribute && e.touches.length === 1 && !(e.target as Element)?.closest('dialog')
    contact = e.touches[0].clientY
    scroll = contact
  }
  const move = (e: TouchEvent) => {
    if (!started || e.touches.length !== 1 || read().view.page !== 'city' || read().panel) return
    const y = e.touches[0].clientY
    if (Math.abs(contact - y) > 8) {
      advance((scroll - y) * 2.6)
      scroll = y
    }
  }
  const pop = () => locationChange()
  window.addEventListener('wheel', wheel, { passive: false })
  window.addEventListener('keydown', keyboard)
  window.addEventListener('touchstart', start, { passive: true })
  window.addEventListener('touchmove', move, { passive: true })
  window.addEventListener('popstate', pop)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('wheel', wheel)
    window.removeEventListener('keydown', keyboard)
    window.removeEventListener('touchstart', start)
    window.removeEventListener('touchmove', move)
    window.removeEventListener('popstate', pop)
  }
}
function HoverName() {
  const hover = useApp((s) => s.hover),
    lang = useApp((s) => s.lang),
    show = useApp((s) => s.view.page === 'city' && s.labels && s.progress > 0.04 && !s.panel)
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const el = document.getElementById('landmark-name')
      if (el)
        el.style.transform =
          'translate(' +
          Math.min(e.clientX + 16, innerWidth - el.offsetWidth - 12) +
          'px,' +
          Math.max(12, e.clientY - 42) +
          'px)'
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])
  return show && hover ? (
    <span id="landmark-name" className="glass">
      {byId(hover)?.name[lang]}
    </span>
  ) : null
}
function Film() {
  const playing = useApp((s) => s.playing)
  useEffect(() => {
    if (!playing) return
    let alive = true,
      stop: () => void = () => {}
    import('gsap').then(({ gsap }) => {
      if (!alive) return
      const cursor = { value: read().progress }
      let milestone = Math.floor(cursor.value * 4)
      const tween = gsap.to(cursor, {
        value: 1,
        duration: (1 - cursor.value) * 60,
        ease: 'none',
        onUpdate: () => {
          if (Math.floor(cursor.value * 4) > milestone) track('film_progress', ++milestone * 25)
          set({ progress: cursor.value })
        },
        onComplete: () => set({ playing: false }),
      })
      stop = () => {
        tween.kill()
      }
    })
    return () => {
      alive = false
      stop()
    }
  }, [playing])
  return null
}
function Veil() {
  const trip = useApp((s) => s.trip),
    lang = useApp((s) => s.lang)
  const [floor, change] = useState(0)
  useEffect(() => {
    if (!trip) return
    const timer = setTimeout(() => {
      if (read().trip === trip) set({ trip: null })
    }, trip.seconds * 1000)
    if (trip.move !== 'floor.elevator') return () => clearTimeout(timer)
    const from = trip.from.floor || 0,
      to = trip.to.floor || 0
    change(from)
    const tick = setInterval(() => {
      const u = Math.min(
        1,
        Math.max(0, ((performance.now() - trip.start) / 1000 / trip.seconds - 0.2) / 0.6),
      )
      change(Math.round(from + (to - from) * u * u * (3 - 2 * u)))
    }, 45)
    return () => {
      clearInterval(tick)
      clearTimeout(timer)
    }
  }, [trip])
  if (!trip) return null
  const lift = trip.move === 'floor.elevator'
  if (!lift && !['building.portal', 'reduced.crossfade'].includes(trip.move)) return null
  return (
    <div
      key={trip.start}
      className={'veil ' + (lift ? 'lift-doors' : trip.move === 'building.portal' ? 'cloud' : 'fade')}
      style={{ animationDuration: trip.seconds + 's' }}
    >
      {lift && (
        <span>
          {strings[lang].level}
          <b>{floor}</b>
        </span>
      )}
    </div>
  )
}
export default function Experience({ initialLang }: { initialLang: Lang }) {
  const path = usePathname()
  if (/^\/(?:en\/|ar\/)?keepsake\//.test(path || '')) return null
  return <Tour initialLang={initialLang} />
}

function Tour({ initialLang }: { initialLang: Lang }) {
  const path = usePathname()
  const [mounted, mount] = useState(false)
  const tribute = useApp((s) => s.tribute)
  const popup = useApp((s) => s.panel),
    lang = useApp((s) => s.lang),
    view = useApp((s) => s.view),
    notice = useApp((s) => s.notice),
    reduce = useApp((s) => s.reduce),
    sound = useApp((s) => s.sound),
    ready = useApp((s) => s.ready)
  const l = mounted ? lang : initialLang,
    c = strings[l],
    v = mounted ? view : parse(path || '/').view
  const b = byId(v.id)
  const text = [
    b ? b.name[l] : v.page === 'city' ? nationalDay[l].title : v.page === 'about' ? c.about : c.compare,
    v.floor == null ? '' : c.level + ' ' + v.floor,
    v.room ? catalog[v.room].name[l] : '',
  ]
    .filter(Boolean)
    .join(' · ')
  useEffect(() => {
    locationChange(true)
    mount(true)
    const stop = controls()
    document.body.classList.add('live')
    return () => {
      stop()
      document.body.classList.remove('live')
    }
  }, [])
  useEffect(() => {
    document.documentElement.lang = l
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'
    if (mounted) document.title = text + (v.page === 'city' ? '' : ' · ' + c.brand)
  }, [l, text, c.brand, mounted, v.page])
  useEffect(() => {
    if (sound) return startSound()
  }, [sound])
  return (
    <main
      className={
        'experience edition ' +
        v.page +
        (tribute ? ' tribute-flight' : '') +
        (reduce ? ' steady' : '') +
        (v.floor != null ? ' interior' : '')
      }
      data-ready={ready}
    >
      <CanvasRoot />
      <HoverName />
      <Poster />
      <div className="shade" />
      {!tribute && <Header />}
      {v.page === 'city' ? (
        tribute ? (
          <TributeScreen tribute={tribute} fallback={ready === 'fallback'} />
        ) : (
          <Hero />
        )
      ) : v.page === 'compare' ? (
        <Comparison />
      ) : v.page === 'about' ? (
        <About />
      ) : mounted ? (
        <Building />
      ) : null}
      {popup && <Panels key={popup} id={popup} />}
      <Film />
      <Veil />
      <div className="sr" aria-live="polite" aria-atomic="true">
        {text}
      </div>
      {notice && (
        <div className="toast glass" role="status">
          {notice}
        </div>
      )}
      {ready === 'fallback' && <div className="fallback">{c.fallback}</div>}
    </main>
  )
}
