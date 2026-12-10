/* ==========================================================================
   GIRI BATIK — KONFIGURASI TUNGGAL DATA BISNIS (assets/js/config.js)
   Satu sumber kebenaran untuk identitas, kontak, lokasi, dan pengaturan UI.
   ========================================================================== */

(function () {
  window.GIRIBATIK_CONFIG = {
    brandName: "Giri Batik",
    tagline: "Setiap Motif Menyimpan Cerita",
    foundedYear: 1998,
    cityTagline: "Yogyakarta • Est. 1998",
    announcementText: "Gratis Pengiriman Pulau Jawa min. Rp 1.000.000",

    /* Kontak & Media Sosial Resmi */
    whatsappDisplay: "0851-8166-6986",
    whatsappNumber: "6285181666986",
    whatsappUrl: "https://wa.me/6285181666986",
    email: "hafa.work@gmail.com",
    instagramHandle: "@a_naufallss",
    instagramUrl: "https://instagram.com/a_naufallss",

    /* Lokasi & Operasional */
    openingDays: "Setiap Hari",
    openingHours: "08.00–16.00 WIB",
    locationLabel: "Area Tugu Yogyakarta",
    mapEmbedUrl: "https://www.google.com/maps?q=Tugu+Yogyakarta&output=embed",
    productionWorkshop: "Dlingo, Bantul, Yogyakarta",

    /* Footer & Pengaturan Tampilan */
    footerDescription:
      "Rumah batik modern berakar tradisi keraton Yogyakarta. Menghadirkan busana batik, sarimbit, dan kain tulis berkualitas tinggi sejak 1998.",
    copyrightYear: 2026,
    disclaimer: "Proyek akademik, bisnis fiktif — Universitas Sugeng Hartono",
    showNewsletter: false,

    /* Navigasi Utama */
    navItems: [
      { key: "home", label: "Beranda", href: "index.html" },
      { key: "koleksi", label: "Koleksi", href: "koleksi.html" },
      { key: "tentang", label: "Tentang Kami", href: "tentang.html" },
      { key: "layanan", label: "Layanan & Korporat", href: "layanan.html" },
      { key: "kontak", label: "Kontak & Galeri", href: "kontak.html" }
    ],

    /* Dimensi Intrinsik Aset Gambar (untuk atribut width/height <img>) */
    imageDimensions: {
      "assets/images/cat-hampers.jpg": { width: 896, height: 1200 },
      "assets/images/cat-kain.jpg": { width: 896, height: 1200 },
      "assets/images/cat-pria.jpg": { width: 896, height: 1200 },
      "assets/images/cat-sarimbit.jpg": { width: 896, height: 1200 },
      "assets/images/cat-wanita.jpg": { width: 385, height: 1056 },
      "assets/images/hero-banner-1.jpg": { width: 1376, height: 768 },
      "assets/images/hero-banner-2.jpg": { width: 1376, height: 768 },
      "assets/images/prod-kebaya-encim.jpg": { width: 896, height: 1200 },
      "assets/images/prod-kemeja-pendek.jpg": { width: 896, height: 1200 },
      "assets/images/prod-megamendung.jpg": { width: 896, height: 1200 },
      "assets/images/prod-selendang-sutra.jpg": { width: 896, height: 1200 },
      "assets/images/prod-tunik-wanita.jpg": { width: 896, height: 1200 }
    }
  };
})();
