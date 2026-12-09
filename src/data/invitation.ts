/**
 * Single source of truth for all invitation data (REAL CLIENT DATA).
 *
 * Rules (AGENTS.md -> "Data undangan"):
 * - Components MUST NOT hardcode data text; they read from here.
 * - Dates/times derive via Intl.DateTimeFormat('id-ID') in Asia/Jakarta (+07:00).
 * - Optional times (`startTime` / `endTime`) omit time display when empty and target 00:00 WIB for countdown.
 * - Guest name comes from ?to= query param (not stored here).
 *
 * See docs/04-data-status.md for field completeness and client confirmation items.
 */

import type { EventFilter } from '../utils/guest.ts'

export type GiftType = 'bank' | 'ewallet'

export interface Parent {
  name: string
  deceased?: boolean
}

export interface Person {
  nickname: string
  fullName: string
  /** Exact phrasing as provided (e.g. "Putra kedua", "Puteri pertama") */
  childOrderText: string
  father: Parent
  mother: Parent
  /** Instagram handle including leading "@", empty string when unavailable */
  instagram: string
  /** Full Instagram profile URL, empty string when unavailable */
  instagramUrl: string
}

export interface Venue {
  /** Venue or building name; empty string when address-only */
  name: string
  address: string
  mapsUrl: string
}

export interface Schedule {
  label: string
  sessionLabel?: string
  /** Date in YYYY-MM-DD (Asia/Jakarta, +07:00) */
  dateISO: string
  /** Optional 24h start time in HH:mm (WIB); empty/omitted = time pending confirmation */
  startTime?: string
  /** Optional 24h end time in HH:mm (WIB) */
  endTime?: string
  venue: Venue
}

export interface Gift {
  type: GiftType
  provider: string
  accountNumber: string
  accountName: string
}

export interface GiftShipping {
  enabled: boolean
  title: string
  recipient: string
  phone: string
  address: string
  note?: string
}

export interface Verse {
  title: string
  arabic: string
  transliteration?: string
  translation: string
  source: string
}

/**
 * Verbatim client invitation copy (Indonesian + Arabic). Single source for the
 * invitation page sections and the WhatsApp message templates.
 */
export interface InvitationCopy {
  /** Basmalah (Arabic, verbatim). */
  bismillah: string
  /** Opening salam. */
  salamOpening: string
  /** Closing salam. */
  salamClosing: string
  /** Document label for an akad-only invitation. */
  akadLabel: string
  /** Document label for every invitation kind other than akad. */
  generalLabel: string
  /** Lead-in line above the Quran verse. */
  verseIntro: string
  /** Invitation paragraph for the akad variant. */
  akadIntro: string
  /** Honor paragraph for the akad variant (page closing + message). */
  akadClosing: string
  /** Thank-you paragraph. */
  thanks: string
  /** Sign-off label. */
  signOff: string
  /** Signatory group line. */
  signatory: string
}

/**
 * A line (or block of lines) added by the agent on top of the client copy.
 * Kept separate so the client's own words stay untouched in `lines`.
 */
export interface WhatsAppTemplateAddition {
  /** Insert relative to the anchor line. */
  placement: 'before' | 'after'
  /** Exact line in `lines` (compared trimmed) the addition is anchored to. */
  anchor: string
  /** Inserted lines; placeholders are allowed. */
  lines: string[]
  /** Why the agent added this. */
  note: string
}

export interface WhatsAppTemplateVariant {
  /** Message lines (client copy, with placeholders for data-driven values). */
  lines: string[]
  /** Lines the agent added; never part of the client's copy. */
  agentAdditions?: WhatsAppTemplateAddition[]
  /** True while the client copy for this variant is still pending. */
  temporary?: boolean
}

export type WhatsAppTemplates = Record<EventFilter, WhatsAppTemplateVariant>

export interface Music {
  /** Set false to disable and hide music toggle even when audio files exist in src/assets/bgm/. */
  enabled?: boolean
  /** Optional explicit audio URL; when empty, loads the first file from src/assets/bgm/. */
  src?: string
  title?: string
  artist?: string
}

export type SectionId =
  | 'hero'
  | 'verse'
  | 'couple'
  | 'save-the-date'
  | 'akad'
  | 'receptions'
  | 'tag-us'
  | 'gift'
  | 'doa'
  | 'parking'
  | 'rsvp'
  | 'closing'
  | 'footer'

