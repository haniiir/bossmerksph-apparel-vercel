(function () {
  if (window.__designSubmitScriptLoaded) {
    console.warn("design-submit.js already loaded. Duplicate script blocked.");
    return;
  }

  window.__designSubmitScriptLoaded = true;
  window.__designSubmitting = false;

  function getValue(id) {
    const element = document.getElementById(id);
    return element ? element.value.trim() : "";
  }

  function setStatus(message, type = "") {
    const status = document.getElementById("designSubmitStatus");

    if (!status) {
      console.log(message);
      return;
    }

    status.textContent = message;
    status.className = `design-submit-status ${type}`.trim();
  }

  function collectDesignData() {
    return {
      jerseySection: getValue("sectionType"),
      jerseyType: getValue("jerseyType"),
      fabricType: getValue("fabricType"),
      jerseyStyle: getValue("styleDirection"),
      neckline: getValue("neckDirection"),
      backCut: getValue("backDirection"),
      linings: getValue("liningDirection"),
      sidePanel: getValue("sideDirection"),
      pattern: getValue("patternDirection"),

      primaryColor: getValue("primaryColor"),
      secondaryColor: getValue("secondaryColor"),
      accentColor: getValue("accentColor"),

      teamName: getValue("teamName"),
      surname: getValue("surnameText"),
      number: getValue("numberText"),
      quantity: getValue("quantityText"),
      designBrief: getValue("designBrief")
    };
  }

  function validateDesignData(data) {
    if (!data.jerseySection) return "Please select a jersey section.";
    if (!data.jerseyType) return "Please select a jersey type.";
    if (!data.fabricType) return "Please select a fabric type.";
    return "";
  }

  async function submitDesign(event) {
    event.preventDefault();
    event.stopPropagation();

    if (window.__designSubmitting) {
      console.warn("Duplicate submit blocked.");
      return;
    }

    const button = document.getElementById("submitDesignBtn");
    const data = collectDesignData();
    const validationError = validateDesignData(data);

    if (validationError) {
      setStatus(validationError, "error");
      return;
    }

    window.__designSubmitting = true;

    if (button) {
      button.disabled = true;
      button.textContent = "Submitting...";
    }

    setStatus("Submitting design to database...", "loading");

    try {
      const response = await fetch("php/save_design.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      });

      const rawText = await response.text();
      const result = JSON.parse(rawText);

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to submit design.");
      }

      const successMessage = `Design submitted successfully. ${result.design_request_code}. Redirecting to quote page...`;

        setStatus(successMessage, "success");

        setTimeout(() => {
        const params = new URLSearchParams({
            design_request_id: result.design_request_id,
            design_request_code: result.design_request_code
        });

        window.location.href = `quick.html?${params.toString()}`;
        }, 900);
      
    } catch (error) {
      setStatus(error.message || "Server error while submitting design.", "error");
      console.error(error);
    } finally {
      window.__designSubmitting = false;

      if (button) {
        button.disabled = false;
        button.textContent = "Submit Design";
      }
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    const button = document.getElementById("submitDesignBtn");

    if (!button) {
      console.error("Submit Design button not found.");
      return;
    }

    button.replaceWith(button.cloneNode(true));

    const freshButton = document.getElementById("submitDesignBtn");
    freshButton.addEventListener("click", submitDesign);
  });
})();