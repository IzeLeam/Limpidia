import { FREE_SCENARIOS, MAX_SCENARIOS } from "@/config/limits";
import { readMemberRequest } from "@/features/auth/member-request";
import { hasPlusAccess } from "@/features/billing/purchases";
import { createScenario } from "@/features/scenarios/queries";
import { isCiphertext } from "@/features/vault/ciphertext";
import { errorResponse } from "@/lib/api-response";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export async function POST(request: Request) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  const { id, ciphertext } = member.body;
  if (typeof id !== "string" || !UUID.test(id) || !isCiphertext(ciphertext))
    return errorResponse(400, "Requête invalide.");
  const hasPlus = await hasPlusAccess(member.userId);
  const limit = hasPlus ? MAX_SCENARIOS : FREE_SCENARIOS;
  const result = await createScenario(member.userId, id, ciphertext, limit);
  if (result === "limit-reached" && !hasPlus)
    return errorResponse(402, "Passez à Plus pour créer une autre comparaison.");
  if (result === "limit-reached")
    return errorResponse(
      409,
      `Limite de ${MAX_SCENARIOS} comparaisons atteinte : supprimez-en une.`,
    );
  if (result === "id-taken") return errorResponse(409, "Création impossible. Réessayez.");
  return Response.json({ id }, { status: 201 });
}