export interface SectionConfig {
  id: SectionId
  enabled: boolean
}

export interface Invitation {
  /** Base deployment URL (e.g. https://undangan.example.com); empty until deployment domain is set. */
  siteUrl: string
  /** Canonical primary wedding datetime (ISO 8601 +07:00). */
  weddingDateISO: string
  /** Invitation kind used when `?e=` is empty or invalid (page + /generator default). */
  defaultEvent: EventFilter
  hashtag: string
  groom: Person
  bride: Person
  coupleTitle: string
  coupleIntro: string
  saveTheDateTitle: string
  saveTheDateIntro: string
  countdownTargetAkadLabel: string
  countdownTargetReceptionLabel: string
  countdownCompletedTitle: string
  countdownCompletedText: string
  akad: Schedule
  receptions: Schedule[]
  tagUsTitle: string
  tagUsIntro: string
  giftTitle: string
  giftIntro: string
  gifts: Gift[]
  giftShipping?: GiftShipping
  verse: Verse
  doa: Verse
  parkingTitle: string
  parkingInfo: string
  rsvpTitle: string
  rsvpSubtitle: string
  closing: string
  footerCredit: string
  music: Music
  /** Ordered section list; toggle `enabled` to show/hide a section. */
  sections: SectionConfig[]
  /** Verbatim client copy shared by page sections and message templates. */
  copy: InvitationCopy
  /** Per-invitation-kind WhatsApp message templates. */
  whatsappTemplates: WhatsAppTemplates
}

