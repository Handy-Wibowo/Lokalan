# Panduan Instalasi Lokalan

Panduan ini ditujukan untuk anggota kelompok yang baru pertama kali menjalankan proyek Next.js. Instruksi utama menggunakan Windows dan PowerShell.

Lokalan adalah prototype akademik yang berjalan secara lokal. Pembayaran, pengiriman, refund, komisi, dan layanan eksternal lain menggunakan data mock. Jangan memasukkan data pribadi atau pembayaran nyata.

## 1. Software Yang Wajib Diinstal

### Git

Git digunakan untuk mengambil source code dan berbagi perubahan.

1. Unduh Git dari <https://git-scm.com/download/win>.
2. Jalankan installer dan gunakan pilihan default.
3. Tutup lalu buka kembali PowerShell.
4. Verifikasi:

```powershell
git --version
```

### Node.js dan npm

Gunakan Node.js 22 LTS. Versi minimum yang didukung proyek adalah Node.js `20.9.0`. npm sudah disertakan dalam installer Node.js.

1. Unduh Node.js dari <https://nodejs.org/>.
2. Pilih installer Windows versi LTS.
3. Jalankan installer dan pastikan pilihan untuk menambahkan Node.js ke `PATH` tetap aktif.
4. Tutup lalu buka kembali PowerShell.
5. Verifikasi:

```powershell
node --version
npm --version
```

### Browser

Gunakan browser modern seperti Chrome, Edge, atau Firefox.

## 2. Software Opsional

- Visual Studio Code untuk mengedit source code.
- GitHub Desktop untuk kolaborasi Git dengan antarmuka visual.
- DB Browser for SQLite untuk melihat isi `prisma/dev.db`.

SQLite tidak membutuhkan aplikasi server, MySQL, XAMPP, akun database, atau konfigurasi port. Prisma membuat file database lokal secara otomatis.

React, Next.js, Auth.js, Prisma, Tailwind CSS, bcryptjs, Zod, dan library lain juga tidak perlu diinstal satu per satu atau secara global. `npm ci` memasang versi yang tercatat di `package-lock.json`.

## 3. Clone Repository

Buka PowerShell pada folder tempat proyek akan disimpan:

```powershell
git clone https://github.com/Handy-Wibowo/Lokalan.git
Set-Location Lokalan
```

Jika repository masih private, pastikan akun GitHub Anda sudah diberi akses oleh pemilik repository.

## 4. Instal Dependency

Jalankan:

```powershell
npm ci
```

Perintah ini memerlukan internet dan dapat memakan waktu beberapa menit. Folder `node_modules` akan dibuat otomatis dan tidak boleh di-commit.

## 5. Buat Konfigurasi Lokal

Salin template environment:

```powershell
Copy-Item .env.example .env
```

Nilai default sudah sesuai untuk demo lokal:

```dotenv
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="lokalan-local-academic-demo-secret-change-if-shared-publicly"
NEXTAUTH_URL="http://127.0.0.1:3010"
```

File `.env` bersifat lokal dan tidak boleh di-commit. Launcher akan menyesuaikan `NEXTAUTH_URL` secara otomatis jika aplikasi memakai port fallback `3001`.

## 6. Buat Database dan Data Demo

Jalankan:

```powershell
npm run db:reset
```

Perintah ini membuat `prisma/dev.db`, menerapkan schema, dan memasukkan akun, produk, seller, order, serta review demo.

## 7. Jalankan Website

Jalankan:

```powershell
npm run dev
```

Terminal akan menampilkan alamat website:

- `http://127.0.0.1:3010` jika port utama tersedia.
- `http://127.0.0.1:3001` jika port `3010` sedang dipakai.

Buka alamat tersebut di browser. `/` akan mengarah ke bahasa Indonesia di `/id`; gunakan tombol `ID / EN` untuk mengganti bahasa.

## 8. Akun Demo

Gunakan password `Password123!` untuk semua akun:

