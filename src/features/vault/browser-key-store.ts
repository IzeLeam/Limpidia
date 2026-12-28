// The opened data key stays in this browser until the member signs out. IndexedDB keeps a non-extractable CryptoKey
// as it is: a script can use it but not read it. Erased on sign-out and on /login.

// Names already used in the members' browsers: changing them would lock every member out once.
const DATABASE = "limpidia";
const DATABASE_VERSION = 1;
const STORE = "cles";

/** Opens the database, runs one operation on the store, and closes it. */
function withStore<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
) {
  return new Promise<T>((resolve, reject) => {
    const opening = indexedDB.open(DATABASE, DATABASE_VERSION);
    opening.onupgradeneeded = () => opening.result.createObjectStore(STORE);
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const database = opening.result;
      const request = operation(database.transaction(STORE, mode).objectStore(STORE));
      request.onsuccess = () => {
        resolve(request.result);
        database.close();
      };
      request.onerror = () => {
        reject(request.error);
        database.close();
      };
    };
  });
}

export const storeKey = (userId: string, dek: CryptoKey) =>
  withStore("readwrite", (store) => store.put(dek, userId));

export const loadKey = (userId: string) =>
  withStore<CryptoKey | undefined>("readonly", (store) => store.get(userId));

export const forgetKeys = () =>
  withStore("readwrite", (store) => store.clear()).catch(() => undefined);
