-- ============================================================================
-- GIRI BATIK — SKRIP PENGUJIAN DATABASE & RLS (supabase/tests.sql)
-- Jalankan di Supabase SQL Editor setelah schema, functions, rls, dan seed.
-- Seluruh skrip dibungkus BEGIN ... ROLLBACK sehingga data asli tetap bersih.
--
-- RINGKASAN HASIL YANG DIHARAPKAN:
--   [Uji 1] Tanpa login (anon): orders terbaca = 0 baris; INSERT orders ditolak;
--           katalog products terbaca >= 22 baris.
--   [Uji 2] User biasa (authenticated): gagal mengubah kolom role menjadi 'admin'
--           (ditolak trigger/RLS); boleh mengubah full_name miliknya.
--   [Uji 3] create_order: harga palsu dari klien (mis. Rp 1) diabaikan; subtotal
--           dihitung dari product_variants (Rp 3.700.000 untuk 2x Rp 1.850.000),
--           ongkir Pulau Jawa gratis karena >= Rp 1.000.000.
--   [Uji 4] create_order: stok varian berkurang tepat sejumlah qty (2).
--   [Uji 5] cancel_order: user lain ditolak; pemilik berhasil membatalkan saat
--           pending_payment dan stok kembali ke nilai awal; batal ulang ditolak.
-- ============================================================================

BEGIN;

DO $$
DECLARE
  v_user_a uuid := gen_random_uuid();
  v_user_b uuid := gen_random_uuid();
  v_variant_jawa_id uuid;
  v_variant_price integer;
  v_stock_before integer;
  v_stock_after_order integer;
  v_stock_after_cancel integer;
  v_order_res jsonb;
  v_order_id uuid;
  v_cancel_res jsonb;
  v_count integer;
  v_role_now text;
  v_blocked boolean;
