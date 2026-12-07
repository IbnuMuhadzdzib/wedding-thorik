# 03 — Rencana Implementasi

> Satu fase = satu sesi. Setiap fase ditutup dengan: jalankan dev server → screenshot Playwright (390x844) → cek smoothness → bandingkan dengan `/reference` → laporkan selisih.
> Wajib: tidak install/scaffold apa pun di fase ini (dokumen saja).

## Cara verifikasi smoothness (dipakai di semua fase)

Dipasang lewat `page.addInitScript` sebelum navigasi, lalu dibaca setelah aksi:

```js
// smoothness probe (konsep)
window.__perf = { raf: [], long: [], cls: 0, marks: {} };
let last = performance.now();
(function loop(t){ window.__perf.raf.push(t - last); last = t; requestAnimationFrame(loop); })(performance.now());
new PerformanceObserver(l => l.getEntries().forEach(e => window.__perf.long.push(e.duration))).observe({ entryTypes: ['longtask'] });
new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) window.__perf.cls += e.value; })).observe({ entryTypes: ['layout-shift'] });
window.__mark = (k) => window.__perf.marks[k] = performance.now();
```

**Ambang terukur (per fase yang beranimasi):**

| Metrik | Ambang lulus |
|---|---|
| Frame delta rAF | p95 ≤ 20 ms, **tidak ada** delta > 33 ms lebih dari 2× berturut |
| Long task | tidak ada task > 100 ms |
| CLS (layout-shift) | total < 0.05 |
| Scroll jump saat lepas scroll-lock | `|scrollY_after − scrollY_before| = 0` |
| Layar kosong | tidak ada frame dengan variansi piksel ~0 selama transisi |
| Reduced motion | lewat `browser_emulate_media({ reducedMotion: 'reduce' })`: konten terlihat, animasi diganti crossfade ≤ 300 ms |

---

## Fase 0 — Scaffold + Token + Data

**Tujuan:** kerangka Vue + design token + satu sumber data. Belum ada animasi.

**File dibuat/diubah**
- `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.ts`, `src/App.vue`, `src/router/index.ts`
- `src/styles/tokens.css` (warna/font dari `/docs/01-reference-analysis.md` §10)
- `src/data/invitation.ts` (typed)
- `vercel.json` (rewrite SPA)

**Kriteria selesai (terukur)**
- `npm run dev` menyajikan `/` dengan background `#641f2b` + font dasar ter-set; `tsc --noEmit` bersih
- `src/data/invitation.ts` lolos type-check; tidak ada string tanggal hardcode (semua dari ISO)
- Semua nilai warna/font di `tokens.css` bisa dilacak ke §10

**Risiko:** konflik token (skill vs hasil ukur) → patuhi §10.
**Butuh dari user:** izin `npm create vite` + install GSAP (dan hanya itu).

---

## Fase 1 — Font + Aset Placeholder

**Tujuan:** tipografi siap dan slot gambar punya rasio final, nol layout shift.

**File:**
- `src/assets/fonts/*.woff2` (self-host, subset Latin)
- `src/styles/fonts.css` (`@font-face` + fallback metrik)
- `src/styles/tokens.css` (variabel font memakai stack + fallback)
- `src/components/ImgFrame.vue` (placeholder ber-`aspect-ratio`)
- `src/utils/fonts.ts` (`waitForFonts(3000)`)
- `index.html` (preload maksimal 2 woff2), `src/main.ts` (import fonts.css)
- `src/views/HomeView.vue` (demo tipografi + ImgFrame)
- `.gitignore` (`reference/verify`)

**Kriteria selesai**
- Font `woff2` self-host subset Latin, `font-display: swap`, **maksimal 2** `<link rel="preload">`
- Fallback metrik (`size-adjust` / `ascent-override` / `descent-override` / `line-gap-override`) dihasilkan lewat tool (Capsize), bukan ditebak
- `waitForFonts()` menunggu `document.fonts.ready` dengan batas ±3 s
- `ImgFrame` merender placeholder berlabel dengan `aspect-ratio` final; tanpa reflow
- CLS < 0.05 saat load (probe)

**Risiko:** fallback beda metrik → CLS. Mitigasi: override metrik + preload 2 font terpenting.
**Butuh dari user:** daftar font final (sudah disetujui) + setuju placeholder sementara.

---

## Fase 2 — Loader + Cover

**Tujuan:** loader singkat yang menunggu decode, lalu cover statis yang rapi.

**Catatan komposisi (tanpa ilustrasi orang):** dua opsi komposisi dibuat sebagai placeholder agar bisa dipilih:
- **Opsi A — Monogram di arch:** inisial mempelai (mis. "R & N") di dalam bentuk arch, aksen botani tipis.
- **Opsi B — Rangkaian botani di arch:** arch berisi rangkaian botani tanpa gambar orang.

Semua teks tetap tampil: nama panggilan & nama lengkap, "putra/putri ke-X dari Bapak ... & Ibu ...".

**File:** `src/components/Loader.vue`, `src/components/Cover.vue`, `src/components/CoverArch.vue` (opsi komposisi), `src/composables/useAssetReady.ts`.

