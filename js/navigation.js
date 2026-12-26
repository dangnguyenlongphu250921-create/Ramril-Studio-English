/* ==========================================================================
   RAMRIL ENGLISH — Navigation & Utility Menu (js/navigation.js)
   ========================================================================== */

(function () {
  let activeSection = "vocabulary";

  function showSection(section) {
    activeSection = section === "grammar" ? "grammar" : "vocabulary";
    const vocabEl = document.getElementById("view-vocabulary");
    const gramEl = document.getElementById("view-grammar");
    if (vocabEl) vocabEl.hidden = activeSection !== "vocabulary";
    if (gramEl) gramEl.hidden = activeSection !== "grammar";
    window.RamrilAnimations?.triggerCrossfade(activeSection === "vocabulary" ? vocabEl : gramEl);

    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.nav === activeSection);
    });
  }

  function closeUtilityMenu() {
    const menu = document.getElementById("utility-menu");
    const btn = document.getElementById("btn-utility-menu");
    if (menu) menu.hidden = true;
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function init() {
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => showSection(btn.dataset.nav));
    });

    const utilBtn = document.getElementById("btn-utility-menu");
    const utilMenu = document.getElementById("utility-menu");

    utilBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = utilMenu.hidden;
      utilMenu.hidden = !willOpen;
      utilBtn.setAttribute("aria-expanded", String(willOpen));
    });

    utilMenu?.addEventListener("click", (e) => {
      const item = e.target.closest("[data-action]");
      if (!item) return;
      closeUtilityMenu();
      const act = item.dataset.action;
      if (act === "open-import") window.RamrilVocabImport.openModal();
      if (act === "open-backup") window.RamrilBackup.openModal();
      if (act === "open-settings") window.RamrilSettings.openModal();
    });

    document.addEventListener("click", () => closeUtilityMenu());
  }

  window.RamrilNav = { init, showSection };
})();
