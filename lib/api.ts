import { auth } from "@/lib/auth";

const TAILLE_MAX = 64 * 1024;

export const reponse = (status: number, erreur?: string) =>
  erreur ? Response.json({ erreur }, { status }) : new Response(null, { status });

// Utilisateur de la session et corps JSON de la requête. Refuse les requêtes venues d'un autre site
// (en plus des cookies SameSite=Lax), sans session, ou trop volumineuses.
export async function lireRequete(req: Request): Promise<{ userId: string; corps: Record<string, unknown> } | Response> {
  const origin = req.headers.get("origin");
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== req.headers.get("host"))) return reponse(403, "Origine refusée.");
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return reponse(401, "Session expirée : reconnectez-vous.");
  if (Number(req.headers.get("content-length") ?? 0) > TAILLE_MAX) return reponse(413, "Requête trop volumineuse.");
  const texte = await req.text();
  if (texte.length > TAILLE_MAX) return reponse(413, "Requête trop volumineuse.");
  try {
    const corps = texte ? JSON.parse(texte) : {};
    if (!corps || typeof corps !== "object" || Array.isArray(corps)) return reponse(400, "Requête invalide.");
    return { userId: session.user.id, corps };
  } catch {
    return reponse(400, "Requête invalide.");
  }
}
