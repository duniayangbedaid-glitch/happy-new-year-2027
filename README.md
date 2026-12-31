# Happy New Year 2027 — Midnight Luxury Edition (v2.0)

Website interaktif perayaan Tahun Baru 2027 dengan arsitektur modular, **Dark/Light Mode**, **PWA offline-ready**, **SEO & JSON-LD**, **CSP & validasi input**, **Core Web Vitals monitoring**, **bundling & minifikasi** otomatis, serta siap deploy ke **GitHub Pages**, **Cloudflare Pages**, atau **Netlify**.

## Pembaruan Utama (v2.0)
- **Layout & Desain**: CSS Grid & Flexbox mobile-first, hierarki visual tegas, whitespace terukur, palet warna terbatas (primer, aksen, netral), **3 jenis font** (`Cinzel`, `Plus Jakarta Sans`, `JetBrains Mono`) dengan `line-height: 1.65`, dan dukungan **Dark/Light Mode** (`prefers-color-scheme` + tombol toggle manual).
- **Navigasi & Aksesibilitas (a11y)**: Skip link, breadcrumb dinamis saat scroll, menu mobile dengan `aria-expanded`/`aria-controls`, ring `:focus-visible`, ARIA label/role lengkap, dan `prefers-reduced-motion`.
- **Loading State & Error Handling**: Shimmer skeleton placeholders untuk Dinding Harapan & Jam Dunia, validasi form inline (`role="alert"`) + sanitasi input, serta global runtime error handler.
- **Komponen Reusable & Asisten Personalisasi**: `js/components.js` untuk kartu ucapan/resolusi/kapsul/jam dunia, serta **Asisten Ide 2027** (`js/assistant.js`) offline-first untuk rekomendasi ucapan & resolusi sesuai kategori dan nada (`Hangat`, `Ambisius`, `Tenang`).
- **Optimasi Performa & Gambar**: Gambar Open Graph WebP responsif (`srcset` 640w & 1200w) + PNG fallback, `loading="lazy"`, `decoding="async"`, `content-visibility: auto`, debounce pencarian, dan `build.mjs` untuk bundling + minifikasi dengan content hash.
- **SEO & Struktur Data**: Semantic HTML5 (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`), Open Graph, Twitter Card, Schema.org **JSON-LD**, `sitemap.xml`, dan `robots.txt`.
- **Keamanan, PWA & Reliabilitas**: Content Security Policy (`<meta>` & `_headers`), header HTTPS/HSTS & caching CDN di `_headers`, `manifest.webmanifest` lengkap dengan ikon PNG 192×192 & 512×512, Service Worker (`sw.js`) untuk offline mode, tombol **Backup/Pulihkan JSON**, dan modal **Core Web Vitals (LCP/CLS/INP) & Feedback**.

## Struktur Folder
```text
├── index.html
├── build.mjs
├── manifest.webmanifest
├── sw.js
├── sitemap.xml
├── robots.txt
├── _headers
├── .nojekyll
├── .github/workflows/deploy.yml
├── assets/
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── og-preview.png
│   ├── og-preview-640.webp
│   └── og-preview-1200.webp
├── css/
│   ├── variables.css
│   ├── base.css
│   ├── components.css
│   └── sections.css
└── js/
    ├── utils.js
    ├── components.js
    ├── telemetry.js
    ├── audio.js
    ├── fireworks.js
    ├── countdown.js
    ├── wishes.js
    ├── goals.js
    ├── assistant.js
    └── app.js
```

## Build Produksi (Bundling & Minifikasi)
Jalankan dengan Node.js 18+:
```bash
node build.mjs
```
Hasil build produksi (CSS/JS tergabung, terminifikasi, dengan hash cache-busting) dibuat di folder `./dist`.

## Cara Deploy ke GitHub Pages
1. Ekstrak seluruh isi file ZIP ini ke repositori GitHub.
2. Ganti `https://example.com/` di `sitemap.xml` dan `robots.txt` dengan URL publik situsmu.
3. Push ke branch `main`. Workflow `.github/workflows/deploy.yml` otomatis menjalankan `node build.mjs` dan men-deploy `./dist`.
4. Di GitHub → **Settings** → **Pages**, pastikan **Enforce HTTPS** aktif.

## Checklist Uji Pengguna & Monitoring Produksi
- Gunakan modal **Performa & Feedback** di footer untuk mencatat rating pengguna dan memantau `LCP`, `CLS`, `INP`, serta error runtime lokal.
- Untuk monitoring eksternal di produksi, sambungkan URL situs ke **UptimeRobot** dan tambahkan DSN **Sentry** / **Plausible** bila diperlukan.
- Saat deploy di Netlify / Cloudflare Pages, file `_headers` otomatis menerapkan `Strict-Transport-Security`, `Content-Security-Policy`, dan `Cache-Control: immutable` untuk `/assets/*`.
