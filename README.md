# TimKita — Tugas 13 SaaS

Prototipe lokal daftar tugas multi-tenant. Satu server melayani Tim Anggrek dan Tim Melati. Gunakan Node.js 24 LTS dan npm. Ekstrak ZIP, lalu buka terminal PowerShell di folder yang memuat package.json.

## Menjalankan

```powershell
Copy-Item .env.example .env
npm.cmd ci
npm.cmd test
npm.cmd start
```

Salin konfigurasi hanya pada penyiapan pertama. Instalasi awal memerlukan akses ke registri npm. Buka http://127.0.0.1:3000 dan masukkan demo-anggrek. Tambahkan tugas, tandai selesai, lalu keluar. Masuk dengan demo-melati dan periksa bahwa tugas Anggrek tidak muncul. Masuk kembali ke Anggrek untuk membuka kembali atau menghapus tugas. Hentikan server dengan Ctrl+C. Untuk pengembangan dengan pemuatan ulang server, gunakan npm.cmd run dev.

## Penerapan tiga prinsip

1. Codebase. Satu repositori Git memuat web/ (HTML dan JavaScript), api/server.js (HTTP dan SQLite), serta app.test.js. Seluruh perubahan dirilis dari commit yang sama.
2. Dependencies. package.json mendeklarasikan dayjs untuk tanggal di browser dan dotenv untuk konfigurasi server. package-lock.json mengunci versi dan integritas. npm ci memasang paket lokal. HTTP, SQLite dan test runner merupakan modul bawaan Node.js.
3. Development configuration. Ubah PORT ke 3100 dan APP_NAME ke TimKita Uji di .env, mulai ulang server, lalu buka http://127.0.0.1:3100. DB_PATH mengatur berkas SQLite. KEY_A dan KEY_B harus berbeda. NODE_ENV=development mengizinkan kunci demo. GET /config hanya mengirim nama aplikasi. Jangan unggah .env atau basis data.

## API dan uji

Kirim kunci melalui header X-Team-Key. GET /tasks membaca daftar, POST /tasks menerima {"title":"Rapat"}, PATCH /tasks/1 membalik status dan DELETE /tasks/1 menghapus tugas. Ganti 1 dengan ID yang dikembalikan POST. Server menentukan tim dari kunci dan membatasi kueri berdasarkan tim. Pengujian menggunakan basis data memori terpisah tanpa mengubah data lokal.

Demo hanya mendengarkan alamat lokal. Kunci contoh diketahui publik. Sebelum penerapan nyata, gunakan akun individual, otorisasi per organisasi, HTTPS, penyimpanan rahasia, dan pencadangan. Berkas SQLite lokal belum dirancang untuk banyak replika server.
