# 04 — Status Data Klien

> Sumber data aktif: [`src/data/invitation.ts`](../src/data/invitation.ts).  
> Template data fiktif untuk demo/uji: [`src/data/invitation.example.ts`](../src/data/invitation.example.ts).  
> **Aturan privasi:** Dokumen ini hanya mencatat nama field dan statusnya — **jangan menyalin nilai data asli klien** (nama, alamat, nomor rekening, dsb.) ke sini.

Status yang digunakan:
- **sudah diterima** — data asli klien sudah masuk di `src/data/invitation.ts`
- **belum dari klien** — belum ada data; komponen/section terkait dinonaktifkan atau disembunyikan
- **perlu dikonfirmasi** — sudah terisi sementara/default, menunggu persetujuan klien

## Status per Field (`src/data/invitation.ts`)

| Field | Keterangan | Status |
|---|---|---|
| `weddingDateISO` | ISO tanggal target utama (turunan dari jadwal akad) | sudah diterima |
| `defaultEvent` | Jenis undangan default saat `?e=` kosong/tidak valid (halaman & `/generator`) | sudah diterima |
| `copy.*` | Teks undangan verbatim dari klien (bismillah, salam pembuka/penutup, label undangan, paragraf undangan akad, ayat & rujukan, penutup, "Hormat kami", penandatangan). Dipakai section halaman + template pesan | sudah diterima (sebagian; lihat daftar konfirmasi) |
| `hashtag` | Tagar acara pasangan | belum dari klien |
| `groom.fullName` | Nama lengkap mempelai pria | sudah diterima |
| `groom.nickname` | Nama panggilan mempelai pria (dikonfirmasi klien; sebelumnya sempat memakai kata pertama nama lengkap) | sudah dikonfirmasi klien |
| `groom.childOrderText` | Keterangan urutan anak mempelai pria | sudah diterima |
| `groom.father.name` / `deceased` | Nama ayah mempelai pria + penanda almarhum | sudah diterima |
| `groom.mother.name` | Nama ibu mempelai pria | sudah diterima |
| `groom.instagram` / `instagramUrl` | Akun media sosial mempelai pria | belum dari klien |
| `bride.fullName` | Nama lengkap mempelai wanita | sudah diterima |
| `bride.nickname` | Nama panggilan mempelai wanita (kata pertama nama lengkap) | perlu dikonfirmasi |
| `bride.childOrderText` | Keterangan urutan anak mempelai wanita (termasuk ejaan) | perlu dikonfirmasi |
| `bride.father.name` | Nama ayah mempelai wanita | sudah diterima |
| `bride.mother.name` | Nama ibu mempelai wanita | sudah diterima |
| `bride.instagram` / `instagramUrl` | Akun media sosial mempelai wanita | belum dari klien |
| `coupleTitle` / `coupleIntro` | Judul & kalimat pengantar profil | perlu dikonfirmasi |
| `saveTheDateTitle` / `saveTheDateIntro` | Judul & pengantar hitung mundur | perlu dikonfirmasi |
| `countdownTargetAkadLabel` / `countdownTargetReceptionLabel` / `countdownCompleted*` | Label tujuan countdown bertahap | perlu dikonfirmasi |
| `akad.dateISO` | Tanggal akad nikah | sudah diterima |
| `akad.startTime` | Jam mulai akad nikah (WIB) | sudah diterima |
| `akad.endTime` | Jam selesai akad nikah | belum dari klien |
| `akad.venue.name` / `address` | Nama tempat & alamat akad nikah | sudah diterima |
| `akad.venue.mapsUrl` | Tautan pencarian Google Maps (dibentuk dari nama tempat + alamat) | sudah diterima |
| `receptions[0].dateISO` | Tanggal resepsi (1 sesi aktif) | sudah diterima |
| `receptions[0].startTime` / `endTime` | Jam mulai & selesai resepsi | belum dari klien |
| `receptions[0].venue.name` | Nama gedung/tempat khusus resepsi (jika ada) | belum dari klien |
| `receptions[0].venue.address` | Alamat resepsi (termasuk singkatan jalan & format RT/RW) | perlu dikonfirmasi |
| `receptions[0].venue.mapsUrl` | Tautan pencarian Google Maps (dibentuk dari alamat) | sudah diterima |
| `tagUsTitle` / `tagUsIntro` | Teks ajakan tag media sosial (section nonaktif) | belum dari klien |
| `gifts[0]` | Rekening bank utama (bank, nomor rekening, atas nama) | sudah diterima |
| `gifts[]` (e-wallet) | Rekening dompet digital | belum dari klien |
| `giftShipping` | Alamat & kontak penerima pengiriman kado fisik | belum dari klien |
| `verse.*` | Ayat & terjemahan pengantar undangan (teks dari klien). Terjemahan berhenti sebelum klausa terakhir ayat — lihat daftar konfirmasi | perlu dikonfirmasi |
| `doa.*` | Doa untuk pengantin | perlu dikonfirmasi |
| `parkingTitle` / `parkingInfo` | Informasi area parkir (section nonaktif) | belum dari klien |
| `rsvpTitle` / `rsvpSubtitle` | Judul & subjudul section RSVP & ucapan | perlu dikonfirmasi |
| `closing` | Kalimat penutup undangan | perlu dikonfirmasi |
| `footerCredit` | Teks kredit footer | perlu dikonfirmasi |
| `music.enabled` / `music.title` / `music.artist` | Pengaturan musik latar, judul, dan artis (file di `src/assets/bgm/`) | belum dari klien |
| `siteUrl` | Domain publik undangan untuk `/generator` dan `og:url` | belum dari klien |
| `whatsappTemplates.akad` | Template pesan WhatsApp akad (teks klien + 2 tambahan agen) | sudah diterima |
| `whatsappTemplates.resepsi` / `.both` | Template pesan WhatsApp resepsi & keduanya | belum dari klien (template sementara) |

