/* ==========================================================================
   GIRI BATIK — GLOBAL APP CONTROLLER (assets/js/app.js)
   Menangani Drawer Keranjang (Cart), Wishlist, Pencarian, Fokus Aksesibilitas,
   dan Komponen Kartu Produk secara konsisten di seluruh halaman.
   ========================================================================== */

(function () {
  function getConfig() {
    return (
      window.GIRIBATIK_CONFIG || {
        brandName: "Giri Batik",
        whatsappNumber: "6285181666986",
        whatsappUrl: "https://wa.me/6285181666986"
      }
    );
  }

  function getStorageKeys() {
    const cfg = getConfig();
    return Object.assign(
      {
        cart: "giribatik_cart_v2",
        wish: "giribatik_wish_v2",
        lastOrder: "giribatik_last_order",
        orders: "giribatik_orders_v1",
        profile: "giribatik_profile_v1"
      },
      cfg.storageKeys || {}
    );
  }

  function getCheckoutConfig() {
    const cfg = getConfig();
    return cfg.checkout || {};
  }

  function getQtyBounds() {
    const limits = getCheckoutConfig().limits || {};
    return {
      min: Number.isInteger(limits.qtyMin) ? limits.qtyMin : 1,
      max: Number.isInteger(limits.qtyMax) ? limits.qtyMax : 20
    };
  }

  const escapeHTML =
    (window.GiriUtils && window.GiriUtils.escapeHTML) ||
    function (val) {
      if (val === null || val === undefined) return "";
      return String(val)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    };

  const getImageSizeAttrs =
    (window.GiriUtils && window.GiriUtils.getImageSizeAttrs) ||
    function () {
      return "";
    };

  const rupiahIntl = new Intl.NumberFormat("id-ID");
  function formatRupiah(amount) {
    if (typeof window.formatRupiah === "function") {
      return window.formatRupiah(amount);
    }
    const num = Number(amount);
    return "Rp " + rupiahIntl.format(Number.isFinite(num) ? Math.round(num) : 0);
  }

  function findProductById(productId) {
    if (typeof productId !== "string" || !productId) return null;
    const products = window.GIRIBATIK_PRODUCTS || [];
    return products.find((p) => p.id === productId) || null;
  }

  // --- Sanitasi & Penyimpanan State (tidak memercayai harga/struktur localStorage) ---
  function sanitizeCartItems(raw) {
    if (!Array.isArray(raw)) return [];
    const bounds = getQtyBounds();
    const map = new Map();

    for (const entry of raw) {
      if (!entry || typeof entry !== "object") continue;
      const product = findProductById(entry.id);
      if (!product) continue;

      if (typeof entry.qty !== "number" || !Number.isInteger(entry.qty)) continue;
      if (entry.qty < bounds.min || entry.qty > bounds.max) continue;

      const availableSizes = Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes : ["All Size"];
      let size = typeof entry.size === "string" ? entry.size.trim() : "";
      if (!size || (availableSizes.length > 0 && !availableSizes.includes(size))) {
        size = availableSizes[0];
      }

      const key = `${product.id}::${size}`;
      const existing = map.get(key);
      if (existing) {
        existing.qty = Math.min(bounds.max, existing.qty + entry.qty);
      } else {
        map.set(key, {
          id: product.id,
          sku: product.sku || "",
          name: product.name,
          categoryLabel: product.categoryLabel || "",
          price: Number(product.price),
          image: product.image,
          size: size,
          qty: entry.qty
        });
      }
    }

    return Array.from(map.values());
  }

  function getCart() {
    try {
      const keys = getStorageKeys();
      const raw = JSON.parse(localStorage.getItem(keys.cart));
      return sanitizeCartItems(raw);
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    const keys = getStorageKeys();
    const clean = sanitizeCartItems(cart);
    const persistPayload = clean.map((item) => ({
      id: item.id,
      size: item.size,
      qty: item.qty
    }));
    localStorage.setItem(keys.cart, JSON.stringify(persistPayload));
    updateBadges();
    renderCartDrawer();
    window.dispatchEvent(new CustomEvent("giribatik:cart-updated"));
  }

  function clearCart() {
    const keys = getStorageKeys();
    localStorage.removeItem(keys.cart);
    updateBadges();
    renderCartDrawer();
    window.dispatchEvent(new CustomEvent("giribatik:cart-updated"));
  }

  function getWishlist() {
    try {
      const keys = getStorageKeys();
      const raw = JSON.parse(localStorage.getItem(keys.wish));
      if (!Array.isArray(raw)) return [];
      return raw.filter((id) => typeof id === "string" && Boolean(findProductById(id)));
    } catch {
      return [];
    }
  }

  function saveWishlist(list) {
    const keys = getStorageKeys();
    const validIds = Array.isArray(list)
      ? Array.from(new Set(list.filter((id) => typeof id === "string" && Boolean(findProductById(id)))))
      : [];
    localStorage.setItem(keys.wish, JSON.stringify(validIds));
    updateBadges();
    renderWishlistDrawer();
    syncWishlistButtons();
  }

  // --- Operasi Keranjang (tanpa popup / drawer otomatis) ---
  function addToCart(productId, size = null, qty = 1, triggerBtn = null) {
    const product = findProductById(productId);
    if (!product) return;

    const bounds = getQtyBounds();
    const numericQty = Number(qty);
    const safeDelta = Number.isInteger(numericQty)
      ? Math.max(bounds.min, Math.min(bounds.max, numericQty))
      : bounds.min;

    const availableSizes = Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes : ["All Size"];
    const chosenSize =
      typeof size === "string" && availableSizes.includes(size.trim())
        ? size.trim()
        : availableSizes[0];

    const cart = getCart();
    const existing = cart.find((item) => item.id === product.id && item.size === chosenSize);

    if (existing) {
      existing.qty = Math.min(bounds.max, existing.qty + safeDelta);
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        image: product.image,
        size: chosenSize,
        qty: safeDelta
      });
    }

    saveCart(cart);

    const cartBadge = document.getElementById("cart-badge");
    if (cartBadge) {
      cartBadge.classList.remove("badge-pulse");
      void cartBadge.offsetWidth;
      cartBadge.classList.add("badge-pulse");
    }

    if (triggerBtn) {
      const originalText = triggerBtn.dataset.originalText || triggerBtn.textContent;
      triggerBtn.dataset.originalText = originalText;
      triggerBtn.textContent = "✓ Ditambahkan";
      clearTimeout(triggerBtn._resetTimer);
      triggerBtn._resetTimer = setTimeout(() => {
        triggerBtn.textContent = triggerBtn.dataset.originalText;
      }, 1300);
    }
  }

  function updateCartQty(index, delta) {
    const cart = getCart();
    if (!cart[index]) return;
    const bounds = getQtyBounds();
    const nextQty = cart[index].qty + delta;
    if (nextQty <= 0) {
      cart.splice(index, 1);
    } else {
      cart[index].qty = Math.min(bounds.max, nextQty);
    }
    saveCart(cart);
  }

  function removeCartItem(index) {
    const cart = getCart();
    if (!cart[index]) return;
    cart.splice(index, 1);
    saveCart(cart);
  }

  // --- Perhitungan Ongkir & Utilitas Pesanan Checkout ---
  function calculateShipping(provinceName, subtotal) {
    const checkoutCfg = getCheckoutConfig();
    const provinces = Array.isArray(checkoutCfg.provinces) ? checkoutCfg.provinces : [];
    const zones = checkoutCfg.shippingZones || {};
    const threshold = Number(checkoutCfg.freeShippingJavaThreshold) || 1000000;
    const safeSubtotal = Number.isFinite(Number(subtotal)) ? Math.max(0, Number(subtotal)) : 0;

    const prov = provinces.find((p) => p.name === provinceName) || null;
    if (!prov || !zones[prov.zone]) {
      return {
        selected: false,
        provinceName: "",
        zoneKey: "",
        zoneLabel: "",
        baseCost: 0,
        cost: 0,
        etdDays: "",
        isJava: false,
        codEligible: false,
        isFreeShipping: false,
        freeThreshold: threshold
      };
    }

    const zone = zones[prov.zone];
    const isFreeShipping = Boolean(zone.isJava) && safeSubtotal >= threshold;
    return {
      selected: true,
      provinceName: prov.name,
      zoneKey: prov.zone,
      zoneLabel: zone.label,
      baseCost: Number(zone.cost) || 0,
      cost: isFreeShipping ? 0 : Number(zone.cost) || 0,
      etdDays: zone.etdDays || "",
      isJava: Boolean(zone.isJava),
      codEligible: Boolean(zone.codEligible),
      isFreeShipping,
      freeThreshold: threshold
    };
  }

  function generateOrderCode(now = new Date()) {
    const prefix = getCheckoutConfig().orderCodePrefix || "GB";
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let suffix = "";
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      const arr = new Uint32Array(4);
      window.crypto.getRandomValues(arr);
      for (let i = 0; i < 4; i++) {
        suffix += chars[arr[i] % chars.length];
      }
    } else {
      for (let i = 0; i < 4; i++) {
        suffix += chars[Math.floor(Math.random() * chars.length)];
      }
    }
    return `${prefix}-${yy}${mm}${dd}-${suffix}`;
  }

  function buildOrderWhatsAppMessage(order) {
    if (!order || typeof order !== "object") return "";
    const cfg = getConfig();
    const brand = cfg.brandName || "Giri Batik";
    const items = Array.isArray(order.items) ? order.items : [];

    const itemLines = items
      .map((item, idx) => {
        const lineTotal = Number(item.price) * Number(item.qty);
        return `${idx + 1}. ${item.name} (Ukuran/Varian: ${item.size}) x${item.qty} — ${formatRupiah(lineTotal)}`;
      })
      .join("\n");

    const shipping = order.shipping || {};
    const customer = order.customer || {};
    const address = order.address || {};
    const payment = order.payment || {};

    const shippingLabel = shipping.isFreeShipping
      ? `Gratis Ongkir Pulau Jawa (hemat ${formatRupiah(shipping.baseCost)})`
      : formatRupiah(shipping.cost);

    const paymentText = payment.provider
      ? `${payment.methodLabel} (${payment.provider})`
      : payment.methodLabel || "-";

    const fullAddrParts = [
      address.fullAddress,
      address.district ? `Kec. ${address.district}` : "",
      address.city,
      address.province,
      address.postalCode
    ].filter(Boolean);

    const lines = [
      `Halo ${brand}, saya ingin mengonfirmasi pesanan berikut:`,
      "",
      `Kode Pesanan: ${order.code}`,
      "",
      "Daftar Item:",
      itemLines,
      "",
      `Subtotal: ${formatRupiah(order.subtotal)}`,
      `Ongkos Kirim (${shipping.courier || "-"}, est. ${shipping.etdDays || "-"}): ${shippingLabel}`,
      `Total Pembayaran: ${formatRupiah(order.total)}`,
      `Metode Pembayaran: ${paymentText}`,
      "",
      "Data Penerima:",
      `Nama: ${customer.name || "-"}`,
      `WhatsApp: ${customer.whatsapp || "-"}`,
      customer.email ? `Email: ${customer.email}` : null,
      "",
      "Alamat Pengiriman:",
      fullAddrParts.join(", "),
      address.landmark ? `Patokan: ${address.landmark}` : null,
      "",
      `Catatan: ${order.notes ? order.notes : "-"}`
    ].filter((line) => line !== null);

    return lines.join("\n");
  }

  function buildOrderWhatsAppUrl(order) {
    const cfg = getConfig();
    const waNumber = cfg.whatsappNumber || "6285181666986";
    const message = buildOrderWhatsAppMessage(order);
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
  }

  function sanitizeStoredOrder(raw) {
    if (!raw || typeof raw !== "object") return null;
    if (typeof raw.code !== "string" || !/^GB-\d{6}-[A-Z0-9]{4}$/.test(raw.code)) return null;

    const cleanItems = sanitizeCartItems(raw.items);
    if (cleanItems.length === 0) return null;

    const customer = raw.customer && typeof raw.customer === "object" ? raw.customer : null;
    const address = raw.address && typeof raw.address === "object" ? raw.address : null;
    const shipping = raw.shipping && typeof raw.shipping === "object" ? raw.shipping : null;
    const payment = raw.payment && typeof raw.payment === "object" ? raw.payment : null;
    if (!customer || !address || !shipping || !payment) return null;

    if (typeof customer.name !== "string" || !customer.name.trim()) return null;
    if (typeof customer.whatsapp !== "string" || !customer.whatsapp.trim()) return null;
    if (typeof address.province !== "string" || typeof address.fullAddress !== "string") return null;

    const checkoutCfg = getCheckoutConfig();
    const validCouriers = (checkoutCfg.couriers || []).map((c) => c.id);
    const validMethod = (checkoutCfg.paymentMethods || []).find((m) => m.id === payment.methodId);
    if (!validMethod || !validCouriers.includes(shipping.courier)) return null;

    const subtotal = cleanItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const calcShip = calculateShipping(address.province, subtotal);
    if (!calcShip.selected) return null;
    if (validMethod.diyOnly && !calcShip.codEligible) return null;

    const provider =
      typeof payment.provider === "string" &&
      Array.isArray(validMethod.providers) &&
      validMethod.providers.includes(payment.provider)
        ? payment.provider
        : "";

    return {
      code: raw.code,
      createdAt: typeof raw.createdAt === "string" ? raw.createdAt : new Date().toISOString(),
      items: cleanItems,
      customer: {
        name: customer.name.trim().slice(0, 60),
        whatsapp: customer.whatsapp.trim().slice(0, 20),
        email: typeof customer.email === "string" ? customer.email.trim().slice(0, 100) : ""
      },
      address: {
        province: calcShip.provinceName,
        city: String(address.city || "").trim().slice(0, 60),
        district: String(address.district || "").trim().slice(0, 60),
        postalCode: String(address.postalCode || "").trim().slice(0, 5),
        fullAddress: String(address.fullAddress || "").trim().slice(0, 200),
        landmark: typeof address.landmark === "string" ? address.landmark.trim().slice(0, 100) : ""
      },
      shipping: {
        courier: shipping.courier,
        zoneKey: calcShip.zoneKey,
        zoneLabel: calcShip.zoneLabel,
        etdDays: calcShip.etdDays,
        baseCost: calcShip.baseCost,
        cost: calcShip.cost,
        isFreeShipping: calcShip.isFreeShipping
      },
      payment: {
        methodId: validMethod.id,
        methodLabel: validMethod.label,
        provider: provider
      },
      notes: typeof raw.notes === "string" ? raw.notes.trim().slice(0, 140) : "",
      subtotal: subtotal,
      shippingCost: calcShip.cost,
      total: subtotal + calcShip.cost
    };
  }

  function saveLastOrder(order) {
    const clean = sanitizeStoredOrder(order);
    if (!clean) return null;
    const keys = getStorageKeys();
    localStorage.setItem(keys.lastOrder, JSON.stringify(clean));
    // Simpan juga ke riwayat pesanan (maksimal 20 pesanan terakhir, tanpa duplikat)
    const history = getOrderHistory().filter((item) => item.code !== clean.code);
    history.unshift(clean);
    localStorage.setItem(keys.orders, JSON.stringify(history.slice(0, 20)));
    window.dispatchEvent(new CustomEvent("giribatik:orders-updated"));
    return clean;
  }

  function getLastOrder() {
    try {
      const keys = getStorageKeys();
      const raw = JSON.parse(localStorage.getItem(keys.lastOrder));
      return sanitizeStoredOrder(raw);
    } catch {
      return null;
    }
  }

  function getOrderHistory() {
    try {
      const keys = getStorageKeys();
      const raw = JSON.parse(localStorage.getItem(keys.orders));
      if (!Array.isArray(raw)) return [];
      return raw.map((entry) => sanitizeStoredOrder(entry)).filter(Boolean);
    } catch {
      return [];
    }
  }

  // --- Profil Pelanggan (hanya localStorage, tanpa server/database) ---
  function sanitizeProfile(raw) {
    if (!raw || typeof raw !== "object") return null;
    const str = (val, max) => (typeof val === "string" ? val.trim().slice(0, max) : "");
    const name = str(raw.name, 60);
    const whatsapp = str(raw.whatsapp, 20);
    if (!name || !whatsapp) return null;

    const email = str(raw.email, 100);
    const emailValid = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const checkoutCfg = getCheckoutConfig();
    const provinces = Array.isArray(checkoutCfg.provinces) ? checkoutCfg.provinces : [];
    const provinceRaw = str(raw.province, 60);
    const provinceValid = provinces.some((p) => p.name === provinceRaw) ? provinceRaw : "";

    const postalRaw = str(raw.postalCode, 5);

    return {
      name: name,
      email: emailValid ? email : "",
      whatsapp: whatsapp,
      province: provinceValid,
      city: str(raw.city, 60),
      district: str(raw.district, 60),
      postalCode: /^\d{5}$/.test(postalRaw) ? postalRaw : "",
      fullAddress: str(raw.fullAddress, 200),
      landmark: str(raw.landmark, 100),
      updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : new Date().toISOString()
    };
  }

  function getProfile() {
    try {
      const keys = getStorageKeys();
      const raw = JSON.parse(localStorage.getItem(keys.profile));
      return sanitizeProfile(raw);
    } catch {
      return null;
    }
  }

  function saveProfile(raw) {
    const clean = sanitizeProfile(raw);
    if (!clean) return null;
    const keys = getStorageKeys();
    localStorage.setItem(keys.profile, JSON.stringify(clean));
    window.dispatchEvent(new CustomEvent("giribatik:profile-updated"));
    return clean;
  }

  // --- Operasi Wishlist ---
  function toggleWishlist(productId) {
    if (!findProductById(productId)) return;
    const list = getWishlist();
    const idx = list.indexOf(productId);
    if (idx > -1) {
      list.splice(idx, 1);
    } else {
      list.push(productId);
    }
    saveWishlist(list);
  }

  function syncWishlistButtons() {
    const list = getWishlist();
    document.querySelectorAll("[data-wish-id]").forEach((btn) => {
      const id = btn.getAttribute("data-wish-id");
      const active = list.includes(id);
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      if (btn.classList.contains("btn-outline")) {
        btn.innerHTML = active ? "&#9829; Tersimpan di Favorit" : "&#9825; Favorit";
      }
    });
  }

  // --- Badge Header ---
  function updateBadges() {
    const cart = getCart();
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const cartBadge = document.getElementById("cart-badge");
    if (cartBadge) {
      cartBadge.textContent = totalQty;
      cartBadge.classList.toggle("visible", totalQty > 0);
    }

    const wish = getWishlist();
    const wishBadge = document.getElementById("wish-badge");
    if (wishBadge) {
      wishBadge.textContent = wish.length;
      wishBadge.classList.toggle("visible", wish.length > 0);
    }
  }

  // --- Render Drawer Keranjang & Wishlist ---
  function renderCartDrawer() {
    const body = document.getElementById("cart-drawer-body");
    const totalEl = document.getElementById("cart-subtotal");
    const checkoutBtn = document.getElementById("cart-checkout-btn");
    if (!body) return;

    const cart = getCart();
    if (cart.length === 0) {
      body.innerHTML = `
        <div style="text-align:center; padding: 3rem 1rem; color: var(--text-muted);">
          <p style="font-family: var(--font-serif); font-size: 1.35rem; color: var(--text-main); margin-bottom: 0.4rem;">Tas Belanja Masih Kosong</p>
          <p style="font-size: 0.88rem; margin-bottom: 1.5rem;">Temukan busana dan kain batik tulis otentik pilihan Anda.</p>
          <a href="koleksi.html" class="btn btn-primary btn-sm">Jelajahi Koleksi</a>
        </div>
      `;
      if (totalEl) totalEl.textContent = formatRupiah(0);
      if (checkoutBtn) checkoutBtn.style.display = "none";
      return;
    }

    let subtotal = 0;
    body.innerHTML = cart
      .map((item, index) => {
        const lineTotal = item.price * item.qty;
        subtotal += lineTotal;
        const safeId = encodeURIComponent(item.id);
        const safeImg = escapeHTML(item.image);
        const safeName = escapeHTML(item.name);
        const safeSize = escapeHTML(item.size);
        const safePrice = escapeHTML(formatRupiah(item.price));
        const sizeAttrs = getImageSizeAttrs(item.image);

        return `
          <div class="cart-item">
            <img src="${safeImg}" alt="${safeName}" ${sizeAttrs}>
            <div class="cart-item-info">
              <a href="produk.html?id=${safeId}" style="font-family: var(--font-serif); font-size: 1.05rem; font-weight: 600;">${safeName}</a>
              <span style="font-size: 0.78rem; color: var(--text-muted);">Varian / Ukuran: ${safeSize}</span>
              <span style="font-size: 0.85rem; font-weight: 600; color: var(--primary);">${safePrice}</span>
              <div class="cart-qty-row">
                <div class="qty-control">
                  <button type="button" data-cart-action="dec" data-cart-index="${index}" aria-label="Kurangi jumlah">&#8722;</button>
                  <span>${Number(item.qty)}</span>
                  <button type="button" data-cart-action="inc" data-cart-index="${index}" aria-label="Tambah jumlah">+</button>
                </div>
                <button type="button" data-cart-action="remove" data-cart-index="${index}" style="font-size: 0.75rem; color: var(--danger); text-decoration: underline;">Hapus</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    if (totalEl) totalEl.textContent = formatRupiah(subtotal);
    if (checkoutBtn) {
      checkoutBtn.style.display = "inline-flex";
      checkoutBtn.setAttribute("href", "checkout.html");
    }
  }

  function renderWishlistDrawer() {
    const body = document.getElementById("wish-drawer-body");
    if (!body) return;
    const list = getWishlist();
    const products = window.GIRIBATIK_PRODUCTS || [];
    const items = products.filter((p) => list.includes(p.id));

    if (items.length === 0) {
      body.innerHTML = `
        <div style="text-align:center; padding: 3rem 1rem; color: var(--text-muted);">
          <p style="font-family: var(--font-serif); font-size: 1.35rem; color: var(--text-main); margin-bottom: 0.4rem;">Belum Ada Favorit</p>
          <p style="font-size: 0.88rem; margin-bottom: 1.5rem;">Klik ikon hati pada produk untuk menyimpannya di sini.</p>
          <a href="koleksi.html" class="btn btn-outline btn-sm">Lihat Katalog</a>
        </div>
      `;
      return;
    }

    body.innerHTML = items
      .map((p) => {
        const safeId = escapeHTML(p.id);
        const encodedId = encodeURIComponent(p.id);
        const safeImg = escapeHTML(p.image);
        const safeName = escapeHTML(p.name);
        const safeFabric = escapeHTML(p.fabric);
        const safePrice = escapeHTML(formatRupiah(p.price));
        const sizeAttrs = getImageSizeAttrs(p.image);
        const sizes = Array.isArray(p.sizes) ? p.sizes : [];
        const hasMultiSizes = sizes.length > 1;
        const sizeSectionHTML =
          sizes.length > 0
            ? `
              <div style="margin-top: 0.35rem;">
                <span style="font-size: 0.72rem; color: var(--text-muted);">${hasMultiSizes ? "Pilih ukuran:" : "Ukuran:"}</span>
                <div class="wish-size-group" role="group" aria-label="Pilihan ukuran ${safeName}">
                  ${sizes
                    .map((sz) => {
                      const isOnlyOne = !hasMultiSizes;
                      return `<button type="button" class="wish-size-btn${isOnlyOne ? " active" : ""}" data-wish-size="${escapeHTML(sz)}" aria-pressed="${isOnlyOne ? "true" : "false"}">${escapeHTML(sz)}</button>`;
                    })
                    .join("")}
                </div>
              </div>
            `
            : "";

        return `
          <div class="cart-item" data-wish-item="${safeId}">
            <img src="${safeImg}" alt="${safeName}" ${sizeAttrs}>
            <div class="cart-item-info">
              <a href="produk.html?id=${encodedId}" style="font-family: var(--font-serif); font-size: 1.05rem; font-weight: 600;">${safeName}</a>
              <span style="font-size: 0.78rem; color: var(--text-muted);">${safeFabric}</span>
              <span style="font-size: 0.88rem; font-weight: 600; color: var(--primary);">${safePrice}</span>
              ${sizeSectionHTML}
              <div class="wish-controls-row">
                <div class="qty-control">
                  <button type="button" data-wish-qty="dec" aria-label="Kurangi jumlah ${safeName}" disabled>&#8722;</button>
                  <span data-wish-qty-val>1</span>
                  <button type="button" data-wish-qty="inc" aria-label="Tambah jumlah ${safeName}">+</button>
                </div>
                <button type="button" class="btn btn-primary btn-sm" style="padding: 0.4rem 0.78rem; font-size: 0.72rem;" data-wish-add="${safeId}">Tambah ke Tas</button>
                <button type="button" style="font-size: 0.75rem; color: var(--text-muted); text-decoration: underline;" data-wish-toggle="${safeId}">Hapus</button>
              </div>
              <p class="wish-inline-msg" data-wish-msg aria-live="polite"></p>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // --- Kontrol Drawer, Overlay, & Focus Trap ---
  let activeOverlay = null;
  let lastTriggerEl = null;

  function getFocusableElements(container) {
    if (!container) return [];
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null && !el.hasAttribute("hidden"));
  }

  function syncTriggerAria(openId) {
    document.querySelectorAll("[aria-controls]").forEach((btn) => {
      const targetId = btn.getAttribute("aria-controls");
      btn.setAttribute("aria-expanded", targetId === openId ? "true" : "false");
    });
  }

  function closeAllOverlays(restoreFocus = true) {
    const backdrop = document.getElementById("drawer-backdrop");
    if (backdrop) backdrop.classList.remove("open");

    document.querySelectorAll(".side-drawer, .search-overlay").forEach((el) => {
      el.classList.remove("open");
      el.setAttribute("aria-hidden", "true");
      el.setAttribute("inert", "");
    });

    syncTriggerAria(null);
    activeOverlay = null;

    if (restoreFocus && lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
      lastTriggerEl = null;
    }
  }

  function openDrawer(id, triggerEl = null) {
    closeAllOverlays(false);
    const backdrop = document.getElementById("drawer-backdrop");
    const target = document.getElementById(id);
    if (!target) return;

    lastTriggerEl = triggerEl || document.activeElement;
    if (backdrop) backdrop.classList.add("open");

    target.removeAttribute("inert");
    target.setAttribute("aria-hidden", "false");
    target.classList.add("open");
    activeOverlay = target;
    syncTriggerAria(id);

    setTimeout(() => {
      const preferred =
        id === "search-overlay"
          ? document.getElementById("global-search-input")
          : getFocusableElements(target)[0];
      if (preferred && typeof preferred.focus === "function") {
        preferred.focus();
      }
    }, 60);
  }

  function handleFocusTrap(e) {
    if (!activeOverlay || e.key !== "Tab") return;
    const focusables = getFocusableElements(activeOverlay);
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  // --- Builder Kartu Produk Bersama ---
  function buildProductCard(product) {
    const wishActive = getWishlist().includes(product.id) ? "active" : "";
    const wishPressed = wishActive ? "true" : "false";
    const badgeClass = product.originalPrice ? "product-badge badge-promo" : "product-badge";
    const badgeHTML = product.badge ? `<span class="${badgeClass}">${escapeHTML(product.badge)}</span>` : "";
    const oldPriceHTML = product.originalPrice
      ? `<span class="price-old">${escapeHTML(window.formatRupiah(product.originalPrice))}</span>`
      : "";

    const safeId = escapeHTML(product.id);
    const encodedId = encodeURIComponent(product.id);
    const safeImg = escapeHTML(product.image);
    const safeName = escapeHTML(product.name);
    const safeCat = escapeHTML(product.categoryLabel);
    const safeFabric = escapeHTML(product.fabric);
    const safePrice = escapeHTML(window.formatRupiah(product.price));
    const sizeAttrs = getImageSizeAttrs(product.image);
    const mediaCfg = getConfig().media || {};
    const tryOnEnabled = Boolean(mediaCfg.tryOn && mediaCfg.tryOn.enabled === true);
    const hasTryOnVideo = Boolean(tryOnEnabled && product.tryOn && product.tryOn.video);
    const posterAttr =
      hasTryOnVideo && product.tryOn.poster ? ` poster="${escapeHTML(product.tryOn.poster)}"` : "";
    const tryOnVideoHTML = hasTryOnVideo
      ? `<video class="product-card-video" data-tryon-src="${escapeHTML(product.tryOn.video)}"${posterAttr} muted loop playsinline preload="none" aria-hidden="true"></video>`
      : "";

    return `
      <article class="product-card${hasTryOnVideo ? " has-tryon" : ""}">
        <div class="product-media">
          <a href="produk.html?id=${encodedId}">
            <img src="${safeImg}" alt="${safeName}" ${sizeAttrs} loading="lazy">
            ${tryOnVideoHTML}
          </a>
          ${badgeHTML}
          <button type="button" class="product-wish-btn ${wishActive}" data-wish-id="${safeId}" data-wish-toggle="${safeId}" aria-pressed="${wishPressed}" title="Simpan ke Favorit" aria-label="Simpan ${safeName} ke Favorit">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
          <div class="product-quick-actions">
            <button type="button" class="quick-add-btn" data-add-cart="${safeId}">+ Tambah ke Tas</button>
          </div>
        </div>
        <div class="product-info">
          <span class="product-meta">${safeCat}</span>
          <a href="produk.html?id=${encodedId}" class="product-title">${safeName}</a>
          <span class="product-fabric">${safeFabric}</span>
          <div class="product-price-row">
            <span class="price-current">${safePrice}</span>
            ${oldPriceHTML}
          </div>
        </div>
      </article>
    `;
  }

  // --- Pencarian Global ---
  function initSearch() {
    const input = document.getElementById("global-search-input");
    const preview = document.getElementById("global-search-results");
    const form = document.getElementById("global-search-form");
    if (!input || !preview) return;

    const renderPreview = (q) => {
      const term = q.trim().toLowerCase();
      const products = window.GIRIBATIK_PRODUCTS || [];
      const matches = term
        ? products.filter(
            (p) =>
              p.name.toLowerCase().includes(term) ||
              p.categoryLabel.toLowerCase().includes(term) ||
              p.fabric.toLowerCase().includes(term) ||
              p.occasion.toLowerCase().includes(term)
          )
        : products.slice(0, 4);

      if (matches.length === 0) {
        preview.innerHTML = `<p style="font-size:0.88rem; color: var(--text-muted);">Tidak ada motif atau busana yang cocok dengan &ldquo;${escapeHTML(q.trim())}&rdquo;.</p>`;
        return;
      }

      preview.innerHTML = matches
        .slice(0, 4)
        .map((p) => {
          const encodedId = encodeURIComponent(p.id);
          const safeImg = escapeHTML(p.image);
          const safeName = escapeHTML(p.name);
          const safePrice = escapeHTML(window.formatRupiah(p.price));
          const sizeAttrs = getImageSizeAttrs(p.image);

          return `
            <a href="produk.html?id=${encodedId}" class="search-mini-card">
              <img src="${safeImg}" alt="${safeName}" ${sizeAttrs}>
              <div>
                <div style="font-family: var(--font-serif); font-weight: 600; font-size: 0.98rem;">${safeName}</div>
                <div style="font-size: 0.78rem; color: var(--primary); font-weight: 600;">${safePrice}</div>
              </div>
            </a>
          `;
        })
        .join("");
    };

    input.addEventListener("input", () => renderPreview(input.value));
    input.addEventListener("focus", () => renderPreview(input.value));

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = encodeURIComponent(input.value.trim());
        window.location.href = q ? `koleksi.html?q=${q}` : "koleksi.html";
      });
    }
  }

  // --- Event Delegation & UI Umum ---
  function initCommonUI() {
    const backdrop = document.getElementById("drawer-backdrop");
    if (backdrop) backdrop.addEventListener("click", () => closeAllOverlays(true));

    document.querySelectorAll("[data-close-overlay]").forEach((btn) => {
      btn.addEventListener("click", () => closeAllOverlays(true));
    });

    const btnOpenCart = document.getElementById("btn-open-cart");
    if (btnOpenCart) {
      btnOpenCart.addEventListener("click", (e) => openDrawer("cart-drawer", e.currentTarget));
    }

    const btnOpenWish = document.getElementById("btn-open-wish");
    if (btnOpenWish) {
      btnOpenWish.addEventListener("click", (e) => openDrawer("wish-drawer", e.currentTarget));
    }

    const btnOpenMenu = document.getElementById("btn-open-menu");
    if (btnOpenMenu) {
      btnOpenMenu.addEventListener("click", (e) => openDrawer("mobile-nav-drawer", e.currentTarget));
    }

    const btnOpenSearch = document.getElementById("btn-open-search");
    if (btnOpenSearch) {
      btnOpenSearch.addEventListener("click", (e) => openDrawer("search-overlay", e.currentTarget));
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && activeOverlay) {
        closeAllOverlays(true);
      } else {
        handleFocusTrap(e);
      }
    });

    // Delegasi tombol keranjang & wishlist agar aman tanpa inline onclick
    document.addEventListener("click", (e) => {
      const addBtn = e.target.closest("[data-add-cart]");
      if (addBtn) {
        addToCart(addBtn.getAttribute("data-add-cart"), null, 1, addBtn);
        return;
      }

      const wishSizeBtn = e.target.closest("[data-wish-size]");
      if (wishSizeBtn) {
        const card = wishSizeBtn.closest("[data-wish-item]");
        if (!card) return;
        card.querySelectorAll("[data-wish-size]").forEach((btn) => {
          const isMatch = btn === wishSizeBtn;
          btn.classList.toggle("active", isMatch);
          btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
        });
        const msgEl = card.querySelector("[data-wish-msg]");
        if (msgEl) {
          msgEl.className = "wish-inline-msg";
          msgEl.textContent = "";
        }
        return;
      }

      const wishQtyBtn = e.target.closest("[data-wish-qty]");
      if (wishQtyBtn) {
        const card = wishQtyBtn.closest("[data-wish-item]");
        if (!card) return;
        const valEl = card.querySelector("[data-wish-qty-val]");
        const decBtn = card.querySelector('[data-wish-qty="dec"]');
        const incBtn = card.querySelector('[data-wish-qty="inc"]');
        if (!valEl) return;

        const bounds = getQtyBounds();
        let currentQty = parseInt(valEl.textContent, 10);
        if (!Number.isInteger(currentQty) || currentQty < bounds.min) currentQty = bounds.min;

        const dir = wishQtyBtn.getAttribute("data-wish-qty");
        if (dir === "inc" && currentQty < bounds.max) currentQty++;
        if (dir === "dec" && currentQty > bounds.min) currentQty--;

        valEl.textContent = String(currentQty);
        if (decBtn) decBtn.disabled = currentQty <= bounds.min;
        if (incBtn) incBtn.disabled = currentQty >= bounds.max;
        return;
      }

      const wishAddBtn = e.target.closest("[data-wish-add]");
      if (wishAddBtn) {
        const card = wishAddBtn.closest("[data-wish-item]");
        const productId = wishAddBtn.getAttribute("data-wish-add");
        const product = findProductById(productId);
        if (!card || !product) return;

        const msgEl = card.querySelector("[data-wish-msg]");
        const valEl = card.querySelector("[data-wish-qty-val]");
        const decBtn = card.querySelector('[data-wish-qty="dec"]');
        const incBtn = card.querySelector('[data-wish-qty="inc"]');
        const bounds = getQtyBounds();

        const sizes = Array.isArray(product.sizes) ? product.sizes : [];
        let chosenSize = "All Size";
        if (sizes.length > 0) {
          const activeSizeBtn = card.querySelector("[data-wish-size].active");
          if (!activeSizeBtn) {
            if (msgEl) {
              msgEl.className = "wish-inline-msg is-error";
              msgEl.textContent = "Pilih ukuran terlebih dahulu.";
            }
            return;
          }
          chosenSize = activeSizeBtn.getAttribute("data-wish-size");
        }

        let reqQty = valEl ? parseInt(valEl.textContent, 10) : bounds.min;
        if (!Number.isInteger(reqQty) || reqQty < bounds.min) reqQty = bounds.min;
        if (reqQty > bounds.max) reqQty = bounds.max;

        const cart = getCart();
        const existingItem = cart.find((item) => item.id === product.id && item.size === chosenSize);
        const existingQty = existingItem ? existingItem.qty : 0;

        if (existingQty >= bounds.max) {
          if (msgEl) {
            msgEl.className = "wish-inline-msg is-error";
            msgEl.textContent = `Jumlah varian "${chosenSize}" di tas belanja sudah maksimal (${bounds.max}).`;
          }
          return;
        }

        const clampedAdd = Math.min(reqQty, bounds.max - existingQty);
        const wasClamped = existingQty + reqQty > bounds.max;

        addToCart(product.id, chosenSize, clampedAdd, null);

        const defaultLabel = wishAddBtn.dataset.defaultLabel || "Tambah ke Tas";
        wishAddBtn.dataset.defaultLabel = defaultLabel;
        wishAddBtn.textContent = `✓ Ditambahkan (${clampedAdd})`;
        clearTimeout(wishAddBtn._wishResetTimer);
        wishAddBtn._wishResetTimer = setTimeout(() => {
          wishAddBtn.textContent = defaultLabel;
        }, 2000);

        if (valEl) valEl.textContent = String(bounds.min);
        if (decBtn) decBtn.disabled = true;
        if (incBtn) incBtn.disabled = false;

        if (msgEl) {
          if (wasClamped) {
            msgEl.className = "wish-inline-msg is-warn";
            msgEl.textContent = `Total varian ini di tas dijepit ke maksimal ${bounds.max} pcs (+${clampedAdd} ditambahkan).`;
          } else {
            msgEl.className = "wish-inline-msg";
            msgEl.textContent = "";
          }
        }
        return;
      }

      const wishBtn = e.target.closest("[data-wish-toggle]");
      if (wishBtn) {
        toggleWishlist(wishBtn.getAttribute("data-wish-toggle"));
        return;
      }

      const cartActionBtn = e.target.closest("[data-cart-action]");
      if (cartActionBtn) {
        const idx = Number(cartActionBtn.getAttribute("data-cart-index"));
        const action = cartActionBtn.getAttribute("data-cart-action");
        if (action === "dec") updateCartQty(idx, -1);
        else if (action === "inc") updateCartQty(idx, 1);
        else if (action === "remove") removeCartItem(idx);
      }
    });

    const backTop = document.getElementById("back-to-top");
    if (backTop) {
      window.addEventListener("scroll", () => {
        backTop.classList.toggle("visible", window.scrollY > 420);
      });
      backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    }
  }

  // --- Try-On Video pada Kartu Produk (Hover Desktop & Viewport Touch) ---
  function initCardTryOn() {
    const mediaCfg = getConfig().media || {};
    if (!(mediaCfg.tryOn && mediaCfg.tryOn.enabled === true)) return;

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const saveData = Boolean(conn && conn.saveData);
    if (prefersReducedMotion || saveData) return;

    const hasHover =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let activeCard = null;
    const touchRatios = new Map();

    function getVideo(card) {
      return card ? card.querySelector(".product-card-video[data-tryon-src]") : null;
    }

    function ensureVideoSrc(video) {
      if (!video || video.dataset.tryonFailed === "1") return false;
      if (!video.getAttribute("src")) {
        const src = video.getAttribute("data-tryon-src");
        if (!src) return false;
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute("preload", "auto");
        video.setAttribute("src", src);
        video.load();
      }
      return true;
    }

    function stopCardVideo(card) {
      if (!card) return;
      card._tryonWanted = false;
      card.classList.remove("is-tryon-playing");
      const video = getVideo(card);
      if (video) {
        try {
          video.pause();
          if (video.readyState >= 1) video.currentTime = 0;
        } catch {}
      }
      if (activeCard === card) activeCard = null;
    }

    function startCardVideo(card) {
      const video = getVideo(card);
      if (!video || !ensureVideoSrc(video)) return;
      if (activeCard && activeCard !== card) {
        stopCardVideo(activeCard);
      }
      card._tryonWanted = true;
      activeCard = card;

      const revealIfWanted = () => {
        if (card._tryonWanted && video.dataset.tryonFailed !== "1") {
          card.classList.add("is-tryon-playing");
        } else {
          stopCardVideo(card);
        }
      };

      if (video.readyState >= 2) {
        revealIfWanted();
      }
      video.play().then(revealIfWanted).catch(() => {
        if (!card._tryonWanted) stopCardVideo(card);
      });
    }

    let touchPreloadObserver = null;
    let touchPlayObserver = null;

    function pickBestTouchCard() {
      if (document.hidden) return;
      let bestCard = null;
      let bestScore = -1;
      touchRatios.forEach((ratio, card) => {
        if (!card.isConnected || ratio < 0.6) return;
        const vid = getVideo(card);
        if (!vid || vid.dataset.tryonFailed === "1") return;
        if (ratio > bestScore) {
          bestScore = ratio;
          bestCard = card;
        }
      });

      if (bestCard) {
        if (activeCard !== bestCard) startCardVideo(bestCard);
      } else if (activeCard) {
        stopCardVideo(activeCard);
      }
    }

    if (!hasHover && "IntersectionObserver" in window) {
      touchPreloadObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const vid = getVideo(entry.target);
            if (vid) ensureVideoSrc(vid);
            touchPreloadObserver.unobserve(entry.target);
          });
        },
        { rootMargin: "180px 0px", threshold: 0.01 }
      );

      touchPlayObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.target.isConnected) {
              touchRatios.delete(entry.target);
              return;
            }
            touchRatios.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0);
          });
          pickBestTouchCard();
        },
        { threshold: [0, 0.3, 0.6, 0.85] }
      );
    }

    function bindCard(card) {
      if (!card || card.dataset.tryonBound === "1") return;
      const video = getVideo(card);
      if (!video) return;
      card.dataset.tryonBound = "1";

      video.addEventListener("loadeddata", () => {
        if (card._tryonWanted) card.classList.add("is-tryon-playing");
      });
      video.addEventListener("playing", () => {
        if (card._tryonWanted) card.classList.add("is-tryon-playing");
      });
      video.addEventListener("error", () => {
        video.dataset.tryonFailed = "1";
        stopCardVideo(card);
      });

      if (hasHover) {
        card.addEventListener("pointerenter", (e) => {
          if (e.pointerType === "touch") return;
          startCardVideo(card);
        });
        card.addEventListener("pointerleave", (e) => {
          if (e.pointerType === "touch") return;
          stopCardVideo(card);
        });
      } else if (touchPreloadObserver && touchPlayObserver) {
        touchRatios.set(card, 0);
        touchPreloadObserver.observe(card);
        touchPlayObserver.observe(card);
      }
    }

    function scanCards() {
      document.querySelectorAll(".product-card.has-tryon").forEach(bindCard);
    }

    scanCards();

    const mainEl = document.querySelector("main");
    if (mainEl && "MutationObserver" in window) {
      const mo = new MutationObserver(() => scanCards());
      mo.observe(mainEl, { childList: true, subtree: true });
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && activeCard) {
        stopCardVideo(activeCard);
      } else if (!document.hidden && !hasHover) {
        pickBestTouchCard();
      }
    });
  }

  // --- AOS (Animate On Scroll) Gaya Fade ---
  function initScrollAOS() {
    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || !("IntersectionObserver" in window)) return;

    const autoTargetsSelector = [
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .section-head-row",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .section-head-center",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .story-two-col > div",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .logo-meaning-grid > div",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .home-cta-panel",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .promo-video-frame",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .category-tile",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .product-card",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .pillar-card",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .value-card",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .logo-element-card",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .stat-card",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .process-step-card",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .service-card",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .contact-channel-card",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .contact-form-block",
      "main > section:not(.hero-slider):not(.page-banner):not([hidden]) .faq-item",
      "[data-aos]"
    ].join(", ");

    const reveal = (el) => {
      if (!el || el.classList.contains("aos-animate")) return;
      el.classList.add("aos-animate");
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.96) {
            reveal(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
    );

    let batchSeq = 0;

    function registerElement(el) {
      if (!el || el.dataset.aosBound === "1") return;
      if (el.closest(".hero-slider, .page-banner, #site-header, #site-overlays, #c-complaint-flow")) return;
      const hiddenParent = el.closest("[hidden]");
      if (hiddenParent) return;

      el.dataset.aosBound = "1";
      if (!el.hasAttribute("data-aos")) {
        el.setAttribute("data-aos", "fade-up");
      }

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      const alreadyVisibleOrPassed = rect.top < vh * 0.94;

      if (alreadyVisibleOrPassed) {
        el.classList.add("aos-ready", "aos-animate");
        return;
      }

      const parentGrid = el.parentElement;
      let staggerIndex = 0;
      if (parentGrid) {
        const siblings = Array.from(parentGrid.children).filter((c) => !c.hidden);
        const idx = siblings.indexOf(el);
        staggerIndex = idx >= 0 ? idx % 4 : batchSeq++ % 4;
      }
      el.style.setProperty("--aos-delay", `${staggerIndex * 65}ms`);
      el.classList.add("aos-ready");
      observer.observe(el);
    }

    function scanAOS() {
      document.querySelectorAll(autoTargetsSelector).forEach(registerElement);
    }

    scanAOS();

    const mainEl = document.querySelector("main");
    if (mainEl && "MutationObserver" in window) {
      let moTimer = 0;
      const mo = new MutationObserver(() => {
        clearTimeout(moTimer);
        moTimer = setTimeout(scanAOS, 40);
      });
      mo.observe(mainEl, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["hidden"]
      });
    }

    window.addEventListener(
      "scroll",
      () => {
        const vh = window.innerHeight || document.documentElement.clientHeight || 800;
        document.querySelectorAll("[data-aos].aos-ready:not(.aos-animate)").forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.top < vh * 0.96) {
            reveal(el);
            observer.unobserve(el);
          }
        });
      },
      { passive: true }
    );
  }

  // API Publik
  window.buildOrderWhatsAppMessage = buildOrderWhatsAppMessage;
  window.GiriApp = {
    addToCart,
    updateCartQty,
    removeCartItem,
    clearCart,
    toggleWishlist,
    syncWishlistButtons,
    buildProductCard,
    escapeHTML,
    formatRupiah,
    openDrawer,
    closeAllOverlays,
    getCart,
    getWishlist,
    calculateShipping,
    generateOrderCode,
    buildOrderWhatsAppMessage,
    buildOrderWhatsAppUrl,
    saveLastOrder,
    getLastOrder,
    getOrderHistory,
    sanitizeStoredOrder,
    getProfile,
    saveProfile,
    sanitizeProfile
  };

  document.addEventListener("DOMContentLoaded", () => {
    updateBadges();
    renderCartDrawer();
    renderWishlistDrawer();
    syncWishlistButtons();
    initSearch();
    initCommonUI();
    initCardTryOn();
    initScrollAOS();
  });
})();
