/**
 * Open-sequence configuration (Fase 4 / Fase 5).
 *
 * Everything about the opening choreography lives here: which decorative layers exist,
 * where they sit (size/position/z-order per docs/06-asset-spec.md), and the from/to
 * state, timing and ease of every animated layer. The master timeline is built from this
 * file; the assets are processed WebP from src/assets/scene (see scripts/assets.config.mjs).
 *
 * Grading is baked into the files — no CSS filters here.
 */

import bloomLeft from '../assets/scene/flower-1.webp'
import bloomCenter from '../assets/scene/flower-2.webp'
import bloomRight from '../assets/scene/flower-3.webp'
import jogloScene from '../assets/scene/joglo.webp'
import farTree2 from '../assets/scene/tree-2.webp'
import farTree3 from '../assets/scene/tree-3.webp'
import midTree5 from '../assets/scene/tree-5.webp'
import midTree6 from '../assets/scene/tree-6.webp'
import midTree7 from '../assets/scene/tree-7.webp'
import banana from '../assets/scene/tree-8.webp'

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

/** A persistent decorative layer. */
export interface DecorItem {
  /** Unique DOM id (name). */
  id: string
  /** Shared selector id used by the timeline, e.g. all mid trees use "mid". */
  seqId: string
  src: string
  /** Wrapper CSS (camelCase keys): size + position. */
  style: Record<string, string>
  zIndex: number
  /** GSAP transform-origin on the wrapper (growth/scale). */
  transformOrigin: string
  /** Static transform on the inner image (mirror/rotation variation). */
  imgTransform?: string
}

/** One animated layer: from/to state + timing, targeting `[data-seq="id"]`. */
export interface SequenceLayer {
  target: string
  from: MotionState
  to: MotionState
  startS: number
  durationS: number
  ease: string
  staggerS?: number
}

export interface OpenSequenceConfig {
  durationS: number
  revealAtS: number
  butterfliesAtS: number
  skip: {
    showAtS: number
    timeScaleTo: number
    timeScaleDurationS: number
  }
  /** Persistent scene layers (z 0..16), rendered by SceneBackground. */
  scene: DecorItem[]
  /** Animated layers built into the master timeline. */
  layers: SequenceLayer[]
}

/**
 * Assets the loader must decode before releasing (all scene layers).
 * Total payload is ~0.84 MB — under the 1.5 MB budget — so nothing is left to
 * lazy-load; every layer is decoded before the cover appears (no pop-in).
 */
export const criticalAssets: string[] = [
  jogloScene,
  farTree2,
  farTree3,
  midTree5,
  midTree6,
  midTree7,
  banana,
  bloomLeft,
  bloomCenter,
  bloomRight,
]