## Status Section (`sections[]`)

| Section ID | Status aktif | Catatan |
|---|---|---|
| `hero` | aktif (`true`) | Hashtag disembunyikan otomatis saat kosong |
| `verse` | aktif (`true`) | Bismillah + ayat Arab & terjemahan dari teks klien (font Arab self-host) |
| `couple` | aktif (`true`) | Tombol IG disembunyikan otomatis saat kosong |
| `save-the-date` | aktif (`true`) | Countdown bertahap: akad → resepsi → ucapan terima kasih; paragraf undangan akad hanya untuk `?e=akad` |
| `akad` | aktif (`true`) | Menampilkan hari, tanggal, dan "Pukul 10.00 WIB" (lewat Intl) |
| `receptions` | aktif (`true`) | 1 sesi aktif; jam disembunyikan sementara |
| `tag-us` | nonaktif (`false`) | Menunggu hashtag & akun IG dari klien |
| `gift` | aktif (`true`) | Hanya rekening bank; tanpa e-wallet & tanpa tombol kirim kado |
| `doa` | aktif (`true`) | Doa menunggu konfirmasi klien |
| `parking` | nonaktif (`false`) | Menunggu informasi parkir dari klien |
| `rsvp` | aktif (`true`) | Adapter in-memory (menunggu Fase 9 `/api/comments`) |
| `closing` | aktif (`true`) | — |
| `footer` | aktif (`true`) | Baris musik tersembunyi saat judul musik kosong |

## Daftar Konfirmasi untuk Klien

Hal-hal yang perlu ditanyakan/dikonfirmasi ke klien sebelum finalisasi:
1. Jam **selesai akad nikah** (WIB) — jam mulai sudah diterima.
2. Jam mulai & selesai **resepsi** (WIB) serta apakah ada lebih dari satu sesi.
3. Ejaan **"puteri/putri"** pada keterangan urutan anak mempelai wanita.
4. Ejaan **alamat resepsi** (penulisan singkatan jalan dan format penomoran RT/RW, serta apakah ingin mencantumkan nama tempat/kediaman secara eksplisit).
5. **Nama panggilan mempelai wanita** untuk cover, monogram, dan hero (nama panggilan mempelai pria sudah dikonfirmasi: diambil dari nama lengkap, bukan kata pertama).
6. Apakah pilihan **ayat** (QS. Ar-Rum: 21) dan **doa pengantin** sudah sesuai keinginan klien.
7. **Hashtag** acara dan **akun Instagram** kedua mempelai (jika ingin ditampilkan).
8. **Informasi parkir** di lokasi acara (jika ingin ditampilkan).
9. Kepastian apakah undangan ditujukan kepada **semua tamu untuk kedua acara sekaligus** (akad & resepsi) atau perlu pemisahan tamu/undangan.
10. Pilihan **lagu/musik latar** (serta info e-wallet / alamat kirim kado fisik bila ingin ditambahkan).
11. **Dua tambahan pada pesan akad** yang ditambahkan agen (bukan bagian teks klien): (a) baris sapaan tamu "Kepada Yth. *{{nama}}*," setelah salam pembuka, dan (b) tautan undangan pada barisnya sendiri tepat sebelum kalimat terima kasih — perlu persetujuan.
12. **Terjemahan ayat** berhenti sebelum klausa terakhir yang ada pada teks Arab klien — apakah ingin dilengkapi?
13. **Teks undangan untuk resepsi dan "keduanya"** belum ada; keduanya masih memakai template pesan sementara (ditandai lencana "template sementara" di `/generator`).
14. **Alamat pada pesan akad lebih ringkas** daripada alamat pada kartu akad — mana yang dipakai?
15. Teks undangan klien memakai **"Putra dari/Putri dari"** tanpa urutan anak, sedangkan data memuat urutan anak — apakah urutan anak ditampilkan?
16. **Penempatan label** "Undangan Akad Nikah" / "Undangan Pernikahan" (dipakai sebagai teks pembuka cover, hero, dan caption desktop) — konfirmasi apakah sudah sesuai.

## Aset Tab Browser & Pratinjau Tautan (OG)

- `public/favicon.svg`: **perlu favicon bertema pernikahan** sebelum rilis (jangan menggunakan ikon daun pembuat untuk tab undangan).
- `public/og-placeholder.svg` (`og:image`): **gambar OG ukuran 1200×630 (format PNG/JPG/WebP) perlu dibuat** sebelum rilis agar pratinjau WhatsApp/Twitter tampil optimal (saat ini masih menunjuk placeholder SVG).

## Validasi Otomatis Sebelum Deploy

Jalankan `npm run check:data` (bersama `npm run check:assets`) untuk memastikan tidak ada sisa data contoh/referensi di `src/data/invitation.ts` maupun hasil build, sekaligus meninjau daftar field opsional yang masih kosong.
