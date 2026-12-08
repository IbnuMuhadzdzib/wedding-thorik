/**
 * Open-sequence configuration (Fase 4 / Fase 5 / Fase 5b).
 *
 * Everything about the opening choreography and final static scene composition lives here:
 * - `scene`: persistent layers forming the lush final composition (z 1..20)
 * - `curtain`: opening foreground trees/banana leaves that cover the joglo at t=0 and
 *   part one-by-one BEFORE the joglo pulls back (zooms out)
 * - `layers`: GSAP master timeline tweens (transform + opacity only)
 *
 * Grading is baked into the files — no CSS filters here.
 */

import bloomLeft from '../assets/scene/flower-1.webp'
import bloomCenter from '../assets/scene/flower-2.webp'
import bloomRight from '../assets/scene/flower-3.webp'
import bloomLily from '../assets/scene/flower-4.webp'
import bloomCluster from '../assets/scene/flower-5.webp'
import bloomCream from '../assets/scene/flower-7.webp'
import bloomDahlia from '../assets/scene/flower-8.webp'
import jogloScene from '../assets/scene/joglo.webp'
import farTree2 from '../assets/scene/tree-2.webp'
import farTree3 from '../assets/scene/tree-3.webp'
import banana from '../assets/scene/tree-8.webp'
import canopyLush from '../assets/scene/tree-9.webp'
import canopyDeep from '../assets/scene/tree-10.webp'
import canopyMaroon from '../assets/scene/tree-11.webp'
import canopyGold from '../assets/scene/tree-12.webp'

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
  /** Persistent scene layers (z 1..20), rendered by SceneBackground. */
  scene: DecorItem[]
  /** Opening foreground curtain layers that part one-by-one before the joglo pull-back. */
  curtain: DecorItem[]
  /** Animated layers built into the master timeline. */
  layers: SequenceLayer[]
}

/**
 * Assets the loader must decode before releasing (all scene + curtain layers).
 * All curtain layers reuse already-loaded scene assets, so zero extra network payload.
 */
export const criticalAssets: string[] = [
  jogloScene,
  farTree2,
  farTree3,
  banana,
  canopyLush,
  canopyDeep,
  canopyMaroon,
  canopyGold,
  bloomLeft,
  bloomCenter,
  bloomRight,
  bloomLily,
  bloomCluster,
  bloomCream,
  bloomDahlia,
]

