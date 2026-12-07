# 01 — Analisis Referensi: senaraivite (Adi & Yulia)

> Fase ANALISIS. Tidak ada kode aplikasi yang ditulis. Hanya observasi + dokumentasi.

## Meta

| Item | Nilai |
|---|---|
| URL yang benar | `https://senaraivite.unweb.id/adi-yulia/?to=Keluarga+Salim` |
| URL yang diberikan di brief | `https://senaraivite.unweb.id/adi-yulia/to=Keluarga+Salim` → **redirect ke `/` (homepage)**. Tanpa `?` halaman undangan tidak ditemukan. |
| Tanggal capture | 2026-12-07 |
| Alat | Playwright MCP (Chromium), CDP + instrumentasi in-page |
| Viewport utama | mobile `390 x 844` |
| Viewport tambahan | desktop `1280 x 800` |
| Bot detection | **TIDAK memblokir** (run headed/headless MCP lolos, HTTP 200) |
| Wadah artefak | `/reference/frames`, `/reference/sections`, `/reference/desktop` |

Legenda: **[F]** = fakta terukur, **[A]** = asumsi/tidak dapat dipastikan.

---

## 1. Ringkasan Teknik

**[F]** Situs ini adalah WordPress tunggal (single post) yang dirender dengan **Elementor** + tema/plugin undangan (`weddingsaas`/`weddingpress`, `eltemplate`). Sebagian besar "animasi" bukan ditulis tangan, melainkan menggabungkan 4 mekanisme:

1. **CSS transition bertanda kelas `.active`** (sistem reveal kustom milik tema). Ada fungsi global `revealElements()` yang dipanggil `window.addEventListener("scroll", ...)`, menambahkan/menghapus kelas `.active` pada elemen berkelas `fade-in`, `muncul-atas/bawah/kiri/kanan`, `zoom-in/out` (+ varian `*2`). Nilai `transition: 2s` (transform + opacity). **Ini mekanisme scroll-reveal utama.** **[F]**
2. **Animasi entrance Elementor** (`elementor-invisible` + `animated-slow`/`animated <nama>`), dipicu engine Elementor saat masuk viewport. **[F]**
3. **Lottie** (3 player, `bird-hitam.json`) = burung. **[F]**
4. **Video background** (`Java-Heritage-2-HD.mp4`) sebagai latar; kupu-kupu ada **di dalam video**. **[F]**

**[F]** Tidak ada GSAP / ScrollTrigger / AOS / anime.js / Framer Motion. Global yang ada hanya `jQuery`, `Swiper`, `lottie`, `bodymovin`.

**[F]** **Tidak ada preloader beranimasi** (tidak ada spinner/progress bar). Layar putih 0–1,8 detik murni fase loading halaman (CSS/JS/font). Elemen loader yang ada hanya `.button-loader` (untuk tombol submit RSVP).

**[F]** Ada **smooth-scroll kustom** (bukan CSS): klik anchor `#...` dianimasikan `requestAnimationFrame` dengan `easeInOutCubic`, **durasi 2500 ms**.

---

## 2. Inventaris Aset

**[F]** Total resource ter-load: **250** entri (`performance.getEntriesByType("resource")`).

| Jenis | Jumlah | Catatan |
|---|---|---|
| Gambar `webp` | 112 | termasuk banyak stiker ucapan (200x200) |
| `svg` | 21 | ikon + stiker |
| `woff2` (font) | 21 | puluhan family display dimuat (lihat §9) |
| `js` | 33 | jQuery, Elementor, WP, plugin undangan, `browser-image-compression` |
| `css` | 55 | |
| `mjs` | 5 | |
| Lain (`n/a`) | 3 | |

**[F]** `<img>` di DOM: **174** elemen. Aset penting tema:

