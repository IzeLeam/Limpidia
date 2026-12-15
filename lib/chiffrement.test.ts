import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";

process.env.DATA_ENCRYPTION_KEY = randomBytes(32).toString("base64");
const { chiffrer, dechiffrer } = await import("./chiffrement.ts");

test("aller-retour, et un chiffré différent à chaque fois", () => {
  const donnees = { "1AJ": "42000", "2OP": true };
  const a = chiffrer(donnees, "dossier:u1");
  assert.notEqual(a, chiffrer(donnees, "dossier:u1"));
  assert.equal(a.includes("42000"), false);
  assert.deepEqual(dechiffrer(a, "dossier:u1"), donnees);
});

test("un chiffré ne s'ouvre pas pour un autre utilisateur ni s'il est altéré", () => {
  const a = chiffrer({ x: 1 }, "dossier:u1");
  assert.throws(() => dechiffrer(a, "dossier:u2"));
  const morceaux = a.split(".");
  morceaux[3] = Buffer.from("autre chose").toString("base64");
  assert.throws(() => dechiffrer(morceaux.join("."), "dossier:u1"));
});
