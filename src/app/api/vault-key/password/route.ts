import { APIError } from "better-auth/api";
import { auth } from "@/features/auth/auth";
import { lireRequete, reponse } from "@/features/auth/api-request";
import { enregistrerCle, schemaCle } from "@/features/vault/queries";

// Changement de mot de passe et nouvelle enveloppe de la clé dans la même requête : l'enveloppe n'est écrite
// que si Better Auth a accepté le changement (politique de mot de passe comprise, lib/auth.ts).
export async function POST(req: Request) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  const { currentPassword, newPassword } = r.corps;
  const c = r.corps.cle === undefined ? null : schemaCle.safeParse(r.corps.cle);
  if (typeof currentPassword !== "string" || typeof newPassword !== "string" || (c && !c.success)) return reponse(400, "Requête invalide.");
  try {
    // nextCookies (lib/auth.ts) pose le cookie de la nouvelle session
    await auth.api.changePassword({ headers: req.headers, body: { currentPassword, newPassword, revokeOtherSessions: true } });
  } catch (e) {
    if (!(e instanceof APIError)) throw e;
    return Response.json({ erreur: e.message, code: (e.body as { code?: string } | undefined)?.code }, { status: e.statusCode });
  }
  if (c?.success) await enregistrerCle(r.userId, c.data);
  return reponse(204);
}