| Aset | Peran |
|---|---|
| `.../2026/03/tema-3-ccover-buka-undangan-*.webp` | background kartu cover |
| `.../2026/03/tema-3-fallback-*.webp` | background section (fallback tema) |
| `.../2026/03/bunga-tema-2-*.webp` (1080x338) | rangkaian bunga pembatas section |
| `.../2026/07/Velvet-Garden-Bunga.webp` (650x750) | buket bunga |
| `.../user/4375/387126/Syari-6-cover/cpp/cpw-*.webp` | ilustrasi pasangan (cover + profil) |
| `.../2024/12/bird-hitam.json` | Lottie burung (3x) |
| `assets.inviee.id/motion/Java-Heritage-2-HD.mp4` | video background (natural 608x1081) |
| `assets.inviee.id/Rey-Mbayang-Di-Sepertiga-Malam-New-.mp3` | musik latar |
| `ui-avatars.com/api/?...` | avatar komentar (eksternal) |

**[F]** Semua aset visual milik referensi (lingkungan `hi.inviee.id` / `assets.inviee.id`). **Tidak boleh disalin** ke `/src` (aturan lisensi di AGENTS.md). Catat hanya struktur/tipenya.

**[F]** Format gambar: **hampir seluruhnya WebP + SVG**. Tidak ditemukan AVIF. Ada PNG eksternal kecil (logo bank `app.inviee.id/...BCA.png`).

---

## 3. Timeline Preload (per detik, mobile 390x844)

**[F]** Angka dari `performance.timing` + MutationObserver pada satu run (bisa bervariasi tergantung jaringan):

| Waktu | Peristiwa |
|---|---|
| t ≈ 0 | `goto` (waitUntil `commit`). Layar putih. |
| t ≈ 1,73 s | `responseEnd` (HTML selesai diterima) |
| t ≈ 1,80 s | `DOMContentLoaded` (`interactive`). **Cover-lock dipasang**: `window.scrollTo(0,0)`, `body { overflow:hidden; height:100vh }`, `#btn-hide` & `#amplop` `display:none`, `html { scroll-behavior:auto !important }` |
| t ≈ 1,90 s | 3 player **Lottie** disuntik (svg `bird-hitam`) |
| t ≈ 2,02 s | `window load` (`complete`). `<video>` background ditambahkan; script menghapus atribut `autoplay` |
| t ≈ 2,27 s | Item **komentar** disuntik async ke DOM |
| t ≈ 2,2 – 2,6 s | Cover terlihat penuh & stabil |
| 0 – ~1,8 s | **Layar putih polos** (tanpa UI preloader) |

**[F]** Tidak ditemukan `preload` / `spinner` / `splash` / progress bar di HTML. **[A]** "Preload" yang dimaksud brief kemungkinan = fase layar putih + penguncian scroll sampai aset siap, bukan animasi preloader khusus.

**Frame tersimpan:** `/reference/frames/pre-00.png` … `pre-25.png` (26 frame, tiap ~220 ms; frame awal lambat karena overhead screenshot Playwright) + `/reference/frames/cover-full.png` (cover matang).

**[A]** Catatan keterbatasan: screenshot pertama Playwright memakan ~1,6 s, jadi resolusi visual 0–1,6 s tidak terekam rapi; timeline akurat diambil dari `performance.timing` + MutationObserver, bukan dari frame.

---

## 4. Transisi "BUKA UNDANGAN"

**[F]** Tombol: `#tombol-buka` (berisi `a.elementor-button` "BUKA UNDANGAN", ikon amplop). Cover: `#section-cover` (z-index **9999**).

**[F]** Handler (inline script, verbatim dari situs):

```js
function bukaUndangan() {
  document.body.style.overflow = "";
  document.body.style.height = "";
  enableScrolling();                       // window.onscroll = null
  if (kolomPertama) {
    const delay = parseInt(kolomPertama.dataset.delayTime, 10) || 0;  // = 9000
    setTimeout(() => { kolomPertama.style.display = "flex"; }, delay);
  }
  if (video) { try { video.currentTime = 0; } catch (e) {} video.play().catch(()=>{}); }
  sectionCover.classList.add("cover-exit");
  sectionCover.addEventListener("animationend",
    () => { sectionCover.style.display = "none"; }, { once: true });
}
```

**[F]** Urutan yang terukur saat klik (frame `/reference/frames/open-00..45.png`, probe tiap 240 ms):

