/* ==========================================================================
   RAMRIL ENGLISH — Grammar Add / Edit / Delete Forms (js/grammar-editor.js)
   ========================================================================== */

(function () {
  function esc(s) {
    return window.RamrilApp.escapeHtml(s);
  }

  function slugify(text) {
    return String(text || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function openEditor(category, existing = null) {
    const isNew = !existing;
    const cat = existing ? existing.category : category;
    const rec = existing || { id: "", type: "grammar", category: cat, title: "", tags: [] };

    let fieldsHtml = `
      <div class="form-field full">
        <label class="form-label" for="ge-title">Title *</label>
        <input class="input" id="ge-title" type="text" required value="${esc(rec.title)}" placeholder="Grammar topic title" />
      </div>
    `;

    if (cat === "tenses") {
      fieldsHtml += `
        <div class="form-field">
          <label class="form-label" for="ge-group">Tense Group</label>
          <select class="select" id="ge-group">
            <option value="present" ${rec.group === "present" ? "selected" : ""}>Present Tenses</option>
            <option value="past" ${rec.group === "past" ? "selected" : ""}>Past Tenses</option>
            <option value="future" ${rec.group === "future" ? "selected" : ""}>Future Tenses</option>
          </select>
        </div>
        <div class="form-field">
          <label class="form-label" for="ge-tags">Tags (comma-separated)</label>
          <input class="input" id="ge-tags" type="text" value="${esc((rec.tags || []).join(", "))}" />
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-aff">+ Affirmative formula *</label>
          <input class="input" id="ge-aff" type="text" value="${esc(rec.affirmative || "")}" placeholder="S + V(s/es) + O" />
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-neg">− Negative formula *</label>
          <input class="input" id="ge-neg" type="text" value="${esc(rec.negative || "")}" placeholder="S + do/does + not + V1 + O" />
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-int">? Interrogative formula *</label>
          <input class="input" id="ge-int" type="text" value="${esc(rec.interrogative || "")}" placeholder="Do/Does + S + V1 + O?" />
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-signals">Recognition signals</label>
          <textarea class="textarea" id="ge-signals" placeholder="always, usually, often…">${esc(rec.recognition_signals || "")}</textarea>
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-usage">Usage tips</label>
          <textarea class="textarea" id="ge-usage" placeholder="Habits, general truths…">${esc(rec.usage_tips || "")}</textarea>
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-example">Example</label>
          <textarea class="textarea" id="ge-example" placeholder="She studies English every evening.">${esc(rec.example || "")}</textarea>
        </div>
      `;
    } else if (cat === "transformation") {
      fieldsHtml += `
        <div class="form-field full">
          <label class="form-label" for="ge-orig">Original structure *</label>
          <input class="input" id="ge-orig" type="text" value="${esc(rec.original_formula || "")}" placeholder="Because + S + V" />
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-equiv">Equivalent structure (=) *</label>
          <input class="input" id="ge-equiv" type="text" value="${esc(rec.equivalent_formula || "")}" placeholder="Because of + N / V-ing" />
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-usage">Usage conditions</label>
          <textarea class="textarea" id="ge-usage">${esc(rec.usage || "")}</textarea>
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-tips">Recognition tips</label>
          <textarea class="textarea" id="ge-tips">${esc(rec.tips || "")}</textarea>
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-mistake">Common mistake (!)</label>
          <textarea class="textarea" id="ge-mistake">${esc(rec.common_mistake || "")}</textarea>
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-example">Example</label>
          <textarea class="textarea" id="ge-example">${esc(rec.example || "")}</textarea>
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-tags">Tags (comma-separated)</label>
          <input class="input" id="ge-tags" type="text" value="${esc((rec.tags || []).join(", "))}" />
        </div>
      `;
    } else {
      fieldsHtml += `
        <div class="form-field full">
          <label class="form-label" for="ge-formula">Formula / structure</label>
          <textarea class="textarea" id="ge-formula" placeholder="O + be + V3 (+ by + S)">${esc(rec.formula || "")}</textarea>
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-usage">Usage</label>
          <textarea class="textarea" id="ge-usage">${esc(rec.usage || "")}</textarea>
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-notes">Notes</label>
          <textarea class="textarea" id="ge-notes">${esc(rec.notes || "")}</textarea>
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-exceptions">Exceptions / warnings</label>
          <textarea class="textarea" id="ge-exceptions">${esc(rec.exceptions || "")}</textarea>
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-example">Example</label>
          <textarea class="textarea" id="ge-example">${esc(rec.example || "")}</textarea>
        </div>
        <div class="form-field full">
          <label class="form-label" for="ge-tags">Tags (comma-separated)</label>
          <input class="input" id="ge-tags" type="text" value="${esc((rec.tags || []).join(", "))}" />
        </div>
      `;
    }

    const catLabels = {
      tenses: "12 Tenses",
      transformation: "Sentence Transformation",
      other: "Other Grammar"
    };

    window.RamrilApp.openModal(
      `${isNew ? "Add" : "Edit"} — ${catLabels[cat] || "Grammar"}`,
      `<form id="grammar-edit-form" class="form-grid">${fieldsHtml}</form>`,
      `
        <button class="btn btn-secondary" type="button" data-close-modal>Cancel</button>
        <button class="btn btn-primary" type="button" id="btn-save-grammar">${isNew ? "Save Record" : "Save Changes"}</button>
      `
    );

    document.getElementById("btn-save-grammar").addEventListener("click", async () => {
      const title = document.getElementById("ge-title").value.trim();
      if (!title) {
        window.RamrilApp.showToast("Title is required.", "error");
        return;
      }

      const tagsRaw = document.getElementById("ge-tags")?.value || "";
      const tags = tagsRaw.split(",").map((t) => t.trim()).filter(Boolean);
      const id = rec.id || `${cat}-${slugify(title)}-${Date.now().toString(36)}`;
      let updated;

      if (cat === "tenses") {
        updated = {
          ...rec,
          id,
          type: "grammar",
          category: "tenses",
          group: document.getElementById("ge-group").value,
          title,
          affirmative: document.getElementById("ge-aff").value.trim(),
          negative: document.getElementById("ge-neg").value.trim(),
          interrogative: document.getElementById("ge-int").value.trim(),
          recognition_signals: document.getElementById("ge-signals").value.trim(),
          usage_tips: document.getElementById("ge-usage").value.trim(),
          example: document.getElementById("ge-example").value.trim(),
          tags
        };
      } else if (cat === "transformation") {
        updated = {
          ...rec,
          id,
          type: "grammar",
          category: "transformation",
          title,
          original_formula: document.getElementById("ge-orig").value.trim(),
          equivalent_formula: document.getElementById("ge-equiv").value.trim(),
          usage: document.getElementById("ge-usage").value.trim(),
          tips: document.getElementById("ge-tips").value.trim(),
          common_mistake: document.getElementById("ge-mistake").value.trim(),
          example: document.getElementById("ge-example").value.trim(),
          tags
        };
      } else {
        updated = {
          ...rec,
          id,
          type: "grammar",
          category: "other",
          title,
          formula: document.getElementById("ge-formula").value.trim(),
          usage: document.getElementById("ge-usage").value.trim(),
          notes: document.getElementById("ge-notes").value.trim(),
          exceptions: document.getElementById("ge-exceptions").value.trim(),
          example: document.getElementById("ge-example").value.trim(),
          tables: Array.isArray(rec.tables) ? rec.tables : [],
          tags
        };
      }

      try {
        await window.RamrilDB.putGrammar(updated);
        await window.RamrilGrammar.reload();
        window.RamrilApp.closeModal();
        window.RamrilApp.showToast(`Saved "${title}".`, "success");
      } catch (err) {
        window.RamrilApp.showToast(`Save failed: ${err.message}`, "error");
      }
    });
  }

  function confirmDelete(rec) {
    window.RamrilApp.openModal(
      "Delete Grammar Record",
      `<p>Delete <strong>${esc(rec.title)}</strong> from your Grammar archive? This action cannot be undone unless you have a backup.</p>`,
      `
        <button class="btn btn-secondary" type="button" data-close-modal>Cancel</button>
        <button class="btn btn-danger" type="button" id="btn-confirm-del-grammar">Delete Record</button>
      `
    );
    document.getElementById("btn-confirm-del-grammar").addEventListener("click", async () => {
      try {
        await window.RamrilDB.deleteGrammar(rec.id);
        await window.RamrilGrammar.reload();
        window.RamrilApp.closeModal();
        window.RamrilApp.showToast(`Deleted "${rec.title}".`, "success");
      } catch (err) {
        window.RamrilApp.showToast(`Delete failed: ${err.message}`, "error");
      }
    });
  }

  window.RamrilGrammarEditor = { openEditor, confirmDelete };
})();
