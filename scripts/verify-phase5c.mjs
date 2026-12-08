/**
 * Phase 5c full verification:
 * 1. Records live 10s open sequence on 572x918 and extracts 0.25s frames via ffmpeg,
 *    building reference/verify/compare-seq-025s.png (build vs reference side-by-side).
 * 2. Runs CPU 4x + Slow 4G throttling test (CDP) on mobile 390x844, reporting CLS,
 *    long tasks, rAF p95, frames > 33ms, butterfly counts (6 mobile / 10 desktop), scroll jump.
 * 3. Captures DPR 2 and DPR 3 sharpness checks at zoomed-in joglo (1.65s) and final (10s).
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'

import { chromium } from 'playwright'
import sharp from 'sharp'
import { createServer } from 'vite'

const ROOT = process.cwd()
const OUT_DIR = path.join(ROOT, 'reference/verify')
const FRAMES_TMP = path.join(OUT_DIR, 'seq5c_tmp')

await fs.rm(FRAMES_TMP, { recursive: true, force: true })
await fs.mkdir(FRAMES_TMP, { recursive: true })

const server = await createServer({
  root: ROOT,
  server: { port: 4192, strictPort: true },
  logLevel: 'silent',
})
await server.listen()

const browser = await chromium.launch()

try {
  // --- 1. Record 10s sequence at 572x918 and extract 0.25s frames via ffmpeg ---
  const recCtx = await browser.newContext({
    viewport: { width: 572, height: 918 },
    recordVideo: { dir: FRAMES_TMP, size: { width: 572, height: 918 } },
  })
  const recPage = await recCtx.newPage()
  const tRecStart = Date.now()
  await recPage.goto('http://localhost:4192/?to=Keluarga+Salim&clean=1', { waitUntil: 'networkidle' })
  await recPage.waitForSelector('.cover__button')
  await recPage.evaluate(() => document.fonts.ready)
  await recPage.waitForTimeout(200)
  const clickOffsetS = ((Date.now() - tRecStart) / 1000).toFixed(2)
  await recPage.getByRole('button', { name: 'Buka Undangan' }).click()
  // Wait for full 10s sequence + settle
  await recPage.waitForTimeout(10400)
  const videoPath = await recPage.video().path()
  await recCtx.close()

  // Extract frames every 0.25s from click time via ffmpeg
  const buildFramesPattern = path.join(FRAMES_TMP, 'b-%02d.png')
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-ss',
      String(Math.max(0, Number(clickOffsetS))),
      '-to',
      String(Number(clickOffsetS) + 10.2),
      '-i',
      videoPath,
      '-vf',
      'fps=4',
      '-start_number',
      '0',
      buildFramesPattern,
    ],
    { stdio: 'ignore' },
  )

  const bFiles = (await fs.readdir(FRAMES_TMP)).filter((f) => f.startsWith('b-')).sort()
  const pairCount = Math.min(41, bFiles.length)
  const cols = 4
  const cw = 160
  const ch = 257
  const pairW = cw * 2 + 4
  const composites = []

  for (let i = 0; i < pairCount; i++) {
    const sec = i * 0.25
    const refIdx = Math.min(48, Math.round(sec / 0.25))
    const refPath = path.join(ROOT, `reference/frames/ref-seq-${String(refIdx).padStart(2, '0')}.png`)
    const bPath = path.join(FRAMES_TMP, bFiles[i])

    const refThumb = await sharp(refPath).resize(cw, ch).png().toBuffer()
    const bThumb = await sharp(bPath).resize(cw, ch).png().toBuffer()
    const lbl = Buffer.from(
      `<svg width='${pairW}' height='20'><rect width='${pairW}' height='20' fill='rgba(0,0,0,0.82)'/><text x='6' y='14' font-family='monospace' font-size='12' fill='#fff'>${sec.toFixed(2)}s · REF | BUILD</text></svg>`,
    )

    const col = i % cols
    const row = Math.floor(i / cols)
    const ox = col * (pairW + 10)
    const oy = row * (ch + 22)
    composites.push({ input: lbl, left: ox, top: oy })
    composites.push({ input: refThumb, left: ox, top: oy + 20 })
    composites.push({ input: bThumb, left: ox + cw + 4, top: oy + 20 })
  }

  const totalRows = Math.ceil(pairCount / cols)
  await sharp({
    create: {
      width: cols * (pairW + 10),
      height: totalRows * (ch + 22),
      channels: 3,
      background: '#111115',
    },
  })
    .composite(composites)
    .png()
    .toFile(path.join(OUT_DIR, 'compare-seq-025s.png'))

  // --- 2. CPU 4x + Slow 4G performance test on mobile 390x844 ---
  const perfCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
  const perfPage = await perfCtx.newPage()
  const cdp = await perfCtx.newCDPSession(perfPage)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 400,
    downloadThroughput: (400 * 1024) / 8,
    uploadThroughput: (400 * 1024) / 8,
  })

  await perfPage.addInitScript(() => {
    window.__perf = { raf: [], long: [], cls: 0 }
    let last = performance.now()
    function loop(t) {
      window.__perf.raf.push(t - last)
      last = t
      requestAnimationFrame(loop)
    }
    requestAnimationFrame(loop)
    new PerformanceObserver((l) => {
      l.getEntries().forEach((e) => window.__perf.long.push(e.duration))
    }).observe({ entryTypes: ['longtask'] })
    new PerformanceObserver((l) => {
      l.getEntries().forEach((e) => {
        if (!e.hadRecentInput) window.__perf.cls += e.value
      })
    }).observe({ entryTypes: ['layout-shift'] })
  })

  const errors = []
  perfPage.on('pageerror', (e) => errors.push(e.message))
  perfPage.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })

  await perfPage.goto('http://localhost:4192/?to=Keluarga+Salim&clean=1', {
    waitUntil: 'domcontentloaded',
    timeout: 90000,
  })
  await perfPage.waitForSelector('.cover__button', { timeout: 90000 })
  const mobileButterflies = await perfPage.evaluate(() => window.__butterflyField?.elements())
  // Reset rAF sample right before click so load phase doesn't skew playback deltas
  await perfPage.evaluate(() => {
    window.__perf.raf = []
    window.__perf.long = []
  })
  await perfPage.getByRole('button', { name: 'Buka Undangan' }).click()
  await perfPage.waitForTimeout(10600)

  const perfResult = await perfPage.evaluate(() => {
    const deltas = window.__perf.raf.slice(1)
    const sorted = [...deltas].sort((a, b) => a - b)
    const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0
    const over33 = deltas.filter((d) => d > 33).length
    let maxConsecOver33 = 0
    let cur = 0
    for (const d of deltas) {
      if (d > 33) {
        cur++
        if (cur > maxConsecOver33) maxConsecOver33 = cur
      } else cur = 0
    }
    return {
      frames: deltas.length,
      p95Ms: +p95.toFixed(2),
      over33Count: over33,
      maxConsecOver33,
      longCount: window.__perf.long.length,
      maxLongMs: +Math.max(0, ...window.__perf.long).toFixed(1),
      cls: +window.__perf.cls.toFixed(4),
      scrollY: window.scrollY,
    }
  })

  // Desktop butterfly count check
  const deskPage = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  await deskPage.goto('http://localhost:4192/?to=Keluarga+Salim&clean=1', { waitUntil: 'networkidle' })
  await deskPage.waitForSelector('.cover__button')
  const desktopButterflies = await deskPage.evaluate(() => window.__butterflyField?.elements())
  await deskPage.close()
  await perfCtx.close()

  // --- 3. DPR 2 & DPR 3 sharpness captures (zoomed-in 1.65s and final 10s) ---
  for (const dpr of [2, 3]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dpr })
    const p = await ctx.newPage()
    await p.goto('http://localhost:4192/?to=Keluarga+Salim&clean=1', { waitUntil: 'networkidle' })
    await p.waitForSelector('.cover__button')
    await p.getByRole('button', { name: 'Buka Undangan' }).click()
    await p.evaluate(() => {
      const m = window.__master
      if (m) {
        m.pause()
        m.time(1.65)
      }
    })
    await p.waitForTimeout(100)
    await p.screenshot({ path: path.join(OUT_DIR, `phase5c-dpr${dpr}-zoom.png`) })
    await p.evaluate(() => {
      const m = window.__master
      if (m) m.time(10)
    })
    await p.waitForTimeout(100)
    await p.screenshot({ path: path.join(OUT_DIR, `phase5c-dpr${dpr}-final.png`) })
    await ctx.close()
  }

  console.log('CPU4X_SLOW4G_PERF:', JSON.stringify(perfResult))
  console.log('BUTTERFLY_COUNTS:', { mobileButterflies, desktopButterflies })
  console.log('ERRORS:', errors)
} finally {
  await fs.rm(FRAMES_TMP, { recursive: true, force: true })
  await browser.close()
  await server.close()
}
