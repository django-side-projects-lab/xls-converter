import { getItem, setItem } from './storage.js';

const PRESETS_KEY = 'presets';

function notifyPresetsChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('presets-changed'));
  }
}

/**
 * Retrieve all saved column mapping presets from localStorage.
 * @returns {Array<{
 *   id: string,
 *   name: string,
 *   headerSignature: string[],
 *   mappingByHeaderName: Record<string, string[]>,
 *   ownershipHeaderName: string | null,
 *   createdAt: string
 * }>}
 */
export function getPresets() {
  const stored = getItem(PRESETS_KEY, []);
  return Array.isArray(stored) ? stored : [];
}

/**
 * Save a new preset (or update an existing one by id) in localStorage.
 * Only header names and target key mappings are persisted — never raw file data.
 * @param {{
 *   id?: string,
 *   name: string,
 *   headerSignature?: string[],
 *   mappingByHeaderName?: Record<string, string | string[]>,
 *   ownershipHeaderName?: string | null,
 *   createdAt?: string
 * }} preset
 */
export function savePreset(preset) {
  const id =
    preset.id ||
    (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  const cleanMapping = {};
  if (preset.mappingByHeaderName && typeof preset.mappingByHeaderName === 'object') {
    for (const [key, value] of Object.entries(preset.mappingByHeaderName)) {
      const labels = (Array.isArray(value) ? value : [value]).filter(
        (label) => typeof label === 'string' && label.trim() !== ''
      );
      if (labels.length > 0) {
        cleanMapping[key] = labels;
      }
    }
  }

  const normalized = {
    id,
    name: String(preset.name || '').trim(),
    headerSignature: Array.isArray(preset.headerSignature)
      ? preset.headerSignature.map((h) => String(h))
      : [],
    mappingByHeaderName: cleanMapping,
    ownershipHeaderName: preset.ownershipHeaderName ? String(preset.ownershipHeaderName) : null,
    createdAt: preset.createdAt || new Date().toISOString(),
  };

  const existing = getPresets();
  const idx = existing.findIndex((p) => p.id === id);
  const updated =
    idx >= 0
      ? existing.map((p, i) => (i === idx ? normalized : p))
      : [normalized, ...existing];

  setItem(PRESETS_KEY, updated);
  notifyPresetsChanged();
  return normalized;
}

/**
 * Delete a preset by id from localStorage.
 * @param {string} id
 */
export function deletePreset(id) {
  const updated = getPresets().filter((p) => p.id !== id);
  setItem(PRESETS_KEY, updated);
  notifyPresetsChanged();
  return updated;
}

function generatePresetId() {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizePreset(preset, forceNewId = false) {
  const cleanMapping = {};
  if (preset.mappingByHeaderName && typeof preset.mappingByHeaderName === 'object') {
    for (const [key, value] of Object.entries(preset.mappingByHeaderName)) {
      const labels = (Array.isArray(value) ? value : [value]).filter(
        (label) => typeof label === 'string' && label.trim() !== ''
      );
      if (labels.length > 0) {
        cleanMapping[key] = labels;
      }
    }
  }

  return {
    id: forceNewId || !preset.id ? generatePresetId() : String(preset.id),
    name: String(preset.name || '').trim(),
    headerSignature: Array.isArray(preset.headerSignature)
      ? preset.headerSignature.map((h) => String(h))
      : [],
    mappingByHeaderName: cleanMapping,
    ownershipHeaderName: preset.ownershipHeaderName ? String(preset.ownershipHeaderName) : null,
    createdAt: preset.createdAt || new Date().toISOString(),
  };
}

/**
 * Build a serializable export payload for all saved mapping templates.
 * @returns {{ version: number, exportedAt: string, presets: Array }}
 */
export function buildPresetsExportPayload() {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    presets: getPresets(),
  };
}

/**
 * Parse and validate an exported templates JSON string.
 * Throws a descriptive Error if the file is invalid, leaving existing templates untouched.
 * @param {string} jsonText
 * @returns {Array}
 */
export function parseAndValidatePresetsFile(jsonText) {
  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('הקובץ אינו קובץ JSON תקין.');
  }

  const rawList = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray(parsed.presets)
      ? parsed.presets
      : null;

  if (!rawList || rawList.length === 0) {
    throw new Error('הקובץ אינו מכיל תבניות מיפוי תקינות.');
  }

  const validated = [];
  for (const item of rawList) {
    if (
      !item ||
      typeof item !== 'object' ||
      typeof item.name !== 'string' ||
      item.name.trim() === '' ||
      !item.mappingByHeaderName ||
      typeof item.mappingByHeaderName !== 'object' ||
      Array.isArray(item.mappingByHeaderName)
    ) {
      throw new Error('מבנה התבניות בקובץ אינו תקין.');
    }
    validated.push(normalizePreset(item, true));
  }

  return validated;
}

/**
 * Find imported presets whose names conflict with existing presets.
 * @param {Array} importedPresets
 * @param {Array} [existingPresets]
 * @returns {Array<string>}
 */
export function findPresetNameConflicts(importedPresets, existingPresets = getPresets()) {
  const existingNames = new Set(existingPresets.map((p) => p.name.trim().toLowerCase()));
  return importedPresets
    .filter((p) => existingNames.has(p.name.trim().toLowerCase()))
    .map((p) => p.name);
}

/**
 * Import validated presets into localStorage with a conflict resolution strategy.
 * @param {Array} importedPresets
 * @param {'replace' | 'rename' | 'skip'} [conflictResolution='skip']
 * @returns {{ importedCount: number, replacedCount: number, skippedCount: number }}
 */
export function importPresets(importedPresets, conflictResolution = 'skip') {
  const existing = getPresets();
  const nextList = [...existing];
  let importedCount = 0;
  let replacedCount = 0;
  let skippedCount = 0;

  const makeUniqueName = (baseName) => {
    const used = new Set(nextList.map((p) => p.name.trim().toLowerCase()));
    let counter = 2;
    let candidate = `${baseName} (${counter})`;
    while (used.has(candidate.trim().toLowerCase())) {
      counter += 1;
      candidate = `${baseName} (${counter})`;
    }
    return candidate;
  };

  for (const rawPreset of importedPresets) {
    const preset = normalizePreset(rawPreset, true);
    const conflictIdx = nextList.findIndex(
      (p) => p.name.trim().toLowerCase() === preset.name.trim().toLowerCase()
    );

    if (conflictIdx >= 0) {
      if (conflictResolution === 'replace') {
        nextList[conflictIdx] = {
          ...preset,
          id: nextList[conflictIdx].id,
        };
        replacedCount += 1;
      } else if (conflictResolution === 'rename') {
        nextList.unshift({
          ...preset,
          name: makeUniqueName(preset.name),
        });
        importedCount += 1;
      } else {
        skippedCount += 1;
      }
      continue;
    }

    nextList.unshift(preset);
    importedCount += 1;
  }

  setItem(PRESETS_KEY, nextList);
  notifyPresetsChanged();
  return { importedCount, replacedCount, skippedCount };
}
