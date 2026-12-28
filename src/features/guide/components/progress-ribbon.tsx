import type { CSSProperties } from "react";

/** The guilloche ribbon of the brand, drawn further with each answer. Decorative. `progress` goes from 0 to 1. */
export function ProgressRibbon({ progress }: { progress: number }) {
  return (
    <div
      className="pointer-events-none absolute -bottom-22 left-[calc(50%-50vw)] -z-1 h-[clamp(200px,36vh,340px)] w-screen overflow-hidden opacity-50 transition-[--progress] duration-1200 ease-out-expo min-[921px]:opacity-100"
      style={{ "--progress": progress } as CSSProperties}
      aria-hidden
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative vector drawing */}
      <img
        src="/watermark.svg"
        alt=""
        className="absolute inset-0 size-full max-w-none opacity-[calc(var(--watermark-opacity)*0.22)]"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative vector drawing */}
      <img
        src="/watermark.svg"
        alt=""
        className="absolute inset-0 size-full max-w-none mask-[linear-gradient(to_right,#000_calc(var(--progress)*118%-18%),transparent_calc(var(--progress)*118%))] opacity-(--watermark-opacity)"
      />
    </div>
  );
}
