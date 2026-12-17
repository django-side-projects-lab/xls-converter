/**
 * Initialize the shared Alpine.js 'conversion' store for file upload and parsing state.
 * @param {import('alpinejs').Alpine} Alpine
 */
export function initConversionStore(Alpine) {
  Alpine.store('conversion', {
    file: null,
    parsedData: null,
    isParsing: false,
    error: null,
    reset() {
      this.file = null;
      this.parsedData = null;
      this.isParsing = false;
      this.error = null;
    },
  });
}
