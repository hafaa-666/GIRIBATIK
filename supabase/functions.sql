-- ============================================================================
-- GIRI BATIK — FUNGSI SERVER & TRIGGER (supabase/functions.sql)
-- Urutan eksekusi: 1. schema.sql -> 2. functions.sql -> 3. rls.sql -> 4. seed.sql
-- Semua fungsi SECURITY DEFINER memakai SET search_path = public.
-- ============================================================================

-- Memperbarui kolom updated_at secara otomatis saat baris diubah
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_product_variants_updated_at ON public.product_variants;
CREATE TRIGGER trg_product_variants_updated_at
  BEFORE UPDATE ON public.product_variants
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Membuat baris profil otomatis dengan role 'customer' saat user mendaftar di auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''), ''),
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'phone'), ''), ''),
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Mengecek apakah pengguna aktif saat ini memiliki peran admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- Mencegah pengguna non-admin menaikkan atau mengubah kolom role sendiri
CREATE OR REPLACE FUNCTION public.prevent_profile_role_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF current_user IN ('authenticated', 'anon') AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Tidak diizinkan mengubah peran akun sendiri.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_profile_role_change ON public.profiles;
CREATE TRIGGER trg_prevent_profile_role_change
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_role_change();

-- Menghasilkan kode pesanan unik GB-XXXXX dengan sequence dan cek tabrakan
CREATE OR REPLACE FUNCTION public.generate_order_code()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seq bigint;
  v_code text;
BEGIN
  LOOP
    v_seq := nextval('public.order_code_seq');
    v_code := 'GB-' || lpad(v_seq::text, 5, '0');
    EXIT WHEN NOT EXISTS (
      SELECT 1 FROM public.orders WHERE code = v_code
    );
  END LOOP;
  RETURN v_code;
END;
$$;

