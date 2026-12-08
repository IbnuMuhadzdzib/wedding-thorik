import { gsap } from 'gsap'

import type { OpenSequenceConfig } from '../config/openSequence'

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
 * Builds the single master timeline from config.
 *
 * Every layer starts at its `from` state immediately (fromTo + immediateRender), so the
 * initial composition is defined by the same data as the animation — no separate setup pass.
 */
export function buildOpenTimeline(options: BuildOpenTimelineOptions): gsap.core.Timeline {
  const { config } = options

  const master = gsap.timeline({
    paused: true,
    onComplete: options.onComplete,
  })

  for (const layer of config.layers) {
    const to: gsap.TweenVars = {
      ...layer.to,
      duration: layer.durationS,
      ease: layer.ease,
    }
    if (layer.staggerS) to.stagger = layer.staggerS
    master.fromTo(layer.target, { ...layer.from }, to, layer.startS)
  }

  const fly = options.butterflies?.()
  if (fly) {
    master.add(fly, config.butterfliesAtS)
    // The fly-in is created paused (it waits for the master); unpause it after adding so
    // the master's playhead drives it instead of letting it run on its own.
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
