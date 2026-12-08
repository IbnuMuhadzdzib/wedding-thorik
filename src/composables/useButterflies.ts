import { gsap } from 'gsap'
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

import { butterflyConfig } from '../config/butterflies'

export interface ButterflyItem {
  id: number
  wingSrc: string
  bodySrc: string
  /** Rendered width in px (per-butterfly scale variation). */
  size: number
  opacity: number
  /** Home region center, viewport-relative (%). */
  homeXPercent: number
  homeYPercent: number
  /** Off-screen entry offset (px). */
  fromX: number
  fromY: number
  /** Noise path parameters (continuous organic flight). */
  speed: number
  phaseX: number
  phaseY: number
  flapHz: number
  glidePeriodS: number
  glidePhase: number
  /** Dynamic 0..1 entry blend controlled by the master arrival timeline. */
  entry: number
  /** Current heading angle (deg) smoothed to follow velocity. */
  headingDeg: number
  /** Internal clock for noise & flap cycle (seconds). */
  clockS: number
}

interface ButterflyFieldDebug {
  active: () => number
  elements: () => number
  listenerAttached: () => boolean
  destroyed: () => boolean
}

interface ButterflyNodes {
  root: HTMLElement
  leftWing: HTMLElement | null
  rightWing: HTMLElement | null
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

/** Smooth 3-octave value-like noise in [-1, 1] using incommensurable frequencies. */
function smoothNoise(t: number, seed: number): number {
  const a = Math.sin(t * 1.0 + seed)
  const b = 0.55 * Math.sin(t * 1.732 + seed * 1.9 + 1.1)
  const c = 0.28 * Math.cos(t * 2.645 + seed * 0.7 + 2.4)
  return (a + b + c) / 1.83
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function lerpAngleDeg(current: number, target: number, factor: number): number {
  let diff = ((target - current + 540) % 360) - 180
  return current + diff * factor
}

/**
 * Butterfly field controller v2 (Fase 5c).
 *
 * Uses one shared `gsap.ticker` callback for smooth noise trajectories, velocity-aligned
 * body orientation, and alternating flap / glide 3D wing rotation (`rotateY`).
 */
export function useButterflies() {
  const items = ref<ButterflyItem[]>([])
  const containerRef = ref<HTMLElement | null>(null)
  const paused = ref(false)

  let nodes: ButterflyNodes[] = []
  let arrival: gsap.core.Timeline | null = null
  let initialized = false
  let desiredActive = false
  let desiredSettled = false
  let destroyed = false
  let listenerAttached = false
  let tickerAttached = false
  let count = 0
  let resizeTimer: number | null = null
  let measured = { width: 0, height: 0 }

  function effectiveCount(): number {
    const cfg = butterflyConfig
    if (cfg.reducedMotionMode === 'none' && prefersReducedMotion()) return 0
    // Count follows the breakpoint (6 mobile / 10 desktop); geometry follows the
    // container so the desktop panel/rail fields are sized for their own box.
    return window.innerWidth >= cfg.desktopMinWidth ? cfg.desktopCount : cfg.mobileCount
  }

  function measureContainer(): void {
    measured = {
      width: containerRef.value?.clientWidth || window.innerWidth,
      height: containerRef.value?.clientHeight || window.innerHeight,
    }
  }

  /**
   * Cached container box. Reading `clientWidth`/`clientHeight` every frame forces a
   * synchronous layout, so the size is measured once per build/resize instead.
   */
  function containerSize(): { width: number; height: number } {
    if (measured.width === 0 || measured.height === 0) measureContainer()
    return measured
  }

  function buildItems(): void {
    const cfg = butterflyConfig
    const n = effectiveCount()
    measureContainer()
    const { width: containerWidth, height: containerHeight } = measured
    const list: ButterflyItem[] = []

    for (let i = 0; i < n; i++) {
      const size = rand(cfg.minSizePx, cfg.maxSizePx)
      const homeXPercent = rand(18, 82)
      const homeYPercent = rand(16, 72)
      const fromLeft = i % 2 === 0
      const edgeOffset = containerWidth * 0.58 + size

      list.push({
        id: i,
        wingSrc: cfg.wingSrc,
        bodySrc: cfg.bodySrc,
        size,
        opacity: rand(cfg.minOpacity, cfg.maxOpacity),
        homeXPercent,
        homeYPercent,
        fromX: fromLeft ? -edgeOffset : edgeOffset,
        fromY: rand(-containerHeight * 0.1, containerHeight * 0.12),
        speed: rand(cfg.minSpeed, cfg.maxSpeed),
        phaseX: rand(0, Math.PI * 2),
        phaseY: rand(0, Math.PI * 2),
        flapHz: rand(cfg.flapMinHz, cfg.flapMaxHz),
        glidePeriodS: rand(3.2, 4.8),
        glidePhase: rand(0, Math.PI * 2),
        entry: 0,
        headingDeg: fromLeft ? 75 : -75,
        clockS: rand(0, 20),
      })
    }

    items.value = list
    count = n
  }

  function collectElements(): void {
    if (!containerRef.value) {
      nodes = []
      return
    }
    const roots = Array.from(containerRef.value.querySelectorAll<HTMLElement>('.butterfly'))
    nodes = roots.map((root) => ({
      root,
      leftWing: root.querySelector<HTMLElement>('.wing--left'),
      rightWing: root.querySelector<HTMLElement>('.wing--right'),
    }))
  }

  function noiseOffsetPx(item: ButterflyItem, t: number): { x: number; y: number } {
    const { width, height } = containerSize()
    const rx = (width * butterflyConfig.roamXPercent) / 100
    const ry = (height * butterflyConfig.roamYPercent) / 100
    const u = t * item.speed
    return {
      x: smoothNoise(u, item.phaseX) * rx,
      y: smoothNoise(u * 0.92, item.phaseY) * ry,
    }
  }

  function renderButterfly(item: ButterflyItem, node: ButterflyNodes, dtS: number): void {
    if (item.entry <= 0.001) {
      node.root.style.opacity = '0'
      return
    }

    item.clockS += dtS
    const t = item.clockS
    const cur = noiseOffsetPx(item, t)
    const ahead = noiseOffsetPx(item, t + 0.06)

    // Blend smoothly from off-screen entry point to noise curve
    const easeEntry = smoothstep(0, 1, item.entry)
    const x = item.fromX * (1 - easeEntry) + cur.x * easeEntry
    const y = item.fromY * (1 - easeEntry) + cur.y * easeEntry

    // Velocity vector drives body orientation (neutral top-down art faces up = -90 deg)
    const entryVx = (cur.x - item.fromX) * (1 - easeEntry) * 2.5
    const entryVy = (cur.y - item.fromY) * (1 - easeEntry) * 2.5
    const vx = (ahead.x - cur.x) / 0.06 + entryVx
    const vy = (ahead.y - cur.y) / 0.06 + entryVy

    if (vx * vx + vy * vy > 4) {
      const targetHeading = (Math.atan2(vy, vx) * 180) / Math.PI + 90
      item.headingDeg = lerpAngleDeg(item.headingDeg, targetHeading, Math.min(1, dtS * 8 + 0.12))
    }

    node.root.style.opacity = String(item.opacity * Math.min(1, item.entry * 2.2))
    node.root.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${item.headingDeg.toFixed(1)}deg)`

    // Alternate between active flapping bursts and calm gliding (wings held slightly cupped)
    const cycle = ((t + item.glidePhase) % item.glidePeriodS) / item.glidePeriodS
    // Glide window ~0.68..0.98 of each cycle with smooth blend edges
    const glideAmount =
      smoothstep(0.62, 0.72, cycle) * (1 - smoothstep(0.92, 1.0, cycle))
    const flapAngle = 42 + 34 * Math.sin(t * item.flapHz * Math.PI * 2)
    const glideAngle = 14 + 3 * Math.sin(t * 2.2)
    const wingDeg = flapAngle * (1 - glideAmount) + glideAngle * glideAmount

    if (node.leftWing) node.leftWing.style.transform = `rotateY(${wingDeg.toFixed(1)}deg)`
    if (node.rightWing) node.rightWing.style.transform = `rotateY(${(-wingDeg).toFixed(1)}deg)`
  }

  function onTick(_time: number, deltaMs: number): void {
    if (paused.value || destroyed) return
    const dtS = Math.min(0.05, deltaMs / 1000)
    for (let i = 0; i < items.value.length; i++) {
      const item = items.value[i]
      const node = nodes[i]
      if (item && node) renderButterfly(item, node, dtS)
    }
  }

  function attachTicker(): void {
    if (tickerAttached) return
    gsap.ticker.add(onTick)
    tickerAttached = true
  }

  function detachTicker(): void {
    if (!tickerAttached) return
    gsap.ticker.remove(onTick)
    tickerAttached = false
  }

  function killTimelines(): void {
    arrival?.kill()
    arrival = null
  }

  function setupTimelines(): void {
    killTimelines()
    initialized = true
    if (!nodes.length) return

    const cfg = butterflyConfig
    items.value.forEach((item, i) => {
      item.entry = 0
      const node = nodes[i]
      if (node) node.root.style.opacity = '0'
    })

    arrival = gsap.timeline({
      paused: true,
      onUpdate: () => {
        // Ensure scrubbed frames render immediately even when paused/scrubbed
        if (paused.value) return
        for (let i = 0; i < items.value.length; i++) {
          const item = items.value[i]
          const node = nodes[i]
          if (item && node) renderButterfly(item, node, 0)
        }
      },
    })

    items.value.forEach((item, i) => {
      arrival?.to(
        item,
        {
          entry: 1,
          duration: cfg.entryDurationS,
          ease: 'power2.out',
        },
        i * cfg.entryStaggerS,
      )
    })

    attachTicker()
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
    if (desiredActive) {
      if (desiredSettled) settle()
      else start()
    }
  }

  /** Returns the staggered arrival timeline for the master sequence (`butterfliesAtS`). */
  function flyIn(): gsap.core.Timeline | null {
    return arrival
  }

  function arm(): void {
    if (destroyed) return
    desiredActive = true
    paused.value = false
  }

  /**
   * Ambient mode: shows the field immediately at its settled flight position
   * (no off-screen fly-in). Used by the static desktop decorative panel.
   */
  function settle(): void {
    if (destroyed) return
    desiredActive = true
    desiredSettled = true
    paused.value = false
    for (let i = 0; i < items.value.length; i++) {
      const item = items.value[i]
      const node = nodes[i]
      if (!item) continue
      item.entry = 1
      if (node) renderButterfly(item, node, 0)
    }
    attachTicker()
  }

  function start(): void {
    if (destroyed) return
    desiredSettled = false
    arm()
    if (document.hidden || !items.value.length) return
    arrival?.play()
  }

  function stop(): void {
    desiredActive = false
    paused.value = true
    arrival?.pause()
  }

  function onVisibilityChange(): void {
    if (document.hidden) {
      paused.value = true
      arrival?.pause()
      return
    }
    paused.value = false
    if (!desiredActive) return
    arrival?.play()
  }

  function onResize(): void {
    if (resizeTimer !== null) window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      resizeTimer = null
      if (destroyed) return
      measureContainer()
      if (effectiveCount() === count) return
      const wasActive = desiredActive
      const wasSettled = desiredSettled
      killTimelines()
      buildItems()
      void attachAndSetup().then(() => {
        if (wasActive) {
          if (wasSettled) settle()
          else start()
        }
      })
    }, RESIZE_DEBOUNCE_MS)
  }

  function destroy(): void {
    if (destroyed) return
    destroyed = true
    detachTicker()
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
    nodes = []
    items.value = []
  }

  onMounted(() => {
    document.addEventListener(VISIBILITY_EVENT, onVisibilityChange)
    window.addEventListener('resize', onResize, { passive: true })
    listenerAttached = true

    if (import.meta.env.DEV) {
      ;(window as unknown as { __butterflyField?: ButterflyFieldDebug }).__butterflyField = {
        active: () => Number(desiredActive && !paused.value && items.value.some((it) => it.entry > 0)),
        elements: () => nodes.length,
        listenerAttached: () => listenerAttached,
        destroyed: () => destroyed,
      }
    }
  })

  onBeforeUnmount(destroy)

  return { items, containerRef, paused, init, flyIn, arm, settle, start, stop, destroy }
}
