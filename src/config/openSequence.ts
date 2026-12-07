/**
 * Open-sequence configuration (Fase 4).
 *
 * Everything about the opening choreography lives here: which decorative layers exist,
 * where they sit (size/position/z-order per docs/06-asset-spec.md), and the from/to
 * state, timing and ease of every animated layer. The master timeline is built from this
 * file, so swapping placeholders for real assets in the Sourcing phase = change `src` and
 * a few numbers, never the animation code.
 *
 * Placeholder assets are temporary (see docs/05-assets-license.md).
 */

import bloomPlaceholder from '../assets/placeholders/bloom.svg'
import foliageLeftPlaceholder from '../assets/placeholders/foliage-left.svg'
import foliageRightPlaceholder from '../assets/placeholders/foliage-right.svg'
import jogloPlaceholder from '../assets/placeholders/joglo.svg'
import treePlaceholder from '../assets/placeholders/tree.svg'

/** Only transform + opacity are allowed (AGENTS.md -> "Prinsip gerak"). */
export interface MotionState {
  xPercent?: number
  yPercent?: number
  x?: number
  y?: number
  scale?: number
  rotation?: number
  opacity?: number
}

/** A rendered decorative layer (placeholder DOM). */
export interface DecorItem {
  /** Unique DOM id (name). */
  id: string
  /** Shared selector id used by the timeline, e.g. all growth items use "growth". */
  seqId: string
  src: string
  /** Inline CSS (camelCase keys), including size and position. */
  style: Record<string, string>
  zIndex: number
  transformOrigin: string
}

/** One animated layer: from/to state + timing, targeting `[data-seq="id"]`. */
export interface SequenceLayer {
  /** Selector animated by this layer. */
  target: string
  from: MotionState
  to: MotionState
  startS: number
  durationS: number
  ease: string
  /** Element-to-element delay for multi-element targets. */
  staggerS?: number
}

export interface OpenSequenceConfig {
  /** Total time from click until the content is interactive (s). */
  durationS: number
  /** Timeline time (s) when the scroll lock is released and focus moves to the hero. */
  revealAtS: number
  /** Butterfly hand-off time (s): the field's fly-in timeline is added here. */
  butterfliesAtS: number
  skip: {
    showAtS: number
    timeScaleTo: number
    timeScaleDurationS: number
  }
  /** Persistent scene (stays mounted after the sequence). */
  scene: {
    joglo: DecorItem
    growth: DecorItem[]
  }
  /** Transition overlay (unmounted when the sequence completes). */
  foliage: DecorItem[]
  /** Animated layers, built into the master timeline. */
  layers: SequenceLayer[]
}

