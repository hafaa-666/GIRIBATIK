-- ============================================================================
-- GIRI BATIK — DATA AWAL KATALOG & ONGKIR (supabase/seed.sql)
-- Urutan eksekusi: 1. schema.sql -> 2. functions.sql -> 3. rls.sql -> 4. seed.sql
-- Idempoten (ON CONFLICT DO UPDATE).
-- Berisi: 5 kategori, 22 produk (5 pria, 5 wanita, 4 sarimbit, 5 kain, 3 hampers),
-- varian harga terpisah, dan tarif ongkir 38 provinsi Indonesia.
-- ============================================================================

-- 1. KATEGORI (5)
INSERT INTO public.categories (slug, name, description, sort_order)
VALUES
  ('pria', 'Busana Pria', 'Kemeja batik lengan panjang dan pendek berpotongan modern berfuring nyaman.', 1),
  ('wanita', 'Busana Wanita', 'Blouse, tunik, outer, dan set kebaya encim dengan detail batik halus.', 2),
  ('sarimbit', 'Sarimbit & Keluarga', 'Busana pasangan dan keluarga serasi untuk lamaran, resepsi, dan hari raya.', 3),
  ('kain', 'Kain & Sutra', 'Lembaran kain batik dan selendang sutra ATBM pewarna alam.', 4),
  ('hampers', 'Hampers & Gift', 'Bingkisan eksklusif berbahan batik tulis, kombinasi, maupun cap dalam kotak pilihan.', 5)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order;

