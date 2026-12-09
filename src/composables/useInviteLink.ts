import {
  formatParents,
  invitation,
  invitationLabel,
  scheduleTargetISO,
  type Schedule,
} from '../data/invitation'
import { formatDateID, formatScheduleTimeID } from '../utils/datetime'
import { GUEST_FALLBACK, eventFilterParam, sanitizeGuestName, type EventFilter } from '../utils/guest'

export interface DomainValidation {
  origin: string
  valid: boolean
  isLocalWarning: boolean
  error?: string
}

export interface PhoneNormalization {
  empty: boolean
  valid: boolean
  normalized: string
  error?: string
}

export interface BulkParsedLine {
  index: number
  rawLine: string
  name: string
  truncated: boolean
  phone: PhoneNormalization
  isDuplicate: boolean
}

function isLocalOrPrivateHostname(hostname: string): boolean {
  const host = hostname.toLowerCase()
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host === '::1' ||
    host === '[::1]' ||
    host === '0.0.0.0'
  ) {
    return true
  }

  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
  if (!ipv4) return false

  const a = Number(ipv4[1])
  const b = Number(ipv4[2])
  if (a === 127) return true
  if (a === 10) return true
  if (a === 192 && b === 168) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 169 && b === 254) return true
  return false
}

/**
 * Validates and normalizes the editable invitation base domain.
 * Flags localhost, 127.0.0.1, and private IPs with a warning so links aren't sent accidentally.
 */
export function normalizeDomainInput(raw: string): DomainValidation {
  const trimmed = raw.trim()
  if (!trimmed) {
    return {
      origin: '',
      valid: false,
      isLocalWarning: false,
      error: 'Domain undangan wajib diisi.',
    }
  }

  const hasScheme = /^https?:\/\//i.test(trimmed)
  const guessedScheme = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/i.test(
    trimmed,
  )
    ? 'http://'
    : 'https://'

  let parsed: URL
  try {
    parsed = new URL(hasScheme ? trimmed : `${guessedScheme}${trimmed}`)
  } catch {
    return {
      origin: '',
      valid: false,
      isLocalWarning: false,
      error: 'Format domain tidak valid. Contoh: https://undangan.contoh.id',
    }
  }

  if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || !parsed.hostname) {
    return {
      origin: '',
      valid: false,
      isLocalWarning: false,
      error: 'Domain harus menggunakan protokol http:// atau https://.',
    }
  }

  const pathname = parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/+$/, '')
  const origin = `${parsed.origin}${pathname}`

  return {
    origin,
    valid: true,
    isLocalWarning: isLocalOrPrivateHostname(parsed.hostname),
  }
}

/**
 * Builds `<domain>/?to=<nama>&e=<jenis>` using URLSearchParams. The event kind is
 * always written explicitly so an already-shared link never changes meaning when
 * the default event in `invitation.ts` changes.
 */
export function buildInviteUrl(
  baseOrigin: string,
  guestName: string,
  eventFilter: EventFilter,
): string {
  const cleanBase = baseOrigin.trim().replace(/\/+$/, '')
  const url = new URL(`${cleanBase}/`)
  if (guestName) {
    url.searchParams.set('to', guestName)
  }
  url.searchParams.set('e', eventFilterParam(eventFilter))
  return url.toString()
}

/**
 * Normalizes an Indonesian/international WhatsApp phone number:
 * - Strips spaces, dashes, parentheses, dots, and leading '+'
 * - Converts leading '0' (e.g. 08xx) into '62' (628xx)
 * - Validates 10–15 numeric digits
 */
export function normalizeWhatsAppPhone(raw: string): PhoneNormalization {
  const trimmed = raw.trim()
  if (!trimmed) {
    return { empty: true, valid: true, normalized: '' }
  }

  if (/[^\d\s+\-().]/.test(trimmed)) {
    return {
      empty: false,
      valid: false,
      normalized: '',
      error: 'Nomor hanya boleh berisi angka, spasi, +, -, atau tanda kurung.',
    }
  }

  let digits = trimmed.replace(/[\s+\-().]/g, '')
  if (digits.startsWith('0')) {
    digits = `62${digits.slice(1)}`
  }

  if (!/^\d{10,15}$/.test(digits)) {
    return {
      empty: false,
      valid: false,
      normalized: digits,
      error: 'Nomor WhatsApp harus 10–15 digit (mis. 0813... atau +62 813...).',
    }
  }

  return { empty: false, valid: true, normalized: digits }
}

function formatScheduleBullet(schedule: Schedule): string {
  const iso = scheduleTargetISO(schedule)
  const dateText = formatDateID(iso)
  const timeText = formatScheduleTimeID(schedule)
  const title = schedule.sessionLabel ? `${schedule.label} (${schedule.sessionLabel})` : schedule.label
  const venueParts = [schedule.venue.name.trim(), schedule.venue.address.trim()].filter(Boolean)
  const venueText = venueParts.join(', ')

  const details = [dateText, timeText].filter(Boolean).join(' • ')
  return venueText ? `• *${title}*: ${details}\n  ${venueText}` : `• *${title}*: ${details}`
}

