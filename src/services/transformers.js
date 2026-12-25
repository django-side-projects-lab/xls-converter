/**
 * Check whether a spreadsheet cell value is non-empty after trimming whitespace.
 *
 * @param {*} value
 * @returns {boolean}
 */
function isNonEmptyCell(value) {
  return value !== null && value !== undefined && String(value).trim() !== '';
}

/**
 * Format a raw duration value into a 6-digit `hhmmss` string.
 * Supports colon-separated strings (`'3:50'`, `'00:3:50'`, `'01:02:03'`),
 * Excel fractional day numbers (`0 < val < 1`), and pure digit strings (`'350'`, `'000350'`).
 * Returns `''` for empty or unparseable values.
 *
 * @param {*} rawValue
 * @returns {string}
 */
export function formatDurationHhmmss(rawValue) {
  if (rawValue === null || rawValue === undefined) {
    return '';
  }

  if (typeof rawValue === 'number') {
    if (!Number.isFinite(rawValue)) {
      return '';
    }
    if (rawValue > 0 && rawValue < 1) {
      const totalSeconds = Math.round(rawValue * 86400);
      const hh = Math.floor(totalSeconds / 3600);
      const mm = Math.floor((totalSeconds % 3600) / 60);
      const ss = totalSeconds % 60;
      return `${String(hh).padStart(2, '0')}${String(mm).padStart(2, '0')}${String(ss).padStart(2, '0')}`;
    }
    if (!Number.isInteger(rawValue) || rawValue < 0) {
      return '';
    }
  }

  const str = String(rawValue).trim();
  if (!str) {
    return '';
  }

  if (str.includes(':')) {
    const parts = str.split(':').map((part) => part.trim());
    if (parts.length !== 2 && parts.length !== 3) {
      return '';
    }
    if (parts.some((part) => !/^\d+$/.test(part))) {
      return '';
    }

    const [hhStr, mmStr, ssStr] = parts.length === 2 ? ['00', parts[0], parts[1]] : parts;
    const hh = Number(hhStr);
    const mm = Number(mmStr);
    const ss = Number(ssStr);

    if (hh < 0 || mm < 0 || mm >= 60 || ss < 0 || ss >= 60) {
      return '';
    }

    return `${String(hh).padStart(2, '0')}${String(mm).padStart(2, '0')}${String(ss).padStart(2, '0')}`;
  }

  if (/^\d{3,6}$/.test(str)) {
    return str.padStart(6, '0');
  }

  return '';
}

/**
 * Format a Time or Date-Time cell value into a 6-digit `MMMMSS` string
 * (total minutes in 4 digits + remaining seconds in 2 digits).
 * Supports Excel serial numbers, `Date` objects, and colon-separated time strings.
 * Returns `''` for empty or unparseable values.
 *
 * @param {*} rawValue
 * @returns {string}
 */
export function formatDurationMmmmss(rawValue) {
  if (rawValue === null || rawValue === undefined || rawValue === '') {
    return '';
  }

  const formatTotalSeconds = (totalSeconds) => {
    if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
      return '';
    }
    const rounded = Math.round(totalSeconds);
    const totalMinutes = Math.floor(rounded / 60);
    const seconds = rounded % 60;
    return `${String(totalMinutes).padStart(4, '0')}${String(seconds).padStart(2, '0')}`;
  };

  if (typeof rawValue === 'number') {
    if (!Number.isFinite(rawValue) || rawValue < 0) {
      return '';
    }
    const dayFraction = rawValue >= 1 ? rawValue % 1 : rawValue;
    return formatTotalSeconds(dayFraction * 86400);
  }

  if (rawValue instanceof Date) {
    if (Number.isNaN(rawValue.getTime())) {
      return '';
    }
    const totalSeconds =
      rawValue.getHours() * 3600 +
      rawValue.getMinutes() * 60 +
      rawValue.getSeconds() +
      rawValue.getMilliseconds() / 1000;
    return formatTotalSeconds(totalSeconds);
  }

  const str = String(rawValue).trim();
  if (!str) {
    return '';
  }

  if (str.includes(':')) {
    const parts = str.split(':').map((part) => part.trim());
    if (parts.length !== 2 && parts.length !== 3) {
      return '';
    }
    const lastIdx = parts.length - 1;
    for (let i = 0; i < parts.length; i += 1) {
      const pattern = i === lastIdx ? /^\d+(\.\d+)?$/ : /^\d+$/;
      if (!pattern.test(parts[i])) {
        return '';
      }
    }

    if (parts.length === 2) {
      const mm = Number(parts[0]);
      const ss = Number(parts[1]);
      if (mm < 0 || ss < 0 || ss >= 60) {
        return '';
      }
      return formatTotalSeconds(mm * 60 + ss);
    }

    const hh = Number(parts[0]);
    const mm = Number(parts[1]);
    const ss = Number(parts[2]);
    if (hh < 0 || mm < 0 || mm >= 60 || ss < 0 || ss >= 60) {
      return '';
    }
    return formatTotalSeconds(hh * 3600 + mm * 60 + ss);
  }

  return '';
}

