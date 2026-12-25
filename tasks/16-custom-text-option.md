# Task 16: Add Custom Text Option to Every Column Dropdown

## Goal
Allow the user to choose an "Add Custom Text" option in every target column's dropdown, enter custom text, and populate every output row in that column with the entered text (without affecting any other column).

## Files to Edit
- `src/components/columnMapper.js`
- `src/services/transformers.js`
- `index.html`
- `src/styles/main.css`

## Requirements

1. `src/components/columnMapper.js`:
   - Add per-column custom-text state (e.g. `customText: Record<string, string>`, initialized to `''` for every target column key in `targetColumns`, and reset in `resetMapping()` / `refreshSettings()`).
   - Support a sentinel value (e.g. `'__custom__'`) in `mapping[col.key][0]` representing "Add Custom Text" alongside `''` ("Leave Blank" / `-- השאר ריק / לא ממופה --`).
   - When `mapping[col.key][0] === '__custom__'`:
     - Treat that column as custom-text mode (do not include `'__custom__'` in `availableHeadersFor` exclusion sets or `toNumericMapping`).
     - Allow `masterOwner` (`col.defaultEmpty === true`) and `logo` (`col.defaultEmpty === true`) to also use "Leave Blank" or "Add Custom Text" (only source-column selection is omitted/disabled for `defaultEmpty` columns, or enable their `<select>` with only Leave Blank + Add Custom Text).
   - In `approveAndConvert()`, pass `customTexts` (e.g. `{ [col.key]: string }` for columns in custom-text mode) inside `options` to `runExcelWorker`.

2. `src/services/transformers.js`:
   - In `processSourceRow(row, targetColumns, mapping, options)`:
     - Read `customTexts = options.customTexts || {}`.
     - If `Object.prototype.hasOwnProperty.call(customTexts, targetCol.key)` (even if the custom text is `''` or whitespace, or trimmed string), output `customTexts[targetCol.key]` for **every** non-skipped row in that column—including when the source row's cells are empty.
     - Do not apply that custom text to any other target column.
     - Note: check `customTexts` before `targetCol.defaultEmpty` so `defaultEmpty` columns can also receive custom text when explicitly selected.

3. `index.html` & `src/styles/main.css`:
   - In the column-mapper `<select>` for each target column, add an `<option value="__custom__">הוסף טקסט מותאם אישית</option>` alongside the existing `<option value="">-- השאר ריק / לא ממופה --</option>`.
   - When `mapping[col.key][0] === '__custom__'`, render a text `<input type="text">` bound to `customText[col.key]` (and hide/disable the "add source column" button for that row).
   - Add minimal styling in `src/styles/main.css` for the custom text input so it aligns cleanly inside `.mapper-slot-list`.

## Constraints
- Preserve existing behavior for all columns left blank or mapped to source columns.
- Custom text entered for one column must never leak into any other output column.
- Run `npm run build` to verify there are no syntax or bundling errors.