| t setelah klik | Yang terjadi |
|---|---|
| 0 ms | `#song` mulai `play()` (dari `paused:true` → `false`), volume berjalan; `#video` play dari `currentTime=0`; `body` scroll dibuka |
| 0 – ~1,0 s | `#section-cover` dapat kelas `.cover-exit`. Animasi CSS `coverExit` **opacity 1→0 selama 1,2 s ease-in-out**; pada saat sama `position:absolute; inset:0; pointer-events:none` |
| ~1,06 s | `animationend` → `#section-cover { display:none }` |
| 0 – ~8,9 s | Terlihat **video montase** (joglo Jawa + kupu-kupu). `.kolom-pertama` masih `display:none` |
| ~8,9 s | `.kolom-pertama` `display:flex` (ini isi undangan). `data-delay-time="9000"` **[F]** |

**Musik:** **[F]** Ya, musik mulai tepat saat klik (bukan sebelum). Autoplay diblokir sebelum klik, sesuai `WdsAudio.autoplay=false`. Ada tombol toggle melayang (lihat §7).

**Ringkas animasi buka:** klik → musik & video mulai → cover fade 1,2 s → **jeda montase ~9 s** → kolom isi undangan muncul.

---

## 5. Daftar Section

**[F]** Tinggi dokumen mobile ≈ **10.842 – 11.620 px** (bervariasi karena state). Urutan section + `y` (offset dari atas, setelah dibuka):

| # | Section | Ringkasan isi | y (px) |
|---|---|---|---|
| — | **Cover** (overlay z9999) | Arch bunga, ilustrasi pasangan, "THE WEDDING OF / Adi & Yulia", "Kepada Yth…", **nama tamu**, tombol BUKA UNDANGAN | 0 |
| 1 | **Hero / Opening** | Video joglo + "THE WEDDING OF", "Adi", "&", "Yulia", `#ToHaveAndToHoldAY #SakinahBersama`, tanggal `29 . 11 . 2026` | ~89–346 |
| 2 | **WITH LOVE + Ayat** | Ilustrasi wayang pasangan + QS. Ar-Rum : 21 | ~1135–1532 |
| 3 | **We Are Getting Married** | Doa + profil kedua mempelai (foto, nama, orang tua, tombol Instagram `tama_a.21`) | ~2.000–3.300 |
| 4 | **Save The Date** | Kalender countdown (Hari/Jam/Menit/Detik), teks undangan, tombol **Add to Calendar** | ~3.800–4.560 |
| 5 | **Akad Nikah** | Kartu: MINGGU, 29 NOVEMBER 2026, 09.00 WIB, MASJID AT-TAUFIQUL MUBAROK, alamat, tombol **Google Maps** | ~4.474 |
| 6 | **Resepsi — Sesi 1** | Kartu: 13.00–17.00 WIB, Kediaman Mempelai Wanita, Google Maps | ~5.230 |
| 7 | **Resepsi — Sesi 2** | Kartu: 18.30–21.00 WIB, alamat sama, Google Maps | ~5.980 |
| 8 | **TAG US** | Ajakan tag IG (`yuliafardilia26`, `tama_a.21`) | ~6.778 |
| 9 | **Wedding Gift** | Kartu rekening/e-wallet, tombol **KIRIM KADO**, tombol **Copy** | ~7.056 |
| 10 | **Doa Untuk Pengantin** | Doa Arab (`بارك الله لك…`) + transliterasi & arti | ~7.394 |
| 11 | **Informasi Parkir** | Info area parkir | ~7.755 |
| 12 | **RSVP & Wishes** | Judul, **jumlah ucapan** ("32 Ucapan"), form (Nama, Konfirmasi Kehadiran, Ucapan, stiker), daftar komentar + pagination | ~8.166 |
| 13 | **Closing** | "Suatu kebahagiaan & kehormatan…" + "Adi & Yulia" | ~10.164 |
| 14 | **Footer** | Logo SENARAI VITE, "Made with ♥ by SENARAIVITE" | ~10.275+ |

**Frame:** `/reference/sections/sec-00.png` … `sec-15.png` (scroll tiap 760 px).

---

## 6. Katalog Animasi

**[F]** Sistem reveal:

