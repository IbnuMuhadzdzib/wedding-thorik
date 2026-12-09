# 05 — Lisensi Aset

> Catatan semua aset non-buatan-sendiri (dan alasan untuk aset buatan sendiri). Aturan: lihat "Kebijakan aset" di AGENTS.md.

## Font (Fase 1)

Semua font di-host sendiri (`src/assets/fonts/`), subset **Latin**, diambil dari Google Fonts. Semuanya berlisensi **SIL Open Font License 1.1 (OFL)** — bebas dipakai, dimodifikasi, dan di-host sendiri, termasuk untuk komersial.

| File | Family / weight | Pembuat | Lisensi | Sumber (halaman aset) | Tanggal diambil | Modifikasi |
|---|---|---|---|---|---|---|
| `playfair-display-500.woff2` | Playfair Display 500 | Claus Eggers Sørensen | OFL 1.1 | https://fonts.google.com/specimen/Playfair+Display | 2026-12-07 | Subset Latin (sesuai yang disajikan Google), tanpa perubahan lain |
| `marcellus-400.woff2` | Marcellus 400 | Astigmatic (Brian J. Bonislawsky) | OFL 1.1 | https://fonts.google.com/specimen/Marcellus | 2026-12-07 | Subset Latin |
| `pinyon-script-400.woff2` | Pinyon Script 400 | Astigmatic (Nicole Fally) | OFL 1.1 | https://fonts.google.com/specimen/Pinyon+Script | 2026-12-07 | Subset Latin |
| `cormorant-infant.woff2` | Cormorant Infant 400 & 700 | Christian Thalmann (Catharsis Fonts) | OFL 1.1 | https://fonts.google.com/specimen/Cormorant+Infant | 2026-12-07 | Subset Latin; satu file dipakai untuk 400 & 700 (sesuai yang disajikan Google) |
| `poppins-400.woff2` | Poppins 400 | Indian Type Foundry (Jonny Pinhorn) | OFL 1.1 | https://fonts.google.com/specimen/Poppins | 2026-12-07 | Subset Latin |
| `poppins-500.woff2` | Poppins 500 | Indian Type Foundry (Jonny Pinhorn) | OFL 1.1 | https://fonts.google.com/specimen/Poppins | 2026-12-07 | Subset Latin |
| `poppins-600.woff2` | Poppins 600 | Indian Type Foundry (Jonny Pinhorn) | OFL 1.1 | https://fonts.google.com/specimen/Poppins | 2026-12-07 | Subset Latin |
| `amiri-quran-subset.woff2` | Amiri Quran 400 | Khaled Hosny (Amiri Project) | OFL 1.1 | https://fonts.google.com/specimen/Amiri+Quran | 2026-12-09 | Subset **Arab**: hanya code point Arab yang muncul di `src/data/invitation.ts`, dibuat ulang dengan `npm run fonts:arabic` (`scripts/build-arabic-font.mjs`, memakai parameter `text=` Google Fonts dan memverifikasi `unicode-range` menutup semua karakter) |

- Halaman lisensi teks: https://openfontlicense.org/
- Atribusi tidak diwajibkan OFL, tetapi tetap dicatat di sini dan boleh dikredit di footer bila diinginkan.
- Font Arab dipakai untuk ayat, bismillah, dan doa (`--font-arabic`), dimuat lewat `unicode-range` sehingga tidak menghambat paint pertama. Skrip build mencakup seluruh teks Arab di `invitation.ts`, jadi doa ikut tercakup saat data berubah.
- Harakat diverifikasi visual lewat screenshot aplikasi pada DPR 2 (390 px mobile dan rail desktop): Amiri Quran terbaca, tidak terpotong, dengan `line-height` 2. Cakupan karakter juga diverifikasi programatik via `unicode-range` (`npm run fonts:arabic`).

## Aset gambar (Fase 5 — intake)

File mentah diterima di `assets-source/` (git-ignored). **Sumber dan lisensi belum diisi dan belum dicek** untuk semua file — status di bawah adalah apa adanya sampai kamu mengisi.

Alur: `assets-source/` → `scripts/assets.config.mjs` (ukuran target, grading, pembersihan alpha, flag lisensi) → `npm run assets:process` → `src/assets/scene/*.webp` (ikut ter-commit). Grading **dibekukan sekali** ke file; tidak ada filter CSS saat animasi.

### Tabel audit sumber

