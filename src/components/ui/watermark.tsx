import { cn } from "@/lib/cn";

import styles from "./watermark.module.css";

/** The guilloche ribbon of the brand, drawn from left to right when it appears. Decorative. */
export function Watermark({ className }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- decorative vector drawing
  return <img src="/watermark.svg" alt="" className={cn(styles.watermark, className)} />;
}
