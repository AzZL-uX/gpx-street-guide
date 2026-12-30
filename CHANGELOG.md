# Changelog

Catatan perubahan GPX Street Guide, dari build pertama. Urutan: terbaru di atas.
Tahap prototipe tidak punya nomor versi dan tidak tersimpan di riwayat git.

## 1.2.2 (30 Desember 2026)

Perbaikan bug:

- Tidak muncul error lagi saat menekan tombol ketika mengganti ke rute yang lebih pendek.
- Grup terakhir di daftar tanjakan dan turunan kini tertulis "finis", bukan rentang kosong seperti "km 1500–1500".
- Kecepatan negatif tidak lagi menghasilkan waktu tempuh minus.
- File FIT yang rusak kini selalu menampilkan pesan yang jelas.

Pengujian: 5.000 rute acak, 20.000 file FIT rusak, dan 1.223 belokan pada rute 1.500 km (arah kiri/kanan cocok dengan hitungan terpisah).

## Dokumentasi (30 Desember 2026)

- Menambahkan **Petunjuk Instalasi.pdf** bergambar, termasuk cara mengatasi salah pilih folder.
- Menambahkan link petunjuk tersebut di README.

## 1.2.1 (30 Desember 2026)

- Menambahkan ikon extension (16, 32, 48, 128 px).
- Menambahkan kebijakan privasi (`PRIVACY.md`).

## 1.2.0 (30 Desember 2026)

Versi pertama yang dipublikasikan di GitHub. Setelah rilis kode, ditambahkan lisensi MIT dan panduan pakai lengkap.

Fitur:

- Panel samping Chrome yang menggerakkan Google Street View mengikuti rute, cukup dengan tombol Maju dan Mundur.
- Membaca file `.gpx` dan `.fit`.
- Peta Google di bawah Street View (bisa dimatikan).
- Petunjuk belokan berikutnya.
- Profil elevasi, kemiringan, arah, sisa jarak, dan perkiraan waktu tempuh.
- Peta jalur yang bisa di-zoom dan digeser.
- Daftar tanjakan dan turunan per kelompok kilometer, beserta total naik dan turun.
- Tidak memerlukan API key.

## Prototipe (26-28 Desember 2026)

### 3. Extension Chrome pertama

- Pindah dari halaman web ke extension panel samping, sehingga API key tidak diperlukan lagi.
- Pengembangan bertahap sampai menjadi 1.2.0, termasuk dukungan file `.fit`.

### 2. GPX Street Preview (halaman web)

- Street View, peta 2D, profil elevasi, dan kompas dalam satu layar, dengan putar otomatis.
- Memerlukan API key Google Maps milik pengguna.

### 1. GPX ke Google Maps (halaman web)

- Memecah rute GPX menjadi link navigasi Google Maps per segmen, dengan ekspor KML.
- Kemudian ditambah tombol untuk membuka Street View dan Google Earth di titik tertentu.
