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

- Halaman lisensi teks: https://openfontlicense.org/
- Atribusi tidak diwajibkan OFL, tetapi tetap dicatat di sini dan boleh dikredit di footer bila diinginkan.

## Aset gambar

_Belum ada._ Pencarian & unduhan aset gambar belum dilakukan (Fase Sourcing, setelah sequence buka). Spesifikasi aset: `/docs/06-asset-spec.md`.

## Aset buatan sendiri

| Aset | Alasan buatan sendiri |
|---|---|
| Placeholder `ImgFrame` | Sementara untuk verifikasi layout; bukan aset final, tidak perlu sumber |
| `src/assets/butterfly.svg` | **Placeholder sementara** (Fase 3), kupu-kupu netral digambar sendiri; **akan diganti di Fase 5 (Sourcing Aset)** dengan aset gratis berlisensi jelas (A10 di `/docs/06-asset-spec.md`). Bukan aset final, belum dicari/diunduh. |
| `src/assets/placeholders/joglo.svg` | **Placeholder sementara** (Fase 4) untuk A1 Joglo — siluet joglo sederhana agar koreografi bisa dinilai. Aset asli **disediakan user** dan dipasang di Fase 5. Bukan aset final. |
| `src/assets/placeholders/foliage-left.svg`, `foliage-right.svg` | **Placeholder sementara** (Fase 4) untuk A3/A4 foliage — siluet daun organik. Diganti aset gratis berlisensi jelas di Fase 5. |
| `src/assets/placeholders/tree.svg`, `bloom.svg` | **Placeholder sementara** (Fase 4) untuk elemen "tumbuh" (pohon/bunga) di midground. Diganti di Fase 5. |
