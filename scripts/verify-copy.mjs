/**
 * Golden test for the client's akad WhatsApp message copy, plus round-trip
 * checks for the guest name, `?e=` filter, CSV export, and the countdown target.
 *
 * Loads the real modules through Vite (so TypeScript and path resolution match
 * the app), renders the akad variant with a sample guest name, and compares it
 * line by line against the client's verbatim text plus the two mandatory agent
 * additions. Also reports the encoded `wa.me` URL length for the akad variant.
 *
 * Privacy: the expected copy necessarily contains client values, but this script
 * never prints values to stdout — mismatches report line numbers/lengths only.
 */
import assert from 'node:assert/strict'

import { createServer } from 'vite'

import { computeCountdownStage } from '../src/utils/countdown.ts'
import {
  GUEST_FALLBACK,
  eventFilterParam,
  parseEventFilter,
  sanitizeGuestName,
} from '../src/utils/guest.ts'

const GUEST = 'Bapak Contoh'
const LINK = 'https://contoh.id/?to=Bapak+Contoh&e=akad'

/**
 * The client's akad message, verbatim, with the two agent additions marked.
 * A mismatch here means the rendered copy drifted from the client's text.
 */
const EXPECTED_LINES = [
  'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  '',
  'UNDANGAN AKAD NIKAH',
  '',
  "Assalamu'alaikum Warahmatullahi Wabarakatuh.",
  '',
  // agent addition (a)
  `Kepada Yth. *${GUEST}*,`,
  '',
  "Dengan memohon rahmat dan ridha Allah Subhanahu wa Ta'ala, kami bermaksud menyelenggarakan akad nikah putra-putri kami:",
  '',
  'Ibnu Farhan Thorik',
  '',
  'Putra dari',
  'Alm. Bapak Sutan Dewantara & Ibu Komariyah',
  '',
  '&',
  '',
  'Nina Fitriani',
  '',
  'Putri dari',
  'Bapak Misar & Ibu Encih',
  '',
  'InsyaAllah, akad nikah akan dilaksanakan pada:',
  '',
  '📅 Hari/Tanggal: Senin, 21 Desember 2026',
  '',
  '🕙 Waktu: Pukul 10.00 WIB',
  '',
  '📍 Tempat:',
  'KUA Tajurhalang',
  'Jl. Cendrawasih No. 17, Tajurhalang, Bogor.',
  '',
  "Allah Subhanahu wa Ta'ala berfirman:",
  '',
  'وَمِنْ اٰيٰتِهٖٓ اَنْ خَلَقَ لَكُمْ مِّنْ اَنْفُسِكُمْ اَزْوَاجًا لِّتَسْكُنُوْٓا اِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَّوَدَّةً وَّرَحْمَةً ۗ اِنَّ فِيْ ذٰلِكَ لَاٰيٰتٍ لِّقَوْمٍ يَّتَفَكَّرُوْنَ',
  '',
  '"Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang."',
  '',
  '(QS. Ar-Rum: 21)',
  '',
  'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk menyaksikan prosesi akad nikah serta memberikan doa restu kepada kedua mempelai.',
  '',
  // agent addition (b)
  LINK,
  '',
  'Atas kehadiran dan doa restunya, kami mengucapkan terima kasih.',
  '',
  "Wassalamu'alaikum Warahmatullahi Wabarakatuh.",
  '',
  'Hormat kami,',
  '',
  'Keluarga Besar',
  'Ibnu Farhan Thorik & Nina Fitriani',
]

const errors = []
function check(name, fn) {
  try {
    fn()
    console.log(`  ok   ${name}`)
  } catch (error) {
    errors.push(`${name}: ${error.message}`)
    console.error(`  FAIL ${name}`)
  }
}

// Invisible bidi controls (LRM/RLM + isolates) are added by the message renderer
// so WhatsApp keeps an LTR base direction; strip them for content comparison.
const BIDI_CONTROLS = /[\u200E\u200F\u2066-\u2069\u202A-\u202E]/g
const stripBidi = (value) => value.replace(BIDI_CONTROLS, '')

const server = await createServer({ root: process.cwd(), logLevel: 'silent' })

