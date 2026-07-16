/* ============================================
   STORAGE.JS — localStorage Wrapper
   ============================================ */
'use strict';

const TK_STORAGE = (() => {

  function get(key) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (e) {
      console.warn('TK_STORAGE.get error:', e);
      return null;
    }
  }

  function set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      if (e instanceof DOMException && (e.code === 22 || e.code === 1014 || e.name === 'QuotaExceededError')) {
        if (typeof TK_UI !== 'undefined') {
          TK_UI.showToast('Penyimpanan penuh. Harap hapus beberapa data.', 'error');
        }
      }
      console.error('TK_STORAGE.set error:', e);
      return false;
    }
  }

  function remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      console.error('TK_STORAGE.remove error:', e);
      return false;
    }
  }

  function clear() {
    try {
      const keys = Object.values(TK_CONFIG.STORAGE_KEYS);
      keys.forEach(k => localStorage.removeItem(k));
      return true;
    } catch (e) {
      console.error('TK_STORAGE.clear error:', e);
      return false;
    }
  }

  function getOrDefault(key, defaultValue) {
    const val = get(key);
    return val !== null ? val : defaultValue;
  }

  return { get, set, remove, clear, getOrDefault };
})();
