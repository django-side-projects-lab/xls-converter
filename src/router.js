const VALID_PAGES = ['convert', 'presets', 'history', 'settings'];
const DEFAULT_PAGE = 'convert';

/**
 * Parse a location hash (e.g. '#/presets') into a valid page name.
 * Defaults to 'convert' when the hash is empty or unrecognized.
 * @param {string} hash
 * @returns {string}
 */
export function parseHash(hash) {
  const cleaned = (hash || '').replace(/^#\/?/, '').split('?')[0].trim();
  return VALID_PAGES.includes(cleaned) ? cleaned : DEFAULT_PAGE;
}

/**
 * Initialize the Alpine.js hash router store and window hashchange listener.
 * @param {import('alpinejs').Alpine} Alpine
 */
export function initRouter(Alpine) {
  const initialPage = parseHash(window.location.hash);

  Alpine.store('router', {
    current: initialPage,
    validPages: VALID_PAGES,
    navigate(page) {
      const target = VALID_PAGES.includes(page) ? page : DEFAULT_PAGE;
      const targetHash = `#/${target}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      } else {
        this.current = target;
      }
    },
  });

  if (!window.location.hash) {
    window.location.hash = `#/${initialPage}`;
  }

  window.addEventListener('hashchange', () => {
    Alpine.store('router').current = parseHash(window.location.hash);
  });
}
