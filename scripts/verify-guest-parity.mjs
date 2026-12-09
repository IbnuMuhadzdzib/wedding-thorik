/**
 * Parity test: the Vercel runtime copy of the guest-name sanitizer
 * (`api/_lib/guestName.ts`) must return exactly what the app copy
 * (`src/utils/guest.ts`, `sanitizeGuestName`) returns.
 *
 * Covers double spaces, control characters, emoji (incl. ZWJ sequences) and
 * inputs longer than 80 code points, which is where the copies could drift.
 */
import assert from 'node:assert/strict'

import { sanitizeGuestName as apiSanitize } from '../api/_lib/guestName.ts'
import { sanitizeGuestName as appSanitize } from '../src/utils/guest.ts'

const cases = [
  // plain
  '',
  ' ',
  '   \t\n ',
  'Ahmad Fauzi',
  'Keluarga Salim',
  // double / mixed whitespace
  '  Ahmad   Fauzi  ',
  'Ahmad\t\tFauzi',
  'Ahmad\n\nFauzi',
  'Ahmad\r\nFauzi',
  'Ahmad \u00A0 Fauzi',
  'A\u000BB',
  // control characters (ASCII + C1)
  'Ahmad\u0000Fauzi',
  '\u0001\u0002\u0003Nama',
  'Nama\u007F',
  'Nama\u0080\u009F',
  'Na\u0000ma  de\u001Fngan  kontrol',
  // emoji
  '🎉',
  'Keluarga 👨‍👩‍👧‍👦 Salim',
  '  🎉🎊  Pesta  🎈  ',
  'Nama 🚀 Dengan Emoji 🎯',
  // length boundaries (code points)
  'a'.repeat(79),
  'a'.repeat(80),
  'a'.repeat(81),
  'a'.repeat(200),
  '🎉'.repeat(40),
  '🎉'.repeat(80),
  '🎉'.repeat(81),
  '🎉'.repeat(150),
  // truncation leaving a trailing space (must be trimmed by both)
  `${'a'.repeat(79)} b`,
  `${'a'.repeat(80)} b`,
  // combined stress
  `   ${'Budi  🎉  Setiawan'.repeat(30)}   `,
  `\u0000${'x'.repeat(120)}😀`,
]

let checked = 0
for (const input of cases) {
  const app = appSanitize(input)
  const api = apiSanitize(input)
  const label = `input=${JSON.stringify(input.length > 60 ? `${input.slice(0, 60)}…` : input)}`
  assert.deepStrictEqual(api, app, `mismatch for ${label}`)
  checked += 1
}

// Deterministic pseudo-random fuzz over the same alphabet.
const alphabet = ['a', 'Z', '9', ' ', '\t', '\n', '\u0000', '\u007F', 'é', '🎉', '👨‍👩‍👧', '\u00A0']
let seed = 1337
function next() {
  seed = (seed * 1103515245 + 12345) % 2147483648
  return seed / 2147483648
}
for (let i = 0; i < 400; i++) {
  const length = Math.floor(next() * 140)
  let input = ''
  for (let j = 0; j < length; j++) {
    input += alphabet[Math.floor(next() * alphabet.length)]
  }
  assert.deepStrictEqual(
    apiSanitize(input),
    appSanitize(input),
    `mismatch for fuzz case ${i}`,
  )
  checked += 1
}

console.log(`verify:guest OK — api/ and src/ sanitizers match on ${checked} cases.`)
