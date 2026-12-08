# Proyek: Undangan Pernikahan Digital (Remake)

## Tujuan
Membangun ulang undangan pernikahan digital berbasis Vue dengan pengalaman
preload dan animasi yang setara referensi, ditambah halaman /generator untuk
membuat link undangan per tamu + pesan WhatsApp siap kirim.

## Stack
- Vue 3 + Vite + TypeScript, Vue Router (history mode)
- Animasi: GSAP (timeline). CSS animation hanya untuk efek kecil
- Hosting: Vercel (serverless function di folder /api)
- Komentar tamu: Google Sheets lewat Vercel serverless function
  (service account). Jangan panggil Sheets API langsung dari frontend

## Bahasa
- Balas dalam Bahasa Indonesia santai
- Kode, nama variabel, dan komentar kode dalam bahasa Inggris

## Referensi
- Situs referensi: https://senaraivite.unweb.id/adi-yulia/?to=Keluarga+Salim
- Tidak ada bot detection. Playwright bisa dijalankan headless, viewport
  mobile 390x844, lalu klik tombol "BUKA UNDANGAN"
- Hasil skillui, screenshot, dan frame disimpan di /reference
- Referensi hanya satu URL. Cover berubah jadi isi undangan lewat state,
  bukan lewat pindah halaman
- Token warna dan font diambil dari /docs/01-reference-analysis.md bagian 10
  (hasil ukur). Jangan pakai token dari skill senaraivite-design, karena
  kemungkinan berasal dari halaman yang salah

## Alur kerja (WAJIB diikuti)
1. ANALISIS dulu, tulis hasilnya ke /docs. Jangan menulis kode aplikasi
   selama fase analisis
2. Buat rencana implementasi, tunggu persetujuan saya
3. Implementasi satu fase per sesi, mulai dari preload
4. Setelah tiap fase: jalankan dev server, ambil screenshot Playwright,
   bandingkan dengan referensi, laporkan selisihnya
- Jangan menebak. Jika sesuatu tidak bisa dipastikan dari referensi,
  tulis sebagai asumsi dan tanyakan ke saya

## Aturan animasi
- Hanya animasikan transform dan opacity (hindari width, height, top, left)
- Preload harus menunggu aset benar-benar siap (decode) sebelum animasi mulai
- Wajib ada fallback untuk prefers-reduced-motion
- Batasi jumlah elemen bergerak (misalnya kupu-kupu) di mobile
- Audio baru dimulai setelah klik tombol "Buka Undangan" (autoplay diblokir)

## Prinsip gerak (WAJIB smooth, tidak kaku)
- Semua transisi pakai easing. Masuk: power2/power3/expo `.out`.
  Perpindahan besar: `.inOut`. Linear hanya untuk loop terus-menerus
- Tidak ada perubahan yang "pop" mendadak. Elemen masuk/keluar lewat
  opacity + transform, jangan toggle display tanpa transisi
- Sequence besar (buka undangan) pakai satu GSAP master timeline dengan
  fase yang saling tumpang tindih (overlap), bukan berurutan kaku
- Kelompok elemen pakai stagger
- Reveal scroll: sekali saja (one-shot), sekitar 1,2 s, ease-out, pakai
  IntersectionObserver
- Target 60 fps di HP mid-range. Hanya animasikan transform dan opacity.
  will-change hanya selama animasi berjalan
- Tidak ada layar kosong atau lompatan antar fase (loader -> cover -> buka
  -> konten). Gunakan crossfade
- Nol layout shift. Font di-preload dengan fallback yang metriknya mirip
- Pelepasan scroll-lock setelah buka harus halus, tanpa scroll jump
- Feedback interaksi (hover/press) 150-250 ms
- prefers-reduced-motion: ganti dengan crossfade sederhana

## Kebijakan aset
- **Tidak ada ilustrasi atau foto orang/pasangan** di mana pun (cover,
  profil, section ayat/"with love", dan lainnya). Ganti dengan ornamen
  botani atau elemen dekoratif. Yang tampil hanya teks: nama panggilan dan
  nama lengkap mempelai, serta "putra/putri ke-X dari Bapak ... & Ibu ..."
- Urutan sumber aset: (1) aset gratis berlisensi jelas dari internet,
  (2) buatan sendiri hanya jika terpaksa
- Prioritas lisensi: CC0 / domain publik. Lisensi yang mewajibkan atribusi
  hanya boleh dengan persetujuan saya, dan wajib dicatat serta dikredit di
  footer
