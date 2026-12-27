import { readRequest, answerText } from "@/features/auth/api-request";
import { billingEnabled, withdraw } from "@/features/billing/billing";

// Le membre renonce à son achat : noté, confirmé par e-mail et remboursé
export async function POST(req: Request) {
  const r = await readRequest(req);
  if (r instanceof Response) return r;
  if (!billingEnabled) return answerText(404);
  const done = await withdraw(r.userId);
  return done ? Response.json(done) : answerText(409, "Aucun achat à annuler, ou le délai est passé.");
}
