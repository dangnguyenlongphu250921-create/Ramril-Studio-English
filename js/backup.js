/* ==========================================================================
   RAMRIL ENGLISH — Backup & Restore Module (js/backup.js)
   ========================================================================== */

(function () {
  const BACKUP_FORMAT = "RAMRIL_ENGLISH_BACKUP";
  const BACKUP_VERSION = 1;

  function esc(s) {
    return window.RamrilApp.escapeHtml(s);
  }

  function todayStamp() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  async function exportBackup() {
    try {
      const vocabulary = await window.RamrilDB.getAllVocab();
      const grammar = await window.RamrilDB.getAllGrammar();
      const settings = window.RamrilSettings.getPreferences();

      const payload = {
        format: BACKUP_FORMAT,
        version: BACKUP_VERSION,
        created_at: new Date().toISOString(),
        vocabulary,
        grammar,
        settings
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `RAMRIL-ENGLISH-BACKUP-${todayStamp()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      window.RamrilApp.showToast(`Backup exported (${vocabulary.length} vocab · ${grammar.length} grammar).`, "success");
    } catch (err) {
      window.RamrilApp.showToast(`Backup failed: ${err.message}`, "error");
    }
  }

  function validateBackup(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("Backup file must be a JSON object.");
    }
    if (data.format !== BACKUP_FORMAT) {
      throw new Error(`Invalid backup format. Expected "${BACKUP_FORMAT}".`);
    }
    if (data.version !== BACKUP_VERSION) {
      throw new Error(`Unsupported backup version: ${data.version}.`);
    }
    if (!Array.isArray(data.vocabulary) || !Array.isArray(data.grammar)) {
      throw new Error("Backup is missing required 'vocabulary' or 'grammar' arrays.");
    }
    for (let i = 0; i < data.vocabulary.length; i += 1) {
      const v = data.vocabulary[i];
      if (!v || typeof v.id !== "string" || !v.id.trim() || typeof v.word !== "string") {
        throw new Error(`Invalid vocabulary record at index ${i}.`);
      }
    }
    for (let i = 0; i < data.grammar.length; i += 1) {
      const g = data.grammar[i];
      if (!g || typeof g.id !== "string" || !g.id.trim() || typeof g.category !== "string") {
        throw new Error(`Invalid grammar record at index ${i}.`);
      }
    }
    return true;
  }

  function openModal() {
    let parsedBackup = null;

    const bodyHtml = `
      <div class="notice-box" style="margin-top:0;">
        Export your entire Vocabulary, Grammar, and preferences to a local JSON file, or restore from a previous RAMRIL ENGLISH backup.
      </div>
      <button class="btn btn-primary" type="button" id="btn-do-export" style="width:100%;margin-bottom:16px;">
        Export Full Backup (.json)
      </button>

      <div style="border-top:1px solid var(--border);padding-top:14px;">
        <div class="form-label" style="margin-bottom:8px;">Restore from Backup File</div>
        <label class="file-drop-area" for="restore-json-file">
          <strong id="restore-file-label">Choose a backup .json file</strong>
          <span class="muted-text">Validated completely before any database changes</span>
          <input type="file" id="restore-json-file" accept=".json,application/json" hidden />
        </label>
        <div id="restore-preview-area"></div>
      </div>
    `;

    const footerHtml = `
      <button class="btn btn-secondary" type="button" data-close-modal>Close</button>
      <button class="btn btn-primary" type="button" id="btn-confirm-restore" disabled>Restore Backup</button>
    `;

    window.RamrilApp.openModal("Backup & Restore", bodyHtml, footerHtml);

    document.getElementById("btn-do-export").addEventListener("click", exportBackup);

    const fileInput = document.getElementById("restore-json-file");
    const fileLabel = document.getElementById("restore-file-label");
    const previewArea = document.getElementById("restore-preview-area");
    const confirmBtn = document.getElementById("btn-confirm-restore");

    fileInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      fileLabel.textContent = file.name;
      confirmBtn.disabled = true;
      parsedBackup = null;

      try {
        const text = await file.text();
        let data;
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error("Invalid JSON syntax.");
        }
        validateBackup(data);
        parsedBackup = data;

        const existingVIds = await window.RamrilDB.getAllVocabIds();
        const existingGIds = await window.RamrilDB.getAllGrammarIds();
        const newV = data.vocabulary.filter((r) => !existingVIds.has(r.id)).length;
        const newG = data.grammar.filter((r) => !existingGIds.has(r.id)).length;

        previewArea.innerHTML = `
          <div class="stat-grid">
            <div class="stat-card"><div class="stat-value is-cyan">${data.vocabulary.length}</div><div class="stat-label">Backup Vocab</div></div>
            <div class="stat-card"><div class="stat-value is-success">${newV}</div><div class="stat-label">New Vocab</div></div>
            <div class="stat-card"><div class="stat-value is-cyan">${data.grammar.length}</div><div class="stat-label">Backup Grammar</div></div>
            <div class="stat-card"><div class="stat-value is-success">${newG}</div><div class="stat-label">New Grammar</div></div>
          </div>
          <div class="radio-group">
            <label class="radio-option">
              <input type="radio" name="restore-mode" value="merge" checked />
              <div>
                <strong>Merge (Recommended)</strong>
                <span>Add new records and preserve existing entries. Duplicate IDs are skipped.</span>
              </div>
            </label>
            <label class="radio-option">
              <input type="radio" name="restore-mode" value="replace" />
              <div>
                <strong>Replace Current Library</strong>
                <span>Clear current database and restore strictly from this backup file.</span>
              </div>
            </label>
          </div>
          <div id="replace-warning" class="notice-box is-warning" hidden>
            Replace mode will overwrite all existing Vocabulary and Grammar records in this browser.
          </div>
        `;

        previewArea.querySelectorAll('input[name="restore-mode"]').forEach((radio) => {
          radio.addEventListener("change", () => {
            const warn = document.getElementById("replace-warning");
            if (warn) warn.hidden = radio.value !== "replace" || !radio.checked;
          });
        });

        confirmBtn.disabled = false;
      } catch (err) {
        previewArea.innerHTML = `<div class="notice-box is-error">${esc(err.message)}</div>`;
      }
    });

    confirmBtn.addEventListener("click", async () => {
      if (!parsedBackup) return;
      const mode = document.querySelector('input[name="restore-mode"]:checked')?.value || "merge";
      confirmBtn.disabled = true;
      confirmBtn.textContent = "Restoring…";

      try {
        if (mode === "replace") {
          await window.RamrilDB.replaceAllData(parsedBackup.vocabulary, parsedBackup.grammar);
        } else {
          const existingVIds = await window.RamrilDB.getAllVocabIds();
          const existingGIds = await window.RamrilDB.getAllGrammarIds();
          const newV = parsedBackup.vocabulary.filter((r) => !existingVIds.has(r.id));
          const newG = parsedBackup.grammar.filter((r) => !existingGIds.has(r.id));
          await window.RamrilDB.mergeAllData(newV, newG);
        }
        if (parsedBackup.settings && typeof parsedBackup.settings === "object") {
          window.RamrilSettings.applyPreferences(parsedBackup.settings);
        }
        await window.RamrilVocab.reload();
        await window.RamrilGrammar.reload();
        window.RamrilApp.closeModal();
        window.RamrilApp.showToast(`Restore complete (${mode} mode).`, "success");
      } catch (err) {
        confirmBtn.disabled = false;
        confirmBtn.textContent = "Retry Restore";
        previewArea.insertAdjacentHTML("afterbegin", `<div class="notice-box is-error">Restore failed: ${esc(err.message)}</div>`);
      }
    });
  }

  window.RamrilBackup = { openModal, exportBackup, validateBackup };
})();
