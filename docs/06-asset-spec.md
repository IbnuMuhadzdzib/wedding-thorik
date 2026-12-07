# 06 — Spesifikasi Aset

> Ditulis **sebelum** mencari aset (sesuai Kebijakan aset di AGENTS.md).
> Tanda sumber: **[USER]** disediakan user · **[CARI]** dicari agent (gratis, lisensi jelas) · **[KODE]** dibuat dari nol hanya jika terpaksa.
> Tidak ada ilustrasi/foto orang atau pasangan (keputusan 14).

## Skala lapisan (z-order)

| Z | Lapisan |
|---|---|
| 0 | Background scene (joglo) — fixed |
| 10 | Pattern/tekstur latar (opsional) |
| 20 | Foreground foliage (pohon/daun, untuk sequence buka) |
| 30 | Konten section |
| 32 | Ornamen botani di dalam section (di belakang teks, di atas bg) |
| 40 | Kupu-kupu (di atas konten) |
| 50 | Floating UI (tombol musik) |
| 90–99 | Loader / cover (overlay) |

## Daftar aset

| ID | Nama | Fungsi | Ukuran / aspect ratio | Format | Z | Transparan | Kata kunci pencarian | Sumber |
|---|---|---|---|---|---|---|---|---|
| A1 | **Joglo / latar utama** | Background scene undangan (fixed) | ≥ 2000×1200 (16:10) + varian potret 1080×1920 (9:16) | WebP | 0 | Tidak | (lihat spesifikasi khusus di bawah) | **[USER]** |
| A2 | Pattern/tekstur latar | Tekstur halus di belakang konten | tileable ± 1024×1024 | WebP/PNG | 10 | Ya (overlay halus) | "seamless floral damask pattern", "batik pattern seamless", "ornamental lattice texture" | [CARI] |
| A3 | Foliage kiri | Daun/pohon yang "membuka" saat sequence | ± 1200×1600, rasio 3:4 | SVG (idealnya) / WebP | 20 | **Ya** | "tropical leaves silhouette", "foliage branch svg", "banana leaf line art" | [CARI] |
| A4 | Foliage kanan | Pasangan cermin A3 | ± 1200×1600, 3:4 | SVG / WebP | 20 | **Ya** | sama seperti A3 | [CARI] |
| A5 | Arch ornamen cover | Bingkai arch cover (tanpa orang) | ± 800×1100, 3:4 | SVG (idealnya) / WebP | 32 | **Ya** | "arch frame botanical svg", "wedding arch outline", "ornamental arch clipart" | [CARI] |
| A6 | Monogram inisial | Opsi komposisi A (inisial "R & N") | vextor/teks | — (render teks pakai font) | 32 | Ya | — | **[KODE]** (teks, bukan aset) |
| A7 | Rangkaian botani arch | Opsi komposisi B (isi arch) | ± 900×1200, 3:4 | SVG / WebP | 32 | **Ya** | "floral bouquet arrangement", "rose peony bouquet clipart", "wreath flowers svg" | [CARI] |
| A8 | Divider botani | Pembatas antar section | ± 1200×260, ± 5:1 | SVG / WebP | 32 | **Ya** | "floral divider line", "botanical divider svg", "vintage flower border" | [CARI] |
| A9 | Buket bunga | Aksen di kartu acara/gift | ± 600×600, 1:1 | SVG / WebP | 32 | **Ya** | "bouquet flowers svg", "roses bunch vintage illustration" | [CARI] |
| A10 | Kupu-kupu | Elemen terbang (4 mobile / 8 desktop) | ± 300×260, ± 8:7 | SVG | 40 | **Ya** | "butterfly side view svg", "moth silhouette", "butterfly line art" | [CARI] dulu, **[KODE]** jika terpaksa |
| A11 | Ikon UI | Amplop, pin maps, Instagram, musik, kado, kalender, parkir, panah | 24×24 tile | SVG | 30/50 | **Ya** | "envelope icon", "map pin icon", "instagram icon", "music note icon", "gift icon" | [CARI] (SVG Repo/OpenClipart) |
| A12 | Placeholder frame | Slot gambar sementara (dev) | mengikuti tiap slot | dirender komponen (tanpa file) | 30 | — | — | **[KODE]** (komponen `ImgFrame`) |

## Spesifikasi khusus — A1 Joglo [USER]

Aset ini kamu sediakan sendiri. Spesifikasi agar cocok dengan palet `/docs/01` §10:

- **Sudut pandang:** eye-level frontal, simetris menghadap bangunan joglo/rumah adat Jawa dari depan; sedikit menunduk sehingga atap terlihat. **Tanpa orang, tanpa kendaraan, tanpa teks.**
- **Latar belakang:** langit lembut / gradasi krem–hijau berkabut, pepohonan samar di kejauhan. Ruang kosong di bagian atas (untuk judul) dan bawah (untuk konten).
- **Resolusi minimal:** 2000×1200 px (lanskap, untuk desktop); ideal 2560×1440. Sediakan juga crop potret **1080×1920** (atau 1200×1600) untuk mobile.
- **Format:** WebP (dari JPG/PNG sumber, kualitas tinggi), atau kirim file sumber dan aku konversi.
- **Gaya:** ilustrasi/lukisan semi-realistis, tone hangat, pencahayaan golden hour, tekstur lembut. Hindari gaya kartun datar dan warna neon.
- **Palet yang diselaraskan:** maroon `#641f2b`, maroon terang `#a53a4b`, blush `#e07385`, ink `#212529`, krem `#f4ecd8`/putih `#ffffff`. Hindari biru/ungu/violet; hijau daun boleh lembut.
- **Komposisi:** bangunan di tengah, foreground rumput/paving, area tengah tetap "aman" saat di-crop potret.
- **Catatan:** pastikan kamu punya hak pakai atas aset ini (foto/ilustrasi milikmu).

## Catatan pencarian (untuk aset [CARI])

- Baca halaman lisensi tiap item; **prioritas CC0/domain publik**. Lisensi ber-atribusi hanya dengan persetujuanmu + dicatat + dikredit di footer.
- Sumber yang dipertimbangkan: Wikimedia Commons, Met Museum Open Access, Smithsonian Open Access, Rijksmuseum, Biodiversity Heritage Library, OpenClipart, SVG Repo, Openverse, Pixabay, Pexels, Unsplash.
- Semua hasil dicatat di `/docs/05-assets-license.md` (file, sumber/URL halaman aset, pembuat, lisensi + URL, tanggal diambil, modifikasi).
- Jika sebuah aset tidak bisa diunduh lewat tool, aku akan berikan daftar URL + folder tujuan untuk kamu unduh manual.
- **Belum ada pencarian/unduhan** yang dilakukan pada fase ini (sesuai instruksimu).
