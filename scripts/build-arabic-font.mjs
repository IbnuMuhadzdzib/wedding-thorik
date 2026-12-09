/**
 * Builds the self-hosted Arabic (Quranic) woff2 subset.
 *
 * Collects every Arabic code point used anywhere in `src/data/invitation.ts`
 * (verse, bismillah, doa, message copy — whatever is present), asks Google Fonts
 * for a subset of exactly those characters via the `text=` parameter, and saves
 * the woff2 into `src/assets/fonts/`.
 *
 * Families are OFL (Open Font License). Amiri Quran is purpose-built for Quranic
 * text (incl. the Quranic marks used by the client copy); `--family` lets you
 * rebuild with Amiri or Noto Naskh Arabic if another reads better.
 *
 * The returned CSS `unicode-range` is checked to cover every collected code point,
 * so a missing glyph fails the build instead of silently falling back at runtime.
 *
 * Usage: node scripts/build-arabic-font.mjs [--family="Amiri Quran"] [--out=path]
 */
import fs from 'node:fs'
import path from 'node:path'

import { invitation } from '../src/data/invitation.ts'

const ARABIC_CHAR = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/

const BRAND_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'

function readArg(name, fallback) {
  const prefix = `--${name}=`
  const match = process.argv.find((arg) => arg.startsWith(prefix))
  if (!match) return fallback
  return match.slice(prefix.length).replace(/^"|"$/g, '')
}

const family = readArg('family', 'Amiri Quran')
const slug = family.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const outPath = path.resolve(
  process.cwd(),
  readArg('out', `src/assets/fonts/${slug}-subset.woff2`),
)

/** Walks any JSON-like value and collects strings. */
function collectStrings(value, out) {
  if (typeof value === 'string') {
    out.push(value)
    return
  }
  if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out)
    return
  }
  if (value && typeof value === 'object') {
    for (const item of Object.values(value)) collectStrings(item, out)
  }
}

function parseUnicodeRange(css) {
  const covered = new Set()
  for (const block of css.split('@font-face')) {
    const match = block.match(/unicode-range:([^;}]+)/)
    if (!match) continue
    for (const part of match[1].split(',')) {
      const token = part.trim().replace(/^U\+/i, '')
      if (!token) continue
      const [startRaw, endRaw] = token.split('-')
      const start = Number.parseInt(startRaw, 16)
      const end = endRaw ? Number.parseInt(endRaw, 16) : start
      if (Number.isNaN(start)) continue
      for (let cp = start; cp <= end; cp++) covered.add(cp)
    }
  }
  return covered
}

const strings = []
collectStrings(invitation, strings)

const codePoints = new Set()
for (const text of strings) {
  for (const char of text) {
    if (ARABIC_CHAR.test(char)) codePoints.add(char.codePointAt(0))
  }
}

if (codePoints.size === 0) {
  console.error('build-arabic-font FAILED — no Arabic characters found in invitation data.')
  process.exit(1)
}

const characters = [...codePoints].sort((a, b) => a - b).map((cp) => String.fromCodePoint(cp))
const textParam = encodeURIComponent(characters.join(''))

const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}&display=swap&text=${textParam}`
const cssResponse = await fetch(cssUrl, { headers: { 'User-Agent': BRAND_UA } })
if (!cssResponse.ok) {
  console.error(`build-arabic-font FAILED — Google Fonts CSS responded ${cssResponse.status}.`)
  process.exit(1)
}
const css = await cssResponse.text()

const fontMatch = css.match(/src:\s*url\((https:\/\/[^)]+)\)\s*format\('woff2'\)/)
if (!fontMatch) {
  console.error('build-arabic-font FAILED — no woff2 URL in the Google Fonts CSS response.')
  console.error(css.slice(0, 400))
  process.exit(1)
}

// Coverage gate: the subset must contain every Arabic code point we collected.
const covered = parseUnicodeRange(css)
const missing = characters.filter((char) => !covered.has(char.codePointAt(0)))
if (missing.length > 0) {
  const labels = missing
    .map((char) => `U+${char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`)
    .join(' ')
  console.error(`build-arabic-font FAILED — "${family}" subset is missing: ${labels}`)
  console.error('Try another --family= value (Amiri, Noto Naskh Arabic).')
  process.exit(1)
}

const fontResponse = await fetch(fontMatch[1], { headers: { 'User-Agent': BRAND_UA } })
if (!fontResponse.ok) {
  console.error(`build-arabic-font FAILED — font download responded ${fontResponse.status}.`)
  process.exit(1)
}
const bytes = Buffer.from(await fontResponse.arrayBuffer())

fs.mkdirSync(path.dirname(outPath), { recursive: true })
fs.writeFileSync(outPath, bytes)

const relative = path.relative(process.cwd(), outPath).replace(/\\/g, '/')
console.log('build-arabic-font OK')
console.log(`  family: ${family}`)
console.log(`  unique arabic characters: ${characters.length} (all covered)`)
console.log(`  output: ${relative}`)
console.log(`  size: ${(bytes.byteLength / 1024).toFixed(1)} KB`)
