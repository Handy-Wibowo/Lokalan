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
4. Jalankan `npm run test:e2e` dan pastikan sembilan test lulus.
5. Jalankan `npm run dev`, lalu catat apakah URL menggunakan port `3010` atau fallback `3001`.
6. Uji login buyer, seller, dan admin.
7. Uji switch `ID / EN` pada halaman produk.
8. Tutup aplikasi lain yang dapat menampilkan notifikasi atau memakai kedua port Lokalan.

## 1. Pembukaan Publik

1. Buka `/id`, lalu tunjukkan homepage, produk, asal daerah, badge verifikasi, dan cerita budaya.
2. Gunakan tombol `ID / EN` untuk membuktikan routing bilingual mempertahankan halaman.
3. Buka detail produk Batik Parang Klasik dan tunjukkan ulasan approved.

## 2. Alur Buyer

1. Login sebagai `buyer@example.com`.
2. Buka menu Pesanan.
3. Pilih pesanan `COMPLETED` Cangkir Keramik Gerabah yang belum memiliki ulasan.
4. Kirim rating dan komentar; status ulasan menjadi menunggu moderasi.
5. Pilih pesanan `SHIPPED` Gelang Manik Nusantara.
6. Tunjukkan nomor resi `LOKAL-DEMO-0003`.
7. Ajukan refund mock dengan alasan minimal 20 karakter.
8. Jelaskan bahwa tidak ada pembayaran atau pengembalian uang nyata.

## 3. Alur Admin

1. Logout, lalu login sebagai `admin@example.com`.
2. Buka Admin → Ulasan.
3. Setujui ulasan baru dan jelaskan bahwa rating produk dihitung ulang.
4. Buka Admin → Refund.
5. Ubah pengajuan menjadi `REVIEWING`, tambahkan catatan, lalu simpan.
6. Ubah pengajuan menjadi `RESOLVED`.
7. Tunjukkan bahwa transaksi mock menjadi `REFUNDED` dan komisi menjadi Rp0.

## 4. Alur Seller

1. Logout, lalu login sebagai `seller@example.com`.
2. Buka Seller → Profil, ubah nama toko atau deskripsi, lalu simpan.
3. Tunjukkan bahwa slug publik tetap sama dan badge menjadi `PENDING` sampai admin menyetujui ulang.
4. Buka Seller → Laporan dan bandingkan filter 7 hari, 30 hari, serta semua waktu.
5. Gunakan filter status untuk menunjukkan bahwa transaksi `REFUNDED` tidak masuk penjualan bruto.
6. Buka Seller → Pesanan.
7. Gunakan pesanan baru dari checkout jika ingin mendemonstrasikan transisi:
   `PAID` → `PROCESSING` → `SHIPPED` → `COMPLETED`.
8. Saat memilih `SHIPPED`, masukkan nomor resi mock minimal 6 karakter.
9. Buka Seller → Ulasan dan tunjukkan bahwa hanya ulasan approved yang terlihat.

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
