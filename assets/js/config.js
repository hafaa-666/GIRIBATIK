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

    /* Aset Video & Sorotan Koleksi */
    media: {
      heroVideo: {
        enabled: true,
        src: "assets/video/fashion-show.mp4",
        poster: "assets/video/fashion-show-poster.jpg"
      },
      showVideo: {
        enabled: true,
        src: "assets/video/fashion-show.mp4",
        poster: "assets/video/fashion-show-poster.jpg",
        title: "Giri Batik Fashion Show"
      },
      tryOn: {
        enabled: true
      }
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
      lastOrder: "giribatik_last_order",
      orders: "giribatik_orders_v1",
      profile: "giribatik_profile_v1"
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

    /* Jenis Komplain Produk untuk Formulir Halaman Kontak */
    complaintTypes: [
      {
        id: "kain-luntur",
        label: "Kain Luntur",
        description: "Warna luntur tidak wajar saat pencucian pertama."
      },
      {
        id: "kualitas-produk",
        label: "Kualitas Produk",
        description: "Jahitan lepas, cacat tenun, atau noda pada bahan."
      },
      {
        id: "ukuran-tidak-sesuai",
        label: "Ukuran Tidak Sesuai",
        description: "Ukuran diterima berbeda dari pesanan atau kurang pas."
      },
      {
        id: "layanan",
        label: "Layanan",
        description: "Kendala respons admin, konsultasi, atau layanan butik."
      },
      {
        id: "metode-pembayaran",
        label: "Metode Pembayaran",
        description: "Kendala konfirmasi transfer bank, QRIS, e-wallet, atau COD."
      },
      {
        id: "pengiriman",
        label: "Pengiriman",
        description: "Paket terlambat, kemasan rusak, atau barang tertukar."
      },
      {
        id: "lainnya",
        label: "Lainnya",
        description: "Kendala lain terkait produk atau pesanan Anda."
      }
    ],

    /* Identitas Logo & Dimensi Intrinsik Aset Gambar */
    logoPath: "assets/images/logo-giribatik.png",
    logoAlt: "Logo Giri Batik",
    imageDimensions: {
      "assets/images/cat-hampers.jpg": { width: 896, height: 1200 },
      "assets/images/cat-kain.jpg": { width: 896, height: 1200 },
      "assets/images/cat-pria.jpg": { width: 896, height: 1200 },
      "assets/images/cat-sarimbit.jpg": { width: 896, height: 1200 },
      "assets/images/cat-wanita.jpg": { width: 385, height: 1056 },
      "assets/images/hero-banner-1.jpg": { width: 1344, height: 756 },
      "assets/images/hero-banner-2.jpg": { width: 1600, height: 1068 },
      "assets/images/tentang-pewarna-alam.jpg": { width: 1024, height: 682 },
      "assets/images/workshop-canting.jpg": { width: 1600, height: 1068 },
      "assets/images/logo-giribatik.png": { width: 1449, height: 679 },
      "assets/images/prod-blouse-sekar-jagad-terakota.jpg": { width: 372, height: 537 },
      "assets/images/prod-giri-royal-hampers.jpg": { width: 1024, height: 1024 },
      "assets/images/prod-kain-batik-tulis-sutra-kawung-mataram.jpg": { width: 700, height: 700 },
      "assets/images/prod-kain-batik-tulis-truntum-soga-klasik.jpg": { width: 447, height: 447 },
      "assets/images/prod-kebaya-encim.jpg": { width: 896, height: 1200 },
      "assets/images/prod-kebaya-encim-rok-lilit-wahyu-tumurun.jpg": { width: 576, height: 1024 },
      "assets/images/prod-kemeja-batik-sogan-parang-barong.jpg": { width: 800, height: 800 },
      "assets/images/prod-kemeja-dobby-megamendung-indigo.jpg": { width: 819, height: 1024 },
      "assets/images/prod-kemeja-lengan-pendek-kawung-arang-soga.jpg": { width: 709, height: 1024 },
      "assets/images/prod-kemeja-pendek.jpg": { width: 896, height: 1200 },
      "assets/images/prod-megamendung.jpg": { width: 896, height: 1200 },
      "assets/images/prod-sarimbit-padma-giri-keluarga.jpg": { width: 700, height: 700 },
      "assets/images/prod-sarimbit-sidomukti-kencana.jpg": { width: 700, height: 700 },
      "assets/images/prod-selendang-sutra.jpg": { width: 896, height: 1200 },
      "assets/images/prod-selendang-sutra-tulis-truntum-bintang.jpg": { width: 387, height: 516 },
      "assets/images/prod-tunik-sutra-ceplok-kusuma-sage.jpg": { width: 709, height: 1024 },
      "assets/images/prod-tunik-wanita.jpg": { width: 896, height: 1200 },
      "assets/video/fashion-show-poster.jpg": { width: 1280, height: 720 },
      "assets/video/tryon/gb-kain-01.jpg": { width: 720, height: 1280 },
      "assets/video/tryon/gb-pria-02.jpg": { width: 720, height: 1280 },
      "assets/video/tryon/gb-sarimbit-01.jpg": { width: 720, height: 1280 },
      "assets/video/tryon/gb-wanita-02.jpg": { width: 720, height: 1280 }
    }
  };
})();