export const openSequence: OpenSequenceConfig = {
  durationS: 5,
  revealAtS: 4.6,
  butterfliesAtS: 2.6,

  skip: {
    showAtS: 1.5,
    timeScaleTo: 5.5,
    timeScaleDurationS: 0.5,
  },

  scene: [
    // Far trees (tree-2, tree-3) — behind the joglo, z 0.
    {
      id: 'far-left',
      seqId: 'far',
      src: farTree2,
      style: { left: '3%', bottom: '34%', width: 'min(30vw, 160px)' },
      zIndex: 0,
      transformOrigin: '50% 60%',
    },
    {
      id: 'far-right',
      seqId: 'far',
      src: farTree3,
      // Mirrored for variety.
      style: { right: '3%', bottom: '32%', width: 'min(32vw, 170px)' },
      zIndex: 0,
      transformOrigin: '50% 60%',
      imgTransform: 'scaleX(-1)',
    },

    // Joglo — z 2 (in front of the far trees).
    {
      id: 'joglo',
      seqId: 'scene',
      src: jogloScene,
      style: { left: '-24%', bottom: '-1%', width: '148%' },
      zIndex: 2,
      transformOrigin: '50% 60%',
    },

    // Mid trees (tree-5/6/7) — left/right, z 10. 350px sources shown small (<=175px).
    {
      id: 'mid-left',
      seqId: 'mid',
      src: midTree5,
      style: { left: '7%', bottom: '7%', width: 'min(26vw, 105px)' },
      zIndex: 10,
      transformOrigin: '50% 100%',
    },
    {
      id: 'mid-right',
      seqId: 'mid',
      src: midTree6,
      style: { right: '7%', bottom: '7%', width: 'min(26vw, 105px)' },
      zIndex: 10,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1)',
    },
    {
      id: 'mid-center',
      seqId: 'mid',
      src: midTree7,
      style: { left: '30%', bottom: '3%', width: 'min(27vw, 108px)' },
      zIndex: 10,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(3deg)',
    },

    // Banana (tree-8) — front, left/right, z 14.
    {
      id: 'banana-left',
      seqId: 'banana',
      src: banana,
      style: { left: '-15%', bottom: '0', width: 'min(46vw, 215px)' },
      zIndex: 14,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-3deg)',
    },
    {
      id: 'banana-right',
      seqId: 'banana',
      src: banana,
      style: { right: '-15%', bottom: '0', width: 'min(46vw, 215px)' },
      zIndex: 14,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(-2deg)',
    },

    // Flowers (flower-1/2/3) — front, along the bottom, z 16 (cover the joglo edge).
    {
      id: 'bloom-left',
      seqId: 'flowers',
      src: bloomLeft,
      style: { left: '2%', bottom: '-5%', width: 'min(24vw, 150px)' },
      zIndex: 16,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-6deg)',
    },
    {
      id: 'bloom-center',
      seqId: 'flowers',
      src: bloomCenter,
      style: { left: '39%', bottom: '-4%', width: 'min(22vw, 135px)' },
      zIndex: 16,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(4deg)',
    },
    {
      id: 'bloom-right',
      seqId: 'flowers',
      src: bloomRight,
      style: { right: '2%', bottom: '-6%', width: 'min(25vw, 155px)' },
      zIndex: 16,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(5deg)',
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
    // 0.4–2.0s: far, foggy trees fade in behind the joglo.
    {
      target: '[data-seq="far"]',
      from: { opacity: 0, scale: 1.06 },
      to: { opacity: 1, scale: 1 },
      startS: 0.4,
      durationS: 1.6,
      ease: 'power2.out',
      staggerS: 0.15,
    },
    // 0.8–2.6s: mid trees grow up from the ground, staggered.
    {
      target: '[data-seq="mid"]',
      from: { scale: 0.6, opacity: 0 },
      to: { scale: 1, opacity: 1 },
      startS: 0.8,
      durationS: 1.8,
      ease: 'power2.out',
      staggerS: 0.14,
    },
    // 1.0–2.8s: banana plants grow up at the front sides.
    {
      target: '[data-seq="banana"]',
      from: { scale: 0.66, opacity: 0 },
      to: { scale: 1, opacity: 1 },
      startS: 1.0,
      durationS: 1.8,
      ease: 'power2.out',
      staggerS: 0.1,
    },
    // 1.4–3.2s: flowers grow along the bottom, staggered.
    {
      target: '[data-seq="flowers"]',
      from: { scale: 0.5, opacity: 0 },
      to: { scale: 1, opacity: 1 },
      startS: 1.4,
      durationS: 1.8,
      ease: 'power2.out',
      staggerS: 0.12,
    },
    // 2.6–4.36s is the butterflies' fly-in (added from ButterflyField).
    // 3.2–4.4s: content fades in.
    {
      target: '[data-seq="content"]',
      from: { opacity: 0 },
      to: { opacity: 1 },
      startS: 3.2,
      durationS: 1.2,
      ease: 'power2.out',
    },
    // 3.4–4.66s: hero text enters with a stagger.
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