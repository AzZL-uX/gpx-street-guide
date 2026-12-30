# GPX Street Guide

Extension Chrome untuk **preview rute lari dan sepeda di Google Street View**. Buka file GPX atau FIT, lalu cukup klik **Maju** atau **Mundur**: posisi dan arah pandang mengikuti rute secara otomatis.

*English: a Chrome side panel extension that drives Google Street View along a GPX or FIT route. The interface is in Indonesian.*

## Fitur

- Street View mengikuti rute, dengan peta Google di bawahnya (bisa dimatikan)
- Petunjuk belokan berikutnya
- Profil elevasi, kemiringan (grade), arah, sisa jarak, dan perkiraan waktu tempuh
- Peta jalur yang bisa di-zoom dan digeser
- Daftar tanjakan dan turunan per kelompok kilometer, beserta total naik dan turun
- Tanpa API key dan tanpa akun tambahan

## Yang dibutuhkan

- Google Chrome **desktop** versi 116 atau lebih baru (tidak bisa di Chrome HP)
- Koneksi internet untuk Google Street View
- File rute `.gpx` atau `.fit`

## Cara pasang

Panduan lengkap bergambar: [Petunjuk Instalasi.pdf](Petunjuk%20Instalasi.pdf)

1. Di halaman GitHub ini, klik tombol hijau **Code → Download ZIP**.
2. Ekstrak ZIP ke folder yang tidak akan dihapus atau dipindah, misalnya `D:\gpx-street-guide`.
3. Buka `chrome://extensions` di Chrome.
4. Aktifkan **Developer mode** (kanan atas).
5. Klik **Load unpacked**, lalu pilih folder yang **langsung berisi** `manifest.json`.
6. Klik ikon puzzle di toolbar, pin **GPX Street Guide**, lalu klik ikonnya. Panel samping akan terbuka.

Agar panel ada di **kiri**: Chrome **Settings → Appearance → Side panel → Show on left**.

## Cara pakai

1. Di panel, klik **File rute (GPX atau FIT)** dan pilih file Anda. Tab Street View terbuka di titik start.
2. Pilih jarak langkah (10 m sampai 5 km).
3. Gerakkan posisi:

| Aksi | Cara |
|---|---|
| Maju / mundur | Tombol **Maju ▶** / **◀ Mundur**, atau tombol panah saat panel aktif |
| Lompat ke belokan | **Ke belokan berikut** |
| Lompat ke titik tertentu | Klik atau geser di profil elevasi |
| Lompat ke tanjakan / turunan | Buka daftar **Tanjakan** atau **Turunan**, lalu klik ruasnya |
| Zoom peta jalur | Scroll mouse atau tombol **+ / −**; geser dengan drag |
| Lihat seluruh rute | Tombol **Semua** |

**Kecepatan rata-rata (km/jam)** hanya dipakai untuk menghitung waktu tempuh dari start sampai posisi Anda. Sesuaikan untuk lari atau sepeda.

### Arti angka

- **Kemiringan:** grade sekitar 100 m di posisi Anda. +8% berarti naik 8 m tiap 100 m.
- **Total naik / turun:** dihitung dari data elevasi di file, setelah dihaluskan. Bisa berbeda dari Strava atau Garmin.
- **Ruas tanjakan / turunan:** hanya yang beda tingginya minimal 20 m dengan rata-rata minimal 2,5%.

## Memperbarui

Unduh ZIP terbaru, timpa file di folder yang sama, lalu klik ikon **reload** pada extension di `chrome://extensions`.

## Masalah yang sering muncul

| Gejala | Penyebab dan solusi |
|---|---|
| "Manifest file is missing or unreadable" | Folder yang dipilih salah. Pilih folder yang langsung berisi `manifest.json` (sering ada folder di dalam folder setelah ekstrak). |
| Layar hitam atau hanya peta | Titik itu tidak punya foto Street View. Klik **Maju** lagi. |
| Tampilan terbagi tidak muncul dengan benar | Hilangkan centang **Tampilkan peta Google di bawah Street View**. |
| Elevasi kosong | File tidak menyimpan data elevasi. |

## Mengubah kode

Tidak perlu build atau dependensi. Cukup edit, lalu klik **reload** di `chrome://extensions` dan buka ulang panel.

| File | Isi |
|---|---|
| `manifest.json` | Nama, versi, dan izin extension |
| `bg.js` | Membuka panel saat ikon diklik |
| `panel.html` | Tampilan panel dan CSS |
| `panel.js` | Logika: baca GPX/FIT, jarak, belokan, tanjakan, peta, URL Street View |

Di `panel.js`:

- `parse` dan `parseFit`: membaca file rute
- `prepare`: jarak, penghalusan elevasi, total naik/turun, deteksi belokan (≥ 50°)
- `runs`: syarat ruas tanjakan dan turunan
- `drawMap`: peta jalur
- `open`: format URL Google Maps

Kontribusi dipersilakan: fork repo ini, buat perubahan, lalu kirim pull request.

## Privasi

File rute dibaca dan disimpan di browser Anda, tidak diunggah ke server extension. Koordinat titik yang sedang dilihat dikirim ke Google Maps lewat URL.

## Batasan

- Hanya jalan yang punya foto Street View yang bisa ditampilkan. Banyak jalur trail tidak ada.
- Tampilan terbagi memakai format URL Google yang tidak didokumentasikan, jadi bisa berhenti bekerja sewaktu-waktu.
- Ini alat preview, bukan navigasi turn-by-turn di lapangan.
- Bukan produk resmi Google.

## Lisensi

[MIT](LICENSE): bebas dipakai, diubah, dan disebarkan, termasuk untuk komersial, selama teks lisensinya tetap disertakan. Tanpa jaminan apa pun.
