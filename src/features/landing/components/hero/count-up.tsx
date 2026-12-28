"use client";
import { useEffect, useRef } from "react";

import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";

const DURATION_MS = 1400;
const numberFormat = new Intl.NumberFormat("fr-FR");

const easeOut = (progress: number) => 1 - (1 - progress) ** 4;

/** Counts from zero to the value, once, when the figure comes on screen. Without script, the value is already there. */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (
      !element ||
      prefersReducedMotion() ||
      element.getBoundingClientRect().top < innerHeight * 0.88
    )
      return;
    let frame = 0;
    const write = (count: number) => {
      element.textContent = numberFormat.format(Math.round(count));
    };
    const startCounting = () => {
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, Math.max(0, (now - start) / DURATION_MS));
        write(value * easeOut(progress));
        if (progress < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    write(0);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        startCounting();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      write(value);
    };
  }, [value]);
  return <span ref={ref}>{numberFormat.format(value)}</span>;
}
