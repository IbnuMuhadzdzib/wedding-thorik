import type { InjectionKey } from 'vue'

/**
 * Guest name & event-filter utilities shared by the invitation page and /generator.
 * Rendered with {{ }} only (never v-html).
 */

export const GUEST_FALLBACK = 'Bapak/Ibu/Saudara/i'
export const MAX_GUEST_LENGTH = 80

export type EventFilter = 'both' | 'akad' | 'resepsi'

export const EVENT_FILTER_KEY: InjectionKey<EventFilter> = Symbol('event-filter')

export interface SanitizedGuestName {
  name: string
  truncated: boolean
}

/**
 * Sanitizes a guest name according to the project rules:
 * - normalizes tabs/newlines to spaces
 * - strips ASCII & C1 control characters
 * - collapses repeated whitespace and trims edges
 * - caps at 80 Unicode code points (never splitting surrogate pairs / emoji)
 */
export function sanitizeGuestName(raw: string): SanitizedGuestName {
  const cleaned = raw
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

  if (!cleaned) {
    return { name: '', truncated: false }
  }

  const points = Array.from(cleaned)
  if (points.length <= MAX_GUEST_LENGTH) {
    return { name: cleaned, truncated: false }
  }

  return {
    name: points.slice(0, MAX_GUEST_LENGTH).join('').trim(),
    truncated: true,
  }
}

export function getGuestName(search: string): string {
  const raw = new URLSearchParams(search).get('to') ?? ''
  const { name } = sanitizeGuestName(raw)
  return name || GUEST_FALLBACK
}

/**
 * Returns the sanitized ?to= query parameter for form prefill,
 * or empty string when no guest query was provided.
 */
export function getGuestInputValue(search: string): string {
  const raw = new URLSearchParams(search).get('to') ?? ''
  return sanitizeGuestName(raw).name
}

/**
 * Parses the ?e= event-filter query parameter.
 * Accepts "akad", "resepsi", or "keduanya"; anything else (incl. empty) falls
 * back to `fallback` so the caller controls its own default invitation kind.
 */
export function parseEventFilter(search: string, fallback: EventFilter = 'both'): EventFilter {
  const raw = new URLSearchParams(search).get('e')?.trim().toLowerCase()
  if (raw === 'akad') return 'akad'
  if (raw === 'resepsi') return 'resepsi'
  if (raw === 'keduanya') return 'both'
  return fallback
}

/**
 * Inverse of `parseEventFilter`: the explicit `?e=` value for a filter.
 * The generator always writes one, so links keep their meaning if the
 * default invitation kind changes later.
 */
export function eventFilterParam(filter: EventFilter): string {
  return filter === 'both' ? 'keduanya' : filter
}