try {
  const invite = await server.ssrLoadModule('/src/composables/useInviteLink.ts')
  const data = await server.ssrLoadModule('/src/data/invitation.ts')

  const {
    buildGuestCsv,
    buildInviteUrl,
    buildWhatsAppUrl,
    renderWhatsAppMessage,
  } = invite
  const { defaultWhatsAppTemplate, invitation } = data

  const sampleMessage = () =>
    renderWhatsAppMessage(defaultWhatsAppTemplate('akad'), {
      guestName: GUEST,
      link: LINK,
      eventFilter: 'akad',
    })

  check('golden: akad message equals the client copy plus the two additions', () => {
    const actual = sampleMessage().split('\n').map(stripBidi)
    assert.equal(actual.length, EXPECTED_LINES.length, `line count ${actual.length} !== ${EXPECTED_LINES.length}`)
    for (let i = 0; i < EXPECTED_LINES.length; i++) {
      if (actual[i] !== EXPECTED_LINES[i]) {
        throw new Error(
          `line ${i + 1} differs (expected ${[...EXPECTED_LINES[i]].length} chars, got ${[...actual[i]].length}); values not printed`,
        )
      }
    }
  })

  check('render: message starts with an LTR mark so WhatsApp keeps LTR base direction', () => {
    assert.equal(sampleMessage().charCodeAt(0), 0x200e)
  })

  check('render: akad message has no unresolved {{placeholders}}', () => {
    assert.ok(!/\{\{\w+\}\}/.test(sampleMessage()), 'leftover placeholder token')
  })

  check('render: temporary variants resolve without leftover tokens', () => {
    for (const filter of ['both', 'resepsi']) {
      const text = renderWhatsAppMessage(defaultWhatsAppTemplate(filter), {
        guestName: GUEST,
        link: LINK,
        eventFilter: filter,
      })
      assert.ok(text.trim().length > 0, `${filter} is empty`)
      assert.ok(!/\{\{\w+\}\}/.test(text), `${filter} has leftover placeholder`)
    }
  })

  check('round-trip: guest name survives buildInviteUrl -> URLSearchParams', () => {
    const url = new URL(buildInviteUrl('https://contoh.id', GUEST, 'akad'))
    assert.equal(url.searchParams.get('to'), GUEST)
    assert.equal(url.searchParams.get('e'), 'akad')
  })

  check('round-trip: ?e= parses back to the same filter', () => {
    for (const filter of ['akad', 'resepsi', 'both']) {
      const url = buildInviteUrl('https://contoh.id', 'Tamu', filter)
      assert.equal(parseEventFilter(new URL(url).search), filter)
    }
    assert.equal(parseEventFilter('?e=AKAD'), 'akad')
    assert.equal(parseEventFilter('?e=keduanya'), 'both')
  })

  check('link: e= is always explicit; empty/invalid falls back to defaultEvent', () => {
    for (const filter of ['akad', 'resepsi', 'both']) {
      const url = new URL(buildInviteUrl('https://contoh.id', 'Tamu', filter))
      assert.equal(url.searchParams.get('e'), eventFilterParam(filter))
    }
    assert.equal(eventFilterParam('both'), 'keduanya')
    assert.equal(parseEventFilter('', invitation.defaultEvent), invitation.defaultEvent)
    assert.equal(parseEventFilter('?e=bogus', invitation.defaultEvent), invitation.defaultEvent)
    assert.equal(parseEventFilter('?e=keduanya', invitation.defaultEvent), 'both')
  })

  check('round-trip: guest name sanitizing is idempotent', () => {
    for (const raw of [GUEST, '  Keluarga   Salim  ', '', '\u0000A\u001FB']) {
      const once = sanitizeGuestName(raw).name
      assert.equal(sanitizeGuestName(once).name, once)
    }
    assert.equal(sanitizeGuestName('   ').name || GUEST_FALLBACK, GUEST_FALLBACK)
  })

  check('csv: header, commas and quotes are encoded', () => {
    const csv = buildGuestCsv([
      { name: 'Tamu, Satu', link: 'https://contoh.id/?to=Tamu+Satu' },
      { name: 'Tamu "Dua"', link: 'https://contoh.id/?to=Tamu+Dua' },
    ])
    assert.ok(csv.startsWith('\uFEFFnama,link'), 'missing BOM/header')
    assert.ok(csv.includes('"Tamu, Satu"'), 'comma cell not quoted')
    assert.ok(csv.includes('"Tamu ""Dua"""'), 'quote cell not escaped')
  })

  check('countdown: targets akad 10.00 WIB before the akad passes', () => {
    const labels = {
      akadLabel: 'Menuju Akad Nikah',
      receptionLabel: 'Menuju Resepsi',
      completedTitle: 'Terima Kasih',
      completedText: 'Terima kasih.',
    }
    const akadISO = data.scheduleTargetISO(invitation.akad)
    assert.ok(akadISO.endsWith('T10:00:00+07:00'), `akad target ${akadISO}`)

    const before = new Date(akadISO).getTime() - 60_000
    const stage = computeCountdownStage(before, invitation.akad, invitation.receptions, labels, 'akad')
    assert.equal(stage.completed, false)
    assert.equal(stage.label, labels.akadLabel)

    const after = new Date(akadISO).getTime() + 60_000
    const done = computeCountdownStage(after, invitation.akad, invitation.receptions, labels, 'akad')
    assert.equal(done.completed, true)
    assert.equal(done.label, labels.completedTitle)
  })

  // Encoded length report (no message values printed).
  const message = sampleMessage()
  const url = buildWhatsAppUrl(message)
  const encodedMessage = encodeURIComponent(message)
  console.log(`\nakad variant: message=${[...message].length} chars, encodeURIComponent=${encodedMessage.length} chars`)
  console.log(`akad variant: wa.me URL=${url.length} chars (limit warning > 2000)`)
  console.log(`arabic chars in message: ${[...message].filter((c) => /[\u0600-\u06FF]/.test(c)).length}`)
} finally {
  await server.close()
}

if (errors.length > 0) {
  console.error(`\nverify-copy FAILED (${errors.length}):`)
  for (const e of errors) console.error(`  - ${e}`)
  process.exit(1)
}
console.log('\nverify-copy OK')
