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
 * Generate an Excel 97-2003 (`.xls`) Blob from target column definitions and mapped rows.
 *
 * @param {Array<{ key: string, label: string }>} targetColumns
 * @param {Array<Array<*>>} mappedRows
 * @param {string} [sheetName='גיליון1']
 * @returns {Blob}
 */
export function generateXlsBlob(targetColumns, mappedRows, sheetName = 'גיליון1') {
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

  const out = XLSX.write(wb, { bookType: 'xls', type: 'array' });
  return new Blob([out], { type: 'application/vnd.ms-excel' });
}

/**
 * Build the converted `.xls` filename by stripping the original extension.
 *
 * @param {string} originalName
 * @returns {string}
 */
export function getOutputFileName(originalName) {
  const baseName = String(originalName || 'output').replace(/\.[^./\\]+$/, '');
  return `${baseName}_converted.xls`;
}
