# Task 15: Merge Multiple Source Columns into One Target Column

## Goal
Let the user map more than one source column onto a single target column. When a target column has
more than one source column selected, the cell values are joined with a dash (`-`) separator in the
output. Each target column keeps at least one source-column selector (which may be left unmapped), and
the user can add more selectors or remove extra ones.

## Files to Edit
- `src/components/columnMapper.js`
- `src/services/transformers.js`
- `src/services/presets.js`
- `index.html`
- `src/styles/main.css`

## Requirements

1. `src/components/columnMapper.js`:
   - `mapping[col.key]` changes from a single string (source index or `''`) to an array of strings,
     e.g. `['3']` or `['3', '7']`. `createEmptyMapping` now initializes each key to `['']` (one empty,
     optional slot).
   - Add `addMappingSlot(key)` — appends `''` to `mapping[key]`.
   - Add `removeMappingSlot(key, slotIndex)` — removes that slot, but never drops below 1 slot.
   - `availableHeadersFor(targetKey, slotIndex)` excludes headers selected in any other target column's
     slot AND in any other slot of the same target column (so the same source column can't be picked
     twice), plus the ownership filter column.
   - `toNumericMapping` converts each key's array of string indices into an array of numbers (empty
     strings dropped); if the result is empty, the value is `null` (same external contract as before for
     unmapped columns, but now an array instead of a single number when mapped).
   - `applyPreset` / `saveAsPreset` read/write `mappingByHeaderName[col.key]` as an array of header
     labels (in slot order) instead of a single label. Old single-string presets are still read correctly
     (treated as a one-element array) for backward compatibility.

2. `src/services/transformers.js`:
   - `processSourceRow` builds each output cell from the (possibly multi-index) mapping: look up each
     mapped source index's raw value, apply existing per-column formatting (e.g. `duration`) to each
     value individually, drop empty parts, and join the remaining parts with `-`. A single mapped index
     behaves exactly as before.
   - The `recordingYear` before/after filter continues to read from the *first* mapped index when
     `recordingYear` has more than one source column mapped.

3. `index.html`:
   - In the column-mapper table, render each target column's `mapping[col.key]` array as a stack of
     `<select>`s (one per slot), each next to a "remove" button (hidden/disabled when it's the only
     slot), plus one "add source column" button per target row to push a new empty slot.

4. `src/styles/main.css`:
   - Add minimal styles for the stacked per-slot selects and the add/remove buttons so the row stays
     readable (e.g. `.mapper-slot-list`, `.mapper-slot-row`, `.mapper-slot-remove`, `.mapper-slot-add`).

## Constraints
- Don't change behavior for columns that keep a single mapped source column.
- `defaultEmpty` columns are unaffected (still forced to `['']` / `null`).
- Keep `approveAndConvert`'s worker payload shape otherwise unchanged (still `{ rows, targetColumns,
  mapping, options, maxDataRows, baseFileName }`).
