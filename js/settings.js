/* ==========================================================================
   RAMRIL ENGLISH — Settings & Archive Info (js/settings.js)
   ========================================================================== */

(function () {
  const PREFS_KEY = "ramril_english_prefs";

  function getPreferences() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      return raw ? JSON.parse(raw) : { density: "comfortable" };
    } catch {
      return { density: "comfortable" };
    }
  }

  function applyPreferences(prefs) {
    const clean = { density: prefs?.density === "compact" ? "compact" : "comfortable" };
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(clean));
    } catch {
      // ignore storage quota errors for tiny UI pref
    }
    document.body.classList.toggle("density-compact", clean.density === "compact");
  }

  function openModal() {
    const prefs = getPreferences();
    const vocabCount = window.RamrilVocab.getCount();
    const grammarCount = window.RamrilGrammar.getCount();

    const bodyHtml = `
      <div class="stat-grid" style="margin-top:0;">
        <div class="stat-card"><div class="stat-value is-cyan">${vocabCount}</div><div class="stat-label">Vocabulary Entries</div></div>
        <div class="stat-card"><div class="stat-value is-cyan">${grammarCount}</div><div class="stat-label">Grammar Records</div></div>
      </div>

      <div class="form-field" style="margin-top:14px;">
        <label class="form-label" for="pref-density">Vocabulary Card Density</label>
        <select class="select" id="pref-density">
          <option value="comfortable" ${prefs.density === "comfortable" ? "selected" : ""}>Comfortable (default)</option>
          <option value="compact" ${prefs.density === "compact" ? "selected" : ""}>Compact (higher density)</option>
        </select>
      </div>

      <div class="notice-box" style="margin-top:14px;">
        <strong>Storage Architecture</strong><br />
        All vocabulary and grammar records are stored locally in <code>IndexedDB</code> (<code>ramril_english_db</code>). Small UI preferences are kept in <code>localStorage</code>. Export regular backups from the utility menu to protect your archive.
      </div>
    `;

    const footerHtml = `
      <button class="btn btn-secondary" type="button" data-close-modal>Close</button>
      <button class="btn btn-primary" type="button" id="btn-save-settings">Save Settings</button>
    `;

    window.RamrilApp.openModal("Settings & Archive Info", bodyHtml, footerHtml);

    document.getElementById("btn-save-settings").addEventListener("click", () => {
      const density = document.getElementById("pref-density").value;
      applyPreferences({ density });
      window.RamrilApp.closeModal();
      window.RamrilApp.showToast("Settings saved.", "success");
    });
  }

  function init() {
    applyPreferences(getPreferences());
  }

  window.RamrilSettings = { init, openModal, getPreferences, applyPreferences };
})();
