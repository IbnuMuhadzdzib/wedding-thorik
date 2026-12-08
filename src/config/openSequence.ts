/**
 * Open-sequence configuration (Fase 5c: 10s Cinematic Choreography).
 *
 * - `scene`: persistent layers forming the breathable final composition (z 1..20),
 *   framing an open center corridor (~19%..81%) so all hero text reads clearly.
 *   High-res canopy-2 (576x900) and canopy-3 (900x900) recolored to burgundy/rose
 *   serve as the front canopy; 350px trees are never upscaled in foreground layers.
 * - `curtain`: foreground trees & banana leaves that sweep/grow in to cover the screen
 *   over the fading cover, then part outward while scaling up (depth parallax) and
 *   swinging open before/as the zoomed-in joglo pulls back.
 * - `layers`: camera parallax, curtain open, batik fade, and hero text reveal.
 * - `growGroups`: botanical layers animated by the `grow()` root-scale + settle-rotation helper.
 */

import bloomLeft from '../assets/scene/flower-1.webp'
import bloomCenter from '../assets/scene/flower-2.webp'
import bloomRight from '../assets/scene/flower-3.webp'
import bloomLily from '../assets/scene/flower-4.webp'
import bloomCluster from '../assets/scene/flower-5.webp'
import bloomCream from '../assets/scene/flower-7.webp'
import bloomDahlia from '../assets/scene/flower-8.webp'
import jogloScene from '../assets/scene/joglo.webp'
import canopy2 from '../assets/scene/canopy-2.webp'
import canopy3 from '../assets/scene/canopy-3.webp'
import farTree2 from '../assets/scene/tree-2.webp'
import farTree3 from '../assets/scene/tree-3.webp'
import banana from '../assets/scene/tree-8.webp'
import canopyLush from '../assets/scene/tree-9.webp'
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
  /** Shared selector id used by the timeline. */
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
  /** Enables gentle +/-1 deg idle sway on selected light layers. */
  idleSway?: { deg: number; durationS: number; delayS: number }
}

/** One animated layer: from/to state + timing, targeting `[data-seq="id"]` or selector. */
export interface SequenceLayer {
  target: string
  from: MotionState
  to: MotionState
  startS: number
  durationS: number
  ease: string
  staggerS?: number
  transformOrigin?: string
}

/** Botanical growth spec driven by the `grow()` helper (root scale + settle rotation). */
export interface GrowGroup {
  /** Layer ids ordered from root/base outward so stagger follows distance from root. */
  ids: string[]
  fromScale: number
  fromRotationDeg: number
  startS: number
  durationS: number
  staggerS: number
  ease: string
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
  /** Opening curtain layers that sweep in over the cover then part outward. */
  curtain: DecorItem[]
  /** Camera parallax, curtain, batik, and text layers. */
  layers: SequenceLayer[]
  /** Botanical layers driven by grow(). */
  growGroups: GrowGroup[]
}

