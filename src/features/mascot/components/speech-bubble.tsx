import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

const INLINE =
  "relative before:absolute before:top-[17px] before:right-full before:border-[7px] before:border-l-0 before:border-transparent before:border-r-sage-wash";

// On a single column there is no room on the right: the bubble opens above
const FLOATING = [
  "absolute z-3 scroll-m-4 border border-sage [animation-delay:300ms]",
  "right-0 bottom-[calc(100%+12px)] w-[min(340px,100%)]",
  "min-[921px]:-top-[14px] min-[921px]:right-auto min-[921px]:bottom-auto min-[921px]:left-[calc(100%+14px)] min-[921px]:w-80",
  "before:absolute before:size-3 before:border-b before:border-l before:border-sage before:bg-sage-wash",
  "max-[921px]:before:top-full max-[921px]:before:right-[9px] max-[921px]:before:-mt-1.5 max-[921px]:before:-rotate-45",
  "min-[921px]:before:top-[17px] min-[921px]:before:right-full min-[921px]:before:-mr-1.5 min-[921px]:before:rotate-45",
];

/** What the mascot says, beside it. `floating`: over the page, next to a positioned parent, without moving anything. */
export function SpeechBubble({
  floating,
  heading,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { floating?: boolean; heading?: string }) {
  return (
    <div
      data-speech-bubble
      className={cn(
        "animate-speak rounded-[3px] bg-sage-wash px-[15px] pt-[11px] pb-[13px] text-pretty",
        floating ? FLOATING : INLINE,
        className,
        "leading-[1.45]", // last: a text size in className would drop it
      )}
      {...props}
    >
      {heading && (
        <strong className="mb-[3px] block font-serif text-[18px] leading-tight font-medium">
          {heading}
        </strong>
      )}
      {children}
    </div>
  );
}
