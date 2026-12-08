/**
 * Asset processing configuration (Fase 5 / 5b / 5c Color Grading v2).
 *
 * One place for every source asset: target size, palette grading (including 3-stop
 * gradient map: shadow burgundy #4a1520 -> mid dusty rose #b0505f -> highlight cream #f3e3d3,
 * greens shifted to sage), alpha cleanup, and license flag.
 *
 * Grading runs ONCE here (baked into the WebP) — never as a CSS filter during animation.
 */

export const palette = {
  shadowBurgundy: '#4a1520',
  midRose: '#b0505f',
  highlightCream: '#f3e3d3',
  sage: '#8d9d82',
  creamFog: '#d2cab6',
}

const triMaroon = {
  shadow: palette.shadowBurgundy,
  mid: palette.midRose,
  highlight: palette.highlightCream,
}

/** @type {Array<Record<string, any>>} */
export const assets = [
  // --- Distant / foggy trees behind the joglo ---
  {
    id: 'tree-2',
    src: 'tree-2.png',
    targetHeight: 900,
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 4,
    fadeBottom: 0.12,
    grade: { saturation: 0.16, brightness: 1.02, tint: { color: palette.creamFog, amount: 0.42 } },
  },
  {
    id: 'tree-3',
    src: 'tree-3.png',
    targetHeight: 900,
    licenseCleared: false, // WATERMARK (Vecteezy)
    stage: 'critical',
    alphaThreshold: 10,
    fadeBottom: 0.1,
    grade: { saturation: 0.16, brightness: 1.02, tint: { color: palette.creamFog, amount: 0.42 } },
  },

  // --- High-res maroon canopy variants from tree-2 and tree-3 (Fase 5c) ---
  {
    id: 'canopy-2',
    src: 'tree-2.png',
    targetHeight: 900,
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 4,
    fadeBottom: 0.08,
    gradientMap: { ...triMaroon, strength: 0.92, preserveGreen: false },
    grade: {},
  },
  {
    id: 'canopy-3',
    src: 'tree-3.png',
    targetHeight: 900,
    licenseCleared: false, // WATERMARK (Vecteezy)
    stage: 'critical',
    alphaThreshold: 10,
    fadeBottom: 0.08,
    gradientMap: { ...triMaroon, strength: 0.92, preserveGreen: false },
    grade: {},
  },

  // --- 350px mid/far trees (kept small in mid/far layers only, never upscaled) ---
  {
    id: 'tree-5',
    src: 'tree-5.webp',
    targetHeight: null,
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 6,
    gradientMap: { ...triMaroon, strength: 0.65, preserveGreen: false },
    grade: {},
  },
  {
    id: 'tree-6',
    src: 'tree-6.webp',
    targetHeight: null,
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 6,
    cropBottom: 0.12,
    fadeBottom: 0.06,
    gradientMap: { ...triMaroon, strength: 0.72, preserveGreen: false },
    grade: {},
  },
  {
    id: 'tree-7',
    src: 'tree-7.webp',
    targetHeight: null,
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 6,
    gradientMap: { ...triMaroon, strength: 0.8, preserveGreen: false },
    grade: {},
  },

  // --- High-res lush trees (Fase 5b/5c) ---
  {
    id: 'tree-9',
    src: 'tree-9.png',
    targetHeight: 900,
    licenseCleared: false, // WATERMARK (pngtree)
    stage: 'critical',
    alphaThreshold: 8,
    cropBottom: 0.08,
    fadeBottom: 0.1,
    gradientMap: { ...triMaroon, strength: 0.88, preserveGreen: false },
    grade: {},
  },
  {
    id: 'tree-10',
    src: 'tree-10.png',
    targetHeight: 760,
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 8,
    gradientMap: { ...triMaroon, strength: 0.8, preserveGreen: true },
    grade: {},
  },
  {
    id: 'tree-11',
    src: 'tree-11.webp',
    targetHeight: 850,
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 6,
    gradientMap: { ...triMaroon, strength: 0.82, preserveGreen: false },
    grade: {},
  },
  {
    id: 'tree-12',
    src: 'tree-12.webp',
    targetHeight: 850,
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 6,
    // Warm desaturated cream-gold foliage for upper-side framing.
    grade: { saturation: 0.22, brightness: 1.12, tint: { color: '#dfd0b8', amount: 0.65 } },
  },

  // --- Banana (front, sides; greens shifted to muted sage) ---
  {
    id: 'tree-8',
    src: 'tree-8.png',
    targetHeight: 1100,
    licenseCleared: false, // WATERMARK (Vecteezy)
    stage: 'critical',
    alphaThreshold: 6,
    gradientMap: { shadow: '#485945', mid: '#8fa085', highlight: '#e5eadf', strength: 0.72, preserveGreen: true },
    grade: {},
  },

  // --- Flowers (gradient-mapped to burgundy/dusty-rose/cream, leaves to sage) ---
  {
    id: 'flower-1',
    src: 'flower-1.png',
    targetHeight: 700,
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 6,
    gradientMap: { ...triMaroon, strength: 0.78, preserveGreen: true },
    grade: {},
  },
  {
    id: 'flower-2',
    src: 'flower-2.webp',
    targetHeight: 700,
    licenseCleared: false, // WATERMARK (Vecteezy)
    stage: 'critical',
    alphaThreshold: 6,
    gradientMap: { ...triMaroon, strength: 0.55, preserveGreen: true },
    grade: { brightness: 0.98 },
  },
  {
    id: 'flower-3',
    src: 'flower-3.png',
    targetHeight: 700,
    licenseCleared: false, // WATERMARK (Vecteezy)
    stage: 'critical',
    alphaThreshold: 6,
    gradientMap: { ...triMaroon, strength: 0.78, preserveGreen: true },
    grade: {},
  },
  {
    id: 'flower-4',
    src: 'flower-4.webp',
    targetHeight: null, // 350px source
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 6,
    gradientMap: { ...triMaroon, strength: 0.65, preserveGreen: true },
    grade: {},
  },
  {
    id: 'flower-5',
    src: 'flower-5.webp',
    targetHeight: null, // 625x350 cluster
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 6,
    gradientMap: { ...triMaroon, strength: 0.62, preserveGreen: true },
    grade: {},
  },
  {
    id: 'flower-7',
    src: 'flower-7.webp',
    targetHeight: 700,
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 6,
    // Soft warm cream-blush flowers.
    gradientMap: { shadow: '#8c6b66', mid: '#d8c1b8', highlight: '#f5ebe0', strength: 0.78, preserveGreen: true },
    grade: {},
  },
  {
    id: 'flower-8',
    src: 'flower-8.png',
    targetHeight: 700,
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 6,
    gradientMap: { shadow: '#3a0e18', mid: '#8e2b3b', highlight: '#e7c6be', strength: 0.85, preserveGreen: false },
    grade: {},
  },

  // --- Joglo (subtle warm cream-rose harmony without losing wood warmth) ---
  {
    id: 'joglo',
    src: 'joglo.png',
    targetHeight: null, // 735x410 source
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 4,
    fadeBottom: 0.08,
    gradientMap: { shadow: '#2b1815', mid: '#9c6e55', highlight: '#f3e3d3', strength: 0.24, preserveGreen: true },
    grade: {},
  },

  // --- Maker brand icons (user-owned, trimmed + square-padded WebP) ---
  {
    id: 'teh-dev-96',
    src: 'maker/favicon.png',
    outDir: 'src/assets/maker',
    trimSquareSize: 96,
    webpQuality: 70,
    webpAlphaQuality: 70,
    licenseCleared: true,
    owner: 'user',
    stage: 'lazy',
  },
  {
    id: 'teh-dev-192',
    src: 'maker/favicon.png',
    outDir: 'src/assets/maker',
    trimSquareSize: 192,
    webpQuality: 62,
    webpAlphaQuality: 65,
    licenseCleared: true,
    owner: 'user',
    stage: 'lazy',
  },
]

/**
 * Non-image audio assets tracked for licensing gate (check:assets).
 * Not processed by sharp in assets:process.
 */
export const audioAssets = [
  {
    id: 'bgm-backsound',
    src: 'src/assets/bgm/backsound.mp3',
    licenseCleared: true,
    owner: 'user-confirmed-royalty-free',
  },
]
