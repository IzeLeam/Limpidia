import { test, expect } from "vitest";

import { isCiphertext } from "./ciphertext";
import {
  encrypt,
  createVaultKey,
  decrypt,
  isRecoveryKit,
  unlockKey,
  unlockWithKit,
  rewrapKey,
  taxFileContext,
  type VaultKey,
} from "./crypto";

const SECRET = "velvet orbit cactus lantern";
const { vaultKey, kit, dek } = await createVaultKey(SECRET);

test("the secret opens the key, another one does not; the server sees nothing readable", async () => {
  const block = await encrypt(dek, { "1AJ": "42000" }, "dossier:u1");
  expect(block.includes("42000")).toBe(false);
  expect(block).not.toBe(await encrypt(dek, { "1AJ": "42000" }, "dossier:u1"));
  expect(await decrypt(await unlockKey(vaultKey, SECRET), block, "dossier:u1")).toStrictEqual({
    "1AJ": "42000",
  });
  await expect(unlockKey(vaultKey, "another phrase just as long")).rejects.toThrow();
  expect(JSON.stringify(vaultKey).includes(SECRET)).toBe(false);
});

test("the returned key is not extractable", async () => {
  expect(dek.extractable).toBe(false);
  expect((await unlockKey(vaultKey, SECRET)).extractable).toBe(false);
});

test("a block does not open in another context, nor once altered", async () => {
  const block = await encrypt(dek, { x: 1 }, "comparaison:u1:a");
  await expect(decrypt(dek, block, "comparaison:u2:a")).rejects.toThrow();
  await expect(decrypt(dek, block, "comparaison:u1:b")).rejects.toThrow();
  const [version, iv] = block.split(".");
  await expect(
    decrypt(dek, [version, iv, btoa("something else")].join("."), "comparaison:u1:a"),
  ).rejects.toThrow();
  await expect(decrypt(dek, "v1.a.b.c", "comparaison:u1:a")).rejects.toThrow();
});

test("the recovery kit opens the key, typed with spaces and lower case", async () => {
  expect(kit).toMatch(/^([A-Z2-7]{4}-){7}[A-Z2-7]{4}$/);
  const block = await encrypt(dek, { ok: true }, "dossier:u1");
  const typed = kit.toLowerCase().replaceAll("-", " ");
  expect(isRecoveryKit(typed)).toBe(true);
  expect(await decrypt(await unlockWithKit(vaultKey, typed), block, "dossier:u1")).toStrictEqual({
    ok: true,
  });
  expect(isRecoveryKit("ABCD-EFGH")).toBe(false);
  await expect(unlockWithKit(vaultKey, "A".repeat(32))).rejects.toThrow();
});

test("rewrapped with the current secret or with the kit, the data stays readable", async () => {
  const block = await encrypt(dek, { n: 1 }, "dossier:u1");
  const rewrapped = await rewrapKey(vaultKey, { secret: SECRET }, "a new and much longer phrase");
  await expect(unlockKey(rewrapped, SECRET)).rejects.toThrow();
  expect(
    await decrypt(await unlockKey(rewrapped, "a new and much longer phrase"), block, "dossier:u1"),
  ).toStrictEqual({ n: 1 });
  const afterReset = await rewrapKey(rewrapped, { kit }, "a third phrase after forgetting");
  expect(
    await decrypt(
      await unlockKey(afterReset, "a third phrase after forgetting"),
      block,
      "dossier:u1",
    ),
  ).toStrictEqual({ n: 1 });
  expect(afterReset.recoveryWrappedKey).toBe(vaultKey.recoveryWrappedKey);
  await expect(
    rewrapKey(vaultKey, { secret: "the wrong current secret" }, "whatever"),
  ).rejects.toThrow();
});

// Written by an earlier version of this module. If it stops opening, so does what the members have saved.
test("data already saved still opens, with the secret and with the kit", async () => {
  const secret = "phrase élevée très secrète";
  const kit = "YDCU-Q6ZH-2XB2-NF5G-4KDP-HHL5-5VJ5-6R37";
  const saved: VaultKey = {
    salt: "/Krg52m6TXE+JXlvaEKx+A==",
    kdf: { algo: "argon2id", m: 65536, t: 3, p: 1 },
    wrappedKey:
      "v2.y0v3ze//FJ0XbaYA.hUz77PjcS8S1X6ts+DZHhzXeK7lahKUxLS4MQ6pMq97uokxat3JHHbOz4FSXROcY",
    recoveryWrappedKey:
      "v2.enrGl4HrDqrxy2Ec.iM7qVEXKRO3TLZheXpZ2KHUPqR5JDD+XXyzSN5FpbUgQuZqGfIpzwUBzX8mNxl+C",
  };
  const block = "v2.hgUT2qoU6T7lKpON.9hvSM3X3FIlkBiiIkOrFAolEd7qsAV73Uhqd6XeYC4OwrcdyEevUrx4=";
  const answers = { "1AJ": "42000", é: "ü" };
  const context = taxFileContext("u1");
  expect(await decrypt(await unlockKey(saved, secret), block, context)).toStrictEqual(answers);
  expect(await decrypt(await unlockWithKit(saved, kit), block, context)).toStrictEqual(answers);
});

test("the server accepts the blocks written here, and refuses any other version or shape", async () => {
  expect(isCiphertext(await encrypt(dek, { x: 1 }, "dossier:u1"))).toBe(true);
  expect(isCiphertext(vaultKey.wrappedKey)).toBe(true);
  for (const refused of [
    "v1.AAAA.AAAA",
    "v3.AAAA.AAAA",
    "v2.AAAA",
    "v2.AAAA.{}",
    "v2.AAAA.AAAA.AAAA",
    2,
  ])
    expect(isCiphertext(refused), String(refused)).toBe(false);
});
