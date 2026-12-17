# Task 02: Target Schema Constants & Storage Helper

## Goal
Define the constant target headers (matching `mock-data/RESULT.xls`) and create a small `localStorage` wrapper.

## Files to Create
- `src/config/schema.js`
- `src/services/storage.js`

## Requirements
1. `src/config/schema.js`:
   - Export `TARGET_COLUMNS` as an ordered array of 10 objects matching `RESULT.xls` Columns A–J:
     1. `{ key: 'songName', label: 'שם שיר', col: 'A', defaultEmpty: false }`
     2. `{ key: 'artistName', label: 'שם מבצע', col: 'B', defaultEmpty: false }`
     3. `{ key: 'albumName', label: 'שם אלבום', col: 'C', defaultEmpty: false }`
     4. `{ key: 'version', label: 'ורסיה', col: 'D', defaultEmpty: false }`
     5. `{ key: 'duration', label: 'אורך שיר', col: 'E', defaultEmpty: false }`
     6. `{ key: 'masterOwner', label: 'בעל מאסטר', col: 'F', defaultEmpty: true }`
     7. `{ key: 'isrc', label: 'ISRC', col: 'G', defaultEmpty: false }`
     8. `{ key: 'recordingYear', label: 'שנת הקלטה', col: 'H', defaultEmpty: false }`
     9. `{ key: 'logo', label: 'לוגו', col: 'I', defaultEmpty: true }`
     10. `{ key: 'pLine', label: 'P', col: 'J', defaultEmpty: false }`
   - Export `DEFAULT_SETTINGS`: `{ minRecordingYear: 1965, minOwnershipPercent: 100, maxRowsPerSheet: 65536 }`.
2. `src/services/storage.js`:
   - Prefix all keys with `'xls_convert_'`.
   - Export `getItem(key, fallback = null)` (wraps `JSON.parse` in `try/catch`).
   - Export `setItem(key, value)` (wraps `JSON.stringify` in `try/catch`).
   - Export `removeItem(key)`.

## Constraints
- Pure JS modules only; no DOM or Alpine imports.
