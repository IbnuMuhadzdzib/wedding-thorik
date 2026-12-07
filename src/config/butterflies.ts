/**
 * Butterfly field configuration (Fase 3).
 *
 * Everything a butterfly needs — image sources, size, count, speed — lives here so the
 * components stay asset-agnostic: swapping in the final butterfly = changing `sources`
 * (or adding variants) without touching any component code.
 *
 * Asset policy: the SVG below is a temporary neutral placeholder; the real butterfly
 * is sourced in the "Sourcing Aset" phase (see docs/06-asset-spec.md, A10).
 */

// Imported as a URL by Vite, so the placeholder path is never hardcoded in a component.
import butterflyPlaceholder from '../assets/butterfly.svg'

export type ReducedMotionMode = 'none' | 'static'

export interface ButterflyConfig {
  /**
   * One or more whole-butterfly images. Variant count = `sources.length`;
   * instances are distributed round-robin across them.
   */
  sources: string[]
  /** Instance count per breakpoint (viewport width driven). */
  mobileCount: number
  desktopCount: number
  /** Viewport width (px) at which `desktopCount` applies. */
  desktopMinWidth: number
  /** Rendered width range (px). Also drives per-butterfly scale variation. */
  minSizePx: number
  maxSizePx: number
  /** Per-butterfly opacity range (variation, not uniformity). */
  minOpacity: number
  maxOpacity: number
  /** Wing-flap (CSS) duration range, ms. */
  flapMinDurationMs: number
  flapMaxDurationMs: number
  /** Flight path: random waypoints per loop (closed loop, no snap). */
  minWaypoints: number
  maxWaypoints: number
  /** Drift offset from the home point, px. */
  driftRangeXPx: number
  driftRangeYPx: number
  /** Per-waypoint travel duration, seconds (speed variation). */
  minSegmentDurationS: number
  maxSegmentDurationS: number
  /** "Fly in from the edge" (used by the Fase 4 master timeline). */
  flightDurationS: number
  flightStaggerS: number
  /** Layer z-order, per docs/06-asset-spec.md (butterflies = 40). */
  zIndex: number
  /** `none` = render nothing when reduced motion is requested (smoothest). */
  reducedMotionMode: ReducedMotionMode
}

export const butterflyConfig: ButterflyConfig = {
  sources: [butterflyPlaceholder],

  mobileCount: 4,
  desktopCount: 8,
  desktopMinWidth: 1024,

  minSizePx: 26,
  maxSizePx: 46,

  minOpacity: 0.55,
  maxOpacity: 0.9,

  flapMinDurationMs: 320,
  flapMaxDurationMs: 620,

  minWaypoints: 3,
  maxWaypoints: 5,
  driftRangeXPx: 40,
  driftRangeYPx: 90,
  minSegmentDurationS: 3.5,
  maxSegmentDurationS: 6.5,

  flightDurationS: 1.4,
  flightStaggerS: 0.12,

  zIndex: 40,

  reducedMotionMode: 'none',
}
