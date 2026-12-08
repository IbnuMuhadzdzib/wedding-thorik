# 08 — Koreografi & Komposisi Referensi

> Hasil ekstraksi dan pengukuran langsung dari `reference/video/reference-open.mp4` (1920×1080, 60 fps) dan `reference/compare/final.png` (572×918 px).
>
> Legenda: **[F]** = fakta terukur dari frame video / gambar referensi, **[A]** = asumsi / interpretasi teknis.

---

## 1. Metode Ekstraksi & Dimensi Rail

- **[F]** Video sumber `reference/video/reference-open.mp4` berdurasi `21,27 s` (`1920×1080`, 60 fps).
- **[F]** Area rail undangan kanan diukur dari perbedaan piksel antara frame diam sebelum klik dan frame setelah terbuka:
  - Crop rail: `x = 1336`, `y = 148`, `width = 572 px`, `height = 922 px` (tepat di bawah chrome browser dan di sebelah kiri scrollbar kanan `x = 1908..1919`).
  - Rasio aspek rail: `572 : 922 ≈ 1 : 1,612` (identik dengan `reference/compare/final.png` yang berukuran `572×918 px`).
- **[F]** Detik klik tombol **BUKA UNDANGAN**: `t_video ≈ 2,65 s` (frame `t = 2,60 s` identik dengan `2,00 s`, mulai berubah di `t = 2,70 s`; ikon audio tab browser juga muncul saat itu).
- **[F]** 49 frame diekstrak tiap `0,25 s` dari `t_video = 2,65 s` (`0,00 s` sejak klik) sampai `t_video = 14,65 s` (`12,00 s` sejak klik, konten sudah stabil):
  - Lokasi: `/reference/frames/ref-seq-00.png` s.d. `/reference/frames/ref-seq-48.png`.
- **[F]** Seluruh angka posisi/ukuran di dokumen ini dinyatakan dalam **persen lebar (`%W`) dan persen tinggi (`%H`) rail** (`572×922`).

---

## 2. Tabel Waktu Per Fase (0,00 s – 12,00 s dari klik)

| Waktu sejak klik | Frame | Fase | Yang terjadi pada rail |
|---|---|---|---|
| `0,00 – 0,75 s` | `ref-seq-00 .. 03` | **Cover Exit** | **[F]** `#section-cover` memudar `opacity: 1 → 0` (di `#01` mulai tembus pandang, `#02` ±50%, `#03` hilang). Di baliknya video montase sudah berjalan dari `currentTime = 0` dalam posisi close-up. |
| `0,75 – 2,50 s` | `ref-seq-03 .. 10` | **Camera Pull-back (Close-up → Joglo)** | **[F]** Kamera video mundur dari close-up daun pisang raksasa + rimbun pohon maroon di bawah + atap joglo (`#03`–`#05`) hingga seluruh joglo terlihat di bagian bawah dan langit berawan + siluet pohon kabut terbuka penuh (`#10`). |
| `2,50 – 4,25 s` | `ref-seq-10 .. 17` | **Pull-back Lanjutan + Batik & Pisang Masuk** | **[F]** Joglo turun lebih rendah ke sepertiga bawah (`y_puncak 49%H → 58%H`). **[F]** Kupu-kupu beterbangan dari area bawah ke tengah langit (`#11`–`#16`). **[F]** Pola batik kawung mulai memudar masuk di langit atas (`#15`, `t ≈ 3,75 s`). **[F]** Daun pisang kanan-kiri dan bunga awal di tepi bawah mulai tumbuh masuk (`#14`–`#17`). |
| `4,25 – 6,50 s` | `ref-seq-17 .. 26` | **Kanopi Tepi & Karpet Bunga Menebal** | **[F]** Pohon/kanopi maroon di sisi kiri-kanan tengah masuk dari tepi (`#19`–`#23`). **[F]** Kanopi atas kiri-kanan (daun krem/emas + anggrek putih) turun/tumbuh dari sisi atas (`#20`–`#25`). **[F]** Karpet bunga di bawah menumpuk berlapis-lapis menutup tepi bawah joglo (`#20`–`#25`). |
| `6,50 – 9,50 s` | `ref-seq-26 .. 38` | **Bingkai Penuh & Wayang Masuk** | **[F]** Kanopi sudut paling atas (maroon gelap) menutup sudut kiri-atas & kanan-atas (`#26`–`#29`). **[F]** Wayang kulit putih (kiri) & cokelat (kanan) mengintip masuk dari tepi samping di atas atap joglo (`#37`–`#40`). Burung Lottie muncul di langit atas (`#39`+). |
| `9,50 – 11,50 s` | `ref-seq-38 .. 46` | **Hero Text Entrance** | **[F]** Kolom teks hero muncul (`data-delay-time="9000"` di DOM): "THE WEDDING OF" terlihat samar di `#41` (`10,25 s`), disusul "Adi", "&", "Yulia" (`#42`–`#44`), lalu hashtag, tanggal, dan ikon scroll-down (`#44`–`#46`). |
| `11,50 – 12,00 s+` | `ref-seq-46 .. 48` | **Stabil** | **[F]** Semua elemen statis dan teks hero pada `opacity: 1` dan posisi final. Hanya awan/kupu-kupu di video latar serta burung Lottie yang terus bergerak. |

