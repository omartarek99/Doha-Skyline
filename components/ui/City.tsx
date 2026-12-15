import { useEffect, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Plane,
  Sparkles,
  ArrowUpRight,
  Play,
  Pause,
  Maximize,
  Minimize,
  Mouse,
  Hand,
  RotateCcw,
} from 'lucide-react'
import { nationalDay } from '@/data/national-day'
import { QatarFlag } from './NationalDay'
import type { TributeMessage } from '@/lib/tributes/types'
import { city } from '@/lib/data/load'
import {
  beat,
  flyTributes,
  panel,
  play,
  seek,
  showFinale,
  toast,
  useApp,
} from '@/lib/store/app'
import { Icon, useText } from './common'
export function Poster() {
  const poster = useApp(
    (s) => s.view.page === 'city' && s.progress < 0.042 && (s.time === 1 || s.time === null),
  )
  const fallback = useApp((s) => s.ready === 'fallback')
  const site = useApp((s) => s.view.id)
  const url = fallback && site ? '/img/fallback/' + site : '/gulf'
  return (
    <div
      aria-hidden={!poster && !fallback}
      className={'poster ' + (poster || fallback ? 'visible ' : '') + (fallback ? 'still' : '')}
    >
      <div className={fallback && site ? 'cover baked' : 'cover'}>
        <picture>
          <source srcSet={url + '.avif'} type="image/avif" />
          <img alt="" src={url + '.webp'} fetchPriority="high" />
        </picture>
      </div>
    </div>
  )
}
export function Hero() {
  const { c, l } = useText()
  const index = useApp((s) => beat(s.progress)),
    playing = useApp((s) => s.playing),
    end = useApp((s) => s.progress >= 0.999)
  const copy = nationalDay[l]
  const [loadingFinale, setLoadingFinale] = useState(false)
  async function watchFinale() {
    if (loadingFinale) return
    setLoadingFinale(true)
    try {
      const messages: TributeMessage[] = []
      const seen = new Set<string>()
      let offset: number | null = 0
      while (offset !== null) {
        const response = await fetch('/api/tributes?all=1&offset=' + offset, { cache: 'no-store' })
        if (!response.ok) throw new Error('Tributes unavailable')
        const page = (await response.json()) as { messages: TributeMessage[]; nextOffset: number | null }
        for (const message of page.messages) {
          if (!seen.has(message.id)) {
            seen.add(message.id)
            messages.push(message)
          }
        }
        offset = page.nextOffset
      }
      if (messages.length) flyTributes(messages, true)
      else showFinale()
    } catch {
      showFinale()
      toast(copy.unavailable)
    } finally {
      setLoadingFinale(false)
    }
  }
  const start = index === 0
  const finale = index === 6
  return (
    <>
      <section
        key={index}
        className={'hero reveal ' + (start ? 'opening' : 'chapter') + (index === 6 ? ' last' : '')}
      >
        {start && (
          <div className="school-identity">
            <img src="/school-logo.webp" alt="" width="54" height="54" />
            <div>
              <strong lang="ar" dir="rtl">مدرسة معاذ بن جبل الابتدائية للبنين</strong>
              <span lang="en" dir="ltr">Muadh Bin Jabal Primary School for Boys</span>
              <strong className="school-department" lang="ar" dir="rtl">قسم الرياضيات</strong>
              <span lang="en" dir="ltr">Mathematics Department</span>
            </div>
          </div>
        )}
        {start && (
          <div className="eyebrow">
            <QatarFlag />
            <span>{copy.date}</span>
          </div>
        )}
        {start ? (
          <h1>
            {l === 'en' ? (
              <>
                Qatar
                <br />
                <em>National Day</em>
              </>
            ) : (
              <>
                <span className="national-motto">أنتم ذخر الوطن</span>
                <span className="national-motto-subtitle">اليوم الوطني لدولة قطر</span>
              </>
            )}
          </h1>
        ) : (
          <h1>{c.chapters[index]}</h1>
        )}
        {start && <p>{copy.instructions}</p>}
        <div className="hero-actions">
          {start || finale ? (
            <button className="primary edition-primary" onClick={() => panel('tribute')}>
              <Plane />
              {copy.tribute}
            </button>
          ) : (
            <button className="primary" onClick={() => seek(0.8)}>
              {c.skip}
              <ArrowRight />
            </button>
          )}
          <button className="film" onClick={play}>
            <span>
              {playing ? (
                <Pause fill="currentColor" />
              ) : end ? (
                <RotateCcw />
              ) : (
                <Play fill="currentColor" />
              )}
            </span>
            {playing ? c.pause : end ? c.replay : start ? copy.film : c.resume}
          </button>
        </div>
        {start && (
          <div className="edition-links">
            <button className="text-link" onClick={() => panel('buildings')}>
              <ArrowUpRight />
              {copy.explore}
            </button>
            <button className="text-link" onClick={() => panel('nationalDay')}>
              <BookOpen />
              {copy.history}
            </button>
            <button className="text-link" onClick={watchFinale} disabled={loadingFinale}>
              <Sparkles />
              {loadingFinale ? copy.loading : copy.watch}
            </button>
          </div>
        )}
      </section>
      <Footer />
    </>
  )
}
export function Footer() {
  const { c } = useText()
  const [full, update] = useState(false)
  const ix = useApp((s) => beat(s.progress))
  useEffect(() => {
    const sync = () => update(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  return (
    <footer className="film-footer">
      <button className="scroll-hint" onClick={() => seek(city.beats[ix + 1] ?? 0)}>
        {ix === 6 ? (
          <>
            <RotateCcw />
            {c.home}
          </>
        ) : (
          <>
            <Mouse className="mouse" />
            <Hand className="finger" />
            <span className="mouse">{c.scroll}</span>
            <span className="finger">{c.swipe}</span>
          </>
        )}
      </button>
      <div className="media">
        <Icon
          label={full ? c.exitScreen : c.fullscreen}
          onClick={async () => {
            try {
              if (document.fullscreenElement) await document.exitFullscreen()
              else await document.documentElement.requestFullscreen()
            } catch {
              toast(c.unavailable)
            }
          }}
        >
          {full ? <Minimize /> : <Maximize />}
        </Icon>
      </div>
    </footer>
  )
}
