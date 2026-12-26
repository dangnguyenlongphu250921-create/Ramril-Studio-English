/* ==========================================================================
   RAMRIL ENGLISH — Grammar Archive (3 Exact Categories) (js/grammar.js)
   ========================================================================== */

(function () {
  let allRecords = [];
  let activeCategory = "tenses"; // "tenses" | "transformation" | "other"
  let selectedTenseId = null;

  const TENSE_GROUPS = [
    { key: "present", label: "Present Tenses — Các thì hiện tại" },
    { key: "past", label: "Past Tenses — Các thì quá khứ" },
    { key: "future", label: "Future Tenses — Các thì tương lai" }
  ];

  function esc(s) {
    return window.RamrilApp.escapeHtml(s);
  }

  function updateCounts() {
    const tensesCount = allRecords.filter((r) => r.category === "tenses").length;
    const transCount = allRecords.filter((r) => r.category === "transformation").length;
    const otherCount = allRecords.filter((r) => r.category === "other").length;

    const navCount = document.getElementById("nav-grammar-count");
    if (navCount) navCount.textContent = String(allRecords.length);
    const ct = document.getElementById("cat-count-tenses");
    const cx = document.getElementById("cat-count-transformation");
    const co = document.getElementById("cat-count-other");
    if (ct) ct.textContent = String(tensesCount);
    if (cx) cx.textContent = String(transCount);
    if (co) co.textContent = String(otherCount);
  }

  function actionButtonsHtml(rec) {
    return `
      <div class="vocab-card-actions">
        <button class="card-action-btn" type="button" data-gaction="edit" data-id="${esc(rec.id)}" title="Edit record" aria-label="Edit ${esc(rec.title)}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
        </button>
        <button class="card-action-btn" type="button" data-gaction="delete" data-id="${esc(rec.id)}" title="Delete record" aria-label="Delete ${esc(rec.title)}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path></svg>
        </button>
      </div>
    `;
  }

  function renderTenseCard(rec) {
    return `
      <article class="grammar-card" id="grammar-${esc(rec.id)}">
        <div class="grammar-card-head">
          <h3 class="grammar-card-title">${esc(rec.title)}</h3>
          ${actionButtonsHtml(rec)}
        </div>
        <div class="formula-grid">
          <div class="formula-box">
            <div class="formula-label">+ Affirmative</div>
            <div class="formula-text">${esc(rec.affirmative || "—")}</div>
          </div>
          <div class="formula-box is-neg">
            <div class="formula-label">− Negative</div>
            <div class="formula-text">${esc(rec.negative || "—")}</div>
          </div>
          <div class="formula-box is-int">
            <div class="formula-label">? Interrogative</div>
            <div class="formula-text">${esc(rec.interrogative || "—")}</div>
          </div>
        </div>
        <div class="grammar-meta-grid">
          ${rec.recognition_signals ? `<div class="meta-block"><div class="meta-label">Recognition Signals</div><div class="meta-value">${esc(rec.recognition_signals)}</div></div>` : ""}
          ${rec.usage_tips ? `<div class="meta-block"><div class="meta-label">Usage Tips</div><div class="meta-value">${esc(rec.usage_tips)}</div></div>` : ""}
        </div>
        ${rec.example ? `<div class="grammar-example-line"><span class="muted-text" style="font-weight:700;margin-right:6px;">EX</span>${esc(rec.example)}</div>` : ""}
      </article>
    `;
  }

  function renderTenses(container) {
    const items = allRecords.filter((r) => r.category === "tenses");
    if (items.length === 0) {
      container.innerHTML = `<div class="empty-state"><h3>No tense records yet</h3><p>Add a tense record to start building your reference.</p></div>`;
      return;
    }

    const jumpHtml = `
      <div class="tense-jump-groups">
        ${TENSE_GROUPS.map((grp) => {
          const groupItems = items.filter((r) => r.group === grp.key);
          return `
            <div class="tense-group-box">
              <div class="tense-group-label">${esc(grp.key)}</div>
              <div class="tense-pills">
                ${groupItems.map((r) => {
                  const shortTitle = r.title.split("—")[0].trim();
                  const isAct = selectedTenseId === r.id ? "is-active" : "";
                  return `<button class="tense-pill ${isAct}" type="button" data-jump-tense="${esc(r.id)}">${esc(shortTitle)}</button>`;
                }).join("")}
              </div>
            </div>
          `;
        }).join("")}
      </div>
      ${selectedTenseId ? `<div style="margin-bottom:12px;"><button class="link-btn" type="button" id="btn-show-all-tenses">← Show all 12 tenses</button></div>` : ""}
    `;

    const visibleItems = selectedTenseId ? items.filter((r) => r.id === selectedTenseId) : items;
    const groupedHtml = TENSE_GROUPS.map((grp) => {
      const groupItems = visibleItems.filter((r) => r.group === grp.key);
      if (groupItems.length === 0) return "";
      return `
        <h3 class="grammar-group-title">${esc(grp.label)}</h3>
        ${groupItems.map(renderTenseCard).join("")}
      `;
    }).join("");

    container.innerHTML = jumpHtml + groupedHtml;

    document.getElementById("btn-show-all-tenses")?.addEventListener("click", () => {
      selectedTenseId = null;
      render();
    });
  }

  function renderTransformation(container) {
    const items = allRecords.filter((r) => r.category === "transformation");
    if (items.length === 0) {
      container.innerHTML = `<div class="empty-state"><h3>No sentence transformation records</h3><p>Click "Add Record" to store equivalent structure pairs.</p></div>`;
      return;
    }

    container.innerHTML = items.map((rec) => `
      <article class="grammar-card" id="grammar-${esc(rec.id)}">
        <div class="grammar-card-head">
          <h3 class="grammar-card-title">${esc(rec.title)}</h3>
          ${actionButtonsHtml(rec)}
        </div>
        <div class="transform-eq-row">
          <div class="transform-box is-orig">
            <div class="formula-label">Original Structure</div>
            <div class="formula-text">${esc(rec.original_formula || "—")}</div>
          </div>
          <div class="transform-eq-symbol" aria-hidden="true">=</div>
          <div class="transform-box is-equiv">
            <div class="formula-label">Equivalent Structure</div>
            <div class="formula-text">${esc(rec.equivalent_formula || "—")}</div>
          </div>
        </div>
        ${rec.usage ? `<div class="meta-block"><div class="meta-label">Usage Conditions</div><div class="meta-value">${esc(rec.usage)}</div></div>` : ""}
        ${rec.example ? `<div class="grammar-example-line"><span class="muted-text" style="font-weight:700;margin-right:6px;">EX</span>${esc(rec.example)}</div>` : ""}
        ${rec.tips ? `<div class="warning-block"><strong>! Note / Tip:</strong> ${esc(rec.tips)}</div>` : ""}
        ${rec.common_mistake ? `<div class="warning-block"><strong>! Common mistake:</strong> ${esc(rec.common_mistake)}</div>` : ""}
      </article>
    `).join("");
  }

  function renderTableHtml(rows) {
    if (!Array.isArray(rows) || rows.length === 0) return "";
    const head = rows[0];
    const body = rows.slice(1);
    return `
      <div class="table-scroll">
        <table class="archive-table">
          <thead><tr>${head.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
          <tbody>
            ${body.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderOther(container) {
    const items = allRecords.filter((r) => r.category === "other");
    if (items.length === 0) {
      container.innerHTML = `<div class="empty-state"><h3>No records in Other Grammar</h3><p>Click "Add Record" to add independent grammar formulas and rules.</p></div>`;
      return;
    }

    container.innerHTML = items.map((rec) => {
      const tablesHtml = Array.isArray(rec.tables) ? rec.tables.map(renderTableHtml).join("") : "";
      const tagsHtml = rec.tags && rec.tags.length > 0
        ? `<div class="tag-row" style="margin-top:8px;">${rec.tags.map((t) => `<span class="tag-chip">${esc(t)}</span>`).join("")}</div>`
        : "";
      return `
        <article class="grammar-card" id="grammar-${esc(rec.id)}">
          <div class="grammar-card-head">
            <h3 class="grammar-card-title">${esc(rec.title)}</h3>
            ${actionButtonsHtml(rec)}
          </div>
          ${rec.formula ? `<div class="formula-box" style="margin-bottom:10px;"><div class="formula-label">Formula</div><div class="formula-text">${esc(rec.formula)}</div></div>` : ""}
          ${tablesHtml}
          ${rec.usage ? `<div class="meta-block" style="margin-top:8px;"><div class="meta-label">Usage</div><div class="meta-value">${esc(rec.usage)}</div></div>` : ""}
          ${rec.notes ? `<div class="meta-block" style="margin-top:8px;"><div class="meta-label">Notes</div><div class="meta-value">${esc(rec.notes)}</div></div>` : ""}
          ${rec.exceptions ? `<div class="warning-block"><strong>! Exceptions:</strong> ${esc(rec.exceptions)}</div>` : ""}
          ${rec.example ? `<div class="grammar-example-line"><span class="muted-text" style="font-weight:700;margin-right:6px;">EX</span>${esc(rec.example)}</div>` : ""}
          ${tagsHtml}
        </article>
      `;
    }).join("");
  }

  function render() {
    updateCounts();
    const container = document.getElementById("grammar-content");
    if (!container) return;

    document.querySelectorAll(".cat-tab").forEach((btn) => {
      const active = btn.dataset.cat === activeCategory;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (activeCategory === "tenses") renderTenses(container);
    else if (activeCategory === "transformation") renderTransformation(container);
    else renderOther(container);
    window.RamrilAnimations?.observeCollection(container, ".tense-group-box, .grammar-group-title, .grammar-card, .empty-state");
  }

  async function reload() {
    allRecords = await window.RamrilDB.getAllGrammar();
    render();
  }

  function init() {
    document.querySelectorAll(".cat-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.cat;
        selectedTenseId = null;
        const gc = document.getElementById("grammar-content");
        window.RamrilAnimations?.triggerCrossfade(gc);
        render();
      });
    });

    document.getElementById("btn-grammar-add")?.addEventListener("click", () => {
      window.RamrilGrammarEditor.openEditor(activeCategory, null);
    });

    document.getElementById("grammar-content")?.addEventListener("click", (e) => {
      const jumpBtn = e.target.closest("[data-jump-tense]");
      if (jumpBtn) {
        const id = jumpBtn.dataset.jumpTense;
        selectedTenseId = selectedTenseId === id ? null : id;
        render();
        return;
      }

      const actBtn = e.target.closest("[data-gaction]");
      if (!actBtn) return;
      const rec = allRecords.find((r) => r.id === actBtn.dataset.id);
      if (!rec) return;
      if (actBtn.dataset.gaction === "edit") window.RamrilGrammarEditor.openEditor(rec.category, rec);
      if (actBtn.dataset.gaction === "delete") window.RamrilGrammarEditor.confirmDelete(rec);
    });
  }

  window.RamrilGrammar = {
    init,
    reload,
    getCount: () => allRecords.length
  };
})();
