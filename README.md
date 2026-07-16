# TokoKita

TokoKita adalah sebuah prototipe/mockup aplikasi e-commerce frontend yang dibangun menggunakan HTML, CSS, dan Vanilla JavaScript. Proyek ini tidak memerlukan *backend* atau *database* karena semua data bersifat statis dan *state* seperti keranjang belanja disimpan secara lokal menggunakan `localStorage`.

## Fitur Utama

- **Katalog Produk:** Menampilkan daftar produk dengan filter kategori dan pencarian.
- **Keranjang Belanja (Cart):** Pengguna dapat menambahkan produk, mengubah jumlah, dan melihat ringkasan belanja melalui *side drawer* maupun halaman keranjang.
- **Checkout & Simulasi Pembayaran:** Proses checkout bertahap yang memungkinkan pengguna untuk mengisi data pengiriman dan menyimulasikan berbagai metode pembayaran (GoPay, ShopeePay, Virtual Account, Kartu Kredit).
- **Client-Side Routing:** Navigasi ant halaman (Beranda, Detail Produk, Keranjang, Checkout, dll) yang cepat (SPA - Single Page Application) menggunakan Vanilla JS Router.
- **Penyimpanan Lokal:** Data keranjang belanja dan riwayat pesanan (dummy) tersimpan di memori browser (LocalStorage).

## Teknologi yang Digunakan

- **HTML5:** Struktur semantik halaman.
- **CSS3:** Menggunakan CSS Variables (Custom Properties), Flexbox, Grid, dan gaya modern *vanilla*. Tidak menggunakan *framework* seperti Bootstrap/Tailwind.
- **Vanilla JavaScript (ES6+):** Logika utama aplikasi, modul terpisah, dan DOM Manipulation.

## Cara Menjalankan Aplikasi

Karena aplikasi ini sepenuhnya berbasis *frontend*, Anda tidak memerlukan server khusus seperti Node.js.

1. Buka folder proyek ini.
2. Anda bisa membuka file `index.html` secara langsung di browser Anda.
3. **(Direkomendasikan)** Gunakan ekstensi seperti **Live Server** di VS Code untuk pengalaman yang lebih optimal karena fitur routing (hash-based routing) akan bekerja lebih baik dengan local web server.

## Struktur Folder

```text
d:\tugas-uas\
├── assets/          # (Jika ada) Gambar, font, dan aset statis lainnya
├── css/             # Kumpulan file gaya CSS
│   ├── components.css
│   ├── layout.css
│   ├── reset.css
│   └── variables.css
├── js/              # File Vanilla JavaScript untuk logika aplikasi
│   ├── analytics.js # Simulasi tracker/analytics
│   ├── app.js       # Entry point utama aplikasi
│   ├── auth.js      # Logika autentikasi mock
│   ├── cart.js      # Logika keranjang belanja & penyimpanan
│   ├── checkout.js  # Alur proses checkout
│   ├── config.js    # Konfigurasi aplikasi (Metode Pembayaran, Voucher)
│   ├── data.js      # Mock data produk
│   ├── product.js   # Logika interaksi produk
│   ├── router.js    # Logika navigasi Single Page Application
│   └── ui.js        # Fungsi utilitas antarmuka pengguna (Modal, Toast)
├── index.html       # Halaman utama aplikasi (Entry HTML)
└── checkout.html    # Halaman fallback/lainnya (Jika digunakan)
```

## Pengembangan

Jika Anda ingin mengubah data produk, Anda bisa memodifikasi file `js/data.js`. Untuk mengubah metode pembayaran dan kode voucher, Anda dapat menyesuaikannya di file `js/config.js`.

---
*Dibuat untuk keperluan tugas UAS.*
