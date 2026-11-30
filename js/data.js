const INITIAL_PRODUCTS = [
  {
    id: "p-wortel",
    name: "Wortel Nonstandar 500 gr",
    category: "sayur",
    unit: "500 gr",
    price: 6000,
    marketPrice: 10500,
    stock: 26,
    seller: "Kelompok Tani Jaya Makmur",
    location: "Batu",
    harvestedAt: "Panen kemarin pagi",
    freshOrder: 1,
    conditionTag: "Ukuran Mini",
    conditionSummary: "Ukuran lebih pendek dan sedikit melengkung, rasa tetap manis dan renyah.",
    conditionDetail: "Wortel berukuran lebih pendek sekitar 9 sampai 12 cm dan beberapa sedikit bercabang. Tidak ada bagian busuk, kulit sudah dicuci bersih, sangat cocok untuk sop, tumis, atau jus.",
    storageTip: "Simpan di wadah kedap udara atau plastik berlubang di rak sayur kulkas tanpa dicuci ulang. Tahan segar hingga 6 hari.",
    shelfLife: "5 sampai 7 hari di kulkas",
    image: "img/prod-wortel.jpg",
    weightKg: 0.5,
    reviews: [
      { user: "Raka (Anak Kos Keputih)", rating: 5, text: "Wortelnya kecil tapi manis banget buat sop. Harga jauh lebih hemat dari minimarket." },
      { user: "Warung Soto Bu Yanti", rating: 5, text: "Untuk dipotong dadu tidak kelihatan bedanya, stok selalu segar." }
    ]
  },
  {
    id: "p-tomat",
    name: "Tomat Merah Campur 500 gr",
    category: "sayur",
    unit: "500 gr",
    price: 7000,
    marketPrice: 12000,
    stock: 34,
    seller: "Kelompok Tani Jaya Makmur",
    location: "Batu",
    harvestedAt: "Panen pagi ini",
    freshOrder: 1,
    conditionTag: "Surplus Panen",
    conditionSummary: "Ukuran campur kecil sampai sedang, matang pas untuk sambal dan masakan berkuah.",
    conditionDetail: "Bentuk buah tidak seragam dan ada sedikit goresan ranting pada kulit luar. Daging buah tetap padat, merah merata, dan tinggi air. Cocok untuk sambal penyetan, saus, atau sayur sop.",
    storageTip: "Letakkan di suhu ruang sejuk bila akan dipakai dalam 2 hari, atau simpan di laci kulkas agar tahan lebih lama.",
    shelfLife: "3 sampai 5 hari di kulkas",
    image: "img/prod-tomat.jpg",
    weightKg: 0.5,
    reviews: [
      { user: "Penyetan Mas Hadi", rating: 5, text: "Pas banget buat bikin sambal tiap hari, dagingnya merah dan nggak bonyok." }
    ]
  },
  {
    id: "p-kentang",
    name: "Kentang Kebun Dieng 1 kg",
    category: "sayur",
    unit: "1 kg",
    price: 12000,
    marketPrice: 20000,
    stock: 40,
    seller: "Tani Sejahtera Pujon",
    location: "Pujon",
    harvestedAt: "Panen 2 hari lalu",
    freshOrder: 2,
    conditionTag: "Bentuk Unik",
    conditionSummary: "Bentuk agak lonjong dan ukuran tidak seragam, kulit tipis mudah dikupas.",
    conditionDetail: "Kentang kuning jenis granola yang ukurannya bervariasi antara kecil hingga sedang. Ada sedikit bekas panen di kulit luar yang hilang begitu dikupas. Tekstur pulen untuk perkedel, balado, atau rendang.",
    storageTip: "Simpan di tempat kering, gelap, dan berventilasi baik. Jangan simpan di dalam kulkas agar rasa tidak berubah manis.",
    shelfLife: "10 sampai 14 hari suhu ruang",
    image: "img/prod-kentang.jpg",
    weightKg: 1,
    reviews: [
      { user: "Katering Dapur Mbak Lin", rating: 5, text: "Langganan buat kentang balado. Pulen dan hemat biaya bahan baku." }
    ]
  },
  {
    id: "p-sawi",
    name: "Sawi Hijau & Pakcoy 500 gr",
    category: "sayur",
    unit: "500 gr",
    price: 5500,
    marketPrice: 9500,
    stock: 18,
    seller: "Mitra Mlijo Pak Slamet (Keputih)",
    location: "Batu",
    harvestedAt: "Panen subuh ini",
    freshOrder: 1,
    conditionTag: "Bintik Alami",
    conditionSummary: "Beberapa daun terluar ada lubang kecil alami, batang tetap renyah dan segar.",
    conditionDetail: "Sawi hijau dan pakcoy segar dengan sedikit lubang bekas serangga alami pada 1 atau 2 helai daun luar karena minim pestisida. Bagian dalam mulus, renyah, dan manis.",
    storageTip: "Bungkus dengan tisu dapur kering lalu masukkan ke plastik klip di rak bawah kulkas.",
    shelfLife: "3 sampai 4 hari di kulkas",
    image: "img/prod-sawi.jpg",
    weightKg: 0.5,
    reviews: [
      { user: "Dina (Mahasiswi ITS)", rating: 5, text: "Pas banget buat campuran mie rebus sama tumis bawang putih." }
    ]
  },
  {
    id: "p-apel",
    name: "Apel Malang Nonstandar 1 kg",
    category: "buah",
    unit: "1 kg",
    price: 14000,
    marketPrice: 25000,
    stock: 22,
    seller: "Kelompok Tani Jaya Makmur",
    location: "Batu",
    harvestedAt: "Panen kemarin",
    freshOrder: 2,
    conditionTag: "Bintik Alami",
    conditionSummary: "Ada bintik alami di kulit dan ukuran sedang kecil, daging renyah segar.",
    conditionDetail: "Apel Manalagi dan Anna hasil kebun Batu dengan warna kulit tidak merata serta bintik alami akibat cuaca. Rasa tetap manis asam segar, cocok dimakan langsung, dibuat jus, atau pie apel.",
    storageTip: "Simpan di kulkas agar kerenyahannya terjaga hingga hampir dua minggu.",
    shelfLife: "10 sampai 14 hari di kulkas",
    image: "img/prod-apel.jpg",
    weightKg: 1,
    reviews: [
      { user: "Kedai Jus Segar Mulyosari", rating: 5, text: "Buat jus apel enak banget, manis alami dan harganya masuk akal." }
    ]
  },
  {
    id: "p-cabai",
    name: "Cabai Merah & Rawit Campur 250 gr",
    category: "bumbu",
    unit: "250 gr",
    price: 9500,
    marketPrice: 16500,
    stock: 30,
    seller: "Tani Harapan Pasuruan",
    location: "Pasuruan",
    harvestedAt: "Panen pagi ini",
    freshOrder: 1,
    conditionTag: "Ukuran Mini",
    conditionSummary: "Panjang cabai beragam dan sebagian agak bengkok, tingkat pedas tetap mantap.",
    conditionDetail: "Campuran cabai merah keriting dan cabai rawit merah dengan ukuran yang tidak seragam. Tangkai masih hijau segar dan tidak layu. Sangat ekonomis untuk stok sambal UMKM.",
    storageTip: "Buang tangkai, simpan dalam wadah tertutup beralas tisu dapur bersama 1 siung bawang putih kupas di kulkas.",
    shelfLife: "6 sampai 8 hari di kulkas",
    image: "img/prod-cabai.jpg",
    weightKg: 0.25,
    reviews: [
      { user: "Geprek Mas Rio", rating: 5, text: "Pedasnya nendang, tidak ada yang busuk. Sangat membantu saat harga cabai naik." }
    ]
  },
  {
    id: "p-bawang",
    name: "Bawang Merah & Putih Mini 500 gr",
    category: "bumbu",
    unit: "500 gr",
    price: 13500,
    marketPrice: 22000,
    stock: 28,
    seller: "Tani Sejahtera Pujon",
    location: "Dieng",
    harvestedAt: "Panen 3 hari lalu",
    freshOrder: 3,
    conditionTag: "Ukuran Mini",
    conditionSummary: "Siung berukuran lebih kecil dari standar supermarket, aroma tetap kuat dan harum.",
    conditionDetail: "Paket campuran bawang merah 350 gr dan bawang putih 150 gr berukuran kecil. Kulit kering bersih dan tidak bertunas, sangat harum saat ditumis atau digoreng.",
    storageTip: "Simpan di keranjang terbuka di tempat kering yang tidak terkena sinar matahari langsung.",
    shelfLife: "14 sampai 21 hari suhu ruang",
    image: "img/prod-bawang.jpg",
    weightKg: 0.5,
    reviews: [
      { user: "Ibu Ratna", rating: 4, text: "Agak kecil saat dikupas tapi wanginya lebih kuat dari bawang besar." }
    ]
  },
  {
    id: "p-pisang",
    name: "Pisang Ambon Matang Pohon 1 Sisir",
    category: "buah",
    unit: "1 sisir (~1.2 kg)",
    price: 11000,
    marketPrice: 20000,
    stock: 15,
    seller: "Mitra Kebun Lembang",
    location: "Lembang",
    harvestedAt: "Panen 2 hari lalu",
    freshOrder: 2,
    conditionTag: "Bintik Alami",
    conditionSummary: "Kulit mulai berbintik gula alami, tingkat kemanisan paling puncak untuk smoothie dan bolu.",
    conditionDetail: "Pisang sudah matang sempurna dengan bintik cokelat alami pada kulit yang menandakan kadar gula alami tinggi. Daging buah putih bersih, lembut, dan harum. Ideal untuk langsung dimakan, banana bread, atau jus.",
    storageTip: "Segera konsumsi dalam 2 hari atau kupas lalu bekukan di freezer untuk bahan smoothie.",
    shelfLife: "2 sampai 3 hari suhu ruang",
    image: "img/prod-pisang.jpg",
    weightKg: 1.2,
    reviews: [
      { user: "Bakery Mini Gebang", rating: 5, text: "Bintik gulanya bikin aroma bolu pisang makin wangi, tidak perlu banyak gula tambahan." }
    ]
  }
];

