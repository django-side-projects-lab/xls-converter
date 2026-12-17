/**
 * Run a single request against the Excel Web Worker and resolve with its response.
 * Terminates the worker once the request completes or fails to release memory.
 *
 * @param {Record<string, *>} message
 * @param {Transferable[]} [transfer=[]]
 * @returns {Promise<{ type: string, payload: * }>}
 */
export function runExcelWorker(message, transfer = []) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../workers/excel.worker.js', import.meta.url), {
      type: 'module',
    });

    const cleanup = () => {
      worker.terminate();
    };

    worker.onmessage = (event) => {
      const data = event.data;
      cleanup();

      if (data?.type === 'error') {
        reject(new Error(data.message || 'אירעה שגיאה בעיבוד הקובץ.'));
        return;
      }

      resolve(data);
    };

    worker.onerror = (event) => {
      cleanup();
      reject(new Error(event?.message || 'אירעה שגיאה בלתי צפויה בעיבוד הקובץ.'));
    };

    try {
      worker.postMessage(message, transfer);
    } catch (err) {
      cleanup();
      reject(err);
    }
  });
}
