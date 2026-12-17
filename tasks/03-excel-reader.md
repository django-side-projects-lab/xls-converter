# Task 03: Excel Reader Service

## Goal
Read an uploaded `.xls` or `.xlsx` `File` using SheetJS and return normalized headers and rows.

## Files to Create
- `src/services/excelReader.js`

## Requirements
1. Export `async function parseSpreadsheetFile(file)`:
   - Read `file` via `await file.arrayBuffer()`.
   - Parse with `XLSX.read(buffer, { type: 'array' })`.
   - Select the first sheet: `const sheetName = workbook.SheetNames[0]`.
   - Convert sheet to a 2D array via `XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' })`.
   - If the sheet has 0 rows, throw an `Error('הקובץ ריק')` (or clear message).
2. Extract headers from Row 0 (`rawHeaders = matrix[0]`):
   - Clean each `label` by collapsing newlines/whitespace (`String(rawName).replace(/\s+/g, ' ').trim()`).
   - If `label` is empty, fallback to `עמודה ${colLetter}`.
   - Count occurrences of each `label`. Build `displayLabel`:
     - If `label` is unique in Row 0 -> `displayLabel = label`
     - If `label` appears more than once -> `displayLabel = `${label} - col-${colLetter}`` (e.g., `ISRC - col-A`, `ISRC - col-M`).
   - Map each cell to `{ index: i, colLetter: XLSX.utils.encode_col(i), rawName, label, displayLabel }`.
   - Keep `index` as the unique identifier.
3. Extract `rows = matrix.slice(1)` (skip completely empty trailing rows if all cells are `''`).
4. Return `{ fileName: file.name, sheetName, headers, rows, totalRows: rows.length }`.

## Constraints
- Keep this file purely responsible for reading/parsing; no UI or Alpine code.
