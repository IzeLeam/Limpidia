import { readRequest, answerText } from "@/features/auth/api-request";
import { hasPlusAccess } from "@/features/billing/billing";
import { MAX_SCENARIOS, isCiphertext, createScenario } from "@/features/vault/queries";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export async function POST(req: Request) {
  const r = await readRequest(req);
  if (r instanceof Response) return r;
  const { id, ciphertext } = r.body;
  if (typeof id !== "string" || !UUID.test(id) || !isCiphertext(ciphertext)) return answerText(400, "Requête invalide.");
  if (!(await hasPlusAccess(r.userId))) return answerText(402, "Passez à Plus pour créer une comparaison.");
  const result = await createScenario(r.userId, id, ciphertext);
  if (result === "limit-reached") return answerText(409, `Limite de ${MAX_SCENARIOS} comparaisons atteinte : supprimez-en une.`);
  if (result === "id-taken") return answerText(409, "Création impossible. Réessayez.");
  return Response.json({ id }, { status: 201 });
}
