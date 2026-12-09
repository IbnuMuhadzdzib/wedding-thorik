import crypto from 'node:crypto'

import type { VercelRequest, VercelResponse } from '@vercel/node'
import type { JWT } from 'google-auth-library'

import { sanitizeGuestName } from './_lib/guestName.js'

const SHEETS_SCOPE = ['https://www.googleapis.com/auth/spreadsheets']
const MAX_BODY_BYTES = 4096
const MAX_MESSAGE_CODE_POINTS = 500
const DEFAULT_PAGE_SIZE = 10
const MAX_PAGE_SIZE = 50
const MIN_FORM_FILL_MS = 2000
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX_REQUESTS = 5
const CACHE_TTL_MS = 15 * 1000
const DUPLICATE_LOOKBACK_ROWS = 50
const RETRY_BACKOFF_MS = 450

type AttendanceStatus = 'present' | 'notsure' | 'notpresent'

const VALID_ATTENDANCE: ReadonlySet<string> = new Set([
  'present',
  'notsure',
  'notpresent',
])

export interface ApiCommentItem {
  id: string
  createdAt: string
  name: string
  attendance: AttendanceStatus
  message: string
}

interface ServiceAccountCreds {
  client_email: string
  private_key: string
}

interface ResolvedConfig {
  creds: ServiceAccountCreds
  sheetId: string
  tab: string
  siteOrigins: Set<string>
  configFingerprint: string
}

// Module-scope caches (reused across warm serverless invocations)
let cachedFingerprint = ''
let cachedJwtClient: JWT | null = null
let cachedToken: { value: string; expiresAt: number } | null = null

let rowsCache: {
  key: string
  rows: string[][]
  expiresAt: number
} | null = null

const ipRateMap = new Map<string, number[]>()
const recentClientIds = new Map<string, number>()
const IP_HASH_SALT = crypto.randomBytes(16).toString('hex')

/** Concise server-side logging: error name + message only, never env values or credentials. */
function logError(context: string, err: unknown): void {
  const name = err instanceof Error ? err.name : 'Error'
  const message = err instanceof Error ? err.message : String(err)
  console.error(`[api/comments] ${context}: ${name}: ${message}`)
}

/**
 * Loads `google-auth-library` lazily at request time. A module-scope import would
 * be resolved before any handler code runs, so a load failure could crash the
 * function instead of returning our own JSON error.
 */
async function getJwtCtor(): Promise<typeof import('google-auth-library').JWT> {
  try {
    const mod = await import('google-auth-library')
    return mod.JWT
  } catch (err) {
    logError('load google-auth-library', err)
    throw new Error('google-auth-library unavailable')
  }
}

function loadConfig(): ResolvedConfig | null {
  const keyB64 = process.env.GOOGLE_SA_KEY_B64?.trim()
  const sheetId = process.env.GOOGLE_SHEET_ID?.trim()
  const tab = process.env.GOOGLE_SHEET_TAB?.trim() || 'comments'

  if (!keyB64 || !sheetId) {
    return null
  }

  let parsed: unknown
  try {
    const decoded = Buffer.from(keyB64, 'base64').toString('utf8')
    parsed = JSON.parse(decoded)
  } catch {
    return null
  }

  if (!parsed || typeof parsed !== 'object') {
    return null
  }

  const record = parsed as Record<string, unknown>
  const clientEmail = typeof record.client_email === 'string' ? record.client_email.trim() : ''
  const privateKey = typeof record.private_key === 'string' ? record.private_key : ''

  if (!clientEmail || !privateKey) {
    return null
  }

  const siteOrigins = new Set<string>()
  const rawOrigins = process.env.SITE_ORIGINS ?? ''
  for (const part of rawOrigins.split(',')) {
    const trimmed = part.trim()
    if (!trimmed) continue
    try {
      siteOrigins.add(new URL(trimmed).origin)
    } catch {
      // Ignore malformed origin entry
    }
  }

  const configFingerprint = crypto
    .createHash('sha256')
    .update(`${keyB64}:${sheetId}:${tab}`)
    .digest('hex')

  return {
    creds: { client_email: clientEmail, private_key: privateKey },
    sheetId,
    tab,
    siteOrigins,
    configFingerprint,
  }
}

