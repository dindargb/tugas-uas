/* ============================================
   UI.JS — DOM Helpers, Toast, Modal, Loader
   ============================================ */
"use strict";

const TK_UI = (() => {
  let _modalStack = [];
  let _loaderCount = 0;

  /* ===== TOAST ===== */
  function showToast(
    message,
    type = "info",
    duration = TK_CONFIG.TOAST_DURATION,
  ) {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const icons = {
      success: `<svg class="toast-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
      error: `<svg class="toast-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
      warning: `<svg class="toast-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>`,
      info: `<svg class="toast-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
      cart: `<svg class="toast-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/></svg>`,
    };

    const titles = {
      success: "Berhasil",
      error: "Gagal",
      warning: "Perhatian",
      info: "Info",
      cart: "Keranjang",
    };
    const toastType = type === "cart" ? "success" : type;

    const toast = document.createElement("div");
    toast.className = `toast ${toastType}`;
    toast.innerHTML = `
      ${icons[type] || icons.info}
      <div class="toast-content">
        <div class="toast-title">${titles[type] || "Notifikasi"}</div>
        <div class="toast-message">${TK_UTILS.sanitizeHTML(message)}</div>
      </div>
      <div class="toast-dismiss" onclick="this.closest('.toast').remove()">
        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
        </svg>
      </div>
    `;

    container.appendChild(toast);

    const timer = setTimeout(() => dismissToast(toast), duration);
    toast.addEventListener("mouseenter", () => clearTimeout(timer));
    toast.addEventListener("mouseleave", () =>
      setTimeout(() => dismissToast(toast), 1000),
    );
  }

  function dismissToast(toast) {
    if (!toast || !toast.parentNode) return;
    toast.classList.add("leaving");
    setTimeout(() => toast.remove(), 300);
  }

  /* ===== MODAL ===== */
  function showModal({ title, body, footer, size = "md", onClose }) {
    const maxWidths = { sm: "380px", md: "480px", lg: "640px", xl: "800px" };

    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.id = `modal-${Date.now()}`;

    const container = document.createElement("div");
    container.className = "modal-container";
    container.style.maxWidth = maxWidths[size] || maxWidths.md;

    container.innerHTML = `
      <div class="modal-header">
        <h3 class="modal-title">${title || ""}</h3>
        <button class="modal-close" id="modal-close-btn" aria-label="Tutup">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>
      <div class="modal-body">${body || ""}</div>
      ${footer ? `<div class="modal-footer">${footer}</div>` : ""}
    `;

    overlay.appendChild(container);
    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";
    _modalStack.push(overlay);

    const closeModal = () => {
      overlay.remove();
      _modalStack = _modalStack.filter((m) => m !== overlay);
      if (_modalStack.length === 0) document.body.style.overflow = "";
      if (typeof onClose === "function") onClose();
    };

    container
      .querySelector("#modal-close-btn")
      .addEventListener("click", closeModal);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });

    return { close: closeModal, overlay, container };
  }

  function showConfirm({
    title,
    message,
    confirmText = "Ya, Lanjutkan",
    cancelText = "Batal",
    confirmClass = "btn-danger",
    onConfirm,
    onCancel,
  }) {
    const modal = showModal({
      title,
      body: `<p style="color:var(--color-text-muted);font-size:var(--font-size-sm);line-height:var(--line-height-relaxed)">${TK_UTILS.sanitizeHTML(message)}</p>`,
      footer: `
        <button class="btn btn-ghost btn-md" id="confirm-cancel">${cancelText}</button>
        <button class="btn ${confirmClass} btn-md" id="confirm-ok">${confirmText}</button>
      `,
    });

    modal.container
      .querySelector("#confirm-cancel")
      .addEventListener("click", () => {
        modal.close();
        if (typeof onCancel === "function") onCancel();
      });
    modal.container
      .querySelector("#confirm-ok")
      .addEventListener("click", () => {
        modal.close();
        if (typeof onConfirm === "function") onConfirm();
      });

    return modal;
  }

  function closeAllModals() {
    _modalStack.forEach((m) => m.remove());
    _modalStack = [];
    document.body.style.overflow = "";
  }

  /* ===== LOADER ===== */
  function showLoader(text = "Memuat...") {
    _loaderCount++;
    let loader = document.getElementById("page-loader");
    if (!loader) {
      loader = document.createElement("div");
      loader.id = "page-loader";
      loader.innerHTML = `
        <div class="loader-spinner"></div>
        <div class="loader-text">${TK_UTILS.sanitizeHTML(text)}</div>
      `;
      document.body.appendChild(loader);
    } else {
      loader.querySelector(".loader-text").textContent = text;
    }
  }

  function hideLoader() {
    _loaderCount = Math.max(0, _loaderCount - 1);
    if (_loaderCount === 0) {
      const loader = document.getElementById("page-loader");
      if (loader) loader.remove();
    }
  }

  /* ===== CART BADGE ===== */
  function updateCartBadge(count) {
    const badge = document.getElementById("cart-badge");
    if (!badge) return;
    badge.textContent = count > 99 ? "99+" : count;
    badge.style.display = count > 0 ? "flex" : "none";
    if (count > 0) {
      badge.classList.remove("pop");
      void badge.offsetWidth; // trigger reflow
      badge.classList.add("pop");
    }
  }

  /* ===== RENDER PAGE CONTENT ===== */
  function renderPage(html) {
    const main = document.getElementById("main-content");
    if (main) {
      main.innerHTML = html;
      TK_UTILS.scrollToTop();
    }
  }

  /* ===== UPDATE HEADER AUTH STATE ===== */
  function updateHeaderAuth() {
    const user = TK_AUTH ? TK_AUTH.getCurrentUser() : null;
    const authArea = document.getElementById("header-auth-area");
    if (!authArea) return;

    if (user) {
      const initial = user.name ? user.name.charAt(0).toUpperCase() : "U";
      authArea.innerHTML = `
        <div class="user-menu">
          <div class="user-avatar" id="user-avatar-btn">
            <div class="avatar-circle">${initial}</div>
            <span>${TK_UTILS.sanitizeHTML(user.name.split(" ")[0])}</span>
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/>
            </svg>
          </div>
          <div class="user-menu-dropdown" id="user-dropdown">
            <div class="user-menu-item" style="pointer-events:none">
              <div class="avatar-circle" style="width:28px;height:28px;font-size:12px">${initial}</div>
              <div>
                <div style="font-weight:600;font-size:var(--font-size-sm)">${TK_UTILS.sanitizeHTML(user.name)}</div>
                <div style="font-size:var(--font-size-xs);color:var(--color-text-muted)">${TK_UTILS.sanitizeHTML(user.email)}</div>
              </div>
            </div>
            <div class="user-menu-divider"></div>
            <div class="user-menu-item" data-action="orders">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
              Pesanan Saya
            </div>
            <div class="user-menu-divider"></div>
            <div class="user-menu-item danger" data-action="logout">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
              Keluar
            </div>
          </div>
        </div>
      `;

      document
        .getElementById("user-avatar-btn")
        .addEventListener("click", (e) => {
          e.stopPropagation();
          document.getElementById("user-dropdown").classList.toggle("open");
        });

      document
        .querySelector('[data-action="logout"]')
        .addEventListener("click", () => {
          TK_AUTH.logout();
        });

      document
        .querySelector('[data-action="orders"]')
        .addEventListener("click", () => {
          TK_ROUTER.navigate("/orders");
          document.getElementById("user-dropdown").classList.remove("open");
        });

      document.addEventListener(
        "click",
        () => {
          const dd = document.getElementById("user-dropdown");
          if (dd) dd.classList.remove("open");
        },
        { once: false, capture: false },
      );
    } else {
      authArea.innerHTML = `
        <button class="btn btn-outline btn-md" id="btn-header-login">Masuk</button>
        <button class="btn btn-primary btn-md hide-mobile" id="btn-header-register">Daftar</button>
      `;
      document
        .getElementById("btn-header-login")
        .addEventListener("click", () => TK_ROUTER.navigate("/login"));
      document
        .getElementById("btn-header-register")
        .addEventListener("click", () => TK_ROUTER.navigate("/register"));
    }
  }

  /* ===== SCROLL TO TOP BUTTON ===== */
  function initScrollTop() {
    const btn = document.getElementById("scroll-top");
    if (!btn) return;
    window.addEventListener(
      "scroll",
      TK_UTILS.throttle(() => {
        btn.classList.toggle("visible", window.scrollY > 300);
      }, 100),
    );
    btn.addEventListener("click", TK_UTILS.scrollToTop);
  }

  /* ===== MOBILE SEARCH TOGGLE ===== */
  function getMobileSearchBar() {
    return document.getElementById("mobile-search-bar");
  }

  return {
    showToast,
    dismissToast,
    showModal,
    showConfirm,
    closeAllModals,
    showLoader,
    hideLoader,
    updateCartBadge,
    updateHeaderAuth,
    renderPage,
    initScrollTop,
  };
})();
