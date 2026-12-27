import { errorResponse } from "@/lib/api-response";

import { auth } from "./auth";

const MAX_BODY_SIZE = 64 * 1024;

type MemberRequest = { userId: string; body: Record<string, unknown> };

/**
 * Entry point of every API route used by a member: their session and the JSON body, or the refusal to
 * return as is. On top of the SameSite=Lax cookies, refuses requests coming from another site.
 */
export async function readMemberRequest(request: Request): Promise<MemberRequest | Response> {
  if (isCrossOrigin(request)) return errorResponse(403, "Origine refusée.");
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return errorResponse(401, "Session expirée : reconnectez-vous.");
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_SIZE)
    return errorResponse(413, "Requête trop volumineuse.");
  const text = await request.text();
  if (text.length > MAX_BODY_SIZE) return errorResponse(413, "Requête trop volumineuse.");
  const body = text ? parseObject(text) : {};
  return body ? { userId: session.user.id, body } : errorResponse(400, "Requête invalide.");
}

function isCrossOrigin({ headers }: Request) {
  const origin = headers.get("origin");
  return !!origin && (!URL.canParse(origin) || new URL(origin).host !== headers.get("host"));
}

function parseObject(text: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(text);
    return value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}