async function getAccessToken(config: ResolvedConfig): Promise<string> {
  if (cachedFingerprint !== config.configFingerprint) {
    cachedFingerprint = config.configFingerprint
    cachedJwtClient = null
    cachedToken = null
  }

  const now = Date.now()
  if (cachedToken && cachedToken.expiresAt - 60_000 > now) {
    return cachedToken.value
  }

  if (!cachedJwtClient) {
    const JwtCtor = await getJwtCtor()
    cachedJwtClient = new JwtCtor({
      email: config.creds.client_email,
      key: config.creds.private_key,
      scopes: SHEETS_SCOPE,
    })
  }

  const res = await cachedJwtClient.getAccessToken()
  const token = res.token
  if (!token) {
    throw new Error('Failed to acquire Google access token')
  }

  const expiry = cachedJwtClient.credentials.expiry_date
  cachedToken = {
    value: token,
    expiresAt: typeof expiry === 'number' ? expiry : now + 50 * 60 * 1000,
  }
  return token
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchGoogleWithRetry(
  url: string,
  init: RequestInit,
  token: string,
): Promise<Response> {
  const headers = new Headers(init.headers)
  headers.set('Authorization', `Bearer ${token}`)

  const first = await fetch(url, { ...init, headers })
  if (first.status !== 429 && first.status < 500) {
    return first
  }

  await sleep(RETRY_BACKOFF_MS)
  return fetch(url, { ...init, headers })
}

async function fetchSheetRows(config: ResolvedConfig, bypassCache = false): Promise<string[][]> {
  const cacheKey = `${config.sheetId}:${config.tab}`
  const now = Date.now()

  if (!bypassCache && rowsCache && rowsCache.key === cacheKey && rowsCache.expiresAt > now) {
    return rowsCache.rows
  }

  const token = await getAccessToken(config)
  const range = encodeURIComponent(`${config.tab}!A:F`)
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.sheetId)}/values/${range}?majorDimension=ROWS`

  const response = await fetchGoogleWithRetry(url, { method: 'GET' }, token)
  if (!response.ok) {
    throw new Error(`Sheets read failed with status ${response.status}`)
  }

  const data = (await response.json()) as { values?: unknown }
  const rawRows = Array.isArray(data.values) ? data.values : []
  const rows: string[][] = rawRows.map((row) =>
    Array.isArray(row) ? row.map((cell) => String(cell ?? '')) : [],
  )

  rowsCache = {
    key: cacheKey,
    rows,
    expiresAt: now + CACHE_TTL_MS,
  }

  return rows
}

async function appendSheetRow(config: ResolvedConfig, row: string[]): Promise<void> {
  const token = await getAccessToken(config)
  const rangeName = `${config.tab}!A:F`
  const encodedRange = encodeURIComponent(rangeName)
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.sheetId)}/values/${encodedRange}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`

  const response = await fetchGoogleWithRetry(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        range: rangeName,
        majorDimension: 'ROWS',
        values: [row],
      }),
    },
    token,
  )

  if (!response.ok) {
    throw new Error(`Sheets append failed with status ${response.status}`)
  }

  if (rowsCache && rowsCache.key === `${config.sheetId}:${config.tab}`) {
    rowsCache = {
      key: rowsCache.key,
      rows: [...rowsCache.rows, row],
      expiresAt: Date.now() + CACHE_TTL_MS,
    }
  } else {
    rowsCache = null
  }
}

function parseRowsToComments(rows: string[][]): ApiCommentItem[] {
  if (rows.length === 0) return []

  // Skip header row if present
  const first = rows[0]
  const hasHeader =
    first &&
    (first[0]?.trim().toLowerCase() === 'id' || first[1]?.trim().toLowerCase() === 'created_at')
  const dataRows = hasHeader ? rows.slice(1) : rows

  const visible: ApiCommentItem[] = []
  for (const row of dataRows) {
    const status = (row[5] ?? '').trim().toLowerCase()
    if (status !== 'visible') continue

    const id = (row[0] ?? '').trim()
    const createdAt = (row[1] ?? '').trim()
    const name = (row[2] ?? '').trim()
    const rawAtt = (row[3] ?? '').trim()
    const message = row[4] ?? ''

    if (!id || !name) continue
    const attendance: AttendanceStatus = VALID_ATTENDANCE.has(rawAtt)
      ? (rawAtt as AttendanceStatus)
      : 'present'

    visible.push({ id, createdAt, name, attendance, message })
  }

  // Newest first
  visible.reverse()
  return visible
}

