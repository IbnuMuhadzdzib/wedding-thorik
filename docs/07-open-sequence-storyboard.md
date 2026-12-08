# 07 — Open Sequence Storyboard (Fase 5c — 10 s Sinematik)

> Sumber kebenaran: `src/config/openSequence.ts` (layer, state awal/akhir, waktu, ease, `growGroups`, `curtain`), `src/animations/openTimeline.ts` (`buildOpenTimeline()`, `grow()`, `startIdleSway()`), `src/composables/useButterflies.ts` (`ButterflyField`), dan `src/components/SceneBackground.vue`.
>
> Hanya `transform` + `opacity`. Tanpa CSS `filter` pada elemen bergerak. `will-change` hanya aktif selama `.is-opening`. Grading warna 3-titik (`#4a1520 → #b0505f → #f3e3d3`, hijau → sage) dibekukan sekali ke WebP saat `npm run assets:process`.

---

## 1. Master Timeline (`10,00 s`)

Satu `gsap.timeline()` (`paused: true`) dibangun dari konfigurasi dengan fase saling tumpang tindih:

| Waktu (s) | Layer | Gerak & Helper | Easing |
|---|---|---|---|
| `0,00 – 0,75` | Cover (`[data-seq=cover]`, z 91) | Kartu arch krem memudar (`opacity 1 → 0`, `scale 1 → 1,05`) | `power2.out` |
| `0,00 – 0,70` | Tirai pembuka masuk (`curtain-tree-left/right`, `curtain-banana-left/right`, z 21–24) | Pohon & daun pisang menyapu masuk menutupi layar di atas cover yang memudar (`scale ~0,9 → 1,08`, geser dari tepi ke tengah) | `power2.out` |
| `0,72 – 2,10` | Tirai pembuka keluar | Tiap sisi membuka keluar ke arahnya masing-masing sambil membesar (`scale → 2,35`, `xPercent ±95%`); daun pisang berayun keluar dari pangkal (`rotation ±34°`, `scale → 2,05`, `opacity → 0`) | `power2.inOut` |
| `1,60 – 3,60` | **Kamera & Paralaks** (fokus `transform-origin: 50% 62%`) | Zoom-out serempak sesuai kedalaman:<br>• Langit (`sky-cam`): `scale 1,25 → 1`<br>• Pohon jauh (`far`): `scale 1,55 → 1`, `opacity 0,45 → 1`<br>• Joglo (`scene`): `scale 1,95 → 1`, `yPercent -24 → 0` | `power2.inOut` |
| `2,80 – ~5,70` | Kupu-kupu v2 (`ButterflyField`, z 40; **6 mobile / 10 desktop**) | Dua sayap terpisah (`rotateY` di container `perspective`), lintasan 3-oktaf noise halus, orientasi ikut kecepatan, selang kepak & meluncur, skala/kecepatan bervariasi; masuk bertahap (`stagger 0,28 s`) | `power2.out` (entry) |
| `3,30 – 4,94` | `grow()`: Pisang pengapit (`banana-left/right`, z 8) | Tumbuh dari pangkal akar (`scale 0,25 → 1`, `rotation ±8° → 0°`, `opacity 0→1` di 15% awal), stagger `0,14 s` | `power3.out` |
| `3,70 – 6,17` | `grow()`: Karpet bunga bawah (`bloom-back/mid/front-*`, z 15–20) | Tumbuh berurut dari tengah/pangkal ke tepi luar (`scale 0,18 → 1`, `rotation ±7° → 0°`, `opacity` di 15% awal), stagger `0,08 s` | `power3.out` |
| `4,00 – 7,40` | Pola batik kawung (`[data-seq=batik]`) | Muncul perlahan di langit atas (`opacity 0 → 0,68`, `yPercent -4 → 0`) | `power1.out` |
| `4,50 – 6,60` | `grow()`: Bunga samping (`bloom-side-*`, z 14–16) | Memanjat dari pangkal ke atas (`scale 0,2 → 1`, `rotation ±9° → 0°`, `opacity` di 15% awal), stagger `0,14 s` | `power3.out` |
| `5,10 – 8,11` | `grow()`: Kanopi samping & sudut atas (`canopy-*`, z 10–13) | Tumbuh bertahap dari tengah-samping hingga sudut atas (`scale 0,22 → 1`, `rotation ±6° → 0°`, `opacity` di 15% awal), stagger `0,12 s` | `power3.out` |
| `6,90 – 8,92` | Konten & Teks Hero (`[data-seq=content]` & `.content__hero > *`) | Konten fade-in (`6,90–7,80 s`), lalu teks hero masuk baris demi baris (`7,00–8,92 s`, `y 22 → 0`, stagger `0,18 s`) | `power2.out` / `power3.out` |
| `8,00` | Scroll-lock dilepas | Pelepasan halus tanpa scroll jump (`ΔscrollY = 0`) | — |
| `10,00` | Selesai + Idle Hidup | `clearProps` wrapper, `will-change` dilepas, tirai pembuka & cover di-unmount, `startIdleSway()` aktif pada 6 layer terpilih (`±1°`, `sine.inOut`) | — |

