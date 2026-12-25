# Task 20: Create Sheet 2 – Excluded Records

## Goal
Add a worksheet named `Sheet 2 – Excluded Records` to each generated `.xls` file containing the original header row and every original source data row that was excluded from the conversion output, with yellow-highlighted headers for columns used in the conversion specification.

## Files to Edit
- `src/services/transformers.js`
- `src/services/excelWriter.js`
- `src/workers/excel.worker.js`
- `src/components/columnMapper.js`

## Requirements

1. `src/services/transformers.js`:
   - Update `createPartAccumulator()` and `transformAndSplitParts()` so each part also tracks `excludedRows: Array<Array<*>>`.
   - Whenever `processSourceRow` returns a `skipReason` (e.g. `before1965`, `lowOwnership`, or any future exclusion rule), push the **original unmodified source `row`** into `currentPart.excludedRows` (and `continue` so each excluded source row is added at most once, even if it matches multiple exclusion conditions).

2. `src/components/columnMapper.js` & `src/workers/excel.worker.js`:
   - Pass the original source headers (`rawHeaders: rawParsedData.headers.map(h => h.rawName)` or `headers`) into the worker `'convert'` command and forward them to `generateXlsFiles`.
   - Compute the set of source column indices used in the conversion specification: every non-null index in `mapping` plus `ownershipColIndex` (if set).

3. `src/services/excelWriter.js`:
   - Add a helper `createExcludedRecordsWorksheet(sourceHeaders, excludedRows, highlightedColIndices)`:
     - Build the sheet from `[sourceHeaders, ...excludedRows]`, preserving the exact original data and column structure.
     - Apply yellow fill styling (`cell.s = { fill: { patternType: 'solid', fgColor: { rgb: 'FFFF00' } } }`) to header cells (row 0) whose column index is in `highlightedColIndices`.
   - Append this worksheet as the second sheet named `'Sheet 2 – Excluded Records'` (25 chars, within Excel's 31-char limit) in `generateXlsBlob` / `generateXlsFiles` (before the summary sheet).

## Constraints
- Each excluded source row must appear at most once in `Sheet 2 – Excluded Records`.
- Original header names, row values, and column order must be preserved exactly as in the source file.
- Note: Verify `XLSX.write` options (`cellStyles: true`) and check what `xlsx@0.20.3` supports for `.xls` styling; do not break `.xls` generation.
- Run `npm run build` to verify there are no syntax or bundling errors.
