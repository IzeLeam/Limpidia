"use client";
import Link from "next/link";
import { useState } from "react";

import { FEEDBACK_MAX_LENGTH } from "@/config/limits";

export function FeedbackForm() {
  const [message, setMessage] = useState("");
  const [status, setEtat] = useState<"saisie" | "envoi" | "envoye">("saisie");
  const [error, setErreur] = useState("");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setEtat("envoi");
    setErreur("");
    const rep = await fetch("/api/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message }),
    }).catch(() => null);
    if (rep?.ok) return setEtat("envoye");
    setErreur(
      (await rep?.json().catch(() => null))?.error ??
        "L'envoi a échoué. Votre texte est toujours là, réessayez dans un instant.",
    );
    setEtat("saisie");
  }

  if (status === "envoye") {
    return (
      <p role="status" className="text-[17px]">
        Merci, votre avis est envoyé.{" "}
        <Link href="/dossier" className="text-link">
          Revenir à mon dossier
        </Link>
      </p>
    );
  }
  return (
    <form onSubmit={send} className="max-w-2xl">
      <label htmlFor="avis" className="text-sm font-medium">
        Votre avis
      </label>
      <textarea
        id="avis"
        required
        maxLength={FEEDBACK_MAX_LENGTH}
        rows={8}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        aria-describedby="avis-aide"
        className="input mt-1.5 block h-auto resize-y py-3 leading-normal"
      />
      <p id="avis-aide" className="mt-2 text-sm text-muted">
        Envoyé par e-mail avec l’adresse de votre compte, pour pouvoir vous répondre. N’y mettez pas
        vos revenus.
      </p>
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <button className="btn btn-primary mt-5" disabled={status === "envoi"}>
        Envoyer
      </button>
    </form>
  );
}
