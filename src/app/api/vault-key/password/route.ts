import { APIError } from "better-auth/api";
import * as z from "zod";

import { auth } from "@/features/auth/auth";
import { readMemberRequest } from "@/features/auth/member-request";
import { replaceVaultKey, vaultKeySchema } from "@/features/vault/queries";
import { emptyResponse, errorResponse } from "@/lib/api-response";

const bodySchema = z.object({
  currentPassword: z.string(),
  newPassword: z.string(),
  /** The data key wrapped with the new password. Absent when the member has no vault yet. */
  vaultKey: vaultKeySchema.optional(),
});

/**
 * Password change and rewrapped key in the same request: the key is only written once Better Auth has accepted the
 * change, password policy included (features/auth/password-hook.ts).
 */
export async function POST(request: Request) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  const body = bodySchema.safeParse(member.body);
  if (!body.success) return errorResponse(400, "Requête invalide.");
  const { currentPassword, newPassword, vaultKey } = body.data;

  try {
    // The cookie of the new session is set by the nextCookies plugin (features/auth/auth.ts)
    await auth.api.changePassword({
      headers: request.headers,
      body: { currentPassword, newPassword, revokeOtherSessions: true },
    });
  } catch (error) {
    if (!(error instanceof APIError)) throw error;
    return Response.json(
      { error: error.message, code: error.body?.code },
      { status: error.statusCode },
    );
  }

  if (vaultKey) await replaceVaultKey(member.userId, vaultKey);
  return emptyResponse(204);
}
