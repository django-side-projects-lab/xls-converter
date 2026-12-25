import * as XLSX from 'xlsx';

/**
 * Build rows aligned to `targetColumns` from `sourceRows` using a column index mapping.
 *
 * @param {Array<Array<*>>} sourceRows
 * @param {Array<{ key: string, label: string, defaultEmpty?: boolean }>} targetColumns
 * @param {Record<string, number | null | undefined>} mapping
 * @returns {Array<Array<string>>}
 */
export function buildMappedRows(sourceRows, targetColumns, mapping) {
  return sourceRows.map((row) =>
    targetColumns.map((targetCol) => {
      const sourceIndex = mapping?.[targetCol.key];
      if (sourceIndex === null || sourceIndex === undefined) {
        return '';
      }

      const rawValue = row[sourceIndex];
      if (rawValue === undefined || rawValue === null) {
        return '';
      }

      return String(rawValue).trim();
    })
  );
}

/**
 * Build the `Sheet 3 – Summary` summary worksheet for a single output part.
 *
 * @param {{
 *   originalCount: number,
 *   validRows: Array<Array<*>>,
 *   skippedCount: number,
 *   skipReasons?: { before1965?: number, lowOwnership?: number }
 * }} part
 * @returns {import('xlsx').WorkSheet}
 */
function createSummaryWorksheet(part) {
  const aoa = [
    ['מספר השורות המקוריות (בחלק זה)', part.originalCount],
    ['מספר השורות שהועתקו', part.validRows.length],
    ['מספר הקלטות שלא הועתקו', part.skippedCount],
    [],
    ['סיבה', 'כמות'],
    ['שנת הקלטה לפני 1965', part.skipReasons?.before1965 ?? 0],
    ['אחוזי בעלות מתחת ל-100%', part.skipReasons?.lowOwnership ?? 0],
  ];
  return XLSX.utils.aoa_to_sheet(aoa);
}

/**
 * Build the `Sheet 2 – Excluded Records` worksheet preserving original source headers and rows,
 * with yellow fill highlighting on header cells used in the conversion specification.
 *
 * @param {Array<*>} sourceHeaders
 * @param {Array<Array<*>>} excludedRows
 * @param {Array<number> | Set<number>} [highlightedColIndices=[]]
 * @returns {import('xlsx').WorkSheet}
 */
export function createExcludedRecordsWorksheet(
  sourceHeaders = [],
  excludedRows = [],
  highlightedColIndices = []
) {
  const aoa = [sourceHeaders, ...excludedRows];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  const highlighted =
    highlightedColIndices instanceof Set
      ? highlightedColIndices
      : new Set(highlightedColIndices);

  for (const colIndex of highlighted) {
    if (!Number.isInteger(colIndex) || colIndex < 0 || colIndex >= sourceHeaders.length) {
      continue;
    }
    const address = XLSX.utils.encode_cell({ r: 0, c: colIndex });
    if (!ws[address]) {
      ws[address] = { t: 's', v: '' };
    }
    ws[address].s = {
      fill: {
        patternType: 'solid',
        fgColor: { rgb: 'FFFF00' },
      },
    };
  }

  return ws;
}

/**
 * Generate an Excel 97-2003 (`.xls`) Blob from target column definitions and mapped rows.
 * Optionally appends `Sheet 2 – Excluded Records` (when `sourceHeaders` is provided)
 * and a `Sheet 3 – Summary` summary worksheet (when `partStats` is provided).
 *
 * @param {Array<{ key: string, label: string }>} targetColumns
 * @param {Array<Array<*>>} mappedRows
 * @param {string} [sheetName='Sheet 1 – Conversion Output']
 * @param {{
 *   originalCount: number,
 *   validRows: Array<Array<*>>,
 *   excludedRows?: Array<Array<*>>,
 *   skippedCount: number,
 *   skipReasons?: { before1965?: number, lowOwnership?: number }
 * } | null} [partStats=null]
 * @param {Array<*> | null} [sourceHeaders=null]
 * @param {Array<number> | Set<number>} [highlightedColIndices=[]]
 * @returns {Blob}
 */