| Role | Email |
| --- | --- |
| Buyer | `buyer@example.com` |
| Seller | `seller@example.com` |
| Admin | `admin@example.com` |

## 9. Penggunaan Sehari-hari

Menghentikan server:

```text
Tekan Ctrl+C pada terminal yang menjalankan npm run dev.
```

Menjalankan kembali:

```powershell
npm run dev
```

Mengambil perubahan terbaru:

```powershell
git pull
npm ci
```

Jalankan `npm ci` setelah pull agar dependency tetap sesuai dengan `package-lock.json`.

Menghapus perubahan data lokal dan mengembalikan seed:

```powershell
npm run db:reset
```

Peringatan: reset database menghapus perubahan data yang dibuat melalui website serta foto produk yang diunggah seller ke `public/uploads/products`.

## 10. Pemeriksaan Sebelum Membagikan Perubahan

```powershell
npm run verify
```

Perintah ini menjalankan typecheck, lint, dan production build. Seluruh tahap harus selesai tanpa error sebelum perubahan dibagikan.

## 11. Menjalankan Test Otomatis

Instal browser Chromium khusus Playwright satu kali:

```powershell
npm run test:e2e:install
```

Jalankan seluruh test:

```powershell
npm run test:e2e
```

Test menggunakan `prisma/test.db`, bukan database demo `prisma/dev.db`. Data test selalu di-reset otomatis. Runner memilih port `3010`, lalu `3001`, dan menutup server test setelah selesai. Pada Windows, runner otomatis memakai Microsoft Edge lokal jika Chromium Playwright belum tersedia.

Untuk melihat browser selama test:

```powershell
npm run test:e2e:headed
```

## 12. Troubleshooting

### `git`, `node`, atau `npm` tidak dikenali

Tutup seluruh terminal, buka PowerShell baru, lalu ulangi pengecekan versi. Jika masih gagal, instal ulang Git atau Node.js dan pastikan opsi `PATH` aktif.

### PowerShell memblokir `npm.ps1`

Gunakan executable Windows secara langsung:

```powershell
npm.cmd ci
npm.cmd run dev
```

Alternatifnya, gunakan Command Prompt atau terminal bawaan Git Bash.

### `npm ci` gagal

Pastikan internet aktif dan versi Node.js memenuhi syarat:

```powershell
node --version
npm --version
```

Kemudian ulangi `npm ci`. Jangan membuat atau membagikan folder `node_modules` secara manual.

### `.env` tidak ditemukan

Pastikan Anda berada di root proyek dan jalankan:

```powershell
Copy-Item .env.example .env
```

### Database tidak ada atau data rusak

Tutup server, lalu jalankan:

```powershell
npm run db:reset
```

### Port `3010` sedang digunakan

Launcher otomatis mencoba port `3001`. Jika kedua port sedang digunakan, hentikan aplikasi lain yang memakai salah satu port lalu jalankan kembali `npm run dev`.

Untuk melihat proses yang memakai port:

```powershell
netstat -ano | Select-String ":3010|:3001"
```

### Login demo gagal

Reset database dengan `npm run db:reset`, lalu gunakan kembali akun demo dan password yang tercantum di atas.

### Instalasi Chromium Playwright gagal atau timeout

Pastikan internet dapat mengakses CDN Playwright, tutup proses instalasi lama, lalu ulangi:

```powershell
npm run test:e2e:install
```

Pada Windows, Microsoft Edge lokal akan terdeteksi otomatis. Jika ingin memakai browser kompatibel lain, arahkan test ke executable tersebut:

```powershell
$env:PLAYWRIGHT_EXECUTABLE_PATH="C:\path\ke\chrome.exe"
npm run test:e2e
```

Variabel tersebut hanya berlaku pada terminal aktif dan tidak perlu dimasukkan ke `.env`.

## Catatan macOS dan Linux

Gunakan perintah yang sama untuk Git, npm, database, dan server. Perbedaan utama adalah penyalinan environment:

```bash
cp .env.example .env
```

Node.js 22 LTS dan Git tetap merupakan prasyarat utama.