| Kelas | Properti awal → akhir | Durasi | Easing | Delay | Pemicu |
|---|---|---|---|---|---|
| `.fade-in` | `opacity 0 → 1` | `2s` | `ease-in-out` | 0 | scroll |
| `.muncul-atas` | `translateY(6rem) scale(.93) → 0 / 1`, `opacity 0 → 1` | `2s` | default (`ease`) | 0 | scroll |
| `.muncul-bawah` | `translateY(-6rem) scale(.93) → 0 / 1` | `2s` | `ease` | 0 | scroll |
| `.muncul-kiri` | `translateX(-6rem) scale(.93) → 0 / 1` | `2s` | `ease` | 0 | scroll |
| `.muncul-kanan` | `translateX(6rem) scale(.93) → 0 / 1` | `2s` | `ease` | 0 | scroll |
| `.zoom-in` | `scale(.5) → 1`, `opacity 0 → 1` | `2s` | `ease` | 0 | scroll |
| `.zoom-out` | `scale(1.5) → 1`, `opacity 0 → 1` | `2s` | `ease` | 0 | scroll |
| `*2` (varian) | sama seperti di atas | `2s` | `ease` | **+0.1s** | scroll |

**[F]** Trigger reveal: `element.getBoundingClientRect().top < window.innerHeight - 50` → tambah `.active`; keluar → hapus `.active` (jadi **bisa berulang** saat scroll naik/turun). Bukan IntersectionObserver.

**[F]** Jumlah elemen reveal di DOM: **65** (dicapai bertahap seiring scroll: 0 → 65). Ini termasuk banyak (`sekitar batas "batasi elemen bergerak di mobile"` di AGENTS.md — perlu ditinjau).

**[F]** Animasi lain yang aktif (dari `document.getAnimations()` saat idle):

| Nama | Target | Durasi | Iterasi | Catatan |
|---|---|---|---|---|
| `coverExit` | `#section-cover.cover-exit` | 1.2s | 1 | fade cover saat buka |
| `spin` | `span.button-loader` | 1s linear | ∞ | spinner tombol form |
| `fadeIn` | `div#comment-item-*` | 500ms linear | 1 | masuknya item komentar |
| `blinkAnimation` | `div.elementor-element-7b2afa79` | 2s linear | ∞ | kedip (perlu verifikasi targetnya saat implementasi) |

**[F]** `elementor-invisible`: **25** elemen di HTML server (6 bertanda `animated-slow`, sisanya kelas animasi ditambahkan runtime oleh Elementor). Ini jalur entrance kedua.

**[F]** Countdown: widget `wpkoi-elements-countdown` (JS plugin, bukan animasi, tapi memperbarui angka).

**[A]** Durasi reveal `2s` + delay `0.1s` terasa lambat; kemungkinan memang disengaja untuk efek sinematik. Jangan diasumsikan harus sama persis sebelum disepakati.

---

## 7. Kupu-kupu dan Musik

### Kupu-kupu / elemen terbang

**[F]** **Tidak ada** aset kupu-kupu terpisah di DOM (tidak ada elemen dengan `kupu`/`butterfly` di id/class/src; pencarian hanya menemukan `bunga`/flower). Kupu-kupu **ada di dalam video background** `Java-Heritage-2-HD.mp4` — pada frame `open-10` (≈ t 2,5 s) kupu-kupu di kiri-bawah, pada `open-37` (≈ t 9 s) di tengah. **[A]** Karena tidak ada sprite/SVG/GIF/Lottie kupu-kupu, paling mungkin ia bagian dari isi video.

**[F]** Elemen terbang yang memang aset terpisah: **3 instance Lottie** memakai `bird-hitam.json` (burung hitam). Posisi: satu di area atas (`y≈84`, 390x220, z=1), satu di `y≈10814` (347x195, z=1), satu berukuran 0x0 (kemungkinan tersembunyi/desktop-only). Terlihat 2 burung kecil di atas judul hero (frame `open-37`/`open-45`).

**[A]** Jika target kita ingin "kupu-kupu" seperti instruksi AGENTS, kemungkinan kita perlu membuat aset kupu-kupu sendiri (tidak meniru video berlisensi) dan membatasinya di mobile.

### Musik

