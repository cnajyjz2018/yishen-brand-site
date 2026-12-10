const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector("#site-menu");

if (menuButton && menu) {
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
      field.setCustomValidity(field.required && !field.value.trim() ? "Enter a value / 请填写此项" : "");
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
