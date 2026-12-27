import { auth } from "./auth";

const MAX_BODY_SIZE = 64 * 1024;

export const answerText = (status: number, error?: string) =>
  error ? Response.json({ error }, { status }) : new Response(null, { status });

// Utilisateur de la session et corps JSON de la requête. Refuse les requêtes venues d'un autre site
// (en plus des cookies SameSite=Lax), sans session, ou trop volumineuses.
export async function readRequest(req: Request): Promise<{ userId: string; body: Record<string, unknown> } | Response> {
  const origin = req.headers.get("origin");
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== req.headers.get("host"))) return answerText(403, "Origine refusée.");
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return answerText(401, "Session expirée : reconnectez-vous.");
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_SIZE) return answerText(413, "Requête trop volumineuse.");
  const text = await req.text();
  if (text.length > MAX_BODY_SIZE) return answerText(413, "Requête trop volumineuse.");
  try {
    const body = text ? JSON.parse(text) : {};
    if (!body || typeof body !== "object" || Array.isArray(body)) return answerText(400, "Requête invalide.");
    return { userId: session.user.id, body };
  } catch {
    return answerText(400, "Requête invalide.");
  }
}
