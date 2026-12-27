import { readMemberRequest } from "@/features/auth/member-request";
import { billingEnabled, withdraw } from "@/features/billing/billing";
import { emptyResponse, errorResponse } from "@/lib/api-response";

// Le membre renonce à son achat : noté, confirmé par e-mail et remboursé
export async function POST(req: Request) {
  const r = await readMemberRequest(req);
  if (r instanceof Response) return r;
  if (!billingEnabled) return emptyResponse(404);
  const done = await withdraw(r.userId);
  return done
    ? Response.json(done)
    : errorResponse(409, "Aucun achat à annuler, ou le délai est passé.");
}
