import { readMemberRequest } from "@/features/auth/member-request";
import { saveVaultKey, getVaultKey, vaultKeySchema, deleteVault } from "@/features/vault/queries";
import { emptyResponse, errorResponse } from "@/lib/api-response";

// L'enveloppe de la clé du membre (null s'il n'en a pas encore) ; userId : sous quel nom la garder dans le navigateur
export async function GET(req: Request) {
  const r = await readMemberRequest(req);
  if (r instanceof Response) return r;
  return Response.json({ userId: r.userId, vaultKey: await getVaultKey(r.userId) });
}

// Création, ou nouvelle enveloppe après une ouverture par le kit de secours
export async function PUT(req: Request) {
  const r = await readMemberRequest(req);
  if (r instanceof Response) return r;
  const c = vaultKeySchema.safeParse(r.body);
  if (!c.success) return errorResponse(400, "Requête invalide.");
  await saveVaultKey(r.userId, c.data);
  return emptyResponse(204);
}

// Repartir de zéro : supprime la clé, le dossier et les comparaisons
export async function DELETE(req: Request) {
  const r = await readMemberRequest(req);
  if (r instanceof Response) return r;
  await deleteVault(r.userId);
  return emptyResponse(204);
}