function sanitizeMessage(raw: string): string {
  return raw
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function isOriginAllowed(req: VercelRequest, siteOrigins: Set<string>): boolean {
  const hostHeader = typeof req.headers.host === 'string' ? req.headers.host.toLowerCase() : ''
  const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : ''
  const refererHeader = typeof req.headers.referer === 'string' ? req.headers.referer.trim() : ''

  const checkUrl = (rawUrl: string): boolean => {
    try {
      const parsed = new URL(rawUrl)
      if (siteOrigins.has(parsed.origin)) return true
      if (hostHeader && parsed.host.toLowerCase() === hostHeader) return true
      return false
    } catch {
      return false
    }
  }

  if (originHeader) {
    return checkUrl(originHeader)
  }
  if (refererHeader) {
    return checkUrl(refererHeader)
  }

  return true
}

function getClientIpHash(req: VercelRequest): string {
  const xff = req.headers['x-forwarded-for']
  let rawIp = ''
  if (typeof xff === 'string') {
    rawIp = xff.split(',')[0]?.trim() ?? ''
  } else if (Array.isArray(xff) && xff.length > 0) {
    rawIp = xff[0]?.split(',')[0]?.trim() ?? ''
  }

  if (!rawIp) {
    rawIp = req.socket?.remoteAddress ?? 'unknown'
  }

  return crypto.createHash('sha256').update(`${IP_HASH_SALT}:${rawIp}`).digest('hex')
}

function checkRateLimit(ipHash: string, now: number): { allowed: boolean; retryAfterSec: number } {
  const existing = ipRateMap.get(ipHash) ?? []
  const recent = existing.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS)

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRateMap.set(ipHash, recent)
    const oldest = recent[0] ?? now
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000))
    return { allowed: false, retryAfterSec }
  }

  ipRateMap.set(ipHash, recent)
  return { allowed: true, retryAfterSec: 0 }
}

function recordRateLimitHit(ipHash: string, now: number): void {
  const existing = ipRateMap.get(ipHash) ?? []
  const recent = existing.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS)
  recent.push(now)
  ipRateMap.set(ipHash, recent)

  // Prevent unbounded memory growth
  if (ipRateMap.size > 2000) {
    for (const [key, timestamps] of ipRateMap.entries()) {
      if (timestamps.every((ts) => now - ts >= RATE_LIMIT_WINDOW_MS)) {
        ipRateMap.delete(key)
      }
    }
  }
}

async function readJsonBody(
  req: VercelRequest,
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; status: number; error: string }> {
  const contentLength = Number(req.headers['content-length'])
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return { ok: false, status: 413, error: 'Ukuran data terlalu besar (maksimal 4 KB).' }
  }

  let parsed: unknown

  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
        return { ok: false, status: 413, error: 'Ukuran data terlalu besar (maksimal 4 KB).' }
      }
      try {
        parsed = JSON.parse(req.body)
      } catch {
        return { ok: false, status: 400, error: 'Format JSON tidak valid.' }
      }
    } else if (Buffer.isBuffer(req.body)) {
      if (req.body.byteLength > MAX_BODY_BYTES) {
        return { ok: false, status: 413, error: 'Ukuran data terlalu besar (maksimal 4 KB).' }
      }
      try {
        parsed = JSON.parse(req.body.toString('utf8'))
      } catch {
        return { ok: false, status: 400, error: 'Format JSON tidak valid.' }
      }
    } else if (typeof req.body === 'object' && req.body !== null) {
      const serialized = JSON.stringify(req.body)
      if (Buffer.byteLength(serialized, 'utf8') > MAX_BODY_BYTES) {
        return { ok: false, status: 413, error: 'Ukuran data terlalu besar (maksimal 4 KB).' }
      }
      parsed = req.body
    } else {
      return { ok: false, status: 400, error: 'Format JSON tidak valid.' }
    }
  } else {
    const chunks: Buffer[] = []
    let totalBytes = 0

    try {
      for await (const chunk of req) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
        totalBytes += buf.byteLength
        if (totalBytes > MAX_BODY_BYTES) {
          return { ok: false, status: 413, error: 'Ukuran data terlalu besar (maksimal 4 KB).' }
        }
        chunks.push(buf)
      }
    } catch (err) {
      logError('read body', err)
      return { ok: false, status: 400, error: 'Gagal membaca data permintaan.' }
    }

    const rawText = Buffer.concat(chunks).toString('utf8')
    try {
      parsed = JSON.parse(rawText)
    } catch {
      return { ok: false, status: 400, error: 'Format JSON tidak valid.' }
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, status: 400, error: 'Data permintaan harus berupa objek JSON.' }
  }

  return { ok: true, data: parsed as Record<string, unknown> }
}

