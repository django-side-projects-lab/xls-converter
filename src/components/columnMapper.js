import { runExcelWorker } from '../services/excelWorkerClient.js';
import { addHistoryEntry } from '../services/history.js';
import { getPresets, savePreset } from '../services/presets.js';
import { getSettings } from '../services/settings.js';

/**
 * Create a fresh empty mapping object keyed by target column key.
 * Each key holds an array of selected source-column index strings (one empty, optional slot by default).
 * @param {Array<{ key: string }>} targetColumns
 * @returns {Record<string, string[]>}
 */
function createEmptyMapping(targetColumns) {
  return Object.fromEntries(targetColumns.map((col) => [col.key, ['']]));
}

/**
 * Create a fresh empty custom-text object keyed by target column key.
 * @param {Array<{ key: string }>} targetColumns
 * @returns {Record<string, string>}
 */
function createEmptyCustomText(targetColumns) {
  return Object.fromEntries(targetColumns.map((col) => [col.key, '']));
}

const CUSTOM_TEXT_SENTINEL = '__custom__';

/**
 * Convert array-of-strings UI mapping into arrays of numeric indices (or null) for excelWriter.
 * @param {Record<string, string[]>} mapping
 * @param {Array<{ key: string, defaultEmpty?: boolean }>} targetColumns
 * @returns {Record<string, number[] | null>}
 */
