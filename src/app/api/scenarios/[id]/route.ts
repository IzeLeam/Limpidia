import { readMemberRequest } from "@/features/auth/member-request";
import { deleteScenario, getScenario, updateScenario } from "@/features/scenarios/queries";
import { CHANGED_ELSEWHERE, savedBlockSchema } from "@/features/vault/ciphertext";
import { emptyResponse, errorResponse } from "@/lib/api-response";

export async function PATCH(request: Request, { params }: RouteContext<"/api/scenarios/[id]">) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  const { id } = await params;
  const { success, data } = savedBlockSchema.safeParse(member.body);
  if (!success) return errorResponse(400, "Requête invalide.");
  if (await updateScenario(member.userId, id, data.ciphertext, data.replaces))
    return emptyResponse(204);
  return (await getScenario(member.userId, id))
    ? errorResponse(409, CHANGED_ELSEWHERE)
    : errorResponse(404, "Comparaison introuvable.");
}

export async function DELETE(request: Request, { params }: RouteContext<"/api/scenarios/[id]">) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  const { id } = await params;
  return (await deleteScenario(member.userId, id))
    ? emptyResponse(204)
    : errorResponse(404, "Comparaison introuvable.");
}
