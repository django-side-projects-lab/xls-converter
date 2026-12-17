# Task 14: GitHub Pages Deployment & Mock-Data Smoke Test

## Goal
Configure automated GitHub Pages deployment via GitHub Actions and verify the built bundle works identically to local dev.

## Files to Create
- `.github/workflows/deploy.yml`
- `README.md`

## Requirements
1. `.github/workflows/deploy.yml`:
   - Trigger on push to `main`.
   - Steps: `actions/checkout@v4`, `actions/setup-node@v4` (Node 20), `npm ci`, `npm run build`, `actions/upload-pages-artifact@v3` (`path: dist`), `actions/deploy-pages@v4`.
2. `README.md`:
   - Brief local setup (`npm install`, `npm run dev`, `npm run build`, `npm run preview`).
   - Note about `vite.config.js` `base: './'` for GitHub Pages.
   - Checklist for testing against `mock-data/` templates and `mock-data/samples/` populated test files (`sample-levgroup.xlsx`, `sample-umg.xlsx`, `sample-umg2-dups.xlsx`, `sample-split-10rows.xlsx`).

## Constraints
- Keep GitHub Actions permissions minimal (`pages: write`, `id-token: write`).