function getQueryParam(req: VercelRequest, key: string): string {
  const q = req.query?.[key]
  if (typeof q === 'string') return q
  if (Array.isArray(q) && q.length > 0) return q[0] ?? ''
  return ''
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  try {
    await route(req, res)
  } catch (err) {
    // Last-resort guard: reply with our own JSON instead of a platform crash.
    logError('unhandled', err)
    if (!res.headersSent) {
      res.setHeader('Cache-Control', 'no-store')
      res.status(503).json({ error: 'Layanan ucapan sedang tidak tersedia.' })
    }
  }
}

async function route(req: VercelRequest, res: VercelResponse): Promise<void> {
  const method = (req.method ?? 'GET').toUpperCase()

  if (method !== 'GET' && method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    res.setHeader('Cache-Control', 'no-store')
    res.status(405).json({ error: 'Metode tidak diizinkan.' })
    return
  }

  // Health check: replies without touching Sheets or any environment variable.
  if (method === 'GET' && getQueryParam(req, 'ping') === '1') {
    res.setHeader('Cache-Control', 'no-store')
    res.status(200).json({ ok: true })
    return
  }

  const config = loadConfig()
  if (!config) {
    console.error('[api/comments] config: missing or invalid credentials/sheet id')
    res.setHeader('Cache-Control', 'no-store')
    res.status(503).json({ error: 'Layanan ucapan sedang tidak tersedia.' })
    return
  }

  if (method === 'GET') {
    const rawPage = Number.parseInt(getQueryParam(req, 'page'), 10)
    const rawSize = Number.parseInt(getQueryParam(req, 'pageSize'), 10)

    const pageSize = Number.isFinite(rawSize)
      ? Math.min(MAX_PAGE_SIZE, Math.max(1, rawSize))
      : DEFAULT_PAGE_SIZE

    try {
      const rows = await fetchSheetRows(config)
      const allComments = parseRowsToComments(rows)
      const total = allComments.length
      const totalPages = Math.max(1, Math.ceil(total / pageSize))
      const page = Number.isFinite(rawPage)
        ? Math.min(totalPages, Math.max(1, rawPage))
        : 1

      const start = (page - 1) * pageSize
      const items = allComments.slice(start, start + pageSize)

      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=15, stale-while-revalidate=60')
      res.status(200).json({
        items,
        total,
        page,
        pageSize,
      })
    } catch (err) {
      logError('GET list', err)
      res.setHeader('Cache-Control', 'no-store')
      res.status(503).json({ error: 'Gagal memuat daftar ucapan. Silakan coba lagi.' })
    }
    return
  }

  // POST
  res.setHeader('Cache-Control', 'no-store')

  if (!isOriginAllowed(req, config.siteOrigins)) {
    res.status(403).json({ error: 'Permintaan lintas situs tidak diizinkan.' })
    return
  }

  const contentType = String(req.headers['content-type'] ?? '').toLowerCase()
  if (!contentType.includes('application/json')) {
    res.status(415).json({ error: 'Tipe konten harus application/json.' })
    return
  }

  const bodyResult = await readJsonBody(req)
  if (!bodyResult.ok) {
    res.status(bodyResult.status).json({ error: bodyResult.error })
    return
  }

  const body = bodyResult.data

  // Honeypot: silently succeed without writing
  if (typeof body.hp === 'string' && body.hp.trim().length > 0) {
    res.status(200).json({ ok: true })
    return
  }

  // Validate form fill time
  const now = Date.now()
  const ts = typeof body.ts === 'number' ? body.ts : Number.NaN
  if (
    !Number.isFinite(ts) ||
    ts > now + 60_000 ||
    now - ts < MIN_FORM_FILL_MS ||
    now - ts > MAX_FORM_AGE_MS
  ) {
    res.status(400).json({
      error: 'Pengisian terlalu cepat atau sesi formulir tidak valid. Silakan coba lagi.',
    })
    return
  }

  // Validate name
  if (typeof body.name !== 'string') {
    res.status(400).json({ error: 'Nama tidak boleh kosong.' })
    return
  }
  const { name } = sanitizeGuestName(body.name)
  if (!name) {
    res.status(400).json({ error: 'Nama tidak boleh kosong.' })
    return
  }

  // Validate attendance
  const attendance = typeof body.attendance === 'string' ? body.attendance.trim() : ''
  if (!VALID_ATTENDANCE.has(attendance)) {
    res.status(400).json({ error: 'Pilihan kehadiran tidak valid.' })
    return
  }

  // Validate message (0-500 code points)
  if (body.message !== undefined && typeof body.message !== 'string') {
    res.status(400).json({ error: 'Format ucapan tidak valid.' })
    return
  }
  const message = sanitizeMessage(typeof body.message === 'string' ? body.message : '')
  if (Array.from(message).length > MAX_MESSAGE_CODE_POINTS) {
    res.status(400).json({
      error: `Ucapan maksimal ${MAX_MESSAGE_CODE_POINTS} karakter.`,
    })
    return
  }

  // Rate limit per IP hash
  const ipHash = getClientIpHash(req)
  const rateCheck = checkRateLimit(ipHash, now)
  if (!rateCheck.allowed) {
    res.setHeader('Retry-After', String(rateCheck.retryAfterSec))
    res.status(429).json({
      error: 'Terlalu banyak kiriman dari perangkat Anda. Silakan tunggu beberapa menit.',
    })
    return
  }

  // ClientId & duplicate check
  const clientId = typeof body.clientId === 'string' ? body.clientId.trim().slice(0, 100) : ''
  if (clientId) {
    // Prune stale clientIds (> 1 hour)
    for (const [cid, seenAt] of recentClientIds.entries()) {
      if (now - seenAt > 60 * 60 * 1000) {
        recentClientIds.delete(cid)
      }
    }
    if (recentClientIds.has(clientId)) {
      res.status(409).json({ error: 'Ucapan Anda sudah terkirim sebelumnya.' })
      return
    }
  }

  try {
    const existingRows = await fetchSheetRows(config)
    const dataRows =
      existingRows.length > 0 && existingRows[0]?.[0]?.trim().toLowerCase() === 'id'
        ? existingRows.slice(1)
        : existingRows
    const recentRows = dataRows.slice(-DUPLICATE_LOOKBACK_ROWS)

    const normalizedName = name.toLowerCase()
    const normalizedMessage = message.toLowerCase()
    const isDuplicate = recentRows.some((row) => {
      const rowName = (row[2] ?? '').trim().toLowerCase()
      const rowMsg = (row[4] ?? '').trim().toLowerCase()
      return rowName === normalizedName && rowMsg === normalizedMessage
    })

    if (isDuplicate) {
      res.status(409).json({ error: 'Ucapan yang sama sudah pernah dikirim.' })
      return
    }

    const id = crypto.randomUUID()
    const createdAt = new Date().toISOString()

    await appendSheetRow(config, [id, createdAt, name, attendance, message, 'visible'])

    recordRateLimitHit(ipHash, now)
    if (clientId) {
      recentClientIds.set(clientId, now)
    }

    res.status(201).json({
      ok: true,
      item: {
        id,
        createdAt,
        name,
        attendance: attendance as AttendanceStatus,
        message,
      },
    })
  } catch (err) {
    logError('POST save', err)
    res.status(503).json({ error: 'Gagal menyimpan ucapan. Silakan coba lagi.' })
  }
}
