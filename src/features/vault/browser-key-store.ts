// La clé de données ouverte reste dans ce navigateur jusqu'à la déconnexion : IndexedDB garde une CryptoKey
// non extractible telle quelle, un script peut s'en servir mais pas la lire. Effacée à la déconnexion et sur /login.
function stock<T>(mode: IDBTransactionMode, action: (s: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((ok, ko) => {
    const ouverture = indexedDB.open("limpidia", 1);
    ouverture.onupgradeneeded = () => ouverture.result.createObjectStore("cles");
    ouverture.onerror = () => ko(ouverture.error);
    ouverture.onsuccess = () => {
      const base = ouverture.result;
      const requete = action(base.transaction("cles", mode).objectStore("cles"));
      requete.onsuccess = () => { ok(requete.result); base.close(); };
      requete.onerror = () => { ko(requete.error); base.close(); };
    };
  });
}

export const garder = (userId: string, dek: CryptoKey) => stock("readwrite", (s) => s.put(dek, userId));
export const reprendre = (userId: string) => stock<CryptoKey | undefined>("readonly", (s) => s.get(userId));
export const oublier = () => stock("readwrite", (s) => s.clear()).catch(() => undefined);
