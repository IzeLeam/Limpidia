"use client";
import { useLayoutEffect, useRef } from "react";

import {
  animateMascot,
  wait,
  play,
  type Mascot as Animee,
  type Point,
} from "@/features/mascot/motion";

// Son corps. Elle illustre, sans rien dire de plus que le texte : le poser dans un élément masqué aux lecteurs d'écran.
export const MascotBody = () => (
  <>
    <span className="bout">
      <span className="yeux">
        <i />
        <i />
      </span>
    </span>
    <span className="onde" />
  </>
);

// Dans le guide : elle se tient à côté de ce qu'elle dit, et y vient depuis la question précédente
export function Mascot({ pace = 900 }: { pace?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const m = animateMascot(ref.current!, { pace });
    const trajet = play((signal) => m.goTo(m.origin, signal));
    return () => {
      trajet.abort();
      m.stop();
    };
  }, [pace]);
  return (
    <span className="mascotte" ref={ref} aria-hidden>
      <MascotBody />
    </span>
  );
}

// Là où elle peut se poser sans rien cacher : le blanc à droite d'un intitulé de rubrique, et la gouttière avant le relevé
function perches(host: HTMLElement): Point[] {
  const places: Point[] = [];
  for (const s of host.querySelectorAll("summary")) {
    const r = s.getBoundingClientRect();
    if (!r.height) continue; // rubrique repliée
    const text = document.createRange();
    text.selectNodeContents(s);
    const start = text.getBoundingClientRect().right + 35,
      fin = r.right - 45;
    if (fin > start)
      for (let i = 0; i < 2; i++)
        places.push([start + Math.random() * (fin - start), r.y + r.height / 2]);
  }
  const statement = host.parentElement?.nextElementSibling?.getBoundingClientRect();
  const h = host.getBoundingClientRect();
  if (statement && statement.left - h.right > 36) {
    for (let y = h.top + 55; y < h.bottom - 15; y += 300)
      places.push([(h.right + statement.left) / 2, y + Math.random() * 200]);
  }
  return places;
}

// Dans le formulaire : elle entre par un bord, se balade de place en place, et vient se poser sur le « ? » qu'on touche.
// Elle vit dans la page, pas dans l'écran : si on défile, elle reste où elle est.
export function WanderingMascot({
  calledTo,
  pace = 1200,
}: {
  calledTo: string | null;
  pace?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const mascot = useRef<Animee>(null);
  useLayoutEffect(() => {
    const m = (mascot.current = animateMascot(ref.current!, { pace }));
    return m.stop;
  }, [pace]);

  useLayoutEffect(() => {
    const m = mascot.current!,
      host = ref.current!.parentElement!;
    if (calledTo) {
      const button = host.querySelector("[data-mascot-target][aria-expanded=true]")!;
      const place = (): Point => {
        const r = button.getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2];
      };
      // Le formulaire change de taille (rubrique repliée, message) : elle reste sur sa case
      const suivi = new ResizeObserver(() => m.cale(place()));
      const venue = play(async (signal) => {
        await m.goTo(place, signal, 700); // on l'attend : elle presse le pas
        m.press();
        suivi.observe(host);
      });
      return () => {
        venue.abort();
        suivi.disconnect();
      };
    }

    const balade = play(async (signal) => {
      await wait(m.isOffstage() ? 700 : 1200, signal);
      for (;;) {
        const [x, y] = m.stepId(),
          h = host.getBoundingClientRect();
        const places = perches(host).filter((p) =>
          m.isOffstage()
            ? p[1] > 75 && p[1] < innerHeight - 75
            : Math.abs(p[1] - y) < 420 && Math.abs(p[1] - y) + Math.abs(p[0] - x) > 60,
        );
        const p = places[Math.floor(Math.random() * places.length)];
        if (p)
          await m.goTo(() => {
            const r = host.getBoundingClientRect();
            return [p[0] + r.x - h.x, p[1] + r.y - h.y];
          }, signal);
        // « Réduire les animations » : elle se pose une fois et n'en bouge plus
        if (p && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        await wait(2800 + Math.random() * 3700, signal);
      }
    });
    return () => balade.abort();
  }, [calledTo, pace]);
  return (
    <span className="mascotte volante" ref={ref} aria-hidden>
      <MascotBody />
    </span>
  );
}
