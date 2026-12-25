# Task 17: Add Minimum Ownership Percentage Filter Input

## Goal
Add a numeric input field in the "Ownership Percentage" row of the column mapper so the user can set the minimum ownership percentage threshold (defaulting to `100%`) directly before converting.

## Files to Edit
- `src/components/columnMapper.js`
- `index.html`
- `src/styles/main.css`

## Requirements

1. `src/components/columnMapper.js`:
   - Add `minOwnershipPercent` state to `columnMapper`, initialized from `initialSettings.minOwnershipPercent ?? 100`.
   - Sync `minOwnershipPercent` in `refreshSettings()` and reset it to `this.activeSettings.minOwnershipPercent ?? 100` in `resetMapping()`.
   - In `approveAndConvert()`, normalize `minOwnershipPercent` (fallback to `100` if empty/NaN, clamped to `0`–`100` if needed) and pass `minOwnership` in `options` to `runExcelWorker` instead of only reading `settings.minOwnershipPercent`.
   - Update `conversionStats` display or store the used `minOwnership` so the conversion summary reflects the threshold applied to that run.

2. `index.html` & `src/styles/main.css`:
   - In the `אחוזי בעלות (לסינון בלבד, אופציונלי)` row of the mapper table, add a labeled numeric `<input type="number" min="0" max="100" step="1" x-model.number="minOwnershipPercent">` next to or below the ownership column `<select>`.
   - Update the summary breakdown text (`אחוזי בעלות מתחת ל-...%`) to display the active `minOwnershipPercent` used for the conversion.
   - Add minimal CSS in `src/styles/main.css` so the input and label fit cleanly in the table cell.

## Constraints
- Existing filtering semantics in `src/services/transformers.js` must be preserved: include recordings with ownership `>=` threshold, exclude recordings with ownership `<` threshold, and do not exclude rows where the ownership cell is blank.
- Default value must be `100` (`100%`).
- Run `npm run build` to verify there are no syntax or bundling errors.
