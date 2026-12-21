/* ==========================================================================
   RAMRIL ENGLISH — Grammar Notation Reference Panel (js/notation.js)
   ========================================================================== */

(function () {
  const NOTATION_ITEMS = [
    ["S", "Subject — Chủ ngữ"],
    ["V", "Verb — Động từ"],
    ["O", "Object — Tân ngữ"],
    ["N", "Noun — Danh từ"],
    ["Adj", "Adjective — Tính từ"],
    ["Adv", "Adverb — Trạng từ"],
    ["Pron", "Pronoun — Đại từ"],
    ["Prep", "Preposition — Giới từ"],
    ["Conj", "Conjunction — Liên từ"],
    ["V1", "Base form — Động từ nguyên mẫu"],
    ["V2", "Past form — Quá khứ"],
    ["V3", "Past participle — Quá khứ phân từ"],
    ["Aux", "Auxiliary verb — Trợ động từ"],
    ["Modal", "Modal verb — Động từ khuyết thiếu"],
    ["Clause", "Mệnh đề"],
    ["Phrase", "Cụm từ"],
    ["+", "Affirmative — Khẳng định"],
    ["−", "Negative — Phủ định"],
    ["?", "Interrogative — Nghi vấn"],
    ["=", "Equivalent — Tương đương"],
    ["/", "Or — Hoặc"],
    ["()", "Optional component — Thành phần tùy chọn"],
    ["*", "Special note — Lưu ý đặc biệt"],
    ["!", "Warning / Exception — Cảnh báo / Ngoại lệ"],
    ["EX", "Example — Ví dụ"],
    ["TIP", "Usage tip — Mẹo sử dụng"]
  ];

  function esc(str) {
    return window.RamrilApp.escapeHtml(str);
  }

  function render() {
    const body = document.getElementById("notation-body");
    if (!body) return;
    const html = [
      '<div class="notation-grid">',
      ...NOTATION_ITEMS.map(([sym, meaning]) =>
        `<div class="notation-item"><span class="notation-symbol">${esc(sym)}</span><span>${esc(meaning)}</span></div>`
      ),
      "</div>",
      '<div class="notice-box" style="margin-top:14px;">',
      "<strong>Quy ước chung:</strong> Với các thì dùng động từ thường, do/does/did hỗ trợ câu phủ định và nghi vấn. Với <em>be</em> hoặc trợ động từ đã có sẵn, đảo chính trợ động từ lên trước chủ ngữ khi đặt câu hỏi.",
      "</div>"
    ].join("");
    body.innerHTML = html;
  }

  function openPanel() {
    render();
    document.getElementById("notation-panel").hidden = false;
    document.getElementById("notation-backdrop").hidden = false;
    document.getElementById("btn-notation-toggle").setAttribute("aria-expanded", "true");
  }

  function closePanel() {
    document.getElementById("notation-panel").hidden = true;
    document.getElementById("notation-backdrop").hidden = true;
    document.getElementById("btn-notation-toggle").setAttribute("aria-expanded", "false");
  }

  function init() {
    const toggleBtn = document.getElementById("btn-notation-toggle");
    const closeBtn = document.getElementById("btn-notation-close");
    const backdrop = document.getElementById("notation-backdrop");

    toggleBtn?.addEventListener("click", () => {
      const isOpen = !document.getElementById("notation-panel").hidden;
      if (isOpen) closePanel();
      else openPanel();
    });
    closeBtn?.addEventListener("click", closePanel);
    backdrop?.addEventListener("click", closePanel);
  }

  window.RamrilNotation = { init, open: openPanel, close: closePanel };
})();