/**
 * Builds the event summary dynamically from invitation.ts using Intl.DateTimeFormat('id-ID').
 */
export function formatEventSummary(eventFilter: EventFilter): string {
  const lines: string[] = []
  if (eventFilter === 'both' || eventFilter === 'akad') {
    lines.push(formatScheduleBullet(invitation.akad))
  }
  if (eventFilter === 'both' || eventFilter === 'resepsi') {
    for (const rec of invitation.receptions) {
      lines.push(formatScheduleBullet(rec))
    }
  }
  return lines.join('\n')
}

/**
 * Bidi controls. The message is mostly Indonesian, but starts with Arabic
 * (`{{bismillah}}`); without a leading LRM, WhatsApp picks an RTL base direction
 * and right-aligns every line (punctuation and emoji end up on the wrong side).
 * Arabic runs are isolated so they stay RTL internally without flipping the rest.
 */
const LRM = '\u200E'
const RLI = '\u2067'
const PDI = '\u2069'
const isolateRtl = (value: string): string => `${RLI}${value}${PDI}`

export function renderWhatsAppMessage(
  templateText: string,
  params: { guestName: string; link: string; eventFilter: EventFilter },
): string {
  const displayName = params.guestName || GUEST_FALLBACK
  const couple = `${invitation.groom.nickname} & ${invitation.bride.nickname}`
  const coupleFull = `${invitation.groom.fullName} & ${invitation.bride.fullName}`
  const eventSummary = formatEventSummary(params.eventFilter)
  const { copy, verse, akad } = invitation

  const tokens: Record<string, string> = {
    nama: displayName,
    link: params.link,
    mempelai: couple,
    mempelaiLengkap: coupleFull,
    acara: eventSummary,
    bismillah: isolateRtl(copy.bismillah),
    label: invitationLabel(params.eventFilter),
    salamPembuka: copy.salamOpening,
    salamPenutup: copy.salamClosing,
    pembuka: copy.akadIntro,
    ayatIntro: copy.verseIntro,
    ayat: isolateRtl(verse.arabic),
    terjemahan: verse.translation,
    rujukan: verse.source,
    penutup: copy.akadClosing,
    terimaKasih: copy.thanks,
    hormatKami: copy.signOff,
    penandatangan: copy.signatory,
    namaPria: invitation.groom.fullName,
    namaWanita: invitation.bride.fullName,
    orangtuaPria: formatParents(invitation.groom),
    orangtuaWanita: formatParents(invitation.bride),
    tanggal: formatDateID(scheduleTargetISO(akad)),
    waktu: formatScheduleTimeID(akad) ?? '',
  }

  const rendered = templateText.replace(/\{\{(\w+)\}\}/g, (match, key: string) => tokens[key] ?? match)
  return `${LRM}${rendered}`
}

export function buildWhatsAppUrl(message: string, normalizedPhone?: string): string {
  const textParam = encodeURIComponent(message)
  return normalizedPhone
    ? `https://wa.me/${normalizedPhone}?text=${textParam}`
    : `https://wa.me/?text=${textParam}`
}

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`
  }
  return value
}

export function buildGuestCsv(rows: Array<{ name: string; link: string }>): string {
  const header = 'nama,link'
  const lines = rows.map((row) => `${escapeCsvCell(row.name)},${escapeCsvCell(row.link)}`)
  return `\uFEFF${[header, ...lines].join('\r\n')}`
}

export function parseBulkGuestLines(rawText: string): BulkParsedLine[] {
  const lines = rawText.split(/\r?\n/)
  const parsed: Array<Omit<BulkParsedLine, 'isDuplicate'>> = []
  const counts = new Map<string, number>()

  lines.forEach((rawLine, idx) => {
    if (!rawLine.trim()) return
    const pipeIdx = rawLine.indexOf('|')
    const rawName = pipeIdx >= 0 ? rawLine.slice(0, pipeIdx) : rawLine
    const rawPhone = pipeIdx >= 0 ? rawLine.slice(pipeIdx + 1) : ''

    const { name, truncated } = sanitizeGuestName(rawName)
    if (!name) return

    const phone = normalizeWhatsAppPhone(rawPhone)
    const key = name.toLocaleLowerCase('id-ID')
    counts.set(key, (counts.get(key) ?? 0) + 1)

    parsed.push({
      index: idx + 1,
      rawLine,
      name,
      truncated,
      phone,
    })
  })

  return parsed.map((row) => ({
    ...row,
    isDuplicate: (counts.get(row.name.toLocaleLowerCase('id-ID')) ?? 0) > 1,
  }))
}