const INITIAL_BUNDLES = [
  {
    id: "b-sop",
    name: "Paket Sop Hangat Anak Kos",
    audience: "kos",
    portionLabel: "1 sampai 2 porsi masak",
    price: 15000,
    marketPrice: 24500,
    weightKg: 0.9,
    seller: "Kelompok Tani Jaya Makmur",
    description: "Semua bahan sop rumahan dalam takaran pas sekali masak, tanpa sisa sayur layu di kulkas.",
    ingredients: ["Wortel Mini 250 gr", "Kentang 300 gr", "Kol & Seledri 200 gr", "Bawang & Tomat 150 gr"],
    image: "img/bundle-sop.jpg"
  },
  {
    id: "b-tumis",
    name: "Paket Tumis & Capcay Praktis",
    audience: "keluarga",
    portionLabel: "3 sampai 4 porsi masak",
    price: 18500,
    marketPrice: 31000,
    weightKg: 1.1,
    seller: "Kebun Organik Sumber Brantas",
    description: "Kombinasi sayuran hijau renyah dan bumbu dasar untuk menu tumisan cepat sepulang kerja atau kuliah.",
    ingredients: ["Sawi & Pakcoy 400 gr", "Wortel 250 gr", "Cabai Campur 100 gr", "Bawang Merah & Putih 200 gr"],
    image: "img/bundle-tumis.jpg"
  },
  {
    id: "b-jus",
    name: "Paket Jus & Smoothie Segar",
    audience: "kos",
    portionLabel: "4 sampai 5 gelas jus",
    price: 19500,
    marketPrice: 34000,
    weightKg: 1.4,
    seller: "Kelompok Tani Jaya Makmur",
    description: "Buah dan sayur matang optimal dengan kemanisan alami. Sangat cocok untuk minuman sehat harian.",
    ingredients: ["Apel Malang 500 gr", "Pisang Matang 500 gr", "Tomat Merah 250 gr", "Wortel Mini 150 gr"],
    image: "img/bundle-jus.jpg"
  },
  {
    id: "b-umkm",
    name: "Paket Dasar Warung & Sambal UMKM",
    audience: "umkm",
    portionLabel: "Stok 2 hari warung makan",
    price: 58000,
    marketPrice: 92000,
    weightKg: 5.0,
    seller: "Tani Sejahtera Pujon",
    description: "Paket bahan baku volume menengah khusus warung penyetan, soto, dan katering harian agar HPP tetap terjaga.",
    ingredients: ["Tomat 1.5 kg", "Kentang 1.5 kg", "Wortel 1 kg", "Cabai Campur 500 gr", "Bawang 500 gr"],
    image: "img/hero-harvest.jpg"
  }
];