/**
 * Attempt to format a duration value into 6-digit `MMMMSS` text.
 * Keeps original value and flags `isInvalid: true` if non-empty and unparseable.
 *
 * @param {*} rawValue
 * @returns {{ value: *, isInvalid: boolean }}
 */
export function tryFormatDurationMmmmss(rawValue) {
  if (!isNonEmptyCell(rawValue)) {
    return { value: '', isInvalid: false };
  }
  const formatted = formatDurationMmmmss(rawValue);
  if (formatted !== '') {
    return { value: formatted, isInvalid: false };
  }
  return { value: rawValue, isInvalid: true };
}

/**
 * Parse a 4-digit recording year (`1000`–`9999`) from a raw cell value.
 * Returns `null` if empty or not a valid 4-digit year.
 *
 * @param {*} rawValue
 * @returns {number | null}
 */
export function parseYear(rawValue) {
  if (rawValue === null || rawValue === undefined) {
    return null;
  }

  if (typeof rawValue === 'number') {
    return Number.isInteger(rawValue) && rawValue >= 1000 && rawValue <= 9999 ? rawValue : null;
  }

  const str = String(rawValue).trim();
  if (!/^\d{4}$/.test(str)) {
    return null;
  }

  const year = Number(str);
  return year >= 1000 && year <= 9999 ? year : null;
}

/**
 * Parse an ownership percentage from `'100%'`, `'100'`, `100`, or Excel decimals (`1`, `0.5`).
 * Numeric values `<= 1` (without a `%` sign) are treated as Excel percentage decimals and multiplied by 100.
 * Returns `null` if empty or unparseable.
 *
 * @param {*} rawValue
 * @returns {number | null}
 */
export function parseOwnershipPercent(rawValue) {
  if (rawValue === null || rawValue === undefined) {
    return null;
  }

  if (typeof rawValue === 'number') {
    if (!Number.isFinite(rawValue)) {
      return null;
    }
    return rawValue <= 1 ? rawValue * 100 : rawValue;
  }

  const str = String(rawValue).trim();
  if (!str) {
    return null;
  }

  if (str.endsWith('%')) {
    const numStr = str.slice(0, -1).trim();
    if (!/^-?\d+(\.\d+)?$/.test(numStr)) {
      return null;
    }
    const num = Number(numStr);
    return Number.isFinite(num) ? num : null;
  }

  if (!/^-?\d+(\.\d+)?$/.test(str)) {
    return null;
  }

  const num = Number(str);
  if (!Number.isFinite(num)) {
    return null;
  }

  return num <= 1 ? num * 100 : num;
}

export const MAX_DATA_ROWS = 65535;

/**
 * Evaluate and transform a single source row against filtering rules and column mapping.
 *
 * @param {Array<*>} row
 * @param {Array<{ key: string, label: string, defaultEmpty?: boolean }>} targetColumns
 * @param {Record<string, number | Array<number> | null | undefined>} mapping
 * @param {{ ownershipColIndex?: number | null, minYear?: number, minOwnership?: number }} options
 * @returns {{ skipReason: 'before1965' | 'lowOwnership' } | { outputRow: Array<string> }}
 */
