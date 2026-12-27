import { readRequest, answerText } from "@/features/auth/api-request";
import { isCiphertext, updateScenario, deleteScenario } from "@/features/vault/queries";

export async function PATCH(req: Request, ctx: RouteContext<"/api/scenarios/[id]">) {
  const r = await readRequest(req);
  if (r instanceof Response) return r;
  const { id } = await ctx.params;
  if (!isCiphertext(r.body.ciphertext)) return answerText(400, "Requête invalide.");
  return (await updateScenario(r.userId, id, r.body.ciphertext)) ? answerText(204) : answerText(404, "Comparaison introuvable.");
}

export async function DELETE(req: Request, ctx: RouteContext<"/api/scenarios/[id]">) {
  const r = await readRequest(req);
  if (r instanceof Response) return r;
  const { id } = await ctx.params;
  return (await deleteScenario(r.userId, id)) ? answerText(204) : answerText(404, "Comparaison introuvable.");
}
