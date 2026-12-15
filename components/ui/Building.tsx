import { arrive, leaveArrival } from '@/lib/store/app'
import { entryGate, interiorsEnabled } from '@/lib/tour'
import { useRef, useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Layers3,
  PanelTopOpen,
  ScanLine,
  Building2,
  ChevronRight,
  Move3d,
  DoorOpen,
  Eye,
  Map as PlanIcon,
  ChevronsUpDown,
  Orbit,
  ChevronUp,
} from 'lucide-react'
import { byId, sites, city, catalog } from '@/lib/data/load'
import { highlights, roomIds, floorType, levels, layout } from '@/lib/data/expand'
import { building, home } from '@/lib/url/sync'
import { go, panel, set, read, useApp, windowView, back, type Shell } from '@/lib/store/app'
import { useText, num, level, Arrows, visitRoom, Icon } from './common'
import { plate } from '@/lib/procedural/shape'
export function useLocation() {
  const v = useApp((s) => s.view),
    b = byId(v.id) || sites[0],
    k = v.tower || 0,
    t = b.towers[k]
  return { ...useText(), v, b, k, t, n: v.floor }
}
export function FloorList({ all = false }) {
  const { v, b, t, k, n, l, c } = useLocation()
  const featured = highlights(b, t),
    list = all ? levels(t).reverse() : featured
  const active = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (all) active.current?.scrollIntoView({ block: 'center' })
  }, [all])
  return (
    <div className={'floor-list ' + (all ? 'elevator' : '')}>
      {list.map((i) => (
        <button
          ref={i === (n ?? 0) ? active : undefined}
          className={n === i ? 'selected' : ''}
          key={i}
          aria-current={n === i ? 'location' : undefined}
          onClick={() => go(building(b.id, k, i))}
        >
          <strong>{level(i, c)}</strong>
          <span>{catalog[floorType(b, t, i)].name[l]}</span>
          {featured.includes(i) && <i />}
          {!v.room && i === n ? <Eye /> : <ChevronRight />}
        </button>
      ))}
    </div>
  )
}
export function Plan() {
  const { b, t, k, n, l, c, v } = useLocation()
  const rooms = layout(b, t, n ?? 0)
  const points = plate(t, n ?? 0)
  const mid = (Math.max(...points.map((p) => p[0])) + Math.min(...points.map((p) => p[0]))) / 2
  const box = Math.max(...points.map(([x, y]) => Math.max(Math.abs(x - mid), Math.abs(y)))) + 2
  return (
    <svg
      role="group"
      aria-label={c.plan}
      className="plan"
      viewBox={[mid - box, -box, box * 2, box * 2].join(' ')}
    >
      <polygon points={points.join(' ')} />
      {rooms.map((r, i) => (
        <g
          key={r.id}
          role="button"
          aria-label={catalog[r.id].name[l]}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter') go(building(b.id, k, n, r.id))
          }}
          onClick={() => go(building(b.id, k, n, r.id))}
          className={v.room === r.id ? 'marked' : ''}
        >
          <polygon points={r.polygon.join(' ')} />
          <text
            x={r.center[0]}
            y={r.center[1]}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={box * 0.12}
          >
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  )
}
export function RoomList() {
  const { b, t, k, n, l, v } = useLocation()
  return (
    <div className="floor-list rooms">
      {roomIds(b, t, n ?? 0).map((id, i) => (
        <button
          key={id}
          onClick={() => go(building(b.id, k, n, id))}
          className={v.room === id ? 'selected' : ''}
        >
          <strong>{num(i + 1)}</strong>
          {catalog[id].name[l]}
          <ArrowUpRight />
        </button>
      ))}
    </div>
  )
}
function Outside() {
  const { b, k, l, c, t } = useLocation()
  const ready = useApp((s) => s.ready)
  const shell = useApp((s) => s.shell)
  const mode = (id: Shell) => set({ shell: shell === id ? 'exterior' : id })
  const ix = sites.indexOf(b)
  return (
    <>
      <section className="building-info reveal" key={b.id}>
        <div className="eyebrow">
          <i />
          {city.districts[b.district][l]}
        </div>
        <h1>{b.name[l]}</h1>
        <p>{b.facts.highlights[0][l]}</p>
        <div className="facts">
          <div>
            <small>{c.height}</small>
            {b.facts.heightM} <em>{c.meter}</em>
          </div>
          {b.facts.floors && (
            <div>
              <small>{c.floors}</small>
              {b.facts.floors}
            </div>
          )}
          <div>
            <small>{c.usage}</small>
            {c.uses[b.facts.uses[0]]}
          </div>
        </div>
        {b.towers.length > 1 && (
          <div className="tabs">
            {b.towers.map((a, j) => (
              <button
                key={j}
                className={k === j ? 'selected' : ''}
                onClick={() => {
                  go(building(b.id, j))
                  if (!interiorsEnabled) set({ shell: 'signature' })
                }}
              >
                {c.tower} {String.fromCharCode(65 + j)}
              </button>
            ))}
          </div>
        )}
        {entryGate(t) && ready === 'webgl' && (
          <div className="hero-actions">
            <button className="primary arrival-action" onClick={arrive}>
              {c.arrive}
              <ArrowRight />
            </button>
          </div>
        )}
        {interiorsEnabled && (
          <div className="hero-actions">
            <button className="primary" onClick={() => go(building(b.id, k, 0))}>
              {c.enter}
              <ArrowRight />
            </button>
            <button className="secondary" onClick={() => panel('lift')}>
              <Layers3 />
              {c.floorView}
            </button>
          </div>
        )}
        <small className="review">
          {c.factsNote}{' '}
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={
              'https://www.google.com/maps/search/?api=1&query=' +
              encodeURIComponent(b.name.en + ', Qatar')
            }
          >
            {c.showMap} ↗
          </a>
        </small>
      </section>
      {interiorsEnabled && (
        <aside className="highlight glass">
          <h2>{c.highlights}</h2>
          <FloorList />
          <button className="text-link" onClick={() => panel('lift')}>
            {c.allFloors} <span>({t.floorCount})</span> <ArrowUpRight />
          </button>
        </aside>
      )}
      <div className="building-bar">
        <Arrows action={(d) => go(building(sites[(ix + sites.length + d) % sites.length].id))}>
          <span dir="ltr">
            {num(ix + 1)} / {sites.length}
          </span>
        </Arrows>
        <div className="view-modes glass">
          {(
            [
              ['exterior', Building2],
              ['signature', Orbit],
              ['xray', ScanLine],
              ['explode', Layers3],
            ] as const
          )
            .filter(([key]) => interiorsEnabled || key === 'exterior' || key === 'signature')
            .map(([key, I]) => (
              <button
                key={key}
                aria-label={c[key]}
                title={c[key]}
                className={shell === key ? 'selected' : ''}
                onClick={() => mode(key)}
              >
                <I />
                <span>{c[key]}</span>
              </button>
            ))}
        </div>
        <span className="drag">
          <Move3d />
          {c.drag}
        </span>
      </div>
    </>
  )
}
function Interior() {
  const { b, t, v, n, l, c } = useLocation(),
    win = useApp((s) => s.win)
  const [snap, resize] = useState(1)
  const room = v.room ? catalog[v.room] : null
  const title = room ? room.name[l] : catalog[floorType(b, t, n!)].name[l]
  return (
    <>
      <aside key={v.room || n} className={'room-panel glass reveal snap' + snap}>
        <button className="snap" aria-label={c.more} onClick={() => resize((snap + 1) % 3)}>
          <ChevronUp />
        </button>
        <button className="eyebrow floor-select" onClick={() => panel('lift')}>
          {c.level} {level(n!, c)}
          <ChevronsUpDown />
        </button>
        <h1>{title}</h1>
        <small>{c.note}</small>
        {room ? (
          <>
            <p>{v.room === 'revolving' ? c.turn : c.details[room.set as keyof typeof c.details]}</p>
            <button className="primary" onClick={windowView}>
              <PanelTopOpen />
              {win ? c.return : c.window}
            </button>
            <button className="text-link" onClick={backToFloor}>
              <DoorOpen />
              {c.floorView}
            </button>
          </>
        ) : (
          <RoomList />
        )}
        <div className="room-nav">
          <button className="secondary" onClick={() => panel('plan')}>
            <PlanIcon />
            {c.plan}
          </button>
          <Arrows action={visitRoom} />
        </div>
      </aside>
      <div className="in-tools">
        <Icon className="glass" label={c.lift} onClick={() => panel('lift')}>
          <ChevronsUpDown />
        </Icon>
        <Icon className="glass" label={c.exterior} onClick={() => go(building(b.id, v.tower))}>
          <Building2 />
        </Icon>
      </div>
      <span className="look">
        <Move3d />
        {room ? c.look : c.drag}
      </span>
    </>
  )
}
function backToFloor() {
  const v = read().view
  go(building(v.id!, v.tower, v.floor))
}
export function Building() {
  const { v, b, l, c, n } = useLocation()
  const entering = useApp((s) => s.arrival !== null)
  if (entering)
    return (
      <div className="arrival-controls">
        <button className="secondary glass" autoFocus onClick={leaveArrival}>
          <ChevronRight />
          {c.outside}
        </button>
      </div>
    )
  return (
    <>
      <div className="crumbs">
        <button onClick={() => go(home)}>{c.city}</button>
        <ChevronRight />
        <button onClick={() => go(building(b.id, v.tower))}>{b.name[l]}</button>
        {n != null && (
          <>
            <ChevronRight />
            <button onClick={backToFloor}>
              {c.level} {level(n, c)}
            </button>
          </>
        )}
        {v.room && (
          <>
            <ChevronRight />
            <span>{catalog[v.room].name[l]}</span>
          </>
        )}
      </div>
      {n == null ? <Outside /> : <Interior />}
      <button className="mobile-back glass" aria-label={c.back} onClick={back}>
        <ChevronRight />
      </button>
    </>
  )
}
