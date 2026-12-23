"use client";
import { useState } from "react";

// Mène à la page de paiement Stripe ; aucune donnée bancaire ne passe par le site
export function Acheter() {
  const [pending, setPending] = useState(false);
  const [erreur, setErreur] = useState("");

  async function payer() {
    setPending(true);
    setErreur("");
    const rep = await fetch("/api/paiement", { method: "POST" }).catch(() => null);
    const corps = await rep?.json().catch(() => null);
    if (rep?.ok && corps?.url) return location.assign(corps.url);
    setPending(false);
    setErreur(corps?.erreur ?? "Le paiement ne répond pas. Réessayez dans un instant.");
  }

  return (
    <>
      <button type="button" className="btn" disabled={pending} onClick={payer}>Passer à Plus</button>
      {erreur && <p role="alert" className="erreur">{erreur}</p>}
    </>
  );
}