-- Membuat pesanan secara aman di sisi server:
-- validasi item/qty (1-20), mengunci stok (FOR UPDATE), menghitung harga & ongkir dari DB,
-- menerapkan gratis ongkir Pulau Jawa >= Rp 1.000.000, dan menyimpan snapshot item.
CREATE OR REPLACE FUNCTION public.create_order(payload jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_items jsonb;
  v_raw_item jsonb;
  v_variant_id uuid;
  v_qty integer;
  v_recipient_name text;
  v_recipient_phone text;
  v_shipping_address text;
  v_shipping_city text;
  v_shipping_province text;
  v_shipping_postal_code text;
  v_payment_method text;
  v_courier text;
  v_notes text;
  v_rate_cost integer;
  v_is_java boolean;
  v_shipping_cost integer;
  v_subtotal integer := 0;
  v_total integer;
  v_order_id uuid;
  v_order_code text;
  v_item_rec record;
  v_var_rec record;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Silakan login terlebih dahulu sebelum membuat pesanan.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = v_user_id) THEN
    RAISE EXCEPTION 'Profil pelanggan tidak ditemukan.';
  END IF;

  IF payload IS NULL OR jsonb_typeof(payload) <> 'object' THEN
    RAISE EXCEPTION 'Format payload pesanan tidak valid.';
  END IF;

  v_recipient_name := trim(COALESCE(payload ->> 'recipient_name', ''));
  v_recipient_phone := trim(COALESCE(payload ->> 'recipient_phone', ''));
  v_shipping_address := trim(COALESCE(payload ->> 'shipping_address', ''));
  v_shipping_city := trim(COALESCE(payload ->> 'shipping_city', ''));
  v_shipping_province := trim(COALESCE(payload ->> 'shipping_province', ''));
  v_shipping_postal_code := trim(COALESCE(payload ->> 'shipping_postal_code', ''));
  v_payment_method := trim(COALESCE(NULLIF(payload ->> 'payment_method', ''), 'bank_transfer'));
  v_courier := trim(COALESCE(NULLIF(payload ->> 'courier', ''), 'Reguler Nasional'));
  v_notes := trim(COALESCE(payload ->> 'notes', ''));
  v_items := payload -> 'items';

  IF char_length(v_recipient_name) < 2 OR char_length(v_recipient_name) > 120 THEN
    RAISE EXCEPTION 'Nama penerima harus antara 2 hingga 120 karakter.';
  END IF;
  IF char_length(v_recipient_phone) < 6 OR char_length(v_recipient_phone) > 25 THEN
    RAISE EXCEPTION 'Nomor telepon penerima tidak valid.';
  END IF;
  IF char_length(v_shipping_address) < 8 OR char_length(v_shipping_address) > 500 THEN
    RAISE EXCEPTION 'Alamat pengiriman harus antara 8 hingga 500 karakter.';
  END IF;
  IF char_length(v_shipping_city) < 2 OR char_length(v_shipping_city) > 100 THEN
    RAISE EXCEPTION 'Kota/kabupaten pengiriman tidak valid.';
  END IF;
  IF char_length(v_shipping_province) < 3 OR char_length(v_shipping_province) > 80 THEN
    RAISE EXCEPTION 'Provinsi pengiriman tidak valid.';
  END IF;
  IF char_length(v_notes) > 500 THEN
    RAISE EXCEPTION 'Catatan pesanan maksimal 500 karakter.';
  END IF;

  IF v_items IS NULL OR jsonb_typeof(v_items) <> 'array' OR jsonb_array_length(v_items) = 0 THEN
    RAISE EXCEPTION 'Keranjang pesanan tidak boleh kosong.';
  END IF;
  IF jsonb_array_length(v_items) > 50 THEN
    RAISE EXCEPTION 'Maksimal 50 baris item dalam satu pesanan.';
  END IF;

  -- Validasi awal setiap elemen agar qty negatif/nol/berlebih ditolak sebelum agregasi
  FOR v_raw_item IN SELECT * FROM jsonb_array_elements(v_items)
  LOOP
    IF jsonb_typeof(v_raw_item) <> 'object' THEN
      RAISE EXCEPTION 'Struktur item pesanan tidak valid.';
    END IF;
    BEGIN
      v_variant_id := (v_raw_item ->> 'variant_id')::uuid;
    EXCEPTION WHEN OTHERS THEN
      RAISE EXCEPTION 'ID varian produk tidak valid.';
    END;
    BEGIN
      v_qty := (v_raw_item ->> 'qty')::integer;
    EXCEPTION WHEN OTHERS THEN
      RAISE EXCEPTION 'Jumlah item harus berupa angka bulat.';
    END;
    IF v_variant_id IS NULL OR v_qty IS NULL OR v_qty < 1 OR v_qty > 20 THEN
      RAISE EXCEPTION 'Jumlah setiap item harus antara 1 hingga 20.';
    END IF;
  END LOOP;

  -- Ambil tarif ongkir dari tabel shipping_rates berdasarkan provinsi tujuan
  SELECT sr.cost, sr.is_java, sr.province
  INTO v_rate_cost, v_is_java, v_shipping_province
  FROM public.shipping_rates sr
  WHERE lower(sr.province) = lower(v_shipping_province)
    AND sr.is_active = true;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Provinsi pengiriman tidak tersedia pada daftar tarif.';
  END IF;

  -- Kunci & kurangi stok secara deterministik (urut variant_id untuk cegah deadlock)
  CREATE TEMP TABLE IF NOT EXISTS tmp_order_snapshot (
    product_id uuid,
    variant_id uuid,
    product_name text,
    variant_label text,
    unit_price integer,
    qty integer,
    line_total integer
  ) ON COMMIT DROP;
  TRUNCATE tmp_order_snapshot;

  FOR v_item_rec IN
    SELECT
      (elem ->> 'variant_id')::uuid AS variant_id,
      sum((elem ->> 'qty')::integer)::integer AS qty
    FROM jsonb_array_elements(v_items) AS elem
    GROUP BY (elem ->> 'variant_id')::uuid
    ORDER BY (elem ->> 'variant_id')::uuid
  LOOP
    IF v_item_rec.qty < 1 OR v_item_rec.qty > 20 THEN
      RAISE EXCEPTION 'Total jumlah per varian maksimal 20 buah per pesanan.';
    END IF;

    SELECT
      pv.id AS variant_id,
      pv.product_id,
      p.name AS product_name,
      pv.label AS variant_label,
      pv.price AS unit_price,
      pv.stock,
      pv.is_active AS variant_active,
      p.is_active AS product_active
    INTO v_var_rec
    FROM public.product_variants pv
    JOIN public.products p ON p.id = pv.product_id
    WHERE pv.id = v_item_rec.variant_id
    FOR UPDATE OF pv;

    IF NOT FOUND OR NOT v_var_rec.variant_active OR NOT v_var_rec.product_active THEN
      RAISE EXCEPTION 'Salah satu produk atau varian sudah tidak tersedia.';
    END IF;

    IF v_var_rec.stock < v_item_rec.qty THEN
      RAISE EXCEPTION 'Stok untuk % (%) tidak mencukupi (tersisa %).',
        v_var_rec.product_name, v_var_rec.variant_label, v_var_rec.stock;
    END IF;

    UPDATE public.product_variants
    SET stock = stock - v_item_rec.qty
    WHERE id = v_var_rec.variant_id;

    v_subtotal := v_subtotal + (v_var_rec.unit_price * v_item_rec.qty);

    INSERT INTO tmp_order_snapshot (
      product_id, variant_id, product_name, variant_label, unit_price, qty, line_total
    ) VALUES (
      v_var_rec.product_id,
      v_var_rec.variant_id,
      v_var_rec.product_name,
      v_var_rec.variant_label,
      v_var_rec.unit_price,
      v_item_rec.qty,
      v_var_rec.unit_price * v_item_rec.qty
    );
  END LOOP;

  -- Gratis ongkir Pulau Jawa jika subtotal >= Rp 1.000.000
  IF v_is_java AND v_subtotal >= 1000000 THEN
    v_shipping_cost := 0;
  ELSE
    v_shipping_cost := v_rate_cost;
  END IF;

  v_total := v_subtotal + v_shipping_cost;
  v_order_code := public.generate_order_code();

  INSERT INTO public.orders (
    code,
    user_id,
    status,
    payment_method,
    payment_status,
    recipient_name,
    recipient_phone,
    shipping_address,
    shipping_city,
    shipping_province,
    shipping_postal_code,
    notes,
    subtotal,
    shipping_cost,
    total,
    courier
  ) VALUES (
    v_order_code,
    v_user_id,
    'pending_payment',
    v_payment_method,
    'unpaid',
    v_recipient_name,
    v_recipient_phone,
    v_shipping_address,
    v_shipping_city,
    v_shipping_province,
    v_shipping_postal_code,
    v_notes,
    v_subtotal,
    v_shipping_cost,
    v_total,
    v_courier
  )
  RETURNING id INTO v_order_id;

  INSERT INTO public.order_items (
    order_id, product_id, variant_id, product_name, variant_label, unit_price, qty, line_total
  )
  SELECT
    v_order_id, product_id, variant_id, product_name, variant_label, unit_price, qty, line_total
  FROM tmp_order_snapshot;

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'code', v_order_code,
    'subtotal', v_subtotal,
    'shipping_cost', v_shipping_cost,
    'total', v_total,
    'status', 'pending_payment'
  );
