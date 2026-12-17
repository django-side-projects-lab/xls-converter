import { getItem, removeItem, setItem } from './storage.js';

const HISTORY_KEY = 'history';
const MAX_HISTORY_ENTRIES = 50;

function notifyHistoryChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('history-changed'));
  }
}

/**
 * Retrieve conversion history summaries from localStorage.
 * @returns {Array<{
 *   id: string,
 *   timestamp: string,
 *   sourceFileName: string,
 *   outputFilesCount: number,
 *   originalCount: number,
 *   copiedCount: number,
 *   skippedCount: number,
 *   skipReasons: { before1965: number, lowOwnership: number }
 * }>}
 */
export function getHistory() {
  const stored = getItem(HISTORY_KEY, []);
  return Array.isArray(stored) ? stored : [];
}

/**
 * Add a lightweight conversion summary entry to localStorage (capped at 50 entries).
 * Never persists binary blobs or row arrays.
 * @param {{
 *   id?: string,
 *   timestamp?: string,
 *   sourceFileName: string,
 *   outputFilesCount: number,
 *   originalCount: number,
 *   copiedCount: number,
 *   skippedCount: number,
 *   skipReasons?: { before1965?: number, lowOwnership?: number }
 * }} entry
 */
export function addHistoryEntry(entry) {
  const id =
    entry?.id ||
    (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  const normalized = {
    id,
    timestamp: entry?.timestamp || new Date().toISOString(),
    sourceFileName: String(entry?.sourceFileName || ''),
    outputFilesCount: Number(entry?.outputFilesCount) || 0,
    originalCount: Number(entry?.originalCount) || 0,
    copiedCount: Number(entry?.copiedCount) || 0,
    skippedCount: Number(entry?.skippedCount) || 0,
    skipReasons: {
      before1965: Number(entry?.skipReasons?.before1965) || 0,
      lowOwnership: Number(entry?.skipReasons?.lowOwnership) || 0,
    },
  };

  const updated = [normalized, ...getHistory()].slice(0, MAX_HISTORY_ENTRIES);
  setItem(HISTORY_KEY, updated);
  notifyHistoryChanged();
  return normalized;
}

/**
 * Clear all conversion history entries from localStorage.
 */
export function clearHistory() {
  removeItem(HISTORY_KEY);
  notifyHistoryChanged();
}