BEGIN
  -- --------------------------------------------------------------------------
  -- Persiapan: buat 2 akun uji di auth.users (menguji trigger handle_new_user)
  -- --------------------------------------------------------------------------
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at
  ) VALUES
  (
    v_user_a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    'uji-a-' || left(v_user_a::text, 8) || '@giribatik.local',
    '$2a$10$dummyhashdummyhashdummyhashdummyhashdummyhashdu',
    now(), '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Pelanggan Uji A","phone":"085100000001"}'::jsonb,
    now(), now()
  ),
  (
    v_user_b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    'uji-b-' || left(v_user_b::text, 8) || '@giribatik.local',
    '$2a$10$dummyhashdummyhashdummyhashdummyhashdummyhashdu',
    now(), '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Pelanggan Uji B","phone":"085100000002"}'::jsonb,
    now(), now()
  );

  SELECT role INTO v_role_now FROM public.profiles WHERE id = v_user_a;
  IF v_role_now <> 'customer' THEN
    RAISE EXCEPTION 'GAGAL Persiapan: trigger handle_new_user tidak membuat profil customer.';
  END IF;
  RAISE NOTICE 'PASS Persiapan: trigger handle_new_user membuat profil default role=customer.';

  -- Ambil 1 varian produk uji (Kemeja Parang Barong Tulis L, harga Rp 1.850.000)
  SELECT id, price, stock
  INTO v_variant_jawa_id, v_variant_price, v_stock_before
  FROM public.product_variants
  WHERE sku = 'GB-PR-001-L';

  IF v_variant_jawa_id IS NULL OR v_stock_before < 2 THEN
    RAISE EXCEPTION 'GAGAL Persiapan: varian GB-PR-001-L tidak ditemukan atau stok < 2.';
  END IF;

  -- --------------------------------------------------------------------------
  -- UJI 3 & UJI 4 (lebih dulu agar ada baris di orders untuk menguji anon di Uji 1)
  -- Harga klien dipalsukan menjadi 1; server wajib mengabaikannya.
  -- --------------------------------------------------------------------------
  PERFORM set_config('request.jwt.claim.sub', v_user_a::text, true);
  PERFORM set_config(
    'request.jwt.claims',
    json_build_object('sub', v_user_a::text, 'role', 'authenticated')::text,
    true
  );
  SET LOCAL ROLE authenticated;

  SELECT public.create_order(
    jsonb_build_object(
      'recipient_name', 'Budi Uji',
      'recipient_phone', '085181666986',
      'shipping_address', 'Jl. Contoh Pengujian No. 10, Yogyakarta',
      'shipping_city', 'Kota Yogyakarta',
      'shipping_province', 'D.I. Yogyakarta',
      'shipping_postal_code', '55233',
      'payment_method', 'bank_transfer',
      'subtotal', 1,
      'shipping_cost', 999999,
      'total', 1,
      'items', jsonb_build_array(
        jsonb_build_object(
          'variant_id', v_variant_jawa_id,
          'qty', 2,
          'price', 1,
          'unit_price', 1
        )
      )
    )
  ) INTO v_order_res;

  v_order_id := (v_order_res ->> 'order_id')::uuid;

  IF (v_order_res ->> 'subtotal')::integer <> v_variant_price * 2 THEN
    RAISE EXCEPTION 'GAGAL Uji 3: subtotal server (%) tidak sama dengan harga DB (%).',
      v_order_res ->> 'subtotal', v_variant_price * 2;
  END IF;
  IF (v_order_res ->> 'shipping_cost')::integer <> 0 THEN
    RAISE EXCEPTION 'GAGAL Uji 3: ongkir Pulau Jawa >= 1 jt seharusnya 0, didapat %.',
      v_order_res ->> 'shipping_cost';
  END IF;
  RAISE NOTICE 'PASS Uji 3: harga palsu klien diabaikan; subtotal=%, shipping_cost=0 (gratis Jawa), kode=%.',
    v_order_res ->> 'subtotal', v_order_res ->> 'code';

  RESET ROLE;
  SELECT stock INTO v_stock_after_order FROM public.product_variants WHERE id = v_variant_jawa_id;
  IF v_stock_after_order <> v_stock_before - 2 THEN
    RAISE EXCEPTION 'GAGAL Uji 4: stok sebelum=%, sesudah=%, seharusnya=%.',
      v_stock_before, v_stock_after_order, v_stock_before - 2;
  END IF;
  RAISE NOTICE 'PASS Uji 4: stok berkurang dengan benar (% -> %).', v_stock_before, v_stock_after_order;

  -- --------------------------------------------------------------------------
  -- UJI 1: Tanpa login (anon) tidak bisa membaca orders, bisa membaca products
  -- --------------------------------------------------------------------------
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);
  SET LOCAL ROLE anon;

  SELECT count(*) INTO v_count FROM public.orders;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'GAGAL Uji 1: anon bisa membaca % baris di tabel orders!', v_count;
  END IF;

  SELECT count(*) INTO v_count FROM public.products;
  IF v_count < 22 THEN
    RAISE EXCEPTION 'GAGAL Uji 1: anon hanya membaca % produk (diharapkan >= 22).', v_count;
  END IF;

  v_blocked := false;
  BEGIN
    INSERT INTO public.orders (
      code, user_id, recipient_name, recipient_phone, shipping_address,
      shipping_city, shipping_province, subtotal, shipping_cost, total
    ) VALUES (
      'GB-99999', v_user_a, 'Anon', '08111111', 'Alamat Uji Anon',
      'Yogyakarta', 'D.I. Yogyakarta', 1000, 0, 1000
    );
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'GAGAL Uji 1: anon tidak boleh bisa INSERT langsung ke orders.';
  END IF;
  RAISE NOTICE 'PASS Uji 1: anon membaca 0 orders, INSERT ditolak, dan membaca % produk publik.', v_count;

  -- --------------------------------------------------------------------------
  -- UJI 2: User biasa tidak bisa mengubah kolom role sendiri
  -- --------------------------------------------------------------------------
  RESET ROLE;
  PERFORM set_config('request.jwt.claim.sub', v_user_a::text, true);
  PERFORM set_config(
    'request.jwt.claims',
    json_build_object('sub', v_user_a::text, 'role', 'authenticated')::text,
    true
  );
  SET LOCAL ROLE authenticated;

  v_blocked := false;
  BEGIN
    UPDATE public.profiles SET role = 'admin' WHERE id = v_user_a;
  EXCEPTION WHEN OTHERS THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'GAGAL Uji 2: user biasa berhasil mengubah role menjadi admin!';
  END IF;

  -- Memperbarui nama milik sendiri tetap diperbolehkan
  UPDATE public.profiles SET full_name = 'Pelanggan Uji A Terbarui' WHERE id = v_user_a;
  RAISE NOTICE 'PASS Uji 2: user biasa ditolak saat mengubah role sendiri, namun boleh ubah full_name.';

  -- --------------------------------------------------------------------------
  -- UJI 5: cancel_order hanya oleh pemilik, mengembalikan stok, tolak batal ulang
  -- --------------------------------------------------------------------------
  -- Uji penolakan oleh user B (bukan pemilik)
  RESET ROLE;
  PERFORM set_config('request.jwt.claim.sub', v_user_b::text, true);
  PERFORM set_config(
    'request.jwt.claims',
    json_build_object('sub', v_user_b::text, 'role', 'authenticated')::text,
    true
  );
  SET LOCAL ROLE authenticated;

  v_blocked := false;
  BEGIN
    PERFORM public.cancel_order(v_order_id);
  EXCEPTION WHEN OTHERS THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'GAGAL Uji 5: user lain tidak boleh bisa membatalkan pesanan milik user A!';
  END IF;

  -- Pembatalan oleh pemilik (user A)
  RESET ROLE;
  PERFORM set_config('request.jwt.claim.sub', v_user_a::text, true);
  PERFORM set_config(
    'request.jwt.claims',
    json_build_object('sub', v_user_a::text, 'role', 'authenticated')::text,
    true
  );
  SET LOCAL ROLE authenticated;

  SELECT public.cancel_order(v_order_id) INTO v_cancel_res;
  IF (v_cancel_res ->> 'status') <> 'cancelled' THEN
    RAISE EXCEPTION 'GAGAL Uji 5: status setelah cancel_order bukan cancelled.';
  END IF;

  -- Membatalkan pesanan yang sudah cancelled harus ditolak
  v_blocked := false;
  BEGIN
    PERFORM public.cancel_order(v_order_id);
  EXCEPTION WHEN OTHERS THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'GAGAL Uji 5: cancel_order pada pesanan yang sudah cancelled seharusnya ditolak.';
  END IF;

  RESET ROLE;
  SELECT stock INTO v_stock_after_cancel FROM public.product_variants WHERE id = v_variant_jawa_id;
  IF v_stock_after_cancel <> v_stock_before THEN
    RAISE EXCEPTION 'GAGAL Uji 5: stok setelah batal (%) tidak kembali ke stok awal (%).',
      v_stock_after_cancel, v_stock_before;
  END IF;
  RAISE NOTICE 'PASS Uji 5: cancel_order menolak user lain, membatalkan pesanan pemilik, dan mengembalikan stok (% -> %).',
    v_stock_after_order, v_stock_after_cancel;
END $$;

ROLLBACK;
