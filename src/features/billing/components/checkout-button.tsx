"use client";
import { useState } from "react";

import { UpgradeLabel } from "./plus-plan";

// Mène à la page de paiement Stripe ; aucune donnée bancaire ne passe par le site
// remise : celle du prix de lancement qui vient d'être affiché, s'il en reste
export function CheckoutButton({ discount }: { discount?: number }) {
  const [pending, setPending] = useState(false);
  const [error, setErreur] = useState("");

  async function pay() {
    setPending(true);
    setErreur("");
    const rep = await fetch("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ earlySupporter: !!discount }),
    }).catch(() => null);
    const body = await rep?.json().catch(() => null);
    if (rep?.ok && body?.url) return location.assign(body.url);
    setPending(false);
    setErreur(body?.error ?? "Le paiement ne répond pas. Réessayez dans un instant.");
  }

  return (
    <>
      <button type="button" className="btn" disabled={pending} onClick={pay}>
        <UpgradeLabel discount={discount} />
      </button>
      {error && (
        <p role="alert" className="erreur">
          {error}
        </p>
      )}
    </>
  );
}
