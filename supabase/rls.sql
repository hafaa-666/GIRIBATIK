-- ============================================================================
-- GIRI BATIK — KEBIJAKAN ROW LEVEL SECURITY (supabase/rls.sql)
-- Urutan eksekusi: 1. schema.sql -> 2. functions.sql -> 3. rls.sql -> 4. seed.sql
-- Seluruh tabel mengaktifkan RLS. Aman dijalankan ulang (DROP POLICY IF EXISTS).
-- ============================================================================

-- Aktifkan RLS di semua tabel publik
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipping_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workshop_bookings ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
-- Pengguna hanya dapat membaca profil miliknya sendiri, sedangkan admin dapat membaca seluruh profil
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.is_admin());

-- Pengguna hanya dapat memperbarui profil miliknya tanpa mengubah kolom role
DROP POLICY IF EXISTS "profiles_update_own_without_role" ON public.profiles;
CREATE POLICY "profiles_update_own_without_role"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (
    public.is_admin()
    OR (
      auth.uid() = id
      AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    )
  );

-- Hanya admin yang dapat menyisipkan atau menghapus baris profil secara langsung
DROP POLICY IF EXISTS "profiles_admin_insert" ON public.profiles;
CREATE POLICY "profiles_admin_insert"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "profiles_admin_delete" ON public.profiles;
CREATE POLICY "profiles_admin_delete"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. CATEGORIES (baca publik, tulis khusus admin)
-- ----------------------------------------------------------------------------
-- Semua pengunjung dapat membaca daftar kategori
DROP POLICY IF EXISTS "categories_select_public" ON public.categories;
CREATE POLICY "categories_select_public"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (true);

-- Hanya admin yang dapat menambah, mengubah, atau menghapus kategori
DROP POLICY IF EXISTS "categories_admin_all" ON public.categories;
CREATE POLICY "categories_admin_all"
  ON public.categories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. PRODUCTS (baca publik untuk produk aktif, tulis khusus admin)
-- ----------------------------------------------------------------------------
-- Pengunjung publik hanya dapat melihat produk aktif; admin melihat semua produk
DROP POLICY IF EXISTS "products_select_active_or_admin" ON public.products;
CREATE POLICY "products_select_active_or_admin"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

-- Hanya admin yang dapat mengelola data produk
DROP POLICY IF EXISTS "products_admin_all" ON public.products;
CREATE POLICY "products_admin_all"
  ON public.products FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. PRODUCT_IMAGES (baca publik untuk produk aktif, tulis khusus admin)
-- ----------------------------------------------------------------------------
-- Pengunjung dapat melihat gambar milik produk yang aktif
DROP POLICY IF EXISTS "product_images_select_active_or_admin" ON public.product_images;
CREATE POLICY "product_images_select_active_or_admin"
  ON public.product_images FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.is_active = true
    )
  );

-- Hanya admin yang dapat mengelola gambar produk
DROP POLICY IF EXISTS "product_images_admin_all" ON public.product_images;
CREATE POLICY "product_images_admin_all"
  ON public.product_images FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. PRODUCT_VARIANTS (baca publik untuk varian & produk aktif, tulis admin)
-- ----------------------------------------------------------------------------
-- Pengunjung dapat membaca varian aktif dari produk yang aktif
DROP POLICY IF EXISTS "product_variants_select_active_or_admin" ON public.product_variants;
CREATE POLICY "product_variants_select_active_or_admin"
  ON public.product_variants FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR (
      is_active = true
      AND EXISTS (
        SELECT 1 FROM public.products p
        WHERE p.id = product_id AND p.is_active = true
      )
    )
  );

-- Hanya admin yang dapat menambah, mengubah, atau menghapus varian produk
DROP POLICY IF EXISTS "product_variants_admin_all" ON public.product_variants;
CREATE POLICY "product_variants_admin_all"
  ON public.product_variants FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. SHIPPING_RATES (baca publik untuk tarif aktif, tulis admin)
