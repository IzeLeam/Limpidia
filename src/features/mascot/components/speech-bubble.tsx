import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

import styles from "./speech-bubble.module.css";

/** What the mascot says, beside it. `floating`: over the page, next to a positioned parent. */
export function SpeechBubble({
  floating,
  className,
  ...props
}: ComponentProps<"div"> & { floating?: boolean }) {
  return (
    <div
      data-speech-bubble
      className={cn(styles.bubble, floating && styles.floating, className)}
      {...props}
    />
  );
}
