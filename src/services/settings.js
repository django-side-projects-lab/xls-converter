import { DEFAULT_SETTINGS, TARGET_COLUMNS } from '../config/schema.js';
import { getItem, removeItem, setItem } from './storage.js';

const SETTINGS_KEY = 'settings';
export const MAX_XLS_ROWS = 65536;

function notifySettingsChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('settings-changed'));
  }
}

/**
 * Return a fresh copy of the default target column definitions.
 * @returns {Array<{ key: string, label: string, col: string, defaultEmpty: boolean }>}
 */
function getDefaultTargetColumns() {
  return TARGET_COLUMNS.map((col) => ({ ...col }));
}

/**
 * Normalize a targetColumns array against the canonical TARGET_COLUMNS schema.
 * @param {unknown} cols
 * @returns {Array<{ key: string, label: string, col: string, defaultEmpty: boolean }>}
 */
function normalizeTargetColumns(cols) {
  if (!Array.isArray(cols)) {
    return getDefaultTargetColumns();
  }

  const byKey = new Map(
    cols
      .filter((item) => item && typeof item === 'object' && typeof item.key === 'string')
      .map((item) => [item.key, item])
  );

  return TARGET_COLUMNS.map((def) => {
    const custom = byKey.get(def.key);
    if (!custom) {
      return { ...def };
    }
    const label = typeof custom.label === 'string' && custom.label.trim() !== ''
      ? custom.label.trim()
      : def.label;
    return {
      key: def.key,
      label,
      col: def.col,
      defaultEmpty: Boolean(custom.defaultEmpty),
    };
  });
}

/**
 * Validate settings values and return an error message string if invalid, or null if valid.
 * @param {{
 *   minRecordingYear?: unknown,
 *   minOwnershipPercent?: unknown,
 *   maxRowsPerSheet?: unknown,
 *   targetColumns?: unknown
 * }} settings
 * @returns {string | null}
 */
export function validateSettings(settings) {
  const year = Number(settings?.minRecordingYear);
  if (!Number.isInteger(year) || year < 1000 || year > 9999) {
    return 'שנת הקלטה מינימלית חייבת להיות מספר שלם בן 4 ספרות (1000–9999).';
  }

  const ownership = Number(settings?.minOwnershipPercent);
  if (!Number.isFinite(ownership) || ownership < 0 || ownership > 100) {
    return 'אחוז בעלות מינימלי חייב להיות מספר בין 0 ל-100.';
  }

  const maxRows = Number(settings?.maxRowsPerSheet);
  if (!Number.isInteger(maxRows) || maxRows < 2 || maxRows > MAX_XLS_ROWS) {
    return `מקסימום שורות לגיליון חייב להיות מספר שלם בין 2 ל-${MAX_XLS_ROWS}.`;
  }

  if (Array.isArray(settings?.targetColumns)) {
    const hasEmptyLabel = settings.targetColumns.some(
      (col) => !col || typeof col.label !== 'string' || col.label.trim() === ''
    );
    if (hasEmptyLabel) {
      return 'שם שדה היעד אינו יכול להיות ריק.';
    }
  }

  return null;
}

/**
 * Return the default settings object including cloned targetColumns.
 * @returns {{
 *   minRecordingYear: number,
 *   minOwnershipPercent: number,
 *   maxRowsPerSheet: number,
 *   targetColumns: Array<{ key: string, label: string, col: string, defaultEmpty: boolean }>
 * }}
 */
export function getDefaultSettings() {
  return {
    ...DEFAULT_SETTINGS,
    targetColumns: getDefaultTargetColumns(),
  };
}

/**
 * Load active settings from localStorage, falling back to DEFAULT_SETTINGS and TARGET_COLUMNS.
 * @returns {{
 *   minRecordingYear: number,
 *   minOwnershipPercent: number,
 *   maxRowsPerSheet: number,
 *   targetColumns: Array<{ key: string, label: string, col: string, defaultEmpty: boolean }>
 * }}
 */
export function getSettings() {
  const stored = getItem(SETTINGS_KEY, null);
  const defaults = getDefaultSettings();

  if (!stored || typeof stored !== 'object') {
    return defaults;
  }

  const year = Number(stored.minRecordingYear);
  const ownership = Number(stored.minOwnershipPercent);
  const maxRows = Number(stored.maxRowsPerSheet);

  return {
    minRecordingYear:
      Number.isInteger(year) && year >= 1000 && year <= 9999
        ? year
        : defaults.minRecordingYear,
    minOwnershipPercent:
      Number.isFinite(ownership) && ownership >= 0 && ownership <= 100
        ? ownership
        : defaults.minOwnershipPercent,
    maxRowsPerSheet:
      Number.isInteger(maxRows) && maxRows >= 2 && maxRows <= MAX_XLS_ROWS
        ? maxRows
        : defaults.maxRowsPerSheet,
    targetColumns: normalizeTargetColumns(stored.targetColumns),
  };
}

/**
 * Validate and persist settings to localStorage.
 * Throws an Error if validation fails.
 * @param {{
 *   minRecordingYear: number,
 *   minOwnershipPercent: number,
 *   maxRowsPerSheet: number,
 *   targetColumns: Array<{ key: string, label: string, col: string, defaultEmpty: boolean }>
 * }} settings
 */
export function saveSettings(settings) {
  const error = validateSettings(settings);
  if (error) {
    throw new Error(error);
  }

  const normalized = {
    minRecordingYear: Number(settings.minRecordingYear),
    minOwnershipPercent: Number(settings.minOwnershipPercent),
    maxRowsPerSheet: Number(settings.maxRowsPerSheet),
    targetColumns: normalizeTargetColumns(settings.targetColumns),
  };

  setItem(SETTINGS_KEY, normalized);
  notifySettingsChanged();
  return normalized;
}

/**
 * Reset settings in localStorage back to defaults.
 */
export function resetSettings() {
  removeItem(SETTINGS_KEY);
  notifySettingsChanged();
  return getDefaultSettings();
}
