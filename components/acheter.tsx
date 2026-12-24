"use client";
import { useState } from "react";
import { PasserAPlus } from "@/components/formule-plus";

// Mène à la page de paiement Stripe ; aucune donnée bancaire ne passe par le site
// remise : celle du prix de lancement qui vient d'être affiché, s'il en reste
export function Acheter({ remise }: { remise?: number }) {
  const [pending, setPending] = useState(false);
  const [erreur, setErreur] = useState("");

  async function payer() {
    setPending(true);
    setErreur("");
    const rep = await fetch("/api/paiement", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ soutien: !!remise }) }).catch(() => null);
    const corps = await rep?.json().catch(() => null);
    if (rep?.ok && corps?.url) return location.assign(corps.url);
    setPending(false);
    setErreur(corps?.erreur ?? "Le paiement ne répond pas. Réessayez dans un instant.");
  }

  return (
    <>
      <button type="button" className="btn" disabled={pending} onClick={payer}><PasserAPlus remise={remise} /></button>
      {erreur && <p role="alert" className="erreur">{erreur}</p>}
    </>
  );
}
