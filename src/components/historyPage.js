import { clearHistory, getHistory } from '../services/history.js';

/**
 * Register the Alpine.js 'historyPage' component for '#/history'.
 * @param {import('alpinejs').Alpine} Alpine
 */
export function registerHistoryPage(Alpine) {
  Alpine.data('historyPage', () => ({
    entries: getHistory(),

    init() {
      this.refresh();

      window.addEventListener('history-changed', () => {
        this.refresh();
      });

      this.$watch('$store.router.current', (page) => {
        if (page === 'history') {
          this.refresh();
        }
      });
    },

    refresh() {
      this.entries = getHistory();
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

    clearAll() {
      clearHistory();
      this.refresh();
    },
  }));
}
