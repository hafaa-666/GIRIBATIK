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

    /* Aset Video & Simulasi AI (default nonaktif hingga berkas video tersedia) */
    media: {
      heroVideo: {
        enabled: false,
        src: "assets/video/fashion-show.mp4",
        poster: "assets/video/fashion-show-poster.jpg"
      },
      showVideo: {
        enabled: false,
        src: "assets/video/fashion-show.mp4",
        poster: "assets/video/fashion-show-poster.jpg",
        title: "Giri Batik Fashion Show"
      },
      tryOn: {
        enabled: false
      },
      aiDisclosure: "Video dan simulasi dibuat dengan AI; model bukan orang sungguhan."
    },

    /* Navigasi Utama */
    navItems: [
      { key: "home", label: "Beranda", href: "index.html" },
      { key: "koleksi", label: "Koleksi", href: "koleksi.html" },
      { key: "tentang", label: "Tentang Kami", href: "tentang.html" },
      { key: "layanan", label: "Layanan & Korporat", href: "layanan.html" },
      { key: "kontak", label: "Kontak & Galeri", href: "kontak.html" }
    ],

    /* Kunci Penyimpanan Lokal */
    storageKeys: {
      cart: "giribatik_cart_v2",
      wish: "giribatik_wish_v2",
      lastOrder: "giribatik_last_order"
    },

    /* Aturan Ongkos Kirim, Kurir, Pembayaran & Validasi Formulir */
    checkout: {
      freeShippingJavaThreshold: 1000000,
      orderCodePrefix: "GB",
      paymentConfirmationNote:
        "Detail pembayaran dikirim melalui WhatsApp setelah pesanan dikonfirmasi.",
      shippingDisclaimer:
        "Tarif pengiriman merupakan estimasi proyek akademik. Nama kurir hanya digunakan sebagai label pilihan layanan, bukan klaim kerja sama resmi.",
      privacyNotice:
        "Data pesanan hanya disimpan sementara di peramban Anda dan dikirimkan langsung ke WhatsApp resmi Giri Batik oleh pembeli. Tidak ada pengiriman data ke server mana pun.",

      shippingZones: {
        diy: {
          label: "DI Yogyakarta",
          cost: 15000,
          etdDays: "1–2 hari kerja",
          isJava: true,
          codEligible: true
        },
        jawa: {
          label: "Pulau Jawa (selain DI Yogyakarta)",
          cost: 25000,
          etdDays: "2–4 hari kerja",
          isJava: true,
          codEligible: false
        },
        sumatera_bali_ntb: {
          label: "Sumatera, Bali & NTB",
          cost: 45000,
          etdDays: "3–6 hari kerja",
          isJava: false,
          codEligible: false
        },
        kalimantan_sulawesi_ntt: {
          label: "Kalimantan, Sulawesi & NTT",
          cost: 60000,
          etdDays: "4–7 hari kerja",
          isJava: false,
          codEligible: false
        },
        maluku_papua: {
          label: "Maluku & Papua",
          cost: 85000,
          etdDays: "6–10 hari kerja",
          isJava: false,
          codEligible: false
        }
      },

      /* 38 Provinsi Indonesia beserta pemetaan zona pengiriman */
      provinces: [
        { name: "Aceh", zone: "sumatera_bali_ntb" },
        { name: "Sumatera Utara", zone: "sumatera_bali_ntb" },
        { name: "Sumatera Barat", zone: "sumatera_bali_ntb" },
        { name: "Riau", zone: "sumatera_bali_ntb" },
        { name: "Kepulauan Riau", zone: "sumatera_bali_ntb" },
        { name: "Jambi", zone: "sumatera_bali_ntb" },
        { name: "Sumatera Selatan", zone: "sumatera_bali_ntb" },
        { name: "Kepulauan Bangka Belitung", zone: "sumatera_bali_ntb" },
        { name: "Bengkulu", zone: "sumatera_bali_ntb" },
        { name: "Lampung", zone: "sumatera_bali_ntb" },
        { name: "DKI Jakarta", zone: "jawa" },
        { name: "Banten", zone: "jawa" },
        { name: "Jawa Barat", zone: "jawa" },
        { name: "Jawa Tengah", zone: "jawa" },
        { name: "DI Yogyakarta", zone: "diy" },
        { name: "Jawa Timur", zone: "jawa" },
        { name: "Bali", zone: "sumatera_bali_ntb" },
        { name: "Nusa Tenggara Barat", zone: "sumatera_bali_ntb" },
        { name: "Nusa Tenggara Timur", zone: "kalimantan_sulawesi_ntt" },
        { name: "Kalimantan Barat", zone: "kalimantan_sulawesi_ntt" },
        { name: "Kalimantan Tengah", zone: "kalimantan_sulawesi_ntt" },
        { name: "Kalimantan Selatan", zone: "kalimantan_sulawesi_ntt" },
        { name: "Kalimantan Timur", zone: "kalimantan_sulawesi_ntt" },
        { name: "Kalimantan Utara", zone: "kalimantan_sulawesi_ntt" },
        { name: "Sulawesi Utara", zone: "kalimantan_sulawesi_ntt" },
        { name: "Gorontalo", zone: "kalimantan_sulawesi_ntt" },
        { name: "Sulawesi Tengah", zone: "kalimantan_sulawesi_ntt" },
        { name: "Sulawesi Barat", zone: "kalimantan_sulawesi_ntt" },
        { name: "Sulawesi Selatan", zone: "kalimantan_sulawesi_ntt" },
        { name: "Sulawesi Tenggara", zone: "kalimantan_sulawesi_ntt" },
        { name: "Maluku", zone: "maluku_papua" },
        { name: "Maluku Utara", zone: "maluku_papua" },
        { name: "Papua", zone: "maluku_papua" },
        { name: "Papua Barat", zone: "maluku_papua" },
        { name: "Papua Selatan", zone: "maluku_papua" },
        { name: "Papua Tengah", zone: "maluku_papua" },
        { name: "Papua Pegunungan", zone: "maluku_papua" },
        { name: "Papua Barat Daya", zone: "maluku_papua" }
      ],

      couriers: [
        { id: "JNE", label: "JNE (Reguler)", note: "Layanan reguler antarkota/antarprovinsi" },
        { id: "J&T", label: "J&T Express", note: "Pengiriman reguler harian" },
        { id: "SiCepat", label: "SiCepat", note: "Pengiriman reguler terukur" },
        { id: "Pos Indonesia", label: "Pos Indonesia", note: "Jangkauan seluruh kecamatan Indonesia" }
      ],

      paymentMethods: [
        {
          id: "bank_transfer",
          label: "Transfer Bank",
          providers: ["BCA", "BRI", "Mandiri"],
          providerLabel: "Pilih Bank Tujuan",
          instruction:
            "Konfirmasikan pesanan melalui WhatsApp untuk memperoleh informasi transfer bank resmi sesuai nominal total pesanan."
        },
        {
          id: "qris",
          label: "QRIS",
          providers: [],
          instruction:
            "Konfirmasikan pesanan melalui WhatsApp untuk menerima tautan atau kode QRIS yang diverifikasi admin Giri Batik."
        },
        {
          id: "ewallet",
          label: "E-Wallet",
          providers: ["GoPay", "OVO", "DANA"],
          providerLabel: "Pilih Layanan E-Wallet",
          instruction:
            "Konfirmasikan pesanan melalui WhatsApp untuk menerima detail tujuan pembayaran e-wallet yang dipilih."
        },
        {
          id: "cod",
          label: "Bayar di Tempat (COD)",
          providers: [],
          diyOnly: true,
          disabledNote:
            "COD hanya tersedia apabila provinsi pengiriman adalah DI Yogyakarta.",
          instruction:
            "Siapkan pembayaran tunai sesuai total pesanan saat kurir tiba di alamat pengiriman area DI Yogyakarta."
        }
      ],

      limits: {
        qtyMin: 1,
        qtyMax: 20,
        nameMin: 3,
        nameMax: 60,
        waDigitsMin: 9,
        waDigitsMax: 14,
        cityMin: 2,
        cityMax: 60,
        districtMin: 2,
        districtMax: 60,
        postalDigits: 5,
        addressMin: 10,
        addressMax: 200,
        landmarkMax: 100,
        notesMax: 140,
        customTopicMax: 100
      }
    },

    /* Identitas Logo & Dimensi Intrinsik Aset Gambar */
    logoPath: "assets/images/logo-giribatik.png",
    logoAlt: "Logo Giri Batik",
    imageDimensions: {
      "assets/images/cat-hampers.jpg": { width: 896, height: 1200 },
      "assets/images/cat-kain.jpg": { width: 896, height: 1200 },
      "assets/images/cat-pria.jpg": { width: 896, height: 1200 },
      "assets/images/cat-sarimbit.jpg": { width: 896, height: 1200 },
      "assets/images/cat-wanita.jpg": { width: 385, height: 1056 },
      "assets/images/hero-banner-1.jpg": { width: 1376, height: 768 },
      "assets/images/hero-banner-2.jpg": { width: 1376, height: 768 },
      "assets/images/logo-giribatik.png": { width: 1449, height: 679 },
      "assets/images/prod-kebaya-encim.jpg": { width: 896, height: 1200 },
      "assets/images/prod-kemeja-pendek.jpg": { width: 896, height: 1200 },
      "assets/images/prod-megamendung.jpg": { width: 896, height: 1200 },
      "assets/images/prod-selendang-sutra.jpg": { width: 896, height: 1200 },
      "assets/images/prod-tunik-wanita.jpg": { width: 896, height: 1200 }
    }
  };
})();
