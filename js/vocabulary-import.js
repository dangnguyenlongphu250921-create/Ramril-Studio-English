/* ==========================================================================
   RAMRIL ENGLISH — Vocabulary JSON Import System (js/vocabulary-import.js)
   ========================================================================== */

(function () {
  const CORE_POS = new Set(["n", "v", "adj", "adv", "phrase"]);
  const EXTENDED_POS = new Set([
    "n", "v", "adj", "adv", "phrase", "conj", "prep", "pron",
    "n/v", "v/n", "n/adj", "adj/n", "adj/adv", "adv/adj", "adj/v", "v/adj"
  ]);

  let pendingValidNew = [];

  function esc(s) {
    return window.RamrilApp.escapeHtml(s);
  }

  function validateRecord(item, index) {
    const errors = [];
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return { valid: false, errors: [`Item #${index + 1}: must be a JSON object.`] };
    }
    if (typeof item.id !== "string" || !item.id.trim()) {
      errors.push(`Item #${index + 1}: missing or empty "id".`);
    }
    if (item.type !== "vocab") {
      errors.push(`Item #${index + 1} (${item.id || "?"}): "type" must be "vocab" (got "${item.type}").`);
    }
    if (typeof item.word !== "string" || !item.word.trim()) {
      errors.push(`Item #${index + 1} (${item.id || "?"}): "word" must be a non-empty string.`);
    }
    const posVal = typeof item.pos === "string" ? item.pos.trim().toLowerCase() : "";
    if (!posVal || (!CORE_POS.has(posVal) && !EXTENDED_POS.has(posVal))) {
      errors.push(`Item #${index + 1} (${item.id || "?"}): unsupported "pos" ("${item.pos}"). Expected n, v, adj, adv, or phrase.`);
    }
    const optionalStrings = ["ipa", "meaning", "example", "example_vi", "grammar_note"];
    for (const key of optionalStrings) {
      if (item[key] !== undefined && item[key] !== null && typeof item[key] !== "string") {
        errors.push(`Item #${index + 1} (${item.id || "?"}): "${key}" must be a string.`);
      }
    }
    if (item.tags !== undefined && item.tags !== null) {
      if (!Array.isArray(item.tags) || item.tags.some((t) => typeof t !== "string")) {
        errors.push(`Item #${index + 1} (${item.id || "?"}): "tags" must be an array of strings.`);
      }
    }
    return { valid: errors.length === 0, errors };
  }

  async function analyzeImportArray(parsed) {
    if (!Array.isArray(parsed)) {
      throw new Error("Root JSON value must be an array of vocabulary objects.");
    }
    const existingIds = await window.RamrilDB.getAllVocabIds();
    const seenInFile = new Set();

    const validNew = [];
    const duplicates = [];
    const invalidErrors = [];
    let validCount = 0;

    parsed.forEach((item, idx) => {
      const check = validateRecord(item, idx);
      if (!check.valid) {
        invalidErrors.push(...check.errors);
        return;
      }
      validCount += 1;
      const id = item.id.trim();
      if (existingIds.has(id) || seenInFile.has(id)) {
        duplicates.push({ id, word: item.word, reason: existingIds.has(id) ? "Already in archive" : "Duplicate in file" });
      } else {
        seenInFile.add(id);
        validNew.push(window.RamrilDB.prepareVocabRecord(item));
      }
    });

    return {
      total: parsed.length,
      validCount,
      invalidCount: parsed.length - validCount,
      newRecords: validNew,
      duplicates,
      errors: invalidErrors
    };
  }

  function openModal() {
    pendingValidNew = [];
    const bodyHtml = `
      <p class="secondary-text" style="font-size:0.86rem;margin-bottom:12px;">
        Import a JSON array of vocabulary objects (<code>"type": "vocab"</code>). Existing entries are preserved, and duplicate IDs are skipped automatically.
      </p>
      <label class="file-drop-area" for="import-json-file">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
        <strong id="import-file-label">Choose a .json file</strong>
        <span class="muted-text">UTF-8 JSON array generated for RAMRIL ENGLISH</span>
        <input type="file" id="import-json-file" accept=".json,application/json" hidden />
      </label>
      <div id="import-preview-area"></div>
    `;

    const footerHtml = `
      <button class="btn btn-secondary" type="button" data-close-modal>Cancel</button>
      <button class="btn btn-primary" type="button" id="btn-confirm-import" disabled>Import New Records</button>
    `;

    window.RamrilApp.openModal("Import Vocabulary JSON", bodyHtml, footerHtml);

    const fileInput = document.getElementById("import-json-file");
    const confirmBtn = document.getElementById("btn-confirm-import");
    const previewArea = document.getElementById("import-preview-area");
    const fileLabel = document.getElementById("import-file-label");

    fileInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      fileLabel.textContent = file.name;
      previewArea.innerHTML = `<div class="notice-box">Validating ${esc(file.name)}…</div>`;
      confirmBtn.disabled = true;
      pendingValidNew = [];

      try {
        const text = await file.text();
        let parsed;
        try {
          parsed = JSON.parse(text);
        } catch {
          throw new Error("Invalid JSON syntax. Please check commas, quotes, and brackets.");
        }
        const report = await analyzeImportArray(parsed);
        pendingValidNew = report.newRecords;

        let html = `
          <div class="stat-grid">
            <div class="stat-card"><div class="stat-value">${report.total}</div><div class="stat-label">Detected</div></div>
            <div class="stat-card"><div class="stat-value is-cyan">${report.validCount}</div><div class="stat-label">Valid</div></div>
            <div class="stat-card"><div class="stat-value is-success">${report.newRecords.length}</div><div class="stat-label">New</div></div>
            <div class="stat-card"><div class="stat-value is-warning">${report.duplicates.length}</div><div class="stat-label">Duplicates</div></div>
            <div class="stat-card"><div class="stat-value is-error">${report.invalidCount}</div><div class="stat-label">Invalid</div></div>
          </div>
        `;

        if (report.newRecords.length > 0) {
          html += `<div class="form-label" style="margin-top:8px;">Ready to import (${report.newRecords.length})</div><div class="preview-list">`;
          html += report.newRecords.slice(0, 60).map((r) =>
            `<div class="preview-row"><strong>${esc(r.word)}</strong><span class="muted-text">${esc(r.pos)} · ${esc(r.meaning || "—")}</span></div>`
          ).join("");
          if (report.newRecords.length > 60) {
            html += `<div class="preview-row muted-text">…and ${report.newRecords.length - 60} more new records.</div>`;
          }
          html += `</div>`;
        }

        if (report.errors.length > 0) {
          html += `<div class="notice-box is-error" style="margin-top:10px;"><strong>Validation errors (${report.errors.length}):</strong><ul style="margin:6px 0 0 18px;padding:0;">`;
          html += report.errors.slice(0, 15).map((err) => `<li>${esc(err)}</li>`).join("");
          if (report.errors.length > 15) html += `<li>…and ${report.errors.length - 15} more errors.</li>`;
          html += `</ul></div>`;
        }

        if (report.newRecords.length === 0) {
          html += `<div class="notice-box is-warning">No new valid records to import.</div>`;
        } else {
          confirmBtn.disabled = false;
          confirmBtn.textContent = `Import ${report.newRecords.length} New Record${report.newRecords.length === 1 ? "" : "s"}`;
        }

        previewArea.innerHTML = html;
        previewArea.dataset.dups = String(report.duplicates.length);
        previewArea.dataset.invalid = String(report.invalidCount);
      } catch (err) {
        previewArea.innerHTML = `<div class="notice-box is-error">${esc(err.message)}</div>`;
      }
    });

    confirmBtn.addEventListener("click", async () => {
      if (pendingValidNew.length === 0) return;
      confirmBtn.disabled = true;
      confirmBtn.textContent = "Importing…";
      const dupCount = Number(previewArea.dataset.dups || 0);
      const invalidCount = Number(previewArea.dataset.invalid || 0);

      try {
        const added = await window.RamrilDB.addVocabBatch(pendingValidNew);
        await window.RamrilVocab.reload();
        window.RamrilApp.closeModal();
        window.RamrilApp.showToast(
          `Imported ${added} new · Skipped ${dupCount} duplicate · ${invalidCount} invalid.`,
          "success"
        );
      } catch (err) {
        confirmBtn.disabled = false;
        confirmBtn.textContent = "Retry Import";
        previewArea.insertAdjacentHTML(
          "afterbegin",
          `<div class="notice-box is-error">Storage failed: ${esc(err.message)}</div>`
        );
      }
    });
  }

  window.RamrilVocabImport = { openModal, validateRecord, analyzeImportArray };
})();
