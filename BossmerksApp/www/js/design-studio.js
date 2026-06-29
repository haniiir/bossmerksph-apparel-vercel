(() => {
  const productOptions = {
    basketball: {
      label: "Basketball Jerseys",
      types: ["Standard Jersey", "Reversible Jersey Sando"],
      fabrics: ["US Polydex (220 GSM)", "US Polydex (200 GSM)", "US Polydex (160 GSM)", "Aircool", "Semi-Aircool"],
      styles: ["Sando", "Short Sleeves"]
    },
    volleyball: {
      label: "Volleyball Jerseys",
      types: ["Standard Jersey", "Reversible Jersey"],
      fabrics: ["US Polydex (220 GSM)", "US Polydex (200 GSM)", "Aircool", "Semi-Aircool"],
      styles: ["Short Sleeves", "Long Sleeves"]
    },
    warmer: {
      label: "Warmer Jerseys",
      types: ["Warmer Jersey", "Warmer Jersey w/ Hoodie"],
      fabrics: ["US Polydex (220 GSM)", "US Polydex (200 GSM)", "Aircool", "Semi-Aircool"],
      styles: ["Long Sleeves", "Hoodie"]
    }
  };

  const fallback = {
    sectionType: "Basketball Jerseys",
    jerseyType: "Standard Jersey",
    fabricType: "US Polydex (220 GSM)",
    styleDirection: "Sando",
    neckDirection: "Roundneck",
    backDirection: "Normal Cut",
    liningDirection: "Plain Ribbing",
    sideDirection: "Plain",
    patternDirection: "Plain",
    primaryColor: "#0d0d0d",
    secondaryColor: "#f2f2f2",
    accentColor: "#7b35ff",
    teamName: "BOSSMERKSPH",
    surnameText: "PLAYER",
    numberText: "24",
    quantityText: "12",
    designBrief: ""
  };

  function getEl(id) {
    return document.getElementById(id);
  }

  function getValue(id) {
    const el = getEl(id);
    return el ? String(el.value || "").trim() : fallback[id] || "";
  }

  function safeText(value) {
    return String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function normalizeHex(value, defaultValue = "#0d0d0d") {
    const text = String(value || "").trim();
    return /^#[0-9a-fA-F]{6}$/.test(text) ? text : defaultValue;
  }

  function sectionKey(value) {
    const text = String(value || "").toLowerCase();

    if (text.includes("volleyball")) return "volleyball";
    if (text.includes("warmer") || text.includes("hoodie")) return "warmer";

    return "basketball";
  }

  function setOptions(selectId, options) {
    const select = getEl(selectId);

    if (!select || !Array.isArray(options) || options.length === 0) {
      return;
    }

    const current = select.value;

    select.innerHTML = options
      .map((option) => `<option value="${safeText(option)}">${safeText(option)}</option>`)
      .join("");

    if (options.includes(current)) {
      select.value = current;
    }
  }

  function getData() {
    const sectionValue = getValue("sectionType") || fallback.sectionType;

    return {
      section: sectionValue,
      sectionKey: sectionKey(sectionValue),
      jerseyType: getValue("jerseyType") || fallback.jerseyType,
      fabricType: getValue("fabricType") || fallback.fabricType,
      jerseyStyle: getValue("styleDirection") || fallback.styleDirection,
      neckline: getValue("neckDirection") || fallback.neckDirection,
      backCut: getValue("backDirection") || fallback.backDirection,
      linings: getValue("liningDirection") || fallback.liningDirection,
      sidePanel: getValue("sideDirection") || fallback.sideDirection,
      pattern: getValue("patternDirection") || fallback.patternDirection,
      primaryColor: normalizeHex(getValue("primaryColor"), fallback.primaryColor),
      secondaryColor: normalizeHex(getValue("secondaryColor"), fallback.secondaryColor),
      accentColor: normalizeHex(getValue("accentColor"), fallback.accentColor),
      teamName: (getValue("teamName") || fallback.teamName).toUpperCase(),
      surname: (getValue("surnameText") || fallback.surnameText).toUpperCase(),
      number: getValue("numberText") || fallback.numberText,
      quantity: getValue("quantityText") || fallback.quantityText,
      designBrief: getValue("designBrief")
    };
  }

  function updateProductOptions() {
    const sectionSelect = getEl("sectionType");

    if (!sectionSelect) {
      return;
    }

    if (sectionSelect.options.length <= 1) {
      sectionSelect.innerHTML = Object.values(productOptions)
        .map((item) => `<option value="${safeText(item.label)}">${safeText(item.label)}</option>`)
        .join("");
    }

    const data = getData();
    const config = productOptions[data.sectionKey] || productOptions.basketball;

    setOptions("jerseyType", config.types);
    setOptions("fabricType", config.fabrics);
    setOptions("styleDirection", config.styles);
  }

  function updateSwatch() {
    const swatch = document.querySelector("[data-swatch-preview]");

    if (!swatch) {
      return;
    }

    const data = getData();

    swatch.style.background = `linear-gradient(90deg, ${data.primaryColor} 0 33%, ${data.secondaryColor} 33% 66%, ${data.accentColor} 66% 100%)`;
  }

  function updatePreviewTitle() {
    const title = document.querySelector("[data-preview-title]");

    if (!title) {
      return;
    }

    const data = getData();
    title.textContent = `${data.section} / ${data.jerseyStyle}`;
  }

  function buildUpperPanel(data, side) {
    const isFront = side === "front";
    const mainText = isFront ? data.teamName : data.surname;

    return `
      <div class="flat-upper-panel ${isFront ? "front" : "back"}"
        style="
          --primary:${data.primaryColor};
          --secondary:${data.secondaryColor};
          --accent:${data.accentColor};
        "
      >
        <div class="flat-shoulder left"></div>
        <div class="flat-shoulder right"></div>
        <div class="flat-neck"></div>
        <div class="flat-side left"></div>
        <div class="flat-side right"></div>
        <div class="flat-pattern pattern-${safeText(data.pattern.toLowerCase().replaceAll(' ', '-').replaceAll('/', '-'))}"></div>

        <img class="flat-logo" src="assets/brand-logo.png" alt="Bossmerksph logo" />

        ${isFront ? `<div class="flat-small">ES 20<br>TD 24</div>` : ""}

        <div class="flat-name">${safeText(mainText)}</div>
        <div class="flat-number">${safeText(data.number)}</div>

        <div class="flat-tag">BOSS APPAREL</div>
      </div>
    `;
  }

  function buildLowerPanel(data, side) {
    return `
      <div class="flat-lower-panel ${side}"
        style="
          --primary:${data.primaryColor};
          --secondary:${data.secondaryColor};
          --accent:${data.accentColor};
        "
      >
        <div class="short-left"></div>
        <div class="short-right"></div>
        <div class="short-center"></div>
        <div class="short-number">${safeText(data.number)}</div>
      </div>
    `;
  }

  function renderPreview() {
    const stage = getEl("mockupStage");

    if (!stage) {
      return;
    }

    const data = getData();

    updateSwatch();
    updatePreviewTitle();

    stage.innerHTML = `
      <div class="restored-form-preview">
        <div class="form-sheet-header">
          <div class="form-sheet-brand">
            <img src="assets/brand-logo.png" alt="Bossmerksph Apparel logo" />
            <strong>BOSSMERKSPH APPAREL</strong>
          </div>

          <div class="form-sheet-meta">
            <span><b>STYLE:</b> ${safeText(data.jerseyStyle)}</span>
            <span><b>FABRIC:</b> ${safeText(data.fabricType)}</span>
            <span><b>PRODUCT:</b> ${safeText(data.section)}</span>
          </div>
        </div>

        <div class="form-sheet-body">
          <div class="form-piece">
            <h4>FRONT UPPER</h4>
            ${buildUpperPanel(data, "front")}
          </div>

          <div class="form-piece">
            <h4>BACK UPPER</h4>
            ${buildUpperPanel(data, "back")}
          </div>

          <div class="form-piece lower">
            <h4>FRONT LOWER</h4>
            ${buildLowerPanel(data, "front")}
          </div>

          <div class="form-piece lower">
            <h4>BACK LOWER</h4>
            ${buildLowerPanel(data, "back")}
          </div>
        </div>

        <div class="form-sheet-footer">
          DYNAMIC SUBLIMATION FORM PREVIEW ONLY • FINAL CUTTING PATTERN AND PRINT LAYOUT MAY BE ADJUSTED BEFORE PRODUCTION
        </div>
      </div>
    `;
  }

  function bindEvents() {
    const watchedIds = [
      "sectionType",
      "jerseyType",
      "fabricType",
      "styleDirection",
      "neckDirection",
      "backDirection",
      "liningDirection",
      "sideDirection",
      "patternDirection",
      "primaryColor",
      "secondaryColor",
      "accentColor",
      "teamName",
      "surnameText",
      "numberText",
      "quantityText",
      "designBrief"
    ];

    watchedIds.forEach((id) => {
      const el = getEl(id);

      if (!el) {
        return;
      }

      el.addEventListener("input", renderPreview);
      el.addEventListener("change", renderPreview);
    });

    getEl("sectionType")?.addEventListener("change", () => {
      updateProductOptions();
      renderPreview();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    updateProductOptions();
    bindEvents();
    renderPreview();
  });
})();