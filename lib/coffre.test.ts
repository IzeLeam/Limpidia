import { test } from "node:test";
import assert from "node:assert/strict";
import { chiffrer, creerCoffre, dechiffrer, kitValide, ouvrir, ouvrirAvecKit, reemballer } from "./coffre.ts";

const SECRET = "velvet orbit cactus lantern";
const { cle, kit, dek } = await creerCoffre(SECRET);

test("le secret ouvre la clé, un autre secret non ; le serveur ne voit rien de lisible", async () => {
  const bloc = await chiffrer(dek, { "1AJ": "42000" }, "dossier:u1");
  assert.equal(bloc.includes("42000"), false);
  assert.notEqual(bloc, await chiffrer(dek, { "1AJ": "42000" }, "dossier:u1"));
  assert.deepEqual(await dechiffrer(await ouvrir(cle, SECRET), bloc, "dossier:u1"), { "1AJ": "42000" });
  await assert.rejects(ouvrir(cle, "autre phrase tout aussi longue"));
  assert.equal(JSON.stringify(cle).includes(SECRET), false);
});

test("la clé rendue n'est pas extractible", async () => {
  assert.equal(dek.extractable, false);
  assert.equal((await ouvrir(cle, SECRET)).extractable, false);
});

test("un bloc ne s'ouvre pas dans un autre contexte ni s'il est altéré", async () => {
  const bloc = await chiffrer(dek, { x: 1 }, "comparaison:u1:a");
  await assert.rejects(dechiffrer(dek, bloc, "comparaison:u2:a"));
  await assert.rejects(dechiffrer(dek, bloc, "comparaison:u1:b"));
  const [v, iv] = bloc.split(".");
  await assert.rejects(dechiffrer(dek, [v, iv, btoa("autre chose")].join("."), "comparaison:u1:a"));
  await assert.rejects(dechiffrer(dek, "v1.a.b.c", "comparaison:u1:a"));
});

test("le kit de secours ouvre la clé, saisi avec espaces et minuscules", async () => {
  assert.match(kit, /^([A-Z2-7]{4}-){7}[A-Z2-7]{4}$/);
  const bloc = await chiffrer(dek, { ok: true }, "dossier:u1");
  const saisi = kit.toLowerCase().replaceAll("-", " ");
  assert.equal(kitValide(saisi), true);
  assert.deepEqual(await dechiffrer(await ouvrirAvecKit(cle, saisi), bloc, "dossier:u1"), { ok: true });
  assert.equal(kitValide("ABCD-EFGH"), false);
  await assert.rejects(ouvrirAvecKit(cle, "A".repeat(32)));
});

test("réemballer : par le mot de passe actuel ou par le kit, les données restent lisibles", async () => {
  const bloc = await chiffrer(dek, { n: 1 }, "dossier:u1");
  const changee = await reemballer(cle, { secret: SECRET }, "nouvelle phrase bien plus longue");
  await assert.rejects(ouvrir(changee, SECRET));
  assert.deepEqual(await dechiffrer(await ouvrir(changee, "nouvelle phrase bien plus longue"), bloc, "dossier:u1"), { n: 1 });
  const apresOubli = await reemballer(changee, { kit }, "troisième phrase après un oubli");
  assert.deepEqual(await dechiffrer(await ouvrir(apresOubli, "troisième phrase après un oubli"), bloc, "dossier:u1"), { n: 1 });
  assert.equal(apresOubli.enveloppeSecours, cle.enveloppeSecours);
  await assert.rejects(reemballer(cle, { secret: "mauvais secret de départ" }, "peu importe"));
});
