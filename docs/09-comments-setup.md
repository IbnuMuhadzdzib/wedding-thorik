# 09 — Setup & Operasional `/api/comments` (Google Sheets)

> **Catatan keamanan:** Dokumen ini tidak pernah mencantumkan nilai rahasia (kunci JSON, base64, email service account, maupun ID sheet produksi).

## 1. Environment Variables

### Serverless (`api/comments.ts`)
| Variabel | Wajib | Default | Keterangan |
|---|---|---|---|
| `GOOGLE_SA_KEY_B64` | Ya | — | JSON kunci service account Google yang di-encode Base64 satu baris. |
| `GOOGLE_SHEET_ID` | Ya | — | ID spreadsheet Google Sheets target. |
| `GOOGLE_SHEET_TAB` | Tidak | `comments` | Nama tab sheet. Di lokal dev otomatis default ke `comments_test` bila tidak diset. |
| `SITE_ORIGINS` | Tidak | — | Daftar origin yang diizinkan untuk `POST` lintas-domain, dipisah koma (mis. `https://contoh.vercel.app,https://undangan.contoh.id`). Jika kosong, hanya host yang sama (`req.headers.host`) yang diizinkan. |

### Klien (`VITE_*`)
| Variabel | Default | Keterangan |
|---|---|---|
| `VITE_COMMENTS_ADAPTER` | `mock` saat `DEV`, `api` saat produksi | Nilai: `api` atau `mock`. Untuk menguji API asli di dev lokal, jalankan dengan `VITE_COMMENTS_ADAPTER=api`. |

---

## 2. Struktur Google Sheet

Spreadsheet memiliki dua tab:
- `comments` — tab produksi
- `comments_test` — tab pengujian lokal/staging

Kedua tab menggunakan baris judul (baris 1, kolom `A:F`) persis sebagai berikut:

| Kolom | Header | Format / Nilai |
|---|---|---|
| `A` | `id` | UUID v4 (`crypto.randomUUID()`) |
| `B` | `created_at` | Timestamp ISO 8601 UTC |
| `C` | `name` | Nama tamu (1–80 code point, sudah disanitasi) |
| `D` | `attendance` | `present` \| `notsure` \| `notpresent` |
| `E` | `message` | Ucapan (0–500 code point, disimpan dengan `valueInputOption=RAW`) |
| `F` | `status` | `visible` atau `hidden` |

Service account harus diberikan akses **Editor** pada spreadsheet tersebut.

---

## 3. Moderasi (Menyembunyikan Ucapan)

1. Buka spreadsheet Google Sheets, pilih tab `comments`.
2. Cari baris ucapan yang ingin disembunyikan.
3. Ubah nilai kolom `F` (`status`) dari `visible` menjadi `hidden` (jangan menghapus baris agar riwayat tetap terjaga).
4. Perubahan akan tampil di halaman dalam ±15–60 detik setelah cache edge/instance kedaluwarsa.

---

## 4. Memutar (Rotate) Kunci Service Account

1. Buka Google Cloud Console → **IAM & Admin** → **Service Accounts** → pilih service account terkait → tab **Keys**.
2. Klik **Add Key** → **Create new key** → **JSON** (simpan di luar repo, mis. folder secrets lokal).
3. Encode file JSON baru menjadi Base64 satu baris tanpa newline.
4. Perbarui `GOOGLE_SA_KEY_B64` di Vercel Dashboard (**Project Settings → Environment Variables**) dan di `.env.local` lokal.
5. Redeploy aplikasi di Vercel agar fungsi serverless memakai kunci baru.
6. Setelah dipastikan berjalan normal, hapus (revoke) kunci lama di Google Cloud Console.

---

## 5. Kuota Google Sheets & Mitigasi

Google Sheets API memiliki batas default sekitar 300 permintaan baca/tulis per menit per proyek (dan ~60 per menit per pengguna/service account). Mitigasi yang diterapkan:
- **Cache HTTP (`GET`):** `Cache-Control: public, s-maxage=15, stale-while-revalidate=60` sehingga Vercel Edge CDN menyerap lonjakan pembacaan.
- **Cache memori per instance:** hasil baca sheet disimpan 15 detik di memori fungsi; langsung di-invalidate saat `POST` berhasil di instance yang sama.
- **Token & klien JWT di-cache di scope modul:** tidak membuat ulang token pada setiap request.
- **Retry terbatas:** maksimal 1× retry dengan backoff singkat pada respons `429`/`5xx` dari Google, lalu balas `503` bila tetap gagal.
- **Anti-spam `POST`:** rate limit per hash IP (5 kiriman / 10 menit), minimum waktu isi form (2 detik), honeypot `hp`, validasi panjang payload (4 KB), dan deteksi duplikat (50 baris terakhir / `clientId`).

---

## 6. Cara Uji Lokal

1. Pastikan `.env.local` berisi `GOOGLE_SA_KEY_B64` dan `GOOGLE_SHEET_ID` (tidak ter-track git).
2. Jalankan dev server dengan adapter API dan tab uji:
   - PowerShell:
     ```powershell
     $env:GOOGLE_SHEET_TAB="comments_test"; $env:VITE_COMMENTS_ADAPTER="api"; npm run dev
     ```
3. Buka `/`, isi form ucapan, kirim, dan pastikan muncul di tab `comments_test` serta tetap ada setelah reload.
4. Jalankan pemeriksaan keamanan & build sebelum deploy:
   ```powershell
   npm run check:secrets
   npm run check:data
   npm run check:assets
   npm run build
   ```

---

## 7. Langkah Manual di Vercel Dashboard (Saat Fase 11 / Deploy)

1. Buka **Project Settings → Environment Variables** di Vercel.
2. Tambahkan variabel berikut untuk **Production** (dan **Preview** bila diperlukan, dengan `GOOGLE_SHEET_TAB=comments_test` untuk Preview):
   - `GOOGLE_SA_KEY_B64` → **centang / tandai sebagai Sensitive**
   - `GOOGLE_SHEET_ID` → isi ID spreadsheet
   - `GOOGLE_SHEET_TAB` → `comments` (untuk Production), `comments_test` (untuk Preview)
   - `SITE_ORIGINS` → daftar origin produksi/preview yang diizinkan (pisahkan dengan koma)
   - `VITE_COMMENTS_ADAPTER` → `api` (opsional, karena produksi sudah default ke `api`)
3. Buka **Project Settings → Functions** dan atur **Function Region** ke wilayah terdekat dengan pengguna di Indonesia, misalnya **Singapore (`sin1`)**.
4. Catatan `vercel.json`: `maxDuration` diset ke `10` detik untuk `api/*.ts`, dan rewrite SPA mengecualikan `/api/*` (`"/((?!api/).*)"`).
