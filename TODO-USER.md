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

6. **Keputusan Checkout, Kebijakan COD & Tarif Ongkos Kirim Final (`assets/js/config.js`)**
   - **Kebijakan COD (Bayar di Tempat):** Saat ini COD hanya aktif jika provinsi tujuan adalah `DI Yogyakarta`. Mohon putuskan apakah kebijakan COD khusus DI Yogyakarta ini sudah sesuai, dipersempit (mis. hanya Kota Yogyakarta/Sleman/Bantul), atau dinonaktifkan.
   - **Tarif Ongkos Kirim Final per Zona & Gratis Ongkir:** Saat ini front end memakai tarif estimasi (`DI Yogyakarta Rp 15.000`, `Jawa lainnya Rp 25.000`, `Sumatera/Bali/NTB Rp 45.000`, `Kalimantan/Sulawesi/NTT Rp 60.000`, `Maluku & Papua Rp 85.000`) dengan gratis ongkir Pulau Jawa minimal `Rp 1.000.000`. Mohon putuskan tarif final dan pastikan nantinya diselaraskan dengan tabel `shipping_rates` di `supabase/seed.sql` ketika beralih ke backend Supabase (Fase 2B).
   - **Daftar Kurir & Metode Pembayaran:** Saat ini tersedia pilihan kurir `JNE`, `J&T`, `SiCepat`, `Pos Indonesia` (sebagai label preferensi pengiriman tanpa klaim kemitraan resmi) serta metode `Transfer Bank` (`BCA`, `BRI`, `Mandiri`), `QRIS`, `E-Wallet` (`GoPay`, `OVO`, `DANA`), dan `COD`. Mohon konfirmasi apakah daftar bank/e-wallet/kurir tersebut sudah sesuai kebutuhan demo UAS.
   - **Alur Konfirmasi Pembayaran:** Saat ini detail rekening/QRIS tidak dicantumkan di situs dan dikirim manual melalui WhatsApp. Putuskan apakah alur ini dipertahankan atau ingin menambahkan bukti transfer di Fase 2.

7. **Verifikasi Makna Budaya Logo & Favicon (`tentang.html` & `assets/images/favicon.png`)**
   - Pada seksi **Makna Logo** di `tentang.html`, motif parang dijelaskan sebagai penanda akar tradisi batik Yogyakarta–Solo dan semangat yang tak terputus, yang dikaitkan dengan visi, misi, dan nilai perusahaan. Mohon verifikasi dan sesuaikan kembali narasi makna budaya motif parang tersebut dengan niat desain logo Anda sendiri (dan catatan bila diperlukan konsultasi/referensi akademis).
   - **Favicon:** Saat ini favicon sudah diperbarui ke `assets/images/favicon.png` (64×64 px) dari `logo-giribatik.png` (berkas `.svg` lama `assets/images/favicon.svg` tetap tersimpan di folder aset). Karena `logo-giribatik.png` berasio lebar (2,13:1) dan bermotif detail parang, detail garis tipisnya akan tampak ringkas pada tab browser 16×16 px; jika ingin ikon tab yang lebih tajam lagi, buatlah favicon vektor sederhana yang diturunkan dari siluet gunung saja.
   - **Folder `supabase/` (Fase 2A):** Folder `supabase/` (`schema.sql`, `functions.sql`, `rls.sql`, `seed.sql`, `tests.sql`, `README.md`) masih tersimpan utuh dan **belum dihubungkan** ke halaman front end (saat ini situs berjalan murni HTML/CSS/JS vanilla tanpa panggilan Supabase). Jangan hapus folder tersebut sebelum integrasi Fase 2B dimulai.

8. **Lengkapi Entri Sumber Gambar di `CREDITS.md`**
   - Entri sumber untuk `logo-giribatik.png` (Gemini AI) dan 4 foto produk AI-sementara sudah dicatat di `CREDITS.md`. Foto banner dan kategori lainnya (`hero-banner-1.jpg`, `hero-banner-2.jpg`, `cat-*.jpg`, `prod-megamendung.jpg`) masih perlu diisi sumber/lisensinya di `CREDITS.md` pada Fase 5.

9. **Status Aset Video Fashion Show & Klip Video AI Try-On**
   - **Berkas Video Fashion Show Beranda (`media.heroVideo` & `media.showVideo` — SUDAH TERPASANG & AKTIF `enabled: true` di `assets/js/config.js`):**
     - `assets/video/fashion-show.mp4` (1280×720 px, 64,7 detik / 1 menit 4 detik, 17,79 MB, di bawah batas target 25 MB) dan `assets/video/fashion-show-poster.jpg` (1280×720 px) sudah terpasang. Video ditampilkan tanpa suara (`muted`) dan tanpa kontrol suara di halaman.
   - **Berkas Klip Video Try-On Produk (`media.tryOn` — SUDAH TERPASANG & AKTIF `enabled: true` di `assets/js/config.js`):**
     - Keempat klip untuk produk **Karya Paling Diminati** (`gb-pria-02`, `gb-wanita-02`, `gb-sarimbit-01`, `gb-kain-01`) beserta posternya (`720×1280` px, durasi `10–12 detik`, ukuran `13,32–19,72 MB` per klip, di bawah batas peringatan `50 MB`) sudah terpasang dan aktif di `assets/video/tryon/` untuk diputar pada kartu produk (`index.html`, `koleksi.html`) saat hover/layar sentuh serta sebagai slide di galeri `produk.html`.
     - *Catatan ukuran:* ukuran berkas Try-On berada di kisaran `13,3–19,7 MB` (di atas target awal `5 MB`, namun masih di bawah batas peringatan `50 MB`). Jika ingin memperingan pemuatan di Vercel/GitHub, video dapat dikompresi ulang ke target `≤ 5 MB` per klip tanpa mengubah nama berkas.
   - **Melengkapi `CREDITS.md`:** Isi nama alat pembuat AI pada bagian `## Aset Video & Simulasi Pemakaian AI` di `CREDITS.md`.

10. **Verifikasi Lisensi & Watermark pada 12 Foto Produk Baru (`CREDITS.md`)**
   - Ke-12 foto produk di `assets/js/products.js` telah diganti sesuai berkas unggahan Anda (`prod-*.jpg`), sementara `hero-banner-*.jpg`, `cat-*.jpg`, dan foto selain produk tetap dipertahankan.
   - Mohon periksa kembali empat foto yang masih terlihat memuat logo/watermark/label merek lain (`prod-kemeja-batik-sogan-parang-barong.jpg`, `prod-kebaya-encim-rok-lilit-wahyu-tumurun.jpg`, `prod-sarimbit-padma-giri-keluarga.jpg`, `prod-kain-batik-tulis-truntum-soga-klasik.jpg`) serta lengkapi sumber resmi ke-12 foto di `CREDITS.md` sebelum publikasi final/penilaian UAS.
