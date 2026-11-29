# Guidebook Website ReHarvest

> **Panen Lokal, Harga Akal.**  
> Platform e-marketplace berbasis website untuk pemasaran hasil tani nonstandar (sayur dan buah) yang tetap layak konsumsi.

- **Website Live (Publik):** https://mahdifarras.github.io/reharvest/
- **Repository GitHub:** https://github.com/MahdiFarras/reharvest
- **Kelompok 6, Departemen Manajemen Bisnis ITS**

---

## 1. Akses Publik untuk Semua Orang

Website ReHarvest di-hosting menggunakan **GitHub Pages** langsung dari branch `main`, sehingga siapa pun (dosen, penguji, rekan kelompok, atau responden uji coba) dapat membuka dan mencoba seluruh fitur langsung dari HP maupun laptop tanpa perlu instalasi apa pun:

1. Buka link: **https://mahdifarras.github.io/reharvest/**
2. Semua perubahan selama sesi uji coba (tambah ke keranjang, buat pesanan, unggah produk petani, ubah stok, kirim demand request, tambah ulasan) tersimpan otomatis di memori browser pengguna (`localStorage`).
3. Website juga tetap bisa dijalankan secara lokal dengan membuka file `index.html` langsung di browser.

---

## 2. Penjelasan System Architecture

Arsitektur ReHarvest dirancang mengikuti konsep 4 lapisan utama (sesuai rancangan Bab 3.1 Sistem Arsitektur Website) agar alur data dari tampilan pengguna sampai pencatatan transaksi berjalan rapi dan mudah dikembangkan ke tahap produksi penuh.

```mermaid
flowchart TD
    A["1. Presentation Layer (index.html & css/style.css)<br/>Tampilan Pembeli & Dashboard Petani"]
    B["2. Application Layer (js/app.js)<br/>Router Tampilan, Filter Katalog, Smart Bundle, Demand Matching, Cart & Tracking"]
    C["3. Data & Storage Layer (js/data.js, localStorage, folder img/)<br/>Dataset Produk, Pesanan, Profil, dan Aset Foto Aktual"]
    D["4. External Integrations (Simulasi di Prototype)<br/>Payment Gateway (QRIS/E-Wallet/Bank/COD), Kurir & Patungan Ongkir, Wilayah"]

    A <-->|"Interaksi pengguna & render UI"| B
    B <-->|"Baca / simpan state & stok"| C
    B <-->|"Simulasi pembayaran & rute kirim"| D
```

### Penjelasan 4 Lapisan Arsitektur

1. **Presentation Layer (Lapisan Antarmuka Web)**
   Lapisan yang langsung dilihat dan diklik oleh pengguna, baik **Pembeli** (anak kos, mahasiswa, rumah tangga, UMKM kuliner) maupun **Penjual** (petani/kelompok tani). Lapisan ini mengatur navigasi, tampilan kartu produk berfoto aktual, modal detail transparansi kondisi, form Demand Request, halaman Checkout, Tracking Order, dan Dashboard Petani.

2. **Application Layer (Logika Bisnis / Back-End Logic)**
   Lapisan yang memproses setiap tindakan pengguna di belakang layar. Di dalam website ini, Application Layer menjalankan enam fungsi utama:
   - **Manajemen Peran & Profil (User & Profile Service):** Membedakan akses Pembeli dan Petani serta menyimpan data profil dan alamat pengiriman.
   - **Katalog & Transparansi Kondisi:** Menyaring produk berdasarkan kategori, label kondisi visual, wilayah kebun, pencarian teks, dan urutan harga/diskon.
   - **Smart Bundle Engine:** Menyediakan paket bahan masak porsi pas (anak kos, keluarga, stok UMKM) dengan perhitungan penghematan otomatis.
   - **Demand Matching Engine:** Mencocokkan permintaan komoditas dan anggaran dari pembeli/UMKM dengan daftar stok petani yang tersedia secara langsung.
   - **Order & Cart Service:** Menghitung subtotal, estimasi hemat dibanding supermarket, ongkos kirim (termasuk rute gabungan/patungan ongkir), memotong stok produk saat pembayaran berhasil, dan menghitung pendapatan bersih petani setelah komisi platform 8%.
   - **Tracking & Logistic Service:** Mengelola 5 status pengiriman pesanan yang tersinkron langsung antara sisi Pembeli dan Dashboard Petani.

