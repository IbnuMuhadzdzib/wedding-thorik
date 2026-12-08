/**
 * Guest name from the ?to= query param.
 * Rendered with {{ }} only (never v-html). Always returns a safe, non-empty string.
 */

export const GUEST_FALLBACK = 'Bapak/Ibu/Saudara/i'

const MAX_GUEST_LENGTH = 80

export function getGuestName(search: string): string {
  const raw = new URLSearchParams(search).get('to') ?? ''
  const name = raw.replace(/\s+/g, ' ').trim()
  if (!name) return GUEST_FALLBACK

  // Slice by code points so emoji / surrogate pairs are never cut in half.
  return Array.from(name).slice(0, MAX_GUEST_LENGTH).join('')
}

/**
 * Returns the sanitized ?to= query parameter for form prefill,
 * or empty string when no guest query was provided.
 */
export function getGuestInputValue(search: string): string {
  const raw = new URLSearchParams(search).get('to') ?? ''
  const name = raw.replace(/\s+/g, ' ').trim()
  if (!name) return ''

  return Array.from(name).slice(0, MAX_GUEST_LENGTH).join('')
}
