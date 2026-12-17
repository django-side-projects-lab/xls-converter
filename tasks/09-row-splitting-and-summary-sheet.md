# Task 09: 65,536-Row File Splitting & Summary Sheet (`סיכום`)

## Goal
Split outputs exceeding Excel 97-2003's 65,536-row limit into numbered `.xls` files (`name.xls`, `name_2.xls`, ...) and add Sheet 2 (`סיכום`) to every generated `.xls` file.

## Files to Edit
- `src/services/excelWriter.js`
- `src/components/columnMapper.js`
- `index.html`

## Requirements
1. Row splitting with **per-part stats** (`src/services/transformers.js` + `src/services/excelWriter.js`):
   - Excel 97-2003 allows max **65,536 total rows** per sheet = **1 header row + 65,535 data rows** (`MAX_DATA_ROWS = 65535`).
   - Add `transformAndSplitParts(sourceRows, targetColumns, mapping, options, maxDataRows = 65535)`:
     - Accumulate rows into the current part (`partOriginalCount`, `partValidRows`, `partSkippedCount`, `partSkipReasons`).
     - Whenever `partValidRows.length === maxDataRows`, finalize that part and start a new part accumulator for remaining source rows.
     - That way, every part's `סיכום` sheet reflects the **exact counts for that specific part** (`partOriginalCount === partValidRows.length + partSkippedCount`).
     - If `sourceRows` has 0 valid rows, still emit 1 part with empty `partValidRows`.
   - Export `generateXlsFiles(parts, targetColumns, baseFileName)`:
     - File naming: part 0 -> `${base}_converted.xls`, part 1 -> `${base}_converted_2.xls`, part 2 -> `${base}_converted_3.xls`, etc.
2. Summary Sheet (`סיכום`) in each `.xls` workbook:
   - Append a 2nd worksheet named `'סיכום'` to every generated file using **that specific part's counts**:
     - `מספר השורות המקוריות (בחלק זה)` | `part.originalCount`
     - `מספר השורות שהועתקו` | `part.validRows.length`
     - `מספר הקלטות שלא הועתקו` | `part.skippedCount`
     - Blank separator row, then breakdown table (`סיבה`, `כמות`):
       - `שנת הקלטה לפני 1965` | `part.skipReasons.before1965`
       - `אחוזי בעלות מתחת ל-100%` | `part.skipReasons.lowOwnership`
3. Update `columnMapper.js` & `index.html`:
   - Store an array `generatedFiles: [{ fileName, url, rowCount }]` instead of a single `downloadUrl`.
   - Render a summary preview on screen (original vs copied vs skipped) and a download button for each generated `.xls` part.
   - Revoke all object URLs on reset or re-convert.

## Constraints
- Keep `MAX_DATA_ROWS` configurable as a parameter (default `65535`) so you can test splitting locally with a small limit (e.g. `5` rows per file) without generating 70,000 rows!