const INITIAL_DEMANDS = [
  {
    id: "req-101",
    buyerName: "Warung Penyetan Mas Hadi",
    category: "Sayur",
    product: "Tomat Merah",
    qtyKg: 15,
    budget: 180000,
    location: "Surabaya Timur (Area ITS / Sukolilo)",
    notes: "Ukuran campur tidak masalah, butuh yang merah matang untuk stok sambal 3 hari.",
    createdAt: "Hari ini, 09.15 WIB",
    status: "3 Pemasok Cocok"
  },
  {
    id: "req-102",
    buyerName: "Katering Sehat Gebang",
    category: "Sayur",
    product: "Kentang & Wortel",
    qtyKg: 20,
    budget: 230000,
    location: "Surabaya Timur (Area ITS / Sukolilo)",
    notes: "Untuk olahan perkedel dan sop harian, bentuk tidak seragam tidak masalah.",
    createdAt: "Kemarin, 16.40 WIB",
    status: "2 Pemasok Cocok"
  }
];

const INITIAL_ORDERS = [
  {
    id: "RH-20261128-019",
    date: "28 Nov 2026, 18.20 WIB",
    buyerName: "Najma Fatimatuz",
    items: [
      { name: "Wortel Nonstandar 500 gr", qty: 2, price: 6000, weightKg: 0.5 },
      { name: "Paket Sop Hangat Anak Kos", qty: 1, price: 15000, weightKg: 0.9 }
    ],
    subtotal: 27000,
    shippingCost: 5000,
    shippingLabel: "Gabung Pesanan (Patungan Ongkir)",
    deliverySlot: "Besok Pagi (07.00 - 10.00 WIB)",
    paymentMethod: "QRIS",
    address: "Jl. Teknik Kimia No. 14, Keputih, Sukolilo, Surabaya",
    savedAmount: 18500,
    totalKg: 1.9,
    step: 2 // 0: Pesanan Diterima, 1: Stok Dikonfirmasi, 2: Rute Digabung, 3: Dalam Pengiriman, 4: Selesai
  }
];