- Sumber yang boleh dipertimbangkan: Wikimedia Commons (cek lisensi per
  file), Met Museum Open Access, Smithsonian Open Access, Rijksmuseum,
  Biodiversity Heritage Library, OpenClipart, SVG Repo (cek lisensi per
  item), Openverse, Pixabay, Pexels, Unsplash. Baca halaman lisensinya,
  jangan menebak
- Dilarang: aset situs referensi, Google Images, Pinterest, situs dengan
  lisensi tidak jelas, elemen yang terikat platform (Canva dan sejenisnya),
  tier gratis yang mewajibkan atribusi tanpa persetujuan saya
- Setiap aset non-buatan-sendiri dicatat di /docs/05-assets-license.md:
  file, sumber (URL halaman aset), pembuat, lisensi (URL halaman lisensi),
  tanggal diambil, modifikasi
- Aset buatan sendiri juga dicatat beserta alasan kenapa tidak ada aset
  gratis yang cocok
- Jangan menginstal tool pengolah gambar (penghapus background dll.) tanpa
  izin saya. Jika aset butuh pembersihan, laporkan dulu opsinya
- Sebelum mencari aset, tulis /docs/06-asset-spec.md terlebih dahulu
- Jika sebuah aset tidak bisa diunduh lewat tool saya, berikan daftar URL
  dan folder tujuannya agar diunduh manual
- Joglo: aset disediakan user. Selama belum ada, pakai placeholder
  berlabel ukuran
- Format gambar akhir: WebP atau AVIF (SVG untuk vektor). Tiru struktur,
  urutan, dan teknik animasi referensi, jangan salin asetnya

## Data undangan
- Data mempelai hanya teks: nama panggilan (sementara dari kata pertama nama lengkap, perlu konfirmasi klien), nama lengkap, urutan anak, nama ayah dan ibu (almarhum dimodelkan dengan field `deceased: true` agar tampil `Alm.`). Tidak ada field gambar/foto mempelai
- `src/data/invitation.ts` menyimpan data KLIEN NYATA (typed, dengan interface). Komponen DILARANG menulis teks data secara hardcode. Komponen hanya membaca dari file ini
- `src/data/invitation.example.ts` menyimpan data fiktif contoh untuk template, demo, dan pengujian. Jangan menyalin data apa pun dari situs referensi
- Jam (`startTime`/`endTime`) bersifat opsional. Jika kosong, tampilkan hanya tanggal (tanpa `00.00 WIB`) dan countdown menargetkan awal hari itu pukul 00:00 WIB (`+07:00`). Nama hari dan format tanggal/jam dibuat dari nilai ISO lewat `Intl.DateTimeFormat('id-ID')`, bukan diketik manual
- Countdown berjalan otomatis menuju akad sampai lewat, lalu menuju resepsi, lalu ucapan terima kasih (tanpa angka negatif), dengan label sesuai tujuan
- Link Google Maps dibangun dari alamat memakai `https://www.google.com/maps/search/?api=1&query=` + `encodeURIComponent(nama tempat + alamat)`, jangan membuat place ID atau URL karangan
- Section atau fitur tanpa data dinonaktifkan (`enabled: false` atau field opsional dikosongkan) dan layout harus tetap rapi saat ada section mati
- Jangan menyalin NILAI data asli (nama, alamat, rekening) ke `/docs`, pesan commit, atau log
- Nama tamu bukan bagian `invitation.ts`. Ia berasal dari query `?to=`, dengan fallback `"Bapak/Ibu/Saudara/i"` jika kosong
- Pesan WhatsApp di `/generator` membaca nama mempelai dan tanggal dari `src/data/invitation.ts`
- Jalankan `npm run check:data` bersama `npm run check:assets` sebelum deploy

## Aturan keamanan
- Nama tamu dari URL ditampilkan lewat interpolasi {{ }}, dilarang v-html
- Gunakan query string ?to=Nama+Tamu dan encode dengan URLSearchParams
- Validasi dan batasi panjang input komentar di serverless function
- Kredensial Google hanya di environment variable Vercel, jangan di repo
- Tambahkan honeypot dan rate limit sederhana untuk komentar

## Struktur target
- / : undangan (cover, preload, section isi)
- /generator : pembuat link dan pesan WhatsApp
- /api/comments : baca dan tulis komentar ke Google Sheets
- vercel.json : rewrite agar route SPA tidak 404 saat refresh

## Gaya kode
- Vue 3 Composition API dengan script setup
- Komponen kecil, satu tanggung jawab
- Tidak ada library baru tanpa izin saya

## Keputusan desain
Semua keputusan desain yang disepakati ada di /docs/02-decisions.md.

## Status data klien
Status kelengkapan field dan daftar konfirmasi klien ada di
/docs/04-data-status.md (tanpa menyalin nilai data asli).