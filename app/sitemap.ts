import { sites } from '@/lib/data/load'
import { href, building, home, type View } from '@/lib/url/sync'
export default function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3200'
  return (
    [home, { page: 'compare' }, { page: 'about' }, ...sites.map((b) => building(b.id))] as View[]
  ).flatMap((v) => {
    const languages = { en: base + href(v, 'en'), ar: base + href(v, 'ar') }
    return Object.values(languages).map((url) => ({ url, alternates: { languages } }))
  })
}
