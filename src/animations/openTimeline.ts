import { gsap } from 'gsap'

import type { DecorItem, GrowGroup, OpenSequenceConfig } from '../config/openSequence'

export interface BuildOpenTimelineOptions {
  config: OpenSequenceConfig
  /** Adds the butterflies' fly-in timeline (from the ButterflyField) at a given time. */
  butterflies?: () => gsap.core.Timeline | null
  /** Runs once the scroll lock can be released (mid-timeline, config.revealAtS). */
  onReveal?: () => void
  /** Runs when the whole sequence is done. */
  onComplete?: () => void
}

/**
 * Grows botanical layers from their root (`transformOrigin`) with a subtle settling rotation.
 * Opacity ramps in during only the first ~15% of the growth duration so elements feel
 * physically rooted rather than fading in mid-air. Stagger follows `group.ids` order
 * (ordered from base/root outward).
 */
export function grow(master: gsap.core.Timeline, group: GrowGroup): void {
  const opacityDuration = Math.max(0.12, group.durationS * 0.15)

  group.ids.forEach((id, index) => {
    const selector = `[data-layer-id="${id}"]`
    const at = group.startS + index * group.staggerS
    const dir = index % 2 === 0 ? -1 : 1
    const fromRot = dir * group.fromRotationDeg

    master.fromTo(
      selector,
      { scale: group.fromScale, rotation: fromRot },
      { scale: 1, rotation: 0, duration: group.durationS, ease: group.ease },
      at,
    )
    master.fromTo(
      selector,
      { opacity: 0 },
      { opacity: 1, duration: opacityDuration, ease: 'power1.out' },
      at,
    )
  })
}

/**
 * Applies a subtle +/-1 deg idle breeze sway to selected scene layers only (lightweight).
 * Returns a cleanup callback to kill the tweens on unmount.
 */
export function startIdleSway(items: DecorItem[]): () => void {
  const tweens: gsap.core.Tween[] = []
  for (const item of items) {
    if (!item.idleSway) continue
    const el = document.querySelector<HTMLElement>(`[data-layer-id="${item.id}"]`)
    if (!el) continue
    const { deg, durationS, delayS } = item.idleSway
    const tw = gsap.fromTo(
      el,
      { rotation: -deg },
      {
        rotation: deg,
        duration: durationS,
        delay: delayS,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      },
    )
    tweens.push(tw)
  }
  return () => {
    tweens.forEach((t) => t.kill())
  }
}

/**
 * Builds the single 10s master timeline from config.
 *
 * Notice how overlapping layers work even when targeting the same curtain element
 * (sweep-in 0..0.65s then part-out 0.72..1.9s): `immediateRender` only applies to the
 * earliest tween; later tweens on the same target use `immediateRender: false`.
 */
export function buildOpenTimeline(options: BuildOpenTimelineOptions): gsap.core.Timeline {
  const { config } = options

  const master = gsap.timeline({
    paused: true,
    onComplete: options.onComplete,
  })

  const seenTargets = new Set<string>()

  for (const layer of config.layers) {
    const fromVars: gsap.TweenVars = { ...layer.from }
    const toVars: gsap.TweenVars = {
      ...layer.to,
      duration: layer.durationS,
      ease: layer.ease,
    }
    if (layer.transformOrigin) {
      fromVars.transformOrigin = layer.transformOrigin
      toVars.transformOrigin = layer.transformOrigin
    }
    if (layer.staggerS) toVars.stagger = layer.staggerS

    // Prevent later tweens on the same target (e.g. curtain exit) from overriding t=0 state.
    if (seenTargets.has(layer.target)) {
      toVars.immediateRender = false
    } else {
      seenTargets.add(layer.target)
    }

    master.fromTo(layer.target, fromVars, toVars, layer.startS)
  }

  for (const group of config.growGroups) {
    grow(master, group)
  }

  const fly = options.butterflies?.()
  if (fly) {
    master.add(fly, config.butterfliesAtS)
    fly.paused(false)
  }

  if (options.onReveal) master.call(options.onReveal, undefined, config.revealAtS)

  // Pad to the exact published duration so `durationS` is the real end time.
  master.set({}, {}, config.durationS)

  return master
}

/**
 * Reduced-motion variant: no choreography, just a ~0.6s crossfade from cover to content.
 * The scene/growth layers stay in their natural (final) state.
 */
export function buildReducedTimeline(options: {
  onReveal?: () => void
  onComplete?: () => void
}): gsap.core.Timeline {
  const master = gsap.timeline({ paused: true, onComplete: options.onComplete })

  master.set('[data-seq^="curtain-"]', { opacity: 0 }, 0)
  master.to('[data-seq="cover"]', { opacity: 0, duration: 0.6, ease: 'power2.out' }, 0)
  master.fromTo(
    '[data-seq="content"]',
    { opacity: 0 },
    { opacity: 1, duration: 0.6, ease: 'power2.out' },
    0,
  )
  if (options.onReveal) master.call(options.onReveal, undefined, 0.6)

  return master
}
