import type { CSSProperties } from "react";

import styles from "./progress-ribbon.module.css";

/** The guilloche ribbon of the brand, drawn further with each answer. Decorative. `progress` goes from 0 to 1. */
export function ProgressRibbon({ progress }: { progress: number }) {
  return (
    <div
      className={styles.ribbon}
      style={{ "--guide-progress": progress } as CSSProperties}
      aria-hidden
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative vector drawing */}
      <img src="/watermark.svg" alt="" className={styles.track} />
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative vector drawing */}
      <img src="/watermark.svg" alt="" className={styles.trace} />
    </div>
  );
}
