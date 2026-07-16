/* ============================================
   DATA.JS — Dummy Product Data (10 Items)
   ============================================ */
"use strict";

const TK_DATA = (() => {
  const PRODUCTS = [
    {
      id: "prod-001",
      name: "Headphone Bluetooth Pro",
      category: "elektronik",
      price: 450000,
      originalPrice: 599000,
      image: "assets/images/products/headphone.png",
      description:
        "Headphone wireless premium dengan Active Noise Cancellation (ANC) canggih, baterai tahan hingga 30 jam, driver 40mm dengan suara bass yang powerful dan detail yang jernih. Desain lipat ergonomis cocok untuk perjalanan, kerja, maupun gaming marathon. Dilengkapi mikrofon clarity untuk panggilan berkualitas tinggi.",
      stock: 15,
      rating: 4.7,
      badge: "DISKON 25%",
      addedAt: "2024-01-15",
    },
    {
      id: "prod-002",
      name: "Kaos Polos Premium Cotton",
      category: "fashion",
      price: 89000,
      originalPrice: 120000,
      image: "assets/images/products/kaos.png",
      description:
        "Kaos polos bahan katun combed 30s berkualitas tinggi, lembut di kulit, anti-pilling, dan tidak mudah kusut. Jahitan rapi dan kuat dengan penguatan di area leher dan bahu. Tersedia dalam 10 pilihan warna yang trendi. Cocok untuk aktivitas sehari-hari maupun kasual.",
      stock: 50,
      rating: 4.5,
      badge: "BESTSELLER",
      addedAt: "2024-01-10",
    },
    {
      id: "prod-003",
      name: "Smart Watch Series 5",
      category: "elektronik",
      price: 1250000,
      originalPrice: 1500000,
      image: "assets/images/products/smartwatch.png",
      description:
        "Smartwatch canggih dengan layar AMOLED 1.8 inch yang cerah dan tajam. Fitur lengkap: monitor detak jantung 24/7, SpO2, stress level, tracking tidur, 50+ mode olahraga, GPS built-in, dan notifikasi smartphone. Tahan air hingga 5ATM, baterai 7 hari. Desain premium dengan strap silikon yang nyaman.",
      stock: 8,
      rating: 4.8,
      badge: "BARU",
      addedAt: "2024-02-01",
    },
    {
      id: "prod-004",
      name: "Kopi Arabika Gayo 250g",
      category: "makanan",
      price: 65000,
      originalPrice: null,
      image: "assets/images/products/kopi.png",
      description:
        "Kopi single origin pilihan dari dataran tinggi Aceh Gayo, diproses dengan metode semi-wash untuk mempertahankan karakter asli biji kopi. Roasting tingkat medium menghasilkan rasa nutty yang kompleks dengan aftertaste cokelat dan sedikit fruity. Dikemas vakum untuk menjaga kesegaran aroma.",
      stock: 30,
      rating: 4.9,
      badge: "BESTSELLER",
      addedAt: "2024-01-05",
    },
    {
      id: "prod-005",
      name: "Blender Portable 6 Mata Pisau",
      category: "rumah_tangga",
      price: 185000,
      originalPrice: 250000,
      image: "assets/images/products/blender.png",
      description:
        "Blender portable bertenaga tinggi dengan 6 mata pisau stainless steel grade food, motor 300W, 2 kecepatan (normal & turbo). Jar kaca borosilikat tahan panas 600ml dengan tutup anti-bocor. Mudah dibersihkan, body anti-slip. Ideal untuk membuat smoothie, jus, bumbu dapur, dan minuman segar.",
      stock: 20,
      rating: 4.3,
      badge: "DISKON 26%",
      addedAt: "2024-01-20",
    },
    {
      id: "prod-006",
      name: "Sneakers Casual White",
      category: "fashion",
      price: 320000,
      originalPrice: 450000,
      image: "assets/images/products/sneakers.png",
      description:
        "Sneakers kasual premium dengan upper synthetic leather putih yang bersih dan elegan. Sole rubber tebal anti-slip dengan pola grip yang optimal. Insole memory foam memberikan kenyamanan maksimal sepanjang hari. Cocok dipadukan dengan berbagai outfit, dari casual hingga smart casual.",
      stock: 25,
      rating: 4.4,
      badge: null,
      addedAt: "2024-01-18",
    },
    {
      id: "prod-007",
      name: "Powerbank 20000mAh Fast Charge",
      category: "elektronik",
      price: 275000,
      originalPrice: 350000,
      image: "assets/images/products/powerbank.png",
      description:
        "Powerbank kapasitas besar 20000mAh dengan teknologi PD (Power Delivery) 20W dan Quick Charge 3.0. Dilengkapi 2 port USB-A + 1 port USB-C, LED indicator 4 level. Desain slim dan ringan hanya 380g, body metal premium anti-gores. Mampu mengisi daya smartphone hingga 4-5x penuh.",
      stock: 12,
      rating: 4.6,
      badge: "DISKON 21%",
      addedAt: "2024-01-25",
    },
    {
      id: "prod-008",
      name: "Set Pisau Dapur Stainless",
      category: "rumah_tangga",
      price: 145000,
      originalPrice: null,
      image: "assets/images/products/pisau.png",
      description:
        "Set lengkap 5 pisau dapur profesional dengan bilah stainless steel 420 hardness 56HRC, tahan karat dan mudah diasah. Gagang ergonomis anti-slip dengan desain modern hitam elegan. Termasuk holder kayu akasia yang cantik sebagai tempat penyimpanan aman. Ideal untuk koki rumahan maupun profesional.",
      stock: 18,
      rating: 4.2,
      badge: "BARU",
      addedAt: "2024-02-05",
    },
    {
      id: "prod-009",
      name: "Snack Box Mix (10 pcs)",
      category: "makanan",
      price: 55000,
      originalPrice: 75000,
      image: "assets/images/products/snack.png",
      description:
        "Paket snack pilihan isi 10 pcs berbagai varian: keripik kentang, kacang almond, makaroni pedas, basreng original, dan keripik singkong. Semua produk dalam kemasan higienis, tanpa bahan pengawet berbahaya. Cocok untuk oleh-oleh, hadiah, atau stok camilan kantor dan rumah.",
      stock: 40,
      rating: 4.5,
      badge: "DISKON 27%",
      addedAt: "2024-01-12",
    },
    {
      id: "prod-010",
      name: "Tote Bag Kanvas Custom",
      category: "fashion",
      price: 75000,
      originalPrice: null,
      image: "assets/images/products/totebag.jpg",
      description:
        "Tote bag fashionable berbahan kanvas tebal 12oz yang kuat dan tahan lama. Dilengkapi resleting atas, saku dalam, dan gagang anyaman yang nyaman. Ramah lingkungan sebagai pengganti kantong plastik. Bisa custom dengan nama atau desain sesuai keinginan (hubungi seller). Tersedia warna natural, hitam, dan navy.",
      stock: 35,
      rating: 4.7,
      badge: "BESTSELLER",
      addedAt: "2024-01-08",
    },
  ];

  function getAll() {
    return [...PRODUCTS];
  }

  function getById(id) {
    return PRODUCTS.find((p) => p.id === id) || null;
  }

  function getByCategory(category) {
    if (!category || category === "all") return getAll();
    return PRODUCTS.filter((p) => p.category === category);
  }

  function search(query) {
    const q = query.toLowerCase().trim();
    if (!q) return getAll();
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
  }

  function filter({
    category = "all",
    priceRange = "all",
    sort = "default",
    search: q = "",
  }) {
    let results = q ? search(q) : getAll();

    // Category filter
    if (category && category !== "all") {
      results = results.filter((p) => p.category === category);
    }

    // Price range filter
    const range = TK_CONFIG.PRICE_RANGES.find((r) => r.value === priceRange);
    if (range && priceRange !== "all") {
      results = results.filter(
        (p) => p.price >= range.min && p.price <= range.max,
      );
    }

    // Sort
    switch (sort) {
      case "price_asc":
        results.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        results.sort((a, b) => b.price - a.price);
        break;
      case "rating_desc":
        results.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        results.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
        break;
      default:
        break;
    }

    return results;
  }

  function getCategoryLabel(category) {
    const cat = TK_CONFIG.CATEGORIES.find((c) => c.value === category);
    return cat ? cat.label : category;
  }

  return { getAll, getById, getByCategory, search, filter, getCategoryLabel };
})();
