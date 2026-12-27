import { APIError } from "better-auth/api";

import { auth } from "@/features/auth/auth";
import { readMemberRequest } from "@/features/auth/member-request";
import { saveVaultKey, vaultKeySchema } from "@/features/vault/queries";
import { emptyResponse, errorResponse } from "@/lib/api-response";

// Changement de mot de passe et nouvelle enveloppe de la clé dans la même requête : l'enveloppe n'est écrite
// que si Better Auth a accepté le changement (politique de mot de passe comprise, lib/auth.ts).
export async function POST(req: Request) {
  const r = await readMemberRequest(req);
  if (r instanceof Response) return r;
  const { currentPassword, newPassword } = r.body;
  const c = r.body.vaultKey === undefined ? null : vaultKeySchema.safeParse(r.body.vaultKey);
  if (typeof currentPassword !== "string" || typeof newPassword !== "string" || (c && !c.success))
    return errorResponse(400, "Requête invalide.");
  try {
    // nextCookies (lib/auth.ts) pose le cookie de la nouvelle session
    await auth.api.changePassword({
      headers: req.headers,
      body: { currentPassword, newPassword, revokeOtherSessions: true },
    });
  } catch (e) {
    if (!(e instanceof APIError)) throw e;
    return Response.json(
      { error: e.message, code: (e.body as { code?: string } | undefined)?.code },
      { status: e.statusCode },
    );
  }
  if (c?.success) await saveVaultKey(r.userId, c.data);
  return emptyResponse(204);
}