**Kriteria selesai**
- Loader tampil **minimal 0,6 s**, **maksimal menunggu 6 s**; hanya menunggu aset kritis (cover + layer sequence buka), sisanya lazy-load
- Loader hilang **hanya setelah** aset kritis `decode()` selesai (bukti: log urutan)
- Transisi loader→cover crossfade (opacity), **tidak** ada `display` pop
- Tidak ada frame kosong; frame delta p95 ≤ 20 ms
- Nama tamu dari `?to=` tampil via `{{ }}`, fallback "Bapak/Ibu/Saudara/i"; `URLSearchParams` dipakai
- Dua opsi komposisi bisa dipilih (toggle)

**Risiko:** decode lambat menahan tampil → batas 6 s lalu lanjut.
**Butuh dari user:** pilih opsi komposisi cover (A atau B).

---

## Fase 3 — Kupu-kupu (Aset Gerak)

**Tujuan:** gerak kupu-kupu mandiri sebelum dipakai di sequence.

**File:** `src/components/Butterfly.vue`, `src/composables/useButterflies.ts`, `src/assets/butterfly.svg` (sementara).

**Kriteria selesai**
- 4 instance mobile / 8 desktop (via breakpoint), jalur GSAP, kepakan CSS
- Kepakan = CSS `transform` (rotateY/scale) `infinite` linear; jalur = GSAP `yoyo`
- Frame delta p95 ≤ 20 ms saat semua kupu-kupu aktif bersamaan (uji beban)
- Aset kupu-kupu final mengikuti **Kebijakan aset** (cari gratis dulu); SVG sementara hanya placeholder

**Risiko:** terlalu banyak instance → drop. Mitigasi: batas jumlah + `will-change` sementara.
**Butuh dari user:** — (aset menyusul di fase Sourcing).

---

## Fase 4 — Sequence Buka (GSAP Master Timeline) ⭐

**Tujuan:** satu timeline yang menjalankan pohon/daun membuka → joglo muncul → kupu-kupu masuk → crossfade konten, ±4–5 s, bisa di-skip.

**File:** `src/components/OpenSequence.vue`, `src/animations/openTimeline.ts`, `src/composables/useScrollLock.ts`.

**Kriteria selesai (terukur)**
- **Satu** `gsap.timeline()` dengan fase **overlap** (bukan sekuensial kaku), pakai stagger antar elemen
- Aset mulai setelah cover-decode; easing masuk `power2/3/expo.out`, perpindahan besar `.inOut`
- Elemen masuk/keluar hanya via `opacity` + `transform`
- Scroll-lock dilepas **tanpa scroll jump** (`ΔscrollY = 0`) dan crossfade mulus
- p95 ≤ 20 ms, tidak ada long task > 100 ms
- `prefers-reduced-motion` → crossfade ≤ 300 ms, konten langsung terlihat
- Screenshot di beberapa timestamp (0/1/2/3/4/5 s) cocok dengan stage yang direncanakan

**Risiko:** timeline terlalu berat → pecah ke beberapa layer; jangan animasikan `filter`/`box-shadow`.
**Butuh dari user:** durasi final (4 atau 5 s) + oke-skip tombol "Lewati".

---

## Fase 5 — Sourcing Aset (menggantikan placeholder)

**Tujuan:** mengganti semua placeholder dengan aset asli sesuai `/docs/06-asset-spec.md`.

**File:** pembaruan `src/assets/*` dan komponen yang memakainya, `/docs/05-assets-license.md`.

**Kriteria selesai**
- Setiap aset mengikuti **Kebijakan aset**: gratis berlisensi jelas (prioritas CC0/domain publik), dicatat di `/docs/05-assets-license.md`
- Aset buatan sendiri hanya jika tidak ada yang cocok; alasannya dicatat
- Aset yang tidak bisa diunduh lewat tool → dilaporkan sebagai daftar URL + folder tujuan
- Gambar berformat WebP/AVIF (SVG untuk vektor); semua punya dimensi & `aspect-ratio` final
- **Uji ulang loader & sequence dengan CPU throttling 4× + network throttling setara Slow 4G** (aset asli jauh lebih berat dari placeholder): tidak ada long task > 100 ms; laporkan p95 frame apa adanya

**Risiko:** lisensi tidak jelas / aset butuh pembersihan → laporkan opsi dulu (jangan install tool tanpa izin).
**Butuh dari user:** aset joglo (dari user) + persetujuan bila memakai lisensi ber-atribusi.

**Status (sudah dikerjakan):** aset scene (joglo, pohon, pisang, bunga) dipasang dari `assets-source/` lewat pipeline `npm run assets:process` (sharp, devDependency). Empat aset masih ber-watermark → `licenseCleared: false`, diblokir `npm run check:assets`. Aset cover/section (A2, A5, A7, A8, A11) menyusul di fasenya masing-masing. Rincian: `/docs/05-assets-license.md`.

---

## Fase 6 — Musik

**Tujuan:** audio mulai saat klik BUKA UNDANGAN + toggle.

**File:** `src/components/MusicToggle.vue`, `src/composables/useAudio.ts`, `src/assets/audio/*`.

