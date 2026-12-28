// As in the application: AES-256-GCM in the browser, with a fresh random value for each save
let key: Promise<CryptoKey> | undefined;

export async function encrypt(text: string) {
  key ??= crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: crypto.getRandomValues(new Uint8Array(12)) },
    await key,
    new TextEncoder().encode(text.padEnd(150)),
  );
  return btoa(String.fromCharCode(...new Uint8Array(ciphertext)));
}
