/* ============================================
   ANALYTICS.JS — Google Analytics 4 Wrapper
   ============================================ */
'use strict';

const TK_ANALYTICS = (() => {

  function isReady() {
    return typeof gtag === 'function';
  }

  function trackEvent(eventName, params = {}) {
    if (isReady()) {
      gtag('event', eventName, params);
    }
    // Debug log in dev
    console.debug('[GA]', eventName, params);
  }

  function trackPageView(title, location) {
    if (isReady()) {
      gtag('event', 'page_view', {
        page_title:    title    || document.title,
        page_location: location || window.location.href,
      });
    }
    console.debug('[GA] page_view', { title, location });
  }

  /* --- E-Commerce Events --- */

  function trackViewItem(product) {
    trackEvent('view_item', {
      currency: TK_CONFIG.CURRENCY,
      value: product.price,
      items: [{
        item_id:       product.id,
        item_name:     product.name,
        item_category: product.category,
        price:         product.price,
        quantity:      1,
      }],
    });
  }

  function trackAddToCart(product, quantity) {
    trackEvent('add_to_cart', {
      currency: TK_CONFIG.CURRENCY,
      value: product.price * quantity,
      items: [{
        item_id:       product.id,
        item_name:     product.name,
        item_category: product.category,
        price:         product.price,
        quantity:      quantity,
      }],
    });
  }

  function trackRemoveFromCart(product, quantity) {
    trackEvent('remove_from_cart', {
      currency: TK_CONFIG.CURRENCY,
      value: product.price * quantity,
      items: [{
        item_id:   product.id,
        item_name: product.name,
        price:     product.price,
        quantity:  quantity,
      }],
    });
  }

  function trackBeginCheckout(items, value) {
    trackEvent('begin_checkout', {
      currency: TK_CONFIG.CURRENCY,
      value:    value,
      items:    items,
    });
  }

  function trackPurchase(transactionId, items, value) {
    trackEvent('purchase', {
      transaction_id: transactionId,
      currency:       TK_CONFIG.CURRENCY,
      value:          value,
      items:          items,
    });
  }

  function trackSearch(searchTerm) {
    trackEvent('search', { search_term: searchTerm });
  }

  function trackLogin(method = 'email') {
    trackEvent('login', { method });
  }

  function trackSignUp(method = 'email') {
    trackEvent('sign_up', { method });
  }

  return {
    trackEvent, trackPageView,
    trackViewItem, trackAddToCart, trackRemoveFromCart,
    trackBeginCheckout, trackPurchase,
    trackSearch, trackLogin, trackSignUp,
  };
})();
