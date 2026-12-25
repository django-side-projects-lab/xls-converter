import { parseSpreadsheetFile } from '../services/excelReader.js';
import { generateXlsFiles } from '../services/excelWriter.js';
import { transformAndSplitParts } from '../services/transformers.js';

/**
 * Collect unique source column indices referenced in `mapping` and `ownershipColIndex`.
 *
 * @param {Record<string, number | Array<number> | null | undefined>} mapping
 * @param {number | null | undefined} ownershipColIndex
 * @returns {Array<number>}
 */
function collectHighlightedColIndices(mapping, ownershipColIndex) {
  const indices = new Set();
  if (mapping && typeof mapping === 'object') {
    for (const mapped of Object.values(mapping)) {
      if (Array.isArray(mapped)) {
        for (const idx of mapped) {
          if (Number.isInteger(idx)) {
            indices.add(idx);
          }
        }
      } else if (Number.isInteger(mapped)) {
        indices.add(mapped);
      }
    }
  }
  if (Number.isInteger(ownershipColIndex)) {
    indices.add(ownershipColIndex);
  }
  return Array.from(indices);
}

/**
 * Handle incoming parse and convert commands from the main thread.
 * @param {MessageEvent} event
 */
self.onmessage = async (event) => {
  const data = event.data || {};

  try {
    if (data.type === 'parse') {
      const fileInput = data.file
        ? data.file
        : {
            name: data.fileName || 'spreadsheet.xlsx',
            arrayBuffer: async () => data.buffer,
          };

      const payload = await parseSpreadsheetFile(fileInput);
      self.postMessage({ type: 'parsed', payload });
      return;
    }

    if (data.type === 'convert') {
      const {
        rows,
        rawHeaders,
        cellIsTime,
        cellFormats,
        targetColumns,
        mapping,
        options,
        maxDataRows,
        baseFileName,
      } = data;
      const { parts, stats } = transformAndSplitParts(
        rows,
        targetColumns,
        mapping,
        {
          ...options,
          cellIsTime: cellIsTime ?? options?.cellIsTime ?? null,
          cellFormats: cellFormats ?? options?.cellFormats ?? null,
        },
        maxDataRows
      );
      const highlightedColIndices = collectHighlightedColIndices(
        mapping,
        options?.ownershipColIndex
      );
      const generated = generateXlsFiles(
        parts,
        targetColumns,
        baseFileName,
        rawHeaders ?? null,
        highlightedColIndices
      );

      const files = await Promise.all(
        generated.map(async (file) => ({
          fileName: file.fileName,
          buffer: await file.blob.arrayBuffer(),
          rowCount: file.rowCount,
        }))
      );

      const transferables = files.map((file) => file.buffer);
      self.postMessage(
        {
          type: 'converted',
          payload: { files, stats },
        },
        transferables
      );
      return;
    }

    throw new Error(`Unknown worker command: ${String(data.type)}`);
  } catch (err) {
    self.postMessage({
      type: 'error',
      message: err?.message || 'אירעה שגיאה בעיבוד הקובץ.',
    });
  }
};
