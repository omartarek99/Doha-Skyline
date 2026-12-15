import {
  ChevronDown,
  Search,
  Settings2,
  Sunset,
  Sun,
  MoonStar,
  CloudMoon,
  Menu,
  Globe2,
} from 'lucide-react'
import { go, panel, language, read, seek, useApp, beat, filmTime } from '@/lib/store/app'
import { home } from '@/lib/url/sync'
import { Icon, useText } from './common'
export const sunIcons = [Sun, Sunset, CloudMoon, MoonStar]
export function homeAction() {
  if (read().view.page !== 'city') go(home)
  seek(0)
}
function TimeButton() {
  const { c } = useText()
  const part = useApp((s) => Math.round(s.time ?? filmTime(s.progress)))
  const Light = sunIcons[part]
  return (
    <button
      className="pill time"
      aria-label={c.time + ' · ' + c.dayparts[part]}
      onClick={() => panel('time')}
    >
      <Light />
      <span>{c.dayparts[part]}</span>
      <ChevronDown />
    </button>
  )
}
export function Header() {
  const { l, c } = useText(),
    page = useApp((s) => s.view.page),
    popup = useApp((s) => s.panel)
  const intro = useApp((s) => beat(s.progress) === 0)
  return (
    <header className="header">
      <button className="brand" onClick={homeAction} aria-label={c.brand}>
        <svg
          viewBox="0 0 46 44"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 39h42M5 35V23l5-4v16M15 35V13l4-4v26m4 0V3m4 32V11l5 5v19m5 0V21l5 4v10" />
        </svg>
        <span>{c.brand}</span>
      </button>
      <nav aria-label={c.menu}>
        <button className={page === 'city' && intro ? 'current' : ''} onClick={homeAction}>
          {c.home}
        </button>
        <button
          className={
            page === 'building' || popup === 'buildings' || (page === 'city' && !intro) ? 'current' : ''
          }
          onClick={() => panel('buildings')}
          aria-expanded={popup === 'buildings'}
        >
          {c.buildings}
          <ChevronDown size={14} />
        </button>
        <button className={page === 'compare' ? 'current' : ''} onClick={() => go({ page: 'compare' })}>
          {c.compare}
        </button>
      </nav>
      <div className="tools">
        <TimeButton />
        <i />
        <Icon label={c.search} onClick={() => panel('search')}>
          <Search />
        </Icon>
        <button className="lang" lang={l === 'ar' ? 'en' : 'ar'} onClick={language}>
          <Globe2 />
          {c.language}
        </button>
        <Icon className="settings" label={c.settings} onClick={() => panel('settings')}>
          <Settings2 />
        </Icon>
        <Icon className="hamburger" label={c.menu} onClick={() => panel('menu')}>
          <Menu />
        </Icon>
      </div>
    </header>
  )
}
