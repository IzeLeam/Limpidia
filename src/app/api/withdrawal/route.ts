import { readMemberRequest } from "@/features/auth/member-request";
import { billingEnabled } from "@/features/billing/config";
import { withdraw } from "@/features/billing/withdrawal";
import { emptyResponse, errorResponse } from "@/lib/api-response";

/** The member withdraws from their purchase: recorded, refunded and confirmed by email. */
export async function POST(request: Request) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  if (!billingEnabled) return emptyResponse(404);
  const withdrawal = await withdraw(member.userId);
  return withdrawal
    ? Response.json(withdrawal)
    : errorResponse(409, "Aucun achat à annuler, ou le délai est passé.");
}
