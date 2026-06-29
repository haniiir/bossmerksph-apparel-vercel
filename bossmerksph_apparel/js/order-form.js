(() => {
  const $ = (selector) => document.querySelector(selector);

  const productConfig = {
    basketball: {
      label: "Basketball Jerseys",
      types: ["Standard Jersey", "Reversible Jersey Sando"],
      fabrics: ["US Polydex (220 GSM)", "US Polydex (200 GSM)", "US Polydex (160 GSM)", "Aircool", "Semi-Aircool"],
      styles: ["Sando", "Short Sleeves"],
      jerseyFields: true
    },
    warmer: {
      label: "Warmer Jersey w/ Hoodie",
      types: ["Warmer Jersey w/ Hoodie"],
      fabrics: ["US Polydex (220 GSM)", "US Polydex (200 GSM)", "Aircool", "Semi-Aircool"],
      styles: ["Short Sleeves", "Long Sleeves", "Hoodie"],
      jerseyFields: true
    },
    tshirt: {
      label: "T-Shirt",
      types: ["Standard T-Shirt"],
      fabrics: ["US Polydex (220 GSM)", "US Polydex (200 GSM)", "Aircool", "Semi-Aircool", "Dri-Fit"],
      styles: ["Short Sleeves", "Long Sleeves"],
      jerseyFields: true
    },
    polo: {
      label: "Polo Shirt",
      types: ["Polo Shirt"],
      fabrics: ["US Polydex (220 GSM)", "US Polydex (200 GSM)"],
      styles: ["Short Sleeves", "Long Sleeves"],
      jerseyFields: false
    },
    dtf: {
      label: "Direct-to-Film Merchandise",
      types: ["Proclub", "Yalex", "Drifit", "Sweatshirt", "Uniform", "Hoodie/Jacket", "Tote Bag", "Caps", "Mug"],
      fabrics: ["N/A"],
      styles: ["Direct-to-Film Print"],
      jerseyFields: false
    }
  };

  function value(id) {
    return document.getElementById(id)?.value.trim() || "";
  }

  function setStatus(message, type = "") {
    const status = $("#formStatus");
    if (!status) return;

    status.textContent = message;
    status.className = `form-status ${type}`.trim();
  }

  function setOptions(id, options) {
    const select = document.getElementById(id);
    if (!select) return;

    const oldValue = select.value;
    select.innerHTML = options.map((option) => `<option>${option}</option>`).join("");

    if (options.includes(oldValue)) {
      select.value = oldValue;
    }
  }

  function updateProductOptions() {
    const section = value("productSection") || "basketball";
    const config = productConfig[section] || productConfig.basketball;

    setOptions("productType", config.types);
    setOptions("fabricType", config.fabrics);
    setOptions("styleType", config.styles);

    ["neckline", "backCut", "linings", "sidePanel", "patternSelection"].forEach((id) => {
      const field = document.getElementById(id);
      if (!field) return;

      field.disabled = !config.jerseyFields;

      if (!config.jerseyFields) {
        field.value = "N/A";
      }
    });

    updateFreebieNotice();
    updateSummary();
  }

  function updateFreebieNotice() {
    const quantity = Number(value("quantity") || 0);
    const notice = $("#freebieNotice");

    if (!notice) return;

    if (quantity > 12) {
      notice.hidden = false;
      notice.textContent = "Freebies eligible: quantity exceeds 12. Muse/coach item may apply.";
    } else {
      notice.hidden = true;
      notice.textContent = "";
    }
  }

  function createPlayerRow(index) {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td class="player-index">${index}</td>
      <td><input class="table-input player-surname" type="text" placeholder="SURNAME"></td>
      <td><input class="table-input player-number" type="number" placeholder="24"></td>
      <td>
        <select class="table-input player-size">
          <option>XS</option>
          <option>S</option>
          <option selected>M</option>
          <option>L</option>
          <option>XL</option>
          <option>2XL</option>
          <option>3XL</option>
          <option>4XL</option>
        </select>
      </td>
      <td>
        <select class="table-input player-gender">
          <option>Male</option>
          <option>Female</option>
          <option>Unisex</option>
        </select>
      </td>
      <td><button class="remove-player" type="button" aria-label="Remove player">×</button></td>
    `;

    row.querySelector(".remove-player").addEventListener("click", () => {
      row.remove();
      renumberPlayers();
      syncQuantityFromRows();
      updateSummary();
    });

    row.querySelectorAll("input, select").forEach((field) => {
      field.addEventListener("input", updateSummary);
      field.addEventListener("change", updateSummary);
    });

    return row;
  }

  function addPlayerRow() {
    const tbody = $("#playerRows");
    if (!tbody) return;

    tbody.appendChild(createPlayerRow(tbody.children.length + 1));
    syncQuantityFromRows();
    updateSummary();
  }

  function renumberPlayers() {
    document.querySelectorAll("#playerRows tr").forEach((row, index) => {
      const indexCell = row.querySelector(".player-index");
      if (indexCell) indexCell.textContent = index + 1;
    });
  }

  function syncQuantityFromRows() {
    const rows = document.querySelectorAll("#playerRows tr").length;
    const quantityInput = $("#quantity");

    if (quantityInput && rows > 0) {
      quantityInput.value = rows;
    }

    updateFreebieNotice();
  }

  function getPlayers() {
    return [...document.querySelectorAll("#playerRows tr")]
      .map((row) => ({
        surname: row.querySelector(".player-surname")?.value.trim() || "",
        number: row.querySelector(".player-number")?.value.trim() || "",
        size: row.querySelector(".player-size")?.value || "",
        gender: row.querySelector(".player-gender")?.value || ""
      }))
      .filter((player) => player.surname || player.number);
  }

  function collectData() {
    const section = value("productSection") || "basketball";
    const config = productConfig[section] || productConfig.basketball;

    return {
      client: {
        name: value("clientName"),
        contact: value("contactNumber"),
        email: value("emailAddress"),
        team: value("teamName"),
        address: value("deliveryAddress")
      },
      product: {
        section: config.label,
        type: value("productType"),
        fabric: value("fabricType"),
        style: value("styleType"),
        gender: value("gender"),
        composition: value("orderComposition"),
        neckline: value("neckline"),
        backCut: value("backCut"),
        linings: value("linings"),
        sidePanel: value("sidePanel"),
        pattern: value("patternSelection")
      },
      order: {
        quantity: Number(value("quantity") || 0),
        defaultSize: value("defaultSize"),
        targetDate: value("targetDate"),
        designInstructions: value("designInstructions"),
        freebiesEligible: Number(value("quantity") || 0) > 12
      },
      players: getPlayers()
    };
  }

  function validate(data) {
    if (!data.client.name) return "Please enter the client full name.";
    if (!data.client.contact) return "Please enter the contact number.";
    if (!data.client.team) return "Please enter the team or organization name.";
    if (!data.order.quantity || data.order.quantity < 1) return "Quantity must be at least 1.";

    return "";
  }

  function formatOrderMessage(data, result = null) {
    const playerLines = data.players.length
      ? data.players.map((player, index) => {
          return `${index + 1}. ${player.surname || "N/A"} | #${player.number || "N/A"} | ${player.size || "N/A"} | ${player.gender || "N/A"}`;
        }).join("\n")
      : "No player list added.";

    return `
BOSSMERKSPH APPAREL ORDER REQUEST
${result ? `Order Code: ${result.order_code}` : ""}

CLIENT INFORMATION
Full Name: ${data.client.name}
Contact Number: ${data.client.contact}
Email Address: ${data.client.email || "N/A"}
Team / Organization: ${data.client.team}
Delivery / Pickup Address: ${data.client.address || "N/A"}

PRODUCT DETAILS
Product Section: ${data.product.section}
Product Type: ${data.product.type}
Fabric Type: ${data.product.fabric}
Style: ${data.product.style}
Gender: ${data.product.gender}
Order Composition: ${data.product.composition}
Neckline: ${data.product.neckline}
Back Cut: ${data.product.backCut}
Linings: ${data.product.linings}
Side Panel Style: ${data.product.sidePanel}
Pattern Selection: ${data.product.pattern}

QUANTITY / SIZE
Total Quantity: ${data.order.quantity}
Default Size: ${data.order.defaultSize}
Target Date: ${data.order.targetDate || "N/A"}
Freebies Eligible: ${data.order.freebiesEligible ? "Yes" : "No"}

PLAYER LIST
${playerLines}

DESIGN INSTRUCTIONS
${data.order.designInstructions || "N/A"}
`.trim();
  }

  function updateSummary() {
    const summary = $("#orderSummary");
    if (!summary) return;

    const data = collectData();

    summary.innerHTML = `
      <div class="summary-item">
        <span>Client</span>
        <strong>${data.client.name || "Not set"}</strong>
      </div>
      <div class="summary-item">
        <span>Team</span>
        <strong>${data.client.team || "Not set"}</strong>
      </div>
      <div class="summary-item">
        <span>Product</span>
        <strong>${data.product.section} — ${data.product.type || "Not set"}</strong>
      </div>
      <div class="summary-item">
        <span>Fabric / Style</span>
        <strong>${data.product.fabric || "N/A"} / ${data.product.style || "N/A"}</strong>
      </div>
      <div class="summary-item">
        <span>Quantity</span>
        <strong>${data.order.quantity || 0}</strong>
      </div>
      <div class="summary-item">
        <span>Players Added</span>
        <strong>${data.players.length}</strong>
      </div>
      <div class="summary-item">
        <span>Freebies</span>
        <strong>${data.order.freebiesEligible ? "Eligible" : "Not eligible"}</strong>
      </div>
    `;
  }

  async function submitOrder(event) {
    event.preventDefault();

    const data = collectData();
    const error = validate(data);

    if (error) {
      setStatus(error, "error");
      return;
    }

    const output = $("#orderOutput");
    const submitBtn = $("#generateOrderBtn");

    if (submitBtn) submitBtn.disabled = true;
    setStatus("Saving order to database...", "loading");

    try {
      const formData = new FormData();
      formData.append("order_json", JSON.stringify(data));

      const fileInput = $("#designReference");
      if (fileInput && fileInput.files.length > 0) {
        formData.append("design_reference", fileInput.files[0]);
      }

      const response = await fetch("php/save_order.php", {
        method: "POST",
        body: formData
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to save order.");
      }

      const message = formatOrderMessage(data, result);

      if (output) output.value = message;

      localStorage.setItem("bossmerksph_latest_order_request", message);
      localStorage.setItem("bossmerksph_latest_order_code", result.order_code);

      localStorage.setItem(
        "bossmerksph_latest_receipt",
        JSON.stringify({
          result,
          data,
          generatedAt: new Date().toISOString()
        })
      );

      const receiptBtn = document.getElementById("viewReceiptBtn");
        if (receiptBtn) {
            receiptBtn.hidden = false;
        }

      setStatus(`Order saved successfully. ${result.order_code}. You can now view the receipt.`, "success");
    } catch (error) {
      setStatus(error.message || "Server error while saving order.", "error");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  }

  async function copyOrder() {
    const output = $("#orderOutput");

    if (!output || !output.value.trim()) {
      setStatus("Submit the order first before copying.", "error");
      return;
    }

    try {
      await navigator.clipboard.writeText(output.value);
      setStatus("Order details copied to clipboard.", "success");
    } catch {
      output.select();
      document.execCommand("copy");
      setStatus("Order details copied to clipboard.", "success");
    }
  }

  function downloadOrder() {
    const output = $("#orderOutput");

    if (!output || !output.value.trim()) {
      setStatus("Submit the order first before downloading.", "error");
      return;
    }

    const blob = new Blob([output.value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "bossmerksph-order-request.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
    setStatus("Order request downloaded.", "success");
  }

  function resetForm() {
    const form = $("#orderForm");
    const rows = $("#playerRows");
    const output = $("#orderOutput");

    if (form) form.reset();
    if (rows) rows.innerHTML = "";
    if (output) output.value = "";

    updateProductOptions();

    for (let i = 0; i < 5; i += 1) {
      addPlayerRow();
    }

    updateFreebieNotice();
    updateSummary();
    setStatus("");
  }

  function bindEvents() {
    $("#productSection")?.addEventListener("change", updateProductOptions);
    $("#quantity")?.addEventListener("input", updateFreebieNotice);
    $("#addPlayerBtn")?.addEventListener("click", addPlayerRow);
    $("#orderForm")?.addEventListener("submit", submitOrder);
    $("#copyOrderBtn")?.addEventListener("click", copyOrder);
    $("#downloadOrderBtn")?.addEventListener("click", downloadOrder);
    $("#resetOrderBtn")?.addEventListener("click", resetForm);
    $("#viewReceiptBtn")?.addEventListener("click", () => {
        window.open("receipt.html", "_blank");
    });

    document.querySelectorAll("#orderForm input, #orderForm select, #orderForm textarea").forEach((field) => {
      field.addEventListener("input", updateSummary);
      field.addEventListener("change", updateSummary);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    updateProductOptions();

    for (let i = 0; i < 5; i += 1) {
      addPlayerRow();
    }

    updateFreebieNotice();
    updateSummary();
    bindEvents();
  });
})();