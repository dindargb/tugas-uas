/* ============================================
   APP.JS — Application Entry Point
   ============================================ */
"use strict";

(function () {
  /* ===== RENDER HEADER ===== */
  function renderHeader() {
    const header = document.getElementById("app-header");
    if (!header) return;

    header.innerHTML = `
      <div class="container">
        <div class="header-inner">
          <!-- Logo -->
          <div class="header-logo" id="header-logo" role="link" aria-label="TokoKita Beranda">
            <svg width="28" height="28" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="40" height="40" rx="10" fill="url(#hLogoGrad)"/>
              <path d="M10 14h3l5 13 5-13h3l-7 17-7-17z" fill="white" opacity="0.95"/>
              <defs>
                <linearGradient id="hLogoGrad" x1="0" y1="0" x2="40" y2="40">
                  <stop stop-color="#2563EB"/>
                  <stop offset="1" stop-color="#7C3AED"/>
                </linearGradient>
              </defs>
            </svg>
            <span>Toko</span>
          </div>

          <!-- Search (hidden on mobile - shown below) -->
          <div class="header-search hide-mobile">
            <svg class="header-search-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <input type="text" class="header-search-input" id="header-search-input"
                   placeholder="Cari produk, kategori..." autocomplete="off" aria-label="Cari produk"/>
          </div>

          <!-- Actions -->
          <div class="header-actions">
            <!-- Mobile Search Icon -->
            <button class="header-btn hide-desktop" id="mobile-search-toggle" aria-label="Cari">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
            </button>

            <!-- Cart -->
            <button class="header-btn" id="cart-btn" aria-label="Keranjang belanja">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
              </svg>
              <span class="cart-badge" id="cart-badge" style="display:none">0</span>
            </button>

            <!-- Auth Area -->
            <div id="header-auth-area"></div>
          </div>
        </div>
      </div>

      <!-- Mobile search bar (hidden by default) -->
      <div class="mobile-search-bar hidden" id="mobile-search-bar">
        <input type="text" class="mobile-search-input" id="mobile-search-input"
               placeholder="Cari produk..." autocomplete="off" aria-label="Cari produk"/>
      </div>
    `;
  }

  /* ===== RENDER FOOTER ===== */
  function renderFooter() {
    const footer = document.getElementById("app-footer");
    if (!footer) return;

    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <!-- Brand Column -->
          <div class="footer-col footer-col-brand">
            <div class="footer-brand">
              <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                <rect width="40" height="40" rx="10" fill="url(#fLogoGrad)"/>
                <path d="M10 14h3l5 13 5-13h3l-7 17-7-17z" fill="white" opacity="0.95"/>
                <defs><linearGradient id="fLogoGrad" x1="0" y1="0" x2="40" y2="40"><stop stop-color="#2563EB"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs>
              </svg>
              TokoKita
            </div>
            <p class="footer-desc">Platform belanja online terpercaya dengan produk berkualitas, harga terjangkau, dan pengalaman berbelanja yang aman.</p>
            <div class="footer-socials">
              <a href="#" class="footer-social-link" aria-label="Twitter">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
              </a>
              <a href="#" class="footer-social-link" aria-label="Instagram">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>
              <a href="#" class="footer-social-link" aria-label="YouTube">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg>
              </a>
              <a href="#" class="footer-social-link" aria-label="WhatsApp">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.463-2.39-1.473-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
              </a>
            </div>
          </div>
          <!-- Belanja Column -->
          <div class="footer-col">
            <div class="footer-title">Belanja</div>
            <div class="footer-links">
              <span class="footer-link" data-nav="/">Semua Produk</span>
              <span class="footer-link" data-nav="/?category=elektronik">Elektronik</span>
              <span class="footer-link" data-nav="/?category=fashion">Fashion</span>
              <span class="footer-link" data-nav="/?category=makanan">Makanan</span>
              <span class="footer-link" data-nav="/?category=rumah_tangga">Rumah Tangga</span>
            </div>
          </div>
          <!-- Akun Column -->
          <div class="footer-col">
            <div class="footer-title">Akun</div>
            <div class="footer-links">
              <span class="footer-link" data-nav="/login">Masuk</span>
              <span class="footer-link" data-nav="/register">Daftar</span>
              <span class="footer-link" data-nav="/cart">Keranjang</span>
              <span class="footer-link" data-nav="/orders">Pesanan Saya</span>
            </div>
          </div>
          <!-- Bantuan Column -->
          <div class="footer-col">
            <div class="footer-title">Bantuan</div>
            <div class="footer-links">
              <span class="footer-link">FAQ</span>
              <span class="footer-link">Kebijakan Retur</span>
              <span class="footer-link">Hubungi Kami</span>
              <span class="footer-link">Syarat & Ketentuan</span>
            </div>
          </div>
        </div>

        <!-- Payment Methods -->
        <div class="footer-payment-bar">
          <div class="footer-payment-label">METODE PEMBAYARAN</div>
          <div class="footer-payment-badges">
            <div class="footer-payment-badge">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="4" fill="#0055A4"/><text x="12" y="16" text-anchor="middle" fill="white" font-size="8" font-weight="bold">BCA</text></svg>
              <span>BCA</span>
            </div>
            <div class="footer-payment-badge">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="4" fill="#F26522"/><text x="12" y="16" text-anchor="middle" fill="white" font-size="8" font-weight="bold">BNI</text></svg>
              <span>BNI</span>
            </div>
            <div class="footer-payment-badge">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="4" fill="#FFD200"/><text x="12" y="16" text-anchor="middle" fill="#003D79" font-size="7" font-weight="bold">MANDIRI</text></svg>
              <span>Mandiri</span>
            </div>
            <div class="footer-payment-badge">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="4" fill="#00AED6"/><text x="12" y="16" text-anchor="middle" fill="white" font-size="7" font-weight="bold">GOPAY</text></svg>
              <span>GoPay</span>
            </div>
            <div class="footer-payment-badge">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="4" fill="#EE4D2D"/><text x="12" y="16" text-anchor="middle" fill="white" font-size="6" font-weight="bold">SHOPEEPAY</text></svg>
              <span>ShopeePay</span>
            </div>
          </div>
        </div>

        <!-- Bottom Bar -->
        <div class="footer-bottom">
          <span class="footer-copy">© 2024 TokoKita. Hak Cipta Dilindungi.</span>
          <div class="footer-security">
            <span>
              <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              SSL Secure
            </span>
            <span>
              <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
              Enkripsi 256-bit
            </span>
          </div>
        </div>
      </div>
    `;
  }

  /* ===== GLOBAL EVENT LISTENERS ===== */
  function bindGlobalEvents() {
    // Logo
    document
      .getElementById("header-logo")
      .addEventListener("click", () => TK_ROUTER.navigate("/"));

    // Cart button → redirect ke halaman cart full page
    document.getElementById("cart-btn").addEventListener("click", () => {
      TK_ROUTER.navigate("/cart");
    });

    // Header search (desktop) — debounced
    const searchInput = document.getElementById("header-search-input");
    if (searchInput) {
      const debouncedSearch = TK_UTILS.debounce((e) => {
        const val = e.target.value.trim();
        TK_PRODUCT.doSearch(val);
      }, TK_CONFIG.SEARCH_DEBOUNCE);
      searchInput.addEventListener("input", debouncedSearch);
      searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          TK_PRODUCT.doSearch(searchInput.value.trim());
        }
      });
    }

    // Mobile search toggle
    const mobileToggle = document.getElementById("mobile-search-toggle");
    if (mobileToggle) {
      mobileToggle.addEventListener("click", () => {
        const bar = document.getElementById("mobile-search-bar");
        if (bar) {
          bar.classList.toggle("hidden");
          if (!bar.classList.contains("hidden")) {
            document.getElementById("mobile-search-input").focus();
          }
        }
      });
    }

    // Mobile search
    const mobileSearch = document.getElementById("mobile-search-input");
    if (mobileSearch) {
      const debouncedMobile = TK_UTILS.debounce((e) => {
        TK_PRODUCT.doSearch(e.target.value.trim());
      }, TK_CONFIG.SEARCH_DEBOUNCE);
      mobileSearch.addEventListener("input", debouncedMobile);
      mobileSearch.addEventListener("keydown", (e) => {
        if (e.key === "Enter") TK_PRODUCT.doSearch(mobileSearch.value.trim());
      });
    }

    // Footer navigation
    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.addEventListener("click", () => TK_ROUTER.navigate(el.dataset.nav));
    });

    // Scroll-to-top
    TK_UI.initScrollTop();

    // Global escape key closes modals
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") TK_UI.closeAllModals();
    });
  }

  /* ===== INITIALIZE APP ===== */
  function init() {
    // Render chrome
    renderHeader();
    renderFooter();

    // Update auth state in header
    TK_UI.updateHeaderAuth();

    // Initialize cart badge
    TK_UI.updateCartBadge(TK_CART.getCount());

    // Bind global events
    bindGlobalEvents();

    // Initialize router (triggers first route)
    TK_ROUTER.init();
  }

  // Bootstrap when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
