import { parseSpreadsheetFile } from '../services/excelReader.js';
import { generateXlsFiles } from '../services/excelWriter.js';
import { transformAndSplitParts } from '../services/transformers.js';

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
      const { rows, cellIsTime, targetColumns, mapping, options, maxDataRows, baseFileName } = data;
      const { parts, stats } = transformAndSplitParts(
        rows,
        targetColumns,
        mapping,
        { ...options, cellIsTime: cellIsTime ?? options?.cellIsTime ?? null },
        maxDataRows
      );
      const generated = generateXlsFiles(parts, targetColumns, baseFileName);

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
