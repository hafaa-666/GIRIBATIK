-- ============================================================================
-- GIRI BATIK — SKEMA DATABASE SUPABASE (supabase/schema.sql)
-- Urutan eksekusi: 1. schema.sql -> 2. functions.sql -> 3. rls.sql -> 4. seed.sql
-- Aman dijalankan ulang (idempoten) pada project PostgreSQL/Supabase kosong.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Profil Pengguna (terhubung 1:1 ke auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '' CHECK (char_length(full_name) <= 120),
  phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 30),
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Kategori Produk
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (char_length(slug) BETWEEN 2 AND 40),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 80),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 400),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Katalog Produk Utama
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (char_length(slug) BETWEEN 2 AND 100),
  sku_prefix text NOT NULL UNIQUE CHECK (char_length(sku_prefix) BETWEEN 2 AND 30),
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  name text NOT NULL CHECK (char_length(name) BETWEEN 3 AND 160),
  technique text NOT NULL CHECK (technique IN ('cap', 'kombinasi', 'tulis')),
  fabric text NOT NULL CHECK (char_length(fabric) <= 160),
  process_desc text NOT NULL CHECK (char_length(process_desc) <= 220),
  origin text NOT NULL CHECK (char_length(origin) <= 120),
  occasion text NOT NULL CHECK (char_length(occasion) <= 160),
  dimensions text NOT NULL DEFAULT '' CHECK (char_length(dimensions) <= 120),
  philosophy text NOT NULL DEFAULT '' CHECK (char_length(philosophy) <= 600),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 2000),
  care_guide text NOT NULL DEFAULT '' CHECK (char_length(care_guide) <= 500),
  badge text CHECK (badge IS NULL OR char_length(badge) <= 40),
  is_new boolean NOT NULL DEFAULT false,
  is_best_seller boolean NOT NULL DEFAULT false,
  is_featured boolean NOT NULL DEFAULT false,
  is_preorder boolean NOT NULL DEFAULT false,
  lead_time_days integer NOT NULL DEFAULT 0 CHECK (lead_time_days >= 0 AND lead_time_days <= 180),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Produk "Terbaru" dan "Karya Paling Diminati" tidak boleh tumpang tindih
  CONSTRAINT chk_products_new_not_bestseller CHECK (NOT (is_new AND is_best_seller)),
  CONSTRAINT chk_products_preorder_lead CHECK (
    (NOT is_preorder AND lead_time_days = 0)
    OR (is_preorder AND lead_time_days BETWEEN 1 AND 180)
  )
);

-- 4. Galeri Gambar Produk
CREATE TABLE IF NOT EXISTS public.product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  url text NOT NULL CHECK (char_length(url) BETWEEN 3 AND 400),
  alt text NOT NULL CHECK (char_length(alt) BETWEEN 3 AND 220),
  credit text NOT NULL DEFAULT '' CHECK (char_length(credit) <= 200),
  sort integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, sort)
);

-- 5. Varian Produk (sumber kebenaran harga & stok)
CREATE TABLE IF NOT EXISTS public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sku text NOT NULL UNIQUE CHECK (char_length(sku) BETWEEN 3 AND 50),
  label text NOT NULL CHECK (char_length(label) BETWEEN 1 AND 80),
  price integer NOT NULL CHECK (price > 0),
  original_price integer CHECK (original_price IS NULL OR original_price > price),
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, label)
);

-- 6. Tarif Ongkos Kirim (38 Provinsi Indonesia)
CREATE TABLE IF NOT EXISTS public.shipping_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  province text NOT NULL UNIQUE CHECK (char_length(province) BETWEEN 3 AND 80),
  is_java boolean NOT NULL DEFAULT false,
  cost integer NOT NULL CHECK (cost >= 0),
  etd_days text NOT NULL CHECK (char_length(etd_days) BETWEEN 1 AND 30),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Urutan kode pesanan unik GB-XXXXX
CREATE SEQUENCE IF NOT EXISTS public.order_code_seq START WITH 10001 INCREMENT BY 1;

