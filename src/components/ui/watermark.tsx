import { cn } from "@/lib/cn";

/** The guilloche ribbon of the brand, drawn from left to right when it appears. Decorative. */
export function Watermark({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- decorative vector drawing
    <img
      src="/watermark.svg"
      alt=""
      className={cn(
        "pointer-events-none animate-trace opacity-(--watermark-opacity) select-none",
        className,
      )}
    />
  );
}
