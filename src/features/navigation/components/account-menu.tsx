"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { ThemePicker } from "@/components/layout/theme-toggle";
import { SignOutButton } from "@/features/auth/components/sign-out-button";

import { useSections } from "./member-nav";

const ROW =
  "flex h-11 w-full cursor-pointer items-center rounded-[3px] px-3 text-left text-[15px] transition-colors hover:bg-(--accent-wash) focus-visible:outline-2 focus-visible:outline-sage aria-[current=page]:font-semibold";

// Tout ce qui touche à la personne : sa formule, son compte, l'apparence, la déconnexion.
// Sur téléphone, il porte aussi les sections. formule : null quand le paiement est éteint.
export function AccountMenu({
  name,
  email,
  admin,
  plan,
  feedback,
}: {
  name: string;
  email: string;
  admin: boolean;
  plan: "Gratuit" | "Plus" | null;
  feedback: boolean;
}) {
  const [isOpen, setOuvert] = useState(false);
  const zone = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const onClose = () => setOuvert(false);
  const sections = useSections();

  useEffect(() => {
    if (!isOpen) return;
    const dehors = (e: Event) => {
      if (!zone.current?.contains(e.target as Node)) setOuvert(false);
    };
    const tap = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOuvert(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", dehors);
    document.addEventListener("focusin", dehors);
    document.addEventListener("keydown", tap);
    return () => {
      document.removeEventListener("pointerdown", dehors);
      document.removeEventListener("focusin", dehors);
      document.removeEventListener("keydown", tap);
    };
  }, [isOpen]);

  return (
    <div ref={zone} className="relative">
      <button
        ref={button}
        type="button"
        className="btn btn-quiet h-10 gap-1.5 px-1.5 max-sm:-mr-2.5"
        aria-expanded={isOpen}
        aria-controls="menu-compte"
        aria-label="Menu et compte"
        onClick={() => setOuvert((o) => !o)}
      >
        <span
          className="hidden size-8 place-items-center rounded-full border border-(--accent) heading text-[17px] leading-none sm:grid"
          aria-hidden
        >
          {(name || email).charAt(0).toUpperCase()}
        </span>
        <svg
          viewBox="0 0 24 24"
          className="mx-1 size-6 sm:hidden"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          aria-hidden
        >
          <path d={isOpen ? "m6 6 12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} />
        </svg>
        <svg
          viewBox="0 0 12 12"
          className={`hidden size-3 transition-transform duration-150 sm:block ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="m2.5 4.5 3.5 3.5 3.5-3.5" />
        </svg>
      </button>
      {/* Toujours là, inerte quand il est fermé : il s'anime à l'ouverture comme à la fermeture */}
      <div
        id="menu-compte"
        inert={!isOpen}
        className="absolute top-[calc(100%+8px)] right-0 z-20 w-72 origin-top-right rounded-[6px] border border-(--field-border) bg-surface p-2 transition-[opacity,scale,translate,visibility] duration-200 ease-out inert:invisible inert:-translate-y-1.5 inert:scale-[0.97] inert:opacity-0"
      >
        <nav aria-label="Sections" className="mb-2 border-b border-line pb-2 sm:hidden">
          {sections.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={l.active ? "page" : undefined}
              className={ROW}
              onClick={onClose}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="px-3 pt-2 pb-3">
          <p className="truncate font-semibold">{name}</p>
          <p className="truncate text-sm text-muted">{email}</p>
        </div>
        {plan && (
          <div className="flex items-center justify-between gap-3 border-t border-line px-3 py-3 text-[15px]">
            <span>Formule {plan === "Plus" ? "Plus" : "gratuite"}</span>
            {plan === "Gratuit" && (
              <Link href="/tarifs" className="btn btn-primary h-9 px-3 text-sm" onClick={onClose}>
                Passer à Plus
              </Link>
            )}
          </div>
        )}
        <div className="border-t border-line py-2">
          <Link href="/compte" className={ROW} onClick={onClose}>
            Mon compte
          </Link>
          {feedback && (
            <Link href="/avis" className={ROW} onClick={onClose}>
              Donner mon avis
            </Link>
          )}
          {admin && (
            <Link href="/admin" className={ROW} onClick={onClose}>
              Utilisateurs
            </Link>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-line px-3 py-2 text-[15px]">
          Thème
          <ThemePicker />
        </div>
        <div className="border-t border-line pt-2">
          <SignOutButton className={ROW} />
        </div>
      </div>
    </div>
  );
}