const ORDER_STEPS = [
  "Pesanan Diterima",
  "Stok Dikonfirmasi Penjual",
  "Dijemput Kurir Mlijo",
  "Dalam Pengantaran Mlijo",
  "Produk Diterima"
];

const INITIAL_MLIJO = [
  {
    id: "ml-1",
    name: "Pak Slamet",
    vehicle: "Motor Box Sayur",
    area: "Keputih, Gebang & Area ITS",
    schedule: "Pagi 06.00 - 09.30 WIB | Sore 15.30 - 18.00 WIB",
    fee: 3000,
    rating: "4.9",
    ordersDone: 142,
    status: "Siap Antar"
  },
  {
    id: "ml-2",
    name: "Bu Yati",
    vehicle: "Gerobak Motor Keliling",
    area: "Mulyosari, Kalisari & Sutorejo",
    schedule: "Pagi 05.30 - 09.00 WIB",
    fee: 3000,
    rating: "4.8",
    ordersDone: 118,
    status: "Siap Antar"
  },
  {
    id: "ml-3",
    name: "Mas Hendra",
    vehicle: "Motor Keranjang Ganda",
    area: "Sukolilo, Klampis & Manyar",
    schedule: "Pagi 06.30 - 10.00 WIB | Sore 16.00 - 18.30 WIB",
    fee: 3000,
    rating: "4.9",
    ordersDone: 96,
    status: "Sedang Keliling"
  }
];
