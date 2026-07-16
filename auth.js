/* ============================================
   AUTH.JS — Authentication Management
   ============================================ */
'use strict';

const TK_AUTH = (() => {

  const KEY_AUTH  = TK_CONFIG.STORAGE_KEYS.AUTH;
  const KEY_USERS = TK_CONFIG.STORAGE_KEYS.USERS;

  /* ---- HELPERS ---- */
  function _generateToken() {
    return 'tk_' + TK_UTILS.generateId().replace(/-/g, '');
  }

  function _getUsers() {
    return TK_STORAGE.getOrDefault(KEY_USERS, []);
  }

  function _saveUsers(users) {
    return TK_STORAGE.set(KEY_USERS, users);
  }

  /* ---- REGISTER ---- */
  function register(name, email, password) {
    const users = _getUsers();

    // Check email uniqueness
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: 'Email sudah terdaftar. Silakan gunakan email lain.' };
    }

    const newUser = {
      id:           TK_UTILS.generateId(),
      name:         name.trim(),
      email:        email.toLowerCase().trim(),
      password:     password, // plain text - demo only
      registeredAt: new Date().toISOString(),
    };

    users.push(newUser);
    _saveUsers(users);

    // Auto-login
    const authData = {
      userId:  newUser.id,
      email:   newUser.email,
      name:    newUser.name,
      token:   _generateToken(),
      loginAt: new Date().toISOString(),
    };
    TK_STORAGE.set(KEY_AUTH, authData);

    TK_ANALYTICS.trackSignUp('email');

    return { success: true, user: newUser };
  }

  /* ---- LOGIN ---- */
  function login(email, password) {
    const users = _getUsers();
    const user  = users.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!user) {
      return { success: false, error: 'Email atau password salah. Periksa kembali dan coba lagi.' };
    }

    const authData = {
      userId:  user.id,
      email:   user.email,
      name:    user.name,
      token:   _generateToken(),
      loginAt: new Date().toISOString(),
    };
    TK_STORAGE.set(KEY_AUTH, authData);

    TK_ANALYTICS.trackLogin('email');

    return { success: true, user };
  }

  /* ---- LOGOUT ---- */
  function logout() {
    TK_STORAGE.remove(KEY_AUTH);
    TK_UI.updateHeaderAuth();
    TK_UI.showToast('Anda telah keluar. Sampai jumpa!', 'info');
    TK_ROUTER.navigate('/');
  }

  /* ---- GET CURRENT USER ---- */
  function getCurrentUser() {
    return TK_STORAGE.get(KEY_AUTH);
  }

  /* ---- IS LOGGED IN ---- */
  function isLoggedIn() {
    return !!TK_STORAGE.get(KEY_AUTH);
  }

  /* ---- RENDER LOGIN PAGE ---- */
  function renderLogin(redirectAfter = '/') {
    const html = `
      <div class="auth-layout">
        <div class="auth-card">
          <div class="auth-logo">
            <svg width="32" height="32" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="40" height="40" rx="10" fill="url(#logoGrad)"/>
              <path d="M10 14h3l5 13 5-13h3l-7 17-7-17z" fill="white" opacity="0.9"/>
              <defs><linearGradient id="logoGrad" x1="0" y1="0" x2="40" y2="40"><stop stop-color="#2563EB"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs>
            </svg>
            <span>${TK_CONFIG.APP_NAME}</span>
          </div>
          <h1 class="auth-title">Selamat Datang Kembali</h1>
          <p class="auth-subtitle">Masuk untuk melanjutkan belanja</p>

          <form class="auth-form" id="login-form" novalidate>
            <div class="form-group">
              <label class="form-label" for="login-email">Email <span class="required">*</span></label>
              <input type="email" id="login-email" class="form-input" placeholder="nama@email.com" autocomplete="email"/>
              <div class="form-error hidden" id="login-email-err"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="login-password">Password <span class="required">*</span></label>
              <div class="input-password-wrapper">
                <input type="password" id="login-password" class="form-input" placeholder="Masukkan password" autocomplete="current-password"/>
                <span class="password-toggle" id="toggle-login-pw">
                  <svg id="eye-show" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                  <svg id="eye-hide" class="hidden" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/></svg>
                </span>
              </div>
              <div class="form-error hidden" id="login-pw-err"></div>
            </div>

            <div class="form-error hidden" id="login-general-err" style="padding:var(--space-3);background:var(--color-danger-light);border-radius:var(--radius-sm);margin-top:var(--space-2)"></div>

            <button type="submit" class="btn btn-primary btn-lg btn-full" id="login-submit">
              Masuk
            </button>
          </form>

          <p class="auth-footer-text">
            Belum punya akun? <span class="auth-link" id="goto-register">Daftar Sekarang</span>
          </p>

          <div style="margin-top:var(--space-4);padding:var(--space-3);background:var(--color-bg);border-radius:var(--radius-md);font-size:var(--font-size-xs);color:var(--color-text-muted)">
            <strong>Demo:</strong> Daftar akun baru atau gunakan email yang sudah terdaftar.
          </div>
        </div>
      </div>
    `;

    TK_UI.renderPage(html);
    _bindLoginForm(redirectAfter);
  }

  function _bindLoginForm(redirectAfter) {
    const form = document.getElementById('login-form');
    if (!form) return;

    // Password toggle
    document.getElementById('toggle-login-pw').addEventListener('click', () => {
      const input = document.getElementById('login-password');
      const show  = document.getElementById('eye-show');
      const hide  = document.getElementById('eye-hide');
      if (input.type === 'password') {
        input.type = 'text';
        show.classList.add('hidden');
        hide.classList.remove('hidden');
      } else {
        input.type = 'password';
        show.classList.remove('hidden');
        hide.classList.add('hidden');
      }
    });

    document.getElementById('goto-register').addEventListener('click', () => TK_ROUTER.navigate('/register'));

    form.addEventListener('submit', e => {
      e.preventDefault();
      const email    = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      let valid = true;

      // Clear errors
      ['login-email-err', 'login-pw-err', 'login-general-err'].forEach(id => {
        document.getElementById(id).classList.add('hidden');
        document.getElementById(id).textContent = '';
      });
      document.getElementById('login-email').classList.remove('error');
      document.getElementById('login-password').classList.remove('error');

      if (!email) {
        _showFieldError('login-email', 'login-email-err', 'Email wajib diisi');
        valid = false;
      } else if (!TK_UTILS.isValidEmail(email)) {
        _showFieldError('login-email', 'login-email-err', 'Format email tidak valid');
        valid = false;
      }

      if (!password) {
        _showFieldError('login-password', 'login-pw-err', 'Password wajib diisi');
        valid = false;
      }

      if (!valid) return;

      const btn = document.getElementById('login-submit');
      btn.classList.add('loading');
      btn.disabled = true;

      setTimeout(() => {
        const result = login(email, password);
        btn.classList.remove('loading');
        btn.disabled = false;

        if (result.success) {
          TK_UI.updateHeaderAuth();
          TK_UI.showToast(`Selamat datang, ${result.user.name}!`, 'success');
          TK_ROUTER.navigate(redirectAfter || '/');
        } else {
          const errEl = document.getElementById('login-general-err');
          errEl.textContent = result.error;
          errEl.classList.remove('hidden');
        }
      }, 600);
    });
  }

  /* ---- RENDER REGISTER PAGE ---- */
  function renderRegister() {
    const html = `
      <div class="auth-layout">
        <div class="auth-card">
          <div class="auth-logo">
            <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="10" fill="url(#logoGrad2)"/>
              <path d="M10 14h3l5 13 5-13h3l-7 17-7-17z" fill="white" opacity="0.9"/>
              <defs><linearGradient id="logoGrad2" x1="0" y1="0" x2="40" y2="40"><stop stop-color="#2563EB"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs>
            </svg>
            <span>${TK_CONFIG.APP_NAME}</span>
          </div>
          <h1 class="auth-title">Buat Akun Baru</h1>
          <p class="auth-subtitle">Bergabung dan nikmati pengalaman belanja terbaik</p>

          <form class="auth-form" id="register-form" novalidate>
            <div class="form-group">
              <label class="form-label" for="reg-name">Nama Lengkap <span class="required">*</span></label>
              <input type="text" id="reg-name" class="form-input" placeholder="Masukkan nama lengkap" autocomplete="name"/>
              <div class="form-error hidden" id="reg-name-err"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="reg-email">Email <span class="required">*</span></label>
              <input type="email" id="reg-email" class="form-input" placeholder="nama@email.com" autocomplete="email"/>
              <div class="form-error hidden" id="reg-email-err"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="reg-password">Password <span class="required">*</span></label>
              <div class="input-password-wrapper">
                <input type="password" id="reg-password" class="form-input" placeholder="Minimal 6 karakter" autocomplete="new-password"/>
                <span class="password-toggle" id="toggle-reg-pw">
                  <svg id="reg-eye-show" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                  <svg id="reg-eye-hide" class="hidden" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/></svg>
                </span>
              </div>
              <div class="form-error hidden" id="reg-pw-err"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="reg-confirm">Konfirmasi Password <span class="required">*</span></label>
              <input type="password" id="reg-confirm" class="form-input" placeholder="Ulangi password" autocomplete="new-password"/>
              <div class="form-error hidden" id="reg-confirm-err"></div>
            </div>

            <div class="form-error hidden" id="reg-general-err" style="padding:var(--space-3);background:var(--color-danger-light);border-radius:var(--radius-sm);"></div>

            <button type="submit" class="btn btn-primary btn-lg btn-full" id="reg-submit">
              Daftar Sekarang
            </button>
          </form>

          <p class="auth-footer-text">
            Sudah punya akun? <span class="auth-link" id="goto-login">Masuk</span>
          </p>
        </div>
      </div>
    `;

    TK_UI.renderPage(html);
    _bindRegisterForm();
  }

  function _bindRegisterForm() {
    const form = document.getElementById('register-form');
    if (!form) return;

    document.getElementById('toggle-reg-pw').addEventListener('click', () => {
      const input = document.getElementById('reg-password');
      const show  = document.getElementById('reg-eye-show');
      const hide  = document.getElementById('reg-eye-hide');
      if (input.type === 'password') { input.type = 'text'; show.classList.add('hidden'); hide.classList.remove('hidden'); }
      else { input.type = 'password'; show.classList.remove('hidden'); hide.classList.add('hidden'); }
    });

    document.getElementById('goto-login').addEventListener('click', () => TK_ROUTER.navigate('/login'));

    form.addEventListener('submit', e => {
      e.preventDefault();
      const name     = document.getElementById('reg-name').value.trim();
      const email    = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;
      const confirm  = document.getElementById('reg-confirm').value;
      let valid = true;

      // Clear errors
      ['reg-name-err','reg-email-err','reg-pw-err','reg-confirm-err','reg-general-err'].forEach(id => {
        const el = document.getElementById(id);
        if (el) { el.classList.add('hidden'); el.textContent = ''; }
      });
      ['reg-name','reg-email','reg-password','reg-confirm'].forEach(id => {
        document.getElementById(id).classList.remove('error');
      });

      if (!name) { _showFieldError('reg-name','reg-name-err','Nama lengkap wajib diisi'); valid = false; }
      if (!email) { _showFieldError('reg-email','reg-email-err','Email wajib diisi'); valid = false; }
      else if (!TK_UTILS.isValidEmail(email)) { _showFieldError('reg-email','reg-email-err','Format email tidak valid'); valid = false; }
      if (!password) { _showFieldError('reg-password','reg-pw-err','Password wajib diisi'); valid = false; }
      else if (password.length < 6) { _showFieldError('reg-password','reg-pw-err','Password minimal 6 karakter'); valid = false; }
      if (!confirm) { _showFieldError('reg-confirm','reg-confirm-err','Konfirmasi password wajib diisi'); valid = false; }
      else if (confirm !== password) { _showFieldError('reg-confirm','reg-confirm-err','Password tidak cocok'); valid = false; }

      if (!valid) return;

      const btn = document.getElementById('reg-submit');
      btn.classList.add('loading');
      btn.disabled = true;

      setTimeout(() => {
        const result = register(name, email, password);
        btn.classList.remove('loading');
        btn.disabled = false;

        if (result.success) {
          TK_UI.updateHeaderAuth();
          TK_UI.showToast(`Akun berhasil dibuat! Selamat datang, ${result.user.name}!`, 'success');
          TK_ROUTER.navigate('/');
        } else {
          const errEl = document.getElementById('reg-general-err');
          errEl.textContent = result.error;
          errEl.classList.remove('hidden');
        }
      }, 800);
    });
  }

  function _showFieldError(inputId, errId, message) {
    const input = document.getElementById(inputId);
    const err   = document.getElementById(errId);
    if (input) input.classList.add('error');
    if (err)   { err.textContent = message; err.classList.remove('hidden'); }
  }

  return {
    register, login, logout,
    getCurrentUser, isLoggedIn,
    renderLogin, renderRegister,
  };
})();
