# Panduan Migrasi Website ReHarvest ke Odoo Online (`*.odoo.com`)

Panduan ini disusun khusus untuk **Odoo Online (SaaS)** tanpa perlu server tambahan atau coding backend Python. Ikuti langkah berurutan di bawah ini agar seluruh tampilan dan alur ReHarvest siap dipakai di Odoo.

---

## Langkah 1: Instal Modul Bawaan Odoo

Masuk ke dashboard Odoo (`*.odoo.com`), buka menu **Apps**, lalu pastikan modul berikut sudah aktif:
1. **Website** (halaman beranda, menu navigasi, dan form)
2. **eCommerce** (katalog produk, kategori, keranjang, dan checkout)
3. **Inventory** (manajemen stok produk petani)
4. **Sales** (manajemen pesanan masuk dan portal tracking pelanggan)
5. **CRM** *(opsional, sangat disarankan)* agar kiriman form **Demand Request** langsung masuk sebagai kartu permintaan di pipeline.

### Aktifkan Fitur Pendukung eCommerce
Buka **Website -> Configuration -> Settings**, lalu centang:
- **Comparison Price** (supaya harga coret supermarket seperti `Rp10.500` -> `Rp6.000` muncul di katalog)
- **Product Attributes / Variants** (untuk filter Kondisi Visual: Ukuran Mini, Bentuk Unik, Surplus Panen, Bintik Alami)
- **Shipping Costs / Delivery Methods** (untuk opsi Patungan Ongkir, Same Day, dan Drop Point)
- **Customer Reviews** (supaya pembeli bisa menulis ulasan di halaman detail produk)

Klik **Save**.

---

## Langkah 2: Atur Warna, Font, dan Logo ReHarvest

1. Buka menu **Website**, lalu klik tombol **Edit** di pojok kanan atas.
2. Masuk ke tab **Theme** di panel sebelah kanan:
   - **Colors -> Primary:** `#2C5B28` (Hijau daun tua ReHarvest)
   - **Colors -> Secondary:** `#C95D1A` (Oranye panen untuk aksen hemat)
   - **Colors -> Light / Background:** `#F6F4EC` (Krem organik hangat)
   - **Colors -> Dark / Body Text:** `#1D261C`
   - **Headings Font:** `Fraunces` (atau `Merriweather` jika tidak tersedia di daftar)
   - **Body Font:** `Plus Jakarta Sans`
3. Klik area logo di header kiri atas, ganti gambar dengan file `img/logo.jpg` dari folder proyek ReHarvest.
4. Atur menu navigasi atas (**Site -> Menu Editor**) menjadi 5 menu utama:
   - `Beranda` (`/`)
   - `Katalog` (`/shop`)
   - `Smart Bundles` (`/shop/category/smart-cooking-bundles`)
   - `Demand Request` (`/demand-request`)
   - `Dashboard Petani` (`/dashboard-petani`)

---

## Langkah 3: Import Massal Produk & Smart Cooking Bundles

Supaya tidak perlu mengetik 12 produk satu per satu, gunakan file CSV yang sudah disiapkan: **`odoo_products_import.csv`**.

1. Pertama, buat 4 kategori di **Website -> eCommerce -> eCommerce Categories**:
   - `Sayur`
   - `Buah`
   - `Bumbu & Cabai`
   - `Smart Cooking Bundles`
2. Buka **Website -> eCommerce -> Products**.
3. Klik ikon gerigi (Actions) di kiri atas dekat tulisan *Products*, lalu pilih **Import records**.
4. Klik **Upload File**, pilih **`odoo_products_import.csv`**.
5. Pastikan mapping kolom sudah cocok (`Name`, `Product Type`, `Sales Price`, `Compare to Price`, `Public Category`, `Internal Reference`, `Website Description`), lalu klik **Test** dan **Import**.
6. Setelah 12 produk masuk, buka masing-masing produk untuk:
   - Upload foto aktual dari folder `img/` (`prod-wortel.jpg`, `prod-tomat.jpg`, `bundle-sop.jpg`, dst.).
   - Klik tombol **Update Quantity** untuk mengisi stok awal (misalnya `26`, `34`, `40`).
   - Pastikan tombol **Published** di kanan atas produk berwarna hijau (On).

---

## Langkah 4: Setup 3 Opsi Pengiriman (Termasuk Patungan Ongkir)

Buka **Website -> Configuration -> Shipping Methods**, lalu klik **New** untuk membuat 3 metode pengiriman:

1. **Gabung Pesanan (Patungan Ongkir)**
   - Provider: `Fixed Price`
   - Fixed Price: `5000`
   - Description: `Pesanan searah digabung dalam satu rute pengiriman terjadwal agar ongkir lebih hemat.`
   - Aktifkan **Published** (On).
2. **Kirim Hari Ini (Same Day)**
   - Provider: `Fixed Price`
   - Fixed Price: `12000`
   - Description: `Langsung diproses dan diantar kurir lokal di hari yang sama.`
   - Aktifkan **Published** (On).
