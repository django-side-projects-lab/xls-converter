import { DEFAULT_SETTINGS, TARGET_COLUMNS } from '../config/schema.js';
import { runExcelWorker } from '../services/excelWorkerClient.js';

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
    ownershipColIndex: '',
    isConverting: false,
    generatedFiles: [],
    convertError: null,
    conversionStats: null,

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
      if (targetKey !== 'ownershipFilter' && this.ownershipColIndex !== '') {
        selectedElsewhere.add(String(this.ownershipColIndex));
      }

      return headers.filter((header) => !selectedElsewhere.has(String(header.index)));
    },

    revokeDownloadUrls() {
      for (const file of this.generatedFiles) {
        if (file.url) {
          URL.revokeObjectURL(file.url);
        }
      }
      this.generatedFiles = [];
    },

    resetMapping() {
      this.mapping = createEmptyMapping();
      this.ownershipColIndex = '';
      this.revokeDownloadUrls();
      this.convertError = null;
      this.conversionStats = null;
    },

    async approveAndConvert() {
      const parsedData = this.$store.conversion.parsedData;
      if (!parsedData) {
        return;
      }

      this.isConverting = true;
      this.revokeDownloadUrls();
      this.convertError = null;
      this.conversionStats = null;

      try {
        const numericMapping = toNumericMapping(this.mapping);
        const ownershipColIndex =
          this.ownershipColIndex === '' ||
          this.ownershipColIndex === null ||
          this.ownershipColIndex === undefined
            ? null
            : Number(this.ownershipColIndex);

        const rawParsedData = typeof Alpine.raw === 'function' ? Alpine.raw(parsedData) : parsedData;

        const response = await runExcelWorker({
          type: 'convert',
          rows: rawParsedData.rows,
          targetColumns: TARGET_COLUMNS,
          mapping: numericMapping,
          options: {
            ownershipColIndex,
            minYear: DEFAULT_SETTINGS.minRecordingYear,
            minOwnership: DEFAULT_SETTINGS.minOwnershipPercent,
          },
          baseFileName: rawParsedData.fileName,
        });

        const { files, stats } = response.payload;
        this.conversionStats = stats;
        this.generatedFiles = files.map((file) => ({
          fileName: file.fileName,
          url: URL.createObjectURL(
            new Blob([file.buffer], { type: 'application/vnd.ms-excel' })
          ),
          rowCount: file.rowCount,
        }));
      } catch (err) {
        this.convertError = err?.message || 'אירעה שגיאה בעת המרת הקובץ.';
      } finally {
        this.isConverting = false;
      }
    },
  }));
}