3. **Data & Storage Layer (Penyimpanan Data & Aset)**
   - **Structured Data (`js/data.js` & `localStorage`):** Menyimpan data produk, paket bundle, keranjang belanja, permintaan UMKM, profil pengguna, dan riwayat pesanan. Pada tahap produksi selanjutnya, lapisan ini siap dihubungkan ke Relational Database (seperti PostgreSQL atau MySQL).
   - **Object Storage (Folder `img/`):** Menyimpan file foto aktual produk, foto Smart Cooking Bundles, banner panen, dan logo ReHarvest. Pada tahap skala besar, aset ini dapat dipindahkan ke cloud storage (seperti S3 atau Cloudinary).

4. **External Integrations (Layanan Pihak Ketiga)**
   Pada prototype fungsional ini, integrasi pihak ketiga disimulasikan secara end-to-end agar alur bisnis dapat diuji sepenuhnya:
   - **Payment Gateway:** Pilihan pembayaran QRIS, E-Wallet (GoPay, OVO, Dana, ShopeePay), Transfer Bank VA, dan COD.
   - **Logistik & Kurir:** Pilihan Gabung Pesanan (Patungan Ongkir Rp5.000), Same Day (Rp12.000), dan Pickup di Drop Point (Gratis).
   - **Wilayah & Pemetaan:** Filter lokasi petani (Batu, Pujon, Pasuruan, Dieng, Lembang) dan area pengiriman (Surabaya Timur, Pusat, Barat, Sidoarjo, Malang).

---

## 3. Penjelasan Tiap File Kode

Struktur folder repository dibuat sederhana dan bersih tanpa build tool yang rumit:

```text
reharvest/
├── index.html        # Struktur utama seluruh halaman & modal
├── css/
│   └── style.css     # Desain visual, warna, tipografi, dan tata letak responsif
├── js/
│   ├── data.js       # Data awal katalog, bundle, demand request, dan pesanan
│   └── app.js        # Seluruh logika interaktif, state, dan sinkronisasi fitur
├── img/              # Logo ReHarvest dan 12 foto aktual hasil panen & paket masak
└── GUIDEBOOK.md      # Dokumentasi arsitektur dan panduan penggunaan ini
```

### A. `index.html` (Struktur Halaman & Komponen UI)
File ini adalah kerangka utama website yang menggunakan konsep **Single Page Application (SPA)** ringan. Semua halaman utama sudah disiapkan sebagai blok `<section class="view">` sehingga perpindahan menu terasa instan tanpa reload halaman:
- **Navbar (`<header class="navbar">`)**: Berisi logo ReHarvest, navigasi dinamis (berubah otomatis sesuai peran Pembeli atau Petani), tombol ganti peran **Pembeli / Petani**, ikon keranjang dengan angka badge live, tombol profil, dan menu mobile.
- **View Beranda (`#view-beranda`)**: Menampilkan hero banner dengan kolom pencarian, angka live total kilogram pangan terselamatkan, strip keunggulan platform, 4 produk pilihan hari ini, 3 Smart Cooking Bundles, dan banner ajakan UMKM.
- **View Katalog (`#view-katalog`)**: Menyediakan kolom pencarian, filter kategori, dropdown filter kondisi visual, wilayah kebun, dan urutan harga/diskon.
- **View Smart Bundles (`#view-bundles`)**: Menampilkan banner khusus paket masak beserta filter porsi (Anak Kos, Keluarga, Stok UMKM).
- **View Demand Request (`#view-demand`)**: Terbagi 2 kolom: kiri untuk form input kebutuhan pembeli/UMKM, kanan untuk hasil **Penawaran Cocok dari Pemasok** dan riwayat permintaan.
- **View Keranjang & Checkout (`#view-checkout`)**: Tata letak 3 kolom berisi daftar keranjang beserta estimasi hemat, opsi pengiriman & alamat, serta metode pembayaran & ringkasan total bayar.
- **View Profil & Tracking (`#view-profil`)**: Memiliki 3 tab: **Pesanan & Tracking** (stepper 5 tahap), **Profil & Alamat** (form edit data), serta **Dampak & Keuangan** (total belanja, total hemat, dan total kg pangan yang diselamatkan).
- **View Dashboard Petani (`#view-seller`)**: Memiliki 5 sub-tab: **Ringkasan KPI**, **Produk & Stok**, **Unggah Panen**, **Pesanan Masuk**, dan **Permintaan UMKM**.
- **3 Modal Pop-up**: Modal Detail Produk (`#productModal`), Modal Masuk/Daftar (`#authModal`), dan Modal Tambah Alamat (`#addressModal`).

