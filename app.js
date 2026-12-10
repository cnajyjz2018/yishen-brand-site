const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector("#site-menu");

if (menuButton && menu) {
  menuButton.closest(".site-header").dataset.menuActive = "";
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menu.classList.toggle("is-open", !isOpen);
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuButton.setAttribute("aria-expanded", "false");
      menu.classList.remove("is-open");
    });
  });
}

function clearInquiryDraft(inquiryPanel) {
  const ready = inquiryPanel.parentElement.querySelector("[data-message-ready]");
  const link = inquiryPanel.parentElement.querySelector("[data-whatsapp-link]");

  if (link) link.href = "#";
  if (ready) ready.hidden = true;
}

const brandSelect = document.querySelector('[data-whatsapp-form] select[name="brand"]');
if (brandSelect) {
  const brandBySlug = new Map([
    ["koho", "KOHO（柯泓）"],
    ["sitstar", "SITSTAR"],
    ["starlook", "STARLOOK"],
  ]);
  const selectedBrand = brandBySlug.get(new URL(window.location.href).searchParams.get("brand"));
  if (selectedBrand) brandSelect.value = selectedBrand;

  document.querySelectorAll("[data-brand-prefill]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      brandSelect.value = link.dataset.brandPrefill;
      brandSelect.dispatchEvent(new Event("change", { bubbles: true }));
      const url = new URL(window.location.href);
      url.searchParams.set("brand", new URL(link.href).searchParams.get("brand"));
      url.hash = "inquiry";
      history.replaceState(null, "", url);
      document.getElementById("inquiry").scrollIntoView();
      brandSelect.focus({ preventScroll: true });
    });
  });
}

document.querySelectorAll("[data-whatsapp-form]").forEach((inquiryPanel) => {
  const prepareButton = inquiryPanel.querySelector("[data-prepare-inquiry]");
  const link = inquiryPanel.parentElement.querySelector("[data-whatsapp-link]");
  const ready = inquiryPanel.parentElement.querySelector("[data-message-ready]");
  if (!prepareButton || !link || !ready || !inquiryPanel.dataset.whatsappPhone) return;

  inquiryPanel.addEventListener("input", () => clearInquiryDraft(inquiryPanel));
  inquiryPanel.addEventListener("change", () => clearInquiryDraft(inquiryPanel));

  prepareButton.addEventListener("click", () => {
    clearInquiryDraft(inquiryPanel);

    const fields = Array.from(inquiryPanel.querySelectorAll("input, select, textarea"));
    for (const field of fields) {
      if (!field.reportValidity()) return;
    }

    const messageLines = [
      inquiryPanel.dataset.formTitle || "Business inquiry",
      "Website: " + inquiryPanel.dataset.inquirySource,
    ];

    for (const field of inquiryPanel.querySelectorAll("[name]")) {
      const text = String(field.value).trim();
      if (!text) continue;
      const label = field.dataset.messageLabel || field.name;
      messageLines.push(label + ": " + text);
    }

    const source = new URL(window.location.href);
    const sourceTags = ["utm_source", "utm_medium", "utm_campaign"]
      .map((key) => [key, source.searchParams.get(key)])
      .filter(([, value]) => value)
      .map(([key, value]) => [key, value.trim().slice(0, 160)]);

    if (sourceTags.length > 0) {
      messageLines.push(
        "Source: " + sourceTags.map(([key, value]) => key + "=" + value).join(", "),
      );
    }

    const phone = inquiryPanel.dataset.whatsappPhone;
    link.href = "https://wa.me/" + phone + "?text=" + encodeURIComponent(messageLines.join("\n"));
    ready.hidden = false;
    ready.focus();
  });

  const fallback = inquiryPanel.parentElement.querySelector("[data-inquiry-fallback]");
  if (fallback) fallback.hidden = true;
  inquiryPanel.hidden = false;
});

const volumeTool = document.querySelector("[data-volume-tool]");
if (volumeTool) {
  const inputs = Array.from(volumeTool.querySelectorAll("input"));
  const result = volumeTool.querySelector("output");
  const formatValue = new Intl.NumberFormat("en", { maximumSignificantDigits: 7 });

  volumeTool.addEventListener("input", () => { result.textContent = ""; });
  volumeTool.querySelector("[data-calculate-volume]").addEventListener("click", () => {
    for (const input of inputs) {
      if (!input.reportValidity()) return;
    }

    const [length, width, height, cartons, divisor] = inputs.map((input) => input.valueAsNumber);
    const cubicCentimeters = length * width * height * cartons;
    const volume = formatValue.format(cubicCentimeters / 1000000);
    const measures = [volume + " m³ total volume"];
    if (Number.isFinite(divisor)) {
      measures.push(formatValue.format(cubicCentimeters / divisor) + " kg volumetric weight");
    }
    result.textContent = measures.join(" · ");
  });

  document.querySelector("[data-volume-fallback]").hidden = true;
  volumeTool.hidden = false;
}

