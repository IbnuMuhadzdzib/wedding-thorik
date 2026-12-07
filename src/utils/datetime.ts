/**
 * Date/time formatting helpers.
 * All display strings derive from ISO values via Intl.DateTimeFormat('id-ID').
 * Timezone is pinned to Asia/Jakarta so output is deterministic (labelled WIB).
 */

const LOCALE = 'id-ID'
const TIME_ZONE = 'Asia/Jakarta'

const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: TIME_ZONE,
})

const timeFormatter = new Intl.DateTimeFormat(LOCALE, {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TIME_ZONE,
})

/** e.g. "Sabtu, 12 Juni 2027" */
export function formatDateID(iso: string): string {
  return dateFormatter.format(new Date(iso))
}

/** e.g. "09.00" */
export function formatTimeID(iso: string): string {
  return timeFormatter.format(new Date(iso))
}

/** e.g. "13.00 - 17.00 WIB" */
export function formatTimeRangeID(startISO: string, endISO: string): string {
  return `${formatTimeID(startISO)} - ${formatTimeID(endISO)} WIB`
}
