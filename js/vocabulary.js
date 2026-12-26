/* ==========================================================================
   RAMRIL ENGLISH — Vocabulary Library & A-Z Navigation (js/vocabulary.js)
   ========================================================================== */

(function () {
  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const POS_MAP = {
    n: "Noun",
    v: "Verb",
    adj: "Adjective",
    adv: "Adverb",
    phrase: "Phrase",
    conj: "Conjunction",
    prep: "Preposition",
    pron: "Pronoun",
    "n/v": "Noun / Verb",
    "v/n": "Verb / Noun",
    "n/adj": "Noun / Adjective",
    "adj/n": "Adjective / Noun",
    "adj/adv": "Adjective / Adverb",
    "adv/adj": "Adverb / Adjective",
    "adj/v": "Adjective / Verb",
    "v/adj": "Verb / Adjective"
  };

  let allEntries = [];
  let selectedLetter = null; // null = All (A-Z)
  let searchQuery = "";
  let letterCounts = {};

  function esc(s) {
    return window.RamrilApp.escapeHtml(s);
  }

  function formatPosLabel(pos) {
    const key = String(pos || "").trim().toLowerCase();
    return POS_MAP[key] || key.toUpperCase() || "Word";
  }

  function sortEntries(list) {
    return [...list].sort((a, b) =>
      a.word.localeCompare(b.word, "en", { sensitivity: "base" })
    );
  }

  function computeLetterCounts() {
    letterCounts = {};
    for (const ch of ALPHABET) letterCounts[ch] = 0;
    for (const item of allEntries) {
      if (letterCounts[item.firstLetter] !== undefined) {
        letterCounts[item.firstLetter] += 1;
      }
    }
  }

  function updateAlphaUI() {
    const label = document.getElementById("alpha-current-label");
    const slider = document.getElementById("alpha-slider");
    const indicator = document.getElementById("alpha-slider-indicator");
    const grid = document.getElementById("alpha-grid");

    if (label) label.textContent = selectedLetter || "All";
    if (selectedLetter) {
      const idx = ALPHABET.indexOf(selectedLetter);
      if (slider && idx >= 0) slider.value = String(idx);
      if (indicator) indicator.textContent = selectedLetter;
    } else if (slider && indicator) {
      indicator.textContent = ALPHABET[Number(slider.value) || 0];
    }

    if (grid) {
      grid.innerHTML = ALPHABET.map((ch) => {
        const count = letterCounts[ch] || 0;
        const classes = ["alpha-btn"];
        if (count === 0) classes.push("is-empty");
        if (selectedLetter === ch) classes.push("is-active");
        return `<button class="${classes.join(" ")}" type="button" data-letter="${ch}" title="${ch} (${count} entries)">${ch}</button>`;
      }).join("");
    }
  }

  function updateFilterBar(resultCount) {
    const bar = document.getElementById("vocab-filter-bar");
    const chipLetter = document.getElementById("filter-chip-letter");
    const chipQuery = document.getElementById("filter-chip-query");
    const meta = document.getElementById("vocab-status-meta");
    const navCount = document.getElementById("nav-vocab-count");

    if (navCount) navCount.textContent = String(allEntries.length);

    if (meta) {
      if (selectedLetter || searchQuery) {
        meta.textContent = `Showing ${resultCount} of ${allEntries.length} entries`;
      } else {
        const populated = ALPHABET.filter((ch) => letterCounts[ch] > 0).length;
        meta.textContent = `${allEntries.length} entries across ${populated}/26 letters · A–Z archive`;
      }
    }

    if (!bar) return;
    const hasFilter = Boolean(selectedLetter || searchQuery);
    bar.hidden = !hasFilter;
    if (chipLetter) {
      chipLetter.hidden = !selectedLetter;
      if (selectedLetter) chipLetter.textContent = `Section: ${selectedLetter}`;
    }
    if (chipQuery) {
      chipQuery.hidden = !searchQuery;
      if (searchQuery) chipQuery.textContent = `Search: "${searchQuery}"`;
    }
  }

  function renderCard(entry) {
    const ipaHtml = entry.ipa ? `<span class="vocab-ipa">${esc(entry.ipa)}</span>` : "";
    const hasExample = Boolean(entry.example || entry.example_vi);
    const exampleHtml = hasExample
      ? `<div class="vocab-example-block">
          ${entry.example ? `<div class="vocab-example-en">${esc(entry.example)}</div>` : ""}
          ${entry.example_vi ? `<div class="vocab-example-vi">${esc(entry.example_vi)}</div>` : ""}
        </div>`
      : "";
    const noteHtml = entry.grammar_note
      ? `<div class="vocab-note-line">${esc(entry.grammar_note)}</div>`
      : "";
    const tagsHtml = entry.tags && entry.tags.length > 0
      ? `<div class="tag-row">${entry.tags.map((t) => `<span class="tag-chip">${esc(t)}</span>`).join("")}</div>`
      : "";

    return `
      <article class="vocab-card" data-id="${esc(entry.id)}">
        <div class="vocab-card-top">
          <div class="vocab-word-block">
            <h3 class="vocab-word">${esc(entry.word)}</h3>
            <div class="vocab-sub-row">
              ${ipaHtml}
              <span class="pos-badge">${esc(formatPosLabel(entry.pos))}</span>
            </div>
          </div>
          <div class="vocab-card-actions">
            <button class="card-action-btn" type="button" data-action="edit-vocab" data-id="${esc(entry.id)}" title="Edit entry" aria-label="Edit ${esc(entry.word)}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button class="card-action-btn" type="button" data-action="delete-vocab" data-id="${esc(entry.id)}" title="Delete entry" aria-label="Delete ${esc(entry.word)}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path></svg>
            </button>
          </div>
        </div>
        ${entry.meaning ? `<div class="vocab-meaning">${esc(entry.meaning)}</div>` : ""}
        ${exampleHtml}
        ${noteHtml}
        ${tagsHtml}
      </article>
    `;
  }

  function render() {
    const container = document.getElementById("vocab-content");
    if (!container) return;

    const filtered = sortEntries(
      window.RamrilVocabSearch.filter(allEntries, searchQuery, selectedLetter)
    );
    updateFilterBar(filtered.length);
    updateAlphaUI();

    if (filtered.length === 0) {
      if (selectedLetter && !searchQuery) {
        container.innerHTML = `
          <div class="empty-state">
            <h3>Section ${esc(selectedLetter)} is empty</h3>
            <p>No vocabulary entries currently start with the letter <strong>${esc(selectedLetter)}</strong>. Add a word or import a JSON batch to populate it.</p>
            <button class="btn btn-secondary btn-sm" type="button" id="empty-reset-letter">Show all sections</button>
          </div>
        `;
        document.getElementById("empty-reset-letter")?.addEventListener("click", resetFilters);
      } else {
        container.innerHTML = `
          <div class="empty-state">
            <h3>No matching entries</h3>
            <p>Try another English word, Vietnamese meaning (with or without diacritics), or part of speech.</p>
            <button class="btn btn-secondary btn-sm" type="button" id="empty-reset-search">Reset filters</button>
          </div>
        `;
        document.getElementById("empty-reset-search")?.addEventListener("click", resetFilters);
      }
      window.RamrilAnimations?.observeCollection(container, ".empty-state");
      return;
    }

    // Group by first letter
    const grouped = {};
    for (const item of filtered) {
      const ch = item.firstLetter || "#";
      if (!grouped[ch]) grouped[ch] = [];
      grouped[ch].push(item);
    }

    const letters = Object.keys(grouped).sort();
    container.innerHTML = letters.map((ch) => `
      <div class="letter-section" id="letter-section-${esc(ch)}">
        <div class="letter-heading">
          <span class="letter-char">${esc(ch)}</span>
          <span class="letter-count">${grouped[ch].length} ${grouped[ch].length === 1 ? "word" : "words"}</span>
        </div>
        <div class="vocab-grid">
          ${grouped[ch].map(renderCard).join("")}
        </div>
      </div>
    `).join("");
    window.RamrilAnimations?.observeCollection(container, ".letter-heading, .vocab-card");
  }

  function resetFilters() {
    selectedLetter = null;
    searchQuery = "";
    const input = document.getElementById("vocab-search-input");
    const clearBtn = document.getElementById("btn-search-clear");
    if (input) input.value = "";
    if (clearBtn) clearBtn.hidden = true;
    render();
  }

  function slugify(text) {
    return String(text || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function openEditModal(entry = null) {
    const isNew = !entry;
    const item = entry || {
      id: "",
      type: "vocab",
      word: "",
      pos: "n",
      ipa: "",
      meaning: "",
      example: "",
      example_vi: "",
      grammar_note: "",
      tags: []
    };

    const bodyHtml = `
      <form id="vocab-edit-form" class="form-grid">
        <div class="form-field">
          <label class="form-label" for="ve-word">English word *</label>
          <input class="input" id="ve-word" type="text" required value="${esc(item.word)}" placeholder="e.g. Hermit" />
        </div>
        <div class="form-field">
          <label class="form-label" for="ve-pos">Part of speech *</label>
          <select class="select" id="ve-pos">
            ${["n", "v", "adj", "adv", "phrase", "n/v", "n/adj", "adj/n", "adj/adv", "adj/v", "conj"].map((p) =>
              `<option value="${p}" ${item.pos === p ? "selected" : ""}>${p} — ${formatPosLabel(p)}</option>`
            ).join("")}
          </select>
        </div>
        <div class="form-field">
          <label class="form-label" for="ve-ipa">IPA pronunciation</label>
          <input class="input" id="ve-ipa" type="text" value="${esc(item.ipa)}" placeholder="/ˈhɜː.mɪt/" />
        </div>
        <div class="form-field">
          <label class="form-label" for="ve-id">Record ID (stable)</label>
          <input class="input" id="ve-id" type="text" value="${esc(item.id)}" ${isNew ? 'placeholder="auto-generated if blank"' : "readonly"} />
        </div>
        <div class="form-field full">
          <label class="form-label" for="ve-meaning">Vietnamese meaning</label>
          <input class="input" id="ve-meaning" type="text" value="${esc(item.meaning)}" placeholder="e.g. Ẩn sĩ" />
        </div>
        <div class="form-field full">
          <label class="form-label" for="ve-example">English example</label>
          <textarea class="textarea" id="ve-example" placeholder="Example sentence in English…">${esc(item.example)}</textarea>
        </div>
        <div class="form-field full">
          <label class="form-label" for="ve-example-vi">Vietnamese translation</label>
          <textarea class="textarea" id="ve-example-vi" placeholder="Dịch câu ví dụ…">${esc(item.example_vi)}</textarea>
        </div>
        <div class="form-field full">
          <label class="form-label" for="ve-note">Grammar / usage note</label>
          <textarea class="textarea" id="ve-note" placeholder="Optional usage note…">${esc(item.grammar_note)}</textarea>
        </div>
        <div class="form-field full">
          <label class="form-label" for="ve-tags">Tags (comma-separated)</label>
          <input class="input" id="ve-tags" type="text" value="${esc((item.tags || []).join(", "))}" placeholder="daily, foundation-v1" />
        </div>
      </form>
    `;

    const footerHtml = `
      <button class="btn btn-secondary" type="button" data-close-modal>Cancel</button>
      <button class="btn btn-primary" type="button" id="btn-save-vocab">${isNew ? "Add Word" : "Save Changes"}</button>
    `;

    window.RamrilApp.openModal(isNew ? "Add Vocabulary Word" : `Edit: ${item.word}`, bodyHtml, footerHtml);

    document.getElementById("btn-save-vocab").addEventListener("click", async () => {
      const word = document.getElementById("ve-word").value.trim();
      if (!word) {
        window.RamrilApp.showToast("English word is required.", "error");
        return;
      }
      let id = document.getElementById("ve-id").value.trim();
      if (!id) {
        id = slugify(word) || `word-${Date.now()}`;
        const existing = await window.RamrilDB.getAllVocabIds();
        if (existing.has(id)) id = `${id}-${Date.now().toString(36)}`;
      }
      const tagsRaw = document.getElementById("ve-tags").value;
      const updated = {
        id,
        type: "vocab",
        word,
        pos: document.getElementById("ve-pos").value,
        ipa: document.getElementById("ve-ipa").value.trim(),
        meaning: document.getElementById("ve-meaning").value.trim(),
        example: document.getElementById("ve-example").value.trim(),
        example_vi: document.getElementById("ve-example-vi").value.trim(),
        grammar_note: document.getElementById("ve-note").value.trim(),
        tags: tagsRaw.split(",").map((t) => t.trim()).filter(Boolean)
      };

      try {
        await window.RamrilDB.putVocab(updated);
        await reload();
        window.RamrilApp.closeModal();
        window.RamrilApp.showToast(isNew ? `Added "${word}".` : `Saved changes to "${word}".`, "success");
      } catch (err) {
        window.RamrilApp.showToast(`Failed to save: ${err.message}`, "error");
      }
    });
  }

  function confirmDelete(entry) {
    window.RamrilApp.openModal(
      "Delete Vocabulary Entry",
      `<p>Delete <strong>${esc(entry.word)}</strong> (${esc(entry.meaning || "no meaning")}) from your local archive? This action cannot be undone unless you have a backup.</p>`,
      `
        <button class="btn btn-secondary" type="button" data-close-modal>Cancel</button>
        <button class="btn btn-danger" type="button" id="btn-confirm-del-vocab">Delete Entry</button>
      `
    );
    document.getElementById("btn-confirm-del-vocab").addEventListener("click", async () => {
      try {
        await window.RamrilDB.deleteVocab(entry.id);
        await reload();
        window.RamrilApp.closeModal();
        window.RamrilApp.showToast(`Deleted "${entry.word}".`, "success");
      } catch (err) {
        window.RamrilApp.showToast(`Delete failed: ${err.message}`, "error");
      }
    });
  }

  async function reload() {
    allEntries = await window.RamrilDB.getAllVocab();
    computeLetterCounts();
    render();
  }

  function closeAlphaPopover() {
    const pop = document.getElementById("alpha-popover");
    const btn = document.getElementById("btn-alpha-dropdown");
    if (pop) pop.hidden = true;
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function init() {
    const searchInput = document.getElementById("vocab-search-input");
    const clearBtn = document.getElementById("btn-search-clear");
    const alphaBtn = document.getElementById("btn-alpha-dropdown");
    const alphaPop = document.getElementById("alpha-popover");
    const alphaSlider = document.getElementById("alpha-slider");
    const alphaIndicator = document.getElementById("alpha-slider-indicator");
    const alphaAllBtn = document.getElementById("btn-alpha-all");
    const alphaGrid = document.getElementById("alpha-grid");

    let searchTimer = null;
    searchInput?.addEventListener("input", () => {
      searchQuery = searchInput.value.trim();
      clearBtn.hidden = !searchInput.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(render, 120);
    });

    clearBtn?.addEventListener("click", () => {
      searchInput.value = "";
      searchQuery = "";
      clearBtn.hidden = true;
      render();
      searchInput.focus();
    });

    alphaBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = alphaPop.hidden;
      alphaPop.hidden = !willOpen;
      alphaBtn.setAttribute("aria-expanded", String(willOpen));
    });

    alphaPop?.addEventListener("click", (e) => e.stopPropagation());

    alphaSlider?.addEventListener("input", () => {
      const idx = Number(alphaSlider.value);
      const letter = ALPHABET[idx] || "A";
      selectedLetter = letter;
      if (alphaIndicator) alphaIndicator.textContent = letter;
      render();
    });

    alphaAllBtn?.addEventListener("click", () => {
      selectedLetter = null;
      closeAlphaPopover();
      render();
    });

    alphaGrid?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-letter]");
      if (!btn) return;
      selectedLetter = btn.dataset.letter;
      closeAlphaPopover();
      render();
    });

    document.addEventListener("click", () => closeAlphaPopover());
    document.getElementById("btn-reset-filters")?.addEventListener("click", resetFilters);
    document.getElementById("btn-vocab-add")?.addEventListener("click", () => openEditModal(null));
    document.getElementById("btn-vocab-import")?.addEventListener("click", () => window.RamrilVocabImport.openModal());

    document.getElementById("vocab-content")?.addEventListener("click", (e) => {
      const actionBtn = e.target.closest("[data-action]");
      if (!actionBtn) return;
      const id = actionBtn.dataset.id;
      const entry = allEntries.find((item) => item.id === id);
      if (!entry) return;
      if (actionBtn.dataset.action === "edit-vocab") openEditModal(entry);
      if (actionBtn.dataset.action === "delete-vocab") confirmDelete(entry);
    });
  }

  window.RamrilVocab = {
    init,
    reload,
    formatPosLabel,
    getCount: () => allEntries.length,
    getLetterStats: () => ({ ...letterCounts })
  };
})();