export function generateXlsBlob(
  targetColumns,
  mappedRows,
  sheetName = 'Sheet 1 – Conversion Output',
  partStats = null,
  sourceHeaders = null,
  highlightedColIndices = []
) {
  const aoa = [targetColumns.map((col) => col.label), ...mappedRows];
  const ws = XLSX.utils.aoa_to_sheet(aoa);

  const validRowFormats = partStats?.validRowFormats ?? null;

  if (ws['!ref']) {
    const range = XLSX.utils.decode_range(ws['!ref']);
    for (let r = range.s.r; r <= range.e.r; r += 1) {
      for (let c = range.s.c; c <= range.e.c; c += 1) {
        const address = XLSX.utils.encode_cell({ r, c });
        const cell = ws[address];
        if (!cell) continue;

        const originalFormat = r > 0 ? validRowFormats?.[r - 1]?.[c] : null;
        if (originalFormat && cell.t === 'n') {
          cell.z = originalFormat;
          continue;
        }

        if (r === 0 || cell.t === 's' || typeof cell.v === 'string') {
          cell.t = 's';
          if (cell.v !== undefined && cell.v !== null) {
            cell.v = String(cell.v);
          }
          cell.z = '@';
        }
      }
    }
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);

  if (Array.isArray(sourceHeaders)) {
    const excludedWs = createExcludedRecordsWorksheet(
      sourceHeaders,
      partStats?.excludedRows ?? [],
      highlightedColIndices
    );
    XLSX.utils.book_append_sheet(wb, excludedWs, 'Sheet 2 – Excluded Records');
  }

  if (partStats) {
    const summaryWs = createSummaryWorksheet(partStats);
    XLSX.utils.book_append_sheet(wb, summaryWs, 'Sheet 3 – Summary');
  }

  const out = XLSX.write(wb, { bookType: 'xls', type: 'array', cellStyles: true });
  return new Blob([out], { type: 'application/vnd.ms-excel' });
}

/**
 * Build the converted `.xls` filename by stripping the original extension.
 * Part 0 uses `${base}_converted.xls`; subsequent parts use `${base}_converted_${index + 1}.xls`.
 *
 * @param {string} originalName
 * @param {number} [partIndex=0]
 * @returns {string}
 */
export function getOutputFileName(originalName, partIndex = 0) {
  const baseName = String(originalName || 'output').replace(/\.[^./\\]+$/, '');
  return partIndex === 0
    ? `${baseName}_converted.xls`
    : `${baseName}_converted_${partIndex + 1}.xls`;
}

/**
 * Generate one `.xls` file (`Sheet 1 – Conversion Output` + `Sheet 2 – Excluded Records` + `Sheet 3 – Summary`) per split part.
 *
 * @param {Array<{
 *   originalCount: number,
 *   validRows: Array<Array<string>>,
 *   excludedRows?: Array<Array<*>>,
 *   skippedCount: number,
 *   skipReasons: { before1965: number, lowOwnership: number }
 * }>} parts
 * @param {Array<{ key: string, label: string }>} targetColumns
 * @param {string} baseFileName
 * @param {Array<*> | null} [sourceHeaders=null]
 * @param {Array<number> | Set<number>} [highlightedColIndices=[]]
 * @returns {Array<{ fileName: string, blob: Blob, rowCount: number }>}
 */
export function generateXlsFiles(
  parts,
  targetColumns,
  baseFileName,
  sourceHeaders = null,
  highlightedColIndices = []
) {
  return parts.map((part, index) => ({
    fileName: getOutputFileName(baseFileName, index),
    blob: generateXlsBlob(
      targetColumns,
      part.validRows,
      'Sheet 1 – Conversion Output',
      part,
      sourceHeaders,
      highlightedColIndices
    ),
    rowCount: part.validRows.length,
  }));
}
