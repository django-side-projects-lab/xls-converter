# Task 13: Settings Page (`#/settings`)

## Goal
Create the `#/settings` page so users can inspect/customize filter thresholds and target header definitions persisted in `localStorage`.

## Files to Create
- `src/services/settings.js`
- `src/components/settingsPage.js`

## Files to Edit
- `src/components/columnMapper.js`
- `src/main.js`
- `index.html`

## Requirements
1. `src/services/settings.js`:
   - Load/save `{ minRecordingYear, minOwnershipPercent, maxRowsPerSheet, targetColumns }` using `storage.js` (`'settings'`), falling back to `DEFAULT_SETTINGS` and `TARGET_COLUMNS` from `src/config/schema.js`.
   - Export `getSettings()`, `saveSettings(settings)`, `resetSettings()`.
2. `src/components/settingsPage.js` + `index.html`:
   - Form fields for:
     - Minimum Recording Year (default `1965`)
     - Minimum Ownership % (default `100`)
     - Max Rows per `.xls` Sheet (default `65536`)
     - Read/editable list of target columns (`שם שיר` ... `P`) with `"להשאיר ריק"` (Force Empty) toggle.
   - Save button + `"אפס לברירת מחדל"` (Reset to Defaults) button + confirmation message.
3. `columnMapper.js`:
   - Read active settings via `getSettings()` instead of hardcoded constants when converting.

## Constraints
- Validate numeric inputs (e.g. `maxRowsPerSheet` cannot exceed `65536` for Excel 97-2003).
