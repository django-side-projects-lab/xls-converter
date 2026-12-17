import { TARGET_COLUMNS } from '../config/schema.js';
import {
  buildMappedRows,
  generateXlsBlob,
  getOutputFileName,
} from '../services/excelWriter.js';

/**
 * Create a fresh empty mapping object keyed by target column key.
 * @returns {Record<string, string>}
 */
function createEmptyMapping() {
  return Object.fromEntries(TARGET_COLUMNS.map((col) => [col.key, '']));
}

/**
 * Convert string-indexed UI mapping into numeric indices (or null) for excelWriter.
 * @param {Record<string, string>} mapping
 * @returns {Record<string, number | null>}
 */
function toNumericMapping(mapping) {
  const result = {};
  for (const col of TARGET_COLUMNS) {
    const val = mapping[col.key];
    result[col.key] = val === '' || val === null || val === undefined ? null : Number(val);
  }
  return result;
}

/**
 * Register the Alpine.js 'columnMapper' component.
 * @param {import('alpinejs').Alpine} Alpine
 */
export function registerColumnMapper(Alpine) {
  Alpine.data('columnMapper', () => ({
    targetColumns: TARGET_COLUMNS,
    mapping: createEmptyMapping(),
    isConverting: false,
    downloadUrl: null,
    outputFileName: '',
    convertError: null,

    init() {
      this.$watch('$store.conversion.parsedData', () => {
        this.resetMapping();
      });
    },

    /**
     * Return source headers excluding indices already selected in other target columns.
     * @param {string} targetKey
     * @returns {Array<{ index: number, colLetter: string, rawName: *, label: string, displayLabel: string }>}
     */
    availableHeadersFor(targetKey) {
      const headers = this.$store.conversion.parsedData?.headers;
      if (!Array.isArray(headers)) {
        return [];
      }

      const selectedElsewhere = new Set();
      for (const [key, value] of Object.entries(this.mapping)) {
        if (key !== targetKey && value !== '') {
          selectedElsewhere.add(String(value));
        }
      }

      return headers.filter((header) => !selectedElsewhere.has(String(header.index)));
    },

    revokeDownloadUrl() {
      if (this.downloadUrl) {
        URL.revokeObjectURL(this.downloadUrl);
        this.downloadUrl = null;
      }
    },

    resetMapping() {
      this.mapping = createEmptyMapping();
      this.revokeDownloadUrl();
      this.outputFileName = '';
      this.convertError = null;
    },

    async approveAndConvert() {
      const parsedData = this.$store.conversion.parsedData;
      if (!parsedData) {
        return;
      }

      this.isConverting = true;
      this.revokeDownloadUrl();
      this.outputFileName = '';
      this.convertError = null;

      try {
        // Yield to let the browser paint the loading state before synchronous SheetJS work.
        await new Promise((resolve) => setTimeout(resolve, 50));

        const numericMapping = toNumericMapping(this.mapping);
        const mappedRows = buildMappedRows(parsedData.rows, this.targetColumns, numericMapping);
        const blob = generateXlsBlob(this.targetColumns, mappedRows);

        this.downloadUrl = URL.createObjectURL(blob);
        this.outputFileName = getOutputFileName(parsedData.fileName);
      } catch (err) {
        this.convertError = err?.message || 'אירעה שגיאה בעת המרת הקובץ.';
      } finally {
        this.isConverting = false;
      }
    },
  }));
}
