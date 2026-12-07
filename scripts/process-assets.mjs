/**
 * Asset processor (Fase 5). Run: npm run assets:process
 *
 * For each entry in scripts/assets.config.mjs:
 *   resize (no upscale) -> colour grade (modulate) -> alpha de-haze -> bottom fade -> WebP
 * Grading is baked into the file; nothing here runs at animation time.
 */
import { mkdir, stat } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

import { assets } from './assets.config.mjs'

const SRC_DIR = path.resolve('assets-source')
const OUT_DIR = path.resolve('src/assets/scene')

function hexToRgb(hex) {
  const h = hex.replace('#', '')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

async function processAsset(cfg) {
  const srcPath = path.join(SRC_DIR, cfg.src)
  let img = sharp(srcPath).rotate()

  if (cfg.targetHeight) {
    img = img.resize({ height: cfg.targetHeight, fit: 'inside', withoutEnlargement: true })
  }

  const g = cfg.grade ?? {}
  const modulate = {}
  if (g.saturation != null) modulate.saturation = g.saturation
  if (g.hue != null) modulate.hue = g.hue
  if (g.brightness != null) modulate.brightness = g.brightness
  if (g.lightness != null) modulate.lightness = g.lightness
  if (Object.keys(modulate).length) img = img.modulate(modulate)

  const { data: rawData, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width } = info
  let height = info.height
  let data = rawData

  // Trim a fixed slice off the bottom (e.g. a painted soil mound) before fading.
  if (cfg.cropBottom) {
    height = Math.round(height * (1 - cfg.cropBottom))
    data = Buffer.alloc(width * height * 4)
    rawData.copy(data, 0, 0, width * height * 4)
  }

  const tint = g.tint ? hexToRgb(g.tint.color) : null
  const amount = g.tint?.amount ?? 0
  const alphaThreshold = cfg.alphaThreshold ?? 0
  const fadeStartY = cfg.fadeBottom ? height * (1 - cfg.fadeBottom) : Infinity

  for (let p = 0; p < width * height; p++) {
    const i = p * 4
    let a = data[i + 3]

    if (a <= alphaThreshold) {
      data[i + 3] = 0
      continue
    }

    if (tint) {
      data[i] = data[i] * (1 - amount) + tint[0] * amount
      data[i + 1] = data[i + 1] * (1 - amount) + tint[1] * amount
      data[i + 2] = data[i + 2] * (1 - amount) + tint[2] * amount
    }

    if (fadeStartY !== Infinity) {
      const y = Math.floor(p / width)
      if (y > fadeStartY) {
        const t = 1 - (y - fadeStartY) / (height - fadeStartY)
        a = a * Math.max(0, t)
        data[i + 3] = a
      }
    }
  }

  const outPath = path.join(OUT_DIR, `${cfg.id}.webp`)
  await sharp(data, { raw: { width, height, channels: 4 } })
    .webp({ quality: 82, effort: 5 })
    .toFile(outPath)

  const { size } = await stat(outPath)
  const decodedMB = (width * height * 4) / 1024 / 1024
  return { id: cfg.id, width, height, mp: +((width * height) / 1e6).toFixed(3), bytes: size, decodedMB: +decodedMB.toFixed(2), stage: cfg.stage, licenseCleared: cfg.licenseCleared }
}

await mkdir(OUT_DIR, { recursive: true })

const results = []
let criticalBytes = 0
let lazyBytes = 0
let totalDecoded = 0
let maxMP = 0

for (const cfg of assets) {
  const r = await processAsset(cfg)
  results.push(r)
  if (r.stage === 'critical') criticalBytes += r.bytes
  else lazyBytes += r.bytes
  totalDecoded += r.decodedMB
  maxMP = Math.max(maxMP, r.mp)
}

const pad = (s, n) => String(s).padEnd(n)
console.log(pad('asset', 12) + pad('size', 12) + pad('MP', 8) + pad('webp KB', 10) + pad('decode MB', 11) + 'stage')
for (const r of results) {
  console.log(pad(r.id, 12) + pad(`${r.width}x${r.height}`, 12) + pad(r.mp, 8) + pad((r.bytes / 1024).toFixed(1), 10) + pad(r.decodedMB, 11) + r.stage)
}
console.log('')
console.log(`critical bytes: ${(criticalBytes / 1024).toFixed(1)} KB (${(criticalBytes / 1024 / 1024).toFixed(2)} MB)`)
console.log(`lazy bytes:     ${(lazyBytes / 1024).toFixed(1)} KB (${(lazyBytes / 1024 / 1024).toFixed(2)} MB)`)
console.log(`total bytes:    ${((criticalBytes + lazyBytes) / 1024).toFixed(1)} KB (${((criticalBytes + lazyBytes) / 1024 / 1024).toFixed(2)} MB)`)
console.log(`max single layer: ${maxMP} MP (limit 4 MP)`)
console.log(`total decode (all layers at once): ${totalDecoded.toFixed(2)} MB (mobile budget ~60 MB)`)
