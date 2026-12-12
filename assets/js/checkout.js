/* ==========================================================================
   GIRI BATIK — HALAMAN CHECKOUT CONTROLLER (assets/js/checkout.js)
   Menangani formulir checkout, perhitungan ongkir per zona & gratis ongkir,
   pembatasan COD khusus DI Yogyakarta, validasi aksesibel, dan pembuatan kode pesanan.
   ========================================================================== */

(function () {
  document.addEventListener("DOMContentLoaded", () => {
    const app = window.GiriApp;
    const cfg = window.GIRIBATIK_CONFIG || {};
    const checkoutCfg = cfg.checkout || {};
    const limits = checkoutCfg.limits || {
      nameMin: 3,
      nameMax: 60,
      waDigitsMin: 9,
      waDigitsMax: 14,
      cityMin: 2,
      cityMax: 60,
      districtMin: 2,
      districtMax: 60,
      postalDigits: 5,
      addressMin: 10,
      addressMax: 200,
      landmarkMax: 100,
      notesMax: 140
    };

    const esc =
      (window.GiriUtils && window.GiriUtils.escapeHTML) ||
      (app && app.escapeHTML) ||
      ((v) => String(v || ""));
    const getImageSizeAttrs =
      (window.GiriUtils && window.GiriUtils.getImageSizeAttrs) || (() => "");
    const formatRupiah =
      (app && app.formatRupiah) || window.formatRupiah || ((n) => "Rp " + Number(n || 0));

    const emptyStateEl = document.getElementById("checkout-empty-state");
    const mainGridEl = document.getElementById("checkout-main-grid");
    const formEl = document.getElementById("checkout-form");
    const errorSummaryEl = document.getElementById("checkout-error-summary");
    const submitBtn = document.getElementById("checkout-submit-btn");

    const nameInput = document.getElementById("co-name");
    const waInput = document.getElementById("co-wa");
    const emailInput = document.getElementById("co-email");
    const provinceSelect = document.getElementById("co-province");
    const cityInput = document.getElementById("co-city");
    const districtInput = document.getElementById("co-district");
    const postalInput = document.getElementById("co-postal");
    const addressInput = document.getElementById("co-address");
    const landmarkInput = document.getElementById("co-landmark");
    const courierListEl = document.getElementById("co-courier-list");
    const shippingPreviewEl = document.getElementById("co-shipping-preview");
    const shippingDisclaimerEl = document.getElementById("co-shipping-disclaimer");
    const paymentListEl = document.getElementById("co-payment-list");
    const paymentNoteEl = document.getElementById("co-payment-note");
    const notesInput = document.getElementById("co-notes");
    const notesCounterEl = document.getElementById("co-notes-count");
    const consentInput = document.getElementById("co-consent");
    const privacyNoticeEl = document.getElementById("co-privacy-notice");

    const summaryItemsEl = document.getElementById("summary-items-list");
    const summarySubtotalEl = document.getElementById("summary-subtotal");
    const summaryShippingEl = document.getElementById("summary-shipping");
    const summaryEtdRowEl = document.getElementById("summary-etd-row");
    const summaryEtdEl = document.getElementById("summary-etd");
    const summaryTotalEl = document.getElementById("summary-total");
    const summaryFreeBadgeEl = document.getElementById("summary-free-badge");

    if (!app || !formEl) return;

    let isSubmitting = false;

    // --- Isi Opsi Statis dari GIRIBATIK_CONFIG ---
    function populateProvinces() {
      if (!provinceSelect) return;
      const provinces = Array.isArray(checkoutCfg.provinces) ? checkoutCfg.provinces : [];
      const optionsHTML = provinces
        .map((p) => `<option value="${esc(p.name)}">${esc(p.name)}</option>`)
        .join("");
      provinceSelect.innerHTML = `<option value="">-- Pilih Provinsi --</option>${optionsHTML}`;
    }

    function populateCouriers() {
      if (!courierListEl) return;
      const couriers = Array.isArray(checkoutCfg.couriers) ? checkoutCfg.couriers : [];
      courierListEl.innerHTML = couriers
        .map(
          (c, idx) => `
          <label class="choice-card" for="courier-${idx}">
            <input type="radio" id="courier-${idx}" name="courier" value="${esc(c.id)}" aria-describedby="err-co-courier">
            <span class="choice-card-body">
              <span class="choice-card-title">${esc(c.label)}</span>
              <span class="choice-card-desc">${esc(c.note)}</span>
            </span>
          </label>
        `
        )
        .join("");

      if (shippingDisclaimerEl && checkoutCfg.shippingDisclaimer) {
        shippingDisclaimerEl.textContent = checkoutCfg.shippingDisclaimer;
      }
    }

    function populatePayments() {
      if (!paymentListEl) return;
      const methods = Array.isArray(checkoutCfg.paymentMethods) ? checkoutCfg.paymentMethods : [];
      paymentListEl.innerHTML = methods
        .map((m, idx) => {
          const hasProviders = Array.isArray(m.providers) && m.providers.length > 0;
          const subId = `pay-sub-${esc(m.id)}`;
          const providersHTML = hasProviders
            ? `
              <div class="payment-suboptions" id="${subId}" hidden>
                <span class="field-hint" style="display:block; font-weight:600; color:var(--text-main);">${esc(m.providerLabel || "Pilih Penyedia")}</span>
                <div class="provider-pills" role="radiogroup" aria-label="${esc(m.providerLabel || m.label)}">
                  ${m.providers
                    .map(
                      (prov, pIdx) => `
                      <label class="provider-pill" for="prov-${esc(m.id)}-${pIdx}">
                        <input type="radio" id="prov-${esc(m.id)}-${pIdx}" name="paymentProvider_${esc(m.id)}" value="${esc(prov)}">
                        <span>${esc(prov)}</span>
                      </label>
                    `
                    )
                    .join("")}
                </div>
                <p class="field-error" id="err-prov-${esc(m.id)}" style="margin-top:0.45rem;"></p>
              </div>
            `
            : "";

          const hintHTML = m.diyOnly
            ? `<span class="choice-card-desc" id="cod-status-desc">${esc(m.disabledNote || "Hanya tersedia untuk pengiriman DI Yogyakarta.")}</span>`
            : m.instruction
            ? `<span class="choice-card-desc">${esc(m.instruction)}</span>`
            : "";

          return `
            <div class="payment-method-wrap" data-method-wrap="${esc(m.id)}">
              <label class="choice-card${m.diyOnly ? " is-disabled" : ""}" for="pay-${idx}" id="label-pay-${esc(m.id)}">
                <input
                  type="radio"
                  id="pay-${idx}"
                  name="paymentMethod"
                  value="${esc(m.id)}"
                  ${m.diyOnly ? "disabled" : ""}
                  ${hasProviders ? `aria-controls="${subId}" aria-expanded="false"` : ""}
                  aria-describedby="err-co-payment${m.diyOnly ? " cod-status-desc" : ""}"
                >
                <span class="choice-card-body">
                  <span class="choice-card-title">${esc(m.label)}</span>
                  ${hintHTML}
                </span>
              </label>
              ${providersHTML}
            </div>
          `;
        })
        .join("");

      if (paymentNoteEl && checkoutCfg.paymentConfirmationNote) {
        paymentNoteEl.textContent = checkoutCfg.paymentConfirmationNote;
      }
      if (privacyNoticeEl && checkoutCfg.privacyNotice) {
        privacyNoticeEl.textContent = checkoutCfg.privacyNotice;
      }
    }

    // --- Sinkronisasi UI Kurir, Pembayaran, COD & Ringkasan Harga ---
    function getSelectedCourier() {
      const checked = formEl.querySelector('input[name="courier"]:checked');
      return checked ? checked.value : "";
    }

    function getSelectedPayment() {
      const checked = formEl.querySelector('input[name="paymentMethod"]:checked');
      return checked ? checked.value : "";
    }

    function getSelectedProvider(methodId) {
      if (!methodId) return "";
      const checked = formEl.querySelector(`input[name="paymentProvider_${methodId}"]:checked`);
      return checked ? checked.value : "";
    }

    function syncChoiceCardStyles() {
      formEl.querySelectorAll(".choice-card").forEach((card) => {
        const radio = card.querySelector('input[type="radio"]');
        card.classList.toggle("is-selected", Boolean(radio && radio.checked));
      });
      formEl.querySelectorAll(".provider-pill").forEach((pill) => {
        const radio = pill.querySelector('input[type="radio"]');
        pill.classList.toggle("is-selected", Boolean(radio && radio.checked));
      });
    }

    function syncPaymentSuboptions() {
      const selectedMethod = getSelectedPayment();
      const methods = Array.isArray(checkoutCfg.paymentMethods) ? checkoutCfg.paymentMethods : [];
      methods.forEach((m) => {
        const subEl = document.getElementById(`pay-sub-${m.id}`);
        const radioEl = formEl.querySelector(`input[name="paymentMethod"][value="${m.id}"]`);
        const isCurrent = selectedMethod === m.id;
        if (radioEl && subEl) {
          radioEl.setAttribute("aria-expanded", isCurrent ? "true" : "false");
          subEl.hidden = !isCurrent;
          if (!isCurrent) {
            subEl.querySelectorAll('input[type="radio"]').forEach((r) => {
              r.checked = false;
            });
            const subErr = document.getElementById(`err-prov-${m.id}`);
            if (subErr) subErr.textContent = "";
          }
        }
      });
      syncChoiceCardStyles();
    }

    function syncCodAvailability(shipInfo) {
      const codRadio = formEl.querySelector('input[name="paymentMethod"][value="cod"]');
      const codLabel = document.getElementById("label-pay-cod");
      const codDesc = document.getElementById("cod-status-desc");
      if (!codRadio || !codLabel) return;

      const eligible = Boolean(shipInfo && shipInfo.selected && shipInfo.codEligible);
      codRadio.disabled = !eligible;
      codLabel.classList.toggle("is-disabled", !eligible);

      if (!eligible) {
        if (codRadio.checked) {
          codRadio.checked = false;
          setError("err-co-payment", "Metode COD dinonaktifkan karena alamat pengiriman di luar DI Yogyakarta.");
        }
        if (codDesc) {
          codDesc.textContent = shipInfo && shipInfo.selected
            ? "Tidak tersedia untuk provinsi terpilih (khusus wilayah DI Yogyakarta)."
            : "Hanya tersedia untuk pengiriman wilayah DI Yogyakarta.";
        }
      } else if (codDesc) {
        codDesc.textContent = "Tersedia untuk alamat di wilayah DI Yogyakarta. Bayar tunai saat kurir tiba.";
      }
      syncChoiceCardStyles();
    }

    function renderCheckoutView() {
      const cart = app.getCart();
      const isEmpty = cart.length === 0;
      if (emptyStateEl) emptyStateEl.hidden = !isEmpty;
      if (mainGridEl) mainGridEl.hidden = isEmpty;
      if (isEmpty) return;

      const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
      const selectedProv = provinceSelect ? provinceSelect.value : "";
      const shipInfo = app.calculateShipping(selectedProv, subtotal);

      syncCodAvailability(shipInfo);

      if (summaryItemsEl) {
        summaryItemsEl.innerHTML = cart
          .map((item) => {
            const lineTotal = item.price * item.qty;
            const safeImg = esc(item.image);
            const safeName = esc(item.name);
            const safeSize = esc(item.size);
            const sizeAttrs = getImageSizeAttrs(item.image);
            return `
              <div class="summary-item">
                <img src="${safeImg}" alt="${safeName}" ${sizeAttrs}>
                <div class="summary-item-info">
                  <span class="summary-item-name">${safeName}</span>
                  <span class="summary-item-meta">Varian: ${safeSize} &bull; ${Number(item.qty)} &times; ${esc(formatRupiah(item.price))}</span>
                </div>
                <span class="summary-item-price">${esc(formatRupiah(lineTotal))}</span>
              </div>
            `;
          })
          .join("");
      }

      if (summarySubtotalEl) summarySubtotalEl.textContent = formatRupiah(subtotal);

      if (shippingPreviewEl) {
        if (!shipInfo.selected) {
          shippingPreviewEl.textContent =
            "Pilih provinsi di atas untuk melihat tarif ongkos kirim zona dan estimasi pengiriman.";
        } else if (shipInfo.isFreeShipping) {
          shippingPreviewEl.textContent = `Zona ${shipInfo.zoneLabel} • Estimasi ${shipInfo.etdDays} • Gratis Ongkir Pulau Jawa (tarif normal ${formatRupiah(shipInfo.baseCost)}).`;
        } else {
          shippingPreviewEl.textContent = `Zona ${shipInfo.zoneLabel} • Tarif ${formatRupiah(shipInfo.cost)} • Estimasi ${shipInfo.etdDays}.`;
        }
      }

      if (summaryShippingEl) {
        if (!shipInfo.selected) {
          summaryShippingEl.textContent = "Pilih provinsi";
        } else if (shipInfo.isFreeShipping) {
          summaryShippingEl.innerHTML = `<span style="text-decoration:line-through; color:var(--text-light); margin-right:0.35rem;">${esc(formatRupiah(shipInfo.baseCost))}</span> <strong style="color:var(--success);">Gratis</strong>`;
        } else {
          summaryShippingEl.textContent = formatRupiah(shipInfo.cost);
        }
      }

      if (summaryEtdRowEl && summaryEtdEl) {
        summaryEtdRowEl.hidden = !shipInfo.selected;
        if (shipInfo.selected) {
          summaryEtdEl.textContent = shipInfo.etdDays;
        }
      }

      if (summaryTotalEl) {
        summaryTotalEl.textContent = shipInfo.selected
          ? formatRupiah(subtotal + shipInfo.cost)
          : formatRupiah(subtotal);
      }

      if (summaryFreeBadgeEl) {
        const remaining = Math.max(0, shipInfo.freeThreshold - subtotal);
        if (shipInfo.selected && shipInfo.isFreeShipping) {
          summaryFreeBadgeEl.className = "summary-free-badge";
          summaryFreeBadgeEl.textContent = `Anda mendapatkan Gratis Ongkir Pulau Jawa (hemat ${formatRupiah(shipInfo.baseCost)} untuk belanja minimal ${formatRupiah(shipInfo.freeThreshold)}).`;
          summaryFreeBadgeEl.hidden = false;
        } else if (shipInfo.selected && shipInfo.isJava && remaining > 0) {
          summaryFreeBadgeEl.className = "summary-free-badge is-pending";
          summaryFreeBadgeEl.textContent = `Tambah ${formatRupiah(remaining)} lagi untuk menikmati Gratis Ongkir wilayah Pulau Jawa.`;
          summaryFreeBadgeEl.hidden = false;
        } else if (shipInfo.selected && !shipInfo.isJava) {
          summaryFreeBadgeEl.className = "summary-free-badge is-pending";
          summaryFreeBadgeEl.textContent = `Gratis ongkir berlaku untuk provinsi di Pulau Jawa minimal ${formatRupiah(shipInfo.freeThreshold)}. Tarif ${shipInfo.zoneLabel}: ${formatRupiah(shipInfo.baseCost)}.`;
          summaryFreeBadgeEl.hidden = false;
        } else if (remaining === 0) {
          summaryFreeBadgeEl.className = "summary-free-badge";
          summaryFreeBadgeEl.textContent = `Belanja Anda sudah memenuhi syarat Gratis Ongkir Pulau Jawa (min. ${formatRupiah(shipInfo.freeThreshold)}). Pilih provinsi tujuan untuk menghitung ongkir.`;
          summaryFreeBadgeEl.hidden = false;
        } else {
          summaryFreeBadgeEl.className = "summary-free-badge is-pending";
          summaryFreeBadgeEl.textContent = `Gratis Ongkir Pulau Jawa tersedia untuk subtotal minimal ${formatRupiah(shipInfo.freeThreshold)}.`;
          summaryFreeBadgeEl.hidden = false;
        }
      }
    }

    // --- Helper Validasi Kolom ---
    function setError(errorId, message, controlEl) {
      const errEl = document.getElementById(errorId);
      if (errEl) errEl.textContent = message || "";
      if (controlEl) {
        if (message) {
          controlEl.setAttribute("aria-invalid", "true");
        } else {
          controlEl.removeAttribute("aria-invalid");
        }
      }
    }

    function validateName() {
      const val = nameInput.value.trim();
      if (!val) {
        setError("err-co-name", "Nama lengkap wajib diisi.", nameInput);
        return "Nama lengkap wajib diisi.";
      }
      if (val.length < limits.nameMin || val.length > limits.nameMax) {
        const msg = `Nama lengkap harus ${limits.nameMin}–${limits.nameMax} karakter.`;
        setError("err-co-name", msg, nameInput);
        return msg;
      }
      setError("err-co-name", "", nameInput);
      return "";
    }

    function validateWhatsApp() {
      const raw = waInput.value.trim();
      if (!raw) {
        setError("err-co-wa", "Nomor WhatsApp wajib diisi.", waInput);
        return "Nomor WhatsApp wajib diisi.";
      }
      const compact = raw.replace(/[\s\-()]/g, "");
      if (!/^\+?\d+$/.test(compact) || !/^(?:08|62|\+62)/.test(compact)) {
        const msg = "Gunakan awalan 08, 62, atau +62 dengan angka yang valid.";
        setError("err-co-wa", msg, waInput);
        return msg;
      }
      const digitsOnly = compact.replace(/\D/g, "");
      if (digitsOnly.length < limits.waDigitsMin || digitsOnly.length > limits.waDigitsMax) {
        const msg = `Nomor WhatsApp harus terdiri dari ${limits.waDigitsMin}–${limits.waDigitsMax} digit.`;
        setError("err-co-wa", msg, waInput);
        return msg;
      }
      setError("err-co-wa", "", waInput);
      return "";
    }

    function validateEmail() {
      const val = emailInput.value.trim();
      if (!val) {
        setError("err-co-email", "", emailInput);
        return "";
      }
      if (val.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
        const msg = "Format alamat email tidak valid (contoh: nama@domain.com).";
        setError("err-co-email", msg, emailInput);
        return msg;
      }
      setError("err-co-email", "", emailInput);
      return "";
    }

    function validateProvince() {
      const val = provinceSelect.value;
      const valid = Array.isArray(checkoutCfg.provinces) && checkoutCfg.provinces.some((p) => p.name === val);
      if (!valid) {
        const msg = "Silakan pilih provinsi pengiriman.";
        setError("err-co-province", msg, provinceSelect);
        return msg;
      }
      setError("err-co-province", "", provinceSelect);
      return "";
    }

    function validateCity() {
      const val = cityInput.value.trim();
      if (!val) {
        const msg = "Kota / Kabupaten wajib diisi.";
        setError("err-co-city", msg, cityInput);
        return msg;
      }
      if (val.length < limits.cityMin || val.length > limits.cityMax) {
        const msg = `Kota / Kabupaten harus ${limits.cityMin}–${limits.cityMax} karakter.`;
        setError("err-co-city", msg, cityInput);
        return msg;
      }
      setError("err-co-city", "", cityInput);
      return "";
    }

    function validateDistrict() {
      const val = districtInput.value.trim();
      if (!val) {
        const msg = "Kecamatan wajib diisi.";
        setError("err-co-district", msg, districtInput);
        return msg;
      }
      if (val.length < limits.districtMin || val.length > limits.districtMax) {
        const msg = `Kecamatan harus ${limits.districtMin}–${limits.districtMax} karakter.`;
        setError("err-co-district", msg, districtInput);
        return msg;
      }
      setError("err-co-district", "", districtInput);
      return "";
    }

    function validatePostal() {
      const val = postalInput.value.trim();
      if (!val) {
        const msg = "Kode pos wajib diisi.";
        setError("err-co-postal", msg, postalInput);
        return msg;
      }
      if (!/^\d{5}$/.test(val)) {
        const msg = `Kode pos harus tepat ${limits.postalDigits} digit angka.`;
        setError("err-co-postal", msg, postalInput);
        return msg;
      }
      setError("err-co-postal", "", postalInput);
      return "";
    }

    function validateAddress() {
      const val = addressInput.value.trim();
      if (!val) {
        const msg = "Alamat lengkap wajib diisi.";
        setError("err-co-address", msg, addressInput);
        return msg;
      }
      if (val.length < limits.addressMin || val.length > limits.addressMax) {
        const msg = `Alamat lengkap harus ${limits.addressMin}–${limits.addressMax} karakter.`;
        setError("err-co-address", msg, addressInput);
        return msg;
      }
      setError("err-co-address", "", addressInput);
      return "";
    }

    function validateLandmark() {
      const val = landmarkInput.value.trim();
      if (val.length > limits.landmarkMax) {
        const msg = `Patokan maksimal ${limits.landmarkMax} karakter.`;
        setError("err-co-landmark", msg, landmarkInput);
        return msg;
      }
      setError("err-co-landmark", "", landmarkInput);
      return "";
    }

    function validateCourier() {
      const courier = getSelectedCourier();
      const firstRadio = formEl.querySelector('input[name="courier"]');
      if (!courier) {
        const msg = "Silakan pilih salah satu layanan kurir.";
        setError("err-co-courier", msg, firstRadio);
        return msg;
      }
      setError("err-co-courier", "", firstRadio);
      return "";
    }

    function validatePayment() {
      const methodId = getSelectedPayment();
      const firstRadio = formEl.querySelector('input[name="paymentMethod"]');
      if (!methodId) {
        const msg = "Silakan pilih metode pembayaran.";
        setError("err-co-payment", msg, firstRadio);
        return { message: msg, focusEl: firstRadio };
      }

      const methodObj = (checkoutCfg.paymentMethods || []).find((m) => m.id === methodId);
      if (!methodObj) {
        const msg = "Metode pembayaran tidak dikenali.";
        setError("err-co-payment", msg, firstRadio);
        return { message: msg, focusEl: firstRadio };
      }

      if (methodObj.diyOnly) {
        const shipInfo = app.calculateShipping(provinceSelect.value, 0);
        if (!shipInfo.codEligible) {
          const msg = "Bayar di Tempat (COD) hanya tersedia untuk pengiriman DI Yogyakarta.";
          setError("err-co-payment", msg, firstRadio);
          return { message: msg, focusEl: provinceSelect };
        }
      }

      setError("err-co-payment", "", firstRadio);

      if (Array.isArray(methodObj.providers) && methodObj.providers.length > 0) {
        const provider = getSelectedProvider(methodId);
        const firstProvRadio = formEl.querySelector(`input[name="paymentProvider_${methodId}"]`);
        if (!provider) {
          const msg = `Silakan pilih ${methodObj.providerLabel || "penyedia"} untuk ${methodObj.label}.`;
          setError(`err-prov-${methodId}`, msg, firstProvRadio);
          return { message: msg, focusEl: firstProvRadio };
        }
        setError(`err-prov-${methodId}`, "", firstProvRadio);
      }

      return { message: "", focusEl: null };
    }

    function validateNotes() {
      const val = notesInput.value.trim();
      if (val.length > limits.notesMax) {
        const msg = `Catatan pesanan maksimal ${limits.notesMax} karakter.`;
        setError("err-co-notes", msg, notesInput);
        return msg;
      }
      setError("err-co-notes", "", notesInput);
      return "";
    }

    function validateConsent() {
      if (!consentInput.checked) {
        const msg = "Anda harus menyetujui pernyataan proyek akademik & konfirmasi WhatsApp.";
        setError("err-co-consent", msg, consentInput);
        return msg;
      }
      setError("err-co-consent", "", consentInput);
      return "";
    }

    function updateNotesCounter() {
      if (!notesInput || !notesCounterEl) return;
      const len = notesInput.value.length;
      notesCounterEl.textContent = `${len}/${limits.notesMax}`;
    }

    function renderErrorSummary(errors) {
      if (!errorSummaryEl) return;
      if (!errors || errors.length === 0) {
        errorSummaryEl.hidden = true;
        errorSummaryEl.innerHTML = "";
        return;
      }

      errorSummaryEl.hidden = false;
      errorSummaryEl.innerHTML = `
        <strong>Periksa kembali ${errors.length} kolom berikut sebelum melanjutkan:</strong>
        <ul>
          ${errors
            .map(
              (err, idx) =>
                `<li><button type="button" data-focus-err="${idx}">${esc(err.message)}</button></li>`
            )
            .join("")}
        </ul>
      `;

      errorSummaryEl.querySelectorAll("[data-focus-err]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = errors[Number(btn.getAttribute("data-focus-err"))];
          if (target && target.focusEl && typeof target.focusEl.focus === "function") {
            target.focusEl.focus();
          }
        });
      });
    }

    // --- Pasang Listener Blur & Change ---
    nameInput?.addEventListener("blur", validateName);
    waInput?.addEventListener("blur", validateWhatsApp);
    emailInput?.addEventListener("blur", validateEmail);
    provinceSelect?.addEventListener("blur", validateProvince);
    provinceSelect?.addEventListener("change", () => {
      validateProvince();
      renderCheckoutView();
    });
    cityInput?.addEventListener("blur", validateCity);
    districtInput?.addEventListener("blur", validateDistrict);
    postalInput?.addEventListener("blur", validatePostal);
    addressInput?.addEventListener("blur", validateAddress);
    landmarkInput?.addEventListener("blur", validateLandmark);
    notesInput?.addEventListener("input", updateNotesCounter);
    notesInput?.addEventListener("blur", validateNotes);
    consentInput?.addEventListener("change", validateConsent);

    courierListEl?.addEventListener("change", () => {
      syncChoiceCardStyles();
      validateCourier();
    });
    courierListEl?.addEventListener("focusout", (e) => {
      if (!courierListEl.contains(e.relatedTarget)) {
        validateCourier();
      }
    });

    paymentListEl?.addEventListener("change", (e) => {
      if (e.target.name === "paymentMethod") {
        syncPaymentSuboptions();
      } else {
        syncChoiceCardStyles();
      }
      validatePayment();
    });
    paymentListEl?.addEventListener("focusout", (e) => {
      if (!paymentListEl.contains(e.relatedTarget)) {
        validatePayment();
      }
    });

    // --- Submit Checkout ---
    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      const cart = app.getCart();
      if (cart.length === 0) {
        renderCheckoutView();
        return;
      }

      const errors = [];
      const checks = [
        { msg: validateName(), focusEl: nameInput },
        { msg: validateWhatsApp(), focusEl: waInput },
        { msg: validateEmail(), focusEl: emailInput },
        { msg: validateProvince(), focusEl: provinceSelect },
        { msg: validateCity(), focusEl: cityInput },
        { msg: validateDistrict(), focusEl: districtInput },
        { msg: validatePostal(), focusEl: postalInput },
        { msg: validateAddress(), focusEl: addressInput },
        { msg: validateLandmark(), focusEl: landmarkInput },
        { msg: validateCourier(), focusEl: formEl.querySelector('input[name="courier"]') }
      ];

      checks.forEach((c) => {
        if (c.msg) errors.push({ message: c.msg, focusEl: c.focusEl });
      });

      const payCheck = validatePayment();
      if (payCheck.message) {
        errors.push({ message: payCheck.message, focusEl: payCheck.focusEl });
      }

      const notesMsg = validateNotes();
      if (notesMsg) errors.push({ message: notesMsg, focusEl: notesInput });

      const consentMsg = validateConsent();
      if (consentMsg) errors.push({ message: consentMsg, focusEl: consentInput });

      if (errors.length > 0) {
        renderErrorSummary(errors);
        if (errors[0].focusEl && typeof errors[0].focusEl.focus === "function") {
          errors[0].focusEl.focus();
        }
        return;
      }

      renderErrorSummary([]);
      isSubmitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Memproses Pesanan...";
      }

      try {
        const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        const shipInfo = app.calculateShipping(provinceSelect.value, subtotal);
        const methodId = getSelectedPayment();
        const methodObj = (checkoutCfg.paymentMethods || []).find((m) => m.id === methodId);
        const provider = getSelectedProvider(methodId);

        const orderPayload = {
          code: app.generateOrderCode(),
          createdAt: new Date().toISOString(),
          items: cart.map((i) => ({ id: i.id, size: i.size, qty: i.qty })),
          customer: {
            name: nameInput.value.trim(),
            whatsapp: waInput.value.trim(),
            email: emailInput.value.trim()
          },
          address: {
            province: shipInfo.provinceName,
            city: cityInput.value.trim(),
            district: districtInput.value.trim(),
            postalCode: postalInput.value.trim(),
            fullAddress: addressInput.value.trim(),
            landmark: landmarkInput.value.trim()
          },
          shipping: {
            courier: getSelectedCourier(),
            zoneKey: shipInfo.zoneKey,
            zoneLabel: shipInfo.zoneLabel,
            etdDays: shipInfo.etdDays,
            baseCost: shipInfo.baseCost,
            cost: shipInfo.cost,
            isFreeShipping: shipInfo.isFreeShipping
          },
          payment: {
            methodId: methodObj.id,
            methodLabel: methodObj.label,
            provider: provider
          },
          notes: notesInput.value.trim()
        };

        const saved = app.saveLastOrder(orderPayload);
        if (!saved) {
          throw new Error("Data pesanan tidak valid.");
        }

        app.clearCart();
        window.location.href = "pesanan-berhasil.html";
      } catch (err) {
        isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Buat Pesanan";
        }
        renderErrorSummary([
          {
            message:
              "Gagal menyimpan pesanan di peramban. Pastikan penyimpanan lokal (localStorage) diizinkan.",
            focusEl: submitBtn
          }
        ]);
      }
    });

    // Inisialisasi
    populateProvinces();
    populateCouriers();
    populatePayments();
    updateNotesCounter();
    renderCheckoutView();

    window.addEventListener("giribatik:cart-updated", renderCheckoutView);
  });
})();
