# Task 07: Column Mapper & Convert/Download Flow (Phase 1 MVP)

## Goal
Build the column mapping UI with dynamic dropdown filtering, "Approve & Convert" button, loader state, and `.xls` download button.

## Files to Create
- `src/components/columnMapper.js`

## Files to Edit
- `src/main.js`
- `index.html`

## Requirements
1. `src/components/columnMapper.js`:
   - Register `Alpine.data('columnMapper', () => ({ ... }))`.
   - State:
     - `targetColumns`: imported `TARGET_COLUMNS`
     - `mapping`: object `{ [targetCol.key]: '' }` (stores selected source column `index` as string, or `''` for unmapped/empty)
     - `isConverting`: `false`
     - `downloadUrl`: `null` (revoke previous `URL.createObjectURL` before creating a new one!)
     - `outputFileName`: `''`
     - `convertError`: `null`
   - Method `availableHeadersFor(targetKey)`:
     - Returns `$store.conversion.parsedData.headers` filtered to exclude any header whose `String(header.index)` is currently selected in **another** target column (`key !== targetKey`).
     - Note: Must use `header.index` (not `header.label`) so duplicate source names like `ISRC` in `UMG2.xlsx` are handled independently.
   - Method `resetMapping()`: clears `mapping` and revokes `downloadUrl`.
   - Method `async approveAndConvert()`:
     - Sets `isConverting = true`, clears old `downloadUrl` and `convertError`.
     - Uses `setTimeout(..., 50)` or `requestAnimationFrame` yield so the UI renders the loader before synchronous SheetJS work runs.
     - Calls `buildMappedRows` and `generateXlsBlob`, creates `downloadUrl = URL.createObjectURL(blob)`, sets `outputFileName = getOutputFileName(...)`.
     - Sets `isConverting = false` in `finally`.
2. `index.html`:
   - Show the mapper table only when `$store.conversion.parsedData` is loaded.
   - Render each target column row: Hebrew header name, Excel col letter (`A`–`J`), `<select x-model="mapping[col.key]">` with `-- השאר ריק / לא ממופה --` default option + `<template x-for="h in availableHeadersFor(col.key)">` showing `h.displayLabel` (with `dir="auto"` so English names render cleanly in RTL). Keep optional dropdowns for all 10 columns (including `בעל מאסטר` and `לוגו`).
   - Render **"אשר והמר" (Approve & Convert)** button (disabled while `isConverting`).
   - Show spinner/loader while `isConverting`.
   - Show `<a :href="downloadUrl" :download="outputFileName">` download button once `downloadUrl` is ready.

## Constraints
- Remember to call `URL.revokeObjectURL` when resetting or re-converting to avoid memory leaks.
- Keep `approveAndConvert` clean and readable; no transformation/splitting rules yet (those belong in Phase 2).