| File sumber | Dimensi | Alpha | Catatan hasil audit | Status lisensi |
|---|---|---|---|---|
| `joglo.png` | 735×410 | ya | Foto joglo (disediakan user). Tidak ada orang. **Resolusi jauh di bawah spesifikasi** (min. 2000×1200) → tampak lembut di layar DPR tinggi. Tepi bawah hard-cut → fade statis 8% dibekukan saat proses. | sumber: belum diisi user · **belum dicek** |
| `tree-2.png` | 1400×2187 | ya | Pohon hijau dengan bintik bunga magenta (dibuat abu-abu saat grading). Batang terpotong datar → fade bawah 12%. Tidak ada watermark terlihat. | sumber: belum diisi user · **belum dicek** |
| `tree-3.png` | 1920×1920 | ya | Bonsai. **Ada watermark "Vecteezy" (diagonal, berulang) yang cukup terlihat** — ditemukan saat audit, tidak ada di daftar awal. | sumber: belum diisi user · **belum dicek** · **watermark** |
| `tree-5.webp` | 350×350 | ya | Pohon berbunga pink, bersih. Ditampilkan kecil (≤105 px CSS). | sumber: belum diisi user · **belum dicek** |
| `tree-6.webp` | 350×350 | ya | Pohon tembaga + gundukan tanah dicat di bawah batang (dipotong 12% saat proses). | sumber: belum diisi user · **belum dicek** |
| `tree-7.webp` | 350×350 | ya | Pohon ungu, bersih. Di-rotasi hue → maroon. | sumber: belum diisi user · **belum dicek** |
| `tree-8.png` | 1100×1100 | ya | Pisang. **Watermark Vecteezy** (disengaja tidak dihapus, sesuai instruksi). | sumber: belum diisi user · **belum dicek** · **watermark** |
| `flower-1.png` | 1026×1943 | ya | Mawar merah, bersih. | sumber: belum diisi user · **belum dicek** |
| `flower-2.webp` | 980×980 | ya | Kembang sepatu pink. **Watermark Vecteezy**. | sumber: belum diisi user · **belum dicek** · **watermark** |
| `flower-3.png` | 2500×2500 | ya | Bunga ungu (2500², 6,25 MP — di-resize ke 700 px). **Watermark Vecteezy**. | sumber: belum diisi user · **belum dicek** · **watermark** |
| `tree-1.png` | 360×360 | ya | **Cadangan**, tidak dipakai. Bersih. | sumber: belum diisi user · **belum dicek** |
| `tree-4.png` | 360×360 | ya | **Tidak dipakai** (ada ayunan). Bersih. | sumber: belum diisi user · **belum dicek** |
| `tree-9.png` | 2500×2500 | ya | Pohon rimbun ungu. **Ada watermark "pngtree"** (diagonal berulang, tidak dihapus). | sumber: belum diisi user · **belum dicek** · **watermark** |
| `tree-10.png` | 735×760 | ya | Pohon rimbun hijau berbunga ungu, bersih. | sumber: belum diisi user · **belum dicek** |
| `tree-11.webp` | 980×980 | ya | Pohon merah, bersih. | sumber: belum diisi user · **belum dicek** |
| `tree-12.webp` | 980×980 | ya | Pohon biru, bersih. Di-grade ke krem-emas lembut. | sumber: belum diisi user · **belum dicek** |
| `flower-4.webp` | 350×350 | ya | Lily pink bertangkai, bersih. | sumber: belum diisi user · **belum dicek** |
| `flower-5.webp` | 625×350 | ya | Kluster bunga blush tepi bawah datar, bersih. | sumber: belum diisi user · **belum dicek** |
| `flower-7.webp` | 980×980 | ya | Bunga 3 kuntum biru, bersih. Di-grade ke krem-blush hangat. | sumber: belum diisi user · **belum dicek** |
| `flower-8.png` | 2362×2362 | ya | Dahlia merah besar, bersih. Di-grade ke maroon tua. | sumber: belum diisi user · **belum dicek** |
| `maker/favicon.png` | 900×772 | ya | Ikon daun Teh Dev milik user sendiri (`Ibnu Alif Muhadzdzib`). Dipangkas tepi transparan & di-pad ke persegi WebP 96×96 & 192×192. | **milik user sendiri (`Ibnu Alif Muhadzdzib`) · bersih** |

### Aset terpakai (output produksi)

