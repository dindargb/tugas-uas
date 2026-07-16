/* ============================================
   UTILS.JS — Helper Functions
   ============================================ */
'use strict';

const TK_UTILS = (() => {

  /* ---- FORMAT RUPIAH ---- */
  function formatRupiah(number) {
    if (typeof number !== 'number' || isNaN(number)) return 'Rp 0';
    return 'Rp ' + number.toLocaleString('id-ID');
  }

  /* ---- DEBOUNCE ---- */
  function debounce(fn, delay) {
    let timer;
    return function(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  /* ---- THROTTLE ---- */
  function throttle(fn, limit) {
    let inThrottle = false;
    return function(...args) {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => { inThrottle = false; }, limit);
      }
    };
  }

  /* ---- GENERATE UUID v4 ---- */
  function generateId() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /* ---- SANITIZE HTML (prevent XSS) ---- */
  function sanitizeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /* ---- FORMAT DATE ---- */
  function formatDate(isoString) {
    if (!isoString) return '';
    const d = new Date(isoString);
    return d.toLocaleDateString('id-ID', {
      day:   '2-digit',
      month: 'long',
      year:  'numeric',
      hour:  '2-digit',
      minute:'2-digit',
    });
  }

  /* ---- FORMAT SHORT DATE ---- */
  function formatShortDate(isoString) {
    if (!isoString) return '';
    const d = new Date(isoString);
    return d.toLocaleDateString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  }

  /* ---- VALIDATE EMAIL ---- */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /* ---- VALIDATE PHONE ---- */
  function isValidPhone(phone) {
    return /^(\+62|62|0)[\d]{9,12}$/.test(phone.replace(/\s/g, ''));
  }

  /* ---- GET DISCOUNT PERCENT ---- */
  function getDiscountPercent(price, originalPrice) {
    if (!originalPrice || originalPrice <= price) return 0;
    return Math.round((1 - price / originalPrice) * 100);
  }

  /* ---- RENDER STARS HTML ---- */
  function renderStars(rating) {
    const fullStars  = Math.floor(rating);
    const hasHalf    = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);
    let html = '';

    const starSVG = (cls) =>
      `<svg class="star ${cls}" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>`;

    for (let i = 0; i < fullStars;  i++) html += starSVG('');
    if (hasHalf)                         html += starSVG('half');
    for (let i = 0; i < emptyStars; i++) html += starSVG('empty');

    return html;
  }

  /* ---- GET BADGE CLASS ---- */
  function getBadgeClass(badge) {
    if (!badge) return '';
    const b = badge.toLowerCase();
    if (b.includes('bestseller')) return 'bestseller';
    if (b.includes('diskon'))     return 'diskon';
    if (b.includes('baru'))       return 'baru';
    return 'baru';
  }

  /* ---- PARSE HASH PARAMS ---- */
  function parseHashParams(hash) {
    const params = {};
    const query = hash.split('?')[1];
    if (!query) return params;
    query.split('&').forEach(part => {
      const [key, value] = part.split('=');
      if (key) params[decodeURIComponent(key)] = decodeURIComponent(value || '');
    });
    return params;
  }

  /* ---- BUILD HASH PARAMS ---- */
  function buildHashParams(path, params) {
    const filtered = Object.entries(params).filter(([, v]) => v && v !== 'all' && v !== 'default' && v !== '');
    if (!filtered.length) return '#' + path;
    const query = filtered.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
    return '#' + path + '?' + query;
  }

  /* ---- SCROLL TO TOP ---- */
  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---- TRUNCATE TEXT ---- */
  function truncate(str, max = 80) {
    if (!str || str.length <= max) return str;
    return str.slice(0, max).trim() + '…';
  }

  return {
    formatRupiah, debounce, throttle, generateId,
    sanitizeHTML, formatDate, formatShortDate,
    isValidEmail, isValidPhone, getDiscountPercent,
    renderStars, getBadgeClass,
    parseHashParams, buildHashParams,
    scrollToTop, truncate,
  };
})();
