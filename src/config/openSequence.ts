/**
 * Open-sequence configuration (Fase 4 / Fase 5 / Fase 5b).
 *
 * Everything about the opening choreography and final static scene composition lives here:
 * which decorative layers exist, where they sit (size/position/z-order), and the from/to
 * state, timing and ease of every animated layer.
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
  /** Static final opacity on the inner image (0..1, defaults to 1). */
  opacity?: number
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
  /** Persistent scene layers (z 0..18), rendered by SceneBackground. */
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
    // --- Far foggy trees behind the joglo (z 1) ---
    {
      id: 'far-left',
      seqId: 'far',
      src: farTree2,
      style: { left: '2%', bottom: '12%', width: '40%' },
      zIndex: 1,
      transformOrigin: '50% 70%',
      opacity: 0.52,
    },
    {
      id: 'far-center',
      seqId: 'far',
      src: farTree3,
      style: { left: '24%', bottom: '15%', width: '52%' },
      zIndex: 1,
      transformOrigin: '50% 70%',
      opacity: 0.46,
    },
    {
      id: 'far-right',
      seqId: 'far',
      src: farTree2,
      style: { left: '58%', bottom: '12%', width: '40%' },
      zIndex: 1,
      transformOrigin: '50% 70%',
      imgTransform: 'scaleX(-1)',
      opacity: 0.52,
    },

    // --- Joglo in the lower third (z 4) ---
    {
      id: 'joglo',
      seqId: 'scene',
      src: jogloScene,
      style: { left: '-6%', bottom: '6%', width: '112%' },
      zIndex: 4,
      transformOrigin: '50% 70%',
    },

    // --- Banana plants flanking the joglo (z 8) ---
    {
      id: 'banana-left',
      seqId: 'banana',
      src: banana,
      style: { left: '-8%', bottom: '15%', width: '48%' },
      zIndex: 8,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(14deg)',
    },
    {
      id: 'banana-right',
      seqId: 'banana',
      src: banana,
      style: { left: '60%', bottom: '15%', width: '48%' },
      zIndex: 8,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(14deg)',
    },

    // --- Stacked canopy frame (tree-5/6/7 are 350px sources -> capped <= 190px to stay sharp) ---
    // Top corners (clipped by top & side edges)
    {
      id: 'canopy-tl-outer',
      seqId: 'mid',
      src: midTree7,
      style: { left: '-9%', top: '-11%', width: '38%', maxWidth: '190px' },
      zIndex: 12,
      transformOrigin: '20% 20%',
      imgTransform: 'rotate(165deg)',
    },
    {
      id: 'canopy-tl-inner',
      seqId: 'mid',
      src: midTree6,
      style: { left: '11%', top: '-12%', width: '34%', maxWidth: '175px' },
      zIndex: 11,
      transformOrigin: '30% 20%',
      imgTransform: 'scaleX(-1) rotate(192deg)',
    },
    {
      id: 'canopy-tr-outer',
      seqId: 'mid',
      src: midTree7,
      style: { left: '71%', top: '-11%', width: '38%', maxWidth: '190px' },
      zIndex: 12,
      transformOrigin: '80% 20%',
      imgTransform: 'scaleX(-1) rotate(165deg)',
    },
    {
      id: 'canopy-tr-inner',
      seqId: 'mid',
      src: midTree6,
      style: { left: '55%', top: '-12%', width: '34%', maxWidth: '175px' },
      zIndex: 11,
      transformOrigin: '70% 20%',
      imgTransform: 'rotate(192deg)',
    },

    // Upper side framing (copper/terracotta on top, soft pink tucked lower)
    {
      id: 'canopy-sl-top',
      seqId: 'mid',
      src: midTree6,
      style: { left: '-19%', top: '3%', width: '35%', maxWidth: '185px' },
      zIndex: 11,
      transformOrigin: '10% 50%',
      imgTransform: 'rotate(96deg)',
    },
    {
      id: 'canopy-sr-top',
      seqId: 'mid',
      src: midTree6,
      style: { left: '84%', top: '3%', width: '35%', maxWidth: '185px' },
      zIndex: 11,
      transformOrigin: '90% 50%',
      imgTransform: 'scaleX(-1) rotate(96deg)',
    },
    {
      id: 'canopy-sl-mid',
      seqId: 'mid',
      src: midTree5,
      style: { left: '-21%', top: '18%', width: '33%', maxWidth: '175px' },
      zIndex: 10,
      transformOrigin: '10% 50%',
      imgTransform: 'rotate(86deg)',
      opacity: 0.9,
    },
    {
      id: 'canopy-sr-mid',
      seqId: 'mid',
      src: midTree5,
      style: { left: '88%', top: '18%', width: '33%', maxWidth: '175px' },
      zIndex: 10,
      transformOrigin: '90% 50%',
      imgTransform: 'scaleX(-1) rotate(86deg)',
      opacity: 0.9,
    },

    // Mid side maroon clusters above banana leaves
    {
      id: 'canopy-ml',
      seqId: 'mid',
      src: midTree7,
      style: { left: '-16%', top: '33%', width: '36%', maxWidth: '190px' },
      zIndex: 12,
      transformOrigin: '15% 60%',
      imgTransform: 'rotate(36deg)',
    },
    {
      id: 'canopy-mr',
      seqId: 'mid',
      src: midTree7,
      style: { left: '80%', top: '33%', width: '36%', maxWidth: '190px' },
      zIndex: 12,
      transformOrigin: '85% 60%',
      imgTransform: 'scaleX(-1) rotate(36deg)',
    },
    {
      id: 'canopy-ml-low',
      seqId: 'mid',
      src: midTree6,
      style: { left: '-18%', top: '45%', width: '32%', maxWidth: '175px' },
      zIndex: 11,
      transformOrigin: '15% 60%',
      imgTransform: 'rotate(48deg)',
    },
    {
      id: 'canopy-mr-low',
      seqId: 'mid',
      src: midTree6,
      style: { left: '86%', top: '45%', width: '32%', maxWidth: '175px' },
      zIndex: 11,
      transformOrigin: '85% 60%',
      imgTransform: 'scaleX(-1) rotate(48deg)',
    },

    // --- Dense flower carpet along the bottom & lower corners (z 15..19) ---
    {
      id: 'bloom-side-l1',
      seqId: 'flowers',
      src: bloomCenter,
      style: { left: '-14%', bottom: '15%', width: '25%' },
      zIndex: 15,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(22deg)',
    },
    {
      id: 'bloom-side-l2',
      seqId: 'flowers',
      src: bloomRight,
      style: { left: '-10%', bottom: '5%', width: '26%' },
      zIndex: 16,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(12deg)',
    },
    {
      id: 'bloom-side-r1',
      seqId: 'flowers',
      src: bloomCenter,
      style: { left: '89%', bottom: '15%', width: '25%' },
      zIndex: 15,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(22deg)',
    },
    {
      id: 'bloom-side-r2',
      seqId: 'flowers',
      src: bloomRight,
      style: { left: '84%', bottom: '5%', width: '26%' },
      zIndex: 16,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(12deg)',
    },
    {
      id: 'bloom-b1',
      seqId: 'flowers',
      src: bloomLeft,
      style: { left: '-5%', bottom: '-11%', width: '26%' },
      zIndex: 17,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-16deg)',
    },
    {
      id: 'bloom-b2',
      seqId: 'flowers',
      src: bloomRight,
      style: { left: '5%', bottom: '-3%', width: '30%' },
      zIndex: 18,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(12deg)',
    },
    {
      id: 'bloom-b3',
      seqId: 'flowers',
      src: bloomCenter,
      style: { left: '21%', bottom: '-4%', width: '28%' },
      zIndex: 17,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-10deg)',
    },
    {
      id: 'bloom-b4',
      seqId: 'flowers',
      src: bloomRight,
      style: { left: '35%', bottom: '-4%', width: '30%' },
      zIndex: 19,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-6deg)',
    },
    {
      id: 'bloom-b5',
      seqId: 'flowers',
      src: bloomLeft,
      style: { left: '43%', bottom: '-14%', width: '23%' },
      zIndex: 16,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(14deg)',
    },
    {
      id: 'bloom-b6',
      seqId: 'flowers',
      src: bloomRight,
      style: { left: '54%', bottom: '-3%', width: '30%' },
      zIndex: 18,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(14deg)',
    },
    {
      id: 'bloom-b7',
      seqId: 'flowers',
      src: bloomCenter,
      style: { left: '68%', bottom: '-4%', width: '28%' },
      zIndex: 17,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(-10deg)',
    },
    {
      id: 'bloom-b8',
      seqId: 'flowers',
      src: bloomLeft,
      style: { left: '79%', bottom: '-11%', width: '26%' },
      zIndex: 19,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(-16deg)',
    },
    {
      id: 'bloom-b9',
      seqId: 'flowers',
      src: bloomCenter,
      style: { left: '14%', bottom: '-8%', width: '24%' },
      zIndex: 19,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(18deg)',
    },
    {
      id: 'bloom-b10',
      seqId: 'flowers',
      src: bloomCenter,
      style: { left: '62%', bottom: '-8%', width: '24%' },
      zIndex: 19,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(18deg)',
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
