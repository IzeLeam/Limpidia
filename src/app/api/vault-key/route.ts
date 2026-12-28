import { auth } from "@/features/auth/auth";
import { readMemberRequest } from "@/features/auth/member-request";
import {
  addVaultKey,
  deleteVault,
  getVaultKey,
  replaceVaultKey,
  vaultKeySchema,
} from "@/features/vault/queries";
import { emptyResponse, errorResponse } from "@/lib/api-response";

/** The member's wrapped key (null before the first visit); `userId`: the name under which the browser keeps it. */
export async function GET(request: Request) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  return Response.json({
    userId: member.userId,
    vaultKey: await getVaultKey(member.userId),
  });
}

/** The first key. Refused when there is one already: two tabs cannot each create their own. */
export async function POST(request: Request) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  const vaultKey = vaultKeySchema.safeParse(member.body);
  if (!vaultKey.success) return errorResponse(400, "Requête invalide.");
  return (await addVaultKey(member.userId, vaultKey.data))
    ? emptyResponse(204)
    : errorResponse(409, "Vos données sont déjà protégées. Rechargez la page pour les ouvrir.");
}

/** The same key wrapped again, after it was opened with the recovery kit. */
export async function PUT(request: Request) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  const vaultKey = vaultKeySchema.safeParse(member.body);
  if (!vaultKey.success) return errorResponse(400, "Requête invalide.");
  return (await replaceVaultKey(member.userId, vaultKey.data))
    ? emptyResponse(204)
    : errorResponse(409, "Vos données ne sont pas encore protégées. Rechargez la page.");
}

/**
 * Starting over: deletes the key, the tax file and the scenarios. The other devices are signed out first: the sign-in
 * page erases the old key they hold, which would encrypt data that nothing can open any more.
 */
export async function DELETE(request: Request) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  await auth.api.revokeOtherSessions({ headers: request.headers });
  await deleteVault(member.userId);
  return emptyResponse(204);
}
