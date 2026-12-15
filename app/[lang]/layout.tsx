import localFont from 'next/font/local'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Experience from '@/components/Experience'
import '../globals.css'
const display = localFont({
  src: [
    {
      path: '../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-normal.woff2',
      weight: '400',
    },
    {
      path: '../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-italic.woff2',
      weight: '400',
      style: 'italic',
    },
  ],
  variable: '--display',
  display: 'swap',
})
const ui = localFont({
  src: [
    { path: '../../node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2', weight: '400' },
    { path: '../../node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2', weight: '500' },
    { path: '../../node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2', weight: '600' },
  ],
  variable: '--ui',
  display: 'swap',
})
const arabic = localFont({
  src: '../../node_modules/@fontsource/alexandria/files/alexandria-arabic-300-normal.woff2',
  variable: '--arabic',
  preload: false,
})
const plex = localFont({
  src: '../../node_modules/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2',
  variable: '--plex',
  preload: false,
})
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3200'),
}
export function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'ar' }]
}
export default async function Root({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (lang !== 'en' && lang !== 'ar') notFound()
  return (
    <html
      lang={lang}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className={[ui.variable, display.variable, arabic.variable, plex.variable].join(' ')}
    >
      <body>
        <Experience initialLang={lang} />
        {children}
      </body>
    </html>
  )
}