-- ----------------------------------------------------------------------------
-- Semua pengunjung dapat membaca tarif ongkir aktif untuk estimasi di checkout
DROP POLICY IF EXISTS "shipping_rates_select_active_or_admin" ON public.shipping_rates;
CREATE POLICY "shipping_rates_select_active_or_admin"
  ON public.shipping_rates FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

-- Hanya admin yang dapat mengubah tarif ongkir
DROP POLICY IF EXISTS "shipping_rates_admin_all" ON public.shipping_rates;
CREATE POLICY "shipping_rates_admin_all"
  ON public.shipping_rates FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. ORDERS (pelanggan hanya SELECT miliknya; tanpa INSERT/UPDATE langsung klien)
-- ----------------------------------------------------------------------------
-- Pelanggan hanya membaca pesanan miliknya sendiri; admin membaca semua pesanan
DROP POLICY IF EXISTS "orders_select_own_or_admin" ON public.orders;
CREATE POLICY "orders_select_own_or_admin"
  ON public.orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

-- Hanya admin yang dapat memperbarui pesanan secara langsung (pelanggan wajib lewat RPC)
DROP POLICY IF EXISTS "orders_admin_update" ON public.orders;
CREATE POLICY "orders_admin_update"
  ON public.orders FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. ORDER_ITEMS (pelanggan hanya SELECT item pada pesanannya; dibuat via create_order)
-- ----------------------------------------------------------------------------
-- Pelanggan hanya melihat rincian item pada pesanan miliknya sendiri; admin melihat semua
DROP POLICY IF EXISTS "order_items_select_own_or_admin" ON public.order_items;
CREATE POLICY "order_items_select_own_or_admin"
  ON public.order_items FOR SELECT
  TO authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.user_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- 9. PAYMENT_PROOFS (pelanggan baca & unggah untuk pesanan miliknya; review admin)
-- ----------------------------------------------------------------------------
-- Pelanggan hanya membaca bukti pembayaran miliknya; admin membaca semua
DROP POLICY IF EXISTS "payment_proofs_select_own_or_admin" ON public.payment_proofs;
CREATE POLICY "payment_proofs_select_own_or_admin"
  ON public.payment_proofs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

-- Pelanggan dapat mencatat bukti bayar hanya untuk pesanan miliknya yang belum lunas
DROP POLICY IF EXISTS "payment_proofs_insert_own" ON public.payment_proofs;
CREATE POLICY "payment_proofs_insert_own"
  ON public.payment_proofs FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id
        AND o.user_id = auth.uid()
        AND o.status IN ('pending_payment', 'awaiting_verification')
    )
  );

-- Hanya admin yang dapat menyetujui atau menolak bukti pembayaran
DROP POLICY IF EXISTS "payment_proofs_admin_update" ON public.payment_proofs;
CREATE POLICY "payment_proofs_admin_update"
  ON public.payment_proofs FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 10. CONTACT_MESSAGES (INSERT publik tervalidasi, tanpa SELECT publik)
-- ----------------------------------------------------------------------------
-- Pengunjung publik boleh mengirim pesan kontak yang memenuhi batas panjang teks
DROP POLICY IF EXISTS "contact_messages_insert_public" ON public.contact_messages;
CREATE POLICY "contact_messages_insert_public"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(name)) BETWEEN 2 AND 120
    AND char_length(trim(contact)) BETWEEN 5 AND 120
    AND char_length(trim(topic)) BETWEEN 2 AND 60
    AND char_length(trim(message)) BETWEEN 5 AND 2000
  );

-- Hanya admin yang dapat membaca, menandai terbaca, atau menghapus pesan masuk
DROP POLICY IF EXISTS "contact_messages_admin_read_manage" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_read_manage"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "contact_messages_admin_update" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_update"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "contact_messages_admin_delete" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_delete"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 11. NEWSLETTER_SUBSCRIBERS (INSERT publik tervalidasi, tanpa SELECT publik)
-- ----------------------------------------------------------------------------
-- Pengunjung publik boleh mendaftarkan email valid ke daftar buletin
DROP POLICY IF EXISTS "newsletter_insert_public" ON public.newsletter_subscribers;
CREATE POLICY "newsletter_insert_public"
  ON public.newsletter_subscribers FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(email)) BETWEEN 5 AND 160
    AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  );

