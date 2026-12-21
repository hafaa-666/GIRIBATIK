/* ==========================================================================
   GIRI BATIK — HALAMAN PROFIL PELANGGAN (assets/js/profile.js)
   Mengelola data diri, riwayat pesanan, dan favorit. Semua data hanya
   disimpan di localStorage (tanpa database/backend).
   ========================================================================== */

(function () {
  function formatDateID(isoString) {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  }

  function digitsOnly(value) {
    return String(value || "").replace(/\D/g, "");
  }

  document.addEventListener("DOMContentLoaded", () => {
    const app = window.GiriApp;
    if (!app) return;

    const cfg = window.GIRIBATIK_CONFIG || {};
    const checkoutCfg = cfg.checkout || {};
    const esc =
      (window.GiriUtils && window.GiriUtils.escapeHTML) ||
      app.escapeHTML ||
      ((v) => String(v == null ? "" : v));
    const formatRupiah = app.formatRupiah;

    const $ = (id) => document.getElementById(id);
    const form = $("profile-form");
    const provinceSelect = $("p-province");
    const statusEl = $("profile-form-status");
    const ordersEl = $("profile-orders");
    const wishlistEl = $("profile-wishlist");

    const fields = {
      name: $("p-name"),
      whatsapp: $("p-whatsapp"),
      email: $("p-email"),
      province: $("p-province"),
      city: $("p-city"),
      district: $("p-district"),
      postalCode: $("p-postal"),
      fullAddress: $("p-address"),
      landmark: $("p-landmark")
    };
    const errors = {
      name: $("err-p-name"),
      whatsapp: $("err-p-whatsapp"),
      email: $("err-p-email"),
      postalCode: $("err-p-postal")
    };

    // Isi pilihan provinsi dari config.js
    if (provinceSelect) {
      const provinces = Array.isArray(checkoutCfg.provinces) ? checkoutCfg.provinces : [];
      provinces.forEach((prov) => {
        const opt = document.createElement("option");
        opt.value = prov.name;
        opt.textContent = prov.name;
        provinceSelect.appendChild(opt);
      });
    }

    function setStatus(message, isError) {
      if (!statusEl) return;
      statusEl.textContent = message || "";
      statusEl.classList.toggle("is-error", Boolean(isError));
    }

    function clearErrors() {
      Object.keys(errors).forEach((key) => {
        if (errors[key]) errors[key].textContent = "";
      });
      Object.keys(fields).forEach((key) => {
        if (fields[key]) fields[key].removeAttribute("aria-invalid");
      });
    }

    function setFieldError(key, message) {
      if (errors[key]) errors[key].textContent = message;
      if (fields[key]) fields[key].setAttribute("aria-invalid", "true");
    }

    function fillForm(profile) {
      const p = profile || {};
      Object.keys(fields).forEach((key) => {
        if (fields[key]) fields[key].value = p[key] || "";
      });
    }

    function renderProfileCard(profile) {
      const avatarEl = $("profile-avatar");
      const nameEl = $("profile-card-name");
      const contactEl = $("profile-card-contact");

      if (profile) {
        const initials = profile.name
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((word) => word.charAt(0).toUpperCase())
          .join("");
        if (avatarEl) avatarEl.textContent = initials || "?";
        if (nameEl) nameEl.textContent = profile.name;
        const contacts = [profile.whatsapp, profile.email].filter(Boolean);
        if (contactEl) contactEl.textContent = contacts.join(" • ");
      } else {
        if (avatarEl) avatarEl.textContent = "?";
        if (nameEl) nameEl.textContent = "Lengkapi Profil Anda";
        if (contactEl) contactEl.textContent = "Belum ada data kontak tersimpan.";
      }

      const orders = app.getOrderHistory();
      const wishlist = app.getWishlist();
      const cartQty = app.getCart().reduce((sum, item) => sum + item.qty, 0);

      const statOrders = $("profile-stat-orders");
      const statWish = $("profile-stat-wish");
      const statCart = $("profile-stat-cart");
      if (statOrders) statOrders.textContent = String(orders.length);
      if (statWish) statWish.textContent = String(wishlist.length);
      if (statCart) statCart.textContent = String(cartQty);
    }

    function renderOrders() {
      if (!ordersEl) return;
      const orders = app.getOrderHistory();

      if (!orders.length) {
        ordersEl.innerHTML = `
          <div class="profile-empty">
            Belum ada pesanan tersimpan. Pesanan yang Anda buat lewat halaman checkout akan tercatat di sini.
          </div>
        `;
        return;
      }

      ordersEl.innerHTML = `<div class="profile-orders-list">${orders
        .map((order) => {
          const itemsHTML = order.items
            .map(
              (item) => `
                <div class="profile-order-item">
                  <span>${esc(item.name)} <small style="color: var(--text-muted);">(${esc(item.size)}) &times; ${Number(item.qty)}</small></span>
                  <span style="white-space: nowrap;">${esc(formatRupiah(item.price * item.qty))}</span>
                </div>
              `
            )
            .join("");

          const paymentLabel = order.payment.provider
            ? `${order.payment.methodLabel} — ${order.payment.provider}`
            : order.payment.methodLabel;

          const waUrl = app.buildOrderWhatsAppUrl(order);

          return `
            <article class="profile-order-card">
              <div class="profile-order-top">
                <span class="profile-order-code">${esc(order.code)}</span>
                <span class="profile-order-status">Menunggu Konfirmasi</span>
              </div>
              <p class="profile-order-meta">
                Dibuat ${esc(formatDateID(order.createdAt))} &bull; ${esc(paymentLabel)} &bull; Kurir ${esc(order.shipping.courier)}
              </p>
              <div class="profile-order-items">${itemsHTML}</div>
              <div class="profile-order-total">
                <span>Total (${esc(formatRupiah(order.shippingCost))} ongkir)</span>
                <span>${esc(formatRupiah(order.total))}</span>
              </div>
              <div class="profile-order-actions">
                <a href="${esc(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Kirim Rincian ke WhatsApp</a>
              </div>
            </article>
          `;
        })
        .join("")}</div>`;
    }

    function renderWishlist() {
      if (!wishlistEl) return;
      const wishlist = app.getWishlist();
      const products = (window.GIRIBATIK_PRODUCTS || []).filter((p) => wishlist.includes(p.id));

      if (!products.length) {
        wishlistEl.innerHTML = `
          <div class="profile-empty">
            Belum ada koleksi favorit. Tekan ikon hati pada produk untuk menyimpannya di sini.
          </div>
        `;
        return;
      }

      wishlistEl.innerHTML = `<div class="product-grid product-grid-4">${products
        .map((p) => app.buildProductCard(p))
        .join("")}</div>`;
      if (typeof app.syncWishlistButtons === "function") app.syncWishlistButtons();
    }

    function renderAll() {
      const profile = app.getProfile();
      renderProfileCard(profile);
      renderOrders();
      renderWishlist();
    }

    // Validasi & simpan profil
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        setStatus("");
        clearErrors();

        const name = fields.name ? fields.name.value.trim() : "";
        const whatsapp = fields.whatsapp ? fields.whatsapp.value.trim() : "";
        const email = fields.email ? fields.email.value.trim() : "";
        const postal = fields.postalCode ? fields.postalCode.value.trim() : "";

        let firstInvalid = null;
        if (!name) {
          setFieldError("name", "Nama lengkap wajib diisi.");
          firstInvalid = firstInvalid || fields.name;
        }
        const waDigits = digitsOnly(whatsapp);
        if (!whatsapp) {
          setFieldError("whatsapp", "Nomor WhatsApp wajib diisi.");
          firstInvalid = firstInvalid || fields.whatsapp;
        } else if (waDigits.length < 9 || waDigits.length > 15) {
          setFieldError("whatsapp", "Nomor WhatsApp harus 9–15 digit angka.");
          firstInvalid = firstInvalid || fields.whatsapp;
        }
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          setFieldError("email", "Format email tidak valid.");
          firstInvalid = firstInvalid || fields.email;
        }
        if (postal && !/^\d{5}$/.test(postal)) {
          setFieldError("postalCode", "Kode pos harus 5 digit angka.");
          firstInvalid = firstInvalid || fields.postalCode;
        }

        if (firstInvalid) {
          setStatus("Periksa kembali data yang ditandai.", true);
          firstInvalid.focus();
          return;
        }

        const payload = {
          name: name,
          whatsapp: whatsapp,
          email: email,
          province: fields.province ? fields.province.value : "",
          city: fields.city ? fields.city.value.trim() : "",
          district: fields.district ? fields.district.value.trim() : "",
          postalCode: postal,
          fullAddress: fields.fullAddress ? fields.fullAddress.value.trim() : "",
          landmark: fields.landmark ? fields.landmark.value.trim() : "",
          updatedAt: new Date().toISOString()
        };

        const saved = app.saveProfile(payload);
        if (!saved) {
          setStatus("Profil gagal disimpan. Pastikan penyimpanan lokal diizinkan.", true);
          return;
        }

        renderProfileCard(saved);
        setStatus("Profil berhasil disimpan di peramban ini.");
      });
    }

    // Hapus favorit dari daftar profil langsung memperbarui tampilan
    if (wishlistEl) {
      wishlistEl.addEventListener("click", (e) => {
        if (e.target && typeof e.target.closest === "function" && e.target.closest("[data-wish-toggle]")) {
          setTimeout(renderAll, 60);
        }
      });
    }

    window.addEventListener("giribatik:cart-updated", renderAll);
    window.addEventListener("giribatik:orders-updated", renderAll);

    fillForm(app.getProfile());
    renderAll();
  });
})();
