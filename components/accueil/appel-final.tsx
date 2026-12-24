"use client";
import { useRef } from "react";
import { Commencer } from "@/components/commencer";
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
      <Commencer ouvert={ouvert}>Calculer mon impôt</Commencer>
      <span>{ouvert ? "Dossier et calcul gratuits." : "Dossier et calcul gratuits, sur invitation."}</span>
    </div>
  );
}
