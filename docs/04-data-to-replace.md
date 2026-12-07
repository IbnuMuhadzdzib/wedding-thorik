# 04 — Data yang Harus Diganti Sebelum Rilis

> File `src/data/invitation.ts` **belum dibuat** (dibuat di Fase 0). Daftar di bawah adalah **rencana field**. Perbarui kolom "Status" dan contoh saat file sudah ada.
> Semua nilai di bawah adalah **DUMMY/FIKTIF**. Tidak ada satu pun yang berasal dari situs referensi.

**Status:** semua = `DUMMY` sampai diganti.

## Rencana struktur (interface, ringkas)

```ts
interface Person { nickname: string; fullName: string; childOrder: number; fatherName: string; motherName: string; instagram: string; }
interface Venue { name: string; address: string; mapsUrl: string; }
interface Schedule { label: string; startISO: string; endISO?: string; venue: Venue; }
interface Gift { type: 'bank' | 'ewallet'; provider: string; accountNumber: string; accountName: string; }
interface Verse { arabic: string; translation: string; source: string; }
interface Invitation { weddingDateISO: string; hashtag: string; groom: Person; bride: Person; akad: Schedule; receptions: Schedule[]; gifts: Gift[]; verse: Verse; doa: Verse; parkingInfo: string; closing: string; }
```

## Checklist field

| Field | Lokasi di `src/data/invitation.ts` | Contoh format (dummy) |
|---|---|---|
| Tanggal & jam utama (ISO, sumber tunggal) | `weddingDateISO` | `"2027-06-12T09:00:00+07:00"` (**≥ 2027-02-05**) |
| Nama panggilan mempelai pria | `groom.nickname` | `"Raka"` |
| Nama lengkap mempelai pria | `groom.fullName` | `"Raka Pratama Wijaya, S.T."` |
| Anak ke-berapa (pria) | `groom.childOrder` | `2` |
| Nama ayah (pria) | `groom.fatherName` | `"Bapak Hendra Wijaya"` |
| Nama ibu (pria) | `groom.motherName` | `"Ibu Sri Lestari"` |
| Instagram (pria) | `groom.instagram` | `"@rakapratama"` |
| Nama panggilan mempelai wanita | `bride.nickname` | `"Nadia"` |
| Nama lengkap mempelai wanita | `bride.fullName` | `"Nadia Ayu Safitri, S.Psi."` |
| Anak ke-berapa (wanita) | `bride.childOrder` | `1` |
| Nama ayah (wanita) | `bride.fatherName` | `"Bapak Agus Setiawan"` |
| Nama ibu (wanita) | `bride.motherName` | `"Ibu Rina Marlina"` |
| Instagram (wanita) | `bride.instagram` | `"@nadiaayu"` |
| Hashtag pasangan | `hashtag` | `"#RakaNadiaForever"` |
| Label akad | `akad.label` | `"Akad Nikah"` |
| Jam mulai akad (ISO) | `akad.startISO` | `"2027-06-12T09:00:00+07:00"` |
| Label/jam selesai akad (opsional) | `akad.endISO` | `"2027-06-12T11:00:00+07:00"` |
| Nama lokasi akad | `akad.venue.name` | `"Masjid Al-Falah"` |
| Alamat akad | `akad.venue.address` | `"Jl. Melati No. 10, Kel. Sukamaju, Kec. Cilandak, Jakarta Selatan"` |
| Link Google Maps akad | `akad.venue.mapsUrl` | `"https://maps.app.goo.gl/xxxxxxxx"` |
| Sesi resepsi (array) | `receptions[]` | 1–3 objek `Schedule` |
| Label sesi resepsi | `receptions[i].label` | `"Resepsi — Sesi 1"` |
| Jam resepsi (ISO) | `receptions[i].startISO` / `endISO` | `"2027-06-12T13:00:00+07:00"` / `"...17:00:00+07:00"` |
| Nama lokasi resepsi | `receptions[i].venue.name` | `"Gedung Serbaguna Harmoni"` |
| Alamat resepsi | `receptions[i].venue.address` | `"Jl. Kenanga No. 5, Kel. Mekarsari, Jakarta"` |
| Link Maps resepsi | `receptions[i].venue.mapsUrl` | `"https://maps.app.goo.gl/yyyyyyyy"` |
| Ayat (Arab) | `verse.arabic` | `"وَمِنْ آيَاتِهِ ..."` |
| Terjemahan ayat | `verse.translation` | `"Dan di antara tanda-tanda ..."` |
| Sumber ayat | `verse.source` | `"QS. Ar-Rum : 21"` |
| Doa pengantin (Arab) | `doa.arabic` | `"بَارَكَ اللَّهُ لَكَ ..."` |
| Transkripsi doa | `doa.translation` | `"Barakallahu laka wa baraka 'alaika ..."` |
| Sumber/arti doa | `doa.source` | `"HR. Abu Dawud"` atau arti singkat |
| Info parkir | `parkingInfo` | `"Area parkir tersedia di ... (kapasitas ±50 mobil)"` |
| Teks penutup | `closing` | `"Merupakan suatu kehormatan ..."` |
| Rekening bank (array) | `gifts[]` (type `'bank'`) | `{ provider: "Bank Contoh", accountNumber: "0000 0000 0000", accountName: "Raka Pratama" }` |
| E-wallet (array) | `gifts[]` (type `'ewallet'`) | `{ provider: "E-Wallet Contoh", accountNumber: "0000 0000 0000", accountName: "Nadia Ayu" }` |

## Tidak termasuk file ini (jangan dimasukkan)

| Item | Sumber | Catatan |
|---|---|---|
| **Nama tamu** | query `?to=` | `{{ }}` via `URLSearchParams`; fallback `"Bapak/Ibu/Saudara/i"` |

## Aset yang harus diganti (bukan teks)

> **Tidak ada gambar/foto orang atau pasangan** (keputusan 14). Profil mempelai hanya teks.

| Aset | Lokasi (rencana) | Sumber |
|---|---|---|
| Ornamen botani (arch cover, divider, buket) | `src/assets/` | dicari (gratis, lisensi jelas) |
| Kupu-kupu | `src/assets/` | dicari dulu; buat sendiri hanya jika terpaksa |
| Joglo / latar sequence | `src/assets/` | **dari user** (placeholder berlabel ukuran sampai ada) |
| Audio musik | `src/assets/audio/` | milik user / bebas royalti |

Detail spesifikasi tiap layer: `/docs/06-asset-spec.md`. Pencatatan lisensi: `/docs/05-assets-license.md`.

## Catatan

- Nomor rekening **wajib** pola jelas palsu (`0000 0000 0000`) sampai diganti.
- Semua tanggal memakai **satu** `weddingDateISO`; jangan ketik ulang tanggal per section.
- Setelah `src/data/invitation.ts` dibuat: perbarui tabel ini dengan path persis, dan tandai field yang sudah final.