export const criticalAssets: string[] = [
  jogloScene,
  farTree2,
  farTree3,
  canopy2,
  canopy3,
  banana,
  canopyLush,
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
  durationS: 10,
  revealAtS: 8,
  butterfliesAtS: 2.8,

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
      opacity: 0.48,
    },
    {
      id: 'far-center',
      seqId: 'far',
      src: farTree3,
      style: { left: '23%', bottom: '15%', width: '54%' },
      zIndex: 1,
      transformOrigin: '50% 70%',
      opacity: 0.42,
    },
    {
      id: 'far-right',
      seqId: 'far',
      src: farTree2,
      style: { left: '58%', bottom: '12%', width: '40%' },
      zIndex: 1,
      transformOrigin: '50% 70%',
      imgTransform: 'scaleX(-1)',
      opacity: 0.48,
    },

    // --- Joglo in the lower third (z 4, parallax focus 50% 62%) ---
    {
      id: 'joglo',
      seqId: 'scene',
      src: jogloScene,
      style: { left: '-4%', bottom: '6%', width: '108%' },
      zIndex: 4,
      transformOrigin: '50% 62%',
    },

    // --- Banana plants flanking the joglo (z 8) ---
    {
      id: 'banana-left',
      seqId: 'banana',
      src: banana,
      style: { left: '-10%', bottom: '14%', width: '44%' },
      zIndex: 8,
      transformOrigin: '25% 100%',
      imgTransform: 'rotate(14deg)',
      idleSway: { deg: 1.0, durationS: 4.6, delayS: 0 },
    },
    {
      id: 'banana-right',
      seqId: 'banana',
      src: banana,
      style: { left: '66%', bottom: '14%', width: '44%' },
      zIndex: 8,
      transformOrigin: '75% 100%',
      imgTransform: 'scaleX(-1) rotate(14deg)',
      idleSway: { deg: -1.0, durationS: 5.2, delayS: 0.9 },
    },

    // --- High-res maroon canopy frame (canopy-2 & canopy-3 recolored + canopyGold/Maroon) ---
    // Top corners (high & tucked so center batik stays open)
    {
      id: 'canopy-tl-outer',
      seqId: 'mid',
      src: canopy3,
      style: { left: '-16%', top: '-16%', width: '46%' },
      zIndex: 12,
      transformOrigin: '20% 10%',
      imgTransform: 'rotate(166deg)',
    },
    {
      id: 'canopy-tl-inner',
      seqId: 'mid',
      src: canopy2,
      style: { left: '2%', top: '-18%', width: '30%' },
      zIndex: 11,
      transformOrigin: '30% 10%',
      imgTransform: 'rotate(174deg)',
    },
    {
      id: 'canopy-tr-outer',
      seqId: 'mid',
      src: canopy3,
      style: { left: '70%', top: '-16%', width: '46%' },
      zIndex: 12,
      transformOrigin: '80% 10%',
      imgTransform: 'scaleX(-1) rotate(166deg)',
    },
    {
      id: 'canopy-tr-inner',
      seqId: 'mid',
      src: canopy2,
      style: { left: '68%', top: '-18%', width: '30%' },
      zIndex: 11,
      transformOrigin: '70% 10%',
      imgTransform: 'scaleX(-1) rotate(174deg)',
    },

    // Upper-side framing (cream-gold foliage + cream-blush flowers)
    {
      id: 'canopy-sl-gold-1',
      seqId: 'mid',
      src: canopyGold,
      style: { left: '-31%', top: '3%', width: '46%' },
      zIndex: 11,
      transformOrigin: '5% 40%',
      imgTransform: 'rotate(110deg)',
      idleSway: { deg: 0.8, durationS: 5.8, delayS: 0.4 },
    },
    {
      id: 'canopy-sr-gold-1',
      seqId: 'mid',
      src: canopyGold,
      style: { left: '85%', top: '3%', width: '46%' },
      zIndex: 11,
      transformOrigin: '95% 40%',
      imgTransform: 'scaleX(-1) rotate(110deg)',
      idleSway: { deg: -0.8, durationS: 6.1, delayS: 1.4 },
    },
    {
      id: 'canopy-sl-gold-2',
      seqId: 'mid',
      src: canopyGold,
      style: { left: '-35%', top: '16%', width: '46%' },
      zIndex: 10,
      transformOrigin: '5% 50%',
      imgTransform: 'scaleX(-1) rotate(150deg)',
    },
    {
      id: 'canopy-sr-gold-2',
      seqId: 'mid',
      src: canopyGold,
      style: { left: '89%', top: '16%', width: '46%' },
      zIndex: 10,
      transformOrigin: '95% 50%',
      imgTransform: 'rotate(150deg)',
    },
    {
      id: 'canopy-sl-orchid',
      seqId: 'mid',
      src: bloomCream,
      style: { left: '-10%', top: '10%', width: '19%' },
      zIndex: 13,
      transformOrigin: '10% 50%',
      imgTransform: 'rotate(24deg)',
    },
    {
      id: 'canopy-sr-orchid',
      seqId: 'mid',
      src: bloomCream,
      style: { left: '91%', top: '10%', width: '19%' },
      zIndex: 13,
      transformOrigin: '90% 50%',
      imgTransform: 'scaleX(-1) rotate(24deg)',
    },

    // Mid-side maroon clusters (canopy-3 & canopy-2 high-res maroon, tucked cleanly to outer ~18%)
    {
      id: 'canopy-ml-main',
      seqId: 'mid',
      src: canopy3,
      style: { left: '-28%', top: '35%', width: '44%' },
      zIndex: 12,
      transformOrigin: '10% 60%',
      imgTransform: 'rotate(26deg)',
    },
    {
      id: 'canopy-mr-main',
      seqId: 'mid',
      src: canopy3,
      style: { left: '84%', top: '35%', width: '44%' },
      zIndex: 12,
      transformOrigin: '90% 60%',
      imgTransform: 'scaleX(-1) rotate(26deg)',
    },
    {
      id: 'canopy-ml-low',
      seqId: 'mid',
      src: canopy2,
      style: { left: '-20%', top: '44%', width: '32%' },
      zIndex: 11,
      transformOrigin: '15% 80%',
      imgTransform: 'rotate(38deg)',
      idleSway: { deg: 0.9, durationS: 5.4, delayS: 0.7 },
    },
    {
      id: 'canopy-mr-low',
      seqId: 'mid',
      src: canopy2,
      style: { left: '88%', top: '44%', width: '32%' },
      zIndex: 11,
      transformOrigin: '85% 80%',
      imgTransform: 'scaleX(-1) rotate(38deg)',
      idleSway: { deg: -0.9, durationS: 5.9, delayS: 1.9 },
    },

    // --- Lower side floral bridge + proportionate bottom carpet (z 14..20) ---
    {
      id: 'bloom-side-l0',
      seqId: 'flowers',
      src: bloomCream,
      style: { left: '-11%', bottom: '28%', width: '20%' },
      zIndex: 14,
      transformOrigin: '15% 80%',
      imgTransform: 'rotate(30deg)',
    },
    {
      id: 'bloom-side-r0',
      seqId: 'flowers',
      src: bloomCream,
      style: { left: '91%', bottom: '28%', width: '20%' },
      zIndex: 14,
      transformOrigin: '85% 80%',
      imgTransform: 'scaleX(-1) rotate(30deg)',
    },
    {
      id: 'bloom-side-l1',
      seqId: 'flowers',
      src: bloomLily,
      style: { left: '-9%', bottom: '18%', width: '19%', maxWidth: '145px' },
      zIndex: 15,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(18deg)',
    },
    {
      id: 'bloom-side-r1',
      seqId: 'flowers',
      src: bloomLily,
      style: { left: '90%', bottom: '18%', width: '19%', maxWidth: '145px' },
      zIndex: 15,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(18deg)',
    },
    {
      id: 'bloom-side-l2',
      seqId: 'flowers',
      src: bloomRight,
      style: { left: '-12%', bottom: '8%', width: '23%' },
      zIndex: 16,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(14deg)',
    },
    {
      id: 'bloom-side-r2',
      seqId: 'flowers',
      src: bloomRight,
      style: { left: '89%', bottom: '8%', width: '23%' },
      zIndex: 16,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(14deg)',
    },

    // Back row of bottom carpet (ordered outer -> inner / root -> edge)
    {
      id: 'bloom-back-1',
      seqId: 'flowers',
      src: bloomCluster,
      style: { left: '-5%', bottom: '1%', width: '32%' },
      zIndex: 15,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-4deg)',
    },
    {
      id: 'bloom-back-2',
      seqId: 'flowers',
      src: bloomCluster,
      style: { left: '22%', bottom: '1%', width: '32%' },
      zIndex: 15,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(3deg)',
    },
    {
      id: 'bloom-back-3',
      seqId: 'flowers',
      src: bloomCluster,
      style: { left: '48%', bottom: '1%', width: '32%' },
      zIndex: 15,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-3deg)',
    },
    {
      id: 'bloom-back-4',
      seqId: 'flowers',
      src: bloomCluster,
      style: { left: '72%', bottom: '1%', width: '32%' },
      zIndex: 15,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(4deg)',
    },

    // Mid-depth blooms (compact maroon dahlias + rose clusters)
    {
      id: 'bloom-mid-1',
      seqId: 'flowers',
      src: bloomDahlia,
      style: { left: '-6%', bottom: '0%', width: '20%' },
      zIndex: 17,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-10deg)',
    },
    {
      id: 'bloom-mid-2',
      seqId: 'flowers',
      src: bloomDahlia,
      style: { left: '14%', bottom: '-1%', width: '19%' },
      zIndex: 17,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-12deg)',
    },
    {
      id: 'bloom-mid-3',
      seqId: 'flowers',
      src: bloomRight,
      style: { left: '34%', bottom: '-1%', width: '20%' },
      zIndex: 17,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(8deg)',
    },
    {
      id: 'bloom-mid-4',
      seqId: 'flowers',
      src: bloomDahlia,
      style: { left: '52%', bottom: '-2%', width: '19%' },
      zIndex: 17,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(10deg)',
    },
    {
      id: 'bloom-mid-5',
      seqId: 'flowers',
      src: bloomDahlia,
      style: { left: '71%', bottom: '-1%', width: '19%' },
      zIndex: 17,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(-12deg)',
    },
    {
      id: 'bloom-mid-6',
      seqId: 'flowers',
      src: bloomDahlia,
      style: { left: '86%', bottom: '0%', width: '20%' },
      zIndex: 17,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(-10deg)',
    },

    // Front row (lower edge accents)
    {
      id: 'bloom-front-1',
      seqId: 'flowers',
      src: bloomCream,
      style: { left: '-5%', bottom: '-9%', width: '21%' },
      zIndex: 19,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-14deg)',
    },
    {
      id: 'bloom-front-2',
      seqId: 'flowers',
      src: bloomCenter,
      style: { left: '16%', bottom: '-8%', width: '21%' },
      zIndex: 19,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(-8deg)',
    },
    {
      id: 'bloom-front-3',
      seqId: 'flowers',
      src: bloomCream,
      style: { left: '39%', bottom: '-9%', width: '20%' },
      zIndex: 20,
      transformOrigin: '50% 100%',
      imgTransform: 'rotate(6deg)',
    },
    {
      id: 'bloom-front-4',
      seqId: 'flowers',
      src: bloomRight,
      style: { left: '58%', bottom: '-8%', width: '21%' },
      zIndex: 19,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(12deg)',
    },
    {
      id: 'bloom-front-5',
      seqId: 'flowers',
      src: bloomCream,
      style: { left: '81%', bottom: '-9%', width: '21%' },
      zIndex: 20,
      transformOrigin: '50% 100%',
      imgTransform: 'scaleX(-1) rotate(-14deg)',
    },
  ],

  // 3 full-coverage opening curtain layers:
  // 0..0.7s: sweep/grow in to mask the fading cover
  // 0.7..1.9s: part outward to left/right while scaling up (parallax), banana swings from its root
  curtain: [
    {
      id: 'curtain-banana-right',
      seqId: 'curtain-banana-right',
      src: banana,
      style: { left: '-12%', bottom: '-10%', width: '175%' },
      zIndex: 21,
      transformOrigin: '88% 92%',
      imgTransform: 'scaleX(-1) rotate(12deg)',
    },
    {
      id: 'curtain-banana-left',
      seqId: 'curtain-banana-left',
      src: banana,
      style: { left: '-60%', bottom: '-10%', width: '175%' },
      zIndex: 22,
      transformOrigin: '12% 92%',
      imgTransform: 'rotate(12deg)',
    },
    {
      id: 'curtain-tree-right',
      seqId: 'curtain-tree-right',
      src: canopyMaroon,
      style: { left: '-14%', bottom: '-8%', width: '178%' },
      zIndex: 23,
      transformOrigin: '80% 80%',
    },
    {
      id: 'curtain-tree-left',
      seqId: 'curtain-tree-left',
      src: canopyLush,
      style: { left: '-58%', bottom: '-8%', width: '178%' },
      zIndex: 24,
      transformOrigin: '20% 80%',
    },
  ],

  layers: [
    // 0.00–0.75s: cover card fades out while opening foliage sweeps in to cover the frame.
    {
      target: '[data-seq="cover"]',
      from: { opacity: 1, scale: 1 },
      to: { opacity: 0, scale: 1.05 },
      startS: 0,
      durationS: 0.75,
      ease: 'power2.out',
    },

    // --- Close-up curtain sweep-in (0.00–0.65s) ---
    {
      target: '[data-seq="curtain-tree-left"]',
      from: { opacity: 0.25, xPercent: -32, scale: 0.9 },
      to: { opacity: 1, xPercent: 0, scale: 1.08 },
      startS: 0,
      durationS: 0.55,
      ease: 'power2.out',
    },
    {
      target: '[data-seq="curtain-tree-right"]',
      from: { opacity: 0.25, xPercent: 32, scale: 0.9 },
      to: { opacity: 1, xPercent: 0, scale: 1.08 },
      startS: 0.05,
      durationS: 0.55,
      ease: 'power2.out',
    },
    {
      target: '[data-seq="curtain-banana-left"]',
      from: { opacity: 0.2, xPercent: -25, rotation: -12, scale: 0.95 },
      to: { opacity: 1, xPercent: 0, rotation: 0, scale: 1.06 },
      startS: 0.08,
      durationS: 0.58,
      ease: 'power2.out',
    },
    {
      target: '[data-seq="curtain-banana-right"]',
      from: { opacity: 0.2, xPercent: 25, rotation: 12, scale: 0.95 },
      to: { opacity: 1, xPercent: 0, rotation: 0, scale: 1.06 },
      startS: 0.12,
      durationS: 0.58,
      ease: 'power2.out',
    },

    // --- Part outward while scaling up (0.72–1.95s, overlapped) before/into joglo zoom-out ---
    {
      target: '[data-seq="curtain-tree-left"]',
      from: { xPercent: 0, scale: 1.08, opacity: 1 },
      to: { xPercent: -95, scale: 2.35, opacity: 0 },
      startS: 0.72,
      durationS: 0.95,
      ease: 'power2.inOut',
    },
    {
      target: '[data-seq="curtain-tree-right"]',
      from: { xPercent: 0, scale: 1.08, opacity: 1 },
      to: { xPercent: 95, scale: 2.35, opacity: 0 },
      startS: 0.86,
      durationS: 0.95,
      ease: 'power2.inOut',
    },
    {
      target: '[data-seq="curtain-banana-right"]',
      from: { xPercent: 0, rotation: 0, scale: 1.06, opacity: 1 },
      to: { xPercent: 52, rotation: 34, scale: 2.05, opacity: 0 },
      startS: 1.02,
      durationS: 0.92,
      ease: 'power2.inOut',
    },
    {
      target: '[data-seq="curtain-banana-left"]',
      from: { xPercent: 0, rotation: 0, scale: 1.06, opacity: 1 },
      to: { xPercent: -52, rotation: -34, scale: 2.05, opacity: 0 },
      startS: 1.18,
      durationS: 0.92,
      ease: 'power2.inOut',
    },

    // --- Synchronized camera pull-back (1.60–3.60s) with depth parallax around 50% 62% ---
    // Sky rig: shallow depth (1.25 -> 1)
    {
      target: '[data-seq="sky-cam"]',
      from: { scale: 1.25 },
      to: { scale: 1 },
      startS: 1.6,
      durationS: 2.0,
      ease: 'power2.inOut',
      transformOrigin: '50% 62%',
    },
    // Far trees: mid depth (1.55 -> 1)
    {
      target: '[data-seq="far"]',
      from: { scale: 1.55, opacity: 0.45 },
      to: { scale: 1, opacity: 1 },
      startS: 1.6,
      durationS: 2.0,
      ease: 'power2.inOut',
      transformOrigin: '50% 62%',
    },
    // Joglo: hero subject zoomed in (1.95 -> 1, shifted down into view when zoomed)
    {
      target: '[data-seq="scene"]',
      from: { scale: 1.95, yPercent: -24 },
      to: { scale: 1, yPercent: 0 },
      startS: 1.6,
      durationS: 2.0,
      ease: 'power2.inOut',
      transformOrigin: '50% 62%',
    },

    // --- Slow batik reveal in upper sky (4.00–7.40s) ---
    {
      target: '[data-seq="batik"]',
      from: { opacity: 0, yPercent: -4 },
      to: { opacity: 0.68, yPercent: 0 },
      startS: 4.0,
      durationS: 3.4,
      ease: 'power1.out',
    },

    // --- Hero text enters around 7.00s (scroll unlocked at 8.00s) ---
    {
      target: '[data-seq="content"]',
      from: { opacity: 0 },
      to: { opacity: 1 },
      startS: 6.9,
      durationS: 0.9,
      ease: 'power2.out',
    },
    {
      target: '[data-seq="content"] .content__hero > *',
      from: { opacity: 0, y: 22 },
      to: { opacity: 1, y: 0 },
      startS: 7.0,
      durationS: 1.2,
      ease: 'power3.out',
      staggerS: 0.18,
    },
  ],

  // Botanical growth system (root scale + settle rotation, 15% initial opacity, staggered from base outward).
  growGroups: [
    // Flanking banana plants rise from their roots right as camera finishes pulling back
    {
      ids: ['banana-left', 'banana-right'],
      fromScale: 0.25,
      fromRotationDeg: 8,
      startS: 3.3,
      durationS: 1.5,
      staggerS: 0.14,
      ease: 'power3.out',
    },
    // Bottom carpet grows from root/center outward and upward
    {
      ids: [
        'bloom-back-2',
        'bloom-back-3',
        'bloom-back-1',
        'bloom-back-4',
        'bloom-mid-3',
        'bloom-mid-4',
        'bloom-mid-2',
        'bloom-mid-5',
        'bloom-mid-1',
        'bloom-mid-6',
        'bloom-front-3',
        'bloom-front-2',
        'bloom-front-4',
        'bloom-front-1',
        'bloom-front-5',
      ],
      fromScale: 0.18,
      fromRotationDeg: 7,
      startS: 3.7,
      durationS: 1.35,
      staggerS: 0.08,
      ease: 'power3.out',
    },
    // Side flowers climb upward from the base
    {
      ids: [
        'bloom-side-l2',
        'bloom-side-r2',
        'bloom-side-l1',
        'bloom-side-r1',
        'bloom-side-l0',
        'bloom-side-r0',
      ],
      fromScale: 0.2,
      fromRotationDeg: 9,
      startS: 4.5,
      durationS: 1.4,
      staggerS: 0.14,
      ease: 'power3.out',
    },
    // Mid-side & upper-side canopy frame grows sequentially up to top corners
    {
      ids: [
        'canopy-ml-low',
        'canopy-mr-low',
        'canopy-ml-main',
        'canopy-mr-main',
        'canopy-sl-gold-2',
        'canopy-sr-gold-2',
        'canopy-sl-gold-1',
        'canopy-sr-gold-1',
        'canopy-sl-orchid',
        'canopy-sr-orchid',
        'canopy-tl-inner',
        'canopy-tr-inner',
        'canopy-tl-outer',
        'canopy-tr-outer',
      ],
      fromScale: 0.22,
      fromRotationDeg: 6,
      startS: 5.1,
      durationS: 1.45,
      staggerS: 0.12,
      ease: 'power3.out',
    },
  ],
}
