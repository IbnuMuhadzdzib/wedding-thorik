# Undangan Pernikahan Digital

Remake undangan pernikahan digital berbasis Vue 3 + Vite + TypeScript, dengan
animasi GSAP, plus halaman `/generator` untuk membuat link undangan per tamu dan
pesan WhatsApp siap kirim.

## Perintah

```bash
npm install
npm run dev       # dev server
npm run build     # type-check + build produksi
npm run preview   # pratinjau hasil build
```

## Struktur singkat

```
src/
  data/invitation.ts   # satu sumber data undangan (dummy dulu)
  styles/tokens.css    # token warna & font (dari docs/01 bagian 10)
  styles/base.css      # reset + default elemen
  utils/datetime.ts    # format tanggal/jam via Intl 'id-ID'
  router/              # rute / dan /generator
  views/               # HomeView (placeholder), GeneratorView (placeholder)
api/                   # serverless function (menyusul: /api/comments)
docs/                  # analisis, keputusan, rencana, checklist data
reference/             # screenshot & frame referensi
```

## Aturan

Lihat `AGENTS.md`. Ringkasnya: hanya GSAP (+ Vue Router) yang diizinkan tanpa
izin tambahan, data undangan memakai dummy dulu, jangan menyalin aset/data dari
situs referensi, dan animasi harus smooth (transform/opacity, easing, 60 fps).
