# Task 11: Mapping Presets Page & Auto-Apply (`#/presets`)

## Goal
Allow users to save, apply, and delete reusable column mapping presets (e.g. `"UMG"`, `"LEVGROUP"`) in `localStorage`.

## Files to Create
- `src/services/presets.js`
- `src/components/presetsPage.js`

## Files to Edit
- `src/components/columnMapper.js`
- `src/main.js`
- `index.html`

## Requirements
1. `src/services/presets.js`:
   - Uses `storage.js` under key `'presets'`.
   - Preset shape: `{ id, name, headerSignature: string[], mappingByHeaderName: { [targetKey]: sourceHeaderLabel }, ownershipHeaderName: string | null, createdAt }`.
   - Note: Store **cleaned source header label** (not numeric index) in presets, and when applying a preset to a newly uploaded file, match by label (handling first match or exact order) — ignoring any missing columns gracefully.
   - Export `getPresets()`, `savePreset(preset)`, `deletePreset(id)`.
2. `src/components/columnMapper.js` + `index.html`:
   - Add a `"שמור כתבנית"` (Save as Preset) input + button on the Convert page.
   - Add a `"טען תבנית"` (Load Preset) `<select>` dropdown above the mapper table to apply a saved preset in 1 click.
3. `src/components/presetsPage.js` + `index.html`:
   - Render `#/presets` page listing all saved presets (name, mapped fields count, created date, Delete button).

## Constraints
- Never store raw file data in presets — only header names and target key mappings.
