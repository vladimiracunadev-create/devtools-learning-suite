// Persistencia local en IndexedDB. Si el navegador la bloquea, sigue en memoria y lo avisa.

const DB_NAME = 'technical-assessment-trainer';
const STORE = 'kv';

export async function openStore(onError = () => {}) {
  const memory = new Map();
  let db = null;
  try {
    db = await new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    onError('El navegador no permite guardar datos: el progreso se perderá al cerrar.', error);
  }

  const run = (mode, action) => new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = action(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = tx.onerror = () => reject(tx.error);
  });

  return {
    persistent: Boolean(db),
    async get(key, fallback) {
      if (!db) return memory.has(key) ? memory.get(key) : fallback;
      const value = await run('readonly', (s) => s.get(key));
      return value === undefined ? fallback : value;
    },
    async set(key, value) {
      memory.set(key, value);
      if (!db) return;
      try {
        await run('readwrite', (s) => s.put(value, key));
      } catch (error) {
        const quota = error?.name === 'QuotaExceededError';
        onError(quota ? 'Sin espacio de almacenamiento: exporta un respaldo y borra historial.' : 'No se pudo guardar.', error);
      }
    },
    async remove(key) {
      memory.delete(key);
      if (db) await run('readwrite', (s) => s.delete(key));
    },
  };
}
