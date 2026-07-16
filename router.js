/* ============================================
   ROUTER.JS — Hash-based SPA Router
   ============================================ */
"use strict";

const TK_ROUTER = (() => {
  const ROUTES = {
    "/": "home",
    "/product": "productDetail", // /product/:id
    "/cart": "cart",
    "/checkout": "checkout",
    "/login": "login",
    "/register": "register",
    "/order-success": "orderSuccess",
    "/orders": "orders",
    "/404": "notFound",
  };

  const PROTECTED_ROUTES = ["/checkout", "/orders"];

  let _currentRoute = null;

  function init() {
    window.addEventListener("hashchange", _handleRoute);
    _handleRoute();
  }

  function navigate(path) {
    window.location.hash = path;
  }

  function getCurrentPath() {
    const hash = window.location.hash;
    if (!hash || hash === "#" || hash === "#/") return "/";
    return hash.slice(1).split("?")[0];
  }

  function _handleRoute() {
    const rawPath = getCurrentPath();
    const path = rawPath || "/";
    _currentRoute = path;

    TK_UI.closeAllModals();

    // Check guard
    if (PROTECTED_ROUTES.some((r) => path.startsWith(r))) {
      if (!TK_AUTH.isLoggedIn()) {
        TK_UI.showToast("Silakan masuk terlebih dahulu", "warning");
        navigate("/login");
        return;
      }
    }

    // Match routes
    if (path === "/" || path === "") {
      TK_PRODUCT.renderHome();
    } else if (path.startsWith("/product/")) {
      const id = path.replace("/product/", "");
      TK_PRODUCT.renderDetail(id);
    } else if (path === "/cart") {
      _renderCartPage();
    } else if (path === "/checkout") {
      TK_CHECKOUT.render();
    } else if (path === "/login") {
      const params = TK_UTILS.parseHashParams(window.location.hash);
      const redirect = params.redirect || "/";
      if (TK_AUTH.isLoggedIn()) {
        navigate(redirect);
        return;
      }
      TK_AUTH.renderLogin(redirect);
      TK_ANALYTICS.trackPageView("Masuk — TokoKita", window.location.href);
    } else if (path === "/register") {
      if (TK_AUTH.isLoggedIn()) {
        navigate("/");
        return;
      }
      TK_AUTH.renderRegister();
      TK_ANALYTICS.trackPageView("Daftar — TokoKita", window.location.href);
    } else if (path === "/order-success") {
      const params = TK_UTILS.parseHashParams(window.location.hash);
      TK_CHECKOUT.renderSuccess(params.orderId, params.status);
    } else if (path === "/orders") {
      TK_PRODUCT.renderOrders();
    } else {
      _renderNotFound();
    }
  }

  function _renderCartPage() {
    const itemsWithProducts = TK_CART.getItemsWithProducts();
    const voucherKey = "tokokita_voucher_active";
    let voucherApplied = sessionStorage.getItem(voucherKey) === "1";

    function renderCartContent() {
      const items = TK_CART.getItemsWithProducts();
      const subtotal = TK_CART.getSubtotal();
      const discount = voucherApplied ? TK_CART.getDiscount() : 0;
      const total = subtotal - discount;

      const itemsHtml =
        items.length === 0
          ? `<div class="empty-state py-12">
            <div class="empty-state-icon">
              <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
              </svg>
            </div>
            <div class="empty-state-title">Keranjang Kosong</div>
            <div class="empty-state-desc">Tambahkan produk ke keranjang untuk mulai belanja</div>
            <button class="btn btn-primary btn-md mt-4" id="cart-go-shop">Mulai Belanja</button>
          </div>`
          : `
          <!-- BULK ACTION BAR -->
          <div class="cart-bulk-bar" id="cart-bulk-bar" style="display:flex;align-items:center;justify-content:space-between;padding:16px 20px;background:var(--color-bg);border-radius:12px;border:1px solid var(--color-border);margin-bottom:16px">
            <label style="display:flex;align-items:center;gap:10px;cursor:pointer;margin:0">
              <input type="checkbox" id="cart-select-all" style="width:18px;height:18px;accent-color:var(--color-primary);cursor:pointer"/>
              <span style="font-size:14px;font-weight:500;color:var(--color-text)">Pilih Semua (${items.length} produk)</span>
            </label>
            <button class="btn btn-outline-danger btn-sm" id="cart-bulk-delete" disabled style="opacity:0.5;cursor:not-allowed;display:flex;align-items:center;gap:6px">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
              Hapus Terpilih
            </button>
          </div>
          <div id="cart-items-list-inner">
          ${items
            .map(
              ({ product, quantity }) => `
            <div class="cart-page-item" data-product-id="${product.id}" style="display:flex;align-items:center;gap:16px;padding:20px;background:var(--color-surface);border-radius:12px;border:1px solid var(--color-border);margin-bottom:16px;transition:box-shadow 0.2s">
              <label style="display:flex;align-items:center;cursor:pointer;margin:0;flex-shrink:0">
                <input type="checkbox" class="cart-item-checkbox" value="${product.id}" style="width:18px;height:18px;accent-color:var(--color-primary);cursor:pointer"/>
              </label>
              <div class="cart-page-item-img" style="cursor:pointer;width:90px;height:90px;border-radius:12px;overflow:hidden;flex-shrink:0;background:var(--color-bg)" data-goto-product="${product.id}">
                <img src="${product.image}" alt="${TK_UTILS.sanitizeHTML(product.name)}" loading="lazy"
                     onerror="this.src='https://placehold.co/90x90/f3f4f6/9ca3af?text=?'" style="width:100%;height:100%;object-fit:cover"/>
              </div>
              <div class="cart-page-item-details" style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px">
                <div class="cart-page-item-name" style="cursor:pointer;font-size:16px;font-weight:500;color:var(--color-text)" data-goto-product="${product.id}">${TK_UTILS.sanitizeHTML(product.name)}</div>
                <div class="cart-page-item-price" style="font-size:14px;color:var(--color-text-muted)">${TK_UTILS.formatRupiah(product.price)} / pcs</div>
                <div class="cart-page-item-bottom" style="display:flex;align-items:center;justify-content:space-between;margin-top:8px">
                  <div class="qty-selector">
                    <button class="qty-btn" data-cart-action="dec" data-id="${product.id}" ${quantity <= 1 ? "disabled" : ""}>−</button>
                    <input class="qty-input" type="number" value="${quantity}" min="1" max="${product.stock}" data-cart-action="qty" data-id="${product.id}"/>
                    <button class="qty-btn" data-cart-action="inc" data-id="${product.id}" ${quantity >= product.stock ? "disabled" : ""}>+</button>
                  </div>
                  <div class="cart-page-item-subtotal" style="font-size:16px;font-weight:700;color:var(--color-primary)">${TK_UTILS.formatRupiah(product.price * quantity)}</div>
                </div>
              </div>
              <button class="cart-page-item-delete" data-cart-action="remove" data-id="${product.id}" aria-label="Hapus" style="width:40px;height:40px;border-radius:10px;background:transparent;border:none;color:var(--color-text-subtle);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.2s;flex-shrink:0" onmouseover="this.style.background='var(--color-danger-light)';this.style.color='var(--color-danger)'" onmouseout="this.style.background='transparent';this.style.color='var(--color-text-subtle)'">
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
              </button>
            </div>
          `,
            )
            .join("")}
          </div>`;

      const summaryHtml = `
        <div class="cart-summary-panel">
          <div class="cart-summary-title">Ringkasan Belanja</div>
          <div class="cart-summary-row"><span>Subtotal (${TK_CART.getCount()} item)</span><span>${TK_UTILS.formatRupiah(subtotal)}</span></div>
          ${voucherApplied ? `<div class="cart-summary-row" style="color:var(--color-success)"><span>Diskon ${TK_CONFIG.VOUCHER_CODE}</span><span>- ${TK_UTILS.formatRupiah(discount)}</span></div>` : ""}
          <div class="cart-summary-row"><span style="color:var(--color-text-muted)">Ongkir</span><span style="color:var(--color-success)">GRATIS</span></div>
          <hr class="divider"/>
          <div class="cart-summary-row" style="font-size:var(--font-size-base);font-weight:700;color:var(--color-text)">
            <span>Total Pembayaran</span>
            <span style="color:var(--color-primary)">${TK_UTILS.formatRupiah(total)}</span>
          </div>

          <!-- Voucher -->
          <div style="margin-top:var(--space-4)">
            ${
              !voucherApplied
                ? `
              <div style="display:flex;gap:var(--space-2)">
                <input type="text" id="cart-voucher" class="form-input" placeholder="Kode voucher" style="font-size:var(--font-size-sm);text-transform:uppercase"/>
                <button class="btn btn-outline btn-md" id="cart-apply-voucher" style="white-space:nowrap">Pakai</button>
              </div>
            `
                : `
              <div class="voucher-success">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                Voucher ${TK_CONFIG.VOUCHER_CODE} aktif!
                <button class="btn btn-ghost btn-sm" id="remove-voucher" style="font-size:11px;color:var(--color-danger)">Hapus</button>
              </div>
            `
            }
          </div>

          <button class="btn btn-primary btn-lg btn-full mt-6" id="cart-checkout-btn" ${items.length === 0 ? "disabled" : ""}>
            Lanjut Checkout
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"/>
            </svg>
          </button>
          ${items.length === 0 ? `<p style="font-size:var(--font-size-xs);color:var(--color-text-muted);text-align:center;margin-top:var(--space-2)">Keranjang masih kosong</p>` : ""}
        </div>
      `;

      return { itemsHtml, summaryHtml };
    }

    function fullRender() {
      const { itemsHtml, summaryHtml } = renderCartContent();
      TK_UI.renderPage(`
        <div class="container cart-page">
          <h1 class="cart-page-title">
            <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            Keranjang Belanja
          </h1>
          <div class="cart-layout">
            <div id="cart-items-list" style="display:flex;flex-direction:column;gap:var(--space-4)">
              ${itemsHtml}
            </div>
            <div id="cart-summary-panel">
              ${summaryHtml}
            </div>
          </div>
        </div>
      `);
      bindCartEvents();
    }

    function refreshCart() {
      const { itemsHtml, summaryHtml } = renderCartContent();
      const itemsList = document.getElementById("cart-items-list");
      const summaryEl = document.getElementById("cart-summary-panel");
      if (itemsList) itemsList.innerHTML = itemsHtml;
      if (summaryEl) summaryEl.innerHTML = summaryHtml;
      bindCartEvents();
    }

    function bindCartEvents() {
      // Go shopping
      const shopBtn = document.getElementById("cart-go-shop");
      if (shopBtn) shopBtn.addEventListener("click", () => navigate("/"));

      // Goto product from image/name
      document.querySelectorAll("[data-goto-product]").forEach((el) => {
        el.addEventListener("click", () =>
          navigate(`/product/${el.dataset.gotoProduct}`),
        );
      });

      // Qty controls
      document.querySelectorAll("[data-cart-action]").forEach((el) => {
        el.addEventListener("click", (e) => {
          const id = el.dataset.id;
          const action = el.dataset.cartAction;
          const item = TK_CART.getItems().find((i) => i.productId === id);
          if (!item) return;

          if (action === "dec") {
            if (item.quantity <= 1) {
              TK_UI.showConfirm({
                title: "Hapus Produk",
                message: "Yakin ingin menghapus produk ini dari keranjang?",
                confirmText: "Hapus",
                onConfirm: () => {
                  TK_CART.removeItem(id);
                  refreshCart();
                },
              });
            } else {
              TK_CART.updateQty(id, item.quantity - 1);
              refreshCart();
            }
          } else if (action === "inc") {
            TK_CART.updateQty(id, item.quantity + 1);
            refreshCart();
          } else if (action === "remove") {
            TK_UI.showConfirm({
              title: "Hapus Produk",
              message: "Yakin ingin menghapus produk ini dari keranjang?",
              confirmText: "Hapus",
              onConfirm: () => {
                TK_CART.removeItem(id);
                refreshCart();
              },
            });
          }
        });

        // Qty input change
        if (el.dataset.cartAction === "qty") {
          el.addEventListener("change", () => {
            const id = el.dataset.id;
            const qty = parseInt(el.value);
            if (qty > 0) {
              TK_CART.updateQty(id, qty);
              refreshCart();
            }
          });
        }
      });

      // ===== BULK ACTION EVENTS =====
      const selectAll = document.getElementById("cart-select-all");
      if (selectAll) {
        selectAll.addEventListener("change", (e) => {
          document.querySelectorAll(".cart-item-checkbox").forEach((cb) => {
            cb.checked = e.target.checked;
          });
          _updateBulkState();
        });
      }

      document.querySelectorAll(".cart-item-checkbox").forEach((cb) => {
        cb.addEventListener("change", _updateBulkState);
      });

      const bulkDeleteBtn = document.getElementById("cart-bulk-delete");
      if (bulkDeleteBtn) {
        bulkDeleteBtn.addEventListener("click", () => {
          const selected = Array.from(
            document.querySelectorAll(".cart-item-checkbox:checked"),
          ).map((cb) => cb.value);
          if (selected.length === 0) return;

          TK_UI.showConfirm({
            title: "Hapus Produk Terpilih",
            message: `Yakin ingin menghapus ${selected.length} produk dari keranjang?`,
            confirmText: "Hapus",
            onConfirm: () => {
              TK_CART.removeSelected(selected);
              TK_UI.showToast(
                `${selected.length} produk berhasil dihapus`,
                "success",
              );
              refreshCart();
            },
          });
        });
      }

      function _updateBulkState() {
        const checkboxes = document.querySelectorAll(".cart-item-checkbox");
        const checked = document.querySelectorAll(
          ".cart-item-checkbox:checked",
        );
        const selectAll = document.getElementById("cart-select-all");
        const bulkDelete = document.getElementById("cart-bulk-delete");

        if (selectAll) {
          selectAll.checked =
            checkboxes.length > 0 && checkboxes.length === checked.length;
          selectAll.indeterminate =
            checked.length > 0 && checked.length < checkboxes.length;
        }

        if (bulkDelete) {
          const hasSelection = checked.length > 0;
          bulkDelete.disabled = !hasSelection;
          bulkDelete.style.opacity = hasSelection ? "1" : "0.5";
          bulkDelete.style.cursor = hasSelection ? "pointer" : "not-allowed";
        }
      }

      // Voucher
      const applyBtn = document.getElementById("cart-apply-voucher");
      if (applyBtn) {
        applyBtn.addEventListener("click", () => {
          const code = document
            .getElementById("cart-voucher")
            .value.trim()
            .toUpperCase();
          if (code === TK_CONFIG.VOUCHER_CODE) {
            voucherApplied = true;
            sessionStorage.setItem(voucherKey, "1");
            TK_UI.showToast(`Voucher ${code} berhasil! Hemat 10%`, "success");
            refreshCart();
          } else {
            TK_UI.showToast("Kode voucher tidak valid", "error");
          }
        });
      }

      const removeVoucherBtn = document.getElementById("remove-voucher");
      if (removeVoucherBtn) {
        removeVoucherBtn.addEventListener("click", () => {
          voucherApplied = false;
          sessionStorage.removeItem(voucherKey);
          refreshCart();
        });
      }

      // Checkout btn
      const checkoutBtn = document.getElementById("cart-checkout-btn");
      if (checkoutBtn) {
        checkoutBtn.addEventListener("click", () => {
          if (TK_CART.isEmpty()) return;
          if (!TK_AUTH.isLoggedIn()) {
            TK_UI.showToast("Silakan masuk terlebih dahulu", "warning");
            navigate("/login");
            return;
          }
          TK_CHECKOUT.setVoucher(voucherApplied);
          TK_ANALYTICS.trackBeginCheckout(
            TK_CART.getItemsWithProducts().map(({ product, quantity }) => ({
              item_id: product.id,
              item_name: product.name,
              price: product.price,
              quantity,
            })),
            TK_CART.getTotal(voucherApplied),
          );
          navigate("/checkout");
        });
      }
    }

    fullRender();
    TK_ANALYTICS.trackPageView("Keranjang — TokoKita", window.location.href);
  }

  function _renderNotFound() {
    TK_UI.renderPage(`
      <div class="container">
        <div class="not-found-page">
          <div class="not-found-code">404</div>
          <div class="not-found-title">Halaman Tidak Ditemukan</div>
          <div class="not-found-desc">Halaman yang Anda cari tidak ada atau telah dipindahkan.</div>
          <button class="btn btn-primary btn-lg" id="back-home-404">Kembali ke Beranda</button>
        </div>
      </div>
    `);
    document
      .getElementById("back-home-404")
      .addEventListener("click", () => navigate("/"));
  }

  return { init, navigate, getCurrentPath };
})();
