import { hasConsent } from './consent';

// IndexedDB store for processed files with a 24h TTL. Requires cookie consent.
const DB = 'toolbox_files';
const STORE = 'items';
const TTL = 24 * 60 * 60 * 1000;

function open() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' });
      }
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

export async function purgeExpired() {
  if (!hasConsent()) return;
  try {
    const db = await open();
    const tx = db.transaction(STORE, 'readwrite');
    const os = tx.objectStore(STORE);
    const now = Date.now();
    const req = os.openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (c) {
        if (now - c.value.createdAt > TTL) c.delete();
        c.continue();
      }
    };
  } catch (e) {}
}

export async function saveFile({ name, type, blob, tool }) {
  if (!hasConsent()) return null;
  const db = await open();
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const item = { id, name, type, tool, blob, size: blob.size, createdAt: Date.now() };
  await new Promise((res, rej) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(item);
    tx.oncomplete = res;
    tx.onerror = () => rej(tx.error);
  });
  window.dispatchEvent(new Event('filestorechange'));
  return id;
}

export async function listFiles() {
  if (!hasConsent()) return [];
  await purgeExpired();
  const db = await open();
  return new Promise((res) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).getAll();
    req.onsuccess = () => res((req.result || []).sort((a, b) => b.createdAt - a.createdAt));
    req.onerror = () => res([]);
  });
}

export async function deleteFile(id) {
  const db = await open();
  await new Promise((res) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = res;
    tx.onerror = res;
  });
  window.dispatchEvent(new Event('filestorechange'));
}

export async function clearAll() {
  const db = await open();
  await new Promise((res) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).clear();
    tx.oncomplete = res;
    tx.onerror = res;
  });
  window.dispatchEvent(new Event('filestorechange'));
}
