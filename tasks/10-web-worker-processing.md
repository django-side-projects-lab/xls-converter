# Task 10: Web Worker Offloading for Large Files

## Goal
Move heavy SheetJS parsing and `.xls` generation into a Web Worker so large files (65k+ rows) do not freeze the browser UI or spinner.

## Files to Create
- `src/workers/excel.worker.js`

## Files to Edit
- `src/components/fileUpload.js`
- `src/components/columnMapper.js`

## Requirements
1. `src/workers/excel.worker.js`:
   - Handle `onmessage` commands:
     - `type: 'parse'`: receives `{ file }` (or `ArrayBuffer` + `fileName`), runs `parseSpreadsheetFile`, posts back `{ type: 'parsed', payload }`.
     - `type: 'convert'`: receives `{ rows, targetColumns, mapping, options, baseFileName }`, runs `transformAndFilterRows` + `generateXlsFiles`, posts back `{ type: 'converted', payload: { files: [{ fileName, buffer, rowCount }], stats } }` using Transferable `ArrayBuffer`s where possible.
   - Catch errors and post `{ type: 'error', message }`.
2. Update `fileUpload.js` and `columnMapper.js`:
   - Instantiate the Vite module worker: `new Worker(new URL('../workers/excel.worker.js', import.meta.url), { type: 'module' })`.
   - Wrap worker requests in a small Promise helper so components stay clean.
   - Convert received `ArrayBuffer`s into `Blob` + `URL.createObjectURL` on the main thread.

## Constraints
- Vite handles `new Worker(new URL(..., import.meta.url), { type: 'module' })` out of the box, including in `vite build` for GitHub Pages. Do not use external worker plugins.
