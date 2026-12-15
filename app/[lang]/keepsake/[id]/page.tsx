import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { nationalDay } from '@/data/national-day'
import { findTribute } from '@/lib/tributes/storage'
import Keepsake from '@/components/ui/Keepsake'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type Props = { params: Promise<{ lang: string; id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  const copy = nationalDay[lang === 'ar' ? 'ar' : 'en']
  return { title: copy.card + ' · ' + copy.title, robots: { index: false } }
}

export default async function KeepsakePage({ params }: Props) {
  const { lang, id } = await params
  if ((lang !== 'en' && lang !== 'ar') || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id))
    notFound()
  const tribute = await findTribute(id.toLowerCase())
  if (!tribute) notFound()
  return <Keepsake lang={lang} tribute={tribute} />
}
