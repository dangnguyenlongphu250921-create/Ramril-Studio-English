# RAMRIL ENGLISH

**RAMRIL STUDIO** — Personal English Vocabulary & Grammar Knowledge Archive (Digital Archive Theme, Static GitHub Pages Build).

## Hosting on GitHub Pages
1. Extract this folder into the root of your GitHub repository.
2. Push to the `main` branch.
3. Open **Settings → Pages**, select **Deploy from a branch** (`main` / `/ (root)`), and save.

No backend server, build step, or external API is required. All data is persisted locally in **IndexedDB** (`ramril_english_db`).

## Included Initial Seed Data
- **Vocabulary (`js/seed-data.js`)**: 350 entries extracted from `RAMRIL_ENGLISH_VOCABULARY_V1.docx` (A–S; J and T–Z are currently empty).
  - Placeholder `"Bổ sung"` IPA fields are intentionally stored as empty strings (`""`) so unverified pronunciations are never fabricated.
- **Grammar (`js/seed-data.js`)**: 34 records extracted from `RAMRIL_ENGLISH_GRAMMAR_V1.docx`:
  - 12 Tenses (Present, Past, Future)
  - 10 Sentence Transformation pairs
  - 12 Other Grammar topics

## Key Features
- Unified A–Z Vocabulary library with synchronized dropdown + horizontal alphabet slider.
- Simultaneous English + Vietnamese search (case-insensitive, partial, diacritic-insensitive).
- Vocabulary JSON batch import with validation, intra-file & DB duplicate-ID skipping, preview, and IndexedDB transactions.
- Full Add / Edit / Delete CRUD for both Vocabulary and Grammar.
- Grammar Notation overlay panel (26 standard symbols) accessible without leaving the page.
- Full JSON Backup & Restore with Merge and Replace modes.
