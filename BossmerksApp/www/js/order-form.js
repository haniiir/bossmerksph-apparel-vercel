(function () {
  if (window.__bossmerksphOrderFormLoaded) {
    console.warn("order-form.js already loaded. Duplicate script blocked.");
    return;
  }

  window.__bossmerksphOrderFormLoaded = true;
  window.__bossmerksphOrderSubmitting = false;

  const PRODUCT_OPTIONS = {
    "Basketball Jerseys": {
      types: ["Standard Jersey", "Reversible Jersey Sando"],
      fabrics: [
        "US Polydex (220 GSM)",
        "US Polydex (200 GSM)",
        "US Polydex (160 GSM)",
        "Aircool",
        "Semi-Aircool"
      ],
      styles: ["Sando", "Short Sleeves"]
    },
    "Volleyball Jerseys": {
      types: ["Standard Jersey", "Reversible Jersey"],
      fabrics: [
        "US Polydex (220 GSM)",
        "US Polydex (200 GSM)",
        "US Polydex (160 GSM)",
        "Aircool",
        "Semi-Aircool"
      ],
      styles: ["Short Sleeves", "Long Sleeves"]
    },
    "Warmer Jerseys": {
      types: ["Warmer Jersey", "Warmer Jersey w/ Hoodie"],
      fabrics: [
        "US Polydex (220 GSM)",
        "US Polydex (200 GSM)",
        "US Polydex (160 GSM)",
        "Aircool",
        "Semi-Aircool"
      ],
      styles: ["Long Sleeves", "Hoodie"]
    },
    "T-Shirts": {
      types: ["Standard T-Shirt", "Dri-Fit Shirt", "Pro Club Inspired"],
      fabrics: ["Dri-Fit", "US Polydex (220 GSM)", "US Polydex (200 GSM)"],
      styles: ["Short Sleeves", "Long Sleeves"]
    },
    "Polo Shirts": {
      types: ["Polo Shirt"],
      fabrics: ["US Polydex (220 GSM)", "US Polydex (200 GSM)", "Dri-Fit"],
      styles: ["Short Sleeves", "Long Sleeves"]
    }
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function $(selector) {
    return document.querySelector(selector);
  }

  function $all(selector) {
    return Array.from(document.querySelectorAll(selector));
  }

  function getAnyElement(ids) {
    for (const id of ids) {
      const element = byId(id);
      if (element) return element;
    }

    return null;
  }

  function getAnyValue(ids, fallback = "") {
    const element = getAnyElement(ids);

    if (!element) return fallback;

    if (element.type === "file") {
      return element.files && element.files.length > 0
        ? element.files[0].name
        : fallback;
    }

    return String(element.value || "").trim() || fallback;
  }

  function setAnyValue(ids, value) {
    const element = getAnyElement(ids);

    if (element) {
      element.value = value;
    }
  }

  function setTextByIds(ids, value) {
    const element = getAnyElement(ids);

    if (element) {
      element.textContent = value;
    }
  }

  function escapeText(value) {
    return String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function setStatus(message, type = "") {
    const status =
      byId("formStatus") ||
      byId("orderStatus") ||
      byId("quoteStatus") ||
      $(".form-status") ||
      $(".order-status");

    if (!status) {
      console.log(message);
      return;
    }

    status.textContent = message;
    status.className = `form-status ${type}`.trim();
  }

  function getOutputBox() {
    return (
      byId("generatedOrderRequest") ||
      byId("generatedOrder") ||
      byId("orderOutput") ||
      byId("orderRequestOutput") ||
      $("textarea[readonly]") ||
      $(".generated-order-request textarea")
    );
  }

  function setOutputText(text) {
    const output = getOutputBox();

    if (!output) return;

    if ("value" in output) {
      output.value = text;
    } else {
      output.textContent = text;
    }
  }

  function getOutputText() {
    const output = getOutputBox();

    if (!output) return "";

    if ("value" in output) {
      return output.value || "";
    }

    return output.textContent || "";
  }

  function populateSelect(select, options) {
    if (!select || !Array.isArray(options) || options.length === 0) return;

    const currentValue = select.value;

    select.innerHTML = options
      .map((option) => `<option value="${escapeText(option)}">${escapeText(option)}</option>`)
      .join("");

    if (options.includes(currentValue)) {
      select.value = currentValue;
    }
  }

  function getProductSectionElement() {
    return getAnyElement(["productSection", "sectionType", "jerseySection"]);
  }

  function getProductTypeElement() {
    return getAnyElement(["productType", "jerseyType"]);
  }

  function getFabricTypeElement() {
    return getAnyElement(["fabricType"]);
  }

  function getStyleElement() {
    return getAnyElement(["styleDirection", "jerseyStyle", "styleType"]);
  }

  function updateProductOptions() {
    const productSectionElement = getProductSectionElement();

    if (!productSectionElement) return;

    if (productSectionElement.options && productSectionElement.options.length <= 1) {
      productSectionElement.innerHTML = Object.keys(PRODUCT_OPTIONS)
        .map((section) => `<option value="${escapeText(section)}">${escapeText(section)}</option>`)
        .join("");
    }

    const section = productSectionElement.value || "Basketball Jerseys";
    const config = PRODUCT_OPTIONS[section] || PRODUCT_OPTIONS["Basketball Jerseys"];

    populateSelect(getProductTypeElement(), config.types);
    populateSelect(getFabricTypeElement(), config.fabrics);
    populateSelect(getStyleElement(), config.styles);
  }

  function loadLinkedDesignRequest() {
    const params = new URLSearchParams(window.location.search);

    const designRequestId = params.get("design_request_id") || "";
    const designRequestCode = params.get("design_request_code") || "";

    let designRequestIdInput = byId("designRequestId");
    let designRequestCodeInput = byId("designRequestCode");

    const form = byId("orderForm") || $("form");

    if (form && !designRequestIdInput) {
      designRequestIdInput = document.createElement("input");
      designRequestIdInput.type = "hidden";
      designRequestIdInput.id = "designRequestId";
      designRequestIdInput.name = "design_request_id";
      form.prepend(designRequestIdInput);
    }

    if (form && !designRequestCodeInput) {
      designRequestCodeInput = document.createElement("input");
      designRequestCodeInput.type = "hidden";
      designRequestCodeInput.id = "designRequestCode";
      designRequestCodeInput.name = "design_request_code";
      form.prepend(designRequestCodeInput);
    }

    if (designRequestIdInput) {
      designRequestIdInput.value = designRequestId;
    }

    if (designRequestCodeInput) {
      designRequestCodeInput.value = designRequestCode;
    }

    const notice = byId("linkedDesignNotice");
    const codeText = byId("linkedDesignCode");

    if (notice && designRequestId) {
      notice.hidden = false;
    }

    if (codeText && designRequestCode) {
      codeText.textContent = designRequestCode;
    }
  }

  function getPlayerContainer() {
    let container =
      byId("playersContainer") ||
      byId("playerRows") ||
      byId("playersList") ||
      byId("rosterRows") ||
      $(".players-container") ||
      $(".player-rows");

    if (container) return container;

    const addButton = byId("addPlayerBtn");

    if (!addButton) return null;

    container = document.createElement("div");
    container.id = "playersContainer";
    container.className = "players-container";

    const playerList =
      $(".player-list") ||
      addButton.closest(".order-card") ||
      addButton.closest(".form-card") ||
      addButton.closest(".order-section") ||
      addButton.parentElement;

    if (playerList) {
      playerList.appendChild(container);
    }

    return container;
  }

  function getPlayerRows() {
    return $all("#playersContainer .player-row, [data-player-row], .player-row, .roster-row");
  }

  function createPlayerRow(index) {
    const row = document.createElement("div");
    row.className = "player-row";
    row.setAttribute("data-player-row", "true");

    row.innerHTML = `
      <span class="player-row-number">${index}</span>

      <input
        class="input player-name"
        type="text"
        placeholder="Surname"
        aria-label="Player surname"
        data-player-name
      />

      <input
        class="input player-number"
        type="text"
        placeholder="Number"
        aria-label="Player number"
        data-player-number
      />

      <select class="select player-size" aria-label="Size" data-player-size>
        <option value="XS">XS</option>
        <option value="S">S</option>
        <option value="M" selected>M</option>
        <option value="L">L</option>
        <option value="XL">XL</option>
        <option value="2XL">2XL</option>
        <option value="3XL">3XL</option>
        <option value="4XL">4XL</option>
      </select>

      <select class="select player-gender" aria-label="Gender" data-player-gender>
        <option value="Male" selected>Male</option>
        <option value="Female">Female</option>
        <option value="Unisex">Unisex</option>
      </select>

      <button class="btn btn-outline remove-player-btn" type="button" aria-label="Remove player">
        ×
      </button>
    `;

    return row;
  }

  function renumberPlayerRows() {
    getPlayerRows().forEach((row, index) => {
      const number = row.querySelector(".player-row-number");

      if (number) {
        number.textContent = String(index + 1);
      }
    });
  }

  function addPlayerRow() {
    const container = getPlayerContainer();

    if (!container) {
      setStatus("Player container was not found.", "error");
      return;
    }

    const row = createPlayerRow(getPlayerRows().length + 1);
    container.appendChild(row);

    updateSummary();
  }

  function removePlayerRow(button) {
    const row = button.closest(".player-row, [data-player-row], .roster-row");

    if (!row) return;

    row.remove();
    renumberPlayerRows();
    updateSummary();
  }

  function collectPlayers() {
    return getPlayerRows()
      .map((row, index) => {
        const nameInput = row.querySelector("[data-player-name], .player-name");
        const numberInput = row.querySelector("[data-player-number], .player-number");
        const sizeInput = row.querySelector("[data-player-size], .player-size");
        const genderInput = row.querySelector("[data-player-gender], .player-gender");

        return {
          row: index + 1,
          name: nameInput ? nameInput.value.trim() : "",
          number: numberInput ? numberInput.value.trim() : "",
          size: sizeInput ? sizeInput.value.trim() : "",
          gender: genderInput ? genderInput.value.trim() : ""
        };
      })
      .filter((player) => {
        return player.name || player.number || player.size || player.gender;
      });
  }

  function getQuantity() {
    const rawQuantity = getAnyValue(["quantity", "orderQuantity", "qty"], "");
    const parsedQuantity = Number.parseInt(rawQuantity, 10);

    if (Number.isFinite(parsedQuantity) && parsedQuantity > 0) {
      return parsedQuantity;
    }

    const players = collectPlayers();

    if (players.length > 0) {
      return players.length;
    }

    return 1;
  }

  function getFreebieText(quantity) {
    return quantity >= 20 ? "Eligible for freebies" : "Not eligible";
  }

  function collectOrderData() {
    const referenceInput = getAnyElement([
      "designReference",
      "referenceFile",
      "uploadDesignReference"
    ]);

    const designReferenceFile =
      referenceInput && referenceInput.files && referenceInput.files.length > 0
        ? referenceInput.files[0].name
        : "No file selected";

    const productSection = getAnyValue(
      ["productSection", "sectionType", "jerseySection"],
      "Basketball Jerseys"
    );

    const productType = getAnyValue(
      ["productType", "jerseyType"],
      "Standard Jersey"
    );

    const fabricType = getAnyValue(
      ["fabricType"],
      "US Polydex (220 GSM)"
    );

    const jerseyStyle = getAnyValue(
      ["styleDirection", "jerseyStyle", "styleType"],
      "Sando"
    );

    const quantity = getQuantity();
    const players = collectPlayers();

    const primaryColor = getAnyValue(["primaryColor"], "");
    const secondaryColor = getAnyValue(["secondaryColor"], "");
    const accentColor = getAnyValue(["accentColor"], "");
    const preferredColors = getAnyValue(["preferredColors"], "");

    return {
      designRequestId: getAnyValue(["designRequestId"], ""),
      designRequestCode: getAnyValue(["designRequestCode"], ""),

      fullName: getAnyValue(["fullName", "customerName", "name"], ""),
      contactNumber: getAnyValue(["contactNumber", "phoneNumber", "phone", "customerPhone"], ""),
      emailAddress: getAnyValue(["emailAddress", "email", "customerEmail"], ""),
      teamOrganization: getAnyValue(["teamOrganization", "teamOrg", "organization", "teamName"], ""),
      deliveryAddress: getAnyValue(["deliveryAddress", "pickupAddress", "address"], "NA"),

      productSection,
      productType,
      fabricType,
      jerseyStyle,
      neckline: getAnyValue(["neckDirection", "neckline"], "Roundneck"),
      backCut: getAnyValue(["backDirection", "backCut"], "Normal Cut"),
      linings: getAnyValue(["liningDirection", "linings"], "Plain Ribbing"),
      sidePanel: getAnyValue(["sideDirection", "sidePanel"], "Plain"),
      pattern: getAnyValue(["patternDirection", "pattern"], "Plain"),

      primaryColor,
      secondaryColor,
      accentColor,
      preferredColors: preferredColors || [primaryColor, secondaryColor, accentColor].filter(Boolean).join(", "),

      quantity,
      players,
      designReferenceFile,
      designInstructions: getAnyValue(["designInstructions", "designBrief", "instructions"], "N/A"),
      targetDate: getAnyValue(["targetDate", "deadline", "targetDeadline"], ""),

      freebies: getFreebieText(quantity)
    };
  }

  function validateOrderData(data) {
    if (!data.fullName) return "Please enter the customer's full name.";
    if (!data.contactNumber) return "Please enter a contact number.";
    if (!data.emailAddress) return "Please enter an email address.";
    if (!data.productSection) return "Please select a product section.";
    if (!data.productType) return "Please select a product type.";
    if (!data.fabricType) return "Please select a fabric type.";
    if (!data.quantity || data.quantity <= 0) return "Please enter a valid quantity.";

    return "";
  }

  function buildPlayerText(players) {
    if (!players.length) {
      return "No player list added.";
    }

    return players
      .map((player, index) => {
        const name = player.name || `Player ${index + 1}`;
        const number = player.number || "N/A";
        const size = player.size || "N/A";
        const gender = player.gender || "N/A";

        return `${index + 1}. ${name} | #${number} | ${size} | ${gender}`;
      })
      .join("\n");
  }

  function buildOrderRequestText(data, orderCode = "Pending") {
    const linkedDesignLine = data.designRequestCode
      ? `Linked Design Request: ${data.designRequestCode} (ID: ${data.designRequestId})`
      : "Linked Design Request: None";

    return `BOSSMERKSPH APPAREL ORDER REQUEST
Order Code: ${orderCode}
${linkedDesignLine}

CLIENT INFORMATION
Full Name: ${data.fullName || "N/A"}
Contact Number: ${data.contactNumber || "N/A"}
Email Address: ${data.emailAddress || "N/A"}
Team / Organization: ${data.teamOrganization || "N/A"}
Delivery / Pickup Address: ${data.deliveryAddress || "NA"}

PRODUCT DETAILS
Product Section: ${data.productSection}
Product Type: ${data.productType}
Fabric Type: ${data.fabricType}
Style: ${data.jerseyStyle}
Neckline: ${data.neckline}
Back Cut: ${data.backCut}
Linings: ${data.linings}
Side Panel Style: ${data.sidePanel}
Pattern Selection: ${data.pattern}
Preferred Colors: ${data.preferredColors || "N/A"}

ORDER DETAILS
Quantity: ${data.quantity}
Target Date: ${data.targetDate || "N/A"}
Freebies: ${data.freebies}

PLAYER LIST
${buildPlayerText(data.players)}

DESIGN REFERENCE
Reference File:
${data.designReferenceFile || "No file selected"}

Design Instructions:
${data.designInstructions || "N/A"}

NOTE:
This request was generated from the Bossmerksph Apparel website form.
Design reference files should be sent separately if needed.`;
  }

  function updateSummary() {
    const data = collectOrderData();

    setTextByIds(["summaryProduct", "productSummary"], `${data.productType}, ${data.fabricType}`);
    setTextByIds(["summaryQuantity", "quantitySummary"], String(data.quantity));
    setTextByIds(["summaryPlayers", "playersSummary", "playersAdded"], String(data.players.length));
    setTextByIds(["summaryFreebies", "freebiesSummary", "freebieSummary"], data.freebies);

    setOutputText(buildOrderRequestText(data));
  }

  async function copyOrder() {
    const text = getOutputText() || buildOrderRequestText(collectOrderData());

    try {
      await navigator.clipboard.writeText(text);
      setStatus("Order details copied to clipboard.", "success");
    } catch (error) {
      setStatus("Unable to copy automatically. Please copy the text manually.", "error");
    }
  }

  function downloadOrder() {
    const data = collectOrderData();
    const text = getOutputText() || buildOrderRequestText(data);
    const fileName = `bossmerksph-order-request-${Date.now()}.txt`;

    const blob = new Blob([text], {
      type: "text/plain;charset=utf-8"
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = fileName;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(link.href);

    setStatus("Order request TXT downloaded.", "success");
  }

  function resetForm() {
    const form = byId("orderForm") || $("form");

    if (form) {
      form.reset();
    }

    const playerContainer = getPlayerContainer();

    if (playerContainer) {
      playerContainer.innerHTML = "";
    }

    setOutputText("Generated order details will appear here.");
    setStatus("Form has been reset.", "");

    const viewReceiptBtn = byId("viewReceiptBtn");

    if (viewReceiptBtn) {
      viewReceiptBtn.hidden = true;
    }

    loadLinkedDesignRequest();
    updateProductOptions();
    updateSummary();
  }

  function viewReceipt() {
    const latest = localStorage.getItem("bossmerksph_latest_order");

    if (!latest) {
      window.open("receipt.html", "_blank");
      return;
    }

    try {
      const parsed = JSON.parse(latest);
      const orderCode = parsed.orderCode || "";
      const orderId = parsed.orderId || "";

      const params = new URLSearchParams();

      if (orderId) params.set("order_id", orderId);
      if (orderCode) params.set("order_code", orderCode);

      window.open(`receipt.html?${params.toString()}`, "_blank");
    } catch (error) {
      window.open("receipt.html", "_blank");
    }
  }

  async function submitOrder(event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    if (window.__bossmerksphOrderSubmitting) {
      console.warn("Duplicate order submit blocked.");
      return;
    }

    const data = collectOrderData();
    const validationError = validateOrderData(data);

    if (validationError) {
      setStatus(validationError, "error");
      return;
    }

    const submitBtn = byId("generateOrderBtn") || byId("submitOrderBtn");

    window.__bossmerksphOrderSubmitting = true;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting...";
    }

    setStatus("Submitting order to database...", "loading");

    try {
      const response = await fetch("php/save_order.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      });

      const rawText = await response.text();

      let result;

      try {
        result = JSON.parse(rawText);
      } catch (error) {
        throw new Error("PHP returned invalid response: " + rawText);
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to submit order.");
      }

      const orderCode =
        result.order_code ||
        result.orderCode ||
        result.code ||
        `ORDER-${String(result.order_id || result.orderId || Date.now()).padStart(5, "0")}`;

      const orderId = result.order_id || result.orderId || "";

      const finalText = buildOrderRequestText(data, orderCode);
      setOutputText(finalText);

      localStorage.setItem(
        "bossmerksph_latest_order",
        JSON.stringify({
          orderId,
          orderCode,
          data,
          orderText: finalText,
          submittedAt: new Date().toISOString()
        })
      );

      localStorage.setItem(
        "bossmerksph_latest_receipt",
        JSON.stringify({
          orderId,
          orderCode,
          data,
          orderText: finalText,
          submittedAt: new Date().toISOString()
        })
      );

      const viewReceiptBtn = byId("viewReceiptBtn");

      if (viewReceiptBtn) {
        viewReceiptBtn.hidden = false;
      }

      setStatus(`Order submitted successfully. ${orderCode}`, "success");
    } catch (error) {
      setStatus(error.message || "Server error while submitting order.", "error");
      console.error(error);
    } finally {
      window.__bossmerksphOrderSubmitting = false;

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Order";
      }
    }
  }

  function bindEvents() {
    const form = byId("orderForm") || $("form");
    const submitBtn = byId("generateOrderBtn") || byId("submitOrderBtn");
    const copyBtn = byId("copyOrderBtn");
    const downloadBtn = byId("downloadOrderBtn");
    const resetBtn = byId("resetOrderBtn");
    const viewReceiptBtn = byId("viewReceiptBtn");

    if (form) {
      form.addEventListener("submit", submitOrder);
    }

    if (submitBtn) {
      submitBtn.type = "button";
      submitBtn.addEventListener("click", submitOrder);
    }

    if (copyBtn) {
      copyBtn.type = "button";
      copyBtn.addEventListener("click", copyOrder);
    }

    if (downloadBtn) {
      downloadBtn.type = "button";
      downloadBtn.addEventListener("click", downloadOrder);
    }

    if (resetBtn) {
      resetBtn.type = "button";
      resetBtn.addEventListener("click", resetForm);
    }

    if (viewReceiptBtn) {
      viewReceiptBtn.type = "button";
      viewReceiptBtn.addEventListener("click", viewReceipt);
    }

    document.addEventListener("click", (event) => {
      const addButton = event.target.closest("#addPlayerBtn");

      if (addButton) {
        event.preventDefault();
        event.stopPropagation();
        addPlayerRow();
        return;
      }

      const removeButton = event.target.closest(".remove-player-btn, [data-remove-player]");

      if (removeButton) {
        event.preventDefault();
        event.stopPropagation();
        removePlayerRow(removeButton);
      }
    });

    document.addEventListener("input", (event) => {
      if (
        event.target.closest("#orderForm") ||
        event.target.closest(".order-section") ||
        event.target.closest(".players-container")
      ) {
        updateSummary();
      }
    });

    document.addEventListener("change", (event) => {
      if (event.target === getProductSectionElement()) {
        updateProductOptions();
      }

      if (
        event.target.closest("#orderForm") ||
        event.target.closest(".order-section") ||
        event.target.closest(".players-container")
      ) {
        updateSummary();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadLinkedDesignRequest();
    updateProductOptions();
    getPlayerContainer();
    bindEvents();
    updateSummary();
  });
})();