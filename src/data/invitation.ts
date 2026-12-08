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
  eyebrow: string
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
  /** Default WhatsApp invitation message template (array of lines with placeholders). */
  whatsappTemplate: string[]
  /** Ordered section list; toggle `enabled` to show/hide a section. */
  sections: SectionConfig[]
}

export function buildGoogleMapsUrl(name: string, address: string): string {
  const query = [name.trim(), address.trim()].filter(Boolean).join(' ')
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

export function scheduleTargetISO(schedule: Pick<Schedule, 'dateISO' | 'startTime'>): string {
  const time = schedule.startTime?.trim() ? schedule.startTime.trim() : '00:00'
  return `${schedule.dateISO}T${time}:00+07:00`
}

const akadVenueName = 'KUA Tajurhalang'
const akadVenueAddress = 'Jl Cendrawasih No 17, Kecamatan Tajurhalang, Kabupaten Bogor'

const receptionVenueName = ''
const receptionVenueAddress =
  'Jln Amd Sasak panjang RT 01/08, Kec Tajurhalang, Kab Bogor (belakang Ponpes SMPIT SMAIT Taruna Insani)'

const akadSchedule: Schedule = {
  label: 'Akad Nikah',
  dateISO: '2026-12-21',
  startTime: '',
  endTime: '',
  venue: {
    name: akadVenueName,
    address: akadVenueAddress,
    mapsUrl: buildGoogleMapsUrl(akadVenueName, akadVenueAddress),
  },
}

export const invitation: Invitation = {
  siteUrl: '',
  weddingDateISO: scheduleTargetISO(akadSchedule),
  eyebrow: 'The Wedding of',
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
      'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً',
    translation:
      'Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.',
    source: 'QS. Ar-Rum : 21',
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

  whatsappTemplate: [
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
