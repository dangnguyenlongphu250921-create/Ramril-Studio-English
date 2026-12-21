/* ==========================================================================
   RAMRIL ENGLISH — Application Bootstrap & UI Helpers (js/app.js)
   ========================================================================== */

(function () {
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast is-${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3600);
  }

  function openModal(title, bodyHtml, footerHtml) {
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = bodyHtml;
    document.getElementById("modal-footer").innerHTML = footerHtml || "";
    document.getElementById("modal-backdrop").hidden = false;
  }

  function closeModal() {
    document.getElementById("modal-backdrop").hidden = true;
    document.getElementById("modal-body").innerHTML = "";
    document.getElementById("modal-footer").innerHTML = "";
  }

  function wireGlobalModal() {
    document.getElementById("btn-modal-close")?.addEventListener("click", closeModal);
    document.getElementById("modal-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "modal-backdrop" || e.target.closest("[data-close-modal]")) {
        closeModal();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!document.getElementById("modal-backdrop").hidden) closeModal();
        else if (!document.getElementById("notation-panel").hidden) window.RamrilNotation.close();
      }
    });
  }

  async function bootstrap() {
    wireGlobalModal();
    window.RamrilSettings.init();
    window.RamrilNav.init();
    window.RamrilNotation.init();
    window.RamrilVocab.init();
    window.RamrilGrammar.init();

    const loadingEl = document.getElementById("init-loading");
    try {
      await window.RamrilDB.open();
      await window.RamrilDB.seedIfNeeded();
      await window.RamrilVocab.reload();
      await window.RamrilGrammar.reload();
      if (loadingEl) loadingEl.hidden = true;
      window.RamrilNav.showSection("vocabulary");
    } catch (err) {
      if (loadingEl) {
        loadingEl.innerHTML = `
          <div class="notice-box is-error" style="max-width:460px;">
            <strong>Database initialization failed</strong><br />
            ${escapeHtml(err.message)}<br />
            Please make sure IndexedDB is enabled in your browser (private browsing modes may restrict storage).
          </div>
        `;
      }
    }
  }

  window.RamrilApp = { escapeHtml, showToast, openModal, closeModal };
  document.addEventListener("DOMContentLoaded", bootstrap);
})();
