import { interiorsEnabled } from '@/lib/tour'
import { followSearch } from '@/lib/store/app'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  ArrowUpRight,
  Search as Lens,
  ChevronRight,
  ArrowLeft,
  Info,
  Languages,
  Keyboard,
  SlidersHorizontal,
} from 'lucide-react'
import { sites } from '@/lib/data/load'
import { index, search } from '@/lib/data/search'
import { track } from '@/lib/analytics/events'
import { useApp, language, panel, pref, go, filmTime, tod, back, type Panel } from '@/lib/store/app'
import { building } from '@/lib/url/sync'
import { useText, SiteButton, Close, Silhouette } from './common'
import { homeAction, sunIcons } from './Header'
import { nationalDay } from '@/data/national-day'
import { LandmarkStory, NationalDayStory, TributeForm } from './NationalDay'
import { FloorList, RoomList, Plan } from './Building'
function Search() {
  const { l, c } = useText()
  const [query, type] = useState(''),
    [active, pick] = useState(0)
  const items = useMemo(() => index(l), [l]),
    results = useMemo(() => search(items, query), [items, query])
  const box = useRef<HTMLDivElement>(null)
  function choose(i: number) {
    const o = results[i]
    if (o) {
      track('search_used', 1)
      followSearch(o.view)
    }
  }
  return (
    <>
      <div className="search-field">
        <Lens />
        <input
          type="search"
          role="combobox"
          aria-expanded="true"
          aria-controls="find-list"
          aria-activedescendant={results[active] ? 'row' + active : undefined}
          aria-label={c.search}
          autoFocus
          autoComplete="off"
          value={query}
          placeholder={c.query}
          onChange={(e) => {
            type(e.target.value)
            pick(0)
            box.current?.scrollTo(0, 0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') choose(active)
            if (['ArrowDown', 'ArrowUp'].includes(e.key) && results.length) {
              e.preventDefault()
              const i = (active + results.length + (e.key === 'ArrowDown' ? 1 : -1)) % results.length
              pick(i)
              box.current?.children[i].scrollIntoView({ block: 'nearest' })
            }
          }}
        />
      </div>
      <h3>{query ? c.results : c.viewAll}</h3>
      <div id="find-list" ref={box} role="listbox" className="results">
        {results.map((r, i) => (
          <button
            id={'row' + i}
            role="option"
            aria-selected={active === i}
            key={i}
            tabIndex={-1}
            onMouseMove={() => pick(i)}
            onClick={() => choose(i)}
          >
            <span>
              {r.name}
              <small>{r.label}</small>
            </span>
            <ArrowUpRight />
          </button>
        ))}
        {!results.length && <p>{c.empty}</p>}
      </div>
    </>
  )
}
function Settings() {
  const { c } = useText()
  const q = useApp((s) => s.quality),
    reduce = useApp((s) => s.reduce),
    labels = useApp((s) => s.labels)
  return (
    <>
      <h3>{c.quality}</h3>
      <div className="tabs">
        {(['auto', 'low', 'medium', 'high'] as const).map((v) => (
          <button
            key={v}
            aria-pressed={v === q}
            className={v === q ? 'selected' : ''}
            onClick={() => pref({ quality: v })}
          >
            {c[v]}
          </button>
        ))}
      </div>
      <label>
        {c.motion}
        <input type="checkbox" checked={reduce} onChange={(e) => pref({ reduce: e.target.checked })} />
      </label>
      <label>
        {c.labels}
        <input type="checkbox" checked={labels} onChange={(e) => pref({ labels: e.target.checked })} />
      </label>
      <button className="row" onClick={() => panel('keys')}>
        <Keyboard />
        {c.keys}
        <ChevronRight />
      </button>
      <button className="row" onClick={() => go({ page: 'about' })}>
        <Info />
        {c.about}
        <ChevronRight />
      </button>
    </>
  )
}
function Times() {
  const { c } = useText()
  const f = useApp((s) => s.time ?? filmTime(s.progress)),
    auto = useApp((s) => s.time == null)
  return (
    <>
      <div className="lights">
        {sunIcons.map((I, i) => (
          <button className={Math.round(f) === i ? 'is-lit' : ''} key={i} onClick={() => tod(i)}>
            <I />
            <span>{c.dayparts[i]}</span>
          </button>
        ))}
      </div>
      <input
        className="dial"
        type="range"
        aria-label={c.time}
        max={3}
        step={0.01}
        value={f}
        onChange={(e) => tod(+e.target.value)}
      />
      <button className="row" onClick={() => tod(null)}>
        {c.auto}
        {auto && <Check />}
      </button>
    </>
  )
}
function Menu() {
  const { c } = useText()
  return (
    <>
      {(['home', 'buildings', 'compare', 'about'] as const).map((d) => (
        <button
          key={d}
          className="row"
          onClick={() => (d === 'home' ? homeAction() : d === 'buildings' ? panel(d) : go({ page: d }))}
        >
          {c[d]}
          <ChevronRight />
        </button>
      ))}
      <button className="row" onClick={language}>
        <Languages />
        {c.language}
      </button>
      <button className="row" onClick={() => panel('settings')}>
        <SlidersHorizontal />
        {c.settings}
      </button>
    </>
  )
}
function Keys() {
  const { c } = useText()
  return (
    <>
      {Object.entries({
        'Ctrl K': c.search,
        T: c.time,
        C: c.compare,
        ...(interiorsEnabled ? { '↑ ↓': c.nextFloor, '← →': c.nextRoom, E: c.lift, V: c.window } : {}),
        '?': c.keys,
        Esc: c.back,
      }).map(([k, t]) => (
        <div className="row" key={k}>
          <span>{t}</span>
          <kbd>{k}</kbd>
        </div>
      ))}
    </>
  )
}
export function Panels({ id }: { id: NonNullable<Panel> }) {
  const { l, c } = useText()
  const edition = nationalDay[l]
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!,
      origin = document.activeElement
    dialog.showModal()
    if (id === 'search') dialog.querySelector('input')?.focus()
    return () => {
      dialog.close()
      if (origin instanceof HTMLElement) origin.focus({ preventScroll: true })
    }
  }, [id])
  return (
    <dialog
      ref={ref}
      aria-labelledby="dlg-title"
      className={'sheet glass ' + id}
      onCancel={(e) => {
        e.preventDefault()
        panel(null)
      }}
      onClick={(e) => {
        if (e.target === ref.current) panel(null)
      }}
    >
      <div>
        <div className="sheet-head">
          <h2 id="dlg-title">
            {id === 'nationalDay'
              ? edition.history
              : id === 'story'
                ? edition.details
                : id === 'tribute'
                  ? edition.tribute
                  : id === 'search'
                    ? c.searchTitle
                    : id === 'buildings'
                      ? c.choose
                      : c[id]}
          </h2>
          <Close />
        </div>
        {id === 'buildings' && (
          <>
            <div className="directory">
              {sites.map((b) => (
                <SiteButton key={b.id} b={b} />
              ))}
            </div>
            <button className="text-link" onClick={() => go({ page: 'compare' })}>
              {c.compare}
              <ArrowUpRight />
            </button>
          </>
        )}
        {id === 'nationalDay' && <NationalDayStory />}
        {id === 'story' && <LandmarkStory />}
        {id === 'tribute' && <TributeForm />}
        {id === 'search' && <Search />}
        {id === 'time' && <Times />}
        {id === 'menu' && <Menu />}
        {id === 'keys' && <Keys />}
        {id === 'settings' && <Settings />}
        {id === 'lift' && <FloorList all />}
        {id === 'plan' && (
          <>
            <Plan />
            <RoomList />
          </>
        )}
      </div>
    </dialog>
  )
}
export function Comparison() {
  const { l, c } = useText()
  const [pair, choose] = useState<string[]>([]),
    [sorted, order] = useState(false)
  const list = sorted ? [...sites].sort((a, b) => b.facts.heightM - a.facts.heightM) : sites
  const picks = pair.map((id) => sites.find((b) => b.id === id)!)
  return (
    <section className="page comparison reveal">
      <button className="text-link" onClick={back}>
        <ArrowLeft />
        {c.route}
      </button>
      <div className="page-title">
        <h1>{c.compareTitle}</h1>
        <label>
          <input type="checkbox" checked={sorted} onChange={(e) => order(e.target.checked)} />
          {c.order}
        </label>
      </div>
      <p>{c.compareHelp}</p>
      <div className="plot-scroll">
        <div className="plot">
          {[100, 200, 300].map((y) => (
            <div className="gridline" key={y} style={{ bottom: y / 3.4 + '%' }}>
              <span>
                {y} {c.meter}
              </span>
            </div>
          ))}
          {list.map((b, i) => (
            <button
              key={b.id}
              style={{ animationDelay: i * 35 + 'ms' }}
              aria-pressed={pair.includes(b.id)}
              onClick={() =>
                choose((p) =>
                  p.includes(b.id) ? p.filter((id) => id !== b.id) : [...p.slice(-1), b.id],
                )
              }
            >
              <span>
                {b.facts.heightM} {c.meter}
              </span>
              <div style={{ height: b.facts.heightM / 3.4 + '%' }}>
                <Silhouette b={b} lines />
              </div>
              <small>{b.name[l]}</small>
            </button>
          ))}
        </div>
      </div>
      <div className="picks" aria-live="polite">
        {picks.map((b) => (
          <button key={b.id} className="secondary" onClick={() => go(building(b.id))}>
            {b.name[l]}
            <ArrowUpRight />
          </button>
        ))}
        {picks.length === 2 && (
          <strong>
            {c.difference} · {+Math.abs(picks[0].facts.heightM - picks[1].facts.heightM).toFixed(2)}{' '}
            {c.meter}
          </strong>
        )}
        {pair.length > 0 && <button onClick={() => choose([])}>{c.clear}</button>}
      </div>
      <small>{c.factsNote}</small>
    </section>
  )
}
export function About() {
  const { c } = useText()
  return (
    <section className="page about reveal">
      <button className="text-link" onClick={back}>
        <ArrowLeft />
        {c.route}
      </button>
      <h1>{c.aboutTitle}</h1>
      <p>{c.aboutIntro}</p>
      <h2>{c.list}</h2>
      <div className="directory">
        {sites.map((b) => (
          <SiteButton key={b.id} b={b} />
        ))}
      </div>
      <footer>
        <a href={sites[0].sources[0].url} target="_blank" rel="noopener noreferrer">
          {c.credits}
          <ArrowUpRight />
        </a>
        <p>{c.disclaimer}</p>
        <p>{c.factsNote}</p>
      </footer>
    </section>
  )
}
