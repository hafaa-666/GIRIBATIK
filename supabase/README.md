# Panduan Database Supabase — Giri Batik (Fase 2A)

Panduan ini disusun untuk pemula agar dapat menyiapkan database, fungsi keamanan sisi server, kebijakan Row Level Security (RLS), Storage, serta data awal katalog Giri Batik di Supabase.

---

## 1. Urutan Eksekusi di Supabase SQL Editor

Masuk ke **Supabase Dashboard -> SQL Editor -> New query**, lalu salin dan jalankan berkas berikut **secara berurutan** satu per satu:

1. `supabase/schema.sql` — Membuat tabel, constraint validasi, sequence kode pesanan, indeks, serta bucket Storage (`payment-proofs` dan `product-images`).
2. `supabase/functions.sql` — Membuat trigger otomatis `handle_new_user()`, fungsi `is_admin()`, `create_order()`, `cancel_order()`, `submit_payment_proof()`, dan fungsi admin.
3. `supabase/rls.sql` — Mengaktifkan RLS di seluruh 12 tabel serta memasang kebijakan akses tabel dan Storage.
4. `supabase/seed.sql` — Mengisi 5 kategori, 22 produk batik, gambar, varian harga & stok, serta tarif ongkos kirim 38 provinsi Indonesia.
5. *(Opsional untuk verifikasi)* `supabase/tests.sql` — Menjalankan 5 uji keamanan & transaksi di dalam `BEGIN ... ROLLBACK` tanpa meninggalkan data kotor.

> **Catatan:** Seluruh berkas SQL dirancang idempoten (`CREATE ... IF NOT EXISTS`, `DROP ... IF EXISTS`, `ON CONFLICT DO UPDATE`). Jika sempat muncul error lalu Anda perbaiki, berkas aman dijalankan ulang.

---

## 2. Logika Harga, Varian, Pre-Order, & Ongkos Kirim

1. **Hierarki Teknik Batik:**
   - **Batik Cap (`cap`):** Rp 465.000 – Rp 920.000
   - **Batik Kombinasi (`kombinasi`):** Rp 1.050.000 – Rp 1.680.000
   - **Batik Tulis (`tulis`):** Rp 1.750.000 – Rp 3.850.000
   - Dengan struktur ini, setiap varian batik tulis halus selalu lebih mahal dibanding batik kombinasi maupun batik cap.
2. **Harga Berbeda per Varian:**
   - Ukuran `XXL` memiliki harga lebih tinggi dibanding `S`–`XL`.
   - Paket Sarimbit `Family (3-4 Pcs)` dan `Couple (Custom Mix)` lebih mahal dibanding `Couple` standar.
   - Hampers `Paket Royal + Kartu Emas` lebih mahal dibanding `Paket Reguler`.
3. **Koleksi Terbaru vs Paling Diminati:**
   - Tabel `products` memiliki constraint `CHECK (NOT (is_new AND is_best_seller))` sehingga daftar "Terbaru" dan "Karya Paling Diminati" selalu terpisah.
4. **Kain Batik Tulis (Pre-Order):**
   - Produk kain dan selendang batik tulis memakai `is_preorder = true` dengan `lead_time_days` antara `35` hingga `90` hari.
5. **Perhitungan Server-Side (`create_order`):**
   - Klien hanya mengirim `variant_id`, `qty` (1–20), dan data alamat.
   - Harga satuan, pengurangan stok (`FOR UPDATE`), tarif ongkos kirim provinsi, serta **gratis ongkir Pulau Jawa untuk subtotal >= Rp 1.000.000** seluruhnya dihitung dan dikunci di sisi database.

---

## 3. Cara Membuat Akun Admin Pertama Lewat SQL

1. Daftarkan akun terlebih dahulu melalui **Authentication -> Users -> Add user** di Dashboard Supabase (atau lewat form pendaftaran di website nantinya).
2. Saat akun dibuat di `auth.users`, trigger `handle_new_user()` otomatis membuat baris di `public.profiles` dengan `role = 'customer'`.
3. Buka **SQL Editor** dan jalankan query berikut (ganti alamat email dengan email akun Anda):

```sql
UPDATE public.profiles p
SET role = 'admin'
FROM auth.users u
WHERE p.id = u.id
  AND u.email = 'email-admin-anda@contoh.com';
```

4. Pastikan hasilnya sudah berubah:

```sql
SELECT p.id, u.email, p.role
FROM public.profiles p
JOIN auth.users u ON u.id = p.id
WHERE p.role = 'admin';
```

> **Penting:** Pengguna biasa tidak dapat mengubah kolom `role` sendiri lewat API karena diblokir oleh kebijakan RLS dan trigger `prevent_profile_role_change`. Hanya eksekusi langsung sebagai role pemilik database di SQL Editor (atau oleh admin lain) yang diizinkan.

---

## 4. Mematikan Konfirmasi Email (Agar Mudah Saat Demo 1:1)

Untuk mempermudah demo langsung di hadapan dosen tanpa harus membuka kotak masuk email verifikasi:

1. Buka **Supabase Dashboard -> Authentication -> Providers -> Email**.
2. Matikan opsi **Confirm email**.
3. Klik **Save**.

Dengan pengaturan ini, akun pelanggan baru dapat langsung login dan melakukan checkout segera setelah mendaftar.

---

## 5. Memperbarui URL Auth Setiap Domain Vercel Berganti

Setiap kali proyek di-import ulang di Vercel dan mendapatkan domain baru:

1. Buka **Supabase Dashboard -> Authentication -> URL Configuration**.
2. Ubah **Site URL** menjadi domain Vercel aktif yang baru, misalnya:
   `https://giribatik-baru.vercel.app`
3. Pada bagian **Redirect URLs**, tambahkan pola wildcard domain baru:
   `https://giribatik-baru.vercel.app/**`
   *(Bila sesekali menguji di komputer lokal, Anda juga dapat menyertakan `http://localhost:*/**` dan `http://127.0.0.1:*/**`.)*
4. Klik **Save**.

---

## 6. Menjalankan `supabase/tests.sql` & Hasil yang Diharapkan

Buka `supabase/tests.sql` di **SQL Editor** lalu klik **Run**. Perhatikan tab **Messages** (`NOTICE`). Hasil yang diharapkan:

1. **Uji 1 (`anon`):** `PASS Uji 1: anon membaca 0 orders, INSERT ditolak, dan membaca 22 produk publik.`
2. **Uji 2 (ubah `role` sendiri):** `PASS Uji 2: user biasa ditolak saat mengubah role sendiri, namun boleh ubah full_name.`
3. **Uji 3 (manipulasi harga klien):** `PASS Uji 3: harga palsu klien diabaikan; subtotal=3700000, shipping_cost=0 (gratis Jawa), kode=GB-10001.`
4. **Uji 4 (pengurangan stok):** `PASS Uji 4: stok berkurang dengan benar (10 -> 8).`
5. **Uji 5 (`cancel_order`):** `PASS Uji 5: cancel_order menolak user lain, membatalkan pesanan pemilik, dan mengembalikan stok (8 -> 10).`

Di akhir skrip terdapat `ROLLBACK;`, sehingga seluruh data uji otomatis dibersihkan dan stok kembali utuh.
