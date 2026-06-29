(() => {
  const receiptData = JSON.parse(localStorage.getItem("bossmerksph_latest_receipt") || "null");

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value || "N/A";
  };

  function formatDate(value) {
    if (!value) return "N/A";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-PH", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  function renderReceipt() {
    if (!receiptData) {
      document.getElementById("receiptPaper").innerHTML = `
        <div class="receipt-box">
          <h2>No receipt data found.</h2>
          <p>Please submit an order first from the Quote page.</p>
          <a class="btn btn-solid" href="quick.html">Go to Order Form</a>
        </div>
      `;
      return;
    }

    const { result, data } = receiptData;

    setText("receiptCode", result.order_code || "ORDER-00000");
    setText("receiptDate", `Generated on ${formatDate(new Date().toISOString())}`);

    setText("clientNameText", data.client.name);
    setText("contactText", data.client.contact);
    setText("emailText", data.client.email);
    setText("teamText", data.client.team);
    setText("addressText", data.client.address);

    setText("productText", `${data.product.section} - ${data.product.type}`);
    setText("fabricText", data.product.fabric);
    setText("styleText", data.product.style);
    setText("quantityText", data.order.quantity);
    setText("targetDateText", formatDate(data.order.targetDate));

    setText("genderText", data.product.gender);
    setText("compositionText", data.product.composition);
    setText("necklineText", data.product.neckline);
    setText("backCutText", data.product.backCut);
    setText("liningsText", data.product.linings);
    setText("sidePanelText", data.product.sidePanel);
    setText("patternText", data.product.pattern);
    setText("instructionsText", data.order.designInstructions || "N/A");

    const tbody = document.getElementById("receiptPlayers");

    if (tbody) {
      const players = data.players || [];

      tbody.innerHTML = players.length
        ? players.map((player, index) => `
            <tr>
              <td>${index + 1}</td>
              <td>${player.surname || "N/A"}</td>
              <td>${player.number || "N/A"}</td>
              <td>${player.size || "N/A"}</td>
              <td>${player.gender || "N/A"}</td>
            </tr>
          `).join("")
        : `
          <tr>
            <td colspan="5">No player list added.</td>
          </tr>
        `;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderReceipt();

    document.getElementById("printReceiptBtn")?.addEventListener("click", () => {
      window.print();
    });
  });
})();