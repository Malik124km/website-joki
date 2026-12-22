/*
  ==========================================================
  KONFIGURASI MALIK STORE  (ubah semua hal penting di sini)
  ==========================================================
  1. Ganti waNumber dengan nomor WhatsApp-mu, format 62 tanpa + dan tanpa 0 di depan.
     Contoh: 0812-3456-7890  ->  "6281234567890" (sekarang sudah diisi 0857-3510-7045)
  2. Harga, nama paket, dan isi paket bisa diubah di bagian packages.
  3. Semua tombol WhatsApp di seluruh website otomatis diawali salam.
*/
window.SITE = {
  brand: "Malik Store",
  waNumber: "6285735107045",
  salam: "Assalamu'alaikum warahmatullahi wabarakatuh",
  qris: "assets/img/qris-malik-store.jpeg",
  merchantName: "MALIK STORE",

  // Kode unik pembayaran: bertambah otomatis dari 0 sampai uniqueMax lalu kembali ke 0.
  // Berganti tiap uniqueStepSeconds detik (tanpa server dan tanpa menyimpan apa pun).
  uniqueMax: 200,
  uniqueStepSeconds: 20,

  // Kunci publik untuk memeriksa link status terverifikasi (halaman status.html).
  // Isi dengan hasil dari alat admin (folder malik-store-admin). Selama null, status.html belum aktif.
  publicKey: {"kty":"EC","crv":"P-256","x":"mOmHeEyXX_FGnTbaFeOR6rkTKNilvbH-IBd6DQDgUwY","y":"Y6rHZMgyrCb3CedUIdAmDMZElYa-9-5SVKiJl9xmARg"},

  packages: [
    {
      id: "simpel",
      name: "Simpel",
      price: 70000,
      desc: "Untuk tugas web dasar yang butuh rapi dan cepat.",
      points: [
        "1 sampai 3 halaman HTML, CSS, JavaScript",
        "Tampilan responsif di HP dan laptop",
        "File siap dikumpulkan"
      ]
    },
    {
      id: "standar",
      name: "Standar",
      price: 120000,
      desc: "Untuk tugas web multi halaman dengan interaksi.",
      points: [
        "Sampai 6 halaman",
        "Form, validasi, dan interaksi JavaScript",
        "Penjelasan singkat cara kerja kode"
      ]
    },
    {
      id: "lengkap",
      name: "Lengkap",
      price: 200000,
      desc: "Untuk tugas dengan database dan logika di sisi server.",
      points: [
        "PHP atau Laravel dengan MySQL",
        "CRUD, login, dan hak akses jika diminta tugasnya",
        "Panduan instal dan penjelasan kode"
      ]
    },
    {
      id: "custom",
      name: "Kompleks atau tugas lain",
      price: null,
      desc: "Laporan, PPT, Java, basis data, perbaikan error, atau proyek besar.",
      points: [
        "Harga disepakati lewat WhatsApp sebelum bayar",
        "Bisa lebih dari Rp200.000 sesuai tingkat kesulitan",
        "Deadline mepet? Bilang di awal"
      ]
    }
  ],

  services: [
    { title: "website", text: "Landing page sampai web multi halaman: HTML, CSS, dan JavaScript." },
    { title: "php dan laravel", text: "Aplikasi dengan MySQL, CRUD, login, dan hak akses." },
    { title: "java dan coding", text: "Java OOP dan tugas coding lain yang butuh dikerjakan rapi." },
    { title: "laporan dan ppt", text: "Dokumen Word dan slide untuk melengkapi tugasmu." },
    { title: "perbaiki error", text: "Kode jalan di laptop temanmu tapi tidak di laptopmu? Kirim, kami cek." },
    { title: "tanya dulu", text: "Tidak ada di daftar? Tanya dulu lewat WhatsApp, siapa tahu bisa." }
  ]
};