export const openSequence: OpenSequenceConfig = {
  durationS: 5,
  revealAtS: 4.6,
  butterfliesAtS: 2.6,

  skip: {
    showAtS: 1.5,
    timeScaleTo: 5.5,
    timeScaleDurationS: 0.5,
  },

  scene: {
    // A1 Joglo — z 0 per docs/06-asset-spec.md. [USER] asset later; placeholder now.
    joglo: {
      id: 'joglo',
      seqId: 'scene',
      src: jogloPlaceholder,
      style: {
        position: 'absolute',
        top: '0',
        left: '0',
        width: '100%',
        height: '100%',
        objectFit: 'cover',
      },
      zIndex: 0,
      transformOrigin: '50% 55%',
    },
    // Midground trees/blooms — z 10. Grow up with transform-origin at the base.
    growth: [
      {
        id: 'growth-tree-left',
        seqId: 'growth',
        src: treePlaceholder,
        style: { position: 'absolute', left: '-4%', bottom: '0', width: '46vw', height: '70vh', objectFit: 'contain' },
        zIndex: 10,
        transformOrigin: '50% 100%',
      },
      {
        id: 'growth-tree-mid',
        seqId: 'growth',
        src: treePlaceholder,
        style: { position: 'absolute', left: '30%', bottom: '0', width: '34vw', height: '52vh', objectFit: 'contain' },
        zIndex: 10,
        transformOrigin: '50% 100%',
      },
      {
        id: 'growth-tree-right',
        seqId: 'growth',
        src: treePlaceholder,
        style: { position: 'absolute', right: '-6%', bottom: '0', width: '44vw', height: '66vh', objectFit: 'contain' },
        zIndex: 10,
        transformOrigin: '50% 100%',
      },
      {
        id: 'growth-bloom-left',
        seqId: 'growth',
        src: bloomPlaceholder,
        style: { position: 'absolute', left: '16%', bottom: '14%', width: '20vw' },
        zIndex: 10,
        transformOrigin: '50% 100%',
      },
      {
        id: 'growth-bloom-right',
        seqId: 'growth',
        src: bloomPlaceholder,
        style: { position: 'absolute', right: '14%', bottom: '12%', width: '17vw' },
        zIndex: 10,
        transformOrigin: '50% 100%',
      },
    ],
  },

  // A3/A4 foliage — z 20. Cover the viewport, then open outward.
  foliage: [
    {
      id: 'foliage-left',
      seqId: 'foliage-left',
      src: foliageLeftPlaceholder,
      style: { position: 'fixed', top: '0', left: '0', width: '72vw', height: '100vh', objectFit: 'cover' },
      zIndex: 20,
      transformOrigin: '0% 50%',
    },
    {
      id: 'foliage-right',
      seqId: 'foliage-right',
      src: foliageRightPlaceholder,
      style: { position: 'fixed', top: '0', right: '0', width: '72vw', height: '100vh', objectFit: 'cover' },
      zIndex: 20,
      transformOrigin: '100% 50%',
    },
  ],

  layers: [
    // 0.0–0.8s: cover fades out with a slight scale-up.
    {
      target: '[data-seq="cover"]',
      from: { opacity: 1, scale: 1 },
      to: { opacity: 0, scale: 1.04 },
      startS: 0,
      durationS: 0.8,
      ease: 'power2.out',
    },
    // 0.2–3.2s: camera pulls back (joglo 1.15 -> 1).
    {
      target: '[data-seq="scene"]',
      from: { scale: 1.15 },
      to: { scale: 1 },
      startS: 0.2,
      durationS: 3,
      ease: 'power1.inOut',
    },
    // 0.2–2.4s: foliage curtains open outward (overlaps the joglo move).
    {
      target: '[data-seq="foliage-left"]',
      from: { xPercent: 0, scale: 1 },
      to: { xPercent: -125, scale: 1.2 },
      startS: 0.2,
      durationS: 2.2,
      ease: 'power3.inOut',
    },
    {
      target: '[data-seq="foliage-right"]',
      from: { xPercent: 0, scale: 1 },
      to: { xPercent: 125, scale: 1.2 },
      startS: 0.2,
      durationS: 2.2,
      ease: 'power3.inOut',
    },
    // 1.0–3.4s: trees and blooms grow in, staggered.
    {
      target: '[data-seq="growth"]',
      from: { scale: 0.6, opacity: 0 },
      to: { scale: 1, opacity: 1 },
      startS: 1,
      durationS: 1.6,
      ease: 'power2.out',
      staggerS: 0.12,
    },
    // 3.2–4.4s: content fades in (behind the hero text stagger).
    {
      target: '[data-seq="content"]',
      from: { opacity: 0 },
      to: { opacity: 1 },
      startS: 3.2,
      durationS: 1.2,
      ease: 'power2.out',
    },
    // 3.4–4.6s: hero text (eyebrow, names, date, note) enters with a stagger.
    {
      target: '[data-seq="content"] .content__hero > *',
      from: { opacity: 0, y: 24 },
      to: { opacity: 1, y: 0 },
      startS: 3.4,
      durationS: 0.9,
      ease: 'power3.out',
      staggerS: 0.12,
    },
  ],
}