**[A]** Catatan teknis: pada situs referensi (WordPress/Elementor), fase `0,75–9,50 s` dijalankan oleh **satu file video latar** (`Java-Heritage-2-HD.mp4`), bukan layer DOM terpisah. Dalam implementasi remake kita (GSAP), perilaku tersebut dipecah menjadi layer gambar statis/transparan yang dianimasikan dengan `transform` + `opacity` dalam durasi yang diringkas (~`5 s` sesuai keputusan #2 di `docs/02-decisions.md`).

---

## 3. Gerak Tiap Layer per Fase (dalam %W / %H Rail)

| Layer | Awal terlihat | State Awal (`t` masuk) | State Akhir (Stabil) | Keterangan |
|---|---|---|---|---|
| **Cover** (`#section-cover`) | `0,00 – 0,75 s` | `left: 0%`, `top: 0%`, `100%W × 100%H`, `opacity: 1` | `opacity: 0` (lalu `display: none`) | **[F]** Fade-out CSS `coverExit` |
| **Plat Langit Berawan** | `0,50 s+` | Tertutup close-up dedaunan | `0%..100%W × 0%..68%H`, `opacity: 1` | **[F]** Krem hangat `#d9ccb9`–`#bcae9a` |
| **Pola Batik Kawung** | `3,75 – 6,00 s` | `opacity: 0` | `left: 0%`, `top: 0%`, `100%W × ~22%H`, `opacity: ~0,35` (fade ke bawah) | **[F]** Terlihat memudar masuk setelah pull-back selesai |
| **Pohon Kabut Belakang** | `1,50 – 3,50 s` | Terskala besar (zoom-in), `top` lebih tinggi | `left: 0%`, `width: 100%W`, `top: 48%..68%H`, `opacity: ~0,75` | **[F]** Di belakang atap joglo |
| **Joglo Utama** | `1,00 – 4,00 s` | Close-up atap & tiang (`scale > 1,5`, `y_puncak ~14%H` di `#05`) | Terpusat, `width: ~94–100%W`, puncak atap `top: ~57,5%H`, dasar tangga `top: ~90,5%H` | **[F]** Menempati sepertiga bawah rail |
| **Daun Pisang Kiri & Kanan** | `3,25 – 5,00 s` | Close-up di `#03`–`#05` (bagian intro video), lalu masuk kembali dari tepi di `#14`–`#20` | Kiri: `left: -2%..34%W`, `top: 56%..86%H`; Kanan: cermin `right: -2%..34%W`, `top: 56%..86%H` | **[F]** Mengapit atap & sisi joglo |
| **Kanopi Tengah (Maroon)** | `4,50 – 6,50 s` | Dari luar tepi kiri/kanan (`opacity 0`, `scale < 1` / geser masuk) | Kiri: `left: -8%..23%W`, `top: 37%..56%H`; Kanan: cermin `right: -8%..23%W` | **[F]** Terpotong tepi kiri-kanan |
| **Kanopi Samping Atas (Krem/Emas + Anggrek)** | `5,00 – 7,00 s` | Tumbuh dari tepi atas-samping | Kiri: `left: -5%..22%W`, `top: 5%..38%H`; Kanan: cermin `right: -5%..22%W` | **[F]** Membentuk lengkung bingkai atas-samping |
| **Kanopi Sudut Atas (Maroon Gelap)** | `6,25 – 7,50 s` | Turun/tumbuh dari sudut atas | Kiri: `left: -5%..38%W`, `top: -2%..10%H`; Kanan: cermin `right: -5%..38%W` | **[F]** Terpotong tepi atas dan samping |
| **Karpet Bunga Bawah** | `3,75 – 6,50 s` | Muncul dari bawah (`y > 95%H`) | `left: 0%..100%W`, `top: 83%..100%H` di tengah (naik ke `top: 66%H` di sisi kiri-kanan) | **[F]** Menutup penuh tepi bawah joglo, menyisakan sedikit setapak di `x: 40%..58%W` |
| **Wayang Kiri & Kanan** | `9,00 – 10,00 s` | Dari luar tepi kiri/kanan | `top: 46%..65%H`, `width: ~22%W` | **[F]** *Tidak ditiru* di remake (kebijakan tanpa figur/ilustrasi manusia di `AGENTS.md`) |
| **Teks Hero** | `10,00 – 11,50 s` | `opacity: 0` | `opacity: 1`, terpusat di `x: 22%..78%W`, `top: 10%..57%H` | **[F]** Fade-in berurutan |

---

## 4. Komposisi Frame Akhir Hero (Terukur dari `ref-seq-48.png` & `final.png`)

Pengukuran pada grid 10% (`grid-48.png`, rail `572×922`):

| Elemen | Posisi X (`%W`) | Posisi Y (`%H`) | Ukuran (`%W × %H`) | Z-order relatif |
|---|---|---|---|---|
| Langit krem berawan | `0% – 100%` | `0% – 100%` | `100% × 100%` | Paling belakang (0) |
| Pola batik kawung | `0% – 100%` | `0% – 22%` | `100% × 22%` | Di atas langit (1) |
| Pohon kabut belakang | `0% – 100%` | `48% – 68%` | `100% × 20%` | Di belakang joglo (2) |
| Joglo | `0% – 100%` (inti `6% – 94%`) | `57,5% – 91%` | `~95% × 33,5%` | Tengah-bawah (3) |
| Daun pisang kiri | `-2% – 34%` | `56% – 86%` | `36% × 30%` | Di depan tepi joglo (4) |
| Daun pisang kanan | `66% – 102%` | `56% – 86%` | `36% × 30%` | Di depan tepi joglo (4) |
| Kanopi tengah kiri/kanan | `-8% – 23%` / `77% – 108%` | `37% – 56%` | `31% × 19%` | Bingkai samping tengah (5) |
| Kanopi atas-samping kiri/kanan | `-5% – 22%` / `78% – 105%` | `5% – 38%` | `27% × 33%` | Bingkai samping atas (6) |
| Kanopi sudut atas kiri/kanan | `-5% – 38%` / `62% – 105%` | `-2% – 10%` | `43% × 12%` | Bingkai sudut atas (7) |
| Karpet bunga bawah | `0% – 100%` | `83% – 100%` (sudut naik ke `66%`) | `100% × 17%..34%` | Foreground bawah (8) |
| Teks: Eyebrow (`THE WEDDING OF`) | Terpusat (`33% – 67%`) | `10% – 13%` | — | Konten (z 30) |
| Teks: Nama Mempelai (`Adi & Yulia`) | Terpusat (`28% – 72%`) | `14% – 39%` | — | Konten (z 30) |
| Teks: Hashtag | Terpusat (`18% – 82%`) | `41% – 43,5%` | — | Konten (z 30) |
| Teks: Tanggal | Terpusat (`36% – 64%`) | `46% – 49%` | — | Konten (z 30) |
| Indikator scroll | Terpusat (`47% – 53%`) | `52% – 57%` | `~6% × 5%` | Konten (z 30) |

---

## 5. Catatan Keterbatasan Aset Saat Ini (untuk Fase 5b)

1. **[F]** **Plat langit & batik:** belum ada aset raster plat langit berawan / batik kawung. Di Fase 5b dipakai placeholder CSS gradient krem hangat berawan + SVG pola kawung & noise halus (dicatat sementara di `docs/05-assets-license.md`).
2. **[F]** **Aset pohon 350 px (`tree-5`, `tree-6`, `tree-7`):** resolusi sumber hanya `350×350` (atau `350×308`). Agar tidak kabur/pecah saat diperbesar di layar DPR tinggi, lebar tampilan CSS dijaga sekitar `≤ 175 px` (di `572 px` ≈ `30–35%W`; di `390 px` ≈ `40–45%W`) dan disusun **bertumpuk** untuk membentuk kanopi kiri-kanan-atas, alih-alih satu pohon diperbesar secara paksa.
3. **[F]** **Bentuk pohon vs kanopi gantung:** aset `tree-5`, `tree-6`, `tree-7` adalah siluet pohon utuh (dengan batang), bukan ranting/daun kanopi gantung seperti referensi. Untuk menutup sudut atas dan samping, batang/pangkalnya diarahkan keluar tepi viewport (`top` negatif atau `left`/`right` negatif serta rotasi).
4. **[F]** **Joglo (`735×410 px`):** rasio joglo `1,79 : 1`, lebih melebar ke samping daripada versi referensi yang tampak lebih tinggi/megah di bingkai sempit, dan resolusinya `735 px` sehingga masih sedikit lembut di layar DPR ≥ 2×.
5. **[F]** **Bunga (`flower-1`, `flower-2`, `flower-3`):** hanya 3 jenis bunga (mawar bertangkai panjang, kembang sepatu tunggal, kluster bunga rose). Membentuk karpet bunga padat dilakukan dengan mengulang, memutar, mencerminkan, dan menumpuk beberapa layer dari 3 aset ini.
6. **[F]** **Wayang:** dihilangkan sesuai kebijakan `AGENTS.md` (tidak ada figur/ilustrasi manusia).