### B. `css/style.css` (Tampilan Visual & Responsivitas)
File ini mengatur seluruh tampilan agar bersih, modern, dan enak dilihat di desktop maupun layar HP:
- **Variabel Warna (`:root`)**: Mengambil inspirasi langsung dari logo ReHarvest, yaitu latar krem hangat (`#f6f4ec`), hijau daun tua (`#2c5b28`), hijau muda lembut (`#e4f0d3`), dan aksen oranye panen (`#c95d1a`) untuk badge hemat dan notifikasi.
- **Tipografi**: Memadukan font judul `Fraunces` dengan font isi `Plus Jakarta Sans` agar terasa hangat sekaligus profesional.
- **Komponen UI**: Mengatur animasi halus perpindahan halaman (`@keyframes fadeUp`), efek hover pada kartu produk dan bundle, tampilan stepper 5 tahap pada tracking pesanan, radio card interaktif pada halaman checkout, tabel stok petani, dan toast notifikasi di pojok kanan bawah.
- **Responsive Media Queries (`@media`)**: Menyesuaikan grid dari 4 kolom (desktop) menjadi 3 kolom (tablet), 2 kolom (HP lebar), dan 1 kolom (HP kecil), serta memunculkan menu drawer di layar kecil.

### C. `js/data.js` (Basis Data Awal / Seed Data)
File ini menyimpan data awal yang dimuat pertama kali saat pengguna membuka website:
- `INITIAL_PRODUCTS`: 8 komoditas sayur, buah, dan bumbu nonstandar lengkap dengan harga jual, harga pasar normal (untuk hitung persen hemat), stok, lokasi kebun, waktu panen, label kondisi visual, deskripsi jujur kekurangan fisik, tips penyimpanan, estimasi daya tahan, bobot kg, dan ulasan awal.
- `INITIAL_BUNDLES`: 4 paket Smart Cooking Bundles (Paket Sop Anak Kos, Paket Tumis & Capcay, Paket Jus & Smoothie, dan Paket Dasar Warung UMKM) lengkap dengan daftar isi bahan.
- `INITIAL_DEMANDS`: Contoh permintaan bahan baku aktif dari UMKM kuliner.
- `INITIAL_ORDERS` & `ORDER_STEPS`: Contoh riwayat pesanan dan 5 tahapan resmi tracking (*Pesanan Diterima*, *Stok Dikonfirmasi Petani*, *Rute Pengiriman Digabung*, *Dalam Pengiriman*, *Produk Diterima*).

