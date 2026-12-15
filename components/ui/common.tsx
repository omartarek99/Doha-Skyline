import { useApp, go, panel, set, read } from '@/lib/store/app'
import { strings, byId } from '@/lib/data/load'
import type { Site, Tower } from '@/lib/data/schemas'
import { silhouette } from '@/lib/procedural/shape'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { building } from '@/lib/url/sync'
import { roomIds } from '@/lib/data/expand'
export function useText() {
  const l = useApp((s) => s.lang)
  return { l, c: strings[l] }
}
export function Icon({
  label,
  children,
  active = false,
  ...props
}: {
  label: string
  children: React.ReactNode
  active?: boolean
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      {...props}
      className={'icon ' + (active ? 'active ' : '') + (props.className || '')}
    >
      {children}
    </button>
  )
}
export function Close({ action }: { action?: () => void }) {
  const { c } = useText()
  return (
    <Icon className="close" label={c.close} onClick={action || (() => panel(null))}>
      <X />
    </Icon>
  )
}
export const num = (n: number) => String(n).padStart(2, '0')
export function level(n: number, c: ReturnType<typeof useText>['c']) {
  return n < 0 ? c.basement : n === 0 ? c.groundShort : num(n)
}
export function Silhouette({ b, lines = false }: { b: Site; lines?: boolean }) {
  const height = b.facts.heightM,
    w = Math.max(
      ...b.towers.map(
        (t) => t.params.w + Math.abs(t.offset[0]) + (t.archetype === 'twin-crescent-swords' ? 50 : 4),
      ),
    )
  return (
    <svg
      aria-hidden="true"
      viewBox={[-w, 0, w * 2, height].join(' ')}
      preserveAspectRatio={lines ? 'none' : 'xMidYMax meet'}
      className="silhouette"
    >
      {b.towers.map((t, i) => (
        <g key={i} transform={'translate(0 ' + (height - t.params.height) + ')'}>
          <path d={silhouette(t)} fill="currentColor" fillOpacity={i > 1 ? 0.48 : 1} />
          {lines && (
            <>
              <clipPath id={b.id + '-' + t.id}>
                <path d={silhouette(t)} />
              </clipPath>
              <g clipPath={'url(#' + b.id + '-' + t.id + ')'}>
                <Grid tower={t} />
              </g>
            </>
          )}
        </g>
      ))}
    </svg>
  )
}
function Grid({ tower: t }: { tower: Tower }) {
  const { w, height } = t.params
  return (
    <path
      stroke="var(--ink-900)"
      opacity=".45"
      strokeWidth="1.4"
      d={Array.from(
        { length: Math.floor(height / 8) },
        (_, i) => 'M' + (t.offset[0] - 0.53 * w) + ' ' + (12 + i * 8) + 'h' + w * 1.06,
      ).join('')}
    />
  )
}
export function visitRoom(step: number) {
  const v = read().view,
    b = byId(v.id)
  if (!b || v.floor == null) return
  const ids = roomIds(b, b.towers[v.tower || 0], v.floor),
    i = v.room ? ids.indexOf(v.room) : step > 0 ? -1 : 0
  go(building(b.id, v.tower, v.floor, ids[(i + ids.length + step) % ids.length]))
}
export function Arrows({
  action,
  children,
}: {
  action: (step: number) => void
  children?: React.ReactNode
}) {
  const { c } = useText()
  return (
    <div className="arrows">
      <Icon label={c.previous} onClick={() => action(-1)}>
        <ChevronLeft />
      </Icon>
      {children}
      <Icon label={c.next} onClick={() => action(1)}>
        <ChevronRight />
      </Icon>
    </div>
  )
}
export function SiteButton({ b }: { b: Site }) {
  const { l, c } = useText()
  return (
    <button
      className="site-row"
      onPointerEnter={() => set({ hover: b.id })}
      onPointerLeave={() => set({ hover: null })}
      onFocus={() => set({ hover: b.id })}
      onBlur={() => set({ hover: null })}
      onClick={() => go(building(b.id))}
    >
      <Silhouette b={b} />
      <span>{b.name[l]}</span>
      <small>
        {b.facts.heightM} {c.meter}
      </small>
    </button>
  )
}
