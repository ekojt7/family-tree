# 🌳 Silsilah Keluarga

Aplikasi pohon keluarga berbasis web — data dari Google Sheets, tampilan SVG interaktif.

## Struktur File
```
family-tree/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── config.js     ← URL Google Sheets
│   ├── fetcher.js    ← Ambil & parse CSV
│   ├── layout.js     ← Hitung posisi node
│   ├── renderer.js   ← Gambar SVG
│   ├── modal.js      ← Popup detail
│   └── main.js       ← Entry point
└── README.md
```

## Deploy ke GitHub Pages

1. Buat repo baru di GitHub (contoh: `family-tree`)
2. Push semua file ini ke branch `main`
3. Buka **Settings → Pages → Source: main / (root) → Save**
4. Tunggu ~1 menit → akses di `https://username.github.io/family-tree`

## Update Data

Cukup edit Google Sheets → simpan → refresh halaman. Tidak perlu deploy ulang.

## Fitur

- ✅ 4 generasi otomatis dari data Sheets
- ✅ Kotak biru (laki-laki) & pink (perempuan)
- ✅ Garis nikah putus-putus ungu
- ✅ Garis cabang anak
- ✅ Klik nama → popup detail lengkap
- ✅ Pan (geser) & zoom (scroll / tombol)
- ✅ Foto profil (isi kolom photo_url di Sheets)
