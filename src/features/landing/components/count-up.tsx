"use client";
import { useEffect, useRef } from "react";

const DURATION_MS = 1400;
const numberFormat = new Intl.NumberFormat("fr-FR");

/** Compte de zéro à la valeur, une fois, quand le chiffre arrive à l'écran ; sans script, la valeur est déjà là */
export function AccountPage({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      el.getBoundingClientRect().top < innerHeight * 0.88
    )
      return;
    let raf = 0;
    const write = (n: number) => {
      el.textContent = numberFormat.format(Math.round(n));
    };
    write(0);
    const observer = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        observer.disconnect();
        const t0 = performance.now();
        const pas = (t: number) => {
          const p = Math.min(1, Math.max(0, (t - t0) / DURATION_MS));
          write(value * (1 - (1 - p) ** 4));
          if (p < 1) raf = requestAnimationFrame(pas);
        };
        raf = requestAnimationFrame(pas);
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      write(value);
    };
  }, [value]);
  return <span ref={ref}>{numberFormat.format(value)}</span>;
}
