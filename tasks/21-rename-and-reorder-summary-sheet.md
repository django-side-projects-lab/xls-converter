# Task 21: Rename and Reorder Output Worksheets

## Goal
Ensure the generated `.xls` workbook worksheets follow the required final order and names:
1. `Sheet 1 – Conversion Output`
2. `Sheet 2 – Excluded Records`
3. `Sheet 3 – Summary`

## Files to Edit
- `src/services/excelWriter.js`

## Requirements

1. `src/services/excelWriter.js`:
   - Update the default first worksheet name in `generateXlsBlob` and `generateXlsFiles` from `'גיליון1'` to `'Sheet 1 – Conversion Output'` (27 chars, within Excel's 31-char limit).
   - Rename the summary worksheet from `'סיכום'` to `'Sheet 3 – Summary'`.
   - Ensure the worksheet append order in `generateXlsBlob` is:
     1. `'Sheet 1 – Conversion Output'` (conversion output rows)
     2. `'Sheet 2 – Excluded Records'` (if excluded records sheet data is provided; added in Task 20 or stubbed/preserved if already present)
     3. `'Sheet 3 – Summary'` (existing summary content from `createSummaryWorksheet`, unchanged)
   - Keep the existing content and calculations inside `createSummaryWorksheet` unchanged.

## Constraints
- All worksheet names must be `<= 31` characters (Excel's sheet name limit).
- Do not alter the summary worksheet's existing rows, formulas, or counts.
- Run `npm run build` to verify there are no syntax or bundling errors.
