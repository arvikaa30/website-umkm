# Website Profil UMKM - Ngopa Ngopi

Website statis untuk memperkenalkan **Ngopa Ngopi**, UMKM kopi lokal asal Pekalongan, Jawa Tengah. Lewat website ini, pelanggan bisa melihat profil usaha, menu, harga, dan stok, lalu menghubungi kedai dengan mudah lewat HP maupun laptop. Tidak memakai backend dan database.

Data produk, harga, dan stok adalah data dummy untuk pembelajaran. Form kontak dan newsletter hanya simulasi: data tidak dikirim ke server atau email sungguhan, dan tidak ada pembayaran.

## Target Pengguna dan Kebutuhan
- **Target pengguna:** pelajar, pekerja, dan pecinta kopi lokal yang ingin tahu menu, harga, stok, serta lokasi kedai dengan cepat.
- **Kebutuhan yang dibantu:** katalog menu yang bisa difilter per kategori, informasi stok dan harga yang jelas, tombol tanya produk langsung ke form kontak, serta simulasi kirim pesan dan langganan newsletter.

## Fitur
- **Beranda:** hero, profil singkat usaha, 3 produk unggulan yang diambil dari file JSON, dan tombol promo.
- **Tentang Kami:** cerita usaha dan alasan memilih Ngopa Ngopi.
- **Produk (katalog JSON):**
  - Data dimuat dari `data/products.json` dan dicek dulu sebelum ditampilkan.
  - Ada status tampilan: memuat, berhasil, kosong, dan error.
  - Filter kategori: `Semua`, `Klasik`, `Fresh`, `Creamy`, `Matcha`, dan `Bundling`.
  - Produk berstatus `"Baru"` ditampilkan terpisah di bagian *"Baru diluncurkan"*, produk lainnya di bagian *"Produk lainnya"*.
  - Badge produk unggulan, badge `"Baru"`, dan badge stok (`Tersedia`, `Stok terbatas`, `Habis`).
  - Tombol **"Tanya Produk"** untuk mengarahkan ke halaman kontak dengan membawa nama produk terpilih, serta tombol **"Sembunyikan"** untuk menyembunyikan kartu dari tampilan (data aslinya tidak berubah).
  - Tabel daftar harga dan FAQ accordion (Bootstrap 5).
- **Galeri:** 6 foto suasana kedai, proses seduh, dan produk, ditambah pemutar audio.
- **Form kontak dengan validasi:**
  - Mengecek kolom wajib, panjang minimum, format email, dan format nomor telepon (diawali `08`, lalu 8–11 angka).
  - Mendukung pengisian awal topik dan pesan otomatis ketika dibuka dari tautan **"Tanya Produk"** pada kartu produk.
  - Pesan error muncul di tiap kolom, dan data tampil sebagai preview setelah form valid.
  - Preferensi (paket, topik, channel favorit) dan email newsletter terakhir disimpan di `localStorage`, lengkap dengan tombol hapus. Data pribadi seperti nama, telepon, dan isi pesan tidak disimpan.
- **Tampilan responsif dan mudah diakses:** menu hamburger di layar kecil, skip link, penanda halaman aktif (`aria-current`), `aria-live` untuk status dan error, serta teks alternatif (`alt`) pada gambar.

## Teknologi yang Digunakan
- **HTML5 semantik:** struktur halaman yang rapi dan ramah pembaca layar.
- **CSS (`css/style.css`):** stylesheet utama untuk seluruh tampilan website.
- **JavaScript:** mengatur menu dan tombol promo (`script.js`), memuat katalog dari JSON dengan Fetch dan `async/await` (`catalog-api.js`), validasi form (`form.js`), dan newsletter (`newsletter.js`).
- **Bootstrap 5.3 (CDN):** dipakai hanya di `produk.html`, khusus untuk accordion FAQ.

## Sumber Aset
Aset gambar pada website ini bersumber dari Pinterest dan dipakai untuk keperluan pembelajaran.

## Penggunaan Bootstrap
- `bootstrap.min.css` dipasang sebelum `css/style.css`, sehingga gaya buatan sendiri tetap diprioritaskan jika ada aturan yang bentrok.
- Komponen yang dipakai adalah accordion FAQ (`.accordion`, `.accordion-item`, `.accordion-button`, `.accordion-collapse`) dengan `data-bs-toggle="collapse"`.
- `bootstrap.bundle.min.js` dipasang di akhir halaman untuk mengatur buka-tutup panel FAQ.

## Struktur Folder
- `index.html` (Beranda)
- `tentang.html` (Tentang Kami)
- `produk.html` (katalog, daftar harga, FAQ)
- `galeri.html` (foto dan audio)
- `kontak.html` (form kontak dan newsletter)
- `css/`
  - `style.css` (stylesheet utama)
- `js/`
  - `script.js` (menu hamburger dan tombol promo)
  - `catalog-api.js` (ambil data JSON, filter, dan tampilkan kartu produk)
  - `form.js` (validasi form kontak dan preferensi)
  - `newsletter.js` (newsletter dan `localStorage`)
  - `app.js` (arsip latihan awal, tidak dipakai)
- `data/`
  - `products.json` (sumber data produk)
- `assets/`
  - `images/` (logo dan foto)
  - `audio/` (audio galeri)
- `README.md`

## Cara Menjalankan
Jalankan menggunakan Live Server atau server statis lokal, lalu buka `index.html`.
1. Buka folder proyek di VS Code.
2. Klik kanan `index.html`, lalu pilih **Open with Live Server**.
3. Alternatif tanpa VS Code: jalankan `python -m http.server 8000` di folder proyek, lalu buka `http://localhost:8000`.

> Jangan membuka file langsung lewat `file://`, karena katalog membaca `products.json` memakai Fetch. Halaman Produk juga butuh internet untuk memuat Bootstrap dari CDN.

## Live URL
- Repositori: https://github.com/arvikaa30/website-umkm

## Catatan Quality Assurance
Pengujian dilakukan di server lokal (Live Server) pada tanggal 8–9 Desember 2026.
- **Console:** Tidak ada error dari kode proyek.
- **Network:** Pada halaman Beranda, 16 request berhasil dimuat dengan status `200` (HTML, CSS, JS, gambar, font, dan `products.json`). Satu request lain adalah koneksi WebSocket bawaan Live Server (status `101`), yang hanya muncul saat pengembangan.
- **Responsive:** Diuji pada ukuran mobile (iPhone 16, `393 x 852`), tablet, dan desktop. Menu hamburger muncul di layar kecil, dan tampilan tetap rapi di semua ukuran.
- **Lighthouse (Beranda, mode mobile):** Performance 100, Accessibility 100, Best Practices 100, SEO 100.

## Keterbatasan
- Tabel Daftar Harga di `produk.html` ditulis manual, belum otomatis dari JSON.
- Kategori `Bundling` ada di tombol filter, tetapi belum ada produknya sehingga menampilkan pesan kategori kosong.
- `js/app.js` hanya arsip latihan awal dan tidak berpengaruh pada halaman mana pun.
- Bootstrap dimuat dari CDN sehingga butuh koneksi internet.
