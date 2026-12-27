import { readMemberRequest } from "@/features/auth/member-request";
import { updateScenario, deleteScenario } from "@/features/scenarios/queries";
import { isCiphertext } from "@/features/vault/ciphertext";
import { emptyResponse, errorResponse } from "@/lib/api-response";

export async function PATCH(req: Request, ctx: RouteContext<"/api/scenarios/[id]">) {
  const r = await readMemberRequest(req);
  if (r instanceof Response) return r;
  const { id } = await ctx.params;
  if (!isCiphertext(r.body.ciphertext)) return errorResponse(400, "Requête invalide.");
  return (await updateScenario(r.userId, id, r.body.ciphertext))
    ? emptyResponse(204)
    : errorResponse(404, "Comparaison introuvable.");
}

export async function DELETE(req: Request, ctx: RouteContext<"/api/scenarios/[id]">) {
  const r = await readMemberRequest(req);
  if (r instanceof Response) return r;
  const { id } = await ctx.params;
  return (await deleteScenario(r.userId, id))
    ? emptyResponse(204)
    : errorResponse(404, "Comparaison introuvable.");
}
