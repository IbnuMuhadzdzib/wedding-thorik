# 02 — Keputusan Desain

> Keputusan ini mengikat implementasi. Referensi hasil ukur: `/docs/01-reference-analysis.md`.

| # | Topik | Keputusan | Alasan singkat |
|---|---|---|---|
| 1 | Preload | **Loader singkat** yang menunggu aset benar-benar ter-decode. Bagian "wow" ditaruh di sequence setelah klik, bukan di loader | Referensi hanya layar putih pasif; loader singkat mencegah "pop", sementara dampak sinematik lebih terasa saat membuka |
| 2 | Jeda setelah buka | Jeda montase 9 detik referensi **diganti sequence buatan sendiri ±4–5 detik**: pohon/daun membuka → joglo muncul → kupu-kupu masuk. Setelah itu konten langsung bisa di-scroll | 9 detik terlalu lama dan bergantung video berlisensi; sequence sendiri lebih terkontrol dan bisa di-skip |
| 3 | Kupu-kupu | **Cari aset gratis berlisensi jelas lebih dulu** (mis. OpenClipart / SVG Repo / Wikimedia / Openverse); **SVG buatan sendiri hanya jika terpaksa** (tidak ada yang cocok / layer tak bisa didapat, alasannya dicatat). **4 di mobile**, **8 di desktop**. Kepakan sayap via CSS, jalur terbang via GSAP | Referensi menyembunyikan kupu-kupu di dalam video (tidak bisa dipakai); jumlah dibatasi agar 60 fps aman |
| 4 | Gambar | **Aset gratis dari internet berlisensi jelas** (sesuai `/docs/06-asset-spec.md`); **joglo dari user** (placeholder berlabel ukuran sampai aslinya ada). Placeholder dulu untuk sisanya | Aset referensi berlisensi; fokus dulu ke struktur & gerak |
| 5 | Musik | Mulai saat klik **BUKA UNDANGAN**; file milik user atau bebas royalti + tombol toggle | Sesuai perilaku referensi dan aturan autoplay browser |
| 6 | Desktop | Layout **2 kolom** (panel dekor fixed + rel undangan ±400 px), dikerjakan **setelah mobile selesai** | Meniru struktur referensi tanpa menahan progres mobile |
| 7 | Reveal | Dipercepat **±1,2 s**, **one-shot** | Referensi 2 s terasa lambat/kaku |
| 8 | Jumlah elemen reveal | 65 elemen boleh, **asalkan one-shot + IntersectionObserver**. Yang dibatasi adalah animasi yang **berjalan terus-menerus** | Banyak reveal sekali jalan tidak membebani; loop kontinu yang membebani |
| 9 | Komentar/RSVP | **Versi sederhana dulu**: nama (prefill dari `?to=`), konfirmasi kehadiran, ucapan, daftar + pagination. **Like, reply, stiker ditunda** | Menghindari lingkup melebar; cukup untuk MVP |
| 10 | Countdown & kalender | **Countdown: ya.** Add to Calendar via file **.ics** di fase akhir | Countdown inti pengalaman; .ics murah dan tanpa dependensi |
| 11 | Library | **GSAP: ya.** **Lottie: tidak** (untuk sekarang). Library lain wajib izin | GSAP sudah di stack; Lottie menambah berat untuk sekadar burung |
| 12 | Font | **Google Fonts**. **Pinyon Script** dan **Cormorant Infant** boleh langsung. Kandidat pengganti giava & ginger → lihat §Kandidat Font | Font referensi berlisensi; Google Fonts aman & gratis |
| 13 | Data | Semua teks data undangan = **data dummy** dari satu file `src/data/invitation.ts`; tanggal dari **satu nilai ISO**; **tidak ada** data referensi yang disalin | Mencegah kebocoran data orang sungguhan & memudahkan penggantian |
| 14 | Orang dalam visual | **Tidak ada ilustrasi atau foto orang/pasangan** di mana pun (cover, profil, ayat/"with love", dsb.). Diganti ornamen botani/dekoratif. Profil mempelai hanya teks: nama panggilan, nama lengkap, urutan anak, nama orang tua | Menghindari aset berlisensi & soal privasi; menghormati identitas orang nyata |
| 15 | Sourcing aset | Ikuti **Kebijakan aset** di AGENTS.md: urutan (1) aset gratis berlisensi jelas, (2) buatan sendiri hanya jika terpaksa. Prioritas **CC0/domain publik**; lisensi ber-atribusi hanya dengan izin dan dikredit di footer. Semua aset dicatat di `/docs/05-assets-license.md`; spesifikasi ditulis di `/docs/06-asset-spec.md` **sebelum** mencari | Kepatuhan lisensi & ketertelusuran aset |

---

## Kandidat Font (keputusan #12)

Pengganti **giava** (font display nama mempelai, dipakai 40–55 px, weight 500):

| Kandidat | Alasan |
|---|---|
| **Playfair Display** | Serif high-contrast (Didone-ish) paling mendekati karakter "Adi & Yulia" di cover; punya banyak weight + italic |
| **Cormorant Garamond** | Serif elegan & tipis, terasa "undangan klasik"; sangat ringan untuk ukuran besar |
| **DM Serif Display** | Display serif tebal dengan kontras tajam; opsi bila ingin lebih berani dari Playfair |

Pengganti **ginger** (font judul aksen: "WITH LOVE", "TAG US", "WEDDING GIFT", 30–40 px, weight 500):

| Kandidat | Alasan |
|---|---|
| **Marcellus** | Serif kapital rampung & kalem; sangat cocok untuk judul aksen pendek + tracking lebar |
| **Italiana** | Serif tipis elegan bergaya fashion; memberi nuansa mewah seperti referensi |
| **Cinzel** | Roman capitals berkelas untuk label aksen; lebih formal/tegas |

> **Butuh keputusanmu:** pilih 1 untuk giava dan 1 untuk ginger (atau setujui default: **Playfair Display** + **Marcellus**).

---

## Catatan Turunan

- **Tanggal dummy:** minimal 60 hari dari 7 Desember 2026 → pilih **`2027-06-12T09:00:00+07:00`** (contoh; bisa diganti selama ≥ 2027-02-05).
- **DataSource tunggal:** semua komponen (termasuk `/generator`) membaca dari `src/data/invitation.ts`. Tidak ada teks data hardcode di komponen.
- **Konsistensi:** format tanggal/jam & countdown dihitung dari ISO yang sama via `Intl.DateTimeFormat('id-ID')`.

---

## Keputusan Baru (Fase 5c — Koreografi Sinematik)

| # | Topik | Keputusan Baru | Alasan |
|---|---|---|---|
| 16 | Durasi sequence buka | Sequence total **±10 s** (tombol Lewati tetap, mempercepat via `timeScale`). Teks hero muncul **±7 s**, scroll-lock dilepas **±8 s** | Memberi ruang napas untuk fase tutup-buka tirai, zoom-out kamera + paralaks, dan tumbuh bertahap tiap tanaman agar tidak terasa terburu-buru |
| 17 | Kupu-kupu v2 | **6 di mobile**, **10 di desktop** (tetap verifikasi performa CPU 4× dulu; turunkan jika ada frame drop). Dua sayap terpisah (`rotateY`), lintasan noise halus, orientasi ikut kecepatan, selang kepak & meluncur | Lebih alami dan mendekati jumlah kupu-kupu di referensi (`6–8`) |
| 18 | Cover | Cover maroon polos diganti **kartu arch krem berbingkai bunga** (tetap monogram, tanpa ilustrasi orang) | Menyelaraskan transisi visual cover → langit krem referensi |