---

## 2. Latar Hidup Berkelanjutan (Ringan)

| Elemen | Mekanisme | Properti | Catatan |
|---|---|---|---|
| Awan 2 lapis (`scene__cloud--far/near`) | CSS keyframe alternate linear (`46 s` & `32 s`) | `transform: translate3d` | Berhenti pada `prefers-reduced-motion` |
| Tekstur kertas halus (`scene__paper`) | Repeating linear gradient statis | Statis | Zero runtime cost |
| Kilau lampu pendopo joglo (`.joglo-glow`) | CSS keyframe alternate (`3,6 s`) | `opacity: 0,45 ↔ 0,92` | Tanpa filter CSS; berhenti pada `reduced-motion` |
| Ayunan angin daun terpilih (`idleSway`) | GSAP `sine.inOut` (`±0,8°..1,0°`, fase berbeda) | `rotation` | Hanya 6 layer terpilih (`banana-left/right`, `canopy-sl/sr-gold-1`, `canopy-ml/mr-low`) |

---

## 3. Catatan Ketajaman & Kebutuhan Resolusi Joglo

- Aset `joglo.webp` saat ini berukuran `735 × 410 px`.
- Pada viewport mobile `390 px` (`width: 108%` = `421 px CSS`):
  - Untuk `1,0×` di **`deviceScaleFactor: 2`** dibutuhkan `842 px` lebar (`735 / 842 = 0,87×`); pada zoom kamera `1,95×` dibutuhkan **`≥ 1.642 × 916 px`** (untuk `2,4×`: **`≥ 2.021 × 1.127 px`**).
  - Untuk `1,0×` di **`deviceScaleFactor: 3`** dibutuhkan `1.263 px` lebar (`735 / 1.263 = 0,58×`); pada zoom kamera `1,95×` dibutuhkan **`≥ 2.463 × 1.374 px`** (untuk `2,4×`: **`≥ 3.032 × 1.691 px`**).
- Dengan demikian, `joglo` saat ini belum memiliki margin ketajaman 1:1 di DPR ≥ 2 ketika di-zoom; direkomendasikan aset joglo pengganti minimal **`2560 × 1440 px`** (ideal **`3032 × 1691 px`** untuk zoom penuh di DPR 3).
- Aset `350 px` (`tree-5`, `tree-6`, `tree-7`) tidak lagi dipakai sebagai kanopi depan; kanopi depan menggunakan `canopy-2` (`576×900`), `canopy-3` (`900×900`), `tree-9` (`900×828`), `tree-11` (`850×850`), dan `tree-12` (`850×850`).

---

## 4. Lewati & Reduced Motion

- **Lewati:** Muncul pada `1,50 s`; klik mempercepat `master` via `gsap.to(master, { timeScale: 5.5, duration: 0.5, ease: 'power2.in' })`.
- **Reduced motion:** Seluruh koreografi, `grow()`, kupu-kupu, awan melayang, kilau lampu, dan `idleSway` dimatikan; diganti crossfade `0,6 s` (cover → hero statis).
