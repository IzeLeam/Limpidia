import { eq } from "drizzle-orm";

import { FEEDBACK_MAX_LENGTH } from "@/config/limits";
import { db } from "@/db";
import { user } from "@/db/auth-schema";
import { readMemberRequest } from "@/features/auth/member-request";
import { feedbackEnabled, sendFeedback } from "@/features/feedback/emails";
import { emptyResponse, errorResponse } from "@/lib/api-response";

// shortcut: compteur en mémoire, remis à zéro au redémarrage ; à mettre en base s'il y a un jour plusieurs serveurs
const envois = new Map<string, number[]>();
const PAR_HEURE = 5;

// L'avis d'un membre part par e-mail à CONTACT_MAIL_TO ; rien n'est gardé en base
export async function POST(req: Request) {
  const r = await readMemberRequest(req);
  if (r instanceof Response) return r;
  if (!feedbackEnabled) return errorResponse(404, "Les avis ne sont pas ouverts.");
  const { message } = r.body;
  if (typeof message !== "string" || !message.trim())
    return errorResponse(400, "Écrivez votre avis avant de l'envoyer.");
  if (message.length > FEEDBACK_MAX_LENGTH)
    return errorResponse(400, `Votre avis dépasse ${FEEDBACK_MAX_LENGTH} caractères.`);
  const recents = (envois.get(r.userId) ?? []).filter((t) => t > Date.now() - 3_600_000);
  if (recents.length >= PAR_HEURE)
    return errorResponse(429, "Vous avez déjà envoyé plusieurs avis. Réessayez dans une heure.");
  envois.set(r.userId, [...recents, Date.now()]);
  const [{ email }] = await db
    .select({ email: user.email })
    .from(user)
    .where(eq(user.id, r.userId));
  try {
    await sendFeedback(email, message.trim());
    return emptyResponse(204);
  } catch (e) {
    console.error("[mail] avis non envoyé", e);
    return errorResponse(
      502,
      "L'envoi a échoué. Votre texte est toujours là, réessayez dans un instant.",
    );
  }
}
