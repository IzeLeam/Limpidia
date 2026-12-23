"use client";
import { useRef } from "react";
import Link from "next/link";
import { useScene } from "@/components/accueil/regie";

export function AppelFinal({ ouvert }: { ouvert: boolean }) {
  const zone = useRef<HTMLDivElement>(null);
  useScene(zone, async (a) => {
    await a.va(".btn", [0.5, 1.55]);
    a.saute();
    await a.attends(600);
    a.flane(".btn");
    await a.attends(5000);
  });
  return (
    <div className="cta" ref={zone}>
      <Link href="/login" className="btn">Se connecter</Link>
      <span>{ouvert ? "Dossier et calcul gratuits." : "Dossier et calcul gratuits, sur invitation."}</span>
    </div>
  );
}
