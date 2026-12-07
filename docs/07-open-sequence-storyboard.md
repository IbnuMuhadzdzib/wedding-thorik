# 07 — Open Sequence Storyboard (Fase 4, aset Fase 5)

> Sumber kebenaran: `src/config/openSequence.ts` (layer, state awal/akhir, waktu, ease) dan `src/animations/openTimeline.ts` (pembangun master timeline). Tabel ini adalah hasil akhir yang **benar-benar dijalankan** — bukan usulan. Total **5,0 s** dari klik sampai konten interaktif.
>
> Hanya `transform` + `opacity`. Tanpa filter/blur. `will-change` hanya selama `.is-opening`. Grading warna dibekukan di file WebP (`npm run assets:process`), bukan CSS.

## Master timeline

Satu `gsap.timeline()` (paused) dibangun dari konfigurasi; semua fase **tumpang tindih**. Semua layer scene (joglo, pohon, pisang, bunga) tetap ter-mount setelah selesai; hanya cover & tombol Lewati yang di-unmount. Kupu-kupu memakai `flyIn()` milik `ButterflyField` yang di-`add()` ke master pada 2,6 s, lalu `drift` (loop) berlanjut di bawah kendali field.

| Waktu (s) | Layer | Gerak | Easing |
|---|---|---|---|
| 0,00 – 0,80 | Cover (`[data-seq=cover]`, z 91) | opacity 1 → 0, scale 1 → 1,04 | `power2.out` |
| 0,20 – 3,20 | Joglo (`[data-seq=scene]`, z 2) | scale 1,15 → 1 (kamera menjauh) | `power1.inOut` |
| 0,40 – ±2,15 | Pohon jauh `[data-seq=far]` (z 0, 2 item: `tree-2`, `tree-3` dicermin) | opacity 0 → 1, scale 1,06 → 1, stagger 0,15 s | `power2.out` |
| 0,80 – ±2,88 | Pohon tengah `[data-seq=mid]` (z 10, 3 item: `tree-5`, `tree-6` dicermin, `tree-7`) | scale 0,6 → 1, opacity 0 → 1, origin di bawah, stagger 0,14 s | `power2.out` |
| 1,00 – ±2,90 | Pisang `[data-seq=banana]` (z 14, 2 item: `tree-8` kiri + dicermin) | scale 0,66 → 1, opacity 0 → 1, stagger 0,10 s | `power2.out` |
| 1,40 – ±3,44 | Bunga `[data-seq=flowers]` (z 16, 3 item: `flower-1/2/3`, dua dicermin) | scale 0,5 → 1, opacity 0 → 1, stagger 0,12 s | `power2.out` |
| 2,60 – ±4,36 | Kupu-kupu (z 40, 4 mobile / 8 desktop) | fly-in dari tepi layar (translate + fade), stagger 0,12 s; lalu drift loop | arrival `power3.out`, drift `sine.inOut` |
| 3,20 – 4,40 | Konten `[data-seq=content]` (z 30) | opacity 0 → 1 (memunculkan kartu/placeholder) | `power2.out` |
| 3,40 – ±4,66 | Teks hero (eyebrow, nama, tanggal, catatan) | opacity 0 → 1, y 24 → 0, stagger 0,12 s | `power3.out` |
| 4,60 | Scroll-lock dilepas + fokus pindah ke hero | pelepasan tanpa scroll jump (`ΔscrollY = 0`) | — |
| 5,00 | Selesai | `clearProps` (transform/opacity), `will-change` dilepas, cover di-unmount, master dibersihkan (non-DEV) | — |

Catatan: akhir tiap fase sedikit berbeda dari angka usulan karena durasi + stagger aktual (mis. mid 3 item × 0,14 s, bunga 3 item × 0,12 s, hero 4 baris × 0,12 s). Perbedaan ini disengaja agar fase tetap tumpang tindih dan tidak ada ekor yang datar.

## Susunan lapisan scene (z lokal di dalam `.scene`)