-- 2. PRODUK (22 PRODUK)
-- Catatan hierarki harga: seluruh produk cap < kombinasi < tulis.
-- Catatan flag: is_new (5 produk) dan is_best_seller (5 produk) tidak tumpang tindih.
WITH cat AS (
  SELECT slug, id FROM public.categories
)
INSERT INTO public.products (
  slug, sku_prefix, category_id, name, technique, fabric, process_desc,
  origin, occasion, dimensions, philosophy, description, care_guide,
  badge, is_new, is_best_seller, is_featured, is_preorder, lead_time_days, is_active
)
VALUES
  -- === PRIA (5) ===
  (
    'gb-pria-01', 'GB-PR-001', (SELECT id FROM cat WHERE slug = 'pria'),
    'Kemeja Batik Sogan Parang Barong Lengan Panjang', 'tulis',
    'Katun Primissima Berfuring Sutra', 'Batik Tulis Halus & Jahitan Tailor',
    'Yogyakarta & Solo', 'Formal & Kenegaraan', 'Tersedia S, M, L, XL, XXL',
    'Parang Barong melambangkan keteguhan jiwa, kebijaksanaan, dan wibawa seorang pemimpin dalam menghadapi tantangan.',
    'Kemeja batik tulis pria potongan tailored fit dengan sambungan motif presisi pada saku dan placket kancing depan. Menggunakan katun primissima berfuring halus sehingga sejuk sepanjang hari.',
    'Cuci manual dengan lerak atau sampo lembut; hindari pemutih dan jemur di tempat teduh.',
    'Best Seller', false, true, true, false, 0, true
  ),
  (
    'gb-pria-02', 'GB-PR-005', (SELECT id FROM cat WHERE slug = 'pria'),
    'Kemeja Dobby Megamendung Indigo Furing', 'cap',
    'Katun Dobby Tenun Serat', 'Batik Cap Tembaga & Celup Tarum',
    'Cirebon (interpretasi modern)', 'Bisnis & Acara Resmi', 'Tersedia S, M, L, XL, XXL',
    'Awan Megamendung mengajarkan kesejukan hati dan kesabaran pemimpin di tengah situasi apa pun.',
    'Kemeja batik pria interpretasi modern motif Megamendung bernuansa biru indigo dalam dan aksen keemasan halus. Dilengkapi furing katun halus yang menyerap keringat dengan potongan modern reguler.',
    'Cuci dengan air dingin tanpa diperas keras, jemur di tempat teduh.',
    'New Arrival', true, false, true, false, 0, true
  ),
  (
    'gb-pria-03', 'GB-PR-012', (SELECT id FROM cat WHERE slug = 'pria'),
    'Kemeja Lengan Pendek Kawung Arang Soga', 'cap',
    'Katun Superfine 60s', 'Batik Cap Presisi & Furing Tipis',
    'Surakarta', 'Smart Casual & Rapat Harian', 'Tersedia S, M, L, XL, XXL',
    'Motif Kawung geometris mencerminkan ketertiban pikiran, kerendahan hati, dan fokus kerja.',
    'Kemeja lengan pendek pria warna hitam arang dengan guratan motif Kawung emas halus. Sejuk dipakai di iklim tropis dan mudah dipadukan dengan celana formal maupun chino.',
    'Cuci mesin mode delikat atau cuci tangan dengan air dingin.',
    'Smart Casual', false, false, false, false, 0, true
  ),
  (
    'gb-pria-04', 'GB-PR-014', (SELECT id FROM cat WHERE slug = 'pria'),
    'Kemeja Batik Kombinasi Truntum Sogan', 'kombinasi',
    'Katun Primissima Berfuring Hero', 'Batik Cap Halus & Colet Canting Tulis',
    'Yogyakarta', 'Undangan Resmi & Pertemuan Bisnis', 'Tersedia S, M, L, XL, XXL',
    'Truntum melambangkan ketulusan kasih dan kebijaksanaan yang terus tumbuh.',
    'Kemeja batik kombinasi bernuansa sogan klasik dengan aksen cecek tulis pada bagian dada dan kerah. Potongan rapi berfuring lembut untuk kenyamanan seharian.',
    'Cuci lembut memakai lerak tanpa direndam lama, setrika suhu sedang dari sisi dalam.',
    'Pilihan Editor', false, false, true, false, 0, true
  ),
  (
    'gb-pria-05', 'GB-PR-018', (SELECT id FROM cat WHERE slug = 'pria'),
    'Kemeja Batik Tulis Semen Rama Lengan Panjang', 'tulis',
    'Mori Primissima Keraton Berfuring Sutra', 'Canting Tulis Murni & Pewarna Soga Alam',
    'Yogyakarta & Solo', 'Kenegaraan & Jamuan Eksklusif', 'Tersedia S, M, L, XL, XXL',
    'Semen Rama memuat ajaran delapan sifat kepemimpinan luhur Astabrata.',
    'Kemeja batik tulis premium bermotif Semen Rama dengan warna sogan hangat alami dari kayu tingi dan tegeran. Dikerjakan dengan sambungan motif simetris berstandar jahitan tailor.',
    'Disarankan dry clean atau cuci lembut memakai sabun lerak alami.',
    'New Arrival', true, false, true, false, 0, true
  ),

  -- === WANITA (5) ===
  (
    'gb-wanita-01', 'GB-WN-002', (SELECT id FROM cat WHERE slug = 'wanita'),
    'Blouse Modern Sekar Jagad Terakota', 'cap',
    'Katun Dobby Premium', 'Batik Cap Halus Bermotif Klasik',
    'Bantul, Yogyakarta', 'Kantor & Resepsi', 'Tersedia S, M, L, XL',
    'Sekar Jagad berarti bunga keindahan dunia—lambang keberagaman yang harmonis dan keanggunan budi.',
    'Blouse wanita kontemporer dengan siluet draping elegan dan kerah mandarin rendah. Tekstur dobby memberi karakter jatuh yang mewah namun tetap ringan dipakai ke kantor.',
    'Setrika dengan suhu sedang dari bagian dalam kain atau lapisi kain tipis.',
    'Pilihan Editor', false, false, false, false, 0, true
  ),
  (
    'gb-wanita-02', 'GB-WN-009', (SELECT id FROM cat WHERE slug = 'wanita'),
    'Set Kebaya Encim & Rok Lilit Wahyu Tumurun', 'kombinasi',
    'Katun Bordir Halus & Sutra Viscose', 'Bordir Kerancang & Batik Kombinasi Tulis',
    'Yogyakarta', 'Wisuda, Lamaran & Kondangan', 'Tersedia S, M, L, XL',
    'Wahyu Tumurun adalah doa agar pemakainya selalu dianugerahi rahmat, petunjuk, dan kemuliaan lahir batin.',
    'Perpaduan kebaya encim modern warna ivory berbiku bordir lembut dengan rok lilit bermotif Wahyu Tumurun yang mudah disesuaikan dengan berbagai bentuk tubuh.',
    'Cuci lembut dengan tangan, gantung menggunakan hanger berlapis kain.',
    'Best Seller', false, true, true, false, 0, true
  ),
  (
    'gb-wanita-03', 'GB-WN-010', (SELECT id FROM cat WHERE slug = 'wanita'),
    'Tunik Sutra Ceplok Kusuma Sage', 'cap',
    'Katun Silk Viscose Tenun', 'Batik Cap Halus & Pewarnaan Soft Pastel',
    'Yogyakarta', 'Kantor & Jamuan Siang', 'Tersedia S, M, L, XL',
    'Ceplok Kusuma melambangkan ketenangan batin, kecantikan budi, dan keseimbangan hidup.',
    'Tunik batik kontemporer bernuansa hijau sage dan aksen emas antik dengan bukaan kancing samping asimetris. Ringan, jatuh anggun, dan nyaman dikenakan dari pagi hingga sore.',
    'Cuci lembut dengan tangan menggunakan lerak atau sampo lembut, jemur di tempat teduh.',
    'New Arrival', true, false, true, false, 0, true
  ),
  (
    'gb-wanita-04', 'GB-WN-015', (SELECT id FROM cat WHERE slug = 'wanita'),
    'Outer Batik Kombinasi Parang Kembang', 'kombinasi',
    'Katun Dobby Tenun & Aksen Lapis Halus', 'Batik Cap Halus & Isen Canting Tulis',
    'Yogyakarta & Solo', 'Kantor Eksekutif & Acara Semi Formal', 'Tersedia S, M, L, XL',
    'Parang Kembang melambangkan keteguhan hati yang tetap lembut dan berbudi halus.',
    'Luaran panjang tanpa kancing dengan potongan kerah selendang yang mudah dipadukan bersama blus polos maupun gaun kerja.',
    'Cuci tangan dengan air dingin, jangan diperas keras.',
    NULL, false, false, false, false, 0, true
  ),
  (
    'gb-wanita-05', 'GB-WN-019', (SELECT id FROM cat WHERE slug = 'wanita'),
    'Dress Kebaya Batik Tulis Sidoasih', 'tulis',
    'Sutra Baron Tenun Halus', 'Canting Tulis Murni & Pewarna Alam',
    'Surakarta', 'Resepsi Malam & Acara Adat', 'Tersedia S, M, L, XL',
    'Sidoasih bermakna harapan kehidupan rumah tangga yang penuh kasih sayang dan keharmonisan.',
    'Gaun kebaya modern berbahan sutra baron dengan motif tulis Sidoasih sogan keemasan. Dilengkapi furing lembut dan ritsleting belakang tersembunyi.',
    'Disarankan dry clean untuk menjaga kilau serat sutra dan warna alam.',
    'Edisi Terbatas', false, false, true, false, 0, true
  ),

  -- === SARIMBIT (4) ===
  (
    'gb-sarimbit-01', 'GB-SR-003', (SELECT id FROM cat WHERE slug = 'sarimbit'),
    'Sarimbit Eksklusif Sidomukti Kencana (Couple & Family)', 'kombinasi',
    'Katun Primissima & Silk Blend', 'Batik Tulis Kombinasi Halus',
    'Surakarta', 'Lamaran & Pernikahan', 'Set Kemeja Pria + Kebaya/Dress Wanita',
    'Sidomukti adalah doa keselarasan rumah tangga agar pasangan senantiasa meraih kemuliaan, ketenteraman, dan rezeki berlimpah.',
    'Paket busana pasangan harmonis hingga set keluarga dengan motif Sidomukti selaras. Pilihan favorit untuk momen lamaran, seserahan, dan resepsi keluarga.',
    'Disarankan dry clean atau cuci lembut menggunakan sabun khusus batik.',
    'Signature', false, true, true, false, 0, true
  ),
  (
    'gb-sarimbit-02', 'GB-SR-008', (SELECT id FROM cat WHERE slug = 'sarimbit'),
    'Sarimbit Padma Giri — Set Keluarga Nusantara', 'cap',
    'Katun Superfine Halus', 'Batik Cap Halus Presisi',
    'Yogyakarta', 'Seragam Keluarga & Hari Raya', 'Tersedia Paket Pasangan & Keluarga',
    'Padma atau bunga teratai melambangkan kemurnian keluarga yang tetap indah dan kokoh di setiap musim kehidupan.',
    'Koleksi sarimbit serasi bernuansa sogan gelap dan keemasan yang nyaman dikenakan seharian saat silaturahmi atau perayaan keluarga besar.',
    'Cuci manual atau mesin mode delikat menggunakan kantong laundry.',
    'Favorit Keluarga', false, false, false, false, 0, true
  ),
  (
    'gb-sarimbit-03', 'GB-SR-016', (SELECT id FROM cat WHERE slug = 'sarimbit'),
    'Sarimbit Tulis Truntum Kencana', 'tulis',
    'Katun Primissima Keraton & Sutra Viscose', 'Canting Tulis Murni Soga Alam',
    'Yogyakarta & Solo', 'Akad Nikah & Resepsi Utama', 'Tersedia Paket Pasangan & Keluarga',
    'Truntum bermakna cinta kasih yang bersemi kembali dan tuntunan restu orang tua.',
    'Set sarimbit batik tulis murni bermotif Truntum sogan klasik dengan jahitan tailored fit untuk kemeja pria serta potongan kebaya modern wanita.',
    'Disarankan dry clean atau cuci lembut dengan sabun lerak alami.',
    'Karya Utama', false, false, true, false, 0, true
  ),
  (
    'gb-sarimbit-04', 'GB-SR-020', (SELECT id FROM cat WHERE slug = 'sarimbit'),
    'Sarimbit Kombinasi Kawung Manggis', 'kombinasi',
    'Katun Dobby Tenun Serat', 'Batik Cap Halus & Colet Canting Tulis',
    'Yogyakarta', 'Wisuda Keluarga & Hari Raya', 'Tersedia Paket Pasangan & Keluarga',
    'Kawung Manggis melambangkan kejujuran hati dan ketulusan persaudaraan keluarga.',
    'Busana sarimbit bernuansa marun manggis dan cokelat sogan hangat yang serasi dikenakan pada acara keluarga dan perayaan hari besar.',
    'Cuci tangan dengan air dingin, jemur di tempat teduh.',
    NULL, false, false, false, false, 0, true
  ),

  -- === KAIN & SUTRA (5) — Kain batik tulis bersifat pre-order 30-90 hari ===
  (
    'gb-kain-01', 'GB-KN-004', (SELECT id FROM cat WHERE slug = 'kain'),
    'Kain Batik Tulis Sutra Kawung Mataram', 'tulis',
    'Sutra ATBM (Alat Tenun Bukan Mesin)', 'Canting Tulis Murni 90 Hari (Pre-Order)',
    'Dlingo, Yogyakarta', 'Koleksi & Busana Adat', '250 cm x 115 cm',
    'Kawung melambangkan kesucian hati, pengendalian diri, dan pengabdian tulus kepada masyarakat.',
    'Lembaran mahakarya kain batik tulis di atas sutra ATBM dengan pewarnaan alami kayu tingi, tegeran, dan soga Jawa. Disertai kartu nomor seri serta keterangan pembatik.',
    'Simpan dengan digulung (bukan dilipat tajam) bersama akar wangi di lemari kering.',
    'Best Seller', false, true, true, true, 90, true
  ),
  (
    'gb-kain-02', 'GB-KN-007', (SELECT id FROM cat WHERE slug = 'kain'),
    'Kain Batik Tulis Truntum Soga Klasik', 'tulis',
    'Mori Primissima Keraton', 'Canting Tulis Halus 100% Pewarna Alam (Pre-Order)',
    'Laweyan, Solo', 'Pernikahan & Kolektor', '240 cm x 110 cm',
    'Truntum bermakna cinta yang tumbuh bersemi kembali dan keteladanan orang tua menuntun langkah pengantin.',
    'Kain jarik dan bahan busana batik tulis motif Truntum klasik yang dikerjakan dengan canting cecek berkerapatan tinggi. Warna sogan diperoleh dari 20 kali pencelupan bahan alam.',
    'Cuci lembut dengan lerak alami; jangan direndam deterjen kimia.',
    'Pewarna Alam', false, false, false, true, 45, true
  ),
  (
    'gb-kain-03', 'GB-KN-011', (SELECT id FROM cat WHERE slug = 'kain'),
    'Selendang Sutra Tulis Truntum Bintang', 'tulis',
    'Sutra Organza Ringan', 'Canting Tulis Halus & Prada Emas (Pre-Order)',
    'Yogyakarta', 'Resepsi, Wisuda & Pelengkap Kebaya', '210 cm x 60 cm',
    'Truntum bermakna kasih sayang yang bersemi abadi serta ketulusan doa orang tua.',
    'Selendang sutra transparan berhias motif bintang truntum bernuansa marun sogan dan emas. Memberikan sentuhan mewah saat disampirkan di bahu bersama kebaya maupun gaun polos.',
    'Disarankan dry clean atau cuci rendam singkat tanpa diperas.',
    'New Arrival', true, false, true, true, 35, true
  ),
  (
    'gb-kain-04', 'GB-KN-017', (SELECT id FROM cat WHERE slug = 'kain'),
    'Kain Batik Cap Primissima Parang Rusak', 'cap',
    'Katun Mori Primissima', 'Batik Cap Tembaga & Soga Klasik',
    'Yogyakarta', 'Bahan Kemeja, Rok Lilit & Seragam', '220 cm x 110 cm',
    'Parang Rusak melambangkan semangat pantang menyerah dalam menjaga kebenaran.',
    'Lembaran kain siap jahit bermotif Parang Rusak berjarak presisi, cocok untuk dijahit menjadi kemeja lengan panjang, rok lilit, maupun busana keluarga.',
    'Cuci tangan dengan air dingin dan jemur di tempat teduh.',
    'Siap Kirim', false, false, false, false, 0, true
  ),
  (
    'gb-kain-05', 'GB-KN-021', (SELECT id FROM cat WHERE slug = 'kain'),
    'Kain Batik Kombinasi Sekar Jagad Dobby', 'kombinasi',
    'Katun Dobby Tenun Serat', 'Batik Cap Halus & Isen Canting Tulis',
    'Bantul, Yogyakarta', 'Bahan Kebaya, Dress & Kemeja Resmi', '230 cm x 115 cm',
    'Sekar Jagad mencerminkan keindahan keberagaman budaya Nusantara yang rukun.',
    'Kain bahan busana bertekstur dobby dengan motif Sekar Jagad yang diperkaya goresan canting tulis pada bagian bunga utama.',
    'Cuci lembut memakai lerak atau sampo lembut tanpa pemutih.',
    NULL, false, false, false, false, 0, true
  ),

  -- === HAMPERS (3) ===
  (
    'gb-hampers-01', 'GB-HM-006', (SELECT id FROM cat WHERE slug = 'hampers'),
    'Giri Royal Hampers — Selendang Sutra & Kain Tulis', 'tulis',
    'Sutra Organza & Mori Primissima', 'Kemasan Box Kayu Jati & Pita Emas',
    'Yogyakarta', 'Seserahan & Hadiah Korporat VIP', 'Box Eksklusif 35 x 26 x 9 cm',
    'Setiap bingkisan menghadirkan doa kebaikan dan penghormatan tertinggi bagi penerima.',
    'Hampers mewah berisi selendang batik sutra tulis bermotif Truntum, buku filosofi motif, sabun lerak cair mini, dan kartu ucapan personal. Ideal untuk hadiah VIP maupun seserahan.',
    'Simpan di suhu ruang kering sebelum diberikan.',
    'Best Seller', false, true, true, false, 0, true
  ),
  (
    'gb-hampers-02', 'GB-HM-013', (SELECT id FROM cat WHERE slug = 'hampers'),
    'Hampers Pusaka Cap Sogan', 'cap',
    'Katun Primissima Halus', 'Kemasan Hardbox Ivory & Pita Sogan',
    'Yogyakarta', 'Bingkisan Hari Raya & Cenderamata', 'Box Eksklusif 30 x 22 x 8 cm',
    'Melambangkan kehangatan silaturahmi dan rasa syukur bersama orang terdekat.',
    'Paket bingkisan berisi kain batik cap sogan, kartu makna filosofi motif, serta kemasan hardbox kokoh yang siap dikirim ke seluruh Indonesia.',
    'Simpan di tempat kering dan terhindar dari sinar matahari langsung.',
    'New Arrival', true, false, true, false, 0, true
  ),
  (
    'gb-hampers-03', 'GB-HM-022', (SELECT id FROM cat WHERE slug = 'hampers'),
    'Hampers Korporat Kombinasi Parang', 'kombinasi',
    'Katun Dobby & Sutra Viscose', 'Kemasan Box Beludru Sogan & Segel Emas',
    'Yogyakarta & Solo', 'Apresiasi Mitra Bisnis & Pembicara Seminar', 'Box Eksklusif 34 x 25 x 9 cm',
    'Parang menjadi perlambang kesinambungan kerja sama yang kokoh dan saling menguatkan.',
    'Paket bingkisan eksklusif berisi bahan kemeja atau selendang batik kombinasi motif Parang, buku panduan perawatan wastra, dan kartu ucapan resmi.',
    'Simpan di ruang sejuk sebelum acara penyerahan.',
    'Pilihan Korporat', false, false, false, false, 0, true
  )
