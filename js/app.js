(function () {
  const STORAGE_KEY = "reharvest_app_state_v1";

  const defaultState = {
    role: "buyer",
    sellerType: "petani",
    view: "beranda",
    sellerTab: "ringkasan",
    profileTab: "orders",
    user: {
      loggedIn: true,
      name: "Najma Fatimatuz",
      username: "@najma.umkm",
      email: "najma@reharvest.id",
      phone: "081234567890",
      segment: "UMKM Kuliner",
      address: "Jl. Teknik Kimia No. 14, Keputih, Sukolilo, Surabaya",
      addresses: [
        {
          label: "Dapur Utama (Keputih)",
          receiver: "Najma Fatimatuz",
          phone: "081234567890",
          full: "Jl. Teknik Kimia No. 14, Keputih, Sukolilo, Surabaya"
        }
      ],
      selectedAddressIndex: 0
    },
    products: structuredClone(INITIAL_PRODUCTS),
    bundles: structuredClone(INITIAL_BUNDLES),
    cart: [
      {
        id: "p-wortel",
        type: "product",
        name: "Wortel Nonstandar 500 gr",
        unit: "500 gr",
        price: 6000,
        marketPrice: 10500,
        weightKg: 0.5,
        image: "img/prod-wortel.jpg",
        qty: 2
      },
      {
        id: "p-tomat",
        type: "product",
        name: "Tomat Merah Campur 500 gr",
        unit: "500 gr",
        price: 7000,
        marketPrice: 12000,
        weightKg: 0.5,
        image: "img/prod-tomat.jpg",
        qty: 1
      }
    ],
    demands: structuredClone(INITIAL_DEMANDS),
    orders: structuredClone(INITIAL_ORDERS),
    filters: {
      search: "",
      category: "semua",
      condition: "semua",
      location: "semua",
      sort: "featured",
      bundleCat: "semua"
    },
    shippingMethod: "keliling",
    selectedMlijoId: "ml-1",
    mlijoList: structuredClone(INITIAL_MLIJO),
    paymentMethod: "QRIS",
    deliverySlot: "Besok Pagi (07.00 - 10.00 WIB)"
  };

  let state = loadState();

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...structuredClone(defaultState),
          ...parsed,
          filters: { ...defaultState.filters, ...(parsed.filters || {}) },
          user: { ...defaultState.user, ...(parsed.user || {}) }
        };
      }
    } catch (err) {
      console.warn("Gagal memuat state:", err);
    }
    return structuredClone(defaultState);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("Gagal menyimpan state:", err);
    }
  }

  // ==================== HELPERS ====================
  function formatRp(num) {
    return "Rp" + Math.round(num).toLocaleString("id-ID");
  }

  function discountPercent(price, marketPrice) {
    if (!marketPrice || marketPrice <= price) return 0;
    return Math.round(((marketPrice - price) / marketPrice) * 100);
  }

  function showToast(msg, type = "success") {
    const stack = document.getElementById("toastStack");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3000);
  }

  function getShippingCost() {
    if (state.shippingMethod === "keliling") return 3000;
    if (state.shippingMethod === "gabung") return 5000;
    if (state.shippingMethod === "sameday") return 12000;
    return 0;
  }

  function getShippingLabel() {
    if (state.shippingMethod === "keliling") {
      const m = (state.mlijoList || INITIAL_MLIJO).find((x) => x.id === state.selectedMlijoId) || INITIAL_MLIJO[0];
      return `Antar via Mlijo (${m.name}, ${m.area})`;
    }
    if (state.shippingMethod === "gabung") return "Gabung Pesanan (Patungan Ongkir)";
    if (state.shippingMethod === "sameday") return "Kirim Hari Ini (Same Day)";
    return "Ambil di Drop Point Hub";
  }

  // ==================== NAVIGATION & ROLE ====================
  function setSellerType(type, switchDefaultTab = false) {
    state.sellerType = type === "mlijo" ? "mlijo" : "petani";
    const isMlijo = state.sellerType === "mlijo";

    const petaniBtn = document.getElementById("sellerTypePetaniBtn");
    const mlijoBtn = document.getElementById("sellerTypeMlijoBtn");
    if (petaniBtn) petaniBtn.classList.toggle("active", !isMlijo);
    if (mlijoBtn) mlijoBtn.classList.toggle("active", isMlijo);

    const eyebrow = document.getElementById("sellerModeEyebrow");
    const title = document.getElementById("sellerBannerTitle");
    const desc = document.getElementById("sellerBannerDesc");

    if (isMlijo) {
      if (eyebrow) eyebrow.textContent = "Dashboard Penjual: Mode Mlijo";
      if (title) title.textContent = "Mitra Mlijo Pak Slamet (Keputih & Area ITS)";
      if (desc) desc.textContent = "Atur status siap antar, kelola stok sayur gerobak/motor, dan terima pengantaran lokal dari petani ke pembeli.";
      if (switchDefaultTab) setSellerTab("mlijo");
    } else {
      if (eyebrow) eyebrow.textContent = "Dashboard Penjual: Mode Petani";
      if (title) title.textContent = "Kelompok Tani Jaya Makmur, Batu";
      if (desc) desc.textContent = "Kelola hasil panen nonstandar, konfirmasi pesanan masuk, dan tugaskan kurir mlijo keliling untuk antar ke pembeli.";
      if (switchDefaultTab) setSellerTab("ringkasan");
    }
    saveState();
  }

  function setRole(role) {
    state.role = role;
    const buyerNav = document.getElementById("buyerNav");
    const sellerNav = document.getElementById("sellerNav");
    const cartBtn = document.getElementById("cartBtn");

    document.getElementById("roleBuyerBtn").classList.toggle("active", role === "buyer");
    document.getElementById("roleSellerBtn").classList.toggle("active", role === "seller");

    if (role === "seller") {
      buyerNav.classList.add("hidden");
      sellerNav.classList.remove("hidden");
      cartBtn.classList.add("hidden");
      setView("seller");
      setSellerType(state.sellerType || "petani", false);
      setSellerTab(state.sellerTab || "ringkasan");
    } else {
      sellerNav.classList.add("hidden");
      buyerNav.classList.remove("hidden");
      cartBtn.classList.remove("hidden");
      setView(state.view === "seller" ? "beranda" : state.view);
    }
    buildMobileDrawer();
    saveState();
  }

  function setView(viewName) {
    state.view = viewName;
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add("active");

    document.querySelectorAll("#buyerNav .nav-link").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    document.getElementById("mobileDrawer").classList.add("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
    renderAll();
    saveState();
  }

  function setSellerTab(tabName) {
    state.sellerTab = tabName;
    document.querySelectorAll(".seller-panel").forEach((p) => p.classList.remove("active"));
    const panel = document.getElementById(`seller-${tabName}`);
    if (panel) panel.classList.add("active");

    document.querySelectorAll("#sellerNav .nav-link").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.sellerTab === tabName);
    });
    document.getElementById("mobileDrawer").classList.add("hidden");
    renderSellerDashboard();
    saveState();
  }

  function setProfileTab(tabName) {
    state.profileTab = tabName;
    document.querySelectorAll(".profile-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.ptab === tabName);
    });
    document.querySelectorAll(".ptab-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `ptab-${tabName}`);
    });
    renderProfile();
    saveState();
  }

  function buildMobileDrawer() {
    const container = document.getElementById("mobileDrawerLinks");
    if (state.role === "seller") {
      container.innerHTML = `
        <button class="nav-link ${state.sellerTab === "ringkasan" ? "active" : ""}" data-seller-tab="ringkasan">Ringkasan</button>
        <button class="nav-link ${state.sellerTab === "produk" ? "active" : ""}" data-seller-tab="produk">Produk &amp; Stok</button>
        <button class="nav-link ${state.sellerTab === "unggah" ? "active" : ""}" data-seller-tab="unggah">Unggah Panen</button>
        <button class="nav-link ${state.sellerTab === "pesanan" ? "active" : ""}" data-seller-tab="pesanan">Pesanan Masuk</button>
        <button class="nav-link ${state.sellerTab === "mlijo" ? "active" : ""}" data-seller-tab="mlijo">Kurir Mlijo</button>
        <button class="nav-link ${state.sellerTab === "permintaan" ? "active" : ""}" data-seller-tab="permintaan">Permintaan UMKM</button>
      `;
    } else {
      container.innerHTML = `
        <button class="nav-link ${state.view === "beranda" ? "active" : ""}" data-view="beranda">Beranda</button>
        <button class="nav-link ${state.view === "katalog" ? "active" : ""}" data-view="katalog">Katalog</button>
        <button class="nav-link ${state.view === "bundles" ? "active" : ""}" data-view="bundles">Smart Bundles</button>
        <button class="nav-link ${state.view === "demand" ? "active" : ""}" data-view="demand">Demand Request</button>
        <button class="nav-link ${state.view === "profil" ? "active" : ""}" data-view="profil">Profil &amp; Tracking</button>
      `;
    }
  }

  // ==================== CART ACTIONS ====================
  function addToCart(itemObj, qty = 1) {
    const existing = state.cart.find((c) => c.id === itemObj.id);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({ ...itemObj, qty });
    }
    saveState();
    updateNavBadges();
    showToast(`${itemObj.name} masuk ke keranjang`);
  }

  function updateCartQty(id, delta) {
    const idx = state.cart.findIndex((c) => c.id === id);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
    saveState();
    updateNavBadges();
    renderCheckout();
  }

  function updateNavBadges() {
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    document.getElementById("cartBadge").textContent = totalQty;

    const pendingSellerOrders = state.orders.filter((o) => o.step < 4).length;
    document.getElementById("sellerOrderCount").textContent = pendingSellerOrders;

    const initial = (state.user.name || "U").charAt(0).toUpperCase();
    document.getElementById("userAvatarInitial").textContent = initial;
    document.getElementById("userShortName").textContent = state.user.loggedIn
      ? state.user.name.split(" ")[0]
      : "Masuk";
  }

  // ==================== RENDER: PRODUCT CARD ====================
  function productCardHTML(p) {
    const disc = discountPercent(p.price, p.marketPrice);
    const isOut = p.stock <= 0;
    return `
      <article class="product-card">
        <div class="product-img-wrap" data-open-product="${p.id}">
          <img src="${p.image}" alt="${p.name}" loading="lazy" />
          <span class="cond-tag">${p.conditionTag}</span>
          ${disc > 0 ? `<span class="save-tag">Hemat ${disc}%</span>` : ""}
        </div>
        <div class="product-body">
          <div class="product-meta-top">
            <span>${p.location}</span>
            <span>Stok: ${p.stock}</span>
          </div>
          <h3 class="product-title" data-open-product="${p.id}">${p.name}</h3>
          <p class="product-note">${p.conditionSummary}</p>
          <div class="product-price-row">
            <span class="price-now">${formatRp(p.price)}</span>
            <span class="price-old">${formatRp(p.marketPrice)}</span>
          </div>
          <div class="product-actions">
            <button class="btn btn-soft btn-sm" data-open-product="${p.id}">Lihat Detail</button>
            <button class="btn btn-primary btn-sm" data-quick-add="${p.id}" ${isOut ? "disabled" : ""}>
              ${isOut ? "Habis" : "+ Keranjang"}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function bundleCardHTML(b) {
    const disc = discountPercent(b.price, b.marketPrice);
    return `
      <article class="bundle-card">
        <div class="bundle-img">
          <img src="${b.image}" alt="${b.name}" loading="lazy" />
          <span class="save-tag">Hemat ${disc}%</span>
        </div>
        <div class="bundle-body">
          <span class="bundle-portion">${b.portionLabel}</span>
          <h3>${b.name}</h3>
          <p class="bundle-desc">${b.description}</p>
          <div class="ingredient-chips">
            ${b.ingredients.map((i) => `<span>${i}</span>`).join("")}
          </div>
          <div class="bundle-footer">
            <div>
              <div class="price-now">${formatRp(b.price)}</div>
              <div class="price-old">${formatRp(b.marketPrice)}</div>
            </div>
            <button class="btn btn-primary btn-sm" data-add-bundle="${b.id}">+ Masuk Keranjang</button>
          </div>
        </div>
      </article>
    `;
  }

  function mlijoCardHTML(m, mode = "buyer") {
    const initials = m.name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    const isSelected = state.selectedMlijoId === m.id;
    return `
      <article class="mlijo-card">
        <div class="mlijo-top">
          <div class="mlijo-identity">
            <div class="mlijo-avatar">${initials}</div>
            <div>
              <strong>${m.name}</strong>
              <div class="muted-text" style="font-size:0.78rem;">${m.vehicle}</div>
            </div>
          </div>
          <span class="${m.status === "Siap Antar" ? "badge-green" : "badge-warm"}">${m.status}</span>
        </div>
        <div class="mlijo-meta">
          <span><strong>Area Rute:</strong> ${m.area}</span>
          <span><strong>Jadwal:</strong> ${m.schedule}</span>
          <span><strong>Rating:</strong> ★ ${m.rating} (${m.ordersDone} pengantaran)</span>
        </div>
        <div class="mlijo-foot">
          <strong>${formatRp(m.fee)} / antar</strong>
          ${
            mode === "buyer"
              ? `<button class="btn ${isSelected ? "btn-soft" : "btn-primary"} btn-sm" data-pick-mlijo="${m.id}">
                  ${isSelected ? "Dipilih sebagai Kurir" : "Pilih Kurir Ini"}
                </button>`
              : `<button class="btn btn-soft btn-sm" data-toggle-mlijo="${m.id}">Ubah Status</button>`
          }
        </div>
      </article>
    `;
  }

  // ==================== RENDER: BERANDA ====================
  function renderHome() {
    const extraKg = state.orders.reduce((s, o) => s + (o.totalKg || 0), 0);
    document.getElementById("impactKgStat").textContent = `${(1282 + extraKg).toLocaleString("id-ID", { maximumFractionDigits: 1 })} kg`;

    const homeProds = state.products.slice(0, 4);
    document.getElementById("homeProductGrid").innerHTML = homeProds.map(productCardHTML).join("");

    const homeBundles = state.bundles.slice(0, 3);
    document.getElementById("homeBundleGrid").innerHTML = homeBundles.map(bundleCardHTML).join("");

    const mlijoList = state.mlijoList || INITIAL_MLIJO;
    document.getElementById("homeMlijoGrid").innerHTML = mlijoList.map((m) => mlijoCardHTML(m, "buyer")).join("");
  }

  // ==================== RENDER: KATALOG ====================
  function renderCatalog() {
    const f = state.filters;
    const searchInput = document.getElementById("catalogSearchInput");
    if (searchInput && searchInput.value !== f.search) {
      searchInput.value = f.search;
    }

    let list = [...state.products];
    if (f.category !== "semua") {
      list = list.filter((p) => p.category === f.category);
    }
    if (f.condition !== "semua") {
      list = list.filter((p) => p.conditionTag === f.condition);
    }
    if (f.location !== "semua") {
      list = list.filter((p) => p.location === f.location);
    }
    if (f.search.trim()) {
      const q = f.search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.seller.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.conditionTag.toLowerCase().includes(q)
      );
    }

    if (f.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (f.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (f.sort === "discount") {
      list.sort((a, b) => discountPercent(b.price, b.marketPrice) - discountPercent(a.price, a.marketPrice));
    }
    if (f.sort === "fresh") list.sort((a, b) => a.freshOrder - b.freshOrder);

    document.getElementById("catalogResultMeta").textContent = `Menampilkan ${list.length} produk hasil panen nonstandar`;

    const grid = document.getElementById("catalogProductGrid");
    if (list.length === 0) {
      grid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;padding:36px;"><h3>Produk belum ditemukan</h3><p class="muted-text" style="margin:6px 0 14px;">Coba ubah filter atau ajukan kebutuhanmu lewat Demand Request.</p><button class="btn btn-primary" data-view="demand">Buat Demand Request</button></div>`;
    } else {
      grid.innerHTML = list.map(productCardHTML).join("");
    }
  }

  // ==================== RENDER: SMART BUNDLES ====================
  function renderBundles() {
    let list = [...state.bundles];
    if (state.filters.bundleCat !== "semua") {
      list = list.filter((b) => b.audience === state.filters.bundleCat);
    }
    document.getElementById("allBundleGrid").innerHTML = list.map(bundleCardHTML).join("");
  }

  // ==================== RENDER: PRODUCT DETAIL MODAL ====================
  let activeDetailId = null;
  let detailQty = 1;
  let activeDetailTab = "info";

  function openProductDetail(id) {
    const p = state.products.find((item) => item.id === id);
    if (!p) return;
    activeDetailId = id;
    detailQty = 1;
    activeDetailTab = "info";
    renderProductDetailModal();
    document.getElementById("productModal").classList.remove("hidden");
  }

  function renderProductDetailModal() {
    const p = state.products.find((item) => item.id === activeDetailId);
    if (!p) return;
    const disc = discountPercent(p.price, p.marketPrice);

    let tabBody = "";
    if (activeDetailTab === "info") {
      tabBody = `
        <strong>Detail Umum</strong>
        <ul>
          <li>Berat kemasan: ${p.unit}</li>
          <li>Pemasok: ${p.seller} (${p.location})</li>
          <li>Waktu panen: ${p.harvestedAt}</li>
          <li>Status kelayakan: Layak konsumsi 100%, sudah disortir dan dibersihkan</li>
        </ul>
      `;
    } else if (activeDetailTab === "kondisi") {
      tabBody = `
        <strong>Transparansi Kondisi Fisik (${p.conditionTag})</strong>
        <p style="margin-top:6px;">${p.conditionDetail}</p>
      `;
    } else if (activeDetailTab === "simpan") {
      tabBody = `
        <strong>Saran Penyimpanan</strong>
        <p style="margin-top:6px;">${p.storageTip}</p>
      `;
    } else {
      tabBody = `
        <strong>Estimasi Daya Tahan</strong>
        <p style="margin-top:6px;">Produk ini diperkirakan bertahan <strong>${p.shelfLife}</strong> sejak tanggal pengiriman. Disarankan memilih rute pengiriman tercepat atau patungan ongkir besok pagi agar tetap renyah.</p>
      `;
    }

    const reviewsHTML = (p.reviews || [])
      .map(
        (r) => `
        <div class="review-item">
          <strong>${r.user}</strong> <span style="color:#c95d1a;">${"★".repeat(r.rating)}</span>
          <p style="margin-top:3px;color:#4a5548;">${r.text}</p>
        </div>
      `
      )
      .join("");

    document.getElementById("productDetailContent").innerHTML = `
      <div>
        <div class="detail-img-box">
          <img src="${p.image}" alt="${p.name}" />
          <span class="cond-tag">${p.conditionTag}</span>
          ${disc > 0 ? `<span class="save-tag">Hemat ${disc}%</span>` : ""}
        </div>
        <div class="review-box">
          <strong>Ulasan Pembeli (${(p.reviews || []).length})</strong>
          ${reviewsHTML || '<p class="muted-text" style="margin-top:6px;">Belum ada ulasan.</p>'}
          <form id="addReviewForm" style="display:flex;gap:8px;margin-top:10px;">
            <input type="text" id="newReviewText" placeholder="Tulis pengalamanmu tentang produk ini..." required style="flex:1;padding:8px 10px;border:1px solid var(--border);border-radius:9px;font-size:0.82rem;" />
            <button type="submit" class="btn btn-soft btn-sm">Kirim</button>
          </form>
        </div>
      </div>

      <div class="detail-info">
        <span class="badge-green">${p.harvestedAt}</span>
        <h2 style="margin-top:8px;">${p.name}</h2>
        <div class="detail-seller">${p.seller} | ${p.location} | Stok tersedia: <strong>${p.stock}</strong></div>

        <div class="detail-price-box">
          <span class="price-now">${formatRp(p.price)}</span>
          <span class="price-old">${formatRp(p.marketPrice)}</span>
          <span class="badge-warm">Hemat ${formatRp(p.marketPrice - p.price)}</span>
        </div>

        <div class="detail-buy-row">
          <div class="qty-control">
            <button type="button" id="detailQtyMinus">-</button>
            <span id="detailQtyVal">${detailQty}</span>
            <button type="button" id="detailQtyPlus">+</button>
          </div>
          <button type="button" class="btn btn-primary" id="detailAddCartBtn" style="flex:1;" ${p.stock <= 0 ? "disabled" : ""}>
            ${p.stock <= 0 ? "Stok Habis" : `Tambah ke Keranjang (${formatRp(p.price * detailQty)})`}
          </button>
        </div>

        <div class="detail-tabs">
          <button class="detail-tab-btn ${activeDetailTab === "info" ? "active" : ""}" data-dtab="info">Informasi Produk</button>
          <button class="detail-tab-btn ${activeDetailTab === "kondisi" ? "active" : ""}" data-dtab="kondisi">Kondisi Produk</button>
          <button class="detail-tab-btn ${activeDetailTab === "simpan" ? "active" : ""}" data-dtab="simpan">Penyimpanan</button>
          <button class="detail-tab-btn ${activeDetailTab === "tahan" ? "active" : ""}" data-dtab="tahan">Daya Tahan</button>
        </div>
        <div class="detail-tab-content">${tabBody}</div>
      </div>
    `;
  }

  // ==================== RENDER: DEMAND REQUEST & MATCHING ====================
  function renderDemand() {
    const latestReq = state.demands[0];
    const queryWords = latestReq
      ? latestReq.product.toLowerCase().split(/[\s,&]+/).filter(Boolean)
      : [];

    let matched = state.products.filter((p) => {
      if (queryWords.length === 0) return true;
      const hay = `${p.name} ${p.category} ${p.conditionTag}`.toLowerCase();
      return queryWords.some((w) => hay.includes(w));
    });

    if (matched.length === 0) {
      matched = state.products.slice(0, 3);
    }

    document.getElementById("matchCountBadge").textContent = `${matched.length} Pemasok Cocok`;
    document.getElementById("matchSubtitle").textContent = latestReq
      ? `Dicocokkan untuk permintaan: ${latestReq.product} (${latestReq.qtyKg} kg, anggaran ${formatRp(latestReq.budget)})`
      : "Penawaran aktif dari petani mitra.";

    document.getElementById("sellerMatchList").innerHTML = matched
      .map((p) => {
        const reqKg = latestReq ? latestReq.qtyKg : 5;
        const unitPerKg = Math.round(p.price / (p.weightKg || 1));
        const estTotal = unitPerKg * reqKg;
        const fitsBudget = latestReq ? estTotal <= latestReq.budget : true;
        return `
          <div class="match-card">
            <img src="${p.image}" alt="${p.name}" />
            <div>
              <h4>${p.name}</h4>
              <p>${p.seller} (${p.location}) | Stok: ${p.stock}</p>
              <span class="${fitsBudget ? "badge-green" : "badge-warm"}" style="margin-top:4px;">
                ${fitsBudget ? "Sesuai Anggaran" : "Penawaran Mendekati"}
              </span>
            </div>
            <div class="match-right">
              <strong>${formatRp(unitPerKg)}/kg</strong>
              <button class="btn btn-primary btn-sm" data-accept-match="${p.id}">Terima &amp; Pesan</button>
            </div>
          </div>
        `;
      })
      .join("");

    document.getElementById("myRequestCount").textContent = `${state.demands.length} permintaan`;
    document.getElementById("demandHistoryList").innerHTML = state.demands
      .map(
        (d) => `
        <div class="req-history-item">
          <div>
            <strong>${d.product} (${d.qtyKg} kg)</strong>
            <p class="muted-text">${d.location} | Anggaran ${formatRp(d.budget)} | ${d.createdAt}</p>
            ${d.notes ? `<p style="font-size:0.78rem;color:var(--muted);margin-top:2px;">Catatan: ${d.notes}</p>` : ""}
          </div>
          <span class="badge-green">${d.status}</span>
        </div>
      `
      )
      .join("");
  }

  // ==================== RENDER: CHECKOUT ====================
  function renderCheckout() {
    const emptyEl = document.getElementById("checkoutEmptyState");
    const contentEl = document.getElementById("checkoutContent");

    if (state.cart.length === 0) {
      emptyEl.classList.remove("hidden");
      contentEl.classList.add("hidden");
      return;
    }

    emptyEl.classList.add("hidden");
    contentEl.classList.remove("hidden");

    const totalItems = state.cart.reduce((s, i) => s + i.qty, 0);
    document.getElementById("cartItemCountLabel").textContent = `${totalItems} item`;

    document.getElementById("cartItemsList").innerHTML = state.cart
      .map(
        (item) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" />
          <div>
            <h4>${item.name}</h4>
            <div class="sub">${item.unit || "Paket"} | ${formatRp(item.price)}</div>
            <div style="margin-top:6px;" class="qty-control">
              <button type="button" data-cart-dec="${item.id}">-</button>
              <span>${item.qty}</span>
              <button type="button" data-cart-inc="${item.id}">+</button>
            </div>
          </div>
          <strong style="font-size:0.9rem;">${formatRp(item.price * item.qty)}</strong>
        </div>
      `
      )
      .join("");

    const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
    const marketSubtotal = state.cart.reduce((s, i) => s + (i.marketPrice || i.price) * i.qty, 0);
    const saved = Math.max(0, marketSubtotal - subtotal);
    const shipping = getShippingCost();
    const total = subtotal + shipping;

    document.getElementById("cartSavingsAmount").textContent = formatRp(saved);
    document.getElementById("summarySubtotal").textContent = formatRp(subtotal);
    document.getElementById("summaryShipping").textContent = shipping === 0 ? "Gratis" : formatRp(shipping);
    document.getElementById("summaryTotal").textContent = formatRp(total);

    const addr = state.user.addresses[state.user.selectedAddressIndex] || state.user.addresses[0];
    document.getElementById("selectedAddressBox").innerHTML = `
      <strong>${addr.label}</strong> (${addr.receiver})<br />
      <span class="muted-text">${addr.phone}</span><br />
      <span>${addr.full}</span>
    `;

    // Mlijo courier picker visibility & options
    const mlijoWrap = document.getElementById("mlijoPickerWrap");
    const mlijoSelect = document.getElementById("mlijoCourierSelect");
    const mlijoList = state.mlijoList || INITIAL_MLIJO;
    if (mlijoWrap && mlijoSelect) {
      mlijoWrap.classList.toggle("hidden", state.shippingMethod !== "keliling");
      mlijoSelect.innerHTML = mlijoList
        .map(
          (m) => `<option value="${m.id}" ${m.id === state.selectedMlijoId ? "selected" : ""}>${m.name} (${m.area}) - ${m.status}</option>`
        )
        .join("");
    }
  }

  // ==================== RENDER: PROFIL & TRACKING ====================
  function renderProfile() {
    const u = state.user;
    document.getElementById("profileAvatarLg").textContent = (u.name || "U").charAt(0).toUpperCase();
    document.getElementById("profileDisplayName").textContent = u.name;
    document.getElementById("profileUsername").textContent = u.username;
    document.getElementById("profileSegmentBadge").textContent = u.segment;

    document.getElementById("profName").value = u.name;
    document.getElementById("profEmail").value = u.email;
    document.getElementById("profPhone").value = u.phone;
    document.getElementById("profType").value = u.segment;
    document.getElementById("profAddress").value = u.address;

    const totalSpent = state.orders.reduce((s, o) => s + o.subtotal + o.shippingCost, 0);
    const totalSaved = state.orders.reduce((s, o) => s + (o.savedAmount || 0), 0);
    const totalKg = state.orders.reduce((s, o) => s + (o.totalKg || 0), 0);
    document.getElementById("userTotalSpent").textContent = formatRp(totalSpent);
    document.getElementById("userTotalSaved").textContent = formatRp(totalSaved);
    document.getElementById("userFoodSaved").textContent = `${totalKg.toFixed(1)} kg`;

    const container = document.getElementById("ordersListContainer");
    if (state.orders.length === 0) {
      container.innerHTML = `<div class="card"><p class="muted-text">Belum ada pesanan. Yuk mulai belanja di katalog.</p></div>`;
      return;
    }

    container.innerHTML = state.orders
      .map((o) => {
        const stepsHTML = ORDER_STEPS.map((label, idx) => {
          let cls = "";
          if (idx < o.step) cls = "done";
          else if (idx === o.step) cls = "current";
          return `<div class="track-step ${cls}">${idx + 1}. ${label}</div>`;
        }).join("");

        return `
          <div class="order-card">
            <div class="order-head">
              <div>
                <div class="order-id">${o.id}</div>
                <div class="order-date">${o.date} | ${o.shippingLabel} | ${o.paymentMethod}</div>
              </div>
              <span class="${o.step >= 4 ? "badge-green" : "badge-warm"}">${ORDER_STEPS[o.step]}</span>
            </div>

            <div class="order-items-mini">
              ${o.items.map((it) => `<span class="order-item-pill">${it.name} x${it.qty}</span>`).join("")}
            </div>

            <div class="tracking-steps">${stepsHTML}</div>

            <div class="order-foot">
              <div>
                <span class="muted-text">Total Bayar: </span>
                <strong>${formatRp(o.subtotal + o.shippingCost)}</strong>
                <span class="muted-text" style="margin-left:8px;">(${o.deliverySlot})</span>
              </div>
              ${
                o.step < 4
                  ? `<button class="btn btn-soft btn-sm" data-advance-order="${o.id}">Simulasikan Tahap Berikutnya &rarr;</button>`
                  : `<span class="badge-green">Pesanan Selesai</span>`
              }
            </div>
          </div>
        `;
      })
      .join("");
  }

  // ==================== RENDER: SELLER DASHBOARD ====================
  function renderSellerDashboard() {
    const activeCount = state.products.filter((p) => p.stock > 0).length;
    const incomingCount = state.orders.filter((o) => o.step < 4).length;
    const grossRevenue = state.orders.reduce((s, o) => s + o.subtotal, 0);
    const netRevenue = Math.round(grossRevenue * 0.92); // Komisi platform 8%
    const totalKg = state.orders.reduce((s, o) => s + (o.totalKg || 0), 0);

    document.getElementById("kpiActiveProducts").textContent = activeCount;
    document.getElementById("kpiIncomingOrders").textContent = incomingCount;
    document.getElementById("kpiSellerRevenue").textContent = formatRp(netRevenue);
    document.getElementById("kpiSellerKg").textContent = `${totalKg.toFixed(1)} kg`;

    // Overview Orders
    const ovOrders = document.getElementById("sellerOverviewOrders");
    ovOrders.innerHTML = state.orders
      .slice(0, 3)
      .map(
        (o) => `
        <div class="req-history-item" style="margin-bottom:10px;">
          <div>
            <strong>${o.id} (${o.buyerName})</strong>
            <p class="muted-text">${o.items.length} jenis produk | ${formatRp(o.subtotal)} | ${ORDER_STEPS[o.step]}</p>
          </div>
          ${
            o.step < 4
              ? `<button class="btn btn-primary btn-sm" data-advance-order="${o.id}">Proses</button>`
              : `<span class="badge-green">Selesai</span>`
          }
        </div>
      `
      )
      .join("");

    // Overview Demands
    const ovDemands = document.getElementById("sellerOverviewDemands");
    ovDemands.innerHTML = state.demands
      .slice(0, 3)
      .map(
        (d) => `
        <div class="req-history-item" style="margin-bottom:10px;">
          <div>
            <strong>${d.product} (${d.qtyKg} kg)</strong>
            <p class="muted-text">${d.buyerName} | Anggaran ${formatRp(d.budget)}</p>
          </div>
          <button class="btn btn-soft btn-sm" data-seller-offer="${d.id}">Kirim Tawaran</button>
        </div>
      `
      )
      .join("");

    // Products Table
    document.getElementById("sellerProductsTable").innerHTML = state.products
      .map(
        (p) => `
        <tr>
          <td>
            <div class="table-prod">
              <img src="${p.image}" alt="${p.name}" />
              <div>
                <strong>${p.name}</strong>
                <div class="muted-text" style="font-size:0.76rem;">${p.location} | ${p.harvestedAt}</div>
              </div>
            </div>
          </td>
          <td><span class="badge-green">${p.conditionTag}</span></td>
          <td><strong>${formatRp(p.price)}</strong></td>
          <td>
            <div class="qty-control">
              <button type="button" data-stock-dec="${p.id}">-</button>
              <span>${p.stock}</span>
              <button type="button" data-stock-inc="${p.id}">+</button>
            </div>
          </td>
          <td>${p.shelfLife}</td>
          <td>
            <button type="button" class="btn-danger-soft" data-delete-prod="${p.id}">Hapus</button>
          </td>
        </tr>
      `
      )
      .join("");

    // Seller Orders Full List
    const nextActionLabels = [
      "Konfirmasi Ketersediaan Stok",
      "Gabung Rute Pengiriman",
      "Kirim via Kurir Lokal",
      "Tandai Produk Diterima"
    ];

    document.getElementById("sellerOrdersList").innerHTML = state.orders
      .map(
        (o) => `
        <div class="order-card">
          <div class="order-head">
            <div>
              <div class="order-id">${o.id} | Pembeli: ${o.buyerName}</div>
              <div class="order-date">${o.date} | ${o.shippingLabel} | ${o.address}</div>
            </div>
            <span class="${o.step >= 4 ? "badge-green" : "badge-warm"}">${ORDER_STEPS[o.step]}</span>
          </div>
          <div class="order-items-mini">
            ${o.items.map((it) => `<span class="order-item-pill">${it.name} x${it.qty}</span>`).join("")}
          </div>
          <div class="order-foot">
            <div>
              <span class="muted-text">Pendapatan Bersih (92%): </span>
              <strong>${formatRp(Math.round(o.subtotal * 0.92))}</strong>
            </div>
            ${
              o.step < 4
                ? `<button class="btn btn-primary btn-sm" data-advance-order="${o.id}">${nextActionLabels[o.step]}</button>`
                : `<span class="badge-green">Transaksi Selesai</span>`
            }
          </div>
        </div>
      `
      )
      .join("");

    // Seller Mlijo Grid
    const sellerMlijoGrid = document.getElementById("sellerMlijoGrid");
    if (sellerMlijoGrid) {
      const mlijoList = state.mlijoList || INITIAL_MLIJO;
      sellerMlijoGrid.innerHTML = mlijoList.map((m) => mlijoCardHTML(m, "seller")).join("");
    }

    // Seller Demands Full List
    document.getElementById("sellerDemandsList").innerHTML = state.demands
      .map(
        (d) => `
        <div class="req-history-item">
          <div>
            <strong>${d.product} (${d.qtyKg} kg) | ${d.buyerName}</strong>
            <p class="muted-text">Anggaran: ${formatRp(d.budget)} | Lokasi: ${d.location} | ${d.createdAt}</p>
            ${d.notes ? `<p style="font-size:0.8rem;color:var(--muted);margin-top:4px;">Catatan: ${d.notes}</p>` : ""}
          </div>
          <button class="btn btn-primary btn-sm" data-seller-offer="${d.id}">Kirim Penawaran</button>
        </div>
      `
      )
      .join("");
  }

  function renderAll() {
    updateNavBadges();
    renderHome();
    renderCatalog();
    renderBundles();
    renderDemand();
    renderCheckout();
    renderProfile();
    renderSellerDashboard();
  }

  // ==================== GLOBAL EVENT DELEGATION ====================
  document.addEventListener("click", (e) => {
    // View navigation
    const viewBtn = e.target.closest("[data-view]");
    if (viewBtn) {
      e.preventDefault();
      if (state.role === "seller" && viewBtn.dataset.view !== "seller") {
        setRole("buyer");
      }
      setView(viewBtn.dataset.view);
      return;
    }

    // Seller tab navigation
    const sTabBtn = e.target.closest("[data-seller-tab]");
    if (sTabBtn) {
      e.preventDefault();
      if (state.role !== "seller") setRole("seller");
      setSellerTab(sTabBtn.dataset.sellerTab);
      return;
    }

    // Role switch
    const roleBtn = e.target.closest("[data-role]");
    if (roleBtn) {
      if (roleBtn.dataset.role === "seller" && state.role !== "seller") {
        document.getElementById("sellerPickerModal").classList.remove("hidden");
        return;
      }
      if (roleBtn.dataset.role === "buyer" && state.role !== "buyer") {
        setRole("buyer");
        showToast("Beralih ke mode Pembeli");
      }
      return;
    }

    // Enter Seller Dashboard as Petani or Mlijo from picker modal
    const enterSellerType = e.target.closest("[data-enter-seller-type]");
    if (enterSellerType) {
      const picked = enterSellerType.dataset.enterSellerType;
      document.getElementById("sellerPickerModal").classList.add("hidden");
      state.sellerType = picked;
      state.sellerTab = picked === "mlijo" ? "mlijo" : "ringkasan";
      setRole("seller");
      showToast(picked === "mlijo" ? "Masuk sebagai Penjual (Mlijo)" : "Masuk sebagai Penjual (Petani)");
      return;
    }

    // Inline Seller Type Switcher inside Dashboard Penjual banner
    const inlineSellerType = e.target.closest("[data-seller-type]");
    if (inlineSellerType) {
      setSellerType(inlineSellerType.dataset.sellerType, true);
      showToast(
        inlineSellerType.dataset.sellerType === "mlijo"
          ? "Beralih ke mode Mlijo (Tukang Sayur Keliling)"
          : "Beralih ke mode Petani"
      );
      return;
    }

    // Pick Mlijo courier from homepage
    const pickMlijo = e.target.closest("[data-pick-mlijo]");
    if (pickMlijo) {
      state.selectedMlijoId = pickMlijo.dataset.pickMlijo;
      state.shippingMethod = "keliling";
      saveState();
      renderAll();
      const chosen = (state.mlijoList || INITIAL_MLIJO).find((m) => m.id === state.selectedMlijoId);
      showToast(`Kurir Mlijo ${chosen ? chosen.name : ""} dipilih untuk pengantaranmu`);
      return;
    }

    // Toggle Mlijo availability status from seller dashboard
    const toggleMlijo = e.target.closest("[data-toggle-mlijo]");
    if (toggleMlijo) {
      const list = state.mlijoList || INITIAL_MLIJO;
      const target = list.find((m) => m.id === toggleMlijo.dataset.toggleMlijo);
      if (target) {
        target.status = target.status === "Siap Antar" ? "Sedang Keliling" : "Siap Antar";
        state.mlijoList = list;
        saveState();
        renderAll();
        showToast(`Status Mlijo ${target.name}: ${target.status}`);
      }
      return;
    }

    // Quick search tags on Hero
    const quickSearch = e.target.closest("[data-quick-search]");
    if (quickSearch) {
      state.filters.search = quickSearch.dataset.quickSearch;
      state.filters.category = "semua";
      setView("katalog");
      return;
    }

    // Open Product Detail Modal
    const openProd = e.target.closest("[data-open-product]");
    if (openProd) {
      openProductDetail(openProd.dataset.openProduct);
      return;
    }

    // Quick add product
    const quickAdd = e.target.closest("[data-quick-add]");
    if (quickAdd) {
      const p = state.products.find((item) => item.id === quickAdd.dataset.quickAdd);
      if (p && p.stock > 0) {
        addToCart({
          id: p.id,
          type: "product",
          name: p.name,
          unit: p.unit,
          price: p.price,
          marketPrice: p.marketPrice,
          weightKg: p.weightKg,
          image: p.image
        });
      }
      return;
    }

    // Add Smart Bundle
    const addBundle = e.target.closest("[data-add-bundle]");
    if (addBundle) {
      const b = state.bundles.find((item) => item.id === addBundle.dataset.addBundle);
      if (b) {
        addToCart({
          id: b.id,
          type: "bundle",
          name: b.name,
          unit: b.portionLabel,
          price: b.price,
          marketPrice: b.marketPrice,
          weightKg: b.weightKg,
          image: b.image
        });
      }
      return;
    }

    // Accept Demand Match
    const acceptMatch = e.target.closest("[data-accept-match]");
    if (acceptMatch) {
      const p = state.products.find((item) => item.id === acceptMatch.dataset.acceptMatch);
      if (p) {
        addToCart(
          {
            id: p.id,
            type: "product",
            name: p.name,
            unit: p.unit,
            price: p.price,
            marketPrice: p.marketPrice,
            weightKg: p.weightKg,
            image: p.image
          },
          2
        );
        setView("checkout");
      }
      return;
    }

    // Cart +/-
    const incBtn = e.target.closest("[data-cart-inc]");
    if (incBtn) {
      updateCartQty(incBtn.dataset.cartInc, 1);
      return;
    }
    const decBtn = e.target.closest("[data-cart-dec]");
    if (decBtn) {
      updateCartQty(decBtn.dataset.cartDec, -1);
      return;
    }

    // Category filter pills
    const catPill = e.target.closest("[data-cat]");
    if (catPill) {
      document.querySelectorAll("[data-cat]").forEach((b) => b.classList.remove("active"));
      catPill.classList.add("active");
      state.filters.category = catPill.dataset.cat;
      renderCatalog();
      return;
    }

    // Bundle filter pills
    const bCatPill = e.target.closest("[data-bundle-cat]");
    if (bCatPill) {
      document.querySelectorAll("[data-bundle-cat]").forEach((b) => b.classList.remove("active"));
      bCatPill.classList.add("active");
      state.filters.bundleCat = bCatPill.dataset.bundleCat;
      renderBundles();
      return;
    }

    // Detail modal tabs & qty
    const dTab = e.target.closest("[data-dtab]");
    if (dTab) {
      activeDetailTab = dTab.dataset.dtab;
      renderProductDetailModal();
      return;
    }
    if (e.target.id === "detailQtyMinus") {
      if (detailQty > 1) detailQty--;
      renderProductDetailModal();
      return;
    }
    if (e.target.id === "detailQtyPlus") {
      const p = state.products.find((i) => i.id === activeDetailId);
      if (p && detailQty < p.stock) detailQty++;
      renderProductDetailModal();
      return;
    }
    if (e.target.id === "detailAddCartBtn") {
      const p = state.products.find((i) => i.id === activeDetailId);
      if (p && p.stock > 0) {
        addToCart(
          {
            id: p.id,
            type: "product",
            name: p.name,
            unit: p.unit,
            price: p.price,
            marketPrice: p.marketPrice,
            weightKg: p.weightKg,
            image: p.image
          },
          detailQty
        );
        document.getElementById("productModal").classList.add("hidden");
      }
      return;
    }

    // Profile tabs
    const pTab = e.target.closest("[data-ptab]");
    if (pTab) {
      setProfileTab(pTab.dataset.ptab);
      return;
    }

    // Advance Order Step (Tracking Simulation / Seller Action)
    const advOrder = e.target.closest("[data-advance-order]");
    if (advOrder) {
      const ord = state.orders.find((o) => o.id === advOrder.dataset.advanceOrder);
      if (ord && ord.step < 4) {
        ord.step += 1;
        saveState();
        renderAll();
        showToast(`Status pesanan ${ord.id}: ${ORDER_STEPS[ord.step]}`);
      }
      return;
    }

    // Seller stock controls
    const sInc = e.target.closest("[data-stock-inc]");
    if (sInc) {
      const p = state.products.find((i) => i.id === sInc.dataset.stockInc);
      if (p) {
        p.stock += 1;
        saveState();
        renderAll();
      }
      return;
    }
    const sDec = e.target.closest("[data-stock-dec]");
    if (sDec) {
      const p = state.products.find((i) => i.id === sDec.dataset.stockDec);
      if (p && p.stock > 0) {
        p.stock -= 1;
        saveState();
        renderAll();
      }
      return;
    }
    const delProd = e.target.closest("[data-delete-prod]");
    if (delProd) {
      state.products = state.products.filter((i) => i.id !== delProd.dataset.deleteProd);
      saveState();
      renderAll();
      showToast("Produk dihapus dari katalog");
      return;
    }

    // Seller offer to demand
    const sOffer = e.target.closest("[data-seller-offer]");
    if (sOffer) {
      const req = state.demands.find((d) => d.id === sOffer.dataset.sellerOffer);
      if (req) {
        req.status = "Penawaran Terkirim";
        saveState();
        renderAll();
        showToast(`Penawaran untuk ${req.product} berhasil dikirim ke ${req.buyerName}`);
      }
      return;
    }

    // Auth modal role & mode
    const authRoleCard = e.target.closest("[data-auth-role]");
    if (authRoleCard) {
      document.querySelectorAll("[data-auth-role]").forEach((b) => b.classList.remove("active"));
      authRoleCard.classList.add("active");
      document
        .getElementById("authSellerSubrole")
        .classList.toggle("hidden", authRoleCard.dataset.authRole !== "seller");
      updateAuthButtonLabel();
      return;
    }
    const authSellerTypeBtn = e.target.closest("[data-auth-seller-type]");
    if (authSellerTypeBtn) {
      document.querySelectorAll("[data-auth-seller-type]").forEach((b) => b.classList.remove("active"));
      authSellerTypeBtn.classList.add("active");
      updateAuthButtonLabel();
      return;
    }
    const authTab = e.target.closest("[data-auth-mode]");
    if (authTab) {
      document.querySelectorAll("[data-auth-mode]").forEach((b) => b.classList.remove("active"));
      authTab.classList.add("active");
      document.getElementById("authNameField").classList.toggle("hidden", authTab.dataset.authMode === "login");
      updateAuthButtonLabel();
      return;
    }
  });

  // ==================== SPECIFIC LISTENERS ====================
  document.getElementById("heroSearchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.filters.search = document.getElementById("heroSearchInput").value;
    state.filters.category = "semua";
    setView("katalog");
  });

  document.getElementById("catalogSearchInput").addEventListener("input", (e) => {
    state.filters.search = e.target.value;
    renderCatalog();
  });

  document.getElementById("conditionFilter").addEventListener("change", (e) => {
    state.filters.condition = e.target.value;
    renderCatalog();
  });

  document.getElementById("locationFilter").addEventListener("change", (e) => {
    state.filters.location = e.target.value;
    renderCatalog();
  });

  document.getElementById("sortFilter").addEventListener("change", (e) => {
    state.filters.sort = e.target.value;
    renderCatalog();
  });

  // Shipping & Payment Radio Selection
  document.getElementById("shippingOptions").addEventListener("change", (e) => {
    if (e.target.name === "shipping") {
      state.shippingMethod = e.target.value;
      document.querySelectorAll("#shippingOptions .radio-card").forEach((c) => c.classList.remove("selected"));
      e.target.closest(".radio-card").classList.add("selected");
      renderCheckout();
      saveState();
    }
  });

  document.getElementById("paymentOptions").addEventListener("change", (e) => {
    if (e.target.name === "payment") {
      state.paymentMethod = e.target.value;
      document.querySelectorAll("#paymentOptions .radio-card").forEach((c) => c.classList.remove("selected"));
      e.target.closest(".radio-card").classList.add("selected");
      saveState();
    }
  });

  document.getElementById("deliverySlot").addEventListener("change", (e) => {
    state.deliverySlot = e.target.value;
    saveState();
  });

  document.getElementById("mlijoCourierSelect").addEventListener("change", (e) => {
    state.selectedMlijoId = e.target.value;
    saveState();
    renderHome();
  });

  // Pay Now / Create Order
  document.getElementById("payNowBtn").addEventListener("click", () => {
    if (state.cart.length === 0) return;

    const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
    const marketSubtotal = state.cart.reduce((s, i) => s + (i.marketPrice || i.price) * i.qty, 0);
    const totalKg = state.cart.reduce((s, i) => s + (i.weightKg || 0.5) * i.qty, 0);
    const addr = state.user.addresses[state.user.selectedAddressIndex] || state.user.addresses[0];

    // Deduct product stock
    state.cart.forEach((item) => {
      if (item.type === "product") {
        const prod = state.products.find((p) => p.id === item.id);
        if (prod) prod.stock = Math.max(0, prod.stock - item.qty);
      }
    });

    const newOrder = {
      id: `RH-20261129-${String(Math.floor(100 + Math.random() * 899))}`,
      date: "Hari ini, Baru saja",
      buyerName: state.user.name,
      items: state.cart.map((c) => ({
        name: c.name,
        qty: c.qty,
        price: c.price,
        weightKg: c.weightKg
      })),
      subtotal,
      shippingCost: getShippingCost(),
      shippingLabel: getShippingLabel(),
      deliverySlot: state.deliverySlot,
      paymentMethod: state.paymentMethod,
      address: addr.full,
      savedAmount: Math.max(0, marketSubtotal - subtotal),
      totalKg,
      step: 0
    };

    state.orders.unshift(newOrder);
    state.cart = [];
    saveState();
    showToast(`Pembayaran via ${state.paymentMethod} berhasil! Pesanan ${newOrder.id} dibuat.`);
    setView("profil");
    setProfileTab("orders");
  });

  // Demand Request Form
  document.getElementById("demandForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const product = document.getElementById("reqProduct").value.trim();
    const category = document.getElementById("reqCategory").value;
    const qtyKg = Number(document.getElementById("reqQty").value);
    const budget = Number(document.getElementById("reqBudget").value);
    const location = document.getElementById("reqLocation").value;
    const notes = document.getElementById("reqNotes").value.trim();

    state.demands.unshift({
      id: `req-${Date.now()}`,
      buyerName: state.user.name,
      category,
      product,
      qtyKg,
      budget,
      location,
      notes,
      createdAt: "Baru saja",
      status: "Mencocokkan Pemasok"
    });

    saveState();
    renderDemand();
    renderSellerDashboard();
    e.target.reset();
    showToast(`Permintaan ${product} (${qtyKg} kg) terkirim! Penawaran pemasok diperbarui.`);
  });

  // Add Review inside Product Modal
  document.addEventListener("submit", (e) => {
    if (e.target.id === "addReviewForm") {
      e.preventDefault();
      const text = document.getElementById("newReviewText").value.trim();
      const prod = state.products.find((p) => p.id === activeDetailId);
      if (prod && text) {
        prod.reviews = prod.reviews || [];
        prod.reviews.unshift({
          user: `${state.user.name} (${state.user.segment})`,
          rating: 5,
          text
        });
        saveState();
        renderProductDetailModal();
        showToast("Ulasanmu berhasil ditambahkan");
      }
    }
  });

  // Seller Add Product Form
  document.getElementById("addProductForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("spName").value.trim();
    const category = document.getElementById("spCategory").value;
    const unit = document.getElementById("spUnit").value.trim();
    const price = Number(document.getElementById("spPrice").value);
    const marketPrice = Number(document.getElementById("spMarketPrice").value);
    const stock = Number(document.getElementById("spStock").value);
    const conditionTag = document.getElementById("spConditionTag").value;
    const shelfLife = document.getElementById("spShelfLife").value.trim();
    const image = document.getElementById("spPhoto").value;
    const location = document.getElementById("spLocation").value;
    const conditionDetail = document.getElementById("spConditionDetail").value.trim();

    state.products.unshift({
      id: `p-${Date.now()}`,
      name,
      category,
      unit,
      price,
      marketPrice,
      stock,
      seller: "Kelompok Tani Jaya Makmur",
      location,
      harvestedAt: "Baru diunggah hari ini",
      freshOrder: 0,
      conditionTag,
      conditionSummary: conditionDetail.slice(0, 95),
      conditionDetail,
      storageTip: "Simpan di tempat sejuk atau rak sayur kulkas dalam wadah berventilasi.",
      shelfLife,
      image,
      weightKg: unit.toLowerCase().includes("kg") ? 1 : 0.5,
      reviews: []
    });

    saveState();
    e.target.reset();
    showToast(`${name} berhasil tayang di katalog pembeli!`);
    setSellerTab("produk");
  });

  // Profile Form
  document.getElementById("profileForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.user.name = document.getElementById("profName").value.trim();
    state.user.email = document.getElementById("profEmail").value.trim();
    state.user.phone = document.getElementById("profPhone").value.trim();
    state.user.segment = document.getElementById("profType").value;
    state.user.address = document.getElementById("profAddress").value.trim();
    if (state.user.addresses[0]) {
      state.user.addresses[0].full = state.user.address;
      state.user.addresses[0].receiver = state.user.name;
      state.user.addresses[0].phone = state.user.phone;
    }
    saveState();
    renderAll();
    showToast("Perubahan profil disimpan");
  });

  // Address Modal
  document.getElementById("addAddressBtn").addEventListener("click", () => {
    document.getElementById("addressModal").classList.remove("hidden");
  });
  document.getElementById("closeAddressModal").addEventListener("click", () => {
    document.getElementById("addressModal").classList.add("hidden");
  });
  document.getElementById("addressForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const newAddr = {
      label: document.getElementById("addrLabel").value.trim(),
      receiver: document.getElementById("addrReceiver").value.trim(),
      phone: document.getElementById("addrPhone").value.trim(),
      full: document.getElementById("addrFull").value.trim()
    };
    state.user.addresses.push(newAddr);
    state.user.selectedAddressIndex = state.user.addresses.length - 1;
    saveState();
    renderCheckout();
    e.target.reset();
    document.getElementById("addressModal").classList.add("hidden");
    showToast(`Alamat "${newAddr.label}" dipilih untuk pengiriman`);
  });

  // Auth Modal
  function updateAuthButtonLabel() {
    const activeRole = document.querySelector("[data-auth-role].active")?.dataset.authRole || "buyer";
    const activeMode = document.querySelector("[data-auth-mode].active")?.dataset.authMode || "login";
    const activeSellerType =
      document.querySelector("[data-auth-seller-type].active")?.dataset.authSellerType || "petani";
    const verb = activeMode === "login" ? "Masuk" : "Daftar";
    const roleText =
      activeRole === "seller"
        ? activeSellerType === "mlijo"
          ? "Penjual (Mlijo)"
          : "Penjual (Petani)"
        : "Pembeli";
    document.getElementById("authSubmitBtn").textContent = `${verb} sebagai ${roleText}`;
  }

  function openAuthModal() {
    document.getElementById("authModal").classList.remove("hidden");
    updateAuthButtonLabel();
  }

  document.getElementById("profileBtn").addEventListener("click", () => {
    if (state.role === "seller") {
      setRole("buyer");
    }
    setView("profil");
  });
  document.getElementById("openAuthFromProfile").addEventListener("click", openAuthModal);
  document.getElementById("footerAuthBtn").addEventListener("click", openAuthModal);
  document.getElementById("footerSellerBtn").addEventListener("click", () => {
    document.getElementById("sellerPickerModal").classList.remove("hidden");
  });
  document.getElementById("ctaSwitchSeller").addEventListener("click", () => {
    document.getElementById("sellerPickerModal").classList.remove("hidden");
  });
  document.getElementById("closeSellerPickerModal").addEventListener("click", () => {
    document.getElementById("sellerPickerModal").classList.add("hidden");
  });
  document.getElementById("closeAuthModal").addEventListener("click", () => {
    document.getElementById("authModal").classList.add("hidden");
  });

  document.getElementById("authForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const activeRole = document.querySelector("[data-auth-role].active")?.dataset.authRole || "buyer";
    const activeMode = document.querySelector("[data-auth-mode].active")?.dataset.authMode || "login";
    const activeSellerType =
      document.querySelector("[data-auth-seller-type].active")?.dataset.authSellerType || "petani";
    const nameVal = document.getElementById("authName").value.trim();
    const emailVal = document.getElementById("authEmail").value.trim();

    if (activeMode === "register" && nameVal) {
      state.user.name = nameVal;
      state.user.username = "@" + nameVal.toLowerCase().replace(/\s+/g, ".");
    }
    state.user.email = emailVal;
    state.user.loggedIn = true;
    if (activeRole === "seller") {
      state.sellerType = activeSellerType;
      state.sellerTab = activeSellerType === "mlijo" ? "mlijo" : "ringkasan";
    }
    saveState();

    document.getElementById("authModal").classList.add("hidden");
    setRole(activeRole);
    showToast(`Selamat datang, ${state.user.name}!`);
  });

  // Close Modals
  document.getElementById("closeProductModal").addEventListener("click", () => {
    document.getElementById("productModal").classList.add("hidden");
  });

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.classList.add("hidden");
    });
  });

  // Mobile Menu
  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    document.getElementById("mobileDrawer").classList.toggle("hidden");
  });

  // ==================== INIT ====================
  buildMobileDrawer();
  renderAll();
})();
