# Task 05: SPA Hash Router & Navbar Component

## Goal
Create the 4-page SPA skeleton (`#/convert`, `#/presets`, `#/history`, `#/settings`) with Alpine.js hash routing and a reusable navbar component.

## Files to Create
- `src/router.js`
- `src/components/navbar.js`

## Files to Edit
- `src/main.js`
- `index.html`

## Requirements
1. `src/router.js`:
   - Export `initRouter(Alpine)` which registers `Alpine.store('router', { current: 'convert', navigate(page) { ... } })`.
   - Valid pages: `['convert', 'presets', 'history', 'settings']`. Default to `'convert'` on empty or unknown hash.
   - Listen to `window.addEventListener('hashchange', ...)` and sync `Alpine.store('router').current`.
   - `navigate(page)` updates `window.location.hash = '#/' + page`.
2. `src/components/navbar.js`:
   - Register `Alpine.data('navbar', () => ({ ... }))` with page links and active-tab helper `isActive(page)`.
3. `index.html`:
   - Add `<header x-data="navbar">` with links for Convert (`המרה`), Presets (`תבניות מיפוי`), History (`היסטוריה`), and Settings (`הגדרות`).
   - Add 4 `<section x-show="$store.router.current === '...'">` containers (placeholders for `presets`, `history`, `settings` for now).
4. `src/main.js`:
   - Call `initRouter(Alpine)` and register `navbar` BEFORE `Alpine.start()`.

## Constraints
- Use hash routing (`#/page`) only — never `history.pushState` paths, which break on GitHub Pages refresh.
