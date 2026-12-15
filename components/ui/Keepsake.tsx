'use client'
import { ArrowLeft, Download, Printer, Share2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { nationalDay } from '@/data/national-day'
import type { Lang } from '@/lib/data/load'
import type { TributeMessage } from '@/lib/tributes/types'

const width = 2400
const height = 1600
const artHeight = 862

function paint(canvas: HTMLCanvasElement, image: HTMLImageElement, lang: Lang, tribute: TributeMessage) {
  const g = canvas.getContext('2d')!
  const copy = nationalDay[lang]
  const gradient = g.createLinearGradient(0, artHeight, width, height)
  gradient.addColorStop(0, '#761532')
  gradient.addColorStop(0.55, '#480f28')
  gradient.addColorStop(1, '#241222')
  g.fillStyle = gradient
  g.fillRect(0, 0, width, height)
  const ratio = Math.max(width / image.width, artHeight / image.height)
  const w = image.width * ratio
  const h = image.height * ratio
  g.save()
  g.beginPath()
  g.rect(0, 0, width, artHeight)
  g.clip()
  g.drawImage(image, (width - w) / 2, (artHeight - h) * 0.53, w, h)
  const vignette = g.createLinearGradient(0, 0, 0, artHeight)
  vignette.addColorStop(0, '#0a0c20b0')
  vignette.addColorStop(0.27, '#0a0c2000')
  vignette.addColorStop(0.78, '#2e10241c')
  vignette.addColorStop(1, '#431326d9')
  g.fillStyle = vignette
  g.fillRect(0, 0, width, artHeight)
  g.restore()
  g.strokeStyle = '#e1b882'
  g.lineWidth = 3
  g.strokeRect(44, 44, width - 88, height - 88)
  g.fillStyle = '#d1a877'
  g.fillRect(0, artHeight, width, 4)
  const font = lang === 'ar' ? 'Tahoma, Arial, sans-serif' : 'Georgia, serif'
  function line(value: string, y: number, size: number, color: string, family = font, maxWidth = 2040) {
    g.direction = /^[^\p{L}]*[\u0600-\u08ff]/u.test(value) ? 'rtl' : 'ltr'
    g.font = size + 'px ' + family
    const fitted = Math.min(size, Math.floor((maxWidth * size) / g.measureText(value).width))
    g.font = fitted + 'px ' + family
    g.fillStyle = color
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(value, width / 2, y)
  }
  line(copy.location, 110, 39, '#fff3de', 'Tahoma, Arial, sans-serif')
  line(copy.title, 185, lang === 'ar' ? 72 : 84, '#fff7ea')
  line(
    lang === 'ar' ? nationalDay.en.title : nationalDay.ar.title,
    251,
    39,
    '#eed0a5',
    'Tahoma, Arial, sans-serif',
  )
  // The ceremonial colours and nine-point divider carry across into the keepsake.
  g.fillStyle = '#8a1538'
  g.fillRect(1130, 902, 140, 55)
  g.fillStyle = '#fff8ed'
  g.beginPath()
  g.moveTo(1130, 902)
  g.lineTo(1170, 902)
  for (let i = 0; i < 9; i++) {
    g.lineTo(1186, 902 + ((i + 0.5) * 55) / 9)
    g.lineTo(1170, 902 + ((i + 1) * 55) / 9)
  }
  g.lineTo(1130, 957)
  g.fill()
  g.font = '112px Tahoma, Arial, sans-serif'
  const words = tribute.message.split(/\s+/)
  let cut = 0
  if (g.measureText(tribute.message).width > 2020 && words.length > 1) {
    let best = Infinity
    for (let i = 1; i < words.length; i++) {
      const imbalance = Math.abs(
        g.measureText(words.slice(0, i).join(' ')).width - g.measureText(words.slice(i).join(' ')).width,
      )
      if (imbalance < best) {
        cut = i
        best = imbalance
      }
    }
  }
  if (cut) {
    line(words.slice(0, cut).join(' '), 1066, 107, '#fff4e4', 'Tahoma, Arial, sans-serif')
    line(words.slice(cut).join(' '), 1190, 107, '#fff4e4', 'Tahoma, Arial, sans-serif')
  } else line(tribute.message, 1128, 122, '#fff4e4', 'Tahoma, Arial, sans-serif')
  line(tribute.name, 1340, 67, '#f4ce9e', 'Tahoma, Arial, sans-serif')
  const date = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-QA' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Qatar',
  }).format(new Date(tribute.createdAt))
  line(
    copy.date + '  ·  ' + copy.recorded + ' ' + date,
    1485,
    38,
    '#e9ccad',
    'Tahoma, Arial, sans-serif',
  )
}

export default function Keepsake({ lang, tribute }: { lang: Lang; tribute: TributeMessage }) {
  const copy = nationalDay[lang]
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const [canShare, setCanShare] = useState(false)
  const [error, setError] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  useEffect(() => {
    let mounted = true
    const image = new Image()
    image.src = '/gulf.webp'
    void image
      .decode()
      .then(() => {
        if (!mounted || !canvas.current) return
        paint(canvas.current, image, lang, tribute)
        setReady(true)
        canvas.current.toBlob((data) => {
          if (!mounted || !data) return
          const picture = new File([data], 'qatar-national-day.png', { type: 'image/png' })
          setFile(picture)
          setCanShare(navigator.canShare?.({ files: [picture] }) ?? false)
        }, 'image/png')
      })
      .catch(() => {
        if (mounted) setError(true)
      })
    return () => {
      mounted = false
    }
  }, [tribute, lang])
  function download() {
    if (!file) return
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = file.name
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 30_000)
  }
  async function share() {
    if (!file) return
    try {
      await navigator.share({ files: [file], title: copy.title })
    } catch (problem) {
      if (!(problem instanceof DOMException) || problem.name !== 'AbortError') download()
    }
  }
  return (
    <main className="keepsake edition">
      <header className="keepsake-header">
        <a href={lang === 'ar' ? '/ar' : '/'}>
          <ArrowLeft />
          {copy.done}
        </a>
        <a
          href={'/' + (lang === 'ar' ? 'en' : 'ar') + '/keepsake/' + tribute.id}
          lang={lang === 'ar' ? 'en' : 'ar'}
        >
          {lang === 'ar' ? 'English' : 'العربية'}
        </a>
      </header>
      <h1>{copy.card}</h1>
      <div className="keepsake-sheet">
        <canvas
          ref={canvas}
          width={width}
          height={height}
          role="img"
          aria-label={copy.title + ' · ' + tribute.message + ' · ' + tribute.name}
        />
        {!ready && <p role="status">{error ? copy.unavailable : copy.loading}</p>}
      </div>
      <div className="keepsake-actions">
        <button className="primary edition-primary" onClick={download} disabled={!file}>
          <Download />
          {copy.download}
        </button>
        {canShare && (
          <button className="secondary glass" onClick={share}>
            <Share2 />
            {copy.share}
          </button>
        )}
        <button className="secondary glass" disabled={!ready} onClick={() => window.print()}>
          <Printer />
          {copy.print}
        </button>
      </div>
    </main>
  )
}
