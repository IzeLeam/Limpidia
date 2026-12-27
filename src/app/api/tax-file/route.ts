import { readRequest, answerText } from "@/features/auth/api-request";
import { isCiphertext, saveTaxFile } from "@/features/vault/queries";

export async function PUT(req: Request) {
  const r = await readRequest(req);
  if (r instanceof Response) return r;
  if (!isCiphertext(r.body.ciphertext)) return answerText(400, "Dossier manquant.");
  await saveTaxFile(r.userId, r.body.ciphertext);
  return answerText(204);
}
