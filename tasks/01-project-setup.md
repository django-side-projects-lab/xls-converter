# Task 01: Project Setup (Vite + Alpine.js + SheetJS)

## Goal
Initialize a minimal Vite + plain JavaScript + Alpine.js project ready for local dev and GitHub Pages builds.

## Files to Create
- `package.json`
- `vite.config.js`
- `index.html`
- `src/main.js`
- `src/styles/main.css`

## Requirements
1. Install dependencies:
   - `alpinejs`
   - `xlsx` (Note: prefer SheetJS tarball `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` or `npm install xlsx`)
   - Dev dependency: `vite`
2. `package.json` scripts:
   - `"dev": "vite"`
   - `"build": "vite build"`
   - `"preview": "vite preview"`
3. `vite.config.js`:
   - Set `base: './'` so built assets work on GitHub Pages subpaths.
4. `index.html`:
   - Set `<html lang="he" dir="rtl">`.
   - Include `<div id="app" x-data>...</div>` with a simple `<h1>` title and an Alpine test binding (e.g., `x-text="'XLS Converter Ready'"`) to confirm Alpine runs.
   - Load `/src/main.js` as `type="module"`.
5. `src/main.js`:
   - Import `./styles/main.css`, import `Alpine` from `'alpinejs'`, attach `window.Alpine = Alpine`, and call `Alpine.start()`.
6. `src/styles/main.css`:
   - Basic clean CSS reset, readable system font, centered container (`max-width: 960px`), button and spinner styles.

## Constraints
- Use plain JavaScript (no TypeScript).
- Do not add extra frameworks or UI libraries.