export const openSequence: OpenSequenceConfig = {
  durationS: 5.4,
  revealAtS: 4.9,
  butterfliesAtS: 3.1,

  skip: {
    showAtS: 1.4,
    timeScaleTo: 5.5,
    timeScaleDurationS: 0.5,
  },

  scene: [
    // --- Far foggy trees behind the joglo (z 1) ---
    {
      id: 'far-left',
      seqId: 'far',
      src: farTree2,
      style: { left: '0%', bottom: '12%', width: '42%' },
      zIndex: 1,
      transformOrigin: '50% 70%',
      opacity: 0.5,
    },
    {
      id: 'far-center',
      seqId: 'far',
      src: farTree3,
      style: { left: '22%', bottom: '15%', width: '56%' },
      zIndex: 1,
      transformOrigin: '50% 70%',
      opacity: 0.44,
    },
    {
      id: 'far-right',
      seqId: 'far',
      src: farTree2,
      style: { left: '58%', bottom: '12%', width: '42%' },
      zIndex: 1,
      transformOrigin: '50% 70%',
      imgTransform: 'scaleX(-1)',
      opacity: 0.5,
    },

    // --- Joglo in the lower third (z 4) ---
    {
      id: 'joglo',
      seqId: 'scene',
      src: jogloScene,
      style: { left: '-6%', bottom: '6%', width: '112%' },
      zIndex: 4,
      transformOrigin: '50% 68%',
    },

    // --- Banana plants flanking the joglo (z 7..8) ---
    {
      id: 'banana-left-back',
      seqId: 'banana',
      src: banana,
      style: { left: '-12%', bottom: '17%', width: '46%' },
      zIndex: 7,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(20deg)',
      opacity: 0.9,
    },
    {
      id: 'banana-right-back',
      seqId: 'banana',
      src: banana,
      style: { left: '66%', bottom: '17%', width: '46%' },
      zIndex: 7,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(20deg)',
      opacity: 0.9,
    },
    {
      id: 'banana-left',
      seqId: 'banana',
      src: banana,
      style: { left: '-6%', bottom: '13%', width: '50%' },
      zIndex: 8,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(12deg)',
    },
    {
      id: 'banana-right',
      seqId: 'banana',
      src: banana,
      style: { left: '56%', bottom: '13%', width: '50%' },
      zIndex: 8,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(12deg)',
    },

    // --- Lush stacked canopy frame using high-res sources (760..900px) ---
    // Top corners (thick maroon foliage clipped by top & side edges, leaving center batik open)
    {
      id: 'canopy-tl-deep',
      seqId: 'mid',
      src: canopyDeep,
      style: { left: '-22%', top: '-14%', width: '50%' },
      zIndex: 10,
      transformOrigin: '20% 15%',
      imgTransform: 'rotate(148deg)',
    },
    {
      id: 'canopy-tl-outer',
      seqId: 'mid',
      src: canopyLush,
      style: { left: '-14%', top: '-17%', width: '48%' },
      zIndex: 12,
      transformOrigin: '20% 15%',
      imgTransform: 'rotate(172deg)',
    },
    {
      id: 'canopy-tl-inner',
      seqId: 'mid',
      src: canopyMaroon,
      style: { left: '4%', top: '-18%', width: '40%' },
      zIndex: 11,
      transformOrigin: '30% 15%',
      imgTransform: 'scaleX(-1) rotate(188deg)',
    },
    {
      id: 'canopy-tr-deep',
      seqId: 'mid',
      src: canopyDeep,
      style: { left: '72%', top: '-14%', width: '50%' },
      zIndex: 10,
      transformOrigin: '80% 15%',
      imgTransform: 'scaleX(-1) rotate(148deg)',
    },
    {
      id: 'canopy-tr-outer',
      seqId: 'mid',
      src: canopyLush,
      style: { left: '66%', top: '-17%', width: '48%' },
      zIndex: 12,
      transformOrigin: '80% 15%',
      imgTransform: 'scaleX(-1) rotate(172deg)',
    },
    {
      id: 'canopy-tr-inner',
      seqId: 'mid',
      src: canopyMaroon,
      style: { left: '56%', top: '-18%', width: '40%' },
      zIndex: 11,
      transformOrigin: '70% 15%',
      imgTransform: 'rotate(188deg)',
    },

    // Upper-side framing (warm cream-gold foliage + cream-blush flowers, trunks tucked outside)
    {
      id: 'canopy-sl-gold-1',
      seqId: 'mid',
      src: canopyGold,
      style: { left: '-30%', top: '3%', width: '50%' },
      zIndex: 11,
      transformOrigin: '10% 40%',
      imgTransform: 'rotate(106deg)',
    },
    {
      id: 'canopy-sr-gold-1',
      seqId: 'mid',
      src: canopyGold,
      style: { left: '80%', top: '3%', width: '50%' },
      zIndex: 11,
      transformOrigin: '90% 40%',
      imgTransform: 'scaleX(-1) rotate(106deg)',
    },
    {
      id: 'canopy-sl-gold-2',
      seqId: 'mid',
      src: canopyGold,
      style: { left: '-34%', top: '14%', width: '48%' },
      zIndex: 10,
      transformOrigin: '10% 50%',
      imgTransform: 'scaleX(-1) rotate(148deg)',
    },
    {
      id: 'canopy-sr-gold-2',
      seqId: 'mid',
      src: canopyGold,
      style: { left: '86%', top: '14%', width: '48%' },
      zIndex: 10,
      transformOrigin: '90% 50%',
      imgTransform: 'rotate(148deg)',
    },
    {
      id: 'canopy-sl-orchid',
      seqId: 'mid',
      src: bloomCream,
      style: { left: '-9%', top: '10%', width: '24%' },
      zIndex: 13,
      transformOrigin: '15% 50%',
      imgTransform: 'rotate(26deg)',
    },
    {
      id: 'canopy-sr-orchid',
      seqId: 'mid',
      src: bloomCream,
      style: { left: '85%', top: '10%', width: '24%' },
      zIndex: 13,
      transformOrigin: '85% 50%',
      imgTransform: 'scaleX(-1) rotate(26deg)',
    },

    // Mid-side lush maroon clusters bridging down to the banana leaves
    {
      id: 'canopy-ml-back',
      seqId: 'mid',
      src: canopyDeep,
      style: { left: '-25%', top: '31%', width: '50%' },
      zIndex: 10,
      transformOrigin: '15% 60%',
      imgTransform: 'rotate(52deg)',
    },
    {
      id: 'canopy-mr-back',
      seqId: 'mid',
      src: canopyDeep,
      style: { left: '75%', top: '31%', width: '50%' },
      zIndex: 10,
      transformOrigin: '85% 60%',
      imgTransform: 'scaleX(-1) rotate(52deg)',
    },
    {
      id: 'canopy-ml-main',
      seqId: 'mid',
      src: canopyLush,
      style: { left: '-24%', top: '35%', width: '50%' },
      zIndex: 12,
      transformOrigin: '15% 60%',
      imgTransform: 'rotate(38deg)',
    },
    {
      id: 'canopy-mr-main',
      seqId: 'mid',
      src: canopyLush,
      style: { left: '74%', top: '35%', width: '50%' },
      zIndex: 12,
      transformOrigin: '85% 60%',
      imgTransform: 'scaleX(-1) rotate(38deg)',
    },
    {
      id: 'canopy-ml-low',
      seqId: 'mid',
      src: canopyMaroon,
      style: { left: '-26%', top: '46%', width: '48%' },
      zIndex: 11,
      transformOrigin: '15% 60%',
      imgTransform: 'rotate(46deg)',
    },
    {
      id: 'canopy-mr-low',
      seqId: 'mid',
      src: canopyMaroon,
      style: { left: '78%', top: '46%', width: '48%' },
      zIndex: 11,
      transformOrigin: '85% 60%',
      imgTransform: 'scaleX(-1) rotate(46deg)',
    },

    // --- Lower side floral bridge + dense layered bottom flower carpet (z 14..20) ---
    {
      id: 'bloom-side-l0',
      seqId: 'flowers',
      src: bloomCream,
      style: { left: '-12%', bottom: '29%', width: '25%' },
      zIndex: 14,
      transformOrigin: '20% 80%',
      imgTransform: 'rotate(32deg)',
    },
    {
      id: 'bloom-side-r0',
      seqId: 'flowers',
      src: bloomCream,
      style: { left: '87%', bottom: '29%', width: '25%' },
      zIndex: 14,
      transformOrigin: '80% 80%',
      imgTransform: 'scaleX(-1) rotate(32deg)',
    },
    {
      id: 'bloom-side-l1',
      seqId: 'flowers',
      src: bloomLily,
      style: { left: '-8%', bottom: '20%', width: '23%', maxWidth: '175px' },
      zIndex: 15,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(18deg)',
    },
    {
      id: 'bloom-side-r1',
      seqId: 'flowers',
      src: bloomLily,
      style: { left: '85%', bottom: '20%', width: '23%', maxWidth: '175px' },
      zIndex: 15,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(18deg)',
    },
    {
      id: 'bloom-side-l2',
      seqId: 'flowers',
      src: bloomRight,
      style: { left: '-11%', bottom: '10%', width: '28%' },
      zIndex: 16,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(14deg)',
    },
    {
      id: 'bloom-side-r2',
      seqId: 'flowers',
      src: bloomRight,
      style: { left: '83%', bottom: '10%', width: '28%' },
      zIndex: 16,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(14deg)',
    },
    {
      id: 'bloom-side-l3',
      seqId: 'flowers',
      src: bloomDahlia,
      style: { left: '-12%', bottom: '2%', width: '26%' },
      zIndex: 18,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-10deg)',
    },
    {
      id: 'bloom-side-r3',
      seqId: 'flowers',
      src: bloomDahlia,
      style: { left: '86%', bottom: '2%', width: '26%' },
      zIndex: 18,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(-10deg)',
    },

    // Back row of bottom carpet (soft clusters covering the joglo base edge)
    {
      id: 'bloom-back-1',
      seqId: 'flowers',
      src: bloomCluster,
      style: { left: '-6%', bottom: '1%', width: '36%' },
      zIndex: 15,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-4deg)',
    },
    {
      id: 'bloom-back-2',
      seqId: 'flowers',
      src: bloomCluster,
      style: { left: '22%', bottom: '1%', width: '36%' },
      zIndex: 15,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(3deg)',
    },
    {
      id: 'bloom-back-3',
      seqId: 'flowers',
      src: bloomCluster,
      style: { left: '48%', bottom: '1%', width: '36%' },
      zIndex: 15,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-3deg)',
    },
    {
      id: 'bloom-back-4',
      seqId: 'flowers',
      src: bloomCluster,
      style: { left: '70%', bottom: '1%', width: '36%' },
      zIndex: 15,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(4deg)',
    },

    // Mid-depth blooms (dark maroon dahlias + rose clusters for contrast)
    {
      id: 'bloom-mid-1',
      seqId: 'flowers',
      src: bloomDahlia,
      style: { left: '12%', bottom: '1%', width: '23%' },
      zIndex: 17,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-12deg)',
    },
    {
      id: 'bloom-mid-2',
      seqId: 'flowers',
      src: bloomRight,
      style: { left: '31%', bottom: '1%', width: '24%' },
      zIndex: 17,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(8deg)',
    },
    {
      id: 'bloom-mid-3',
      seqId: 'flowers',
      src: bloomDahlia,
      style: { left: '46%', bottom: '0%', width: '23%' },
      zIndex: 17,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(10deg)',
    },
    {
      id: 'bloom-mid-4',
      seqId: 'flowers',
      src: bloomDahlia,
      style: { left: '66%', bottom: '1%', width: '23%' },
      zIndex: 17,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(-12deg)',
    },

    // Front row (tucked lower for depth + cream/blush/rose highlights)
    {
      id: 'bloom-front-1',
      seqId: 'flowers',
      src: bloomCream,
      style: { left: '-6%', bottom: '-8%', width: '26%' },
      zIndex: 19,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-14deg)',
    },
    {
      id: 'bloom-front-2',
      seqId: 'flowers',
      src: bloomLeft,
      style: { left: '10%', bottom: '-16%', width: '18%' },
      zIndex: 19,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(12deg)',
    },
    {
      id: 'bloom-front-3',
      seqId: 'flowers',
      src: bloomCenter,
      style: { left: '22%', bottom: '-7%', width: '25%' },
      zIndex: 19,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-8deg)',
    },
    {
      id: 'bloom-front-4',
      seqId: 'flowers',
      src: bloomCream,
      style: { left: '39%', bottom: '-8%', width: '24%' },
      zIndex: 20,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(6deg)',
    },
    {
      id: 'bloom-front-5',
      seqId: 'flowers',
      src: bloomRight,
      style: { left: '54%', bottom: '-6%', width: '26%' },
      zIndex: 19,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(12deg)',
    },
    {
      id: 'bloom-front-6',
      seqId: 'flowers',
      src: bloomLeft,
      style: { left: '72%', bottom: '-16%', width: '18%' },
      zIndex: 19,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(12deg)',
    },
    {
      id: 'bloom-front-7',
      seqId: 'flowers',
      src: bloomCream,
      style: { left: '80%', bottom: '-8%', width: '26%' },
      zIndex: 20,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(-14deg)',
    },
  ],

  // Opening foreground trees & banana leaves covering the joglo at t=0,
  // parting one-by-one before the joglo pulls back.
  curtain: [
    {
      id: 'curtain-banana-left',
      seqId: 'curtain-banana-left',
      src: banana,
      style: { left: '-36%', top: '14%', width: '105%' },
      zIndex: 21,
      transformOrigin: '0% 50%',
      imgTransform: 'rotate(54deg)',
    },
    {
      id: 'curtain-banana-right',
      seqId: 'curtain-banana-right',
      src: banana,
      style: { left: '31%', top: '16%', width: '105%' },
      zIndex: 22,
      transformOrigin: '100% 50%',
      imgTransform: 'scaleX(-1) rotate(54deg)',
    },
    {
      id: 'curtain-tree-right',
      seqId: 'curtain-tree-right',
      src: canopyMaroon,
      style: { left: '14%', bottom: '2%', width: '104%' },
      zIndex: 23,
      transformOrigin: '80% 80%',
      imgTransform: 'scaleX(-1) rotate(-8deg)',
    },
    {
      id: 'curtain-tree-left',
      seqId: 'curtain-tree-left',
      src: canopyDeep,
      style: { left: '-18%', bottom: '2%', width: '104%' },
      zIndex: 24,
      transformOrigin: '20% 80%',
      imgTransform: 'rotate(8deg)',
    },
    {
      id: 'curtain-bush-front',
      seqId: 'curtain-bush-front',
      src: canopyLush,
      style: { left: '-12%', bottom: '-6%', width: '124%' },
      zIndex: 25,
      transformOrigin: '50% 90%',
    },
    {
      id: 'curtain-canopy-top',
      seqId: 'curtain-canopy-top',
      src: canopyLush,
      style: { left: '-14%', top: '-18%', width: '128%' },
      zIndex: 26,
      transformOrigin: '50% 10%',
      imgTransform: 'rotate(180deg)',
    },
  ],

  layers: [
    // 0.00–0.65s: cover fades out revealing the lush foreground trees & banana curtain.
    {
      target: '[data-seq="cover"]',
      from: { opacity: 1, scale: 1 },
      to: { opacity: 0, scale: 1.04 },
      startS: 0,
      durationS: 0.65,
      ease: 'power2.out',
    },

    // 0.20–1.95s: foreground trees & banana leaves part one-by-one BEFORE the joglo zooms out.
    {
      target: '[data-seq="curtain-bush-front"]',
      from: { opacity: 1, yPercent: 0, scale: 1 },
      to: { opacity: 0, yPercent: 34, scale: 1.14 },
      startS: 0.2,
      durationS: 0.75,
      ease: 'power2.inOut',
    },
    {
      target: '[data-seq="curtain-tree-left"]',
      from: { opacity: 1, xPercent: 0, yPercent: 0, scale: 1 },
      to: { opacity: 0, xPercent: -55, yPercent: 18, scale: 1.08 },
      startS: 0.42,
      durationS: 0.82,
      ease: 'power2.inOut',
    },
    {
      target: '[data-seq="curtain-tree-right"]',
      from: { opacity: 1, xPercent: 0, yPercent: 0, scale: 1 },
      to: { opacity: 0, xPercent: 55, yPercent: 18, scale: 1.08 },
      startS: 0.62,
      durationS: 0.82,
      ease: 'power2.inOut',
    },
    {
      target: '[data-seq="curtain-banana-right"]',
      from: { opacity: 1, xPercent: 0, yPercent: 0, rotation: 0 },
      to: { opacity: 0, xPercent: 60, yPercent: -10, rotation: 10 },
      startS: 0.82,
      durationS: 0.85,
      ease: 'power2.inOut',
    },
    {
      target: '[data-seq="curtain-banana-left"]',
      from: { opacity: 1, xPercent: 0, yPercent: 0, rotation: 0 },
      to: { opacity: 0, xPercent: -60, yPercent: -10, rotation: -10 },
      startS: 1.02,
      durationS: 0.85,
      ease: 'power2.inOut',
    },
    {
      target: '[data-seq="curtain-canopy-top"]',
      from: { opacity: 1, yPercent: 0, scale: 1 },
      to: { opacity: 0, yPercent: -48, scale: 1.08 },
      startS: 1.12,
      durationS: 0.78,
      ease: 'power2.inOut',
    },

    // 1.35–3.35s: joglo zooms out (camera pull-back) AFTER the curtain trees part.
    {
      target: '[data-seq="scene"]',
      from: { scale: 1.95, yPercent: -28 },
      to: { scale: 1, yPercent: 0 },
      startS: 1.35,
      durationS: 2.0,
      ease: 'power2.inOut',
    },

    // 1.85–3.25s: far foggy trees fade in behind the joglo.
    {
      target: '[data-seq="far"]',
      from: { opacity: 0, scale: 1.08 },
      to: { opacity: 1, scale: 1 },
      startS: 1.85,
      durationS: 1.3,
      ease: 'power2.out',
      staggerS: 0.14,
    },

    // 2.15–3.65s: flanking banana plants enter from sides.
    {
      target: '[data-seq="banana"]',
      from: { scale: 0.72, opacity: 0 },
      to: { scale: 1, opacity: 1 },
      startS: 2.15,
      durationS: 1.35,
      ease: 'power2.out',
      staggerS: 0.1,
    },

    // 2.35–4.15s: stacked canopy frame grows in around top & sides.
    {
      target: '[data-seq="mid"]',
      from: { scale: 0.78, opacity: 0 },
      to: { scale: 1, opacity: 1 },
      startS: 2.35,
      durationS: 1.35,
      ease: 'power2.out',
      staggerS: 0.04,
    },

    // 2.65–4.35s: dense flower carpet rises & blooms along the bottom.
    {
      target: '[data-seq="flowers"]',
      from: { scale: 0.65, yPercent: 16, opacity: 0 },
      to: { scale: 1, yPercent: 0, opacity: 1 },
      startS: 2.65,
      durationS: 1.25,
      ease: 'power2.out',
      staggerS: 0.04,
    },

    // 3.10–4.75s is the butterflies' fly-in (added from ButterflyField).
    // 3.55–4.65s: content container fades in.
    {
      target: '[data-seq="content"]',
      from: { opacity: 0 },
      to: { opacity: 1 },
      startS: 3.55,
      durationS: 1.1,
      ease: 'power2.out',
    },

    // 3.75–5.05s: hero text enters line-by-line with stagger.
    {
      target: '[data-seq="content"] .content__hero > *',
      from: { opacity: 0, y: 24 },
      to: { opacity: 1, y: 0 },
      startS: 3.75,
      durationS: 0.9,
      ease: 'power3.out',
      staggerS: 0.12,
    },
  ],
}
