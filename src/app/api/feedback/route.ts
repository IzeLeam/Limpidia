import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/auth-schema";
import { lireRequete, reponse } from "@/features/auth/api-request";
import { AVIS_MAX } from "@/config/limits";
import { avisActifs, envoyerAvis } from "@/features/billing/emails";

// shortcut: compteur en mémoire, remis à zéro au redémarrage ; à mettre en base s'il y a un jour plusieurs serveurs
const envois = new Map<string, number[]>();
const PAR_HEURE = 5;

// L'avis d'un membre part par e-mail à CONTACT_MAIL_TO ; rien n'est gardé en base
export async function POST(req: Request) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  if (!avisActifs) return reponse(404, "Les avis ne sont pas ouverts.");
  const { message } = r.corps;
  if (typeof message !== "string" || !message.trim()) return reponse(400, "Écrivez votre avis avant de l'envoyer.");
  if (message.length > AVIS_MAX) return reponse(400, `Votre avis dépasse ${AVIS_MAX} caractères.`);
  const recents = (envois.get(r.userId) ?? []).filter((t) => t > Date.now() - 3_600_000);
  if (recents.length >= PAR_HEURE) return reponse(429, "Vous avez déjà envoyé plusieurs avis. Réessayez dans une heure.");
  envois.set(r.userId, [...recents, Date.now()]);
  const [{ email }] = await db.select({ email: user.email }).from(user).where(eq(user.id, r.userId));
  try {
    await envoyerAvis(email, message.trim());
    return reponse(204);
  } catch (e) {
    console.error("[mail] avis non envoyé", e);
    return reponse(502, "L'envoi a échoué. Votre texte est toujours là, réessayez dans un instant.");
  }
}
