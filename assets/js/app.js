/* ==========================================================================
   GIRI BATIK — GLOBAL APP CONTROLLER (assets/js/app.js)
   Menangani Drawer Keranjang (Cart), Wishlist, Pencarian, Fokus Aksesibilitas,
   dan Komponen Kartu Produk secara konsisten di seluruh halaman.
   ========================================================================== */

(function () {
  const CART_KEY = "giribatik_cart_v2";
  const WISH_KEY = "giribatik_wish_v2";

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

  function getConfig() {
    return window.GIRIBATIK_CONFIG || {
      whatsappNumber: "6285181666986",
      whatsappUrl: "https://wa.me/6285181666986"
    };
  }

  // --- Penyimpanan State ---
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

  // --- Operasi Keranjang (tanpa popup / drawer otomatis) ---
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

  // --- Operasi Wishlist ---
  function toggleWishlist(productId) {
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
        const safeId = encodeURIComponent(item.id);
        const safeImg = escapeHTML(item.image);
        const safeName = escapeHTML(item.name);
        const safeSize = escapeHTML(item.size);
        const safePrice = escapeHTML(window.formatRupiah(item.price));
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

    if (totalEl) totalEl.textContent = window.formatRupiah(subtotal);

    if (waBtn) {
      const cfg = getConfig();
      waBtn.style.display = "inline-flex";
      const lines = cart
        .map((i, idx) => `${idx + 1}. ${i.name} (${i.size}) x${i.qty} — ${window.formatRupiah(i.price * i.qty)}`)
        .join("\n");
      const msg = `Halo ${cfg.brandName || "Giri Batik"}, saya ingin memesan koleksi berikut:\n${lines}\n\nTotal: ${window.formatRupiah(subtotal)}`;
      waBtn.href = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(msg)}`;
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
        const safePrice = escapeHTML(window.formatRupiah(p.price));
        const sizeAttrs = getImageSizeAttrs(p.image);

        return `
          <div class="cart-item">
            <img src="${safeImg}" alt="${safeName}" ${sizeAttrs}>
            <div class="cart-item-info">
              <a href="produk.html?id=${encodedId}" style="font-family: var(--font-serif); font-size: 1.05rem; font-weight: 600;">${safeName}</a>
              <span style="font-size: 0.78rem; color: var(--text-muted);">${safeFabric}</span>
              <span style="font-size: 0.88rem; font-weight: 600; color: var(--primary);">${safePrice}</span>
              <div style="display:flex; gap: 0.6rem; margin-top: 0.4rem;">
                <button type="button" class="btn btn-primary btn-sm" style="padding: 0.38rem 0.75rem; font-size: 0.7rem;" data-add-cart="${safeId}">+ Tas Belanja</button>
                <button type="button" style="font-size: 0.75rem; color: var(--text-muted); text-decoration: underline;" data-wish-toggle="${safeId}">Hapus</button>
              </div>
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

    return `
      <article class="product-card">
        <div class="product-media">
          <a href="produk.html?id=${encodedId}">
            <img src="${safeImg}" alt="${safeName}" ${sizeAttrs} loading="lazy">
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

  // API Publik
  window.GiriApp = {
    addToCart,
    updateCartQty,
    removeCartItem,
    toggleWishlist,
    buildProductCard,
    escapeHTML,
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
