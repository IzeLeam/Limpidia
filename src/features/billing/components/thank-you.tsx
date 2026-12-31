"use client";
import { useEffect, useRef } from "react";

import { ButtonLink } from "@/components/ui/button";
import { animateMascot } from "@/features/mascot/animate-mascot";
import { MascotFigure } from "@/features/mascot/components/mascot-figure";
import { play, wait } from "@/features/mascot/motion";

const HOPS = 3;
const CONFETTI = Array.from({ length: 28 }, (_, index) => ({
  left: `${(index * 37) % 100}%`,
  animationDelay: `${(index * 130) % 900}ms`,
  color: ["bg-copper", "bg-sage", "bg-ivory"][index % 3],
}));

/** Back from a confirmed payment. */
export function ThankYou({ season }: { season: string }) {
  return (
    <section className="relative mt-4 overflow-hidden rounded border border-bronze px-6 py-20 text-center ink-panel sm:py-28">
      {CONFETTI.map(({ color, ...style }) => (
        <i
          key={style.left}
          className={`absolute -top-3 h-3 w-1.5 animate-confetti rounded-xs ${color}`}
          style={style}
          aria-hidden
        />
      ))}
      <HappyMascot />
      <h1 className="mt-6 animate-rise-in heading text-4xl [animation-delay:200ms] sm:text-6xl">
        Merci, Plus est à vous
      </h1>
      <p className="mt-4 animate-rise-in text-lg text-sage [animation-delay:350ms]">
        Tout est ouvert jusqu’au 31 décembre {season}.
      </p>
      <div className="mt-10 flex animate-rise-in flex-wrap justify-center gap-3 [animation-delay:500ms]">
        <ButtonLink
          href="/declaration"
          size="lg"
          className="border-sage bg-sage text-ink hover:border-ivory hover:bg-ivory"
        >
          Découvrir Plus
        </ButtonLink>
        <ButtonLink href="/dossier" size="lg" className="border-bronze hover:border-ivory">
          Aller à mon dossier
        </ButtonLink>
      </div>
    </section>
  );
}

function HappyMascot() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    ref.current.dataset.onInk = "";
    const mascot = animateMascot(ref.current, { pace: 900 });
    const dance = play(async (signal) => {
      await mascot.goTo(mascot.origin, signal);
      for (let hop = 0; hop < HOPS; hop++) {
        mascot.hop();
        await wait(520, signal);
      }
      mascot.press();
    });
    return () => {
      dance.abort();
      mascot.stop();
    };
  }, []);
  return <MascotFigure ref={ref} />;
}