-- 7. Pesanan Pelanggan
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE CHECK (code ~ '^GB-[0-9A-Z]{5,}$'),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'pending_payment' CHECK (
    status IN (
      'pending_payment',
      'awaiting_verification',
      'paid',
      'processing',
      'shipped',
      'completed',
      'cancelled'
    )
  ),
  payment_method text NOT NULL DEFAULT 'bank_transfer' CHECK (char_length(trim(payment_method)) BETWEEN 2 AND 40),
  payment_status text NOT NULL DEFAULT 'unpaid' CHECK (
    payment_status IN ('unpaid', 'awaiting_verification', 'paid', 'rejected', 'refunded')
  ),
  recipient_name text NOT NULL CHECK (char_length(trim(recipient_name)) BETWEEN 2 AND 120),
  recipient_phone text NOT NULL CHECK (char_length(trim(recipient_phone)) BETWEEN 6 AND 25),
  shipping_address text NOT NULL CHECK (char_length(trim(shipping_address)) BETWEEN 8 AND 500),
  shipping_city text NOT NULL CHECK (char_length(trim(shipping_city)) BETWEEN 2 AND 100),
  shipping_province text NOT NULL CHECK (char_length(trim(shipping_province)) BETWEEN 3 AND 80),
  shipping_postal_code text NOT NULL DEFAULT '' CHECK (char_length(shipping_postal_code) <= 12),
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 500),
  subtotal integer NOT NULL CHECK (subtotal >= 0),
  shipping_cost integer NOT NULL CHECK (shipping_cost >= 0),
  total integer NOT NULL CHECK (total = subtotal + shipping_cost),
  courier text NOT NULL DEFAULT 'Reguler Nasional' CHECK (char_length(courier) <= 60),
  tracking_number text CHECK (tracking_number IS NULL OR char_length(tracking_number) <= 80),
  paid_at timestamptz,
  shipped_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Item Pesanan (snapshot nama, varian, dan harga saat transaksi)
CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  variant_id uuid REFERENCES public.product_variants(id) ON DELETE SET NULL,
  product_name text NOT NULL CHECK (char_length(trim(product_name)) BETWEEN 1 AND 160),
  variant_label text NOT NULL CHECK (char_length(trim(variant_label)) BETWEEN 1 AND 80),
  unit_price integer NOT NULL CHECK (unit_price > 0),
  qty integer NOT NULL CHECK (qty BETWEEN 1 AND 20),
  line_total integer NOT NULL CHECK (line_total = unit_price * qty),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 9. Bukti Pembayaran (berkas disimpan di bucket privat payment-proofs)
CREATE TABLE IF NOT EXISTS public.payment_proofs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  file_path text NOT NULL CHECK (char_length(trim(file_path)) BETWEEN 5 AND 400),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reject_reason text CHECK (reject_reason IS NULL OR char_length(reject_reason) <= 300),
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 10. Pesan Kontak Publik
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 120),
  contact text NOT NULL CHECK (char_length(trim(contact)) BETWEEN 5 AND 120),
  topic text NOT NULL CHECK (char_length(trim(topic)) BETWEEN 2 AND 60),
  message text NOT NULL CHECK (char_length(trim(message)) BETWEEN 5 AND 2000),
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 11. Pelanggan Buletin (Newsletter)
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE CHECK (
    char_length(trim(email)) BETWEEN 5 AND 160
    AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  ),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 12. Pendaftaran Kunjungan Workshop Sanggar
CREATE TABLE IF NOT EXISTS public.workshop_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 120),
  contact text NOT NULL CHECK (char_length(trim(contact)) BETWEEN 5 AND 120),
  institution text NOT NULL DEFAULT '' CHECK (char_length(institution) <= 150),
  participant_count integer NOT NULL CHECK (participant_count BETWEEN 1 AND 100),
  preferred_date date NOT NULL,
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 1000),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indeks Pendukung Kinerja Query
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_flags ON public.products(is_active, is_new, is_best_seller);
CREATE INDEX IF NOT EXISTS idx_product_variants_product ON public.product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_created ON public.orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_payment_proofs_order ON public.payment_proofs(order_id);

-- Bucket Storage Supabase (payment-proofs privat, product-images publik)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'payment-proofs',
    'payment-proofs',
    false,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'product-images',
    'product-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;
