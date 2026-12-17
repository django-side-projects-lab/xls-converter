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
 *   totalRows: number
 * }>}
 */
export async function parseSpreadsheetFile(file) {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });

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

  const rows = matrix.slice(1);
  while (rows.length > 0 && rows[rows.length - 1].every((cell) => cell === '')) {
    rows.pop();
  }

  return {
    fileName: file.name,
    sheetName,
    headers,
    rows,
    totalRows: rows.length,
  };
}
