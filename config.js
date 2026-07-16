/* ============================================
   CONFIG.JS — Global Configuration
   ============================================ */
'use strict';

const TK_CONFIG = {
  APP_NAME: 'TokoKita',
  APP_TAGLINE: 'Belanja Mudah, Hemat Berkualitas',
  MIDTRANS_CLIENT_KEY: 'SB-Mid-client-XXXXXXXX',
  GA_ID: 'G-XXXXXXXXXX',
  SNAP_URL: 'https://app.sandbox.midtrans.com/snap/snap.js',
  CURRENCY: 'IDR',

  VOUCHER_CODE: 'HEMAT10',
  VOUCHER_DISCOUNT: 0.10,   // 10%
  VOUCHER_LABEL: 'Diskon 10%',

  TOAST_DURATION: 2000,   // ms
  SEARCH_DEBOUNCE: 300,    // ms
  LOADER_MIN_SHOW: 500,    // ms

  STORAGE_KEYS: {
    CART: 'tokokita_cart',
    AUTH: 'tokokita_auth',
    USERS: 'tokokita_users',
    ORDERS: 'tokokita_orders',
    FILTERS: 'tokokita_filters',
  },

  CATEGORIES: [
    { value: 'all', label: 'Semua' },
    { value: 'elektronik', label: 'Elektronik' },
    { value: 'fashion', label: 'Fashion' },
    { value: 'makanan', label: 'Makanan' },
    { value: 'rumah_tangga', label: 'Rumah Tangga' },
  ],

  SORT_OPTIONS: [
    { value: 'default', label: 'Relevansi' },
    { value: 'price_asc', label: 'Harga Terendah' },
    { value: 'price_desc', label: 'Harga Tertinggi' },
    { value: 'rating_desc', label: 'Rating Tertinggi' },
    { value: 'newest', label: 'Terbaru' },
  ],

  PRICE_RANGES: [
    { value: 'all', label: 'Semua Harga', min: 0, max: Infinity },
    { value: 'under100', 'label': 'Di bawah 100rb', min: 0, max: 100000 },
    { value: '100-500', label: '100rb – 500rb', min: 100000, max: 500000 },
    { value: 'above500', label: 'Di atas 500rb', min: 500000, max: Infinity },
  ],

  PAYMENT_METHODS: [
    {
      id: 'bca_va',
      name: 'BCA Virtual Account',
      icon: 'https://kimi-web-img.moonshot.cn/img/cdn.iconscout.com/c96d6a480518e31b6ab3400a879401edcc4d7c79.png',
      desc: 'Transfer via ATM, m-Banking, Internet Banking'
    },
    {
      id: 'bni_va',
      name: 'BNI Virtual Account',
      icon: 'https://kimi-web-img.moonshot.cn/img/companieslogo.com/41fbdf8af702b8b2a1bd895ab3b2485160884347.png',
      desc: 'Transfer via ATM BNI atau m-BNI'
    },
    {
      id: 'mandiri_va',
      name: 'Mandiri Virtual Account',
      icon: 'https://kimi-web-img.moonshot.cn/img/companieslogo.com/dde070563e3c688d98d9f5b075fa5a6ab6f950c7.png',
      desc: 'Transfer via ATM Mandiri atau Livin'
    },

    {
      id: 'gopay',
      name: 'GoPay',
      icon: 'https://kimi-web-img.moonshot.cn/img/upload.wikimedia.org/8b9b2465c2828b01921e00d81920fe8e6fa9d07e.png',
      desc: 'Bayar dengan saldo GoPay di Gojek'
    },
    {
      id: 'shopeepay',
      name: 'ShopeePay',
      icon: 'https://kimi-web-img.moonshot.cn/img/static.vecteezy.com/631ce9e44a3d810d50b5eb0dc56a26342112a480.png',
      desc: 'Bayar dengan saldo ShopeePay'
    },
    {
      id: 'credit_card',
      name: 'Kartu Kredit / Debit',
      icon: '💳',
      desc: 'Visa, Mastercard, JCB'
    },
  ],
};
