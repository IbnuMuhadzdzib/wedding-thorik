/**
 * Asset processing configuration (Fase 5 — Sourcing Aset, intake).
 *
 * One place for every source asset: target size, palette grading, alpha cleanup and the
 * license flag. Consumed by scripts/process-assets.mjs (build the WebP) and
 * scripts/check-assets.mjs (block deploy while a used asset has licenseCleared: false).
 *
 * NOTE: sources/licenses are NOT verified yet (see docs/05-assets-license.md).
 * Grading runs ONCE here (baked into the WebP) — never as a CSS filter during animation.
 */

/** Palette targets from docs/06-asset-spec.md. */
export const palette = {
  maroon: '#641f2b',
  rose: '#a53a4b',
  cream: '#f6efe2',
  sage: '#b7c4ae',
  gold: '#a58a4e',
  terracotta: '#9c4a47',
}

/**
 * @typedef {Object} AssetConfig
 * @property {string} id              output basename
 * @property {string} src             file in assets-source/
 * @property {number|null} targetHeight  resize to this height (no upscale); null = keep
 * @property {boolean} licenseCleared  false = preview/watermark, must not ship
 * @property {'critical'|'lazy'} stage  loader preload class
 * @property {number} [alphaThreshold]  alpha <= threshold becomes 0 (de-haze)
 * @property {number} [fadeBottom]      fraction of height faded to transparent at the bottom
 * @property {boolean} [priority]        force PNG-like quality (not used yet)
 * @property {{saturation?:number,hue?:number,brightness?:number,lightness?:number,tint?:{color:string,amount:number}}} grade
 */

/** @type {AssetConfig[]} */
export const assets = [
  // --- Distant / foggy (behind the joglo) ---
  {
    id: 'tree-2',
    src: 'tree-2.png',
    targetHeight: 900,
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 4,
    // Trunk is cut flat in the source -> dissolve the base into the haze.
    fadeBottom: 0.12,
    grade: { saturation: 0.18, brightness: 1, tint: { color: '#cfd2bd', amount: 0.32 } },
  },
  {
    id: 'tree-3',
    src: 'tree-3.png',
    targetHeight: 900,
    licenseCleared: false, // WATERMARK (Vecteezy preview, found in audit)
    stage: 'critical',
    // Bonsai: alphaMin = 1, no fully transparent pixels -> strong de-haze.
    alphaThreshold: 10,
    fadeBottom: 0.1,
    grade: { saturation: 0.18, brightness: 1, tint: { color: '#cfd2bd', amount: 0.32 } },
  },

  // --- Mid trees (left/right) ---
  {
    id: 'tree-5',
    src: 'tree-5.webp',
    targetHeight: null, // 350px, used as-is, shown small
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 6,
    grade: { saturation: 0.88, hue: 8 },
  },
  {
    id: 'tree-6',
    src: 'tree-6.webp',
    targetHeight: null,
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 6,
    // Source has a painted soil mound under the trunk — trimmed before fading.
    cropBottom: 0.12,
    fadeBottom: 0.06,
    grade: { hue: -12, brightness: 0.78 },
  },
  {
    id: 'tree-7',
    src: 'tree-7.webp',
    targetHeight: null,
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 6,
    grade: { hue: 70, brightness: 0.8 },
  },

  // --- Banana (front, sides) ---
  {
    id: 'tree-8',
    src: 'tree-8.png',
    targetHeight: 1100,
    licenseCleared: false, // WATERMARK (preview)
    stage: 'critical',
    alphaThreshold: 6,
    grade: { saturation: 0.38, tint: { color: palette.sage, amount: 0.22 } },
  },

  // --- Flowers (front, along the bottom) ---
  {
    id: 'flower-1',
    src: 'flower-1.png',
    targetHeight: 700,
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 6,
    grade: { brightness: 0.62, saturation: 0.9 },
  },
  {
    id: 'flower-2',
    src: 'flower-2.webp',
    targetHeight: 700,
    licenseCleared: false, // WATERMARK (preview)
    stage: 'critical',
    alphaThreshold: 6,
    grade: { brightness: 0.96 },
  },
  {
    id: 'flower-3',
    src: 'flower-3.png',
    targetHeight: 700,
    licenseCleared: false, // WATERMARK (preview)
    stage: 'critical',
    alphaThreshold: 6,
    grade: { hue: 62 },
  },

  // --- Joglo (background scene) ---
  {
    id: 'joglo',
    src: 'joglo.png',
    targetHeight: null, // 735x410 as-is
    licenseCleared: true,
    stage: 'critical',
    alphaThreshold: 4,
    // Hard opaque bottom edge -> static gradient fade baked into the file.
    fadeBottom: 0.08,
    grade: {},
  },
]
