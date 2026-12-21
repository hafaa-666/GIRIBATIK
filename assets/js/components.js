/* ==========================================================================
   GIRI BATIK — KOMPONEN UI BERSAMA & HELPER KEAMANAN (assets/js/components.js)
   Merender header, footer, dan seluruh drawer/overlay
   dari GIRIBATIK_CONFIG serta menyediakan escapeHTML untuk penyisipan DOM.
   ========================================================================== */

(function () {
  /**
   * Mengamankan string sebelum disisipkan ke innerHTML.
   */
  function escapeHTML(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Mengembalikan atribut width & height berdasarkan peta dimensi gambar.
   */
  function getImageSizeAttrs(src) {
    const cfg = window.GIRIBATIK_CONFIG || {};
    const dims = (cfg.imageDimensions && cfg.imageDimensions[src]) || null;
    if (!dims) return "";
    return `width="${dims.width}" height="${dims.height}"`;
  }

  function renderHeader(cfg, activePage) {
    const el = document.getElementById("site-header");
    if (!el) return;

    const navHTML = (cfg.navItems || [])
      .map((item) => {
        const isActive = item.key === activePage;
        return `<a href="${escapeHTML(item.href)}" class="nav-link${isActive ? " active" : ""}"${isActive ? ' aria-current="page"' : ""}>${escapeHTML(item.label)}</a>`;
      })
      .join("");

    const logoPath = cfg.logoPath || "assets/images/logo-giribatik.png";
    const logoAlt = cfg.logoAlt || `Logo ${cfg.brandName || "Giri Batik"}`;
    const logoAttrs = getImageSizeAttrs(logoPath);

    el.innerHTML = `
      <div class="container header-inner">
        <a href="index.html" class="brand-logo" aria-label="Beranda ${escapeHTML(cfg.brandName)}">
          <img src="${escapeHTML(logoPath)}" alt="${escapeHTML(logoAlt)}" ${logoAttrs} class="brand-logo-img">
          <div class="brand-text">
            <span class="brand-name">${escapeHTML(cfg.brandName)}</span>
            <span class="brand-tagline">${escapeHTML(cfg.cityTagline)}</span>
          </div>
        </a>

        <nav class="main-nav" aria-label="Navigasi Utama">
          ${navHTML}
        </nav>

        <div class="header-actions">
          <button type="button" class="icon-btn" id="btn-open-search" title="Cari Koleksi" aria-label="Cari Koleksi" aria-expanded="false" aria-controls="search-overlay">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>

          <button type="button" class="icon-btn" id="btn-open-wish" title="Koleksi Favorit" aria-label="Koleksi Favorit" aria-expanded="false" aria-controls="wish-drawer">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            <span class="badge-count" id="wish-badge">0</span>
          </button>

          <button type="button" class="icon-btn" id="btn-open-cart" title="Tas Belanja" aria-label="Tas Belanja" aria-expanded="false" aria-controls="cart-drawer">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            <span class="badge-count" id="cart-badge">0</span>
          </button>

          <a href="profile.html" class="icon-btn${activePage === "profil" ? " active" : ""}" id="btn-open-profile" title="Profil Saya" aria-label="Profil Saya"${activePage === "profil" ? ' aria-current="page"' : ""}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </a>

          <button type="button" class="mobile-menu-btn" id="btn-open-menu" aria-label="Buka Menu" aria-expanded="false" aria-controls="mobile-nav-drawer">
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    `;
  }

  function renderFooter(cfg) {
    const el = document.getElementById("site-footer");
    if (!el) return;

    const logoPath = cfg.logoPath || "assets/images/logo-giribatik.png";
    const logoAlt = cfg.logoAlt || `Logo ${cfg.brandName || "Giri Batik"}`;
    const logoAttrs = getImageSizeAttrs(logoPath);

    const mapBlock = cfg.mapEmbedUrl
      ? `
        <div>
          <h4 class="footer-heading">Lokasi Butik</h4>
          <p style="font-size: 0.84rem; color: rgba(250,248,244,0.78);">
            ${escapeHTML(cfg.locationLabel || "Area Tugu Yogyakarta")} &bull; ${escapeHTML(cfg.openingHours || "08.00–16.00 WIB")}
          </p>
          <div class="footer-map-wrap">
            <iframe
              class="footer-map-frame"
              title="Peta Lokasi ${escapeHTML(cfg.locationLabel || "Area Tugu Yogyakarta")}"
              src="${escapeHTML(cfg.mapEmbedUrl)}"
              width="600"
              height="170"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade">
            </iframe>
          </div>
        </div>
      `
      : "";

    const newsletterBlock = cfg.showNewsletter
      ? `
        <div style="margin-top: 1.25rem;">
          <h4 class="footer-heading">Jurnal Wastra</h4>
          <p style="font-size: 0.84rem; color: rgba(250,248,244,0.75);">
            Daftarkan email untuk kabar peluncuran seri terbatas dan undangan pameran.
          </p>
          <form class="footer-newsletter-form" id="footer-newsletter-form">
            <input type="email" placeholder="Email Anda..." required aria-label="Alamat email">
            <button type="submit">Daftar</button>
          </form>
        </div>
      `
      : "";

    el.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <img src="${escapeHTML(logoPath)}" alt="${escapeHTML(logoAlt)}" ${logoAttrs} class="footer-logo-img">
            <h3 style="font-family: var(--font-serif); font-size: 1.65rem; color: #FFFFFF; margin-bottom: 0.65rem;">${escapeHTML(cfg.brandName)}</h3>
            <p style="font-size: 0.88rem; color: rgba(250,248,244,0.75); margin-bottom: 1rem;">
              ${escapeHTML(cfg.footerDescription)}
            </p>
            <p style="font-size: 0.84rem; color: rgba(250,248,244,0.85);">
              <strong>Butik &amp; Galeri:</strong><br>
              ${escapeHTML(cfg.locationLabel)} &bull; ${escapeHTML(cfg.openingDays)}, ${escapeHTML(cfg.openingHours)}<br>
              WhatsApp: <a href="${escapeHTML(cfg.whatsappUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">${escapeHTML(cfg.whatsappDisplay)}</a>
              &bull; Email: <a href="mailto:${escapeHTML(cfg.email)}" style="text-decoration:underline;">${escapeHTML(cfg.email)}</a>
            </p>
          </div>

          <div>
            <h4 class="footer-heading">Koleksi</h4>
            <ul class="footer-links">
              <li><a href="koleksi.html?kategori=pria">Busana Pria</a></li>
              <li><a href="koleksi.html?kategori=wanita">Busana Wanita</a></li>
              <li><a href="koleksi.html?kategori=sarimbit">Sarimbit &amp; Keluarga</a></li>
              <li><a href="koleksi.html?kategori=kain">Kain Tulis &amp; Sutra</a></li>
              <li><a href="koleksi.html?kategori=hampers">Hampers &amp; Gift</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Perusahaan &amp; Layanan</h4>
            <ul class="footer-links">
              <li><a href="tentang.html">Tentang ${escapeHTML(cfg.brandName)}</a></li>
              <li><a href="tentang.html#proses">Proses Membatik</a></li>
              <li><a href="layanan.html">Seragam &amp; Korporat</a></li>
              <li><a href="layanan.html#perawatan">Panduan Perawatan Kain</a></li>
              <li><a href="kontak.html">Lokasi Butik &amp; FAQ</a></li>
              <li><a href="profile.html">Profil Saya</a></li>
            </ul>
          </div>

          <div>
            ${mapBlock}
            ${newsletterBlock}
          </div>
        </div>

        <div class="footer-bottom">
          <div style="display:flex; flex-direction:column; gap:0.25rem;">
            <span>&copy; ${escapeHTML(cfg.copyrightYear)} ${escapeHTML(cfg.brandName)}. Seluruh Hak Cipta Dilindungi.</span>
            <small class="footer-disclaimer">${escapeHTML(cfg.disclaimer)}</small>
          </div>
          <div class="footer-social">
            <a href="${escapeHTML(cfg.instagramUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Instagram ${escapeHTML(cfg.instagramHandle)}" title="Instagram ${escapeHTML(cfg.instagramHandle)}">IG</a>
            <a href="${escapeHTML(cfg.whatsappUrl)}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ${escapeHTML(cfg.whatsappDisplay)}" title="WhatsApp ${escapeHTML(cfg.whatsappDisplay)}">WA</a>
          </div>
        </div>
      </div>
    `;
  }

  function renderOverlays(cfg, activePage) {
    const el = document.getElementById("site-overlays");
    if (!el) return;

    const mobileNavHTML =
      (cfg.navItems || [])
        .map((item) => {
          const isActive = item.key === activePage;
          return `<a href="${escapeHTML(item.href)}" class="mobile-nav-item${isActive ? " active" : ""}"${isActive ? ' aria-current="page"' : ""}>${escapeHTML(item.label)}</a>`;
        })
        .join("") +
      `<a href="profile.html" class="mobile-nav-item${activePage === "profil" ? " active" : ""}"${activePage === "profil" ? ' aria-current="page"' : ""}>Profil Saya</a>`;

    el.innerHTML = `
      <div class="drawer-backdrop" id="drawer-backdrop" aria-hidden="true"></div>

      <div class="search-overlay" id="search-overlay" role="dialog" aria-modal="true" aria-label="Pencarian Koleksi" aria-hidden="true" inert>
        <div class="container">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.85rem;">
            <span class="eyebrow" style="margin:0;">Cari Koleksi ${escapeHTML(cfg.brandName)}</span>
            <button type="button" class="close-btn" data-close-overlay aria-label="Tutup Pencarian">&times;</button>
          </div>
          <form class="search-bar-box" id="global-search-form">
            <input type="search" id="global-search-input" placeholder="Ketik motif, kategori, bahan (mis. Parang, Sarimbit, Sutra)..." aria-label="Kata kunci pencarian">
            <button type="submit" class="btn btn-primary btn-sm">Cari</button>
          </form>
          <div class="search-results-preview" id="global-search-results"></div>
        </div>
      </div>

      <aside class="side-drawer right" id="cart-drawer" role="dialog" aria-modal="true" aria-label="Tas Belanja" aria-hidden="true" inert>
        <div class="drawer-header">
          <h2 class="drawer-title">Tas Belanja</h2>
          <button type="button" class="close-btn" data-close-overlay aria-label="Tutup Tas Belanja">&times;</button>
        </div>
        <div class="drawer-body" id="cart-drawer-body"></div>
        <div class="drawer-footer">
          <div style="display:flex; justify-content:space-between; margin-bottom:1rem; font-weight:600;">
            <span>Subtotal</span>
            <span id="cart-subtotal">Rp 0</span>
          </div>
          <a href="checkout.html" class="btn btn-primary" id="cart-checkout-btn" style="width:100%;">
            Checkout
          </a>
        </div>
      </aside>

      <aside class="side-drawer right" id="wish-drawer" role="dialog" aria-modal="true" aria-label="Koleksi Favorit" aria-hidden="true" inert>
        <div class="drawer-header">
          <h2 class="drawer-title">Koleksi Favorit</h2>
          <button type="button" class="close-btn" data-close-overlay aria-label="Tutup Favorit">&times;</button>
        </div>
        <div class="drawer-body" id="wish-drawer-body"></div>
      </aside>

      <aside class="side-drawer left" id="mobile-nav-drawer" role="dialog" aria-modal="true" aria-label="Menu Mobile" aria-hidden="true" inert>
        <div class="drawer-header">
          <h2 class="drawer-title">Menu</h2>
          <button type="button" class="close-btn" data-close-overlay aria-label="Tutup Menu">&times;</button>
        </div>
        <div class="drawer-body">
          <nav class="mobile-nav-list" aria-label="Navigasi Mobile">
            ${mobileNavHTML}
          </nav>
        </div>
      </aside>

      <button type="button" class="back-to-top" id="back-to-top" aria-label="Kembali ke atas">&uarr;</button>
    `;
  }

  function renderSharedComponents() {
    const cfg = window.GIRIBATIK_CONFIG || {};
    const activePage = document.body.getAttribute("data-page") || "";
    renderHeader(cfg, activePage);
    renderFooter(cfg);
    renderOverlays(cfg, activePage);
  }

  window.escapeHTML = escapeHTML;
  window.GiriUtils = {
    escapeHTML,
    getImageSizeAttrs
  };
  window.GiriComponents = {
    render: renderSharedComponents
  };

  renderSharedComponents();
})();