export function buildGoogleMapsUrl(name: string, address: string): string {
  const query = [name.trim(), address.trim()].filter(Boolean).join(' ')
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

export function scheduleTargetISO(schedule: Pick<Schedule, 'dateISO' | 'startTime'>): string {
  const time = schedule.startTime?.trim() ? schedule.startTime.trim() : '00:00'
  return `${schedule.dateISO}T${time}:00+07:00`
}

/** Renders a parent name, prefixing "Alm." when marked as deceased. */
export function formatParentName(parent: Parent): string {
  return parent.deceased ? `Alm. ${parent.name}` : parent.name
}

/** e.g. "Alm. Bapak Sutan Dewantara & Ibu Komariyah" */
export function formatParents(person: Person): string {
  return `${formatParentName(person.father)} & ${formatParentName(person.mother)}`
}

/**
 * Expands a template variant into concrete message lines by inserting the
 * agent additions around their anchor lines. Keeps the client copy untouched.
 */
export function expandWhatsAppTemplate(variant: WhatsAppTemplateVariant): string[] {
  const lines = [...variant.lines]
  for (const addition of variant.agentAdditions ?? []) {
    const index = lines.findIndex((line) => line.trim() === addition.anchor.trim())
    if (index === -1) continue
    lines.splice(addition.placement === 'before' ? index : index + 1, 0, ...addition.lines)
  }
  return lines
}

/** Default (unedited) template text for one invitation kind. */
export function defaultWhatsAppTemplate(filter: EventFilter): string {
  return expandWhatsAppTemplate(invitation.whatsappTemplates[filter]).join('\n')
}

/**
 * Document label for a given invitation kind: the akad label only for `?e=akad`,
 * the general label otherwise.
 */
export function invitationLabel(filter: EventFilter): string {
  return filter === 'akad' ? invitation.copy.akadLabel : invitation.copy.generalLabel
}

const akadVenueName = 'KUA Tajurhalang'
const akadVenueAddress = 'Jl Cendrawasih No 17, Kecamatan Tajurhalang, Kabupaten Bogor'

const receptionVenueName = ''
const receptionVenueAddress =
  'Jln Amd Sasak panjang RT 01/08, Kec Tajurhalang, Kab Bogor (belakang Ponpes SMPIT SMAIT Taruna Insani)'

const akadSchedule: Schedule = {
  label: 'Akad Nikah',
  dateISO: '2026-12-21',
  startTime: '10:00',
  endTime: '',
  venue: {
    name: akadVenueName,
    address: akadVenueAddress,
    mapsUrl: buildGoogleMapsUrl(akadVenueName, akadVenueAddress),
  },
}

/**
 * Client copy for the akad invitation, verbatim (see docs/04-data-status.md).
 * Values that also live in the structured data use placeholders so the rendered
 * output stays identical while the source values stay in one place.
 */
const copy: InvitationCopy = {
  bismillah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  salamOpening: "Assalamu'alaikum Warahmatullahi Wabarakatuh.",
  salamClosing: "Wassalamu'alaikum Warahmatullahi Wabarakatuh.",
  akadLabel: 'UNDANGAN AKAD NIKAH',
  generalLabel: 'UNDANGAN PERNIKAHAN',
  verseIntro: "Allah Subhanahu wa Ta'ala berfirman:",
  akadIntro:
    "Dengan memohon rahmat dan ridha Allah Subhanahu wa Ta'ala, kami bermaksud menyelenggarakan akad nikah putra-putri kami:",
  akadClosing:
    'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk menyaksikan prosesi akad nikah serta memberikan doa restu kepada kedua mempelai.',
  thanks: 'Atas kehadiran dan doa restunya, kami mengucapkan terima kasih.',
  signOff: 'Hormat kami,',
  signatory: 'Keluarga Besar',
}

/** Placeholder copy still used by the variants whose client text has not arrived. */
function createTemporaryTemplate(): WhatsAppTemplateVariant {
  return {
    temporary: true,
    lines: [
      'Assalamu’alaikum Warahmatullahi Wabarakatuh.',
      '',
      'Kepada Yth. *{{nama}}*,',
      '',
      'Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami, *{{mempelai}}*:',
      '',
      '{{acara}}',
      '',
      'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Informasi lengkap dan konfirmasi kehadiran dapat diakses melalui tautan berikut:',
      '',
      '{{link}}',
      '',
      'Wassalamu’alaikum Warahmatullahi Wabarakatuh.',
    ],
  }
}

/**
 * Akad message = the client's copy verbatim, plus two mandatory agent additions
 * (kept in `agentAdditions`, never mixed into `lines`).
 */
const akadWhatsappTemplate: WhatsAppTemplateVariant = {
  // The "Tempat" name/address below mirror the client's own message wording, which is
  // intentionally shorter than the akad card address (see docs/04 confirmation item).
  lines: [
    '{{bismillah}}',
    '',
    '{{label}}',
    '',
    '{{salamPembuka}}',
    '',
    '{{pembuka}}',
    '',
    '{{namaPria}}',
    '',
    'Putra dari',
    '{{orangtuaPria}}',
    '',
    '&',
    '',
    '{{namaWanita}}',
    '',
    'Putri dari',
    '{{orangtuaWanita}}',
    '',
    'InsyaAllah, akad nikah akan dilaksanakan pada:',
    '',
    '📅 Hari/Tanggal: {{tanggal}}',
    '',
    '🕙 Waktu: Pukul {{waktu}}',
    '',
    '📍 Tempat:',
    'KUA Tajurhalang',
    'Jl. Cendrawasih No. 17, Tajurhalang, Bogor.',
    '',
    '{{ayatIntro}}',
    '',
    '{{ayat}}',
    '',
    '"{{terjemahan}}"',
    '',
    '({{rujukan}})',
    '',
    '{{penutup}}',
    '',
    '{{terimaKasih}}',
    '',
    '{{salamPenutup}}',
    '',
    '{{hormatKami}}',
    '',
    '{{penandatangan}}',
    '{{mempelaiLengkap}}',
  ],
  agentAdditions: [
    {
      placement: 'after',
      anchor: '{{salamPembuka}}',
      lines: ['', 'Kepada Yth. *{{nama}}*,'],
      note: 'Sapaan tamu sesuai permintaan agen (bukan bagian dari teks klien).',
    },
    {
      placement: 'before',
      anchor: '{{terimaKasih}}',
      lines: ['{{link}}', ''],
      note: 'Tautan undangan pada barisnya sendiri, tepat sebelum kalimat terima kasih (bukan bagian dari teks klien).',
    },
  ],
}

export const invitation: Invitation = {
  siteUrl: '',
  weddingDateISO: scheduleTargetISO(akadSchedule),
  defaultEvent: 'akad',
  hashtag: '',

  groom: {
    nickname: 'Farhan',
    fullName: 'Ibnu Farhan Thorik',
    childOrderText: 'Putra kedua',
    father: { name: 'Bapak Sutan Dewantara', deceased: true },
    mother: { name: 'Ibu Komariyah' },
    instagram: '',
    instagramUrl: '',
  },
  bride: {
    nickname: 'Nina',
    fullName: 'Nina Fitriani',
    childOrderText: 'Puteri pertama',
    father: { name: 'Bapak Misar' },
    mother: { name: 'Ibu Encih' },
    instagram: '',
    instagramUrl: '',
  },

  coupleTitle: 'We Are Getting Married!',
  coupleIntro:
    'Maha Suci Allah yang telah menciptakan makhluk-Nya berpasang-pasangan. Ya Allah, semoga ridho-Mu tercurah mengiringi pernikahan kami:',

  saveTheDateTitle: 'SAVE THE DATE',
  saveTheDateIntro:
    'Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:',
  countdownTargetAkadLabel: 'Menuju Akad Nikah',
  countdownTargetReceptionLabel: 'Menuju Resepsi',
  countdownCompletedTitle: 'Terima Kasih',
  countdownCompletedText:
    'Terima kasih atas doa restu dan kehadiran Bapak/Ibu/Saudara/i pada hari bahagia kami.',

  akad: akadSchedule,

  receptions: [
    {
      label: 'Resepsi',
      dateISO: '2027-04-07',
      startTime: '',
      endTime: '',
      venue: {
        name: receptionVenueName,
        address: receptionVenueAddress,
        mapsUrl: buildGoogleMapsUrl(receptionVenueName, receptionVenueAddress),
      },
    },
  ],

  tagUsTitle: 'TAG US',
  tagUsIntro: '',

  giftTitle: 'WEDDING GIFT',
  giftIntro:
    'Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:',
  gifts: [
    {
      type: 'bank',
      provider: 'Bank BSI',
      accountNumber: '7341183825',
      accountName: 'Ibnu Farhan Thorik',
    },
  ],

  verse: {
    title: 'WITH LOVE',
    arabic:
      'وَمِنْ اٰيٰتِهٖٓ اَنْ خَلَقَ لَكُمْ مِّنْ اَنْفُسِكُمْ اَزْوَاجًا لِّتَسْكُنُوْٓا اِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَّوَدَّةً وَّرَحْمَةً ۗ اِنَّ فِيْ ذٰلِكَ لَاٰيٰتٍ لِّقَوْمٍ يَّتَفَكَّرُوْنَ',
    translation:
      'Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.',
    source: 'QS. Ar-Rum: 21',
  },

  doa: {
    title: 'DOA UNTUK PENGANTIN',
    arabic: 'بَارَكَ اللَّهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',
    transliteration: "Barakallahu laka wa baraka 'alaika wa jama'a bainakuma fii khoir",
    translation:
      'Mudah-mudahan Allah memberkahimu dalam segala hal yang baik dan mempersatukan kamu berdua dalam kebaikan.',
    source: 'HR. Abu Dawud & Tirmidzi',
  },

  parkingTitle: 'INFORMASI PARKIR',
  parkingInfo: '',

  rsvpTitle: 'RSVP & Wishes',
  rsvpSubtitle: 'Ucapan Selamat, Doa, & Konfirmasi Kehadiran',

  closing:
    'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kedua mempelai.',

  footerCredit: 'Undangan Pernikahan Digital',

  // Title and artist stay empty until confirmed by client; audio loads from src/assets/bgm/.
  music: { enabled: true, src: '', title: '', artist: '' },

  whatsappTemplates: {
    akad: akadWhatsappTemplate,
    both: createTemporaryTemplate(),
    resepsi: createTemporaryTemplate(),
  },

  copy,

  sections: [
    { id: 'hero', enabled: true },
    { id: 'verse', enabled: true },
    { id: 'couple', enabled: true },
    { id: 'save-the-date', enabled: true },
    { id: 'akad', enabled: true },
    { id: 'receptions', enabled: true },
    { id: 'tag-us', enabled: false },
    { id: 'gift', enabled: true },
    { id: 'doa', enabled: true },
    { id: 'parking', enabled: false },
    { id: 'rsvp', enabled: true },
    { id: 'closing', enabled: true },
    { id: 'footer', enabled: true },
  ],
}

export function isSectionEnabled(id: SectionId): boolean {
  return invitation.sections.find((section) => section.id === id)?.enabled ?? false
}