| Z | Layer | Posisi (mobile 390 px) | Aset |
|---|---|---|---|
| 0 | Pohon jauh kiri | `left 3%`, `bottom 34%`, `min(30vw, 160px)` | `tree-2.webp` |
| 0 | Pohon jauh kanan | `right 3%`, `bottom 32%`, `min(32vw, 170px)`, `scaleX(-1)` | `tree-3.webp` |
| 2 | Joglo | `left −24%`, `bottom −1%`, `width 148%` | `joglo.webp` |
| 10 | Pohon tengah kiri | `left 7%`, `bottom 7%`, `min(26vw, 105px)` | `tree-5.webp` |
| 10 | Pohon tengah kanan | `right 7%`, `bottom 7%`, `min(26vw, 105px)`, `scaleX(-1)` | `tree-6.webp` |
| 10 | Pohon tengah | `left 30%`, `bottom 3%`, `min(27vw, 108px)`, `rotate(3deg)` | `tree-7.webp` |
| 14 | Pisang kiri | `left −15%`, `bottom 0`, `min(46vw, 215px)`, `rotate(-3deg)` | `tree-8.webp` |
| 14 | Pisang kanan | `right −15%`, `bottom 0`, `min(46vw, 215px)`, `scaleX(-1) rotate(-2deg)` | `tree-8.webp` |
| 16 | Bunga kiri | `left 2%`, `bottom −5%`, `min(24vw, 150px)`, `rotate(-6deg)` | `flower-1.webp` |
| 16 | Bunga tengah | `left 39%`, `bottom −4%`, `min(22vw, 135px)`, `rotate(4deg)` | `flower-2.webp` |
| 16 | Bunga kanan | `right 2%`, `bottom −6%`, `min(25vw, 155px)`, `scaleX(-1) rotate(5deg)` | `flower-3.webp` |

- Variasi bentuk dicapai dengan cermin (`scaleX(-1)`) + rotasi kecil di `<img>` dalam; wrapper tetap dipegang GSAP sehingga transform animasi tidak bertabrakan.
- Bunga (z 16) menutup tepi bawah joglo yang keras; fade 8% juga dibekukan di file joglo untuk layar pendek.
- Pohon jauh dibuat pucat (sat 0,18 + tint `#cfd2bd`) supaya terbaca sebagai kabut di belakang joglo; batangnya di-fade 10–12% agar tidak terlihat terpotong.
- `tree-3`, `tree-8`, `flower-2`, `flower-3` masih **ber-watermark** dan ditandai `licenseCleared: false` (gate `npm run check:assets`).

## Lewati

| Properti | Nilai |
|---|---|
| Muncul | master 1,5 s, fade-in 0,4 s |
| Aksesibilitas | `<button>` asli, `aria-label="Lewati animasi pembuka"`, bisa difokus keyboard |
| Aksi | `gsap.to(master, { timeScale: 5,5, duration: 0,5, ease: 'power2.in' })` — mempercepat, bukan melompat |
| Setelah selesai | `timeScale` dikembalikan ke 1, tombol dinonaktifkan lalu ikut ter-unmount |

Bukti tidak melompat: waktu master naik bertahap (sampling per frame) saat skip; tidak ada delta satu-frame yang besar. Posisi hero setelah skip = posisi setelah selesai normal.

## Reduced motion

Seluruh koreografi diganti **crossfade 0,6 s** (cover → konten). Layer scene langsung di state natural (tanpa transform), kupu-kupu tidak dirender, tombol Lewati disembunyikan.

## Titik panggil sinkron

`onOpen` dipanggil **langsung di handler klik** (`OpenSequence.handleStart`, sebelum timeline dibangun) supaya Fase 6 bisa memulai audio dalam konteks gestur pengguna. Saat ini no-op (`HomeView.onOpen`).

## Pemetaan file

| File | Peran |
|---|---|
| `scripts/assets.config.mjs` | Ukuran target, grading, pembersihan alpha, crop/fade, flag lisensi per aset |
| `scripts/process-assets.mjs` | `npm run assets:process` — PNG/WebP sumber → WebP produksi (grading dibekukan) |
| `scripts/check-assets.mjs` | `npm run check:assets` — gagal bila ada aset terpakai `licenseCleared: false` |
| `src/config/openSequence.ts` | Daftar layer, sumber gambar, ukuran/posisi/z, state awal–akhir, timing, ease, `criticalAssets` |
| `src/animations/openTimeline.ts` | `buildOpenTimeline()` + `buildReducedTimeline()` |
| `src/components/OpenSequence.vue` | Cover, tombol Lewati, master timeline, hook `onOpen`, cleanup |
| `src/components/SceneBackground.vue` | Semua layer scene (joglo, pohon, pisang, bunga) — persisten |
| `src/components/DecorLayer.vue` | Render satu layer dekoratif dari config |
| `src/components/DevSequencePanel.vue` | Panel debug (DEV only, di-tree-shake dari build produksi) |
| `src/components/Cover.vue` | Cover + tombol; `disabled` setelah klik pertama |
| `src/components/ButterflyField.vue` | `arm()` + `flyIn()` untuk master |
| `src/views/HomeView.vue` | Orkestrasi fase, scroll-lock, fokus hero, loader `criticalAssets` |
