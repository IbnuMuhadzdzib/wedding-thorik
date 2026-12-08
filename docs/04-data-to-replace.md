# 04 — Data yang Harus Diganti Sebelum Rilis

> Sumber data tunggal: [`src/data/invitation.ts`](../src/data/invitation.ts).
> Semua nilai di bawah adalah **DUMMY/FIKTIF**. Tidak ada satu pun yang berasal dari situs referensi.

**Status:** semua = `DUMMY` sampai diganti.

## Struktur aktif (`src/data/invitation.ts`)

- `Person`: `nickname`, `fullName`, `childOrder`, `fatherName`, `motherName`, `instagram`, `instagramUrl`
- `Venue`: `name`, `address`, `mapsUrl`
- `Schedule`: `label`, `sessionLabel?`, `startISO`, `endISO`, `venue`
- `Gift`: `type` (`'bank' | 'ewallet'`), `provider`, `accountNumber`, `accountName`
- `GiftShipping`: `title`, `recipient`, `phone`, `address`, `note?`
- `Verse`: `title`, `arabic`, `transliteration?`, `translation`, `source`
- `Music`: `src`, `title`
- `SectionConfig`: `id`, `enabled`
- `Invitation`: seluruh field section + `sections[]`

## Checklist field

| Field | Lokasi di `src/data/invitation.ts` | Nilai dummy saat ini | Status |
|---|---|---|---|
| Tanggal & jam utama (ISO, sumber tunggal) | `weddingDateISO` | `"2027-06-12T09:00:00+07:00"` (**≥ 2027-02-05**) | DUMMY |
| Eyebrow hero | `eyebrow` | `"The Wedding of"` | DUMMY |
| Hashtag pasangan | `hashtag` | `"#RakaNadiaForever"` | DUMMY |
| Nama panggilan mempelai pria | `groom.nickname` | `"Raka"` | DUMMY |
| Nama lengkap mempelai pria | `groom.fullName` | `"Raka Pratama Wijaya"` | DUMMY |
| Anak ke-berapa (pria) | `groom.childOrder` | `2` | DUMMY |
| Nama ayah (pria) | `groom.fatherName` | `"Bapak Hendra Wijaya"` | DUMMY |
| Nama ibu (pria) | `groom.motherName` | `"Ibu Sri Lestari"` | DUMMY |
| Instagram & URL (pria) | `groom.instagram` / `groom.instagramUrl` | `"@rakapratama"` / `"https://instagram.com/rakapratama"` | DUMMY |
| Nama panggilan mempelai wanita | `bride.nickname` | `"Nadia"` | DUMMY |
| Nama lengkap mempelai wanita | `bride.fullName` | `"Nadia Ayu Safitri"` | DUMMY |
| Anak ke-berapa (wanita) | `bride.childOrder` | `1` | DUMMY |
| Nama ayah (wanita) | `bride.fatherName` | `"Bapak Agus Setiawan"` | DUMMY |
| Nama ibu (wanita) | `bride.motherName` | `"Ibu Rina Marlina"` | DUMMY |
| Instagram & URL (wanita) | `bride.instagram` / `bride.instagramUrl` | `"@nadiaayu"` / `"https://instagram.com/nadiaayu"` | DUMMY |
| Judul & pengantar profil | `coupleTitle` / `coupleIntro` | `"We Are Getting Married!"` / `"Maha Suci Allah..."` | DUMMY |
| Judul & pengantar Save the Date | `saveTheDateTitle` / `saveTheDateIntro` | `"SAVE THE DATE"` / `"Dengan memohon rahmat..."` | DUMMY |
| Label akad | `akad.label` | `"Akad Nikah"` | DUMMY |
| Jam mulai/selesai akad (ISO) | `akad.startISO` / `akad.endISO` | `"2027-06-12T09:00:00+07:00"` – `"11:00:00+07:00"` | DUMMY |
| Lokasi & alamat akad | `akad.venue.name` / `address` | `"Masjid Al-Falah"` / `"Jl. Melati No. 10..."` | DUMMY |
| Link Google Maps akad | `akad.venue.mapsUrl` | `"https://maps.app.goo.gl/0000000000000000"` | DUMMY |
| Sesi resepsi (array) | `receptions[]` | 2 sesi (`Sesi 1`, `Sesi 2`) | DUMMY |
| Jam resepsi sesi 1 & 2 (ISO) | `receptions[i].startISO` / `endISO` | `13.00–17.00` & `18.30–21.00 WIB` | DUMMY |
| Lokasi & alamat resepsi | `receptions[i].venue.*` | `"Gedung Serbaguna Harmoni"` / `"Jl. Kenanga No. 5..."` | DUMMY |
| Judul & teks Tag Us | `tagUsTitle` / `tagUsIntro` | `"TAG US"` / `"Abadikan momen bahagia..."` | DUMMY |
| Judul & teks Wedding Gift | `giftTitle` / `giftIntro` | `"WEDDING GIFT"` / `"Tanpa mengurangi rasa hormat..."` | DUMMY |
| Rekening bank & e-wallet | `gifts[]` | `"Bank Nusantara"` & `"Dompet Digital"` (`0000 0000 0000`) | DUMMY |
| Alamat kirim kado fisik | `giftShipping.*` | `"Nadia Ayu Safitri"`, `"0800 0000 0000"`, `"Jl. Kenanga No. 5..."` | DUMMY |
| Ayat (judul, Arab, arti, sumber) | `verse.*` | `"WITH LOVE"`, QS. Ar-Rum : 21 | DUMMY |
| Doa pengantin (judul, Arab, Latin, arti, sumber) | `doa.*` | `"DOA UNTUK PENGANTIN"`, HR. Abu Dawud & Tirmidzi | DUMMY |
| Judul & info parkir | `parkingTitle` / `parkingInfo` | `"INFORMASI PARKIR"` / `"Area parkir motor dan mobil..."` | DUMMY |
| Judul & subjudul RSVP | `rsvpTitle` / `rsvpSubtitle` | `"RSVP & Wishes"` / `"Ucapan Selamat, Doa, & Konfirmasi Kehadiran"` | DUMMY |
| Teks penutup | `closing` | `"Merupakan suatu kehormatan..."` | DUMMY |
| Kredit footer | `footerCredit` | `"Undangan Pernikahan Digital"` | DUMMY |
| Musik latar | `music.src` / `music.title` | `""` / `""` (tombol disembunyikan saat kosong) | DUMMY |
| Flag aktif per section | `sections[]` | 13 section `enabled: true` | DUMMY |

