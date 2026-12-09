/**
 * Pre-deploy data gate:
 * - FAILS (exit 1) if src/data/invitation.ts or src/ (excluding invitation.example.ts)
 *   still contains dummy/reference values or placeholder patterns.
 * - WARNS (exit 0) for optional fields that are still empty or disabled sections.
 *
 * Privacy rule: NEVER print real client field values (names, addresses, account numbers)
 * to stdout/stderr — print field paths only.
 *
 * Run: npm run check:data
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { invitation } from '../src/data/invitation.ts'
import { exampleInvitation } from '../src/data/invitation.example.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const srcDir = path.join(rootDir, 'src')

const failures = []
const warnings = []

// 0. Production guard for the DEV-only comments mock.
const commentsAdapter = process.env.VITE_COMMENTS_ADAPTER?.trim().toLowerCase()
if (commentsAdapter === 'mock') {
  failures.push(
    'VITE_COMMENTS_ADAPTER=mock tidak boleh dipakai untuk build/pemeriksaan produksi (mock hanya untuk DEV).',
  )
}

// 1. Scan src/ text files (excluding invitation.example.ts) for forbidden dummy/reference tokens
const FORBIDDEN_PATTERNS = [
  { label: 'dummy name "Raka"', regex: /\bRaka\b/ },
  { label: 'dummy name "Nadia"', regex: /\bNadia\b/ },
  { label: 'reference name "Adi"', regex: /\bAdi\b/ },
  { label: 'reference name "Yulia"', regex: /\bYulia\b/ },
  { label: 'dummy account pattern "0000 0000 0000"', regex: /0000\s*0000\s*0000/ },
  { label: 'dummy phone pattern "0800 0000 0000"', regex: /0800\s*0000\s*0000/ },
  { label: 'placeholder maps URL', regex: /maps\.app\.goo\.gl\/0+/ },
]

function walkSrc(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walkSrc(full)
      continue
    }
    if (!/\.(ts|vue|css|js)$/.test(entry.name)) continue
    const rel = path.relative(rootDir, full).replace(/\\/g, '/')
    if (rel === 'src/data/invitation.example.ts') continue

    const text = fs.readFileSync(full, 'utf8')
    for (const pat of FORBIDDEN_PATTERNS) {
      if (pat.regex.test(text)) {
        failures.push(`${rel} contains forbidden ${pat.label}`)
      }
    }
  }
}

walkSrc(srcDir)

// 1b. If dist/ exists, verify DEV-only mock data did not leak into production bundle
const distAssetsDir = path.join(rootDir, 'dist', 'assets')
if (fs.existsSync(distAssetsDir)) {
  const MOCK_LEAK_PATTERNS = [
    { label: 'mock seed author "Ahmad Fauzi"', regex: /Ahmad Fauzi/ },
    { label: 'mock dev badge "DATA TIRUAN"', regex: /DATA TIRUAN/ },
  ]
  for (const entry of fs.readdirSync(distAssetsDir, { withFileTypes: true })) {
    if (!entry.isFile() || !/\.(js|css|html)$/.test(entry.name)) continue
    const text = fs.readFileSync(path.join(distAssetsDir, entry.name), 'utf8')
    for (const pat of MOCK_LEAK_PATTERNS) {
      if (pat.regex.test(text)) {
        failures.push(`dist/assets/${entry.name} contains ${pat.label}`)
      }
    }
  }
}

// 2. Compare client-specific fields against invitation.example.ts
const COMPARE_PATHS = [
  ['groom.nickname', invitation.groom.nickname, exampleInvitation.groom.nickname],
  ['groom.fullName', invitation.groom.fullName, exampleInvitation.groom.fullName],
  ['groom.father.name', invitation.groom.father.name, exampleInvitation.groom.father.name],
  ['groom.mother.name', invitation.groom.mother.name, exampleInvitation.groom.mother.name],
  ['bride.nickname', invitation.bride.nickname, exampleInvitation.bride.nickname],
  ['bride.fullName', invitation.bride.fullName, exampleInvitation.bride.fullName],
  ['bride.father.name', invitation.bride.father.name, exampleInvitation.bride.father.name],
  ['bride.mother.name', invitation.bride.mother.name, exampleInvitation.bride.mother.name],
  ['akad.venue.name', invitation.akad.venue.name, exampleInvitation.akad.venue.name],
  ['akad.venue.address', invitation.akad.venue.address, exampleInvitation.akad.venue.address],
  [
    'receptions[0].venue.address',
    invitation.receptions[0]?.venue.address,
    exampleInvitation.receptions[0]?.venue.address,
  ],
  ['gifts[0].provider', invitation.gifts[0]?.provider, exampleInvitation.gifts[0]?.provider],
  [
    'gifts[0].accountNumber',
    invitation.gifts[0]?.accountNumber,
    exampleInvitation.gifts[0]?.accountNumber,
  ],
  ['gifts[0].accountName', invitation.gifts[0]?.accountName, exampleInvitation.gifts[0]?.accountName],
]

for (const [fieldPath, actual, example] of COMPARE_PATHS) {
  if (actual && example && actual === example) {
    failures.push(`${fieldPath} still matches invitation.example.ts`)
  }
}

if (invitation.hashtag && invitation.hashtag === exampleInvitation.hashtag) {
  failures.push('hashtag still matches invitation.example.ts')
}

// 3. Validate required fields & Maps URL construction
const REQUIRED_CHECKS = [
  ['groom.fullName', invitation.groom.fullName],
  ['bride.fullName', invitation.bride.fullName],
  ['akad.dateISO', invitation.akad.dateISO],
  ['akad.venue.address', invitation.akad.venue.address],
  ['receptions[0].dateISO', invitation.receptions[0]?.dateISO],
  ['receptions[0].venue.address', invitation.receptions[0]?.venue.address],
  ['gifts[0].accountNumber', invitation.gifts[0]?.accountNumber],
]

for (const [fieldPath, val] of REQUIRED_CHECKS) {
  if (!val || !String(val).trim()) {
    failures.push(`${fieldPath} is required and empty`)
  }
}

const MAPS_PREFIX = 'https://www.google.com/maps/search/?api=1&query='
if (!invitation.akad.venue.mapsUrl.startsWith(MAPS_PREFIX)) {
  failures.push('akad.venue.mapsUrl must use Google Maps search query format')
}
invitation.receptions.forEach((rec, i) => {
  if (!rec.venue.mapsUrl.startsWith(MAPS_PREFIX)) {
    failures.push(`receptions[${i}].venue.mapsUrl must use Google Maps search query format`)
  }
})

// 4. Collect warnings for optional fields still empty (field paths only, never values)
if (!invitation.hashtag.trim()) warnings.push('hashtag (kosong — disembunyikan di hero)')
if (!invitation.groom.instagram.trim()) warnings.push('groom.instagram (kosong)')
if (!invitation.bride.instagram.trim()) warnings.push('bride.instagram (kosong)')
if (!invitation.akad.startTime?.trim()) warnings.push('akad.startTime (kosong — target 00:00 WIB)')
if (!invitation.akad.endTime?.trim()) warnings.push('akad.endTime (kosong)')

invitation.receptions.forEach((rec, i) => {
  if (!rec.startTime?.trim()) warnings.push(`receptions[${i}].startTime (kosong — target 00:00 WIB)`)
  if (!rec.endTime?.trim()) warnings.push(`receptions[${i}].endTime (kosong)`)
  if (!rec.venue.name.trim()) warnings.push(`receptions[${i}].venue.name (kosong — tampil alamat saja)`)
})

if (!invitation.gifts.some((g) => g.type === 'ewallet')) {
  warnings.push('gifts[ewallet] (belum ada)')
}
if (!invitation.giftShipping?.enabled || !invitation.giftShipping.address.trim()) {
  warnings.push('giftShipping (kosong / nonaktif)')
}
if (!invitation.parkingInfo.trim()) warnings.push('parkingInfo (kosong)')
if (invitation.music.enabled === false) {
  warnings.push('music.enabled (false — tombol musik tersembunyi)')
} else {
  const bgmDir = path.join(srcDir, 'assets', 'bgm')
  const hasBgmFile =
    fs.existsSync(bgmDir) &&
    fs.readdirSync(bgmDir).some((name) => /\.(mp3|m4a|ogg)$/i.test(name))
  if (!invitation.music.src?.trim() && !hasBgmFile) {
    warnings.push('music (tidak ada file di src/assets/bgm/ dan music.src kosong — tombol musik tersembunyi)')
  }
}
if (!invitation.music.title?.trim()) warnings.push('music.title (kosong)')
if (!invitation.music.artist?.trim()) warnings.push('music.artist (kosong)')

if (!invitation.siteUrl?.trim()) warnings.push('siteUrl (kosong — generator memakai origin aktif & og:url menunggu domain)')
for (const filter of ['akad', 'resepsi', 'both']) {
  const variant = invitation.whatsappTemplates?.[filter]
  if (!variant?.lines?.length) {
    warnings.push(`whatsappTemplates.${filter} (kosong)`)
  } else if (variant.temporary) {
    warnings.push(`whatsappTemplates.${filter} (template sementara — teks klien belum ada)`)
  }
}

const disabledSections = invitation.sections.filter((s) => !s.enabled).map((s) => s.id)
if (disabledSections.length) {
  warnings.push(`sections nonaktif: ${disabledSections.join(', ')}`)
}

if (failures.length > 0) {
  console.error('check:data FAILED:')
  for (const f of failures) console.error(`  - ${f}`)
  process.exit(1)
}

console.log('check:data OK — no dummy/reference remnants found.')
if (warnings.length > 0) {
  console.warn('check:data WARNINGS (optional fields still empty/disabled):')
  for (const w of warnings) console.warn(`  - ${w}`)
}
