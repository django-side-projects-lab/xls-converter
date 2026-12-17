import { getSettings, MAX_XLS_ROWS, resetSettings, saveSettings } from '../services/settings.js';

/**
 * Register the Alpine.js 'settingsPage' component for '#/settings'.
 * @param {import('alpinejs').Alpine} Alpine
 */
export function registerSettingsPage(Alpine) {
  Alpine.data('settingsPage', () => ({
    minRecordingYear: 1965,
    minOwnershipPercent: 100,
    maxRowsPerSheet: MAX_XLS_ROWS,
    maxXlsRows: MAX_XLS_ROWS,
    targetColumns: [],
    errorMessage: '',
    successMessage: '',
    _feedbackTimer: null,

    init() {
      this.loadFromSettings();
      window.addEventListener('settings-changed', () => {
        this.loadFromSettings();
      });
    },

    loadFromSettings() {
      const settings = getSettings();
      this.minRecordingYear = settings.minRecordingYear;
      this.minOwnershipPercent = settings.minOwnershipPercent;
      this.maxRowsPerSheet = settings.maxRowsPerSheet;
      this.targetColumns = settings.targetColumns.map((col) => ({ ...col }));
    },

    showSuccess(message) {
      this.errorMessage = '';
      this.successMessage = message;
      if (this._feedbackTimer) {
        clearTimeout(this._feedbackTimer);
      }
      this._feedbackTimer = setTimeout(() => {
        if (this.successMessage === message) {
          this.successMessage = '';
        }
      }, 3000);
    },

    save() {
      this.errorMessage = '';
      this.successMessage = '';

      try {
        const saved = saveSettings({
          minRecordingYear: Number(this.minRecordingYear),
          minOwnershipPercent: Number(this.minOwnershipPercent),
          maxRowsPerSheet: Number(this.maxRowsPerSheet),
          targetColumns: this.targetColumns.map((col) => ({
            key: col.key,
            label: String(col.label || '').trim(),
            col: col.col,
            defaultEmpty: Boolean(col.defaultEmpty),
          })),
        });
        this.minRecordingYear = saved.minRecordingYear;
        this.minOwnershipPercent = saved.minOwnershipPercent;
        this.maxRowsPerSheet = saved.maxRowsPerSheet;
        this.targetColumns = saved.targetColumns.map((col) => ({ ...col }));
        this.showSuccess('ההגדרות נשמרו בהצלחה.');
      } catch (err) {
        this.errorMessage = err?.message || 'שגיאה בשמירת ההגדרות.';
      }
    },

    resetToDefaults() {
      this.errorMessage = '';
      const defaults = resetSettings();
      this.minRecordingYear = defaults.minRecordingYear;
      this.minOwnershipPercent = defaults.minOwnershipPercent;
      this.maxRowsPerSheet = defaults.maxRowsPerSheet;
      this.targetColumns = defaults.targetColumns.map((col) => ({ ...col }));
      this.showSuccess('ההגדרות אופסו לברירת המחדל.');
    },
  }));
}
