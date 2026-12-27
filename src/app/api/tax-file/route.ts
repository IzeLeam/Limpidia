import { readMemberRequest } from "@/features/auth/member-request";
import { saveTaxFile } from "@/features/tax-file/queries";
import { isCiphertext } from "@/features/vault/ciphertext";
import { emptyResponse, errorResponse } from "@/lib/api-response";

export async function PUT(req: Request) {
  const r = await readMemberRequest(req);
  if (r instanceof Response) return r;
  if (!isCiphertext(r.body.ciphertext)) return errorResponse(400, "Dossier manquant.");
  await saveTaxFile(r.userId, r.body.ciphertext);
  return emptyResponse(204);
}