ON CONFLICT (slug) DO UPDATE SET
  sku_prefix = EXCLUDED.sku_prefix,
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  technique = EXCLUDED.technique,
  fabric = EXCLUDED.fabric,
  process_desc = EXCLUDED.process_desc,
  origin = EXCLUDED.origin,
  occasion = EXCLUDED.occasion,
  dimensions = EXCLUDED.dimensions,
  philosophy = EXCLUDED.philosophy,
  description = EXCLUDED.description,
  care_guide = EXCLUDED.care_guide,
  badge = EXCLUDED.badge,
  is_new = EXCLUDED.is_new,
  is_best_seller = EXCLUDED.is_best_seller,
  is_featured = EXCLUDED.is_featured,
  is_preorder = EXCLUDED.is_preorder,
  lead_time_days = EXCLUDED.lead_time_days,
  is_active = EXCLUDED.is_active;

-- 3. GAMBAR PRODUK (memakai 12 berkas di assets/images; entri duplikat sementara dicatat di TODO-USER.md)
WITH p AS (
  SELECT slug, id FROM public.products
)
INSERT INTO public.product_images (product_id, url, alt, credit, sort)
VALUES
  ((SELECT id FROM p WHERE slug = 'gb-pria-01'), 'assets/images/cat-pria.jpg', 'Kemeja Batik Sogan Parang Barong Lengan Panjang', 'Aset foto katalog Giri Batik', 0),
  ((SELECT id FROM p WHERE slug = 'gb-pria-02'), 'assets/images/prod-megamendung.jpg', 'Kemeja Dobby Megamendung Indigo Furing', 'Aset foto katalog Giri Batik', 0),
  ((SELECT id FROM p WHERE slug = 'gb-pria-03'), 'assets/images/prod-kemeja-pendek.jpg', 'Kemeja Lengan Pendek Kawung Arang Soga', 'AI-sementara (akan dicatat di CREDITS.md)', 0),
  ((SELECT id FROM p WHERE slug = 'gb-pria-04'), 'assets/images/cat-pria.jpg', 'Kemeja Batik Kombinasi Truntum Sogan (foto sementara)', 'Foto sementara — perlu foto khusus', 0),
  ((SELECT id FROM p WHERE slug = 'gb-pria-05'), 'assets/images/prod-megamendung.jpg', 'Kemeja Batik Tulis Semen Rama Lengan Panjang (foto sementara)', 'Foto sementara — perlu foto khusus', 0),

  ((SELECT id FROM p WHERE slug = 'gb-wanita-01'), 'assets/images/cat-wanita.jpg', 'Blouse Modern Sekar Jagad Terakota', 'Aset foto katalog Giri Batik', 0),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-02'), 'assets/images/prod-kebaya-encim.jpg', 'Set Kebaya Encim & Rok Lilit Wahyu Tumurun', 'AI-sementara (akan dicatat di CREDITS.md)', 0),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-03'), 'assets/images/prod-tunik-wanita.jpg', 'Tunik Sutra Ceplok Kusuma Sage', 'AI-sementara (akan dicatat di CREDITS.md)', 0),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-04'), 'assets/images/prod-tunik-wanita.jpg', 'Outer Batik Kombinasi Parang Kembang (foto sementara)', 'Foto sementara — perlu foto khusus', 0),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-05'), 'assets/images/prod-kebaya-encim.jpg', 'Dress Kebaya Batik Tulis Sidoasih (foto sementara)', 'Foto sementara — perlu foto khusus', 0),

  ((SELECT id FROM p WHERE slug = 'gb-sarimbit-01'), 'assets/images/cat-sarimbit.jpg', 'Sarimbit Eksklusif Sidomukti Kencana', 'Aset foto katalog Giri Batik', 0),
  ((SELECT id FROM p WHERE slug = 'gb-sarimbit-02'), 'assets/images/hero-banner-1.jpg', 'Sarimbit Padma Giri — Set Keluarga Nusantara', 'Aset foto editorial Giri Batik', 0),
  ((SELECT id FROM p WHERE slug = 'gb-sarimbit-03'), 'assets/images/cat-sarimbit.jpg', 'Sarimbit Tulis Truntum Kencana (foto sementara)', 'Foto sementara — perlu foto khusus', 0),
  ((SELECT id FROM p WHERE slug = 'gb-sarimbit-04'), 'assets/images/hero-banner-1.jpg', 'Sarimbit Kombinasi Kawung Manggis (foto sementara)', 'Foto sementara — perlu foto khusus', 0),

  ((SELECT id FROM p WHERE slug = 'gb-kain-01'), 'assets/images/cat-kain.jpg', 'Kain Batik Tulis Sutra Kawung Mataram', 'Aset foto katalog Giri Batik', 0),
  ((SELECT id FROM p WHERE slug = 'gb-kain-02'), 'assets/images/hero-banner-2.jpg', 'Kain Batik Tulis Truntum Soga Klasik', 'Aset foto editorial Giri Batik', 0),
  ((SELECT id FROM p WHERE slug = 'gb-kain-03'), 'assets/images/prod-selendang-sutra.jpg', 'Selendang Sutra Tulis Truntum Bintang', 'AI-sementara (akan dicatat di CREDITS.md)', 0),
  ((SELECT id FROM p WHERE slug = 'gb-kain-04'), 'assets/images/cat-kain.jpg', 'Kain Batik Cap Primissima Parang Rusak (foto sementara)', 'Foto sementara — perlu foto khusus', 0),
  ((SELECT id FROM p WHERE slug = 'gb-kain-05'), 'assets/images/hero-banner-2.jpg', 'Kain Batik Kombinasi Sekar Jagad Dobby (foto sementara)', 'Foto sementara — perlu foto khusus', 0),

  ((SELECT id FROM p WHERE slug = 'gb-hampers-01'), 'assets/images/cat-hampers.jpg', 'Giri Royal Hampers — Selendang Sutra & Kain Tulis', 'Aset foto katalog Giri Batik', 0),
  ((SELECT id FROM p WHERE slug = 'gb-hampers-02'), 'assets/images/cat-hampers.jpg', 'Hampers Pusaka Cap Sogan (foto sementara)', 'Foto sementara — perlu foto khusus', 0),
  ((SELECT id FROM p WHERE slug = 'gb-hampers-03'), 'assets/images/cat-hampers.jpg', 'Hampers Korporat Kombinasi Parang (foto sementara)', 'Foto sementara — perlu foto khusus', 0)
