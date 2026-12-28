import { readMemberRequest } from "@/features/auth/member-request";
import { deleteVault, getVaultKey, saveVaultKey, vaultKeySchema } from "@/features/vault/queries";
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

/** A new key, or the same one wrapped again after it was opened with the recovery kit. */
export async function PUT(request: Request) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  const vaultKey = vaultKeySchema.safeParse(member.body);
  if (!vaultKey.success) return errorResponse(400, "Requête invalide.");
  await saveVaultKey(member.userId, vaultKey.data);
  return emptyResponse(204);
}

/** Starting over: deletes the key, the tax file and the scenarios. */
export async function DELETE(request: Request) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  await deleteVault(member.userId);
  return emptyResponse(204);
}
