# Daftar Perlu Dikonfirmasi & Dilengkapi Pengguna (TODO-USER)

Berikut adalah hal-hal yang perlu dikonfirmasi atau dilengkapi secara bertahap:

1. **Konfirmasi Jam Buka Toko**
   - Saat ini `assets/js/config.js` mengisi jam buka `08.00–16.00 WIB` dengan asumsi `Setiap Hari`.
   - Mohon konfirmasi apakah toko buka setiap hari atau hanya hari tertentu (mis. Senin–Sabtu).

2. **Verifikasi Alamat Resmi Area Tugu Yogyakarta**
   - Di seluruh halaman website saat ini hanya ditampilkan **"Area Tugu Yogyakarta"** (tanpa nomor jalan, kelurahan, atau kode pos) agar tidak mengarang alamat.
   - Catatan penelusuran kawasan Tugu Yogyakarta (Tugu Pal Putih): Simpang Jl. Jenderal Sudirman – Jl. Margo Utomo – Jl. A.M. Sangaji – Jl. Pangeran Diponegoro, Kel. Gowongan, Kemantren Jetis, Kota Yogyakarta, D.I. Yogyakarta 55233 (**perlu diverifikasi oleh Anda** bila ingin dicantumkan lebih rinci).

3. **URL Situs Referensi di `REFERENSI.md`**
   - Entri `Hadinata Batik` di `REFERENSI.md` masih memiliki kolom URL kosong agar tidak menulis URL yang belum diverifikasi.
   - Mohon isi URL resmi referensi tersebut secara manual bila diperlukan untuk dokumentasi/Manual Book.

4. **Menjalankan `node scripts/check-links.js`**
   - Pastikan Node.js terpasang di perangkat Anda, lalu jalankan `node scripts/check-links.js` sebelum unggah ulang ke GitHub dan import ke Vercel.

5. **Foto Produk Sementara pada `supabase/seed.sql` (Fase 2A)**
   - Karena berkas foto di `assets/images/` saat ini berjumlah 12 file sedangkan katalog `seed.sql` berisi 22 produk, 10 produk tambahan (dan sebagian produk sebelumnya) masih memakai foto yang sama sebagai **gambar sementara**:
     - `gb-pria-04` (Kemeja Batik Kombinasi Truntum Sogan) -> sementara memakai `assets/images/cat-pria.jpg`
     - `gb-pria-05` (Kemeja Batik Tulis Semen Rama Lengan Panjang) -> sementara memakai `assets/images/prod-megamendung.jpg`
     - `gb-wanita-04` (Outer Batik Kombinasi Parang Kembang) -> sementara memakai `assets/images/prod-tunik-wanita.jpg`
     - `gb-wanita-05` (Dress Kebaya Batik Tulis Sidoasih) -> sementara memakai `assets/images/prod-kebaya-encim.jpg`
     - `gb-sarimbit-03` (Sarimbit Tulis Truntum Kencana) -> sementara memakai `assets/images/cat-sarimbit.jpg`
     - `gb-sarimbit-04` (Sarimbit Kombinasi Kawung Manggis) -> sementara memakai `assets/images/hero-banner-1.jpg`
     - `gb-kain-04` (Kain Batik Cap Primissima Parang Rusak) -> sementara memakai `assets/images/cat-kain.jpg`
     - `gb-kain-05` (Kain Batik Kombinasi Sekar Jagad Dobby) -> sementara memakai `assets/images/hero-banner-2.jpg`
     - `gb-hampers-02` (Hampers Pusaka Cap Sogan) -> sementara memakai `assets/images/cat-hampers.jpg`
     - `gb-hampers-03` (Hampers Korporat Kombinasi Parang) -> sementara memakai `assets/images/cat-hampers.jpg`
   - Selain itu, 4 foto berlabel AI-sementara (`prod-tunik-wanita.jpg`, `prod-selendang-sutra.jpg`, `prod-kebaya-encim.jpg`, `prod-kemeja-pendek.jpg`) juga perlu dicatat di `CREDITS.md` pada Fase 5 atau diganti dengan foto berlisensi jelas bila tersedia.
