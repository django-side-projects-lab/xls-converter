import { deletePreset, getPresets } from '../services/presets.js';
import { getSettings } from '../services/settings.js';

/**
 * Register the Alpine.js 'presetsPage' component for '#/presets'.
 * @param {import('alpinejs').Alpine} Alpine
 */
export function registerPresetsPage(Alpine) {
  Alpine.data('presetsPage', () => ({
    presets: getPresets(),
    selectedPreset: null,

    init() {
      this.refresh();
      window.addEventListener('presets-changed', () => {
        this.refresh();
      });
    },

    refresh() {
      this.presets = getPresets();
      if (this.selectedPreset) {
        const updated = this.presets.find((p) => p.id === this.selectedPreset.id);
        this.selectedPreset = updated || null;
      }
    },

    openPresetDetails(preset) {
      this.selectedPreset = preset || null;
    },

    closePresetDetails() {
      this.selectedPreset = null;
    },

    /**
     * Build a read-only list of { sourceColumn, targetColumn, isMapped } rows
     * for every target column and the optional ownership filter in a preset.
     * @param {{ mappingByHeaderName?: Record<string, string | string[]>, ownershipHeaderName?: string | null } | null} preset
     * @returns {Array<{ sourceColumn: string, targetColumn: string, isMapped: boolean }>}
     */
    getPresetMappingRows(preset) {
      if (!preset) return [];

      const targetColumns = getSettings().targetColumns;
      const mapping = preset.mappingByHeaderName || {};

      const rows = targetColumns.map((col) => {
        const raw = mapping[col.key];
        const labels = (Array.isArray(raw) ? raw : [raw]).filter(
          (label) => typeof label === 'string' && label.trim() !== ''
        );
        const isMapped = labels.length > 0;
        return {
          sourceColumn: isMapped ? labels.join(' - ') : 'לא ממופה',
          targetColumn: `${col.col} – ${col.label}`,
          isMapped,
        };
      });

      const ownershipHeader =
        typeof preset.ownershipHeaderName === 'string' && preset.ownershipHeaderName.trim() !== ''
          ? preset.ownershipHeaderName.trim()
          : null;

      rows.push({
        sourceColumn: ownershipHeader || 'לא ממופה',
        targetColumn: 'אחוזי בעלות (לסינון)',
        isMapped: Boolean(ownershipHeader),
      });

      return rows;
    },

    /**
     * Count how many target fields (plus optional ownership filter) are mapped in a preset.
     * @param {{ mappingByHeaderName?: Record<string, string>, ownershipHeaderName?: string | null }} preset
     * @returns {number}
     */
    mappedCount(preset) {
      const targetCount = Object.values(preset?.mappingByHeaderName || {}).filter(Boolean).length;
      return targetCount + (preset?.ownershipHeaderName ? 1 : 0);
    },

    /**
     * Format an ISO timestamp into a readable Hebrew locale date/time string.
     * @param {string} isoString
     * @returns {string}
     */
    formatDate(isoString) {
      if (!isoString) return '—';
      try {
        const date = new Date(isoString);
        if (Number.isNaN(date.getTime())) return '—';
        return date.toLocaleDateString('he-IL', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        });
      } catch {
        return '—';
      }
    },

    removePreset(id) {
      deletePreset(id);
      this.refresh();
    },
  }));
}