END;
$$;

-- Membatalkan pesanan milik sendiri saat masih berstatus pending_payment dan mengembalikan stok
CREATE OR REPLACE FUNCTION public.cancel_order(p_order_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_order record;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Silakan login terlebih dahulu.';
  END IF;

  SELECT *
  INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pesanan tidak ditemukan.';
  END IF;

  IF v_order.user_id <> v_user_id THEN
    RAISE EXCEPTION 'Anda tidak memiliki hak untuk membatalkan pesanan ini.';
  END IF;

  IF v_order.status <> 'pending_payment' THEN
    RAISE EXCEPTION 'Pesanan hanya dapat dibatalkan saat status menunggu pembayaran.';
  END IF;

  UPDATE public.product_variants pv
  SET stock = pv.stock + oi.qty
  FROM public.order_items oi
  WHERE oi.order_id = p_order_id
    AND oi.variant_id = pv.id;

  UPDATE public.orders
  SET status = 'cancelled',
      cancelled_at = now()
  WHERE id = p_order_id;

  RETURN jsonb_build_object(
    'order_id', p_order_id,
    'code', v_order.code,
    'status', 'cancelled'
  );
END;
$$;

-- Mencatat bukti pembayaran milik pelanggan & memindah status pesanan ke awaiting_verification
CREATE OR REPLACE FUNCTION public.submit_payment_proof(p_order_id uuid, p_file_path text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_order record;
  v_expected_prefix text;
  v_proof_id uuid;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Silakan login terlebih dahulu.';
  END IF;

  SELECT *
  INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND OR v_order.user_id <> v_user_id THEN
    RAISE EXCEPTION 'Pesanan tidak ditemukan atau bukan milik Anda.';
  END IF;

  IF v_order.status NOT IN ('pending_payment', 'awaiting_verification') THEN
    RAISE EXCEPTION 'Bukti bayar hanya dapat dikirim untuk pesanan yang belum dibayar.';
  END IF;

  v_expected_prefix := v_user_id::text || '/' || p_order_id::text || '/';
  IF p_file_path IS NULL OR left(trim(p_file_path), char_length(v_expected_prefix)) <> v_expected_prefix THEN
    RAISE EXCEPTION 'Path berkas bukti pembayaran tidak valid.';
  END IF;

  INSERT INTO public.payment_proofs (order_id, user_id, file_path, status)
  VALUES (p_order_id, v_user_id, trim(p_file_path), 'pending')
  RETURNING id INTO v_proof_id;

  UPDATE public.orders
  SET status = 'awaiting_verification',
      payment_status = 'awaiting_verification'
  WHERE id = p_order_id;

  RETURN jsonb_build_object(
    'proof_id', v_proof_id,
    'order_id', p_order_id,
    'status', 'awaiting_verification'
  );
END;
$$;

-- Pembaruan status pesanan dan verifikasi pembayaran khusus admin
CREATE OR REPLACE FUNCTION public.admin_update_order_status(
  p_order_id uuid,
  p_status text,
  p_tracking_number text DEFAULT NULL,
  p_reject_reason text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order record;
  v_admin_id uuid;
BEGIN
  v_admin_id := auth.uid();
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Akses ditolak: hanya admin yang dapat mengubah status pesanan.';
  END IF;

  SELECT *
  INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pesanan tidak ditemukan.';
  END IF;

  -- Jika admin membatalkan pesanan yang belum dibatalkan sebelumnya, kembalikan stok
  IF p_status = 'cancelled' AND v_order.status <> 'cancelled' THEN
    UPDATE public.product_variants pv
    SET stock = pv.stock + oi.qty
    FROM public.order_items oi
    WHERE oi.order_id = p_order_id
      AND oi.variant_id = pv.id;
  END IF;

  UPDATE public.orders
  SET status = p_status,
      payment_status = CASE
        WHEN p_status IN ('paid', 'processing', 'shipped', 'completed') THEN 'paid'
        WHEN p_status = 'pending_payment' AND p_reject_reason IS NOT NULL THEN 'rejected'
        ELSE payment_status
      END,
      tracking_number = COALESCE(NULLIF(trim(p_tracking_number), ''), tracking_number),
      paid_at = CASE WHEN p_status = 'paid' AND paid_at IS NULL THEN now() ELSE paid_at END,
      shipped_at = CASE WHEN p_status = 'shipped' AND shipped_at IS NULL THEN now() ELSE shipped_at END,
      completed_at = CASE WHEN p_status = 'completed' AND completed_at IS NULL THEN now() ELSE completed_at END,
      cancelled_at = CASE WHEN p_status = 'cancelled' AND cancelled_at IS NULL THEN now() ELSE cancelled_at END
  WHERE id = p_order_id;

  IF p_status IN ('paid', 'processing') THEN
    UPDATE public.payment_proofs
    SET status = 'approved',
        reviewed_by = v_admin_id,
        reviewed_at = now()
    WHERE order_id = p_order_id
      AND status = 'pending';
  ELSIF p_status = 'pending_payment' AND p_reject_reason IS NOT NULL THEN
    UPDATE public.payment_proofs
    SET status = 'rejected',
        reject_reason = trim(p_reject_reason),
        reviewed_by = v_admin_id,
        reviewed_at = now()
    WHERE order_id = p_order_id
      AND status = 'pending';
  END IF;

  RETURN jsonb_build_object(
    'order_id', p_order_id,
    'status', p_status
  );
END;
$$;

-- Hak eksekusi RPC ke pengguna terautentikasi
REVOKE ALL ON FUNCTION public.create_order(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order(jsonb) TO authenticated;

REVOKE ALL ON FUNCTION public.cancel_order(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancel_order(uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.submit_payment_proof(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_payment_proof(uuid, text) TO authenticated;

REVOKE ALL ON FUNCTION public.admin_update_order_status(uuid, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_update_order_status(uuid, text, text, text) TO authenticated;

GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;
