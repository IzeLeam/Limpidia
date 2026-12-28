import { readMemberRequest } from "@/features/auth/member-request";
import { saveTaxFile } from "@/features/tax-file/queries";
import { CHANGED_ELSEWHERE, savedBlockSchema } from "@/features/vault/ciphertext";
import { emptyResponse, errorResponse } from "@/lib/api-response";

export async function PUT(request: Request) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  const { success, data } = savedBlockSchema.safeParse(member.body);
  if (!success) return errorResponse(400, "Dossier manquant.");
  return (await saveTaxFile(member.userId, data.ciphertext, data.replaces))
    ? emptyResponse(204)
    : errorResponse(409, CHANGED_ELSEWHERE);
}