3. **Ambil di Drop Point Hub**
   - Provider: `Fixed Price`
   - Fixed Price: `0`
   - Description: `Ambil langsung di titik kumpul terdekat (Keputih, Gebang, atau Mulyosari).`
   - Aktifkan **Published** (On).

Untuk metode pembayaran, buka **Website -> Configuration -> Payment Providers**, lalu aktifkan **Wire Transfer** (ubah namanya menjadi `QRIS / Transfer Bank / E-Wallet`) dan/atau **Cash on Delivery (COD)**.

---

## Langkah 5: Buat Halaman Demand Request

1. Di Website Builder, klik **+ New -> Page**, beri nama `Demand Request` (URL `/demand-request`).
2. Tarik blok **Form** ke halaman.
3. Klik form tersebut, lalu di panel kanan atur **Action** menjadi **Create an Opportunity** (jika modul CRM aktif) atau **Send an E-mail**.
4. Tambahkan field berikut pada form:
   - `Nama Pembeli / Nama UMKM` (Text, Required)
   - `No. WhatsApp` (Phone, Required)
   - `Kategori` (Selection: `Sayur`, `Buah`, `Bumbu & Cabai`)
   - `Komoditas yang Dicari` (Text, placeholder: `Contoh: Tomat Merah, Kentang`)
   - `Jumlah Kebutuhan (kg)` (Number)
   - `Anggaran Maksimal (Rp)` (Number)
   - `Lokasi Pengiriman` (Selection: `Surabaya Timur`, `Surabaya Pusat`, `Surabaya Barat`, `Sidoarjo`, `Malang`)
   - `Catatan Kondisi Fisik` (Multiline Text)
5. Ubah teks tombol submit menjadi **Kirim Permintaan & Cari Pemasok**.

---

## Langkah 6: Pasang Custom CSS & Halaman Dashboard Petani

### A. Custom CSS agar Tampilan Odoo Seperti ReHarvest
Buka **Website -> Configuration -> Settings -> Website Info**, atau saat mode **Edit** klik **Site -> HTML / CSS Editor** (jika tersedia di paketmu) atau tambahkan blok **Embed Code** di halaman Beranda, lalu tempel kode CSS berikut:

```html
<style>
  body {
    background-color: #f6f4ec !important;
    color: #1d261c !important;
  }
  .btn-primary {
    background-color: #2c5b28 !important;
    border-color: #2c5b28 !important;
    border-radius: 12px !important;
    font-weight: 700 !important;
  }
  .btn-primary:hover {
    background-color: #1f441c !important;
  }
  .oe_product_cart {
    background: #ffffff !important;
    border: 1px solid #dfe4d7 !important;
    border-radius: 16px !important;
    overflow: hidden !important;
    box-shadow: 0 2px 8px rgba(29, 38, 28, 0.05) !important;
  }
  .o_wsale_products_grid_table_wrapper .oe_product_image img {
    object-fit: cover !important;
  }
</style>
```

### B. Cara Cerdas Menampilkan Dashboard Petani & Simulasi Penuh di Odoo Online
Karena Odoo Online standar tidak memiliki fitur Multi-Vendor / Dashboard Petani bawaan (komisi 8%, seller matching otomatis), kamu bisa menanamkan langsung prototype ReHarvest yang sudah live di GitHub Pages ke dalam halaman `/dashboard-petani` di Odoo:

1. Buat halaman baru: **+ New -> Page**, beri nama `Dashboard Petani` (URL `/dashboard-petani`).
2. Tarik blok **Embed Code** ke halaman tersebut.
3. Tempel kode berikut:

```html
<div style="max-width: 1240px; margin: 20px auto; border-radius: 18px; overflow: hidden; border: 1px solid #dfe4d7; box-shadow: 0 10px 28px rgba(29,38,28,0.08);">
  <iframe
    src="https://mahdifarras.github.io/reharvest/"
    title="Portal Interaktif ReHarvest"
    style="width: 100%; height: 860px; border: none; display: block;"
    loading="lazy">
  </iframe>
</div>
```

Dengan cara ini, pengguna tetap berada di domain Odoo milikmu (`*.odoo.com`), sementara seluruh fitur eCommerce inti (katalog, keranjang, checkout, stok, CRM Demand Request, portal tracking) berjalan secara native di database Odoo!

---

## Langkah 7: Tracking Order di Odoo Online

1. Saat pembeli menyelesaikan checkout di `/shop`, pesanan otomatis tercatat di **Sales -> Orders**.
2. Pembeli cukup login dan klik menu **My Account -> Sales Orders** di pojok kanan atas website Odoo untuk melihat status pesanan, faktur, dan progres pengiriman.
3. Dari sisi admin/petani di backend Odoo, cukup klik **Confirm** pada Sales Order lalu klik **Delivery -> Validate** agar status pengiriman berubah otomatis di halaman Customer Portal pembeli.