**[F]** Sumber: `#song` → `https://assets.inviee.id/Rey-Mbayang-Di-Sepertiga-Malam-New-.mp3`, `loop`. Config `WdsAudio = { autoplay:false, audio_start:"", audio_end:"" }`.

**[F]** Struktur: `#wds-audio-box` (`display:none !important`) berisi `<audio id="song">` + script `#wds-audio-js`. Kontrol UI: tombol melayang `position:fixed`, kanan-bawah (z-index **9998**), berisi `#wds_audio_play` / `#wds_audio_pause` (ikon `fas fa-music`). **[F]** Musik mulai otomatis **saat klik BUKA UNDANGAN** (terukur `paused: true → false`).

---

## 8. Form Komentar / RSVP

**[F]** Root: `.ev-rsvp-wrapper` → `.ev-rsvp-form` + `.ev-rsvp-list-wrapper`. Judul: "RSVP & Wishes" + "Ucapan Selamat, Doa, & Konfirmasi Kehadiran". Counter: `.ev-rsvp-count` ("32 Ucapan").

**[F]** Field form:

| Elemen | id/name | Tipe | Placeholder | Wajib | Catatan |
|---|---|---|---|---|---|
| Nama | `#author` / `author` | text | "Nama Lengkap" | ya | **prefilled nama tamu** = "Keluarga Salim" |
| Kehadiran | `.ev-rsvp-attendance-button` | tombol grid | — | — | 3 status: `attendance-present`, `attendance-notsure`, `attendance-notpresent` |
| Ucapan | `#comment` / `comment` | textarea | "Tulis Ucapan & Doa Terbaikmu" | tidak | |
| Stiker | `#ev-rsvp-sticker-trigger` | button | — | — | membuka modal stiker |
| Submit | `#submit` `.ev-rsvp-submit-button` | submit | — | — | |

**[F]** Fitur lain: modal balas (`.ev-rsvp-reply-modal-overlay`, z9999) dan tombol **like** (`.ev-rsvp-like-button`) per komentar; tombol **reply** (`.ev-rsvp-reply-button`).

**[F]** Daftar komentar: `.ev-rsvp-comment-item-wrapper` (avatar `ui-avatars`, author, tag status `status-present`/`status-notsure`/`status-notpresent`, isi). **10 komentar per halaman** (config `jPagesNum:10`, `textCounterNum:500`, `thanksComment`, `duplicateComment`) + pagination (`.ev-rsvp-pagination-nav`). Data via **AJAX WP** `admin-ajax.php` (nonce), bukan REST.

**[F]** Ada form lain `.wdp-form` (input `wdp-form-nama` "Full Name" wajib + hidden `wdp-form-jumlah/pesan/option`) — kemungkinan form gift/kado.

**[A]** Honeypot/rate-limit/validasi sisi server: **tidak terverifikasi** dari luar. AGENTS.md tetap mewajibkannya di implementasi kita.

---

## 9. Perilaku Responsif

**[F]** Mobile (390): satu kolom penuh; cover + isi mengisi viewport (390x844).

**[F]** Desktop (1280): **layout dua kolom 50/50** dari Elementor:

| Kolom | Lebar | Isi |
|---|---|---|
| Kiri | ~889 px | Panel dekoratif (art joglo Jawa + judul "THE WEDDING OF Adi & Yulia / 29.11.2026") — **statis** |
| Kanan | ~381 px | Rel undangan (cover → isi). Cover **hanya menutupi rel kanan** (x 896–1280), bukan seluruh layar |

**[F]** Ada satu `.elementor-top-section` ber-`position: fixed` (`z-index:99`, 0,0,1270x800) yang jadi lapisan latar tetap; konten rel kanan ber-scroll di atasnya (terverifikasi: scroll ke y=5000, panel kiri tetap, rel kanan berganti section). Scrollbar di rel kanan.

**[F]** Di desktop, mengklik BUKA UNDANGAN tetap menjalankan alur yang sama (fade cover + jeda montase + munculnya `.kolom-pertama`). `.kolom-pertama` di desktop = `[889,0,381,510]`.

