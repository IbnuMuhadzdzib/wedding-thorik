/**
 * Phase 10 verification (Playwright):
 * - Desktop split layout (>=900px) at 900x700, 1024x768, 1280x800, 1366x768,
 *   1440x900, 1920x1080 and short 1366x600.
 * - Mobile/tablet (768x1024, 390x844) stays single-column.
 * - Captures cover / mid-sequence / hero / RSVP / footer screenshots per size.
 * - Checks no horizontal overflow, rail keyboard + panel-wheel scrolling, focus,
 *   butterflies hidden over RSVP, CLS and long tasks (overall + RSVP scroll).
 */
import fs from 'node:fs/promises'
import path from 'node:path'

import { chromium } from 'playwright'
import { createServer } from 'vite'

const ROOT = process.cwd()
const OUT_DIR = path.join(ROOT, 'reference/verify')
const PORT = 4188
const URL = `http://localhost:${PORT}`

// Ensure the DEV-only comments mock (and its badge) is active for this run.
process.env.VITE_COMMENTS_ADAPTER = 'mock'

await fs.mkdir(OUT_DIR, { recursive: true })

const server = await createServer({
  root: ROOT,
  server: { port: PORT, strictPort: true },
  logLevel: 'silent',
})
await server.listen()

const browser = await chromium.launch()
const failures = []
const report = []

function fail(message) {
  failures.push(message)
}

const DESKTOP_SIZES = [
  [900, 700],
  [1024, 768],
  [1280, 800],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
  [1366, 600],
]
const MOBILE_SIZES = [
  [768, 1024],
  [390, 844],
]
const SHOT_SIZES = [
  [900, 700],
  [1280, 800],
  [1366, 600],
  [1920, 1080],
]

async function installProbe(page) {
  await page.addInitScript(() => {
    window.__perf = { long: [], cls: 0 }
    new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => window.__perf.long.push(entry.duration))
    }).observe({ entryTypes: ['longtask'] })
    new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (!entry.hadRecentInput) window.__perf.cls += entry.value
      })
    }).observe({ entryTypes: ['layout-shift'] })
  })
}

async function metrics(page) {
  return page.evaluate(() => ({
    longCount: window.__perf.long.length,
    maxLongMs: +Math.max(0, ...window.__perf.long).toFixed(1),
    cls: +window.__perf.cls.toFixed(4),
  }))
}

async function readLayout(page) {
  return page.evaluate(() => {
    const rail = document.querySelector('[data-rail]').getBoundingClientRect()
    const panelEl = document.querySelector('.decor-panel')
    const panel = panelEl?.getBoundingClientRect() ?? null
    const scroller = document.querySelector('.rail__scroll')
    const caption = document.querySelector('.decor-panel__caption')?.getBoundingClientRect() ?? null
    return {
      innerWidth: window.innerWidth,
      docScrollWidth: document.documentElement.scrollWidth,
      rail: { x: rail.x, width: rail.width, height: rail.height },
      panel: panel ? { x: panel.x, width: panel.width, height: panel.height } : null,
      caption: caption ? { x: caption.x, y: caption.y, right: caption.right, bottom: caption.bottom } : null,
      railScroll: { width: scroller.scrollWidth, clientWidth: scroller.clientWidth },
      bodyScrollY: window.scrollY,
    }
  })
}

async function shot(page, size, name) {
  await page.screenshot({ path: path.join(OUT_DIR, `phase10-${size}-${name}.png`) })
}

