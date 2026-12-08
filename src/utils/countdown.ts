import { scheduleTargetISO, type Schedule } from '../data/invitation.ts'
import type { EventFilter } from './guest.ts'

export interface CountdownLabels {
  akadLabel: string
  receptionLabel: string
  completedTitle: string
  completedText: string
}

export interface CountdownState {
  completed: boolean
  label: string
  completedText: string
  days: number
  hours: number
  minutes: number
  seconds: number
}

/**
 * Computes the active countdown target in order:
 * 1. Akad until its target timestamp passes
 * 2. Resepsi (earliest upcoming session) until it passes
 * 3. Thank-you state (never negative)
 */
export function computeCountdownStage(
  nowMs: number,
  akad: Schedule,
  receptions: Schedule[],
  labels: CountdownLabels,
  eventFilter: EventFilter = 'both',
): CountdownState {
  const targets: { label: string; targetMs: number }[] = []

  if (eventFilter === 'both' || eventFilter === 'akad') {
    targets.push({
      label: labels.akadLabel,
      targetMs: new Date(scheduleTargetISO(akad)).getTime(),
    })
  }

  if (eventFilter === 'both' || eventFilter === 'resepsi') {
    for (const rec of receptions) {
      targets.push({
        label: rec.sessionLabel ? `${labels.receptionLabel} — ${rec.sessionLabel}` : labels.receptionLabel,
        targetMs: new Date(scheduleTargetISO(rec)).getTime(),
      })
    }
  }

  targets.sort((a, b) => a.targetMs - b.targetMs)

  const upcoming = targets.find((t) => t.targetMs > nowMs)
  if (!upcoming) {
    return {
      completed: true,
      label: labels.completedTitle,
      completedText: labels.completedText,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    }
  }

  const diff = Math.max(0, upcoming.targetMs - nowMs)
  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return {
    completed: false,
    label: upcoming.label,
    completedText: '',
    days,
    hours,
    minutes,
    seconds,
  }
}
