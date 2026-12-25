# Task 22: View Mapping Template Details (Read-Only)

## Goal
In the "Mapping Templates" (`תבניות מיפוי`, `#/presets`) tab, let the user select any saved mapping template and open a read-only details view showing a table of `Source Column` and `Target Column` for every column in the template.

## Files to Edit
- `src/components/presetsPage.js`
- `index.html`
- `src/styles/main.css`

## Requirements

1. `src/components/presetsPage.js`:
   - Add `selectedPreset: null` state and methods `openPresetDetails(preset)` and `closePresetDetails()`.
   - Add a helper `getPresetMappingRows(preset)` that builds a read-only list of `{ sourceColumn: string, targetColumn: string, isMapped: boolean }`:
     - Iterate over `getSettings().targetColumns` (or `TARGET_COLUMNS` from `src/config/schema.js`) so every target column is represented:
       - Look up `preset.mappingByHeaderName?.[col.key]` (which may be a string or an array of strings).
       - If mapped, `sourceColumn` is the joined header name(s) (e.g. `labels.join(' - ')`), `isMapped: true`.
       - If unmapped, `sourceColumn` is a clear indicator such as `'לא ממופה'` (`isMapped: false`).
       - `targetColumn` is `${col.col} – ${col.label}`.
     - Also include a row for the optional Ownership Percentage filter (`אחוזי בעלות (לסינון)`): show `preset.ownershipHeaderName` if set (`isMapped: true`), or `'לא ממופה'` (`isMapped: false`).
     - If `preset.headerSignature` contains additional source columns not mapped to any target column, optionally list them or ensure every column defined in the template is clearly shown (if any target column has no mapping assigned, clearly indicate it).

2. `index.html`:
   - In the `#/presets` section (`presetsPage`), add a "צפה בפרטים" ("View Details") button (or clickable template name) on each preset row that calls `openPresetDetails(preset)`.
   - Render a read-only details panel or modal (`x-show="selectedPreset"`) with:
     - Preset title (`selectedPreset?.name`) and a close button (`@click="closePresetDetails()"`).
     - A read-only table with columns:
       - `עמודת מקור` (`Source Column`)
       - `עמודת יעד` (`Target Column`)
     - Visually distinguish unmapped rows (e.g. muted badge/text `לא ממופה`).
     - No inputs, edit buttons, add buttons, or delete controls inside the details view.

3. `src/styles/main.css`:
   - Add clean styles for the read-only details modal/panel and unmapped indicator badge.

## Constraints
- The details view must be strictly read-only; users cannot modify, add, or delete mappings from it.
- Existing saved presets in `localStorage` must remain completely unchanged.
- Run `npm run build` to verify there are no syntax or bundling errors.
