/**
 * Date/time formatting helpers.
 * All display strings derive from ISO values via Intl.DateTimeFormat('id-ID').
 * Timezone is pinned to Asia/Jakarta so output is deterministic (labelled WIB).
 */
import { scheduleTargetISO, type Schedule } from '../data/invitation'

const LOCALE = 'id-ID'
const TIME_ZONE = 'Asia/Jakarta'

const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: TIME_ZONE,
})

const weekdayFormatter = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'long',
  timeZone: TIME_ZONE,
})

const dayMonthYearFormatter = new Intl.DateTimeFormat(LOCALE, {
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

const commentDateFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TIME_ZONE,
})

/** e.g. "Senin, 21 Desember 2026" */
export function formatDateID(iso: string): string {
  return dateFormatter.format(new Date(iso))
}

/** e.g. "Senin" */
export function formatWeekdayID(iso: string): string {
  return weekdayFormatter.format(new Date(iso))
}

/** e.g. "21 Desember 2026" */
export function formatDayMonthYearID(iso: string): string {
  return dayMonthYearFormatter.format(new Date(iso))
}

/** e.g. "09.00" */
export function formatTimeID(iso: string): string {
  return timeFormatter.format(new Date(iso))
}

/** e.g. "13.00 - 17.00 WIB" */
export function formatTimeRangeID(startISO: string, endISO: string): string {
  return `${formatTimeID(startISO)} - ${formatTimeID(endISO)} WIB`
}

/**
 * Formats optional schedule time from `startTime` / `endTime` via Intl.DateTimeFormat.
 * Returns null when `startTime` is empty (so components never render "00.00 WIB").
 */
export function formatScheduleTimeID(schedule: Pick<Schedule, 'dateISO' | 'startTime' | 'endTime'>): string | null {
  const start = schedule.startTime?.trim()
  if (!start) return null

  const startISO = scheduleTargetISO({ dateISO: schedule.dateISO, startTime: start })
  const end = schedule.endTime?.trim()
  if (!end) {
    return `${formatTimeID(startISO)} WIB`
  }

  const endISO = scheduleTargetISO({ dateISO: schedule.dateISO, startTime: end })
  return formatTimeRangeID(startISO, endISO)
}

/**
 * e.g. "Pukul 10.00 WIB"; null when `startTime` is empty so no clock is shown.
 * The hour/minute digits come from Intl.DateTimeFormat('id-ID').
 */
export function formatScheduleClockID(
  schedule: Pick<Schedule, 'dateISO' | 'startTime' | 'endTime'>,
): string | null {
  const time = formatScheduleTimeID(schedule)
  return time ? `Pukul ${time}` : null
}

/** e.g. "8 Desember 2026, 11.15" */
export function formatCommentDateID(iso: string): string {
  return commentDateFormatter.format(new Date(iso))
}
