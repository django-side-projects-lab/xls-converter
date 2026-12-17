# XLS Converter SPA — Project Specification

## 1. Overview
A lightweight, 100% client-side Single Page Application (SPA) built with **Alpine.js** and bundled with **Vite** for static hosting on **GitHub Pages** (and local testing during development).

The application converts raw catalog spreadsheets (`.xlsx` / `.xls`) from various music labels/distributors (e.g., `UMG`, `LEVGROUP`) into standardized **Excel 97-2003 Workbook (`.xls`)** files matching the structure of `mock-data/RESULT.xls` and the business rules defined in `mock-data/פעולות בהמרת קובץ.docx`.

---

## 2. Tech Stack & Architecture
- **UI Framework:** Alpine.js v3 (declarative reactivity, modular `Alpine.data()` components)
- **Bundler / Dev Server:** Vite (plain ES modules, zero-config dev server, static `dist/` output for GitHub Pages with `base: './'`)
- **Spreadsheet Engine:** SheetJS (`xlsx`) — reads `.xlsx`/`.xls`/`.csv` and writes BIFF8 `.xls` (`bookType: 'xls'`)
- **Styling:** Minimal custom CSS — **Hebrew RTL UI (`<html lang="he" dir="rtl">`)** only (no English UI or i18n layer; use `dir="auto"` on English source header labels inside dropdowns)
- **Routing:** Hash-based SPA routing (`#/convert`, `#/presets`, `#/history`, `#/settings`) — avoids GitHub Pages 404 refresh issues
- **Persistence:** Browser `localStorage` (JSON-serialized presets, settings, and lightweight conversion history logs only — **never** store raw spreadsheet rows or file blobs in `localStorage`)

### Planned Folder Structure
```text
├── index.html                  # App shell, navigation, page mount sections
├── package.json
├── vite.config.js
├── src/
│   ├── main.js                 # App entry: registers Alpine stores & components, starts Alpine
│   ├── router.js               # Hash router store
│   ├── styles/
│   │   └── main.css            # Minimal layout, table, loader, RTL styles
│   ├── config/
│   │   └── schema.js           # Constant target headers (RESULT.xls) & default filter settings
│   ├── services/
│   │   ├── storage.js          # Safe localStorage wrapper
│   │   ├── excelReader.js      # Parse .xls/.xlsx headers & rows
│   │   ├── excelWriter.js      # Generate BIFF8 .xls + Summary sheet + 65,536 row splitting
│   │   ├── transformers.js     # Duration (hhmmss), Year (>=1965), Ownership (100%) rules
│   │   └── presets.js          # Save/load mapping presets
│   ├── workers/
│   │   └── excel.worker.js     # (Phase 2) Offload heavy parsing/writing off main thread
│   └── components/
│       ├── navbar.js           # Top navigation bar
│       ├── fileUpload.js       # File dropzone/picker & sheet preview
│       ├── columnMapper.js     # Target-to-source dropdown mapper + conversion trigger
│       ├── presetsPage.js      # Page 2: Manage saved mapping presets
│       ├── historyPage.js      # Page 3: View conversion logs
│       └── settingsPage.js     # Page 4: Configure target schema / filter thresholds
```

---

## 3. Target Output Format (`RESULT.xls`)
Output file format: **Excel 97-2003 Workbook (`.xls` / BIFF8)**.

### Sheet 1 (`גיליון1`) — Target Columns (A–J)
| Col | Header (Hebrew) | Meaning | Phase 1 Behavior | Phase 2 Transformation / Rule |
|---|---|---|---|---|
| A | `שם שיר` | Song Title | Direct text copy | Direct text copy |
| B | `שם מבצע` | Artist / Performer | Direct text copy | Direct text copy |
| C | `שם אלבום` | Album Name | Direct text copy | Direct text copy |
| D | `ורסיה` | Version | Direct text copy | Direct text copy |
| E | `אורך שיר` | Duration | Direct text copy | **6 digits without colons representing `hhmmss`** (parses `00:3:50`, `03:50`, `3:50`, Excel decimals; empty/invalid stays blank; stored as text `@` e.g. `000350`) |
| F | `בעל מאסטר` | Master Owner | Optional dropdown (empty if unmapped) | Optional dropdown (empty if unmapped) |
| G | `ISRC` | ISRC Code | Direct text copy | Direct text copy (text format `@`) |
| H | `שנת הקלטה` | Recording Year | Direct text copy | **4-digit year; exclude rows `< 1965`** (keep rows where cell is blank) |
| I | `לוגו` | Logo | Optional dropdown (empty if unmapped) | Optional dropdown (empty if unmapped) |
| J | `P` | (P) Line / Year | Direct text copy | Direct text copy |

