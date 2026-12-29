import { getSession } from "@/features/auth/session";
import { hasPlusAccess } from "@/features/billing/purchases";
import { errorResponse } from "@/lib/api-response";

/** Asked by the extension before it offers to fill in the simulator. */
export async function GET() {
  const session = await getSession();
  if (!session) return errorResponse(401, "Session expirée : reconnectez-vous.");
  return Response.json({ hasAccess: await hasPlusAccess(session.user.id) });
}
