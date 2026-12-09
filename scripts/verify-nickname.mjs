/**
 * Nickname single-source check (Playwright).
 *
 * Guards against regressions where one surface (cover, hero, generator, OG)
 * still uses a different nickname. Fails when the canonical pair is missing or
 * when any other word of the couples' full names is rendered as a couple name
 * (the groom's old nickname was the first word of his full name).
 */
import { chromium } from 'playwright'
import { createServer } from 'vite'

import { invitation } from '../src/data/invitation.ts'

const canonicalNicknames = [invitation.groom.nickname, invitation.bride.nickname]
const couple = canonicalNicknames.join(' & ')
const altNicknames = [
  ...new Set(
    [invitation.groom, invitation.bride]
      .flatMap((person) => person.fullName.trim().split(/\s+/))
      .filter((word) => word && !canonicalNicknames.includes(word)),
  ),
]

const knownNicknames = [...canonicalNicknames, ...altNicknames]
const escapeRe = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const altPattern = altNicknames.map(escapeRe).join('|')
const knownPattern = knownNicknames.map(escapeRe).join('|')
const forbiddenCouple = altNicknames.length
  ? new RegExp(`(?:${altPattern})\\s*&\\s*(?:${knownPattern})|(?:${knownPattern})\\s*&\\s*(?:${altPattern})`)
  : null

// The sign-off renders the full names as one pair ("Ibnu Farhan Thorik & Nina Fitriani").
// That is legitimate and must not be mistaken for a couple nickname pair.
const fullNamePairs = [
  `${invitation.groom.fullName} & ${invitation.bride.fullName}`,
  `${invitation.bride.fullName} & ${invitation.groom.fullName}`,
]
function withoutFullNamePairs(text) {
  return fullNamePairs.reduce((acc, pair) => acc.split(pair).join(' '), text)
}

const server = await createServer({
  root: process.cwd(),
  server: { port: 4199, strictPort: true },
  logLevel: 'silent',
})
await server.listen()

const errors = []
const browser = await chromium.launch()

function assert(condition, message) {
  if (!condition) errors.push(message)
}

try {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1280, height: 800 },
  ]) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1 })
    const page = await context.newPage()
    const tag = `${viewport.width}x${viewport.height}`

    await page.goto('http://localhost:4199/?to=Keluarga+Salim', { waitUntil: 'networkidle' })
    await page.waitForSelector('.cover__names')

    const coverNames = (await page.locator('.cover__names').innerText()).trim()
    assert(coverNames === couple, `${tag}: cover names "${coverNames}" !== "${couple}"`)

    await page.goto('http://localhost:4199/?static=1&clean=1&to=Keluarga+Salim', {
      waitUntil: 'networkidle',
    })
    await page.waitForSelector('.content__names')

    const heroLabel = (await page.locator('.content__names').getAttribute('aria-label'))?.trim()
    assert(heroLabel === couple, `${tag}: hero aria-label "${heroLabel}" !== "${couple}"`)

    if (viewport.width >= 900) {
      await page.waitForSelector('.decor-panel__names')
      const panelNames = (await page.locator('.decor-panel__names').innerText()).trim()
      assert(panelNames === couple, `${tag}: panel names "${panelNames}" !== "${couple}"`)
    }

    const homeText = await page.locator('body').innerText()
    const homeMatch = forbiddenCouple ? withoutFullNamePairs(homeText).match(forbiddenCouple) : null
    assert(
      !homeMatch,
      `${tag}: another couple nickname pair is rendered on / (${homeMatch?.[0] ?? ''})`,
    )
    assert(
      canonicalNicknames.every((nickname) => homeText.includes(nickname)),
      `${tag}: canonical couple nicknames missing from /`,
    )

    await page.goto('http://localhost:4199/generator', { waitUntil: 'networkidle' })
    await page.waitForSelector('.gen-header__sub')
    const generatorText = await page.locator('body').innerText()
    assert(
      generatorText.includes(`Undangan ${couple}`),
      `${tag}: /generator header does not use "${couple}"`,
    )
    const generatorMatch = forbiddenCouple
      ? withoutFullNamePairs(generatorText).match(forbiddenCouple)
      : null
    assert(
      !generatorMatch,
      `${tag}: another couple nickname pair is rendered on /generator (${generatorMatch?.[0] ?? ''})`,
    )

    await context.close()
  }
} finally {
  await browser.close()
  await server.close()
}

if (errors.length > 0) {
  console.error('verify:nickname FAILED:')
  for (const error of errors) console.error(`  - ${error}`)
  process.exit(1)
}

console.log(`verify:nickname OK — every surface uses "${couple}".`)