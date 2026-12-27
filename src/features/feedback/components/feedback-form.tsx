"use client";
import { useState } from "react";
import Link from "next/link";
import { AVIS_MAX } from "@/config/limits";

export function Avis() {
  const [message, setMessage] = useState("");
  const [etat, setEtat] = useState<"saisie" | "envoi" | "envoye">("saisie");
  const [erreur, setErreur] = useState("");

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setEtat("envoi");
    setErreur("");
    const rep = await fetch("/api/feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message }) }).catch(() => null);
    if (rep?.ok) return setEtat("envoye");
    setErreur((await rep?.json().catch(() => null))?.erreur ?? "L'envoi a échoué. Votre texte est toujours là, réessayez dans un instant.");
    setEtat("saisie");
  }

  if (etat === "envoye") {
    return <p role="status" className="text-[17px]">Merci, votre avis est envoyé. <Link href="/dossier" className="lien">Revenir à mon dossier</Link></p>;
  }
  return (
    <form onSubmit={envoyer} className="max-w-2xl">
      <label htmlFor="avis" className="text-sm font-medium">Votre avis</label>
      <textarea id="avis" required maxLength={AVIS_MAX} rows={8} value={message} onChange={(e) => setMessage(e.target.value)}
        aria-describedby="avis-aide" className="input mt-1.5 block h-auto resize-y py-3 leading-normal" />
      <p id="avis-aide" className="mt-2 text-sm text-muted">Envoyé par e-mail avec l’adresse de votre compte, pour pouvoir vous répondre. N’y mettez pas vos revenus.</p>
      {erreur && <p role="alert" className="mt-3 text-sm text-danger">{erreur}</p>}
      <button className="btn btn-primary mt-5" disabled={etat === "envoi"}>Envoyer</button>
    </form>
  );
}
