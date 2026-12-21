/* ==========================================================================
   RAMRIL ENGLISH — Simultaneous EN + VI Vocabulary Search (js/vocabulary-search.js)
   ========================================================================== */

(function () {
  function stripDiacritics(str) {
    if (!str) return "";
    return str
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D");
  }

  function normalize(str) {
    return stripDiacritics(String(str || "").trim().toLowerCase());
  }

  function matches(entry, rawQuery) {
    const q = String(rawQuery || "").trim().toLowerCase();
    if (!q) return true;
    const qNorm = normalize(q);

    const posLabel = window.RamrilVocab ? window.RamrilVocab.formatPosLabel(entry.pos) : entry.pos;
    const haystackRaw = [
      entry.word,
      entry.meaning,
      entry.pos,
      posLabel,
      entry.ipa,
      entry.grammar_note,
      entry.example,
      entry.example_vi,
      Array.isArray(entry.tags) ? entry.tags.join(" ") : ""
    ].join(" ").toLowerCase();

    if (haystackRaw.includes(q)) return true;
    return normalize(haystackRaw).includes(qNorm);
  }

  function filter(entries, rawQuery, selectedLetter) {
    const q = String(rawQuery || "").trim();
    const letter = selectedLetter ? selectedLetter.toUpperCase() : null;
    return entries.filter((entry) => {
      if (letter && entry.firstLetter !== letter) return false;
      if (q && !matches(entry, q)) return false;
      return true;
    });
  }

  window.RamrilVocabSearch = {
    stripDiacritics,
    normalize,
    matches,
    filter
  };
})();
