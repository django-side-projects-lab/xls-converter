# Task 18: Add Minimum Recording Year Filter Input

## Goal
Add a numeric input field in the Column H ("Recording Year" / `שנת הקלטה`) row of the column mapper so the user can set the minimum recording year threshold directly before converting.

## Files to Edit
- `src/components/columnMapper.js`
- `index.html`
- `src/styles/main.css`

## Requirements

1. `src/components/columnMapper.js`:
   - Add `minRecordingYear` state to `columnMapper`, initialized from `initialSettings.minRecordingYear ?? 1965`.
   - Sync `minRecordingYear` in `refreshSettings()` and reset it to `this.activeSettings.minRecordingYear ?? 1965` in `resetMapping()`.
   - In `approveAndConvert()`, normalize `minRecordingYear` (fallback to `1965` if empty/NaN) and pass `minYear` in `options` to `runExcelWorker` instead of only reading `settings.minRecordingYear`.

2. `index.html` & `src/styles/main.css`:
   - Inside the mapper table row where `col.key === 'recordingYear'` (Column H – `שנת הקלטה`), render a labeled numeric `<input type="number" min="1000" max="9999" step="1" x-model.number="minRecordingYear">` (e.g., label `שנת הקלטה מינימלית:`).
   - Update the conversion summary breakdown text (`שנת הקלטה לפני ...`) to display the `minRecordingYear` used for the conversion.
   - Add minimal CSS in `src/styles/main.css` so the input sits cleanly inside the `recordingYear` cell without breaking other rows.

## Constraints
- Existing filtering semantics in `src/services/transformers.js` must be preserved: exclude recordings with a valid 4-digit year `< minYear`, include recordings with year `>= minYear`, and do not exclude rows where the recording year cell is blank.
- Default value must remain `1965` (matching `DEFAULT_SETTINGS.minRecordingYear`).
- Run `npm run build` to verify there are no syntax or bundling errors.
