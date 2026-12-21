/* ==========================================================================
   RAMRIL ENGLISH — IndexedDB Storage Layer (js/database.js)
   ========================================================================== */

(function () {
  const DB_NAME = "ramril_english_db";
  const DB_VERSION = 1;
  const STORES = {
    VOCAB: "vocabulary",
    GRAMMAR: "grammar",
    META: "meta"
  };

  let dbInstance = null;

  function normalizeFirstLetter(word) {
    if (!word || typeof word !== "string") return "#";
    const ch = word.trim().charAt(0).toUpperCase();
    return /^[A-Z]$/.test(ch) ? ch : "#";
  }

  function prepareVocabRecord(rec) {
    return {
      id: String(rec.id).trim(),
      type: "vocab",
      word: String(rec.word || "").trim(),
      pos: String(rec.pos || "n").trim().toLowerCase(),
      ipa: typeof rec.ipa === "string" ? rec.ipa.trim() : "",
      meaning: typeof rec.meaning === "string" ? rec.meaning.trim() : "",
      example: typeof rec.example === "string" ? rec.example.trim() : "",
      example_vi: typeof rec.example_vi === "string" ? rec.example_vi.trim() : "",
      grammar_note: typeof rec.grammar_note === "string" ? rec.grammar_note.trim() : "",
      tags: Array.isArray(rec.tags) ? rec.tags.map((t) => String(t).trim()).filter(Boolean) : [],
      firstLetter: normalizeFirstLetter(rec.word)
    };
  }

  function open() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB is not supported in this browser."));
        return;
      }
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);

      req.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORES.VOCAB)) {
          const vs = db.createObjectStore(STORES.VOCAB, { keyPath: "id" });
          vs.createIndex("word", "word", { unique: false });
          vs.createIndex("firstLetter", "firstLetter", { unique: false });
          vs.createIndex("pos", "pos", { unique: false });
        }
        if (!db.objectStoreNames.contains(STORES.GRAMMAR)) {
          const gs = db.createObjectStore(STORES.GRAMMAR, { keyPath: "id" });
          gs.createIndex("category", "category", { unique: false });
          gs.createIndex("title", "title", { unique: false });
        }
        if (!db.objectStoreNames.contains(STORES.META)) {
          db.createObjectStore(STORES.META, { keyPath: "key" });
        }
      };

      req.onsuccess = (event) => {
        dbInstance = event.target.result;
        resolve(dbInstance);
      };

      req.onerror = () => {
        reject(req.error || new Error("Failed to open IndexedDB."));
      };
    });
  }

  function getMeta(key) {
    return open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.META, "readonly");
      const req = tx.objectStore(STORES.META).get(key);
      req.onsuccess = () => resolve(req.result ? req.result.value : undefined);
      req.onerror = () => reject(req.error);
    }));
  }

  function setMeta(key, value) {
    return open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.META, "readwrite");
      tx.objectStore(STORES.META).put({ key, value });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    }));
  }

  function getAllVocab() {
    return open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.VOCAB, "readonly");
      const req = tx.objectStore(STORES.VOCAB).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    }));
  }

  function getVocabByLetter(letter) {
    return open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.VOCAB, "readonly");
      const idx = tx.objectStore(STORES.VOCAB).index("firstLetter");
      const req = idx.getAll(letter.toUpperCase());
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    }));
  }

  function getAllVocabIds() {
    return open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.VOCAB, "readonly");
      const req = tx.objectStore(STORES.VOCAB).getAllKeys();
      req.onsuccess = () => resolve(new Set(req.result || []));
      req.onerror = () => reject(req.error);
    }));
  }

  function putVocab(rec) {
    const clean = prepareVocabRecord(rec);
    return open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.VOCAB, "readwrite");
      tx.objectStore(STORES.VOCAB).put(clean);
      tx.oncomplete = () => resolve(clean);
      tx.onerror = () => reject(tx.error);
    }));
  }

  function addVocabBatch(records) {
    return open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.VOCAB, "readwrite");
      const store = tx.objectStore(STORES.VOCAB);
      let added = 0;
      for (const rec of records) {
        store.add(prepareVocabRecord(rec));
        added += 1;
      }
      tx.oncomplete = () => resolve(added);
      tx.onerror = () => reject(tx.error || new Error("Batch vocabulary transaction failed."));
      tx.onabort = () => reject(tx.error || new Error("Batch vocabulary transaction aborted."));
    }));
  }

  function deleteVocab(id) {
    return open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.VOCAB, "readwrite");
      tx.objectStore(STORES.VOCAB).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    }));
  }

  function getAllGrammar() {
    return open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.GRAMMAR, "readonly");
      const req = tx.objectStore(STORES.GRAMMAR).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    }));
  }

  function getAllGrammarIds() {
    return open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.GRAMMAR, "readonly");
      const req = tx.objectStore(STORES.GRAMMAR).getAllKeys();
      req.onsuccess = () => resolve(new Set(req.result || []));
      req.onerror = () => reject(req.error);
    }));
  }

  function putGrammar(rec) {
    return open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.GRAMMAR, "readwrite");
      tx.objectStore(STORES.GRAMMAR).put(rec);
      tx.oncomplete = () => resolve(rec);
      tx.onerror = () => reject(tx.error);
    }));
  }

  function deleteGrammar(id) {
    return open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.GRAMMAR, "readwrite");
      tx.objectStore(STORES.GRAMMAR).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    }));
  }

  function replaceAllData(vocabRecords, grammarRecords) {
    return open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction([STORES.VOCAB, STORES.GRAMMAR, STORES.META], "readwrite");
      const vs = tx.objectStore(STORES.VOCAB);
      const gs = tx.objectStore(STORES.GRAMMAR);
      vs.clear();
      gs.clear();
      for (const rec of vocabRecords) {
        vs.put(prepareVocabRecord(rec));
      }
      for (const g of grammarRecords) {
        gs.put(g);
      }
      tx.objectStore(STORES.META).put({ key: "seeded_v1", value: true });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error("Replace transaction failed."));
      tx.onabort = () => reject(tx.error || new Error("Replace transaction aborted."));
    }));
  }

  function mergeAllData(newVocabRecords, newGrammarRecords) {
    return open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction([STORES.VOCAB, STORES.GRAMMAR], "readwrite");
      const vs = tx.objectStore(STORES.VOCAB);
      const gs = tx.objectStore(STORES.GRAMMAR);
      for (const rec of newVocabRecords) {
        vs.add(prepareVocabRecord(rec));
      }
      for (const g of newGrammarRecords) {
        gs.add(g);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error("Merge transaction failed."));
      tx.onabort = () => reject(tx.error || new Error("Merge transaction aborted."));
    }));
  }

  async function seedIfNeeded() {
    const alreadySeeded = await getMeta("seeded_v1");
    if (alreadySeeded) return false;

    const existingV = await getAllVocabIds();
    const existingG = await getAllGrammarIds();
    const seed = window.RAMRIL_SEED || { vocabulary: [], grammar: [] };

    const vocabToSeed = (seed.vocabulary || []).filter((r) => !existingV.has(r.id));
    const gramToSeed = (seed.grammar || []).filter((r) => !existingG.has(r.id));

    await open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction([STORES.VOCAB, STORES.GRAMMAR, STORES.META], "readwrite");
      const vs = tx.objectStore(STORES.VOCAB);
      const gs = tx.objectStore(STORES.GRAMMAR);
      for (const rec of vocabToSeed) vs.put(prepareVocabRecord(rec));
      for (const rec of gramToSeed) gs.put(rec);
      tx.objectStore(STORES.META).put({ key: "seeded_v1", value: true });
      tx.objectStore(STORES.META).put({ key: "seeded_at", value: new Date().toISOString() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    }));
    return true;
  }

  window.RamrilDB = {
    open,
    getMeta,
    setMeta,
    getAllVocab,
    getVocabByLetter,
    getAllVocabIds,
    putVocab,
    addVocabBatch,
    deleteVocab,
    getAllGrammar,
    getAllGrammarIds,
    putGrammar,
    deleteGrammar,
    replaceAllData,
    mergeAllData,
    seedIfNeeded,
    normalizeFirstLetter,
    prepareVocabRecord
  };
})();
