import { lireRequete, reponse } from "@/features/auth/api-request";
import { enregistrerCle, lireCle, schemaCle, supprimerCoffre } from "@/features/vault/queries";

// L'enveloppe de la clé du membre (null s'il n'en a pas encore) ; userId : sous quel nom la garder dans le navigateur
export async function GET(req: Request) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  return Response.json({ userId: r.userId, cle: await lireCle(r.userId) });
}

// Création, ou nouvelle enveloppe après une ouverture par le kit de secours
export async function PUT(req: Request) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  const c = schemaCle.safeParse(r.corps);
  if (!c.success) return reponse(400, "Requête invalide.");
  await enregistrerCle(r.userId, c.data);
  return reponse(204);
}

// Repartir de zéro : supprime la clé, le dossier et les comparaisons
export async function DELETE(req: Request) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  await supprimerCoffre(r.userId);
  return reponse(204);
}
