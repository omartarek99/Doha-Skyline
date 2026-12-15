import { createHash } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import type { DatabaseSync } from 'node:sqlite'
import { tributeGroupSize, type TributeMessage } from './types'

type SaveResult =
  { status: 'saved'; tribute: TributeMessage } | { status: 'limited' } | { status: 'conflict' }

const prefix = 'doha:tributes:v1'
const messagesKey = prefix + ':messages'
const latestKey = prefix + ':latest'
const limitSeconds = 600
const limitCount = 90
let localDb: Promise<DatabaseSync> | undefined

function redisSettings() {
  const endpoint = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
  if (endpoint && token) return { endpoint, token }
  if (endpoint || token || process.env.VERCEL === '1')
    throw new Error('Shared tribute storage is unavailable')
  return null
}

async function redis<T>(connection: { endpoint: string; token: string }, command: (string | number)[]) {
  const response = await fetch(connection.endpoint, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + connection.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store',
    signal: AbortSignal.timeout(7000),
  })
  if (!response.ok) throw new Error('Tribute storage request failed')
  const data = (await response.json()) as { result: T; error?: string }
  if (data.error) throw new Error('Tribute storage command failed')
  return data.result
}

function database() {
  localDb ??= import('node:sqlite')
    .then(({ DatabaseSync }) => {
      const file = resolve(process.env.TRIBUTE_DB_PATH || '.generated/tributes.sqlite')
      mkdirSync(dirname(file), { recursive: true })
      const db = new DatabaseSync(file)
      db.exec(`
      PRAGMA busy_timeout=4000;
      PRAGMA journal_mode=WAL;
      CREATE TABLE IF NOT EXISTS tributes (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, message TEXT NOT NULL, createdAt TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS tributes_recent ON tributes (createdAt DESC, id DESC);
      CREATE TABLE IF NOT EXISTS traffic (
        visitor TEXT NOT NULL, window INTEGER NOT NULL, count INTEGER NOT NULL,
        PRIMARY KEY (visitor, window)
      );
    `)
      return db
    })
    .catch((error) => {
      localDb = undefined
      throw error
    })
  return localDb
}

export async function recentTributes(offset = 0, limit = tributeGroupSize): Promise<TributeMessage[]> {
  const connection = redisSettings()
  if (connection) {
    const values = await redis<string[]>(connection, [
      'EVAL',
      `local ids = redis.call('ZREVRANGE', KEYS[1], tonumber(ARGV[1]), tonumber(ARGV[1]) + tonumber(ARGV[2]) - 1)
        if #ids == 0 then return {} end
        return redis.call('HMGET', KEYS[2], unpack(ids))`,
      2,
      latestKey,
      messagesKey,
      offset,
      limit,
    ])
    return values.filter(Boolean).map((value) => JSON.parse(value) as TributeMessage)
  }
  const db = await database()
  return db
    .prepare('SELECT * FROM tributes ORDER BY createdAt DESC, id DESC LIMIT ? OFFSET ?')
    .all(limit, offset) as TributeMessage[]
}

export async function findTribute(id: string): Promise<TributeMessage | undefined> {
  const connection = redisSettings()
  if (connection) {
    const value = await redis<string | null>(connection, ['HGET', messagesKey, id])
    return value ? (JSON.parse(value) as TributeMessage) : undefined
  }
  const db = await database()
  const row = db.prepare('SELECT * FROM tributes WHERE id = ?').get(id) as TributeMessage | undefined
  return row ? { ...row } : undefined
}

function confirmSame(existing: TributeMessage, submitted: TributeMessage): SaveResult {
  return existing.name === submitted.name && existing.message === submitted.message
    ? { status: 'saved', tribute: existing }
    : { status: 'conflict' }
}

export async function saveTribute(tribute: TributeMessage, ip: string): Promise<SaveResult> {
  const connection = redisSettings()
  const window = Math.floor(Date.now() / (limitSeconds * 1000))
  // The identifier expires with its rate-limit window and never stores a plain IP.
  const visitor = createHash('sha256')
    .update([process.env.TRIBUTE_RATE_SECRET || connection?.token || prefix, window, ip].join(':'))
    .digest('hex')
  if (connection) {
    const record = await redis<string>(connection, [
      'EVAL',
      `local prior = redis.call('HGET', KEYS[1], ARGV[1])
        if prior then return prior end
        local count = tonumber(redis.call('GET', KEYS[3]) or '0')
        if count >= tonumber(ARGV[4]) then return 'LIMITED' end
        if redis.call('INCR', KEYS[3]) == 1 then redis.call('EXPIRE', KEYS[3], ARGV[5]) end
        redis.call('HSET', KEYS[1], ARGV[1], ARGV[2])
        redis.call('ZADD', KEYS[2], ARGV[3], ARGV[1])
        return ARGV[2]`,
      3,
      messagesKey,
      latestKey,
      prefix + ':rate:' + window + ':' + visitor,
      tribute.id,
      JSON.stringify(tribute),
      Date.parse(tribute.createdAt),
      limitCount,
      limitSeconds,
    ])
    return record === 'LIMITED'
      ? { status: 'limited' }
      : confirmSame(JSON.parse(record) as TributeMessage, tribute)
  }
  const db = await database()
  db.exec('BEGIN IMMEDIATE')
  try {
    const existing = db.prepare('SELECT * FROM tributes WHERE id = ?').get(tribute.id) as
      TributeMessage | undefined
    if (existing) return confirmSame(existing, tribute)
    db.prepare('DELETE FROM traffic WHERE window < ?').run(window)
    const rate = db
      .prepare('SELECT count FROM traffic WHERE visitor = ? AND window = ?')
      .get(visitor, window)
    if (Number(rate?.count) >= limitCount) return { status: 'limited' }
    db.prepare(
      `
      INSERT INTO traffic (visitor, window, count) VALUES (?, ?, 1)
      ON CONFLICT(visitor, window) DO UPDATE SET count = count + 1
    `,
    ).run(visitor, window)
    db.prepare('INSERT INTO tributes (id, name, message, createdAt) VALUES (?, ?, ?, ?)').run(
      tribute.id,
      tribute.name,
      tribute.message,
      tribute.createdAt,
    )
    db.exec('COMMIT')
    return { status: 'saved', tribute }
  } finally {
    if (db.isTransaction) db.exec('ROLLBACK')
  }
}
