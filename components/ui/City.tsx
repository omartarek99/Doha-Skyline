import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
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
import { city, sites, byId } from '@/lib/data/load'
import { building } from '@/lib/url/sync'
import { beat, go, play, read, seek, set, toast, useApp } from '@/lib/store/app'
import { Icon, num, Silhouette, useText } from './common'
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
  const start = index === 0
  return (
    <>
      <section
        key={index}
        className={'hero reveal ' + (start ? 'opening' : 'chapter') + (index === 6 ? ' last' : '')}
      >
        <div className="eyebrow">
          <i />
          {start ? c.location : c.chapter + ' ' + num(index + 1)}
        </div>
        {start ? (
          <h1>
            {l === 'en' ? c.doha : c.skyline}
            <br />
            <em>{l === 'en' ? c.skyline : c.doha}</em>
          </h1>
        ) : (
          <h1>{c.chapters[index]}</h1>
        )}
        <p>{start ? c.line : c.taglines[index]}</p>
        <div className="hero-actions">
          {start ? (
            <button className="primary" onClick={() => seek(0.8)}>
              {c.explore}
              <ArrowRight />
            </button>
          ) : index !== 6 ? (
            <button className="primary" onClick={() => seek(0.8)}>
              {c.skip}
              <ArrowRight />
            </button>
          ) : null}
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
            {playing ? c.pause : end ? c.replay : start ? c.play : c.resume}
          </button>
        </div>
      </section>
      {index === 6 && <Carousel />}
      <Footer />
    </>
  )
}
function Carousel() {
  const { l, c } = useText()
  const [ix, slide] = useState(0)
  return (
    <div className="carousel">
      <Icon label={c.previous} onClick={() => slide((i) => (i + sites.length - 1) % sites.length)}>
        <ChevronLeft />
      </Icon>
      <div className="cards">
        {sites.map((_, i) => {
          const b = sites[(ix + i) % sites.length]
          return (
            <button
              key={b.id}
              onClick={() => go(building(b.id))}
              onMouseEnter={() => set({ hover: b.id })}
              onMouseLeave={() => set({ hover: null })}
            >
              <Silhouette b={b} />
              <span>
                {b.name[l]}
                <small>
                  {b.facts.heightM} {c.meter}
                </small>
              </span>
              <ArrowUpRight size={16} />
            </button>
          )
        })}
      </div>
      <Icon label={c.next} onClick={() => slide((i) => (i + 1) % sites.length)}>
        <ChevronRight />
      </Icon>
    </div>
  )
}
function Timeline() {
  const { c } = useText()
  const p = useApp((s) => s.progress),
    ix = beat(p)
  return (
    <nav className="timeline" aria-label={c.chaptersLabel} dir="ltr">
      <span>{num(ix + 1)}</span>
      <div>
        {city.beats.map((t, i) => (
          <button
            key={t}
            onClick={() => seek(t)}
            title={c.chapters[i]}
            aria-label={c.chapters[i]}
            aria-current={ix === i ? 'step' : undefined}
            className={ix >= i ? 'past' : ''}
          >
            <i />
            <small>{c.chapters[i]}</small>
          </button>
        ))}
      </div>
      <span>{num(city.beats.length)}</span>
    </nav>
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
      <Timeline />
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
