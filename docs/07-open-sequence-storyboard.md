# 07 — Open Sequence Storyboard (Fase 4)

> Sumber kebenaran: `src/config/openSequence.ts` (layer, state awal/akhir, waktu, ease) dan `src/animations/openTimeline.ts` (pembangun master timeline). Tabel ini adalah hasil akhir yang **benar-benar dijalankan** — bukan usulan. Total **5,0 s** dari klik sampai konten interaktif.
>
> Hanya `transform` + `opacity`. Tanpa filter/blur. `will-change` hanya selama `.is-opening`.

## Master timeline

Satu `gsap.timeline()` (paused) dibangun dari konfigurasi; semua fase **tumpang tindih**. Layer scene (joglo + pohon/bunga) tetap ter-mount setelah selesai; cover & foliage di-unmount. Kupu-kupu memakai `flyIn()` milik `ButterflyField` yang di-`add()` ke master pada 2,6 s, lalu `drift` (loop) berlanjut di bawah kendali field.

| Waktu (s) | Layer | Gerak | Easing |
|---|---|---|---|
| 0,00 – 0,80 | Cover (`[data-seq=cover]`, z 91) | opacity 1 → 0, scale 1 → 1,04 | `power2.out` |
| 0,20 – 3,20 | Joglo (`[data-seq=scene]`, z 0) | scale 1,15 → 1 (kamera menjauh) | `power1.inOut` |
| 0,20 – 2,40 | Foliage kiri (`[data-seq=foliage-left]`, z 20) | xPercent 0 → −125, scale 1 → 1,2 | `power3.inOut` |
| 0,20 – 2,40 | Foliage kanan (`[data-seq=foliage-right]`, z 20) | xPercent 0 → +125, scale 1 → 1,2 | `power3.inOut` |
| 1,00 – ±3,08 | Pohon & bunga `[data-seq=growth]` (z 10, 5 item) | scale 0,6 → 1, opacity 0 → 1, transform-origin di bawah, stagger 0,12 s | `power2.out` |
| 2,60 – ±4,36 | Kupu-kupu (z 40, 4 mobile / 8 desktop) | fly-in dari tepi layar (translate + fade), stagger 0,12 s; lalu drift loop | arrival `power3.out`, drift `sine.inOut` |
| 3,20 – 4,40 | Konten `[data-seq=content]` (z 30) | opacity 0 → 1 (memunculkan kartu/placeholder) | `power2.out` |
| 3,40 – ±4,66 | Teks hero (eyebrow, nama, tanggal, catatan) | opacity 0 → 1, y 24 → 0, stagger 0,12 s | `power3.out` |
| 4,60 | Scroll-lock dilepas + fokus pindah ke hero | pelepasan tanpa scroll jump (`ΔscrollY = 0`) | — |
| 5,00 | Selesai | `clearProps` (transform/opacity), `will-change` dilepas, cover & foliage di-unmount, master dibersihkan (non-DEV) | — |

Catatan: akhir tiap fase sedikit berbeda dari angka usulan karena durasi + stagger aktual (mis. growth 5 item × 0,12 s, hero 4 baris × 0,12 s). Perbedaan ini disengaja agar fase tetap tumpang tindih dan tidak ada ekor yang datar.

## Lewati

| Properti | Nilai |
|---|---|
| Muncul | master 1,5 s, fade-in 0,4 s |
| Aksesibilitas | `<button>` asli, `aria-label="Lewati animasi pembuka"`, bisa difokus keyboard |
| Aksi | `gsap.to(master, { timeScale: 5,5, duration: 0,5, ease: 'power2.in' })` — mempercepat, bukan melompat |
| Setelah selesai | `timeScale` dikembalikan ke 1, tombol dinonaktifkan lalu ikut ter-unmount |

Bukti tidak melompat: waktu master naik bertahap (sampling per frame) saat skip; tidak ada delta satu-frame yang besar. Posisi hero setelah skip = posisi setelah selesai normal.

## Reduced motion

Seluruh koreografi diganti **crossfade 0,6 s** (cover → konten). Foliage tidak dirender, tombol Lewati disembunyikan, joglo/pohon/bunga langsung di state natural (tanpa transform).

## Titik panggil sinkron

`onOpen` dipanggil **langsung di handler klik** (`OpenSequence.handleStart`, sebelum timeline dibangun) supaya Fase 6 bisa memulai audio dalam konteks gestur pengguna. Saat ini no-op (`HomeView.onOpen`).

## Pemetaan file

| File | Peran |
|---|---|
| `src/config/openSequence.ts` | Daftar layer, sumber gambar, ukuran/posisi/z, state awal–akhir, timing, ease |
| `src/animations/openTimeline.ts` | `buildOpenTimeline()` + `buildReducedTimeline()` |
| `src/components/OpenSequence.vue` | Cover, foliage, tombol Lewati, master timeline, hook `onOpen`, cleanup |
| `src/components/SceneBackground.vue` | Joglo + growth (persisten) |
| `src/components/DecorLayer.vue` | Render satu layer dekoratif dari config |
| `src/components/DevSequencePanel.vue` | Panel debug (DEV only, di-tree-shake dari build produksi) |
| `src/components/Cover.vue` | Cover + tombol; `disabled` setelah klik pertama |
| `src/components/ButterflyField.vue` | `arm()` + `flyIn()` untuk master |
| `src/views/HomeView.vue` | Orkestrasi fase, scroll-lock, fokus hero |