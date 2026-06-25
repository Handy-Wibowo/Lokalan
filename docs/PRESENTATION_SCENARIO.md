# Skenario Presentasi Lokalan

Skenario ini dapat diulang setelah menjalankan:

```powershell
npm run db:reset
npm run dev
```

Gunakan password `Password123!` untuk seluruh akun demo.

## Checklist Sebelum Presentasi

1. Jalankan `npm ci` jika dependency baru saja diperbarui.
2. Jalankan `npm run db:reset` untuk mengembalikan skenario seed.
3. Jalankan `npm run verify`.
4. Jalankan `npm run test:e2e` dan pastikan 18 test lulus.
5. Jalankan `npm run dev`, lalu catat apakah URL menggunakan port `3010` atau fallback `3001`.
6. Uji login buyer, seller, dan admin.
7. Uji switch `ID / EN` pada halaman produk.
8. Uji menu mobile pada lebar `390px` dan sidebar role pada desktop.
9. Gunakan tombol ikon tema dan pastikan Light/Dark tetap aktif setelah refresh dan pergantian bahasa.
10. Tutup aplikasi lain yang dapat menampilkan notifikasi atau memakai kedua port Lokalan.

## 1. Pembukaan Publik

1. Buka `/id`, lalu tunjukkan homepage, produk, asal daerah, badge verifikasi, dan cerita budaya.
2. Gunakan tombol `ID / EN` untuk membuktikan routing bilingual mempertahankan halaman.
3. Tunjukkan logo loom, tipografi editorial, koleksi asimetris, kartu produk image-first, filter katalog responsif, dan pemilih Light/Dark.
4. Buka detail produk Batik Parang Klasik dan tunjukkan ulasan approved.
5. Catat harga Indonesia, lalu ganti ke English dan tunjukkan nilai USD dengan kurs demonstrasi tetap `Rp17.500 = $1.00`.
6. Buka Cerita Budaya, pilih artikel, lalu ganti bahasa untuk menunjukkan slug tetap sama.
7. Jelaskan bahwa draft artikel tidak muncul dan tidak dapat dibuka melalui route publik.

## 2. Alur Buyer

1. Login sebagai `buyer@example.com`.
2. Tambahkan produk ke cart, lalu buka checkout.
3. Demonstrasikan pilihan Dalam Negeri dengan negara Indonesia, kurir lokal, dan pembayaran lokal.
4. Ubah ke Luar Negeri, isi negara selain Indonesia, lalu tunjukkan kurir internasional, PayPal mock, dan total yang diperbarui langsung.
5. Selesaikan salah satu checkout dan jelaskan bahwa fee, voucher, transaksi, serta komisi tetap dihitung dalam IDR.
6. Buka menu Pesanan.
7. Buka ikon notifikasi dan tunjukkan bahwa isinya hanya status pesanan, review, dan refund milik buyer.
8. Buka seeded international order untuk menunjukkan scope, negara, region, kode pos, dan DHL Express International Mock.
9. Pilih pesanan `COMPLETED` yang belum memiliki ulasan.
10. Kirim rating dan komentar; status ulasan menjadi menunggu moderasi.
11. Pilih pesanan `SHIPPED` Gelang Manik Nusantara dan tunjukkan nomor resi `LOKAL-DEMO-0003`.
12. Jelaskan status refund mock yang tersedia dari seed dan bahwa tidak ada pembayaran atau pengembalian uang nyata.

## 3. Alur Admin

1. Logout, lalu login sebagai `admin@example.com`.
2. Tunjukkan sidebar admin pada desktop atau menu role pada mobile.
3. Buka ikon notifikasi dan tunjukkan antrean seller, produk, ulasan, dan refund tanpa data role lain.
4. Buka Admin → Ulasan.
5. Setujui ulasan baru dan jelaskan bahwa rating produk dihitung ulang.
6. Buka Admin → Refund.
7. Ubah pengajuan menjadi `REVIEWING`, tambahkan catatan, lalu simpan.
8. Ubah pengajuan menjadi `RESOLVED`.
9. Tunjukkan bahwa transaksi mock menjadi `REFUNDED` dan komisi menjadi Rp0.

## 4. Alur Seller

1. Logout, lalu login sebagai `seller@example.com`.
2. Buka ikon notifikasi dan tunjukkan pesanan yang perlu diproses serta status verifikasi seller.
3. Buka Seller → Profil, ubah nama toko atau deskripsi, lalu simpan.
4. Tunjukkan bahwa slug publik tetap sama dan badge menjadi `PENDING` sampai admin menyetujui ulang.
5. Buka Seller → Produk, tambahkan produk bilingual dengan foto JPEG/PNG/WebP lokal, lalu tunjukkan status verifikasi `PENDING`.
6. Buka Seller → Laporan dan bandingkan filter 7 hari, 30 hari, serta semua waktu.
7. Gunakan filter status untuk menunjukkan bahwa transaksi `REFUNDED` tidak masuk penjualan bruto.
8. Buka Seller → Pesanan.
9. Gunakan pesanan baru dari checkout jika ingin mendemonstrasikan transisi:
   `PAID` → `PROCESSING` → `SHIPPED` → `COMPLETED`.
10. Saat memilih `SHIPPED`, masukkan nomor resi mock minimal 6 karakter.
11. Buka Seller → Ulasan dan tunjukkan bahwa hanya ulasan approved yang terlihat.

## 5. Analitik Admin

1. Login kembali sebagai `admin@example.com`.
2. Buka Admin → Sellers dan setujui ulang profil seller yang baru diedit.
3. Buka Admin → Dashboard atau Laporan.
4. Tunjukkan GMV mock, komisi, pendapatan bersih, refund, tren penjualan, dan distribusi status.
5. Ganti ke English dan tunjukkan bahwa filter serta sesi login tetap dipertahankan.

## 6. Penutup

Sampaikan bahwa Lokalan membuktikan konsep bisnis marketplace kerajinan lokal melalui:

- katalog bilingual dan nilai budaya produk;
- verifikasi seller dan produk;
- checkout, pembayaran, pengiriman, refund, dan komisi mock;
- hubungan pascapembelian melalui tracking dan review;
- pemisahan role buyer, seller, dan admin.

Seluruh layanan eksternal adalah simulasi akademik dan aplikasi dirancang untuk demo localhost.
