"use client";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/input";
import { TextLink } from "@/components/ui/text-link";
import { FEEDBACK_MAX_LENGTH } from "@/config/limits";
import { callApi, messageOf } from "@/lib/api-client";

const FALLBACK = "L'envoi a échoué. Votre texte est toujours là, réessayez dans un instant.";

export function FeedbackForm() {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"editing" | "sending" | "sent">("editing");
  const [error, setError] = useState("");

  async function send(event: FormEvent) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    try {
      await callApi("/api/feedback", { method: "POST", body: { message }, fallback: FALLBACK });
      setStatus("sent");
    } catch (caught) {
      setError(messageOf(caught, FALLBACK));
      setStatus("editing");
    }
  }

  if (status === "sent") {
    return (
      <p role="status" className="text-lg">
        Merci, votre avis est envoyé. <TextLink href="/dossier">Revenir à mon dossier</TextLink>
      </p>
    );
  }
  return (
    <form onSubmit={send} className="max-w-2xl">
      <label htmlFor="feedback" className="text-sm font-medium">
        Votre avis
      </label>
      <Textarea
        id="feedback"
        required
        maxLength={FEEDBACK_MAX_LENGTH}
        rows={8}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        aria-describedby="feedback-hint"
        className="mt-1.5"
      />
      <p id="feedback-hint" className="mt-2 text-sm text-muted">
        Envoyé par e-mail avec l’adresse de votre compte, pour pouvoir vous répondre. N’y mettez pas
        vos revenus.
      </p>
      <FormError className="mt-3">{error}</FormError>
      <Button variant="primary" className="mt-5" disabled={status === "sending"}>
        Envoyer
      </Button>
    </form>
  );
}
