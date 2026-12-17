const PREFIX = 'xls_convert_';

/**
 * Retrieve and parse a JSON value from localStorage under the prefixed key.
 * Returns `fallback` if the key does not exist or parsing/storage fails.
 */
export function getItem(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Serialize and store a value in localStorage under the prefixed key.
 */
export function setItem(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore storage errors (e.g., quota exceeded or unavailable storage)
  }
}

/**
 * Remove a prefixed key from localStorage.
 */
export function removeItem(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // Ignore storage errors
  }
}
