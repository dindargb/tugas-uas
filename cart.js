/* ============================================
   CART.JS — Cart Logic with Bulk Actions
   ============================================ */
"use strict";

const TK_CART = (() => {
  const KEY = TK_CONFIG.STORAGE_KEYS.CART;

  /* ---- INTERNAL ---- */
  function _load() {
    return TK_STORAGE.getOrDefault(KEY, []);
  }

  function _save(items) {
    TK_STORAGE.set(KEY, items);
    TK_UI.updateCartBadge(getCount());
  }

  /* ---- PUBLIC API ---- */

  function getItems() {
    return _load();
  }

  function getItemsWithProducts() {
    return _load()
      .map((item) => {
        const product = TK_DATA.getById(item.productId);
        return product ? { ...item, product } : null;
      })
      .filter(Boolean);
  }

  function getCount() {
    return _load().reduce((sum, item) => sum + item.quantity, 0);
  }

  function addItem(productId, qty = 1) {
    const product = TK_DATA.getById(productId);
    if (!product) return { success: false, error: "Produk tidak ditemukan" };

    const items = _load();
    const existing = items.find((i) => i.productId === productId);

    if (existing) {
      const newQty = Math.min(existing.quantity + qty, product.stock);
      if (existing.quantity >= product.stock) {
        TK_UI.showToast(
          `Stok ${product.name} sudah maksimal (${product.stock} unit)`,
          "warning",
        );
        return { success: false, error: "Stok habis" };
      }
      existing.quantity = newQty;
    } else {
      items.push({
        productId,
        quantity: Math.min(qty, product.stock),
        addedAt: new Date().toISOString(),
      });
    }

    _save(items);
    TK_ANALYTICS.trackAddToCart(product, qty);
    return { success: true };
  }

  function removeItem(productId) {
    const items = _load().filter((i) => i.productId !== productId);
    _save(items);
  }

  function updateQty(productId, qty) {
    const product = TK_DATA.getById(productId);
    if (!product) return;

    const items = _load();
    const item = items.find((i) => i.productId === productId);
    if (!item) return;

    const newQty = Math.max(1, Math.min(qty, product.stock));
    const oldQty = item.quantity;

    if (newQty < oldQty) {
      TK_ANALYTICS.trackRemoveFromCart(product, oldQty - newQty);
    } else if (newQty > oldQty) {
      TK_ANALYTICS.trackAddToCart(product, newQty - oldQty);
    }

    item.quantity = newQty;
    _save(items);
  }

  /* ---- BULK ACTIONS ---- */
  function removeSelected(productIds) {
    const items = _load().filter((i) => !productIds.includes(i.productId));
    _save(items);
    return { success: true, removedCount: productIds.length };
  }

  function selectAll() {
    const items = _load();
    return items.map((i) => i.productId);
  }

  function getSubtotal() {
    return getItemsWithProducts().reduce((sum, { product, quantity }) => {
      return sum + product.price * quantity;
    }, 0);
  }

  function getTotal(voucherApplied = false) {
    const subtotal = getSubtotal();
    if (voucherApplied) {
      return Math.round(subtotal * (1 - TK_CONFIG.VOUCHER_DISCOUNT));
    }
    return subtotal;
  }

  function getDiscount() {
    return Math.round(getSubtotal() * TK_CONFIG.VOUCHER_DISCOUNT);
  }

  function isEmpty() {
    return _load().length === 0;
  }

  function clear() {
    _save([]);
  }

  /* ---- RENDER MINI CART (in drawer) ---- */
  function openDrawer() {
    const itemsWithProducts = getItemsWithProducts();
    const count = getCount();

    const drawerHtml = `
      <div class="drawer-overlay" id="cart-drawer-overlay"></div>
      <div class="drawer" id="cart-drawer" role="dialog" aria-label="Keranjang Belanja">
        <div class="drawer-header">
          <div class="drawer-title">
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            Keranjang ${count > 0 ? `<span style="font-size:var(--font-size-sm);color:var(--color-text-muted);font-weight:400">(${count} item)</span>` : ""}
          </div>
          <button class="modal-close" id="close-cart-drawer" aria-label="Tutup keranjang">
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div class="drawer-body" id="cart-drawer-body">
          ${itemsWithProducts.length === 0 ? _renderEmptyCart() : _renderCartItemsWithBulk(itemsWithProducts)}
        </div>

        <div class="drawer-footer" style="${itemsWithProducts.length === 0 ? "display:none" : ""}">
          ${_renderCartSummaryInDrawer()}
          <button class="btn btn-primary btn-lg btn-full mt-4" id="drawer-checkout-btn">
            Lanjut Pembayaran
          </button>
          <button class="btn btn-ghost btn-md btn-full mt-2" id="drawer-view-cart-btn">
            Lihat Keranjang
          </button>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML("beforeend", drawerHtml);
    document.body.style.overflow = "hidden";

    _bindDrawerEvents();
  }

  function _renderEmptyCart() {
    return `
      <div class="empty-state" style="padding:var(--space-12) var(--space-6)">
        <div class="empty-state-icon">
          <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
          </svg>
        </div>
        <div class="empty-state-title">Keranjang Kosong</div>
        <div class="empty-state-desc">Tambahkan produk ke keranjang untuk mulai belanja</div>
        <button class="btn btn-primary btn-md mt-4" id="drawer-go-shopping">Mulai Belanja</button>
      </div>
    `;
  }

  function _renderCartItemsWithBulk(itemsWithProducts) {
    const allIds = itemsWithProducts.map(({ product }) => product.id);

    return `
      <div style="margin-bottom:var(--space-3)">
        <div class="cart-bulk-bar" style="display:flex;align-items:center;justify-content:space-between;padding:var(--space-3) var(--space-4);background:var(--color-bg);border-radius:var(--radius-md);border:1px solid var(--color-border);margin-bottom:var(--space-3)">
          <label class="form-check" style="display:flex;align-items:center;gap:var(--space-2);cursor:pointer;margin:0">
            <input type="checkbox" id="cart-select-all" style="width:18px;height:18px;accent-color:var(--color-primary);cursor:pointer"/>
            <span style="font-size:var(--font-size-sm);font-weight:var(--font-weight-medium);color:var(--color-text)">Pilih Semua (${itemsWithProducts.length} produk)</span>
          </label>
          <button class="btn btn-outline-danger btn-sm" id="cart-bulk-delete" disabled style="opacity:0.5;cursor:not-allowed">
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
            </svg>
            Hapus Terpilih
          </button>
        </div>
        <div id="cart-items-list">
          ${itemsWithProducts.map(_renderCartItemWithCheckbox).join("")}
        </div>
      </div>
    `;
  }

  function _renderCartItemWithCheckbox({ product, quantity }) {
    return `
      <div class="cart-item" data-product-id="${product.id}">
        <label class="form-check" style="display:flex;align-items:center;gap:var(--space-2);cursor:pointer;margin:0;padding:0;flex-shrink:0">
          <input type="checkbox" class="cart-item-checkbox" value="${product.id}" style="width:18px;height:18px;accent-color:var(--color-primary);cursor:pointer"/>
        </label>
        <div class="cart-item-image">
          <img src="${product.image}" alt="${TK_UTILS.sanitizeHTML(product.name)}" loading="lazy"
               onerror="this.src='https://placehold.co/70x70/f3f4f6/9ca3af?text=Gambar'"/>
        </div>
        <div class="cart-item-info">
          <div class="cart-item-name">${TK_UTILS.sanitizeHTML(product.name)}</div>
          <div class="cart-item-price">${TK_UTILS.formatRupiah(product.price)} / pcs</div>
          <div class="cart-item-controls">
            <div class="qty-selector" style="transform:scale(0.85);transform-origin:left">
              <button class="qty-btn" data-action="dec" data-id="${product.id}" ${quantity <= 1 ? "disabled" : ""}>−</button>
              <input class="qty-input" type="number" value="${quantity}" min="1" max="${product.stock}" data-id="${product.id}" data-action="qty-input"/>
              <button class="qty-btn" data-action="inc" data-id="${product.id}" ${quantity >= product.stock ? "disabled" : ""}>+</button>
            </div>
            <div class="cart-item-subtotal">${TK_UTILS.formatRupiah(product.price * quantity)}</div>
          </div>
        </div>
        <button class="cart-item-delete" data-action="remove" data-id="${product.id}" aria-label="Hapus ${product.name}">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
        </button>
      </div>
    `;
  }

  function _renderCartSummaryInDrawer(voucherApplied = false) {
    const subtotal = getSubtotal();
    const discount = voucherApplied ? getDiscount() : 0;
    const total = voucherApplied ? getTotal(true) : subtotal;

    return `
      <div class="cart-summary-box">
        <div class="cart-summary-row">
          <span>Subtotal</span>
          <span>${TK_UTILS.formatRupiah(subtotal)}</span>
        </div>
        ${
          voucherApplied
            ? `
        <div class="cart-summary-row" style="color:var(--color-success)">
          <span>Diskon (${TK_CONFIG.VOUCHER_CODE})</span>
          <span>- ${TK_UTILS.formatRupiah(discount)}</span>
        </div>`
            : ""
        }
        <div class="cart-summary-row">
          <span style="color:var(--color-text-muted);font-size:var(--font-size-xs)">Ongkir</span>
          <span style="color:var(--color-success);font-size:var(--font-size-xs)">GRATIS</span>
        </div>
        <div class="cart-summary-row total">
          <span>Total</span>
          <span style="color:var(--color-primary)">${TK_UTILS.formatRupiah(total)}</span>
        </div>

        <div class="voucher-input-row" id="voucher-row">
          <input type="text" id="voucher-code" placeholder="Kode voucher (${TK_CONFIG.VOUCHER_CODE})" style="text-transform:uppercase"/>
          <button class="btn btn-outline btn-sm" id="apply-voucher">Pakai</button>
        </div>
        ${voucherApplied ? `<div class="voucher-success"><svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg> Voucher diterapkan!</div>` : ""}
      </div>
    `;
  }

  function _bindDrawerEvents() {
    const overlay = document.getElementById("cart-drawer-overlay");
    const drawer = document.getElementById("cart-drawer");
    let voucherApplied = false;
    let _selectedIds = [];

    function closeDrawer() {
      if (overlay) overlay.remove();
      if (drawer) drawer.remove();
      document.body.style.overflow = "";
    }

    document
      .getElementById("close-cart-drawer")
      .addEventListener("click", closeDrawer);
    overlay.addEventListener("click", closeDrawer);

    // Event delegation on drawer body
    const body = document.getElementById("cart-drawer-body");
    body.addEventListener("click", (e) => {
      const action = e.target.closest("[data-action]");
      if (!action) return;
      const id = action.dataset.id;

      if (action.dataset.action === "dec") {
        const item = getItems().find((i) => i.productId === id);
        if (item && item.quantity <= 1) {
          TK_UI.showConfirm({
            title: "Hapus Produk",
            message: "Yakin ingin menghapus produk ini dari keranjang?",
            confirmText: "Hapus",
            onConfirm: () => {
              removeItem(id);
              _refreshDrawerBody(voucherApplied);
            },
          });
        } else {
          updateQty(id, (item ? item.quantity : 1) - 1);
          _refreshDrawerBody(voucherApplied);
        }
      } else if (action.dataset.action === "inc") {
        const item = getItems().find((i) => i.productId === id);
        updateQty(id, (item ? item.quantity : 1) + 1);
        _refreshDrawerBody(voucherApplied);
      } else if (action.dataset.action === "remove") {
        TK_UI.showConfirm({
          title: "Hapus Produk",
          message: "Yakin ingin menghapus produk ini dari keranjang?",
          confirmText: "Hapus",
          onConfirm: () => {
            removeItem(id);
            _refreshDrawerBody(voucherApplied);
          },
        });
      } else if (action.dataset.action === "qty-input") {
        // handled by change event below
      }

      // Go shopping
      if (e.target.id === "drawer-go-shopping") {
        closeDrawer();
        TK_ROUTER.navigate("/");
      }
    });

    body.addEventListener("change", (e) => {
      if (e.target.dataset.action === "qty-input") {
        const id = e.target.dataset.id;
        const qty = parseInt(e.target.value);
        if (qty > 0) {
          updateQty(id, qty);
          _refreshDrawerBody(voucherApplied);
        }
      }

      // Checkbox item
      if (e.target.classList.contains("cart-item-checkbox")) {
        _updateBulkState();
      }

      // Select all checkbox
      if (e.target.id === "cart-select-all") {
        const isChecked = e.target.checked;
        document.querySelectorAll(".cart-item-checkbox").forEach((cb) => {
          cb.checked = isChecked;
        });
        _updateBulkState();
      }
    });

    // Bulk delete button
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
            removeSelected(selected);
            TK_UI.showToast(
              `${selected.length} produk berhasil dihapus`,
              "success",
            );
            _refreshDrawerBody(voucherApplied);
          },
        });
      });
    }

    function _updateBulkState() {
      const checkboxes = document.querySelectorAll(".cart-item-checkbox");
      const checked = document.querySelectorAll(".cart-item-checkbox:checked");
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
    if (document.getElementById("apply-voucher")) {
      document.getElementById("apply-voucher").addEventListener("click", () => {
        const code = document
          .getElementById("voucher-code")
          .value.trim()
          .toUpperCase();
        if (code === TK_CONFIG.VOUCHER_CODE) {
          voucherApplied = true;
          TK_UI.showToast(
            `Voucher ${code} berhasil diterapkan! Hemat 10%`,
            "success",
          );
          _refreshDrawerBody(voucherApplied);
        } else {
          TK_UI.showToast("Kode voucher tidak valid", "error");
        }
      });
    }

    // Checkout btn
    const checkoutBtn = document.getElementById("drawer-checkout-btn");
    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", () => {
        closeDrawer();
        if (!TK_AUTH.isLoggedIn()) {
          TK_UI.showToast(
            "Silakan masuk terlebih dahulu untuk checkout",
            "warning",
          );
          TK_ROUTER.navigate("/login");
          return;
        }
        TK_ANALYTICS.trackBeginCheckout(
          getItemsWithProducts().map(({ product, quantity }) => ({
            item_id: product.id,
            item_name: product.name,
            price: product.price,
            quantity,
          })),
          getTotal(voucherApplied),
        );
        TK_CHECKOUT.setVoucher(voucherApplied);
        TK_ROUTER.navigate("/checkout");
      });
    }

    // View cart btn
    const viewCartBtn = document.getElementById("drawer-view-cart-btn");
    if (viewCartBtn) {
      viewCartBtn.addEventListener("click", () => {
        closeDrawer();
        TK_ROUTER.navigate("/cart");
      });
    }
  }

  function _refreshDrawerBody(voucherApplied) {
    const items = getItemsWithProducts();
    const body = document.getElementById("cart-drawer-body");
    const footer = document.querySelector("#cart-drawer .drawer-footer");

    if (!body) return;

    if (items.length === 0) {
      body.innerHTML = _renderEmptyCart();
      if (footer) footer.style.display = "none";
      document
        .getElementById("drawer-go-shopping")
        .addEventListener("click", () => {
          document.getElementById("cart-drawer-overlay").remove();
          document.getElementById("cart-drawer").remove();
          document.body.style.overflow = "";
          TK_ROUTER.navigate("/");
        });
    } else {
      body.innerHTML = _renderCartItemsWithBulk(items);
      if (footer) {
        footer.style.display = "block";
        const summaryBox = footer.querySelector(".cart-summary-box");
        if (summaryBox) {
          summaryBox.outerHTML = _renderCartSummaryInDrawer(voucherApplied);
        }
      }
    }

    TK_UI.updateCartBadge(getCount());
  }

  return {
    getItems,
    getItemsWithProducts,
    getCount,
    addItem,
    removeItem,
    updateQty,
    removeSelected,
    selectAll,
    getSubtotal,
    getTotal,
    getDiscount,
    isEmpty,
    clear,
    openDrawer,
  };
})();
