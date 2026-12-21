/* ==========================================================================
   GIRI BATIK — DATA KATALOG PRODUK
   Digunakan oleh halaman Beranda, Koleksi, Detail Produk, & Pencarian Global
   ========================================================================== */

window.GIRIBATIK_PRODUCTS = [
  /* --- Koleksi Terbaru (New Arrivals) --- */
  {
    id: "gb-wanita-03",
    sku: "GB-WN-010",
    name: "Tunik Sutra Ceplok Kusuma Sage",
    category: "wanita",
    categoryLabel: "Busana Wanita",
    occasion: "Kantor & Jamuan Siang",
    fabric: "Katun Silk Viscose Tenun",
    process: "Batik Cap Halus & Pewarnaan Soft Pastel",
    dimensions: "Tersedia S, M, L, XL",
    origin: "Yogyakarta",
    price: 745000,
    originalPrice: 880000,
    badge: "New Arrival",
    newArrival: true,
    bestSeller: false,
    featured: true,
    image: "assets/images/prod-tunik-sutra-ceplok-kusuma-sage.jpg",
    sizes: ["S", "M", "L", "XL"],
    philosophy: "Ceplok Kusuma melambangkan ketenangan batin, kecantikan budi, dan keseimbangan hidup.",
    description: "Tunik batik kontemporer bernuansa hijau sage dan aksen emas antik dengan bukaan kancing samping asimetris. Ringan, jatuh anggun, dan nyaman dikenakan dari pagi hingga sore.",
    care: "Cuci lembut dengan tangan menggunakan lerak atau sampo bayi, jemur di tempat teduh."
  },
  {
    id: "gb-pria-01",
    sku: "GB-PR-001",
    name: "Kemeja Batik Sogan Parang Barong Lengan Panjang",
    category: "pria",
    categoryLabel: "Busana Pria",
    occasion: "Formal & Kenegaraan",
    fabric: "Katun Primissima Berfuring Sutra",
    process: "Batik Tulis Halus & Jahitan Tailor",
    dimensions: "Tersedia S, M, L, XL, XXL",
    origin: "Yogyakarta & Solo",
    price: 785000,
    originalPrice: 950000,
    badge: "New Arrival",
    newArrival: true,
    bestSeller: false,
    featured: true,
    image: "assets/images/prod-kemeja-batik-sogan-parang-barong.jpg",
    sizes: ["S", "M", "L", "XL", "XXL"],
    philosophy: "Parang Barong melambangkan keteguhan jiwa, kebijaksanaan, dan wibawa seorang pemimpin dalam menghadapi tantangan.",
    description: "Kemeja batik pria potongan modern tailored fit dengan sambungan motif presisi di bagian saku dan placket kancing depan. Menggunakan kain katun primissima berfuring halus sehingga sejuk dan rapi sepanjang hari.",
    care: "Cuci terpisah secara manual dengan lerak atau sampo lembut. Hindari pemutih dan jemur di tempat teduh."
  },
  {
    id: "gb-kain-03",
    sku: "GB-KN-011",
    name: "Selendang Sutra Tulis Truntum Bintang",
    category: "kain",
    categoryLabel: "Kain & Sutra",
    occasion: "Resepsi, Wisuda & Pelengkap Kebaya",
    fabric: "Sutra Organza Ringan",
    process: "Canting Tulis Halus & Prada Emas",
    dimensions: "210 cm x 60 cm",
    origin: "Yogyakarta",
    price: 1480000,
    originalPrice: 1750000,
    badge: "New Arrival",
    newArrival: true,
    bestSeller: false,
    featured: true,
    image: "assets/images/prod-selendang-sutra-tulis-truntum-bintang.jpg",
    sizes: ["Selendang (2.1m x 60cm)"],
    philosophy: "Truntum bermakna kasih sayang yang bersemi abadi serta ketulusan doa orang tua.",
    description: "Selendang sutra transparan berhias motif bintang truntum bernuansa marun sogan dan emas. Memberikan sentuhan mewah saat disampirkan di bahu bersama kebaya maupun gaun polos.",
    care: "Disarankan dry clean atau cuci rendam singkat tanpa diperas."
  },
  {
    id: "gb-hampers-01",
    sku: "GB-HM-006",
    name: "Giri Royal Hampers — Selendang Sutra & Kain Tulis",
    category: "hampers",
    categoryLabel: "Hampers & Gift",
    occasion: "Seserahan & Hadiah Korporat",
    fabric: "Sutra Organza & Mori Primissima",
    process: "Kemasan Box Kayu Jati & Pita Emas",
    dimensions: "Box Eksklusif 35 x 26 x 9 cm",
    origin: "Yogyakarta",
    price: 1250000,
    originalPrice: 1450000,
    badge: "Gift Choice",
    newArrival: true,
    bestSeller: false,
    featured: true,
    image: "assets/images/prod-giri-royal-hampers.jpg",
    sizes: ["Paket Reguler", "Paket Royal + Kartu Emas"],
    philosophy: "Setiap bingkisan menghadirkan doa kebaikan dan penghormatan tertinggi bagi penerima.",
    description: "Hampers mewah berisi selendang batik sutra tulis bermotif Truntum, buku filosofi motif, minyak perawatan lerak mini, dan kartu ucapan personal beraksen emas. Ideal untuk hadiah VIP, lebaran, maupun seserahan.",
    care: "Simpan di suhu ruang kering sebelum diberikan."
  },

  /* --- Karya Paling Diminati (Best Sellers / Populer) --- */
  {
    id: "gb-pria-02",
    sku: "GB-PR-005",
    name: "Kemeja Dobby Megamendung Indigo Furing",
    category: "pria",
    categoryLabel: "Busana Pria",
    occasion: "Bisnis & Acara Resmi",
    fabric: "Katun Dobby Tenun Serat",
    process: "Batik Cap Tembaga & Celup Tarum",
    dimensions: "Tersedia S, M, L, XL, XXL",
    origin: "Cirebon & Pekalongan",
    price: 549000,
    originalPrice: 690000,
    badge: "Best Seller",
    newArrival: false,
    bestSeller: true,
    featured: true,
    image: "assets/images/prod-kemeja-dobby-megamendung-indigo.jpg",
    /* Opsional (khusus produk Karya Paling Diminati / bestSeller): { video, poster, alt } */
    tryOn: {
      video: "assets/video/tryon/gb-pria-02.mp4",
      poster: "assets/video/tryon/gb-pria-02.jpg",
      alt: "Simulasi pemakaian 360 derajat Kemeja Dobby Megamendung Indigo Furing"
    },
    sizes: ["S", "M", "L", "XL", "XXL"],
    philosophy: "Awan Megamendung mengajarkan kesejukan hati dan kesabaran pemimpin di tengah situasi apa pun.",
    description: "Kemeja batik pria motif Megamendung bernuansa biru indigo dalam dan aksen keemasan halus. Dilengkapi furing katun halus yang menyerap keringat dengan potongan modern reguler.",
    care: "Cuci dengan air dingin tanpa diperas keras, jemur di tempat teduh."
  },
  {
    id: "gb-sarimbit-01",
    sku: "GB-SR-003",
    name: "Sarimbit Eksklusif Sidomukti Kencana (Couple Set)",
    category: "sarimbit",
    categoryLabel: "Sarimbit & Keluarga",
    occasion: "Lamaran & Pernikahan",
    fabric: "Katun Primissima & Silk Blend",
    process: "Batik Tulis Kombinasi Halus",
    dimensions: "Set Kemeja Pria + Kebaya/Dress Wanita",
    origin: "Surakarta",
    price: 1380000,
    originalPrice: 1650000,
    badge: "Signature",
    newArrival: false,
    bestSeller: true,
    featured: true,
    image: "assets/images/prod-sarimbit-sidomukti-kencana.jpg",
    tryOn: {
      video: "assets/video/tryon/gb-sarimbit-01.mp4",
      poster: "assets/video/tryon/gb-sarimbit-01.jpg",
      alt: "Simulasi pemakaian Sarimbit Eksklusif Sidomukti Kencana (Couple Set)"
    },
    sizes: ["S / S", "M / M", "L / L", "XL / XL", "Custom Mix"],
    philosophy: "Sidomukti adalah doa keselarasan rumah tangga agar pasangan senantiasa meraih kemuliaan, ketenteraman, dan rezeki berlimpah.",
    description: "Paket busana pasangan harmonis terdiri dari kemeja batik lengan panjang pria berfuring serta kebaya/dress modern wanita dengan motif selaras. Pilihan favorit untuk momen lamaran, seserahan, hingga resepsi keluarga.",
    care: "Disarankan dry clean atau cuci lembut menggunakan sabun khusus batik."
  },
  {
    id: "gb-wanita-02",
    sku: "GB-WN-009",
    name: "Set Kebaya Encim & Rok Lilit Wahyu Tumurun",
    category: "wanita",
    categoryLabel: "Busana Wanita",
    occasion: "Wisuda, Lamaran & Kondangan",
    fabric: "Katun Bordir Halus & Sutra Viscose",
    process: "Bordir Kerancang & Batik Tulis Kombinasi",
    dimensions: "Tersedia S, M, L, XL",
    origin: "Yogyakarta",
    price: 890000,
    originalPrice: 1050000,
    badge: "Favorit Wisuda",
    newArrival: false,
    bestSeller: true,
    featured: true,
    image: "assets/images/prod-kebaya-encim-rok-lilit-wahyu-tumurun.jpg",
    tryOn: {
      video: "assets/video/tryon/gb-wanita-02.mp4",
      poster: "assets/video/tryon/gb-wanita-02.jpg",
      alt: "Simulasi pemakaian 360 derajat Set Kebaya Encim & Rok Lilit Wahyu Tumurun"
    },
    sizes: ["S", "M", "L", "XL"],
    philosophy: "Wahyu Tumurun adalah doa agar pemakainya selalu dianugerahi rahmat, petunjuk, dan kemuliaan lahir batin.",
    description: "Perpaduan kebaya encim modern warna ivory berbiku bordir lembut dengan rok lilit bermotif Wahyu Tumurun yang mudah disesuaikan dengan berbagai bentuk tubuh.",
    care: "Cuci lembut dengan tangan, gantung menggunakan hanger berlapis kain."
  },
  {
    id: "gb-kain-01",
    sku: "GB-KN-004",
    name: "Kain Batik Tulis Sutra Kawung Mataram",
    category: "kain",
    categoryLabel: "Kain & Sutra",
    occasion: "Koleksi & Busana Adat",
    fabric: "Sutra ATBM (Alat Tenun Bukan Mesin)",
    process: "Canting Tulis Murni 3 Bulan",
    dimensions: "250 cm x 115 cm",
    origin: "Dlingo, Yogyakarta",
    price: 3850000,
    originalPrice: null,
    badge: "Edisi Terbatas",
    newArrival: false,
    bestSeller: true,
    featured: true,
    image: "assets/images/prod-kain-batik-tulis-sutra-kawung-mataram.jpg",
    tryOn: {
      video: "assets/video/tryon/gb-kain-01.mp4",
      poster: "assets/video/tryon/gb-kain-01.jpg",
      alt: "Simulasi pemakaian Kain Batik Tulis Sutra Kawung Mataram"
    },
    sizes: ["Kain Utuh (2.5m)"],
    philosophy: "Kawung melambangkan kesucian hati, pengendalian diri, dan pengabdian tulus kepada masyarakat.",
    description: "Lembaran mahakarya kain batik tulis di atas sutra ATBM dengan pewarnaan alami kayu tingi, tegeran, dan soga Jawa. Disertai sertifikat nomor seri resmi serta tanda tangan pembatik senior Giri Batik.",
    care: "Simpan dengan digulung (bukan dilipat tajam) bersama akar wangi di lemari kering."
  },

  /* --- Koleksi Katalog Lengkap Lainnya --- */
  {
    id: "gb-wanita-01",
    sku: "GB-WN-002",
    name: "Blouse Modern Sekar Jagad Terakota",
    category: "wanita",
    categoryLabel: "Busana Wanita",
    occasion: "Kantor & Resepsi",
    fabric: "Katun Dobby Premium",
    process: "Batik Cap Halus & Colet Tangan",
    dimensions: "Tersedia S, M, L, XL",
    origin: "Bantul, Yogyakarta",
    price: 625000,
    originalPrice: 740000,
    badge: "Pilihan Editor",
    newArrival: false,
    bestSeller: false,
    featured: false,
    image: "assets/images/prod-blouse-sekar-jagad-terakota.jpg",
    sizes: ["S", "M", "L", "XL"],
    philosophy: "Sekar Jagad berarti bunga keindahan dunia—lambang keberagaman yang harmonis dan keanggunan budi.",
    description: "Blouse wanita kontemporer dengan siluet draping elegan dan kerah mandarin rendah. Tekstur dobby memberi karakter jatuh yang mewah namun tetap ringan dipakai ke kantor maupun acara resmi.",
    care: "Setrika dengan suhu sedang dari bagian dalam kain atau lapisi kain tipis saat menyetrika."
  },
  {
    id: "gb-pria-03",
    sku: "GB-PR-012",
    name: "Kemeja Lengan Pendek Kawung Arang Soga",
    category: "pria",
    categoryLabel: "Busana Pria",
    occasion: "Smart Casual & Rapat Harian",
    fabric: "Katun Superfine 60s",
    process: "Batik Cap Presisi & Furing Tipis",
    dimensions: "Tersedia S, M, L, XL, XXL",
    origin: "Surakarta",
    price: 465000,
    originalPrice: 550000,
    badge: "Smart Casual",
    newArrival: false,
    bestSeller: false,
    featured: false,
    image: "assets/images/prod-kemeja-lengan-pendek-kawung-arang-soga.jpg",
    sizes: ["S", "M", "L", "XL", "XXL"],
    philosophy: "Motif Kawung geometris mencerminkan ketertiban pikiran, kerendahan hati, dan fokus kerja.",
    description: "Kemeja lengan pendek pria warna hitam arang dengan guratan motif Kawung emas halus. Sangat sejuk dipakai di iklim tropis dan mudah dipadukan dengan celana chino maupun bahan formal.",
    care: "Cuci mesin mode delikat atau cuci tangan dengan air dingin."
  },
  {
    id: "gb-sarimbit-02",
    sku: "GB-SR-008",
    name: "Sarimbit Padma Giri — Set Keluarga Nusantara",
    category: "sarimbit",
    categoryLabel: "Sarimbit & Keluarga",
    occasion: "Seragam Keluarga & Hari Raya",
    fabric: "Katun Superfine Halus",
    process: "Batik Cap Halus Presisi",
    dimensions: "Tersedia Paket Pasangan & Anak",
    origin: "Yogyakarta",
    price: 980000,
    originalPrice: 1180000,
    badge: "Hemat 17%",
    newArrival: false,
    bestSeller: false,
    featured: false,
    image: "assets/images/prod-sarimbit-padma-giri-keluarga.jpg",
    sizes: ["Couple (Pria + Wanita)", "Family (3-4 Pcs)"],
    philosophy: "Padma atau bunga teratai melambangkan kemurnian keluarga yang tetap indah dan kokoh di setiap musim kehidupan.",
    description: "Koleksi sarimbit serasi bernuansa sogan gelap dan keemasan yang nyaman dikenakan seharian saat silaturahmi atau perayaan keluarga besar. Bahan superfine terasa lembut, tidak mudah kusut, dan bernapas.",
    care: "Cuci manual atau mesin mode delikat menggunakan kantong laundry."
  },
  {
    id: "gb-kain-02",
    sku: "GB-KN-007",
    name: "Kain Batik Tulis Truntum Soga Klasik",
    category: "kain",
    categoryLabel: "Kain & Sutra",
    occasion: "Pernikahan & Kolektor",
    fabric: "Mori Primissima Keraton",
    process: "Canting Tulis Halus 100% Pewarna Alam",
    dimensions: "240 cm x 110 cm",
    origin: "Laweyan, Solo",
    price: 2650000,
    originalPrice: null,
    badge: "Pewarna Alam",
    newArrival: false,
    bestSeller: false,
    featured: false,
    image: "assets/images/prod-kain-batik-tulis-truntum-soga-klasik.jpg",
    sizes: ["Kain Utuh (2.4m)"],
    philosophy: "Truntum bermakna cinta yang tumbuh bersemi kembali dan keteladanan orang tua menuntun langkah pengantin.",
    description: "Kain jarik dan bahan busana batik tulis motif Truntum klasik yang dikerjakan dengan canting cecek berkerapatan tinggi. Warna sogan coklat hangat diperoleh dari 20 kali pencelupan bahan alam.",
    care: "Cuci lembut dengan lerak alami; jangan direndam deterjen kimia."
  }
];

(function validateProductFlags() {
  const conflicts = window.GIRIBATIK_PRODUCTS.filter(
    (p) => Boolean(p.newArrival) && Boolean(p.bestSeller)
  );
  if (conflicts.length > 0 && typeof console !== "undefined" && typeof console.warn === "function") {
    console.warn(
      "[Giri Batik] Produk tidak boleh memiliki newArrival dan bestSeller sekaligus:",
      conflicts.map((p) => p.id)
    );
  }
})();

const rupiahFormatter = new Intl.NumberFormat("id-ID");

window.formatRupiah = function (amount) {
  const num = Number(amount);
  const safeAmount = Number.isFinite(num) ? Math.round(num) : 0;
  return "Rp " + rupiahFormatter.format(safeAmount);
};
