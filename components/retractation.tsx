"use client";
import { useState } from "react";
import Link from "next/link";

export function Retractation({ nom, email, contrat, achete }: { nom: string; email: string; contrat: string; achete: string }) {
  const [pending, setPending] = useState(false);
  const [erreur, setErreur] = useState("");
  const [fait, setFait] = useState<{ le: string; rembourse: boolean } | null>(null);

  async function confirmer() {
    setPending(true);
    setErreur("");
    const rep = await fetch("/api/retractation", { method: "POST" }).catch(() => null);
    const corps = await rep?.json().catch(() => null);
    if (rep?.ok) return setFait(corps);
    setPending(false);
    setErreur(corps?.erreur ?? "La demande n'est pas partie. Réessayez dans un instant.");
  }

  if (fait) {
    return (
      <div role="status" className="max-w-[60ch] text-[17px]">
        <p>
          Votre rétractation est enregistrée, le {new Date(fait.le).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris" })}.
          {fait.rembourse ? " Le remboursement est lancé, il arrive sur votre carte sous quelques jours." : " Le remboursement suivra sous 14 jours au plus."}
        </p>
        <p className="mt-3">Votre dossier reste gratuit. <Link href="/dossier" className="lien">Revenir à mon dossier</Link></p>
      </div>
    );
  }
  return (
    <div className="max-w-2xl">
      <dl className="divide-y divide-line border-y border-rule">
        {[["Contrat", contrat], ["Acheté le", achete], ["Nom", nom], ["Confirmation envoyée à", email]].map(([k, v]) => (
          <div key={k} className="flex flex-wrap items-center justify-between gap-x-4 py-4 text-[15px]"><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>
        ))}
      </dl>
      <p className="mt-6 text-[17px]">Vous serez remboursé en totalité et Plus se refermera. Votre dossier et vos comparaisons restent dans votre compte.</p>
      {erreur && <p role="alert" className="mt-3 text-sm text-danger">{erreur}</p>}
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" disabled={pending} onClick={confirmer}>Confirmer la rétractation</button>
        <Link href="/compte" className="btn">Garder Plus</Link>
      </div>
    </div>
  );
}