## Tidak termasuk file ini (jangan dimasukkan)

| Item | Sumber | Catatan |
|---|---|---|
| **Nama tamu** | query `?to=` | `{{ }}` via `URLSearchParams`; fallback `"Bapak/Ibu/Saudara/i"` |

## Aset yang harus diganti (bukan teks)

> **Tidak ada gambar/foto orang atau pasangan** (keputusan 14). Profil mempelai hanya teks.

| Aset | Lokasi | Sumber |
|---|---|---|
| Ornamen botani & scene | `src/assets/scene/` | Lihat `/docs/05-assets-license.md` (beberapa aset masih watermark / menunggu pengganti) |
| Kupu-kupu | `src/assets/` | Placeholder buatan sendiri; belum dicari aset berlisensi |
| Joglo / latar sequence | `src/assets/scene/joglo.webp` | **dari user** (735×410, menunggu versi resolusi tinggi) |
| Audio musik | `src/assets/audio/` | milik user / bebas royalti (jangan commit audio berhak cipta) |

## Catatan

- Nomor rekening **wajib** pola jelas palsu (`0000 0000 0000`) sampai diganti.
- Semua tanggal memakai **satu** `weddingDateISO`; jangan ketik ulang tanggal per section.
- Data ucapan/RSVP sementara memakai adapter in-memory (`src/services/commentsAdapter.ts`) sampai Fase 9 (`/api/comments` Google Sheets).