`npm run assets:process` menghasil­kan `src/assets/scene/*.webp`. Rincian resep ada di `scripts/assets.config.mjs`.

| ID | Output | Ukuran | MP | Grading / perbaikan | Dipakai sebagai | `licenseCleared` |
|---|---|---|---|---|---|---|
| `tree-2` | `tree-2.webp` | 576×900 | 0,52 | sat 0,16 · tint `#d2cab6` 42% · fade bawah 12% | pohon jauh kiri & kanan (z 1) | ✅ |
| `tree-3` | `tree-3.webp` | 900×900 | 0,81 | sat 0,16 · tint `#d2cab6` 42% · fade bawah 10% · alpha ≤10 → 0 | pohon jauh tengah (z 1) | ❌ watermark |
| `canopy-2` | `canopy-2.webp` | 576×900 | 0,52 | gradient map 3-warna (`#4a1520 → #b0505f → #f3e3d3`) · fade bawah 8% | kanopi maroon depan (dari `tree-2.png`) | ✅ |
| `canopy-3` | `canopy-3.webp` | 900×900 | 0,81 | gradient map 3-warna (`#4a1520 → #b0505f → #f3e3d3`) · fade bawah 8% | kanopi maroon depan (dari `tree-3.png`) | ❌ watermark |
| `tree-5` | `tree-5.webp` | 350×350 | 0,12 | hue +8 · sat 0,88 | pohon tengah kiri (z 10) | ✅ |
| `tree-6` | `tree-6.webp` | 350×308 | 0,11 | hue −12 · brightness 0,78 · crop bawah 12% · fade 6% | pohon tengah kanan, dicermin (z 10) | ✅ |
| `tree-7` | `tree-7.webp` | 350×350 | 0,12 | hue +70 · brightness 0,80 | pohon tengah, hue maroon (z 10) | ✅ |
| `tree-8` | `tree-8.webp` | 1100×1100 | 1,21 | sat 0,38 · tint sage 22% | pisang depan kiri & kanan, dicermin (z 14) | ❌ watermark |
| `flower-1` | `flower-1.webp` | 370×700 | 0,26 | brightness 0,62 · sat 0,90 | mawar depan kiri (z 16) | ✅ |
| `flower-2` | `flower-2.webp` | 700×700 | 0,49 | brightness 0,96 | bunga depan tengah (z 16) | ❌ watermark |
| `flower-3` | `flower-3.webp` | 700×700 | 0,49 | hue +62 (ungu → rose) | bunga depan kanan, dicermin (z 16) | ❌ watermark |
| `flower-4` | `flower-4.webp` | 350×350 | 0,12 | brightness 0,88 · sat 0,84 | aksen lily samping bawah | ✅ |
| `flower-5` | `flower-5.webp` | 625×350 | 0,22 | brightness 0,90 · sat 0,85 | kluster karpet bunga bawah | ✅ |
| `flower-7` | `flower-7.webp` | 700×700 | 0,49 | hue +145 · sat 0,45 · tint krem-blush | aksen bunga krem-blush sisi & kanopi | ✅ |
| `flower-8` | `flower-8.png` | 700×700 | 0,49 | hue −6 · sat 0,82 · brightness 0,60 | dahlia maroon tua foreground bawah | ✅ |
| `tree-9` | `tree-9.webp` | 900×900 | 0,81 | hue +78 · sat 0,72 · brightness 0,78 · crop bawah 8% | kanopi maroon rimbun | ❌ watermark |
| `tree-10` | `tree-10.webp` | 735×760 | 0,56 | sat 0,65 · brightness 0,82 · tint maroon 34% | kanopi belakang/tengah samping | ✅ |
| `tree-11` | `tree-11.webp` | 850×850 | 0,72 | hue −10 · sat 0,74 · brightness 0,74 | kanopi maroon sudut & samping | ✅ |
| `tree-12` | `tree-12.webp` | 850×850 | 0,72 | sat 0,22 · brightness 1,14 · tint `#dfc699` 62% | kanopi krem-emas samping atas | ✅ |
| `joglo` | `joglo.webp` | 735×410 | 0,30 | fade bawah 8% (tepi keras) · tanpa perubahan warna | background utama (z 2) | ✅ |
| `teh-dev-96` | `src/assets/maker/teh-dev-96.webp` | 96×96 | 0,01 | trim tepi transparan + pad persegi WebP (dari `assets-source/maker/favicon.png`) | ikon tombol Teh Dev di footer (1x), milik user (`Ibnu Alif Muhadzdzib`) | ✅ |
| `teh-dev-192` | `src/assets/maker/teh-dev-192.webp` | 192×192 | 0,04 | trim tepi transparan + pad persegi WebP (dari `assets-source/maker/favicon.png`) | ikon tombol Teh Dev di footer (2x/3x), milik user (`Ibnu Alif Muhadzdzib`) | ✅ |

