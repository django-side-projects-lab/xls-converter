import { runExcelWorker } from '../services/excelWorkerClient.js';
import { addHistoryEntry } from '../services/history.js';
import { getPresets, savePreset } from '../services/presets.js';
import { getSettings } from '../services/settings.js';

/**
 * Create a fresh empty mapping object keyed by target column key.
 * @param {Array<{ key: string }>} targetColumns
 * @returns {Record<string, string>}
 */
function createEmptyMapping(targetColumns) {
  return Object.fromEntries(targetColumns.map((col) => [col.key, '']));
}

/**
 * Convert string-indexed UI mapping into numeric indices (or null) for excelWriter.
 * @param {Record<string, string>} mapping
 * @param {Array<{ key: string, defaultEmpty?: boolean }>} targetColumns
 * @returns {Record<string, number | null>}
 */
function toNumericMapping(mapping, targetColumns) {
  const result = {};
  for (const col of targetColumns) {
    if (col.defaultEmpty) {
      result[col.key] = null;
      continue;
    }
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
  const initialSettings = getSettings();
  Alpine.data('columnMapper', () => ({
    activeSettings: initialSettings,
    targetColumns: initialSettings.targetColumns,
    mapping: createEmptyMapping(initialSettings.targetColumns),
    ownershipColIndex: '',
    isConverting: false,
    generatedFiles: [],
    convertError: null,
    conversionStats: null,
    presets: getPresets(),
    selectedPresetId: '',
    presetName: '',
    presetFeedback: '',

    init() {
      this.$watch('$store.conversion.parsedData', () => {
        this.resetMapping();
      });

      window.addEventListener('presets-changed', () => {
        this.refreshPresets();
      });

      window.addEventListener('settings-changed', () => {
        this.refreshSettings();
      });
    },

    refreshSettings() {
      const settings = getSettings();
      this.activeSettings = settings;
      this.targetColumns = settings.targetColumns;
      for (const col of this.targetColumns) {
        if (col.defaultEmpty) {
          this.mapping[col.key] = '';
        }
      }
    },

    refreshPresets() {
      this.presets = getPresets();
      if (this.selectedPresetId && !this.presets.some((p) => p.id === this.selectedPresetId)) {
        this.selectedPresetId = '';
      }
    },

    /**
     * Apply a saved preset to the currently loaded file headers by cleaned header label.
     * Matches first unused header with the same label in exact column order, ignoring missing columns.
     * @param {string} presetId
     */
    applyPreset(presetId) {
      if (!presetId) return;
      const preset = this.presets.find((p) => p.id === presetId);
      const headers = this.$store.conversion.parsedData?.headers;
      if (!preset || !Array.isArray(headers)) return;

      const usedIndices = new Set();
      const nextMapping = createEmptyMapping(this.targetColumns);

      for (const col of this.targetColumns) {
        if (col.defaultEmpty) continue;
        const targetLabel = preset.mappingByHeaderName?.[col.key];
        if (!targetLabel) continue;

        const match = headers.find(
          (h) => h.label === targetLabel && !usedIndices.has(h.index)
        );
        if (match) {
          nextMapping[col.key] = String(match.index);
          usedIndices.add(match.index);
        }
      }

      let nextOwnership = '';
      if (preset.ownershipHeaderName) {
        const match = headers.find(
          (h) => h.label === preset.ownershipHeaderName && !usedIndices.has(h.index)
        );
        if (match) {
          nextOwnership = String(match.index);
          usedIndices.add(match.index);
        }
      }

      this.mapping = nextMapping;
      this.ownershipColIndex = nextOwnership;
      this.revokeDownloadUrls();
      this.convertError = null;
      this.conversionStats = null;
    },

    applySelectedPreset() {
      if (!this.selectedPresetId) return;
      this.applyPreset(this.selectedPresetId);
    },

    saveAsPreset() {
      const trimmedName = this.presetName.trim();
      const headers = this.$store.conversion.parsedData?.headers;
      if (!trimmedName || !Array.isArray(headers)) return;

      const headerByIndex = new Map(headers.map((h) => [String(h.index), h]));
      const mappingByHeaderName = {};

      for (const col of this.targetColumns) {
        if (col.defaultEmpty) continue;
        const idx = this.mapping[col.key];
        if (idx !== '' && idx !== null && idx !== undefined) {
          const header = headerByIndex.get(String(idx));
          if (header) {
            mappingByHeaderName[col.key] = header.label;
          }
        }
      }

      const ownershipHeader =
        this.ownershipColIndex !== '' &&
        this.ownershipColIndex !== null &&
        this.ownershipColIndex !== undefined
          ? headerByIndex.get(String(this.ownershipColIndex))
          : null;

      const saved = savePreset({
        name: trimmedName,
        headerSignature: headers.map((h) => h.label),
        mappingByHeaderName,
        ownershipHeaderName: ownershipHeader ? ownershipHeader.label : null,
      });

      this.presetName = '';
      this.selectedPresetId = saved.id;
      this.presetFeedback = `התבנית "${saved.name}" נשמרה`;
      setTimeout(() => {
        if (this.presetFeedback === `התבנית "${saved.name}" נשמרה`) {
          this.presetFeedback = '';
        }
      }, 3000);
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
      this.mapping = createEmptyMapping(this.targetColumns);
      this.ownershipColIndex = '';
      this.selectedPresetId = '';
      this.presetFeedback = '';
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
        const settings = getSettings();
        this.activeSettings = settings;
        this.targetColumns = settings.targetColumns;

        const numericMapping = toNumericMapping(this.mapping, settings.targetColumns);
        const ownershipColIndex =
          this.ownershipColIndex === '' ||
          this.ownershipColIndex === null ||
          this.ownershipColIndex === undefined
            ? null
            : Number(this.ownershipColIndex);

        const rawParsedData = typeof Alpine.raw === 'function' ? Alpine.raw(parsedData) : parsedData;
        const maxDataRows = Math.max(1, settings.maxRowsPerSheet - 1);

        const response = await runExcelWorker({
          type: 'convert',
          rows: rawParsedData.rows,
          targetColumns: settings.targetColumns,
          mapping: numericMapping,
          options: {
            ownershipColIndex,
            minYear: settings.minRecordingYear,
            minOwnership: settings.minOwnershipPercent,
          },
          maxDataRows,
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

        addHistoryEntry({
          sourceFileName: rawParsedData.fileName,
          outputFilesCount: files.length,
          originalCount: stats?.originalCount ?? 0,
          copiedCount: stats?.copiedCount ?? 0,
          skippedCount: stats?.skippedCount ?? 0,
          skipReasons: stats?.skipReasons,
        });
      } catch (err) {
        this.convertError = err?.message || 'אירעה שגיאה בעת המרת הקובץ.';
      } finally {
        this.isConverting = false;
      }
    },
  }));
}