function processSourceRow(row, targetColumns, mapping, options, rowIndex = -1) {
  const {
    ownershipColIndex = null,
    minYear = 1965,
    minOwnership = 100,
    customTexts = {},
    cellFormats = null,
    convertDurationTo6Digit = false,
    versionRemovePhrases = [],
  } = options;
  const yearMapped = mapping?.recordingYear;
  const yearColIndex = Array.isArray(yearMapped) ? yearMapped[0] : yearMapped;

  if (yearColIndex !== null && yearColIndex !== undefined) {
    const rawYear = row[yearColIndex];
    if (isNonEmptyCell(rawYear)) {
      const year = parseYear(rawYear);
      if (year !== null && year < minYear) {
        return { skipReason: 'before1965' };
      }
    }
  }

  if (ownershipColIndex !== null && ownershipColIndex !== undefined) {
    const rawOwnership = row[ownershipColIndex];
    if (isNonEmptyCell(rawOwnership)) {
      const ownership = parseOwnershipPercent(rawOwnership);
      if (ownership !== null && ownership < minOwnership) {
        return { skipReason: 'lowOwnership' };
      }
    }
  }

  const normalizedRemovePhrases = new Set(
    (Array.isArray(versionRemovePhrases) ? versionRemovePhrases : [])
      .map((phrase) => String(phrase).trim().toLowerCase())
      .filter((phrase) => phrase !== '')
  );

  const rowFormats = [];
  let invalidDuration = null;

  const outputRow = targetColumns.map((targetCol, targetIdx) => {
    rowFormats[targetIdx] = null;

    if (Object.prototype.hasOwnProperty.call(customTexts, targetCol.key)) {
      const customVal = customTexts[targetCol.key];
      return customVal === null || customVal === undefined ? '' : String(customVal);
    }

    if (targetCol.defaultEmpty) {
      return '';
    }

    const mapped = mapping?.[targetCol.key];
    if (mapped === null || mapped === undefined) {
      return '';
    }

    const sourceIndices = Array.isArray(mapped) ? mapped : [mapped];

    if (targetCol.key === 'duration') {
      const validIndices = sourceIndices.filter(
        (idx) => idx !== null && idx !== undefined
      );
      if (validIndices.length === 0) {
        return '';
      }

      if (!convertDurationTo6Digit) {
        if (validIndices.length === 1) {
          const sourceIndex = validIndices[0];
          const rawValue = row[sourceIndex];
          if (rowIndex >= 0 && cellFormats?.[rowIndex]?.[sourceIndex]) {
            rowFormats[targetIdx] = cellFormats[rowIndex][sourceIndex];
          }
          if (rawValue === undefined || rawValue === null) {
            return '';
          }
          return rawValue;
        }
        return validIndices
          .map((sourceIndex) => {
            const rawValue = row[sourceIndex];
            return rawValue === undefined || rawValue === null ? '' : String(rawValue).trim();
          })
          .filter((part) => part !== '')
          .join('-');
      }

      if (validIndices.length === 1) {
        const rawValue = row[validIndices[0]];
        const res = tryFormatDurationMmmmss(rawValue);
        if (res.isInvalid) {
          invalidDuration = {
            rowNumber: rowIndex >= 0 ? rowIndex + 2 : null,
            value: String(rawValue),
          };
        }
        return res.value;
      }

      const parts = validIndices
        .map((sourceIndex) => {
          const rawValue = row[sourceIndex];
          const res = tryFormatDurationMmmmss(rawValue);
          if (res.isInvalid && !invalidDuration) {
            invalidDuration = {
              rowNumber: rowIndex >= 0 ? rowIndex + 2 : null,
              value: String(rawValue),
            };
          }
          return res.value === undefined || res.value === null ? '' : String(res.value).trim();
        })
        .filter((part) => part !== '');
      return parts.join('-');
    }

    const parts = sourceIndices
      .map((sourceIndex) => {
        if (sourceIndex === null || sourceIndex === undefined) {
          return '';
        }
        const rawValue = row[sourceIndex];
        if (rawValue === undefined || rawValue === null) {
          return '';
        }
        return String(rawValue).trim();
      })
      .filter((part) => part !== '');

    const value = parts.join('-');

    if (
      targetCol.key === 'version' &&
      normalizedRemovePhrases.size > 0 &&
      normalizedRemovePhrases.has(String(value).trim().toLowerCase())
    ) {
      return '';
    }

    return value;
  });

  return { outputRow, rowFormats, invalidDuration };
}

/**
 * Create a fresh part accumulator for split output files.
 *
 * @returns {{
 *   originalCount: number,
 *   validRows: Array<Array<string>>,
 *   excludedRows: Array<Array<*>>,
 *   skippedCount: number,
 *   skipReasons: { before1965: number, lowOwnership: number }
 * }}
 */
function createPartAccumulator() {
  return {
    originalCount: 0,
    validRows: [],
    validRowFormats: [],
    excludedRows: [],
    skippedCount: 0,
    skipReasons: {
      before1965: 0,
      lowOwnership: 0,
    },
  };
}

