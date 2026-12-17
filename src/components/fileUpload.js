import { runExcelWorker } from '../services/excelWorkerClient.js';

const ALLOWED_EXTENSION_RE = /\.(xls|xlsx)$/i;

/**
 * Validate whether a file has a supported Excel extension (.xls or .xlsx).
 * @param {File | null | undefined} file
 * @returns {boolean}
 */
export function isValidExcelFile(file) {
  return Boolean(file && typeof file.name === 'string' && ALLOWED_EXTENSION_RE.test(file.name));
}

/**
 * Register the Alpine.js 'fileUpload' component.
 * @param {import('alpinejs').Alpine} Alpine
 */
export function registerFileUpload(Alpine) {
  Alpine.data('fileUpload', () => ({
    isDragging: false,

    async processFile(file) {
      if (!file) {
        return;
      }

      const store = this.$store.conversion;

      if (!isValidExcelFile(file)) {
        store.reset();
        store.error = 'סוג קובץ לא נתמך. יש לבחור קובץ ‎.xls או ‎.xlsx בלבד.';
        return;
      }

      store.file = file;
      store.parsedData = null;
      store.error = null;
      store.isParsing = true;

      try {
        const response = await runExcelWorker({ type: 'parse', file });
        store.parsedData = response.payload;
      } catch (err) {
        store.parsedData = null;
        store.error = err?.message || 'אירעה שגיאה בעת קריאת הקובץ.';
      } finally {
        store.isParsing = false;
      }
    },

    handleFileChange(event) {
      const file = event.target?.files?.[0] || null;
      return this.processFile(file);
    },

    handleDrop(event) {
      this.isDragging = false;
      const file = event.dataTransfer?.files?.[0] || null;
      return this.processFile(file);
    },

    clearFile() {
      this.$store.conversion.reset();
      if (this.$refs.fileInput) {
        this.$refs.fileInput.value = '';
      }
    },
  }));
}