**[F]** Breakpoint (dari stylesheet, banyak): 300/479/480/500/575/576/600/639/640/767/768/782/900/959/960/990/991/992/1024/1025/1199/1200/1399/1400/1599/1600 px (campuran Elementor + Bootstrap). **[A]** Implementasi kita cukup pakai breakpoint sendiri (mis. 640/1024) kecuali kamu minta setara.

**[F]** Sedikit overflow horizontal di desktop (`scrollWidth 1270` vs `innerWidth 1280` → 10 px off, kemungkinan padding). **[A]** Bukan bug fatal, tidak perlu ditiru.

---

## 10. Token Warna & Tipografi

**[F]** Warna kunci (hasil komputasi):

| Peran | Nilai | Contoh |
|---|---|---|
| Maroon utama tema | `#641f2b` (rgb 100,31,43) | background section (Save The Date dsb.) |
| Maroon terang (gradien tombol) | `#a53a4b` | `linear-gradient(225deg,#641f2b,#a53a4b)` |
| Radial blush (kartu dalam cover) | `#e07385 → #a53a4b` | `radial-gradient` |
| Teks gelap | `#212529` | body |
| Latar dasar | `#ffffff` | body bg |
| Teks tombol | `#ffffff` | |

**[F]** Tipografi terukur (family aktual yang dipakai di halaman, bukan daftar font yang di-load):

| Peran | Font | Size | Weight | Contoh |
|---|---|---|---|---|
| Nama mempelai (display) | **giava** | 40–55 px | 500 | "Adi & Yulia" |
| Nama mempelai besar (closing) | **giava** | 50 px | 500 | "Adi & Yulia" |
| Label kecil | **Poppins** | 16 px | 500 | "THE WEDDING OF" |
| Teks kecil / caption | **Poppins** | 12–13 px | 400 | teks undangan, tombol "Buka Undangan" |
| Nama tamu | **Poppins** | 20 px | 400 | "Keluarga Salim" |
| Judul aksen | **ginger** | 30–40 px | 500 | "WITH LOVE", "TAG US", "WEDDING GIFT" |
| Judul acara | **Pinyon Script** | 40 px | 500 | "Akad Nikah", "Resepsi" |
| Tanggal | **Cormorant Infant** | 18–24 px | 700 | "29 NOVEMBER 2026" |
| Ayat/doa | **analogue** | 18–20 px | 400–500 | QS. Ar-Rum, doa Arab |
| Buttons | **Poppins**/Open Sans | 13–14 px | 400–600 | "Google Maps", "Add to Calendar" |
| Body default | `system-ui, Segoe UI, Roboto…` | 16 px | 400 | fallback |

**[F]** Puluhan family display **di-load**: `newyork, edensor-free, gabish…, giava, ginger, satisfy, history, romland, analogue, Pinyon Script, Cormorant Infant, Playfair Display, DM Sans, Poppins, Open Sans, Roboto, …` (~40 family). **[A]** Tidak semua dipakai; ini karena tema menyediakan banyak opsi font.

> **Penting untuk implementasi:** skill `senaraivite-design` memberi token warna/font yang **berbeda** (mis. `#343a40`, `#ffcc00`, "element-pack"/"Roboto"). Token itu **tidak cocok** dengan hasil ukur di sini. Prioritaskan **hasil ukur** di tabel ini. Lihat §12.

---

## 11. Cakupan Skill vs Realita

**[F]** Ringkasan ketiga skill yang dibaca:

| Skill | Isi | Cakupan untuk proyek ini |
|---|---|---|
| `senaraivite-design` | Token warna/font/spacing, komponen (card/button/modal), breakpoint, screenshot scroll, "animation stack" (Lottie/WAAPI), CSS keyframes | Memberi **token & struktur**, tapi **banyak data tidak akurat** untuk halaman ini (lihat §12) |
| `design-taste-frontend` | Art direction umum (anti-slop), alur run, inspector, house rules | Berguna untuk gaya/estetika umum, **bukan** untuk replikasi undangan |
| `web-design-guidelines` | Cek kepatuhan Web Interface Guidelines via fetch guideline | Berguna sebagai **checklist review** nanti, bukan acuan animasi |

**[F]** Yang **sudah** dicakup `senaraivite-design`: palet, type scale, komponen, shadow, z-index, breakpoint, screenshot homepage/scroll, deteksi Lottie/WAAPI, daftar keyframes (sebagian besar `swal2-*` = SweetAlert2, tidak relevan).

