/**
 * Single source of truth for all invitation data.
 *
 * Rules (AGENTS.md -> "Data undangan"):
 * - Components MUST NOT hardcode data text; they read from here.
 * - All values are FICTIONAL dummies. Do not copy from the reference site.
 * - Dates/times are ISO strings; formatting happens via Intl.DateTimeFormat('id-ID').
 * - Guest name is NOT here; it comes from the ?to= query param (with fallback).
 *
 * See docs/04-data-to-replace.md for the pre-release checklist.
 */

export type GiftType = 'bank' | 'ewallet'

export interface Person {
  nickname: string
  fullName: string
  /** "anak ke-berapa" */
  childOrder: number
  fatherName: string
  motherName: string
  /** Instagram handle, including leading "@" */
  instagram: string
  /** Full Instagram profile URL */
  instagramUrl: string
}

export interface Venue {
  name: string
  address: string
  mapsUrl: string
}

export interface Schedule {
  label: string
  sessionLabel?: string
  /** ISO 8601 with timezone offset, e.g. 2027-06-12T09:00:00+07:00 */
  startISO: string
  endISO: string
  venue: Venue
}

export interface Gift {
  type: GiftType
  provider: string
  accountNumber: string
  accountName: string
}

export interface GiftShipping {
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
  /** Empty string means "no music": the toggle button is hidden. */
  src: string
  title: string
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
  /** Canonical wedding datetime. Every date/time in the app derives from this. */
  weddingDateISO: string
  eyebrow: string
  hashtag: string
  groom: Person
  bride: Person
  coupleTitle: string
  coupleIntro: string
  saveTheDateTitle: string
  saveTheDateIntro: string
  akad: Schedule
  receptions: Schedule[]
  tagUsTitle: string
  tagUsIntro: string
  giftTitle: string
  giftIntro: string
  gifts: Gift[]
  giftShipping: GiftShipping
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
}

export const invitation: Invitation = {
  // 2027-06-12 is > 60 days from 2026-12-08 (dummy).
  weddingDateISO: '2027-06-12T09:00:00+07:00',
  eyebrow: 'The Wedding of',
  hashtag: '#RakaNadiaForever',

  groom: {
    nickname: 'Raka',
    fullName: 'Raka Pratama Wijaya',
    childOrder: 2,
    fatherName: 'Bapak Hendra Wijaya',
    motherName: 'Ibu Sri Lestari',
    instagram: '@rakapratama',
    instagramUrl: 'https://instagram.com/rakapratama',
  },
  bride: {
    nickname: 'Nadia',
    fullName: 'Nadia Ayu Safitri',
    childOrder: 1,
    fatherName: 'Bapak Agus Setiawan',
    motherName: 'Ibu Rina Marlina',
    instagram: '@nadiaayu',
    instagramUrl: 'https://instagram.com/nadiaayu',
  },

  coupleTitle: 'We Are Getting Married!',
  coupleIntro:
    'Maha Suci Allah yang telah menciptakan makhluk-Nya berpasang-pasangan. Ya Allah, semoga ridho-Mu tercurah mengiringi pernikahan kami:',

  saveTheDateTitle: 'SAVE THE DATE',
  saveTheDateIntro:
    'Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:',

  akad: {
    label: 'Akad Nikah',
    startISO: '2027-06-12T09:00:00+07:00',
    endISO: '2027-06-12T11:00:00+07:00',
    venue: {
      name: 'Masjid Al-Falah',
      address: 'Jl. Melati No. 10, Kel. Sukamaju, Kec. Cilandak, Jakarta Selatan',
      mapsUrl: 'https://maps.app.goo.gl/0000000000000000',
    },
  },

  receptions: [
    {
      label: 'Resepsi',
      sessionLabel: 'Sesi 1',
      startISO: '2027-06-12T13:00:00+07:00',
      endISO: '2027-06-12T17:00:00+07:00',
      venue: {
        name: 'Gedung Serbaguna Harmoni',
        address: 'Jl. Kenanga No. 5, Kel. Mekarsari, Kec. Cilandak, Jakarta Selatan',
        mapsUrl: 'https://maps.app.goo.gl/0000000000000000',
      },
    },
    {
      label: 'Resepsi',
      sessionLabel: 'Sesi 2',
      startISO: '2027-06-12T18:30:00+07:00',
      endISO: '2027-06-12T21:00:00+07:00',
      venue: {
        name: 'Gedung Serbaguna Harmoni',
        address: 'Jl. Kenanga No. 5, Kel. Mekarsari, Kec. Cilandak, Jakarta Selatan',
        mapsUrl: 'https://maps.app.goo.gl/0000000000000000',
      },
    },
  ],

  tagUsTitle: 'TAG US',
  tagUsIntro:
    'Abadikan momen bahagia kalian bersama kami dengan menandai akun media sosial mempelai serta tagar acara:',

  giftTitle: 'WEDDING GIFT',
  giftIntro:
    'Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:',
  gifts: [
    {
      type: 'bank',
      provider: 'Bank Nusantara',
      accountNumber: '0000 0000 0000',
      accountName: 'Raka Pratama Wijaya',
    },
    {
      type: 'ewallet',
      provider: 'Dompet Digital',
      accountNumber: '0000 0000 0000',
      accountName: 'Nadia Ayu Safitri',
    },
  ],
  giftShipping: {
    title: 'Alamat Pengiriman Kado',
    recipient: 'Nadia Ayu Safitri',
    phone: '0800 0000 0000',
    address: 'Jl. Kenanga No. 5, Kel. Mekarsari, Kec. Cilandak, Jakarta Selatan 12430',
    note: 'Mohon konfirmasi sebelum pengiriman agar dapat diterima dengan baik.',
  },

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
  parkingInfo:
    'Area parkir motor dan mobil tersedia di halaman Masjid Al-Falah serta area parkir Gedung Serbaguna Harmoni. Mohon mengikuti arahan petugas parkir di lokasi.',

  rsvpTitle: 'RSVP & Wishes',
  rsvpSubtitle: 'Ucapan Selamat, Doa, & Konfirmasi Kehadiran',

  closing:
    'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kedua mempelai.',

  footerCredit: 'Undangan Pernikahan Digital',

  // Empty src -> music toggle is hidden (see docs/02-decisions.md).
  music: { src: '', title: '' },

  sections: [
    { id: 'hero', enabled: true },
    { id: 'verse', enabled: true },
    { id: 'couple', enabled: true },
    { id: 'save-the-date', enabled: true },
    { id: 'akad', enabled: true },
    { id: 'receptions', enabled: true },
    { id: 'tag-us', enabled: true },
    { id: 'gift', enabled: true },
    { id: 'doa', enabled: true },
    { id: 'parking', enabled: true },
    { id: 'rsvp', enabled: true },
    { id: 'closing', enabled: true },
    { id: 'footer', enabled: true },
  ],
}

export function isSectionEnabled(id: SectionId): boolean {
  return invitation.sections.find((section) => section.id === id)?.enabled ?? false
}
