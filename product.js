/* ============================================
   PRODUCT.JS — Catalog, Filter, Search, Detail
   ============================================ */
"use strict";

const TK_PRODUCT = (() => {
  // Filter state
  let _state = {
    search: "",
    category: "all",
    sort: "default",
    priceRange: "all",
  };

  /* ===== HOME / CATALOG PAGE ===== */
  function renderHome() {
    // Read state from URL hash params
    const params = TK_UTILS.parseHashParams(window.location.hash);
    _state.search = params.search || "";
    _state.category = params.category || "all";
    _state.sort = params.sort || "default";
    _state.priceRange = params.priceRange || "all";

    const html = `
      ${_renderHero()}
      <div class="container">
        <div class="section">
          ${_renderFilterBar()}
          <div id="products-section">
            ${_renderProductGrid()}
          </div>
        </div>
      </div>
    `;

    TK_UI.renderPage(html);
    _bindHomeEvents();

    TK_ANALYTICS.trackPageView("TokoKita — Beranda", window.location.href);
  }

  function _renderHero() {
    return `
      <section class="hero" id="hero-banner">
        <div class="container">
          <div class="hero-inner">
            <div class="hero-content">
              <div class="hero-eyebrow">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 3l14 9-14 9V3z"/>
                </svg>
                Flash Sale Hari Ini — Hemat hingga 27%!
              </div>
              <h1 class="hero-title">
                Belanja Apapun
                <span>di TokoKita</span>
              </h1>
              <p class="hero-subtitle">Produk berkualitas, harga terjangkau, pengiriman cepat ke seluruh Indonesia. Mulai belanja sekarang!</p>
              <div class="flex gap-3 flex-wrap">
                <button class="btn btn-white btn-lg" id="hero-shop-btn">
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
                  </svg>
                  Belanja Sekarang
                </button>
                <div class="hero-badge-float hide-mobile" style="background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.3);border-radius:var(--radius-xl);padding:var(--space-3) var(--space-4);color:white">
                  🎁 Gunakan kode <strong>HEMAT10</strong> untuk diskon 10%
                </div>
              </div>
              <div class="hero-stats">
                <div>
                  <span class="hero-stat-value">10+</span>
                  <span class="hero-stat-label">Produk Pilihan</span>
                </div>
                <div>
                  <span class="hero-stat-value">500+</span>
                  <span class="hero-stat-label">Pelanggan Puas</span>
                </div>
                <div>
                  <span class="hero-stat-value">4.7★</span>
                  <span class="hero-stat-label">Rating Rata-rata</span>
                </div>
              </div>
            </div>
            <div class="hero-image hide-mobile">
              <div style="display:flex;flex-direction:column;gap:var(--space-3);align-items:center">
                <div class="hero-badge-float">
                  <div style="width:40px;height:40px;border-radius:50%;background:var(--gradient-primary);display:flex;align-items:center;justify-content:center;flex-shrink:0">🛍️</div>
                  <div><div style="font-weight:600;font-size:var(--font-size-sm)">Belanja Aman</div><div style="font-size:var(--font-size-xs);color:var(--color-text-muted)">Garansi uang kembali</div></div>
                </div>
                <div class="hero-badge-float" style="animation-delay:1s">
                  <div style="width:40px;height:40px;border-radius:50%;background:#ecfdf5;display:flex;align-items:center;justify-content:center;flex-shrink:0">✨</div>
                  <div><div style="font-weight:600;font-size:var(--font-size-sm)">Kualitas Terjamin</div><div style="font-size:var(--font-size-xs);color:var(--color-text-muted)">Produk original 100%</div></div>
                </div>
                <div class="hero-badge-float" style="animation-delay:2s">
                  <div style="width:40px;height:40px;border-radius:50%;background:#fef3c7;display:flex;align-items:center;justify-content:center;flex-shrink:0">🚀</div>
                  <div><div style="font-weight:600;font-size:var(--font-size-sm)">Pengiriman Cepat</div><div style="font-size:var(--font-size-xs);color:var(--color-text-muted)">Estimasi 1-3 hari kerja</div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function _renderFilterBar() {
    const cats = TK_CONFIG.CATEGORIES;
    const catChips = cats
      .map(
        (c) => `
      <button class="filter-chip ${_state.category === c.value ? "active" : ""}" data-filter-cat="${c.value}">
        ${c.label}
      </button>
    `,
      )
      .join("");

    const priceChips = TK_CONFIG.PRICE_RANGES.map(
      (r) => `
      <button class="filter-chip ${_state.priceRange === r.value ? "active" : ""}" data-filter-price="${r.value}">
        ${r.label}
      </button>
    `,
    ).join("");

    const sortOptions = TK_CONFIG.SORT_OPTIONS.map(
      (s) =>
        `<option value="${s.value}" ${_state.sort === s.value ? "selected" : ""}>${s.label}</option>`,
    ).join("");

    return `
      <div class="filter-bar" id="filter-bar">
        <div class="filter-label hide-mobile">Kategori:</div>
        <div class="filter-chips" id="cat-filter-chips">${catChips}</div>
        <div class="filter-divider hide-mobile"></div>
        <div class="filter-label hide-mobile">Harga:</div>
        <div class="filter-chips hide-mobile" id="price-filter-chips">${priceChips}</div>
        <div class="filter-divider"></div>
        <select class="sort-select" id="sort-select">${sortOptions}</select>
      </div>
    `;
  }

  function _renderProductGrid() {
    const products = TK_DATA.filter(_state);

    if (products.length === 0) {
      return `
        <div class="section-header mt-6">
          <div class="section-title">
            ${_state.search ? `Hasil Pencarian: "${TK_UTILS.sanitizeHTML(_state.search)}"` : "Semua Produk"}
          </div>
          <span class="text-sm text-muted">0 produk ditemukan</span>
        </div>
        <div class="empty-state">
          <div class="empty-state-icon">
            <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
          <div class="empty-state-title">Produk Tidak Ditemukan</div>
          <div class="empty-state-desc">Coba ubah kata kunci pencarian atau filter yang digunakan</div>
          <button class="btn btn-primary btn-md mt-4" id="reset-filters">Reset Filter</button>
        </div>
      `;
    }

    const titleText = _state.search
      ? `Hasil Pencarian: "${TK_UTILS.sanitizeHTML(_state.search)}"`
      : _state.category !== "all"
        ? TK_DATA.getCategoryLabel(_state.category)
        : "Semua Produk";

    const cards = products.map(_renderProductCard).join("");

    return `
      <div class="section-header mt-6">
        <div class="section-title">${titleText}</div>
        <span class="text-sm text-muted">${products.length} produk</span>
      </div>
      <div class="product-grid" id="product-grid">
        ${cards}
      </div>
    `;
  }

  function _renderProductCard(product) {
    const hasDiscount =
      product.originalPrice && product.originalPrice > product.price;
    const badgeClass = product.badge
      ? TK_UTILS.getBadgeClass(product.badge)
      : "";

    return `
      <div class="product-card" data-product-id="${product.id}" id="card-${product.id}" role="article">
        <div class="product-card-image">
          ${product.badge ? `<span class="product-badge ${badgeClass}">${TK_UTILS.sanitizeHTML(product.badge)}</span>` : ""}
          <img src="${product.image}" alt="${TK_UTILS.sanitizeHTML(product.name)}" loading="lazy"
               onerror="this.src='https://placehold.co/300x300/f3f4f6/9ca3af?text=${encodeURIComponent(product.name)}'"/>
        </div>
        <div class="product-card-body">
          <div class="product-card-name">${TK_UTILS.sanitizeHTML(product.name)}</div>
          <div class="product-card-rating">
            <div class="stars">${TK_UTILS.renderStars(product.rating)}</div>
            <span>${product.rating.toFixed(1)}</span>
            <span style="color:var(--color-border-dark)">•</span>
            <span>${product.stock} stok</span>
          </div>
          <div class="product-card-price">
            <span class="price-current">${TK_UTILS.formatRupiah(product.price)}</span>
            ${hasDiscount ? `<span class="price-original">${TK_UTILS.formatRupiah(product.originalPrice)}</span>` : ""}
          </div>
        </div>
        <div class="product-card-footer">
          <button class="btn-add-cart" data-add-cart="${product.id}" aria-label="Tambah ${product.name} ke keranjang">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>
            </svg>
            Keranjang
          </button>
        </div>
      </div>
    `;
  }

  function _bindHomeEvents() {
    // Hindari pasang listener berkali-kali
    if (document._homeEventsBound) return;
    document._homeEventsBound = true;

    // Hero shop btn
    const heroBtn = document.getElementById("hero-shop-btn");
    if (heroBtn)
      heroBtn.addEventListener("click", () => {
        document
          .getElementById("filter-bar")
          .scrollIntoView({ behavior: "smooth" });
      });

    // Category filter chips
    document.addEventListener("click", (e) => {
      const catBtn = e.target.closest("[data-filter-cat]");
      if (catBtn) {
        _state.category = catBtn.dataset.filterCat;
        _updateFilterChips(
          "cat-filter-chips",
          "data-filter-cat",
          _state.category,
        );
        _refreshProductGrid();
        _updateURL();
      }

      const priceBtn = e.target.closest("[data-filter-price]");
      if (priceBtn) {
        _state.priceRange = priceBtn.dataset.filterPrice;
        _updateFilterChips(
          "price-filter-chips",
          "data-filter-price",
          _state.priceRange,
        );
        _refreshProductGrid();
        _updateURL();
      }

      // Product card click (not on add-to-cart btn)
      const card = e.target.closest(".product-card");
      if (card && !e.target.closest("[data-add-cart]")) {
        const id = card.dataset.productId;
        if (id) TK_ROUTER.navigate(`/product/${id}`);
      }

      // Add to cart — dengan pencegahan klik ganda
      const addBtn = e.target.closest("[data-add-cart]");
      if (addBtn) {
        e.stopPropagation();

        // CEGAH KLIK GANDA
        if (addBtn._isAdding) return;
        addBtn._isAdding = true;

        const id = addBtn.dataset.addCart;
        const result = TK_CART.addItem(id, 1); // qty = 1

        if (result.success) {
          const product = TK_DATA.getById(id);
          TK_UI.showToast(`${product.name} ditambahkan ke keranjang`, "cart");
        }

        // Reset flag setelah 500ms
        setTimeout(() => {
          addBtn._isAdding = false;
        }, 500);
      }

      // Reset filters
      if (e.target.id === "reset-filters") {
        _state = {
          search: "",
          category: "all",
          sort: "default",
          priceRange: "all",
        };
        renderHome();
      }
    });

    // Sort select
    const sortSel = document.getElementById("sort-select");
    if (sortSel) {
      sortSel.addEventListener("change", (e) => {
        _state.sort = e.target.value;
        _refreshProductGrid();
        _updateURL();
      });
    }
  }

  function _updateFilterChips(containerId, attr, activeValue) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.querySelectorAll(`[${attr}]`).forEach((chip) => {
      chip.classList.toggle("active", chip.getAttribute(attr) === activeValue);
    });
  }

  function _refreshProductGrid() {
    const section = document.getElementById("products-section");
    if (section) section.innerHTML = _renderProductGrid();
  }

  function _updateURL() {
    const params = {
      category: _state.category,
      sort: _state.sort,
      priceRange: _state.priceRange,
      search: _state.search,
    };
    const newHash = TK_UTILS.buildHashParams("/", params);
    history.replaceState(null, "", newHash);
  }

  /* ===== PRODUCT DETAIL PAGE ===== */
  function renderDetail(id) {
    const product = TK_DATA.getById(id);

    if (!product) {
      TK_UI.renderPage(`
        <div class="container">
          <div class="not-found-page">
            <div class="not-found-code">404</div>
            <div class="not-found-title">Produk Tidak Ditemukan</div>
            <div class="not-found-desc">Produk yang Anda cari tidak tersedia atau telah dihapus.</div>
            <button class="btn btn-primary btn-md" id="back-to-home">Kembali ke Beranda</button>
          </div>
        </div>
      `);
      document
        .getElementById("back-to-home")
        .addEventListener("click", () => TK_ROUTER.navigate("/"));
      return;
    }

    const hasDiscount =
      product.originalPrice && product.originalPrice > product.price;
    const discountPct = hasDiscount
      ? TK_UTILS.getDiscountPercent(product.price, product.originalPrice)
      : 0;
    const catLabel = TK_DATA.getCategoryLabel(product.category);
    const badgeClass = product.badge
      ? TK_UTILS.getBadgeClass(product.badge)
      : "";
    const stockClass =
      product.stock <= 3 ? "low" : product.stock === 0 ? "out" : "";
    const stockText =
      product.stock === 0
        ? "Stok habis"
        : product.stock <= 5
          ? `Sisa ${product.stock} stok!`
          : `${product.stock} tersedia`;

    const html = `
      <div class="container product-detail-page">
        <!-- Breadcrumb -->
        <nav class="breadcrumb mt-4 mb-6">
          <span class="breadcrumb-item" id="bc-home">Beranda</span>
          <span class="breadcrumb-sep">›</span>
          <span class="breadcrumb-item" id="bc-cat">${catLabel}</span>
          <span class="breadcrumb-sep">›</span>
          <span class="breadcrumb-current">${TK_UTILS.sanitizeHTML(product.name)}</span>
        </nav>

        <div class="detail-layout">
          <!-- LEFT: Image -->
          <div>
            <div class="product-image-main">
              ${product.badge ? `<span class="product-badge ${badgeClass}" style="position:absolute;top:var(--space-4);left:var(--space-4);z-index:2">${TK_UTILS.sanitizeHTML(product.badge)}</span>` : ""}
              <img src="${product.image}" alt="${TK_UTILS.sanitizeHTML(product.name)}" loading="lazy"
                   onerror="this.src='https://placehold.co/500x500/f3f4f6/9ca3af?text=${encodeURIComponent(product.name)}'"
                   style="width:100%;height:100%;object-fit:cover"/>
            </div>
          </div>

          <!-- RIGHT: Info -->
          <div class="product-detail-info">
            <div class="product-detail-category">${catLabel}</div>
            <h1 class="product-detail-name">${TK_UTILS.sanitizeHTML(product.name)}</h1>

            <div class="product-detail-rating">
              <div class="stars">${TK_UTILS.renderStars(product.rating)}</div>
              <span style="font-weight:600;color:var(--color-text)">${product.rating.toFixed(1)}</span>
              <span style="color:var(--color-border-dark)">•</span>
              <span>Rating Produk</span>
            </div>

            <hr class="product-detail-divider"/>

            <div class="product-detail-prices">
              <span class="product-detail-price-current">${TK_UTILS.formatRupiah(product.price)}</span>
              ${
                hasDiscount
                  ? `
                <span class="product-detail-price-original">${TK_UTILS.formatRupiah(product.originalPrice)}</span>
                <span class="product-detail-discount">Hemat ${discountPct}%</span>
              `
                  : ""
              }
            </div>

            <div class="product-detail-stock">
              <span class="stock-indicator ${stockClass}"></span>
              <span style="color:${product.stock === 0 ? "var(--color-danger)" : product.stock <= 5 ? "var(--color-warning)" : "var(--color-success)"};font-weight:var(--font-weight-medium)">${stockText}</span>
            </div>

            <hr class="product-detail-divider"/>

            <div>
              <div style="font-size:var(--font-size-sm);font-weight:var(--font-weight-semibold);margin-bottom:var(--space-2)">Deskripsi Produk</div>
              <p class="product-detail-desc">${TK_UTILS.sanitizeHTML(product.description)}</p>
            </div>

            <hr class="product-detail-divider"/>

            <div class="product-detail-qty-row">
              <span class="product-detail-qty-label">Jumlah:</span>
              <div class="qty-selector" id="detail-qty-selector">
                <button class="qty-btn" id="detail-qty-dec" ${product.stock === 0 ? "disabled" : ""}>−</button>
                <input class="qty-input" type="number" id="detail-qty-input" value="1" min="1" max="${product.stock}" ${product.stock === 0 ? "disabled" : ""}/>
                <button class="qty-btn" id="detail-qty-inc" ${product.stock <= 1 ? "disabled" : ""}>+</button>
              </div>
              ${product.stock <= 5 && product.stock > 0 ? `<span style="font-size:var(--font-size-xs);color:var(--color-warning);font-weight:500">⚠️ Segera habis!</span>` : ""}
            </div>

            <div class="product-detail-actions">
              <button class="btn btn-primary btn-lg btn-full" id="detail-add-cart" ${product.stock === 0 ? "disabled" : ""}>
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
                </svg>
                ${product.stock === 0 ? "Stok Habis" : "Tambah ke Keranjang"}
              </button>
              <button class="btn btn-secondary btn-lg btn-full" id="detail-buy-now" ${product.stock === 0 ? "disabled" : ""}>
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
                </svg>
                Beli Sekarang
              </button>
            </div>

            <!-- Features -->
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-3);margin-top:var(--space-2)">
              ${[
                ["🔒", "Pembayaran Aman", "100% terenkripsi"],
                ["🔄", "Garansi Retur", "7 hari retur mudah"],
                ["🚀", "Pengiriman Cepat", "Estimasi 1-3 hari"],
                ["⭐", "Produk Original", "100% resmi"],
              ]
                .map(
                  ([icon, title, desc]) => `
                <div style="display:flex;gap:var(--space-2);align-items:flex-start;padding:var(--space-3);background:var(--color-bg);border-radius:var(--radius-md)">
                  <span style="font-size:18px">${icon}</span>
                  <div>
                    <div style="font-size:var(--font-size-xs);font-weight:600">${title}</div>
                    <div style="font-size:var(--font-size-xs);color:var(--color-text-muted)">${desc}</div>
                  </div>
                </div>
              `,
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>
    `;

    TK_UI.renderPage(html);
    _bindDetailEvents(product);
    TK_ANALYTICS.trackViewItem(product);
    TK_ANALYTICS.trackPageView(
      product.name + " — TokoKita",
      window.location.href,
    );
  }

  function _bindDetailEvents(product) {
    const qtyInput = document.getElementById("detail-qty-input");
    const decBtn = document.getElementById("detail-qty-dec");
    const incBtn = document.getElementById("detail-qty-inc");

    function getQty() {
      return parseInt(qtyInput.value) || 1;
    }
    function updateBtns() {
      const q = getQty();
      decBtn.disabled = q <= 1;
      incBtn.disabled = q >= product.stock;
    }

    decBtn.addEventListener("click", () => {
      qtyInput.value = Math.max(1, getQty() - 1);
      updateBtns();
    });

    incBtn.addEventListener("click", () => {
      qtyInput.value = Math.min(product.stock, getQty() + 1);
      updateBtns();
    });

    qtyInput.addEventListener("change", () => {
      qtyInput.value = Math.max(
        1,
        Math.min(product.stock, parseInt(qtyInput.value) || 1),
      );
      updateBtns();
    });

    // Breadcrumbs
    document
      .getElementById("bc-home")
      .addEventListener("click", () => TK_ROUTER.navigate("/"));
    document.getElementById("bc-cat").addEventListener("click", () => {
      TK_ROUTER.navigate(`/?category=${product.category}`);
    });

    // Add to cart
    document.getElementById("detail-add-cart").addEventListener("click", () => {
      const qty = getQty();
      const result = TK_CART.addItem(product.id, qty);
      if (result.success) {
        TK_UI.showToast(
          `${qty}x ${product.name} ditambahkan ke keranjang`,
          "cart",
        );
      }
    });

    // Buy now
    document.getElementById("detail-buy-now").addEventListener("click", () => {
      if (!TK_AUTH.isLoggedIn()) {
        TK_UI.showToast("Silakan masuk terlebih dahulu", "warning");
        TK_ROUTER.navigate("/login");
        return;
      }
      const qty = getQty();
      TK_CART.addItem(product.id, qty);
      TK_CHECKOUT.setVoucher(false);
      TK_ROUTER.navigate("/checkout");
    });
  }

  /* ===== ORDERS PAGE ===== */
  function renderOrders() {
    const user = TK_AUTH.getCurrentUser();
    if (!user) {
      TK_ROUTER.navigate("/login");
      return;
    }

    const orders = TK_STORAGE.getOrDefault(TK_CONFIG.STORAGE_KEYS.ORDERS, [])
      .filter((o) => o.customerId === user.userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const statusLabel = {
      pending: "Menunggu",
      success: "Sukses",
      failed: "Gagal",
      cancelled: "Dibatalkan",
    };
    const statusClass = {
      pending: "pending",
      success: "success",
      failed: "failed",
      cancelled: "failed",
    };

    const ordersHtml =
      orders.length === 0
        ? `<div class="empty-state py-12">
          <div class="empty-state-icon">
            <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
          </div>
          <div class="empty-state-title">Belum Ada Pesanan</div>
          <div class="empty-state-desc">Anda belum pernah melakukan pembelian</div>
          <button class="btn btn-primary btn-md mt-4" id="orders-shop">Mulai Belanja</button>
        </div>`
        : orders
            .map(
              (order) => `
        <div class="order-card">
          <div class="order-card-header">
            <div>
              <div style="font-size:var(--font-size-xs);color:var(--color-text-muted)">ID Pesanan</div>
              <div style="font-weight:600;font-family:monospace;font-size:var(--font-size-sm)">#${order.orderId.slice(0, 12).toUpperCase()}</div>
              <div style="font-size:var(--font-size-xs);color:var(--color-text-muted);margin-top:var(--space-1)">${TK_UTILS.formatDate(order.createdAt)}</div>
            </div>
            <div style="text-align:right">
              <span class="status-badge ${statusClass[order.status] || "pending"}">${statusLabel[order.status] || "Menunggu"}</span>
              <div style="font-weight:700;font-size:var(--font-size-base);color:var(--color-primary);margin-top:var(--space-2)">${TK_UTILS.formatRupiah(order.total)}</div>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:var(--space-2)">
            ${(order.items || [])
              .slice(0, 3)
              .map((item) => {
                const product = TK_DATA.getById(item.productId);
                return product
                  ? `
                <div style="display:flex;align-items:center;gap:var(--space-2);background:var(--color-bg);padding:var(--space-2) var(--space-3);border-radius:var(--radius-sm)">
                  <img src="${product.image}" alt="${product.name}" width="32" height="32" style="border-radius:4px;object-fit:cover" onerror="this.src='https://placehold.co/32x32/f3f4f6/9ca3af?text=?'"/>
                  <span style="font-size:var(--font-size-xs)">${TK_UTILS.truncate(product.name, 25)} ×${item.quantity}</span>
                </div>
              `
                  : "";
              })
              .join("")}
            ${order.items && order.items.length > 3 ? `<div style="font-size:var(--font-size-xs);color:var(--color-text-muted);align-self:center">+${order.items.length - 3} item lainnya</div>` : ""}
          </div>
        </div>
      `,
            )
            .join("");

    TK_UI.renderPage(`
      <div class="container section">
        <h1 class="cart-page-title">
          <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
          </svg>
          Pesanan Saya
        </h1>
        <div style="display:flex;flex-direction:column;gap:var(--space-4)">
          ${ordersHtml}
        </div>
      </div>
    `);

    const shopBtn = document.getElementById("orders-shop");
    if (shopBtn)
      shopBtn.addEventListener("click", () => TK_ROUTER.navigate("/"));

    TK_ANALYTICS.trackPageView("Pesanan Saya — TokoKita", window.location.href);
  }

  /* ===== SEARCH (called from header) ===== */
  function doSearch(query) {
    _state.search = query;
    if (window.location.hash.startsWith("#/product")) {
      TK_ROUTER.navigate("/");
    }
    _updateURL();
    TK_ANALYTICS.trackSearch(query);

    const section = document.getElementById("products-section");
    if (section) {
      _refreshProductGrid();
    } else {
      TK_ROUTER.navigate("/");
    }
  }

  return { renderHome, renderDetail, renderOrders, doSearch };
})();