try {
  for (const [width, height] of [...DESKTOP_SIZES, ...MOBILE_SIZES]) {
    const size = `${width}x${height}`
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 })
    const page = await context.newPage()
    await installProbe(page)
    const errors = []
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console: ${msg.text()}`)
    })

    await page.goto(`${URL}/?to=Keluarga+Salim&clean=1`, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForSelector('.cover__button')
    await page.addStyleTag({ content: '.dev-panel,.dev-layout{display:none!important}' })
    await page.waitForTimeout(150)

    let layout = await readLayout(page)
    if (layout.docScrollWidth > width + 1) fail(`${size}: document has horizontal overflow`)
    if (layout.railScroll.width > layout.railScroll.clientWidth + 1) {
      fail(`${size}: rail content has horizontal overflow`)
    }
    if (width >= 900) {
      if (!layout.panel) fail(`${size}: decorative panel missing at >=900px`)
      if (layout.rail.width < 359 || layout.rail.width > 441) {
        fail(`${size}: rail width ${layout.rail.width} outside clamp 360-440`)
      }
      if (layout.caption && (layout.caption.right > layout.panel.x + layout.panel.width || layout.caption.bottom > layout.panel.height)) {
        fail(`${size}: left panel caption clipped`)
      }
    } else if (layout.panel) {
      fail(`${size}: decorative panel should not exist below 900px`)
    }

    if (SHOT_SIZES.some(([w, h]) => w === width && h === height)) {
      await shot(page, size, 'cover')
    }

    await page.getByRole('button', { name: 'Buka Undangan' }).click()
    await page.waitForFunction(() => Boolean(window.__master), null, { timeout: 5000 })
    await page.evaluate(() => {
      window.__master.pause()
      window.__master.time(3.4)
    })
    await page.waitForTimeout(180)
    if (SHOT_SIZES.some(([w, h]) => w === width && h === height)) {
      await shot(page, size, 'sequence')
    }

    await page.evaluate(() => {
      window.__master.time(10.2)
    })
    await page.waitForTimeout(350)

    // Focus should land on the rail (desktop) after the sequence.
    const focused = await page.evaluate(() => {
      const el = document.activeElement
      return {
        tag: el?.tagName ?? '',
        isRail: Boolean(el?.classList?.contains('rail__scroll')),
        scrollTop: document.querySelector('.rail__scroll').scrollTop,
      }
    })
    if (width >= 900 && !focused.isRail) fail(`${size}: focus did not move to the rail after open`)

    if (SHOT_SIZES.some(([w, h]) => w === width && h === height)) {
      await shot(page, size, 'hero')
    }

    // Keyboard scroll on the rail.
    if (width >= 900) {
      await page.locator('.rail__scroll').focus()
      const before = await page.locator('.rail__scroll').evaluate((el) => el.scrollTop)
      await page.keyboard.press('PageDown')
      await page.waitForTimeout(120)
      const after = await page.locator('.rail__scroll').evaluate((el) => el.scrollTop)
      if (after <= before) fail(`${size}: PageDown did not scroll the rail`)

      const wheelBefore = await page.locator('.rail__scroll').evaluate((el) => el.scrollTop)
      await page.locator('.decor-panel').hover()
      await page.mouse.wheel(0, 420)
      await page.waitForTimeout(120)
      const wheelAfter = await page.locator('.rail__scroll').evaluate((el) => el.scrollTop)
      if (wheelAfter <= wheelBefore) fail(`${size}: wheel over the left panel did not scroll the rail`)
    }

    // RSVP: no butterflies over the form, plus RSVP-specific long-task sample.
    await page.evaluate(() => {
      window.__perf.long = []
    })
    await page.locator('.rsvp').scrollIntoViewIfNeeded()
    // The field fades out via a CSS transition once the hero leaves the rail;
    // wait for the transition to finish instead of racing a fixed timeout.
    await page
      .waitForFunction(
        () => getComputedStyle(document.querySelector('.rail__butterflies')).opacity === '0',
        null,
        { timeout: 5000 },
      )
      .catch(() => {})
    await page.waitForTimeout(250)
    const rsvpLong = await page.evaluate(() => ({
      count: window.__perf.long.length,
      max: +Math.max(0, ...window.__perf.long).toFixed(1),
    }))
    const fieldOpacity = await page
      .locator('.rail__butterflies')
      .evaluate((el) => getComputedStyle(el).opacity)
    if (Number(fieldOpacity) > 0.02) fail(`${size}: butterflies still visible over RSVP (opacity ${fieldOpacity})`)

    if (SHOT_SIZES.some(([w, h]) => w === width && h === height)) {
      await shot(page, size, 'rsvp')
    }

    await page.locator('.site-footer').scrollIntoViewIfNeeded()
    await page.waitForTimeout(700)
    if (SHOT_SIZES.some(([w, h]) => w === width && h === height)) {
      await shot(page, size, 'footer')
    }

    const finalMetrics = await metrics(page)
    layout = await readLayout(page)
    if (layout.docScrollWidth > width + 1) fail(`${size}: horizontal overflow after scrolling`)

    report.push({
      size,
      railWidth: Math.round(layout.rail.width),
      railHeight: Math.round(layout.rail.height),
      cls: finalMetrics.cls,
      maxLongMs: finalMetrics.maxLongMs,
      rsvpMaxLongMs: rsvpLong.max,
      rsvpLongTasks: rsvpLong.count,
      errors,
    })
    if (errors.length) fail(`${size}: console/page errors: ${errors.join(' | ')}`)
    if (finalMetrics.cls >= 0.05) fail(`${size}: CLS ${finalMetrics.cls} >= 0.05`)
    if (finalMetrics.maxLongMs > 100) fail(`${size}: long task ${finalMetrics.maxLongMs}ms > 100ms`)

    await context.close()
  }
} finally {
  await browser.close()
  await server.close()
}

console.log('PHASE10_REPORT')
for (const row of report) console.log(JSON.stringify(row))
await fs.writeFile(
  path.join(OUT_DIR, 'phase10-report.json'),
  JSON.stringify({ report, failures }, null, 2),
)

if (failures.length) {
  console.error('PHASE10_FAILURES')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}

console.log('PHASE10 OK')