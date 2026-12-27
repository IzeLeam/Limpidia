"use client";
import { useRef } from "react";

import { GetStartedLink } from "@/features/navigation/components/get-started-link";

import { useScene } from "./mascot-director";

export function FinalCall({ isOpen }: { isOpen: boolean }) {
  const zone = useRef<HTMLDivElement>(null);
  useScene(zone, async (a) => {
    await a.goTo(".btn", [0.5, 1.55]);
    a.hop();
    await a.wait(600);
    a.stroll(".btn");
    await a.wait(5000);
  });
  return (
    <div className="cta" ref={zone}>
      <GetStartedLink isOpen={isOpen}>Calculer mon impôt</GetStartedLink>
      <span>
        {isOpen ? "Dossier et calcul gratuits." : "Dossier et calcul gratuits, sur invitation."}
      </span>
    </div>
  );
}
