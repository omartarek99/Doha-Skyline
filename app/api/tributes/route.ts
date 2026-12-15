import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { recentTributes, saveTribute } from '@/lib/tributes/storage'
import { nameLimit, messageLimit } from '@/lib/tributes/types'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function respond(value: unknown, status = 200) {
  return NextResponse.json(value, { status, headers: { 'Cache-Control': 'no-store' } })
}

const idPattern = /^[a-f0-9-]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i

function sanitize(input: unknown, max: number) {
  if (typeof input !== 'string' || input.length > max) return ''
  const text = input.normalize('NFC').replace(/\s+/g, ' ').trim()
  if (/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(text) || !/[\p{L}\p{N}\p{S}]/u.test(text)) return ''
  return text
}

export async function GET(request: Request) {
  try {
    const query = new URL(request.url).searchParams
    const requested = Number(query.get('offset') || 0)
    const offset = Number.isSafeInteger(requested) && requested >= 0 ? requested : 0
    const limit = query.get('all') === '1' ? 50 : 6
    const messages = await recentTributes(offset, limit)
    return respond({ messages, nextOffset: messages.length === limit ? offset + limit : null })
  } catch {
    return respond({ error: 'unavailable' }, 503)
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  const type = request.headers.get('content-type')
  if (
    (origin &&
      origin !== new URL(request.url).origin &&
      request.headers.get('sec-fetch-site') !== 'same-origin') ||
    !type?.toLowerCase().startsWith('application/json')
  ) {
    return respond({ error: 'invalid' }, 400)
  }
  if (Number(request.headers.get('content-length')) > 4096) return respond({ error: 'invalid' }, 413)
  let body: Record<string, unknown>
  try {
    const text = await request.text()
    if (text.length > 4096) return respond({ error: 'invalid' }, 413)
    body = JSON.parse(text)
    if (!body || typeof body !== 'object') return respond({ error: 'invalid' }, 400)
  } catch {
    return respond({ error: 'invalid' }, 400)
  }
  const name = sanitize(body.name, nameLimit)
  const message = sanitize(body.message, messageLimit)
  const supplied = typeof body.id === 'string' && idPattern.test(body.id) ? body.id.toLowerCase() : null
  if (!name || !message || body.consent !== true) return respond({ error: 'invalid' }, 400)
  const ip = (
    request.headers.get('x-vercel-forwarded-for') ||
    request.headers.get('x-forwarded-for') ||
    'local'
  )
    .split(',')[0]
    .trim()
    .slice(0, 64)
  try {
    const result = await saveTribute(
      { id: supplied ?? randomUUID(), name, message, createdAt: new Date().toISOString() },
      ip,
    )
    if (result.status === 'limited') return respond({ error: 'limited' }, 429)
    if (result.status === 'conflict') return respond({ error: 'invalid' }, 409)
    // A temporarily unavailable history should not make an already saved tribute appear unsaved.
    const companions = await recentTributes().catch(() => [])
    return respond(
      { tribute: result.tribute, messages: companions.filter((item) => item.id !== result.tribute.id) },
      201,
    )
  } catch {
    return respond({ error: 'unavailable' }, 503)
  }
}
