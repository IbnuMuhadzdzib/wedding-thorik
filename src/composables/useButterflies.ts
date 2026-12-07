import { gsap } from 'gsap'
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

import { butterflyConfig } from '../config/butterflies'

export interface ButterflyItem {
  id: number
  src: string
  /** Rendered width in px. */
  size: number
  flapDurationMs: number
  opacity: number
  /** Home position, viewport-relative (%). */
  leftPercent: number
  topPercent: number
  /** Off-screen start offset (px) relative to home. */
  fromX: number
  fromY: number
  /** Closed-loop drift offsets (px) relative to home; last point returns to 0,0. */
  waypoints: Array<{ x: number; y: number; duration: number }>
}

/** Dev-only introspection used by the Playwright leak check. */
interface ButterflyFieldDebug {
  active: () => number
  elements: () => number
  listenerAttached: () => boolean
  destroyed: () => boolean
}

const RESIZE_DEBOUNCE_MS = 200
const VISIBILITY_EVENT = 'visibilitychange'

function rand(min: number, max: number): number {
  return gsap.utils.random(min, max)
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * Butterfly field controller.
 *
 * All motion lives in two GSAP timelines owned by this composable (`arrival` + `drift`),
 * so nothing runs loose: Fase 4's master timeline can `add(flyIn())`, and everything is
 * paused/resumed/killed through `start`/`stop`/`destroy`.
 */
export function useButterflies() {
  const items = ref<ButterflyItem[]>([])
  const containerRef = ref<HTMLElement | null>(null)
  /** True while the field is paused (hidden tab or `stop()`); drives the CSS flap. */
  const paused = ref(false)

  let els: HTMLElement[] = []
  let arrival: gsap.core.Timeline | null = null
  let drift: gsap.core.Timeline | null = null
  let initialized = false
  let arrived = false
  let desiredActive = false
  let destroyed = false
  let listenerAttached = false
  let count = 0
  let resizeTimer: number | null = null

  /** Instance count for the current viewport, or 0 when motion is reduced. */
  function effectiveCount(): number {
    const cfg = butterflyConfig
    if (cfg.reducedMotionMode === 'none' && prefersReducedMotion()) return 0
    return window.innerWidth >= cfg.desktopMinWidth ? cfg.desktopCount : cfg.mobileCount
  }

  function buildItems(): void {
    const cfg = butterflyConfig
    const n = effectiveCount()
    const list: ButterflyItem[] = []

    for (let i = 0; i < n; i++) {
      const src = cfg.sources[i % cfg.sources.length]
      if (!src) continue

      const size = rand(cfg.minSizePx, cfg.maxSizePx)
      const waypointCount = Math.round(rand(cfg.minWaypoints, cfg.maxWaypoints))
      const waypoints: ButterflyItem['waypoints'] = []
      for (let w = 0; w < waypointCount; w++) {
        waypoints.push({
          x: rand(-cfg.driftRangeXPx, cfg.driftRangeXPx),
          y: rand(-cfg.driftRangeYPx, cfg.driftRangeYPx),
          duration: rand(cfg.minSegmentDurationS, cfg.maxSegmentDurationS),
        })
      }
      // Close the loop (return to home) so `repeat: -1` never snaps.
      waypoints.push({
        x: 0,
        y: 0,
        duration: rand(cfg.minSegmentDurationS, cfg.maxSegmentDurationS),
      })

      const leftPercent = rand(8, 92)
      const topPercent = rand(10, 90)
      // Start from the nearest horizontal edge (off-screen).
      const edgeOffset = window.innerWidth * 0.5 + size
      const fromLeft = leftPercent < 50

      list.push({
        id: i,
        src,
        size,
        flapDurationMs: rand(cfg.flapMinDurationMs, cfg.flapMaxDurationMs),
        opacity: rand(cfg.minOpacity, cfg.maxOpacity),
        leftPercent,
        topPercent,
        fromX: fromLeft ? -edgeOffset : edgeOffset,
        fromY: rand(-40, 40),
        waypoints,
      })
    }

    items.value = list
    count = n
  }

  function collectElements(): void {
    els = containerRef.value
      ? Array.from(containerRef.value.querySelectorAll<HTMLElement>('.butterfly'))
      : []
  }

  function killTimelines(): void {
    gsap.killTweensOf(els)
    arrival?.kill()
    drift?.kill()
    arrival = null
    drift = null
    arrived = false
  }

  function setupTimelines(): void {
    killTimelines()
    initialized = true
    if (!els.length) return

    const cfg = butterflyConfig

    // Start off-screen and invisible.
    items.value.forEach((item, i) => {
      const el = els[i]
      if (el) gsap.set(el, { x: item.fromX, y: item.fromY, opacity: 0 })
    })

    // Drift: one infinite closed-loop path per butterfly, all starting together.
    drift = gsap.timeline({ paused: true })
    items.value.forEach((item, i) => {
      const el = els[i]
      if (!el) return
      const loop = gsap.timeline({ repeat: -1 })
      item.waypoints.forEach((wp) => {
        loop.to(el, { x: wp.x, y: wp.y, duration: wp.duration, ease: 'sine.inOut' })
      })
      drift?.add(loop, 0)
    })

    // Arrival: fly in from the edge, then hand off to the drift.
    arrival = gsap.timeline({
      paused: true,
      onComplete: () => {
        arrived = true
        if (desiredActive && !document.hidden) drift?.play()
      },
    })
    items.value.forEach((item, i) => {
      const el = els[i]
      if (!el) return
      arrival?.to(
        el,
        { x: 0, y: 0, opacity: item.opacity, duration: cfg.flightDurationS, ease: 'power3.out' },
        i * cfg.flightStaggerS,
      )
    })
  }

  async function attachAndSetup(): Promise<void> {
    await nextTick()
    collectElements()
    setupTimelines()
  }

  async function init(): Promise<void> {
    if (initialized || destroyed) return
    buildItems()
    await attachAndSetup()
    if (desiredActive) start()
  }

  /** Returns the "fly in from the edge" timeline (paused) for the Fase 4 master timeline. */
  function flyIn(): gsap.core.Timeline | null {
    return arrival
  }

  /**
   * Marks the field as active (drift will run once the arrival timeline finishes) without
   * playing the arrival — used when an external master timeline owns the fly-in timing.
   */
  function arm(): void {
    if (destroyed) return
    desiredActive = true
    paused.value = false
  }

  function start(): void {
    if (destroyed) return
    arm()
    if (document.hidden || !items.value.length) return
    if (!arrived) arrival?.play()
    else drift?.play()
  }

  function stop(): void {
    desiredActive = false
    paused.value = true
    arrival?.pause()
    drift?.pause()
  }

  function onVisibilityChange(): void {
    if (document.hidden) {
      // Pause without clearing intent, so it resumes on return.
      paused.value = true
      arrival?.pause()
      drift?.pause()
      return
    }
    paused.value = false
    if (!desiredActive) return
    if (arrived) drift?.play()
    else arrival?.play()
  }

  function onResize(): void {
    if (resizeTimer !== null) window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      resizeTimer = null
      if (destroyed) return
      if (effectiveCount() === count) return
      const wasActive = desiredActive
      killTimelines()
      buildItems()
      void attachAndSetup().then(() => {
        if (wasActive) start()
      })
    }, RESIZE_DEBOUNCE_MS)
  }

  function destroy(): void {
    if (destroyed) return
    destroyed = true
    killTimelines()
    if (resizeTimer !== null) {
      window.clearTimeout(resizeTimer)
      resizeTimer = null
    }
    if (listenerAttached) {
      document.removeEventListener(VISIBILITY_EVENT, onVisibilityChange)
      window.removeEventListener('resize', onResize)
      listenerAttached = false
    }
    els = []
    items.value = []
  }

  onMounted(() => {
    document.addEventListener(VISIBILITY_EVENT, onVisibilityChange)
    window.addEventListener('resize', onResize, { passive: true })
    listenerAttached = true

    if (import.meta.env.DEV) {
      ;(window as unknown as { __butterflyField?: ButterflyFieldDebug }).__butterflyField = {
        active: () => Number(!!arrival && arrival.isActive()) + Number(!!drift && drift.isActive()),
        elements: () => els.length,
        listenerAttached: () => listenerAttached,
        destroyed: () => destroyed,
      }
    }
  })

  onBeforeUnmount(destroy)

  return { items, containerRef, paused, init, flyIn, arm, start, stop, destroy }
}