### D. `js/app.js` (Logika Utama & Mesin Aplikasi)
File ini mengendalikan seluruh alur kerja website:
- **State & Persistensi (`loadState`, `saveState`)**: Menyimpan kondisi aplikasi di `localStorage` dengan kunci `reharvest_app_state_v1` agar data tidak hilang saat halaman di-refresh.
- **Role & Navigation Controller (`setRole`, `setView`, `setSellerTab`, `setProfileTab`)**: Mengatur pergantian antarmuka antara mode Pembeli dan mode Petani, termasuk memperbarui navigasi atas dan mobile drawer.
- **Rendering Dinamis (`renderHome`, `renderCatalog`, `renderBundles`, `renderDemand`, `renderCheckout`, `renderProfile`, `renderSellerDashboard`)**: Membangun elemen HTML secara otomatis dari state terbaru setiap kali ada perubahan data.
- **Modal Detail & Ulasan (`openProductDetail`, `renderProductDetailModal`)**: Menampilkan 4 tab transparansi produk, pengatur jumlah beli, dan form tambah ulasan yang langsung tersimpan ke produk terkait.
- **Algoritma Pencocokan Pemasok (`renderDemand`)**: Mencocokkan kata kunci komoditas dari form Demand Request dengan stok produk petani, menghitung estimasi harga per kilogram, dan menandai apakah sesuai dengan anggaran pembeli.
- **Checkout & Pemotongan Stok (`payNowBtn` listener)**: Saat tombol **Bayar Sekarang** diklik, sistem otomatis membuat ID pesanan baru (misal `RH-20261129-xxx`), mengurangi stok tiap produk di katalog, mengosongkan keranjang, memperbarui angka kg pangan terselamatkan, dan langsung membawa pengguna ke halaman Tracking Order.
- **Sinkronisasi Petani dan Pembeli**: Ketika Petani menambah produk baru di tab **Unggah Panen** atau mengubah stok di **Produk & Stok**, katalog Pembeli langsung berubah. Begitu juga saat Petani menekan tombol proses pesanan di **Pesanan Masuk**, progress bar di halaman **Tracking Order** Pembeli langsung maju ke tahap berikutnya.

### E. Folder `img/` (Aset Visual)
Berisi 13 gambar yang dimuat langsung oleh website:
- `logo.jpg`: Logo resmi ReHarvest.
- `hero-harvest.jpg`: Foto utama keranjang hasil panen segar untuk banner Beranda.
- `prod-*.jpg` (8 file): Foto aktual masing-masing produk sayur, buah, dan bumbu nonstandar.
- `bundle-*.jpg` (3 file): Foto paket bahan masak untuk Smart Cooking Bundles.

---

## 4. Panduan Singkat Demo Presentasi

Untuk mendemonstrasikan seluruh alur ReHarvest secara berurutan di depan penguji atau dosen:

1. **Alur Pembeli (Katalog & Transparansi):** Buka Beranda, cari produk atau masuk ke **Katalog**, gunakan filter kondisi, lalu klik **Lihat Detail** untuk menunjukkan 4 tab transparansi (Informasi, Kondisi Fisik, Penyimpanan, Daya Tahan).
2. **Alur Smart Cooking Bundles:** Buka tab **Smart Bundles**, pilih paket anak kos atau UMKM, lalu klik **+ Masuk Keranjang**.
3. **Alur Demand Request & Seller Matching:** Buka tab **Demand Request**, isi contoh kebutuhan (misal `Tomat`, `10 kg`, anggaran `Rp120.000`), klik kirim, lalu tunjukkan hasil pencocokan pemasok di sebelah kanan.
4. **Alur Checkout & Patungan Ongkir:** Klik ikon **Keranjang**, bandingkan ongkir **Gabung Pesanan (Rp5.000)** vs **Same Day (Rp12.000)**, pilih metode bayar **QRIS**, lalu klik **Bayar Sekarang**.
5. **Alur Tracking Order:** Setelah bayar, website otomatis masuk ke halaman **Pesanan & Tracking**. Klik **Simulasikan Tahap Berikutnya** untuk melihat progres pengiriman secara live.
6. **Alur Dashboard Petani:** Klik tombol **Petani** di kanan atas navbar. Tunjukkan KPI pendapatan bersih (sudah terpotong komisi 8%), coba ubah stok atau unggah 1 produk baru di tab **Unggah Panen**, lalu kembali ke mode **Pembeli** untuk membuktikan produk tersebut langsung tampil di katalog.
