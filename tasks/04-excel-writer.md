# Task 04: Excel Writer Service (Phase 1 Basic `.xls` Output)

## Goal
Generate a downloadable Excel 97-2003 (`.xls`) `Blob` from target headers and mapped rows.

## Files to Create
- `src/services/excelWriter.js`

## Requirements
1. Export `function buildMappedRows(sourceRows, targetColumns, mapping)`:
   - `mapping` is a plain object `{ [targetKey]: sourceColumnIndex | null }`.
   - For each `row` in `sourceRows`, create a row array aligned to `targetColumns`:
     - If `targetCol.defaultEmpty` is `true` and no source column is mapped (or mapped is `null`), output `''`.
     - Otherwise read `row[sourceIndex]` (fallback `''` if `undefined` or `null`).
     - Convert values to trimmed string or preserve primitive text so leading zeros are not lost.
2. Export `function generateXlsBlob(targetColumns, mappedRows, sheetName = 'גיליון1')`:
   - Build AoA (Array of Arrays): `[targetColumns.map(c => c.label), ...mappedRows]`.
   - Create worksheet via `XLSX.utils.aoa_to_sheet(aoa)`.
   - Set cell number format `z = '@'` (text) and type `t = 's'` on header cells and string cells so Excel preserves leading zeros (e.g., ISRC, `000345`).
   - Append sheet to a new workbook: `XLSX.utils.book_new()`, `XLSX.utils.book_append_sheet(wb, ws, sheetName)`.
   - Write binary array: `XLSX.write(wb, { bookType: 'xls', type: 'array' })`.
   - Return `new Blob([out], { type: 'application/vnd.ms-excel' })`.
3. Export `function getOutputFileName(originalName)`:
   - Strip extension and append `_converted.xls` (e.g. `UMG.xlsx` -> `UMG_converted.xls`).

## Constraints
- Phase 1 only outputs Sheet 1 (`גיליון1`). Sheet 2 (`סיכום`) and 65,536-row splitting are added in Phase 2 (Task 09).
