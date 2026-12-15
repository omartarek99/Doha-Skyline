import { nationalDay } from '@/data/national-day'
import { landmarkStories } from '@/data/landmark-stories'
import { siteUrl } from '@/lib/siteUrl'
import { interiorsEnabled } from '@/lib/tour'
import { sites, strings, city, byId, catalog, type Lang } from '@/lib/data/load'
import { levels, highlights, roomIds, floorType } from '@/lib/data/expand'
import { href, building, parse } from '@/lib/url/sync'
import { notFound } from 'next/navigation'
type Props = { params: Promise<{ lang: Lang; path?: string[] }> }
export function generateStaticParams() {
  return [
    [],
    ['compare'],
    ['about'],
    ...sites.flatMap((b) => [
      ['b', b.id],
      ...(interiorsEnabled ? highlights(b, b.towers[0]).map((n) => ['b', b.id, String(n)]) : []),
    ]),
  ].map((path) => ({ path }))
}
function get({ lang, path = [] }: Awaited<Props['params']>) {
  if (lang !== 'en' && lang !== 'ar') notFound()
  const { view } = parse('/' + path.join('/'))
  const b = byId(view.id),
    c = strings[lang]
  const title =
    b?.name[lang] ??
    (view.page === 'city' ? nationalDay[lang].title : c[view.page as 'about' | 'compare'])
  const description = b
    ? (landmarkStories[b.id]?.overview[lang] ?? b.facts.highlights[0][lang])
    : view.page === 'city'
      ? nationalDay[lang].opening
      : c.aboutIntro
  return { lang, view, b, c, title, description }
}
export async function generateMetadata({ params }: Props) {
  const { view, b, c, title, description } = get(await params)
  return {
    title: title + ' · ' + c.brand,
    description,
    alternates: {
      canonical: href(view, (await params).lang),
      languages: { en: href(view, 'en'), ar: href(view, 'ar') },
    },
    openGraph: { title, description, images: [b ? '/api/og/' + b.id : '/gulf.webp'] },
  }
}
export default async function Page({ params }: Props) {
  const p = await params,
    { lang, b, c, view, title, description } = get(p)
  if (href(view, 'en').replace(/^\/en/, '') !== '/' + (p.path || []).join('/')) notFound()
  const json = b
    ? [
        {
          '@context': 'https://schema.org',
          '@type': 'LandmarksOrHistoricalBuildings',
          name: title,
          description,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [c.brand, title].map((name, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name,
            item: new URL(i ? href(building(b.id), lang) : '/', siteUrl),
          })),
        },
      ]
    : []
  return (
    <article className="static-copy">
      <h1>{title}</h1>
      <p>{description}</p>
      {view.page === 'city' && <p>{nationalDay[lang].historyText}</p>}
      {b && (
        <>
          <p>
            {city.districts[b.district][lang]} · {b.facts.heightM} {c.meter} · {c.uses[b.facts.uses[0]]}
          </p>
          {landmarkStories[b.id] && <p>{landmarkStories[b.id].detail[lang]}</p>}
          {interiorsEnabled && <p>{c.note}</p>}
          {interiorsEnabled &&
            (view.floor == null
              ? levels(b.towers[0]).map((n) => (
                  <a key={n} href={href(building(b.id, 0, n), lang)}>
                    {n} · {catalog[floorType(b, b.towers[0], n)].name[lang]}
                  </a>
                ))
              : roomIds(b, b.towers[0], view.floor).map((id) => (
                  <a key={id} href={href({ ...view, room: id }, lang)}>
                    {catalog[id].name[lang]}
                  </a>
                )))}
        </>
      )}
      <nav>
        {sites.map((site) => (
          <a key={site.id} href={href(building(site.id), lang)}>
            {site.name[lang]}
          </a>
        ))}
      </nav>
      <footer>
        {c.disclaimer} <a href={sites[0].sources[0].url}>{c.credits}</a>
      </footer>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, '\\u003c') }}
      />
    </article>
  )
}