### Additional Rules from `פעולות בהמרת קובץ.docx` (Phase 2)
1. **Ownership Percentage Filter:** If an ownership percentage column exists (e.g. `Share` in `LEVGROUP.xlsx`, `%` in `LEVGROUP2.xlsx`), **exclude recordings under 100% ownership** (rows with a blank cell are kept). Because ownership is not an output column in `RESULT.xls`, the mapper provides an optional **"אחוזי בעלות (לסינון בלבד)"** selector.
2. **Row Limit & File Splitting:** Excel 97-2003 has a hard limit of **65,536 rows per worksheet** (1 header row + 65,535 data rows). If copied data exceeds 65,535 data rows, split into multiple `.xls` files using suffix `_2`, `_3`, etc. (e.g., `output.xls`, `output_2.xls`).
3. **Summary Sheet (Sheet 2 — `סיכום`):** Each generated `.xls` file includes a second worksheet (`סיכום`) with a readable summary showing **the counts for that specific part** (original/part rows vs. copied rows in this file, plus uncopied count and reasons).
4. **Workflow Simplicity:** Files are converted **one at a time** (reusing saved mapping presets for recurring formats rather than adding batch `.zip` complexity).

---

## 4. Known Edge Cases (Observed in `mock-data/`)
1. **Duplicate Source Header Names:** `UMG2.xlsx` has `ISRC` in both Column A (`0`) and Column M (`12`). Dropdown values and exclusion filtering **must track columns by 0-based column index**, and **when a header name appears more than once**, display it with its column suffix (e.g., `ISRC - col-A` and `ISRC - col-M`). Unique headers display cleanly without a suffix.
2. **Whitespace & Newlines in Headers:** `LEVGROUP.xlsx` / `LEVGROUP2.xlsx` contain headers like `'Recording\nYear\n'` and `'Master '`. Trim/collapse whitespace for UI display while keeping the column index intact.
3. **Leading Zeros:** `hhmmss` values like `000350` must be written as Excel text cells (`t: 's'`, format `@`) so Excel does not strip leading zeros.
4. **Empty Template Files & Test Samples:** The original `.xlsx` files in `mock-data/` contain only header rows (0 data rows). Populated synthetic sample files live in `mock-data/samples/` for consistent task verification without altering the original templates.

---

## 5. Pages (SPA Views)
1. **Convert (`#/convert`) — Default:** Upload file, map source columns to target headers (filtering out already-selected source columns from other dropdowns), click Approve, show loader, download generated `.xls` file(s).
2. **Presets (`#/presets`):** Save, rename, inspect, and delete column mapping presets in `localStorage`.
3. **History (`#/history`):** View past conversion summaries (file name, date, rows read/copied/skipped).
4. **Settings (`#/settings`):** Configure target headers/defaults (e.g., min recording year `1965`, min ownership `100%`) and reset to defaults.

---

## 6. Phased Delivery Plan
- **Phase 1 (Tasks 01–07): First Draft MVP** — Working local app to upload an `.xls`/`.xlsx`, map columns with dynamic dropdown filtering, approve with loader, and download a valid `.xls`.
- **Phase 2 (Tasks 08–10): Domain Rules & Performance** — `hhmmss` duration formatting, `< 1965` & `< 100%` filtering, 65,536-row splitting, `סיכום` Sheet 2, and Web Worker processing.
- **Phase 3 (Tasks 11–14): Full 4-Page SPA & Deployment** — Presets, History, Settings, and GitHub Pages CI deployment.

## 7. Implementation Rules
- **No Automated Tests:** Do not install test frameworks or write unit/integration test files.
