import assert from "node:assert/strict";

import { test } from "vitest";

import {
  encrypt,
  createVaultKey,
  decrypt,
  isRecoveryKit,
  unlockKey,
  unlockWithKit,
  rewrapKey,
} from "./crypto";

const SECRET = "velvet orbit cactus lantern";
const { vaultKey, kit, dek } = await createVaultKey(SECRET);

test("le secret ouvre la clé, un autre secret non ; le serveur ne voit rien de lisible", async () => {
  const block = await encrypt(dek, { "1AJ": "42000" }, "dossier:u1");
  assert.equal(block.includes("42000"), false);
  assert.notEqual(block, await encrypt(dek, { "1AJ": "42000" }, "dossier:u1"));
  assert.deepEqual(await decrypt(await unlockKey(vaultKey, SECRET), block, "dossier:u1"), {
    "1AJ": "42000",
  });
  await assert.rejects(unlockKey(vaultKey, "autre phrase tout aussi longue"));
  assert.equal(JSON.stringify(vaultKey).includes(SECRET), false);
});

test("la clé rendue n'est pas extractible", async () => {
  assert.equal(dek.extractable, false);
  assert.equal((await unlockKey(vaultKey, SECRET)).extractable, false);
});

test("un bloc ne s'ouvre pas dans un autre contexte ni s'il est altéré", async () => {
  const block = await encrypt(dek, { x: 1 }, "comparaison:u1:a");
  await assert.rejects(decrypt(dek, block, "comparaison:u2:a"));
  await assert.rejects(decrypt(dek, block, "comparaison:u1:b"));
  const [v, iv] = block.split(".");
  await assert.rejects(decrypt(dek, [v, iv, btoa("autre chose")].join("."), "comparaison:u1:a"));
  await assert.rejects(decrypt(dek, "v1.a.b.c", "comparaison:u1:a"));
});

test("le kit de secours ouvre la clé, saisi avec espaces et minuscules", async () => {
  assert.match(kit, /^([A-Z2-7]{4}-){7}[A-Z2-7]{4}$/);
  const block = await encrypt(dek, { ok: true }, "dossier:u1");
  const typed = kit.toLowerCase().replaceAll("-", " ");
  assert.equal(isRecoveryKit(typed), true);
  assert.deepEqual(await decrypt(await unlockWithKit(vaultKey, typed), block, "dossier:u1"), {
    ok: true,
  });
  assert.equal(isRecoveryKit("ABCD-EFGH"), false);
  await assert.rejects(unlockWithKit(vaultKey, "A".repeat(32)));
});

test("réemballer : par le mot de passe actuel ou par le kit, les données restent lisibles", async () => {
  const block = await encrypt(dek, { n: 1 }, "dossier:u1");
  const rewrapped = await rewrapKey(
    vaultKey,
    { secret: SECRET },
    "nouvelle phrase bien plus longue",
  );
  await assert.rejects(unlockKey(rewrapped, SECRET));
  assert.deepEqual(
    await decrypt(
      await unlockKey(rewrapped, "nouvelle phrase bien plus longue"),
      block,
      "dossier:u1",
    ),
    { n: 1 },
  );
  const afterReset = await rewrapKey(rewrapped, { kit }, "troisième phrase après un oubli");
  assert.deepEqual(
    await decrypt(
      await unlockKey(afterReset, "troisième phrase après un oubli"),
      block,
      "dossier:u1",
    ),
    { n: 1 },
  );
  assert.equal(afterReset.recoveryWrappedKey, vaultKey.recoveryWrappedKey);
  await assert.rejects(rewrapKey(vaultKey, { secret: "mauvais secret de départ" }, "peu importe"));
});
