# Task 12: Conversion History Page (`#/history`)

## Goal
Log lightweight conversion summaries to `localStorage` and display them on the `#/history` page.

## Files to Create
- `src/services/history.js`
- `src/components/historyPage.js`

## Files to Edit
- `src/components/columnMapper.js`
- `src/main.js`
- `index.html`

## Requirements
1. `src/services/history.js`:
   - Store under `'history'` key in `storage.js` (cap at last 50 entries so `localStorage` stays tiny).
   - Entry shape: `{ id, timestamp, sourceFileName, outputFilesCount, originalCount, copiedCount, skippedCount, skipReasons }`.
   - Export `getHistory()`, `addHistoryEntry(entry)`, `clearHistory()`.
2. `src/components/columnMapper.js`:
   - After a successful conversion, call `addHistoryEntry(...)`.
3. `src/components/historyPage.js` + `index.html`:
   - Render `#/history` table showing date/time, source file name, original rows, copied rows, skipped rows, and a `"נקה היסטוריה"` (Clear History) button.
   - Listen for history updates (or refresh list when `$store.router.current === 'history'`).

## Constraints
- Do NOT save `.xls` binary blobs or row arrays in `localStorage`.
