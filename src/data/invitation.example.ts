/**
 * Fictional dummy template for demos, tests, and new projects.
 * Do NOT copy values from the reference site or use these placeholders in production.
 */
import { buildGoogleMapsUrl, scheduleTargetISO, type Invitation, type Schedule } from './invitation.ts'

const exampleAkad: Schedule = {
  label: 'Akad Nikah',
  dateISO: '2027-06-12',
  startTime: '09:00',
  endTime: '11:00',
  venue: {
    name: 'Masjid Al-Falah',
    address: 'Jl. Melati No. 10, Kel. Sukamaju, Kec. Cilandak, Jakarta Selatan',
    mapsUrl: buildGoogleMapsUrl(
      'Masjid Al-Falah',
      'Jl. Melati No. 10, Kel. Sukamaju, Kec. Cilandak, Jakarta Selatan',
    ),
  },
}

export const exampleInvitation: Invitation = {
  siteUrl: 'https://undangan.example.com',
  weddingDateISO: scheduleTargetISO(exampleAkad),
  defaultEvent: 'akad',
  hashtag: '#RakaNadiaForever',

  groom: {
    nickname: 'Raka',
    fullName: 'Raka Pratama Wijaya',
    childOrderText: 'Putra ke-2',
    father: { name: 'Bapak Hendra Wijaya' },
    mother: { name: 'Ibu Sri Lestari' },
    instagram: '@rakapratama',
    instagramUrl: 'https://instagram.com/rakapratama',
  },
  bride: {
    nickname: 'Nadia',
    fullName: 'Nadia Ayu Safitri',
    childOrderText: 'Putri ke-1',
    father: { name: 'Bapak Agus Setiawan' },
    mother: { name: 'Ibu Rina Marlina' },
    instagram: '@nadiaayu',
    instagramUrl: 'https://instagram.com/nadiaayu',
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

  akad: exampleAkad,

  receptions: [
    {
      label: 'Resepsi',
      sessionLabel: 'Sesi 1',
      dateISO: '2027-06-12',
      startTime: '13:00',
      endTime: '17:00',
      venue: {
        name: 'Gedung Serbaguna Harmoni',
        address: 'Jl. Kenanga No. 5, Kel. Mekarsari, Kec. Cilandak, Jakarta Selatan',
        mapsUrl: buildGoogleMapsUrl(
          'Gedung Serbaguna Harmoni',
          'Jl. Kenanga No. 5, Kel. Mekarsari, Kec. Cilandak, Jakarta Selatan',
        ),
      },
    },
    {
      label: 'Resepsi',
      sessionLabel: 'Sesi 2',
      dateISO: '2027-06-12',
      startTime: '18:30',
      endTime: '21:00',
      venue: {
        name: 'Gedung Serbaguna Harmoni',
        address: 'Jl. Kenanga No. 5, Kel. Mekarsari, Kec. Cilandak, Jakarta Selatan',
        mapsUrl: buildGoogleMapsUrl(
          'Gedung Serbaguna Harmoni',
          'Jl. Kenanga No. 5, Kel. Mekarsari, Kec. Cilandak, Jakarta Selatan',
        ),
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
    enabled: true,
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
  music: { enabled: true, src: '', title: '', artist: '' },

  copy: {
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
  },

  whatsappTemplates: {
    akad: {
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
          note: 'Tautan undangan pada barisnya sendiri (bukan bagian dari teks klien).',
        },
      ],
    },
    both: {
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
    },
    resepsi: {
      temporary: true,
      lines: [
        'Assalamu’alaikum Warahmatullahi Wabarakatuh.',
        '',
        'Kepada Yth. *{{nama}}*,',
        '',
        'Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara resepsi pernikahan kami, *{{mempelai}}*:',
        '',
        '{{acara}}',
        '',
        'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Informasi lengkap dan konfirmasi kehadiran dapat diakses melalui tautan berikut:',
        '',
        '{{link}}',
        '',
        'Wassalamu’alaikum Warahmatullahi Wabarakatuh.',
      ],
    },
  },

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