function toNumericMapping(mapping, targetColumns) {
  const result = {};
  for (const col of targetColumns) {
    const slots = Array.isArray(mapping[col.key]) ? mapping[col.key] : [];
    if (col.defaultEmpty || slots[0] === CUSTOM_TEXT_SENTINEL) {
      result[col.key] = null;
      continue;
    }
    const indices = slots
      .filter(
        (val) =>
          val !== '' &&
          val !== CUSTOM_TEXT_SENTINEL &&
          val !== null &&
          val !== undefined
      )
      .map(Number);
    result[col.key] = indices.length === 0 ? null : indices;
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
    customText: createEmptyCustomText(initialSettings.targetColumns),
    ownershipColIndex: '',
    minOwnershipPercent: initialSettings.minOwnershipPercent ?? 100,
    minRecordingYear: initialSettings.minRecordingYear ?? 1965,
    convertDurationTo6Digit: false,
    versionRemovePhrasesText: '',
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
          this.mapping[col.key] = [''];
        } else if (!Array.isArray(this.mapping[col.key]) || this.mapping[col.key].length === 0) {
          this.mapping[col.key] = [''];
        }
      }
      this.customText = createEmptyCustomText(this.targetColumns);
      this.minOwnershipPercent = settings.minOwnershipPercent ?? 100;
      this.minRecordingYear = settings.minRecordingYear ?? 1965;
    },

    /**
     * Append a new empty source-column slot to a target column's mapping.
     * @param {string} key
     */
    addMappingSlot(key) {
      this.mapping[key] = [...this.mapping[key], ''];
    },

    /**
     * Remove a source-column slot from a target column's mapping, keeping at least one slot.
     * @param {string} key
     * @param {number} slotIndex
     */
    removeMappingSlot(key, slotIndex) {
      if (this.mapping[key].length <= 1) return;
      this.mapping[key] = this.mapping[key].filter((_, i) => i !== slotIndex);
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
        const rawLabels = preset.mappingByHeaderName?.[col.key];
        if (!rawLabels) continue;
        const labels = Array.isArray(rawLabels) ? rawLabels : [rawLabels];

        const indices = [];
        for (const targetLabel of labels) {
          const match = headers.find(
            (h) => h.label === targetLabel && !usedIndices.has(h.index)
          );
          if (match) {
            indices.push(String(match.index));
            usedIndices.add(match.index);
          }
        }
        if (indices.length > 0) {
          nextMapping[col.key] = indices;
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
      this.customText = createEmptyCustomText(this.targetColumns);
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
        const slots = Array.isArray(this.mapping[col.key]) ? this.mapping[col.key] : [];
        const labels = slots
          .filter(
            (idx) =>
              idx !== '' &&
              idx !== CUSTOM_TEXT_SENTINEL &&
              idx !== null &&
              idx !== undefined
          )
          .map((idx) => headerByIndex.get(String(idx))?.label)
          .filter((label) => Boolean(label));
        if (labels.length > 0) {
          mappingByHeaderName[col.key] = labels;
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
     * Return source headers excluding indices already selected in other target-column slots
     * (and other slots of the same target column, so a header can't be picked twice).
     * @param {string} targetKey
     * @param {number} [slotIndex]
     * @returns {Array<{ index: number, colLetter: string, rawName: *, label: string, displayLabel: string }>}
     */
    availableHeadersFor(targetKey, slotIndex) {
      const headers = this.$store.conversion.parsedData?.headers;
      if (!Array.isArray(headers)) {
        return [];
      }

      const selectedElsewhere = new Set();
      for (const [key, slots] of Object.entries(this.mapping)) {
        if (!Array.isArray(slots)) continue;
        slots.forEach((value, i) => {
          if (value === '' || value === CUSTOM_TEXT_SENTINEL) return;
          if (key === targetKey && i === slotIndex) return;
          selectedElsewhere.add(String(value));
        });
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
      this.customText = createEmptyCustomText(this.targetColumns);
      this.ownershipColIndex = '';
      this.minOwnershipPercent = this.activeSettings.minOwnershipPercent ?? 100;
      this.minRecordingYear = this.activeSettings.minRecordingYear ?? 1965;
      this.convertDurationTo6Digit = false;
      this.versionRemovePhrasesText = '';
      this.selectedPresetId = '';
      this.presetFeedback = '';
      this.revokeDownloadUrls();
      this.convertError = null;
      this.conversionStats = null;
    },

    async toggleConvertDurationTo6Digit() {
      this.convertDurationTo6Digit = !this.convertDurationTo6Digit;
      if (this.generatedFiles.length > 0 && !this.isConverting) {
        await this.approveAndConvert();
      }
    },

    parseVersionRemovePhrases() {
      return String(this.versionRemovePhrasesText || '')
        .split(/[\n,]+/)
        .map((phrase) => phrase.trim())
        .filter((phrase) => phrase !== '');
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
        const customTexts = {};
        for (const col of settings.targetColumns) {
          const slots = this.mapping[col.key];
          if (Array.isArray(slots) && slots[0] === CUSTOM_TEXT_SENTINEL) {
            customTexts[col.key] =
              typeof this.customText[col.key] === 'string' ? this.customText[col.key] : '';
          }
        }
        const ownershipColIndex =
          this.ownershipColIndex === '' ||
          this.ownershipColIndex === null ||
          this.ownershipColIndex === undefined
            ? null
            : Number(this.ownershipColIndex);

        const parsedMinOwnership = Number(this.minOwnershipPercent);
        const minOwnership =
          this.minOwnershipPercent === '' ||
          this.minOwnershipPercent === null ||
          this.minOwnershipPercent === undefined ||
          Number.isNaN(parsedMinOwnership)
            ? 100
            : Math.min(100, Math.max(0, parsedMinOwnership));
        this.minOwnershipPercent = minOwnership;

        const parsedMinYear = Number(this.minRecordingYear);
        const minYear =
          this.minRecordingYear === '' ||
          this.minRecordingYear === null ||
          this.minRecordingYear === undefined ||
          Number.isNaN(parsedMinYear)
            ? 1965
            : Math.min(9999, Math.max(1000, Math.trunc(parsedMinYear)));
        this.minRecordingYear = minYear;

        const rawParsedData = typeof Alpine.raw === 'function' ? Alpine.raw(parsedData) : parsedData;
        const maxDataRows = Math.max(1, settings.maxRowsPerSheet - 1);

        const response = await runExcelWorker({
          type: 'convert',
          rows: rawParsedData.rows,
          rawHeaders: Array.isArray(rawParsedData.headers)
            ? rawParsedData.headers.map((h) => h.rawName)
            : [],
          cellIsTime: rawParsedData.cellIsTime ?? null,
          cellFormats: rawParsedData.cellFormats ?? null,
          targetColumns: settings.targetColumns,
          mapping: numericMapping,
          options: {
            ownershipColIndex,
            minYear,
            minOwnership,
            customTexts,
            convertDurationTo6Digit: Boolean(this.convertDurationTo6Digit),
            versionRemovePhrases: this.parseVersionRemovePhrases(),
          },
          maxDataRows,
          baseFileName: rawParsedData.fileName,
        });

        const { files, stats } = response.payload;
        this.conversionStats = stats ? { ...stats, minOwnership, minYear } : null;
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
