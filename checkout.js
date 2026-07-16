/* ============================================
   CHECKOUT.JS — Checkout Flow & Mock Payment
   ============================================ */
'use strict';

const TK_CHECKOUT = (() => {

  let _voucherApplied = false;

  function setVoucher(applied) {
    _voucherApplied = !!applied;
  }

  /* ===== HELPER: Render icon (URL gambar atau emoji) ===== */
  function _renderIcon(icon, alt, size = 32) {
    if (typeof icon === 'string' && icon.startsWith('http')) {
      return `<img src="${icon}" alt="${alt}" class="payment-icon-img" style="width:${size}px;height:${size}px;object-fit:contain;border-radius:4px;" />`;
    }
    return `<span class="payment-icon-emoji">${icon}</span>`;
  }

  /* ===== RENDER CHECKOUT PAGE ===== */
  function render() {
    if (TK_CART.isEmpty()) {
      TK_UI.renderPage(`
        <div class="container section">
          <div class="empty-state py-16">
            <div class="empty-state-icon">
              <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4"/>
              </svg>
            </div>
            <div class="empty-state-title">Keranjang Kosong</div>
            <div class="empty-state-desc">Tambahkan produk sebelum checkout</div>
            <button class="btn btn-primary btn-md mt-4" id="checkout-go-shop">Mulai Belanja</button>
          </div>
        </div>
      `);
      document.getElementById('checkout-go-shop').addEventListener('click', () => TK_ROUTER.navigate('/'));
      return;
    }

    const user = TK_AUTH.getCurrentUser();
    const items = TK_CART.getItemsWithProducts();
    const subtotal = TK_CART.getSubtotal();
    const discount = _voucherApplied ? TK_CART.getDiscount() : 0;
    const total = subtotal - discount;

    const summaryItemsHtml = items.map(({ product, quantity }) => `
      <div class="checkout-summary-item">
        <div class="checkout-summary-item-img">
          <img src="${product.image}" alt="${TK_UTILS.sanitizeHTML(product.name)}" loading="lazy"
               onerror="this.src='https://placehold.co/50x50/f3f4f6/9ca3af?text=?'"/>
        </div>
        <div style="flex:1;min-width:0">
          <div class="checkout-summary-item-name">${TK_UTILS.sanitizeHTML(product.name)}</div>
          <div class="checkout-summary-item-qty">${TK_UTILS.formatRupiah(product.price)} × ${quantity}</div>
        </div>
        <div class="checkout-summary-item-price">${TK_UTILS.formatRupiah(product.price * quantity)}</div>
      </div>
    `).join('');

    const html = `
      <div class="container checkout-page">
        <h1 class="checkout-page-title">Checkout</h1>

        <!-- Step Indicator -->
        <div class="step-indicator">
          <div class="step active" id="step-1-indicator">
            <div class="step-circle">1</div>
            <div class="step-label">Data Pembeli</div>
          </div>
          <div class="step-line"></div>
          <div class="step" id="step-2-indicator">
            <div class="step-circle">2</div>
            <div class="step-label">Pembayaran</div>
          </div>
        </div>

        <div class="checkout-layout">
          <!-- LEFT: Form -->
          <div>
            <!-- Step 1: Buyer Form -->
            <div id="checkout-step-1">
              <div class="checkout-form-section">
                <div class="checkout-form-title">
                  <span class="checkout-form-title-number">1</span>
                  Data Pembeli
                </div>

                <form id="checkout-form" novalidate>
                  <div class="checkout-form-grid">
                    <div class="form-group">
                      <label class="form-label" for="co-name">Nama Lengkap <span class="required">*</span></label>
                      <input type="text" id="co-name" class="form-input" placeholder="Nama lengkap penerima"
                             value="${TK_UTILS.sanitizeHTML(user ? user.name : '')}" autocomplete="name"/>
                      <div class="form-error hidden" id="co-name-err"></div>
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="co-email">Email <span class="required">*</span></label>
                      <input type="email" id="co-email" class="form-input" placeholder="email@contoh.com"
                             value="${TK_UTILS.sanitizeHTML(user ? user.email : '')}" autocomplete="email"/>
                      <div class="form-error hidden" id="co-email-err"></div>
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="co-phone">Nomor Telepon <span class="required">*</span></label>
                      <input type="tel" id="co-phone" class="form-input" placeholder="08xxxxxxxxxx" autocomplete="tel"/>
                      <div class="form-error hidden" id="co-phone-err"></div>
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="co-city">Kota</label>
                      <input type="text" id="co-city" class="form-input" placeholder="Jakarta" autocomplete="address-level2"/>
                    </div>
                  </div>

                  <div class="form-group mt-4">
                    <label class="form-label" for="co-address">Alamat Lengkap <span class="required">*</span></label>
                    <textarea id="co-address" class="form-textarea" rows="3"
                              placeholder="Jl. Merdeka No. 1, RT 001/RW 002, Kelurahan Merdeka, Kecamatan Pusat" autocomplete="street-address"></textarea>
                    <div class="form-error hidden" id="co-address-err"></div>
                  </div>

                  <div class="form-group mt-4">
                    <label class="form-label" for="co-notes">Catatan (Opsional)</label>
                    <textarea id="co-notes" class="form-textarea" rows="2"
                              placeholder="Contoh: Tolong dikemas dengan baik, titipkan ke satpam jika tidak ada di rumah"></textarea>
                  </div>
                </form>

                <div class="flex justify-end mt-6">
                  <button class="btn btn-primary btn-lg" id="co-next-btn">
                    Lanjut ke Pembayaran
                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- Step 2: Payment (hidden initially) -->
            <div id="checkout-step-2" class="hidden">
              <div class="checkout-form-section">
                <div class="checkout-form-title">
                  <span class="checkout-form-title-number">2</span>
                  Pilih Metode Pembayaran
                </div>

                <div id="payment-methods" style="display:flex;flex-direction:column;gap:var(--space-3)">
                  ${TK_CONFIG.PAYMENT_METHODS.map(m => `
                    <div class="payment-method-card" data-payment-id="${m.id}" role="radio" tabindex="0">
                      <div class="payment-method-icon">${_renderIcon(m.icon, m.name, 36)}</div>
                      <div style="flex:1">
                        <div class="payment-method-name">${m.name}</div>
                        <div class="payment-method-desc">${m.desc}</div>
                      </div>
                      <div class="payment-radio" style="width:20px;height:20px;border:2px solid var(--color-border);border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center">
                        <div class="payment-radio-dot" style="width:10px;height:10px;border-radius:50%;background:var(--color-primary);display:none"></div>
                      </div>
                    </div>
                  `).join('')}
                </div>

                <div class="flex gap-3 mt-6">
                  <button class="btn btn-ghost btn-lg" id="co-back-btn">
                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M11 17l-5-5m0 0l5-5m-5 5h12"/>
                    </svg>
                    Kembali
                  </button>
                  <button class="btn btn-primary btn-lg flex-1" id="co-pay-btn" disabled>
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                    </svg>
                    Bayar ${TK_UTILS.formatRupiah(total)}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- RIGHT: Summary -->
          <div class="checkout-summary">
            <div class="checkout-summary-title">
              Ringkasan Pesanan (${items.length} produk)
            </div>
            <div id="co-summary-items">${summaryItemsHtml}</div>
            <div class="checkout-totals">
              <div class="checkout-total-row"><span>Subtotal</span><span>${TK_UTILS.formatRupiah(subtotal)}</span></div>
              ${_voucherApplied ? `<div class="checkout-total-row" style="color:var(--color-success)"><span>Diskon ${TK_CONFIG.VOUCHER_CODE}</span><span>- ${TK_UTILS.formatRupiah(discount)}</span></div>` : ''}
              <div class="checkout-total-row"><span>Ongkir</span><span style="color:var(--color-success)">GRATIS</span></div>
              <div class="checkout-total-row total">
                <span>Total Pembayaran</span>
                <span class="total-amount">${TK_UTILS.formatRupiah(total)}</span>
              </div>
            </div>
            <div style="margin-top:var(--space-4);padding:var(--space-3);background:var(--color-bg);border-radius:var(--radius-md)">
              <div style="font-size:var(--font-size-xs);color:var(--color-text-muted);display:flex;align-items:center;gap:var(--space-2)">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                Pembayaran diproses secara aman dan terenkripsi
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    TK_UI.renderPage(html);
    _bindCheckoutEvents(total);
    TK_ANALYTICS.trackPageView('Checkout — TokoKita', window.location.href);
  }

  function _bindCheckoutEvents(total) {
    let _selectedPayment = null;
    let _customerData = {};

    // Payment method selection
    document.querySelectorAll('.payment-method-card').forEach(card => {
      card.addEventListener('click', () => {
        document.querySelectorAll('.payment-method-card').forEach(c => {
          c.classList.remove('selected');
          c.querySelector('.payment-radio-dot').style.display = 'none';
          c.querySelector('.payment-radio').style.borderColor = 'var(--color-border)';
        });
        card.classList.add('selected');
        card.querySelector('.payment-radio-dot').style.display = 'block';
        card.querySelector('.payment-radio').style.borderColor = 'var(--color-primary)';
        _selectedPayment = card.dataset.paymentId;
        document.getElementById('co-pay-btn').disabled = false;
      });
    });

    // Step 1 → Step 2
    document.getElementById('co-next-btn').addEventListener('click', () => {
      const name = document.getElementById('co-name').value.trim();
      const email = document.getElementById('co-email').value.trim();
      const phone = document.getElementById('co-phone').value.trim();
      const address = document.getElementById('co-address').value.trim();
      let valid = true;

      ['co-name-err', 'co-email-err', 'co-phone-err', 'co-address-err'].forEach(id => {
        document.getElementById(id).classList.add('hidden');
        document.getElementById(id).textContent = '';
      });
      ['co-name', 'co-email', 'co-phone', 'co-address'].forEach(id => document.getElementById(id).classList.remove('error'));

      if (!name) { _showCoError('co-name', 'co-name-err', 'Nama lengkap wajib diisi'); valid = false; }
      if (!email) { _showCoError('co-email', 'co-email-err', 'Email wajib diisi'); valid = false; }
      else if (!TK_UTILS.isValidEmail(email)) { _showCoError('co-email', 'co-email-err', 'Format email tidak valid'); valid = false; }
      if (!phone) { _showCoError('co-phone', 'co-phone-err', 'Nomor telepon wajib diisi'); valid = false; }
      else if (phone.replace(/\s/g, '').length < 10) { _showCoError('co-phone', 'co-phone-err', 'Nomor telepon minimal 10 digit'); valid = false; }
      if (!address) { _showCoError('co-address', 'co-address-err', 'Alamat lengkap wajib diisi'); valid = false; }

      if (!valid) return;

      _customerData = {
        name, email, phone, address,
        city: document.getElementById('co-city').value.trim(),
        notes: document.getElementById('co-notes').value.trim(),
      };

      // Transition to step 2
      document.getElementById('checkout-step-1').classList.add('hidden');
      document.getElementById('checkout-step-2').classList.remove('hidden');
      document.getElementById('step-1-indicator').classList.remove('active');
      document.getElementById('step-1-indicator').classList.add('done');
      document.getElementById('step-1-indicator').querySelector('.step-circle').innerHTML = `
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
        </svg>
      `;
      document.querySelector('.step-line').classList.add('done');
      document.getElementById('step-2-indicator').classList.add('active');
      TK_UTILS.scrollToTop();
    });

    // Back to step 1
    document.getElementById('co-back-btn').addEventListener('click', () => {
      document.getElementById('checkout-step-2').classList.add('hidden');
      document.getElementById('checkout-step-1').classList.remove('hidden');
      document.getElementById('step-2-indicator').classList.remove('active');
      document.getElementById('step-1-indicator').classList.remove('done');
      document.getElementById('step-1-indicator').classList.add('active');
      document.getElementById('step-1-indicator').querySelector('.step-circle').textContent = '1';
      document.querySelector('.step-line').classList.remove('done');
    });

    // Pay button
    document.getElementById('co-pay-btn').addEventListener('click', () => {
      if (!_selectedPayment) return;
      _showPaymentSimulation(_selectedPayment, total, _customerData);
    });
  }

  function _showCoError(inputId, errId, msg) {
    document.getElementById(inputId).classList.add('error');
    const err = document.getElementById(errId);
    err.textContent = msg;
    err.classList.remove('hidden');
  }

  /* ===== MOCK PAYMENT SIMULATION ===== */
  function _showPaymentSimulation(methodId, total, customerData) {
    const method = TK_CONFIG.PAYMENT_METHODS.find(m => m.id === methodId) || TK_CONFIG.PAYMENT_METHODS[0];
    const orderId = TK_UTILS.generateId();

    const isVA = methodId.includes('_va');
    const isEwallet = methodId === 'gopay' || methodId === 'shopeepay';
    const isCC = methodId === 'credit_card';

    let paymentDetail = '';
    if (isVA) {
      const vaNumber = '80' + Math.floor(Math.random() * 9000000000 + 1000000000);
      paymentDetail = `
        <div style="background:var(--color-bg);border-radius:var(--radius-lg);padding:var(--space-5);text-align:center;margin:var(--space-4) 0">
          <div style="font-size:var(--font-size-xs);color:var(--color-text-muted);margin-bottom:var(--space-2)">Nomor Virtual Account</div>
          <div style="font-size:var(--font-size-xl);font-weight:700;font-family:monospace;letter-spacing:0.1em;color:var(--color-text)">${vaNumber}</div>
          <div style="font-size:var(--font-size-xs);color:var(--color-text-muted);margin-top:var(--space-2)">Berlaku selama 24 jam</div>
        </div>
        <div style="font-size:var(--font-size-sm);color:var(--color-text-muted)">
          Transfer tepat <strong>${TK_UTILS.formatRupiah(total)}</strong> ke nomor VA di atas
        </div>
      `;
    } else if (isEwallet) {
      // Generate QR code data (mock payment data)
      const qrData = `tokokita://payment?orderId=${orderId}&amount=${total}`;
      const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}`;

      paymentDetail = `
        <div style="text-align:center;margin:var(--space-4) 0">
                  <div style="margin-bottom:var(--space-3)">${_renderIcon(method.icon, method.name, 48)}</div>
          <div style="font-size:var(--font-size-sm);color:var(--color-text-muted)">
            Buka aplikasi <strong>${method.name}</strong> dan scan QR code di bawah ini
          </div>
          <div style="margin-top:var(--space-4);padding:var(--space-4);background:white;border-radius:var(--radius-md);display:inline-block;">
            <img src="${qrImageUrl}" alt="QR Code Pembayaran" style="width:200px;height:200px;border:1px solid var(--color-border);border-radius:var(--radius-md);"/>
          </div>
          <div style="margin-top:var(--space-4);padding:var(--space-4);background:var(--color-bg);border-radius:var(--radius-md);font-size:var(--font-size-xl);font-weight:700;color:var(--color-primary)">
            ${TK_UTILS.formatRupiah(total)}
          </div>
        </div>
      `;
    } else {
      paymentDetail = `
        <div style="margin:var(--space-4) 0">
          <div class="form-group mb-4">
            <label class="form-label">Nomor Kartu</label>
            <input type="text" class="form-input" placeholder="1234 5678 9012 3456" maxlength="19"/>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-3)">
            <div class="form-group">
              <label class="form-label">Masa Berlaku</label>
              <input type="text" class="form-input" placeholder="MM/YY" maxlength="5"/>
            </div>
            <div class="form-group">
              <label class="form-label">CVV</label>
              <input type="text" class="form-input" placeholder="123" maxlength="3"/>
            </div>
          </div>
          <div class="form-group mt-3">
            <label class="form-label">Nama di Kartu</label>
            <input type="text" class="form-input" placeholder="NAMA ANDA"/>
          </div>
        </div>
      `;
    }

    const modal = TK_UI.showModal({
      title: `<span style="font-size:12px;color:var(--color-text-muted);font-weight:normal;display:block">Midtrans Sandbox (Simulasi Tanpa Backend)</span>${_renderIcon(method.icon, method.name, 24)} <span style="vertical-align:middle">${method.name}</span>`,
      size: 'md',
      body: `
        <div style="text-align:center;margin-bottom:var(--space-4)">
          <div style="font-size:var(--font-size-sm);color:var(--color-text-muted)">Total Pembayaran</div>
          <div style="font-size:var(--font-size-2xl);font-weight:800;color:var(--color-primary)">${TK_UTILS.formatRupiah(total)}</div>
          <div style="font-size:var(--font-size-xs);color:var(--color-text-muted)">Order ID: #${orderId.slice(0, 8).toUpperCase()}</div>
        </div>
        ${paymentDetail}
        <div id="payment-status-area"></div>
      `,
      footer: `
        <button class="btn btn-ghost btn-md" id="payment-cancel-btn">Batal</button>
        <button class="btn btn-success btn-md" id="payment-confirm-btn">
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          Konfirmasi Pembayaran
        </button>
      `,
    });

    modal.container.querySelector('#payment-cancel-btn').addEventListener('click', () => {
      modal.close();
    });

    modal.container.querySelector('#payment-confirm-btn').addEventListener('click', () => {
      const btn = modal.container.querySelector('#payment-confirm-btn');
      btn.classList.add('loading');
      btn.disabled = true;

      const statusArea = modal.container.querySelector('#payment-status-area');
      statusArea.innerHTML = `
        <div style="display:flex;align-items:center;gap:var(--space-3);padding:var(--space-3);background:var(--color-info-light);border-radius:var(--radius-md);margin-top:var(--space-3)">
          <div class="loader-spinner" style="width:20px;height:20px;border-width:2px"></div>
          <span style="font-size:var(--font-size-sm);color:var(--color-info)">Memproses pembayaran...</span>
        </div>
      `;

      const analyticsItems = TK_CART.getItemsWithProducts().map(({ product, quantity }) => ({
        item_id: product.id, item_name: product.name, price: product.price, quantity
      }));
      setTimeout(() => {
        modal.close();
        _saveOrder(orderId, customerData, 'success');
        TK_CART.clear();
        TK_ANALYTICS.trackPurchase(
          orderId,
          analyticsItems,
          total
        );
        TK_ROUTER.navigate(`/order-success?orderId=${orderId}&status=success`);
      }, 2000);
    });
  }

  function _saveOrder(orderId, customerData, status) {
    const user = TK_AUTH.getCurrentUser();
    const items = TK_CART.getItems();
    const orders = TK_STORAGE.getOrDefault(TK_CONFIG.STORAGE_KEYS.ORDERS, []);

    orders.unshift({
      orderId,
      customerId: user ? user.userId : 'guest',
      items,
      total: TK_CART.getTotal(_voucherApplied),
      customer: customerData,
      status,
      voucherUsed: _voucherApplied,
      createdAt: new Date().toISOString(),
    });

    TK_STORAGE.set(TK_CONFIG.STORAGE_KEYS.ORDERS, orders);
  }

  /* ===== ORDER SUCCESS / PENDING PAGE ===== */
  function renderSuccess(orderId, status) {
    const user = TK_AUTH.getCurrentUser();
    const isPending = status === 'pending';
    const displayId = orderId ? orderId.slice(0, 12).toUpperCase() : TK_UTILS.generateId().slice(0, 12).toUpperCase();

    const html = `
      <div class="container order-success-page">
        <div class="order-success-card">
          ${isPending
        ? `<div class="order-pending-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"/><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6l4 2"/>
                </svg>
              </div>
              <h1 class="order-success-title">Pembayaran Menunggu</h1>
              <p class="order-success-subtitle">Kami sedang menunggu konfirmasi pembayaran Anda. Selesaikan pembayaran sesuai instruksi.</p>`
        : `<div class="order-success-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <h1 class="order-success-title">Pembayaran Berhasil! 🎉</h1>
              <p class="order-success-subtitle">Terima kasih atas pembelian Anda! Pesanan sedang diproses dan akan segera dikirim.</p>`
      }

          <div class="order-id-box">
            <div class="order-id-label">ID Pesanan</div>
            <div class="order-id-value">#${displayId}</div>
          </div>

          ${user ? `<p style="font-size:var(--font-size-sm);color:var(--color-text-muted)">Konfirmasi telah dikirim ke <strong>${TK_UTILS.sanitizeHTML(user.email)}</strong></p>` : ''}

          <div class="order-success-actions">
            <button class="btn btn-primary btn-lg btn-full" id="success-home">
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
              </svg>
              Kembali Belanja
            </button>
            <button class="btn btn-outline btn-lg btn-full" id="success-orders">
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2"/>
              </svg>
              Lihat Pesanan
            </button>
          </div>

          <div style="margin-top:var(--space-6);padding:var(--space-4);background:var(--color-primary-light);border-radius:var(--radius-lg)">
            <div style="font-size:var(--font-size-xs);color:var(--color-primary);font-weight:600;margin-bottom:var(--space-1)">💡 Tips Belanja</div>
            <div style="font-size:var(--font-size-xs);color:var(--color-primary)">Gunakan kode <strong>HEMAT10</strong> di pembelian berikutnya untuk diskon 10%!</div>
          </div>
        </div>
      </div>
    `;

    TK_UI.renderPage(html);
    document.getElementById('success-home').addEventListener('click', () => TK_ROUTER.navigate('/'));
    document.getElementById('success-orders').addEventListener('click', () => TK_ROUTER.navigate('/orders'));
    TK_ANALYTICS.trackPageView('Pesanan Berhasil — TokoKita', window.location.href);
  }

  return { render, renderSuccess, setVoucher };
})();
