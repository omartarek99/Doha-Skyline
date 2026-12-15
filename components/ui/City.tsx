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
  VolumeX,
  Volume2,
  RotateCcw,
} from 'lucide-react'
import { nationalDay } from '@/data/national-day'
import { QatarFlag } from './NationalDay'
import type { TributeMessage } from '@/lib/tributes/types'
import { city, byId } from '@/lib/data/load'
import { building } from '@/lib/url/sync'
import {
  beat,
  flyTributes,
  go,
  panel,
  play,
  read,
  seek,
  set,
  showFinale,
  toast,
  useApp,
} from '@/lib/store/app'
import { Icon, useText } from './common'
const points = [
  ['doha-tower', 71, 36],
  ['tornado', 84, 46],
  ['wtc', 56.6, 47],
  ['burj-al-mana', 94.7, 31],
] as const
export function Poster() {
  const { c, l } = useText()
  const poster = useApp(
    (s) => s.view.page === 'city' && s.progress < 0.042 && (s.time === 1 || s.time === null),
  )
  const labels = useApp((s) => s.labels)
  const fallback = useApp((s) => s.ready === 'fallback')
  const site = useApp((s) => s.view.id)
  const url = fallback && site ? '/img/fallback/' + site : '/gulf'
  const [selected, select] = useState<string | null>(null)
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
        {labels &&
          poster &&
          points.map(([id, x, y]) => (
            <button
              style={{ left: x + '%', top: y + '%' }}
              key={id}
              className={'point ' + (selected === id ? 'chosen' : '')}
              aria-label={c.visit + ' · ' + byId(id)!.name[l]}
              onClick={(e) => {
                if ((e.nativeEvent as PointerEvent).pointerType === 'touch' && selected !== id)
                  select(id)
                else go(building(id))
              }}
            >
              <i />
              <span>
                {byId(id)!.name[l]}
                <ArrowUpRight size={14} />
              </span>
            </button>
          ))}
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
  const start = index === 0
  const finale = index === 6
  return (
    <>
      <section
        key={index}
        className={'hero reveal ' + (start ? 'opening' : 'chapter') + (index === 6 ? ' last' : '')}
      >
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
              copy.title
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
            <button className="text-link" onClick={showFinale}>
              <Sparkles />
              {copy.watch}
            </button>
          </div>
        )}
      </section>
      {start && <RecentTributes />}
      <Footer />
    </>
  )
}
function RecentTributes() {
  const { l } = useText()
  const copy = nationalDay[l]
  const [messages, setMessages] = useState<TributeMessage[]>([])
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/tributes', { signal: controller.signal, cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((result: { messages: TributeMessage[] }) => setMessages(result.messages))
      .catch(() => {})
    return () => controller.abort()
  }, [])
  return (
    <aside className="recent-tributes" aria-label={copy.recentTitle}>
      <strong>{copy.recentTitle}</strong>
      <div className="recent-messages">
        {(messages.length
          ? messages.slice(0, 3).map((item) => item.message)
          : copy.words.slice(0, 3)
        ).map((message, index) => (
          <span key={index} dir="auto">
            {message}
          </span>
        ))}
      </div>
      {messages.length > 0 && (
        <button onClick={() => flyTributes(messages)}>
          <Plane />
          {copy.recentWatch}
        </button>
      )}
    </aside>
  )
}
export function Footer() {
  const { c } = useText()
  const [full, update] = useState(false),
    sound = useApp((s) => s.sound)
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
        <button
          className={'audio ' + (sound ? 'audible' : '')}
          title={c.sounds}
          onClick={() => set({ sound: !read().sound })}
          aria-pressed={sound}
        >
          {sound ? <Volume2 /> : <VolumeX />}
          <span>{sound ? c.unmute : c.muted}</span>
        </button>
        <i />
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
