import { FEEDBACK_MAX_LENGTH } from "@/config/limits";
import { readMemberRequest } from "@/features/auth/member-request";
import { getUserEmail } from "@/features/auth/user-email";
import { feedbackEnabled, sendFeedback } from "@/features/feedback/emails";
import { takeFeedbackSlot } from "@/features/feedback/rate-limit";
import { emptyResponse, errorResponse } from "@/lib/api-response";

/** A member's feedback leaves by email to CONTACT_MAIL_TO. Nothing is kept in the database. */
export async function POST(request: Request) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  if (!feedbackEnabled) return errorResponse(404, "Les avis ne sont pas ouverts.");
  const { message } = member.body;
  if (typeof message !== "string" || !message.trim())
    return errorResponse(400, "Écrivez votre avis avant de l'envoyer.");
  if (message.length > FEEDBACK_MAX_LENGTH)
    return errorResponse(400, `Votre avis dépasse ${FEEDBACK_MAX_LENGTH} caractères.`);
  if (!takeFeedbackSlot(member.userId))
    return errorResponse(429, "Vous avez déjà envoyé plusieurs avis. Réessayez dans une heure.");
  const email = await getUserEmail(member.userId);
  try {
    await sendFeedback(email, message.trim());
    return emptyResponse(204);
  } catch (error) {
    console.error("[mail] feedback not sent", error);
    return errorResponse(
      502,
      "L'envoi a échoué. Votre texte est toujours là, réessayez dans un instant.",
    );
  }
}
