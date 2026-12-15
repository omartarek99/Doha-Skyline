import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { sites, byId } from '@/lib/data/load'
import { silhouette } from '@/lib/procedural/shape'
export const dynamic = 'force-static'
export function generateStaticParams() {
  return sites.map((b) => ({ buildingId: b.id }))
}
export async function GET(_: Request, { params }: { params: Promise<{ buildingId: string }> }) {
  const b = byId((await params).buildingId)
  if (!b) return new Response('Missing landmark', { status: 404 })
  const ar = await readFile(
    'node_modules/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff',
  )
  const en = await readFile('node_modules/@fontsource/inter/files/inter-latin-400-normal.woff')
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        padding: 74,
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'linear-gradient(125deg,#0b1224,#283752)',
        color: '#f7f4ee',
      }}
    >
      <div style={{ width: 700, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ fontSize: 24, letterSpacing: 7, color: '#d4b27a' }}>DOHA SKYLINE</div>
        <div style={{ fontSize: 70 }}>{b.name.en}</div>
        <div style={{ fontSize: 44, fontFamily: 'Plex' }}>{b.name.ar}</div>
        <div style={{ fontSize: 42, color: '#e8dcc6' }}>{b.facts.heightM + ' m'}</div>
      </div>
      <svg width="320" height="490" viewBox={[-110, 0, 220, b.facts.heightM].join(' ')}>
        {b.towers.map((t) => (
          <path
            key={t.id}
            d={silhouette(t)}
            fill="#d4b27a"
            transform={'translate(0 ' + (b.facts.heightM - t.params.height) + ')'}
          />
        ))}
      </svg>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Inter', data: en },
        { name: 'Plex', data: ar },
      ],
    },
  )
}
