import { deletePreset, getPresets } from '../services/presets.js';

/**
 * Register the Alpine.js 'presetsPage' component for '#/presets'.
 * @param {import('alpinejs').Alpine} Alpine
 */
export function registerPresetsPage(Alpine) {
  Alpine.data('presetsPage', () => ({
    presets: getPresets(),

    init() {
      this.refresh();
      window.addEventListener('presets-changed', () => {
        this.refresh();
      });
    },

    refresh() {
      this.presets = getPresets();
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
