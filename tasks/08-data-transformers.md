# Task 08: Data Transformers & Row Filtering Rules

## Goal
Implement the Hebrew instruction rules (`פעולות בהמרת קובץ.docx`) as pure, zero-dependency functions: `hhmmss` duration formatting, recording year `>= 1965`, and ownership `>= 100%`.

## Files to Create
- `src/services/transformers.js`

## Files to Edit
- `src/components/columnMapper.js`
- `index.html`

## Requirements
1. `src/services/transformers.js` (pure JS functions, no external time library, no DOM/SheetJS):
   - `formatDurationHhmmss(rawValue)`:
     - Empty/null/whitespace -> `''`.
     - Colon-separated strings (`'00:3:50'`, `'03:50'`, `'3:50'`, `'01:02:03'`):
       - Split by `':'` and trim parts.
       - If 2 parts `[mm, ss]` -> prepend `'00'` hours -> `[0, mm, ss]`.
       - If 3 parts `[hh, mm, ss]` -> use as-is.
       - Validate numeric parts (`0 <= mm < 60`, `0 <= ss < 60`, `hh >= 0`) and pad each to 2 digits -> 6-digit string e.g. `'000350'`.
     - Excel fractional day number (`typeof val === 'number'` and `0 < val < 1`):
       - Convert `totalSeconds = Math.round(val * 86400)` to `hhmmss`.
     - Pure digits string (4–6 digits like `'350'` or `'000350'`) -> padStart(6, `'0'`).
     - Any unparseable value -> return `''` (keep blank).
   - `parseYear(rawValue)`:
     - Empty/null/whitespace -> `null`.
     - Recording year is a 4-digit number: parse integer from 4-digit string/number (`1000`–`9999`). Return `number | null`.
   - `parseOwnershipPercent(rawValue)`:
     - Empty/null/whitespace -> `null`.
     - Parse `'100%'`, `'100'`, `100`, or Excel percentage decimal `1` / `0.5` (`<= 1` when numeric -> multiply by `100`). Return `number | null`.
   - `transformAndFilterRows(sourceRows, targetColumns, mapping, options)`:
     - `options`: `{ ownershipColIndex: number | null, minYear: 1965, minOwnership: 100 }`.
     - Iterate `sourceRows`:
       - If `recordingYear` is mapped and cell is **non-empty** and `parseYear(val) !== null && parseYear(val) < options.minYear`: skip row (`skipReasons.before1965++`). **If cell is blank, keep the row.**
       - If `ownershipColIndex !== null` and cell is **non-empty** and `parseOwnershipPercent(val) !== null && parseOwnershipPercent(val) < options.minOwnership`: skip row (`skipReasons.lowOwnership++`). **If cell is blank, keep the row.**
       - Build output row:
         - For `duration` (`אורך שיר`): run `formatDurationHhmmss`.
         - For all other columns (including optional `בעל מאסטר` and `לוגו`): copy trimmed string if mapped, else `''`.
     - Return `{ validRows, stats: { originalCount, copiedCount, skippedCount, skipReasons } }`.
2. Update `columnMapper.js` & `index.html`:
   - Add an optional dropdown **"אחוזי בעלות (לסינון בלבד, אופציונלי)"** so files with `Share` / `%` (like `LEVGROUP`) can filter `< 100%` even though ownership isn't an output column.
   - Keep `בעל מאסטר` and `לוגו` as optional dropdowns (empty if unmapped).

## Constraints
- Keep all parsing functions pure and dependency-free. Do not write automated tests.
