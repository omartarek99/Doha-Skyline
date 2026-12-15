'use client'
import { ArrowLeft, Download, Printer, Share2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { nationalDay } from '@/data/national-day'
import type { Lang } from '@/lib/data/load'
import type { TributeMessage } from '@/lib/tributes/types'

const width = 2400
const height = 1600

function paint(canvas: HTMLCanvasElement, image: HTMLImageElement, lang: Lang, tribute: TributeMessage) {
  const g = canvas.getContext('2d')!
  const copy = nationalDay[lang]
  g.fillStyle = '#f6efe3'
  g.fillRect(0, 0, width, height)

  // A wide cinematic view is framed by a fine, warm border.
  g.fillStyle = '#210f1e'
  g.fillRect(58, 58, width - 116, 810)
  const x = 76,
    y = 76,
    w = width - 152,
    h = 774
  const ratio = Math.max(w / image.width, h / image.height)
  const iw = image.width * ratio,
    ih = image.height * ratio
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  g.drawImage(image, x + (w - iw) / 2, y + (h - ih) * 0.51, iw, ih)
  const shade = g.createLinearGradient(0, y, 0, y + h)
  shade.addColorStop(0, '#100c1ca8')
  shade.addColorStop(0.28, '#100c1c00')
  shade.addColorStop(0.76, '#160c1a00')
  shade.addColorStop(1, '#170b1b9c')
  g.fillStyle = shade
  g.fillRect(x, y, w, h)
  g.restore()
  g.strokeStyle = '#cda879'
  g.lineWidth = 2
  g.strokeRect(58, 58, width - 116, 810)

  // The flag anchors the heading without placing type over busy architecture.
  const fx = 120,
    fy = 115,
    fw = 134,
    fh = 53
  g.fillStyle = '#8a1538'
  g.fillRect(fx, fy, fw, fh)
  g.fillStyle = '#fffaf3'
  g.beginPath()
  g.moveTo(fx, fy)
  g.lineTo(fx + 39, fy)
  for (let i = 0; i < 9; i++) {
    g.lineTo(fx + 53, fy + ((i + 0.5) * fh) / 9)
    g.lineTo(fx + 39, fy + ((i + 1) * fh) / 9)
  }
  g.lineTo(fx, fy + fh)
  g.fill()
  g.font = '600 32px TributeEnglish, sans-serif'
  g.textAlign = 'right'
  g.textBaseline = 'middle'
  g.direction = 'ltr'
  g.fillStyle = '#fff8ee'
  g.fillText('DOHA  ·  QATAR', width - 125, 142)

  g.fillStyle = '#721938'
  g.fillRect(58, 868, width - 116, 10)
  const ar = /[\u0600-\u08ff]/u
  const setFont = (value: string, size: number, display = false) => {
    const family = ar.test(value) ? 'TributeArabic' : display ? 'TributeDisplay' : 'TributeEnglish'
    g.font = '600 ' + size + 'px ' + family + ', sans-serif'
    g.direction = ar.test(value) ? 'rtl' : 'ltr'
  }
  const centered = (
    value: string,
    at: number,
    size: number,
    color: string,
    max: number,
    display = false,
  ) => {
    setFont(value, size, display)
    const actual = Math.min(size, Math.floor((max * size) / Math.max(1, g.measureText(value).width)))
    setFont(value, actual, display)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = color
    g.fillText(value, width / 2, at)
  }

  centered(copy.title, 954, lang === 'ar' ? 76 : 94, '#711735', 1800, true)
  centered(lang === 'ar' ? nationalDay.en.title : nationalDay.ar.title, 1024, 38, '#755b59', 1700)
  g.fillStyle = '#b59471'
  g.fillRect(width / 2 - 65, 1062, 130, 3)

  const words = tribute.message.split(/\s+/)
  setFont(tribute.message, 110)
  let split = 0
  if (g.measureText(tribute.message).width > 1970 && words.length > 1) {
    let balance = Infinity
    for (let i = 1; i < words.length; i++) {
      const delta = Math.abs(
        g.measureText(words.slice(0, i).join(' ')).width - g.measureText(words.slice(i).join(' ')).width,
      )
      if (delta < balance) {
        split = i
        balance = delta
      }
    }
  }
  if (split) {
    centered(words.slice(0, split).join(' '), 1140, 103, '#241c25', 1980)
    centered(words.slice(split).join(' '), 1250, 103, '#241c25', 1980)
  } else {
    centered(tribute.message, 1198, 116, '#241c25', 1980)
  }
  centered(tribute.name, 1376, 57, '#7b2640', 1700)
  const date = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-QA' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Qatar',
  }).format(new Date(tribute.createdAt))
  centered(copy.date + '  ·  ' + copy.recorded + ' ' + date, 1490, 35, '#64545a', 1850)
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
    const fonts = [
      new FontFace('TributeArabic', 'url(/fonts/tribute-ar.woff2)', { weight: '600' }),
      new FontFace('TributeEnglish', 'url(/fonts/tribute-en.woff2)', { weight: '600' }),
      new FontFace('TributeDisplay', 'url(/fonts/tribute-display.woff2)', { weight: '600' }),
    ]
    void Promise.all([
      image.decode(),
      ...fonts.map((font) => font.load().then((loaded) => document.fonts.add(loaded))),
    ])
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