- Total payload scene **837 KB** (semua layer di-decode sebelum cover tampil), decode total **≈17 MB**, layer terbesar **1,21 MP** — di bawah batas 4 MP / ±60 MB.
- Gate deploy: `npm run check:assets` **gagal (exit 1)** selama masih ada 4 aset ber-watermark di atas.

### Yang masih dibutuhkan dari user

1. **Sumber + lisensi tiap file** (URL halaman aset, pembuat, URL lisensi, tanggal ambil) — atau konfirmasi bahwa file milikmu sendiri.
2. **Pengganti bersih (tanpa watermark)** untuk `tree-3`, `tree-8`, `flower-2`, `flower-3`.
3. **Joglo resolusi tinggi** (min. 2000×1200, ideal 2560×1440; plus crop potret jika ada) — file sekarang hanya 735×410.
4. Konfirmasi apakah `tree-5/6/7` (350 px, preview kecil) memang aset final atau akan diganti versi besar.

## Aset buatan sendiri

| Aset | Alasan buatan sendiri |
|---|---|
| Placeholder `ImgFrame` | Sementara untuk verifikasi layout; bukan aset final, tidak perlu sumber |
| `src/assets/butterfly.svg` | **Placeholder sementara** (Fase 3), kupu-kupu netral digambar sendiri; digantikan oleh varian dua-sayap di Fase 5c. |
| `src/assets/butterfly-wing.svg` & `butterfly-body.svg` | **Placeholder sementara** (Fase 5c): sayap kiri tampak-atas + badan; sayap kanan memakai cermin horizontal (`scaleX(-1)`) sehingga aset tampak-atas berlisensi nanti cukup dibelah dua. |
| Plat langit & pola batik kawung (CSS/SVG inline di `SceneBackground.vue`) | **Placeholder sementara** (Fase 5b): gradien krem hangat berawan + noise SVG + motif geometris kawung tipis di bagian atas. Belum ada aset raster/SVG gratis berlisensi jelas untuk A2/langit; dibuat sementara dengan CSS/SVG agar komposisi hero sesuai palet terang referensi sebelum mencari aset final. |
| Ikon UI inline SVG (Fase 2, 6, 7, Kredit Pembuat: amplop, musik, Instagram, rumah, pin peta, salin, centang, kado, parkir, panah, tautan portofolio, WhatsApp) | Digambar minimal sebagai SVG inline di komponen (`Cover.vue`, `MusicToggle.vue`, `EventCard.vue`, `CoupleSection.vue`, `GiftSection.vue`, `ParkingSection.vue`, `FooterSection.vue`, `MakerCredit.vue`) untuk menghindari ketergantungan paket ikon tambahan sebelum aset A11 disourcing. Ornamen section Fase 7 memakai ulang aset scene bebas watermark yang sudah ada (`flower-4.webp`, `flower-7.webp`, `flower-8.webp`, `canopy-2.webp`). |

Placeholder Fase 4 (`src/assets/placeholders/*.svg`) sudah dihapus dan diganti aset asli di Fase 5.

## Aset audio (Fase 6 — musik latar)

| File | Ukuran | Durasi | Bitrate & format teknis | Sumber | Lisensi | `licenseCleared` |
|---|---|---|---|---|---|---|
| `src/assets/bgm/backsound.mp3` | 3,34 MiB (3.503.146 byte, < 4 MB) | 216,41 dtk (3 mnt 36 dtk) | ~129,5 kbps (stream AAC-LC 128,3 kbps, 44,1 kHz stereo dalam kontainer MP4/ISO berekstensi `.mp3`) | Disediakan user (`src/assets/bgm/backsound.mp3`) | Dikonfirmasi user bebas hak cipta / aman untuk dipakai langsung | ✅ (`true`) |

> Catatan: `bgm-backsound` sudah lolos gate `npm run check:assets`. Gate saat ini masih tertahan oleh 4 aset gambar ber-watermark di tabel atas.
