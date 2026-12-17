# Task 06: File Upload Component & Conversion Store

## Goal
Create a shared Alpine conversion store and the `fileUpload` component so the user can select or drop an `.xls`/`.xlsx` file.

## Files to Create
- `src/stores/conversionStore.js`
- `src/components/fileUpload.js`

## Files to Edit
- `src/main.js`
- `index.html`

## Requirements
1. `src/stores/conversionStore.js`:
   - Register `Alpine.store('conversion', { file: null, parsedData: null, isParsing: false, error: null, reset() { ... } })`.
2. `src/components/fileUpload.js`:
   - Register `Alpine.data('fileUpload', () => ({ isDragging: false, handleFileChange(event), handleDrop(event), clearFile() }))`.
   - Accept `.xls,.xlsx` files only; if invalid extension, set `$store.conversion.error` to a clear message.
   - On valid file, set `isParsing = true`, call `parseSpreadsheetFile(file)`, store result in `$store.conversion.parsedData`, and always reset `isParsing = false` in `finally`.
3. `index.html`:
   - Inside the `convert` section, render the `x-data="fileUpload"` UI:
     - File input + drag-and-drop zone
     - Loading indicator while `isParsing`
     - Error banner if `error`
     - Summary badge when loaded: file name, column count (`parsedData.headers.length`), row count (`parsedData.totalRows`), and a "Clear / Upload Another" button.

## Constraints
- Do not implement column mapping or `.xls` generation in this task.