**Kriteria selesai**
- `play()` hanya pada gesture klik (tidak ada error autoplay di console)
- Toggle play/pause akurat; ikon berubah; volume default wajar
- Tidak ada jank saat mulai (tidak memicu long task)

**Risiko:** file besar → preload setelah buka, bukan di awal.
**Butuh dari user:** file audio (milik sendiri / bebas royalti).

---

## Fase 7 — Section Isi + Reveal

**Tujuan:** semua section isi (hero→closing) + reveal one-shot.

**File:** `src/sections/*.vue`, `src/composables/useReveal.ts`, `src/components/Countdown.vue` (+ `.ics`).

**Kriteria selesai**
- Reveal one-shot via `IntersectionObserver`, ±1,2 s ease-out, stagger, **tidak** berulang
- Semua teks data dibaca dari `src/data/invitation.ts` (nol hardcode)
- Tanggal/jam & countdown dari ISO yang sama (`Intl.DateTimeFormat('id-ID')`)
- CLS < 0.05; p95 ≤ 20 ms saat scroll cepat (uji scroll otomatis)

**Risiko:** banyak elemen reveal → pastikan `will-change` hanya selama animasi.
**Butuh dari user:** konfirmasi isi/urutan section (mengikuti §5 analisis).

---

## Fase 8 — /generator

**Tujuan:** buat link per tamu + pesan WhatsApp siap kirim.

**File:** `src/views/GeneratorView.vue`, `src/composables/useInviteLink.ts`.

**Kriteria selesai**
- Link dibangun dengan `URLSearchParams` (encode benar, spasi/emoji aman)
- Pesan WhatsApp membaca **nama mempelai + tanggal** dari `src/data/invitation.ts`
- Tombol copy + `wa.me` berfungsi; nama tamu tidak pernah lewat `v-html`

**Risiko:** encoding spasi (`+` vs `%20`) → pakai `URLSearchParams`.
**Butuh dari user:** format pesan WA yang diinginkan.

---

## Fase 9 — /api/comments

**Tujuan:** baca/tulis komentar ke Google Sheets via serverless.

**File:** `api/comments.ts`, `src/components/CommentsSection.vue`.

**Kriteria selesai**
- `GET` daftar + `POST` tulis; kredensial dari env Vercel (tidak di repo)
- Validasi + batas panjang (mis. 500 char), honeypot, rate limit sederhana
- Nama prefill dari `?to=`; daftar + pagination (versi sederhana)
- Handle error/empty state tanpa layout shift

**Risiko:** kuota/Sheets API lambat → timeout + pesan ramah.
**Butuh dari user:** service account + ID sheet (env), atau tunda dengan mock sampai siap.

---

## Fase 10 — Layout Desktop

**Tujuan:** 2 kolom (panel dekor fixed + rel undangan ±400 px), setelah mobile selesai.

**File:** `src/layouts/DesktopShell.vue`, penyesuaian `src/sections/*.vue`.

**Kriteria selesai**
- Panel dekor fixed, rel kanan scrollable; tidak ada overflow horizontal
- Reveal & reveal tetap jalan; CLS < 0.05 di 1280
- Screenshot 1280 cocok dengan maksud referensi (struktur, bukan aset)

**Risiko:** fixed panel + scroll di desktop → uji lintas tinggi viewport.
**Butuh dari user:** bahan panel dekor (placeholder dulu).

---

## Fase 11 — Polish, Performa, QA, Deploy

**Tujuan:** hardening + rilis.

**Kriteria selesai**
- Lighthouse mobile: Performance ≥ 90 (target), LCP wajar, CLS < 0.05
- Audit `prefers-reduced-motion` di semua animasi
- Cek honeypot/rate-limit komentar; cek rewrite `vercel.json` (refresh route tidak 404)
- **Uji ulang dengan CPU throttling 4× + network throttling setara Slow 4G** (via CDP), di samping Lighthouse mobile: tidak ada long task > 100 ms; laporkan p95 frame apa adanya
- Tidak ada placeholder tersisa; jika masih ada, ditandai jelas sebagai dummy
- Deploy Vercel sukses; cek di URL produksi

**Risiko:** aset asli belum siap → rilis dengan placeholder yang ditandai.
**Butuh dari user:** aset asli + kredensial + jawaban di `/docs/04-data-to-replace.md`.

---

## Penyimpangan urutan dari usulan awal (dan alasannya)

- **Kupu-kupu dipindah ke sebelum sequence buka:** sequence memakai kupu-kupu, jadi asetnya harus ada dulu.
- **Musik dipisah jadi fase sendiri** (bukan digabung ke sequence buka): lebih kecil, mudah diverifikasi, dan bisa diuji dengan gesture klik terisolasi.
- **Fase "Sourcing Aset" (Fase 5) disisipkan setelah sequence buka:** sequence & section dibangun dulu dengan placeholder (Fase 1–4), aset asli baru dicari/dipasang setelah struktur & gerak terbukti. Menggantikan rencana lama yang menaruh aset di Fase 1.
- Sisanya mengikuti usulan awal.