**[F]** Yang **BELUM** dicakup `senaraivite-design` (dan barulah diukur di dokumen ini):
- Mekanisme **preload & cover-lock** sebenarnya (layar putih + `body overflow hidden` + `height:100vh`).
- **Transisi BUKA UNDANGAN** (`cover-exit`, fade 1.2 s, jeda montase 9 s).
- Sistem **reveal kustom** (`.active`, `revealElements`, `2s`, `+0.1s`).
- **Urutan section isi** undangan ini (skill hanya menyebut "Hero/Navigation/Faq/Cards" generik).
- **Kupu-kupu** (ternyata di dalam video) dan **burung** Lottie.
- **Detail form RSVP/komentar**, countdown, musik.

---

## 12. Asumsi

1. **[A]** Angka waktu (DCL 1,8 s, load 2,0 s, jeda 9 s) bergantung jaringan; untuk implementasi pakai prinsip, bukan angka mutlak.
2. **[A]** Jembatan "0–1,8 s layar putih" = fase loading; tidak ada UI preloader. Bila brief ingin preloader bercerita (progress/decode), itu **tambahan** dari kita, bukan replikasi.
3. **[A]** Kupu-kupu ada di dalam video (tidak ada aset terpisah). Video berlisensi → **tidak boleh disalin**.
4. **[A]** Token warna/font dari skill `senaraivite-design` kemungkinan hasil analisis generik kategori, bukan halaman ini.
5. **[A]** Panel kiri desktop "statis" di atas lapisan fixed; belum diuji deep-link/refresh di tengah halaman.
6. **[A]** Countdown `wpkoi` dan logika puzzle tanggal (mis. 29.11.2026) belum ditelusuri detail JS-nya.

---

## 13. Pertanyaan Terbuka (butuh keputusanmu)

1. **Preload:** mau meniru apa adanya (layar putih singkat + cover-lock saja), atau membangun **preloader bercerita** (progress/aset decode) sesuai semangat AGENTS.md? (AGENTS.md bilang "preload harus menunggu aset benar-benar siap", sedangkan referensi tidak punya UI preloader.)
2. **Jeda montase 9 detik** setelah buka: tiri persis, dipersingkat, atau dihilangkan?
3. **Kupu-kupu:** kita buat aset sendiri (SVG/Lottie) karena referensi menyembunyikannya di video? Berapa jumlah maksimum di mobile?
4. **Gambar pasangan & bunga:** pakai placeholder / aset buatan sendiri? Ada aset milikmu yang siap dipakai?
5. **Musik:** pakai file milikmu? Musik mulai otomatis saat klik (seperti referensi) — setuju?
6. **Desktop:** tiru layout 2 kolom (panel dekor statis + rel undangan), atau cukup 1 kolom responsif?
7. **Reveal:** tiri `2s` + varian `+0.1s` (lambat), atau dipercepat?
8. **Jumlah elemen reveal (65)** jelas besar untuk mobile; kita batasi? Berapa target?
9. **Form komentar/RSVP:** endpoint kita `/api/comments` (Google Sheets). Referensi punya like/reply/stiker — mau ditiru semua, atau versi sederhana dulu?
10. **Countdown & Add to Calendar:** dibutuhkan di versi kita?
11. **Izin library:** boleh pakai GSAP (sudah di stack) + mungkin Lottie untuk burung/kupu-kupu? Ada library lain yang kamu larang?
12. **Font:** referensi pakai giava/ginger/Pinyon Script (berlisensi). Pakai Google Fonts gratis sebagai pengganti, atau ada font pilihanmu?

---

## 14. Artefak

```
/reference/
  frames/    pre-00..pre-25.png, cover-full.png, open-00..open-45.png
  sections/  sec-00..sec-15.png
  desktop/   d-cover.png, d-open-1s.png, d-open-11s.png, d-scroll-5000.png
/docs/
  01-reference-analysis.md   ← dokumen ini
```

> Semua analisis di atas bersifat read-only terhadap situs referensi. Tidak ada file aplikasi yang dibuat/diubah.
