"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeChoix } from "@/components/theme-toggle";

const LIGNE = "flex h-11 w-full cursor-pointer items-center rounded-[3px] px-3 text-left text-[15px] transition-colors hover:bg-(--accent-wash) focus-visible:outline-2 focus-visible:outline-sage";

// Tout ce qui touche à la personne : sa formule, son compte, l'apparence, la déconnexion.
// formule : null quand le paiement est éteint.
export function MenuCompte({ nom, email, admin, formule, avis }: { nom: string; email: string; admin: boolean; formule: "Gratuit" | "Plus" | null; avis: boolean }) {
  const [ouvert, setOuvert] = useState(false);
  const zone = useRef<HTMLDivElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const fermer = () => setOuvert(false);

  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: Event) => { if (!zone.current?.contains(e.target as Node)) setOuvert(false); };
    const touche = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOuvert(false);
      bouton.current?.focus();
    };
    document.addEventListener("pointerdown", dehors);
    document.addEventListener("focusin", dehors);
    document.addEventListener("keydown", touche);
    return () => {
      document.removeEventListener("pointerdown", dehors);
      document.removeEventListener("focusin", dehors);
      document.removeEventListener("keydown", touche);
    };
  }, [ouvert]);

  return (
    <div ref={zone} className="relative">
      <button ref={bouton} type="button" className="btn btn-quiet h-10 gap-1.5 px-1.5" aria-expanded={ouvert} aria-controls="menu-compte"
        aria-label="Mon compte" onClick={() => setOuvert((o) => !o)}>
        <span className="titre grid size-8 place-items-center rounded-full border border-(--accent) text-[17px] leading-none" aria-hidden>
          {(nom || email).charAt(0).toUpperCase()}
        </span>
        <svg viewBox="0 0 12 12" className={`size-3 transition-transform duration-150 ${ouvert ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m2.5 4.5 3.5 3.5 3.5-3.5" />
        </svg>
      </button>
      {ouvert && (
        <div id="menu-compte" className="absolute top-[calc(100%+8px)] right-0 z-20 w-72 rounded-[3px] border border-(--field-border) bg-surface p-2">
          <div className="px-3 pt-2 pb-3">
            <p className="truncate font-semibold">{nom}</p>
            <p className="truncate text-sm text-muted">{email}</p>
          </div>
          {formule && (
            <div className="flex items-center justify-between gap-3 border-t border-line px-3 py-3 text-[15px]">
              <span>Formule {formule === "Plus" ? "Plus" : "gratuite"}</span>
              {formule === "Gratuit" && <Link href="/tarifs" className="btn btn-primary h-9 px-3 text-sm" onClick={fermer}>Passer à Plus</Link>}
            </div>
          )}
          <div className="border-t border-line py-2">
            <Link href="/compte" className={LIGNE} onClick={fermer}>Mon compte</Link>
            {avis && <Link href="/avis" className={LIGNE} onClick={fermer}>Donner mon avis</Link>}
            {admin && <Link href="/admin" className={LIGNE} onClick={fermer}>Utilisateurs</Link>}
          </div>
          <div className="flex items-center justify-between border-t border-line px-3 py-2 text-[15px]">Thème<ThemeChoix /></div>
          <div className="border-t border-line pt-2"><SignOutButton className={LIGNE} /></div>
        </div>
      )}
    </div>
  );
}
