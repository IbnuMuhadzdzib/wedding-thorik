/**
 * Phase 5b verification script: captures the static final hero composition at the exact
 * reference rail size (572x918) and builds reference/verify/compare-static.png
 * (reference | build | 50% overlay), plus a 390x844 mobile sanity screenshot.
 */
import fs from 'node:fs/promises'
import path from 'node:path'

import { chromium } from 'playwright'
import sharp from 'sharp'
import { createServer } from 'vite'

const ROOT = process.cwd()
const REF_PATH = path.join(ROOT, 'reference/compare/final.png')
const OUT_DIR = path.join(ROOT, 'reference/verify')
const BUILD_PATH = path.join(OUT_DIR, 'build-static.png')
const MOBILE_PATH = path.join(OUT_DIR, 'build-static-mobile.png')
const COMPARE_PATH = path.join(OUT_DIR, 'compare-static.png')

const W = 572
const H = 918

await fs.mkdir(OUT_DIR, { recursive: true })

const server = await createServer({
  root: ROOT,
  server: { port: 4179, strictPort: true },
  logLevel: 'silent',
})
await server.listen()

const errors = []
const browser = await chromium.launch()

try {
  const url = 'http://localhost:4179/?static=1&clean=1'

  // 1. Rail viewport (572x918, matching reference/compare/final.png)
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`)
  })

  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForSelector('.content__hero')
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      Array.from(document.images).map((img) =>
        img.complete ? img.decode().catch(() => {}) : Promise.resolve(),
      ),
    )
  })
  await page.waitForTimeout(200)
  await page.screenshot({ path: BUILD_PATH })

  // 2. Mobile 390x844 sanity check
  const mobilePage = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
  })
  await mobilePage.goto(url, { waitUntil: 'networkidle' })
  await mobilePage.waitForSelector('.content__hero')
  await mobilePage.evaluate(() => document.fonts.ready)
  await mobilePage.waitForTimeout(200)
  await mobilePage.screenshot({ path: MOBILE_PATH })

  // 3. Build 3-panel comparison (Reference | Build | Overlay 50%)
  const refBuf = await sharp(REF_PATH).resize(W, H, { fit: 'cover', position: 'top' }).png().toBuffer()
  const buildBuf = await sharp(BUILD_PATH).resize(W, H).png().toBuffer()

  // Blend 50% ref over build for overlay panel
  const refSemi = await sharp(refBuf)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  for (let i = 3; i < refSemi.data.length; i += 4) {
    refSemi.data[i] = Math.round(refSemi.data[i] * 0.45)
  }
  const refSemiPng = await sharp(refSemi.data, {
    raw: { width: refSemi.info.width, height: refSemi.info.height, channels: 4 },
  })
    .png()
    .toBuffer()

  const overlayBuf = await sharp(buildBuf)
    .composite([{ input: refSemiPng, blend: 'over' }])
    .png()
    .toBuffer()

  const label = (text) =>
    Buffer.from(
      `<svg width='${W}' height='28'><rect width='${W}' height='28' fill='rgba(18,18,22,0.82)'/><text x='12' y='19' font-family='sans-serif' font-size='14' font-weight='700' fill='#fff'>${text}</text></svg>`,
    )

  const headerH = 28
  await sharp({
    create: { width: W * 3, height: H + headerH, channels: 3, background: '#111' },
  })
    .composite([
      { input: label('REFERENCE (final.png)'), left: 0, top: 0 },
      { input: label('BUILD (572x918)'), left: W, top: 0 },
      { input: label('OVERLAY (45% ref)'), left: W * 2, top: 0 },
      { input: refBuf, left: 0, top: headerH },
      { input: buildBuf, left: W, top: headerH },
      { input: overlayBuf, left: W * 2, top: headerH },
    ])
    .png()
    .toFile(COMPARE_PATH)

  console.log('Saved:', COMPARE_PATH, MOBILE_PATH)
  if (errors.length) {
    console.error('Console/Page errors:', errors)
    process.exitCode = 1
  }
} finally {
  await browser.close()
  await server.close()
}
