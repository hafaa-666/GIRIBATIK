/* ==========================================================================
   GIRI BATIK — GLOBAL APP CONTROLLER (assets/js/app.js)
   Menangani Navigasi Aktif, Drawer Keranjang (Cart), Wishlist, Pencarian,
   dan Komponen Kartu Produk agar konsisten di seluruh halaman HTML terpisah
   ========================================================================== */

(function () {
  const CART_KEY = "giribatik_cart_v2";
  const WISH_KEY = "giribatik_wish_v2";
  const WHATSAPP_NUMBER = "6285181666986";

  // --- State Persistence ---
  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateBadges();
    renderCartDrawer();
  }

  function getWishlist() {
    try {
      return JSON.parse(localStorage.getItem(WISH_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveWishlist(list) {
    localStorage.setItem(WISH_KEY, JSON.stringify(list));
    updateBadges();
    renderWishlistDrawer();
    syncWishlistButtons();
  }

  // --- Toast Notification ---
  function showToast(message) {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2800);
  }

  // --- Cart Operations ---
  function addToCart(productId, size = null, qty = 1, triggerBtn = null) {
    const products = window.GIRIBATIK_PRODUCTS || [];
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const chosenSize = size || (product.sizes && product.sizes[0]) || "All Size";
    const cart = getCart();
    const existing = cart.find((item) => item.id === productId && item.size === chosenSize);

    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        size: chosenSize,
        qty: qty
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
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
    saveCart(cart);
  }

  function removeCartItem(index) {
    const cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
  }

  // --- Wishlist Operations ---
  function toggleWishlist(productId) {
    const products = window.GIRIBATIK_PRODUCTS || [];
    const product = products.find((p) => p.id === productId);
    const list = getWishlist();
    const idx = list.indexOf(productId);

    if (idx > -1) {
      list.splice(idx, 1);
      if (product) showToast(`"${product.name}" dihapus dari favorit.`);
    } else {
      list.push(productId);
      if (product) showToast(`"${product.name}" disimpan ke favorit.`);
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
    });
  }

  // --- Badges ---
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

  // --- Render Drawers ---
  function renderCartDrawer() {
    const body = document.getElementById("cart-drawer-body");
    const totalEl = document.getElementById("cart-subtotal");
    const waBtn = document.getElementById("cart-wa-checkout");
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
      if (totalEl) totalEl.textContent = "Rp 0";
      if (waBtn) waBtn.style.display = "none";
      return;
    }

    let subtotal = 0;
    body.innerHTML = cart
      .map((item, index) => {
        const lineTotal = item.price * item.qty;
        subtotal += lineTotal;
        return `
          <div class="cart-item">
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-info">
              <a href="produk.html?id=${item.id}" style="font-family: var(--font-serif); font-size: 1.05rem; font-weight: 600;">${item.name}</a>
              <span style="font-size: 0.78rem; color: var(--text-muted);">Varian / Ukuran: ${item.size}</span>
              <span style="font-size: 0.85rem; font-weight: 600; color: var(--primary);">${window.formatRupiah(item.price)}</span>
              <div class="cart-qty-row">
                <div class="qty-control">
                  <button type="button" onclick="GiriApp.updateCartQty(${index}, -1)" aria-label="Kurangi jumlah">−</button>
                  <span>${item.qty}</span>
                  <button type="button" onclick="GiriApp.updateCartQty(${index}, 1)" aria-label="Tambah jumlah">+</button>
                </div>
                <button type="button" onclick="GiriApp.removeCartItem(${index})" style="font-size: 0.75rem; color: var(--danger); text-decoration: underline;">Hapus</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    if (totalEl) totalEl.textContent = window.formatRupiah(subtotal);

    if (waBtn) {
      waBtn.style.display = "inline-flex";
      const lines = cart
        .map((i, idx) => `${idx + 1}. ${i.name} (${i.size}) x${i.qty} — ${window.formatRupiah(i.price * i.qty)}`)
        .join("%0A");
      const msg = `Halo%20Giri%20Batik,%20saya%20ingin%20memesan%20koleksi%20berikut:%0A${lines}%0A%0ATotal:%20${encodeURIComponent(window.formatRupiah(subtotal))}`;
      waBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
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
      .map(
        (p) => `
        <div class="cart-item">
          <img src="${p.image}" alt="${p.name}">
          <div class="cart-item-info">
            <a href="produk.html?id=${p.id}" style="font-family: var(--font-serif); font-size: 1.05rem; font-weight: 600;">${p.name}</a>
            <span style="font-size: 0.78rem; color: var(--text-muted);">${p.fabric}</span>
            <span style="font-size: 0.88rem; font-weight: 600; color: var(--primary);">${window.formatRupiah(p.price)}</span>
            <div style="display:flex; gap: 0.6rem; margin-top: 0.4rem;">
              <button type="button" class="btn btn-primary btn-sm" style="padding: 0.38rem 0.75rem; font-size: 0.7rem;" onclick="GiriApp.addToCart('${p.id}', null, 1, this)">+ Tas Belanja</button>
              <button type="button" style="font-size: 0.75rem; color: var(--text-muted); text-decoration: underline;" onclick="GiriApp.toggleWishlist('${p.id}')">Hapus</button>
            </div>
          </div>
        </div>
      `
      )
      .join("");
  }

  // --- Drawer & Overlay Controls ---
  function closeAllOverlays() {
    const backdrop = document.getElementById("drawer-backdrop");
    if (backdrop) backdrop.classList.remove("open");
    document.querySelectorAll(".side-drawer, .search-overlay").forEach((el) => el.classList.remove("open"));
  }

  function openDrawer(id) {
    closeAllOverlays();
    const backdrop = document.getElementById("drawer-backdrop");
    const target = document.getElementById(id);
    if (backdrop) backdrop.classList.add("open");
    if (target) target.classList.add("open");
  }

  // --- Shared Product Card HTML Builder ---
  function buildProductCard(product) {
    const wishActive = getWishlist().includes(product.id) ? "active" : "";
    const badgeClass = product.originalPrice ? "product-badge badge-promo" : "product-badge";
    const badgeHTML = product.badge ? `<span class="${badgeClass}">${product.badge}</span>` : "";
    const oldPriceHTML = product.originalPrice
      ? `<span class="price-old">${window.formatRupiah(product.originalPrice)}</span>`
      : "";

    return `
      <article class="product-card">
        <div class="product-media">
          <a href="produk.html?id=${product.id}">
            <img src="${product.image}" alt="${product.name}" loading="lazy">
          </a>
          ${badgeHTML}
          <button type="button" class="product-wish-btn ${wishActive}" data-wish-id="${product.id}" onclick="GiriApp.toggleWishlist('${product.id}')" title="Simpan ke Favorit" aria-label="Simpan ke Favorit">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
          <div class="product-quick-actions">
            <button type="button" class="quick-add-btn" onclick="GiriApp.addToCart('${product.id}', null, 1, this)">+ Tambah ke Tas</button>
          </div>
        </div>
        <div class="product-info">
          <span class="product-meta">${product.categoryLabel}</span>
          <a href="produk.html?id=${product.id}" class="product-title">${product.name}</a>
          <span class="product-fabric">${product.fabric}</span>
          <div class="product-price-row">
            <span class="price-current">${window.formatRupiah(product.price)}</span>
            ${oldPriceHTML}
          </div>
        </div>
      </article>
    `;
  }

  // --- Global Search ---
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
        preview.innerHTML = `<p style="font-size:0.88rem; color: var(--text-muted);">Tidak ada motif atau busana yang cocok dengan "${q}".</p>`;
        return;
      }

      preview.innerHTML = matches
        .slice(0, 4)
        .map(
          (p) => `
          <a href="produk.html?id=${p.id}" class="search-mini-card">
            <img src="${p.image}" alt="${p.name}">
            <div>
              <div style="font-family: var(--font-serif); font-weight: 600; font-size: 0.98rem;">${p.name}</div>
              <div style="font-size: 0.78rem; color: var(--primary); font-weight: 600;">${window.formatRupiah(p.price)}</div>
            </div>
          </a>
        `
        )
        .join("");
    };

    renderPreview("");
    input.addEventListener("input", () => renderPreview(input.value));

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = encodeURIComponent(input.value.trim());
        window.location.href = q ? `koleksi.html?q=${q}` : "koleksi.html";
      });
    }
  }

  // --- Newsletter & Back to Top ---
  function initCommonUI() {
    const backdrop = document.getElementById("drawer-backdrop");
    if (backdrop) backdrop.addEventListener("click", closeAllOverlays);

    document.querySelectorAll("[data-close-overlay]").forEach((btn) => {
      btn.addEventListener("click", closeAllOverlays);
    });

    const btnOpenCart = document.getElementById("btn-open-cart");
    if (btnOpenCart) btnOpenCart.addEventListener("click", () => openDrawer("cart-drawer"));

    const btnOpenWish = document.getElementById("btn-open-wish");
    if (btnOpenWish) btnOpenWish.addEventListener("click", () => openDrawer("wish-drawer"));

    const btnOpenMenu = document.getElementById("btn-open-menu");
    if (btnOpenMenu) btnOpenMenu.addEventListener("click", () => openDrawer("mobile-nav-drawer"));

    const btnOpenSearch = document.getElementById("btn-open-search");
    if (btnOpenSearch) {
      btnOpenSearch.addEventListener("click", () => {
        openDrawer("search-overlay");
        setTimeout(() => {
          const input = document.getElementById("global-search-input");
          if (input) input.focus();
        }, 120);
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllOverlays();
    });

    const newsletterForm = document.getElementById("footer-newsletter-form");
    if (newsletterForm) {
      newsletterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const emailInput = newsletterForm.querySelector("input[type='email']");
        if (emailInput && emailInput.value.trim()) {
          showToast(`Terima kasih! Warta koleksi Giri Batik akan dikirim ke ${emailInput.value.trim()}.`);
          emailInput.value = "";
        }
      });
    }

    const backTop = document.getElementById("back-to-top");
    if (backTop) {
      window.addEventListener("scroll", () => {
        backTop.classList.toggle("visible", window.scrollY > 420);
      });
      backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    }
  }

  // Expose Public API
  window.GiriApp = {
    addToCart,
    updateCartQty,
    removeCartItem,
    toggleWishlist,
    buildProductCard,
    showToast,
    openDrawer,
    closeAllOverlays,
    getCart,
    getWishlist
  };

  document.addEventListener("DOMContentLoaded", () => {
    updateBadges();
    renderCartDrawer();
    renderWishlistDrawer();
    syncWishlistButtons();
    initSearch();
    initCommonUI();
  });
})();
