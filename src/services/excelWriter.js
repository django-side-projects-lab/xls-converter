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
 * Build the `סיכום` summary worksheet for a single output part.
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
 * Generate an Excel 97-2003 (`.xls`) Blob from target column definitions and mapped rows.
 * Optionally appends a second `סיכום` worksheet when `partStats` is provided.
 *
 * @param {Array<{ key: string, label: string }>} targetColumns
 * @param {Array<Array<*>>} mappedRows
 * @param {string} [sheetName='גיליון1']
 * @param {{
 *   originalCount: number,
 *   validRows: Array<Array<*>>,
 *   skippedCount: number,
 *   skipReasons?: { before1965?: number, lowOwnership?: number }
 * } | null} [partStats=null]
 * @returns {Blob}
 */
export function generateXlsBlob(targetColumns, mappedRows, sheetName = 'גיליון1', partStats = null) {
  const aoa = [targetColumns.map((col) => col.label), ...mappedRows];
  const ws = XLSX.utils.aoa_to_sheet(aoa);

  if (ws['!ref']) {
    const range = XLSX.utils.decode_range(ws['!ref']);
    for (let r = range.s.r; r <= range.e.r; r += 1) {
      for (let c = range.s.c; c <= range.e.c; c += 1) {
        const address = XLSX.utils.encode_cell({ r, c });
        const cell = ws[address];
        if (!cell) continue;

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

  if (partStats) {
    const summaryWs = createSummaryWorksheet(partStats);
    XLSX.utils.book_append_sheet(wb, summaryWs, 'סיכום');
  }

  const out = XLSX.write(wb, { bookType: 'xls', type: 'array' });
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
 * Generate one `.xls` file (data sheet + `סיכום` summary sheet) per split part.
 *
 * @param {Array<{
 *   originalCount: number,
 *   validRows: Array<Array<string>>,
 *   skippedCount: number,
 *   skipReasons: { before1965: number, lowOwnership: number }
 * }>} parts
 * @param {Array<{ key: string, label: string }>} targetColumns
 * @param {string} baseFileName
 * @returns {Array<{ fileName: string, blob: Blob, rowCount: number }>}
 */
export function generateXlsFiles(parts, targetColumns, baseFileName) {
  return parts.map((part, index) => ({
    fileName: getOutputFileName(baseFileName, index),
    blob: generateXlsBlob(targetColumns, part.validRows, 'גיליון1', part),
    rowCount: part.validRows.length,
  }));
}
