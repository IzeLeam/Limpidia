// La clé de données ouverte reste dans ce navigateur jusqu'à la déconnexion : IndexedDB garde une CryptoKey
// non extractible telle quelle, un script peut s'en servir mais pas la lire. Effacée à la déconnexion et sur /login.
// Names already used in the members' browsers: changing them would lock every member out once.
const DATABASE = "limpidia";
const STORE = "cles";

function stock<T>(mode: IDBTransactionMode, action: (s: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((ok, ko) => {
    const ouverture = indexedDB.open(DATABASE, 1);
    ouverture.onupgradeneeded = () => ouverture.result.createObjectStore(STORE);
    ouverture.onerror = () => ko(ouverture.error);
    ouverture.onsuccess = () => {
      const base = ouverture.result;
      const requete = action(base.transaction(STORE, mode).objectStore(STORE));
      requete.onsuccess = () => {
        ok(requete.result);
        base.close();
      };
      requete.onerror = () => {
        ko(requete.error);
        base.close();
      };
    };
  });
}

export const storeKey = (userId: string, dek: CryptoKey) =>
  stock("readwrite", (s) => s.put(dek, userId));
export const loadKey = (userId: string) =>
  stock<CryptoKey | undefined>("readonly", (s) => s.get(userId));
export const forgetKeys = () => stock("readwrite", (s) => s.clear()).catch(() => undefined);
