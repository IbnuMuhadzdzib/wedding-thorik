/**
 * Butterfly field configuration (Fase 3 / Fase 5c v2).
 *
 * Asset policy: `wingSrc` is a top-down LEFT wing SVG placeholder; the right wing
 * mirrors it horizontally so any top-down butterfly image can be split down the center
 * and plugged in here without touching component code.
 */

import butterflyBody from '../assets/butterfly-body.svg'
import butterflyWing from '../assets/butterfly-wing.svg'

export type ReducedMotionMode = 'none' | 'static'

export interface ButterflyConfig {
  wingSrc: string
  bodySrc: string
  /** Instance count per breakpoint (Fase 5c decision: 6 mobile / 10 desktop). */
  mobileCount: number
  desktopCount: number
  desktopMinWidth: number
  /** Rendered width range (px) — drives per-butterfly scale variation. */
  minSizePx: number
  maxSizePx: number
  minOpacity: number
  maxOpacity: number
  /** Smooth noise flight speed factor range. */
  minSpeed: number
  maxSpeed: number
  /** Roaming radius (% of viewport) around each butterfly's home region. */
  roamXPercent: number
  roamYPercent: number
  /** Wing flap frequency range (Hz) during active flapping bursts. */
  flapMinHz: number
  flapMaxHz: number
  /** Entry stagger (s) starting around 2.8s in the master timeline. */
  entryDurationS: number
  entryStaggerS: number
  zIndex: number
  reducedMotionMode: ReducedMotionMode
}

export const butterflyConfig: ButterflyConfig = {
  wingSrc: butterflyWing,
  bodySrc: butterflyBody,

  mobileCount: 6,
  desktopCount: 10,
  desktopMinWidth: 1024,

  minSizePx: 26,
  maxSizePx: 44,

  minOpacity: 0.72,
  maxOpacity: 0.96,

  minSpeed: 0.36,
  maxSpeed: 0.62,

  roamXPercent: 28,
  roamYPercent: 22,

  flapMinHz: 4.4,
  flapMaxHz: 6.8,

  entryDurationS: 1.5,
  entryStaggerS: 0.28,

  zIndex: 40,
  reducedMotionMode: 'none',
}
