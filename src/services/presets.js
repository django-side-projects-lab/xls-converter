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
