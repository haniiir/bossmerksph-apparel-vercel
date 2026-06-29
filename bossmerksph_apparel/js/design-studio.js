(() => {
  const $ = (selector) => document.querySelector(selector);

  const sectionNames = {
    basketball: "Basketball Jerseys",
    warmer: "Warmer Jersey w/ Hoodie",
    tshirt: "T-Shirt",
    polo: "Polo Shirt"
  };

  const styleOptions = {
    basketball: ["Sando", "Short Sleeves"],
    warmer: ["Short Sleeves", "Long Sleeves", "Hoodie"],
    tshirt: ["Short Sleeves", "Long Sleeves"],
    polo: ["Short Sleeves", "Long Sleeves"]
  };

  const jerseyTypeOptions = {
    basketball: ["Standard Jersey", "Reversible Jersey Sando"],
    warmer: ["Warmer Jersey w/ Hoodie"],
    tshirt: ["Standard T-Shirt"],
    polo: ["Polo Shirt"]
  };

  const fabricOptions = {
    basketball: [
      "US Polydex (220 GSM)",
      "US Polydex (200 GSM)",
      "US Polydex (160 GSM)",
      "Aircool",
      "Semi-Aircool"
    ],
    warmer: [
      "US Polydex (220 GSM)",
      "US Polydex (200 GSM)",
      "Aircool",
      "Semi-Aircool"
    ],
    tshirt: [
      "US Polydex (220 GSM)",
      "US Polydex (200 GSM)",
      "Aircool",
      "Semi-Aircool",
      "Dri-Fit"
    ],
    polo: [
      "US Polydex (220 GSM)",
      "US Polydex (200 GSM)"
    ]
  };

  function getValue(id, fallback = "") {
    const el = document.getElementById(id);
    return el ? el.value : fallback;
  }

  function safeText(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function setOptions(selectId, options) {
    const select = document.getElementById(selectId);
    if (!select) return;

    const current = select.value;
    select.innerHTML = options.map((item) => `<option>${item}</option>`).join("");

    if (options.includes(current)) {
      select.value = current;
    }
  }

  function updateDependentOptions() {
    const section = getValue("sectionType", "basketball");

    setOptions("jerseyType", jerseyTypeOptions[section] || jerseyTypeOptions.basketball);
    setOptions("fabricType", fabricOptions[section] || fabricOptions.basketball);
    setOptions("styleDirection", styleOptions[section] || styleOptions.basketball);

    const backCut = $("#backDirection");
    if (backCut) {
      if (section === "tshirt" || section === "polo") {
        backCut.value = "Normal Cut";
        backCut.disabled = true;
      } else {
        backCut.disabled = false;
      }
    }
  }

  function updateSwatchPreview() {
    const primary = getValue("primaryColor", "#0d0d0d");
    const secondary = getValue("secondaryColor", "#f2f2f2");
    const accent = getValue("accentColor", "#7b35ff");
    const swatch = document.querySelector("[data-swatch-preview]");

    if (swatch) {
      swatch.style.background = `linear-gradient(90deg, ${primary} 0 33%, ${secondary} 33% 66%, ${accent} 66% 100%)`;
    }
  }

  function getBodyPath(section, style, side = "front") {
    const selectedStyle = style.toLowerCase();

    if (section === "polo") {
      return "M85 90 L135 55 L165 82 L195 55 L245 90 L275 395 L230 430 L90 430 L45 395 Z";
    }

    if (section === "tshirt") {
      return "M80 90 L130 55 L190 55 L240 90 L290 145 L255 205 L245 430 L75 430 L65 205 L30 145 Z";
    }

    if (section === "warmer" || selectedStyle.includes("hoodie")) {
      return "M78 95 L123 58 L197 58 L242 95 L292 160 L255 220 L245 440 L75 440 L65 220 L28 160 Z";
    }

    if (selectedStyle.includes("short")) {
      return "M75 92 L130 60 L190 60 L245 92 L288 148 L250 205 L240 430 L80 430 L70 205 L32 148 Z";
    }

    return side === "back"
      ? "M72 82 L126 48 L194 48 L248 82 L240 430 L80 430 Z"
      : "M72 82 L126 48 L194 48 L248 82 L240 430 L80 430 Z";
  }

  function getArmCut(section, style, fillColor) {
    const selectedStyle = style.toLowerCase();

    if (section === "tshirt" || section === "polo" || selectedStyle.includes("short") || selectedStyle.includes("long") || selectedStyle.includes("hoodie")) {
      return "";
    }

    return `
      <path d="M72 85 C42 135 45 205 78 238 L92 208 C73 170 74 125 100 91 Z" fill="${fillColor}" opacity="0.95"/>
      <path d="M248 85 C278 135 275 205 242 238 L228 208 C247 170 246 125 220 91 Z" fill="${fillColor}" opacity="0.95"/>
    `;
  }

  function getSleeves(section, style, primary, secondary, accent) {
    const selectedStyle = style.toLowerCase();

    if (section === "basketball" && selectedStyle.includes("sando")) return "";

    if (selectedStyle.includes("long") || selectedStyle.includes("hoodie")) {
      return `
        <path d="M78 98 L30 158 L18 420 L72 430 L98 132 Z" fill="${primary}" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2"/>
        <path d="M242 98 L290 158 L302 420 L248 430 L222 132 Z" fill="${primary}" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2"/>

        <path d="M35 190 L88 145 L92 190 L31 240 Z" fill="${accent}" opacity="0.9"/>
        <path d="M285 190 L232 145 L228 190 L289 240 Z" fill="${accent}" opacity="0.9"/>

        <path d="M20 395 L72 405" stroke="${secondary}" stroke-width="9"/>
        <path d="M300 395 L248 405" stroke="${secondary}" stroke-width="9"/>
      `;
    }

    return `
      <path d="M78 98 L30 150 L52 208 L92 172 Z" fill="${primary}" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2"/>
      <path d="M242 98 L290 150 L268 208 L228 172 Z" fill="${primary}" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2"/>

      <path d="M42 176 L88 145" stroke="${secondary}" stroke-width="9"/>
      <path d="M278 176 L232 145" stroke="${secondary}" stroke-width="9"/>
    `;
  }

  function getHood(style, primary, secondary, accent, side) {
    if (!style.toLowerCase().includes("hoodie")) return "";

    return `
      <path d="M106 70 C110 10 210 10 214 70 C200 102 120 102 106 70 Z" fill="${primary}" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2"/>
      <path d="M126 69 C140 39 180 39 194 69" fill="none" stroke="${secondary}" stroke-width="8" stroke-linecap="round"/>
      ${side === "back" ? `<path d="M118 52 C138 10 182 10 202 52 L198 104 L122 104 Z" fill="${accent}" opacity="0.85"/>` : ""}
    `;
  }

  function getNeck(section, neckline, secondary, primary) {
    if (section === "polo") {
      return `
        <path d="M122 58 L150 94 L160 76 L170 94 L198 58 L185 43 L160 58 L135 43 Z" fill="${secondary}" stroke="#ffffff" stroke-opacity="0.25" stroke-width="2"/>
        <rect x="151" y="82" width="18" height="42" rx="4" fill="${primary}" stroke="${secondary}" stroke-width="3"/>
      `;
    }

    if (neckline.toLowerCase().includes("v")) {
      return `
        <path d="M120 60 L160 112 L200 60" fill="none" stroke="${secondary}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      `;
    }

    return `
      <path d="M118 62 Q160 110 202 62" fill="none" stroke="${secondary}" stroke-width="11" stroke-linecap="round"/>
    `;
  }

  function getLining(lining, secondary, accent) {
    const selected = lining.toLowerCase();

    if (selected.includes("double")) {
      return `
        <g fill="none" stroke-linecap="round">
          <path d="M118 62 Q160 110 202 62" stroke="${secondary}" stroke-width="5"/>
          <path d="M122 78 Q160 122 198 78" stroke="${accent}" stroke-width="5"/>
        </g>
      `;
    }

    if (selected.includes("striped")) {
      return `
        <g fill="none" stroke-linecap="round" stroke-dasharray="12 8">
          <path d="M118 62 Q160 110 202 62" stroke="${secondary}" stroke-width="7"/>
          <path d="M78 93 L103 76" stroke="${secondary}" stroke-width="7"/>
          <path d="M242 93 L217 76" stroke="${secondary}" stroke-width="7"/>
        </g>
      `;
    }

    return "";
  }

  function getPanelShapes(sidePanel, secondary, accent) {
    const selected = sidePanel.toLowerCase();

    if (selected.includes("straight")) {
      return `
        <path d="M75 90 L106 90 L106 430 L80 430 Z" fill="${accent}"/>
        <path d="M245 90 L214 90 L214 430 L240 430 Z" fill="${accent}"/>
      `;
    }

    if (selected.includes("flared")) {
      return `
        <path d="M70 95 L110 82 L130 430 L80 430 Z" fill="${accent}"/>
        <path d="M250 95 L210 82 L190 430 L240 430 Z" fill="${accent}"/>
      `;
    }

    if (selected.includes("contour")) {
      return `
        <path d="M72 92 C112 150 82 235 120 330 C132 362 110 402 80 430 L70 430 C90 345 65 260 82 180 C90 135 58 112 72 92 Z" fill="${accent}"/>
        <path d="M248 92 C208 150 238 235 200 330 C188 362 210 402 240 430 L250 430 C230 345 255 260 238 180 C230 135 262 112 248 92 Z" fill="${accent}"/>
      `;
    }

    if (selected.includes("truncated")) {
      return `
        <path d="M72 95 L120 125 L102 310 L83 430 L72 430 Z" fill="${accent}"/>
        <path d="M248 95 L200 125 L218 310 L237 430 L248 430 Z" fill="${accent}"/>
      `;
    }

    if (selected.includes("pattern")) {
      return `
        <path d="M75 90 L112 85 L112 430 L80 430 Z" fill="${accent}"/>
        <path d="M245 90 L208 85 L208 430 L240 430 Z" fill="${accent}"/>

        <g stroke="${secondary}" stroke-width="5" opacity="0.75">
          <line x1="78" y1="145" x2="111" y2="175"/>
          <line x1="78" y1="225" x2="111" y2="255"/>
          <line x1="78" y1="305" x2="111" y2="335"/>
          <line x1="242" y1="145" x2="209" y2="175"/>
          <line x1="242" y1="225" x2="209" y2="255"/>
          <line x1="242" y1="305" x2="209" y2="335"/>
        </g>
      `;
    }

    return `
      <path d="M75 90 L103 86 L103 430 L80 430 Z" fill="${accent}" opacity="0.9"/>
      <path d="M245 90 L217 86 L217 430 L240 430 Z" fill="${accent}" opacity="0.9"/>
    `;
  }

  function getPattern(pattern, primary, secondary, accent) {
    const selected = pattern.toLowerCase();

    if (selected.includes("geometric")) {
      return `
        <g opacity="0.24">
          <path d="M30 390 L175 72 L208 72 L62 430 Z" fill="${accent}"/>
          <path d="M78 430 L255 120 L285 160 L140 430 Z" fill="${secondary}" opacity="0.45"/>
          <path d="M42 225 L148 165 L198 215 L78 285 Z" fill="${accent}" opacity="0.55"/>
          <path d="M182 95 L265 165 L222 210 L140 135 Z" fill="${secondary}" opacity="0.25"/>
        </g>
      `;
    }

    if (selected.includes("abstract")) {
      return `
        <path d="M15 150 C75 85 135 145 190 95 C235 55 282 80 315 40 L320 135 C250 160 215 220 150 190 C92 165 55 210 15 255 Z" fill="${accent}" opacity="0.46"/>
        <path d="M0 320 C70 260 120 350 185 290 C235 245 270 255 320 215 L320 430 L0 430 Z" fill="${secondary}" opacity="0.22"/>
        <path d="M50 75 C105 145 195 95 270 170" fill="none" stroke="${secondary}" stroke-width="12" opacity="0.18"/>
      `;
    }

    if (selected.includes("gradient")) {
      return `
        <rect x="0" y="0" width="320" height="460" fill="url(#templateGradient)" opacity="0.65"/>
        <path d="M0 320 L320 185 L320 430 L0 430 Z" fill="${accent}" opacity="0.35"/>
      `;
    }

    if (selected.includes("thematic")) {
      return `
        <g opacity="0.18" fill="${secondary}">
          <path d="M160 95 l18 36 40 6 -29 28 7 40 -36 -19 -36 19 7 -40 -29 -28 40 -6z"/>
          <path d="M82 260 l12 25 28 4 -20 19 5 28 -25 -13 -25 13 5 -28 -20 -19 28 -4z"/>
          <path d="M240 285 l13 27 30 4 -22 21 5 30 -26 -15 -27 15 5 -30 -22 -21 30 -4z"/>
        </g>
      `;
    }

    return `
      <g opacity="0.12" fill="${secondary}">
        <circle cx="90" cy="130" r="3"/>
        <circle cx="120" cy="165" r="3"/>
        <circle cx="150" cy="200" r="3"/>
        <circle cx="180" cy="235" r="3"/>
        <circle cx="210" cy="270" r="3"/>
        <circle cx="90" cy="315" r="3"/>
        <circle cx="120" cy="350" r="3"/>
        <circle cx="150" cy="385" r="3"/>
      </g>
    `;
  }

  function jerseyPanel(side) {
    const section = getValue("sectionType", "basketball");
    const style = getValue("styleDirection", "Sando");
    const neckline = getValue("neckDirection", "Roundneck");
    const lining = getValue("liningDirection", "Plain Ribbing");
    const sidePanel = getValue("sidePanelDirection", "Plain");
    const pattern = getValue("patternDirection", "Plain");

    const primary = getValue("primaryColor", "#0d0d0d");
    const secondary = getValue("secondaryColor", "#f2f2f2");
    const accent = getValue("accentColor", "#7b35ff");

    const team = safeText(getValue("teamText", "BOSSMERKSPH").toUpperCase());
    const surname = safeText(getValue("surnameText", "PLAYER").toUpperCase());
    const number = safeText(getValue("printText", "24").toUpperCase());

    const bodyPath = getBodyPath(section, style, side);
    const isBack = side === "back";
    const nameText = isBack ? surname : team;
    const nameSize = nameText.length > 11 ? 21 : 27;
    const numberSize = number.length > 2 ? 70 : 94;

    return `
      <g class="template-piece">
        ${getHood(style, primary, secondary, accent, side)}
        ${getSleeves(section, style, primary, secondary, accent)}

        <path d="${bodyPath}" fill="${primary}" stroke="#ffffff" stroke-width="4"/>

        <clipPath id="clip-${side}">
          <path d="${bodyPath}"/>
        </clipPath>

        <g clip-path="url(#clip-${side})">
          <rect x="0" y="0" width="320" height="460" fill="${primary}"/>
          ${getPattern(pattern, primary, secondary, accent)}
          ${getPanelShapes(sidePanel, secondary, accent)}

          <path d="M160 45 L205 430 L115 430 Z" fill="#ffffff" opacity="0.035"/>
          <path d="M0 0 L320 0 L320 460 L0 460 Z" fill="url(#fabricTexture)" opacity="0.28"/>
        </g>

        ${getArmCut(section, style, "#ffffff")}
        ${getNeck(section, neckline, secondary, primary)}
        ${getLining(lining, secondary, accent)}

        <image href="assets/brand-logo.png" x="${isBack ? 142 : 207}" y="${isBack ? 120 : 108}" width="36" height="36"/>

        <text x="160" y="${isBack ? 192 : 220}" text-anchor="middle"
          fill="${secondary}" stroke="#111111" stroke-width="3" paint-order="stroke"
          font-size="${nameSize}" font-family="Arial Black, Impact, sans-serif"
          font-weight="900" letter-spacing="1">
          ${nameText}
        </text>

        <text x="160" y="${isBack ? 305 : 325}" text-anchor="middle"
          fill="${secondary}" stroke="#111111" stroke-width="5" paint-order="stroke"
          font-size="${numberSize}" font-family="Arial Black, Impact, sans-serif"
          font-weight="900">
          ${number}
        </text>

        ${
          isBack
            ? ""
            : `
              <text x="112" y="185" text-anchor="middle" fill="${secondary}"
                font-size="16" font-family="Arial Black, Impact, sans-serif"
                font-weight="900">
                ES 20
              </text>
              <text x="112" y="207" text-anchor="middle" fill="${secondary}"
                font-size="16" font-family="Arial Black, Impact, sans-serif"
                font-weight="900">
                TD 24
              </text>
            `
        }

        <rect x="125" y="405" width="70" height="22" rx="3" fill="#111111" opacity="0.75"/>
        <text x="160" y="421" text-anchor="middle" fill="#ffffff"
          font-size="9" font-family="Arial, sans-serif" font-weight="800" letter-spacing="1.2">
          BOSS APPAREL
        </text>
      </g>
    `;
  }

  function lowerPanel(side) {
    const primary = getValue("primaryColor", "#0d0d0d");
    const secondary = getValue("secondaryColor", "#f2f2f2");
    const accent = getValue("accentColor", "#7b35ff");
    const pattern = getValue("patternDirection", "Plain");
    const number = safeText(getValue("printText", "24").toUpperCase());

    const path = "M50 70 L270 70 L292 230 L190 230 L160 145 L130 230 L28 230 Z";

    return `
      <g class="template-piece">
        <path d="${path}" fill="${primary}" stroke="#ffffff" stroke-width="4"/>

        <clipPath id="clip-lower-${side}">
          <path d="${path}"/>
        </clipPath>

        <g clip-path="url(#clip-lower-${side})">
          <rect x="20" y="60" width="280" height="180" fill="${primary}"/>
          ${getPattern(pattern, primary, secondary, accent)}

          <path d="M35 85 L110 75 L130 230 L35 230 Z" fill="${accent}" opacity="0.95"/>
          <path d="M285 85 L210 75 L190 230 L285 230 Z" fill="${accent}" opacity="0.95"/>
          <path d="M160 145 L190 230 L130 230 Z" fill="#ffffff" opacity="0.08"/>
        </g>

        <path d="M55 73 L265 73" stroke="${secondary}" stroke-width="9"/>

        <text x="${side === "front" ? 220 : 100}" y="185" text-anchor="middle"
          fill="${secondary}" stroke="#111111" stroke-width="3" paint-order="stroke"
          font-size="40" font-family="Arial Black, Impact, sans-serif" font-weight="900">
          ${number}
        </text>
      </g>
    `;
  }

  function renderMockup() {
    const section = getValue("sectionType", "basketball");
    const product = sectionNames[section] || "Basketball Jerseys";
    const fabric = getValue("fabricType", "US Polydex (220 GSM)");
    const style = getValue("styleDirection", "Sando");
    const pattern = getValue("patternDirection", "Plain");
    const quantity = Number(getValue("quantityInput", "12"));

    const showLower = section === "basketball";
    const freebiesEligible = quantity > 12;

    const stage = $("#mockupStage");
    if (!stage) return;

    stage.innerHTML = `
      <svg class="flat-template-svg" viewBox="0 0 1280 980"" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${safeText(product)} dynamic flat sublimation form">
        <defs>
          <linearGradient id="templateGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="rgba(255,255,255,0.20)"/>
            <stop offset="45%" stop-color="rgba(255,255,255,0.03)"/>
            <stop offset="100%" stop-color="rgba(0,0,0,0.38)"/>
          </linearGradient>

          <pattern id="fabricTexture" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M0 18 L18 0" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1"/>
          </pattern>

          <filter id="templateShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="20" stdDeviation="15" flood-color="rgba(0,0,0,0.55)"/>
          </filter>
        </defs>

        <rect width="1280" height="980" rx="32" fill="#f5f5f5"/>

        <rect x="0" y="0" width="1280" height="78" fill="#111111"/>
        <image href="assets/brand-logo.png" x="34" y="14" width="50" height="50"/>
        <text x="98" y="48" fill="#ffffff" font-size="25" font-family="Arial Black, Impact, sans-serif" letter-spacing="2">
          BOSSMERKSPH APPAREL
        </text>

        <text x="1005" y="32" fill="#ffffff" font-size="12" font-family="Arial, sans-serif" font-weight="700" letter-spacing="1.5">
          PRODUCT:
        </text>
        <text x="1005" y="54" fill="#ffffff" font-size="14" font-family="Arial Black, Impact, sans-serif">
          ${safeText(product)}
        </text>

        <text x="760" y="32" fill="#ffffff" font-size="12" font-family="Arial, sans-serif" font-weight="700" letter-spacing="1.5">
          FABRIC:
        </text>
        <text x="760" y="54" fill="#ffffff" font-size="14" font-family="Arial Black, Impact, sans-serif">
          ${safeText(fabric)}
        </text>

        <text x="510" y="32" fill="#ffffff" font-size="12" font-family="Arial, sans-serif" font-weight="700" letter-spacing="1.5">
          STYLE:
        </text>
        <text x="510" y="54" fill="#ffffff" font-size="14" font-family="Arial Black, Impact, sans-serif">
          ${safeText(style)}
        </text>

        <text x="190" y="180" fill="#111111" font-size="22" font-family="Arial Black, Impact, sans-serif" letter-spacing="5">
          FRONT UPPER
        </text>

        <text x="840" y="180" fill="#111111" font-size="22" font-family="Arial Black, Impact, sans-serif" letter-spacing="5">
          BACK UPPER
        </text>

        <g transform="translate(130,165)" filter="url(#templateShadow)">
          ${jerseyPanel("front")}
        </g>

        <g transform="translate(790,165)" filter="url(#templateShadow)">
          ${jerseyPanel("back")}
        </g>

        ${
          showLower
            ? `
              <text x="210" y="650" fill="#111111" font-size="20" font-family="Arial Black, Impact, sans-serif" letter-spacing="4">
                FRONT LOWER
              </text>
              <text x="850" y="650" fill="#111111" font-size="20" font-family="Arial Black, Impact, sans-serif" letter-spacing="4">
                BACK LOWER
              </text>

              <g transform="translate(150,640)" filter="url(#templateShadow)">
                ${lowerPanel("front")}
              </g>

              <g transform="translate(780,640)" filter="url(#templateShadow)">
                ${lowerPanel("back")}
              </g>
            `
            : ""
        }

        <rect x="0" y="920" width="1280" height="60" fill="#111111"/>
        <text x="35" y="956" fill="#ffffff" font-size="13" font-family="Arial, sans-serif" letter-spacing="1.2">
          DYNAMIC SUBLIMATION FORM PREVIEW ONLY • FINAL CUTTING PATTERN AND PRINT LAYOUT MAY BE ADJUSTED BEFORE PRODUCTION
        </text>

        ${
          freebiesEligible
            ? `
              <rect x="990" y="936" width="250" height="28" rx="14" fill="#ffffff"/>
              <text x="1115" y="956" fill="#111111" text-anchor="middle" font-size="12" font-family="Arial Black, Impact, sans-serif">
                FREEBIES ELIGIBLE</text>
            `
            : ""
        }
      </svg>
    `;

    const previewTitle = document.querySelector("[data-preview-title]");
    if (previewTitle) {
      previewTitle.textContent = `${product} / ${style}`;
    }

    const badge = $("#previewBadge");
    if (badge) {
      badge.textContent = showLower ? "Upper + Lower Form" : "Upper Form";
    }

    $("#summaryProduct").textContent = product;
    $("#summaryFabric").textContent = fabric;
    $("#summaryStyle").textContent = style;
    $("#summaryPattern").textContent = pattern;
  }

  function generatePrompt() {
    const section = getValue("sectionType", "basketball");
    const product = sectionNames[section] || "Basketball Jerseys";

    const prompt = [
      `Create a flat sublimation jersey form layout for ${product}.`,
      `Show front upper, back upper, and lower panels if applicable.`,
      `Jersey type: ${getValue("jerseyType")}.`,
      `Fabric: ${getValue("fabricType")}.`,
      `Style: ${getValue("styleDirection")}.`,
      `Neckline: ${getValue("neckDirection")}.`,
      `Back cut: ${getValue("backDirection")}.`,
      `Linings: ${getValue("liningDirection")}.`,
      `Side panel style: ${getValue("sidePanelDirection")}.`,
      `Pattern: ${getValue("patternDirection")}.`,
      `Colors: primary ${getValue("primaryColor")}, secondary ${getValue("secondaryColor")}, accent ${getValue("accentColor")}.`,
      `Front team name: ${getValue("teamText")}.`,
      `Back surname: ${getValue("surnameText")}.`,
      `Number: ${getValue("printText")}.`,
      getValue("designBrief") ? `Client brief: ${getValue("designBrief")}.` : ""
    ].filter(Boolean).join(" ");

    $("#generatedPrompt").textContent = prompt;
  }

  function saveDesign() {
    const section = getValue("sectionType", "basketball");

    const design = {
      product: sectionNames[section],
      jerseyType: getValue("jerseyType"),
      fabric: getValue("fabricType"),
      style: getValue("styleDirection"),
      neckline: getValue("neckDirection"),
      backCut: getValue("backDirection"),
      linings: getValue("liningDirection"),
      sidePanel: getValue("sidePanelDirection"),
      pattern: getValue("patternDirection"),
      primaryColor: getValue("primaryColor"),
      secondaryColor: getValue("secondaryColor"),
      accentColor: getValue("accentColor"),
      teamText: getValue("teamText"),
      surname: getValue("surnameText"),
      number: getValue("printText"),
      quantity: getValue("quantityInput"),
      designBrief: getValue("designBrief"),
      savedAt: new Date().toISOString()
    };

    localStorage.setItem("bossmerksph_latest_design", JSON.stringify(design, null, 2));
    alert("Design form saved locally for demo preview.");
  }

  function applyTemplate() {
    $("#sectionType").value = "basketball";
    updateDependentOptions();

    $("#jerseyType").value = "Standard Jersey";
    $("#fabricType").value = "US Polydex (220 GSM)";
    $("#styleDirection").value = "Sando";
    $("#neckDirection").value = "V-Neck";
    $("#backDirection").value = "Normal Cut";
    $("#liningDirection").value = "Striped Ribbing";
    $("#sidePanelDirection").value = "Flared Wedge";
    $("#patternDirection").value = "Geometric";
    $("#primaryColor").value = "#0b0b0b";
    $("#secondaryColor").value = "#ffe100";
    $("#accentColor").value = "#ffb300";
    $("#teamText").value = "BASKETBALL";
    $("#surnameText").value = "BAUTISTA";
    $("#printText").value = "23";
    $("#quantityInput").value = "13";
    $("#designBrief").value = "Flat yellow and black basketball sublimation form with front upper, back upper, front lower, and back lower panels.";

    updateSwatchPreview();
    renderMockup();
    generatePrompt();
  }

  function bindEvents() {
    const watched = [
      "sectionType",
      "jerseyType",
      "fabricType",
      "styleDirection",
      "neckDirection",
      "backDirection",
      "liningDirection",
      "sidePanelDirection",
      "patternDirection",
      "primaryColor",
      "secondaryColor",
      "accentColor",
      "teamText",
      "surnameText",
      "printText",
      "quantityInput",
      "designBrief"
    ];

    watched.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;

      el.addEventListener("input", () => {
        if (id === "sectionType") updateDependentOptions();
        updateSwatchPreview();
        renderMockup();
      });

      el.addEventListener("change", () => {
        if (id === "sectionType") updateDependentOptions();
        updateSwatchPreview();
        renderMockup();
      });
    });

    $("#generatePromptBtn")?.addEventListener("click", generatePrompt);
    $("#saveDesignBtn")?.addEventListener("click", saveDesign);
    $("#templateBtn")?.addEventListener("click", applyTemplate);
  }

  document.addEventListener("DOMContentLoaded", () => {
    updateDependentOptions();
    updateSwatchPreview();
    bindEvents();
    renderMockup();
  });
})();