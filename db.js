// Cada alteração lê e grava o registro na mesma transação.
import {WEEK, renew} from './util.js';
export {WEEK, renew};
const ready = new Promise((resolve, reject) => {
  const request = indexedDB.open('tabminder', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('links', {keyPath: 'url'});
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

export async function all() {
  const db = await ready;
  return new Promise((resolve, reject) => {
    const r = db.transaction('links').objectStore('links').getAll();
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

export async function edit(url, transform) {
  const db = await ready;
  return new Promise((resolve, reject) => {
    const tx = db.transaction('links', 'readwrite');
    const store = tx.objectStore('links');
    const r = store.get(url);
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error || new Error('Gravação interrompida.'));
    r.onsuccess = () => {
      const value = transform(r.result);
      if (value === null) store.delete(url);
      else if (value !== undefined) store.put(value);
    };
  });
}
