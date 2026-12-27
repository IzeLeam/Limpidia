import { MAX_SCENARIOS } from "@/config/limits";
import { readMemberRequest } from "@/features/auth/member-request";
import { hasPlusAccess } from "@/features/billing/billing";
import { createScenario } from "@/features/scenarios/queries";
import { isCiphertext } from "@/features/vault/ciphertext";
import { errorResponse } from "@/lib/api-response";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export async function POST(req: Request) {
  const r = await readMemberRequest(req);
  if (r instanceof Response) return r;
  const { id, ciphertext } = r.body;
  if (typeof id !== "string" || !UUID.test(id) || !isCiphertext(ciphertext))
    return errorResponse(400, "Requête invalide.");
  if (!(await hasPlusAccess(r.userId)))
    return errorResponse(402, "Passez à Plus pour créer une comparaison.");
  const result = await createScenario(r.userId, id, ciphertext);
  if (result === "limit-reached")
    return errorResponse(
      409,
      `Limite de ${MAX_SCENARIOS} comparaisons atteinte : supprimez-en une.`,
    );
  if (result === "id-taken") return errorResponse(409, "Création impossible. Réessayez.");
  return Response.json({ id }, { status: 201 });
}
