# Task 19: Format Time/Date-Time Track Duration as MMMMSS

## Goal
Update Track Duration (`duration`, `אורך שיר`) conversion so that when the original Excel source cell is formatted as a Time or Date-Time value, it is converted to a 6-digit `MMMMSS` text string (total minutes in 4 digits + remaining seconds in 2 digits), while leaving all non-Time/Date-Time cells processed by the existing logic.

## Files to Edit
- `src/services/excelReader.js`
- `src/services/transformers.js`
- `src/workers/excel.worker.js`
- `src/components/columnMapper.js`

## Requirements

1. `src/services/excelReader.js`:
   - Currently `sheet_to_json(sheet, { header: 1, defval: '' })` strips SheetJS cell metadata (`cell.t` and `cell.z`).
   - Detect for each data cell in `sheet` whether the original Excel cell is formatted as a Time or Date-Time value before conversion (checking `cell.t === 'd'` or `cell.t === 'n'` with a time/date-time number format string `cell.z` such as formats containing `h`, `m`, `s`, `AM/PM`, or `XLSX.SSF.is_date(cell.z)`).
   - Return a `cellIsTime` (or `timeCellMatrix`) boolean 2D array (aligned with `rows`, or a compact per-row/col structure) from `parseSpreadsheetFile`.

2. `src/services/transformers.js`:
   - Add a helper `formatDurationMmmmss(rawValue)` for Time/Date-Time cells:
     - Handle Excel serial numbers (`typeof rawValue === 'number'`, where fractional part or total days * 86400 gives total seconds — e.g., `1/24 + 56/1440 + 23/86400` -> `6983` seconds -> `116` total minutes, `23` seconds -> `'011623'`).
     - Handle `Date` objects if `cellDates` is ever used, and colon-separated time strings (`'01:56:23'` -> `'011623'`, `'01:30:00'` -> `'009000'`, `'00:05:42'` -> `'000542'`, `'00:12:05'` -> `'001205'`).
     - Compute `totalMinutes = Math.floor(totalSeconds / 60)`, `seconds = totalSeconds % 60`, and return `${String(totalMinutes).padStart(4, '0')}${String(seconds).padStart(2, '0')}` as a string (preserving leading zeros).
   - In `processSourceRow`, when `targetCol.key === 'duration'`:
     - Check whether the source cell `(rowIndex, sourceIndex)` was marked as Time/Date-Time in `options.cellIsTime`.
     - If yes, use `formatDurationMmmmss(rawValue)`.
     - If no, keep calling the existing `formatDurationHhmmss(rawValue)` unchanged.

3. `src/components/columnMapper.js` & `src/workers/excel.worker.js`:
   - Forward `cellIsTime` from `parsedData` through `runExcelWorker({ type: 'convert', ... })` into `transformAndSplitParts` options.

4. `src/services/excelWriter.js`:
   - Verify that `duration` cells (which are strings) are already written with `cell.t = 's'` and `cell.z = '@'` so leading zeros are preserved as text.

## Constraints
- Do not alter `formatDurationHhmmss` or existing behavior for cells not formatted as Time or Date-Time.
- Do not rely solely on displayed text; inspect the Excel cell's type/number format (`z`) during parsing.
- Run `npm run build` to verify there are no syntax or bundling errors.