ON CONFLICT (product_id, sort) DO UPDATE SET
  url = EXCLUDED.url,
  alt = EXCLUDED.alt,
  credit = EXCLUDED.credit;

-- 4. VARIAN PRODUK (harga per varian: XXL > S-XL, Family > Couple, Paket Royal > Reguler)
WITH p AS (
  SELECT slug, id FROM public.products
)
INSERT INTO public.product_variants (product_id, sku, label, price, original_price, stock, is_active, sort_order)
VALUES
  -- gb-pria-01 (tulis)
  ((SELECT id FROM p WHERE slug = 'gb-pria-01'), 'GB-PR-001-S',   'S',   1850000, 2100000, 6,  true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-pria-01'), 'GB-PR-001-M',   'M',   1850000, 2100000, 10, true, 2),
  ((SELECT id FROM p WHERE slug = 'gb-pria-01'), 'GB-PR-001-L',   'L',   1850000, 2100000, 10, true, 3),
  ((SELECT id FROM p WHERE slug = 'gb-pria-01'), 'GB-PR-001-XL',  'XL',  1850000, 2100000, 8,  true, 4),
  ((SELECT id FROM p WHERE slug = 'gb-pria-01'), 'GB-PR-001-XXL', 'XXL', 1950000, 2220000, 5,  true, 5),

  -- gb-pria-02 (cap)
  ((SELECT id FROM p WHERE slug = 'gb-pria-02'), 'GB-PR-005-S',   'S',   549000, 690000, 12, true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-pria-02'), 'GB-PR-005-M',   'M',   549000, 690000, 15, true, 2),
  ((SELECT id FROM p WHERE slug = 'gb-pria-02'), 'GB-PR-005-L',   'L',   549000, 690000, 15, true, 3),
  ((SELECT id FROM p WHERE slug = 'gb-pria-02'), 'GB-PR-005-XL',  'XL',  549000, 690000, 10, true, 4),
  ((SELECT id FROM p WHERE slug = 'gb-pria-02'), 'GB-PR-005-XXL', 'XXL', 585000, 730000, 8,  true, 5),

  -- gb-pria-03 (cap)
  ((SELECT id FROM p WHERE slug = 'gb-pria-03'), 'GB-PR-012-S',   'S',   465000, 550000, 14, true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-pria-03'), 'GB-PR-012-M',   'M',   465000, 550000, 18, true, 2),
  ((SELECT id FROM p WHERE slug = 'gb-pria-03'), 'GB-PR-012-L',   'L',   465000, 550000, 18, true, 3),
  ((SELECT id FROM p WHERE slug = 'gb-pria-03'), 'GB-PR-012-XL',  'XL',  465000, 550000, 12, true, 4),
  ((SELECT id FROM p WHERE slug = 'gb-pria-03'), 'GB-PR-012-XXL', 'XXL', 495000, 590000, 8,  true, 5),

  -- gb-pria-04 (kombinasi)
  ((SELECT id FROM p WHERE slug = 'gb-pria-04'), 'GB-PR-014-S',   'S',   1080000, 1250000, 8,  true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-pria-04'), 'GB-PR-014-M',   'M',   1080000, 1250000, 10, true, 2),
  ((SELECT id FROM p WHERE slug = 'gb-pria-04'), 'GB-PR-014-L',   'L',   1080000, 1250000, 10, true, 3),
  ((SELECT id FROM p WHERE slug = 'gb-pria-04'), 'GB-PR-014-XL',  'XL',  1080000, 1250000, 8,  true, 4),
  ((SELECT id FROM p WHERE slug = 'gb-pria-04'), 'GB-PR-014-XXL', 'XXL', 1150000, 1340000, 6,  true, 5),

  -- gb-pria-05 (tulis)
  ((SELECT id FROM p WHERE slug = 'gb-pria-05'), 'GB-PR-018-S',   'S',   1920000, NULL, 5, true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-pria-05'), 'GB-PR-018-M',   'M',   1920000, NULL, 6, true, 2),
  ((SELECT id FROM p WHERE slug = 'gb-pria-05'), 'GB-PR-018-L',   'L',   1920000, NULL, 6, true, 3),
  ((SELECT id FROM p WHERE slug = 'gb-pria-05'), 'GB-PR-018-XL',  'XL',  1920000, NULL, 5, true, 4),
  ((SELECT id FROM p WHERE slug = 'gb-pria-05'), 'GB-PR-018-XXL', 'XXL', 2020000, NULL, 4, true, 5),

  -- gb-wanita-01 (cap)
  ((SELECT id FROM p WHERE slug = 'gb-wanita-01'), 'GB-WN-002-S',  'S',  590000, 710000, 12, true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-01'), 'GB-WN-002-M',  'M',  590000, 710000, 14, true, 2),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-01'), 'GB-WN-002-L',  'L',  590000, 710000, 14, true, 3),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-01'), 'GB-WN-002-XL', 'XL', 615000, 740000, 10, true, 4),

  -- gb-wanita-02 (kombinasi)
  ((SELECT id FROM p WHERE slug = 'gb-wanita-02'), 'GB-WN-009-S',  'S',  1050000, 1220000, 10, true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-02'), 'GB-WN-009-M',  'M',  1050000, 1220000, 12, true, 2),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-02'), 'GB-WN-009-L',  'L',  1050000, 1220000, 12, true, 3),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-02'), 'GB-WN-009-XL', 'XL', 1095000, 1280000, 8,  true, 4),

  -- gb-wanita-03 (cap)
  ((SELECT id FROM p WHERE slug = 'gb-wanita-03'), 'GB-WN-010-S',  'S',  645000, 780000, 10, true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-03'), 'GB-WN-010-M',  'M',  645000, 780000, 14, true, 2),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-03'), 'GB-WN-010-L',  'L',  645000, 780000, 14, true, 3),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-03'), 'GB-WN-010-XL', 'XL', 675000, 815000, 9,  true, 4),

  -- gb-wanita-04 (kombinasi)
  ((SELECT id FROM p WHERE slug = 'gb-wanita-04'), 'GB-WN-015-S',  'S',  1120000, NULL, 8,  true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-04'), 'GB-WN-015-M',  'M',  1120000, NULL, 10, true, 2),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-04'), 'GB-WN-015-L',  'L',  1120000, NULL, 10, true, 3),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-04'), 'GB-WN-015-XL', 'XL', 1170000, NULL, 7,  true, 4),

  -- gb-wanita-05 (tulis)
  ((SELECT id FROM p WHERE slug = 'gb-wanita-05'), 'GB-WN-019-S',  'S',  1890000, NULL, 4, true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-05'), 'GB-WN-019-M',  'M',  1890000, NULL, 6, true, 2),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-05'), 'GB-WN-019-L',  'L',  1890000, NULL, 6, true, 3),
  ((SELECT id FROM p WHERE slug = 'gb-wanita-05'), 'GB-WN-019-XL', 'XL', 1960000, NULL, 4, true, 4),

  -- gb-sarimbit-01 (kombinasi)
  ((SELECT id FROM p WHERE slug = 'gb-sarimbit-01'), 'GB-SR-003-CP-SM',  'Couple (S / S)',          1380000, 1650000, 8,  true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-sarimbit-01'), 'GB-SR-003-CP-MM',  'Couple (M / M)',          1380000, 1650000, 10, true, 2),
  ((SELECT id FROM p WHERE slug = 'gb-sarimbit-01'), 'GB-SR-003-CP-LL',  'Couple (L / L)',          1380000, 1650000, 10, true, 3),
  ((SELECT id FROM p WHERE slug = 'gb-sarimbit-01'), 'GB-SR-003-CP-MIX', 'Couple (Custom Mix)',     1450000, 1720000, 6,  true, 4),
  ((SELECT id FROM p WHERE slug = 'gb-sarimbit-01'), 'GB-SR-003-FAM',    'Family Set (3-4 Pcs)',    1680000, 1980000, 5,  true, 5),

  -- gb-sarimbit-02 (cap)
  ((SELECT id FROM p WHERE slug = 'gb-sarimbit-02'), 'GB-SR-008-CP',  'Couple (Pria + Wanita)', 790000, 940000,  12, true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-sarimbit-02'), 'GB-SR-008-FAM', 'Family (3-4 Pcs)',       920000, 1100000, 8,  true, 2),

  -- gb-sarimbit-03 (tulis)
  ((SELECT id FROM p WHERE slug = 'gb-sarimbit-03'), 'GB-SR-016-CP',  'Couple (Pria + Wanita)', 2950000, NULL, 4, true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-sarimbit-03'), 'GB-SR-016-FAM', 'Family (3-4 Pcs)',       3850000, NULL, 3, true, 2),

  -- gb-sarimbit-04 (kombinasi)
  ((SELECT id FROM p WHERE slug = 'gb-sarimbit-04'), 'GB-SR-020-CP',  'Couple (Pria + Wanita)', 1290000, 1480000, 9, true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-sarimbit-04'), 'GB-SR-020-FAM', 'Family (3-4 Pcs)',       1590000, 1820000, 6, true, 2),

  -- gb-kain-01..05 (kain & selendang)
  ((SELECT id FROM p WHERE slug = 'gb-kain-01'), 'GB-KN-004-STD', 'Kain Utuh (2.5m)',          3850000, NULL,    3,  true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-kain-02'), 'GB-KN-007-STD', 'Kain Utuh (2.4m)',          2650000, NULL,    4,  true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-kain-03'), 'GB-KN-011-STD', 'Selendang (2.1m x 60cm)',   1750000, 1980000, 6,  true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-kain-04'), 'GB-KN-017-STD', 'Kain Utuh (2.2m)',          580000,  680000,  20, true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-kain-05'), 'GB-KN-021-STD', 'Kain Utuh (2.3m)',          1180000, NULL,    12, true, 1),

  -- gb-hampers-01..03 (Reguler vs Royal berbeda harga)
  ((SELECT id FROM p WHERE slug = 'gb-hampers-01'), 'GB-HM-006-REG', 'Paket Reguler',               1950000, 2200000, 8,  true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-hampers-01'), 'GB-HM-006-ROY', 'Paket Royal + Kartu Emas',    2250000, 2550000, 5,  true, 2),

  ((SELECT id FROM p WHERE slug = 'gb-hampers-02'), 'GB-HM-013-REG', 'Paket Reguler',               750000,  890000,  15, true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-hampers-02'), 'GB-HM-013-ROY', 'Paket Royal + Kartu Emas',    890000,  1050000, 10, true, 2),

  ((SELECT id FROM p WHERE slug = 'gb-hampers-03'), 'GB-HM-022-REG', 'Paket Reguler',               1250000, 1450000, 12, true, 1),
  ((SELECT id FROM p WHERE slug = 'gb-hampers-03'), 'GB-HM-022-ROY', 'Paket Royal + Kartu Emas',    1480000, 1690000, 8,  true, 2)
ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  label = EXCLUDED.label,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  stock = EXCLUDED.stock,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order;

-- 5. TARIF ONGKIR FIKTIF 38 PROVINSI INDONESIA
-- DIY termurah, provinsi Jawa lainnya menengah, luar Jawa lebih mahal.
INSERT INTO public.shipping_rates (province, is_java, cost, etd_days, is_active)
VALUES
  -- Pulau Jawa (6 Provinsi)
  ('D.I. Yogyakarta',          true,  12000, '1-2 hari', true),
  ('Jawa Tengah',              true,  18000, '2-3 hari', true),
  ('Jawa Timur',               true,  20000, '2-3 hari', true),
  ('Jawa Barat',               true,  22000, '2-4 hari', true),
  ('DKI Jakarta',              true,  22000, '2-3 hari', true),
  ('Banten',                   true,  24000, '2-4 hari', true),

  -- Bali & Nusa Tenggara (3 Provinsi)
  ('Bali',                     false, 28000, '3-4 hari', true),
  ('Nusa Tenggara Barat',      false, 38000, '4-5 hari', true),
  ('Nusa Tenggara Timur',      false, 48000, '5-7 hari', true),

  -- Sumatera (10 Provinsi)
  ('Lampung',                  false, 30000, '3-4 hari', true),
  ('Sumatera Selatan',         false, 34000, '3-5 hari', true),
  ('Bengkulu',                 false, 38000, '4-6 hari', true),
  ('Jambi',                    false, 38000, '4-6 hari', true),
  ('Kepulauan Bangka Belitung',false, 40000, '4-6 hari', true),
  ('Sumatera Barat',           false, 40000, '4-6 hari', true),
  ('Riau',                     false, 42000, '4-6 hari', true),
  ('Kepulauan Riau',           false, 45000, '4-6 hari', true),
  ('Sumatera Utara',           false, 44000, '4-6 hari', true),
  ('Aceh',                     false, 52000, '5-7 hari', true),

  -- Kalimantan (5 Provinsi)
  ('Kalimantan Selatan',       false, 42000, '4-6 hari', true),
  ('Kalimantan Tengah',        false, 44000, '4-6 hari', true),
  ('Kalimantan Barat',         false, 44000, '4-6 hari', true),
  ('Kalimantan Timur',         false, 48000, '4-6 hari', true),
  ('Kalimantan Utara',         false, 58000, '5-7 hari', true),

  -- Sulawesi (6 Provinsi)
  ('Sulawesi Selatan',         false, 46000, '4-6 hari', true),
  ('Sulawesi Barat',           false, 52000, '5-7 hari', true),
  ('Sulawesi Tenggara',        false, 54000, '5-7 hari', true),
  ('Sulawesi Tengah',          false, 54000, '5-7 hari', true),
  ('Gorontalo',                false, 58000, '5-7 hari', true),
  ('Sulawesi Utara',           false, 58000, '5-7 hari', true),

  -- Maluku (2 Provinsi)
  ('Maluku',                   false, 68000, '5-8 hari', true),
  ('Maluku Utara',             false, 72000, '6-8 hari', true),

  -- Papua (6 Provinsi)
  ('Papua',                    false, 78000, '6-9 hari', true),
  ('Papua Barat',              false, 78000, '6-9 hari', true),
  ('Papua Barat Daya',         false, 80000, '6-9 hari', true),
  ('Papua Selatan',            false, 82000, '7-10 hari', true),
  ('Papua Tengah',             false, 84000, '7-10 hari', true),
  ('Papua Pegunungan',         false, 85000, '7-10 hari', true)
ON CONFLICT (province) DO UPDATE SET
  is_java = EXCLUDED.is_java,
  cost = EXCLUDED.cost,
  etd_days = EXCLUDED.etd_days,
  is_active = EXCLUDED.is_active;