/**
 * Filter source rows by recording year and ownership percentage, and transform mapped columns.
 * Blank cells in `recordingYear` or `ownershipColIndex` do not cause the row to be skipped.
 *
 * @param {Array<Array<*>>} sourceRows
 * @param {Array<{ key: string, label: string, defaultEmpty?: boolean }>} targetColumns
 * @param {Record<string, number | null | undefined>} mapping
 * @param {{ ownershipColIndex?: number | null, minYear?: number, minOwnership?: number }} [options]
 * @returns {{
 *   validRows: Array<Array<string>>,
 *   stats: {
 *     originalCount: number,
 *     copiedCount: number,
 *     skippedCount: number,
 *     skipReasons: { before1965: number, lowOwnership: number }
 *   }
 * }}
 */
export function transformAndFilterRows(sourceRows, targetColumns, mapping, options = {}) {
  let before1965 = 0;
  let lowOwnership = 0;
  const validRows = [];

  for (let rowIndex = 0; rowIndex < sourceRows.length; rowIndex += 1) {
    const row = sourceRows[rowIndex];
    const result = processSourceRow(row, targetColumns, mapping, options, rowIndex);
    if (result.skipReason === 'before1965') {
      before1965 += 1;
      continue;
    }
    if (result.skipReason === 'lowOwnership') {
      lowOwnership += 1;
      continue;
    }

    validRows.push(result.outputRow);
  }

  return {
    validRows,
    stats: {
      originalCount: sourceRows.length,
      copiedCount: validRows.length,
      skippedCount: before1965 + lowOwnership,
      skipReasons: {
        before1965,
        lowOwnership,
      },
    },
  };
}

/**
 * Filter, transform, and split source rows into parts capped at `maxDataRows` valid rows per part,
 * tracking exact per-part original, copied, and skipped counts.
 *
 * @param {Array<Array<*>>} sourceRows
 * @param {Array<{ key: string, label: string, defaultEmpty?: boolean }>} targetColumns
 * @param {Record<string, number | null | undefined>} mapping
 * @param {{ ownershipColIndex?: number | null, minYear?: number, minOwnership?: number }} [options]
 * @param {number} [maxDataRows=65535]
 * @returns {{
 *   parts: Array<{
 *     originalCount: number,
 *     validRows: Array<Array<string>>,
 *     excludedRows: Array<Array<*>>,
 *     skippedCount: number,
 *     skipReasons: { before1965: number, lowOwnership: number }
 *   }>,
 *   stats: {
 *     originalCount: number,
 *     copiedCount: number,
 *     skippedCount: number,
 *     skipReasons: { before1965: number, lowOwnership: number }
 *   }
 * }}
 */
export function transformAndSplitParts(
  sourceRows,
  targetColumns,
  mapping,
  options = {},
  maxDataRows = MAX_DATA_ROWS
) {
  const limit = Number.isInteger(maxDataRows) && maxDataRows > 0 ? maxDataRows : MAX_DATA_ROWS;
  const parts = [];
  let currentPart = createPartAccumulator();

  let totalCopied = 0;
  let totalBefore1965 = 0;
  let totalLowOwnership = 0;
  const invalidDurations = [];

  for (let rowIndex = 0; rowIndex < sourceRows.length; rowIndex += 1) {
    const row = sourceRows[rowIndex];
    currentPart.originalCount += 1;
    const result = processSourceRow(row, targetColumns, mapping, options, rowIndex);

    if (result.skipReason) {
      currentPart.skippedCount += 1;
      currentPart.excludedRows.push(row);
      if (result.skipReason === 'before1965') {
        currentPart.skipReasons.before1965 += 1;
        totalBefore1965 += 1;
      } else if (result.skipReason === 'lowOwnership') {
        currentPart.skipReasons.lowOwnership += 1;
        totalLowOwnership += 1;
      } else {
        currentPart.skipReasons[result.skipReason] =
          (currentPart.skipReasons[result.skipReason] || 0) + 1;
      }
      continue;
    }

    currentPart.validRows.push(result.outputRow);
    currentPart.validRowFormats.push(result.rowFormats || []);
    if (result.invalidDuration) {
      invalidDurations.push(result.invalidDuration);
    }
    totalCopied += 1;

    if (currentPart.validRows.length === limit) {
      parts.push(currentPart);
      currentPart = createPartAccumulator();
    }
  }

  if (currentPart.originalCount > 0 || parts.length === 0) {
    parts.push(currentPart);
  }

  return {
    parts,
    stats: {
      originalCount: sourceRows.length,
      copiedCount: totalCopied,
      skippedCount: totalBefore1965 + totalLowOwnership,
      skipReasons: {
        before1965: totalBefore1965,
        lowOwnership: totalLowOwnership,
      },
      invalidDurations,
    },
  };
}
