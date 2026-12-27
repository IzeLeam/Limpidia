import { readMemberRequest } from "@/features/auth/member-request";
import { updateScenario, deleteScenario } from "@/features/scenarios/queries";
import { isCiphertext } from "@/features/vault/ciphertext";
import { emptyResponse, errorResponse } from "@/lib/api-response";

export async function PATCH(request: Request, { params }: RouteContext<"/api/scenarios/[id]">) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  const { id } = await params;
  if (!isCiphertext(member.body.ciphertext)) return errorResponse(400, "Requête invalide.");
  return (await updateScenario(member.userId, id, member.body.ciphertext))
    ? emptyResponse(204)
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
