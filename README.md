# xls-convert

Client-side Excel (`.xls` / `.xlsx`) column mapping and conversion app built with Vite, Alpine.js, and SheetJS.

## Local Setup

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Build production bundle into dist/
npm run preview  # Preview the production dist/ bundle locally
```

## GitHub Pages Deployment

The workflow in `.github/workflows/deploy.yml` builds and deploys `dist/` to GitHub Pages on every push to `main` or `master`.

- `vite.config.js` sets `base: './'` so asset and worker paths resolve properly under GitHub Pages repository subpaths (e.g. `https://<user>.github.io/<repo>/`).
- Each GitHub Actions deployment passes `VITE_APP_VERSION=v${{ github.run_number }}` to the build, displaying an incrementing version counter (`v1`, `v2`, `v3`, ...) in the app footer (defaults to `dev` in local builds).

## Mock-Data Smoke Test Checklist

After running `npm run build` and `npm run preview` (or on the deployed GitHub Pages site), verify the bundle against `mock-data/` and `mock-data/samples/`:

- [ ] **Template headers (`mock-data/`)**:
  - [ ] `mock-data/LEVGROUP.xlsx` — loads headers without error
  - [ ] `mock-data/LEVGROUP2.xlsx` — loads headers without error
  - [ ] `mock-data/UMG.xlsx` — loads headers without error
  - [ ] `mock-data/UMG2.xlsx` — loads headers without error
  - [ ] `mock-data/RESULT.xls` — verify output format matches expected target structure
- [ ] **Populated sample files (`mock-data/samples/`)**:
  - [ ] `mock-data/samples/sample-levgroup.xlsx` — maps columns and converts cleanly
  - [ ] `mock-data/samples/sample-umg.xlsx` — maps columns and converts cleanly
  - [ ] `mock-data/samples/sample-umg2-dups.xlsx` — handles duplicate values/rows as expected
  - [ ] `mock-data/samples/sample-split-10rows.xlsx` — splits/batches 10 rows and downloads `.xls` output(s)
- [ ] **App UI & persistence**:
  - [ ] Presets save/load, conversion history, and settings persist in `localStorage`
  - [ ] Version label is visible in the app footer (`dev` locally, `v<N>` on GitHub Pages)
