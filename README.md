# Malik Store

Website jualan jasa pembuatan website dan tugas kuliah. Situs statis murni (HTML, CSS, JavaScript), tanpa login, tanpa database, tanpa menyimpan data pelanggan.

## Struktur file

- index.html : beranda
- harga.html : paket dan harga
- pesan.html : form pesan, bayar QRIS, bukti pesanan
- faq.html : pertanyaan umum
- privasi.html : privasi dan syarat
- assets/js/config.js : nomor WhatsApp, harga, isi paket (EDIT DI SINI)
- assets/js/main.js : skrip bersama
- assets/js/pesan.js : logika halaman pesan
- assets/js/anim.js : semua animasi (GSAP). Hapus baris script-nya di HTML kalau mau mematikan animasi
- assets/js/vendor/ : GSAP dan ScrollTrigger (disimpan lokal, tidak memanggil server luar)
- assets/css/style.css : gaya
- assets/img/ : QRIS dan maskot

## Sebelum online, wajib

1. Buka assets/js/config.js, ganti `waNumber` dengan nomor WhatsApp-mu (format 62..., tanpa + dan tanpa 0 di depan).
2. Cek ulang harga, isi paket, dan kebijakan revisi/refund di config.js, faq.html, privasi.html.
3. Buka index.html di browser, coba alur pesan sampai selesai, dan pastikan pesan WhatsApp yang terbuka diawali salam.

## Online lewat GitHub Pages

1. Buat repository baru di GitHub (misalnya `malik-store`).
2. Upload semua isi folder ini (index.html harus ada di root repository).
3. Settings > Pages > Source: Deploy from a branch > pilih branch `main` dan folder `/ (root)` > Save.
4. Tunggu 1 sampai 2 menit. Alamatnya: https://USERNAME.github.io/malik-store/
5. Semua tautan memakai path relatif, jadi aman dipakai di sub-folder seperti ini.

Tahun depan saat pindah ke host dan domain sendiri, cukup upload folder yang sama ke hosting. Tidak ada yang perlu diubah.

## Catatan animasi

Animasi memakai GSAP (lisensi gratis GreenSock, boleh untuk proyek komersial). Otomatis mati bagi pengunjung yang mengaktifkan "reduce motion" di perangkatnya, dan situs tetap utuh kalau script animasi gagal dimuat.
