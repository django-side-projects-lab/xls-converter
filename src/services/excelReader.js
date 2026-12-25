import * as XLSX from 'xlsx';

/**
 * Parse an uploaded `.xls` or `.xlsx` File using SheetJS and return normalized headers and rows.
 *
 * @param {File} file
 * @returns {Promise<{
 *   fileName: string,
 *   sheetName: string,
 *   headers: Array<{ index: number, colLetter: string, rawName: *, label: string, displayLabel: string }>,
 *   rows: Array<Array<*>>,
 *   cellIsTime: Array<Array<boolean>>,
 *   totalRows: number
 * }>}
 */
function isTimeOrDateTimeCell(cell) {
  if (!cell) {
    return false;
  }
  if (cell.t === 'd') {
    return true;
  }
  if (cell.t === 'n' && typeof cell.z === 'string' && cell.z.trim() !== '') {
    return XLSX.SSF.is_date(cell.z);
  }
  return false;
}

export async function parseSpreadsheetFile(file) {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellNF: true });

  const sheetName = workbook.SheetNames[0];
  const sheet = sheetName ? workbook.Sheets[sheetName] : null;
  if (!sheet) {
    throw new Error('הקובץ ריק');
  }

  const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  if (matrix.length === 0) {
    throw new Error('הקובץ ריק');
  }

  const rawHeaders = matrix[0];
  const labelCounts = new Map();

  const normalized = rawHeaders.map((rawName, index) => {
    const colLetter = XLSX.utils.encode_col(index);
    const cleaned = String(rawName).replace(/\s+/g, ' ').trim();
    const label = cleaned || `עמודה ${colLetter}`;

    labelCounts.set(label, (labelCounts.get(label) || 0) + 1);
    return { index, colLetter, rawName, label };
  });

  const headers = normalized.map((header) => {
    const isDuplicate = labelCounts.get(header.label) > 1;
    const displayLabel = isDuplicate
      ? `${header.label} - col-${header.colLetter}`
      : header.label;

    return {
      ...header,
      displayLabel,
    };
  });

  const range = sheet['!ref'] ? XLSX.utils.decode_range(sheet['!ref']) : null;
  const rows = matrix.slice(1);
  while (rows.length > 0 && rows[rows.length - 1].every((cell) => cell === '')) {
    rows.pop();
  }

  const cellIsTime = rows.map((row, rowIndex) =>
    row.map((_, colIndex) => {
      if (!range) {
        return false;
      }
      const address = XLSX.utils.encode_cell({
        r: range.s.r + 1 + rowIndex,
        c: range.s.c + colIndex,
      });
      return isTimeOrDateTimeCell(sheet[address]);
    })
  );

  const cellFormats = rows.map((row, rowIndex) =>
    row.map((_, colIndex) => {
      if (!range) {
        return null;
      }
      const address = XLSX.utils.encode_cell({
        r: range.s.r + 1 + rowIndex,
        c: range.s.c + colIndex,
      });
      const cell = sheet[address];
      return cell && typeof cell.z === 'string' && cell.z.trim() !== '' ? cell.z : null;
    })
  );

  return {
    fileName: file.name,
    sheetName,
    headers,
    rows,
    cellIsTime,
    cellFormats,
    totalRows: rows.length,
  };
}