-- Hanya admin yang dapat membaca atau menghapus daftar pelanggan buletin
DROP POLICY IF EXISTS "newsletter_admin_select" ON public.newsletter_subscribers;
CREATE POLICY "newsletter_admin_select"
  ON public.newsletter_subscribers FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "newsletter_admin_delete" ON public.newsletter_subscribers;
CREATE POLICY "newsletter_admin_delete"
  ON public.newsletter_subscribers FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 12. WORKSHOP_BOOKINGS (INSERT publik tervalidasi, hanya admin baca/kelola)
-- ----------------------------------------------------------------------------
-- Pengunjung publik boleh mengajukan kunjungan workshop dengan data tervalidasi
DROP POLICY IF EXISTS "workshop_bookings_insert_public" ON public.workshop_bookings;
CREATE POLICY "workshop_bookings_insert_public"
  ON public.workshop_bookings FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(name)) BETWEEN 2 AND 120
    AND char_length(trim(contact)) BETWEEN 5 AND 120
    AND participant_count BETWEEN 1 AND 100
    AND status = 'pending'
  );

-- Hanya admin yang dapat membaca dan memperbarui status kunjungan workshop
DROP POLICY IF EXISTS "workshop_bookings_admin_select" ON public.workshop_bookings;
CREATE POLICY "workshop_bookings_admin_select"
  ON public.workshop_bookings FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "workshop_bookings_admin_update" ON public.workshop_bookings;
CREATE POLICY "workshop_bookings_admin_update"
  ON public.workshop_bookings FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "workshop_bookings_admin_delete" ON public.workshop_bookings;
CREATE POLICY "workshop_bookings_admin_delete"
  ON public.workshop_bookings FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 13. KEBIJAKAN STORAGE (payment-proofs privat, product-images publik)
-- ----------------------------------------------------------------------------
-- Siapa saja dapat membaca gambar di bucket publik product-images
DROP POLICY IF EXISTS "storage_product_images_public_read" ON storage.objects;
CREATE POLICY "storage_product_images_public_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'product-images');

-- Hanya admin yang dapat mengunggah, mengubah, atau menghapus berkas di product-images
DROP POLICY IF EXISTS "storage_product_images_admin_insert" ON storage.objects;
CREATE POLICY "storage_product_images_admin_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "storage_product_images_admin_update" ON storage.objects;
CREATE POLICY "storage_product_images_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'product-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "storage_product_images_admin_delete" ON storage.objects;
CREATE POLICY "storage_product_images_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'product-images' AND public.is_admin());

-- Pemilik berkas dan admin (termasuk lewat signed URL) dapat membaca bukti bayar privat
DROP POLICY IF EXISTS "storage_payment_proofs_owner_or_admin_read" ON storage.objects;
CREATE POLICY "storage_payment_proofs_owner_or_admin_read"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND (
      public.is_admin()
      OR (storage.foldername(name))[1] = auth.uid()::text
    )
  );

-- Pelanggan hanya dapat mengunggah bukti bayar ke folder {user_id}/{order_id}/miliknya (jpg/png/webp)
DROP POLICY IF EXISTS "storage_payment_proofs_owner_insert" ON storage.objects;
CREATE POLICY "storage_payment_proofs_owner_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'payment-proofs'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND lower(storage.extension(name)) IN ('jpg', 'jpeg', 'png', 'webp')
    AND EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id::text = (storage.foldername(name))[2]
        AND o.user_id = auth.uid()
    )
  );

-- Hanya admin yang dapat mengubah atau menghapus berkas bukti bayar
DROP POLICY IF EXISTS "storage_payment_proofs_admin_manage" ON storage.objects;
CREATE POLICY "storage_payment_proofs_admin_manage"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'payment-proofs' AND public.is_admin())
  WITH CHECK (bucket_id = 'payment-proofs' AND public.is_admin());

DROP POLICY IF EXISTS "storage_payment_proofs_admin_delete" ON storage.objects;
CREATE POLICY "storage_payment_proofs_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'payment-proofs' AND public.is_admin());
