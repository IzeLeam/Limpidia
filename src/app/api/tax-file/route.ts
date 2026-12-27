import { readMemberRequest } from "@/features/auth/member-request";
import { saveTaxFile } from "@/features/tax-file/queries";
import { isCiphertext } from "@/features/vault/ciphertext";
import { emptyResponse, errorResponse } from "@/lib/api-response";

export async function PUT(request: Request) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  if (!isCiphertext(member.body.ciphertext)) return errorResponse(400, "Dossier manquant.");
  await saveTaxFile(member.userId, member.body.ciphertext);
  return emptyResponse(204);
}
